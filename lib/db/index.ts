import { LocalJsonPredictionRepository } from "@/lib/db/local-store";
import { NeonPredictionRepository } from "@/lib/db/neon";
import type { DbProviderInfo, PredictionRepository } from "@/lib/db/types";

function resolveConfiguredMode(): "auto" | "neon" | "local" {
  const raw = process.env.DB_PROVIDER?.trim().toLowerCase();
  if (raw === "neon" || raw === "local") {
    return raw;
  }
  return "auto";
}

function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

const localRepo = new LocalJsonPredictionRepository();
const neonRepo = new NeonPredictionRepository();

export function getPredictionRepository(): PredictionRepository {
  const mode = resolveConfiguredMode();

  if (mode === "local") {
    return localRepo;
  }

  if (mode === "neon") {
    return hasDatabaseUrl() ? neonRepo : localRepo;
  }

  return hasDatabaseUrl() ? neonRepo : localRepo;
}

export function getActiveDbProviderInfo(): DbProviderInfo {
  const configuredMode = resolveConfiguredMode();
  const repo = getPredictionRepository();

  if (repo.name === "neon") {
    return {
      provider: "neon",
      label: "Neon Postgres",
      configuredMode,
    };
  }

  return {
    provider: "local-store",
    label: "Local Store",
    configuredMode,
  };
}
