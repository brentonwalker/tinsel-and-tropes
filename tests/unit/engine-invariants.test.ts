import { describe, expect, it } from 'vitest';

import {
  assembleDeterministicTreatment,
  generateDeterministicTreatment,
} from '@/lib/engine/deterministic-engine';
import { buildStoryBible, type StoryBible } from '@/lib/engine/seed-engine';
import {
  MovieLeversSchema,
  MovieTreatmentSchema,
  type MovieLevers,
  type MovieTreatment,
} from '@/lib/schemas';
import { SEASON_PACKS, type SeasonPack } from '@/lib/season-packs';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const AVAILABLE_PACKS: SeasonPack[] = Object.values(SEASON_PACKS).filter(
  (pack) => pack.available
);

const FUZZ_SEED_COUNT = 250;

function wordCount(text: string | undefined): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function trimToSentences(text: string, maxSentences = 2, maxWords = 40): string {
  const cleaned = (text || '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  const sentences = cleaned.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) ?? [
    cleaned,
  ];
  let result = sentences.slice(0, maxSentences).join(' ').trim();
  const words = result.split(/\s+/);
  if (words.length > maxWords) {
    result = `${words.slice(0, maxWords).join(' ').replace(/[,;:\s]+$/, '')}…`;
  }
  return result;
}

function extractAllTextFields(t: MovieTreatment): Array<[string, string]> {
  const fields: Array<[string, string]> = [
    ['title', t.title],
    ['tagline', t.tagline],
    ['castingBlurb', t.castingBlurb],
    ['logline', t.logline],
    ['townName', t.townName],
    ['townMotto', t.townMotto],
    ['act1', t.acts.act1],
    ['act2', t.acts.act2],
    ['misunderstanding78Min', t.acts.misunderstanding78Min],
    ['act3', t.acts.act3],
  ];

  if (t.fianceVillainArc) {
    fields.push(['fianceVillainArc.statusLabel', t.fianceVillainArc.statusLabel]);
    fields.push(['fianceVillainArc.theCrime', t.fianceVillainArc.theCrime]);
    fields.push([
      'fianceVillainArc.caughtRedHanded',
      t.fianceVillainArc.caughtRedHanded,
    ]);
    fields.push(['fianceVillainArc.karmicExit', t.fianceVillainArc.karmicExit]);
  }

  for (const c of t.characters) {
    fields.push([`char.${c.role}.name`, c.name]);
    fields.push([`char.${c.role}.roleLabel`, c.roleLabel]);
    fields.push([`char.${c.role}.archetype`, c.archetype]);
    fields.push([`char.${c.role}.signatureWardrobe`, c.signatureWardrobe]);
    fields.push([`char.${c.role}.fatalFlaw`, c.fatalFlaw]);
    fields.push([`char.${c.role}.secretTalent`, c.secretTalent]);
    fields.push([`char.${c.role}.quirkyAnecdote`, c.quirkyAnecdote]);
  }

  t.standoutScenes.forEach((s, i) => {
    fields.push([`scene[${i}].label`, s.label]);
    fields.push([`scene[${i}].title`, s.title]);
    fields.push([`scene[${i}].setting`, s.setting]);
    fields.push([`scene[${i}].description`, s.description]);
    fields.push([`scene[${i}].tropeTag`, s.tropeTag]);
  });

  fields.push(['coldRead.sceneTitle', t.coldReadScript.sceneTitle]);
  fields.push(['coldRead.setting', t.coldReadScript.setting]);
  fields.push(['coldRead.roleA', t.coldReadScript.roleA]);
  fields.push(['coldRead.roleB', t.coldReadScript.roleB]);
  t.coldReadScript.lines.forEach((line, i) => {
    if (line.direction) {
      fields.push([`coldRead.line[${i}].dir`, line.direction]);
    }
    fields.push([`coldRead.line[${i}].text`, line.text]);
  });

  t.execNotes.forEach((note, i) => fields.push([`execNotes[${i}]`, note]));
  t.bingoCard.forEach((sq, i) => fields.push([`bingo[${i}]`, sq.text]));

  return fields;
}

