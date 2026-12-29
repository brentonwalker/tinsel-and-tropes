import {
  LockedFieldsSchema,
  MovieLeversSchema,
  SeasonPackIdSchema,
  type FamilyCast,
  type LockedFields,
  type MovieLevers,
  type MovieTreatment,
  type SeasonPackId,
} from '@/lib/schemas';
import { DEFAULT_LEVERS } from '@/lib/season-packs';

export const FLAGSHIP_SEED = 'TINSEL-2026';

export const FLAGSHIP_LEVERS: MovieLevers = {
  ...DEFAULT_LEVERS,
  seed: FLAGSHIP_SEED,
};

export type ShareParamRecord = Record<string, string | string[] | undefined>;
export type ShareUrlInput = URLSearchParams | ShareParamRecord | string;

export interface EncodeShareOptions {
  seed?: string;
  lockedFields?: LockedFields;
}

export interface BuildShareUrlOptions extends EncodeShareOptions {
  origin?: string;
  pathname?: string;
}

export interface DecodeShareResult {
  levers: MovieLevers;
  hasParams: boolean;
  recoveredFromMalformed: boolean;
}

const KNOWN_SHARE_KEYS = new Set([
  'season',
  'sp',
  'pack',
  'seed',
  'p',
  'l',
  'c',
  'pg',
  'lg',
  'hf',
  'he',
  'ct',
  's',
  'f',
  'm',
  'a',
  'fp',
  'fl',
  'fe',
  'fk',
  'ff',
  'lk',
]);

const MAX_ARCHETYPE_LEN = 80;
const MAX_SEED_LEN = 64;
const MAX_CAST_NAME_LEN = 60;
const MAX_LOCKED_PARAM_LEN = 4096;

function encodeBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function decodeBase64Url(input: string): string | null {
  if (!input || input.length > MAX_LOCKED_PARAM_LEN) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(input)) return null;

  try {
    const padded =
      input.replace(/-/g, '+').replace(/_/g, '/') +
      '='.repeat((4 - (input.length % 4)) % 4);
    if (typeof atob === 'function') {
      const binary = atob(padded);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    }
    return Buffer.from(padded, 'base64').toString('utf8');
  } catch {
    return null;
  }
}

function toSearchParams(input: ShareUrlInput): {
  params: URLSearchParams;
  malformedInput: boolean;
} {
  if (input instanceof URLSearchParams) {
    return { params: input, malformedInput: false };
  }

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) {
      return { params: new URLSearchParams(), malformedInput: false };
    }

    if (/^https?:\/\//i.test(trimmed)) {
      try {
        return { params: new URL(trimmed).searchParams, malformedInput: false };
      } catch {
        const qIndex = trimmed.indexOf('?');
        if (qIndex >= 0) {
          return {
            params: new URLSearchParams(trimmed.slice(qIndex + 1)),
            malformedInput: true,
          };
        }
        return { params: new URLSearchParams(), malformedInput: true };
      }
    }

    const qIndex = trimmed.indexOf('?');
    const query = qIndex >= 0 ? trimmed.slice(qIndex + 1) : trimmed;
    try {
      return { params: new URLSearchParams(query), malformedInput: false };
    } catch {
      return { params: new URLSearchParams(), malformedInput: true };
    }
  }

  const params = new URLSearchParams();
  for (const [key, rawValue] of Object.entries(input)) {
    const value = Array.isArray(rawValue) ? rawValue[0] : rawValue;
    if (typeof value === 'string') {
      params.set(key, value);
    }
  }
  return { params, malformedInput: false };
}

function hasAnyLockedField(locked?: LockedFields): locked is LockedFields {
  if (!locked) return false;
  return Boolean(
    locked.title ||
      locked.crisis ||
      locked.protagonist ||
      locked.loveInterest
  );
}

function sanitizeShortToken(
  raw: string | null,
  fallback: string,
  maxLen: number
): { value: string; malformed: boolean } {
  if (raw === null) return { value: fallback, malformed: false };
  const trimmed = raw.trim();
  if (!trimmed) return { value: fallback, malformed: true };
  if (trimmed.length > maxLen) {
    return { value: trimmed.slice(0, maxLen), malformed: true };
  }
  return { value: trimmed, malformed: false };
}

