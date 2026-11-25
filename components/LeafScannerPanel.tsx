"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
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
  HatchedConfidenceMeter,
  LeafVeinScanner,
  SpecimenCalipers,
} from "@/components/BotanicalSvg";
import { CameraCapture } from "@/components/CameraCapture";
import {
  CategoryBadge,
  SeverityBadge,
  formatBytes,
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
    body: "Hold leaves in diffused light so spots and halos remain sharp without glare.",
  },
  {
    title: "Single leaflet focus",
    body: "Center one symptomatic leaflet inside the optical corner brackets.",
  },
  {
    title: "Flat blade angle",
    body: "Keep the lens parallel to the leaf blade for accurate lesion contrast.",
  },
] as const;

export interface PredictResponse {
  record: PredictionRecord;
  disease: TomatoDiseaseInfo;
  latencyMs: number;
}

interface LeafScannerPanelProps {
  onScanComplete?: (payload: PredictResponse) => void;
  onOpenArchive?: () => void;
  initialCameraOpen?: boolean;
}

export function LeafScannerPanel({
  onScanComplete,
  onOpenArchive,
  initialCameraOpen = false,
}: LeafScannerPanelProps) {
  const shouldReduceMotion = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [cameraOpen, setCameraOpen] = useState(initialCameraOpen);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<PredictResponse | null>(null);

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

      setCameraOpen(false);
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
      setErrorMessage(
        "Could not load the sample leaf image. Please upload or capture a photo directly."
      );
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
          payload.error ||
            "Unable to classify this image. Please try another file."
        );
        return;
      }

      setResult(payload);
      onScanComplete?.(payload);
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

  const revealProps = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { type: "spring" as const, stiffness: 120, damping: 22 },
      };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Column: Camera / Upload Specimen Input */}
      <div className="lg:col-span-5">
        <div className="rounded-2xl border border-[#D5E2D8] bg-white p-5 shadow-[0_14px_40px_-28px_rgba(14,43,31,0.18)] sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#0E2B1F]">
                Leaf Capture &amp; Upload
              </h2>
              <p className="text-xs text-[#42594D]">
                Live camera viewfinder or JPEG, PNG, WebP up to 10 MB
              </p>
            </div>

            {selectedFile && !cameraOpen ? (
              <button
                type="button"
                onClick={clearSelection}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D5E2D8] px-3 py-1 text-xs font-medium text-[#42594D] transition-colors hover:border-[#0E2B1F] hover:text-[#0E2B1F]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                Clear
              </button>
            ) : !cameraOpen ? (
              <button
                type="button"
                disabled={isLoadingSample}
                onClick={handleLoadSampleLeaf}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#F3C6C8] bg-[#FDF2F2] px-3 py-1.5 text-xs font-semibold text-[#0E2B1F] transition-colors hover:border-[#C8232C] disabled:opacity-60"
              >
                <FlaskConical
                  className="h-3.5 w-3.5 text-[#C8232C]"
                  strokeWidth={1.75}
                />
                <span>{isLoadingSample ? "Loading..." : "Sample Leaf"}</span>
              </button>
            ) : null}
          </div>

          {/* Mode Toggle Pills */}
          <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-full border border-[#D5E2D8] bg-[#EBF2EC] p-1">
            <button
              type="button"
              onClick={() => setCameraOpen(false)}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                !cameraOpen
                  ? "bg-[#0E2B1F] text-[#F6F8F5]"
                  : "text-[#42594D] hover:text-[#0E2B1F]"
              }`}
            >
              <UploadCloud className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Upload Photo</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setErrorMessage(null);
                setCameraOpen(true);
              }}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                cameraOpen
                  ? "bg-[#0E2B1F] text-[#F6F8F5]"
                  : "text-[#42594D] hover:text-[#0E2B1F]"
              }`}
            >
              <Camera className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Live Camera</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleFileSelection(e.target.files?.[0] ?? null)}
          />

          {cameraOpen ? (
            <CameraCapture
              onCapture={(file) => handleFileSelection(file)}
              onClose={() => setCameraOpen(false)}
              onFallbackUpload={() => {
                setCameraOpen(false);
                fileInputRef.current?.click();
              }}
            />
          ) : !previewUrl ? (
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
              className={`relative flex min-h-[270px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-6 text-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E2B1F] ${
                isDragging
                  ? "border-[#C8232C] bg-[#FDF2F2]"
                  : "border-[#B9CBBF] bg-[#EBF2EC]/75 hover:border-[#C8232C]/60"
              }`}
            >
              <BotanicalGridBackdrop />
              <SpecimenCalipers active={isDragging} />

              <div className="relative z-10 flex flex-col items-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#0E2B1F] text-[#F6F8F5]">
                  <UploadCloud className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <p className="text-sm font-semibold text-[#0E2B1F]">
                  Drop a tomato leaf photo here, or click to browse
                </p>
                <p className="mt-1 max-w-[28ch] text-xs leading-relaxed text-[#42594D]">
                  Switch to Live Camera above to capture a leaf directly with
                  your webcam or phone camera.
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
                      setCameraOpen(true);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D5E2D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0E2B1F] transition-colors hover:border-[#0E2B1F]"
                  >
                    <Camera className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Open Camera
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

          {!cameraOpen && (
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={!selectedFile || isAnalyzing}
                onClick={handleAnalyze}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#C8232C] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(200,35,44,0.65)] transition-all duration-200 hover:bg-[#A61B22] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
              >
                <Sparkles className="h-4 w-4" strokeWidth={1.75} />
                <span>
                  {isAnalyzing ? "Scanning Leaf..." : "Run Diagnosis"}
                </span>
              </button>

              {previewUrl && (
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => setCameraOpen(true)}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#D5E2D8] bg-white px-4 py-3 text-sm font-semibold text-[#0E2B1F] transition-colors hover:border-[#0E2B1F] disabled:opacity-50"
                >
                  <Camera className="h-4 w-4" strokeWidth={1.75} />
                  <span>Retake</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Structured Diagnosis Readout */}
      <div className="lg:col-span-7">
        <div className="h-full rounded-2xl border border-[#D5E2D8] bg-white p-5 shadow-[0_14px_40px_-28px_rgba(14,43,31,0.18)] sm:p-7">
          {isAnalyzing ? (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center space-y-5 text-center">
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
              {...revealProps}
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
                            ? "border-[#0E2B1F] border-t-2 border-t-[#C8232C] bg-[#0E2B1F] text-[#F6F8F5]"
                            : "border-[#D5E2D8] bg-[#F6F8F5] text-[#0E2B1F]"
                        }`}
                      >
                        <span
                          className={`block font-mono text-[11px] ${
                            idx === 0 ? "text-[#F59A9E]" : "text-[#42594D]"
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

              <div className="space-y-2.5 rounded-xl border border-[#D5E2D8] bg-[#F6F8F5] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0E2B1F]">
                  <Sprout
                    className="h-4 w-4 text-[#0E2B1F]"
                    strokeWidth={1.75}
                  />
                  <span>Cultural Care Notes</span>
                </div>
                <ul className="space-y-1.5 text-sm text-[#0E2B1F]">
                  {activeDisease.culturalCareTips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#C8232C]"
                        strokeWidth={1.75}
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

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
                  {onOpenArchive && (
                    <button
                      type="button"
                      onClick={onOpenArchive}
                      className="cursor-pointer font-semibold text-[#0E2B1F] transition-colors hover:text-[#C8232C]"
                    >
                      View in Field History
                    </button>
                  )}
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-[#F3C6C8] bg-[#FDF2F2] p-3 text-xs text-[#42594D]">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#C8232C]"
                    strokeWidth={1.75}
                  />
                  <p>
                    Decision-support aid only. Confirm any suspected outbreak
                    with a local agronomist before applying crop treatments.
                  </p>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="flex h-full min-h-[360px] flex-col justify-between space-y-6">
              <div className="space-y-2">
                <h3 className="font-display text-2xl font-bold text-[#0E2B1F]">
                  Ready to Screen Foliage
                </h3>
                <p className="max-w-[54ch] text-sm leading-relaxed text-[#42594D]">
                  Capture a tomato leaf using the{" "}
                  <strong className="font-semibold text-[#0E2B1F]">
                    Live Camera
                  </strong>{" "}
                  or upload a photograph, then click{" "}
                  <strong className="font-semibold text-[#0E2B1F]">
                    Run Diagnosis
                  </strong>{" "}
                  to log a full 10-class prediction.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {CAPTURE_TIPS.map((tip, idx) => (
                  <div
                    key={tip.title}
                    className="rounded-xl border border-[#D5E2D8] border-t-2 border-t-[#C8232C] bg-[#F6F8F5] p-4"
                  >
                    <span className="font-mono text-xs font-semibold text-[#C8232C]">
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
                <p className="text-xs font-semibold text-[#0E2B1F]">
                  10 Recognized PlantVillage Tomato Categories
                </p>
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
  );
}
