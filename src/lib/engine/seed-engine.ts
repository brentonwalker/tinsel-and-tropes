import type {
  BingoSquare,
  CharacterProfile,
  MovieLevers,
} from '../schemas';
import type {
  ColdReadTemplate,
  FestivalSeed,
  LeverOption,
  MisunderstandingSeed,
  SeasonPack,
  TownSeed,
} from '../season-packs/types';
import {
  createRng,
  createSeedString,
  pick,
  pickManyUnique,
  type Rng,
} from './prng';

export interface StoryBible {
  seed: string;
  pack: SeasonPack;
  levers: MovieLevers;
  title: string;
  tagline: string;
  runtime: string;
  castingBlurb: string;
  town: TownSeed;
  festival: FestivalSeed;
  protagonistOption: LeverOption;
  loveInterestOption: LeverOption;
  crisisOption: LeverOption;
  /** Concrete crisis summary (honors lockedFields.crisis if pinned) */
  crisisSummary: string;
  characters: [
    CharacterProfile,
    CharacterProfile,
    CharacterProfile,
    CharacterProfile,
    CharacterProfile,
  ];
  protagonistWardrobe: string;
  loveInterestWardrobe: string;
  magicalBeat: string;
  fianceScheme: string;
  misunderstanding: MisunderstandingSeed;
  execNotes: [string, string, string];
  bingoCard: BingoSquare[];
  coldReadTemplate: ColdReadTemplate;
}

function resolveLeverOption(
  rng: Rng,
  options: LeverOption[],
  requestedId: string
): LeverOption {
  if (requestedId && requestedId !== 'random') {
    const found = options.find((opt) => opt.id === requestedId);
    if (found) return found;
  }
  return pick(rng, options);
}

function clampTier<T extends number>(value: number, min: T, max: T): T {
  return Math.max(min, Math.min(max, Math.round(value))) as T;
}

function extractFirstName(fullName: string): string {
  const cleaned = fullName.trim().split(/\s+/)[0];
  return cleaned || fullName;
}

function shortFestivalTitle(festivalName: string): string {
  const stripped = festivalName
    .replace(/^The\s+/i, '')
    .replace(/^\d+(st|nd|rd|th)\s+Annual\s+/i, '');
  const words = stripped.split(/\s+/);
  return words.slice(0, 3).join(' ');
}

function renderTitleTemplate(
  template: string,
  vars: {
    town: string;
    landmark: string;
    festivalShort: string;
    protagonistFirst: string;
  }
): string {
  return template
    .replaceAll('{{town}}', vars.town)
    .replaceAll('{{landmark}}', vars.landmark)
    .replaceAll('{{festivalShort}}', vars.festivalShort)
    .replaceAll('{{protagonistFirst}}', vars.protagonistFirst);
}

/**
 * Builds the canonical, anti-cliché StoryBible for a given SeasonPack and MovieLevers.
 * Both the AI Writers' Room prompt and the Deterministic Narrative Engine consume this
 * exact StoryBible so continuity, family casting, and Lock & Reroll work identically.
 */
