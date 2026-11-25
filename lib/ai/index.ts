import { BedrockLeafClassifier, getBedrockModelId } from "@/lib/ai/bedrock";
import { GeminiLeafClassifier, getGeminiModelId } from "@/lib/ai/gemini";
import { LocalFallbackLeafClassifier } from "@/lib/ai/local-fallback";
import type {
  AiProviderInfo,
  ClassificationResult,
  LeafClassifierProvider,
} from "@/lib/ai/types";
import type { PreprocessedLeafImage } from "@/lib/image/preprocess";

function resolveConfiguredMode(): "auto" | "gemini" | "bedrock" | "local" {
  const raw = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (raw === "gemini" || raw === "bedrock" || raw === "local") {
    return raw;
  }
  return "auto";
}

function hasGeminiCredentials(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function hasBedrockCredentials(): boolean {
  return Boolean(
    process.env.AWS_ACCESS_KEY_ID?.trim() &&
      process.env.AWS_SECRET_ACCESS_KEY?.trim()
  );
}

export function getActiveAiProvider(): LeafClassifierProvider {
  const mode = resolveConfiguredMode();

  if (mode === "local") {
    return new LocalFallbackLeafClassifier();
  }

  if (mode === "gemini") {
    return hasGeminiCredentials()
      ? new GeminiLeafClassifier()
      : new LocalFallbackLeafClassifier();
  }

  if (mode === "bedrock") {
    return hasBedrockCredentials()
      ? new BedrockLeafClassifier()
      : new LocalFallbackLeafClassifier();
  }

  if (hasGeminiCredentials()) {
    return new GeminiLeafClassifier();
  }

  if (hasBedrockCredentials()) {
    return new BedrockLeafClassifier();
  }

  return new LocalFallbackLeafClassifier();
}

export function getActiveAiProviderInfo(): AiProviderInfo {
  const configuredMode = resolveConfiguredMode();
  const active = getActiveAiProvider();

  if (active.name === "gemini") {
    return {
      provider: "gemini",
      label: "Google Gemini",
      modelId: getGeminiModelId(),
      configuredMode,
    };
  }

  if (active.name === "bedrock") {
    return {
      provider: "bedrock",
      label: "Amazon Bedrock",
      modelId: getBedrockModelId(),
      configuredMode,
    };
  }

  return {
    provider: "local-fallback",
    label: "Local Fallback",
    modelId: active.modelId,
    configuredMode,
  };
}

export async function classifyLeafImage(
  input: PreprocessedLeafImage
): Promise<ClassificationResult> {
  const provider = getActiveAiProvider();
  return provider.classify(input);
}
