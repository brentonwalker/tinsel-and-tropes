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
  getLoveInterestWorld,
  getProtagonistWorld,
} from './archetype-world';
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

type FianceBand = 'mild' | 'smug' | 'villain';

const LOVE_INTEREST_WARDROBE_BY_FLANNEL: Record<1 | 2 | 3 | 4 | 5, string[]> = {
  1: [
    'Crisp heritage wool sweater paired with weathered leather work boots',
    'Charcoal fisherman knit layered under an impeccably tailored navy peacoat',
    'Soft oatmeal cashmere crewneck and dark selvedge denim with zero winter scarf',
    'Structured olive field jacket over a waffle-knit thermal that somehow never wrinkles',
  ],
  2: [
    'Suspiciously well-fitted henley under an open brushed-flannel overshirt',
    'Forest-green corduroy shirt jacket paired with a subtly plaid wool scarf',
    'Faded denim chore coat lined with tartan flannel and rolled sleeves in December',
    'Slate-blue thermal layered beneath a single unbuttoned heather-plaid shirt',
  ],
  3: [
    'Classic crimson-and-navy brushed flannel worn effortlessly over a thermal henley',
    'Canvas barn jacket with brass snaps over a perfectly broken-in pine tartan shirt',
    'Shearling-collared trucker jacket paired with forest plaid and snow-dusted boots',
    'Thick herringbone flannel overshirt and a knit watch cap he only wears indoors',
  ],
  4: [
    'Heavyweight lumberjack buffalo plaid worn with zero winter coat in sub-freezing wind',
    'Double-layered red-and-black flannel overshirt paired with a quilted waxed vest',
    'Thick wool-blend tartan shacket with cuffs permanently rolled to the forearms',
    'Heritage cabin plaid tucked into rugged boots that have never known salt stains',
  ],
  5: [
    'Structural, load-bearing triple-layer buffalo plaid that defies both windchill and physics',
    'Full-throttle crimson-and-pine flannel armor worn open-chested in a Category 2 blizzard',
    'Quilted tartan overshirt over a second flannel over a plaid-lined thermal henley',
    'Museum-grade Vermont buffalo plaid so dense it generates its own ambient hearth glow',
  ],
};

const FIANCE_WARDROBE_BY_BAND: Record<FianceBand, string[]> = {
  mild: [
    'Tailored navy cashmere overcoat and a neatly folded silk scarf from a Milan layover',
    'Crisp merino turtleneck under a charcoal blazer that looks great in an airport lounge',
    'Minimalist camel trench coat paired with spotless Italian loafers and a sleek weekender bag',
    'Immaculate slate-gray wool suit with a subtle holiday pocket square he genuinely picked out himself',
    'Fitted espresso leather jacket over a fine-gauge knit sweater built for Aspen après-ski',
    'Polished herringbone topcoat and gloves that have never once scraped frost off a windshield',
  ],
  smug: [
    'Sleeveless puffer vest over a tailored Italian turtleneck and permanent Bluetooth earpiece',
    'Monogrammed quilted gilet, designer athleisure trousers, and noise-canceling earbuds worn mid-conversation',
    'Logo-free "stealth wealth" cashmere hoodie paired with a titanium smartwatch buzzing every twelve seconds',
    'Ultra-light alpine shell jacket rated for Everest, worn strictly between the valet and the coffee shop',
    'Bespoke navy blazer with a lapel pin for his own venture fund and waterproof suede Chelsea boots',
    'Crisp turtleneck beneath an aggressively structured double-breasted coat that repels both snow and whimsy',
  ],
  villain: [
    'Floor-length obsidian wool coat over a sharkskin suit and a glowing Bluetooth headset that never leaves his ear',
    'Custom carbon-fiber ski vest over a crisp white shirt, accessorized with a rolled-up zoning blueprint',
    'Mirror-polished dress shoes, cashmere trench, and tinted indoor sunglasses worn during town hall meetings',
    'Power-shoulders charcoal overcoat paired with leather driving gloves he refuses to remove while holding cider',
    'Sleek matte-black puffer armor emblazoned with his private equity firm\'s minimalist triangle logo',
    'Razor-creased bespoke suit and a titanium briefcase handcuffed metaphorically to his Q4 bonus',
  ],
};

