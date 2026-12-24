'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Maximize2,
  RefreshCw,
  ThumbsUp,
  X,
} from 'lucide-react';
import type { PosterAsset } from '@/lib/posters';
import type {
  CharacterProfile,
  FamilyCast,
  MovieLevers,
  MovieTreatment,
} from '@/lib/schemas';

export interface CouchModeOverlayProps {
  open: boolean;
  onClose: () => void;
  treatment: MovieTreatment;
  levers: MovieLevers;
  familyCast?: FamilyCast;
  poster?: PosterAsset;
  customPosterUrl?: string | null;
  onExpandPoster?: () => void;
  isLightboxOpen?: boolean;
  onGreenlightSave: () => void;
  isGreenlitSaved: boolean;
  onSpinNext: () => void;
  isGenerating: boolean;
}

const TOTAL_SLIDES = 9;
type CouchFontStep = 'couch-tr-font-sm' | 'couch-tr-font-md' | 'couch-tr-font-lg';
const COUCH_FONT_STEPS: readonly CouchFontStep[] = [
  'couch-tr-font-sm',
  'couch-tr-font-md',
  'couch-tr-font-lg',
];

function extractSpeakerName(roleString: string): string {
  const cleaned = roleString.split(/\s*[—–\-:(]\s*/)[0]?.trim();
  return (cleaned || roleString).toUpperCase();
}

const SATIRE_LABELS: Record<number, string> = {
  1: 'Genuinely Cozy',
  2: 'Winkingly Self-Aware',
  3: 'Unhinged Parody',
};

const FLANNEL_LABELS: Record<number, string> = {
  1: 'Cashmere Only',
  2: 'Light Flannel',
  3: 'Cozy Plaid',
  4: 'Heavy Lumberjack',
  5: 'Structural Plaid',
};

const FIANCE_LABELS: Record<number, string> = {
  1: 'Polite & Wrong',
  2: 'Condo-Obsessed',
  3: 'Checking Stocks',
  4: 'Hostile Takeover',
  5: 'Bulldozing Town',
};

const MAGIC_LABELS: Record<number, string> = {
  1: 'Grounded',
  2: 'Convenient',
  3: 'Full Santa',
};

function trimToSentences(
  text: string,
  maxSentences = 2,
  maxWords = 40
): string {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';

  const sentences = cleaned.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) ?? [
    cleaned,
  ];
  let result = sentences
    .slice(0, maxSentences)
    .join(' ')
    .trim();

  const words = result.split(/\s+/);
  if (words.length > maxWords) {
    result = `${words.slice(0, maxWords).join(' ').replace(/[,;:\s]+$/, '')}…`;
  }
  return result;
}

function splitBeats(text: string): string[] {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return [];

  const beats: string[] = [];
  let current = '';
  let inDoubleQuote = false;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (ch === '"' || ch === '“' || ch === '”') {
      inDoubleQuote = ch === '“' ? true : ch === '”' ? false : !inDoubleQuote;
    }
    current += ch;

    const nextRest = cleaned.slice(i + 1).trimStart();
    const nextStartsSentence =
      nextRest.length === 0 || /^[A-Z“"‘'0-9]/.test(nextRest);

    const endsSentenceOutsideQuote =
      !inDoubleQuote &&
      (ch === '.' || ch === '!' || ch === '?') &&
      (i + 1 === cleaned.length || /\s/.test(cleaned[i + 1])) &&
      nextStartsSentence;

    const endsSentenceAtClosingQuote =
      !inDoubleQuote &&
      (ch === '"' || ch === '”') &&
      current.length >= 2 &&
      /[.!?]/.test(current[current.length - 2]) &&
      (i + 1 === cleaned.length || /\s/.test(cleaned[i + 1])) &&
      nextStartsSentence;

    if (endsSentenceOutsideQuote || endsSentenceAtClosingQuote) {
      beats.push(current.trim());
      current = '';
    }
  }

  if (current.trim()) {
    beats.push(current.trim());
  }

  return beats.length > 0 ? beats : [cleaned];
}

