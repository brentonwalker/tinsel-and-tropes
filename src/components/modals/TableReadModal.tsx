'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, X } from 'lucide-react';
import type { ColdReadScript } from '@/lib/schemas';

export interface TableReadModalProps {
  open: boolean;
  onClose: () => void;
  script: ColdReadScript;
  movieTitle: string;
}

type FontSizeStep = 'font-sm' | 'font-md' | 'font-lg';
const FONT_STEPS: readonly FontSizeStep[] = ['font-sm', 'font-md', 'font-lg'];

function extractSpeakerName(roleString: string): string {
  const cleaned = roleString.split(/\s*[—–\-:(]\s*/)[0]?.trim();
  return (cleaned || roleString).toUpperCase();
}

export function TableReadModal({
  open,
  onClose,
  script,
  movieTitle,
}: TableReadModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [swapped, setSwapped] = useState(false);
  const [fontStepIdx, setFontStepIdx] = useState(1); // 'font-md'
  const [activeLineIndex, setActiveLineIndex] = useState<number>(0);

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

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isOutside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;
      if (isOutside) {
        dialog.close();
      }
    };

    dialog.addEventListener('click', handleBackdropClick);
    return () => dialog.removeEventListener('click', handleBackdropClick);
  }, [open]);

  const handleDialogClose = () => {
    if (open) {
      onClose();
    }
  };

  const fontSizeClass = FONT_STEPS[fontStepIdx] ?? 'font-md';
  const speakerA = extractSpeakerName(script.roleA);
  const speakerB = extractSpeakerName(script.roleB);

  return (
    <dialog
      ref={dialogRef}
      className="studio-dialog table-read-dialog"
      aria-labelledby="table-read-modal-title"
      onClose={handleDialogClose}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <header className="modal-header">
        <div className="modal-title-group">
          <span className="modal-eyebrow">
            LIVE TABLE READ // {movieTitle}
          </span>
          <h2 id="table-read-modal-title" className="modal-title">
            {script.sceneTitle}
          </h2>
          <span className="modal-subtitle">
            {script.lines.length} Lines • 2 Living-Room Readers
          </span>
        </div>

        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close Table Read"
        >
          <X size={15} aria-hidden="true" />
          Close
        </button>
      </header>

      <div className="table-read-toolbar">
        <div className="role-legend" aria-label="Reader role colors">
          <span
            className={`role-pill ${swapped ? 'role-pill--b' : 'role-pill--a'}`}
          >
            <span className="role-dot" aria-hidden="true" />
            {script.roleA}
          </span>
          <span
            className={`role-pill ${swapped ? 'role-pill--a' : 'role-pill--b'}`}
          >
            <span className="role-dot" aria-hidden="true" />
            {script.roleB}
          </span>
        </div>

        <div className="table-read-controls">
          <button
            type="button"
            className="swap-roles-btn"
            onClick={() => setSwapped((prev) => !prev)}
          >
            <ArrowLeftRight size={14} aria-hidden="true" />
            Swap Colors
          </button>

          <div className="font-stepper" role="group" aria-label="Font size">
            <button
              type="button"
              className="font-stepper-btn"
              onClick={() => setFontStepIdx((idx) => Math.max(0, idx - 1))}
              disabled={fontStepIdx === 0}
              aria-label="Decrease script font size"
            >
              A-
            </button>
            <button
              type="button"
              className="font-stepper-btn"
              onClick={() =>
                setFontStepIdx((idx) =>
                  Math.min(FONT_STEPS.length - 1, idx + 1)
                )
              }
              disabled={fontStepIdx === FONT_STEPS.length - 1}
              aria-label="Increase script font size"
            >
              A+
            </button>
          </div>
        </div>
      </div>

      <div className={`table-read-body ${fontSizeClass}`}>
        <p className="tr-stage-direction">{script.setting}</p>

        {script.lines.map((line, index) => {
          const isRoleA = line.speaker === 'A';
          const roleClass = isRoleA
            ? swapped
              ? 'tr-line--role-b'
              : 'tr-line--role-a'
            : swapped
              ? 'tr-line--role-a'
              : 'tr-line--role-b';
          const isActive = activeLineIndex === index;

          return (
            <button
              key={index}
              type="button"
              className={`tr-line ${roleClass}${isActive ? ' tr-line--active' : ''}`}
              onClick={() => setActiveLineIndex(index)}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="tr-speaker">
                {isRoleA ? speakerA : speakerB}
              </span>
              {line.direction && (
                <span className="tr-parenthetical">({line.direction})</span>
              )}
              <span className="tr-dialogue">{line.text}</span>
            </button>
          );
        })}
      </div>

      <footer className="table-read-footer">
        <span>Click any dialogue block to spotlight the active line.</span>
        <span>Press Esc to close</span>
      </footer>
    </dialog>
  );
}
