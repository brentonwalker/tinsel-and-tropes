import { z } from 'zod';

// ---------------------------------------------------------------------------
// 1. Season Pack Identifiers
// ---------------------------------------------------------------------------

export const SeasonPackIdSchema = z.enum([
  'christmas',
  'autumn-harvest',
  'spring-wedding',
  'summer-coastal',
  'cozy-mystery',
]);
export type SeasonPackId = z.infer<typeof SeasonPackIdSchema>;

// ---------------------------------------------------------------------------
// 2. Character & Lock Schemas
// ---------------------------------------------------------------------------

export const CharacterRoleSchema = z.enum([
  'protagonist',
  'love-interest',
  'big-city-fiance',
  'meddling-elder',
  'matchmaking-companion',
]);
export type CharacterRole = z.infer<typeof CharacterRoleSchema>;

export const CharacterProfileSchema = z.object({
  name: z.string().min(1).describe('Full character name (or pet/kid name)'),
  role: CharacterRoleSchema.describe('Fixed archetype slot in the 5-character ensemble'),
  roleLabel: z
    .string()
    .min(1)
    .describe('Display label, e.g. "Big-City Fiancé" or "Matchmaking Golden Retriever"'),
  archetype: z
    .string()
    .min(1)
    .describe('Specific trope archetype, e.g. "Burned-Out Manhattan Acquisition VP"'),
  signatureWardrobe: z
    .string()
    .min(1)
    .describe('Recurring outfit/coat/scarf scaled to the Flannel Density lever'),
  fatalFlaw: z
    .string()
    .min(1)
    .describe('Comedic or emotional flaw that drives Act 1-2 friction'),
  secretTalent: z
    .string()
    .min(1)
    .describe('Unexpected skill paid off during the Act 3 festival climax'),
  quirkyAnecdote: z
    .string()
    .min(1)
    .describe('One hyper-specific, affectionate backstory detail'),
});
export type CharacterProfile = z.infer<typeof CharacterProfileSchema>;

/**
 * Optional custom names so families/friends can cast themselves or pets
 * into the movie treatment. Blank strings are normalized to undefined.
 */
const optionalName = z
  .string()
  .trim()
  .max(60)
  .transform((v) => (v.length === 0 ? undefined : v))
  .optional();

export const FamilyCastSchema = z.object({
  protagonistName: optionalName,
  loveInterestName: optionalName,
  meddlingElderName: optionalName,
  petOrKidName: optionalName,
  fianceName: optionalName,
});
export type FamilyCast = z.infer<typeof FamilyCastSchema>;

/**
 * Partial locks for Lock & Reroll.
 * Locking `protagonist` or `loveInterest` preserves the full CharacterProfile
 * verbatim so rerolls keep exact continuity (wardrobe, flaw, talent, anecdote).
 */
export const LockedFieldsSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  protagonist: CharacterProfileSchema.optional(),
  loveInterest: CharacterProfileSchema.optional(),
  crisis: z.string().trim().min(1).max(240).optional(),
});
export type LockedFields = z.infer<typeof LockedFieldsSchema>;

// ---------------------------------------------------------------------------
// 3. Input Levers Schema (Request Payload)
// ---------------------------------------------------------------------------