function sanitizeOptionalName(
  raw: string | null
): { value: string | undefined; malformed: boolean } {
  if (raw === null) return { value: undefined, malformed: false };
  const trimmed = raw.trim();
  if (!trimmed) return { value: undefined, malformed: false };
  if (trimmed.length > MAX_CAST_NAME_LEN) {
    return { value: trimmed.slice(0, MAX_CAST_NAME_LEN), malformed: true };
  }
  return { value: trimmed, malformed: false };
}

function parseIntClamped(
  raw: string | null,
  min: number,
  max: number,
  fallback: number
): { value: number; malformed: boolean } {
  if (raw === null) return { value: fallback, malformed: false };
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return { value: fallback, malformed: true };
  }
  const n = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(n)) {
    return { value: fallback, malformed: true };
  }
  const clamped = Math.min(max, Math.max(min, n));
  return { value: clamped, malformed: clamped !== n };
}

function parseGenderParam(
  raw: string | null,
  fallback: 'female' | 'male' | 'random'
): { value: 'female' | 'male' | 'random'; malformed: boolean } {
  if (raw === null) return { value: fallback, malformed: false };
  if (raw === 'female' || raw === 'male' || raw === 'random') {
    return { value: raw, malformed: false };
  }
  return { value: fallback, malformed: true };
}

function parseBoolParam(
  raw: string | null,
  fallback: boolean
): { value: boolean; malformed: boolean } {
  if (raw === null) return { value: fallback, malformed: false };
  if (raw === '1' || raw === 'true') return { value: true, malformed: false };
  if (raw === '0' || raw === 'false') return { value: false, malformed: false };
  return { value: fallback, malformed: true };
}

function parseCompanionParam(
  raw: string | null,
  fallback: 'random' | 'dog' | 'kid' | 'none'
): { value: 'random' | 'dog' | 'kid' | 'none'; malformed: boolean } {
  if (raw === null) return { value: fallback, malformed: false };
  if (raw === 'random' || raw === 'dog' || raw === 'kid' || raw === 'none') {
    return { value: raw, malformed: false };
  }
  return { value: fallback, malformed: true };
}

function parseSeasonParam(
  raw: string | null,
  fallback: SeasonPackId
): { value: SeasonPackId; malformed: boolean } {
  if (raw === null) return { value: fallback, malformed: false };
  const parsed = SeasonPackIdSchema.safeParse(raw.trim());
  if (parsed.success) {
    return { value: parsed.data, malformed: false };
  }
  return { value: fallback, malformed: true };
}

function parseLockedFieldsParam(
  raw: string | null
): { value: LockedFields | undefined; malformed: boolean } {
  if (raw === null) return { value: undefined, malformed: false };
  const decoded = decodeBase64Url(raw.trim());
  if (!decoded) return { value: undefined, malformed: true };

  try {
    const json: unknown = JSON.parse(decoded);
    const parsed = LockedFieldsSchema.safeParse(json);
    if (!parsed.success) {
      return { value: undefined, malformed: true };
    }
    return {
      value: hasAnyLockedField(parsed.data) ? parsed.data : undefined,
      malformed: false,
    };
  } catch {
    return { value: undefined, malformed: true };
  }
}

/**
 * Encodes 100% of MovieLevers (including seasonPackId, seed, familyCast,
 * and optional lockedFields) into canonical URLSearchParams.
 */
