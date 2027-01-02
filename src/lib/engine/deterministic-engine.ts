import {
  MovieLeversSchema,
  type ColdReadScript,
  type FianceVillainArc,
  type MovieLevers,
  type MovieLeversInput,
  type MovieTreatment,
  type StandoutScene,
} from '../schemas';
import { getSeasonPack } from '../season-packs';
import {
  getLoveInterestWorld,
  getProtagonistWorld,
} from './archetype-world';
import {
  applyPronounTokens,
  buildPronounTokens,
  getPronouns,
} from './pronouns';
import { createRng, type Rng } from './prng';
import {
  buildStoryBible,
  extractFirstName,
  type StoryBible,
} from './seed-engine';

type SatireTier = 1 | 2 | 3;

function firstName(fullName: string): string {
  return extractFirstName(fullName);
}

function shortElderName(fullName: string): string {
  const cleaned = fullName.replace(/\s*\([^)]*\)\s*/g, '').trim();
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 3 && /^(?:Mayor|Chief|Judge)$/i.test(parts[0])) {
    return `${parts[0]} ${parts[parts.length - 1]}`;
  }
  return cleaned || fullName;
}

function lowerFirst(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
}

function upperFirst(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function trimPeriod(text: string): string {
  return text.trim().replace(/[.!?]+(?=["”']?$)/, '');
}

function stripLeadingThe(text: string): string {
  return text.trim().replace(/^The\s+/i, '');
}

function stripLeadingArticle(text: string): string {
  return text.trim().replace(/^(?:a|an|the)\s+/i, '');
}

function isGerundPhrase(text: string): boolean {
  return /^[a-z]+ing\b/i.test(text.trim());
}

/**
 * Extracts a concise, readable primary garment phrase from a longer
 * signatureWardrobe description so prose stays crisp and under word budgets.
 */
function shortWardrobe(wardrobe: string): string {
  const trimmed = wardrobe.trim();
  const cut = trimmed.split(
    /(?:—|,\s*(?:paired|accented|complete|with)\b|\s+over\s+|\s+paired\s+|\s+accented\s+|\s+transitioning\s+|\s+that\s+|\s+worn\s+|\s+lined\s+|\s+so\s+dense|\s+with\s+(?:an\s+emergency|brass|zero|one|rolled)|\s+and\s+(?:stilettos|dark|patent|leather|snow|knit|bright|tiny|wool|matching|a\s+))/i
  )[0];
  return lowerFirst(trimPeriod(cut || trimmed));
}

/**
 * Prepends "a " or "an " to a singular countable noun phrase when needed,
 * inspecting only the head phrase before prepositions ("over", "with", "in", "under")
 * so mass nouns like "double-layered buffalo plaid over a thermal henley" stay clean.
 */
function withArticle(phrase: string): string {
  const clean = phrase.trim();
  if (!clean) return clean;
  if (/^(?:a|an|the|his|her|their|matching|full-throttle)\s+/i.test(clean)) {
    return clean;
  }
  const headClause =
    clean.split(
      /\s+(?:over|with|in|under|beneath|tucked|paired|lined)\s+/i
    )[0] ?? clean;
  const hasCountableHead =
    /\b(?:coat|overcoat|peacoat|jacket|blazer|sweater|turtleneck|vest|overshirt|shacket|henley|crewneck|thermal|ensemble|fortress|shirt|scarf|knit|parka|cape|poncho|cardigan|suit|hoodie|gilet|bow tie|bandana|beanie|collar|harness|cap|apron|dress|gown|sundress|jumpsuit|hat|sunhat|trench|blouse|tunic|wrap|shawl|loafers|boots|royal|vet|baker|chef|doctor|surgeon|attorney|lawyer|planner|novelist|appraiser|journalist|exec|star|historian|firefighter|medic|woodworker|farmer|owner|rival|florist|vintner|sommelier|architect|photographer|musician|gardener)\b/i.test(
      headClause
    );
  const isMassFabric = /\b(?:plaid|armor|knitwear|flannel|linen|chiffon|tulle|lace|silk|velvet|cashmere|tweed|tartan)\b/i.test(
    headClause
  );
  if (isMassFabric && !hasCountableHead) {
    return clean;
  }
  const needsAn =
    /^(?:[aeiou]|heirloom\b|ER\b)/i.test(clean) &&
    !/^(?:uni|use|eu|one\b)/i.test(clean);
  return `${needsAn ? 'an' : 'a'} ${clean}`;
}

function fixIndefiniteArticles(text: string): string {
  return text.replace(
    /\b([Aa])\s+(?=(?:[aeiouAEIOU]|ER\b|heirloom\b))(?!uni|use|eu|one\b|once\b)/g,
    '$1n '
  );
}

/**
 * Normalizes screenplay sluglines (INT. / EXT. / INT./EXT. up to the first period) to ALL CAPS.
 */
function normalizeSlugline(setting: string): string {
  return setting.replace(
    /^((?:INT\.\/EXT\.|INT\.|EXT\.)\s+[^.]+)\./i,
    (_, slug: string) => `${slug.toUpperCase()}.`
  );
}

/**
 * Joins a protagonist career pivot with a kiss clause without creating double "and ... and".
 */
function joinPivotAndKiss(pivot: string, loveInterestFirst: string): string {
  if (/\band\b/i.test(pivot)) {
    return `${pivot}, then kisses ${loveInterestFirst}`;
  }
  return `${pivot} and kisses ${loveInterestFirst}`;
}

/**
 * Formats a concise clause from bible.magicalBeat so Magic 1/2/3 visibly shapes the plot.
 */
function shortMagicClause(magicalBeat: string): string {
  const clean = lowerFirst(trimPeriod(magicalBeat));
  const words = clean.split(/\s+/);
  if (words.length <= 16) return clean;

  // Prefer the first complete clause before an em-dash, semicolon, colon, or coordinating clause.
  const clauseMatch = clean.match(
    /^(.+?)(?:\s*[—–;:]|\s*,\s+(?:and|but|while|so|until|before|when|which)\b)/
  );
  if (clauseMatch) {
    const candidate = clauseMatch[1].trim().replace(/[,;:—–-]+$/, '');
    const candidateWords = candidate.split(/\s+/);
    if (candidateWords.length >= 4 && candidateWords.length <= 16) {
      return candidate;
    }
  }

  // Fallback: trim cleanly and peel off trailing dangling prepositions/articles/conjunctions.
  const trimmed = words.slice(0, 14);
  const danglingTail =
    /^(?:the|a|an|of|in|on|at|to|for|with|by|from|into|onto|under|beneath|over|through|and|or|but|as|that|who|which|their|his|her|its|every|each)$/i;
  while (trimmed.length > 5 && danglingTail.test(trimmed[trimmed.length - 1].replace(/[,;:—–-]+$/, ''))) {
    trimmed.pop();
  }
  return trimmed.join(' ').replace(/[,;:—–-]+$/, '');
}

/**
 * Safely appends a seasonal magic suffix without duplicating "beneath"/"under" prepositions.
 */
function appendMagicKissSuffix(
  sentence: string,
  magicTier: 1 | 2 | 3,
  midSuffix: string,
  highSuffix: string
): string {
  const raw =
    magicTier === 3 ? highSuffix : magicTier === 2 ? midSuffix : '';
  const suffix = raw.trim();
  if (!suffix) return sentence;

  const alreadyHasBeneath = /\b(?:beneath|under)\b/i.test(sentence);
  const suffixStartsBeneath = /^(?:beneath|under)\b/i.test(suffix);
  if (alreadyHasBeneath && suffixStartsBeneath) {
    const alt = midSuffix.trim();
    if (alt && !/^(?:beneath|under)\b/i.test(alt)) {
      return `${sentence} ${alt}`;
    }
    return sentence;
  }
  return `${sentence} ${suffix}`;
}

/**
 * Returns a natural gerund crisis phrase without mechanical "Label: detail" formatting.
 */
function resolveCrisisPhrase(bible: StoryBible): string {
  const pronounTokens = buildPronounTokens(
    bible.protagonistGender,
    bible.loveInterestGender,
    bible.fianceGender
  );
  const lockedCrisis = bible.levers.lockedFields?.crisis?.trim();
  if (lockedCrisis) {
    const stripped = lockedCrisis.replace(/^[^:]{3,48}:\s+/, '').trim();
    return lowerFirst(
      trimPeriod(applyPronounTokens(stripped || lockedCrisis, pronounTokens))
    );
  }
  return lowerFirst(
    trimPeriod(applyPronounTokens(bible.crisisOption.flavorHint, pronounTokens))
  );
}

function resolvePivot(bible: StoryBible): string {
  const pWorld = getProtagonistWorld(bible.protagonistOption.id, bible.pack);
  const pronounTokens = buildPronounTokens(
    bible.protagonistGender,
    bible.loveInterestGender,
    bible.fianceGender
  );
  return applyPronounTokens(pWorld.pivot, pronounTokens);
}

function interpolateTemplate(
  template: string,
  tokens: Record<string, string>
): string {
  let out = template;
  for (const [key, value] of Object.entries(tokens)) {
    out = out.replaceAll(`{{${key}}}`, value);
  }
  return fixIndefiniteArticles(out);
}

function pickIndex(rng: Rng, count: number): number {
  return Math.floor(rng() * count);
}

function isCulinaryStory(bible: StoryBible): boolean {
  const motifs = bible.pack.seedTables.seasonalMotifs;
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id, bible.pack);
  if (lWorld.isCulinary) return true;
  if (motifs.culinaryCrisisIds?.includes(bible.crisisOption.id)) return true;
  if (motifs.culinaryArchetypeIds?.includes(bible.protagonistOption.id)) return true;
  if (motifs.culinaryArchetypeIds?.includes(bible.loveInterestOption.id)) return true;
  return false;
}

// ---------------------------------------------------------------------------
// Unredeemable Fiancé Dealbreaker Arc (Populated ONLY when bible.fiance exists)
// ---------------------------------------------------------------------------

const DEFAULT_FIANCE_STATUS_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'COLD-HEARTED DEALBREAKER',
  2: 'SELFISH BETRAYAL',
  3: 'ULTIMATUM VILLAIN',
  4: 'EVENT SABOTEUR',
  5: 'UNREDEEMABLE VILLAIN',
};

function clampFianceLevel(value: number): 1 | 2 | 3 | 4 | 5 {
  return Math.max(1, Math.min(5, Math.round(value))) as 1 | 2 | 3 | 4 | 5;
}

function buildAct2WarningBeat(bible: StoryBible, satire: SatireTier): string {
  const protagonist = bible.protagonist;
  const pWorld = getProtagonistWorld(bible.protagonistOption.id, bible.pack);
  const motifs = bible.pack.seedTables.seasonalMotifs;
  const p = getPronouns(bible.protagonistGender);
  const pFirst = firstName(protagonist.name);

  if (!bible.fiance) {
    if (satire === 1) {
      return `Meanwhile, urgent calls from ${p.poss} ${pWorld.oldLife} remind ${pFirst} that Monday is fast approaching.`;
    }
    if (satire === 2) {
      return `Meanwhile, ${pFirst}'s buzzing phone threatens to yank ${p.obj} back to ${p.poss} ${pWorld.oldLife} before ${bible.festival.name}.`;
    }
    return `Meanwhile, corporate HQ floods ${pFirst}'s voicemail demanding ${p.subj} ditch ${bible.town.name} and salvage ${p.poss} ${pWorld.oldLife}.`;
  }

  const fiance = bible.fiance;
  const f = getPronouns(bible.fianceGender);
  const fFirst = firstName(fiance.name);
  const level = clampFianceLevel(bible.levers.fianceAwfulness);

  if (level <= 2) {
    if (satire === 1) {
      return `Meanwhile, ${fFirst}'s frosty calls reveal how little ${f.subj} respects ${pFirst}'s heart.`;
    }
    if (satire === 2) {
      return `Meanwhile, ${fFirst}'s dismissive texts make ${f.poss} true priorities painfully clear to ${pFirst}.`;
    }
    return `Meanwhile, ${fFirst}'s tone-deaf speakerphone calls confirm ${f.subj} values optics over ${pFirst}.`;
  }

  if (level === 3) {
    if (satire === 1) {
      return `Then ${fiance.name} arrives unannounced, treating ${bible.town.name} like an inconvenient detour.`;
    }
    if (satire === 2) {
      return `Right on cue, ${fiance.name} rolls into town criticizing the ${motifs.cozyDrinkAlt} and checking ${f.poss} watch.`;
    }
    return `Enter ${fiance.name} in a leased SUV, loudly pitching a streamlined ${motifs.seasonAdjective} pivot.`;
  }

  if (satire === 1) {
    return `Behind ${pFirst}'s back, ${fiance.name} quietly sets a heartless ${motifs.seasonAdjective} scheme in motion.`;
  }
  if (satire === 2) {
    return `Going full ${motifs.seasonAdjective} villain, ${fiance.name} quietly launches a sabotage plot behind ${pFirst}'s back.`;
  }
  return `Going full ${motifs.deadline} supervillain, ${fiance.name} plots town sabotage while bragging on Bluetooth.`;
}

function buildFianceVillainArc(
  bible: StoryBible,
  rng: Rng
): FianceVillainArc | undefined {
  if (!bible.fiance || !bible.fianceScheme) {
    return undefined;
  }

  const protagonist = bible.protagonist;
  const fiance = bible.fiance;
  const motifs = bible.pack.seedTables.seasonalMotifs;
  const f = getPronouns(bible.fianceGender);
  const pFirst = firstName(protagonist.name);
  const fFirst = firstName(fiance.name);
  const level = clampFianceLevel(bible.levers.fianceAwfulness);
  const scheme = lowerFirst(trimPeriod(bible.fianceScheme));

  const theCrime = `${fiance.name} ${scheme}.`;

  const pronounTokens = buildPronounTokens(
    bible.protagonistGender,
    bible.loveInterestGender,
    bible.fianceGender
  );
  const tokens: Record<string, string> = {
    ...pronounTokens,
    pFirst,
    fFirst,
    fiance: fiance.name,
    town: bible.town.name,
    landmark: bible.town.landmark,
    festival: bible.festival.name,
    escapeCity: motifs.villainEscapeCity,
    vehicle: motifs.weatherVehicle,
    drink: motifs.cozyDrinkShort,
    deadline: motifs.deadline,
  };

  const defaultExposures: Record<1 | 2 | 3 | 4 | 5, string[]> = {
    1: [
      `${pFirst} overhears ${f.poss} cold-hearted betrayal on speakerphone and returns the ring before midnight.`,
      `${f.Poss} callous admission leaks mid-call, prompting ${pFirst} to end the engagement on the spot.`,
      `${pFirst} spots ${f.poss} secret booking confirmation and slides the ring across the counter.`,
      `${f.Poss} dismissive voice note plays aloud in ${bible.town.name}, ending the engagement instantly.`,
      `After catching ${f.poss} smug texts about ${bible.town.name}, ${pFirst} hands back ${f.poss} ring.`,
    ],
    2: [
      `${pFirst} uncovers ${f.poss} selfish betrayal outside ${bible.town.landmark} and returns ${f.poss} ring immediately.`,
      `Caught red-handed betraying ${bible.town.name}, ${f.subj} gets dumped by ${pFirst} before the finale.`,
      `${pFirst} intercepts ${f.poss} secret broker email at ${bible.town.landmark} and calls off the wedding.`,
      `Overheard mocking locals on speakerphone, ${f.subj} loses both the room and ${pFirst}'s ring.`,
      `${pFirst} sees ${f.poss} true colors in front of ${bible.town.name} and walks away cleanly.`,
    ],
    3: [
      `${pFirst} rejects ${f.poss} public ultimatum in front of ${bible.town.name} and hands back ${f.poss} ring.`,
      `Standing tall outside ${bible.town.landmark}, ${pFirst} refuses to fold and ends the engagement cleanly.`,
      `The whole square hears ${f.poss} smug threat, and ${pFirst} drops the ring into ${f.poss} palm.`,
      `${pFirst} chooses ${bible.town.name} over ${f.poss} stopwatch and calmly ends things on the spot.`,
      `Unmoved by ${f.poss} dramatic countdown, ${pFirst} returns the ring to cheers from ${bible.town.name}.`,
    ],
    4: [
      `A hot mic outside ${bible.town.landmark} exposes ${f.poss} sabotage, and ${pFirst} returns ${f.poss} ring.`,
      `${f.Poss} secret sabotage paperwork surfaces in town, prompting ${pFirst} to dump ${f.obj} immediately.`,
      `Local reporters catch ${f.obj} bribing the judge, and ${pFirst} ends the engagement live.`,
      `A leaked speakerphone call blows ${f.poss} plot wide open as ${pFirst} hands back the ring.`,
      `${pFirst} unveils ${f.poss} forged permit outside ${bible.town.landmark} and ends the engagement cold.`,
    ],
    5: [
      `Exposed live on local cable outside ${bible.town.landmark}, ${f.subj} loses the ring on the spot.`,
      `A hot mic broadcasts ${f.poss} ${motifs.deadline} plot, and ${pFirst} hands back ${f.poss} ring.`,
      `Every phone in ${bible.town.name} films ${f.poss} meltdown as ${pFirst} drops the ring and walks.`,
      `Caught mid-monologue by the town PA, ${f.subj} gets dumped by ${pFirst} to thunderous applause.`,
      `${pFirst} pulls the plug on ${f.poss} livestream and hands back the ring in front of town.`,
    ],
  };

  const defaultExits: Record<1 | 2 | 3 | 4 | 5, string[]> = {
    1: [
      `Unapologetic to the end, ${fiance.name} flies solo to ${motifs.villainEscapeCity} complaining about poor cell service.`,
      `${fiance.name} leaves town in silence, furious that ${f.poss} networking dinner was ruined.`,
      `Checking ${f.poss} watch to the last second, ${fiance.name} books an early flight to ${motifs.villainEscapeCity}.`,
      `${fiance.name} departs ${bible.town.name} muttering about wasted weekends and zero valet parking.`,
      `Still glued to ${f.poss} phone, ${fiance.name} speeds toward the airport without looking back.`,
    ],
    2: [
      `Refusing to apologize, ${fiance.name} storms back to ${f.poss} club muttering about small-town sentimentality.`,
      `${fiance.name} speeds out of ${bible.town.name}, ranting on speakerphone about wasted billable hours.`,
      `Furious over losing face, ${fiance.name} departs for ${motifs.villainEscapeCity} blaming the local Wi-Fi.`,
      `${fiance.name} leaves a one-star review of ${bible.town.name} from the highway on-ramp.`,
      `Sulkily boarding a private shuttle, ${fiance.name} insists ${f.subj} dodged a sentimental bullet.`,
    ],
    3: [
      `${fiance.name} peels out in ${f.poss} leased SUV, blaming ${bible.town.name} for lacking valet.`,
      `Fuming and unrepentant, ${fiance.name} stomps back to the city cursing ${motifs.cozyDrinkShort} and metrics.`,
      `${fiance.name} drives off yelling into ${f.poss} Bluetooth about cancelling the caterer.`,
      `Ignoring the cheering crowd, ${fiance.name} speeds away vowing never to leave the city again.`,
      `${fiance.name} storms past the town sign, furiously dictating a petty expense report.`,
    ],
    4: [
      `The municipal ${motifs.weatherVehicle} tows ${fiance.name}'s luxury SUV out of ${bible.town.name} while neighbors cheer.`,
      `${f.Poss} corporate deal implodes live on air as ${fiance.name} flees down the interstate.`,
      `Billed for municipal damages, ${fiance.name} escapes town with ${f.poss} lawyers frantically calling.`,
      `${fiance.name}'s investors pull out mid-drive as the local ${motifs.weatherVehicle} escorts ${f.obj} out.`,
      `Outsmarted by ${bible.town.name}, ${fiance.name} retreats to the city facing a PR disaster.`,
    ],
    5: [
      `${f.Poss} equipment stalls, ${f.poss} app crashes, and the local ${motifs.weatherVehicle} tows ${f.obj} out.`,
      `Humiliated on Channel 4 News, ${fiance.name} flees town clutching ${f.poss} buzzing Bluetooth earpiece.`,
      `Trending nationally for all the wrong reasons, ${fiance.name} escapes ${bible.town.name} in disgrace.`,
      `${f.Poss} scheme collapses live on air while neighbors cheer ${f.poss} towed SUV past the welcome sign.`,
      `Slapped with a town fine and viral mockery, ${fiance.name} flees toward ${motifs.villainEscapeCity} alone.`,
    ],
  };

  const packExposures = bible.pack.seedTables.fianceExposuresByLevel?.[level];
  const packExits = bible.pack.seedTables.fianceExitsByLevel?.[level];
  const exposurePool =
    packExposures && packExposures.length > 0
      ? packExposures
      : defaultExposures[level];
  const exitPool =
    packExits && packExits.length > 0 ? packExits : defaultExits[level];

  const statusLabels =
    bible.pack.seedTables.fianceStatusLabels ?? DEFAULT_FIANCE_STATUS_LABELS;

  return {
    statusLabel: statusLabels[level] ?? DEFAULT_FIANCE_STATUS_LABELS[level],
    theCrime,
    caughtRedHanded: interpolateTemplate(
      exposurePool[pickIndex(rng, exposurePool.length)],
      tokens
    ),
    karmicExit: interpolateTemplate(
      exitPool[pickIndex(rng, exitPool.length)],
      tokens
    ),
  };
}

// ---------------------------------------------------------------------------
// Logline Builders — 6 distinct structures (22–34 words, 1 punchy sentence)
// ---------------------------------------------------------------------------

function buildLogline(
  bible: StoryBible,
  satire: SatireTier,
  rng: Rng
): string {
  const protagonist = bible.protagonist;
  const loveInterest = bible.loveInterest;
  const fiance = bible.fiance;
  const motifs = bible.pack.seedTables.seasonalMotifs;
  const p = getPronouns(bible.protagonistGender);
  const l = getPronouns(bible.loveInterestGender);
  const pWorld = getProtagonistWorld(bible.protagonistOption.id, bible.pack);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id, bible.pack);
  const lFirst = firstName(loveInterest.name);
  const crisis = resolveCrisisPhrase(bible);
  const town = bible.town.name;
  const townFull = `${bible.town.name}, ${bible.town.stateOrRegion}`;
  const level = clampFianceLevel(bible.levers.fianceAwfulness);

  const fianceTag = fiance
    ? level <= 2
      ? `cold-hearted fiancé ${firstName(fiance.name)}`
      : level === 3
        ? `pompous fiancé ${firstName(fiance.name)}`
        : `scheming fiancé ${firstName(fiance.name)}`
    : null;

  switch (pickIndex(rng, 6)) {
    // 0. Reluctant Homecoming
    case 0: {
      if (satire === 1) {
        return `Returning to charming ${townFull}, ${pWorld.jobShort} ${protagonist.name} gets swept up in ${crisis} alongside local ${lWorld.jobShort} ${loveInterest.name}, rethinking ${p.poss} ${pWorld.oldLife}.`;
      }
      if (satire === 2) {
        return fianceTag
          ? `${protagonist.name} planned forty-eight hours in ${town}, yet ${crisis} and ${lWorld.jobShort} ${loveInterest.name}'s endless ${motifs.cozyDrinkShort} derail ${p.poss} ${pWorld.oldLife} and expose ${fianceTag}.`
          : `${protagonist.name} planned forty-eight hours in ${town}, yet ${crisis} and ${lWorld.jobShort} ${loveInterest.name}'s endless ${motifs.cozyDrinkShort} completely derail ${p.poss} ${pWorld.oldLife}.`;
      }
      return fianceTag
        ? `Dragged to ${town} clutching ${p.poss} ${pWorld.prop}, ${protagonist.name} gets roped into ${crisis} while dodging ${fianceTag} and resisting ${lFirst}'s ${motifs.wardrobeStyleHigh} charm.`
        : `Dragged to ${town} clutching ${p.poss} ${pWorld.prop}, ${protagonist.name} gets roped into ${crisis} while dodging dead cell zones and resisting ${lFirst}'s ${motifs.wardrobeStyleHigh} charm.`;
    }

    // 1. Ticking-Clock Crisis Open
    case 1: {
      if (satire === 1) {
        return `With ${motifs.deadline} approaching, ${pWorld.jobShort} ${protagonist.name} teams up with ${lWorld.jobShort} ${loveInterest.name} in ${townFull}, focusing on ${crisis} and discovering love.`;
      }
      if (satire === 2) {
        return fianceTag
          ? `Nothing wrecks ${protagonist.name}'s ${pWorld.oldLife} like ${crisis} in ${town} with zero signal, ${fianceTag}, and patient ${lWorld.jobShort} ${loveInterest.name}.`
          : `Nothing wrecks ${protagonist.name}'s ${pWorld.oldLife} like ${crisis} in ${town} with zero signal, relentless ${motifs.weatherNoun}, and patient ${lWorld.jobShort} ${loveInterest.name}.`;
      }
      return fianceTag
        ? `With ${town} panicking over ${crisis}, ${protagonist.name} has seventy-two hours to outsmart ${fianceTag}, guard ${p.poss} ${pWorld.prop}, and resist ${lFirst}'s charm.`
        : `With ${town} panicking over ${crisis}, ${protagonist.name} has seventy-two hours to survive local charm, guard ${p.poss} ${pWorld.prop}, and resist ${lFirst}'s smile.`;
    }

    // 2. Forced Co-Chairs
    case 2: {
      if (satire === 1) {
        return `Drafted into ${crisis} in ${townFull}, ${protagonist.name} and ${loveInterest.name} clash over every detail until late nights at ${l.poss} ${lWorld.hangout} spark ${motifs.seasonAdjective} magic.`;
      }
      if (satire === 2) {
        return `When ${town} drafts ${pWorld.jobShort} ${protagonist.name} and stubborn ${lWorld.jobShort} ${loveInterest.name} into ${crisis}, ${p.poss} ${pWorld.prop} collides with ${l.poss} small-town charm.`;
      }
      return fianceTag
        ? `Trapped as co-chairs focused on ${crisis}, ${protagonist.name} and ${loveInterest.name} brave meddling locals in ${town} and ${fianceTag}'s allergy to ${motifs.weatherNoun}.`
        : `Trapped as co-chairs focused on ${crisis}, ${protagonist.name} and ${loveInterest.name} brave meddling locals in ${town} and ${p.poss} ruthless ${pWorld.oldLife}.`;
    }

    // 3. Weather Detour
    case 3: {
      if (satire === 1) {
        return `A ${motifs.seasonAdjective} detour strands ${protagonist.name} in charming ${townFull}, where pitching in on ${crisis} beside ${loveInterest.name} makes ${p.obj} question ${p.poss} ${pWorld.oldLife}.`;
      }
      if (satire === 2) {
        return fianceTag
          ? `After a suspicious ${motifs.weatherEvent} traps ${protagonist.name} in ${town} while ${fianceTag} stays away, ${crisis} with ${lWorld.jobShort} ${loveInterest.name} melts ${p.poss} ${pWorld.oldLife}.`
          : `After a suspicious ${motifs.weatherEvent} traps ${protagonist.name} in ${town} with zero cell bars, ${crisis} with ${lWorld.jobShort} ${loveInterest.name} melts ${p.poss} ${pWorld.oldLife}.`;
      }
      return fianceTag
        ? `${upperFirst(motifs.weatherTrap)} strands ${protagonist.name} in ${town}, stuck ${crisis} at ${lFirst}'s ${lWorld.hangout} while ${fianceTag} plots from afar.`
        : `${upperFirst(motifs.weatherTrap)} strands ${protagonist.name} in ${town}, stuck ${crisis} at ${lFirst}'s ${lWorld.hangout} while ${p.poss} ${pWorld.oldLife} unravels.`;
    }

    // 4. Town-Eye View
    case 4: {
      if (satire === 1) {
        return `In ${townFull}, everyone knows ${crisis} takes ${motifs.seasonAdjective} heart—and the whole town quietly roots for ${protagonist.name} and local ${lWorld.jobShort} ${loveInterest.name}.`;
      }
      if (satire === 2) {
        return `The meddling citizens of ${town} have two ${motifs.seasonAdjective} goals: pulling off ${crisis} and matching ${pWorld.jobShort} ${protagonist.name} with charming ${lWorld.jobShort} ${loveInterest.name}.`;
      }
      return `In ${town}, a town with zero traffic and ${motifs.decorPlural}, ${crisis} becomes the locals' excuse to trap ${protagonist.name} with ${loveInterest.name}.`;
    }

    // 5. Secret Agenda
    default: {
      if (satire === 1) {
        return `${protagonist.name} arrives in ${townFull} determined to handle ${crisis} quietly by Monday, never expecting ${lWorld.jobShort} ${loveInterest.name} to thaw ${p.poss} guarded heart.`;
      }
      if (satire === 2) {
        return fianceTag
          ? `Sent to ${town} with ${p.poss} ${pWorld.prop}, ${protagonist.name} focuses on ${crisis} until ${loveInterest.name} wrecks ${p.poss} exit plan and exposes ${fianceTag}.`
          : `Sent to ${town} with ${p.poss} ${pWorld.prop}, ${protagonist.name} focuses on ${crisis} until ${loveInterest.name} completely wrecks ${p.poss} tightly scheduled exit plan.`;
      }
      const townMeddler = bible.elder
        ? 'a possibly magical elder'
        : `suspiciously timed ${motifs.weatherNoun}`;
      return fianceTag
        ? `${protagonist.name} sneaks into ${town} focused on ${crisis}, only to get outmaneuvered by ${townMeddler}, ${lFirst}'s charm, and ${fianceTag}.`
        : `${protagonist.name} sneaks into ${town} focused on ${crisis}, only to get outmaneuvered by ${townMeddler}, ${lFirst}'s charm, and zero Wi-Fi.`;
    }
  }
}

// ---------------------------------------------------------------------------
// Act I Builders — 4 distinct structures (22–36 words, 2 crisp sentences)
// ---------------------------------------------------------------------------

function buildAct1(
  bible: StoryBible,
  satire: SatireTier,
  rng: Rng
): { text: string; usedCompanion: boolean } {
  const protagonist = bible.protagonist;
  const loveInterest = bible.loveInterest;
  const elder = bible.elder;
  const companion = bible.companion;
  const motifs = bible.pack.seedTables.seasonalMotifs;
  const p = getPronouns(bible.protagonistGender);
  const l = getPronouns(bible.loveInterestGender);
  const pWorld = getProtagonistWorld(bible.protagonistOption.id, bible.pack);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id, bible.pack);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const eFirst = elder ? shortElderName(elder.name) : null;
  const crisis = resolveCrisisPhrase(bible);

  const magicTier = Math.max(1, Math.min(3, bible.levers.magicalRealism)) as 1 | 2 | 3;
  const magicTag =
    magicTier === 3
      ? eFirst
        ? ` as ${eFirst} winks knowingly`
        : ` ${motifs.magicAct1HighNoElder}`
      : magicTier === 2
        ? ` ${motifs.magicAct1Mid}`
        : '';

  switch (pickIndex(rng, 4)) {
    // 0. Arrival & Landmark Collision
    case 0: {
      if (satire === 1) {
        return {
          usedCompanion: Boolean(companion),
          text: companion
            ? `${protagonist.name} arrives in ${bible.town.name}, focused on ${crisis} in forty-eight hours. Outside ${bible.town.landmark}, ${companion.name} tumbles ${p.obj} into ${loveInterest.name}'s arms${magicTag}.`
            : `${protagonist.name} arrives in ${bible.town.name}, focused on ${crisis} in forty-eight hours. Outside ${bible.town.landmark}, ${motifs.weatherHazard} tumbles ${p.obj} into ${loveInterest.name}'s arms${magicTag}.`,
        };
      }
      if (satire === 2) {
        return {
          usedCompanion: Boolean(companion),
          text: companion
            ? `${protagonist.name} enters ${bible.town.name} with zero bars, focused on ${crisis} by Friday. At ${bible.town.landmark}, ${companion.name} tangles ${p.obj} straight into ${loveInterest.name}'s arms${magicTag}.`
            : `${protagonist.name} enters ${bible.town.name} with zero bars, focused on ${crisis} by Friday. At ${bible.town.landmark}, rogue ${motifs.decorNoun} tangles ${p.obj} into ${loveInterest.name}'s arms${magicTag}.`,
        };
      }
      return {
        usedCompanion: Boolean(companion),
        text: companion
          ? `${protagonist.name} skids into ${bible.town.name} during ${motifs.weatherTrap}, stuck ${crisis}. Outside ${bible.town.landmark}, ${companion.name} swipes ${p.poss} ${pWorld.prop} and herds ${p.obj} into ${lFirst}${magicTag}.`
          : `${protagonist.name} skids into ${bible.town.name} during ${motifs.weatherTrap}, stuck ${crisis}. Outside ${bible.town.landmark}, a freak gust blows ${p.poss} ${pWorld.prop} straight into ${lFirst}${magicTag}.`,
      };
    }

    // 1. Weather-Trapped First Impression
    case 1: {
      if (satire === 1) {
        return {
          usedCompanion: Boolean(companion),
          text: companion
            ? `A sudden ${motifs.weatherEvent} strands ${protagonist.name} in ${bible.town.name}, swept up in ${crisis}. At ${l.poss} ${lWorld.hangout}, ${loveInterest.name} offers ${motifs.cozyDrinkShort} while ${companion.name} refuses to leave${magicTag}.`
            : `A sudden ${motifs.weatherEvent} strands ${protagonist.name} in ${bible.town.name}, swept up in ${crisis}. At ${l.poss} ${lWorld.hangout}, ${loveInterest.name} offers ${motifs.cozyDrinkShort} while weather seals the road${magicTag}.`,
        };
      }
      if (satire === 2) {
        return {
          usedCompanion: false,
          text: `Stranded in ${bible.town.name} with zero signal while ${crisis}, ${protagonist.name} clashes with local pace. ${loveInterest.name} rescues ${p.obj} with a gentle lecture on slowing down${magicTag}.`,
        };
      }
      const towSaboteur = elder ? elder.name : 'a suspiciously timed detour';
      return {
        usedCompanion: Boolean(companion),
        text: companion
          ? `Before ${pFirst} starts ${crisis}, ${towSaboteur} delays ${bible.town.name}'s lone tow truck. Stranded in city shoes, ${p.subj} collides with ${lFirst} while ${companion.name} steals ${p.poss} keys${magicTag}.`
          : `Before ${pFirst} starts ${crisis}, ${towSaboteur} delays ${bible.town.name}'s lone tow truck. Stranded in city shoes, ${p.subj} collides with ${lFirst} outside the town square${magicTag}.`,
      };
    }

    // 2. Town-Square Spectacle
    case 2: {
      if (satire === 1) {
        return {
          usedCompanion: false,
          text: `${bible.town.landmark} bustles with neighbors focused on ${crisis} when ${protagonist.name} arrives. One stray bundle of ${motifs.decorNoun} leaves ${p.obj} face-to-face with guarded ${lWorld.jobShort} ${loveInterest.name}${magicTag}.`,
        };
      }
      if (satire === 2) {
        return {
          usedCompanion: Boolean(companion),
          text: companion
            ? `${protagonist.name} marches into ${bible.town.name} clutching ${p.poss} ${pWorld.prop}, determined to pull off ${crisis}. Minutes later, ${companion.name} triggers a ${motifs.weatherHazard} collision with ${loveInterest.name}${magicTag}.`
            : `${protagonist.name} marches into ${bible.town.name} clutching ${p.poss} ${pWorld.prop}, determined to pull off ${crisis}. Minutes later, ${motifs.weatherHazard} triggers a slow-motion collision with ${loveInterest.name}${magicTag}.`,
        };
      }
      return {
        usedCompanion: false,
        text: `The second ${protagonist.name} hits ${bible.town.name} focused on ${crisis}, ${p.subj} battles ${motifs.weatherHazard} in city shoes. ${loveInterest.name} catches ${p.obj} one-handed while balancing ${l.poss} ${lWorld.craftProp}${magicTag}.`,
      };
    }

    // 3. Deadline Clash
    default: {
      if (satire === 1) {
        return {
          usedCompanion: false,
          text: `Determined to pull off ${crisis} and return to ${p.poss} ${pWorld.oldLife}, ${protagonist.name} arrives strictly on business. Outside ${bible.town.landmark}, ${loveInterest.name} sparks an instant meet-cute${magicTag}.`,
        };
      }
      if (satire === 2) {
        return {
          usedCompanion: false,
          text: `${protagonist.name} reaches ${bible.town.name} swearing ${crisis} won't steal ${p.poss} weekend. One frosty collision with ${loveInterest.name} at ${bible.town.landmark} wrecks ${p.poss} exit plan${magicTag}.`,
        };
      }
      const booker = eFirst ?? 'the local committee';
      return {
        usedCompanion: Boolean(companion),
        text: companion
          ? `${protagonist.name} storms into ${bible.town.name} focused on ${crisis}, unaware ${booker} booked ${p.obj} all week. When ${companion.name} trips ${p.obj} into ${lFirst}, ${p.subj} drops ${p.poss} ${pWorld.prop}${magicTag}.`
          : `${protagonist.name} storms into ${bible.town.name} focused on ${crisis}, unaware ${booker} booked ${p.obj} all week. When ${motifs.weatherHazard} trips ${p.obj} into ${lFirst}, ${p.subj} drops ${p.poss} ${pWorld.prop}${magicTag}.`,
      };
    }
  }
}

