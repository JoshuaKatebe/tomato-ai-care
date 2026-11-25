"use client";

import { useId } from "react";

/**
 * Bespoke Tomato AI Care brand mark:
 * Optical focus ring enclosing a stylized tomato calyx and leaf midrib
 * with an offset ripe-tomato crimson accent dot.
 */
export function TomatoCalyxMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      className={className}
      role="img"
      aria-label="Tomato AI Care emblem"
      fill="none"
    >
      <title>Tomato AI Care emblem</title>
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="10"
        fill="#0E2B1F"
      />
      {/* Corner optical ticks */}
      <path
        d="M8.5 12V9.5C8.5 8.95 8.95 8.5 9.5 8.5H12M24 8.5H26.5C27.05 8.5 27.5 8.95 27.5 9.5V12M27.5 24V26.5C27.5 27.05 27.05 27.5 26.5 27.5H24M12 27.5H9.5C8.95 27.5 8.5 27.05 8.5 26.5V24"
        stroke="#DCE6DF"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* Offset heirloom tomato berry fill */}
      <circle cx="19.2" cy="20.4" r="6.4" fill="#C8232C" />
      {/* Botanical outline & serrated calyx */}
      <path
        d="M18 13.8C14.1 13.8 11.4 16.5 11.4 20.1C11.4 23.8 14.3 26.4 18 26.4C21.7 26.4 24.6 23.8 24.6 20.1C24.6 16.5 21.9 13.8 18 13.8Z"
        stroke="#F6F8F5"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 14.2V10.4M18 14.2L14.3 12.2M18 14.2L21.7 12.2M18 14.2L15.6 16.6M18 14.2L20.4 16.6"
        stroke="#F6F8F5"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Hand-drawn botanical vein underline that traces in under the hero focal phrase.
 */
export function BotanicalUnderline({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 16"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none block overflow-visible ${className}`}
    >
      <path
        d="M3 11.5 C 48 4.2, 108 13.8, 166 7.4 C 194 4.5, 218 6.8, 237 9.6"
        pathLength={1}
        fill="none"
        stroke="#C8232C"
        strokeWidth="3.4"
        strokeLinecap="round"
        className="svg-draw-underline"
      />
      <path
        d="M16 14.2 C 74 9.8, 134 15.2, 218 11.4"
        pathLength={1}
        fill="none"
        stroke="#0E2B1F"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.34"
        className="svg-draw-underline-delay"
      />
    </svg>
  );
}

/**
 * Circular botanical herbarium seal using SVG textPath.
 * Rotates gently unless prefers-reduced-motion is active.
 */