function couchModeSlideWordCounts(t: MovieTreatment): Record<string, number> {
  const leads = t.characters.filter(
    (c) => c.role === 'protagonist' || c.role === 'love-interest'
  );
  const supporting = t.characters.filter(
    (c) =>
      c.role === 'big-city-fiance' ||
      c.role === 'meddling-elder' ||
      c.role === 'matchmaking-companion'
  );
  const climaxScene =
    t.standoutScenes[2] ?? t.standoutScenes[t.standoutScenes.length - 1];

  const s1 = wordCount(
    `${t.networkBadge} ${t.title} ${t.tagline} ${t.rating} ${t.runtime} ${t.townName}`
  );
  const s2 =
    wordCount(
      `02 THE PITCH ${t.townName} ${t.logline} ${t.townMotto} Satire Level Flannel Density Fiancé Awfulness`
    ) + 6;
  const s3 = leads.reduce(
    (acc, c) =>
      acc +
      wordCount(
        `${c.roleLabel} ${c.name} Wardrobe: ${trimToSentences(c.signatureWardrobe, 1, 18)} Fatal Flaw: ${trimToSentences(c.fatalFlaw, 1, 20)}`
      ),
    wordCount('03 THE LEADS')
  );
  const s4 =
    supporting.length === 0
      ? wordCount(
          `04 SUPPORTING CHAOS INTIMATE ENSEMBLE Just the Two of Them An intimate, no-distractions two-hander in ${t.townName}.`
        )
      : supporting.reduce((acc, c) => {
          const v =
            c.role === 'big-city-fiance' ? t.fianceVillainArc : undefined;
          return (
            acc +
            wordCount(
              `${c.roleLabel} ${c.name} ${v ? `${v.statusLabel} The Dealbreaker: ${trimToSentences(v.theCrime, 1, 22)}` : ''} ${trimToSentences(c.quirkyAnecdote, 1, v ? 16 : 22)}`
            )
          );
        }, wordCount('04 SUPPORTING CHAOS'));
  const s5 = wordCount(
    `05 ACTS I & II 00:00 24:00 Act I ${t.acts.act1} 24:00 68:00 Act II ${t.acts.act2}`
  );
  const s6 = wordCount(
    `06 MINUTE 78:00 THE MANDATORY MISUNDERSTANDING OVERHEARD OUT OF CONTEXT ${t.acts.misunderstanding78Min}`
  );
  const s7 = wordCount(
    `07 ACT III & THE FESTIVAL CLIMAX 80:00 84:00 Act III Finale ${t.acts.act3} SC. 03 ${climaxScene.label} ${climaxScene.title} ${climaxScene.setting} ${climaxScene.tropeTag} ${t.fianceVillainArc ? `Good Riddance: ${t.fianceVillainArc.karmicExit}` : ''}`
  );
  const s8Overview = wordCount(
    `08 COLD READ CHALLENGE ${t.coldReadScript.sceneTitle} ${t.coldReadScript.setting} Role A ${t.coldReadScript.roleA} VS Role B ${t.coldReadScript.roleB} Start Table Read`
  );
  const s9 =
    wordCount('09 EXEC NOTES & GREENLIGHT VOTE') +
    t.execNotes
      .slice(0, 3)
      .reduce((acc, n) => acc + wordCount(trimToSentences(n, 1, 20)), 0);

  return { s1, s2, s3, s4, s5, s6, s7, s8Overview, s9 };
}

function diffTextFields(a: MovieTreatment, b: MovieTreatment): string[] {
  const mapA = new Map(extractAllTextFields(a));
  const mapB = new Map(extractAllTextFields(b));
  const changed: string[] = [];
  for (const key of new Set([...mapA.keys(), ...mapB.keys()])) {
    if (mapA.get(key) !== mapB.get(key)) {
      changed.push(key);
    }
  }
  return changed;
}