// ---------------------------------------------------------------------------
// Act II Builders — 6 distinct structures (22–36 words, rising romance + warning)
// ---------------------------------------------------------------------------

function buildAct2(
  bible: StoryBible,
  satire: SatireTier,
  rng: Rng,
  companionUsedInAct1: boolean
): { text: string; usedCompanion: boolean } {
  const protagonist = bible.protagonist;
  const loveInterest = bible.loveInterest;
  const elder = bible.elder;
  const companion = bible.companion;
  const motifs = bible.pack.seedTables.seasonalMotifs;
  const p = getPronouns(bible.protagonistGender);
  const l = getPronouns(bible.loveInterestGender);
  const pWorld = getProtagonistWorld(bible.protagonistOption.id, bible.pack);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id, bible.pack);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const eFirst = elder ? shortElderName(elder.name) : null;
  const lFlaw = lowerFirst(trimPeriod(loveInterest.fatalFlaw));
  const warningBeat = buildAct2WarningBeat(bible, satire);
  const magicTier = Math.max(1, Math.min(3, bible.levers.magicalRealism)) as 1 | 2 | 3;
  const magicClause = shortMagicClause(bible.magicalBeat);

  const wardrobeTouch =
    bible.levers.flannelDensity >= 4
      ? motifs.wardrobeStyleHigh
      : bible.levers.flannelDensity >= 2
        ? motifs.wardrobeStyleMid
        : motifs.wardrobeStyleLow;

  const meddlerPhrase =
    eFirst && companion
      ? `${eFirst} and ${companion.name}`
      : eFirst
        ? eFirst
        : companion
          ? companion.name
          : 'cheering locals';

  // If companion is ON and wasn't used in Act I, bias toward a companion-featuring beat
  const variant =
    companion && !companionUsedInAct1 && rng() < 0.65
      ? pickIndex(rng, 2) === 0
        ? 2
        : 4
      : pickIndex(rng, 6);

  switch (variant) {
    // 0. Event Prep Montage
    case 0: {
      if (satire === 1) {
        return {
          usedCompanion: false,
          text: `Co-chairing ${bible.festival.name}, ${pFirst} and ${lFirst} trade city stress for ${bible.festival.signatureActivity} in ${wardrobeTouch}. ${warningBeat}`,
        };
      }
      if (satire === 2) {
        const bondDetail = isCulinaryStory(bible)
          ? 'a playful flour smudge'
          : `a ${motifs.cozyDrinkShort} truce`;
        return {
          usedCompanion: false,
          text: `Co-chairing ${bible.festival.name}, ${pFirst} and ${lFirst} bond over ${bible.festival.signatureActivity}, ${bondDetail}, and ${wardrobeTouch}. ${warningBeat}`,
        };
      }
      return {
        usedCompanion: Boolean(companion),
        text: companion
          ? `Drafted for ${bible.festival.name}, ${pFirst} and ${lFirst} ace ${bible.festival.signatureActivity} in ${wardrobeTouch} while ${companion.name} locks the shed. ${warningBeat}`
          : `Drafted for ${bible.festival.name}, ${pFirst} and ${lFirst} ace ${bible.festival.signatureActivity} in ${wardrobeTouch} while locals quietly bar the door. ${warningBeat}`,
      };
    }

    // 1. Late-Night Hangout Confessional
    case 1: {
      if (satire === 1) {
        return {
          usedCompanion: false,
          text: `At ${lFirst}'s ${lWorld.hangout} in ${wardrobeTouch}, ${lFirst} opens ${l.poss} heart and admits ${l.subj} ${lFlaw}. ${warningBeat}`,
        };
      }
      if (satire === 2) {
        return {
          usedCompanion: false,
          text: `Over empty mugs at ${lFirst}'s ${lWorld.hangout}, ${pFirst} adopts ${wardrobeTouch} as ${lFirst} admits ${l.subj} ${lFlaw}. ${warningBeat}`,
        };
      }
      return {
        usedCompanion: false,
        text: `Over weightless ${motifs.cozyDrinkShort} cups at ${lFirst}'s ${lWorld.hangout}, ${pFirst} yields to ${wardrobeTouch} while ${lFirst} admits ${l.subj} ${lFlaw}. ${warningBeat}`,
      };
    }

    // 2. Meddling Town Conspiracy
    case 2: {
      if (satire === 1) {
        return {
          usedCompanion: Boolean(companion),
          text: `Nudged by ${meddlerPhrase}, ${pFirst} and ${lFirst} share ${bible.festival.signatureActivity} and easy laughter in ${wardrobeTouch}. ${warningBeat}`,
        };
      }
      if (satire === 2) {
        return {
          usedCompanion: Boolean(companion),
          text: `${upperFirst(meddlerPhrase)} rig event errands until ${pFirst} wears ${wardrobeTouch} and enjoys ${bible.festival.signatureActivity} with ${lFirst}. ${warningBeat}`,
        };
      }
      const schemer = eFirst ?? (companion ? companion.name : 'The whole square');
      return {
        usedCompanion: Boolean(companion && !eFirst),
        text: `${upperFirst(schemer)} bends local rules trapping ${pFirst} and ${lFirst} in ${bible.festival.signatureActivity}, completing ${pFirst}'s ${wardrobeTouch} shift. ${warningBeat}`,
      };
    }

    // 3. Rivals-to-Allies Montage
    case 3: {
      if (satire === 1) {
        return {
          usedCompanion: false,
          text: `Their rivalry over ${bible.festival.name} softens into effortless teamwork during ${bible.festival.signatureActivity} wrapped in ${wardrobeTouch}. ${warningBeat}`,
        };
      }
      if (satire === 2) {
        return {
          usedCompanion: Boolean(companion),
          text: companion
            ? `Trading ${p.poss} ${pWorld.prop} for ${bible.festival.signatureActivity}, ${pFirst} melts into ${wardrobeTouch} beside ${lFirst} as ${companion.name} photobombs. ${warningBeat}`
            : `Trading ${p.poss} ${pWorld.prop} for ${bible.festival.signatureActivity}, ${pFirst} melts into ${wardrobeTouch} beside ${lFirst} under ${motifs.decorNoun}. ${warningBeat}`,
        };
      }
      return {
        usedCompanion: false,
        text: eFirst
          ? `A ${motifs.musicCue} montage turns ${pFirst} and ${lFirst} into ${wardrobeTouch}-clad pros at ${bible.festival.signatureActivity} while ${eFirst} nods. ${warningBeat}`
          : `A ${motifs.musicCue} montage turns ${pFirst} and ${lFirst} into ${wardrobeTouch}-clad pros at ${bible.festival.signatureActivity} while the square cheers. ${warningBeat}`,
      };
    }

    // 4. Companion Matchmaking Detour (or Magical Coincidence when companion is OFF)
    case 4: {
      if (companion) {
        if (satire === 1) {
          return {
            usedCompanion: true,
            text: `${companion.name} leads ${pFirst} and ${lFirst} through ${bible.festival.signatureActivity} until city stress fades in ${wardrobeTouch}. ${warningBeat}`,
          };
        }
        if (satire === 2) {
          return {
            usedCompanion: true,
            text: `Thanks to ${companion.name}'s relentless meddling during ${bible.festival.signatureActivity}, ${pFirst} trades ${p.poss} ${pWorld.prop} for ${wardrobeTouch} and laughs with ${lFirst}. ${warningBeat}`,
          };
        }
        return {
          usedCompanion: true,
          text: `${companion.name} hijacks ${bible.festival.signatureActivity} to trap ${pFirst} and ${lFirst} beneath ${motifs.romanticProp} in matching ${wardrobeTouch}. ${warningBeat}`,
        };
      }
      // Clean non-companion variant wired with magicalBeat
      if (satire === 1) {
        return {
          usedCompanion: false,
          text: `Sharing ${motifs.cozyDrink} after ${bible.festival.signatureActivity}, ${pFirst} and ${lFirst} notice ${magicClause}. ${warningBeat}`,
        };
      }
      if (satire === 2) {
        return {
          usedCompanion: false,
          text: `Midway through ${bible.festival.signatureActivity} in ${wardrobeTouch}, ${pFirst} and ${lFirst} pause as ${magicClause}. ${warningBeat}`,
        };
      }
      return {
        usedCompanion: false,
        text: `Even ${pFirst}'s skepticism cracks during ${bible.festival.signatureActivity} when ${magicClause}. ${warningBeat}`,
      };
    }

    // 5. Magical Turning Point (explicitly wires bible.magicalBeat across Magic 1/2/3!)
    default: {
      if (magicTier >= 2) {
        if (satire === 1) {
          return {
            usedCompanion: false,
            text: `While preparing ${bible.festival.signatureActivity} in ${wardrobeTouch}, ${pFirst} and ${lFirst} bond as ${magicClause}. ${warningBeat}`,
          };
        }
        if (satire === 2) {
          return {
            usedCompanion: false,
            text: `Wrapped in ${wardrobeTouch} at ${bible.town.landmark}, ${pFirst} drops ${p.poss} ${pWorld.prop} the moment ${magicClause}. ${warningBeat}`,
          };
        }
        return {
          usedCompanion: false,
          text: `Reality bends on cue during ${bible.festival.signatureActivity} as ${magicClause}, pushing ${pFirst} straight into ${wardrobeTouch}. ${warningBeat}`,
        };
      }
      // Grounded Magic 1 variant
      if (satire === 1) {
        return {
          usedCompanion: false,
          text: `Over ${motifs.cozyDrinkAlt} at ${bible.town.landmark}, ${pFirst} and ${lFirst} plan ${bible.festival.name} in ${wardrobeTouch}, finding unexpected calm. ${warningBeat}`,
        };
      }
      if (satire === 2) {
        return {
          usedCompanion: false,
          text: `Trading spreadsheets for ${lFirst}'s ${lWorld.craftProp}, ${pFirst} settles into ${wardrobeTouch} during ${bible.festival.signatureActivity}. ${warningBeat}`,
        };
      }
      return {
        usedCompanion: false,
        text: `Against all logic, ${pFirst} forgets ${p.poss} ${pWorld.prop} mid-prep, fully seduced by ${wardrobeTouch} and ${lFirst}'s ${lWorld.craftProp}. ${warningBeat}`,
      };
    }
  }
}

