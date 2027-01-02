import type { SeasonPackId } from '../schemas';

export type AmbientEffect = 'snow' | 'leaves' | 'petals' | 'fireflies' | 'none';

export type FianceBand = 'mild' | 'smug' | 'villain';

export interface SeasonThemeTokens {
  '--bg-canvas': string;
  '--bg-surface': string;
  '--bg-card': string;
  '--text-primary': string;
  '--text-muted': string;
  '--accent-primary': string;
  '--accent-secondary': string;
  '--accent-gold': string;
  '--border-subtle': string;
  '--card-glow': string;
}

export interface LeverOption {
  id: string;
  label: string;
  shortTag: string;
  description: string;
  /** Used by the Seed Engine to ground jobs/wardrobes/deadlines */
  flavorHint: string;
}

export interface ProtagonistWorld {
  prop: string;
  oldLife: string;
  pivot: string;
  jobShort: string;
}

export interface LoveInterestWorld {
  hangout: string;
  craftProp: string;
  jobShort: string;
  /** True for baking/chef/kitchen archetypes so culinary montage imagery matches */
  isCulinary?: boolean;
}

export interface SeasonArchetypeWorlds {
  protagonist: Record<string, ProtagonistWorld>;
  loveInterest: Record<string, LoveInterestWorld>;
  defaultProtagonist?: ProtagonistWorld;
  defaultLoveInterest?: LoveInterestWorld;
}

export interface FestivalSeed {
  name: string;
  signatureActivity: string;
  highStakesTradition: string;
}

export interface TownSeed {
  name: string;
  stateOrRegion: string;
  motto: string;
  landmark: string;
}

export interface MisunderstandingSeed {
  setup: string;
  /** MUST be spoken dialogue by the love interest, solvable in 10 seconds */
  overheardFragment: string;
  innocentTruth: string;
}

export interface ColdReadTemplate {
  id: string;
  sceneTitle: string;
  settingTemplate: string;
  /** Optional cast-presence guards; engine also inspects {{fiance}}/{{elder}}/{{companion}} tokens */
  requiresFiance?: boolean;
  requiresElder?: boolean;
  requiresCompanion?: boolean;
  /**
   * Tokens supported:
   * {{protagonist}}, {{loveInterest}}, {{town}}, {{festival}},
   * {{fiance}}, {{elder}}, {{companion}}, {{wardrobe}}, {{landmark}},
   * {{pJob}}, {{pProp}}, {{pOldLife}}, {{lJob}}, {{lHangout}}, {{lProp}},
   * plus pronoun tokens ({{pSubj}}, {{lPoss}}, {{fObj}}, etc.)
   */
  lines: Array<{
    speaker: 'A' | 'B';
    direction?: string;
    cozy: string;     // satireLevel 1
    winking: string;  // satireLevel 2
    unhinged: string; // satireLevel 3
  }>;
}

export interface CompanionPool {
  wardrobeStandard: string[];
  wardrobeMax?: string[];
  talents: string[];
  anecdotes: string[];
}

export interface SeasonMotifs {
  seasonAdjective: string;
  deadline: string;
  deadlineCaps: string;
  cozyDrink: string;
  cozyDrinkShort: string;
  cozyDrinkAlt: string;
  weatherNoun: string;
  weatherEvent: string;
  weatherHazard: string;
  weatherTrap: string;
  weatherVehicle: string;
  decorNoun: string;
  decorPlural: string;
  romanticProp: string;
  musicCue: string;
  finaleKissSetting: string;
  magicKissMid: string;
  magicKissHigh: string;
  magicAct1Mid: string;
  magicAct1HighNoElder: string;
  wardrobeStyleLow: string;
  wardrobeStyleMid: string;
  wardrobeStyleHigh: string;
  wardrobeEnlightenment: string;
  loveInterestCue: string;
  villainEscapeCity: string;
  villainSchemeTag: string;
  townEventBackdrop: string;
  culinaryCrisisIds?: string[];
  culinaryArchetypeIds?: string[];
}

export interface SliderNuanceRule {
  /** Rule triggers when any active protagonist, loveInterest, or crisis ID matches */
  matchIds: string[];
  label: string;
  leftLabel: string;
  rightLabel: string;
  tiers: Record<number, string>;
  hints: Record<number, string>;
}

export interface SliderNuanceGroup {
  rules: SliderNuanceRule[];
  defaultNuance: Omit<SliderNuanceRule, 'matchIds'>;
}

export interface SeasonNuanceConfig {
  flannel: SliderNuanceGroup;
  magic: SliderNuanceGroup;
  fiance: SliderNuanceGroup;
}

export interface SeasonUiCopy {
  premiereRibbon: string;
  mixerHeading: string;
  ctaVariants: string[];
  act2Subtitle: string;
  act3Subtitle: string;
  execTeamLabel: string;
  execSubtitle: string;
  bingoTitle: string;
  couchPassVoteLabel: string;
  couchGenreTag: string;
  sliderDefaults: {
    flannel: { label: string; leftLabel: string; rightLabel: string };
    magic: { label: string; leftLabel: string; rightLabel: string };
    fiance: { label: string; leftLabel: string; rightLabel: string };
  };
}