const FIANCE_TALENT_BY_BAND: Record<FianceBand, string[]> = {
  mild: [
    'Can book a solo Aspen ski chalet in ninety seconds flat without mentioning it to his fiancée',
    'Turns every holiday family dinner into a networking pitch for his managing partners',
    'Cancels heartfelt plans via calendar invite with a polite "let\'s circle back in Q1"',
    'Can downgrade any sentimental heirloom into a "tax-deductible donation opportunity"',
    'Remembers every private-club wine vintage while forgetting his fiancée\'s hometown name',
    'Schedules romance in strict 20-minute blocks between airport lounge calls',
  ],
  smug: [
    'Can turn any heartfelt family heirloom into a 42-slide monetization deck in under ten minutes',
    'Delivers unsolicited five-minute TED Talks on "frictionless hospitality" while waiting for pie',
    'Rates every historic landmark on a proprietary 10-point scalability rubric before stepping out of the car',
    'Can convert any casual holiday chat into a LinkedIn thought-leadership post in real time',
    'Identifies the exact square-footage comps of a 19th-century inn just by squinting at the porch',
    'Optimizes gift-giving by sending everyone the exact same smart-mug with his company logo laser-etched on the base',
  ],
  villain: [
    'Can draft an emergency municipal foreclosure notice on his phone before the choir finishes Verse 1',
    'Negotiates hostile land acquisitions on speakerphone while standing directly inside the threatened gazebo',
    'Spreads corporate synergy jargon so dense it visibly dims nearby fairy lights by 30%',
    'Can summon a fleet of glossy black SUVs and a zoning attorney on Christmas Eve with a single text',
    'Calculates the exact parking-garage revenue per square foot of a beloved children\'s sledding hill',
    'Maintains a 100% straight face while proposing to rename Christmas "Winter Liquidity Week™"',
  ],
};

const FIANCE_ANECDOTE_BY_BAND: Record<FianceBand, string[]> = {
  mild: [
    'Once canceled their anniversary trip to join a partner-track ski retreat in Aspen without asking.',
    'Refused to drive through two inches of snow to pick her up because road salt ruins leased paint.',
    'Openly told his country-club friends that her hometown is "quaint for twenty minutes tops."',
    'Re-gifted a hand-knitted scarf from her grandmother to his doorman before New Year\'s.',
    'Spent all of last Christmas Eve on mute during a hedge-fund call while everyone sang carols.',
    'Insisted on choosing their wedding venue solely to impress his senior managing director.',
  ],
  smug: [
    'Once tried to expense a horse-drawn sleigh ride as "seasonal client hospitality" during a routine audit.',
    'Left a three-star review of a 140-year-old covered bridge citing "suboptimal throughput and lack of USB-C."',
    'Asked a local maple-syrup farmer if he had considered pivoting to a direct-to-consumer subscription powder.',
    'Brings his own portable cold-brew concentrate to small-town diners and tips with startup equity flyers.',
    'Once scheduled a 15-minute "alignment sync" to discuss whether they should buy a real or algorithmic Christmas tree.',
    'Unironically refers to mittens as "legacy hand-warming hardware" in front of horrified locals.',
  ],
  villain: [
    'Once tried to copyright the town\'s 1898 caroling melody so he could license it to a luxury mattress brand.',
    'Loudly offered to buy a child\'s winning snowman for "intellectual property arbitrage" on local cable.',
    'Scheduled a demolition crew for 7:00 AM on December 25th because "contractors offer holiday surge discounts."',
    'Once kicked a decorative pinecone out of his path while telling Davos on speakerphone that nostalgia is a market inefficiency.',
    'Attempted to replace the town square\'s historic brass bell with a sponsored smart-speaker jingle.',
    'Brought a laser-measurement drone to a charity wreath auction to calculate condo sightlines.',
  ],
};