// ---------------------------------------------------------------------------
// 78-Minute Misunderstanding Builder — 3 distinct structures per satire (26–40w)
// ---------------------------------------------------------------------------

function buildMisunderstanding(
  bible: StoryBible,
  satire: SatireTier,
  rng: Rng
): string {
  const protagonist = bible.protagonist;
  const loveInterest = bible.loveInterest;
  const motifs = bible.pack.seedTables.seasonalMotifs;
  const p = getPronouns(bible.protagonistGender);
  const l = getPronouns(bible.loveInterestGender);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const { overheardFragment, innocentTruth } = bible.misunderstanding;
  const truth = lowerFirst(trimPeriod(innocentTruth));

  const variant = pickIndex(rng, 3);

  if (satire === 1) {
    if (variant === 0) {
      return `${pFirst} overhears ${lFirst}: ${overheardFragment}—and packs ${p.poss} bags heartbroken. ${p.Subj} leaves before ${l.subj} explains that ${truth}.`;
    }
    if (variant === 1) {
      return `Outside ${bible.town.landmark}, ${pFirst} hears ${lFirst} say ${overheardFragment} and slips quietly away. ${p.Subj} never learns that ${truth}.`;
    }
    return `Mistaking ${lFirst}'s words—${overheardFragment}—${pFirst} heads for the highway in tears, missing the gentle truth that ${truth}.`;
  }

  if (satire === 2) {
    if (variant === 0) {
      return `Catching ${lFirst} say ${overheardFragment}—and asking zero questions—${pFirst} bolts into the ${motifs.weatherNoun}. ${p.Subj} misses that ${truth}.`;
    }
    if (variant === 1) {
      return `Overhearing ${lFirst} say ${overheardFragment}, ${pFirst} executes a textbook minute-78 storm-out. One clarifying question would have revealed ${truth}.`;
    }
    return `${pFirst} catches ${lFirst} saying ${overheardFragment} and refuses to wait ten seconds—missing the obvious truth that ${truth}.`;
  }

  if (variant === 0) {
    return `At minute 78:00, ${pFirst} overhears ${lFirst}: ${overheardFragment}—and flees on cue. Neither utters the ten-second truth: ${truth}.`;
  }
  if (variant === 1) {
    return `As a sad solo cello swells, ${pFirst} hears ${lFirst} say ${overheardFragment} and sprints away—refusing to hear that ${truth}.`;
  }
  return `By sacred TV-movie law, ${pFirst} overhears ${lFirst}: ${overheardFragment}—and packs instantly. Zero adults ask follow-ups, hiding that ${truth}.`;
}

