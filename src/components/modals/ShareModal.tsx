'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Link2, X } from 'lucide-react';
import type { MovieLevers, MovieTreatment } from '@/lib/schemas';
import { buildShareUrl } from '@/lib/share-url';

export interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  treatment: MovieTreatment;
  shareUrl: string;
  levers?: MovieLevers;
}

function buildPitchText(treatment: MovieTreatment): string {
  const castLines = treatment.characters
    .map((c) => `  • ${c.name} — ${c.roleLabel} (${c.archetype})`)
    .join('\n');

  return [
    `${treatment.title.toUpperCase()}`,
    `"${treatment.tagline}"`,
    `${treatment.rating} • ${treatment.runtime} • ${treatment.networkBadge}`,
    '',
    `TOWN: ${treatment.townName} — "${treatment.townMotto}"`,
    '',
    `LOGLINE:`,
    treatment.logline,
    '',
    `CAST:`,
    castLines,
    '',
    `MINUTE 78:00 — THE MANDATORY MISUNDERSTANDING:`,
    treatment.acts.misunderstanding78Min,
  ].join('\n');
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ShareModal({
  open,
  onClose,
  treatment,
  shareUrl,
  levers,
}: ShareModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copiedTarget, setCopiedTarget] = useState<'pitch' | 'link' | null>(
    null
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pitchText = useMemo(() => buildPitchText(treatment), [treatment]);

  const resolvedShareUrl = useMemo(() => {
    if (levers) {
      return buildShareUrl(levers, { seed: treatment.seed });
    }
    if (!shareUrl) return '';
    try {
      const base =
        typeof window !== 'undefined'
          ? window.location.origin
          : 'https://tinsel-and-tropes.vercel.app';
      const parsed = new URL(shareUrl, base);
      if (!parsed.searchParams.has('season')) {
        parsed.searchParams.set('season', treatment.seasonPackId);
      }
      if (!parsed.searchParams.has('seed') && treatment.seed) {
        parsed.searchParams.set('seed', treatment.seed);
      }
      return /^https?:\/\//i.test(shareUrl)
        ? parsed.toString()
        : `${parsed.pathname}?${parsed.searchParams.toString()}`;
    } catch {
      return shareUrl;
    }
  }, [levers, shareUrl, treatment.seasonPackId, treatment.seed]);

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

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleDialogClose = () => {
    if (open) {
      onClose();
    }
  };

  const triggerCopy = async (target: 'pitch' | 'link', value: string) => {
    const ok = await copyToClipboard(value);
    if (!ok) return;
    setCopiedTarget(target);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setCopiedTarget(null);
    }, 2200);
  };

  return (
    <dialog
      ref={dialogRef}
      className="studio-dialog share-dialog"
      aria-labelledby="share-modal-title"
      onClose={handleDialogClose}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <header className="modal-header">
        <div className="modal-title-group">
          <span className="modal-eyebrow">SHARE &amp; EXPORT</span>
          <h2 id="share-modal-title" className="modal-title">
            Send This Pitch to the Writers&apos; Room
          </h2>
          <span className="modal-subtitle">{treatment.title}</span>
        </div>

        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close Share Modal"
        >
          <X size={15} aria-hidden="true" />
          Close
        </button>
      </header>

      <div className="share-modal-body">
        <pre
          className="share-preview-box"
          aria-label="Formatted movie pitch text preview"
        >
          {pitchText}
        </pre>

        <div className="share-actions-row">
          <button
            type="button"
            className="share-action-btn share-action-btn--primary"
            onClick={() => triggerCopy('pitch', pitchText)}
          >
            {copiedTarget === 'pitch' ? (
              <>
                <Check size={16} aria-hidden="true" />
                Copied!
              </>
            ) : (
              <>
                <Copy size={16} aria-hidden="true" />
                Copy Pitch Text
              </>
            )}
          </button>

          <button
            type="button"
            className="share-action-btn share-action-btn--secondary"
            onClick={() => triggerCopy('link', resolvedShareUrl)}
          >
            {copiedTarget === 'link' ? (
              <>
                <Check size={16} aria-hidden="true" />
                Copied!
              </>
            ) : (
              <>
                <Link2 size={16} aria-hidden="true" />
                Copy Shareable Link
              </>
            )}
          </button>
        </div>

        <div className="sr-only" aria-live="polite">
          {copiedTarget === 'pitch'
            ? 'Pitch text copied to clipboard.'
            : copiedTarget === 'link'
              ? 'Shareable link copied to clipboard.'
              : ''}
        </div>
      </div>
    </dialog>
  );
}
