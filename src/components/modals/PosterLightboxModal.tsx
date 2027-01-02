'use client';

import { useEffect, useRef, useState } from 'react';
import { Copy, Download, ImagePlus, Loader2, X } from 'lucide-react';
import { downloadCompositePosterPng } from '@/lib/poster-export';
import {
  buildNanoBananaPosterPrompt,
  type PosterAsset,
} from '@/lib/posters';
import type { MovieTreatment } from '@/lib/schemas';
import { getSeasonPack } from '@/lib/season-packs';
import { resolveSeasonUiCopy } from '../studio/seasonUiCopy';

export interface PosterLightboxModalProps {
  open: boolean;
  onClose: () => void;
  treatment: MovieTreatment;
  poster?: PosterAsset;
  customPosterUrl?: string | null;
  onUploadPoster?: (file: File) => void;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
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

export function PosterLightboxModal({
  open,
  onClose,
  treatment,
  poster,
  customPosterUrl,
  onUploadPoster,
}: PosterLightboxModalProps) {
  const activePack = getSeasonPack(treatment.seasonPackId);
  const uiCopy = resolveSeasonUiCopy(activePack);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [promptCopied, setPromptCopied] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);

  const artworkSrc = customPosterUrl || poster?.src || '';
  const showArtwork = Boolean(artworkSrc) && failedSrc !== artworkSrc;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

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

  const handleDownloadPng = async () => {
    if (!artworkSrc || isExportingPng) return;
    setIsExportingPng(true);
    try {
      await downloadCompositePosterPng(treatment, artworkSrc);
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleCopyPrompt = async () => {
    const prompt = buildNanoBananaPosterPrompt(treatment);
    const ok = await copyTextToClipboard(prompt);
    if (!ok) return;
    setPromptCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setPromptCopied(false);
    }, 2600);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUploadPoster) {
      onUploadPoster(file);
    }
    e.target.value = '';
  };

  return (
    <dialog
      ref={dialogRef}
      className="studio-dialog poster-lightbox-dialog"
      aria-labelledby="poster-lightbox-title"
      onClose={handleDialogClose}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <header className="poster-lightbox-header">
        <div className="poster-lightbox-meta">
          <span className="poster-lightbox-eyebrow">KEY ART LIGHTBOX</span>
          <h2 id="poster-lightbox-title" className="poster-lightbox-heading">
            {treatment.title}
          </h2>
        </div>

        <button
          type="button"
          className="poster-lightbox-close"
          onClick={onClose}
          aria-label="Close Poster Lightbox"
        >
          <X size={16} aria-hidden="true" />
          Close
        </button>
      </header>

      <div className="poster-lightbox-stage">
        <div
          className={`poster-lightbox-frame${showArtwork ? ' poster-lightbox-frame--has-art' : ''}`}
        >
          {showArtwork && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={artworkSrc}
                alt={poster?.alt ?? `${activePack.name} movie poster for ${treatment.title}`}
                className="poster-lightbox-img"
                onError={() => setFailedSrc(artworkSrc)}
              />
              <div className="poster-lightbox-scrim" aria-hidden="true" />
            </>
          )}

          <div className="poster-plate-filigree" aria-hidden="true">
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 180 270"
              preserveAspectRatio="none"
              fill="none"
            >
              <path
                d="M6 22 V6 H22 M10 16 V10 H16"
                stroke="rgba(230, 213, 176, 0.72)"
                strokeWidth="1.2"
              />
              <path
                d="M174 22 V6 H158 M170 16 V10 H164"
                stroke="rgba(230, 213, 176, 0.72)"
                strokeWidth="1.2"
              />
              <path
                d="M6 248 V264 H22 M10 254 V260 H16"
                stroke="rgba(230, 213, 176, 0.72)"
                strokeWidth="1.2"
              />
              <path
                d="M174 248 V264 H158 M170 254 V260 H164"
                stroke="rgba(230, 213, 176, 0.72)"
                strokeWidth="1.2"
              />
            </svg>
          </div>

          <div className="poster-lightbox-bug">TINSEL &amp; TROPES ORIGINAL</div>

          {!showArtwork && (
            <div className="poster-emblem" aria-hidden="true">
              <svg
                width="74"
                height="74"
                viewBox="0 0 64 64"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M32 6 L35 13 L42 13 L36.5 17.5 L38.5 24 L32 20 L25.5 24 L27.5 17.5 L22 13 L29 13 Z" />
                <path d="M32 23 L45 38 H38 L49 51 H15 L26 38 H19 Z" />
                <line x1="32" y1="51" x2="32" y2="58" />
                <line x1="25" y1="58" x2="39" y2="58" />
              </svg>
            </div>
          )}

          <div className="poster-lightbox-bottom">
            <div className="poster-lightbox-title">{treatment.title}</div>
            <p className="poster-lightbox-tagline">
              &ldquo;{treatment.tagline}&rdquo;
            </p>
            <div className="poster-lightbox-ribbon">
              {uiCopy.premiereRibbon}
            </div>
          </div>
        </div>
      </div>

      <footer className="poster-lightbox-actions">
        {artworkSrc && (
          <button
            type="button"
            className="poster-lightbox-btn poster-lightbox-btn--gold"
            onClick={handleDownloadPng}
            disabled={isExportingPng}
          >
            {isExportingPng ? (
              <Loader2 size={15} aria-hidden="true" className="spin-icon-active" />
            ) : (
              <Download size={15} aria-hidden="true" />
            )}
            <span>{isExportingPng ? 'Exporting…' : 'Download PNG'}</span>
          </button>
        )}

        {onUploadPoster && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleFileChange}
              aria-label="Upload custom poster artwork"
            />
            <button
              type="button"
              className="poster-lightbox-btn poster-lightbox-btn--ghost"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus size={15} aria-hidden="true" />
              <span>{customPosterUrl ? 'Replace Poster' : 'Upload Poster'}</span>
            </button>
          </>
        )}

        <button
          type="button"
          className={`poster-lightbox-btn poster-lightbox-btn--ghost${promptCopied ? ' poster-lightbox-btn--copied' : ''}`}
          onClick={handleCopyPrompt}
        >
          {promptCopied ? (
            <span>✓ Prompt Copied</span>
          ) : (
            <>
              <Copy size={15} aria-hidden="true" />
              <span>Copy Poster Prompt</span>
            </>
          )}
        </button>
      </footer>
    </dialog>
  );
}
