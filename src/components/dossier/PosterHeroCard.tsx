'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Copy,
  Download,
  ImagePlus,
  Loader2,
  Maximize2,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  Tv,
} from 'lucide-react';
import { downloadCompositePosterPng } from '@/lib/poster-export';
import {
  buildNanoBananaPosterPrompt,
  type PosterAsset,
} from '@/lib/posters';
import type { MovieTreatment } from '@/lib/schemas';
import { getSeasonPack } from '@/lib/season-packs';
import { LockPinButton } from '../shared/LockPinButton';
import { resolveSeasonUiCopy } from '../studio/seasonUiCopy';

export interface PosterHeroCardProps {
  treatment: MovieTreatment;
  satireLevel: number;
  titleLocked: boolean;
  onToggleTitleLock: () => void;
  onOpenCouchMode: () => void;
  onOpenTableRead: () => void;
  onOpenShare: () => void;
  onPrintPacket?: () => void;
  onExpandPoster?: () => void;
  poster?: PosterAsset;
  customPosterUrl?: string | null;
  canGeneratePoster?: boolean;
  isGeneratingPoster?: boolean;
  onGeneratePoster?: () => void;
  isSaved?: boolean;
  onSavePitch?: () => void;
  onUploadPoster?: (file: File) => void;
  onResetPoster?: () => void;
}

const SATIRE_LABELS: Record<number, string> = {
  1: 'Genuinely Cozy',
  2: 'Winkingly Self-Aware',
  3: 'Unhinged Parody',
};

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

