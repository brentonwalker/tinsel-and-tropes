'use client';

import { useEffect, useRef } from 'react';
import { Bookmark, FolderOpen, Trash2, X } from 'lucide-react';
import { getMatchedPoster } from '@/lib/posters';
import type { SavedPitch } from '@/lib/vault';
import { getSeasonShortLabel } from '../studio/seasonUiCopy';

export interface SavedVaultModalProps {
  open: boolean;
  onClose: () => void;
  pitches: SavedPitch[];
  onLoad: (pitch: SavedPitch) => void;
  onDelete: (id: string) => void;
}

function formatSavedDate(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return '';
  }
}

export function SavedVaultModal({
  open,
  onClose,
  pitches,
  onLoad,
  onDelete,
}: SavedVaultModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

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
      className="studio-dialog vault-dialog"
      aria-labelledby="vault-modal-title"
      onClose={handleDialogClose}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <header className="modal-header">
        <div className="modal-title-group">
          <span className="modal-eyebrow">WRITERS&apos; ROOM ARCHIVE</span>
          <h2 id="vault-modal-title" className="modal-title">
            Saved Pitches Vault
          </h2>
          <span className="modal-subtitle">
            {pitches.length === 0
              ? 'No pitches archived yet'
              : `${pitches.length} ${pitches.length === 1 ? 'pitch' : 'pitches'} ready to revisit`}
          </span>
        </div>

        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close Saved Pitches Vault"
        >
          <X size={15} aria-hidden="true" />
          Close
        </button>
      </header>

      <div className="vault-body">
        {pitches.length === 0 ? (
          <div className="vault-empty">
            <div className="vault-empty-icon" aria-hidden="true">
              <Bookmark size={20} />
            </div>
            <h3 className="vault-empty-title">Your Pitch Vault is Empty</h3>
            <p className="vault-empty-desc">
              Click <strong>Save Pitch</strong> on any movie poster card to keep
              your favorite treatments, custom levers, and uploaded posters right
              here on this device.
            </p>
          </div>
        ) : (
          <div className="vault-grid">
            {pitches.map((pitch) => {
              const matched = getMatchedPoster(pitch.levers, pitch.treatment);
              const thumbSrc = pitch.customPosterDataUrl || matched.src;
              const savedDate = formatSavedDate(pitch.savedAt);
              const seasonPackId =
                pitch.seasonPackId ??
                pitch.treatment.seasonPackId ??
                pitch.levers.seasonPackId ??
                'christmas';
              const seasonLabel = getSeasonShortLabel(seasonPackId);

              return (
                <article key={pitch.id} className="vault-item">
                  <div className="vault-thumb">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumbSrc}
                      alt={`Poster thumbnail for ${pitch.treatment.title}`}
                    />
                  </div>

                  <div className="vault-item-info">
                    <div className="vault-item-meta">
                      <div className="vault-item-meta-top">
                        <span className="vault-item-town">
                          {pitch.treatment.townName}
                        </span>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            flexShrink: 0,
                          }}
                        >
                          <span
                            className="vault-season-badge"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              padding: '2px 7px',
                              borderRadius: 'var(--radius-pill)',
                              backgroundColor: 'var(--bg-paper-alt)',
                              border: '1px solid var(--rule-strong)',
                              color: 'var(--ink-secondary)',
                              fontFamily: 'var(--font-script)',
                              fontSize: '0.625rem',
                              fontWeight: 700,
                              letterSpacing: '0.08em',
                              textTransform: 'uppercase',
                              lineHeight: 1.2,
                            }}
                          >
                            {seasonLabel}
                          </span>
                          {pitch.greenlit && (
                            <span className="vault-greenlit-stamp">GREENLIT</span>
                          )}
                        </span>
                      </div>
                      <h3 className="vault-item-title">
                        {pitch.treatment.title}
                      </h3>
                      {savedDate && (
                        <span className="vault-item-date">
                          Saved {savedDate}
                        </span>
                      )}
                    </div>

                    <div className="vault-item-actions">
                      <button
                        type="button"
                        className="vault-btn vault-btn--load"
                        onClick={() => onLoad(pitch)}
                      >
                        <FolderOpen size={14} aria-hidden="true" />
                        Load
                      </button>

                      <button
                        type="button"
                        className="vault-btn vault-btn--delete"
                        onClick={() => onDelete(pitch.id)}
                        aria-label={`Delete ${pitch.treatment.title}`}
                        title="Delete saved pitch"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <footer className="vault-footer">
        <span>Saved locally on this device — zero cloud cost.</span>
      </footer>
    </dialog>
  );
}
