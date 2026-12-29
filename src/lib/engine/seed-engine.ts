import type {
  BingoSquare,
  CharacterProfile,
  MovieLevers,
} from '../schemas';
import type {
  ColdReadTemplate,
  FestivalSeed,
  FianceBand,
  LeverOption,
  MisunderstandingSeed,
  SeasonPack,
  TownSeed,
} from '../season-packs/types';
import {
  getLoveInterestWorld,
  getProtagonistWorld,
} from './archetype-world';
import {
  applyPronounTokens,
  buildPronounTokens,
  resolveGender,
  type ResolvedGender,
} from './pronouns';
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
  protagonistGender: ResolvedGender;
  loveInterestGender: ResolvedGender;
  fianceGender: ResolvedGender;
  networkBadge: string;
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
  protagonist: CharacterProfile;
  loveInterest: CharacterProfile;
  fiance?: CharacterProfile;
  elder?: CharacterProfile;
  companion?: CharacterProfile;
  /** Active ensemble characters (2–5) in canonical order */
  characters: CharacterProfile[];
  protagonistWardrobe: string;
  loveInterestWardrobe: string;
  magicalBeat: string;
  fianceScheme?: string;
  misunderstanding: MisunderstandingSeed;
  execNotes: [string, string, string];
  bingoCard: BingoSquare[];
  coldReadTemplate: ColdReadTemplate;
}

const DEFAULT_FEMALE_FIANCE_FIRST_NAMES: string[] = [
  'Victoria',
  'Vivienne',
  'Blair',
  'Genevieve',
  'Whitney',
  'Margot',
  'Celeste',
  'Veronica',
];

const HONORIFIC_PREFIX_RE =
  /^(?:Aunt|Uncle|Grandma|Grandpa|Nana|Papa|Dr\.?|Mr\.?|Mrs\.?|Ms\.?|Chef|Coach|Mayor|Chief|Judge|Rev\.?|Father|Sister)$/i;

/**
 * Extracts a character's first name while preserving honorifics like
 * "Aunt Linda", "Uncle Gary", "Dr. Patel", or "Chef Marco".
 */
export function extractFirstName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fullName;
  if (parts.length >= 2 && HONORIFIC_PREFIX_RE.test(parts[0])) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0];
}

function isKidCompanion(speciesOrRole: string): boolean {
  const isPet = /dog|retriever|corgi|horse|cat|hound|pup|pet|pony|kitten|terrier|spaniel|beagle|goat|duck/i.test(
    speciesOrRole
  );
  if (isPet) return false;
  return /kid|child|year-old|niece|nephew|entrepreneur|matchmaker|junior|ring bearer|flower girl|flower child/i.test(
    speciesOrRole
  );
}

function capitalizeFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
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

/**
 * When Lock & Reroll locks protagonist or loveInterest, sync the resolved LeverOption
 * with the locked profile so props, hangouts, and jobShort never drift.
 */
function syncOptionWithLockedProfile(
  options: LeverOption[],
  fallback: LeverOption,
  lockedProfile?: CharacterProfile
): LeverOption {
  if (!lockedProfile) return fallback;
  const labelLower = lockedProfile.roleLabel.trim().toLowerCase();
  const archLower = lockedProfile.archetype.trim().toLowerCase();

  const exactLabel = options.find(
    (opt) => opt.label.trim().toLowerCase() === labelLower
  );
  if (exactLabel) return exactLabel;

  const archPrefix = options.find((opt) =>
    archLower.startsWith(opt.label.trim().toLowerCase())
  );
  if (archPrefix) return archPrefix;

  const tagMatch = options.find(
    (opt) =>
      labelLower.includes(opt.shortTag.trim().toLowerCase()) ||
      archLower.includes(opt.shortTag.trim().toLowerCase())
  );
  return tagMatch ?? fallback;
}

function clampTier<T extends number>(value: number, min: T, max: T): T {
  return Math.max(min, Math.min(max, Math.round(value))) as T;
}