interface FuzzEntry {
  seed: string;
  levers: MovieLevers;
  bible: StoryBible;
  treatment: MovieTreatment;
}

function buildFuzzSuite(pack: SeasonPack): FuzzEntry[] {
  const pArchs = pack.levers.protagonistArchetypes.map((o) => o.id);
  const lArchs = pack.levers.loveInterestArchetypes.map((o) => o.id);
  const crises = pack.levers.crises.map((o) => o.id);
  const genderPairs: Array<
    ['female' | 'male' | 'random', 'female' | 'male' | 'random']
  > = [
    ['female', 'male'],
    ['male', 'female'],
    ['female', 'female'],
    ['male', 'male'],
    ['random', 'random'],
  ];
  const companionTypes: Array<'random' | 'dog' | 'kid' | 'none'> = [
    'random',
    'dog',
    'kid',
    'none',
  ];

  const entries: FuzzEntry[] = [];
  for (let i = 0; i < FUZZ_SEED_COUNT; i++) {
    const [protagonistGender, loveInterestGender] =
      genderPairs[i % genderPairs.length];
    const isTwoHander = i >= 220;
    const hasFiance = isTwoHander ? false : i % 4 !== 3;
    const hasMeddlingElder = isTwoHander ? false : i % 5 !== 4;
    const companionType = isTwoHander
      ? 'none'
      : companionTypes[i % companionTypes.length];

    const seed = `FUZZ-${pack.id.toUpperCase()}-${String(i).padStart(4, '0')}`;
    const levers = MovieLeversSchema.parse({
      seed,
      seasonPackId: pack.id,
      protagonistArchetype: i < 120 ? pArchs[i % pArchs.length] : 'random',
      loveInterestArchetype:
        i < 120 ? lArchs[(i * 3) % lArchs.length] : 'random',
      crisis: i < 120 ? crises[(i * 7) % crises.length] : 'random',
      satireLevel: (i % 3) + 1,
      flannelDensity: (i % 5) + 1,
      magicalRealism: (i % 3) + 1,
      fianceAwfulness: (i % 5) + 1,
      protagonistGender,
      loveInterestGender,
      hasFiance,
      hasMeddlingElder,
      companionType,
    });

    const bible = buildStoryBible(pack, levers);
    const treatment = assembleDeterministicTreatment(bible);
    entries.push({ seed, levers, bible, treatment });
  }
  return entries;
}

// Regexes matching prose/grammar invariants
const UNREPLACED_TOKEN_RE = /\{\{[^}]+\}\}/;
const DOUBLED_WORD_RE = /\b([a-zA-Z]+)\s+\1\b/gi;
const BROKEN_A_BEFORE_VOWEL_RE =
  /\b[Aa]\s+(?![Uu](?:ni|se|sual|tility|kulele|sable)|[Ee]u|[Oo]ne\b|[Oo]nce\b)[aeiouAEIOU][a-zA-Z-]*/g;
const BROKEN_AN_BEFORE_CONSONANT_RE =
  /\b[Aa]n\s+(?!heir|hour|honest|honor|(?:MBA|FAA|ER|HR|LLC|SUV|MRI|NPR|FDA|FBI|IRS|SPF|SNL|RSVP|F|H|L|M|N|R|S|X)\b)[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ][a-zA-Z-]*/g;
const DOUBLE_ARTICLE_PHRASE_RE =
  /\b(?:[Aa]n?)\s+(?:heated|rival|festive|impromptu|high-stakes|chaotic)\s+(?:a|an)\b/g;
const DOUBLE_BENEATH_RE = /\bbeneath\b[^.!?]*\bbeneath\b/i;

const COMPANION_GHOST_RE =
  /\b(?:golden retriever|stray dog|matchmaking dog|matchmaking companion|corgi|hound|puppy|leash)\b/i;
