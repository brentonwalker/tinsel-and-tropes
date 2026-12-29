'use client';

import { useMemo, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import type { BingoSquare, MovieTreatment } from '@/lib/schemas';
import { SectionHeader } from '../shared/SectionHeader';
import { resolveSeasonUiCopy } from '../studio/seasonUiCopy';

export interface TropeBingoSectionProps {
  treatment: MovieTreatment;
}

const WINNING_LINES: readonly [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function getInitialCheckedIndices(card: BingoSquare[]): number[] {
  const freeIndices: number[] = [];
  card.forEach((tile, idx) => {
    if (tile.isFreeSpace) {
      freeIndices.push(idx);
    }
  });
  return freeIndices;
}

export function TropeBingoSection({ treatment }: TropeBingoSectionProps) {
  const uiCopy = resolveSeasonUiCopy(treatment.seasonPackId);
  const [state, setState] = useState<{
    treatmentId: string;
    checked: number[];
  }>(() => ({
    treatmentId: treatment.id,
    checked: getInitialCheckedIndices(treatment.bingoCard),
  }));

  // Derive cleanly when treatment.id changes so there is zero stale-card flash
  const activeChecked = useMemo(() => {
    if (state.treatmentId !== treatment.id) {
      return getInitialCheckedIndices(treatment.bingoCard);
    }
    return state.checked;
  }, [state, treatment.id, treatment.bingoCard]);

  const checkedSet = useMemo(() => new Set(activeChecked), [activeChecked]);

  const winningIndices = useMemo(() => {
    const winners = new Set<number>();
    for (const [a, b, c] of WINNING_LINES) {
      if (checkedSet.has(a) && checkedSet.has(b) && checkedSet.has(c)) {
        winners.add(a);
        winners.add(b);
        winners.add(c);
      }
    }
    return winners;
  }, [checkedSet]);

  const hasBingo = winningIndices.size > 0;

  const handleToggleTile = (index: number, isFree: boolean) => {
    if (isFree) return;
    setState((prev) => {
      const base =
        prev.treatmentId === treatment.id
          ? prev.checked
          : getInitialCheckedIndices(treatment.bingoCard);
      const next = base.includes(index)
        ? base.filter((i) => i !== index)
        : [...base, index];
      return {
        treatmentId: treatment.id,
        checked: next,
      };
    });
  };

  const handleReset = () => {
    setState({
      treatmentId: treatment.id,
      checked: getInitialCheckedIndices(treatment.bingoCard),
    });
  };

  return (
    <section className="dossier-section" aria-labelledby="trope-bingo-heading">
      <SectionHeader
        id="trope-bingo-heading"
        eyebrow="06 // LIVING-ROOM PLAY"
        title={uiCopy.bingoTitle}
      />

      <div className="bingo-wrapper">
        <div className="bingo-header">
          <div className="bingo-title-group">
            <span className="bingo-count">
              {checkedSet.size} / {treatment.bingoCard.length} spotted
            </span>
          </div>
          <button
            type="button"
            className="bingo-reset-btn"
            onClick={handleReset}
          >
            Reset Card
          </button>
        </div>

        <div
          aria-live="polite"
          style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
        >
          {hasBingo && (
            <div className="bingo-banner">
              <Sparkles size={18} aria-hidden="true" />
              <span>BINGO! GREENLIT FOR A SEQUEL!</span>
              <Sparkles size={18} aria-hidden="true" />
            </div>
          )}
        </div>

        <div
          className="bingo-grid"
          role="group"
          aria-label={`3 by 3 ${uiCopy.bingoTitle} card`}
        >
          {treatment.bingoCard.map((tile, index) => {
            const isFree = Boolean(tile.isFreeSpace);
            const isChecked = isFree || checkedSet.has(index);
            const isWinning = winningIndices.has(index);

            const tileClasses = [
              'bingo-tile',
              isChecked ? 'bingo-tile--checked' : '',
              isFree ? 'bingo-tile--free' : '',
              isWinning ? 'bingo-tile--winning' : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <button
                key={tile.id}
                type="button"
                className={tileClasses}
                aria-pressed={isChecked}
                aria-label={
                  isFree
                    ? `${tile.text} — Free space, pre-marked`
                    : tile.text
                }
                onClick={() => handleToggleTile(index, isFree)}
              >
                {isChecked && (
                  <span className="bingo-stamp-mark" aria-hidden="true">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
                {isFree && (
                  <span className="bingo-tile-free-tag">FREE SPACE</span>
                )}
                <span className="bingo-tile-text">{tile.text}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
