"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  FileImage,
  FlaskConical,
  Info,
  ShieldAlert,
  Sparkles,
  Sprout,
  UploadCloud,
  X,
} from "lucide-react";
import {
  BotanicalGridBackdrop,
  BotanicalSectionRule,
  BotanicalSpecimenSeal,
  BotanicalUnderline,
  HatchedConfidenceMeter,
  LeafVeinScanner,
  PressedLeafEmptyMark,
  SpecimenCalipers,
} from "@/components/BotanicalSvg";
import {
  CategoryBadge,
  SeverityBadge,
  formatBytes,
  formatTimestamp,
} from "@/components/SeverityBadge";
import type { PredictionRecord } from "@/lib/db/types";
import {
  DISEASE_LIST,
  getDiseaseBySlug,
  type TomatoDiseaseInfo,
} from "@/lib/diseases";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const CAPTURE_TIPS = [
  {
    title: "Natural daylight",
    body: "Photograph leaves in diffused outdoor or greenhouse light to avoid harsh flash glare on lesions.",
  },
  {
    title: "Single leaf focus",
    body: "Fill most of the frame with one symptomatic leaflet against a plain or softly blurred background.",
  },
  {
    title: "Flat blade angle",
    body: "Hold the camera parallel to the leaf blade so concentric rings, spots, and halos remain sharp.",
  },
] as const;

const PIPELINE_STAGES = [
  {
    step: "01",
    label: "Validate",
    detail: "Verify JPEG, PNG, or WebP headers and reject corrupted files.",
  },
  {
    step: "02",
    label: "Preprocess",
    detail: "Auto-orient and normalize resolution server-side for vision input.",
  },
  {
    step: "03",
    label: "Classify",
    detail: "Score against 10 PlantVillage tomato categories with confidence.",
  },
  {
    step: "04",
    label: "Archive",
    detail: "Store prediction metadata and compact thumbnail for field review.",
  },
] as const;

interface PredictResponse {
  record: PredictionRecord;
  disease: TomatoDiseaseInfo;
  latencyMs: number;
}