export function BotanicalSpecimenSeal({
  className = "h-28 w-28",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const ringId = `seal-ring-${uid}`;

  return (
    <div
      className={`relative select-none ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 140 140" className="h-full w-full svg-spin-slow">
        <defs>
          <path
            id={ringId}
            d="M70,70 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0"
          />
        </defs>
        <circle
          cx="70"
          cy="70"
          r="66"
          fill="#F6F8F5"
          stroke="#0E2B1F"
          strokeWidth="1.25"
          strokeOpacity="0.22"
        />
        <circle
          cx="70"
          cy="70"
          r="38"
          fill="none"
          stroke="#C8232C"
          strokeWidth="1"
          strokeDasharray="2.5 3.5"
          strokeOpacity="0.4"
        />
        <text
          fill="#0E2B1F"
          fontSize="8.8"
          fontWeight="600"
          letterSpacing="1.8"
          className="font-mono"
        >
          <textPath href={`#${ringId}`} textLength="322" lengthAdjust="spacing">
            SOLANUM LYCOPERSICUM &#8226; 10-CLASS FIELD LAB &#8226;
          </textPath>
        </text>
      </svg>
      <svg
        viewBox="0 0 40 40"
        className="pointer-events-none absolute inset-0 m-auto h-9 w-9"
        fill="none"
      >
        <path
          d="M20 31V11M20 11C13 13 10 19 12 26C16 25 20 22 20 17M20 11C27 13 30 19 28 26C24 25 20 22 20 17"
          stroke="#0E2B1F"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="9" r="2.2" fill="#C8232C" />
      </svg>
    </div>
  );
}

/**
 * Optical specimen corner caliper brackets for photo frames and dropzones.
 */
export function SpecimenCalipers({
  active = false,
  tone = "light",
  className = "",
}: {
  active?: boolean;
  tone?: "light" | "photo";
  className?: string;
}) {
  const strokeColor = active
    ? "#C8232C"
    : tone === "photo"
      ? "#F6F8F5"
      : "#0E2B1F";
  const strokeOpacity = active ? 1 : tone === "photo" ? 0.92 : 0.48;
  const insetClass = active ? "inset-2.5" : tone === "photo" ? "inset-5" : "inset-3.5";
  const shadowClass =
    tone === "photo" ? "drop-shadow-[0_1px_3px_rgba(14,43,31,0.65)]" : "";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute ${insetClass} ${shadowClass} transition-all duration-300 ${className}`}
    >
      {/* Top Left */}
      <svg
        viewBox="0 0 24 24"
        className="absolute top-0 left-0 h-5 w-5"
        fill="none"
      >
        <path
          d="M2 16V4C2 2.9 2.9 2 4 2H16"
          stroke={strokeColor}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeOpacity={strokeOpacity}
        />
      </svg>
      {/* Top Right */}
      <svg
        viewBox="0 0 24 24"
        className="absolute top-0 right-0 h-5 w-5"
        fill="none"
      >
        <path
          d="M8 2H20C21.1 2 22 2.9 22 4V16"
          stroke={strokeColor}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeOpacity={strokeOpacity}
        />
      </svg>
      {/* Bottom Left */}
      <svg
        viewBox="0 0 24 24"
        className="absolute bottom-0 left-0 h-5 w-5"
        fill="none"
      >
        <path
          d="M2 8V20C2 21.1 2.9 22 4 22H16"
          stroke={strokeColor}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeOpacity={strokeOpacity}
        />
      </svg>
      {/* Bottom Right */}
      <svg
        viewBox="0 0 24 24"
        className="absolute bottom-0 right-0 h-5 w-5"
        fill="none"
      >
        <path
          d="M22 8V20C22 21.1 21.1 22 20 22H8"
          stroke={strokeColor}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeOpacity={strokeOpacity}
        />
      </svg>
    </div>
  );
}

/**
 * Subtle engraved botanical graph-sheet pattern for optical specimen surfaces.
 */
export function BotanicalGridBackdrop({
  className = "",
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  const uid = useId().replace(/:/g, "");
  const patternId = `botanical-grid-${uid}`;
  const stroke = tone === "dark" ? "#F6F8F5" : "#0E2B1F";
  const opacity = tone === "dark" ? 0.08 : 0.065;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      <defs>
        <pattern
          id={patternId}
          width="28"
          height="28"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M28 0H0V28"
            fill="none"
            stroke={stroke}
            strokeWidth="0.75"
            strokeOpacity={opacity}
          />
          <circle cx="0" cy="0" r="1" fill={stroke} fillOpacity={opacity * 1.8} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

/**
 * Single organic botanical section rule separating Hero from Workbench.
 */
export function BotanicalSectionRule() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6" aria-hidden="true">
      <svg
        viewBox="0 0 1120 28"
        preserveAspectRatio="none"
        className="h-7 w-full"
        fill="none"
      >
        <line
          x1="0"
          y1="14"
          x2="516"
          y2="14"
          stroke="#0E2B1F"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
        <line
          x1="604"
          y1="14"
          x2="1120"
          y2="14"
          stroke="#0E2B1F"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
        <path
          d="M532 14 C 542 6, 552 6, 560 14 C 568 22, 578 22, 588 14"
          stroke="#0E2B1F"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeOpacity="0.45"
        />
        <circle cx="560" cy="14" r="3.2" fill="#C8232C" />
      </svg>
    </div>
  );
}

/**
 * Custom animated leaf-venation trace scanner displayed during AI classification.
 */
export function LeafVeinScanner() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-28 w-28"
      role="img"
      aria-label="Scanning tomato leaf venation"
      fill="none"
    >
      <title>Scanning tomato leaf venation</title>
      <rect
        x="8"
        y="8"
        width="104"
        height="104"
        rx="20"
        fill="#EBF2EC"
        stroke="#0E2B1F"
        strokeOpacity="0.18"
        strokeWidth="1.25"
      />
      {/* Leaf silhouette */}
      <path
        d="M60 22 C 38 34, 30 58, 36 82 C 44 88, 52 92, 60 94 C 68 92, 76 88, 84 82 C 90 58, 82 34, 60 22 Z"
        stroke="#0E2B1F"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="#FFFFFF"
      />
      {/* Midrib and lateral veins */}
      <path
        d="M60 98 V 28 M60 46 L46 39 M60 58 L42 52 M60 72 L43 68 M60 46 L74 39 M60 58 L78 52 M60 72 L77 68"
        pathLength={1}
        stroke="#0E2B1F"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="svg-vein-trace"
      />
      {/* Optical scan beam */}
      <line
        x1="24"
        y1="32"
        x2="96"
        y2="32"
        stroke="#C8232C"
        strokeWidth="2"
        strokeLinecap="round"
        className="svg-scan-beam"
      />
    </svg>
  );
}

/**
 * Engraved diagonal-hatched SVG confidence meter (distinct from flat progress bars).
 */
export function HatchedConfidenceMeter({ value }: { value: number }) {
  const uid = useId().replace(/:/g, "");
  const hatchId = `hatch-conf-${uid}`;
  const clamped = Math.min(100, Math.max(2, value));

  return (
    <svg
      viewBox="0 0 320 18"
      className="h-4 w-full"
      role="img"
      aria-label={`Prediction confidence ${clamped.toFixed(1)} percent`}
      preserveAspectRatio="none"
    >
      <title>{`Prediction confidence ${clamped.toFixed(1)} percent`}</title>
      <defs>
        <pattern
          id={hatchId}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(35)"
        >
          <rect width="7" height="7" fill="#0E2B1F" />
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="7"
            stroke="#F6F8F5"
            strokeWidth="1.3"
            strokeOpacity="0.28"
          />
        </pattern>
      </defs>
      <rect
        x="0.5"
        y="0.5"
        width="319"
        height="17"
        rx="8.5"
        fill="#EBF2EC"
        stroke="#0E2B1F"
        strokeOpacity="0.2"
      />
      <rect
        x="2"
        y="2"
        width={(316 * clamped) / 100}
        height="14"
        rx="7"
        fill={`url(#${hatchId})`}
      />
      <circle
        cx={Math.max(10, Math.min(310, (316 * clamped) / 100 + 2))}
        cy="9"
        r="4"
        fill="#C8232C"
      />
    </svg>
  );
}

/**
 * Pressed specimen empty-state emblem for the Recent Field Archive.
 */
export function PressedLeafEmptyMark({
  className = "h-12 w-12",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <rect
        x="4"
        y="4"
        width="40"
        height="40"
        rx="12"
        fill="#FFFFFF"
        stroke="#0E2B1F"
        strokeOpacity="0.2"
        strokeWidth="1.25"
        strokeDasharray="3 3"
      />
      <path
        d="M24 35V14M24 14C17 17 14 23 16 30C20 29 24 26 24 20M24 14C31 17 34 23 32 30C28 29 24 26 24 20"
        stroke="#0E2B1F"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="12" r="2.2" fill="#C8232C" />
    </svg>
  );
}