export const MovieLeversSchema = z.object({
  seasonPackId: SeasonPackIdSchema.default('christmas'),
  /** Lever option ID from the active SeasonPack, or 'random' */
  protagonistArchetype: z.string().min(1).default('random'),
  /** Lever option ID from the active SeasonPack, or 'random' */
  loveInterestArchetype: z.string().min(1).default('random'),
  /** Lever option ID from the active SeasonPack, or 'random' */
  crisis: z.string().min(1).default('random'),
  /** 1 = Genuinely Cozy, 2 = Winkingly Self-Aware, 3 = Unhinged Parody */
  satireLevel: z.number().int().min(1).max(3).default(2),
  /** 1 = Cashmere Blazer Only -> 5 = Structural Buffalo Plaid */
  flannelDensity: z.number().int().min(1).max(5).default(3),
  /** 1 = Grounded Realism, 2 = Suspiciously Convenient, 3 = Unexplained Santa / Time Magic */
  magicalRealism: z.number().int().min(1).max(3).default(2),
  /** 1 = Polite & Incompatible -> 5 = Actively Bulldozing the Orphanage */
  fianceAwfulness: z.number().int().min(1).max(5).default(3),
  /** Gender preference for the protagonist */
  protagonistGender: z.enum(['female', 'male', 'random']).default('female'),
  /** Gender preference for the love interest */
  loveInterestGender: z.enum(['male', 'female', 'random']).default('male'),
  /** Whether the protagonist starts the movie with a big-city fiancé */
  hasFiance: z.boolean().default(true),
  /** Whether the town features a meddling elder character */
  hasMeddlingElder: z.boolean().default(true),
  /** Matchmaking companion slot: random (pet or kid), dog, kid, or none */
  companionType: z.enum(['random', 'dog', 'kid', 'none']).default('random'),
  /** Optional custom family/friend names */
  familyCast: FamilyCastSchema.optional(),
  /** Optional partial locks from a previous treatment for Lock & Reroll */
  lockedFields: LockedFieldsSchema.optional(),
  /** Optional deterministic seed string (e.g. "COCOA-4821") for reproducibility */
  seed: z.string().trim().max(64).optional(),
});
export type MovieLevers = z.infer<typeof MovieLeversSchema>;
export type MovieLeversInput = z.input<typeof MovieLeversSchema>;

// ---------------------------------------------------------------------------
// 4. Output Treatment Schemas
// ---------------------------------------------------------------------------

export const ActsSchema = z.object({
  act1: z
    .string()
    .min(1)
    .describe('Act I: Big-city burnout, reluctant arrival, and snow-dusted meet-cute'),
  act2: z
    .string()
    .min(1)
    .describe('Act II: Festival prep montage, cocoa truce, and gradual flannel conversion'),
  misunderstanding78Min: z
    .string()
    .min(1)
    .describe('The Mandatory 78-Minute Overheard Misunderstanding that threatens everything'),
  act3: z
    .string()
    .min(1)
    .describe('Act III: Grand gesture, festival triumph, miraculous snowfall kiss, career pivot'),
});
export type MovieActs = z.infer<typeof ActsSchema>;

export const StandoutSceneSchema = z.object({
  label: z
    .string()
    .min(1)
    .describe('Scene beat label, e.g. "The Meet-Cute", "The Montage", "The Festival Climax"'),
  title: z.string().min(1).describe('Punchy scene title'),
  setting: z.string().min(1).describe('INT./EXT. location and lighting/weather vibe'),
  description: z.string().min(1).describe('2-4 vivid, funny sentences describing the beat'),
  tropeTag: z.string().min(1).describe('Short badge tag, e.g. "Aggressive Cocoa Pour"'),
});
export type StandoutScene = z.infer<typeof StandoutSceneSchema>;

export const ColdReadLineSchema = z.object({
  speaker: z.enum(['A', 'B']).describe('A = roleA, B = roleB'),
  direction: z
    .string()
    .optional()
    .describe('Brief parenthetical stage direction, e.g. "holding an empty coffee cup"'),
  text: z.string().min(1).describe('Spoken dialogue line, built to be read aloud'),
});
export type ColdReadLine = z.infer<typeof ColdReadLineSchema>;

export const ColdReadScriptSchema = z.object({
  sceneTitle: z.string().min(1).describe('Title of the 2-person playable table-read scene'),
  setting: z.string().min(1).describe('Short scene-setting paragraph read by the narrator'),
  roleA: z.string().min(1).describe('Character A name and brief acting cue'),
  roleB: z.string().min(1).describe('Character B name and brief acting cue'),
  lines: z
    .array(ColdReadLineSchema)
    .min(8)
    .max(14)
    .describe('Alternating 2-person dialogue with snappy comic timing'),
});
export type ColdReadScript = z.infer<typeof ColdReadScriptSchema>;