function shortFestivalTitle(festivalName: string): string {
  const stripped = festivalName
    .replace(/^The\s+/i, '')
    .replace(/^\d+(st|nd|rd|th)\s+Annual\s+/i, '');
  const words = stripped.split(/\s+/).slice(0, 3);
  while (
    words.length > 1 &&
    /^(?:&|and|of|the)$/i.test(words[words.length - 1])
  ) {
    words.pop();
  }
  return words.join(' ');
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

function renderTaglineTemplate(
  template: string,
  vars: {
    town: string;
    protagonistJob: string;
    loveInterestJob: string;
    landmark: string;
  }
): string {
  const rendered = template
    .replaceAll('{{town}}', vars.town)
    .replaceAll('{{protagonistJob}}', vars.protagonistJob)
    .replaceAll('{{loveInterestJob}}', vars.loveInterestJob)
    .replaceAll('{{landmark}}', vars.landmark);

  // Fix indefinite articles ("a" -> "an") before vowel-sound job titles like "ER surgeon", "artisan baker", "incognito royal"
  return rendered.replace(
    /\b([Aa])\s+(?=(?:[aeiouAEIOU]|ER\b|heirloom\b))/g,
    '$1n '
  );
}

function templateUsesToken(tpl: ColdReadTemplate, token: string): boolean {
  if (tpl.settingTemplate.includes(token)) return true;
  return tpl.lines.some(
    (line) =>
      line.cozy.includes(token) ||
      line.winking.includes(token) ||
      line.unhinged.includes(token) ||
      (line.direction?.includes(token) ?? false)
  );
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
  const seed = levers.seed?.trim()
    ? levers.seed.trim()
    : createSeedString(pack.seedPrefixes);
  const rng = createRng(seed);
  const tables = pack.seedTables;
  const locked = levers.lockedFields;

  // 0. Resolve genders & cast composition toggles
  const protagonistGender = resolveGender(
    levers.protagonistGender ?? 'female',
    rng
  );
  const loveInterestGender = resolveGender(
    levers.loveInterestGender ?? 'male',
    rng
  );
  const fianceGender: ResolvedGender = loveInterestGender;
  const pronounTokens = buildPronounTokens(
    protagonistGender,
    loveInterestGender,
    fianceGender
  );
  const applyP = (text: string): string =>
    applyPronounTokens(text, pronounTokens);

  const hasFiance = levers.hasFiance ?? true;
  const hasMeddlingElder = levers.hasMeddlingElder ?? true;
  const companionType = levers.companionType ?? 'random';

  // 1. Resolve lever options (and sync with locked profiles so props/hangouts never drift)
  const rolledProtagonistOption = resolveLeverOption(
    rng,
    pack.levers.protagonistArchetypes,
    levers.protagonistArchetype
  );
  const protagonistOption = syncOptionWithLockedProfile(
    pack.levers.protagonistArchetypes,
    rolledProtagonistOption,
    locked?.protagonist
  );

  const rolledLoveInterestOption = resolveLeverOption(
    rng,
    pack.levers.loveInterestArchetypes,
    levers.loveInterestArchetype
  );
  const loveInterestOption = syncOptionWithLockedProfile(
    pack.levers.loveInterestArchetypes,
    rolledLoveInterestOption,
    locked?.loveInterest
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

  // 3. Roll unique gender-appropriate names & honor familyCast overrides
  const [pLast, lLast, fLast] = pickManyUnique(rng, tables.names.lastNames, 3);
  const femaleFirstPool = tables.names.protagonistFirst;
  const maleFirstPool = tables.names.loveInterestFirst;

  const pFirstPoolRaw =
    protagonistGender === 'female' ? femaleFirstPool : maleFirstPool;
  const pFirstPool = pFirstPoolRaw.filter(
    (n) => n.toLowerCase() !== pLast.toLowerCase()
  );
  const pFirstDefault = pick(
    rng,
    pFirstPool.length > 0 ? pFirstPool : pFirstPoolRaw
  );

  const lFirstPoolRaw =
    loveInterestGender === 'female' ? femaleFirstPool : maleFirstPool;
  const lFirstPool = lFirstPoolRaw.filter(
    (n) =>
      n.toLowerCase() !== pFirstDefault.toLowerCase() &&
      n.toLowerCase() !== lLast.toLowerCase()
  );
  const lFirstDefault = pick(
    rng,
    lFirstPool.length > 0 ? lFirstPool : lFirstPoolRaw
  );

  const femaleFiancePool =
    tables.names.femaleFianceFirst && tables.names.femaleFianceFirst.length > 0
      ? tables.names.femaleFianceFirst
      : DEFAULT_FEMALE_FIANCE_FIRST_NAMES;
  const fFirstPoolRaw =
    fianceGender === 'male' ? tables.names.fianceFirst : femaleFiancePool;
  const fFirstPool = fFirstPoolRaw.filter(
    (n) =>
      n.toLowerCase() !== pFirstDefault.toLowerCase() &&
      n.toLowerCase() !== lFirstDefault.toLowerCase() &&
      n.toLowerCase() !== fLast.toLowerCase()
  );
  const fFirstDefault = pick(
    rng,
    fFirstPool.length > 0 ? fFirstPool : fFirstPoolRaw
  );

  const defaultProtagonistName = `${pFirstDefault} ${pLast}`;
  const defaultLoveInterestName = `${lFirstDefault} ${lLast}`;
  const defaultFianceName = `${fFirstDefault} ${fLast}`;
  const defaultElderName = pick(rng, tables.names.elderNames);
  const elderFirstLower = extractFirstName(defaultElderName).toLowerCase();

  let eligibleCompanions = tables.names.companionNames.filter(
    (c) => c.name.toLowerCase() !== elderFirstLower
  );
  if (companionType === 'dog') {
    const dogs = eligibleCompanions.filter((c) =>
      /dog|retriever|corgi|hound|pup|terrier|spaniel|beagle/i.test(
        c.speciesOrRole
      )
    );
    const pets = eligibleCompanions.filter(
      (c) => !isKidCompanion(c.speciesOrRole)
    );
    eligibleCompanions =
      dogs.length > 0 ? dogs : pets.length > 0 ? pets : eligibleCompanions;
  } else if (companionType === 'kid') {
    const kids = eligibleCompanions.filter((c) =>
      isKidCompanion(c.speciesOrRole)
    );
    eligibleCompanions = kids.length > 0 ? kids : eligibleCompanions;
  }
  const companionSeed = pick(
    rng,
    eligibleCompanions.length > 0
      ? eligibleCompanions
      : tables.names.companionNames
  );

  const family = levers.familyCast;
  const protagonistName = family?.protagonistName ?? defaultProtagonistName;
  const loveInterestName = family?.loveInterestName ?? defaultLoveInterestName;
  const fianceName = family?.fianceName ?? defaultFianceName;
  const elderName = family?.meddlingElderName ?? defaultElderName;
  const companionName = family?.petOrKidName ?? companionSeed.name;

  // 4. Calibrate tiered tables (100% pack-driven)
  const flannelTier = clampTier(levers.flannelDensity, 1, 5) as 1 | 2 | 3 | 4 | 5;
  const magicTier = clampTier(levers.magicalRealism, 1, 3) as 1 | 2 | 3;
  const fianceTier = clampTier(levers.fianceAwfulness, 1, 5) as 1 | 2 | 3 | 4 | 5;
  const satireTier = clampTier(levers.satireLevel, 1, 3) as 1 | 2 | 3;
  const fianceBand: FianceBand =
    fianceTier <= 2 ? 'mild' : fianceTier === 3 ? 'smug' : 'villain';

  const protagonistWardrobe = applyP(
    pick(rng, tables.wardrobeByFlannelDensity[flannelTier])
  );
  const loveInterestWardrobe = applyP(
    pick(rng, tables.loveInterestWardrobeByLevel[flannelTier])
  );

  const magicalBeat = applyP(pick(rng, tables.magicalBeatsByLevel[magicTier]));
  const fianceScheme = hasFiance
    ? applyP(pick(rng, tables.fianceSchemesByAwfulness[fianceTier]))
    : undefined;
  const rawMisunderstanding = pick(rng, tables.misunderstandings);
  const misunderstanding: MisunderstandingSeed = {
    setup: applyP(rawMisunderstanding.setup),
    overheardFragment: applyP(rawMisunderstanding.overheardFragment),
    innocentTruth: applyP(rawMisunderstanding.innocentTruth),
  };

  // 5. Roll distinct talents and anecdotes across the ensemble
  const talents = pickManyUnique(rng, tables.secretTalents, 5);
  const anecdotes = pickManyUnique(rng, tables.quirkyAnecdotes, 5);

  const builtProtagonist: CharacterProfile = {
    name: protagonistName,
    role: 'protagonist',
    roleLabel: protagonistOption.label,
    archetype: applyP(
      `${protagonistOption.label} — ${capitalizeFirst(protagonistOption.flavorHint)}`
    ),
    signatureWardrobe: protagonistWardrobe,
    fatalFlaw: applyP(pick(rng, tables.fatalFlaws.protagonist)),
    secretTalent: talents[0],
    quirkyAnecdote: anecdotes[0],
  };

  const builtLoveInterest: CharacterProfile = {
    name: loveInterestName,
    role: 'love-interest',
    roleLabel: loveInterestOption.label,
    archetype: applyP(
      `${loveInterestOption.label} — ${capitalizeFirst(loveInterestOption.flavorHint)}`
    ),
    signatureWardrobe: loveInterestWardrobe,
    fatalFlaw: applyP(pick(rng, tables.fatalFlaws.loveInterest)),
    secretTalent: talents[1] ?? talents[0],
    quirkyAnecdote: anecdotes[1] ?? anecdotes[0],
  };

  const builtFiance: CharacterProfile | undefined = hasFiance
    ? {
        name: fianceName,
        role: 'big-city-fiance',
        roleLabel: 'Big-City Fiancé',
        archetype: applyP(pick(rng, tables.quirkyJobs.fiance)),
        signatureWardrobe: applyP(
          pick(rng, tables.fianceWardrobeByBand[fianceBand])
        ),
        fatalFlaw: applyP(pick(rng, tables.fatalFlaws.fiance)),
        secretTalent: applyP(pick(rng, tables.fianceTalentByBand[fianceBand])),
        quirkyAnecdote: applyP(
          pick(rng, tables.fianceAnecdoteByBand[fianceBand])
        ),
      }
    : undefined;

  const builtElder: CharacterProfile | undefined = hasMeddlingElder
    ? {
        name: elderName,
        role: 'meddling-elder',
        roleLabel:
          magicTier === 3
            ? 'Suspiciously Omniscient Town Elder'
            : 'Meddling Town Elder',
        archetype: applyP(pick(rng, tables.quirkyJobs.elder)),
        signatureWardrobe: applyP(pick(rng, tables.elderWardrobePool)),
        fatalFlaw: applyP(pick(rng, tables.fatalFlaws.elder)),
        secretTalent: talents[2] ?? talents[0],
        quirkyAnecdote: anecdotes[2] ?? anecdotes[0],
      }
    : undefined;

  const companionIsKid = isKidCompanion(companionSeed.speciesOrRole);
  const activeCompanionPool = companionIsKid
    ? tables.kidCompanionPools
    : tables.petCompanionPools;
  const companionWardrobePool =
    flannelTier >= 4 &&
    activeCompanionPool.wardrobeMax &&
    activeCompanionPool.wardrobeMax.length > 0
      ? activeCompanionPool.wardrobeMax
      : activeCompanionPool.wardrobeStandard;

  const filteredCompanionTalents = hasFiance
    ? activeCompanionPool.talents
    : activeCompanionPool.talents.filter((t) => !/fianc[eé]/i.test(t));
  const companionTalentPool =
    filteredCompanionTalents.length > 0
      ? filteredCompanionTalents
      : activeCompanionPool.talents;

  const builtCompanion: CharacterProfile | undefined =
    companionType !== 'none'
      ? {
          name: companionName,
          role: 'matchmaking-companion',
          roleLabel: companionSeed.speciesOrRole,
          archetype: `${companionSeed.speciesOrRole} with a 100% romance-interference record`,
          signatureWardrobe: applyP(pick(rng, companionWardrobePool)),
          fatalFlaw: applyP(pick(rng, tables.fatalFlaws.companion)),
          secretTalent: applyP(pick(rng, companionTalentPool)),
          quirkyAnecdote: applyP(pick(rng, activeCompanionPool.anecdotes)),
        }
      : undefined;

  // 6. Honor LockedFields verbatim
  const protagonist = locked?.protagonist
    ? { ...locked.protagonist, role: 'protagonist' as const }
    : builtProtagonist;
  const loveInterest = locked?.loveInterest
    ? { ...locked.loveInterest, role: 'love-interest' as const }
    : builtLoveInterest;

  const characters: CharacterProfile[] = [protagonist, loveInterest];
  if (builtFiance) characters.push(builtFiance);
  if (builtElder) characters.push(builtElder);
  if (builtCompanion) characters.push(builtCompanion);

  const crisisSummary = locked?.crisis?.trim()
    ? locked.crisis.trim()
    : applyP(`${crisisOption.label}: ${crisisOption.flavorHint}`);

  // Prefer crisis-matched title templates when available so titles feel plot-coherent
  const crisisTitlePool = tables.titleTemplatesByCrisis?.[crisisOption.id];
  const selectedTitleTemplate =
    crisisTitlePool && crisisTitlePool.length > 0 && rng() < 0.65
      ? pick(rng, crisisTitlePool)
      : pick(rng, tables.titleTemplates);

  const generatedTitle = applyP(
    renderTitleTemplate(selectedTitleTemplate, {
      town: town.name,
      landmark: town.landmark,
      festivalShort: shortFestivalTitle(festival.name),
      protagonistFirst: extractFirstName(protagonist.name),
    })
  );
  const title = locked?.title?.trim() ? locked.title.trim() : generatedTitle;

  const protagonistWorld = getProtagonistWorld(protagonistOption.id, pack);
  const loveInterestWorld = getLoveInterestWorld(loveInterestOption.id, pack);
  const rawTaglines =
    tables.taglinesBySatire?.[satireTier] &&
    tables.taglinesBySatire[satireTier].length > 0
      ? tables.taglinesBySatire[satireTier]
      : tables.taglines;
  const eligibleTaglines = rawTaglines.filter((t) => {
    if (!hasFiance && /fianc[eé]/i.test(t)) return false;
    if (!hasMeddlingElder && /\belder\b/i.test(t)) return false;
    if (
      companionType === 'none' &&
      /\b(dog|golden retriever|puppy|pup|corgi|kid|companion)\b/i.test(t)
    ) {
      return false;
    }
    return true;
  });
  const tagline = applyP(
    renderTaglineTemplate(
      pick(rng, eligibleTaglines.length > 0 ? eligibleTaglines : rawTaglines),
      {
        town: town.name,
        protagonistJob: protagonistWorld.jobShort,
        loveInterestJob: loveInterestWorld.jobShort,
        landmark: town.landmark,
      }
    )
  );

  const rawCastingBlurbs =
    tables.castingBlurbsBySatire?.[satireTier] &&
    tables.castingBlurbsBySatire[satireTier].length > 0
      ? tables.castingBlurbsBySatire[satireTier]
      : tables.castingBlurbs;

  const networkBadge =
    tables.networkBadges && tables.networkBadges.length > 0
      ? pick(rng, tables.networkBadges)
      : pack.badgeText;

  // 7. Pick exec notes (3), filtering out disabled cast roles
  const eligibleExecNotes = tables.execNotesBySatire[satireTier].filter(
    (note) => {
      if (!hasFiance && /fianc[eé]/i.test(note)) return false;
      if (!hasMeddlingElder && /\belder\b/i.test(note)) return false;
      if (
        companionType === 'none' &&
        /matchmaking (companion|dog|pet|kid)|\bdog\b|\bpuppy\b/i.test(note)
      ) {
        return false;
      }
      return true;
    }
  );
  const notePool =
    eligibleExecNotes.length >= 3
      ? eligibleExecNotes
      : tables.execNotesBySatire[satireTier];
  const pickedNotes = pickManyUnique(rng, notePool, 3).map(applyP);
  const execNotes: [string, string, string] = [
    pickedNotes[0] ?? 'Hold the golden-hour close-up for two extra beats.',
    pickedNotes[1] ?? 'Ensure every outdoor coffee cup looks effortlessly styled.',
    pickedNotes[2] ?? 'Keep the town square pristine in every wide establishing shot.',
  ];

  // 8. Build 9-square (3x3) Bingo Card with index 4 as Free Space (satire-calibrated)
  const rawBingoPool =
    tables.bingoTropesBySatire?.[satireTier] &&
    tables.bingoTropesBySatire[satireTier].length >= 8
      ? tables.bingoTropesBySatire[satireTier]
      : tables.bingoTropes;
  const eligibleBingoTropes = rawBingoPool.filter((trope) => {
    if (!hasFiance && /fianc[eé]/i.test(trope)) return false;
    if (!hasMeddlingElder && /\belder\b/i.test(trope)) return false;
    if (
      companionType === 'none' &&
      /matchmaking (dog|pet|kid|companion)|dog or kid|\b(dog|puppy|retriever)\b/i.test(
        trope
      )
    ) {
      return false;
    }
    return true;
  });
  const bingoPool =
    eligibleBingoTropes.length >= 8 ? eligibleBingoTropes : rawBingoPool;
  const selectedTropes = pickManyUnique(rng, bingoPool, 8).map(applyP);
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
        text:
          selectedTropes[tropeIdx++] ??
          `Miraculous ${tables.seasonalMotifs.seasonAdjective} finale`,
        isFreeSpace: false,
      });
    }
  }

  // 9. Select a cold-read template strictly compatible with active cast (zero ghosts!)
  const filterColdReads = (
    requireNoFiance: boolean,
    requireNoElder: boolean,
    requireNoCompanion: boolean
  ) =>
    tables.coldReadTemplates.filter((tpl) => {
      if (
        requireNoFiance &&
        (tpl.requiresFiance || templateUsesToken(tpl, '{{fiance}}'))
      ) {
        return false;
      }
      if (
        requireNoElder &&
        (tpl.requiresElder || templateUsesToken(tpl, '{{elder}}'))
      ) {
        return false;
      }
      if (
        requireNoCompanion &&
        (tpl.requiresCompanion || templateUsesToken(tpl, '{{companion}}'))
      ) {
        return false;
      }
      return true;
    });

  let eligibleColdReads = filterColdReads(
    !hasFiance,
    !hasMeddlingElder,
    companionType === 'none'
  );
  if (eligibleColdReads.length === 0) {
    eligibleColdReads = filterColdReads(!hasFiance, false, companionType === 'none');
  }
  if (eligibleColdReads.length === 0) {
    eligibleColdReads = filterColdReads(!hasFiance, false, false);
  }
  const coldReadTemplate = pick(
    rng,
    eligibleColdReads.length > 0 ? eligibleColdReads : tables.coldReadTemplates
  );

  return {
    seed,
    pack,
    levers: { ...levers, seed },
    protagonistGender,
    loveInterestGender,
    fianceGender,
    networkBadge,
    title,
    tagline,
    runtime: pick(rng, tables.runtimes),
    castingBlurb: applyP(pick(rng, rawCastingBlurbs)),
    town,
    festival,
    protagonistOption,
    loveInterestOption,
    crisisOption,
    crisisSummary,
    protagonist,
    loveInterest,
    fiance: builtFiance,
    elder: builtElder,
    companion: builtCompanion,
    characters,
    protagonistWardrobe: protagonist.signatureWardrobe,
    loveInterestWardrobe: loveInterest.signatureWardrobe,
    magicalBeat,
    fianceScheme,
    misunderstanding,
    execNotes,
    bingoCard,
    coldReadTemplate,
  };
}
