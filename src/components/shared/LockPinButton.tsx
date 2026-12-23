'use client';

import { Lock, Unlock } from 'lucide-react';

export interface LockPinButtonProps {
  locked: boolean;
  onToggle: () => void;
  label: string;
  variant?: 'light' | 'dark';
}

export function LockPinButton({
  locked,
  onToggle,
  label,
  variant = 'light',
}: LockPinButtonProps) {
  const classes = [
    'lock-pin-btn',
    variant === 'dark' ? 'lock-pin-btn--dark' : '',
    locked ? 'lock-pin-btn--locked' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      onClick={onToggle}
      aria-pressed={locked}
      aria-label={label}
      title={label}
    >
      {locked ? (
        <Lock size={14} aria-hidden="true" />
      ) : (
        <Unlock size={14} aria-hidden="true" />
      )}
    </button>
  );
}
