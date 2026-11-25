import { GoogleGenAI } from "@google/genai";
import {
  LEAF_CLASSIFICATION_SYSTEM_PROMPT,
  parseClassificationJson,
  type ClassificationResult,
  type LeafClassifierProvider,
} from "@/lib/ai/types";
import type { PreprocessedLeafImage } from "@/lib/image/preprocess";

export function getGeminiModelId(): string {
  return process.env.GEMINI_MODEL_ID?.trim() || "gemini-4-hydrogen";
}

export class GeminiLeafClassifier implements LeafClassifierProvider {
  readonly name = "gemini" as const;
  readonly modelId: string;
  private readonly apiKey: string;

  constructor(
    modelId = getGeminiModelId(),
    apiKey = process.env.GEMINI_API_KEY?.trim() || ""
  ) {
    this.modelId = modelId;
    this.apiKey = apiKey;
  }

  async classify(input: PreprocessedLeafImage): Promise<ClassificationResult> {
    if (!this.apiKey) {
      throw new Error("GEMINI_API_KEY is not configured.");
    }

    const startedAt = Date.now();
    const client = new GoogleGenAI({ apiKey: this.apiKey });

    const interaction = await client.interactions.create({
      model: this.modelId,
      system_instruction: LEAF_CLASSIFICATION_SYSTEM_PROMPT,
      store: false,
      generation_config: {
        max_output_tokens: 512,
      },
      input: [
        {
          type: "image",
          data: input.inferenceBuffer.toString("base64"),
          mime_type: input.inferenceMimeType,
        },
        {
          type: "text",
          text: "Classify this tomato leaf photograph across the 10 allowed categories and return the JSON result.",
        },
      ],
    });

    const textOutput = interaction.output_text?.trim();
    if (!textOutput) {
      throw new Error("Gemini API returned an empty classification response.");
    }

    const parsed = parseClassificationJson(textOutput);

    return {
      ...parsed,
      provider: this.name,
      modelId: this.modelId,
      latencyMs: Date.now() - startedAt,
    };
  }
}