export function encodeShareParams(
  levers: MovieLevers,
  options?: EncodeShareOptions
): URLSearchParams {
  const params = new URLSearchParams();

  params.set('season', levers.seasonPackId);

  const seedValue = (options?.seed ?? levers.seed)?.trim();
  if (seedValue) {
    params.set('seed', seedValue.slice(0, MAX_SEED_LEN));
  }

  params.set('p', levers.protagonistArchetype);
  params.set('l', levers.loveInterestArchetype);
  params.set('c', levers.crisis);
  params.set('pg', levers.protagonistGender);
  params.set('lg', levers.loveInterestGender);
  params.set('hf', levers.hasFiance ? '1' : '0');
  params.set('he', levers.hasMeddlingElder ? '1' : '0');
  params.set('ct', levers.companionType);
  params.set('s', String(levers.satireLevel));
  params.set('f', String(levers.flannelDensity));
  params.set('m', String(levers.magicalRealism));
  params.set('a', String(levers.fianceAwfulness));

  const cast = levers.familyCast;
  if (cast?.protagonistName?.trim()) {
    params.set('fp', cast.protagonistName.trim().slice(0, MAX_CAST_NAME_LEN));
  }
  if (cast?.loveInterestName?.trim()) {
    params.set('fl', cast.loveInterestName.trim().slice(0, MAX_CAST_NAME_LEN));
  }
  if (cast?.meddlingElderName?.trim()) {
    params.set('fe', cast.meddlingElderName.trim().slice(0, MAX_CAST_NAME_LEN));
  }
  if (cast?.petOrKidName?.trim()) {
    params.set('fk', cast.petOrKidName.trim().slice(0, MAX_CAST_NAME_LEN));
  }
  if (cast?.fianceName?.trim()) {
    params.set('ff', cast.fianceName.trim().slice(0, MAX_CAST_NAME_LEN));
  }

  const locked = options?.lockedFields ?? levers.lockedFields;
  if (hasAnyLockedField(locked)) {
    const validated = LockedFieldsSchema.safeParse(locked);
    if (validated.success && hasAnyLockedField(validated.data)) {
      const encoded = encodeBase64Url(JSON.stringify(validated.data));
      if (encoded.length <= MAX_LOCKED_PARAM_LEN) {
        params.set('lk', encoded);
      }
    }
  }

  return params;
}

/**
 * Builds a complete shareable URL preserving 100% of MovieLevers state.
 */
export function buildShareUrl(
  levers: MovieLevers,
  options?: BuildShareUrlOptions
): string {
  const params = encodeShareParams(levers, options);
  const query = params.toString();

  if (options?.origin) {
    const baseOrigin = options.origin.replace(/\/+$/, '');
    const pathname = options.pathname ?? '/';
    return `${baseOrigin}${pathname}?${query}`;
  }

  if (typeof window !== 'undefined') {
    return `${window.location.origin}${window.location.pathname}?${query}`;
  }

  const pathname = options?.pathname ?? '/';
  return `${pathname}?${query}`;
}

/**
 * Decodes share URL params back into a validated MovieLevers object.
 * Gracefully recovers from malformed, truncated, out-of-range, or unknown
 * query params without ever throwing.
 */
