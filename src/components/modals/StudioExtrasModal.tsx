'use client';

import { useEffect, useRef, useState } from 'react';
import { ClipboardList, Grid3X3, X } from 'lucide-react';
import type { MovieTreatment } from '@/lib/schemas';
import { ExecNotesSection } from '../dossier/ExecNotesSection';
import { TropeBingoSection } from '../dossier/TropeBingoSection';
import { resolveSeasonUiCopy } from '../studio/seasonUiCopy';

export type ExtrasTab = 'exec' | 'bingo';

export interface StudioExtrasModalProps {
  open: boolean;
  onClose: () => void;
  treatment: MovieTreatment;
  initialTab?: ExtrasTab;
}

export function StudioExtrasModal({
  open,
  onClose,
  treatment,
  initialTab = 'exec',
}: StudioExtrasModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeTab, setActiveTab] = useState<ExtrasTab>(initialTab);
  const uiCopy = resolveSeasonUiCopy(treatment.seasonPackId);

  // Sync open prop with native top-layer showModal() / close()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Safari fallback for light-dismiss when `closedBy` is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [open]);

  const handleDialogClose = () => {
    if (open) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="studio-dialog extras-dialog"
      aria-labelledby="extras-modal-title"
      onClose={handleDialogClose}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <header className="modal-header">
        <div className="modal-title-group">
          <span className="modal-eyebrow">STUDIO EXTRAS</span>
          <h2 id="extras-modal-title" className="modal-title">
            {treatment.title}
          </h2>
          <span className="modal-subtitle">
            Network Coverage &amp; Living-Room Bingo
          </span>
        </div>

        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close Studio Extras"
        >
          <X size={15} aria-hidden="true" />
          Close
        </button>
      </header>

      <div
        className="extras-tabs-bar"
        role="tablist"
        aria-label="Studio Extras sections"
      >
        <button
          type="button"
          role="tab"
          id="extras-tab-exec"
          aria-selected={activeTab === 'exec'}
          aria-controls="extras-panel-exec"
          className={`extras-tab-btn${activeTab === 'exec' ? ' extras-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('exec')}
        >
          <ClipboardList size={15} aria-hidden="true" />
          <span>Network Exec Notes</span>
        </button>

        <button
          type="button"
          role="tab"
          id="extras-tab-bingo"
          aria-selected={activeTab === 'bingo'}
          aria-controls="extras-panel-bingo"
          className={`extras-tab-btn${activeTab === 'bingo' ? ' extras-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('bingo')}
        >
          <Grid3X3 size={15} aria-hidden="true" />
          <span>{uiCopy.bingoTitle}</span>
        </button>
      </div>

      <div className="extras-body">
        {activeTab === 'exec' ? (
          <div
            id="extras-panel-exec"
            role="tabpanel"
            aria-labelledby="extras-tab-exec"
          >
            <ExecNotesSection treatment={treatment} />
          </div>
        ) : (
          <div
            id="extras-panel-bingo"
            role="tabpanel"
            aria-labelledby="extras-tab-bingo"
          >
            <TropeBingoSection treatment={treatment} />
          </div>
        )}
      </div>
    </dialog>
  );
}
