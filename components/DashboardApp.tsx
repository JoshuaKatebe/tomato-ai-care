"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Cpu,
  Database,
  Download,
  History,
  ScanLine,
  Sprout,
  TrendingUp,
} from "lucide-react";
import { PressedLeafEmptyMark } from "@/components/BotanicalSvg";
import { DiseaseGuide } from "@/components/DiseaseGuide";
import { HistoryView } from "@/components/HistoryView";
import { LeafScannerPanel } from "@/components/LeafScannerPanel";
import { SeverityBadge, formatTimestamp } from "@/components/SeverityBadge";
import type { PredictionRecord, PredictionStats } from "@/lib/db/types";
import { getDiseaseBySlug } from "@/lib/diseases";

type DashboardTab = "scanner" | "history" | "reference";

interface HealthPayload {
  ai: {
    provider: "gemini" | "bedrock" | "local-fallback";
    label: string;
    modelId: string;
  };
  db: {
    provider: "neon" | "local-store";
    label: string;
  };
}

interface PredictionsPayload {
  items: PredictionRecord[];
  total: number;
  stats: PredictionStats;
}

const TABS: Array<{
  id: DashboardTab;
  label: string;
  icon: typeof ScanLine;
}> = [
  { id: "scanner", label: "Scanner & Overview", icon: ScanLine },
  { id: "history", label: "Field History", icon: History },
  { id: "reference", label: "Disease Reference", icon: BookOpen },
];

