import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { getDiseaseBySlug, type DiseaseSlug } from "@/lib/diseases";
import type {
  CreatePredictionInput,
  ListPredictionsQuery,
  ListPredictionsResult,
  PredictionRecord,
  PredictionRepository,
  PredictionStats,
} from "@/lib/db/types";

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "predictions.json");

let writeQueue: Promise<unknown> = Promise.resolve();

async function readStore(): Promise<PredictionRecord[]> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as PredictionRecord[]) : [];
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      return [];
    }
    throw err;
  }
}

async function writeStore(records: PredictionRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = path.join(
    DATA_DIR,
    `predictions.${process.pid}.${Date.now()}.tmp`
  );
  await fs.writeFile(tempPath, JSON.stringify(records, null, 2), "utf8");
  await fs.rename(tempPath, STORE_PATH);
}

function enqueueMutation<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function computeStats(records: PredictionRecord[]): PredictionStats {
  const totalScans = records.length;
  let healthyCount = 0;
  const counts = new Map<DiseaseSlug, number>();

  for (const item of records) {
    const slug = getDiseaseBySlug(item.prediction).slug;
    if (slug === "healthy") {
      healthyCount += 1;
    }
    counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }

  let mostFrequentDisease: DiseaseSlug | null = null;
  let maxCount = 0;
  for (const [slug, count] of counts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      mostFrequentDisease = slug;
    }
  }

  return {
    totalScans,
    healthyCount,
    healthyRate:
      totalScans > 0 ? Number(((healthyCount / totalScans) * 100).toFixed(1)) : 0,
    mostFrequentDisease,
  };
}

export class LocalJsonPredictionRepository implements PredictionRepository {
  readonly name = "local-store" as const;

  async create(input: CreatePredictionInput): Promise<PredictionRecord> {
    return enqueueMutation(async () => {
      const records = await readStore();
      const created: PredictionRecord = {
        id: randomUUID(),
        imageName: input.imageName,
        prediction: input.prediction,
        confidence: input.confidence,
        topCandidates: input.topCandidates,
        observations: input.observations,
        isLeafDetected: input.isLeafDetected,
        provider: input.provider,
        modelId: input.modelId,
        imageThumbnail: input.imageThumbnail,
        fileSizeBytes: input.fileSizeBytes,
        createdAt: new Date().toISOString(),
      };
      records.unshift(created);
      await writeStore(records);
      return created;
    });
  }

  async list(query: ListPredictionsQuery): Promise<ListPredictionsResult> {
    const records = await readStore();
    const sorted = [...records].sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
    );

    const diseaseFilter = query.disease?.trim();
    const search = query.q?.trim().toLowerCase();

    const filtered = sorted.filter((item) => {
      if (diseaseFilter && diseaseFilter !== "all") {
        if (item.prediction !== diseaseFilter) {
          return false;
        }
      }
      if (search) {
        const diseaseName = getDiseaseBySlug(item.prediction).name.toLowerCase();
        const matchesName = item.imageName.toLowerCase().includes(search);
        const matchesSlug = item.prediction.toLowerCase().includes(search);
        const matchesDisease = diseaseName.includes(search);
        if (!matchesName && !matchesSlug && !matchesDisease) {
          return false;
        }
      }
      return true;
    });

    const limit = Math.min(100, Math.max(1, query.limit ?? 50));
    const offset = Math.max(0, query.offset ?? 0);

    return {
      items: filtered.slice(offset, offset + limit),
      total: filtered.length,
      stats: computeStats(records),
    };
  }

  async getById(id: string): Promise<PredictionRecord | null> {
    const records = await readStore();
    return records.find((item) => item.id === id) ?? null;
  }

  async delete(id: string): Promise<boolean> {
    return enqueueMutation(async () => {
      const records = await readStore();
      const next = records.filter((item) => item.id !== id);
      if (next.length === records.length) {
        return false;
      }
      await writeStore(next);
      return true;
    });
  }

  async getStats(): Promise<PredictionStats> {
    const records = await readStore();
    return computeStats(records);
  }
}