const ELDER_WARDROBE_POOL: string[] = [
  'Vintage crimson cardigan, brass spectacles, and a twinkling scarf that smells faintly of peppermint',
  'Hand-knitted Nordic wool cape fastened with an antique brass sleigh-bell clasp',
  'Plum velvet shawl draped over a tweed skirt, complete with an embroidered apron full of secret envelopes',
  'Weathered emerald corduroy blazer, tartan bow tie, and a pocket watch that occasionally runs backward',
  'Patchwork quilt-lined barn coat and bright red mittens clipped to the sleeves since 1987',
  'Heirloom Fair Isle sweater layered under a shearling vest with pockets full of butterscotch candies',
  'Classic burgundy wool overcoat, silver-rimmed reading glasses, and a suspiciously pristine velvet cap',
  'Cozy oatmeal cable-knit poncho accented by a brooch shaped like the town\'s 1898 star topper',
];

const PET_COMPANION_WARDROBE_STANDARD: string[] = [
  'Festive plaid bow tie with a tiny brass jingle bell',
  'Hand-knitted crimson turtleneck sweater with a slightly crooked snowflake pattern',
  'Velvet holly-berry collar that chimes softly whenever two leads stand within three feet',
  'Cozy knitted ear-warmers and a mini pine-green bandana embroidered with their name',
  'Vintage tartan neckerchief borrowed from the town square\'s prize-winning snowman',
  'Tiny shearling-lined winter vest with a pocket that somehow always holds mistletoe',
];

const PET_COMPANION_WARDROBE_FLANNEL: string[] = [
  'Matching buffalo-plaid bandana and miniature knitted ear-warmers',
  'Load-bearing red-and-black flannel jacket with faux-shearling trim and brass snaps',
  'Double-layered lumberjack tartan cape that coordinates suspiciously well with the love interest',
  'Heavyweight heritage plaid harness paired with tiny fleece snow booties',
  'Tailored buffalo-check bow tie and matching flannel saddle-blanket coat',
  'Full Vermont-grade flannel parka with a miniature hood that never stays up',
];

const PET_COMPANION_TALENT_POOL: string[] = [
  'Unerring instinct for stranding two stubborn adults under the nearest sprig of mistletoe',
  'Can untie any shoelace or slip any leash at the exact second a romantic walk needs a detour',
  'Delivers devastatingly expressive head-tilts that instantly dissolve any 78-minute argument',
  'Tracks hidden holiday heirlooms—and fresh cinnamon rolls—from three snowy blocks away',
  'Expertly tangles two separate leashes or scarves to force immediate hand-holding',
  'Senses approaching big-city fiancés from half a mile out and strategically sits on their loafers',
];

const PET_COMPANION_ANECDOTE_POOL: string[] = [
  'Has personally orchestrated four town engagements since 2021 and expects bacon-flavored royalties.',
  'Once stole the mayor\'s ribbon-cutting scissors and refused to return them until two rivals shared a cocoa.',
  'Was briefly named Honorary Deputy Mayor after rescuing a runaway sled full of gingerbread.',
  'Has a permanent reserved stool at the town diner and an open tab for whipped-cream cups.',
  'Once nudged a snowed-in tourist\'s luggage straight into the inn\'s last vacant room and locked the latch.',
  'Refuses to enter any building that plays jazz instead of classic sleigh-bell instrumentals.',
];

const KID_COMPANION_WARDROBE_POOL: string[] = [
  'Oversized pom-pom beanie, bright crimson parka, and mittens clipped to the cuffs with yarn',
  'Festive reindeer-print sweater layered under a plaid vest and a clipboard strapped to their wrist',
  'Hand-knitted rainbow scarf wrapped three times around a puffy snow jacket and bright yellow boots',
  'Miniature newsboy cap, cozy corduroy overalls, and a suspiciously official "Festival Junior Deputy" badge',
  'Sparkly snowflake earmuffs, forest-green wool coat, and pockets permanently stuffed with peppermint sticks',
  'Vintage buffalo-plaid flannel jacket two sizes too big paired with snow pants and a tiny thermos',
];