export function PosterHeroCard({
  treatment,
  satireLevel,
  titleLocked,
  onToggleTitleLock,
  onOpenCouchMode,
  onOpenTableRead,
  onOpenShare,
  onPrintPacket,
  onExpandPoster,
  poster,
  customPosterUrl,
  canGeneratePoster = false,
  isGeneratingPoster = false,
  onGeneratePoster,
  isSaved = false,
  onSavePitch,
  onUploadPoster,
  onResetPoster,
}: PosterHeroCardProps) {
  const activePack = getSeasonPack(treatment.seasonPackId);
  const uiCopy = resolveSeasonUiCopy(activePack);
  const satireLabel = SATIRE_LABELS[satireLevel] ?? 'Winkingly Self-Aware';
  const artworkSrc = customPosterUrl || poster?.src || '';
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [promptCopied, setPromptCopied] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showArtwork = Boolean(artworkSrc) && failedSrc !== artworkSrc;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyPosterPrompt = async () => {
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

  const handleDownloadPng = async () => {
    if (!artworkSrc || isExportingPng) return;
    setIsExportingPng(true);
    try {
      await downloadCompositePosterPng(treatment, artworkSrc);
    } finally {
      setIsExportingPng(false);
    }
  };

  return (
    <article
      className="poster-hero"
      aria-label={`Pitch poster for ${treatment.title}`}
    >
      {/* Left 2:3 Key-Art Poster Plate (Click to Expand) */}
      <button
        type="button"
        className={`poster-plate poster-plate--interactive${showArtwork ? ' poster-plate--has-art' : ''}`}
        onClick={onExpandPoster}
        aria-label={`Expand poster artwork for ${treatment.title}`}
      >
        {showArtwork && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={artworkSrc}
              alt={poster?.alt ?? `${activePack.name} movie poster for ${treatment.title}`}
              className="poster-plate-img"
              onError={() => setFailedSrc(artworkSrc)}
            />
            <div className="poster-plate-scrim" aria-hidden="true" />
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
            {/* Top-left gold corner filigree */}
            <path
              d="M6 22 V6 H22 M10 16 V10 H16"
              stroke="rgba(230, 213, 176, 0.7)"
              strokeWidth="1.2"
            />
            {/* Top-right gold corner filigree */}
            <path
              d="M174 22 V6 H158 M170 16 V10 H164"
              stroke="rgba(230, 213, 176, 0.7)"
              strokeWidth="1.2"
            />
            {/* Bottom-left gold corner filigree */}
            <path
              d="M6 248 V264 H22 M10 254 V260 H16"
              stroke="rgba(230, 213, 176, 0.7)"
              strokeWidth="1.2"
            />
            {/* Bottom-right gold corner filigree */}
            <path
              d="M174 248 V264 H158 M170 254 V260 H164"
              stroke="rgba(230, 213, 176, 0.7)"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        <span className="poster-zoom-cue" aria-hidden="true">
          <Maximize2 size={13} />
        </span>

        <div className="poster-bug">TINSEL &amp; TROPES ORIGINAL</div>

        {!showArtwork && (
          <div className="poster-emblem" aria-hidden="true">
            <svg
              width="58"
              height="58"
              viewBox="0 0 64 64"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Stylized holiday pine & starflake emblem */}
              <path d="M32 6 L35 13 L42 13 L36.5 17.5 L38.5 24 L32 20 L25.5 24 L27.5 17.5 L22 13 L29 13 Z" />
              <path d="M32 23 L45 38 H38 L49 51 H15 L26 38 H19 Z" />
              <line x1="32" y1="51" x2="32" y2="58" />
              <line x1="25" y1="58" x2="39" y2="58" />
              <circle cx="14" cy="24" r="1.5" fill="currentColor" stroke="none" />
              <circle cx="50" cy="24" r="1.5" fill="currentColor" stroke="none" />
              <circle cx="11" cy="37" r="1.2" fill="currentColor" stroke="none" />
              <circle cx="53" cy="37" r="1.2" fill="currentColor" stroke="none" />
            </svg>
          </div>
        )}

        <div className="poster-plate-bottom">
          <div className="poster-plate-title">{treatment.title}</div>
          <div className="poster-ribbon">{uiCopy.premiereRibbon}</div>
        </div>
      </button>

      {/* Right Pitch Header & Actions */}
      <div className="poster-content">
        <div className="poster-header-stack">
          <div className="poster-meta-strip">
            <span className="poster-rating-badge">{treatment.rating}</span>
            <span className="poster-meta-sep" aria-hidden="true">
              ·
            </span>
            <span>{treatment.runtime}</span>
            <span className="poster-meta-sep" aria-hidden="true">
              ·
            </span>
            <span>{treatment.townName}</span>
            <span className="poster-meta-sep" aria-hidden="true">
              ·
            </span>
            <span>{satireLabel}</span>
          </div>

          <div className="poster-title-row">
            <h1 className="poster-title">{treatment.title}</h1>
            <LockPinButton
              locked={titleLocked}
              onToggle={onToggleTitleLock}
              label="Lock movie title"
              variant="dark"
            />
          </div>

          <p className="poster-tagline">&ldquo;{treatment.tagline}&rdquo;</p>
          <p className="poster-logline">{treatment.logline}</p>
          <p className="poster-casting-blurb">{treatment.castingBlurb}</p>
        </div>

        <div className="poster-footer-stack">
          <div className="poster-actions">
            <button
              type="button"
              className="poster-btn poster-btn--gold"
              onClick={onOpenCouchMode}
            >
              <Tv size={15} aria-hidden="true" />
              Couch Mode
            </button>

            <button
              type="button"
              className="poster-btn poster-btn--ghost"
              onClick={onOpenTableRead}
            >
              <BookOpen size={15} aria-hidden="true" />
              Table Read
            </button>

            <button
              type="button"
              className="poster-btn poster-btn--ghost"
              onClick={onOpenShare}
            >
              <Share2 size={15} aria-hidden="true" />
              Share
            </button>

            <button
              type="button"
              className="poster-btn poster-btn--ghost"
              onClick={() => {
                if (onPrintPacket) {
                  onPrintPacket();
                } else if (typeof window !== 'undefined') {
                  window.print();
                }
              }}
            >
              <Printer size={15} aria-hidden="true" />
              Print Packet
            </button>

            {onSavePitch && (
              <button
                type="button"
                className={`poster-btn poster-btn--ghost${isSaved ? ' poster-btn--copied' : ''}`}
                onClick={onSavePitch}
              >
                <Bookmark size={15} aria-hidden="true" />
                {isSaved ? 'Saved' : 'Save Pitch'}
              </button>
            )}
          </div>

          {/* Quiet Single-Line Poster Art Utility Strip */}
          <div className="poster-art-bar" aria-label="Poster artwork tools">
            <span className="poster-art-label">Poster Art</span>

            <button
              type="button"
              className={`poster-art-btn${promptCopied ? ' poster-art-btn--active' : ''}`}
              onClick={handleCopyPosterPrompt}
            >
              {promptCopied ? (
                <span>✓ Prompt Copied</span>
              ) : (
                <>
                  <Copy size={12} aria-hidden="true" />
                  <span>Copy Poster Prompt</span>
                </>
              )}
            </button>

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
                  className="poster-art-btn"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload or press Cmd/Ctrl+V to paste a generated poster"
                >
                  <ImagePlus size={12} aria-hidden="true" />
                  <span>{customPosterUrl ? 'Replace Poster' : 'Upload Poster'}</span>
                </button>
              </>
            )}

            {artworkSrc && (
              <button
                type="button"
                className="poster-art-btn"
                onClick={handleDownloadPng}
                disabled={isExportingPng}
              >
                {isExportingPng ? (
                  <Loader2
                    size={12}
                    aria-hidden="true"
                    className="spin-icon-active"
                  />
                ) : (
                  <Download size={12} aria-hidden="true" />
                )}
                <span>{isExportingPng ? 'Exporting…' : 'Download PNG'}</span>
              </button>
            )}

            {canGeneratePoster && onGeneratePoster && (
              <button
                type="button"
                className="poster-art-btn"
                onClick={onGeneratePoster}
                disabled={isGeneratingPoster}
              >
                {isGeneratingPoster ? (
                  <Loader2
                    size={12}
                    aria-hidden="true"
                    className="spin-icon-active"
                  />
                ) : (
                  <Sparkles size={12} aria-hidden="true" />
                )}
                <span>{isGeneratingPoster ? 'Generating…' : 'Custom Poster'}</span>
              </button>
            )}

            {customPosterUrl && onResetPoster && (
              <button
                type="button"
                className="poster-art-btn poster-art-btn--subtle"
                onClick={onResetPoster}
                title="Revert to matched built-in artwork"
              >
                <RotateCcw size={12} aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}