export function DashboardApp() {
  const [activeTab, setActiveTab] = useState<DashboardTab>("scanner");
  const [refreshTick, setRefreshTick] = useState(0);
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [records, setRecords] = useState<PredictionRecord[]>([]);
  const [stats, setStats] = useState<PredictionStats>({
    totalScans: 0,
    healthyCount: 0,
    healthyRate: 0,
    mostFrequentDisease: null,
  });
  const [loadingData, setLoadingData] = useState(true);

  const loadDashboardData = useCallback(async () => {
    try {
      const [predictionsRes, healthRes] = await Promise.all([
        fetch("/api/predictions?limit=100", { cache: "no-store" }),
        fetch("/api/health", { cache: "no-store" }),
      ]);

      if (predictionsRes.ok) {
        const payload = (await predictionsRes.json()) as PredictionsPayload;
        setRecords(payload.items ?? []);
        setStats(payload.stats);
      }

      if (healthRes.ok) {
        const healthPayload = (await healthRes.json()) as HealthPayload;
        setHealth(healthPayload);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadDashboardData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadDashboardData, refreshTick]);

  const distribution = useMemo(() => {
    const counts = new Map<string, number>();
    for (const rec of records) {
      counts.set(rec.prediction, (counts.get(rec.prediction) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([slug, count]) => ({
        slug,
        info: getDiseaseBySlug(slug),
        count,
        pct: records.length > 0 ? Math.round((count / records.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [records]);

  const handleExportCsv = () => {
    if (records.length === 0) return;

    const escapeCell = (val: string | number | boolean) => {
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const header = [
      "ID",
      "Image Name",
      "Prediction",
      "Confidence (%)",
      "Provider",
      "Model",
      "Date",
      "Observations",
    ];

    const rows = records.map((r) => [
      r.id,
      r.imageName,
      getDiseaseBySlug(r.prediction).name,
      r.confidence.toFixed(1),
      r.provider,
      r.modelId,
      r.createdAt,
      r.observations,
    ]);

    const csv = [header, ...rows]
      .map((row) => row.map(escapeCell).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `tomato-ai-care-log-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const mostFrequentInfo = stats.mostFrequentDisease
    ? getDiseaseBySlug(stats.mostFrequentDisease)
    : null;

  const recentFive = records.slice(0, 5);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:py-10">
      {/* Dashboard Header */}
      <div className="flex flex-col gap-4 border-b border-[#D5E2D8] pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#0E2B1F] sm:text-4xl">
            Field Diagnostic Dashboard
          </h1>
          <p className="max-w-[60ch] text-sm text-[#42594D]">
            Capture tomato leaves with your live camera or upload photos,
            monitor foliar health rates, and manage archived records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={records.length === 0}
            onClick={handleExportCsv}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D5E2D8] bg-white px-4 py-2 text-xs font-semibold text-[#0E2B1F] transition-colors hover:border-[#0E2B1F] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Telemetry Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#D5E2D8] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#42594D]">
            <span>Total Leaf Scans</span>
            <Activity className="h-4 w-4 text-[#0E2B1F]" strokeWidth={1.75} />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#0E2B1F]">
            {loadingData ? "..." : stats.totalScans}
          </p>
          <p className="mt-1 text-xs text-[#42594D]">
            Logged in {health ? health.db.label : "active store"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#D5E2D8] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#42594D]">
            <span>Healthy Foliage Rate</span>
            <Sprout className="h-4 w-4 text-[#0E2B1F]" strokeWidth={1.75} />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#0E2B1F]">
            {loadingData ? "..." : `${stats.healthyRate.toFixed(1)}%`}
          </p>
          <p className="mt-1 text-xs text-[#42594D]">
            {stats.healthyCount} healthy baseline samples
          </p>
        </div>

        <div className="rounded-2xl border border-[#D5E2D8] border-t-2 border-t-[#C8232C] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#42594D]">
            <span>Top Detected Class</span>
            <TrendingUp className="h-4 w-4 text-[#C8232C]" strokeWidth={1.75} />
          </div>
          <p className="mt-2 truncate font-display text-lg font-bold text-[#0E2B1F]">
            {mostFrequentInfo ? mostFrequentInfo.name : "No scans yet"}
          </p>
          <div className="mt-1">
            {mostFrequentInfo ? (
              <SeverityBadge severity={mostFrequentInfo.severity} />
            ) : (
              <span className="text-xs text-[#42594D]">
                Run a scan to populate
              </span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#D5E2D8] bg-[#EBF2EC]/75 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#42594D]">
            <span>Active Runtime Stack</span>
            <Cpu className="h-4 w-4 text-[#C8232C]" strokeWidth={1.75} />
          </div>
          <p className="mt-2 truncate font-display text-base font-bold text-[#0E2B1F]">
            {health ? health.ai.label : "Checking..."}
          </p>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#42594D]">
            <Database className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span className="truncate">
              {health ? `${health.db.label} · ${health.ai.modelId}` : "Loading"}
            </span>
          </div>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div
        role="tablist"
        aria-label="Dashboard sections"
        className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#D5E2D8] bg-[#EBF2EC] p-1.5 sm:inline-flex sm:rounded-full"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:flex-none sm:text-sm ${
                isActive
                  ? "bg-[#0E2B1F] text-[#F6F8F5]"
                  : "text-[#42594D] hover:text-[#0E2B1F]"
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} />
              <span>{tab.label}</span>
              {tab.id === "history" && stats.totalScans > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                    isActive
                      ? "bg-[#C8232C] text-white"
                      : "border border-[#F3C6C8] bg-[#FDF2F2] text-[#C8232C]"
                  }`}
                >
                  {stats.totalScans}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === "scanner" && (
        <div className="space-y-8">
          <LeafScannerPanel
            onScanComplete={() => setRefreshTick((n) => n + 1)}
            onOpenArchive={() => setActiveTab("history")}
          />

          {/* Field Intelligence Row: Distribution + Recent Log */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Category Distribution */}
            <div className="rounded-2xl border border-[#D5E2D8] bg-white p-5 sm:p-6 lg:col-span-5">
              <h2 className="font-display text-lg font-bold text-[#0E2B1F]">
                Category Distribution
              </h2>
              <p className="mt-0.5 text-xs text-[#42594D]">
                Share of archived scans by detected leaf class.
              </p>

              {distribution.length === 0 ? (
                <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#B9CBBF] bg-[#EBF2EC]/50 p-6 text-center">
                  <PressedLeafEmptyMark className="mb-2 h-10 w-10" />
                  <p className="text-xs font-medium text-[#0E2B1F]">
                    No distribution data yet
                  </p>
                  <p className="mt-0.5 text-xs text-[#42594D]">
                    Complete a leaf scan above to chart category frequencies.
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-3.5">
                  {distribution.map((entry) => (
                    <div key={entry.slug} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-semibold text-[#0E2B1F]">
                          {entry.info.name}
                        </span>
                        <span className="shrink-0 font-mono text-[#42594D]">
                          {entry.count} ({entry.pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EBF2EC]">
                        <div
                          className={`h-full rounded-full ${
                            entry.slug === "healthy"
                              ? "bg-[#0E2B1F]"
                              : "bg-[#C8232C]"
                          }`}
                          style={{ width: `${Math.max(4, entry.pct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Field Log */}
            <div className="rounded-2xl border border-[#D5E2D8] bg-white p-5 sm:p-6 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0E2B1F]">
                    Recent Field Log
                  </h2>
                  <p className="mt-0.5 text-xs text-[#42594D]">
                    Latest leaf screenings archived from camera or upload.
                  </p>
                </div>
                {recentFive.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("history")}
                    className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-[#D5E2D8] px-3 py-1.5 text-xs font-semibold text-[#0E2B1F] hover:border-[#0E2B1F]"
                  >
                    <span>All Records</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                )}
              </div>

              {recentFive.length === 0 ? (
                <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#B9CBBF] bg-[#EBF2EC]/50 p-6 text-center">
                  <PressedLeafEmptyMark className="mb-2 h-10 w-10" />
                  <p className="text-xs font-medium text-[#0E2B1F]">
                    No field scans logged yet
                  </p>
                  <p className="mt-0.5 text-xs text-[#42594D]">
                    Use Live Camera or Sample Leaf above to create your first
                    entry.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {recentFive.map((scan) => {
                    const info = getDiseaseBySlug(scan.prediction);
                    return (
                      <div
                        key={scan.id}
                        className="flex items-center gap-3 rounded-xl border border-[#D5E2D8] bg-[#F6F8F5] p-2.5"
                      >
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#D5E2D8] bg-white">
                          <Image
                            src={scan.imageThumbnail}
                            alt={scan.imageName}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-semibold text-[#0E2B1F]">
                              {info.name}
                            </p>
                            <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-[#0E2B1F]">
                              {scan.confidence.toFixed(1)}%
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-[#42594D]">
                            <span className="truncate">{scan.imageName}</span>
                            <span className="shrink-0">
                              {formatTimestamp(scan.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "history" && (
        <HistoryView
          embedded
          refreshKey={refreshTick}
          onRecordsChanged={() => setRefreshTick((n) => n + 1)}
          onStartNewScan={() => setActiveTab("scanner")}
        />
      )}

      {activeTab === "reference" && (
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#0E2B1F]">
              10-Class Pathology Reference
            </h2>
            <p className="text-sm text-[#42594D]">
              Filter by pathogen type to compare visual markers and cultural
              management practices.
            </p>
          </div>
          <DiseaseGuide />
        </div>
      )}
    </div>
  );
}
