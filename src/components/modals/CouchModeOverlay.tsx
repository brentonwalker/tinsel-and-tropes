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
  Crown,
  Maximize2,
  Pause,
  Play,
  Printer,
  RefreshCw,
  RotateCcw,
  ThumbsUp,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import {
  clearLeaderboard,
  formatSeasonBadge,
  getLeaderboardLeaderId,
  loadLeaderboard,
  recordLeaderboardVote,
  type LeaderboardEntry,
} from '@/lib/leaderboard';
import type { PosterAsset } from '@/lib/posters';
import type {
  CharacterProfile,
  FamilyCast,
  MovieLevers,
  MovieTreatment,
  SeasonPackId,
} from '@/lib/schemas';
import type { SeasonPack } from '@/lib/season-packs/types';

export interface CouchModeOverlayProps {
  open: boolean;
  onClose: () => void;
  treatment: MovieTreatment;
  levers: MovieLevers;
  activePack?: SeasonPack;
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
const PITCH_TIMER_SECONDS = 30;
const URGENT_THRESHOLD_SECONDS = 5;

type CouchFontStep = 'couch-tr-font-sm' | 'couch-tr-font-md' | 'couch-tr-font-lg';
const COUCH_FONT_STEPS: readonly CouchFontStep[] = [
  'couch-tr-font-sm',
  'couch-tr-font-md',
  'couch-tr-font-lg',
];

/**
 * Forward-compatible structural extension of SeasonPack matching the decoupled
 * `uiCopy`, `promptGuidance`, and `seasonalMotifs` contract so Couch Mode works
 * cleanly both before and after multi-pack engine merges.
 */
interface PackCouchExtensions {
  uiCopy?: {
    premiereRibbon?: string;
    couchPassVoteLabel?: string;
    couchGenreTag?: string;
    bingoTitle?: string;
    sliderDefaults?: {
      flannel?: { label?: string };
      magic?: { label?: string };
      fiance?: { label?: string };
    };
  };
  promptGuidance?: {
    flannelLevelLabels?: Record<number, string>;
    magicLevelLabels?: Record<number, string>;
    fianceLevelLabels?: Record<number, string>;
  };
  seedTables?: {
    seasonalMotifs?: {
      seasonAdjective?: string;
    };
  };
}

interface PackCouchCopy {
  premiereRibbon: string;
  flannelStatLabel: string;
  flannelLabels: Record<number, string>;
  magicStatLabel: string;
  magicLabels: Record<number, string>;
  fianceStatLabel: string;
  fianceLabels: Record<number, string>;
  passVoteLabel: string;
  genreTag: string;
  posterAltPrefix: string;
  bingoTitle: string;
}

const SATIRE_LABELS: Record<number, string> = {
  1: 'Genuinely Cozy',
  2: 'Winkingly Self-Aware',
  3: 'Unhinged Parody',
};

const DEFAULT_CHRISTMAS_COPY: PackCouchCopy = {
  premiereRibbon: 'PREMIERES DEC 24 • 8/7c',
  flannelStatLabel: 'Flannel Density',
  flannelLabels: {
    1: 'Cashmere Only',
    2: 'Light Flannel',
    3: 'Cozy Plaid',
    4: 'Heavy Lumberjack',
    5: 'Structural Plaid',
  },
  magicStatLabel: 'Magic Level',
  magicLabels: {
    1: 'Grounded',
    2: 'Convenient',
    3: 'Full Santa',
  },
  fianceStatLabel: 'Fiancé Awfulness',
  fianceLabels: {
    1: 'Polite & Wrong',
    2: 'Condo-Obsessed',
    3: 'Checking Stocks',
    4: 'Hostile Takeover',
    5: 'Bulldozing Town',
  },
  passVoteLabel: 'Needs More Cocoa',
  genreTag: 'holiday two-hander',
  posterAltPrefix: 'Holiday',
  bingoTitle: 'Holiday Trope Bingo',
};

const SEASON_COUCH_COPY_DEFAULTS: Record<SeasonPackId, PackCouchCopy> = {
  christmas: DEFAULT_CHRISTMAS_COPY,
  'spring-wedding': {
    premiereRibbon: 'PREMIERES MAY 18 • 8/7c',
    flannelStatLabel: 'Floral & Linen Density',
    flannelLabels: {
      1: 'Minimalist Chic',
      2: 'Soft Pastel',
      3: 'Garden Party',
      4: 'Full Peony',
      5: 'Botanical Couture',
    },
    magicStatLabel: 'Serendipity Level',
    magicLabels: {
      1: 'Grounded',
      2: 'Charmed',
      3: 'Full Fairy-Tale',
    },
    fianceStatLabel: 'Fiancé Sabotage',
    fianceLabels: {
      1: 'Polite & Wrong',
      2: 'Guest-List Snob',
      3: 'Prenup-Obsessed',
      4: 'Venue Hijacker',
      5: 'Wedding Bulldozer',
    },
    passVoteLabel: 'Needs More Champagne',
    genreTag: 'springtime two-hander',
    posterAltPrefix: 'Spring romance',
    bingoTitle: 'Spring Wedding Trope Bingo',
  },
  'autumn-harvest': {
    ...DEFAULT_CHRISTMAS_COPY,
    premiereRibbon: 'PREMIERES OCT 19 • 8/7c',
    flannelStatLabel: 'Flannel & Knit Density',
    magicLabels: {
      1: 'Grounded',
      2: 'Charmed',
      3: 'Full Harvest Magic',
    },
    passVoteLabel: 'Needs More Cider',
    genreTag: 'autumn two-hander',
    posterAltPrefix: 'Autumn romance',
    bingoTitle: 'Autumn Harvest Trope Bingo',
  },
  'summer-coastal': {
    ...DEFAULT_CHRISTMAS_COPY,
    premiereRibbon: 'PREMIERES JUL 12 • 8/7c',
    flannelStatLabel: 'Coastal Linen Density',
    flannelLabels: {
      1: 'Breezy Minimal',
      2: 'Boardwalk Casual',
      3: 'Lighthouse Knit',
      4: 'Full Regatta',
      5: 'Peak Cape Cod',
    },
    magicLabels: {
      1: 'Grounded',
      2: 'Sun-Kissed',
      3: 'Full Tide Magic',
    },
    passVoteLabel: 'Needs More Sea Breeze',
    genreTag: 'coastal two-hander',
    posterAltPrefix: 'Summer romance',
    bingoTitle: 'Summer Coastal Trope Bingo',
  },
  'cozy-mystery': {
    ...DEFAULT_CHRISTMAS_COPY,
    premiereRibbon: 'PREMIERES NOV 9 • 8/7c',
    flannelStatLabel: 'Tweed & Clue Density',
    flannelLabels: {
      1: 'Subtle Cardigan',
      2: 'Library Tweed',
      3: 'Classic Houndstooth',
      4: 'Inspector Trench',
      5: 'Full Agatha Christie',
    },
    magicLabels: {
      1: 'Grounded',
      2: 'Uncanny',
      3: 'Full Sleuth Intuition',
    },
    passVoteLabel: 'Needs More Clues',
    genreTag: 'cozy mystery two-hander',
    posterAltPrefix: 'Cozy mystery',
    bingoTitle: 'Cozy Mystery Trope Bingo',
  },
};

function resolvePackCouchCopy(
  seasonPackId: SeasonPackId,
  activePack?: SeasonPack
): PackCouchCopy {
  const base =
    SEASON_COUCH_COPY_DEFAULTS[seasonPackId] ?? DEFAULT_CHRISTMAS_COPY;
  const ext = activePack as (SeasonPack & PackCouchExtensions) | undefined;
  const uiCopy = ext?.uiCopy;
  const guidance = ext?.promptGuidance;
  const motifAdj = ext?.seedTables?.seasonalMotifs?.seasonAdjective;

  return {
    premiereRibbon: uiCopy?.premiereRibbon || base.premiereRibbon,
    flannelStatLabel:
      uiCopy?.sliderDefaults?.flannel?.label || base.flannelStatLabel,
    flannelLabels: guidance?.flannelLevelLabels ?? base.flannelLabels,
    magicStatLabel: uiCopy?.sliderDefaults?.magic?.label || base.magicStatLabel,
    magicLabels: guidance?.magicLevelLabels ?? base.magicLabels,
    fianceStatLabel:
      uiCopy?.sliderDefaults?.fiance?.label || base.fianceStatLabel,
    fianceLabels: guidance?.fianceLevelLabels ?? base.fianceLabels,
    passVoteLabel: uiCopy?.couchPassVoteLabel || base.passVoteLabel,
    genreTag: uiCopy?.couchGenreTag || base.genreTag,
    posterAltPrefix: motifAdj
      ? motifAdj.charAt(0).toUpperCase() + motifAdj.slice(1)
      : base.posterAltPrefix,
    bingoTitle: uiCopy?.bingoTitle || base.bingoTitle,
  };
}

function formatTimerClock(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function extractSpeakerName(roleString: string): string {
  const cleaned = roleString.split(/\s*[—–\-:(]\s*/)[0]?.trim();
  return (cleaned || roleString).toUpperCase();
}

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
  activePack,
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

  // Multi-round family game night leaderboard (persisted safely in localStorage)
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() =>
    loadLeaderboard()
  );
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  // 30-second "Greenlight or Pass" pitch timer tied to treatment.id
  const [timerState, setTimerState] = useState<{
    treatmentId: string;
    secondsLeft: number;
    running: boolean;
    active: boolean;
  }>({
    treatmentId: treatment.id,
    secondsLeft: PITCH_TIMER_SECONDS,
    running: false,
    active: false,
  });

  const activeTimer =
    timerState.treatmentId === treatment.id
      ? timerState
      : {
          treatmentId: treatment.id,
          secondsLeft: PITCH_TIMER_SECONDS,
          running: false,
          active: false,
        };

  // Track slide and table read state tied to treatment.id so a new spin starts cleanly on Slide 1
  const [session, setSession] = useState<{
    treatmentId: string;
    slideIndex: number;
    tableReadActive: boolean;
    activeLineIndex: number;
  }>({
    treatmentId: treatment.id,
    slideIndex: 0,
    tableReadActive: false,
    activeLineIndex: 0,
  });

  const activeSession =
    session.treatmentId === treatment.id
      ? session
      : {
          treatmentId: treatment.id,
          slideIndex: 0,
          tableReadActive: false,
          activeLineIndex: 0,
        };

  const { slideIndex, tableReadActive, activeLineIndex } = activeSession;

  const seasonPackId: SeasonPackId =
    activePack?.id ?? treatment.seasonPackId ?? levers.seasonPackId ?? 'christmas';
  const packCopy = resolvePackCouchCopy(seasonPackId, activePack);
  const seasonBadge = formatSeasonBadge(seasonPackId);

  const currentEntry = leaderboard.find(
    (entry) => entry.treatmentId === treatment.id
  );
  const greenlightVotes = currentEntry?.greenlights ?? 0;
  const passVotes = currentEntry?.passes ?? 0;
  const leaderId = getLeaderboardLeaderId(leaderboard);
  const leaderEntry = leaderId
    ? leaderboard.find((entry) => entry.treatmentId === leaderId) ?? null
    : null;

  const getBaseSession = (prev: typeof session) =>
    prev.treatmentId === treatment.id
      ? prev
      : {
          treatmentId: treatment.id,
          slideIndex: 0,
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

  const handleToggleTimer = () => {
    setTimerState((prev) => {
      const base =
        prev.treatmentId === treatment.id
          ? prev
          : {
              treatmentId: treatment.id,
              secondsLeft: PITCH_TIMER_SECONDS,
              running: false,
              active: false,
            };

      if (base.secondsLeft <= 0) {
        return {
          treatmentId: treatment.id,
          secondsLeft: PITCH_TIMER_SECONDS,
          running: true,
          active: true,
        };
      }

      return {
        ...base,
        running: !base.running,
        active: true,
      };
    });
  };

  const handleResetTimer = () => {
    setTimerState({
      treatmentId: treatment.id,
      secondsLeft: PITCH_TIMER_SECONDS,
      running: false,
      active: false,
    });
  };

  const addVote = (kind: 'greenlight' | 'pass') => {
    setLeaderboard((prev) =>
      recordLeaderboardVote(prev, {
        treatmentId: treatment.id,
        title: treatment.title,
        seasonPackId,
        seasonLabel: seasonBadge,
        vote: kind,
      })
    );
    if (kind === 'greenlight') {
      onGreenlightSave();
    }
  };

  const handleResetNight = () => {
    setLeaderboard(clearLeaderboard());
  };

  const handlePrintPacket = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  // Countdown tick while pitch timer is running
  useEffect(() => {
    if (!open || !activeTimer.running || activeTimer.secondsLeft <= 0) return;

    const intervalId = window.setInterval(() => {
      setTimerState((prev) => {
        if (prev.treatmentId !== treatment.id || !prev.running) return prev;
        if (prev.secondsLeft <= 1) {
          return {
            ...prev,
            secondsLeft: 0,
            running: false,
            active: true,
          };
        }
        return {
          ...prev,
          secondsLeft: prev.secondsLeft - 1,
        };
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [open, activeTimer.running, activeTimer.secondsLeft, treatment.id]);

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
    setTimerState((prev) =>
      prev.running ? { ...prev, running: false } : prev
    );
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

  const isTimerUrgent =
    activeTimer.active &&
    activeTimer.secondsLeft > 0 &&
    activeTimer.secondsLeft <= URGENT_THRESHOLD_SECONDS;
  const isTimerDone = activeTimer.active && activeTimer.secondsLeft === 0;
  const timerProgressPct = Math.round(
    (activeTimer.secondsLeft / PITCH_TIMER_SECONDS) * 100
  );
  const timerAnnouncement = isTimerDone
    ? "Time's up — vote now!"
    : activeTimer.running && activeTimer.secondsLeft === URGENT_THRESHOLD_SECONDS
      ? '5 seconds remaining'
      : activeTimer.running && activeTimer.secondsLeft === PITCH_TIMER_SECONDS
        ? '30-second pitch timer started'
        : '';

  return (
    <dialog
      ref={dialogRef}
      className="couch-mode-dialog"
      aria-label={`Couch Mode Presentation: ${treatment.title}`}
      onClose={handleDialogClose}
      {...({ closedby: 'any' } as Record<string, string>)}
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

          <div className="couch-top-actions">
            {/* 30-Second Pitch Timer Control */}
            <div
              className={`couch-timer-pill${isTimerUrgent ? ' couch-timer-pill--urgent' : ''}${isTimerDone ? ' couch-timer-pill--done' : ''}`}
              role="group"
              aria-label="30-second pitch timer controls"
            >
              <button
                type="button"
                className="couch-timer-btn"
                onClick={handleToggleTimer}
                aria-label={
                  activeTimer.running
                    ? 'Pause 30-second pitch timer'
                    : isTimerDone
                      ? 'Restart 30-second pitch timer'
                      : 'Start 30-second pitch timer'
                }
              >
                {activeTimer.running ? (
                  <Pause size={14} aria-hidden="true" />
                ) : activeTimer.active && !isTimerDone ? (
                  <Play size={14} aria-hidden="true" />
                ) : (
                  <Timer size={14} aria-hidden="true" />
                )}
                <span className="couch-timer-readout">
                  {activeTimer.active
                    ? formatTimerClock(activeTimer.secondsLeft)
                    : '30s Pitch'}
                </span>
              </button>

              {activeTimer.active && (
                <button
                  type="button"
                  className="couch-timer-reset-btn"
                  onClick={handleResetTimer}
                  aria-label="Reset pitch timer"
                  title="Reset timer"
                >
                  <RotateCcw size={13} aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              className="couch-top-util-btn"
              onClick={handlePrintPacket}
              aria-label="Print 2-page pitch packet"
              title="Print 2-page pitch packet + bingo"
            >
              <Printer size={14} aria-hidden="true" />
              <span className="couch-top-util-label">Print Packet</span>
            </button>

            <button
              type="button"
              className="couch-exit-btn"
              onClick={onClose}
              aria-label="Exit Couch Mode"
            >
              <X size={15} aria-hidden="true" />
              Exit
            </button>
          </div>
        </header>

        {/* Living-Room Readable Pitch Timer Dock (shown when timer is active) */}
        {activeTimer.active && (
          <div
            className={`couch-timer-dock${isTimerUrgent ? ' couch-timer-dock--urgent' : ''}${isTimerDone ? ' couch-timer-dock--done' : ''}`}
          >
            <div className="couch-timer-dock-inner">
              <div className="couch-timer-dock-left">
                <span className="couch-timer-dock-label">
                  {isTimerDone
                    ? "TIME'S UP — VOTE NOW!"
                    : isTimerUrgent
                      ? 'FINAL SECONDS — WRAP YOUR PITCH'
                      : activeTimer.running
                        ? 'GREENLIGHT OR PASS PITCH TIMER'
                        : 'PITCH TIMER PAUSED'}
                </span>
                <span className="couch-timer-dock-clock">
                  {formatTimerClock(activeTimer.secondsLeft)}
                </span>
              </div>

              <div className="couch-timer-dock-actions">
                {isTimerDone && slideIndex !== TOTAL_SLIDES - 1 && (
                  <button
                    type="button"
                    className="couch-timer-jump-btn"
                    onClick={() => setSlideIndex(TOTAL_SLIDES - 1)}
                  >
                    Jump to Vote
                  </button>
                )}
                <button
                  type="button"
                  className="couch-timer-dock-btn"
                  onClick={handleToggleTimer}
                >
                  {activeTimer.running
                    ? 'Pause'
                    : isTimerDone
                      ? 'Run Again'
                      : 'Resume'}
                </button>
                <button
                  type="button"
                  className="couch-timer-dock-btn couch-timer-dock-btn--ghost"
                  onClick={handleResetTimer}
                >
                  Reset
                </button>
              </div>
            </div>
            <div className="couch-timer-bar-track" aria-hidden="true">
              <div
                className="couch-timer-bar-fill"
                style={{ width: `${timerProgressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="sr-only" role="status" aria-live="polite">
          {timerAnnouncement}
        </div>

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
                        `${packCopy.posterAltPrefix} movie poster for ${treatment.title}`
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
                    {packCopy.premiereRibbon}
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
                  <span className="couch-stat-label">
                    {packCopy.flannelStatLabel}
                  </span>
                  <span className="couch-stat-value">
                    {packCopy.flannelLabels[levers.flannelDensity] ??
                      packCopy.flannelLabels[3]}{' '}
                    ({levers.flannelDensity}/5)
                  </span>
                </div>
                {levers.hasFiance !== false ? (
                  <div className="couch-stat-pill">
                    <span className="couch-stat-label">
                      {packCopy.fianceStatLabel}
                    </span>
                    <span className="couch-stat-value">
                      {packCopy.fianceLabels[levers.fianceAwfulness] ??
                        packCopy.fianceLabels[3]}{' '}
                      ({levers.fianceAwfulness}/5)
                    </span>
                  </div>
                ) : (
                  <div className="couch-stat-pill">
                    <span className="couch-stat-label">
                      {packCopy.magicStatLabel}
                    </span>
                    <span className="couch-stat-value">
                      {packCopy.magicLabels[levers.magicalRealism] ??
                        packCopy.magicLabels[2]}{' '}
                      ({levers.magicalRealism}/3)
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
                    An intimate, no-distractions {packCopy.genreTag} in{' '}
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

          {/* Slide 9: Exec Notes, Living-Room Vote & Multi-Round Leaderboard */}
          {slideIndex === 8 && (
            <section
              key={`${treatment.id}-slide-8`}
              className="couch-slide"
              aria-label="Slide 9: Exec Notes and Living-Room Greenlight Vote"
            >
              <div className="couch-vote-header-row">
                <span className="couch-eyebrow">
                  {showLeaderboard
                    ? '09 // GAME NIGHT STANDINGS'
                    : '09 // EXEC NOTES & GREENLIGHT VOTE'}
                </span>

                <button
                  type="button"
                  className={`couch-standings-toggle${showLeaderboard ? ' couch-standings-toggle--active' : ''}`}
                  onClick={() => setShowLeaderboard((prev) => !prev)}
                  aria-pressed={showLeaderboard}
                >
                  <Trophy size={14} aria-hidden="true" />
                  <span>
                    {showLeaderboard
                      ? 'Back to Exec Notes'
                      : leaderboard.length > 0
                        ? `Standings (${leaderboard.length})`
                        : 'Standings'}
                  </span>
                </button>
              </div>

              {!showLeaderboard ? (
                <>
                  <div className="couch-exec-list">
                    {treatment.execNotes.slice(0, 3).map((note, idx) => (
                      <div className="couch-exec-item" key={idx}>
                        <span className="couch-exec-num">0{idx + 1}</span>
                        <span>{trimToSentences(note, 1, 20)}</span>
                      </div>
                    ))}
                  </div>

                  {leaderEntry && (
                    <button
                      type="button"
                      className="couch-leader-strip"
                      onClick={() => setShowLeaderboard(true)}
                    >
                      <Crown size={15} aria-hidden="true" />
                      <span>
                        Leading: <strong>{leaderEntry.title}</strong> ·{' '}
                        {leaderEntry.greenlights} Greenlight
                        {leaderEntry.greenlights === 1 ? '' : 's'}
                      </span>
                    </button>
                  )}
                </>
              ) : (
                <div
                  className="couch-leaderboard-panel"
                  aria-label="Game night leaderboard"
                >
                  <div className="couch-leaderboard-top">
                    <span className="couch-leaderboard-subtitle">
                      {leaderboard.length}{' '}
                      {leaderboard.length === 1 ? 'pitch' : 'pitches'} scored
                      tonight
                    </span>
                    {leaderboard.length > 0 && (
                      <button
                        type="button"
                        className="couch-reset-night-btn"
                        onClick={handleResetNight}
                      >
                        <RotateCcw size={13} aria-hidden="true" />
                        Reset Night
                      </button>
                    )}
                  </div>

                  {leaderboard.length === 0 ? (
                    <p className="couch-leaderboard-empty">
                      Cast a Greenlight or Pass vote below to start tonight&apos;s
                      leaderboard.
                    </p>
                  ) : (
                    <ol className="couch-leaderboard-list">
                      {leaderboard.slice(0, 6).map((entry, idx) => {
                        const isLeader = entry.treatmentId === leaderId;
                        const isCurrent = entry.treatmentId === treatment.id;
                        return (
                          <li
                            key={entry.treatmentId}
                            className={`couch-leaderboard-row${isLeader ? ' couch-leaderboard-row--leader' : ''}${isCurrent ? ' couch-leaderboard-row--current' : ''}`}
                          >
                            <span className="couch-leaderboard-rank">
                              {isLeader ? (
                                <Crown
                                  size={16}
                                  aria-label="Current leader"
                                />
                              ) : (
                                `#${idx + 1}`
                              )}
                            </span>
                            <div className="couch-leaderboard-title-wrap">
                              <span className="couch-leaderboard-title">
                                {entry.title}
                              </span>
                              <span className="couch-leaderboard-season">
                                {entry.seasonLabel}
                              </span>
                            </div>
                            <div className="couch-leaderboard-scores">
                              <span
                                className="couch-score-chip couch-score-chip--greenlight"
                                aria-label={`${entry.greenlights} greenlights`}
                              >
                                <ThumbsUp size={12} aria-hidden="true" />
                                {entry.greenlights}
                              </span>
                              <span
                                className="couch-score-chip couch-score-chip--pass"
                                aria-label={`${entry.passes} passes`}
                              >
                                <Coffee size={12} aria-hidden="true" />
                                {entry.passes}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>
              )}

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
                  onClick={() => addVote('pass')}
                >
                  <Coffee size={18} aria-hidden="true" />
                  <span>{packCopy.passVoteLabel}</span>
                  {passVotes > 0 && (
                    <span className="couch-vote-tally">{passVotes}</span>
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

      {/* Dedicated 2-Page US Letter Printable Pitch Packet (visible only in @media print) */}
      <article className="couch-print-packet" aria-hidden="true">
        {/* Page 1: Poster, Logline, 3-Act Beat Sheet & Cast */}
        <div className="print-page print-page--one">
          <header className="print-masthead">
            <span className="print-masthead-brand">
              Tinsel &amp; Tropes — Official Pitch Packet
            </span>
            <span className="print-masthead-meta">
              {seasonBadge} · {treatment.networkBadge} · Seed {treatment.seed}
            </span>
          </header>

          <section className="print-hero">
            <div className="print-poster-box">
              {showArtwork ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={artworkSrc}
                  alt={treatment.title}
                  className="print-poster-img"
                />
              ) : (
                <div className="print-poster-fallback">{treatment.title}</div>
              )}
            </div>

            <div className="print-hero-copy">
              <span className="print-hero-eyebrow">
                {packCopy.premiereRibbon}
              </span>
              <h1 className="print-hero-title">{treatment.title}</h1>
              <p className="print-hero-tagline">
                &ldquo;{treatment.tagline}&rdquo;
              </p>
              <p className="print-hero-logline">{treatment.logline}</p>
              <span className="print-hero-meta">
                {treatment.rating} · {treatment.runtime} · {treatment.townName}{' '}
                (&ldquo;{treatment.townMotto}&rdquo;)
              </span>
            </div>
          </section>

          <section className="print-section">
            <h2 className="print-section-title">01 // 3-Act Beat Sheet</h2>
            <div className="print-acts-grid">
              <div className="print-card">
                <span className="print-card-kicker">ACT I · 00:00–24:00</span>
                <p className="print-card-body">{treatment.acts.act1}</p>
              </div>
              <div className="print-card">
                <span className="print-card-kicker">ACT II · 24:00–68:00</span>
                <p className="print-card-body">{treatment.acts.act2}</p>
              </div>
              <div className="print-card">
                <span className="print-card-kicker">ACT III · 80:00–84:00</span>
                <p className="print-card-body">{treatment.acts.act3}</p>
              </div>
            </div>
            <div className="print-misunderstanding">
              <strong>Minute 78:00 Misunderstanding:</strong>{' '}
              {treatment.acts.misunderstanding78Min}
            </div>
          </section>

          <section className="print-section">
            <h2 className="print-section-title">02 // Cast of Characters</h2>
            <div className="print-cast-grid">
              {treatment.characters.map((character) => (
                <div
                  className="print-card"
                  key={`print-${character.role}-${character.name}`}
                >
                  <span className="print-card-kicker">
                    {character.roleLabel} · {character.archetype}
                  </span>
                  <h3 className="print-card-title">{character.name}</h3>
                  <p className="print-card-body">
                    <strong>Wardrobe:</strong> {character.signatureWardrobe}{' '}
                    <strong>Flaw:</strong> {character.fatalFlaw}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Page 2: Standout Scenes, Exec Notes & Printable 3x3 Trope Bingo */}
        <div className="print-page print-page--two">
          <header className="print-masthead">
            <span className="print-masthead-brand">
              {treatment.title} — Scenes, Notes &amp; Trope Bingo
            </span>
            <span className="print-masthead-meta">Page 2 of 2</span>
          </header>

          <section className="print-section">
            <h2 className="print-section-title">03 // Standout Scenes</h2>
            <div className="print-scenes-grid">
              {treatment.standoutScenes.map((scene, idx) => (
                <div className="print-card" key={`print-scene-${idx}`}>
                  <span className="print-card-kicker">
                    SC. 0{idx + 1} · {scene.label}
                  </span>
                  <h3 className="print-card-title">{scene.title}</h3>
                  <p className="print-card-body">
                    <em>{scene.setting}</em> — {scene.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="print-section">
            <h2 className="print-section-title">
              04 // Network Executive Notes
            </h2>
            <ol className="print-exec-list">
              {treatment.execNotes.map((note, idx) => (
                <li key={`print-note-${idx}`}>{note}</li>
              ))}
            </ol>
          </section>

          <section className="print-section">
            <h2 className="print-section-title">
              05 // {packCopy.bingoTitle} (3×3 Living-Room Card)
            </h2>
            <div className="print-bingo-grid">
              {treatment.bingoCard.slice(0, 9).map((tile) => (
                <div
                  key={`print-bingo-${tile.id}`}
                  className={`print-bingo-cell${tile.isFreeSpace ? ' print-bingo-cell--free' : ''}`}
                >
                  {tile.isFreeSpace && (
                    <span className="print-bingo-free-tag">FREE SPACE</span>
                  )}
                  <span className="print-bingo-text">{tile.text}</span>
                  {!tile.isFreeSpace && (
                    <span className="print-bingo-check" />
                  )}
                </div>
              ))}
            </div>
          </section>

          <footer className="print-footer">
            <span>Tinsel &amp; Tropes · {seasonBadge} Edition</span>
            <span>
              Seed: {treatment.seed} · {treatment.townName}
            </span>
          </footer>
        </div>
      </article>
    </dialog>
  );
}
