import type { SeasonPackId } from '../schemas';

export type AmbientEffect = 'snow' | 'leaves' | 'petals' | 'fireflies' | 'none';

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
  overheardFragment: string;
  innocentTruth: string;
}

export interface ColdReadTemplate {
  id: string;
  sceneTitle: string;
  settingTemplate: string;
  /**
   * Tokens supported:
   * {{protagonist}}, {{loveInterest}}, {{town}}, {{festival}},
   * {{fiance}}, {{elder}}, {{companion}}, {{wardrobe}}, {{landmark}}
   */
  lines: Array<{
    speaker: 'A' | 'B';
    direction?: string;
    cozy: string;     // satireLevel 1
    winking: string;  // satireLevel 2
    unhinged: string; // satireLevel 3
  }>;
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
  castingBlurbs: string[];
  runtimes: string[];

  names: {
    protagonistFirst: string[];
    loveInterestFirst: string[];
    fianceFirst: string[];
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

  /** Indexed 1..5 to match flannelDensity lever */
  wardrobeByFlannelDensity: Record<1 | 2 | 3 | 4 | 5, string[]>;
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
  freeSpaceLabel: string;

  coldReadTemplates: ColdReadTemplate[];
}

export interface SeasonPromptGuidance {
  systemVoice: string;
  toneBySatireLevel: Record<1 | 2 | 3, string>;
  /** Hard-banned clichés so the LLM never falls back to generic defaults */
  bannedCliches: string[];
  visualMotifs: string[];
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
  levers: {
    protagonistArchetypes: LeverOption[];
    loveInterestArchetypes: LeverOption[];
    crises: LeverOption[];
  };
  seedTables: SeasonSeedTables;
  promptGuidance: SeasonPromptGuidance;
}
