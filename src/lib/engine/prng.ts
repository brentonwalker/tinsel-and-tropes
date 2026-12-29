/**
 * Deterministic PRNG utilities (cyrb128 hash + mulberry32 generator)
 * so every shareable seed string reproduces the exact same StoryBible
 * and deterministic movie treatment.
 */

export type Rng = () => number;

/**
 * 128-bit string hash (cyrb128) returning four 32-bit unsigned integers.
 */
export function cyrb128(str: string): [number, number, number, number] {
  let h1 = 1779033703;
  let h2 = 3144134277;
  let h3 = 1013904242;
  let h4 = 2773480762;

  for (let i = 0; i < str.length; i++) {
    const k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }

  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);

  return [
    (h1 ^ h2 ^ h3 ^ h4) >>> 0,
    (h2 ^ h1) >>> 0,
    (h3 ^ h1) >>> 0,
    (h4 ^ h1) >>> 0,
  ];
}

/**
 * Mulberry32 fast, high-quality 32-bit PRNG returning floats in [0, 1).
 */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Convenience constructor: string seed -> deterministic Rng function.
 */
export function createRng(seedString: string): Rng {
  const [s0] = cyrb128(seedString);
  return mulberry32(s0);
}

/**
 * Deterministically pick a single item from a non-empty readonly array.
 */
export function pick<T>(rng: Rng, items: readonly T[]): T {
  if (items.length === 0) {
    throw new Error('Cannot pick from an empty array');
  }
  const index = Math.floor(rng() * items.length);
  return items[index];
}

/**
 * Deterministically shuffle an array (Fisher-Yates) without mutating the input.
 */
export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Deterministically pick up to `count` unique items from an array.
 */
export function pickManyUnique<T>(
  rng: Rng,
  items: readonly T[],
  count: number
): T[] {
  return shuffle(rng, items).slice(0, Math.min(count, items.length));
}

const DEFAULT_SEED_PREFIXES = [
  'TROPE',
  'STORY',
  'HEART',
  'SPARK',
  'CHARM',
  'SCENE',
] as const;

const SEED_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Generates a human-friendly, shareable seed string like "TROPE-4821" or "PETAL-7K9M".
 * Accepts either a single prefix string or a pack's `seedPrefixes` array.
 */
export function createSeedString(
  prefixOrPrefixes?: string | readonly string[]
): string {
  let chosenPrefix: string;
  if (typeof prefixOrPrefixes === 'string' && prefixOrPrefixes.trim()) {
    chosenPrefix = prefixOrPrefixes.trim().toUpperCase();
  } else if (Array.isArray(prefixOrPrefixes) && prefixOrPrefixes.length > 0) {
    chosenPrefix =
      prefixOrPrefixes[Math.floor(Math.random() * prefixOrPrefixes.length)];
  } else {
    chosenPrefix =
      DEFAULT_SEED_PREFIXES[
        Math.floor(Math.random() * DEFAULT_SEED_PREFIXES.length)
      ];
  }
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += SEED_ALPHABET[Math.floor(Math.random() * SEED_ALPHABET.length)];
  }
  return `${chosenPrefix}-${code}`;
}
