"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  RefreshCw,
  SwitchCamera,
  UploadCloud,
  X,
} from "lucide-react";
import { SpecimenCalipers } from "@/components/BotanicalSvg";

interface CameraCaptureProps {
  onCapture: (file: File) => void;
  onClose: () => void;
  onFallbackUpload: () => void;
}

type FacingMode = "environment" | "user";

export function CameraCapture({
  onCapture,
  onClose,
  onFallbackUpload,
}: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facingMode, setFacingMode] = useState<FacingMode>("environment");
  const [status, setStatus] = useState<"initializing" | "ready" | "error">(
    "initializing"
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(
    async (mode: FacingMode) => {
      stopStream();
      setStatus("initializing");
      setErrorMessage(null);

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setStatus("error");
        setErrorMessage(
          "Live camera access is not supported in this browser context. Use HTTPS or localhost, or upload a leaf photo directly."
        );
        return;
      }

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: mode },
              width: { ideal: 1280 },
              height: { ideal: 960 },
            },
            audio: false,
          });
        } catch {
          // Retry with unconstrained default camera if preferred facingMode fails
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        if (navigator.mediaDevices.enumerateDevices) {
          try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoInputs = devices.filter((d) => d.kind === "videoinput");
            setHasMultipleCameras(videoInputs.length > 1);
          } catch {
            setHasMultipleCameras(false);
          }
        }

        setStatus("ready");
      } catch (err) {
        stopStream();
        setStatus("error");
        const name = err instanceof Error ? err.name : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setErrorMessage(
            "Camera permission was denied. Allow camera access in your browser bar and retry, or choose a file instead."
          );
        } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          setErrorMessage(
            "No camera was detected on this device. You can upload an existing tomato leaf photograph instead."
          );
        } else {
          setErrorMessage(
            "Unable to start the camera feed. Another application may be using the camera."
          );
        }
      }
    },
    [stopStream]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void startCamera(facingMode);
    }, 0);
    return () => {
      clearTimeout(timer);
      stopStream();
    };
  }, [facingMode, startCamera, stopStream]);

  const handleToggleCamera = () => {
    setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
  };

  const handleCaptureFrame = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const timestamp = new Date()
          .toISOString()
          .replace(/[:.]/g, "-")
          .slice(0, 19);
        const capturedFile = new File([blob], `camera-leaf-${timestamp}.jpg`, {
          type: "image/jpeg",
        });
        stopStream();
        onCapture(capturedFile);
      },
      "image/jpeg",
      0.92
    );
  };

  const handleCancel = () => {
    stopStream();
    onClose();
  };

  return (
    <div className="space-y-3.5">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#D5E2D8] bg-[#0E2B1F]">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`h-full w-full object-cover ${
            status === "ready" ? "opacity-100" : "opacity-0"
          }`}
        />

        {status === "ready" && <SpecimenCalipers tone="photo" />}

        {status === "initializing" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center text-[#F6F8F5]">
            <Camera className="h-7 w-7 animate-pulse text-[#F59A9E]" strokeWidth={1.75} />
            <p className="text-sm font-medium">Starting camera viewfinder...</p>
            <p className="text-xs text-[#CFE0D4]">
              Grant browser camera permission if prompted.
            </p>
          </div>
        )}

        {status === "error" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#F6F8F5] p-6 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-100 text-amber-900">
              <AlertTriangle className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div className="space-y-1">
              <p className="font-display text-sm font-semibold text-[#0E2B1F]">
                Camera Unavailable
              </p>
              <p className="max-w-[34ch] text-xs leading-relaxed text-[#42594D]">
                {errorMessage}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => void startCamera(facingMode)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D5E2D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0E2B1F] hover:border-[#0E2B1F]"
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                Retry Camera
              </button>
              <button
                type="button"
                onClick={() => {
                  stopStream();
                  onFallbackUpload();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0E2B1F] px-3.5 py-1.5 text-xs font-semibold text-[#F6F8F5] hover:bg-[#17402F]"
              >
                <UploadCloud className="h-3.5 w-3.5" strokeWidth={1.75} />
                Upload Instead
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={status !== "ready"}
            onClick={handleCaptureFrame}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#C8232C] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(200,35,44,0.65)] transition-all hover:bg-[#A61B22] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
          >
            <Camera className="h-4 w-4" strokeWidth={1.75} />
            <span>Capture Leaf</span>
          </button>

          {hasMultipleCameras && status === "ready" && (
            <button
              type="button"
              onClick={handleToggleCamera}
              title="Switch front or rear camera"
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D5E2D8] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0E2B1F] hover:border-[#0E2B1F]"
            >
              <SwitchCamera className="h-4 w-4" strokeWidth={1.75} />
              <span>Flip</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleCancel}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D5E2D8] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#42594D] hover:border-[#0E2B1F] hover:text-[#0E2B1F]"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Close Camera</span>
        </button>
      </div>
    </div>
  );
}