const FIANCE_GHOST_RE = /\b(?:fianc[eé]|engagement ring|breakup)\b/i;
const ELDER_GHOST_RE =
  /\b(?:meddling elder|town elder|magical elder|town council just wink|town council freezes time)\b/i;
const CHRISTMAS_VOCAB_LEAK_RE =
  /\b(?:snowfall|christmas|santa|mistletoe|tinsel|flannel|cocoa|sleigh)\b/i;

// ---------------------------------------------------------------------------
// Test Suite (Automatically covers every available SeasonPack)
// ---------------------------------------------------------------------------

describe('Engine Invariants across all available Season Packs', () => {
  it('registers at least one available season pack', () => {
    expect(AVAILABLE_PACKS.length).toBeGreaterThanOrEqual(1);
  });

  for (const pack of AVAILABLE_PACKS) {
    describe(`Season Pack: ${pack.id} (${FUZZ_SEED_COUNT}-seed Monte Carlo fuzzer)`, () => {
      const entries = buildFuzzSuite(pack);

      it('passes MovieTreatmentSchema Zod validation on all 250 seeds and is deterministic', () => {
        const failures: string[] = [];
        for (const { seed, treatment } of entries) {
          const parsed = MovieTreatmentSchema.safeParse(treatment);
          if (!parsed.success) {
            failures.push(`${seed}: ${parsed.error.message}`);
          }
        }
        expect(failures).toEqual([]);

        // Determinism check on first 5 seeds
        for (const { levers, treatment } of entries.slice(0, 5)) {
          const rerun = generateDeterministicTreatment(levers);
          expect(rerun).toEqual(treatment);
        }
      });

      it('contains zero unreplaced {{tokens}} across all text fields', () => {
        const hits: string[] = [];
        for (const { seed, treatment } of entries) {
          for (const [field, text] of extractAllTextFields(treatment)) {
            if (UNREPLACED_TOKEN_RE.test(text)) {
              hits.push(`${seed} [${field}]: ${text}`);
            }
          }
        }
        expect(hits).toEqual([]);
      });

      it('contains zero doubled words ("The The", etc.) and zero broken articles ("a incognito", "A heated a")', () => {
        const hits: string[] = [];
        for (const { seed, treatment } of entries) {
          for (const [field, text] of extractAllTextFields(treatment)) {
            const doubled = text.match(DOUBLED_WORD_RE);
            if (doubled) {
              hits.push(
                `${seed} [${field}] doubled(${doubled.join(', ')}): ${text}`
              );
            }
            const brokenA = text.match(BROKEN_A_BEFORE_VOWEL_RE);
            if (brokenA) {
              hits.push(
                `${seed} [${field}] broken-a(${brokenA.join(', ')}): ${text}`
              );
            }
            const brokenAn = text.match(BROKEN_AN_BEFORE_CONSONANT_RE);
            if (brokenAn) {
              hits.push(
                `${seed} [${field}] broken-an(${brokenAn.join(', ')}): ${text}`
              );
            }
            const dblArt = text.match(DOUBLE_ARTICLE_PHRASE_RE);
            if (dblArt) {
              hits.push(
                `${seed} [${field}] double-article(${dblArt.join(', ')}): ${text}`
              );
            }
            if (DOUBLE_BENEATH_RE.test(text)) {
              hits.push(`${seed} [${field}] double-beneath: ${text}`);
            }
          }
        }
        expect(hits.slice(0, 15)).toEqual([]);
      });

      it('maintains pronoun & possessive consistency across all gender pairings (F/M, M/F, F/F, M/M)', () => {
        const hits: string[] = [];
        for (const { seed, bible, treatment } of entries) {
          const checkFields: Array<[string, string]> = [
            ['logline', treatment.logline],
            ['act1', treatment.acts.act1],
            ['act2', treatment.acts.act2],
            ['misunderstanding78Min', treatment.acts.misunderstanding78Min],
            ['act3', treatment.acts.act3],
            ['p.archetype', treatment.characters[0].archetype],
            ['p.wardrobe', treatment.characters[0].signatureWardrobe],
            ['p.flaw', treatment.characters[0].fatalFlaw],
            ['l.archetype', treatment.characters[1].archetype],
            ['l.wardrobe', treatment.characters[1].signatureWardrobe],
            ['l.flaw', treatment.characters[1].fatalFlaw],
          ];
          if (treatment.fianceVillainArc) {
            checkFields.push([
              'fianceArc.theCrime',
              treatment.fianceVillainArc.theCrime,
            ]);
            checkFields.push([
              'fianceArc.caughtRedHanded',
              treatment.fianceVillainArc.caughtRedHanded,
            ]);
            checkFields.push([
              'fianceArc.karmicExit',
              treatment.fianceVillainArc.karmicExit,
            ]);
          }

          if (
            bible.protagonistGender === 'male' &&
            bible.loveInterestGender === 'male'
          ) {
            for (const [field, text] of checkFields) {
              if (/\b(?:she|her|hers|herself)\b/i.test(text)) {
                hits.push(`${seed} M+M female pronoun in [${field}]: ${text}`);
              }
            }
          }

          if (
            bible.protagonistGender === 'female' &&
            bible.loveInterestGender === 'female'
          ) {
            for (const [field, text] of checkFields) {
              if (/\b(?:he|him|his|himself)\b/i.test(text)) {
                hits.push(`${seed} F+F male pronoun in [${field}]: ${text}`);
              }
            }
          }

          // Verify individual lead profiles match their own gender for F/M and M/F too
          const pForbidden =
            bible.protagonistGender === 'male'
              ? /\b(?:she|her|hers|herself)\b/i
              : /\b(?:he|him|his|himself)\b/i;
          for (const fieldVal of [
            treatment.characters[0].signatureWardrobe,
            treatment.characters[0].fatalFlaw,
          ]) {
            if (pForbidden.test(fieldVal)) {
              hits.push(
                `${seed} protagonist (${bible.protagonistGender}) pronoun leak: ${fieldVal}`
              );
            }
          }

          const lForbidden =
            bible.loveInterestGender === 'male'
              ? /\b(?:she|her|hers|herself)\b/i
              : /\b(?:he|him|his|himself)\b/i;
          for (const fieldVal of [
            treatment.characters[1].signatureWardrobe,
            treatment.characters[1].fatalFlaw,
          ]) {
            if (lForbidden.test(fieldVal)) {
              hits.push(
                `${seed} loveInterest (${bible.loveInterestGender}) pronoun leak: ${fieldVal}`
              );
            }
          }
        }
        expect(hits.slice(0, 15)).toEqual([]);
      });

      it('propagates Family Cast names cleanly, including honorifics like "Aunt Linda" and "Uncle Gary"', () => {
        const treatment = generateDeterministicTreatment({
          seed: `FAM-${pack.id.toUpperCase()}-0001`,
          seasonPackId: pack.id,
          satireLevel: 2,
          flannelDensity: 3,
          magicalRealism: 2,
          fianceAwfulness: 4,
          protagonistGender: 'female',
          loveInterestGender: 'male',
          hasFiance: true,
          hasMeddlingElder: true,
          companionType: 'dog',
          familyCast: {
            protagonistName: 'Aunt Linda',
            loveInterestName: 'Uncle Gary',
            fianceName: 'Chad from Accounting',
            meddlingElderName: 'Nana Rose',
            petOrKidName: 'Barnaby',
          },
        });

        expect(treatment.characters[0].name).toBe('Aunt Linda');
        expect(treatment.characters[1].name).toBe('Uncle Gary');
        expect(
          treatment.characters.find((c) => c.role === 'big-city-fiance')?.name
        ).toBe('Chad from Accounting');
        expect(
          treatment.characters.find((c) => c.role === 'meddling-elder')?.name
        ).toBe('Nana Rose');
        expect(
          treatment.characters.find((c) => c.role === 'matchmaking-companion')
            ?.name
        ).toBe('Barnaby');

        // Honorific names must NOT be truncated to bare "Aunt" or "Uncle"
        const narrativeFields = [
          ['logline', treatment.logline],
          ['act1', treatment.acts.act1],
          ['act2', treatment.acts.act2],
          ['misunderstanding78Min', treatment.acts.misunderstanding78Min],
          ['act3', treatment.acts.act3],
          ...treatment.standoutScenes.map(
            (s, i): [string, string] => [`scene[${i}]`, s.description]
          ),
        ];

        const bareHonorificHits: string[] = [];
        for (const [field, text] of narrativeFields) {
          if (/\bAunt\b(?!\s+Linda\b)/.test(text)) {
            bareHonorificHits.push(`[${field}] bare Aunt: ${text}`);
          }
          if (/\bUncle\b(?!\s+Gary\b)/.test(text)) {
            bareHonorificHits.push(`[${field}] bare Uncle: ${text}`);
          }
        }
        expect(bareHonorificHits).toEqual([]);
        expect(treatment.logline).toContain('Aunt Linda');
        expect(treatment.acts.act1).toContain('Aunt Linda');
      });

      it('preserves locked fields and syncs locked character archetypes on Lock & Reroll', () => {
        const pOption = pack.levers.protagonistArchetypes[0];
        const lOption = pack.levers.loveInterestArchetypes[0];
        const cOption = pack.levers.crises[0];

        const baseTreatment = generateDeterministicTreatment({
          seed: `LOCKBASE-${pack.id.toUpperCase()}-0001`,
          seasonPackId: pack.id,
          protagonistArchetype: pOption.id,
          loveInterestArchetype: lOption.id,
          crisis: cOption.id,
          satireLevel: 2,
          flannelDensity: 4,
          magicalRealism: 2,
          fianceAwfulness: 4,
          protagonistGender: 'female',
          loveInterestGender: 'male',
        });

        const lockedTitle = 'Custom Locked Title: Love on Schedule';
        const lockedCrisis = `${cOption.label}: ${cOption.description}`;
        const rerollLevers = MovieLeversSchema.parse({
          seed: `LOCKROLL-${pack.id.toUpperCase()}-9999`,
          seasonPackId: pack.id,
          protagonistArchetype: 'random',
          loveInterestArchetype: 'random',
          crisis: 'random',
          lockedFields: {
            title: lockedTitle,
            protagonist: baseTreatment.characters[0],
            loveInterest: baseTreatment.characters[1],
            crisis: lockedCrisis,
          },
        });

        const rerolledBible = buildStoryBible(pack, rerollLevers);
        const rerolled = assembleDeterministicTreatment(rerolledBible);

        expect(rerolled.title).toBe(lockedTitle);
        expect(rerolled.characters[0]).toEqual(baseTreatment.characters[0]);
        expect(rerolled.characters[1]).toEqual(baseTreatment.characters[1]);
        expect(rerolledBible.crisisSummary).toBe(lockedCrisis);

        // Archetype sync: locked protagonist & loveInterest must keep their own archetype option
        expect(rerolledBible.protagonistOption.id).toBe(pOption.id);
        expect(rerolledBible.loveInterestOption.id).toBe(lOption.id);
      });

      it('enforces the no-cheating fiancé rule when ON and zero fiancé ghosts when OFF', () => {
        const ghostHits: string[] = [];
        for (const { seed, levers, treatment } of entries) {
          if (!levers.hasFiance) {
            expect(treatment.fianceVillainArc).toBeUndefined();
            expect(
              treatment.characters.some((c) => c.role === 'big-city-fiance')
            ).toBe(false);
            for (const [field, text] of extractAllTextFields(treatment)) {
              if (FIANCE_GHOST_RE.test(text)) {
                ghostHits.push(`${seed} [${field}]: ${text}`);
              }
            }
          } else {
            expect(treatment.fianceVillainArc).toBeDefined();
            expect(
              treatment.characters.some((c) => c.role === 'big-city-fiance')
            ).toBe(true);
            expect(
              treatment.fianceVillainArc!.theCrime.trim().length
            ).toBeGreaterThan(10);
            expect(
              treatment.fianceVillainArc!.caughtRedHanded.trim().length
            ).toBeGreaterThan(10);
            expect(
              treatment.fianceVillainArc!.karmicExit.trim().length
            ).toBeGreaterThan(10);
          }
        }
        expect(ghostHits.slice(0, 15)).toEqual([]);
      });

      it('emits zero companion ghosts when companionType is "none" and active companion presence when ON', () => {
        const ghostHits: string[] = [];
        const missingActiveHits: string[] = [];

        for (const { seed, levers, bible, treatment } of entries) {
          if (levers.companionType === 'none') {
            expect(
              treatment.characters.some(
                (c) => c.role === 'matchmaking-companion'
              )
            ).toBe(false);
            for (const [field, text] of extractAllTextFields(treatment)) {
              if (COMPANION_GHOST_RE.test(text)) {
                ghostHits.push(`${seed} [${field}]: ${text}`);
              }
            }
          } else {
            expect(bible.companion).toBeDefined();
            expect(
              treatment.characters.some(
                (c) => c.role === 'matchmaking-companion'
              )
            ).toBe(true);

            const companionName = bible.companion!.name;
            const narrative = [
              treatment.acts.act1,
              treatment.acts.act2,
              treatment.acts.act3,
              ...treatment.standoutScenes.map((s) => s.description),
              treatment.coldReadScript.setting,
              ...treatment.coldReadScript.lines.map((l) => l.text),
            ].join(' ');
            if (!narrative.includes(companionName)) {
              missingActiveHits.push(
                `${seed}: companion "${companionName}" missing from narrative`
              );
            }
          }
        }

        expect(ghostHits.slice(0, 15)).toEqual([]);
        expect(missingActiveHits.slice(0, 15)).toEqual([]);
      });

      it('emits zero absurd elder fallbacks when hasMeddlingElder is false', () => {
        const ghostHits: string[] = [];
        for (const { seed, levers, treatment } of entries) {
          if (!levers.hasMeddlingElder) {
            expect(
              treatment.characters.some((c) => c.role === 'meddling-elder')
            ).toBe(false);
            for (const [field, text] of extractAllTextFields(treatment)) {
              if (ELDER_GHOST_RE.test(text)) {
                ghostHits.push(`${seed} [${field}]: ${text}`);
              }
            }
          } else {
            expect(
              treatment.characters.some((c) => c.role === 'meddling-elder')
            ).toBe(true);
          }
        }
        expect(ghostHits.slice(0, 15)).toEqual([]);
      });

      if (pack.id !== 'christmas') {
        it('contains zero Christmas vocabulary leaks on non-Christmas season packs', () => {
          const leaks: string[] = [];
          for (const { seed, treatment } of entries) {
            for (const [field, text] of extractAllTextFields(treatment)) {
              const match = text.match(CHRISTMAS_VOCAB_LEAK_RE);
              if (match) {
                leaks.push(
                  `${seed} [${field}] leak(${match[0]}): ${text}`
                );
              }
            }
          }
          expect(leaks.slice(0, 15)).toEqual([]);
        });
      }

      it('keeps every Couch Mode slide under the 120–150 word budget across all 250 seeds', () => {
        const violations: string[] = [];
        for (const { seed, treatment } of entries) {
          const counts = couchModeSlideWordCounts(treatment);
          for (const [slide, count] of Object.entries(counts)) {
            if (count > 150) {
              violations.push(`${seed} ${slide}: ${count} words (max 150)`);
            }
          }
        }
        expect(violations.slice(0, 15)).toEqual([]);
      });

      it('meets variety & entropy floors across 20 consecutive default rerolls', () => {
        const rerolls = Array.from({ length: 20 }, (_, i) =>
          generateDeterministicTreatment({
            seed: `VARIETY-${pack.id.toUpperCase()}-${String(i).padStart(3, '0')}`,
            seasonPackId: pack.id,
            satireLevel: 2,
            flannelDensity: 3,
            magicalRealism: 2,
            fianceAwfulness: 3,
            protagonistGender: 'female',
            loveInterestGender: 'male',
            hasFiance: true,
            hasMeddlingElder: true,
            companionType: 'random',
          })
        );

        const uniqueTitles = new Set(rerolls.map((t) => t.title)).size;
        const uniqueLoglines = new Set(rerolls.map((t) => t.logline)).size;
        const uniqueAct1 = new Set(rerolls.map((t) => t.acts.act1)).size;
        const uniqueAct2 = new Set(rerolls.map((t) => t.acts.act2)).size;
        const uniqueAct3 = new Set(rerolls.map((t) => t.acts.act3)).size;
        const uniqueColdReads = new Set(
          rerolls.map((t) => t.coldReadScript.lines.map((l) => l.text).join(' '))
        ).size;

        expect(uniqueTitles).toBeGreaterThanOrEqual(18);
        expect(uniqueLoglines).toBeGreaterThanOrEqual(18);
        expect(uniqueAct1).toBeGreaterThanOrEqual(18);
        expect(uniqueAct2).toBeGreaterThanOrEqual(18);
        expect(uniqueAct3).toBeGreaterThanOrEqual(18);
        expect(uniqueColdReads).toBeGreaterThanOrEqual(14);
      });

      it('reacts distinctly when varying Magic, Satire, Flannel, or Fiancé levers with a fixed seed', () => {
        const base = {
          seed: `REACT-${pack.id.toUpperCase()}-2026`,
          seasonPackId: pack.id,
        };

        const sat1 = generateDeterministicTreatment({ ...base, satireLevel: 1 });
        const sat2 = generateDeterministicTreatment({ ...base, satireLevel: 2 });
        const sat3 = generateDeterministicTreatment({ ...base, satireLevel: 3 });
        expect(diffTextFields(sat1, sat2).length).toBeGreaterThanOrEqual(3);
        expect(diffTextFields(sat2, sat3).length).toBeGreaterThanOrEqual(3);
        expect(diffTextFields(sat1, sat3).length).toBeGreaterThanOrEqual(5);

        const flan1 = generateDeterministicTreatment({
          ...base,
          flannelDensity: 1,
        });
        const flan5 = generateDeterministicTreatment({
          ...base,
          flannelDensity: 5,
        });
        expect(diffTextFields(flan1, flan5).length).toBeGreaterThanOrEqual(2);

        const mag1 = generateDeterministicTreatment({
          ...base,
          magicalRealism: 1,
        });
        const mag2 = generateDeterministicTreatment({
          ...base,
          magicalRealism: 2,
        });
        const mag3 = generateDeterministicTreatment({
          ...base,
          magicalRealism: 3,
        });
        expect(diffTextFields(mag1, mag2).length).toBeGreaterThanOrEqual(1);
        expect(diffTextFields(mag2, mag3).length).toBeGreaterThanOrEqual(1);
        expect(diffTextFields(mag1, mag3).length).toBeGreaterThanOrEqual(2);

        const fia1 = generateDeterministicTreatment({
          ...base,
          fianceAwfulness: 1,
        });
        const fia5 = generateDeterministicTreatment({
          ...base,
          fianceAwfulness: 5,
        });
        expect(diffTextFields(fia1, fia5).length).toBeGreaterThanOrEqual(3);
      });
    });
  }
});
