'use client';

import { useRef } from 'react';
import { X } from 'lucide-react';
import type { MovieLevers } from '@/lib/schemas';
import type { SeasonPack } from '@/lib/season-packs/types';
import { WritersRoomMixer } from '../mixer/WritersRoomMixer';
import { resolveSeasonUiCopy } from './seasonUiCopy';
import { useNativeDialog } from './useNativeDialog';
import type { LockState } from './usePitchGenerator';

export interface MobileMixerDrawerProps {
  open: boolean;
  onClose: () => void;
  pack: SeasonPack;
  levers: MovieLevers;
  locks: LockState;
  isGenerating: boolean;
  ctaLabel: string;
  onUpdateLevers: (patch: Partial<MovieLevers>) => void;
  onToggleLock: (key: keyof LockState) => void;
  onResetAll: () => void;
  onGreenlight: () => void;
  onSpin: () => void;
}

export function MobileMixerDrawer({
  open,
  onClose,
  pack,
  levers,
  locks,
  isGenerating,
  ctaLabel,
  onUpdateLevers,
  onToggleLock,
  onResetAll,
  onGreenlight,
  onSpin,
}: MobileMixerDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const uiCopy = resolveSeasonUiCopy(pack);

  useNativeDialog(dialogRef, open, onClose);

  return (
    <dialog
      ref={dialogRef}
      className="studio-dialog mixer-drawer-dialog"
      aria-labelledby="mobile-mixer-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="modal-header">
        <div className="modal-title-group">
          <span className="modal-eyebrow">WRITERS&apos; ROOM</span>
          <h2 id="mobile-mixer-title" className="modal-title">
            {uiCopy.mixerHeading}
          </h2>
        </div>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close Writers' Room Mixer"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div style={{ overflowY: 'auto', flex: 1 }}>
        <WritersRoomMixer
          pack={pack}
          levers={levers}
          locks={locks}
          isGenerating={isGenerating}
          ctaLabel={ctaLabel}
          onUpdateLevers={onUpdateLevers}
          onToggleLock={onToggleLock}
          onResetAll={onResetAll}
          onGreenlight={onGreenlight}
          onSpin={onSpin}
        />
      </div>
    </dialog>
  );
}
