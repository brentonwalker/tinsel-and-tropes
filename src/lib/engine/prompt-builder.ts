import type { StoryBible } from './seed-engine';

export interface CompiledPrompt {
  system: string;
  prompt: string;
}

const FLANNEL_LABELS: Record<number, string> = {
  1: '1/5 (Cashmere Blazer Only — minimal plaid)',
  2: '2/5 (Reluctant Borrowed Scarf)',
  3: '3/5 (Balanced Wool Coat & Flannel)',
  4: '4/5 (Heavy Lumberjack Buffalo Plaid)',
  5: '5/5 (Structural, Load-Bearing Triple-Layer Tartan)',
};

const MAGIC_LABELS: Record<number, string> = {
  1: '1/3 (Grounded Small-Town Realism)',
  2: '2/3 (Suspiciously Convenient Snowflakes & Clocks)',
  3: '3/3 (Unexplained Santa / Time-Rewinding Holiday Magic)',
};

const FIANCE_LABELS: Record<number, string> = {
  1: '1/5 (Polite & Mutually Incompatible)',
  2: '2/5 (Mildly Dismissive & Over-Scheduled)',
  3: '3/5 (Condescending Corporate Pivoter)',
  4: '4/5 (Actively Sabotaging the Town)',
  5: '5/5 (Full Christmas-Eve Bulldozer Villain)',
};

/**
 * Compiles the system and user prompts for the Vercel AI SDK structured output call.
 * Enforces anti-cliché rules, familyCast names, and LOCKED CANON verbatim preservation.
 */