// ---------------------------------------------------------------------------
// Act III Builders — 4 distinct structures (22–36 words, festival save & kiss)
// ---------------------------------------------------------------------------

function buildAct3(
  bible: StoryBible,
  satire: SatireTier,
  rng: Rng,
  companionUsedSoFar: boolean
): string {
  const protagonist = bible.protagonist;
  const loveInterest = bible.loveInterest;
  const elder = bible.elder;
  const companion = bible.companion;
  const motifs = bible.pack.seedTables.seasonalMotifs;
  const p = getPronouns(bible.protagonistGender);
  const pWorld = getProtagonistWorld(bible.protagonistOption.id, bible.pack);
  const pivot = resolvePivot(bible);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const eFirst = elder ? shortElderName(elder.name) : null;
  const talent = lowerFirst(trimPeriod(protagonist.secretTalent));
  const magicTier = Math.max(1, Math.min(3, bible.levers.magicalRealism)) as 1 | 2 | 3;
  const magicClause = shortMagicClause(bible.magicalBeat);
  const pivotAndKiss = joinPivotAndKiss(pivot, lFirst);

  // Guarantee companion interference if ON and not yet featured in Act I or Act II
  const variant =
    companion && !companionUsedSoFar
      ? pickIndex(rng, 2) === 0
        ? 0
        : 2
      : pickIndex(rng, 4);

  const finalize = (sentence: string) =>
    appendMagicKissSuffix(
      sentence,
      magicTier,
      motifs.magicKissMid,
      motifs.magicKissHigh
    );

  switch (variant) {
    // 0. Roadside Interception & Talent Payoff
    case 0: {
      const truthTeller = eFirst ?? lFirst;
      if (satire === 1) {
        const s1 = companion
          ? `${upperFirst(truthTeller)} reveals the truth, and ${companion.name} guides ${pFirst} back to save ${bible.festival.name} with ${talent}.`
          : `${upperFirst(truthTeller)} reveals the truth, and ${pFirst} races back to save ${bible.festival.name} with ${talent}.`;
        return `${s1} ${finalize(`${p.Subj} ${pivotAndKiss}`)}.`;
      }
      if (satire === 2) {
        const s1 = companion
          ? `${companion.name} intercepts ${pFirst}'s car while ${eFirst ? `${eFirst} clears the mix-up` : 'a quick text clears the air'}, sending ${p.obj} back with ${talent}.`
          : `A timely text clears the mix-up, sending ${pFirst} roaring back to ${bible.town.name} with ${talent}.`;
        return `${s1} ${finalize(`Rescuing ${bible.festival.name}, ${p.subj} ${pivotAndKiss}`)}.`;
      }
      const s1 = companion
        ? `${companion.name} blocks the highway while ${eFirst ?? 'the town'} sends ${pFirst} roaring back to rescue ${bible.festival.name} via ${talent}.`
        : `A ${motifs.weatherVehicle} blocks the highway while ${eFirst ?? 'the town'} sends ${pFirst} roaring back to rescue ${bible.festival.name} via ${talent}.`;
      return `${s1} ${finalize(`${p.Subj} ${pivotAndKiss}`)}.`;
    }

    // 1. Ninety-Second Save (distinct from Climax Scene — focuses on festival & magicBeat)
    case 1: {
      const magicBeatMention =
        magicTier >= 2 ? `just as ${magicClause}` : `under glowing lights`;
      if (satire === 1) {
        const s1 = eFirst
          ? `Tipped off by ${eFirst}, ${pFirst} races into ${bible.town.landmark} and saves ${bible.festival.name} using ${talent}.`
          : `Following ${p.poss} heart, ${pFirst} races into ${bible.town.landmark} and saves ${bible.festival.name} using ${talent}.`;
        return `${s1} ${finalize(`${p.Subj} kisses ${lFirst} ${magicBeatMention}`)}.`;
      }
      if (satire === 2) {
        const s1 = `With ninety seconds before ${bible.festival.name} implodes, ${pFirst} deploys ${talent} to save the square.`;
        return `${s1} ${finalize(`${p.Subj} kisses ${lFirst} ${magicBeatMention}`)}.`;
      }
      const s1 = `Seconds before ${bible.festival.name} collapses, ${pFirst} storms ${bible.town.landmark} and unleashes ${talent}.`;
      return `${s1} ${finalize(`${p.Subj} ${pivotAndKiss}`)}.`;
    }

    // 2. Grand Gesture at the Landmark
    case 2: {
      if (satire === 1) {
        const s1 = companion
          ? `${companion.name} leads ${lFirst} to catch ${pFirst} before the highway, and ${p.poss} ${talent} turns ${bible.festival.name} into a triumph.`
          : `${lFirst} catches ${pFirst} before the highway, and ${p.poss} ${talent} turns ${bible.festival.name} into a triumph.`;
        return `${s1} ${finalize(`They kiss ${motifs.finaleKissSetting}`)}.`;
      }
      if (satire === 2) {
        const s1 = companion
          ? `After ${companion.name} herds them together to fix the mix-up, ${pFirst} rescues ${bible.festival.name} using ${talent}.`
          : `After a ten-second conversation fixes the mix-up, ${pFirst} rescues ${bible.festival.name} using ${talent}.`;
        return `${s1} ${finalize(`They kiss ${motifs.finaleKissSetting}`)}.`;
      }
      const s1 = eFirst
        ? `Once ${eFirst} forces one clarifying sentence, ${pFirst} sprints to ${bible.town.landmark} and saves ${bible.festival.name} with ${talent}.`
        : companion
          ? `Once ${companion.name} forces one clarifying sentence, ${pFirst} sprints to ${bible.town.landmark} and saves ${bible.festival.name} with ${talent}.`
          : `Once a ten-second apology lands, ${pFirst} sprints to ${bible.town.landmark} and saves ${bible.festival.name} with ${talent}.`;
      return `${s1} ${finalize(`${p.Subj} kisses ${lFirst} as ${motifs.musicCue} erupt`)}.`;
    }

    // 3. Finale Miracle
    default: {
      if (satire === 1) {
        const s1 = `Choosing ${bible.town.name} over ${p.poss} ${pWorld.oldLife}, ${pFirst} hurries back and saves ${bible.festival.name} with ${talent}.`;
        return `${s1} ${finalize(`${p.Subj} and ${lFirst} kiss beside cheering neighbors`)}.`;
      }
      if (satire === 2) {
        const s1 = companion
          ? `Ditching ${p.poss} suitcase at ${companion.name}'s nudge, ${pFirst} charges back and rescues ${bible.festival.name} via ${talent}.`
          : `Ditching ${p.poss} suitcase at the town line, ${pFirst} charges back and rescues ${bible.festival.name} via ${talent}.`;
        return `${s1} ${finalize(`${p.Subj} kisses ${lFirst} by ${bible.town.landmark}'s glow`)}.`;
      }
      const s1 = companion
        ? `Abandoning ${p.poss} ${pWorld.prop}, ${pFirst} rides ${companion.name}'s chaos back to save ${bible.festival.name} via ${talent}.`
        : `Abandoning ${p.poss} ${pWorld.prop}, ${pFirst} charges back to save ${bible.festival.name} via ${talent}.`;
      return `${s1} ${finalize(`${p.Subj} kisses ${lFirst} in ${motifs.wardrobeEnlightenment}`)}.`;
    }
  }
}

