'use client';

import { LockPinButton } from '@/components/shared/LockPinButton';
import type { LeverOption } from '@/lib/season-packs/types';

export interface LeverSelectProps {
  id: string;
  label: string;
  value: string;
  options: LeverOption[];
  locked: boolean;
  onChange: (val: string) => void;
  onToggleLock: () => void;
}

export function LeverSelect({
  id,
  label,
  value,
  options,
  locked,
  onChange,
  onToggleLock,
}: LeverSelectProps) {
  return (
    <div className={`lever-group${locked ? ' lever-group--locked' : ''}`}>
      <div className="lever-label-row">
        <label htmlFor={id} className="lever-label">
          {label}
        </label>
        <LockPinButton
          locked={locked}
          onToggle={onToggleLock}
          label={locked ? `Unlock ${label}` : `Lock ${label}`}
        />
      </div>

      <div className="lever-select-wrap">
        <select
          id={id}
          className="lever-select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="random">Surprise Me (Random)</option>
          {options.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
