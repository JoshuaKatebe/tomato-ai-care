import type { DiseaseSeverity, PathogenCategory } from "@/lib/diseases";

export function SeverityBadge({ severity }: { severity: DiseaseSeverity }) {
  const styles: Record<DiseaseSeverity, string> = {
    None: "border-emerald-200 bg-emerald-50 text-emerald-900",
    Moderate: "border-amber-200 bg-amber-50 text-amber-900",
    High: "border-red-200 bg-red-50 text-red-900",
  };

  const label =
    severity === "None"
      ? "Baseline Healthy"
      : severity === "Moderate"
        ? "Moderate Risk"
        : "High Risk";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[severity]}`}
    >
      {label}
    </span>
  );
}

export function CategoryBadge({ category }: { category: PathogenCategory }) {
  const styles: Record<PathogenCategory, string> = {
    Healthy: "border-emerald-200 bg-emerald-50 text-emerald-900",
    Bacterial: "border-stone-200 bg-stone-100 text-stone-800",
    Fungal: "border-orange-200 bg-orange-50 text-orange-900",
    Oomycete: "border-rose-200 bg-rose-50 text-rose-900",
    Viral: "border-purple-200 bg-purple-50 text-purple-900",
    Pest: "border-yellow-200 bg-yellow-50 text-yellow-900",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[category]}`}
    >
      {category}
    </span>
  );
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
