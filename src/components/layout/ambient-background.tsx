import { useId } from "react"

import type { PrayerName } from "@/types/prayer"

type AmbientBackgroundProps = {
  phase: PrayerName
}

export function AmbientBackground({ phase }: AmbientBackgroundProps) {
  const patternId = useId()

  return (
    <div
      data-phase={phase}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background"
    >
      {/* Layer 1: Dynamic prayer-time ambient sky */}
      <div
        className="absolute inset-0 transition-all duration-1000 ease-out"
        style={{
          backgroundImage: [
            "radial-gradient(ellipse 90% 55% at 50% -10%, var(--sky-top), transparent 70%)",
            "radial-gradient(ellipse 65% 55% at 100% 100%, var(--sky-glow), transparent 68%)",
            "radial-gradient(ellipse 70% 50% at 0% 70%, var(--sky-mid), transparent 65%)",
          ].join(", "),
        }}
      />

      {/* Layer 2: Subtle Islamic 8-point star (Rub el Hizb) geometric lattice */}
      <svg
        className="absolute inset-0 size-full text-foreground/[0.045] dark:text-foreground/[0.065]"
        style={{
          maskImage:
            "radial-gradient(ellipse 90% 80% at 50% 35%, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.95) 85%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 80% at 50% 35%, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.95) 85%)",
        }}
      >
        <defs>
          <pattern
            id={patternId}
            width="96"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            {/* Outer subtle lattice diagonals */}
            <path
              d="M0 48 L48 0 L96 48 L48 96 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.75"
            />
            {/* Rub el Hizb: two overlapping squares forming an 8-point star */}
            <rect
              x="31"
              y="31"
              width="34"
              height="34"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <rect
              x="31"
              y="31"
              width="34"
              height="34"
              transform="rotate(45 48 48)"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            {/* Inner ring dot accent */}
            <circle
              cx="48"
              cy="48"
              r="5"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.75"
            />
            {/* Corner connectors */}
            <circle cx="0" cy="0" r="2.2" fill="currentColor" />
            <circle cx="96" cy="0" r="2.2" fill="currentColor" />
            <circle cx="0" cy="96" r="2.2" fill="currentColor" />
            <circle cx="96" cy="96" r="2.2" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  )
}