const KID_COMPANION_TALENT_POOL: string[] = [
  'Delivers blunt, devastatingly accurate relationship observations at full volume in quiet rooms',
  'Runs a fiercely profitable hot-cocoa stand with dynamic holiday surge pricing and zero overhead',
  'Orchestrates "accidental" seating charts that trap two oblivious adults side-by-side at every town event',
  'Knows every secret shortcut, attic hiding spot, and century-old legend in the entire county',
  'Can guilt any cynical adult into volunteering for the town pageant with a single wide-eyed blink',
  'Writes eerily specific letters to Santa that double as legally binding matchmaking blueprints',
];

const KID_COMPANION_ANECDOTE_POOL: string[] = [
  'Has personally orchestrated three town engagements since second grade and charges a flat fee of two cinnamon rolls.',
  'Once sold a big-city executive a $14 cup of cocoa by calling it "artisanal alpine hydration."',
  'Maintains a crayon-drawn corkboard of every single adult in town who "needs to stop being stubborn."',
  'Won the regional snowman-engineering trophy at age six and still critiques everyone else\'s carrot placement.',
  'Once convinced the town council to extend the tree lighting by twenty minutes just so two leads could finish talking.',
  'Keeps an emergency sprig of mistletoe taped to a hockey stick "just in case the adults get shy."',
];