// ---------------------------------------------------------------------------
// Standout Scenes — 5 Distinct Templates per Scene Slot (24–38 words each)
// ---------------------------------------------------------------------------

function buildMeetCuteScene(
  bible: StoryBible,
  satire: SatireTier,
  rng: Rng
): StandoutScene {
  const protagonist = bible.protagonist;
  const loveInterest = bible.loveInterest;
  const elder = bible.elder;
  const companion = bible.companion;
  const motifs = bible.pack.seedTables.seasonalMotifs;
  const p = getPronouns(bible.protagonistGender);
  const l = getPronouns(bible.loveInterestGender);
  const pWorld = getProtagonistWorld(bible.protagonistOption.id, bible.pack);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id, bible.pack);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const pLook = withArticle(shortWardrobe(protagonist.signatureWardrobe));
  const lLook = withArticle(shortWardrobe(loveInterest.signatureWardrobe));

  switch (pickIndex(rng, 5)) {
    // 0. Hazard & Landmark Collision
    case 0:
      return {
        label: 'The Meet-Cute',
        title: `${upperFirst(motifs.weatherHazard)} & ${bible.town.landmark}`,
        setting: normalizeSlugline(
          `EXT. ${bible.town.landmark} - LATE AFTERNOON. ${motifs.townEventBackdrop}`
        ),
        description:
          satire === 1
            ? companion
              ? `${pFirst} steps out in ${pLook}, juggling ${p.poss} ${pWorld.prop}, when ${companion.name} bounds over playfully. ${p.Subj} slips on ${motifs.weatherHazard} and lands in ${lFirst}'s steady arms.`
              : `${pFirst} steps out in ${pLook}, juggling ${p.poss} ${pWorld.prop}, when a sudden gust sends ${motifs.decorNoun} rolling past. ${p.Subj} slips on ${motifs.weatherHazard} and lands in ${lFirst}'s steady arms.`
            : satire === 2
              ? companion
                ? `${pFirst} wrangles ${p.poss} ${pWorld.prop} across the square in ${pLook}. ${companion.name} executes a textbook detour, launching ${p.obj} into ${lFirst}'s arms as ${l.subj} teases ${p.poss} shoes.`
                : `${pFirst} wrangles ${p.poss} ${pWorld.prop} across the square in ${pLook}. One patch of ${motifs.weatherHazard} launches ${p.obj} into ${lFirst}'s arms as ${l.subj} teases ${p.poss} shoes.`
              : companion
                ? `${pFirst} loses all signal the second ${p.poss} city shoe slips outside ${bible.town.landmark}. ${companion.name} steals ${p.poss} ${pWorld.prop} and herds ${p.obj} into ${lFirst}, wearing ${lLook}.`
                : `${pFirst} loses all signal the second ${p.poss} city shoe slips outside ${bible.town.landmark}. A rogue gust launches ${p.poss} ${pWorld.prop} straight into ${lFirst}, wearing ${lLook}.`,
        tropeTag: `City Shoes on ${upperFirst(motifs.weatherHazard)}`,
      };

    // 1. The Last Parking Spot
    case 1:
      return {
        label: 'The Meet-Cute',
        title: `The Last Spot on Main Street`,
        setting: normalizeSlugline(
          `EXT. ${bible.town.name} MAIN STREET - DUSK. Glowing ${motifs.decorNoun}, tidy curbs, one open space.`
        ),
        description:
          satire === 1
            ? companion
              ? `${pFirst} eases ${p.poss} rental into the lone curb space outside ${bible.town.landmark} just as ${lFirst} signals from across the street. Their standoff melts when ${companion.name} hops inside ${p.poss} car.`
              : `${pFirst} eases ${p.poss} rental into the lone curb space outside ${bible.town.landmark} just as ${lFirst} signals from across the street. Their standoff melts over shared ${motifs.cozyDrinkAlt}.`
            : satire === 2
              ? companion
                ? `Fresh off ${p.poss} ${pWorld.oldLife}, ${pFirst} snags the last Main Street spot with ruthless precision, blocking ${lFirst} mid-errand. Their bumper standoff ends when ${companion.name} mediates from the hood.`
                : `Fresh off ${p.poss} ${pWorld.oldLife}, ${pFirst} snags the last Main Street spot with ruthless precision, blocking ${lFirst} mid-errand. Their bumper standoff ends when a ${motifs.weatherVehicle} boxes them in.`
              : companion
                ? `${pFirst} executes a ruthless city merge into ${bible.town.name}'s lone open spot, cutting off ${lFirst} in ${lLook}. Before ${p.subj} can lecture ${l.obj}, ${companion.name} locks ${p.poss} keys inside.`
                : `${pFirst} executes a ruthless city merge into ${bible.town.name}'s lone open spot, cutting off ${lFirst} in ${lLook}. Before ${p.subj} can lecture ${l.obj}, the breeze locks ${p.poss} keys inside.`,
        tropeTag: 'Small-Town Standoff',
      };

    // 2. The Spilled Drink Counter Mix-Up
    case 2:
      return {
        label: 'The Meet-Cute',
        title: `The ${upperFirst(motifs.cozyDrinkShort)} Counter Mix-Up`,
        setting: normalizeSlugline(
          `INT. ${lWorld.hangout} - MORNING. Warm Edison bulbs, ${motifs.cozyDrink} aroma, brass door bell.`
        ),
        description:
          satire === 1
            ? `Ducking into ${lFirst}'s ${lWorld.hangout}, ${pFirst} reaches for the last ${motifs.cozyDrink} as ${l.subj} does. A splash misses ${p.poss} ${pWorld.prop}, sparking instant warm banter.`
            : satire === 2
              ? `Distracted by ${p.poss} ${pWorld.prop} inside ${lFirst}'s ${lWorld.hangout}, ${pFirst} grabs ${l.poss} ${motifs.cozyDrink} and critiques it to ${l.poss} face. ${lFirst} smirks in ${lLook}.`
              : `Charging into ${lFirst}'s ${lWorld.hangout} in ${pLook}, ${pFirst} collides with ${lFirst} in a slow-motion splash that misses both outfits. ${l.Subj} hands ${p.obj} a suspiciously weightless cup.`,
        tropeTag: `Spilled ${upperFirst(motifs.cozyDrinkShort)} Meet-Cute`,
      };

    // 3. Mistaken Identity at the Hangout
    case 3:
      return {
        label: 'The Meet-Cute',
        title: `Mistaken Identity at ${lFirst}'s Place`,
        setting: normalizeSlugline(
          `INT. ${lWorld.hangout} - AFTERNOON. Fresh ${motifs.decorNoun}, timber beams, and ${motifs.seasonAdjective} prep.`
        ),
        description:
          satire === 1
            ? `${elder ? `Sent by ${elder.name}, ` : ''}${pFirst} arrives at ${lFirst}'s ${lWorld.hangout} and mistakes ${l.obj} for a hired hand until ${l.subj} reveals ${l.subj} runs the place. ${p.Poss} flustered apology earns a warm smile.`
            : satire === 2
              ? `Storming into ${lFirst}'s ${lWorld.hangout} with ${p.poss} ${pWorld.prop}, ${pFirst} lectures the local holding ${l.poss} ${lWorld.craftProp}—before learning it's ${lFirst}, the ${lWorld.jobShort}. ${elder ? `${elder.name} beams nearby.` : 'Neighbors chuckle nearby.'}`
              : `Mistaking ${lFirst} for a seasonal helper at ${l.poss} own ${lWorld.hangout}, ${pFirst} assigns ${l.obj} three urgent tasks. Unbothered in ${lLook}, ${lFirst} hands ${p.obj} ${withArticle(lWorld.craftProp)}.`,
        tropeTag: 'Mistaken Identity',
      };

    // 4. Stranded Roadside Rescue
    default:
      return {
        label: 'The Meet-Cute',
        title: `Roadside Rescue on County Road 9`,
        setting: normalizeSlugline(
          `EXT. ${bible.town.name} APPROACH ROAD - TWILIGHT. Cinematic ${motifs.weatherEvent}, zero bars, glowing headlights.`
        ),
        description:
          satire === 1
            ? `When ${motifs.weatherTrap} stalls ${pFirst}'s sedan outside ${bible.town.name}, ${lFirst} pulls up with a tow chain and ${l.poss} ${lWorld.craftProp}. ${l.Poss} steady kindness thaws ${p.poss} guard.`
            : satire === 2
              ? companion
                ? `Two miles from ${bible.town.name}, ${pFirst} loses traction and cell bars at once. ${lFirst} emerges from the ${motifs.weatherEvent} in ${lLook} with ${companion.name} shotgun, teasing ${p.poss} city tires.`
                : `Two miles from ${bible.town.name}, ${pFirst} loses traction and cell bars at once. ${lFirst} emerges from the ${motifs.weatherEvent} in ${lLook} with a tow rope, teasing ${p.poss} city tires.`
              : companion
                ? `Defeated by ${motifs.weatherTrap}, ${pFirst} stands in ${pLook} waving ${p.poss} ${pWorld.prop} for signal. ${lFirst} tows ${p.obj} out while ${companion.name} claims the front seat.`
                : `Defeated by ${motifs.weatherTrap}, ${pFirst} stands in ${pLook} waving ${p.poss} ${pWorld.prop} for signal. ${lFirst} tows ${p.obj} out offering ${motifs.cozyDrinkAlt}.`,
        tropeTag: 'Roadside Rescue',
      };
  }
}

