import { neon } from "@neondatabase/serverless";
import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import type { AiProviderName } from "@/lib/ai/types";
import { getDiseaseBySlug, type DiseaseSlug } from "@/lib/diseases";
import * as schema from "@/lib/db/schema";
import type {
  CreatePredictionInput,
  ListPredictionsQuery,
  ListPredictionsResult,
  PredictionCandidate,
  PredictionRecord,
  PredictionRepository,
  PredictionStats,
} from "@/lib/db/types";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function createNeonDb() {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }
  const client = neon(databaseUrl);
  return drizzle(client, { schema });
}

let cachedDb: ReturnType<typeof createNeonDb> | null = null;
let cachedUrl: string | undefined;

function getDb() {
  const currentUrl = process.env.DATABASE_URL?.trim();
  if (!cachedDb || cachedUrl !== currentUrl) {
    cachedDb = createNeonDb();
    cachedUrl = currentUrl;
  }
  return cachedDb;
}

function mapRowToRecord(
  row: typeof schema.predictions.$inferSelect
): PredictionRecord {
  const normalizedPrediction = getDiseaseBySlug(row.prediction).slug;
  const candidates: PredictionCandidate[] = (row.topCandidates ?? []).map(
    (item) => ({
      disease: getDiseaseBySlug(item.disease).slug,
      confidence: Number(item.confidence),
    })
  );

  const provider: AiProviderName =
    row.provider === "gemini" || row.provider === "bedrock"
      ? row.provider
      : "local-fallback";

  return {
    id: row.id,
    imageName: row.imageName,
    prediction: normalizedPrediction,
    confidence: Number(row.confidence),
    topCandidates: candidates,
    observations: row.observations,
    isLeafDetected: row.isLeafDetected,
    provider,
    modelId: row.modelId,
    imageThumbnail: row.imageThumbnail,
    fileSizeBytes: row.fileSizeBytes,
    createdAt: row.createdAt.toISOString(),
  };
}

export class NeonPredictionRepository implements PredictionRepository {
  readonly name = "neon" as const;

  async create(input: CreatePredictionInput): Promise<PredictionRecord> {
    const db = getDb();
    const [inserted] = await db
      .insert(schema.predictions)
      .values({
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
      })
      .returning();

    return mapRowToRecord(inserted);
  }

  async list(query: ListPredictionsQuery): Promise<ListPredictionsResult> {
    const db = getDb();
    const conditions: SQL[] = [];

    const diseaseFilter = query.disease?.trim();
    if (diseaseFilter && diseaseFilter !== "all") {
      conditions.push(eq(schema.predictions.prediction, diseaseFilter));
    }

    const search = query.q?.trim();
    if (search) {
      const pattern = `%${search}%`;
      const searchCond = or(
        ilike(schema.predictions.imageName, pattern),
        ilike(schema.predictions.prediction, pattern)
      );
      if (searchCond) {
        conditions.push(searchCond);
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const limit = Math.min(100, Math.max(1, query.limit ?? 50));
    const offset = Math.max(0, query.offset ?? 0);

    const [rows, countRows, stats] = await Promise.all([
      db
        .select()
        .from(schema.predictions)
        .where(whereClause)
        .orderBy(desc(schema.predictions.createdAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(schema.predictions)
        .where(whereClause),
      this.getStats(),
    ]);

    return {
      items: rows.map(mapRowToRecord),
      total: Number(countRows[0]?.count ?? 0),
      stats,
    };
  }

  async getById(id: string): Promise<PredictionRecord | null> {
    if (!UUID_REGEX.test(id)) {
      return null;
    }

    const db = getDb();
    const [row] = await db
      .select()
      .from(schema.predictions)
      .where(eq(schema.predictions.id, id))
      .limit(1);

    return row ? mapRowToRecord(row) : null;
  }

  async delete(id: string): Promise<boolean> {
    if (!UUID_REGEX.test(id)) {
      return false;
    }

    const db = getDb();
    const deleted = await db
      .delete(schema.predictions)
      .where(eq(schema.predictions.id, id))
      .returning({ id: schema.predictions.id });

    return deleted.length > 0;
  }

  async getStats(): Promise<PredictionStats> {
    const db = getDb();
    const grouped = await db
      .select({
        prediction: schema.predictions.prediction,
        count: sql<number>`count(*)::int`,
      })
      .from(schema.predictions)
      .groupBy(schema.predictions.prediction);

    let totalScans = 0;
    let healthyCount = 0;
    let topDisease: DiseaseSlug | null = null;
    let topCount = -1;

    for (const row of grouped) {
      const count = Number(row.count);
      const slug = getDiseaseBySlug(row.prediction).slug;
      totalScans += count;
      if (slug === "healthy") {
        healthyCount += count;
      }
      if (count > topCount) {
        topCount = count;
        topDisease = slug;
      }
    }

    return {
      totalScans,
      healthyCount,
      healthyRate:
        totalScans > 0 ? Number(((healthyCount / totalScans) * 100).toFixed(1)) : 0,
      mostFrequentDisease: topDisease,
    };
  }
}
