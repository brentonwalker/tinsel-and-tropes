'use client';

import type { SeasonPackId } from '@/lib/schemas';
import { getAllSeasonPacks } from '@/lib/season-packs';

export interface SeasonSwitcherProps {
  activePackId?: SeasonPackId;
  onSelectPack?: (packId: SeasonPackId) => void;
}

const SHORT_PACK_LABELS: Record<SeasonPackId, string> = {
  christmas: 'Christmas',
  'autumn-harvest': 'Autumn',
  'spring-wedding': 'Spring',
  'summer-coastal': 'Summer',
  'cozy-mystery': 'Mystery',
};

export function SeasonSwitcher({
  activePackId = 'christmas',
  onSelectPack,
}: SeasonSwitcherProps) {
  const packs = getAllSeasonPacks();

  return (
    <nav className="season-switcher" aria-label="Season Packs">
      {packs.map((pack) => {
        const isActive = pack.available && pack.id === activePackId;
        const shortLabel = SHORT_PACK_LABELS[pack.id] ?? pack.name;

        if (!pack.available) {
          return (
            <button
              key={pack.id}
              type="button"
              className="season-pill season-pill--soon"
              disabled
              data-tooltip={`${pack.name} — Coming in v2`}
              aria-label={`${pack.name} — Coming in Season Pack v2`}
            >
              <span>{shortLabel}</span>
              <span className="season-soon-badge">SOON</span>
            </button>
          );
        }

        return (
          <button
            key={pack.id}
            type="button"
            className={`season-pill${isActive ? ' season-pill--active' : ''}`}
            aria-current={isActive ? 'true' : undefined}
            aria-pressed={isActive}
            title={`${pack.name} — ${pack.subtitle}`}
            onClick={() => {
              if (!isActive) {
                onSelectPack?.(pack.id);
              }
            }}
          >
            {isActive && (
              <span className="season-pill-dot" aria-hidden="true" />
            )}
            <span>{shortLabel}</span>
          </button>
        );
      })}
    </nav>
  );
}