export interface SeasonSeedTables {
  towns: TownSeed[];
  festivals: FestivalSeed[];
  titleTemplates: string[];
  /** Optional crisis-matched title templates keyed by crisis option id */
  titleTemplatesByCrisis?: Record<string, string[]>;
  /** Optional pool of network presentation badges; falls back to pack.badgeText */
  networkBadges?: string[];
  taglines: string[];
  /** Optional satire-calibrated taglines (1 = cozy, 2 = winking, 3 = unhinged) */
  taglinesBySatire?: Record<1 | 2 | 3, string[]>;
  castingBlurbs: string[];
  /** Optional satire-calibrated casting blurbs */
  castingBlurbsBySatire?: Record<1 | 2 | 3, string[]>;
  runtimes: string[];

  names: {
    protagonistFirst: string[];
    loveInterestFirst: string[];
    fianceFirst: string[];
    femaleFianceFirst?: string[];
    elderNames: string[];
    companionNames: Array<{ name: string; speciesOrRole: string }>;
    lastNames: string[];
  };

  quirkyJobs: {
    protagonist: string[];
    loveInterest: string[];
    fiance: string[];
    elder: string[];
  };

  /** Indexed 1..5 to match flannelDensity lever (protagonist) */
  wardrobeByFlannelDensity: Record<1 | 2 | 3 | 4 | 5, string[]>;
  /** Indexed 1..5 to match flannelDensity lever (love interest) */
  loveInterestWardrobeByLevel: Record<1 | 2 | 3 | 4 | 5, string[]>;
  /** Indexed by fiance band ('mild' | 'smug' | 'villain') */
  fianceWardrobeByBand: Record<FianceBand, string[]>;
  fianceTalentByBand: Record<FianceBand, string[]>;
  fianceAnecdoteByBand: Record<FianceBand, string[]>;
  fianceStatusLabels?: Record<1 | 2 | 3 | 4 | 5, string>;
  /** Optional pack-specific exposure & exit pools (5+ per level recommended) */
  fianceExposuresByLevel?: Record<1 | 2 | 3 | 4 | 5, string[]>;
  fianceExitsByLevel?: Record<1 | 2 | 3 | 4 | 5, string[]>;

  elderWardrobePool: string[];
  petCompanionPools: CompanionPool;
  kidCompanionPools: CompanionPool;

  /** Indexed 1..3 to match magicalRealism lever */
  magicalBeatsByLevel: Record<1 | 2 | 3, string[]>;
  /** Indexed 1..5 to match fianceAwfulness lever */
  fianceSchemesByAwfulness: Record<1 | 2 | 3 | 4 | 5, string[]>;

  fatalFlaws: {
    protagonist: string[];
    loveInterest: string[];
    fiance: string[];
    elder: string[];
    companion: string[];
  };

  secretTalents: string[];
  quirkyAnecdotes: string[];
  misunderstandings: MisunderstandingSeed[];

  /** Indexed 1..3 to match satireLevel */
  execNotesBySatire: Record<1 | 2 | 3, string[]>;

  /** Pool of 16+ tropes; engine picks 8 + 1 free space at index 4 (3x3) */
  bingoTropes: string[];
  /** Optional satire-calibrated bingo pools so Cozy mode stays 100% earnest */
  bingoTropesBySatire?: Record<1 | 2 | 3, string[]>;
  freeSpaceLabel: string;

  coldReadTemplates: ColdReadTemplate[];

  /** Pack-specific seasonal vocabulary & motifs for the core engine */
  seasonalMotifs: SeasonMotifs;
  /** Pack-specific slider nuance rules for trope-nuance.ts */
  nuanceMap?: SeasonNuanceConfig;
}

export interface SeasonPromptGuidance {
  systemVoice: string;
  toneBySatireLevel: Record<1 | 2 | 3, string>;
  /** Hard-banned clichés so the LLM never falls back to generic defaults */
  bannedCliches: string[];
  visualMotifs: string[];
  /** Optional pack-specific slider labels for AI prompt compilation */
  flannelLevelLabels?: Record<1 | 2 | 3 | 4 | 5, string>;
  magicLevelLabels?: Record<1 | 2 | 3, string>;
  fianceLevelLabels?: Record<1 | 2 | 3 | 4 | 5, string>;
  fianceDirectiveExamples?: {
    mild: string;
    smug: string;
    villain: string;
  };
}

export interface SeasonPack {
  id: SeasonPackId;
  name: string;
  subtitle: string;
  badgeText: string;
  /** False for v2 packs so the UI renders them as "Coming Soon" previews */
  available: boolean;
  previewTeaser?: string;
  theme: SeasonThemeTokens;
  ambientEffect: AmbientEffect;
  ambientLabel: string;
  seedPrefixes: string[];
  uiCopy: SeasonUiCopy;
  archetypeWorlds: SeasonArchetypeWorlds;
  levers: {
    protagonistArchetypes: LeverOption[];
    loveInterestArchetypes: LeverOption[];
    crises: LeverOption[];
  };
  seedTables: SeasonSeedTables;
  promptGuidance: SeasonPromptGuidance;
}
