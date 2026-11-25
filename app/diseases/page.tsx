import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Info,
  Layers,
  MinusCircle,
} from "lucide-react";
import { DiseaseGuide } from "@/components/DiseaseGuide";

const WORKFLOW_STEPS = [
  { num: "01", title: "Upload", desc: "User selects tomato leaf image" },
  { num: "02", title: "Validate", desc: "System verifies file integrity" },
  { num: "03", title: "Preprocess", desc: "Image resized and normalized" },
  { num: "04", title: "Classify", desc: "AI model predicts disease class" },
  { num: "05", title: "Display", desc: "UI presents prediction result" },
  { num: "06", title: "Save", desc: "Database logs diagnostic record" },
];

export default function DiseasesPage() {
  return (
    <div className="space-y-12 pb-16">
      <section className="border-b border-[#DCE6DF] bg-[#F1F6F3]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#F3C6C8] bg-[#FDF2F2] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#C8232C]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#C8232C]"
                />
                Project Blueprint &amp; Pathology Reference
              </p>
              <h1 className="font-display text-3xl font-semibold text-[#0E2B1F] sm:text-4xl">
                10 Tomato Leaf Categories
              </h1>
              <p className="text-sm leading-relaxed text-[#4D6257] sm:text-base">
                Reference benchmark aligned with the PlantVillage tomato foliar
                dataset, supporting early recognition for tomato growers,
                extension officers, students, and home cultivators.
              </p>
            </div>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 self-start whitespace-nowrap rounded-full bg-[#C8232C] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(200,35,44,0.65)] transition-colors hover:bg-[#A61B22]"
            >
              Open Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#C8232C]" />
          <h2 className="font-display text-xl font-semibold text-[#0E2B1F]">
            Runtime Diagnostic Pipeline
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step.num}
              className="rounded-xl border border-[#DCE6DF] border-t-2 border-t-[#C8232C] bg-white p-4"
            >
              <span className="font-mono text-xs font-semibold text-[#C8232C]">
                {step.num}
              </span>
              <p className="mt-1 font-display text-base font-semibold text-[#0E2B1F]">
                {step.title}
              </p>
              <p className="mt-1 text-xs text-[#4D6257]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-950">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              In Scope (v1.0)
            </div>
            <ul className="mt-3 space-y-2 text-sm text-[#132019]">
              <li>&bull; Tomato leaf disease identification across 10 classes</li>
              <li>&bull; Image upload, validation, and server preprocessing</li>
              <li>
                &bull; AI vision classification (Gemini / Amazon Bedrock / local
                fallback)
              </li>
              <li>&bull; Prediction result readout and persistent history</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-950">
              <MinusCircle className="h-4 w-4 text-amber-700" />
              Out of Scope (v1.0)
            </div>
            <ul className="mt-3 space-y-2 text-sm text-[#132019]">
              <li>&bull; Multi-crop disease detection</li>
              <li>&bull; Root, stem, or fruit pathology analysis</li>
              <li>&bull; Automated chemical or pesticide prescriptions</li>
            </ul>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#F3C6C8] bg-[#FDF2F2] p-4 text-xs text-[#4D6257]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C8232C]" />
          <p>
            Tomato AI Care is a decision-support aid only and complements rather
            than replaces professional agronomic advice.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-[#0E2B1F]">
            Pathology Reference Directory
          </h2>
          <p className="text-sm text-[#4D6257]">
            Filter by pathogen category to inspect visual symptoms and cultural
            management practices.
          </p>
        </div>

        <DiseaseGuide />
      </section>
    </div>
  );
}
