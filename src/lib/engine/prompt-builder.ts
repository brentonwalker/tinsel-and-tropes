import { getPronouns, type ResolvedGender } from './pronouns';
import type { StoryBible } from './seed-engine';

export interface CompiledPrompt {
  system: string;
  prompt: string;
}

const DEFAULT_FLANNEL_LABELS: Record<number, string> = {
  1: '1/5 (City Polish — minimal seasonal wardrobe shift)',
  2: '2/5 (Reluctant Borrowed Accent)',
  3: '3/5 (Balanced Cozy Conversion)',
  4: '4/5 (Heavy Seasonal Signature Wardrobe)',
  5: '5/5 (Peak Load-Bearing Seasonal Couture)',
};

const DEFAULT_MAGIC_LABELS: Record<number, string> = {
  1: '1/3 (Grounded Small-Town Realism)',
  2: '2/3 (Suspiciously Convenient Coincidences)',
  3: '3/3 (Full Unexplained Seasonal Magic)',
};

const DEFAULT_FIANCE_LABELS: Record<number, string> = {
  1: '1/5 (Cold-Hearted Dealbreaker — grounded real-world cruelty)',
  2: '2/5 (Selfish Betrayal — puts ego/status over the protagonist and town)',
  3: '3/5 (Ultimatum Villain — public ultimatum & voicemail breakup)',
  4: '4/5 (Event Saboteur — secret sabotage or bribes)',
  5: '5/5 (Peak Supervillain — outrageous last-minute sabotage)',
};

const DEFAULT_FIANCE_STATUS_BY_LEVEL: Record<number, string> = {
  1: 'COLD-HEARTED DEALBREAKER',
  2: 'SELFISH BETRAYAL',
  3: 'ULTIMATUM VILLAIN',
  4: 'EVENT SABOTEUR',
  5: 'UNREDEEMABLE VILLAIN',
};

function formatGenderPronouns(gender: ResolvedGender): string {
  const pr = getPronouns(gender);
  return `${gender} (${pr.subj}/${pr.obj}/${pr.poss})`;
}

function getFianceMoralityDirective(bible: StoryBible): string {
  const fiance = bible.fiance;
  if (!fiance) return '';

  const level = Math.max(1, Math.min(5, Math.round(bible.levers.fianceAwfulness))) as
    | 1
    | 2
    | 3
    | 4
    | 5;
  const statusLabels =
    bible.pack.seedTables.fianceStatusLabels ?? DEFAULT_FIANCE_STATUS_BY_LEVEL;
  const statusLabel = statusLabels[level] ?? 'ULTIMATUM VILLAIN';
  const motifs = bible.pack.seedTables.seasonalMotifs;
  const examples = bible.pack.promptGuidance.fianceDirectiveExamples;
  const p = getPronouns(bible.protagonistGender);
  const f = getPronouns(bible.fianceGender);

  if (level <= 2) {
    const exampleText =
      examples?.mild ??
      `secretly booking a solo ${motifs.villainEscapeCity} trip, admitting ${f.subj} only wants the engagement for optics, or betraying ${p.poss} family legacy`;
    return `MANDATORY UNREDEEMABLE DEALBREAKER (Fiancé Awfulness ${level}/5 — ${statusLabel}): The protagonist NEVER cheats, and there are NO polite/amicable breakups. ${fiance.name} MUST commit a grounded, believable, unredeemable betrayal (e.g., ${exampleText}) so the protagonist is 100% justified in returning the ring before any finale kiss. ALWAYS populate \`fianceVillainArc\` with \`statusLabel: "${statusLabel}"\` and ultra-crisp 10–18 word beats for \`theCrime\`, \`caughtRedHanded\`, and \`karmicExit\`.`;
  }
  if (level === 3) {
    const exampleText =
      examples?.smug ??
      `deliver a cruel public ultimatum in town and force a breakup when ${p.subj} refuses to abandon the event`;
    return `MANDATORY UNREDEEMABLE DEALBREAKER (Fiancé Awfulness 3/5 — ${statusLabel}): The protagonist NEVER cheats. ${fiance.name} MUST ${exampleText}. Keep \`theCrime\` and \`caughtRedHanded\` distinct (no repeating the voicemail/ultimatum line). ALWAYS populate \`fianceVillainArc\` with \`statusLabel: "${statusLabel}"\` and ultra-crisp 10–18 word beats for \`theCrime\`, \`caughtRedHanded\`, and \`karmicExit\`.`;
  }
  const exampleText =
    examples?.villain ??
    `secretly sabotaging the venue, bribing the judge, or unleashing ${motifs.villainSchemeTag}`;
  return `MANDATORY UNREDEEMABLE DEALBREAKER (Fiancé Awfulness ${level}/5 — ${statusLabel}): The protagonist NEVER cheats. ${fiance.name} MUST commit an unmistakable sabotage or peak supervillain scheme (${exampleText}) exposed before the finale so ${p.subj} hands back the ring on the spot. ALWAYS populate \`fianceVillainArc\` with \`statusLabel: "${statusLabel}"\` and ultra-crisp 10–18 word beats for \`theCrime\`, \`caughtRedHanded\`, and \`karmicExit\`.`;
}

