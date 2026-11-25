import type { AiProviderName } from "@/lib/ai/types";
import type { DiseaseSlug } from "@/lib/diseases";

export type DbProviderName = "neon" | "local-store";

export interface PredictionCandidate {
  disease: DiseaseSlug;
  confidence: number;
}

export interface PredictionRecord {
  id: string;
  imageName: string;
  prediction: DiseaseSlug;
  confidence: number;
  topCandidates: PredictionCandidate[];
  observations: string;
  isLeafDetected: boolean;
  provider: AiProviderName;
  modelId: string;
  imageThumbnail: string;
  fileSizeBytes: number;
  createdAt: string;
}

export interface CreatePredictionInput {
  imageName: string;
  prediction: DiseaseSlug;
  confidence: number;
  topCandidates: PredictionCandidate[];
  observations: string;
  isLeafDetected: boolean;
  provider: AiProviderName;
  modelId: string;
  imageThumbnail: string;
  fileSizeBytes: number;
}

export interface ListPredictionsQuery {
  disease?: string;
  q?: string;
  limit?: number;
  offset?: number;
}

export interface PredictionStats {
  totalScans: number;
  healthyCount: number;
  healthyRate: number;
  mostFrequentDisease: DiseaseSlug | null;
}

export interface ListPredictionsResult {
  items: PredictionRecord[];
  total: number;
  stats: PredictionStats;
}

export interface PredictionRepository {
  readonly name: DbProviderName;
  create(input: CreatePredictionInput): Promise<PredictionRecord>;
  list(query: ListPredictionsQuery): Promise<ListPredictionsResult>;
  getById(id: string): Promise<PredictionRecord | null>;
  delete(id: string): Promise<boolean>;
  getStats(): Promise<PredictionStats>;
}

export interface DbProviderInfo {
  provider: DbProviderName;
  label: string;
  configuredMode: "auto" | "neon" | "local";
}