export function DiagnosticWorkspace() {
  const shouldReduceMotion = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [recentScans, setRecentScans] = useState<PredictionRecord[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);

  const fetchRecentScans = useCallback(async () => {
    try {
      const response = await fetch("/api/predictions?limit=4", {
        cache: "no-store",
      });
      if (response.ok) {
        const data = (await response.json()) as { items?: PredictionRecord[] };
        setRecentScans(data.items ?? []);
      }
    } catch {
      // Keep recent scans empty if request fails
    } finally {
      setLoadingRecent(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/predictions?limit=4", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: PredictionRecord[] } | null) => {
        if (active && data) {
          setRecentScans(data.items ?? []);
        }
      })
      .catch(() => {
        // Leave recent scans empty if network request fails
      })
      .finally(() => {
        if (active) {
          setLoadingRecent(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileSelection = useCallback(
    (file: File | null) => {
      setErrorMessage(null);
      if (!file) return;

      if (file.type && !ACCEPTED_TYPES.has(file.type.toLowerCase())) {
        setErrorMessage(
          "Unsupported image format. Please choose a JPEG, PNG, or WebP photograph."
        );
        return;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        setErrorMessage(
          "File exceeds the 10 MB upload limit. Please compress or crop the image."
        );
        return;
      }

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }

      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
    },
    [previewUrl]
  );

  const handleLoadSampleLeaf = async () => {
    if (isLoadingSample || isAnalyzing) return;
    setIsLoadingSample(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/images/early-blight-specimen.webp");
      if (!res.ok) {
        throw new Error("Sample specimen could not be loaded.");
      }
      const blob = await res.blob();
      const sampleFile = new File([blob], "early-blight-sample.webp", {
        type: "image/webp",
      });
      handleFileSelection(sampleFile);
    } catch {
      setErrorMessage("Could not load the sample leaf image. Please upload a file directly.");
    } finally {
      setIsLoadingSample(false);
    }
  };

  const clearSelection = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrorMessage(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  const handleAnalyze = async () => {
    if (!selectedFile || isAnalyzing) return;
    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/predict", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as PredictResponse & {
        error?: string;
      };

      if (!response.ok) {
        setErrorMessage(
          payload.error || "Unable to classify this image. Please try another file."
        );
        return;
      }

      setResult(payload);
      await fetchRecentScans();
    } catch {
      setErrorMessage(
        "Network error while contacting the classification service. Please retry."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const onDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const droppedFile = event.dataTransfer.files?.[0] ?? null;
    handleFileSelection(droppedFile);
  };

  const activeDisease = result ? result.disease : null;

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
      {/* Section 1: Asymmetric Split Editorial Hero (fits initial viewport) */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-4 sm:px-6 lg:pt-14 lg:pb-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            {...entryMotion(0)}
            className="space-y-6 lg:col-span-6"
          >
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#D4491A]">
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
              Upload a close-up leaf photo to screen across 10 PlantVillage
              categories and archive every field check.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#workbench"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#D4491A] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#B83C12] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E2B1F] focus-visible:ring-offset-2"
              >
                <span>Scan a Leaf</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </a>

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

      {/* Section 2: Interactive Optical Diagnostic Workbench */}
      <section
        id="workbench"
        className="scroll-mt-20 mx-auto max-w-6xl px-4 sm:px-6"
      >
        <div className="mb-8 space-y-2">
          <h2 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#0E2B1F] sm:text-4xl">
            Leaf Screening Workbench
          </h2>
          <p className="max-w-[60ch] text-sm leading-relaxed text-[#42594D] sm:text-base">
            Drop a fresh tomato leaf photograph below or load a sample specimen
            to run an instant 10-class diagnosis.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Optical Specimen Dropzone */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="rounded-2xl border border-[#D5E2D8] bg-white p-5 shadow-[0_14px_40px_-28px_rgba(14,43,31,0.22)] sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#0E2B1F]">
                    Specimen Input
                  </h3>
                  <p className="text-xs text-[#42594D]">
                    JPEG, PNG, or WebP up to 10 MB
                  </p>
                </div>

                {selectedFile ? (
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D5E2D8] px-3 py-1 text-xs font-medium text-[#42594D] transition-colors hover:border-[#0E2B1F] hover:text-[#0E2B1F]"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Clear
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isLoadingSample}
                    onClick={handleLoadSampleLeaf}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D5E2D8] bg-[#EBF2EC] px-3 py-1.5 text-xs font-semibold text-[#0E2B1F] transition-colors hover:border-[#0E2B1F] disabled:opacity-60"
                  >
                    <FlaskConical className="h-3.5 w-3.5 text-[#D4491A]" strokeWidth={1.75} />
                    <span>{isLoadingSample ? "Loading..." : "Try Sample Leaf"}</span>
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) =>
                  handleFileSelection(e.target.files?.[0] ?? null)
                }
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                className="hidden"
                onChange={(e) =>
                  handleFileSelection(e.target.files?.[0] ?? null)
                }
              />

              {!previewUrl ? (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={onDrop}
                  className={`relative flex min-h-[290px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-6 text-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E2B1F] ${
                    isDragging
                      ? "border-[#D4491A] bg-[#FFF4EE]"
                      : "border-[#B9CBBF] bg-[#EBF2EC]/75 hover:border-[#0E2B1F]"
                  }`}
                >
                  <BotanicalGridBackdrop />
                  <SpecimenCalipers active={isDragging} />

                  <div className="relative z-10 flex flex-col items-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#0E2B1F] text-[#F6F8F5]">
                      <UploadCloud className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <p className="text-sm font-semibold text-[#0E2B1F]">
                      Drop a tomato leaf photo here, or click to select
                    </p>
                    <p className="mt-1 max-w-[28ch] text-xs leading-relaxed text-[#42594D]">
                      Center one symptomatic leaflet in natural daylight for
                      accurate lesion screening.
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E2D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0E2B1F]">
                        <FileImage className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Choose File
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          cameraInputRef.current?.click();
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D5E2D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0E2B1F] transition-colors hover:border-[#0E2B1F]"
                      >
                        <Camera className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Use Camera
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#D5E2D8] bg-[#EBF2EC]">
                    <Image
                      src={previewUrl}
                      alt={selectedFile?.name || "Selected tomato leaf preview"}
                      fill
                      unoptimized
                      className="object-contain"
                    />
                    <SpecimenCalipers active={isAnalyzing} />
                  </div>
                  {selectedFile && (
                    <div className="flex items-center justify-between rounded-xl border border-[#D5E2D8] bg-[#F6F8F5] px-3.5 py-2.5 text-xs">
                      <span className="truncate font-medium text-[#0E2B1F]">
                        {selectedFile.name}
                      </span>
                      <span className="ml-3 shrink-0 font-mono text-[#42594D]">
                        {formatBytes(selectedFile.size)}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
                >
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
                    strokeWidth={1.75}
                  />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={!selectedFile || isAnalyzing}
                  onClick={handleAnalyze}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#D4491A] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#B83C12] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Sparkles className="h-4 w-4" strokeWidth={1.75} />
                  <span>{isAnalyzing ? "Scanning Leaf..." : "Run Diagnosis"}</span>
                </button>

                {previewUrl && (
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-[#D5E2D8] bg-white px-4 py-3 text-sm font-semibold text-[#0E2B1F] transition-colors hover:border-[#0E2B1F] disabled:opacity-50"
                  >
                    Replace
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Diagnosis Readout */}
          <div className="lg:col-span-7">
            <div className="h-full rounded-2xl border border-[#D5E2D8] bg-white p-5 shadow-[0_14px_40px_-28px_rgba(14,43,31,0.22)] sm:p-7">
              {isAnalyzing ? (
                <div className="flex h-full min-h-[380px] flex-col items-center justify-center space-y-5 text-center">
                  <LeafVeinScanner />
                  <div className="space-y-1.5">
                    <h3 className="font-display text-xl font-semibold text-[#0E2B1F]">
                      Tracing Foliar Markers
                    </h3>
                    <p className="max-w-[38ch] text-sm text-[#42594D]">
                      Validating image integrity, normalizing leaf framing, and
                      evaluating 10 pathology classes.
                    </p>
                  </div>
                </div>
              ) : result && activeDisease ? (
                <motion.div
                  key={result.record.id}
                  {...entryMotion(0)}
                  className="space-y-6"
                >
                  {!result.record.isLeafDetected && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
                      <ShieldAlert
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-800"
                        strokeWidth={1.75}
                      />
                      <div>
                        <p className="font-semibold">
                          Uncertain Leaf Framing Detected
                        </p>
                        <p className="mt-0.5">
                          This image may not clearly depict a tomato leaf. Try
                          capturing a closer, well-lit foliage photograph.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D5E2D8] pb-5">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <CategoryBadge category={activeDisease.category} />
                        <SeverityBadge severity={activeDisease.severity} />
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[#0E2B1F] sm:text-3xl">
                        {activeDisease.name}
                      </h3>
                      <p className="text-xs italic text-[#42594D]">
                        {activeDisease.scientificName}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#D5E2D8] bg-[#F6F8F5] px-4 py-3 text-right">
                      <span className="block font-mono text-[11px] uppercase tracking-wider text-[#42594D]">
                        Confidence
                      </span>
                      <span className="font-mono text-3xl font-bold tabular-nums text-[#0E2B1F]">
                        {result.record.confidence.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* Hatched SVG Confidence Meter + Observations */}
                  <div className="space-y-3.5">
                    <HatchedConfidenceMeter value={result.record.confidence} />
                    <div className="rounded-xl border border-[#D5E2D8] bg-[#EBF2EC]/70 p-4">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0E2B1F]">
                        Visual Observations
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#0E2B1F]">
                        {result.record.observations}
                      </p>
                    </div>
                  </div>

                  {/* Top 3 Candidates */}
                  <div className="space-y-2">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#42594D]">
                      Top Ranked Candidates
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {result.record.topCandidates.map((candidate, idx) => {
                        const info = getDiseaseBySlug(candidate.disease);
                        return (
                          <div
                            key={candidate.disease}
                            className={`rounded-xl border p-3 ${
                              idx === 0
                                ? "border-[#0E2B1F] bg-[#0E2B1F] text-[#F6F8F5]"
                                : "border-[#D5E2D8] bg-[#F6F8F5] text-[#0E2B1F]"
                            }`}
                          >
                            <span
                              className={`block font-mono text-[11px] ${
                                idx === 0 ? "text-[#E9A389]" : "text-[#42594D]"
                              }`}
                            >
                              Rank {idx + 1}
                            </span>
                            <p className="mt-0.5 truncate text-sm font-semibold">
                              {info.name}
                            </p>
                            <p className="mt-1 font-mono text-sm font-bold tabular-nums">
                              {candidate.confidence.toFixed(1)}%
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Cultural Care Guidance */}
                  <div className="space-y-2.5 rounded-xl border border-[#D5E2D8] bg-[#F6F8F5] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0E2B1F]">
                      <Sprout className="h-4 w-4 text-[#0E2B1F]" strokeWidth={1.75} />
                      <span>Cultural Care Notes</span>
                    </div>
                    <ul className="space-y-1.5 text-sm text-[#0E2B1F]">
                      {activeDisease.culturalCareTips.map((tip) => (
                        <li key={tip} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#D4491A]"
                            strokeWidth={1.75}
                          />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Telemetry + Disclaimer */}
                  <div className="space-y-3 border-t border-[#D5E2D8] pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#42594D]">
                      <div className="flex flex-wrap items-center gap-3">
                        <span>
                          Engine:{" "}
                          <strong className="font-semibold text-[#0E2B1F]">
                            {result.record.provider}
                          </strong>
                        </span>
                        <code className="rounded bg-[#EBF2EC] px-2 py-0.5 font-mono text-[11px] text-[#0E2B1F]">
                          {result.record.modelId}
                        </code>
                        <span className="font-mono tabular-nums">
                          {result.latencyMs}ms
                        </span>
                      </div>
                      <Link
                        href="/history"
                        className="inline-flex items-center gap-1 font-semibold text-[#0E2B1F] transition-colors hover:text-[#D4491A]"
                      >
                        <span>Open Archive</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                      </Link>
                    </div>

                    <div className="flex items-start gap-2.5 rounded-xl bg-[#EBF2EC]/70 p-3 text-xs text-[#42594D]">
                      <Info
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#D4491A]"
                        strokeWidth={1.75}
                      />
                      <p>
                        Decision-support aid only. Confirm any suspected
                        outbreak with a local agronomist before applying crop
                        treatments.
                      </p>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="flex h-full min-h-[380px] flex-col justify-between space-y-6">
                  <div className="space-y-2">
                    <h3 className="font-display text-2xl font-bold text-[#0E2B1F]">
                      Field Capture Checklist
                    </h3>
                    <p className="max-w-[54ch] text-sm leading-relaxed text-[#42594D]">
                      Select or drop a leaf image on the left, then click{" "}
                      <strong className="font-semibold text-[#0E2B1F]">
                        Run Diagnosis
                      </strong>{" "}
                      for a full pathology readout and automatic history log.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {CAPTURE_TIPS.map((tip, idx) => (
                      <div
                        key={tip.title}
                        className="rounded-xl border border-[#D5E2D8] bg-[#F6F8F5] p-4"
                      >
                        <span className="font-mono text-xs font-semibold text-[#D4491A]">
                          0{idx + 1}
                        </span>
                        <p className="mt-1.5 font-display text-sm font-semibold text-[#0E2B1F]">
                          {tip.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#42594D]">
                          {tip.body}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5 border-t border-[#D5E2D8] pt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0E2B1F]">
                        Screened Categories
                      </span>
                      <Link
                        href="/diseases"
                        className="font-semibold text-[#D4491A] hover:underline"
                      >
                        Full Reference
                      </Link>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {DISEASE_LIST.map((item) => (
                        <span
                          key={item.slug}
                          className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                            item.slug === "healthy"
                              ? "border-[#0E2B1F]/25 bg-[#0E2B1F] text-[#F6F8F5]"
                              : "border-[#D5E2D8] bg-[#EBF2EC] text-[#0E2B1F]"
                          }`}
                        >
                          {item.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Asymmetric 4-Cell Editorial Field Bento */}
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
                Spot share dark spotting patterns. Visual AI screening highlights
                the most probable match and runner-up candidates side by side.
              </p>
            </div>
          </div>

          {/* Cell 2: Deep Botanical Metric & Class Cell */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-[#0E2B1F] p-6 text-[#F6F8F5] sm:p-7 md:col-span-5">
            <BotanicalGridBackdrop tone="dark" />
            <div className="relative z-10 space-y-3">
              <span className="font-display block text-6xl font-bold tracking-tight text-[#F6F8F5]">
                10
              </span>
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
                    <span className="mt-0.5 shrink-0 font-mono text-xs font-bold text-[#D4491A]">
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

      {/* Section 4: Recent Field Archive Strip */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#D5E2D8] pb-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#0E2B1F] sm:text-3xl">
              Recent Field Archive
            </h2>
            <p className="text-sm text-[#42594D]">
              Latest tomato leaf scans logged to your active database.
            </p>
          </div>
          <Link
            href="/history"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D5E2D8] bg-white px-4 py-2 text-xs font-semibold text-[#0E2B1F] transition-colors hover:border-[#0E2B1F]"
          >
            <span>View All Records</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </Link>
        </div>

        {loadingRecent ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((slot) => (
              <div
                key={slot}
                className="h-28 animate-pulse rounded-2xl border border-[#D5E2D8] bg-[#EBF2EC]"
              />
            ))}
          </div>
        ) : recentScans.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#B9CBBF] bg-[#EBF2EC]/60 px-6 py-10 text-center">
            <PressedLeafEmptyMark className="mb-3 h-12 w-12" />
            <p className="font-display text-base font-semibold text-[#0E2B1F]">
              No leaf scans archived yet
            </p>
            <p className="mt-1 max-w-[38ch] text-xs leading-relaxed text-[#42594D]">
              Upload a photograph or load the sample specimen in the workbench
              above to create your first diagnostic record.
            </p>
            <a
              href="#workbench"
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0E2B1F] px-4 py-2 text-xs font-semibold text-[#F6F8F5] transition-colors hover:bg-[#17402F]"
            >
              <span>Go to Workbench</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentScans.map((scan) => {
              const info = getDiseaseBySlug(scan.prediction);
              return (
                <Link
                  key={scan.id}
                  href="/history"
                  className="group flex items-center gap-3.5 rounded-2xl border border-[#D5E2D8] bg-white p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0E2B1F]"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#D5E2D8] bg-[#EBF2EC]">
                    <Image
                      src={scan.imageThumbnail}
                      alt={scan.imageName}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold text-[#0E2B1F] group-hover:text-[#D4491A]">
                      {info.name}
                    </p>
                    <p className="truncate text-xs text-[#42594D]">
                      {scan.imageName}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px]">
                      <span className="shrink-0 font-mono font-bold tabular-nums text-[#0E2B1F]">
                        {scan.confidence.toFixed(1)}%
                      </span>
                      <span className="truncate text-right text-[#42594D]">
                        {formatTimestamp(scan.createdAt)}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
