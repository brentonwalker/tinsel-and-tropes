import type { SeasonPackId } from './schemas';

export const LEADERBOARD_STORAGE_KEY = 'tinsel-tropes:game-night-leaderboard:v1';

export type GameNightVote = 'greenlight' | 'pass';

export interface LeaderboardEntry {
  treatmentId: string;
  title: string;
  seasonPackId: SeasonPackId;
  seasonLabel: string;
  greenlights: number;
  passes: number;
  updatedAt: number;
}

export interface RecordVoteInput {
  treatmentId: string;
  title: string;
  seasonPackId: SeasonPackId;
  seasonLabel?: string;
  vote: GameNightVote;
}

const VALID_SEASON_IDS = new Set<SeasonPackId>([
  'christmas',
  'autumn-harvest',
  'spring-wedding',
  'summer-coastal',
  'cozy-mystery',
]);

const SEASON_SHORT_LABELS: Record<SeasonPackId, string> = {
  christmas: 'Christmas',
  'spring-wedding': 'Spring',
  'autumn-harvest': 'Autumn',
  'summer-coastal': 'Summer',
  'cozy-mystery': 'Mystery',
};

/** In-memory fallback used when localStorage is unavailable (SSR, Safari Private Browsing, quota errors). */
let memoryFallback: LeaderboardEntry[] = [];

export function formatSeasonBadge(
  seasonPackId: SeasonPackId,
  customLabel?: string
): string {
  const trimmed = customLabel?.trim();
  if (trimmed && trimmed.length <= 16) {
    return trimmed;
  }
  return SEASON_SHORT_LABELS[seasonPackId] ?? 'Holiday';
}

export function sortLeaderboard(
  entries: readonly LeaderboardEntry[]
): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.greenlights !== a.greenlights) {
      return b.greenlights - a.greenlights;
    }
    const netA = a.greenlights - a.passes;
    const netB = b.greenlights - b.passes;
    if (netB !== netA) {
      return netB - netA;
    }
    if (a.passes !== b.passes) {
      return a.passes - b.passes;
    }
    return b.updatedAt - a.updatedAt;
  });
}

export function getLeaderboardLeaderId(
  entries: readonly LeaderboardEntry[]
): string | null {
  const sorted = sortLeaderboard(entries);
  const top = sorted[0];
  if (!top || top.greenlights <= 0) {
    return null;
  }
  return top.treatmentId;
}

function sanitizeEntry(raw: unknown): LeaderboardEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;

  if (
    typeof candidate.treatmentId !== 'string' ||
    !candidate.treatmentId.trim() ||
    typeof candidate.title !== 'string' ||
    !candidate.title.trim()
  ) {
    return null;
  }

  const seasonPackId: SeasonPackId =
    typeof candidate.seasonPackId === 'string' &&
    VALID_SEASON_IDS.has(candidate.seasonPackId as SeasonPackId)
      ? (candidate.seasonPackId as SeasonPackId)
      : 'christmas';

  const greenlights =
    typeof candidate.greenlights === 'number' &&
    Number.isFinite(candidate.greenlights) &&
    candidate.greenlights >= 0
      ? Math.floor(candidate.greenlights)
      : 0;

  const passes =
    typeof candidate.passes === 'number' &&
    Number.isFinite(candidate.passes) &&
    candidate.passes >= 0
      ? Math.floor(candidate.passes)
      : 0;

  const updatedAt =
    typeof candidate.updatedAt === 'number' &&
    Number.isFinite(candidate.updatedAt)
      ? candidate.updatedAt
      : 0;

  const seasonLabel = formatSeasonBadge(
    seasonPackId,
    typeof candidate.seasonLabel === 'string' ? candidate.seasonLabel : undefined
  );

  return {
    treatmentId: candidate.treatmentId.trim(),
    title: candidate.title.trim(),
    seasonPackId,
    seasonLabel,
    greenlights,
    passes,
    updatedAt,
  };
}

export function loadLeaderboard(): LeaderboardEntry[] {
  if (typeof window === 'undefined') {
    return sortLeaderboard(memoryFallback);
  }

  try {
    const raw = window.localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) {
      return sortLeaderboard(memoryFallback);
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return sortLeaderboard(memoryFallback);
    }
    const sanitized = parsed
      .map(sanitizeEntry)
      .filter((item): item is LeaderboardEntry => item !== null);
    memoryFallback = sortLeaderboard(sanitized);
    return memoryFallback;
  } catch {
    return sortLeaderboard(memoryFallback);
  }
}

export function saveLeaderboard(entries: readonly LeaderboardEntry[]): void {
  const sorted = sortLeaderboard(entries).slice(0, 30);
  memoryFallback = sorted;

  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(
      LEADERBOARD_STORAGE_KEY,
      JSON.stringify(sorted)
    );
  } catch {
    // Private browsing or storage quota exceeded — keep in-memory fallback cleanly.
  }
}

export function recordLeaderboardVote(
  entries: readonly LeaderboardEntry[],
  input: RecordVoteInput
): LeaderboardEntry[] {
  const now = Date.now();
  const seasonLabel = formatSeasonBadge(input.seasonPackId, input.seasonLabel);
  const existingIdx = entries.findIndex(
    (entry) => entry.treatmentId === input.treatmentId
  );

  let next: LeaderboardEntry[];
  if (existingIdx >= 0) {
    next = entries.map((entry, idx) =>
      idx === existingIdx
        ? {
            ...entry,
            title: input.title,
            seasonPackId: input.seasonPackId,
            seasonLabel,
            greenlights:
              input.vote === 'greenlight'
                ? entry.greenlights + 1
                : entry.greenlights,
            passes: input.vote === 'pass' ? entry.passes + 1 : entry.passes,
            updatedAt: now,
          }
        : entry
    );
  } else {
    next = [
      ...entries,
      {
        treatmentId: input.treatmentId,
        title: input.title,
        seasonPackId: input.seasonPackId,
        seasonLabel,
        greenlights: input.vote === 'greenlight' ? 1 : 0,
        passes: input.vote === 'pass' ? 1 : 0,
        updatedAt: now,
      },
    ];
  }

  const sorted = sortLeaderboard(next);
  saveLeaderboard(sorted);
  return sorted;
}

export function clearLeaderboard(): LeaderboardEntry[] {
  memoryFallback = [];

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(LEADERBOARD_STORAGE_KEY);
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  }

  return [];
}