function isKidCompanion(speciesOrRole: string): boolean {
  const isPet = /dog|retriever|corgi|horse|cat|hound|pup|pet|pony|kitten/i.test(
    speciesOrRole
  );
  if (isPet) return false;
  return /kid|child|year-old|niece|nephew|entrepreneur|matchmaker|junior/i.test(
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
  const words = stripped.split(/\s+/).slice(0, 3);
  while (words.length > 1 && /^(?:&|and|of|the)$/i.test(words[words.length - 1])) {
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

  // Fix indefinite articles ("a" -> "an") before vowel-sound job titles like "ER surgeon", "artisan baker", "incognito prince"
  return rendered.replace(
    /\b([Aa])\s+(?=(?:[aeiouAEIOU]|ER\b|heirloom\b))/g,
    '$1n '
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
  const elderFirstLower = extractFirstName(defaultElderName).toLowerCase();
  const eligibleCompanions = tables.names.companionNames.filter(
    (c) => c.name.toLowerCase() !== elderFirstLower
  );
  const companionSeed = pick(
    rng,
    eligibleCompanions.length > 0 ? eligibleCompanions : tables.names.companionNames
  );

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
  const fianceBand: FianceBand =
    fianceTier <= 2 ? 'mild' : fianceTier === 3 ? 'smug' : 'villain';

  const wardrobePool = tables.wardrobeByFlannelDensity[flannelTier];
  const protagonistWardrobe = pick(rng, wardrobePool);
  const loveInterestWardrobe = pick(
    rng,
    LOVE_INTEREST_WARDROBE_BY_FLANNEL[flannelTier]
  );

  const magicalBeat = pick(rng, tables.magicalBeatsByLevel[magicTier]);
  const fianceScheme = pick(rng, tables.fianceSchemesByAwfulness[fianceTier]);
  const misunderstanding = pick(rng, tables.misunderstandings);

  // 5. Roll distinct talents and anecdotes across the ensemble
  const talents = pickManyUnique(rng, tables.secretTalents, 5);
  const anecdotes = pickManyUnique(rng, tables.quirkyAnecdotes, 5);

  // Derive protagonist & love interest archetypes coherently from their selected LeverOption
  const builtProtagonist: CharacterProfile = {
    name: protagonistName,
    role: 'protagonist',
    roleLabel: protagonistOption.label,
    archetype: `${protagonistOption.label} — ${capitalizeFirst(protagonistOption.flavorHint)}`,
    signatureWardrobe: protagonistWardrobe,
    fatalFlaw: pick(rng, tables.fatalFlaws.protagonist),
    secretTalent: talents[0],
    quirkyAnecdote: anecdotes[0],
  };

  const builtLoveInterest: CharacterProfile = {
    name: loveInterestName,
    role: 'love-interest',
    roleLabel: loveInterestOption.label,
    archetype: `${loveInterestOption.label} — ${capitalizeFirst(loveInterestOption.flavorHint)}`,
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
    signatureWardrobe: pick(rng, FIANCE_WARDROBE_BY_BAND[fianceBand]),
    fatalFlaw: pick(rng, tables.fatalFlaws.fiance),
    secretTalent: pick(rng, FIANCE_TALENT_BY_BAND[fianceBand]),
    quirkyAnecdote: pick(rng, FIANCE_ANECDOTE_BY_BAND[fianceBand]),
  };

  const builtElder: CharacterProfile = {
    name: elderName,
    role: 'meddling-elder',
    roleLabel:
      magicTier === 3
        ? 'Suspiciously Omniscient Town Elder'
        : 'Meddling Town Elder',
    archetype: pick(rng, tables.quirkyJobs.elder),
    signatureWardrobe: pick(rng, ELDER_WARDROBE_POOL),
    fatalFlaw: pick(rng, tables.fatalFlaws.elder),
    secretTalent: talents[2] ?? talents[0],
    quirkyAnecdote: anecdotes[2] ?? anecdotes[0],
  };

  const companionIsKid = isKidCompanion(companionSeed.speciesOrRole);
  const companionWardrobePool = companionIsKid
    ? KID_COMPANION_WARDROBE_POOL
    : flannelTier >= 4
      ? PET_COMPANION_WARDROBE_FLANNEL
      : PET_COMPANION_WARDROBE_STANDARD;

  const builtCompanion: CharacterProfile = {
    name: companionName,
    role: 'matchmaking-companion',
    roleLabel: companionSeed.speciesOrRole,
    archetype: `${companionSeed.speciesOrRole} with a 100% romance-interference record`,
    signatureWardrobe: pick(rng, companionWardrobePool),
    fatalFlaw: pick(rng, tables.fatalFlaws.companion),
    secretTalent: pick(
      rng,
      companionIsKid ? KID_COMPANION_TALENT_POOL : PET_COMPANION_TALENT_POOL
    ),
    quirkyAnecdote: pick(
      rng,
      companionIsKid ? KID_COMPANION_ANECDOTE_POOL : PET_COMPANION_ANECDOTE_POOL
    ),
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

  // Prefer crisis-matched title templates when available so titles feel plot-coherent
  const crisisTitlePool = tables.titleTemplatesByCrisis?.[crisisOption.id];
  const selectedTitleTemplate =
    crisisTitlePool && crisisTitlePool.length > 0 && rng() < 0.65
      ? pick(rng, crisisTitlePool)
      : pick(rng, tables.titleTemplates);

  const generatedTitle = renderTitleTemplate(selectedTitleTemplate, {
    town: town.name,
    landmark: town.landmark,
    festivalShort: shortFestivalTitle(festival.name),
    protagonistFirst: extractFirstName(protagonist.name),
  });
  const title = locked?.title?.trim() ? locked.title.trim() : generatedTitle;

  const protagonistWorld = getProtagonistWorld(protagonistOption.id);
  const loveInterestWorld = getLoveInterestWorld(loveInterestOption.id);
  const tagline = renderTaglineTemplate(pick(rng, tables.taglines), {
    town: town.name,
    protagonistJob: protagonistWorld.jobShort,
    loveInterestJob: loveInterestWorld.jobShort,
    landmark: town.landmark,
  });

  const networkBadge =
    tables.networkBadges && tables.networkBadges.length > 0
      ? pick(rng, tables.networkBadges)
      : pack.badgeText;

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
    networkBadge,
    title,
    tagline,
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
