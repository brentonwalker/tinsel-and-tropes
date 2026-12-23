'use client';

import type { KeyboardEvent } from 'react';

export interface SatireDialProps {
  value: 1 | 2 | 3;
  onChange: (val: 1 | 2 | 3) => void;
}

interface SatireOption {
  value: 1 | 2 | 3;
  label: string;
  caption: string;
}

const SATIRE_OPTIONS: SatireOption[] = [
  {
    value: 1,
    label: 'Cozy',
    caption: 'Genuinely heartfelt cocoa warmth — sincere charm, zero irony.',
  },
  {
    value: 2,
    label: 'Self-Aware',
    caption: 'Affectionately winking at every small-town gazebo cliché.',
  },
  {
    value: 3,
    label: 'Unhinged',
    caption:
      'Full fever-dream parody — the golden retriever may hold a real estate license.',
  },
];

export function SatireDial({ value, onChange }: SatireDialProps) {
  const activeOption =
    SATIRE_OPTIONS.find((opt) => opt.value === value) ?? SATIRE_OPTIONS[1];

  const handleKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    currentVal: 1 | 2 | 3
  ) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = (currentVal === 3 ? 1 : currentVal + 1) as 1 | 2 | 3;
      onChange(next);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = (currentVal === 1 ? 3 : currentVal - 1) as 1 | 2 | 3;
      onChange(prev);
    }
  };

  return (
    <div className="satire-dial-group">
      <div className="satire-dial" role="radiogroup" aria-label="Satire Dial">
        {SATIRE_OPTIONS.map((option) => {
          const isChecked = value === option.value;

          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isChecked}
              tabIndex={isChecked ? 0 : -1}
              className={`satire-option${isChecked ? ' satire-option--active' : ''}`}
              onClick={() => onChange(option.value)}
              onKeyDown={(e) => handleKeyDown(e, option.value)}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <p className="satire-caption">{activeOption.caption}</p>
    </div>
  );
}