function buildMontageScene(
  bible: StoryBible,
  satire: SatireTier,
  rng: Rng
): StandoutScene {
  const protagonist = bible.protagonist;
  const loveInterest = bible.loveInterest;
  const elder = bible.elder;
  const companion = bible.companion;
  const motifs = bible.pack.seedTables.seasonalMotifs;
  const p = getPronouns(bible.protagonistGender);
  const l = getPronouns(bible.loveInterestGender);
  const pWorld = getProtagonistWorld(bible.protagonistOption.id, bible.pack);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id, bible.pack);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const pLook = withArticle(shortWardrobe(protagonist.signatureWardrobe));
  const lFlaw = lowerFirst(trimPeriod(loveInterest.fatalFlaw));
  const culinary = isCulinaryStory(bible);
  const cleanFestival = stripLeadingThe(bible.festival.name);
  const cleanActivity = stripLeadingArticle(bible.festival.signatureActivity);

  switch (pickIndex(rng, 5)) {
    // 0. Decor & Lights Blitz
    case 0:
      return {
        label: 'The Montage',
        title: `${upperFirst(motifs.decorPlural)} Before Dusk`,
        setting: normalizeSlugline(
          `EXT. ${bible.town.name} SQUARE - DAY. Upbeat acoustic ${motifs.musicCue} folk score.`
        ),
        description:
          satire === 1
            ? `During a lively afternoon of ${bible.festival.signatureActivity}, ${pFirst} and ${lFirst} string warm lights around ${bible.town.landmark}. With ${p.poss} ${pWorld.prop} forgotten, ${pFirst} laughs freely.`
            : satire === 2
              ? companion
                ? `Set to royalty-free ${motifs.musicCue}, ${pFirst} and ${lFirst} blitz through ${bible.festival.signatureActivity} and wrap every lamppost in ${motifs.decorNoun}. ${companion.name} gleefully tangles them together.`
                : `Set to royalty-free ${motifs.musicCue}, ${pFirst} and ${lFirst} blitz through ${bible.festival.signatureActivity} and wrap every lamppost until they tangle themselves in ${motifs.decorNoun}.`
              : companion
                ? `In a dizzying montage of ${bible.festival.signatureActivity}, ${pFirst} and ${lFirst} hang ${motifs.decorPlural} with zero extension cords. ${companion.name} herds them beneath ${motifs.romanticProp}.`
                : `In a dizzying montage of ${bible.festival.signatureActivity}, ${pFirst} and ${lFirst} hang ${motifs.decorPlural} with zero extension cords beneath suspiciously placed ${motifs.romanticProp}.`,
        tropeTag: upperFirst(motifs.decorPlural),
      };

    // 1. Competitive Showdown (decoupled from flour/frosting unless culinary!)
    case 1:
      return {
        label: 'The Montage',
        title: `The ${cleanFestival} Showdown`,
        setting: normalizeSlugline(
          culinary
            ? `INT. ${lWorld.hangout} - AFTERNOON. Warm kitchen glow, flying powdered sugar, playful rivalry.`
            : `INT. ${lWorld.hangout} - AFTERNOON. Golden light, scattered ${motifs.decorNoun}, playful small-town rivalry.`
        ),
        description: culinary
          ? satire === 1
            ? `Inside ${lFirst}'s ${lWorld.hangout}, friendly competition over ${bible.festival.signatureActivity} turns into flour-dusted aprons and shared stories. Beside ${lFirst}, ${pFirst} remembers creating without a deadline.`
            : satire === 2
              ? companion
                ? `A heated ${cleanActivity} contest at ${lFirst}'s ${lWorld.hangout} escalates into an obligatory flour smudge across ${pFirst}'s nose. Even ${withArticle(pWorld.jobShort)} melts when ${companion.name} steals frosting.`
                : `A heated ${cleanActivity} contest at ${lFirst}'s ${lWorld.hangout} escalates into an obligatory flour smudge across ${pFirst}'s nose. Even ${withArticle(pWorld.jobShort)} melts under warm laughter.`
              : `Determined to out-bake ${withArticle(lWorld.jobShort)} at ${l.poss} ${lWorld.hangout}, ${pFirst} attacks ${bible.festival.signatureActivity} fiercely—until ${lFirst} lands a flour smudge and ${elder ? elder.name : 'the cheering crowd'} declares a tie.`
          : satire === 1
            ? `Inside ${lFirst}'s ${lWorld.hangout}, friendly rivalry over ${bible.festival.signatureActivity} turns into shared laughter and easy teamwork. Beside ${lFirst}, ${pFirst} remembers creating without a deadline.`
            : satire === 2
              ? companion
                ? `A heated ${cleanActivity} showdown at ${lFirst}'s ${lWorld.hangout} leaves ${pFirst} grinning and forgetting ${p.poss} ${pWorld.prop}. Even ${withArticle(pWorld.jobShort)} melts when ${companion.name} claims the trophy.`
                : `A heated ${cleanActivity} showdown at ${lFirst}'s ${lWorld.hangout} leaves ${pFirst} grinning and forgetting ${p.poss} ${pWorld.prop}. Even ${withArticle(pWorld.jobShort)} softens under warm laughter.`
              : `Determined to out-craft ${withArticle(lWorld.jobShort)} at ${l.poss} ${lWorld.hangout}, ${pFirst} attacks ${bible.festival.signatureActivity} fiercely—until ${lFirst} lands a deadpan wink and ${elder ? elder.name : 'the cheering square'} declares a tie.`,
        tropeTag: culinary ? 'Playful Flour Smudge' : 'Playful Rivalry',
      };

    // 2. The Wardrobe Conversion
    case 2:
      return {
        label: 'The Montage',
        title: `Operation: ${upperFirst(motifs.wardrobeStyleHigh)}`,
        setting: normalizeSlugline(
          `INT./EXT. ${bible.town.name} GENERAL STORE - DAY. Bouncy ${motifs.seasonAdjective} montage.`
        ),
        description:
          satire === 1
            ? `Seeing ${pFirst} out of place during ${bible.festival.signatureActivity}, ${lFirst} drags ${p.obj} into town for local gear. By sunset, ${p.subj} swaps city armor for ${pLook} and effortless warmth.`
            : satire === 2
              ? companion
                ? `Cut by cut during ${bible.festival.signatureActivity}, ${pFirst}'s sharp silhouette softens into ${pLook} while ${lFirst} approves every detail. ${p.Poss} ${pWorld.prop} stays zipped away as ${companion.name} struts nearby.`
                : `Cut by cut during ${bible.festival.signatureActivity}, ${pFirst}'s sharp silhouette softens into ${pLook} while ${lFirst} approves every detail. ${p.Poss} ${pWorld.prop} stays zipped away all afternoon.`
              : `Between rounds of ${bible.festival.signatureActivity}, ${bible.town.name} converts ${pFirst} from ${p.poss} ${pWorld.oldLife} into ${pLook}. By beat four, ${p.subj} gestures passionately with a weightless ${motifs.cozyDrinkShort} cup.`,
        tropeTag: 'Wardrobe Conversion',
      };

    // 3. Candlelight Confessional
    case 3:
      return {
        label: 'The Montage',
        title: `Candlelit Power Outage`,
        setting: normalizeSlugline(
          `INT. ${lWorld.hangout} - NIGHT. Flickering beeswax candles, warm shadows, quiet calm.`
        ),
        description:
          satire === 1
            ? `When a ${motifs.weatherEvent} dims the lights at ${lFirst}'s ${lWorld.hangout}, they pause ${bible.festival.signatureActivity} by candlelight. ${l.Subj} admits ${l.subj} ${lFlaw}, and ${p.subj} confesses ${p.poss} loneliness.`
            : satire === 2
              ? companion
                ? `A suspiciously local outage traps ${pFirst} and ${lFirst} in ${l.poss} ${lWorld.hangout} with candles and ${motifs.cozyDrinkAlt}. ${lFirst} admits ${l.subj} ${lFlaw} while ${companion.name} blocks the door.`
                : `A suspiciously local outage traps ${pFirst} and ${lFirst} in ${l.poss} ${lWorld.hangout} with candles and ${motifs.cozyDrinkAlt}. ${lFirst} admits ${l.subj} ${lFlaw} as weather seals the porch.`
              : `With the transformer failing on cue, ${pFirst} and ${lFirst} sit under gallery-grade candlelight. ${lFirst} confesses ${l.subj} ${lFlaw} while ${elder ? elder.name : 'a grinning local'} lingers near the breaker box.`,
        tropeTag: 'Candlelit Confessional',
      };

    // 4. Town-Wide Last-Minute Rescue Mission
    default:
      return {
        label: 'The Montage',
        title: `All Hands for ${bible.festival.name}`,
        setting: normalizeSlugline(
          `INT./EXT. ${bible.town.name} SQUARE - LATE AFTERNOON. Sweeping ${motifs.seasonAdjective} brass score.`
        ),
        description:
          satire === 1
            ? `When a key delivery stalls, ${pFirst} and ${lFirst} rally neighbors from ${l.poss} ${lWorld.hangout} to ${bible.town.landmark}. Pairing their strengths turns chaos into pure joy.`
            : satire === 2
              ? companion
                ? `With ${bible.festival.signatureActivity} near disaster, ${pFirst} pairs ${p.poss} ${pWorld.jobShort} instincts with ${lFirst} and ${l.poss} ${lWorld.craftProp}. Half of ${bible.town.name} pitches in while ${companion.name} supervises.`
                : `With ${bible.festival.signatureActivity} near disaster, ${pFirst} pairs ${p.poss} ${pWorld.jobShort} instincts with ${lFirst} and ${l.poss} ${lWorld.craftProp}. Half of ${bible.town.name} pitches in before sunset.`
              : `Facing a catastrophic ${motifs.decorNoun} shortage, ${pFirst} and ${lFirst} mobilize the entire zip code for ${bible.festival.signatureActivity}. ${pFirst} realizes this chaotic town beats ${p.poss} ${pWorld.oldLife}.`,
        tropeTag: 'Small-Town Teamwork',
      };
  }
}