export function buildTreatmentPrompts(bible: StoryBible): CompiledPrompt {
  const { pack, levers } = bible;
  const satireTier = Math.max(1, Math.min(3, levers.satireLevel)) as 1 | 2 | 3;
  const [protagonist, loveInterest, fiance, elder, companion] = bible.characters;

  const system = [
    pack.promptGuidance.systemVoice,
    '',
    '## TONE CALIBRATION',
    pack.promptGuidance.toneBySatireLevel[satireTier],
    '',
    '## HARD RULES',
    `- NEVER use any banned cliché town names: ${pack.promptGuidance.bannedCliches.join(', ')}.`,
    `- Keep the rating strictly "TV-G" and the networkBadge "${pack.badgeText}".`,
    '- Maintain razor-sharp continuity across the entire treatment:',
    '  * The protagonist\'s `secretTalent` MUST pay off to save the festival in Act III.',
    '  * The matchmaking companion MUST actively interfere in Act II or Act III.',
    '  * The 78-minute misunderstanding MUST feel hilariously solvable in 10 seconds.',
    '  * The 10-line Cold Read Script MUST be punchy, alternating A/B dialogue built to be read aloud at a family table.',
    '  * The bingoCard MUST contain exactly 9 tiles (ids "bingo-0" through "bingo-8") where index 4 ("bingo-4") has `isFreeSpace: true`.',
    `- Weave in visual motifs naturally: ${pack.promptGuidance.visualMotifs.join('; ')}.`,
  ].join('\n');

  const lockedLines: string[] = [];
  if (levers.lockedFields?.title) {
    lockedLines.push(`- LOCKED TITLE (use verbatim): "${levers.lockedFields.title}"`);
  }
  if (levers.lockedFields?.crisis) {
    lockedLines.push(`- LOCKED CRISIS (use as central plot stakes): "${levers.lockedFields.crisis}"`);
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
    familyCastLines.push(`- Protagonist MUST be named: ${levers.familyCast.protagonistName}`);
  }
  if (levers.familyCast?.loveInterestName) {
    familyCastLines.push(`- Love Interest MUST be named: ${levers.familyCast.loveInterestName}`);
  }
  if (levers.familyCast?.fianceName) {
    familyCastLines.push(`- Big-City Fiancé MUST be named: ${levers.familyCast.fianceName}`);
  }
  if (levers.familyCast?.meddlingElderName) {
    familyCastLines.push(`- Meddling Elder MUST be named: ${levers.familyCast.meddlingElderName}`);
  }
  if (levers.familyCast?.petOrKidName) {
    familyCastLines.push(`- Matchmaking Companion MUST be named: ${levers.familyCast.petOrKidName}`);
  }

  const promptSections = [
    `Generate a complete, cohesive "${pack.name}" TV-movie pitch treatment using the canonical Story Bible below.`,
    '',
    '## CANON STORY BIBLE',
    `- Suggested Title: ${bible.title}`,
    `- Runtime: ${bible.runtime}`,
    `- Town: ${bible.town.name}, ${bible.town.stateOrRegion}`,
    `- Town Motto: "${bible.town.motto}"`,
    `- Town Landmark: ${bible.town.landmark}`,
    `- Central Festival: ${bible.festival.name} (signature activity: ${bible.festival.signatureActivity}; climax tradition: ${bible.festival.highStakesTradition})`,
    `- Central Crisis: ${bible.crisisSummary}`,
    `- Flannel Density: ${FLANNEL_LABELS[levers.flannelDensity] ?? levers.flannelDensity}`,
    `- Magical Realism: ${MAGIC_LABELS[levers.magicalRealism] ?? levers.magicalRealism} — Beat: ${bible.magicalBeat}`,
    `- Fiancé Awfulness: ${FIANCE_LABELS[levers.fianceAwfulness] ?? levers.fianceAwfulness} — Scheme: ${bible.fianceScheme}`,
    `- 78-Minute Misunderstanding Seed: ${bible.misunderstanding.setup} Overheard: ${bible.misunderstanding.overheardFragment} Truth: ${bible.misunderstanding.innocentTruth}`,
    '',
    '## 5-CHARACTER ENSEMBLE (keep exact order and roles)',
    `1. [protagonist] ${protagonist.name} (${protagonist.roleLabel}) — Archetype: ${protagonist.archetype} | Wardrobe: ${protagonist.signatureWardrobe} | Flaw: ${protagonist.fatalFlaw} | Secret Talent: ${protagonist.secretTalent}`,
    `2. [love-interest] ${loveInterest.name} (${loveInterest.roleLabel}) — Archetype: ${loveInterest.archetype} | Wardrobe: ${loveInterest.signatureWardrobe} | Flaw: ${loveInterest.fatalFlaw} | Secret Talent: ${loveInterest.secretTalent}`,
    `3. [big-city-fiance] ${fiance.name} (${fiance.roleLabel}) — Archetype: ${fiance.archetype} | Flaw: ${fiance.fatalFlaw}`,
    `4. [meddling-elder] ${elder.name} (${elder.roleLabel}) — Archetype: ${elder.archetype} | Flaw: ${elder.fatalFlaw}`,
    `5. [matchmaking-companion] ${companion.name} (${companion.roleLabel}) — Archetype: ${companion.archetype} | Flaw: ${companion.fatalFlaw}`,
  ];

  if (familyCastLines.length > 0) {
    promptSections.push('', '## FAMILY CASTING OVERRIDES (MANDATORY)', ...familyCastLines);
  }

  if (lockedLines.length > 0) {
    promptSections.push('', '## LOCKED CANON (DO NOT MODIFY)', ...lockedLines);
  }

  promptSections.push(
    '',
    '## OUTPUT REQUIREMENTS',
    '- Write 3 standoutScenes labeled "The Meet-Cute", "The Montage", and "The Festival Climax".',
    '- Write a 10-line coldReadScript between roleA (protagonist) and roleB (love interest) that references the town, festival, and wardrobe.',
    '- Write 3 funny network execNotes tailored to the satire level.',
    '- Produce a 9-square bingoCard (bingo-0..bingo-8) tailored to this movie, with bingo-4 as the Free Space (`isFreeSpace: true`).'
  );

  return {
    system,
    prompt: promptSections.join('\n'),
  };
}
