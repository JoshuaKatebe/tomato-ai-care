"use client";

import { useState } from "react";
import { CheckCircle2, Eye } from "lucide-react";
import { CategoryBadge, SeverityBadge } from "@/components/SeverityBadge";
import { DISEASE_LIST, type PathogenCategory } from "@/lib/diseases";

const CATEGORIES: Array<"All" | PathogenCategory> = [
  "All",
  "Fungal",
  "Bacterial",
  "Oomycete",
  "Viral",
  "Pest",
  "Healthy",
];

export function DiseaseGuide() {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | PathogenCategory
  >("All");

  const filtered =
    selectedCategory === "All"
      ? DISEASE_LIST
      : DISEASE_LIST.filter((item) => item.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-[#C8232C] bg-[#C8232C] text-white"
                  : "border-[#DCE6DF] bg-white text-[#4D6257] hover:border-[#C8232C] hover:text-[#C8232C]"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {filtered.map((disease) => (
          <article
            key={disease.slug}
            className={`flex flex-col justify-between rounded-2xl border p-6 ${
              disease.slug === "healthy"
                ? "border-emerald-200 bg-emerald-50/40"
                : "border-[#DCE6DF] bg-white"
            }`}
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#C8232C]">
                  CATEGORY {disease.index}
                </span>
                <div className="flex items-center gap-2">
                  <CategoryBadge category={disease.category} />
                  <SeverityBadge severity={disease.severity} />
                </div>
              </div>

              <div>
                <h3 className="font-display text-xl font-semibold text-[#0E2B1F]">
                  {disease.name}
                </h3>
                <p className="text-xs italic text-[#4D6257]">
                  {disease.scientificName}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-[#132019]">
                {disease.summary}
              </p>

              <div className="space-y-2 rounded-xl border border-[#DCE6DF] bg-[#F1F6F3] p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0E2B1F]">
                  <Eye className="h-3.5 w-3.5" />
                  Key Visual Markers
                </p>
                <ul className="space-y-1.5 text-xs text-[#132019]">
                  {disease.visualSymptoms.map((symptom) => (
                    <li key={symptom} className="leading-relaxed">
                      &bull; {symptom}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-[#DCE6DF] pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4D6257]">
                Cultural Care Guidance
              </p>
              <ul className="space-y-1.5 text-xs text-[#132019]">
                {disease.culturalCareTips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E2B1F]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
