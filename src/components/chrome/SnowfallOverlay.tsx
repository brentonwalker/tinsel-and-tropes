'use client';

import type { CSSProperties } from 'react';

export interface SnowfallOverlayProps {
  enabled: boolean;
}

interface FlakeConfig {
  id: number;
  x: string;
  size: string;
  opacity: number;
  drift: string;
  duration: string;
  delay: string;
}

const FLAKE_COUNT = 28;

const FLAKES: FlakeConfig[] = Array.from({ length: FLAKE_COUNT }, (_, i) => {
  // Deterministic low-discrepancy distribution so SSR and client hydration match cleanly
  const xPct = (((i * 37 + 13) % 96) + 2).toFixed(1);
  const sizePx = (3.5 + ((i * 7) % 5) * 0.85).toFixed(1);
  const opacity = Number((0.35 + ((i * 11) % 6) * 0.075).toFixed(2));
  const driftDirection = i % 2 === 0 ? 1 : -1;
  const driftPx = driftDirection * (14 + ((i * 13) % 26));
  const durationSec = (11 + ((i * 5) % 10) * 1.1).toFixed(1);
  const delaySec = (-((i * 1.37) % 18)).toFixed(2);

  return {
    id: i,
    x: `${xPct}%`,
    size: `${sizePx}px`,
    opacity,
    drift: `${driftPx}px`,
    duration: `${durationSec}s`,
    delay: `${delaySec}s`,
  };
});

export function SnowfallOverlay({ enabled }: SnowfallOverlayProps) {
  if (!enabled) {
    return null;
  }

  return (
    <div className="snowfall-overlay" aria-hidden="true">
      {FLAKES.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={
            {
              '--flake-x': flake.x,
              '--flake-size': flake.size,
              '--flake-opacity': flake.opacity,
              '--flake-drift': flake.drift,
              '--flake-duration': flake.duration,
              '--flake-delay': flake.delay,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
