'use client';

import {
  Bookmark,
  ClipboardList,
  Flower2,
  Leaf,
  Snowflake,
  Sparkles,
  Tv,
} from 'lucide-react';
import type { SeasonPackId } from '@/lib/schemas';
import type { AmbientEffect, SeasonPack } from '@/lib/season-packs/types';
import { SeasonSwitcher } from './SeasonSwitcher';

const AMBIENT_FALLBACK_LABELS: Record<AmbientEffect, string> = {
  snow: 'Snow',
  petals: 'Petals',
  leaves: 'Leaves',
  fireflies: 'Fireflies',
  none: 'Ambient',
};

function AmbientIcon({ effect }: { effect: AmbientEffect }) {
  switch (effect) {
    case 'petals':
      return <Flower2 size={15} aria-hidden="true" />;
    case 'leaves':
      return <Leaf size={15} aria-hidden="true" />;
    case 'fireflies':
      return <Sparkles size={15} aria-hidden="true" />;
    case 'snow':
    default:
      return <Snowflake size={15} aria-hidden="true" />;
  }
}

export interface HeaderMastheadProps {
  activePack: SeasonPack;
  snowfallEnabled: boolean;
  reducedMotion: boolean;
  savedCount?: number;
  onSelectPack?: (packId: SeasonPackId) => void;
  onToggleSnowfall: () => void;
  onOpenExtras: () => void;
  onOpenVault: () => void;
  onOpenCouchMode: () => void;
}

export function HeaderMasthead({
  activePack,
  snowfallEnabled,
  reducedMotion,
  savedCount = 0,
  onSelectPack,
  onToggleSnowfall,
  onOpenExtras,
  onOpenVault,
  onOpenCouchMode,
}: HeaderMastheadProps) {
  const ambientEffect = activePack.ambientEffect;
  const ambientLabel =
    (activePack as { ambientLabel?: string }).ambientLabel ??
    AMBIENT_FALLBACK_LABELS[ambientEffect];
  const hasAmbient = ambientEffect !== 'none';

  return (
    <header className="header-masthead">
      <div className="masthead-inner">
        <div className="brand-lockup">
          <svg
            className="brand-emblem"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Clapperboard slate */}
            <rect
              x="4"
              y="13"
              width="24"
              height="18"
              rx="2.5"
              stroke="currentColor"
              strokeWidth="2"
              fill="rgba(24, 57, 43, 0.06)"
            />
            {/* Clapperboard hinged top bar */}
            <path
              d="M4.5 12.5L27.5 8L28.5 12.5H4.5Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Clapper diagonal stripes */}
            <path
              d="M10.5 11.4L12.5 12.5M17.5 10L19.5 12.5M24 8.7L25.5 12.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Slate script lines */}
            <path
              d="M9 19H19M9 24H15"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* Botanical sprig tucked at top-right */}
            <path
              d="M27 25C29.5 21 31 17 32 13"
              stroke="#C49A45"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M29.5 21.5L33 19.5M28.5 23L25.5 21.5M30.8 18L33.5 16.5M30 18.5L27.5 16.5"
              stroke="#C49A45"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>

          <div className="brand-text">
            <span className="brand-title">Tinsel &amp; Tropes</span>
            <span className="brand-subtitle">{activePack.subtitle}</span>
          </div>
        </div>

        <SeasonSwitcher
          activePackId={activePack.id}
          onSelectPack={onSelectPack}
        />

        <div className="masthead-utilities">
          <button
            type="button"
            className="extras-trigger-btn"
            onClick={onOpenExtras}
            aria-label="Open Studio Extras: Exec Notes and Trope Bingo"
          >
            <ClipboardList size={15} aria-hidden="true" />
            <span className="extras-btn-label">Extras</span>
          </button>

          <button
            type="button"
            className="vault-trigger-btn"
            onClick={onOpenVault}
            aria-label={
              savedCount > 0
                ? `Open Saved Pitches Vault (${savedCount} saved)`
                : 'Open Saved Pitches Vault'
            }
          >
            <Bookmark size={15} aria-hidden="true" />
            <span className="vault-btn-label">Saved</span>
            {savedCount > 0 && (
              <span className="vault-count-badge" aria-hidden="true">
                {savedCount}
              </span>
            )}
          </button>

          {hasAmbient && (
            <button
              type="button"
              className="snowfall-toggle"
              aria-pressed={reducedMotion ? false : snowfallEnabled}
              disabled={reducedMotion}
              onClick={onToggleSnowfall}
              data-tooltip={
                reducedMotion
                  ? 'Disabled by reduced motion preference'
                  : undefined
              }
            >
              <AmbientIcon effect={ambientEffect} />
              <span>{ambientLabel}</span>
            </button>
          )}

          <button
            type="button"
            className="couch-mode-btn"
            onClick={onOpenCouchMode}
            aria-label="Open Couch Mode"
          >
            <Tv size={15} aria-hidden="true" />
            <span>Couch Mode</span>
          </button>
        </div>
      </div>
    </header>
  );
}
