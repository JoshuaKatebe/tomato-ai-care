"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Camera, Database, Sparkles } from "lucide-react";
import {
  BotanicalGridBackdrop,
  BotanicalSectionRule,
  BotanicalSpecimenSeal,
  BotanicalUnderline,
  SpecimenCalipers,
} from "@/components/BotanicalSvg";

const PIPELINE_STAGES = [
  {
    step: "01",
    label: "Capture or Upload",
    detail: "Snap a live photo with your device camera or drop a JPEG, PNG, or WebP.",
  },
  {
    step: "02",
    label: "Validate & Normalize",
    detail: "Verify file integrity and standardize foliage framing server-side.",
  },
  {
    step: "03",
    label: "10-Class Vision",
    detail: "Classify across 10 PlantVillage tomato categories with confidence scores.",
  },
  {
    step: "04",
    label: "Archive & Export",
    detail: "Log every field check to Postgres or local storage and export CSV reports.",
  },
] as const;

const WORKSPACE_HIGHLIGHTS = [
  {
    icon: Camera,
    title: "Live Camera Viewfinder",
    body: "Use your rear phone camera or desktop webcam directly inside the dashboard with optical reticle framing.",
  },
  {
    icon: Sparkles,
    title: "Structured AI Readout",
    body: "Inspect top-3 ranked disease candidates, visual symptom notes, and safe cultural sanitation practices.",
  },
  {
    icon: Database,
    title: "Field Analytics & History",
    body: "Track healthy foliage rates, category distributions, searchable logs, and one-click CSV exports.",
  },
] as const;