function buildClimaxScene(
  bible: StoryBible,
  satire: SatireTier,
  rng: Rng
): StandoutScene {
  const protagonist = bible.protagonist;
  const loveInterest = bible.loveInterest;
  const elder = bible.elder;
  const companion = bible.companion;
  const motifs = bible.pack.seedTables.seasonalMotifs;
  const p = getPronouns(bible.protagonistGender);
  const l = getPronouns(bible.loveInterestGender);
  const pWorld = getProtagonistWorld(bible.protagonistOption.id, bible.pack);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id, bible.pack);
  const pivot = resolvePivot(bible);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const eFirst = elder ? shortElderName(elder.name) : null;
  const talent = lowerFirst(trimPeriod(protagonist.secretTalent));
  const tradition = bible.festival.highStakesTradition;
  const traditionSavePhrase = isGerundPhrase(tradition)
    ? `pulls off ${tradition}`
    : `saves ${tradition}`;
  const pivotAndKiss = joinPivotAndKiss(pivot, lFirst);
  const magicTier = Math.max(1, Math.min(3, bible.levers.magicalRealism)) as 1 | 2 | 3;
  const magicClause = shortMagicClause(bible.magicalBeat);

  switch (pickIndex(rng, 5)) {
    // 0. Finale Countdown
    case 0:
      return {
        label: 'The Festival Climax',
        title: `Countdown at ${bible.festival.name}`,
        setting: normalizeSlugline(
          `EXT. ${bible.town.landmark} - ${motifs.deadlineCaps}. ${upperFirst(motifs.decorPlural)} against a velvet sky.`
        ),
        description:
          satire === 1
            ? `As the clock ticks toward ${tradition}, ${pFirst} steps forward using ${talent} to unite ${bible.town.name}. Right on cue, ${p.subj} ${pivotAndKiss}.`
            : satire === 2
              ? `With ninety seconds before ${tradition}, ${pFirst} deploys ${talent} to save the square. ${magicTier >= 2 ? `Right as ${magicClause},` : 'Right on cue,'} ${p.subj} kisses ${lFirst}.`
              : `Seconds before chaos wrecks ${tradition}, ${pFirst} ${traditionSavePhrase} with ${talent} while ${eFirst ? `${eFirst} winks skyward` : 'the whole square erupts'}. ${p.Subj} ${pivotAndKiss}.`,
        tropeTag: 'Finale Countdown',
      };

    // 1. The Secret-Talent Showstopper
    case 1:
      return {
        label: 'The Festival Climax',
        title: `The Ninety-Second Showstopper`,
        setting: normalizeSlugline(
          `EXT. ${bible.town.name} STAGE - ${motifs.deadlineCaps}. Hushed crowd, glowing ${motifs.decorNoun} archway.`
        ),
        description:
          satire === 1
            ? `When ${tradition} hits a snag, ${lFirst} hands ${pFirst} ${l.poss} ${lWorld.craftProp} and smiles. Unleashing ${talent}, ${p.subj} brings ${bible.town.name} to its feet and kisses ${lFirst}.`
            : satire === 2
              ? `Just as ${tradition} unravels, ${pFirst} unveils the Chekhov's gun of ${talent} to thunderous applause. Dropping ${p.poss} ${pWorld.prop} for good, ${p.subj} kisses ${lFirst} onstage.`
              : `With zero rehearsal and pure adrenaline, ${pFirst} ${traditionSavePhrase} using ${talent}, moving ${eFirst ?? 'the front row'} to tears. The square erupts as ${p.subj} kisses ${lFirst}.`,
        tropeTag: 'Hidden Talent Payoff',
      };

    // 2. The Highway Turnaround
    case 2:
      return {
        label: 'The Festival Climax',
        title: `U-Turn at the ${bible.town.name} Sign`,
        setting: normalizeSlugline(
          `EXT. ${bible.town.name} TOWN LINE - ${motifs.deadlineCaps}. Headlights slicing the twilight air.`
        ),
        description:
          satire === 1
            ? `Halfway back to ${p.poss} ${pWorld.oldLife}, ${pFirst} spins the car around for ${bible.town.name}. Racing in, ${p.subj} ${traditionSavePhrase} with ${talent} and kisses ${lFirst}.`
            : satire === 2
              ? companion
                ? `Blocked from the highway by ${companion.name}, ${pFirst} charges back to ${bible.town.landmark}. Pulling off ${tradition} via ${talent}, ${p.subj} ${pivotAndKiss}.`
                : `Catching the welcome sign in the rearview, ${pFirst} charges back to ${bible.town.landmark}. Using ${talent}, ${p.subj} ${traditionSavePhrase} and kisses ${lFirst}.`
              : companion
                ? `Executing a dramatic U-turn defying rental insurance, ${pFirst} barrels back into ${bible.town.name}. Deploying ${talent} at full sprint, ${p.subj} kisses ${lFirst} while ${companion.name} takes a victory lap.`
                : `Executing a dramatic U-turn defying rental insurance, ${pFirst} barrels back into ${bible.town.name}. Deploying ${talent} at full sprint, ${p.subj} kisses ${lFirst} as neighbors toss confetti.`,
        tropeTag: 'Grand Turnaround',
      };

    // 3. Live Local-Cable Miracle
    case 3:
      return {
        label: 'The Festival Climax',
        title: `Live From ${bible.town.landmark}`,
        setting: normalizeSlugline(
          `EXT. ${bible.town.landmark} - ${motifs.deadlineCaps}. Channel 4 camera beside the glowing centerpiece.`
        ),
        description:
          satire === 1
            ? `With local cameras rolling on ${bible.festival.name}, ${pFirst} joins ${lFirst} and ${traditionSavePhrase} using ${talent}. Speaking from the heart, ${p.subj} kisses ${p.poss} favorite ${lWorld.jobShort}.`
            : satire === 2
              ? `Live on ${bible.town.name}'s Channel 4 special, ${pFirst} ${traditionSavePhrase} with ${talent}${magicTier >= 2 ? ` as ${magicClause}` : ''}. ${p.Subj} kisses ${lFirst} while the anchor pans away.`
              : `Broadcast on local cable, ${pFirst} ${traditionSavePhrase} via ${talent} and crashes the station switchboard. ${p.Subj} ${pivotAndKiss} live on air.`,
        tropeTag: 'Small-Town Broadcast',
      };

    // 4. Town-Square Finale
    default:
      return {
        label: 'The Festival Climax',
        title: `${upperFirst(motifs.deadline)} Over ${bible.town.name}`,
        setting: normalizeSlugline(
          `EXT. ${bible.town.name} TOWN SQUARE - ${motifs.deadlineCaps}. Paper lanterns swaying over the cheering crowd.`
        ),
        description:
          satire === 1
            ? `Under glowing lanterns outside ${bible.town.landmark}, ${pFirst} ${traditionSavePhrase} with ${talent}. ${p.Subj} ${pivotAndKiss} ${motifs.finaleKissSetting}.`
            : satire === 2
              ? `Surrounded by candlelit neighbors in ${bible.town.name}, ${pFirst} ${traditionSavePhrase} via ${talent}${magicTier >= 2 ? ` as ${magicClause}` : ''}. ${p.Subj} and ${lFirst} share a picture-perfect kiss.`
              : `As ${bible.town.name} gathers around ${bible.town.landmark}, ${pFirst} ${traditionSavePhrase} with ${talent} while ${eFirst ? `${eFirst} nods knowingly` : 'the whole square cheers'}. ${p.Subj} kisses ${lFirst} ${motifs.finaleKissSetting}.`,
        tropeTag: `${upperFirst(motifs.seasonAdjective)} Finale Kiss`,
      };
  }
}