function parseMisunderstanding(text: string): {
  overheardQuote: string | null;
  innocentTruth: string | null;
} {
  const sentences = splitBeats(text);
  const quoteMatch = text.match(/["“]([^"”]{6,})["”]/);

  if (!quoteMatch) {
    return { overheardQuote: null, innocentTruth: null };
  }

  const overheardQuote = quoteMatch[1].trim().replace(/,\s*$/, '');
  const quoteIdx = sentences.findIndex((s) => s.includes(quoteMatch[0]));
  const afterSentences =
    quoteIdx >= 0 ? sentences.slice(quoteIdx + 1).join(' ').trim() : '';

  return {
    overheardQuote,
    innocentTruth: afterSentences || sentences[0] || null,
  };
}

function isFamilyCastMatch(
  character: CharacterProfile,
  familyCast?: FamilyCast
): boolean {
  if (!familyCast) return false;

  const roleOverrideMap: Record<CharacterProfile['role'], string | undefined> = {
    protagonist: familyCast.protagonistName,
    'love-interest': familyCast.loveInterestName,
    'big-city-fiance': familyCast.fianceName,
    'meddling-elder': familyCast.meddlingElderName,
    'matchmaking-companion': familyCast.petOrKidName,
  };

  const charNameNorm = character.name.trim().toLowerCase();
  if (!charNameNorm) return false;

  const directOverride = roleOverrideMap[character.role]?.trim().toLowerCase();
  if (
    directOverride &&
    (charNameNorm === directOverride ||
      charNameNorm.includes(directOverride) ||
      directOverride.includes(charNameNorm))
  ) {
    return true;
  }

  const allOverrides = Object.values(familyCast)
    .map((v) => v?.trim().toLowerCase())
    .filter((v): v is string => Boolean(v && v.length > 0));

  return allOverrides.some(
    (override) =>
      charNameNorm === override ||
      charNameNorm.includes(override) ||
      override.includes(charNameNorm)
  );
}

export function CouchModeOverlay({
  open,
  onClose,
  treatment,
  levers,
  familyCast,
  poster,
  customPosterUrl,
  onExpandPoster,
  isLightboxOpen = false,
  onGreenlightSave,
  isGreenlitSaved,
  onSpinNext,
  isGenerating,
}: CouchModeOverlayProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const activeLineRef = useRef<HTMLButtonElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [swappedRoles, setSwappedRoles] = useState(false);
  const [fontStepIdx, setFontStepIdx] = useState(1);

  // Track slide, votes, and table read state tied to treatment.id so a new spin starts cleanly on Slide 1
  const [session, setSession] = useState<{
    treatmentId: string;
    slideIndex: number;
    greenlightVotes: number;
    cocoaVotes: number;
    tableReadActive: boolean;
    activeLineIndex: number;
  }>({
    treatmentId: treatment.id,
    slideIndex: 0,
    greenlightVotes: 0,
    cocoaVotes: 0,
    tableReadActive: false,
    activeLineIndex: 0,
  });

  const activeSession =
    session.treatmentId === treatment.id
      ? session
      : {
          treatmentId: treatment.id,
          slideIndex: 0,
          greenlightVotes: 0,
          cocoaVotes: 0,
          tableReadActive: false,
          activeLineIndex: 0,
        };

  const {
    slideIndex,
    greenlightVotes,
    cocoaVotes,
    tableReadActive,
    activeLineIndex,
  } = activeSession;

  const getBaseSession = (prev: typeof session) =>
    prev.treatmentId === treatment.id
      ? prev
      : {
          treatmentId: treatment.id,
          slideIndex: 0,
          greenlightVotes: 0,
          cocoaVotes: 0,
          tableReadActive: false,
          activeLineIndex: 0,
        };

  const setSlideIndex = (updater: number | ((prev: number) => number)) => {
    setSession((prev) => {
      const base = getBaseSession(prev);
      const nextIndex =
        typeof updater === 'function' ? updater(base.slideIndex) : updater;
      return {
        ...base,
        slideIndex: Math.max(0, Math.min(TOTAL_SLIDES - 1, nextIndex)),
      };
    });
  };

  const setTableReadActive = (next: boolean) => {
    setSession((prev) => ({
      ...getBaseSession(prev),
      tableReadActive: next,
    }));
  };

  const setActiveLineIndex = (updater: number | ((prev: number) => number)) => {
    setSession((prev) => {
      const base = getBaseSession(prev);
      const total = treatment.coldReadScript.lines.length;
      const nextIdx =
        typeof updater === 'function' ? updater(base.activeLineIndex) : updater;
      return {
        ...base,
        activeLineIndex: total > 0 ? Math.max(0, Math.min(total - 1, nextIdx)) : 0,
      };
    });
  };

  const addVote = (kind: 'greenlight' | 'cocoa') => {
    setSession((prev) => {
      const base = getBaseSession(prev);
      return {
        ...base,
        greenlightVotes:
          kind === 'greenlight'
            ? base.greenlightVotes + 1
            : base.greenlightVotes,
        cocoaVotes: kind === 'cocoa' ? base.cocoaVotes + 1 : base.cocoaVotes,
      };
    });
    if (kind === 'greenlight') {
      onGreenlightSave();
    }
  };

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

  // Smoothly scroll spotlighted line into view during in-place table read
  useEffect(() => {
    if (!open || slideIndex !== 7 || !tableReadActive) return;
    activeLineRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
  }, [open, slideIndex, tableReadActive, activeLineIndex]);

  // Keyboard navigation while open (Escape is handled natively by <dialog>)
  useEffect(() => {
    if (!open || isLightboxOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (slideIndex === 7 && tableReadActive) {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          setActiveLineIndex((prev) => prev + 1);
          return;
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          setActiveLineIndex((prev) => prev - 1);
          return;
        }
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setSlideIndex((prev) => prev + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setSlideIndex((prev) => prev - 1);
      } else if (event.key === ' ') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag !== 'BUTTON' && activeTag !== 'A') {
          event.preventDefault();
          if (slideIndex === 7 && tableReadActive) {
            setActiveLineIndex((prev) => prev + 1);
          } else {
            setSlideIndex((prev) => prev + 1);
          }
        }
      } else if (event.key >= '1' && event.key <= '9') {
        event.preventDefault();
        setSlideIndex(Number(event.key) - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleDialogClose = () => {
    if (open) {
      onClose();
    }
  };

  const artworkSrc = customPosterUrl || poster?.src || '';
  const showArtwork = Boolean(artworkSrc) && failedSrc !== artworkSrc;

  const leads = treatment.characters.filter(
    (c) => c.role === 'protagonist' || c.role === 'love-interest'
  );
  const supporting = treatment.characters.filter(
    (c) =>
      c.role === 'big-city-fiance' ||
      c.role === 'meddling-elder' ||
      c.role === 'matchmaking-companion'
  );
  const climaxScene =
    treatment.standoutScenes[2] ??
    treatment.standoutScenes[treatment.standoutScenes.length - 1];
  const act1Beats = splitBeats(treatment.acts.act1);
  const act2Beats = splitBeats(treatment.acts.act2);
  const act3Beats = splitBeats(treatment.acts.act3);
  const misunderstanding = parseMisunderstanding(
    treatment.acts.misunderstanding78Min
  );
  const script = treatment.coldReadScript;
  const speakerA = extractSpeakerName(script.roleA);
  const speakerB = extractSpeakerName(script.roleB);
  const couchFontClass = COUCH_FONT_STEPS[fontStepIdx] ?? 'couch-tr-font-md';
  const totalLines = script.lines.length;
  const isLastLine = totalLines > 0 && activeLineIndex >= totalLines - 1;

  return (
    <dialog
      ref={dialogRef}
      className="couch-mode-dialog"
      aria-label={`Couch Mode Presentation: ${treatment.title}`}
      onClose={handleDialogClose}
    >
      <div className="couch-frame">
        {/* Top Theater Chrome */}
        <header className="couch-top-bar">
          <div className="couch-watermark">{treatment.title}</div>

          <div className="couch-progress">
            <div
              className="couch-progress-dots"
              role="tablist"
              aria-label="Presentation slides"
            >
              {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={slideIndex === idx}
                  aria-label={`Go to slide ${idx + 1} of ${TOTAL_SLIDES}`}
                  className={`couch-dot${slideIndex === idx ? ' couch-dot--active' : ''}`}
                  onClick={() => setSlideIndex(idx)}
                />
              ))}
            </div>
            <span className="couch-slide-counter">
              {String(slideIndex + 1).padStart(2, '0')} /{' '}
              {String(TOTAL_SLIDES).padStart(2, '0')}
            </span>
          </div>

          <button
            type="button"
            className="couch-exit-btn"
            onClick={onClose}
            aria-label="Exit Couch Mode"
          >
            <X size={15} aria-hidden="true" />
            Exit
          </button>
        </header>

        {/* Center Theater Stage */}
        <div className="couch-stage">
          {/* Slide 1: Poster & Title */}
          {slideIndex === 0 && (
            <section
              key={`${treatment.id}-slide-0`}
              className="couch-slide couch-hero-split"
              aria-label="Slide 1: Poster and Title"
            >
              <button
                type="button"
                className="couch-poster-plate couch-poster-plate--interactive"
                onClick={onExpandPoster}
                aria-label={`Expand poster artwork for ${treatment.title}`}
              >
                {showArtwork && (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={artworkSrc}
                      alt={
                        poster?.alt ??
                        `Holiday movie poster for ${treatment.title}`
                      }
                      className="couch-poster-img"
                      onError={() => setFailedSrc(artworkSrc)}
                    />
                    <div className="couch-poster-scrim" aria-hidden="true" />
                  </>
                )}
                <span className="poster-zoom-cue" aria-hidden="true">
                  <Maximize2 size={14} />
                </span>
                <div className="couch-poster-bug">
                  TINSEL &amp; TROPES ORIGINAL
                </div>
                <div className="couch-poster-bottom">
                  <div className="couch-poster-mini-title">
                    {treatment.title}
                  </div>
                  <div className="couch-poster-ribbon">
                    PREMIERES DEC 24 • 8/7c
                  </div>
                </div>
              </button>

              <div className="couch-hero-copy">
                <span className="couch-eyebrow">{treatment.networkBadge}</span>
                <h1 className="couch-hero-title">{treatment.title}</h1>
                <div className="couch-gold-rule" aria-hidden="true" />
                <p className="couch-tagline">
                  &ldquo;{treatment.tagline}&rdquo;
                </p>
                <div className="couch-stamp-row">
                  <span>{treatment.rating}</span>
                  <span aria-hidden="true">•</span>
                  <span>{treatment.runtime}</span>
                  <span aria-hidden="true">•</span>
                  <span>{treatment.townName}</span>
                </div>
              </div>
            </section>
          )}

          {/* Slide 2: The Pitch */}
          {slideIndex === 1 && (
            <section
              key={`${treatment.id}-slide-1`}
              className="couch-slide couch-slide--centered"
              aria-label="Slide 2: The Pitch"
            >
              <span className="couch-eyebrow">
                02 // THE PITCH — {treatment.townName.toUpperCase()}
              </span>
              <p className="couch-logline">{treatment.logline}</p>
              <p className="couch-tagline">
                &ldquo;{treatment.townMotto}&rdquo;
              </p>

              <div className="couch-stat-pills">
                <div className="couch-stat-pill">
                  <span className="couch-stat-label">Satire Level</span>
                  <span className="couch-stat-value">
                    {SATIRE_LABELS[levers.satireLevel] ?? 'Winkingly Self-Aware'}
                  </span>
                </div>
                <div className="couch-stat-pill">
                  <span className="couch-stat-label">Flannel Density</span>
                  <span className="couch-stat-value">
                    {FLANNEL_LABELS[levers.flannelDensity] ?? 'Cozy Plaid'} (
                    {levers.flannelDensity}/5)
                  </span>
                </div>
                {levers.hasFiance !== false ? (
                  <div className="couch-stat-pill">
                    <span className="couch-stat-label">Fiancé Awfulness</span>
                    <span className="couch-stat-value">
                      {FIANCE_LABELS[levers.fianceAwfulness] ??
                        'Checking Stocks'}{' '}
                      ({levers.fianceAwfulness}/5)
                    </span>
                  </div>
                ) : (
                  <div className="couch-stat-pill">
                    <span className="couch-stat-label">Magic Level</span>
                    <span className="couch-stat-value">
                      {MAGIC_LABELS[levers.magicalRealism] ?? 'Convenient'} (
                      {levers.magicalRealism}/3)
                    </span>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Slide 3: The Leads */}
          {slideIndex === 2 && (
            <section
              key={`${treatment.id}-slide-2`}
              className="couch-slide"
              aria-label="Slide 3: The Leads"
            >
              <span className="couch-eyebrow">03 // THE LEADS</span>
              <div className="couch-leads-grid">
                {leads.map((character) => {
                  const isFamilyCast = isFamilyCastMatch(character, familyCast);
                  return (
                    <article
                      className="couch-cast-card couch-cast-card--lead"
                      key={`${character.role}-${character.name}`}
                    >
                      <span className="couch-cast-role">
                        {character.roleLabel}
                      </span>
                      <h2 className="couch-cast-name couch-cast-name--lg">
                        <span>{character.name}</span>
                        {isFamilyCast && (
                          <span className="couch-family-pill">FAMILY CAST</span>
                        )}
                      </h2>
                      <p className="couch-cast-detail">
                        <strong>Wardrobe:</strong>{' '}
                        {trimToSentences(character.signatureWardrobe, 1, 18)}
                      </p>
                      <p className="couch-cast-detail">
                        <strong>Fatal Flaw:</strong>{' '}
                        {trimToSentences(character.fatalFlaw, 1, 20)}
                      </p>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Slide 4: Supporting Chaos */}
          {slideIndex === 3 && (
            <section
              key={`${treatment.id}-slide-3`}
              className={`couch-slide${supporting.length === 0 ? ' couch-slide--centered' : ''}`}
              aria-label="Slide 4: Supporting Chaos"
            >
              <span className="couch-eyebrow">04 // SUPPORTING CHAOS</span>
              {supporting.length === 0 ? (
                <article className="couch-two-hander-card">
                  <span className="couch-cast-role">INTIMATE ENSEMBLE</span>
                  <h2 className="couch-two-hander-title">
                    Just the Two of Them
                  </h2>
                  <p className="couch-two-hander-copy">
                    An intimate, no-distractions holiday two-hander in{' '}
                    {treatment.townName}.
                  </p>
                </article>
              ) : (
                <div
                  className={`couch-supporting-grid${
                    supporting.length === 1
                      ? ' couch-supporting-grid--1'
                      : supporting.length === 2
                        ? ' couch-supporting-grid--2'
                        : ''
                  }`}
                >
                  {supporting.map((character) => {
                    const isFamilyCast = isFamilyCastMatch(
                      character,
                      familyCast
                    );
                    const isFianceVillain =
                      character.role === 'big-city-fiance' &&
                      Boolean(treatment.fianceVillainArc);
                    const villainArc = isFianceVillain
                      ? treatment.fianceVillainArc
                      : undefined;

                    return (
                      <article
                        className={`couch-cast-card${isFianceVillain ? ' couch-cast-card--villain' : ''}`}
                        key={`${character.role}-${character.name}`}
                      >
                        <span className="couch-cast-role">
                          {character.roleLabel}
                        </span>
                        <h2 className="couch-cast-name">
                          <span>{character.name}</span>
                          {villainArc && (
                            <span className="couch-villain-pill">
                              {villainArc.statusLabel}
                            </span>
                          )}
                          {isFamilyCast && (
                            <span className="couch-family-pill">
                              FAMILY CAST
                            </span>
                          )}
                        </h2>
                        {villainArc && (
                          <p className="couch-villain-crime">
                            <strong>The Dealbreaker:</strong>{' '}
                            {trimToSentences(villainArc.theCrime, 1, 22)}
                          </p>
                        )}
                        <p className="couch-cast-anecdote">
                          &ldquo;
                          {trimToSentences(
                            character.quirkyAnecdote,
                            1,
                            villainArc ? 16 : 22
                          )}
                          &rdquo;
                        </p>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Slide 5: Acts I & II */}
          {slideIndex === 4 && (
            <section
              key={`${treatment.id}-slide-4`}
              className="couch-slide"
              aria-label="Slide 5: Acts I and II"
            >
              <span className="couch-eyebrow">05 // ACTS I &amp; II</span>
              <div className="couch-acts-two-col">
                <article className="couch-act-card couch-act-card--spacious">
                  <span className="couch-cast-role">00:00 – 24:00</span>
                  <h2 className="couch-act-title couch-act-title--lg">Act I</h2>
                  <ul className="couch-beat-list">
                    {act1Beats.map((beat, idx) => (
                      <li className="couch-beat-item" key={idx}>
                        {beat}
                      </li>
                    ))}
                  </ul>
                </article>

                <article className="couch-act-card couch-act-card--spacious">
                  <span className="couch-cast-role">24:00 – 68:00</span>
                  <h2 className="couch-act-title couch-act-title--lg">
                    Act II
                  </h2>
                  <ul className="couch-beat-list">
                    {act2Beats.map((beat, idx) => (
                      <li className="couch-beat-item" key={idx}>
                        {beat}
                      </li>
                    ))}
                  </ul>
                </article>
              </div>
            </section>
          )}

          {/* Slide 6: Minute 78:00 — The Misunderstanding */}
          {slideIndex === 5 && (
            <section
              key={`${treatment.id}-slide-5`}
              className="couch-slide couch-slide--centered"
              aria-label="Slide 6: Minute 78:00 — The Misunderstanding"
            >
              <span className="couch-eyebrow">
                06 // MINUTE 78:00 — THE MANDATORY MISUNDERSTANDING
              </span>
              <aside className="couch-misunderstanding-spotlight">
                <span className="couch-misunderstanding-label">
                  {misunderstanding.overheardQuote
                    ? 'OVERHEARD OUT OF CONTEXT'
                    : 'EVERYTHING FALLS APART'}
                </span>
                {misunderstanding.overheardQuote ? (
                  <>
                    <blockquote className="couch-misunderstanding-quote">
                      &ldquo;{misunderstanding.overheardQuote}&rdquo;
                    </blockquote>
                    {misunderstanding.innocentTruth && (
                      <p className="couch-misunderstanding-truth">
                        <strong>The Truth:</strong>{' '}
                        {misunderstanding.innocentTruth}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="couch-misunderstanding-hero">
                    {treatment.acts.misunderstanding78Min}
                  </p>
                )}
              </aside>
            </section>
          )}

          {/* Slide 7: Act III & The Climax */}
          {slideIndex === 6 && (
            <section
              key={`${treatment.id}-slide-6`}
              className="couch-slide"
              aria-label="Slide 7: Act III and The Climax"
            >
              <span className="couch-eyebrow">
                07 // ACT III &amp; THE FESTIVAL CLIMAX
              </span>
              <div className="couch-acts-two-col">
                <article className="couch-act-card couch-act-card--spacious">
                  <span className="couch-cast-role">80:00 – 84:00</span>
                  <h2 className="couch-act-title couch-act-title--lg">
                    Act III Finale
                  </h2>
                  <ul className="couch-beat-list">
                    {act3Beats.map((beat, idx) => (
                      <li className="couch-beat-item" key={idx}>
                        {beat}
                      </li>
                    ))}
                  </ul>
                </article>

                {climaxScene && (
                  <article className="couch-act-card couch-act-card--spacious couch-climax-card">
                    <span className="couch-cast-role">
                      SC. 03 · {climaxScene.label}
                    </span>
                    <h2 className="couch-act-title couch-act-title--lg">
                      {climaxScene.title}
                    </h2>
                    <p className="couch-climax-setting">
                      {climaxScene.setting}
                    </p>
                    <span className="couch-trope-chip">
                      {climaxScene.tropeTag}
                    </span>
                    {treatment.fianceVillainArc && (
                      <p className="couch-climax-comeuppance">
                        <strong>Good Riddance:</strong>{' '}
                        {treatment.fianceVillainArc.karmicExit}
                      </p>
                    )}
                  </article>
                )}
              </div>
            </section>
          )}

          {/* Slide 8: Cold Read Challenge + In-Place Table Read */}
          {slideIndex === 7 && !tableReadActive && (
            <section
              key={`${treatment.id}-slide-7-overview`}
              className="couch-slide couch-slide--centered"
              aria-label="Slide 8: Cold Read Challenge"
            >
              <span className="couch-eyebrow">08 // COLD READ CHALLENGE</span>
              <h2 className="couch-coldread-title">{script.sceneTitle}</h2>
              <p className="couch-coldread-setting">{script.setting}</p>

              <div className="couch-roles-vs">
                <div className="couch-role-badge">
                  <span className="couch-stat-label">Role A</span>
                  <span className="couch-role-badge-name">{script.roleA}</span>
                </div>
                <span className="couch-vs-mark" aria-hidden="true">
                  VS
                </span>
                <div className="couch-role-badge">
                  <span className="couch-stat-label">Role B</span>
                  <span className="couch-role-badge-name">{script.roleB}</span>
                </div>
              </div>

              <button
                type="button"
                className="couch-vote-btn couch-vote-btn--greenlight couch-launch-btn"
                onClick={() => setTableReadActive(true)}
              >
                <BookOpen size={20} aria-hidden="true" />
                Start Table Read
              </button>
            </section>
          )}

          {slideIndex === 7 && tableReadActive && (
            <section
              key={`${treatment.id}-slide-7-read`}
              className="couch-slide couch-tr-slide"
              aria-label="Slide 8: Live Table Read"
            >
              <div className="couch-tr-header">
                <div className="couch-tr-header-left">
                  <button
                    type="button"
                    className="couch-tr-back-btn"
                    onClick={() => setTableReadActive(false)}
                  >
                    <ArrowLeft size={15} aria-hidden="true" />
                    Back to Overview
                  </button>
                  <div className="couch-tr-title-block">
                    <span className="couch-eyebrow">
                      08 // LIVE TABLE READ
                    </span>
                    <h2 className="couch-tr-scene-title">
                      {script.sceneTitle}
                    </h2>
                  </div>
                </div>

                <div className="couch-tr-controls">
                  <div
                    className="couch-tr-legend"
                    aria-label="Reader role colors"
                  >
                    <span
                      className={`couch-tr-pill ${swappedRoles ? 'couch-tr-pill--cranberry' : 'couch-tr-pill--pine'}`}
                    >
                      <span className="couch-tr-dot" aria-hidden="true" />
                      {speakerA}
                    </span>
                    <span
                      className={`couch-tr-pill ${swappedRoles ? 'couch-tr-pill--pine' : 'couch-tr-pill--cranberry'}`}
                    >
                      <span className="couch-tr-dot" aria-hidden="true" />
                      {speakerB}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="couch-tr-ctrl-btn"
                    onClick={() => setSwappedRoles((prev) => !prev)}
                  >
                    <ArrowLeftRight size={14} aria-hidden="true" />
                    Swap Colors
                  </button>

                  <div
                    className="couch-tr-stepper"
                    role="group"
                    aria-label="Script font size"
                  >
                    <button
                      type="button"
                      className="couch-tr-stepper-btn"
                      onClick={() =>
                        setFontStepIdx((idx) => Math.max(0, idx - 1))
                      }
                      disabled={fontStepIdx === 0}
                      aria-label="Decrease script font size"
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      className="couch-tr-stepper-btn"
                      onClick={() =>
                        setFontStepIdx((idx) =>
                          Math.min(COUCH_FONT_STEPS.length - 1, idx + 1)
                        )
                      }
                      disabled={fontStepIdx === COUCH_FONT_STEPS.length - 1}
                      aria-label="Increase script font size"
                    >
                      A+
                    </button>
                  </div>
                </div>
              </div>

              <div className={`couch-tr-script ${couchFontClass}`}>
                <p className="couch-tr-setting">{script.setting}</p>

                {script.lines.map((line, index) => {
                  const isRoleA = line.speaker === 'A';
                  const toneClass = isRoleA
                    ? swappedRoles
                      ? 'couch-tr-line--cranberry'
                      : 'couch-tr-line--pine'
                    : swappedRoles
                      ? 'couch-tr-line--pine'
                      : 'couch-tr-line--cranberry';
                  const isActive = activeLineIndex === index;

                  return (
                    <button
                      key={index}
                      ref={isActive ? activeLineRef : undefined}
                      type="button"
                      className={`couch-tr-line ${toneClass}${isActive ? ' couch-tr-line--active' : ''}`}
                      onClick={() => setActiveLineIndex(index)}
                      aria-current={isActive ? 'step' : undefined}
                    >
                      <span className="couch-tr-speaker">
                        {isRoleA ? speakerA : speakerB}
                      </span>
                      {line.direction && (
                        <span className="couch-tr-direction">
                          ({line.direction})
                        </span>
                      )}
                      <span className="couch-tr-dialogue">{line.text}</span>
                    </button>
                  );
                })}
              </div>

              <div className="couch-tr-footer">
                <span className="couch-tr-progress">
                  Line {Math.min(activeLineIndex + 1, totalLines)} of{' '}
                  {totalLines} · Click any line to spotlight
                </span>

                <button
                  type="button"
                  className="couch-vote-btn couch-vote-btn--greenlight couch-tr-next-btn"
                  onClick={() =>
                    setActiveLineIndex((prev) =>
                      isLastLine ? 0 : prev + 1
                    )
                  }
                >
                  <span>{isLastLine ? 'Restart Scene' : 'Next Line'}</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </section>
          )}

          {/* Slide 9: Exec Notes & Greenlight Vote */}
          {slideIndex === 8 && (
            <section
              key={`${treatment.id}-slide-8`}
              className="couch-slide"
              aria-label="Slide 9: Exec Notes and Living-Room Greenlight Vote"
            >
              <span className="couch-eyebrow">
                09 // EXEC NOTES &amp; GREENLIGHT VOTE
              </span>

              <div className="couch-exec-list">
                {treatment.execNotes.slice(0, 3).map((note, idx) => (
                  <div className="couch-exec-item" key={idx}>
                    <span className="couch-exec-num">0{idx + 1}</span>
                    <span>{trimToSentences(note, 1, 20)}</span>
                  </div>
                ))}
              </div>

              {isGreenlitSaved && (
                <div
                  className="couch-greenlit-banner"
                  role="status"
                  aria-live="polite"
                >
                  <span>✓ Greenlit &amp; Saved to Vault</span>
                </div>
              )}

              <div className="couch-vote-bar">
                <button
                  type="button"
                  className={`couch-vote-btn couch-vote-btn--greenlight${isGreenlitSaved ? ' couch-vote-btn--saved' : ''}`}
                  onClick={() => addVote('greenlight')}
                >
                  <ThumbsUp size={18} aria-hidden="true" />
                  <span>Greenlight It! (Saves to Vault)</span>
                  {greenlightVotes > 0 && (
                    <span className="couch-vote-tally couch-vote-tally--dark">
                      {greenlightVotes}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  className="couch-vote-btn couch-vote-btn--cocoa"
                  onClick={() => addVote('cocoa')}
                >
                  <Coffee size={18} aria-hidden="true" />
                  <span>Needs More Cocoa</span>
                  {cocoaVotes > 0 && (
                    <span className="couch-vote-tally">{cocoaVotes}</span>
                  )}
                </button>

                <button
                  type="button"
                  className="couch-spin-btn"
                  onClick={onSpinNext}
                  disabled={isGenerating}
                >
                  <RefreshCw
                    size={18}
                    aria-hidden="true"
                    className={isGenerating ? 'spin-icon-active' : undefined}
                  />
                  <span>
                    {isGenerating ? 'Spinning Next Pitch…' : 'Spin Next Pitch'}
                  </span>
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Bottom Theater Controls */}
        <footer className="couch-bottom-bar">
          <button
            type="button"
            className="couch-nav-btn"
            onClick={() => setSlideIndex((prev) => prev - 1)}
            disabled={slideIndex === 0}
          >
            <ChevronLeft size={18} aria-hidden="true" />
            Previous
          </button>

          <span className="couch-kbd-hint">
            Use ← / →, Space, or keys 1–9 • Esc to exit
          </span>

          <button
            type="button"
            className="couch-nav-btn"
            onClick={() => setSlideIndex((prev) => prev + 1)}
            disabled={slideIndex === TOTAL_SLIDES - 1}
          >
            Next
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </footer>
      </div>
    </dialog>
  );
}

