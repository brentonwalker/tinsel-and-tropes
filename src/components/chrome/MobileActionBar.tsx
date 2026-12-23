'use client';

import { Dices, SlidersHorizontal, Tv } from 'lucide-react';

export interface MobileActionBarProps {
  onOpenMixer: () => void;
  onSpin: () => void;
  onOpenCouchMode: () => void;
  isGenerating: boolean;
  activeBadgeCount: number;
}

export function MobileActionBar({
  onOpenMixer,
  onSpin,
  onOpenCouchMode,
  isGenerating,
  activeBadgeCount,
}: MobileActionBarProps) {
  return (
    <nav className="mobile-action-bar" aria-label="Quick studio actions">
      <button
        type="button"
        className="mobile-bar-btn mobile-bar-btn--levers"
        onClick={onOpenMixer}
      >
        <SlidersHorizontal size={16} aria-hidden="true" />
        <span>Levers</span>
        {activeBadgeCount > 0 && (
          <span
            className="mobile-bar-badge"
            aria-label={`${activeBadgeCount} active customizations`}
          >
            {activeBadgeCount}
          </span>
        )}
      </button>

      <button
        type="button"
        className="mobile-bar-btn mobile-bar-btn--spin"
        onClick={onSpin}
        disabled={isGenerating}
      >
        <Dices
          size={16}
          aria-hidden="true"
          className={isGenerating ? 'spin-icon-active' : undefined}
        />
        <span>{isGenerating ? 'Spinning…' : 'Spin'}</span>
      </button>

      <button
        type="button"
        className="mobile-bar-btn mobile-bar-btn--couch"
        onClick={onOpenCouchMode}
        aria-label="Open Couch Mode"
        title="Couch Mode"
      >
        <Tv size={17} aria-hidden="true" />
      </button>
    </nav>
  );
}
