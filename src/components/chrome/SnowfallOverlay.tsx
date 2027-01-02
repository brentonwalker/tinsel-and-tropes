'use client';

import type { CSSProperties } from 'react';
import type { AmbientEffect } from '@/lib/season-packs/types';

export interface SnowfallOverlayProps {
  enabled: boolean;
  effect?: AmbientEffect;
}

interface ParticleConfig {
  id: number;
  x: string;
  fireflyY: string;
  size: string;
  opacity: number;
  drift: string;
  duration: string;
  delay: string;
  rotMid: string;
  rotLate: string;
  rotEnd: string;
  colorIndex: number;
}

const PARTICLE_COUNT = 28;

const PETAL_PALETTES: Array<[string, string]> = [
  ['rgba(244, 192, 206, 0.88)', 'rgba(255, 244, 247, 0.78)'],
  ['rgba(232, 162, 180, 0.84)', 'rgba(252, 232, 238, 0.76)'],
  ['rgba(252, 224, 230, 0.88)', 'rgba(255, 250, 245, 0.8)'],
  ['rgba(236, 198, 174, 0.8)', 'rgba(255, 246, 236, 0.76)'],
];

const LEAF_PALETTES: Array<[string, string]> = [
  ['rgba(196, 102, 52, 0.84)', 'rgba(220, 152, 68, 0.76)'],
  ['rgba(168, 72, 44, 0.82)', 'rgba(204, 118, 56, 0.74)'],
  ['rgba(212, 148, 58, 0.84)', 'rgba(235, 192, 96, 0.74)'],
];

const PARTICLES: ParticleConfig[] = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
  // Deterministic low-discrepancy distribution so SSR and client hydration match cleanly
  const xPct = (((i * 37 + 13) % 96) + 2).toFixed(1);
  const fireflyYPct = (((i * 29 + 11) % 78) + 12).toFixed(1);
  const sizePx = (3.5 + ((i * 7) % 5) * 0.85).toFixed(1);
  const opacity = Number((0.35 + ((i * 11) % 6) * 0.075).toFixed(2));
  const driftDirection = i % 2 === 0 ? 1 : -1;
  const driftPx = driftDirection * (14 + ((i * 13) % 26));
  const durationSec = (11 + ((i * 5) % 10) * 1.1).toFixed(1);
  const delaySec = (-((i * 1.37) % 18)).toFixed(2);
  const rotMid = driftDirection * (70 + ((i * 23) % 90));
  const rotLate = driftDirection * (180 + ((i * 19) % 100));
  const rotEnd = driftDirection * (300 + ((i * 31) % 120));

  return {
    id: i,
    x: `${xPct}%`,
    fireflyY: `${fireflyYPct}%`,
    size: `${sizePx}px`,
    opacity,
    drift: `${driftPx}px`,
    duration: `${durationSec}s`,
    delay: `${delaySec}s`,
    rotMid: `${rotMid}deg`,
    rotLate: `${rotLate}deg`,
    rotEnd: `${rotEnd}deg`,
    colorIndex: i,
  };
});

function getParticleClassName(effect: AmbientEffect): string {
  switch (effect) {
    case 'petals':
      return 'ambient-petal';
    case 'leaves':
      return 'ambient-leaf';
    case 'fireflies':
      return 'ambient-firefly';
    case 'snow':
    default:
      return 'snowflake';
  }
}

export function SnowfallOverlay({
  enabled,
  effect = 'snow',
}: SnowfallOverlayProps) {
  if (!enabled || effect === 'none') {
    return null;
  }

  const particleClass = getParticleClassName(effect);

  return (
    <div
      className="snowfall-overlay"
      data-ambient-effect={effect}
      aria-hidden="true"
    >
      {PARTICLES.map((particle) => {
        const palette =
          effect === 'petals'
            ? PETAL_PALETTES[particle.colorIndex % PETAL_PALETTES.length]
            : effect === 'leaves'
              ? LEAF_PALETTES[particle.colorIndex % LEAF_PALETTES.length]
              : undefined;

        return (
          <span
            key={particle.id}
            className={particleClass}
            style={
              {
                '--flake-x': particle.x,
                '--firefly-y': particle.fireflyY,
                '--flake-size': particle.size,
                '--flake-opacity': particle.opacity,
                '--flake-drift': particle.drift,
                '--flake-duration': particle.duration,
                '--flake-delay': particle.delay,
                '--petal-rot-mid': particle.rotMid,
                '--petal-rot-late': particle.rotLate,
                '--petal-rot-end': particle.rotEnd,
                ...(palette
                  ? {
                      '--petal-color-a': palette[0],
                      '--petal-color-b': palette[1],
                    }
                  : {}),
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
