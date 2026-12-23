'use client';

import type { CSSProperties } from 'react';

export interface TropeSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  valueLabel: string;
  leftLabel: string;
  rightLabel: string;
  effectHint?: string;
  onChange: (val: number) => void;
}

export function TropeSlider({
  id,
  label,
  value,
  min,
  max,
  valueLabel,
  leftLabel,
  rightLabel,
  effectHint,
  onChange,
}: TropeSliderProps) {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const hintId = effectHint ? `${id}-hint` : undefined;

  return (
    <div className="trope-slider">
      <div className="slider-header">
        <label htmlFor={id} className="slider-label">
          {label}
        </label>
        <span className="slider-value">{valueLabel}</span>
      </div>

      <input
        id={id}
        type="range"
        className="slider-input"
        min={min}
        max={max}
        step={1}
        value={value}
        aria-valuetext={valueLabel}
        aria-describedby={hintId}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--val': `${pct}%` } as CSSProperties}
      />

      <div className="slider-endpoints" aria-hidden="true">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>

      {effectHint && (
        <p id={hintId} className="slider-effect-hint">
          {effectHint}
        </p>
      )}
    </div>
  );
}