export function decodeShareParams(input: ShareUrlInput): DecodeShareResult {
  const { params, malformedInput } = toSearchParams(input);
  let recoveredFromMalformed = malformedInput;

  let hasKnownParam = false;
  for (const key of params.keys()) {
    if (KNOWN_SHARE_KEYS.has(key)) {
      hasKnownParam = true;
      break;
    }
  }

  if (!hasKnownParam) {
    return {
      levers: FLAGSHIP_LEVERS,
      hasParams: false,
      recoveredFromMalformed,
    };
  }

  const rawSeason =
    params.get('season') ?? params.get('sp') ?? params.get('pack');
  const season = parseSeasonParam(rawSeason, DEFAULT_LEVERS.seasonPackId);
  const p = sanitizeShortToken(
    params.get('p'),
    DEFAULT_LEVERS.protagonistArchetype,
    MAX_ARCHETYPE_LEN
  );
  const l = sanitizeShortToken(
    params.get('l'),
    DEFAULT_LEVERS.loveInterestArchetype,
    MAX_ARCHETYPE_LEN
  );
  const c = sanitizeShortToken(
    params.get('c'),
    DEFAULT_LEVERS.crisis,
    MAX_ARCHETYPE_LEN
  );
  const pg = parseGenderParam(params.get('pg'), DEFAULT_LEVERS.protagonistGender);
  const lg = parseGenderParam(
    params.get('lg'),
    DEFAULT_LEVERS.loveInterestGender
  );
  const hf = parseBoolParam(params.get('hf'), DEFAULT_LEVERS.hasFiance);
  const he = parseBoolParam(params.get('he'), DEFAULT_LEVERS.hasMeddlingElder);
  const ct = parseCompanionParam(
    params.get('ct'),
    DEFAULT_LEVERS.companionType
  );
  const s = parseIntClamped(params.get('s'), 1, 3, DEFAULT_LEVERS.satireLevel);
  const f = parseIntClamped(
    params.get('f'),
    1,
    5,
    DEFAULT_LEVERS.flannelDensity
  );
  const m = parseIntClamped(
    params.get('m'),
    1,
    3,
    DEFAULT_LEVERS.magicalRealism
  );
  const a = parseIntClamped(
    params.get('a'),
    1,
    5,
    DEFAULT_LEVERS.fianceAwfulness
  );
  const seed = sanitizeShortToken(
    params.get('seed'),
    FLAGSHIP_SEED,
    MAX_SEED_LEN
  );

  const fp = sanitizeOptionalName(params.get('fp'));
  const fl = sanitizeOptionalName(params.get('fl'));
  const fe = sanitizeOptionalName(params.get('fe'));
  const fk = sanitizeOptionalName(params.get('fk'));
  const ff = sanitizeOptionalName(params.get('ff'));

  const locked = parseLockedFieldsParam(params.get('lk'));

  if (
    season.malformed ||
    p.malformed ||
    l.malformed ||
    c.malformed ||
    pg.malformed ||
    lg.malformed ||
    hf.malformed ||
    he.malformed ||
    ct.malformed ||
    s.malformed ||
    f.malformed ||
    m.malformed ||
    a.malformed ||
    seed.malformed ||
    fp.malformed ||
    fl.malformed ||
    fe.malformed ||
    fk.malformed ||
    ff.malformed ||
    locked.malformed
  ) {
    recoveredFromMalformed = true;
  }

  const familyCastCandidate: FamilyCast = {
    protagonistName: fp.value,
    loveInterestName: fl.value,
    meddlingElderName: fe.value,
    petOrKidName: fk.value,
    fianceName: ff.value,
  };
  const hasFamilyCast = Object.values(familyCastCandidate).some(
    (v) => typeof v === 'string' && v.length > 0
  );

  const parsed = MovieLeversSchema.safeParse({
    ...DEFAULT_LEVERS,
    seasonPackId: season.value,
    protagonistArchetype: p.value,
    loveInterestArchetype: l.value,
    crisis: c.value,
    protagonistGender: pg.value,
    loveInterestGender: lg.value,
    hasFiance: hf.value,
    hasMeddlingElder: he.value,
    companionType: ct.value,
    satireLevel: s.value,
    flannelDensity: f.value,
    magicalRealism: m.value,
    fianceAwfulness: a.value,
    familyCast: hasFamilyCast ? familyCastCandidate : undefined,
    lockedFields: locked.value,
    seed: seed.value,
  });

  if (!parsed.success) {
    return {
      levers: FLAGSHIP_LEVERS,
      hasParams: true,
      recoveredFromMalformed: true,
    };
  }

  return {
    levers: parsed.data,
    hasParams: true,
    recoveredFromMalformed,
  };
}

/**
 * Builds the dynamic `/api/og` social preview card URL for a treatment.
 */
export function buildOgImageUrl(
  treatment: Pick<
    MovieTreatment,
    'title' | 'tagline' | 'seasonPackId' | 'townName' | 'networkBadge' | 'characters'
  >,
  options?: { origin?: string }
): string {
  const params = new URLSearchParams();
  params.set('title', treatment.title.slice(0, 120));
  params.set('tagline', treatment.tagline.slice(0, 180));
  params.set('season', treatment.seasonPackId);
  if (treatment.townName) {
    params.set('town', treatment.townName.slice(0, 80));
  }
  if (treatment.networkBadge) {
    params.set('badge', treatment.networkBadge.slice(0, 80));
  }
  const lead = treatment.characters.find((c) => c.role === 'protagonist');
  const match = treatment.characters.find((c) => c.role === 'love-interest');
  if (lead?.name) {
    params.set('lead', lead.name.slice(0, 60));
  }
  if (match?.name) {
    params.set('match', match.name.slice(0, 60));
  }

  const path = `/api/og?${params.toString()}`;
  if (options?.origin) {
    return `${options.origin.replace(/\/+$/, '')}${path}`;
  }
  return path;
}