export function LandingPage() {
  const shouldReduceMotion = useReducedMotion();

  const entryMotion = (delay = 0) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: {
            type: "spring" as const,
            stiffness: 115,
            damping: 22,
            delay,
          },
        };

  return (
    <div className="space-y-16 pb-20">
      {/* Section 1: Asymmetric Split Editorial Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-4 sm:px-6 lg:pt-14 lg:pb-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            {...entryMotion(0)}
            className="space-y-6 lg:col-span-6"
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-[#F3C6C8] bg-[#FDF2F2] px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#C8232C]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#C8232C]"
              />
              Tomato Foliar Diagnostics
            </p>

            <h1 className="font-display text-4xl font-bold tracking-[-0.03em] leading-[1.08] text-[#0E2B1F] sm:text-5xl lg:text-[3.4rem]">
              Identify tomato{" "}
              <span className="relative inline-block pb-1">
                <span>leaf disease</span>
                <BotanicalUnderline className="absolute -bottom-1 left-0 h-3.5 w-full" />
              </span>{" "}
              in seconds.
            </h1>

            <p className="max-w-[50ch] text-base leading-relaxed text-[#42594D]">
              Snap a live leaf photo or upload a close-up to screen across 10
              PlantVillage categories and track crop health.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#C8232C] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(200,35,44,0.65)] transition-all duration-200 hover:bg-[#A61B22] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8232C] focus-visible:ring-offset-2"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </Link>

              <Link
                href="/diseases"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-[#0E2B1F]/25 bg-white px-6 py-3 text-sm font-semibold text-[#0E2B1F] transition-all duration-200 hover:border-[#0E2B1F] hover:bg-[#EBF2EC] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E2B1F] focus-visible:ring-offset-2"
              >
                Explore 10 Classes
              </Link>
            </div>
          </motion.div>

          <motion.div
            {...entryMotion(0.1)}
            className="relative lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-2xl border border-[#D5E2D8] bg-white p-2.5 shadow-[0_24px_60px_-28px_rgba(14,43,31,0.28)]">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#EBF2EC]">
                <Image
                  src="/images/leaf-venation.webp"
                  alt="Macro photograph of sunlit green tomato leaf venation"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <SpecimenCalipers tone="photo" />
            </div>

            <BotanicalSpecimenSeal className="pointer-events-none absolute -bottom-7 -left-6 hidden h-28 w-28 drop-shadow-xs sm:block" />
          </motion.div>
        </div>
      </section>

      <BotanicalSectionRule />

      {/* Section 2: Asymmetric 4-Cell Editorial Field Bento */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 space-y-2">
          <h2 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#0E2B1F] sm:text-4xl">
            Built for greenhouse and field checks
          </h2>
          <p className="max-w-[58ch] text-sm leading-relaxed text-[#42594D] sm:text-base">
            Focused exclusively on tomato leaf pathology so commercial growers,
            extension officers, and students can separate look-alike symptoms
            early.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          {/* Cell 1: Specimen Macro Photo Card */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-[#D5E2D8] bg-white md:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EBF2EC]">
              <Image
                src="/images/early-blight-specimen.webp"
                alt="Close-up tomato leaf showing concentric brown early blight lesions"
                fill
                sizes="(max-width: 768px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
            <div className="space-y-2 p-6">
              <h3 className="font-display text-xl font-bold text-[#0E2B1F]">
                Separate overlapping foliar lesions
              </h3>
              <p className="text-sm leading-relaxed text-[#42594D]">
                Early Blight, Target Spot, Septoria Leaf Spot, and Bacterial
                Spot share dark spotting patterns. Visual AI screening
                highlights the most probable match and runner-up candidates side
                by side.
              </p>
            </div>
          </div>

          {/* Cell 2: Deep Botanical Metric & Class Cell */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border-t-4 border-t-[#C8232C] bg-[#0E2B1F] p-6 text-[#F6F8F5] sm:p-7 md:col-span-5">
            <BotanicalGridBackdrop tone="dark" />
            <div className="relative z-10 space-y-3">
              <div className="flex items-baseline gap-3">
                <span className="font-display block text-6xl font-bold tracking-tight text-[#F6F8F5]">
                  10
                </span>
                <span className="inline-flex items-center rounded-full border border-[#C8232C]/50 bg-[#C8232C]/25 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#F8B4B7]">
                  Classes
                </span>
              </div>
              <h3 className="font-display text-xl font-semibold">
                PlantVillage Tomato Leaf Classes
              </h3>
              <p className="text-sm leading-relaxed text-[#CFE0D4]">
                Covers nine major bacterial, fungal, oomycete, viral, and mite
                disorders alongside healthy baseline foliage.
              </p>
            </div>

            <div className="relative z-10 mt-6 flex flex-wrap gap-2">
              {["Fungal", "Bacterial", "Oomycete", "Viral", "Pest", "Healthy"].map(
                (group) => (
                  <span
                    key={group}
                    className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-[#F6F8F5]"
                  >
                    {group}
                  </span>
                )
              )}
            </div>
          </div>

          {/* Cell 3: Botanical Grid Pipeline Card */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#D5E2D8] bg-[#EBF2EC] p-6 sm:p-7 md:col-span-5">
            <BotanicalGridBackdrop tone="light" />
            <div className="relative z-10 space-y-5">
              <h3 className="font-display text-xl font-bold text-[#0E2B1F]">
                End-to-end screening pipeline
              </h3>
              <div className="space-y-3.5">
                {PIPELINE_STAGES.map((stage) => (
                  <div key={stage.step} className="flex items-start gap-3">
                    <span className="mt-0.5 shrink-0 rounded-md border border-[#F3C6C8] bg-[#FDF2F2] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#C8232C]">
                      {stage.step}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#0E2B1F]">
                        {stage.label}
                      </p>
                      <p className="text-xs leading-relaxed text-[#42594D]">
                        {stage.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 mt-6 rounded-xl border border-[#D5E2D8] bg-white/85 p-4">
              <p className="font-display text-sm font-semibold text-[#0E2B1F]">
                Hybrid cloud ready
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#42594D]">
                Runs locally with zero setup today, then switches automatically
                to Google Gemini, Amazon Bedrock, and Neon Postgres when keys
                are configured.
              </p>
            </div>
          </div>

          {/* Cell 4: Field Grower Photography Card */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-[#D5E2D8] bg-white md:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EBF2EC]">
              <Image
                src="/images/grower-field.webp"
                alt="Tomato grower inspecting healthy greenhouse foliage"
                fill
                sizes="(max-width: 768px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
            <div className="space-y-2 p-6">
              <h3 className="font-display text-xl font-bold text-[#0E2B1F]">
                Decision support, not chemical prescriptions
              </h3>
              <p className="text-sm leading-relaxed text-[#42594D]">
                Every result pairs structured confidence metrics with safe
                cultural sanitation notes and archives cleanly for follow-up
                with local agricultural extension specialists.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Inside the Field Dashboard */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl border border-[#D5E2D8] bg-white p-7 sm:p-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#0E2B1F]">
              Everything inside one diagnostic workspace
            </h2>
            <p className="text-sm leading-relaxed text-[#42594D] sm:text-base">
              Move directly from capturing a fresh leaf on camera to reviewing
              crop health metrics and exporting your field history.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WORKSPACE_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#D5E2D8] bg-[#F6F8F5] p-5 transition-colors hover:border-[#F3C6C8]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F3C6C8] bg-[#FDF2F2] text-[#C8232C]">
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-[#0E2B1F]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#42594D]">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#D5E2D8] pt-6">
            <p className="text-sm text-[#42594D]">
              Ready to screen your first tomato leaf or test with a sample
              specimen?
            </p>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#C8232C] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(200,35,44,0.65)] transition-all duration-200 hover:bg-[#A61B22] active:scale-[0.98]"
            >
              <span>Open Dashboard</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