export const BingoSquareSchema = z.object({
  id: z.string().min(1).describe('Unique tile id, e.g. "bingo-0"'),
  text: z.string().min(1).describe('Specific trope tailored to this exact movie'),
  isFreeSpace: z.boolean().optional().describe('True for the center square (index 4) on a 3x3 card'),
});
export type BingoSquare = z.infer<typeof BingoSquareSchema>;

export const FianceVillainArcSchema = z.object({
  statusLabel: z.string().min(1).describe('e.g. "ULTIMATUM FIANCÉ" or "UNREDEEMABLE VILLAIN"'),
  theCrime: z.string().min(1).describe('The exact unredeemable holiday scheme or ultimatum'),
  caughtRedHanded: z.string().min(1).describe('How they get exposed and the engagement ends before any kiss'),
  karmicExit: z.string().min(1).describe('Their petty, unredeemable comeuppance and exit from town'),
});
export type FianceVillainArc = z.infer<typeof FianceVillainArcSchema>;

export const GenerationModeSchema = z.enum(['ai', 'deterministic']);
export type GenerationMode = z.infer<typeof GenerationModeSchema>;

/**
 * Creative payload generated by the LLM (via Vercel AI SDK structured output).
 * Server-owned metadata (id, seasonPackId, seed, generationMode) is merged
 * by the API route so the model cannot hallucinate or corrupt system fields.
 */
export const AiTreatmentPayloadSchema = z.object({
  title: z.string().min(1).describe('Unmistakably Hallmark movie title'),
  tagline: z.string().min(1).describe('Poster tagline, 6-14 words'),
  runtime: z.string().min(1).describe('Exact TV movie runtime, e.g. "1h 24m"'),
  rating: z.literal('TV-G').describe('Always TV-G'),
  networkBadge: z.string().min(1).describe('e.g. "A Countdown to Cozy Original"'),
  castingBlurb: z
    .string()
    .min(1)
    .describe('Affectionate parody casting line describing the two leads'),
  logline: z.string().min(1).describe('1-2 sentence TV-guide pitch logline'),
  townName: z.string().min(1).describe('Distinctive small-town name from the Story Bible'),
  townMotto: z.string().min(1).describe('Charmingly specific town welcome-sign motto'),
  acts: ActsSchema,
  fianceVillainArc: FianceVillainArcSchema.optional(),
  characters: z
    .array(CharacterProfileSchema)
    .min(2)
    .max(5)
    .describe(
      'Active ensemble characters (2-5) in order: protagonist, love-interest, and any active optional roles (big-city-fiance, meddling-elder, matchmaking-companion)'
    ),
  standoutScenes: z
    .array(StandoutSceneSchema)
    .length(3)
    .describe('Exactly 3 signature scenes: Meet-Cute, Montage, Festival Climax'),
  coldReadScript: ColdReadScriptSchema,
  execNotes: z
    .array(z.string().min(1))
    .length(3)
    .describe('3 funny fictional network executive notes'),
  bingoCard: z
    .array(BingoSquareSchema)
    .length(9)
    .describe('Exactly 9 tiles (3x3) tailored to this movie, with center square index 4 having isFreeSpace: true'),
});
export type AiTreatmentPayload = z.infer<typeof AiTreatmentPayloadSchema>;

/**
 * Full canonical MovieTreatment consumed by the UI, URL sharing, and print/export views.
 */
export const MovieTreatmentSchema = AiTreatmentPayloadSchema.extend({
  id: z.string().min(1),
  seasonPackId: SeasonPackIdSchema,
  seed: z.string().min(1),
  generationMode: GenerationModeSchema,
});
export type MovieTreatment = z.infer<typeof MovieTreatmentSchema>;
