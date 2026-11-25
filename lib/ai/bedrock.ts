import {
  BedrockRuntimeClient,
  ConverseCommand,
} from "@aws-sdk/client-bedrock-runtime";
import {
  LEAF_CLASSIFICATION_SYSTEM_PROMPT,
  parseClassificationJson,
  type ClassificationResult,
  type LeafClassifierProvider,
} from "@/lib/ai/types";
import type { PreprocessedLeafImage } from "@/lib/image/preprocess";

export function getBedrockModelId(): string {
  return process.env.BEDROCK_MODEL_ID?.trim() || "us.amazon.nova-pro-v1:0";
}

export class BedrockLeafClassifier implements LeafClassifierProvider {
  readonly name = "bedrock" as const;
  readonly modelId: string;
  private readonly region: string;

  constructor(modelId = getBedrockModelId(), region = process.env.AWS_REGION?.trim() || "us-east-1") {
    this.modelId = modelId;
    this.region = region;
  }

  async classify(input: PreprocessedLeafImage): Promise<ClassificationResult> {
    const startedAt = Date.now();
    const client = new BedrockRuntimeClient({
      region: this.region,
      maxAttempts: 5,
      retryMode: "adaptive",
    });

    const command = new ConverseCommand({
      modelId: this.modelId,
      system: [{ text: LEAF_CLASSIFICATION_SYSTEM_PROMPT }],
      messages: [
        {
          role: "user",
          content: [
            {
              image: {
                format: "jpeg",
                source: {
                  bytes: new Uint8Array(input.inferenceBuffer),
                },
              },
            },
            {
              text: "Classify this tomato leaf photograph across the 10 allowed categories and return the JSON result.",
            },
          ],
        },
      ],
      inferenceConfig: {
        temperature: 0.1,
        maxTokens: 512,
      },
    });

    const response = await client.send(command);
    const contentBlocks = response.output?.message?.content ?? [];
    const textOutput = contentBlocks
      .map((block) => ("text" in block && typeof block.text === "string" ? block.text : ""))
      .join("\n")
      .trim();

    if (!textOutput) {
      throw new Error("Amazon Bedrock returned an empty classification response.");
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