function buildStandoutScenes(
  bible: StoryBible,
  satire: SatireTier,
  rng: Rng
): [StandoutScene, StandoutScene, StandoutScene] {
  return [
    buildMeetCuteScene(bible, satire, rng),
    buildMontageScene(bible, satire, rng),
    buildClimaxScene(bible, satire, rng),
  ];
}

function buildColdReadScript(
  bible: StoryBible,
  satire: SatireTier
): ColdReadScript {
  const protagonist = bible.protagonist;
  const loveInterest = bible.loveInterest;
  const motifs = bible.pack.seedTables.seasonalMotifs;
  const pWorld = getProtagonistWorld(bible.protagonistOption.id, bible.pack);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id, bible.pack);
  const template = bible.coldReadTemplate;
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const fFirst = bible.fiance ? firstName(bible.fiance.name) : 'my boss';

  const pronounTokens = buildPronounTokens(
    bible.protagonistGender,
    bible.loveInterestGender,
    bible.fianceGender
  );

  // Zero ghost companion or absurd elder fallbacks: seed-engine filters out templates
  // referencing inactive roles, and fallback tokens stay cleanly grounded if ever needed.
  const tokens: Record<string, string> = {
    ...pronounTokens,
    protagonist: pFirst,
    loveInterest: lFirst,
    town: bible.town.name,
    festival: bible.festival.name,
    fiance: fFirst,
    elder: bible.elder ? shortElderName(bible.elder.name) : 'the mayor',
    companion: bible.companion ? bible.companion.name : 'the whole town',
    wardrobe: withArticle(shortWardrobe(protagonist.signatureWardrobe)),
    landmark: bible.town.landmark,
    pJob: pWorld.jobShort,
    pProp: pWorld.prop,
    pOldLife: pWorld.oldLife,
    lJob: lWorld.jobShort,
    lHangout: lWorld.hangout,
    lProp: lWorld.craftProp,
  };

  const toneKey =
    satire === 1 ? 'cozy' : satire === 2 ? 'winking' : 'unhinged';

  return {
    sceneTitle: interpolateTemplate(template.sceneTitle, tokens),
    setting: normalizeSlugline(
      interpolateTemplate(template.settingTemplate, tokens)
    ),
    roleA: `${protagonist.name} (${protagonist.roleLabel} — brisk, determined, secretly melting)`,
    roleB: `${loveInterest.name} (${loveInterest.roleLabel} — ${motifs.loveInterestCue})`,
    lines: template.lines.map((line) => ({
      speaker: line.speaker,
      direction: line.direction
        ? interpolateTemplate(line.direction, tokens)
        : undefined,
      text: interpolateTemplate(line[toneKey], tokens),
    })),
  };
}

/**
 * Turns a canonical StoryBible into a complete, cohesive MovieTreatment
 * without requiring any external LLM API key.
 */
export function assembleDeterministicTreatment(
  bible: StoryBible
): MovieTreatment {
  const satire = Math.max(1, Math.min(3, bible.levers.satireLevel)) as SatireTier;
  const rng = createRng(`${bible.seed}:narrative`);
  const fianceVillainArc = buildFianceVillainArc(bible, rng);
  const networkBadge =
    (bible as { networkBadge?: string }).networkBadge ?? bible.pack.badgeText;

  const logline = buildLogline(bible, satire, rng);
  const act1Result = buildAct1(bible, satire, rng);
  const act2Result = buildAct2(bible, satire, rng, act1Result.usedCompanion);
  const misunderstanding78Min = buildMisunderstanding(bible, satire, rng);
  const act3 = buildAct3(
    bible,
    satire,
    rng,
    act1Result.usedCompanion || act2Result.usedCompanion
  );

  return {
    id: `tr-${bible.seed.toLowerCase()}`,
    seasonPackId: bible.pack.id,
    seed: bible.seed,
    generationMode: 'deterministic',
    title: bible.title,
    tagline: bible.tagline,
    runtime: bible.runtime,
    rating: 'TV-G',
    networkBadge,
    castingBlurb: bible.castingBlurb,
    logline,
    townName: `${bible.town.name}, ${bible.town.stateOrRegion}`,
    townMotto: bible.town.motto,
    acts: {
      act1: act1Result.text,
      act2: act2Result.text,
      misunderstanding78Min,
      act3,
    },
    fianceVillainArc,
    characters: [...bible.characters],
    standoutScenes: buildStandoutScenes(bible, satire, rng),
    coldReadScript: buildColdReadScript(bible, satire),
    execNotes: [...bible.execNotes],
    bingoCard: bible.bingoCard.map((sq) => ({ ...sq })),
  };
}

/**
 * One-call helper suitable for SSR initial page load, instant previews,
 * and API fallback. Validates levers with defaults before generating.
 */
export function generateDeterministicTreatment(
  rawLevers: MovieLeversInput = {}
): MovieTreatment {
  const levers: MovieLevers = MovieLeversSchema.parse(rawLevers);
  const pack = getSeasonPack(levers.seasonPackId);
  const bible = buildStoryBible(pack, levers);
  return assembleDeterministicTreatment(bible);
}