export function buildStoryBible(
  pack: SeasonPack,
  levers: MovieLevers
): StoryBible {
  const seed = levers.seed?.trim() ? levers.seed.trim() : createSeedString();
  const rng = createRng(seed);
  const tables = pack.seedTables;

  // 1. Resolve lever options
  const protagonistOption = resolveLeverOption(
    rng,
    pack.levers.protagonistArchetypes,
    levers.protagonistArchetype
  );
  const loveInterestOption = resolveLeverOption(
    rng,
    pack.levers.loveInterestArchetypes,
    levers.loveInterestArchetype
  );
  const crisisOption = resolveLeverOption(
    rng,
    pack.levers.crises,
    levers.crisis
  );

  // 2. Roll anti-cliché town & festival
  const bannedLower = new Set(
    pack.promptGuidance.bannedCliches.map((c) => c.toLowerCase())
  );
  const eligibleTowns = tables.towns.filter(
    (t) => !bannedLower.has(t.name.toLowerCase())
  );
  const town = pick(rng, eligibleTowns.length > 0 ? eligibleTowns : tables.towns);
  const festival = pick(rng, tables.festivals);

  // 3. Roll unique names & honor familyCast overrides
  const [pLast, lLast, fLast] = pickManyUnique(rng, tables.names.lastNames, 3);
  const defaultProtagonistName = `${pick(rng, tables.names.protagonistFirst)} ${pLast}`;
  const defaultLoveInterestName = `${pick(rng, tables.names.loveInterestFirst)} ${lLast}`;
  const defaultFianceName = `${pick(rng, tables.names.fianceFirst)} ${fLast}`;
  const defaultElderName = pick(rng, tables.names.elderNames);
  const companionSeed = pick(rng, tables.names.companionNames);

  const family = levers.familyCast;
  const protagonistName = family?.protagonistName ?? defaultProtagonistName;
  const loveInterestName = family?.loveInterestName ?? defaultLoveInterestName;
  const fianceName = family?.fianceName ?? defaultFianceName;
  const elderName = family?.meddlingElderName ?? defaultElderName;
  const companionName = family?.petOrKidName ?? companionSeed.name;

  // 4. Calibrate tiered tables
  const flannelTier = clampTier(levers.flannelDensity, 1, 5) as 1 | 2 | 3 | 4 | 5;
  const magicTier = clampTier(levers.magicalRealism, 1, 3) as 1 | 2 | 3;
  const fianceTier = clampTier(levers.fianceAwfulness, 1, 5) as 1 | 2 | 3 | 4 | 5;
  const satireTier = clampTier(levers.satireLevel, 1, 3) as 1 | 2 | 3;

  const wardrobePool = tables.wardrobeByFlannelDensity[flannelTier];
  const protagonistWardrobe = pick(rng, wardrobePool);
  const loveInterestWardrobe =
    flannelTier >= 4
      ? 'Heavyweight lumberjack buffalo plaid worn with zero winter coat in sub-freezing wind'
      : flannelTier >= 2
        ? 'Suspiciously well-fitted henley under an open brushed-flannel overshirt'
        : 'Crisp heritage wool sweater paired with weathered leather work boots';

  const magicalBeat = pick(rng, tables.magicalBeatsByLevel[magicTier]);
  const fianceScheme = pick(rng, tables.fianceSchemesByAwfulness[fianceTier]);
  const misunderstanding = pick(rng, tables.misunderstandings);

  // 5. Roll distinct talents and anecdotes across the 5-person ensemble
  const talents = pickManyUnique(rng, tables.secretTalents, 5);
  const anecdotes = pickManyUnique(rng, tables.quirkyAnecdotes, 5);

  const builtProtagonist: CharacterProfile = {
    name: protagonistName,
    role: 'protagonist',
    roleLabel: protagonistOption.label,
    archetype: `${protagonistOption.label} — ${pick(rng, tables.quirkyJobs.protagonist)}`,
    signatureWardrobe: protagonistWardrobe,
    fatalFlaw: pick(rng, tables.fatalFlaws.protagonist),
    secretTalent: talents[0],
    quirkyAnecdote: anecdotes[0],
  };

  const builtLoveInterest: CharacterProfile = {
    name: loveInterestName,
    role: 'love-interest',
    roleLabel: loveInterestOption.label,
    archetype: `${loveInterestOption.label} — ${pick(rng, tables.quirkyJobs.loveInterest)}`,
    signatureWardrobe: loveInterestWardrobe,
    fatalFlaw: pick(rng, tables.fatalFlaws.loveInterest),
    secretTalent: talents[1] ?? talents[0],
    quirkyAnecdote: anecdotes[1] ?? anecdotes[0],
  };

  const builtFiance: CharacterProfile = {
    name: fianceName,
    role: 'big-city-fiance',
    roleLabel: 'Big-City Fiancé',
    archetype: pick(rng, tables.quirkyJobs.fiance),
    signatureWardrobe:
      'Sleeveless puffer vest over a tailored Italian turtleneck and permanent Bluetooth earpiece',
    fatalFlaw: pick(rng, tables.fatalFlaws.fiance),
    secretTalent:
      'Can turn any heartfelt family heirloom into a 42-slide monetization deck in under ten minutes',
    quirkyAnecdote:
      'Once tried to expense a sleigh ride as "seasonal client hospitality" during an audit.',
  };

  const builtElder: CharacterProfile = {
    name: elderName,
    role: 'meddling-elder',
    roleLabel:
      magicTier === 3
        ? 'Suspiciously Omniscient Town Elder'
        : 'Meddling Town Elder',
    archetype: pick(rng, tables.quirkyJobs.elder),
    signatureWardrobe:
      'Vintage crimson cardigan, brass spectacles, and a twinkling scarf that smells faintly of peppermint',
    fatalFlaw: pick(rng, tables.fatalFlaws.elder),
    secretTalent: talents[2] ?? talents[0],
    quirkyAnecdote: anecdotes[2] ?? anecdotes[0],
  };

  const builtCompanion: CharacterProfile = {
    name: companionName,
    role: 'matchmaking-companion',
    roleLabel: companionSeed.speciesOrRole,
    archetype: `${companionSeed.speciesOrRole} with a 100% romance-interference record`,
    signatureWardrobe:
      flannelTier >= 4
        ? 'Matching buffalo-plaid bandana and miniature knitted ear-warmers'
        : 'Festive plaid bow tie with a tiny brass jingle bell',
    fatalFlaw: pick(rng, tables.fatalFlaws.companion),
    secretTalent:
      'Unerring instinct for stranding two stubborn adults under the nearest sprig of mistletoe',
    quirkyAnecdote:
      'Has personally orchestrated four town engagements since 2021 and expects bacon-flavored royalties.',
  };

  // 6. Honor LockedFields verbatim
  const locked = levers.lockedFields;
  const protagonist = locked?.protagonist
    ? { ...locked.protagonist, role: 'protagonist' as const }
    : builtProtagonist;
  const loveInterest = locked?.loveInterest
    ? { ...locked.loveInterest, role: 'love-interest' as const }
    : builtLoveInterest;

  const crisisSummary = locked?.crisis?.trim()
    ? locked.crisis.trim()
    : `${crisisOption.label}: ${crisisOption.flavorHint}`;

  const generatedTitle = renderTitleTemplate(pick(rng, tables.titleTemplates), {
    town: town.name,
    landmark: town.landmark,
    festivalShort: shortFestivalTitle(festival.name),
    protagonistFirst: extractFirstName(protagonist.name),
  });
  const title = locked?.title?.trim() ? locked.title.trim() : generatedTitle;

  // 7. Pick exec notes (3)
  const pickedNotes = pickManyUnique(rng, tables.execNotesBySatire[satireTier], 3);
  const execNotes: [string, string, string] = [
    pickedNotes[0] ?? 'Add more fairy lights to the gazebo establishing shot.',
    pickedNotes[1] ?? 'Ensure every outdoor coffee cup looks unmistakably empty.',
    pickedNotes[2] ?? 'Give the matchmaking companion two extra reaction shots.',
  ];

  // 8. Build 9-square (3x3) Bingo Card with index 4 as Free Space
  const selectedTropes = pickManyUnique(rng, tables.bingoTropes, 8);
  const bingoCard: BingoSquare[] = [];
  let tropeIdx = 0;
  for (let i = 0; i < 9; i++) {
    if (i === 4) {
      bingoCard.push({
        id: 'bingo-4',
        text: tables.freeSpaceLabel,
        isFreeSpace: true,
      });
    } else {
      bingoCard.push({
        id: `bingo-${i}`,
        text: selectedTropes[tropeIdx++] ?? 'Miraculous Christmas Eve snowfall',
        isFreeSpace: false,
      });
    }
  }

  return {
    seed,
    pack,
    levers: { ...levers, seed },
    title,
    tagline: pick(rng, tables.taglines),
    runtime: pick(rng, tables.runtimes),
    castingBlurb: pick(rng, tables.castingBlurbs),
    town,
    festival,
    protagonistOption,
    loveInterestOption,
    crisisOption,
    crisisSummary,
    characters: [
      protagonist,
      loveInterest,
      builtFiance,
      builtElder,
      builtCompanion,
    ],
    protagonistWardrobe: protagonist.signatureWardrobe,
    loveInterestWardrobe: loveInterest.signatureWardrobe,
    magicalBeat,
    fianceScheme,
    misunderstanding,
    execNotes,
    bingoCard,
    coldReadTemplate: pick(rng, tables.coldReadTemplates),
  };
}
