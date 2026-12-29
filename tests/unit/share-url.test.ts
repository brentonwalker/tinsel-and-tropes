import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { generateDeterministicTreatment } from '@/lib/engine/deterministic-engine';
import {
  FamilyCastSchema,
  LockedFieldsSchema,
  MovieLeversSchema,
  type LockedFields,
  type MovieLevers,
  type MovieTreatment,
} from '@/lib/schemas';
import { DEFAULT_LEVERS } from '@/lib/season-packs';

interface ShareUrlModule {
  FLAGSHIP_SEED: string;
  FLAGSHIP_LEVERS: MovieLevers;
  encodeShareParams: (
    levers: MovieLevers,
    options?: { seed?: string; lockedFields?: LockedFields }
  ) => URLSearchParams;
  buildShareUrl: (
    levers: MovieLevers,
    options?: {
      origin?: string;
      pathname?: string;
      seed?: string;
      lockedFields?: LockedFields;
    }
  ) => string;
  decodeShareParams: (
    input: URLSearchParams | Record<string, string | string[] | undefined> | string
  ) => {
    levers: MovieLevers;
    hasParams: boolean;
    recoveredFromMalformed: boolean;
  };
  buildOgImageUrl: (
    treatment: MovieTreatment,
    options?: { origin?: string }
  ) => string;
}

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const shareUrlFilePath = path.resolve(
  currentDir,
  '../../src/lib/share-url.ts'
);
const hasShareUrlModule = fs.existsSync(shareUrlFilePath);

async function loadShareUrlModule(): Promise<ShareUrlModule | null> {
  if (!hasShareUrlModule) return null;
  // Dynamic path prevents TypeScript from failing before feat/share-posters merges
  const modPath = '../../src/lib/share-url';
  return (await import(modPath)) as ShareUrlModule;
}

describe('Share URL schema & normalization invariants', () => {
  it('normalizes blank FamilyCast strings to undefined and preserves trimmed names', () => {
    const parsed = FamilyCastSchema.parse({
      protagonistName: '  Aunt Linda  ',
      loveInterestName: '   ',
      meddlingElderName: '',
      petOrKidName: 'Barnaby',
      fianceName: 'Chad',
    });

    expect(parsed.protagonistName).toBe('Aunt Linda');
    expect(parsed.loveInterestName).toBeUndefined();
    expect(parsed.meddlingElderName).toBeUndefined();
    expect(parsed.petOrKidName).toBe('Barnaby');
    expect(parsed.fianceName).toBe('Chad');
  });

  it('validates LockedFields payloads for full protagonist, loveInterest, title, and crisis locks', () => {
    const sample = generateDeterministicTreatment({
      seed: 'SHARE-LOCK-01',
      seasonPackId: 'christmas',
    });

    const locked: LockedFields = {
      title: sample.title,
      protagonist: sample.characters[0],
      loveInterest: sample.characters[1],
      crisis: 'Save the Historic Inn',
    };

    const parsed = LockedFieldsSchema.safeParse(locked);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual(locked);
    }
  });

  it('rejects out-of-range lever numbers and unknown enums in MovieLeversSchema', () => {
    expect(
      MovieLeversSchema.safeParse({ ...DEFAULT_LEVERS, satireLevel: 4 }).success
    ).toBe(false);
    expect(
      MovieLeversSchema.safeParse({ ...DEFAULT_LEVERS, flannelDensity: 0 })
        .success
    ).toBe(false);
    expect(
      MovieLeversSchema.safeParse({
        ...DEFAULT_LEVERS,
        companionType: 'dragon',
      }).success
    ).toBe(false);
  });
});

