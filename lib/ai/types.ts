import { z } from "zod";
import { DISEASE_LIST, DISEASE_SLUGS, type DiseaseSlug } from "@/lib/diseases";
import type { PreprocessedLeafImage } from "@/lib/image/preprocess";

export type AiProviderName = "gemini" | "bedrock" | "local-fallback";

export const ClassificationCandidateSchema = z.object({
  disease: z.enum(DISEASE_SLUGS),
  confidence: z.number().min(0).max(100),
});

export const ClassificationOutputSchema = z.object({
  prediction: z.enum(DISEASE_SLUGS),
  confidence: z.number().min(0).max(100),
  topCandidates: z.array(ClassificationCandidateSchema).min(1).max(3),
  observations: z.string().min(1).max(600),
  isLeafDetected: z.boolean(),
});

export type ClassificationOutput = z.infer<typeof ClassificationOutputSchema>;

export interface ClassificationResult extends ClassificationOutput {
  provider: AiProviderName;
  modelId: string;
  latencyMs: number;
}

export interface LeafClassifierProvider {
  readonly name: AiProviderName;
  readonly modelId: string;
  classify(input: PreprocessedLeafImage): Promise<ClassificationResult>;
}

export interface AiProviderInfo {
  provider: AiProviderName;
  label: string;
  modelId: string;
  configuredMode: "auto" | "gemini" | "bedrock" | "local";
}

const CATEGORY_GUIDE = DISEASE_LIST.map(
  (d) => `- "${d.slug}": ${d.name} (${d.category}) - ${d.summary}`
).join("\n");

export const LEAF_CLASSIFICATION_SYSTEM_PROMPT = [
  "You are an expert plant pathologist specializing in Solanum lycopersicum (tomato) foliar diseases.",
  "Analyze the supplied photograph and classify the tomato leaf condition strictly into one of the following 10 slugs:",
  CATEGORY_GUIDE,
  "",
  "Rules:",
  "1. Respond ONLY with a single raw JSON object (no markdown fences, no prose before or after).",
  "2. Set 'isLeafDetected' to false if the image clearly does not depict plant foliage; still pick the closest slug or 'healthy' with low confidence and explain in 'observations'.",
  "3. 'confidence' and every item in 'topCandidates' must be numbers between 0 and 100 rounded to one decimal place.",
  "4. 'topCandidates' must contain 1 to 3 entries sorted descending by confidence, with the first entry matching 'prediction' and 'confidence'.",
  "5. 'observations' must concisely describe visible leaf symptoms (lesion shape, halos, chlorosis, stippling, curling, or healthy coloration) in 1-2 plain sentences with no emojis and no chemical prescription advice.",
  "",
  "Required JSON shape:",
  '{"prediction":"<slug>","confidence":88.5,"topCandidates":[{"disease":"<slug>","confidence":88.5},{"disease":"<slug>","confidence":7.2},{"disease":"<slug>","confidence":4.3}],"observations":"<concise visual note>","isLeafDetected":true}',
].join("\n");

export function parseClassificationJson(rawText: string): ClassificationOutput {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  const jsonSlice =
    firstBrace !== -1 && lastBrace > firstBrace
      ? cleaned.slice(firstBrace, lastBrace + 1)
      : cleaned;

  const parsed = JSON.parse(jsonSlice) as unknown;
  const validated = ClassificationOutputSchema.parse(parsed);

  const normalizedConfidence = Number(validated.confidence.toFixed(1));
  const sortedCandidates = [...validated.topCandidates]
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3)
    .map((candidate) => ({
      disease: candidate.disease as DiseaseSlug,
      confidence: Number(candidate.confidence.toFixed(1)),
    }));

  if (sortedCandidates[0]?.disease !== validated.prediction) {
    sortedCandidates.unshift({
      disease: validated.prediction,
      confidence: normalizedConfidence,
    });
  }

  return {
    prediction: validated.prediction,
    confidence: normalizedConfidence,
    topCandidates: sortedCandidates.slice(0, 3),
    observations: validated.observations.trim(),
    isLeafDetected: validated.isLeafDetected,
  };
}