/**
 * Compiles the system and user prompts for the Vercel AI SDK structured output call.
 * 100% SeasonPack-driven: zero hardcoded Christmas labels or motifs.
 */
export function buildTreatmentPrompts(bible: StoryBible): CompiledPrompt {
  const { pack, levers } = bible;
  const satireTier = Math.max(1, Math.min(3, levers.satireLevel)) as 1 | 2 | 3;
  const flannelTier = Math.max(1, Math.min(5, Math.round(levers.flannelDensity))) as
    | 1
    | 2
    | 3
    | 4
    | 5;
  const magicTier = Math.max(1, Math.min(3, Math.round(levers.magicalRealism))) as
    | 1
    | 2
    | 3;
  const level = Math.max(1, Math.min(5, Math.round(levers.fianceAwfulness))) as
    | 1
    | 2
    | 3
    | 4
    | 5;
  const statusLabels =
    pack.seedTables.fianceStatusLabels ?? DEFAULT_FIANCE_STATUS_BY_LEVEL;
  const statusLabel = statusLabels[level] ?? 'ULTIMATUM VILLAIN';
  const motifs = pack.seedTables.seasonalMotifs;
  const sliderDefaults = pack.uiCopy.sliderDefaults;
  const { protagonist, loveInterest, fiance, elder, companion } = bible;
  const p = getPronouns(bible.protagonistGender);

  const flannelLabels =
    pack.promptGuidance.flannelLevelLabels ?? DEFAULT_FLANNEL_LABELS;
  const magicLabels =
    pack.promptGuidance.magicLevelLabels ?? DEFAULT_MAGIC_LABELS;
  const fianceLabels =
    pack.promptGuidance.fianceLevelLabels ?? DEFAULT_FIANCE_LABELS;

  const satireGuardrail =
    satireTier === 1
      ? '- STRICT SATIRE 1 GUARDRAIL: Keep EVERY section (acts, scenes, casting blurb, exec notes, bingo card, cold read) genuinely warm and earnest. ZERO meta-jokes, ZERO fourth-wall breaks, ZERO corporate-synergy parody.'
      : satireTier === 2
        ? '- STRICT SATIRE 2 GUARDRAIL: Balance genuine romance with sharp, affectionate winks at cozy TV-movie conventions.'
        : '- STRICT SATIRE 3 GUARDRAIL: Push comedic escalation, absurd municipal rules, and meta-awareness to the hilt while still landing an earned happily-ever-after.';

  const moralitySection = fiance
    ? [
        '## STRICT MORALITY RULE: UNREDEEMABLE FIANCÉ DEALBREAKER (ALL LEVELS 1–5)',
        '- The protagonist NEVER cheats, and NEVER breaks up with a sweet/polite partner.',
        '- At EVERY Fiancé Awfulness level (1 through 5), the fiancé MUST commit an unmistakable, unredeemable dealbreaker that justifies returning the ring before any finale kiss.',
        `- ALWAYS populate \`fianceVillainArc\` with \`statusLabel: "${statusLabel}"\` and ultra-crisp 10–18 word beats for \`theCrime\`, \`caughtRedHanded\`, and \`karmicExit\` (zero repetition between the 3 beats).`,
        `- ZERO REPETITION: Do NOT repeat the breakup or ring-return across Act II, Minute 78, Act III, and the Climax Scene. Let Act II show rising romance + subtle warning signs; let \`fianceVillainArc\` own the 3-beat dealbreaker & breakup; let Minute 78 focus purely on the overheard spoken misunderstanding between the two leads; and let Act III & Climax focus cleanly on the ${bible.festival.name} save and finale kiss.`,
      ]
    : [
        '## NO FIANCÉ IN THIS STORY',
        '- The protagonist is SINGLE—there is NO big-city fiancé in this movie.',
        '- OMIT `fianceVillainArc` completely (do not populate it) and make ZERO mention of a fiancé, engagement ring, or breakup anywhere in the treatment.',
        '- Let Act II tension come purely from the pull of the protagonist\'s old city life, the central crisis clock, and the slow-burn romance.',
      ];

  const continuityLines = [
    `  * The protagonist's \`secretTalent\` MUST pay off organically to save ${bible.festival.name} in Act III — without repeating the exact same phrasing between Act III and Standout Scene 3.`,
    ...(companion
      ? [
          `  * The matchmaking companion (${companion.name}) MUST actively interfere in Act II or Act III.`,
        ]
      : [
          '  * There is NO matchmaking companion in this movie — NEVER invent a stray dog, pet, or precocious kid anywhere.',
        ]),
    ...(elder
      ? []
      : [
          '  * There is NO meddling elder in this movie — NEVER invent a wise elder or winking town council.',
        ]),
    `  * Weave the Magical Realism beat ("${bible.magicalBeat}") visibly into the plot so Magical Realism ${levers.magicalRealism}/3 feels unmistakable.`,
    '  * The 78-minute misunderstanding MUST be genuinely spoken dialogue by the love interest, overheard by the protagonist, and solvable in 10 seconds.',
    '  * The 10-line Cold Read Script MUST be punchy, read-aloud-ready A/B dialogue tailored to both leads\' actual professions and props.',
    '  * The bingoCard MUST contain exactly 9 tiles (ids "bingo-0" through "bingo-8") where index 4 ("bingo-4") has `isFreeSpace: true`.',
  ];

  const system = [
    pack.promptGuidance.systemVoice,
    '',
    '## TONE CALIBRATION',
    pack.promptGuidance.toneBySatireLevel[satireTier],
    satireGuardrail,
    '',
    '## GENDER & PRONOUN CONSISTENCY (MANDATORY)',
    `- Protagonist (${protagonist.name}): ${formatGenderPronouns(bible.protagonistGender)}`,
    `- Love Interest (${loveInterest.name}): ${formatGenderPronouns(bible.loveInterestGender)}`,
    ...(fiance
      ? [
          `- Big-City Fiancé (${fiance.name}): ${formatGenderPronouns(bible.fianceGender)}`,
        ]
      : []),
    '- Use exact matching pronouns across EVERY field (logline, acts, standout scenes, character profiles, cold read directions & dialogue, exec notes, and bingo card). Zero pronoun mismatches.',
    '',
    ...moralitySection,
    '',
    '## HARD RULES & PARTY-GAME WORD BUDGETS',
    `- NEVER use any banned cliché town names: ${pack.promptGuidance.bannedCliches.join(', ')}.`,
    `- Keep the rating strictly "TV-G" and the networkBadge "${bible.networkBadge}".`,
    `- Return EXACTLY the ${bible.characters.length} active characters listed in the Story Bible in exact order and roles—do NOT invent omitted roles.`,
    '- Every word on screen is expensive—hit these exact readability budgets:',
    '  * `logline`: 22–34 words (1 punchy, vivid sentence — NO run-ons).',
    '  * `acts.act1`, `acts.act2`, `acts.act3`: 22–36 words each (2 crisp sentences max).',
    `  * \`acts.misunderstanding78Min\`: 26–40 words (Sentence 1: spoken quote overheard from the love interest + ${p.poss} dramatic exit. Sentence 2: the 1-line innocent truth).`,
    '  * `standoutScenes[].description`: 24–38 words each (vivid, visual, zero bloated clauses).',
    ...(fiance
      ? [
          '  * `fianceVillainArc` fields (`theCrime`, `caughtRedHanded`, `karmicExit`): 10–18 words each.',
        ]
      : []),
    '- Maintain razor-sharp continuity across the entire treatment:',
    ...continuityLines,
    `- Weave in visual motifs naturally: ${pack.promptGuidance.visualMotifs.join('; ')}.`,
  ].join('\n');

  const lockedLines: string[] = [];
  if (levers.lockedFields?.title) {
    lockedLines.push(`- LOCKED TITLE (use verbatim): "${levers.lockedFields.title}"`);
  }
  if (levers.lockedFields?.crisis) {
    lockedLines.push(
      `- LOCKED CRISIS (use as central plot stakes): "${levers.lockedFields.crisis}"`
    );
  }
  if (levers.lockedFields?.protagonist) {
    lockedLines.push(
      `- LOCKED PROTAGONIST PROFILE (preserve all fields verbatim in characters[0]): ${JSON.stringify(levers.lockedFields.protagonist)}`
    );
  }
  if (levers.lockedFields?.loveInterest) {
    lockedLines.push(
      `- LOCKED LOVE INTEREST PROFILE (preserve all fields verbatim in characters[1]): ${JSON.stringify(levers.lockedFields.loveInterest)}`
    );
  }

  const familyCastLines: string[] = [];
  if (levers.familyCast?.protagonistName) {
    familyCastLines.push(
      `- Protagonist MUST be named: ${levers.familyCast.protagonistName}`
    );
  }
  if (levers.familyCast?.loveInterestName) {
    familyCastLines.push(
      `- Love Interest MUST be named: ${levers.familyCast.loveInterestName}`
    );
  }
  if (fiance && levers.familyCast?.fianceName) {
    familyCastLines.push(
      `- Big-City Fiancé MUST be named: ${levers.familyCast.fianceName}`
    );
  }
  if (elder && levers.familyCast?.meddlingElderName) {
    familyCastLines.push(
      `- Meddling Elder MUST be named: ${levers.familyCast.meddlingElderName}`
    );
  }
  if (companion && levers.familyCast?.petOrKidName) {
    familyCastLines.push(
      `- Matchmaking Companion MUST be named: ${levers.familyCast.petOrKidName}`
    );
  }

  const ensembleLines: string[] = bible.characters.map((char, idx) => {
    const num = idx + 1;
    if (char.role === 'protagonist') {
      return `${num}. [protagonist] ${char.name} (${char.roleLabel}; ${formatGenderPronouns(bible.protagonistGender)}) — Archetype: ${char.archetype} | Wardrobe: ${char.signatureWardrobe} | Flaw: ${char.fatalFlaw} | Secret Talent: ${char.secretTalent}`;
    }
    if (char.role === 'love-interest') {
      return `${num}. [love-interest] ${char.name} (${char.roleLabel}; ${formatGenderPronouns(bible.loveInterestGender)}) — Archetype: ${char.archetype} | Wardrobe: ${char.signatureWardrobe} | Flaw: ${char.fatalFlaw} | Secret Talent: ${char.secretTalent}`;
    }
    if (char.role === 'big-city-fiance') {
      return `${num}. [big-city-fiance] ${char.name} (${char.roleLabel}; ${formatGenderPronouns(bible.fianceGender)}) — Archetype: ${char.archetype} | Flaw: ${char.fatalFlaw}`;
    }
    return `${num}. [${char.role}] ${char.name} (${char.roleLabel}) — Archetype: ${char.archetype} | Flaw: ${char.fatalFlaw}`;
  });

  const fianceBibleLines = fiance
    ? [
        `- ${sliderDefaults.fiance.label}: ${fianceLabels[level] ?? levers.fianceAwfulness} — Dealbreaker: ${bible.fianceScheme ?? ''}`,
        `- ${getFianceMoralityDirective(bible)}`,
      ]
    : [
        '- Fiancé Status: NONE (protagonist is single; omit `fianceVillainArc` and do not mention any fiancé).',
      ];

  const promptSections = [
    `Generate a complete, cohesive "${pack.name}" (${motifs.seasonAdjective}) TV-movie pitch treatment using the canonical Story Bible below.`,
    '',
    '## CANON STORY BIBLE',
    `- Suggested Title: ${bible.title}`,
    `- Runtime: ${bible.runtime}`,
    `- Town: ${bible.town.name}, ${bible.town.stateOrRegion}`,
    `- Town Motto: "${bible.town.motto}"`,
    `- Town Landmark: ${bible.town.landmark}`,
    `- Central Event: ${bible.festival.name} (signature activity: ${bible.festival.signatureActivity}; climax tradition: ${bible.festival.highStakesTradition}; deadline: ${motifs.deadline})`,
    `- Central Crisis: ${bible.crisisSummary}`,
    `- ${sliderDefaults.flannel.label}: ${flannelLabels[flannelTier] ?? levers.flannelDensity}`,
    `- ${sliderDefaults.magic.label}: ${magicLabels[magicTier] ?? levers.magicalRealism} — Beat: ${bible.magicalBeat}`,
    ...fianceBibleLines,
    `- 78-Minute Misunderstanding Seed: ${bible.misunderstanding.setup} Overheard: ${bible.misunderstanding.overheardFragment} Truth: ${bible.misunderstanding.innocentTruth}`,
    '',
    `## ${bible.characters.length}-CHARACTER ACTIVE ENSEMBLE (keep exact order and roles; do not add omitted roles)`,
    ...ensembleLines,
  ];

  if (familyCastLines.length > 0) {
    promptSections.push(
      '',
      '## FAMILY CASTING OVERRIDES (MANDATORY)',
      ...familyCastLines
    );
  }

  if (lockedLines.length > 0) {
    promptSections.push('', '## LOCKED CANON (DO NOT MODIFY)', ...lockedLines);
  }

  promptSections.push(
    '',
    '## OUTPUT REQUIREMENTS',
    '- Keep `logline` to 22–34 words (1 punchy sentence).',
    '- Keep `acts.act1`, `acts.act2`, and `acts.act3` to 22–36 words each (2 crisp sentences max), and `acts.misunderstanding78Min` to 26–40 words.',
    ...(fiance
      ? [
          `- ALWAYS populate \`fianceVillainArc\` with \`statusLabel: "${statusLabel}"\` and 10–18 word beats for \`theCrime\`, \`caughtRedHanded\`, and \`karmicExit\`.`,
        ]
      : [
          '- OMIT `fianceVillainArc` (there is no fiancé in this treatment).',
        ]),
    `- Return exactly ${bible.characters.length} characters in \`characters\` matching the active ensemble above.`,
    '- Write 3 standoutScenes labeled "The Meet-Cute", "The Montage", and "The Festival Climax" (24–38 words per description).',
    '- Write a 10-line coldReadScript between roleA (protagonist) and roleB (love interest) that uses ALL CAPS screenplay sluglines and references the town, event, and wardrobe.',
    '- Write 3 funny 1-line network execNotes tailored to the satire level.',
    '- Produce a 9-square bingoCard (bingo-0..bingo-8) tailored to this movie and satire level, with bingo-4 as the Free Space (`isFreeSpace: true`).'
  );

  return {
    system,
    prompt: promptSections.join('\n'),
  };
}
