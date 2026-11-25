"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  CheckCircle2,
  Database,
  Eye,
  Filter,
  Loader2,
  RefreshCw,
  ScanLine,
  Search,
  Sprout,
  Trash2,
  X,
} from "lucide-react";
import {
  CategoryBadge,
  SeverityBadge,
  formatBytes,
  formatTimestamp,
} from "@/components/SeverityBadge";
import type { PredictionRecord, PredictionStats } from "@/lib/db/types";
import { DISEASE_LIST, getDiseaseBySlug } from "@/lib/diseases";

interface PredictionsResponse {
  items: PredictionRecord[];
  total: number;
  stats: PredictionStats;
}

interface HealthResponse {
  db: {
    provider: "neon" | "local-store";
    label: string;
  };
}

interface HistoryViewProps {
  embedded?: boolean;
  refreshKey?: number;
  onRecordsChanged?: () => void;
  onStartNewScan?: () => void;
}

export function HistoryView({
  embedded = false,
  refreshKey = 0,
  onRecordsChanged,
  onStartNewScan,
}: HistoryViewProps = {}) {
  const [items, setItems] = useState<PredictionRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<PredictionStats>({
    totalScans: 0,
    healthyCount: 0,
    healthyRate: 0,
    mostFrequentDisease: null,
  });
  const [dbLabel, setDbLabel] = useState("Checking...");
  const [searchQuery, setSearchQuery] = useState("");
  const [diseaseFilter, setDiseaseFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<PredictionRecord | null>(
    null
  );

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("limit", "100");
      if (diseaseFilter !== "all") {
        params.set("disease", diseaseFilter);
      }
      if (searchQuery.trim()) {
        params.set("q", searchQuery.trim());
      }

      const [predictionsRes, healthRes] = await Promise.all([
        fetch(`/api/predictions?${params.toString()}`, { cache: "no-store" }),
        fetch("/api/health", { cache: "no-store" }),
      ]);

      if (predictionsRes.ok) {
        const data = (await predictionsRes.json()) as PredictionsResponse;
        setItems(data.items);
        setTotal(data.total);
        setStats(data.stats);
      }

      if (healthRes.ok) {
        const health = (await healthRes.json()) as HealthResponse;
        setDbLabel(health.db.label);
      }
    } finally {
      setLoading(false);
    }
  }, [diseaseFilter, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadHistory();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadHistory, refreshKey]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const response = await fetch(`/api/predictions/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        if (selectedRecord?.id === id) {
          setSelectedRecord(null);
        }
        await loadHistory();
        onRecordsChanged?.();
      }
    } finally {
      setDeletingId(null);
    }
  };

  const mostFrequentName = stats.mostFrequentDisease
    ? getDiseaseBySlug(stats.mostFrequentDisease).name
    : "None yet";

  return (
    <div
      className={
        embedded
          ? "space-y-6"
          : "mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:py-10"
      }
    >
      {!embedded && (
        <>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <h1 className="font-display text-3xl font-bold text-[#0E2B1F]">
                Prediction History
              </h1>
              <p className="text-sm text-[#42594D]">
                Review past tomato leaf screenings, confidence scores, and
                symptom observations.
              </p>
            </div>

            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#C8232C] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(200,35,44,0.65)] transition-colors hover:bg-[#A61B22]"
            >
              <ScanLine className="h-4 w-4" strokeWidth={1.75} />
              Open Dashboard
            </Link>
          </div>

          {/* KPI Strip */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#D5E2D8] bg-white p-4">
              <div className="flex items-center justify-between text-xs font-medium text-[#42594D]">
                <span>Total Scans</span>
                <Activity className="h-4 w-4 text-[#0E2B1F]" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-[#0E2B1F]">
                {stats.totalScans}
              </p>
            </div>

            <div className="rounded-2xl border border-[#D5E2D8] bg-white p-4">
              <div className="flex items-center justify-between text-xs font-medium text-[#42594D]">
                <span>Healthy Leaf Rate</span>
                <Sprout className="h-4 w-4 text-emerald-700" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-[#0E2B1F]">
                {stats.healthyRate.toFixed(1)}%
              </p>
            </div>

            <div className="rounded-2xl border border-[#D5E2D8] border-t-2 border-t-[#C8232C] bg-white p-4">
              <div className="flex items-center justify-between text-xs font-medium text-[#42594D]">
                <span>Most Frequent Class</span>
                <Filter className="h-4 w-4 text-[#C8232C]" />
              </div>
              <p className="mt-2 truncate font-display text-lg font-semibold text-[#0E2B1F]">
                {mostFrequentName}
              </p>
            </div>

            <div className="rounded-2xl border border-[#D5E2D8] bg-white p-4">
              <div className="flex items-center justify-between text-xs font-medium text-[#42594D]">
                <span>Active Storage</span>
                <Database className="h-4 w-4 text-[#0E2B1F]" />
              </div>
              <p className="mt-2 font-display text-lg font-semibold text-[#0E2B1F]">
                {dbLabel}
              </p>
            </div>
          </div>
        </>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#DCE6DF] bg-[#F1F6F3] p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4D6257]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by image filename or disease..."
            className="w-full rounded-xl border border-[#DCE6DF] bg-white py-2 pr-3 pl-9 text-sm text-[#132019] placeholder:text-[#4D6257] focus:border-[#0E2B1F] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filter by disease class"
            value={diseaseFilter}
            onChange={(e) => setDiseaseFilter(e.target.value)}
            className="rounded-xl border border-[#DCE6DF] bg-white px-3 py-2 text-sm text-[#132019] focus:border-[#0E2B1F] focus:outline-none"
          >
            <option value="all">All 10 Categories</option>
            {DISEASE_LIST.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.index}. {item.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={loadHistory}
            aria-label="Refresh history"
            className="inline-flex items-center justify-center rounded-xl border border-[#DCE6DF] bg-white p-2 text-[#0E2B1F] transition-colors hover:bg-[#F9FAF8]"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Results List */}
      {loading && items.length === 0 ? (
        <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-[#DCE6DF] bg-white">
          <div className="flex items-center gap-2 text-sm text-[#4D6257]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading diagnostic history...
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C5D5CA] bg-[#F1F6F3] p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#0E2B1F]">
            No matching diagnostic records
          </p>
          <p className="mt-1 text-sm text-[#4D6257]">
            {stats.totalScans === 0
              ? "Run a tomato leaf classification on the Diagnose page to store your first record."
              : "Try clearing the search term or switching the disease filter."}
          </p>
          {stats.totalScans === 0 && (
            onStartNewScan ? (
              <button
                type="button"
                onClick={onStartNewScan}
                className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C8232C] px-5 py-2 text-sm font-semibold text-white hover:bg-[#A61B22]"
              >
                Open Leaf Scanner
              </button>
            ) : (
              <Link
                href="/dashboard"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#C8232C] px-5 py-2 text-sm font-semibold text-white hover:bg-[#A61B22]"
              >
                Open Dashboard
              </Link>
            )
          )}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-[#4D6257]">
            <span>
              Showing <strong className="text-[#132019]">{items.length}</strong>{" "}
              of <strong className="text-[#132019]">{total}</strong> matching
              records
            </span>
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-[#DCE6DF] bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#DCE6DF] bg-[#0E2B1F] text-xs uppercase tracking-wider text-[#F9FAF8]">
                <tr>
                  <th className="px-4 py-3 font-medium">Sample</th>
                  <th className="px-4 py-3 font-medium">Prediction</th>
                  <th className="px-4 py-3 font-medium">Confidence</th>
                  <th className="px-4 py-3 font-medium">Provider</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE6DF]">
                {items.map((record) => {
                  const info = getDiseaseBySlug(record.prediction);
                  return (
                    <tr
                      key={record.id}
                      className="transition-colors hover:bg-[#F9FAF8]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#DCE6DF] bg-[#F1F6F3]">
                            <Image
                              src={record.imageThumbnail}
                              alt={record.imageName}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[200px] truncate font-medium text-[#132019]">
                              {record.imageName}
                            </p>
                            <p className="font-mono text-xs text-[#4D6257]">
                              {formatBytes(record.fileSizeBytes)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col items-start gap-1">
                          <span className="font-semibold text-[#0E2B1F]">
                            {info.name}
                          </span>
                          <SeverityBadge severity={info.severity} />
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-[#132019]">
                        {record.confidence.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-full border border-[#DCE6DF] bg-[#F1F6F3] px-2.5 py-0.5 text-xs font-medium text-[#4D6257]">
                          {record.provider}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#4D6257]">
                        {formatTimestamp(record.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedRecord(record)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#DCE6DF] px-2.5 py-1.5 text-xs font-medium text-[#0E2B1F] transition-colors hover:bg-[#F1F6F3]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Inspect
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === record.id}
                            onClick={() => handleDelete(record.id)}
                            aria-label={`Delete record ${record.imageName}`}
                            className="inline-flex items-center justify-center rounded-lg border border-[#DCE6DF] p-1.5 text-[#4D6257] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                          >
                            {deletingId === record.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {items.map((record) => {
              const info = getDiseaseBySlug(record.prediction);
              return (
                <div
                  key={record.id}
                  className="rounded-2xl border border-[#DCE6DF] bg-white p-4 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-[#DCE6DF] bg-[#F1F6F3]">
                      <Image
                        src={record.imageThumbnail}
                        alt={record.imageName}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#0E2B1F]">{info.name}</p>
                      <p className="truncate text-xs text-[#4D6257]">
                        {record.imageName}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <SeverityBadge severity={info.severity} />
                        <span className="font-mono text-xs font-semibold text-[#132019]">
                          {record.confidence.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#DCE6DF] pt-3 text-xs text-[#4D6257]">
                    <span>{formatTimestamp(record.createdAt)}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedRecord(record)}
                        className="rounded-lg border border-[#DCE6DF] px-2.5 py-1 font-medium text-[#0E2B1F]"
                      >
                        Inspect
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === record.id}
                        onClick={() => handleDelete(record.id)}
                        className="rounded-lg border border-red-200 px-2.5 py-1 font-medium text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Detail Modal */}
      {selectedRecord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Diagnostic record details"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#DCE6DF] bg-white p-6 shadow-xl">
            {(() => {
              const info = getDiseaseBySlug(selectedRecord.prediction);
              return (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <CategoryBadge category={info.category} />
                        <SeverityBadge severity={info.severity} />
                      </div>
                      <h2 className="font-display text-2xl font-semibold text-[#0E2B1F]">
                        {info.name}
                      </h2>
                      <p className="text-xs italic text-[#4D6257]">
                        {info.scientificName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedRecord(null)}
                      aria-label="Close modal"
                      className="rounded-lg border border-[#DCE6DF] p-1.5 text-[#4D6257] hover:bg-[#F1F6F3]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-4 rounded-xl border border-[#DCE6DF] bg-[#F1F6F3] p-3">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-[#DCE6DF] bg-white">
                      <Image
                        src={selectedRecord.imageThumbnail}
                        alt={selectedRecord.imageName}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-1 text-xs">
                      <p className="truncate font-semibold text-[#132019]">
                        {selectedRecord.imageName}
                      </p>
                      <p className="text-[#4D6257]">
                        Confidence:{" "}
                        <span className="font-mono font-bold text-[#0E2B1F]">
                          {selectedRecord.confidence.toFixed(1)}%
                        </span>
                      </p>
                      <p className="text-[#4D6257]">
                        Recorded: {formatTimestamp(selectedRecord.createdAt)}
                      </p>
                      <p className="text-[#4D6257]">
                        Engine: {selectedRecord.provider} (
                        <code className="font-mono">{selectedRecord.modelId}</code>
                        )
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#4D6257]">
                      Observations
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#132019]">
                      {selectedRecord.observations}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#4D6257]">
                      Top Candidate Scores
                    </p>
                    {selectedRecord.topCandidates.map((cand) => (
                      <div
                        key={cand.disease}
                        className="flex items-center justify-between rounded-lg border border-[#DCE6DF] px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-[#132019]">
                          {getDiseaseBySlug(cand.disease).name}
                        </span>
                        <span className="font-mono font-semibold text-[#0E2B1F]">
                          {cand.confidence.toFixed(1)}%
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 rounded-xl border border-[#DCE6DF] bg-[#F9FAF8] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#0E2B1F]">
                      Cultural Care Guidance
                    </p>
                    <ul className="space-y-1.5 text-xs text-[#132019]">
                      {info.culturalCareTips.map((tip) => (
                        <li key={tip} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E2B1F]" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex justify-end gap-2 border-t border-[#DCE6DF] pt-4">
                    <button
                      type="button"
                      disabled={deletingId === selectedRecord.id}
                      onClick={() => handleDelete(selectedRecord.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete Record
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedRecord(null)}
                      className="rounded-xl bg-[#0E2B1F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#17402F]"
                    >
                      Close
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