describe.runIf(hasShareUrlModule)('src/lib/share-url.ts round-trip & recovery', () => {
  it('round-trips 100% of levers, familyCast, and lockedFields without loss', async () => {
    const mod = await loadShareUrlModule();
    expect(mod).not.toBeNull();
    if (!mod) return;

    const sample = generateDeterministicTreatment({
      seed: 'ROUNDTRIP-2026',
      seasonPackId: 'christmas',
    });

    const fullLevers: MovieLevers = MovieLeversSchema.parse({
      seasonPackId: 'christmas',
      seed: 'ROUNDTRIP-2026',
      protagonistArchetype: 'cynical-doctor',
      loveInterestArchetype: 'incognito-prince',
      crisis: 'save-the-inn',
      satireLevel: 3,
      flannelDensity: 5,
      magicalRealism: 3,
      fianceAwfulness: 4,
      protagonistGender: 'male',
      loveInterestGender: 'female',
      hasFiance: false,
      hasMeddlingElder: false,
      companionType: 'kid',
      familyCast: {
        protagonistName: 'Aunt Linda',
        loveInterestName: 'Uncle Gary',
        meddlingElderName: 'Nana Rose',
        petOrKidName: 'Little Timmy',
        fianceName: 'Chad',
      },
      lockedFields: {
        title: sample.title,
        protagonist: sample.characters[0],
        loveInterest: sample.characters[1],
        crisis: 'Save the Historic Inn',
      },
    });

    const url = mod.buildShareUrl(fullLevers, {
      origin: 'https://tinsel-and-tropes.vercel.app',
      pathname: '/',
    });
    const parsedUrl = new URL(url);
    const decoded = mod.decodeShareParams(parsedUrl.searchParams);

    expect(decoded.hasParams).toBe(true);
    expect(decoded.recoveredFromMalformed).toBe(false);
    expect(decoded.levers.seasonPackId).toBe(fullLevers.seasonPackId);
    expect(decoded.levers.seed).toBe(fullLevers.seed);
    expect(decoded.levers.protagonistArchetype).toBe(
      fullLevers.protagonistArchetype
    );
    expect(decoded.levers.loveInterestArchetype).toBe(
      fullLevers.loveInterestArchetype
    );
    expect(decoded.levers.crisis).toBe(fullLevers.crisis);
    expect(decoded.levers.satireLevel).toBe(fullLevers.satireLevel);
    expect(decoded.levers.flannelDensity).toBe(fullLevers.flannelDensity);
    expect(decoded.levers.magicalRealism).toBe(fullLevers.magicalRealism);
    expect(decoded.levers.fianceAwfulness).toBe(fullLevers.fianceAwfulness);
    expect(decoded.levers.protagonistGender).toBe(fullLevers.protagonistGender);
    expect(decoded.levers.loveInterestGender).toBe(
      fullLevers.loveInterestGender
    );
    expect(decoded.levers.hasFiance).toBe(fullLevers.hasFiance);
    expect(decoded.levers.hasMeddlingElder).toBe(fullLevers.hasMeddlingElder);
    expect(decoded.levers.companionType).toBe(fullLevers.companionType);
    expect(decoded.levers.familyCast).toEqual(fullLevers.familyCast);
    expect(decoded.levers.lockedFields).toEqual(fullLevers.lockedFields);
  });

  it('recovers gracefully from malformed, out-of-range, and truncated query params without throwing', async () => {
    const mod = await loadShareUrlModule();
    expect(mod).not.toBeNull();
    if (!mod) return;

    const malformed = new URLSearchParams({
      season: 'invalid-season',
      s: '999',
      f: '-5',
      m: 'not-a-number',
      a: '42',
      pg: 'alien',
      lg: 'robot',
      hf: 'maybe',
      he: 'nope',
      ct: 'pterodactyl',
      lk: '%%%corrupted-base64-truncated',
      unknownParam: 'ignored',
    });

    const decoded = mod.decodeShareParams(malformed);
    expect(decoded.hasParams).toBe(true);
    expect(decoded.recoveredFromMalformed).toBe(true);
    expect(MovieLeversSchema.safeParse(decoded.levers).success).toBe(true);
    expect(decoded.levers.satireLevel).toBeLessThanOrEqual(3);
    expect(decoded.levers.flannelDensity).toBeGreaterThanOrEqual(1);
    expect(decoded.levers.lockedFields).toBeUndefined();
  });

  it('builds a valid /api/og preview URL from a MovieTreatment', async () => {
    const mod = await loadShareUrlModule();
    expect(mod).not.toBeNull();
    if (!mod) return;

    const sample = generateDeterministicTreatment({
      seed: 'OG-TEST-2026',
      seasonPackId: 'christmas',
    });
    const ogUrl = mod.buildOgImageUrl(sample, {
      origin: 'https://tinsel-and-tropes.vercel.app',
    });
    const parsed = new URL(ogUrl);
    expect(parsed.pathname).toBe('/api/og');
    expect(parsed.searchParams.get('title')).toBe(sample.title);
    expect(parsed.searchParams.get('season')).toBe(sample.seasonPackId);
  });
});
