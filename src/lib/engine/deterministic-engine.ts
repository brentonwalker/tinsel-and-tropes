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
import { createRng, type Rng } from './prng';
import { buildStoryBible, type StoryBible } from './seed-engine';

type SatireTier = 1 | 2 | 3;

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName;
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

function trimPeriod(text: string): string {
  return text.trim().replace(/[.!?]+(?=["”']?$)/, '');
}

/**
 * Extracts a concise, readable primary garment phrase from a longer
 * signatureWardrobe description so prose stays crisp and under word budgets.
 */
function shortWardrobe(wardrobe: string): string {
  const trimmed = wardrobe.trim();
  const cut = trimmed.split(
    /(?:—|,\s*(?:paired|accented|complete|with)\b|\s+paired\s+|\s+accented\s+|\s+transitioning\s+|\s+that\s+|\s+worn\s+|\s+lined\s+|\s+so\s+dense|\s+with\s+(?:an\s+emergency|brass|zero|one|rolled)|\s+and\s+(?:stilettos|dark|patent|leather|snow|knit|bright|tiny|wool|matching|a\s+))/i
  )[0];
  return lowerFirst(trimPeriod(cut || trimmed));
}

/**
 * Prepends "a " or "an " to a singular countable noun phrase when needed,
 * skipping mass nouns (like "double-layered buffalo plaid") and already-articled phrases.
 */
function withArticle(phrase: string): string {
  const clean = phrase.trim();
  if (!clean) return clean;
  if (/^(?:a|an|the|his|her|their|matching|full-throttle)\s+/i.test(clean)) {
    return clean;
  }
  const hasCountableHead =
    /\b(?:coat|overcoat|peacoat|jacket|blazer|sweater|turtleneck|vest|overshirt|shacket|henley|crewneck|thermal|ensemble|fortress|shirt|scarf|knit|parka|cape|poncho|cardigan|suit|hoodie|gilet|bow tie|bandana|beanie|collar|harness|cap|apron)\b/i.test(
      clean
    );
  const isMassPlaid = /\b(?:plaid|armor|knitwear|flannel)\b/i.test(clean);
  if (isMassPlaid && !hasCountableHead) {
    return clean;
  }
  const needsAn =
    /^(?:[aeiou]|heirloom\b|ER\b)/i.test(clean) && !/^(?:uni|use|eu)/i.test(clean);
  return `${needsAn ? 'an' : 'a'} ${clean}`;
}

/**
 * Returns a natural gerund crisis phrase without mechanical "Label: detail" formatting.
 */
function resolveCrisisPhrase(bible: StoryBible): string {
  const lockedCrisis = bible.levers.lockedFields?.crisis?.trim();
  if (lockedCrisis) {
    const stripped = lockedCrisis.replace(/^[^:]{3,48}:\s+/, '').trim();
    return lowerFirst(trimPeriod(stripped || lockedCrisis));
  }
  return lowerFirst(trimPeriod(bible.crisisOption.flavorHint));
}

function interpolateTemplate(
  template: string,
  tokens: Record<string, string>
): string {
  let out = template;
  for (const [key, value] of Object.entries(tokens)) {
    out = out.replaceAll(`{{${key}}}`, value);
  }
  return out;
}

function pickIndex(rng: Rng, count: number): number {
  return Math.floor(rng() * count);
}

// ---------------------------------------------------------------------------
// Unredeemable Fiancé Dealbreaker Arc (ALWAYS Populated Across Levels 1–5)
// ---------------------------------------------------------------------------

const FIANCE_STATUS_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'COLD-HEARTED DEALBREAKER',
  2: 'SELFISH BETRAYAL',
  3: 'ULTIMATUM VILLAIN',
  4: 'HOLIDAY SABOTEUR',
  5: 'UNREDEEMABLE VILLAIN',
};

function clampFianceLevel(value: number): 1 | 2 | 3 | 4 | 5 {
  return Math.max(1, Math.min(5, Math.round(value))) as 1 | 2 | 3 | 4 | 5;
}

function buildAct2WarningBeat(bible: StoryBible, satire: SatireTier): string {
  const [protagonist, , fiance] = bible.characters;
  const pFirst = firstName(protagonist.name);
  const fFirst = firstName(fiance.name);
  const level = clampFianceLevel(bible.levers.fianceAwfulness);

  if (level <= 2) {
    if (satire === 1) {
      return `Meanwhile, ${fFirst}'s frosty calls reveal how little he respects ${pFirst}'s heart.`;
    }
    if (satire === 2) {
      return `Meanwhile, ${fFirst}'s dismissive texts make his true priorities painfully clear to ${pFirst}.`;
    }
    return `Meanwhile, ${fFirst}'s tone-deaf speakerphone calls confirm he values Q4 optics over ${pFirst}.`;
  }

  if (level === 3) {
    if (satire === 1) {
      return `Then ${fiance.name} arrives unannounced, treating ${bible.town.name} like an inconvenient detour.`;
    }
    if (satire === 2) {
      return `Right on cue, ${fiance.name} rolls into town criticizing the cider and checking his watch.`;
    }
    return `Enter ${fiance.name} in a leased SUV, loudly pitching a streamlined holiday pivot.`;
  }

  if (satire === 1) {
    return `Behind ${pFirst}'s back, ${fiance.name} quietly sets a heartless holiday scheme in motion.`;
  }
  if (satire === 2) {
    return `Going full holiday villain, ${fiance.name} quietly launches a sabotage plot behind ${pFirst}'s back.`;
  }
  return `Going full Christmas-Eve supervillain, ${fiance.name} plots town sabotage while bragging on Bluetooth.`;
}

function buildFianceVillainArc(
  bible: StoryBible,
  rng: Rng
): FianceVillainArc {
  const [protagonist, , fiance] = bible.characters;
  const pFirst = firstName(protagonist.name);
  const level = clampFianceLevel(bible.levers.fianceAwfulness);
  const scheme = lowerFirst(trimPeriod(bible.fianceScheme));

  // 12–17 words: crisp single sentence stating the exact dealbreaker
  const theCrime = `${fiance.name} ${scheme}.`;

  const exposuresByLevel: Record<1 | 2 | 3 | 4 | 5, string[]> = {
    1: [
      `${pFirst} overhears his cold-hearted betrayal on speakerphone and returns the ring before midnight.`,
      `His callous admission leaks mid-call, prompting ${pFirst} to end the engagement on the spot.`,
    ],
    2: [
      `${pFirst} uncovers his selfish betrayal outside ${bible.town.landmark} and returns his ring immediately.`,
      `Caught red-handed betraying ${bible.town.name}, he gets dumped by ${pFirst} before the bells ring.`,
    ],
    3: [
      `When ${pFirst} refuses to abandon ${bible.town.name}, he ends the engagement by voicemail.`,
      `${pFirst} rejects his cruel public ultimatum at the square and hands back his ring.`,
    ],
    4: [
      `A hot mic outside ${bible.town.landmark} exposes his sabotage, and ${pFirst} returns his ring.`,
      `His secret sabotage paperwork surfaces in town, prompting ${pFirst} to dump him immediately.`,
    ],
    5: [
      `Exposed live on local cable outside ${bible.town.landmark}, he loses the ring on the spot.`,
      `A hot mic broadcasts his Christmas Eve plot, and ${pFirst} hands back his ring.`,
    ],
  };

  const exitsByLevel: Record<1 | 2 | 3 | 4 | 5, string[]> = {
    1: [
      `Unapologetic to the end, ${fiance.name} flies solo to Aspen complaining about poor cell service.`,
      `${fiance.name} leaves town in silence, furious that his holiday networking dinner was ruined.`,
    ],
    2: [
      `Refusing to apologize, ${fiance.name} storms back to his club muttering about small-town sentimentality.`,
      `${fiance.name} speeds out of ${bible.town.name}, ranting on speakerphone about wasted billable hours.`,
    ],
    3: [
      `${fiance.name} peels out in his leased Range Rover, blaming ${bible.town.name} for lacking valet.`,
      `Fuming and unrepentant, ${fiance.name} stomps back to the city cursing cocoa and Q4 metrics.`,
    ],
    4: [
      `The municipal snowplow tows ${fiance.name}'s luxury SUV out of ${bible.town.name} while neighbors cheer.`,
      `His corporate deal implodes live on air as ${fiance.name} flees down the snowy interstate.`,
    ],
    5: [
      `His bulldozers get snowed in, his app crashes, and the snowplow tows him out.`,
      `Humiliated on Channel 4 News, ${fiance.name} flees town clutching his buzzing Bluetooth earpiece.`,
    ],
  };

  const exposures = exposuresByLevel[level];
  const exits = exitsByLevel[level];

  return {
    statusLabel: FIANCE_STATUS_LABELS[level],
    theCrime,
    caughtRedHanded: exposures[pickIndex(rng, exposures.length)],
    karmicExit: exits[pickIndex(rng, exits.length)],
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
  const [protagonist, loveInterest, fiance] = bible.characters;
  const pWorld = getProtagonistWorld(bible.protagonistOption.id);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id);
  const lFirst = firstName(loveInterest.name);
  const fFirst = firstName(fiance.name);
  const crisis = resolveCrisisPhrase(bible);
  const town = bible.town.name;
  const townFull = `${bible.town.name}, ${bible.town.stateOrRegion}`;
  const level = clampFianceLevel(bible.levers.fianceAwfulness);

  const fianceTag =
    level <= 2
      ? `cold-hearted fiancé ${fFirst}`
      : level === 3
        ? `pompous fiancé ${fFirst}`
        : `scheming fiancé ${fFirst}`;

  switch (pickIndex(rng, 6)) {
    // 0. Reluctant Homecoming
    case 0: {
      if (satire === 1) {
        return `Returning to snow-dusted ${townFull}, ${pWorld.jobShort} ${protagonist.name} gets swept up in ${crisis} alongside local ${lWorld.jobShort} ${loveInterest.name}, rethinking her ${pWorld.oldLife}.`;
      }
      if (satire === 2) {
        return `${protagonist.name} planned forty-eight hours in ${town}, yet ${crisis} and ${lWorld.jobShort} ${loveInterest.name}'s endless cocoa derail her ${pWorld.oldLife} and expose ${fianceTag}.`;
      }
      return `Dragged to ${town} clutching her ${pWorld.prop}, ${protagonist.name} gets roped into ${crisis} while dodging ${fianceTag} and resisting ${lFirst}'s coatless winter flannel.`;
    }

    // 1. Ticking-Clock Crisis Open
    case 1: {
      if (satire === 1) {
        return `With Christmas Eve approaching, ${pWorld.jobShort} ${protagonist.name} teams up with ${lWorld.jobShort} ${loveInterest.name} in ${townFull}, focusing on ${crisis} and discovering love.`;
      }
      if (satire === 2) {
        return `Nothing wrecks ${protagonist.name}'s ${pWorld.oldLife} like ${crisis} in ${town} with zero signal, ${fianceTag}, and patient ${lWorld.jobShort} ${loveInterest.name}.`;
      }
      return `With ${town} panicking over ${crisis}, ${protagonist.name} has seventy-two hours to outsmart ${fianceTag}, guard her ${pWorld.prop}, and resist ${lFirst}'s charm.`;
    }

    // 2. Forced Co-Chairs
    case 2: {
      if (satire === 1) {
        return `Drafted into ${crisis} in ${townFull}, ${protagonist.name} and ${loveInterest.name} clash over every detail until late nights at his ${lWorld.hangout} spark holiday magic.`;
      }
      if (satire === 2) {
        return `When ${town} drafts ${pWorld.jobShort} ${protagonist.name} and stubborn ${lWorld.jobShort} ${loveInterest.name} into ${crisis}, her ${pWorld.prop} collides with his small-town charm.`;
      }
      return `Trapped as co-chairs focused on ${crisis}, ${protagonist.name} and ${loveInterest.name} brave meddling locals in ${town} and ${fianceTag}'s allergy to snow.`;
    }

    // 3. Blizzard Detour
    case 3: {
      if (satire === 1) {
        return `A winter detour strands ${protagonist.name} in charming ${townFull}, where pitching in on ${crisis} beside ${loveInterest.name} makes her question her ${pWorld.oldLife}.`;
      }
      if (satire === 2) {
        return `After a suspicious storm traps ${protagonist.name} in ${town} while ${fianceTag} stays away, ${crisis} with ${lWorld.jobShort} ${loveInterest.name} melts her ${pWorld.oldLife}.`;
      }
      return `Two inches of snow strand ${protagonist.name} in ${town}, stuck ${crisis} at ${lFirst}'s ${lWorld.hangout} while ${fianceTag} plots from afar.`;
    }

    // 4. Town-Eye View
    case 4: {
      if (satire === 1) {
        return `In ${townFull}, everyone knows ${crisis} takes holiday magic—and the whole village quietly roots for ${protagonist.name} and local ${lWorld.jobShort} ${loveInterest.name}.`;
      }
      if (satire === 2) {
        return `The meddling citizens of ${town} have two Christmas goals: pulling off ${crisis} and matching ${pWorld.jobShort} ${protagonist.name} with charming ${lWorld.jobShort} ${loveInterest.name}.`;
      }
      return `In ${town}, a village with zero traffic and infinite fairy lights, ${crisis} becomes the locals' excuse to trap ${protagonist.name} with ${loveInterest.name}.`;
    }

    // 5. Secret Agenda
    default: {
      if (satire === 1) {
        return `${protagonist.name} arrives in ${townFull} determined to handle ${crisis} quietly by Monday, never expecting ${lWorld.jobShort} ${loveInterest.name} to thaw her guarded heart.`;
      }
      if (satire === 2) {
        return `Sent to ${town} with her ${pWorld.prop}, ${protagonist.name} focuses on ${crisis} until ${loveInterest.name} wrecks her exit plan and exposes ${fianceTag}.`;
      }
      return `${protagonist.name} sneaks into ${town} focused on ${crisis}, only to get outmaneuvered by a possibly magical elder, ${lFirst}'s jawline, and ${fianceTag}.`;
    }
  }
}

// ---------------------------------------------------------------------------
// Act I Builders — 4 distinct structures (22–36 words, 2 crisp sentences)
// ---------------------------------------------------------------------------

function buildAct1(bible: StoryBible, satire: SatireTier, rng: Rng): string {
  const [protagonist, loveInterest, , elder, companion] = bible.characters;
  const pWorld = getProtagonistWorld(bible.protagonistOption.id);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const eFirst = shortElderName(elder.name);
  const crisis = resolveCrisisPhrase(bible);
  const magicTag =
    bible.levers.magicalRealism === 3
      ? ` as ${eFirst} winks knowingly`
      : bible.levers.magicalRealism === 2
        ? ` as clocks chime thirteen`
        : '';

  switch (pickIndex(rng, 4)) {
    // 0. Arrival & Landmark Collision
    case 0: {
      if (satire === 1) {
        return `${protagonist.name} arrives in ${bible.town.name}, focused on ${crisis} in forty-eight hours. Outside ${bible.town.landmark}, ${companion.name} tumbles her into ${loveInterest.name}'s arms${magicTag}.`;
      }
      if (satire === 2) {
        return `${protagonist.name} enters ${bible.town.name} with zero bars, focused on ${crisis} by Friday. At ${bible.town.landmark}, ${companion.name} tangles her leash into ${loveInterest.name}'s arms${magicTag}.`;
      }
      return `${protagonist.name} skids into ${bible.town.name} on two inches of snow, stuck ${crisis}. Outside ${bible.town.landmark}, ${companion.name} swipes her glove and herds her into ${lFirst}${magicTag}.`;
    }

    // 1. Storm-Trapped First Impression
    case 1: {
      if (satire === 1) {
        return `A sudden flurry strands ${protagonist.name} in ${bible.town.name}, swept up in ${crisis}. At his ${lWorld.hangout}, ${loveInterest.name} offers cocoa while ${companion.name} refuses to leave${magicTag}.`;
      }
      if (satire === 2) {
        return `Stranded in ${bible.town.name} with zero signal while ${crisis}, ${protagonist.name} clashes with local pace. ${loveInterest.name} rescues her from a drift with a lecture on slowing down${magicTag}.`;
      }
      return `Before ${pFirst} starts ${crisis}, ${elder.name} quietly cancels ${bible.town.name}'s lone tow truck. Stranded in heels, she collides with coatless ${lFirst} while ${companion.name} steals her keys${magicTag}.`;
    }

    // 2. Town-Square Spectacle
    case 2: {
      if (satire === 1) {
        return `${bible.town.landmark} bustles with neighbors focused on ${crisis} when ${protagonist.name} arrives. One stray wreath leaves her face-to-face with guarded ${lWorld.jobShort} ${loveInterest.name}${magicTag}.`;
      }
      if (satire === 2) {
        return `${protagonist.name} marches into ${bible.town.name} clutching her ${pWorld.prop}, determined to pull off ${crisis}. Minutes later, ${companion.name} triggers a black-ice collision with ${loveInterest.name}${magicTag}.`;
      }
      return `The second ${protagonist.name} hits ${bible.town.name} focused on ${crisis}, she battles slush in heels. ${loveInterest.name} catches her one-handed while balancing his ${lWorld.craftProp}${magicTag}.`;
    }

    // 3. Deadline Clash
    default: {
      if (satire === 1) {
        return `Determined to pull off ${crisis} and return to her ${pWorld.oldLife}, ${protagonist.name} arrives strictly on business. Outside ${bible.town.landmark}, ${loveInterest.name} sparks an instant meet-cute${magicTag}.`;
      }
      if (satire === 2) {
        return `${protagonist.name} reaches ${bible.town.name} swearing ${crisis} won't steal her weekend. One frosty collision with ${loveInterest.name} at ${bible.town.landmark} wrecks her exit plan${magicTag}.`;
      }
      return `${protagonist.name} storms into ${bible.town.name} focused on ${crisis}, unaware ${eFirst} booked her all week. When ${companion.name} trips her into ${lFirst}, she drops her ${pWorld.prop}${magicTag}.`;
    }
  }
}

// ---------------------------------------------------------------------------
// Act II Builders — 4 distinct structures (22–36 words, rising romance + warning)
// ---------------------------------------------------------------------------

function buildAct2(bible: StoryBible, satire: SatireTier, rng: Rng): string {
  const [protagonist, loveInterest, , elder, companion] = bible.characters;
  const pWorld = getProtagonistWorld(bible.protagonistOption.id);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const eFirst = shortElderName(elder.name);
  const lFlaw = lowerFirst(trimPeriod(loveInterest.fatalFlaw));
  const warningBeat = buildAct2WarningBeat(bible, satire);

  const flannelTouch =
    bible.levers.flannelDensity >= 4
      ? 'buffalo plaid'
      : bible.levers.flannelDensity >= 2
        ? 'borrowed knitwear'
        : 'softened cashmere';

  switch (pickIndex(rng, 4)) {
    // 0. Festival Prep Montage
    case 0: {
      if (satire === 1) {
        return `Co-chairing ${bible.festival.name}, ${pFirst} and ${lFirst} trade city stress for ${bible.festival.signatureActivity} in ${flannelTouch}. ${warningBeat}`;
      }
      if (satire === 2) {
        return `Co-chairing ${bible.festival.name}, ${pFirst} and ${lFirst} bond over ${bible.festival.signatureActivity}, a flour smudge, and ${flannelTouch}. ${warningBeat}`;
      }
      return `Drafted for the festival, ${pFirst} and ${lFirst} ace ${bible.festival.signatureActivity} in ${flannelTouch} while ${companion.name} locks the shed. ${warningBeat}`;
    }

    // 1. Late-Night Hangout Confessional
    case 1: {
      if (satire === 1) {
        return `At ${lFirst}'s ${lWorld.hangout} in ${flannelTouch}, ${lFirst} opens his heart and admits he ${lFlaw}. ${warningBeat}`;
      }
      if (satire === 2) {
        return `Over empty mugs at ${lFirst}'s ${lWorld.hangout}, ${pFirst} adopts ${flannelTouch} as ${lFirst} admits he ${lFlaw}. ${warningBeat}`;
      }
      return `Over weightless cocoa mugs at ${lFirst}'s ${lWorld.hangout}, ${pFirst} yields to ${flannelTouch} while ${lFirst} admits he ${lFlaw}. ${warningBeat}`;
    }

    // 2. Meddling Town Conspiracy
    case 2: {
      if (satire === 1) {
        return `Nudged by ${eFirst} and ${companion.name}, ${pFirst} and ${lFirst} share ${bible.festival.signatureActivity} and easy laughter in ${flannelTouch}. ${warningBeat}`;
      }
      if (satire === 2) {
        return `${eFirst} and ${companion.name} rig festival errands until ${pFirst} wears ${flannelTouch} and enjoys ${bible.festival.signatureActivity} with ${lFirst}. ${warningBeat}`;
      }
      return `${eFirst} commits light municipal fraud trapping ${pFirst} and ${lFirst} in ${bible.festival.signatureActivity}, achieving full ${flannelTouch} conversion. ${warningBeat}`;
    }

    // 3. Rivals-to-Allies Montage
    default: {
      if (satire === 1) {
        return `Their rivalry over ${bible.festival.name} softens into effortless teamwork during ${bible.festival.signatureActivity} wrapped in ${flannelTouch}. ${warningBeat}`;
      }
      if (satire === 2) {
        return `Trading her ${pWorld.prop} for ${bible.festival.signatureActivity}, ${pFirst} melts into ${flannelTouch} beside ${lFirst} as ${companion.name} photobombs. ${warningBeat}`;
      }
      return `A sleigh-bell montage turns ${pFirst} and ${lFirst} into ${flannelTouch}-clad pros at ${bible.festival.signatureActivity} while ${eFirst} nods. ${warningBeat}`;
    }
  }
}

// ---------------------------------------------------------------------------
// 78-Minute Misunderstanding Builder (26–42 words, purely between the 2 leads)
// ---------------------------------------------------------------------------

function buildMisunderstanding(bible: StoryBible, satire: SatireTier): string {
  const [protagonist, loveInterest] = bible.characters;
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const { overheardFragment, innocentTruth } = bible.misunderstanding;
  const truth = lowerFirst(trimPeriod(innocentTruth));

  if (satire === 1) {
    return `${pFirst} overhears ${lFirst}: ${overheardFragment}—and packs her bags heartbroken. She leaves before he explains that ${truth}.`;
  }
  if (satire === 2) {
    return `Catching ${lFirst} say ${overheardFragment}—and asking zero questions—${pFirst} bolts into snow. She misses that ${truth}.`;
  }
  return `At minute 78:00, ${pFirst} overhears ${lFirst}: ${overheardFragment}—and flees on cue. Neither utters the ten-second truth: ${truth}.`;
}

// ---------------------------------------------------------------------------
// Act III Builders — 4 distinct structures (22–36 words, festival save & kiss)
// ---------------------------------------------------------------------------

function buildAct3(bible: StoryBible, satire: SatireTier, rng: Rng): string {
  const [protagonist, loveInterest, , elder, companion] = bible.characters;
  const pWorld = getProtagonistWorld(bible.protagonistOption.id);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const eFirst = shortElderName(elder.name);
  const talent = lowerFirst(trimPeriod(protagonist.secretTalent));
  const magicSuffix =
    bible.levers.magicalRealism === 3
      ? ` beneath Santa-approved snowfall`
      : bible.levers.magicalRealism === 2
        ? ` as snow falls on cue`
        : '';

  switch (pickIndex(rng, 4)) {
    // 0. Roadside Interception & Talent Payoff
    case 0: {
      if (satire === 1) {
        return `${eFirst} reveals the truth, and ${companion.name} guides ${pFirst} back to save ${bible.festival.name} with ${talent}. She ${pWorld.pivot} and kisses ${lFirst}${magicSuffix}.`;
      }
      if (satire === 2) {
        return `${companion.name} intercepts ${pFirst}'s car while ${eFirst} clears the mix-up, sending her back with ${talent}. Rescuing the finale, she kisses ${lFirst} and ${pWorld.pivot}${magicSuffix}.`;
      }
      return `${companion.name} blocks the highway while ${eFirst} sends ${pFirst} roaring back to save the festival via ${talent}. She ${pWorld.pivot} and kisses ${lFirst}${magicSuffix}.`;
    }

    // 1. Ninety-Second Festival Save
    case 1: {
      if (satire === 1) {
        return `Tipped off by ${eFirst}, ${pFirst} races into ${bible.town.landmark} and saves ${bible.festival.highStakesTradition} using ${talent}. Under glowing garland, she kisses ${lFirst} and chooses ${bible.town.name}${magicSuffix}.`;
      }
      if (satire === 2) {
        return `With ninety seconds before ${bible.festival.highStakesTradition} implodes, ${pFirst} deploys ${talent} to save the square. She kisses ${lFirst} to spontaneous four-part harmony${magicSuffix}.`;
      }
      return `Seconds before ${bible.festival.highStakesTradition} collapses, ${pFirst} storms ${bible.town.landmark} and unleashes ${talent}. She ${pWorld.pivot} and kisses ${lFirst}${magicSuffix}.`;
    }

    // 2. Grand Gesture at the Gazebo
    case 2: {
      if (satire === 1) {
        return `${lFirst} catches ${pFirst} before the highway, and her ${talent} turns ${bible.festival.name} into a triumph. They share a Christmas Eve kiss beneath glowing lights${magicSuffix}.`;
      }
      if (satire === 2) {
        return `After ${companion.name} herds them together to fix the mix-up, ${pFirst} rescues ${bible.festival.name} using ${talent}. They kiss beneath a single theatrical snowflake${magicSuffix}.`;
      }
      return `Once ${eFirst} forces one clarifying sentence, ${pFirst} sprints to ${bible.town.landmark} and saves the finale with ${talent}. She kisses ${lFirst} as caroling erupts${magicSuffix}.`;
    }

    // 3. Christmas Eve Miracle Finale
    default: {
      if (satire === 1) {
        return `Choosing ${bible.town.name} over her ${pWorld.oldLife}, ${pFirst} hurries back and saves ${bible.festival.highStakesTradition} with ${talent}. She and ${lFirst} kiss beside cheering neighbors${magicSuffix}.`;
      }
      if (satire === 2) {
        return `Ditching her suitcase at ${companion.name}'s nudge, ${pFirst} charges back and rescues ${bible.festival.highStakesTradition} via ${talent}. She kisses ${lFirst} beneath ${bible.town.landmark}'s glow${magicSuffix}.`;
      }
      return `Abandoning her ${pWorld.prop}, ${pFirst} rides ${companion.name}'s chaos back to save ${bible.festival.highStakesTradition} via ${talent}. She kisses ${lFirst} in full flannel enlightenment${magicSuffix}.`;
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
  const [protagonist, loveInterest, , elder, companion] = bible.characters;
  const pWorld = getProtagonistWorld(bible.protagonistOption.id);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const pLook = withArticle(shortWardrobe(protagonist.signatureWardrobe));
  const lLook = withArticle(shortWardrobe(loveInterest.signatureWardrobe));

  switch (pickIndex(rng, 5)) {
    // 0. Black Ice & Landmark Collision
    case 0:
      return {
        label: 'The Meet-Cute',
        title: `Black Ice & ${bible.town.landmark}`,
        setting: `EXT. ${bible.town.landmark.toUpperCase()} - LATE AFTERNOON. Golden-hour snow, zero slush, pristine town square.`,
        description:
          satire === 1
            ? `${pFirst} steps out in ${pLook}, juggling her ${pWorld.prop}, when ${companion.name} bounds over with a stolen mitten. She slips on frost and lands in ${lFirst}'s steady arms.`
            : satire === 2
              ? `${pFirst} wrangles her ${pWorld.prop} across an icy square in ${pLook}. ${companion.name} executes a textbook leash-tangle, launching her into ${lFirst}'s arms as he teases her shoes.`
              : `${pFirst} loses all signal the second her heel snaps outside ${bible.town.landmark}. ${companion.name} steals her ${pWorld.prop} and herds her into ${lFirst}, wearing ${lLook}.`,
        tropeTag: 'Heels on Black Ice',
      };

    // 1. The Last Parking Spot
    case 1:
      return {
        label: 'The Meet-Cute',
        title: `The Last Spot on Main Street`,
        setting: `EXT. ${bible.town.name.toUpperCase()} MAIN STREET - DUSK. Twinkling garlands, plowed curbs, one open space.`,
        description:
          satire === 1
            ? `${pFirst} eases her rental into the lone curb space outside ${bible.town.landmark} just as ${lFirst} signals from across the street. Their standoff melts when ${companion.name} hops inside her car.`
            : satire === 2
              ? `Fresh off her ${pWorld.oldLife}, ${pFirst} snags the last Main Street spot with ruthless precision, blocking ${lFirst} mid-errand. Their bumper standoff ends when ${companion.name} mediates from the hood.`
              : `${pFirst} executes a ruthless city merge into ${bible.town.name}'s lone open spot, cutting off ${lFirst} in ${lLook}. Before she can lecture him, ${companion.name} locks her keys inside.`,
        tropeTag: 'Small-Town Standoff',
      };

    // 2. The Spilled Cocoa Counter Mix-Up
    case 2:
      return {
        label: 'The Meet-Cute',
        title: `The Cocoa Counter Mix-Up`,
        setting: `INT. ${lWorld.hangout.toUpperCase()} - MORNING. Warm Edison bulbs, cinnamon steam, brass door bell.`,
        description:
          satire === 1
            ? `Ducking into ${lFirst}'s ${lWorld.hangout} from the wind, ${pFirst} reaches for the last spiced cocoa as he does. A splash misses her ${pWorld.prop}, sparking instant warm banter.`
            : satire === 2
              ? `Distracted by her ${pWorld.prop} inside ${lFirst}'s ${lWorld.hangout}, ${pFirst} grabs his peppermint cocoa and critiques the cinnamon to his face. ${lFirst} smirks in ${lLook}.`
              : `Charging into ${lFirst}'s ${lWorld.hangout} in ${pLook}, ${pFirst} collides with ${lFirst} in a slow-motion splash that misses both outfits. He hands her a suspiciously weightless cup.`,
        tropeTag: 'Spilled Cocoa Meet-Cute',
      };

    // 3. Mistaken Identity at the Hangout
    case 3:
      return {
        label: 'The Meet-Cute',
        title: `Mistaken Identity at ${lFirst}'s Place`,
        setting: `INT. ${lWorld.hangout.toUpperCase()} - AFTERNOON. Pine boughs, timber beams, and holiday prep.`,
        description:
          satire === 1
            ? `Sent by ${elder.name}, ${pFirst} arrives at ${lFirst}'s ${lWorld.hangout} and mistakes him for a hired hand until he reveals he runs the place. Her flustered apology earns a warm smile.`
            : satire === 2
              ? `Storming into ${lFirst}'s ${lWorld.hangout} with her ${pWorld.prop}, ${pFirst} lectures the guy holding his ${lWorld.craftProp}—before learning he's ${lFirst}, the ${lWorld.jobShort}. ${elder.name} beams nearby.`
              : `Mistaking ${lFirst} for a seasonal helper at his own ${lWorld.hangout}, ${pFirst} assigns him three urgent tasks. Unbothered in ${lLook}, ${lFirst} hands her his ${lWorld.craftProp}.`,
        tropeTag: 'Mistaken Identity',
      };

    // 4. Stranded Snowbank Rescue
    default:
      return {
        label: 'The Meet-Cute',
        title: `Snowbank Rescue on County Road 9`,
        setting: `EXT. ${bible.town.name.toUpperCase()} APPROACH ROAD - TWILIGHT. Cinematic flurries, zero bars, glowing headlights.`,
        description:
          satire === 1
            ? `When a drift slides ${pFirst}'s sedan off the road outside ${bible.town.name}, ${lFirst} pulls up with a tow chain and his ${lWorld.craftProp}. His steady kindness thaws her guard.`
            : satire === 2
              ? `Two miles from ${bible.town.name}, ${pFirst} loses traction and cell bars at once. ${lFirst} emerges from the flurries in ${lLook} with ${companion.name} shotgun, teasing her city tires.`
              : `Defeated by two inches of snow, ${pFirst} stands in ${pLook} waving her ${pWorld.prop} for signal. ${lFirst} tows her out while ${companion.name} claims the front seat.`,
        tropeTag: 'Blizzard Rescue',
      };
  }
}

function buildMontageScene(
  bible: StoryBible,
  satire: SatireTier,
  rng: Rng
): StandoutScene {
  const [protagonist, loveInterest, , elder, companion] = bible.characters;
  const pWorld = getProtagonistWorld(bible.protagonistOption.id);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const pLook = withArticle(shortWardrobe(protagonist.signatureWardrobe));
  const lFlaw = lowerFirst(trimPeriod(loveInterest.fatalFlaw));

  switch (pickIndex(rng, 5)) {
    // 0. Garland & Fairy-Light Blitz
    case 0:
      return {
        label: 'The Montage',
        title: `40,000 Lights Before Dusk`,
        setting: `EXT. ${bible.town.name.toUpperCase()} SQUARE - DAY. Upbeat acoustic jingle-bell folk score.`,
        description:
          satire === 1
            ? `During a lively afternoon of ${bible.festival.signatureActivity}, ${pFirst} and ${lFirst} string warm fairy lights around ${bible.town.landmark}. With her ${pWorld.prop} forgotten, ${pFirst} laughs freely.`
            : satire === 2
              ? `Set to royalty-free sleigh bells, ${pFirst} and ${lFirst} blitz through ${bible.festival.signatureActivity} and wrap every lamppost in sparkle. ${companion.name} gleefully tangles them both in garland.`
              : `In a dizzying montage of ${bible.festival.signatureActivity}, ${pFirst} and ${lFirst} hang 40,000 fairy lights with zero extension cords. ${companion.name} herds them under three mistletoe sprigs.`,
        tropeTag: '40,000 Fairy Lights',
      };

    // 1. Competitive Baking / Crafting Showdown
    case 1:
      return {
        label: 'The Montage',
        title: `The ${bible.festival.name} Showdown`,
        setting: `INT. ${lWorld.hangout.toUpperCase()} - AFTERNOON. Warm hearth glow, flying powdered sugar, playful rivalry.`,
        description:
          satire === 1
            ? `Inside ${lFirst}'s ${lWorld.hangout}, friendly competition over ${bible.festival.signatureActivity} turns into flour-dusted aprons and shared stories. Beside ${lFirst}, ${pFirst} remembers creating without a deadline.`
            : satire === 2
              ? `A heated ${bible.festival.signatureActivity} contest at ${lFirst}'s ${lWorld.hangout} escalates into an obligatory flour smudge across ${pFirst}'s nose. Even a driven ${pWorld.jobShort} melts when ${companion.name} steals frosting.`
              : `Determined to out-craft a ${lWorld.jobShort} at his ${lWorld.hangout}, ${pFirst} attacks ${bible.festival.signatureActivity} fiercely—until ${lFirst} lands a flour smudge and ${elder.name} declares a tie.`,
        tropeTag: 'Playful Flour Smudge',
      };

    // 2. The Flannel & Knitwear Conversion
    case 2:
      return {
        label: 'The Montage',
        title: `Operation: Structural Buffalo Plaid`,
        setting: `INT./EXT. ${bible.town.name.toUpperCase()} GENERAL STORE - DAY. Bouncy winter-folk montage.`,
        description:
          satire === 1
            ? `Seeing ${pFirst} shiver during ${bible.festival.signatureActivity}, ${lFirst} drags her into town for real boots. By sunset, she swaps city armor for ${pLook} and effortless warmth.`
            : satire === 2
              ? `Cut by cut during ${bible.festival.signatureActivity}, ${pFirst}'s sharp silhouette softens into ${pLook} while ${lFirst} approves every scarf. Her ${pWorld.prop} stays zipped away as ${companion.name} models plaid.`
              : `Between rounds of ${bible.festival.signatureActivity}, ${bible.town.name} converts ${pFirst} from her ${pWorld.oldLife} into ${pLook}. By beat four, she gestures passionately with a weightless cocoa cup.`,
        tropeTag: 'Peak Flannel Conversion',
      };

    // 3. Snowed-In Candlelight Power Outage
    case 3:
      return {
        label: 'The Montage',
        title: `Candlelit Power Outage`,
        setting: `INT. ${lWorld.hangout.toUpperCase()} - NIGHT. Flickering beeswax candles, frosted panes, crackling hearth.`,
        description:
          satire === 1
            ? `When a squall dims the lights at ${lFirst}'s ${lWorld.hangout}, they pause ${bible.festival.signatureActivity} by the fire. He admits he ${lFlaw}, and she confesses her loneliness.`
            : satire === 2
              ? `A suspiciously local outage traps ${pFirst} and ${lFirst} in his ${lWorld.hangout} with candles and cider. ${lFirst} admits he ${lFlaw} while ${companion.name} blocks the door.`
              : `With the transformer failing on cue, ${pFirst} and ${lFirst} sit under gallery-grade candlelight. ${lFirst} confesses he ${lFlaw} while ${elder.name} lingers suspiciously near the breaker box.`,
        tropeTag: 'Candlelit Confessional',
      };

    // 4. Town-Wide Last-Minute Rescue Mission
    default:
      return {
        label: 'The Montage',
        title: `All Hands for ${bible.festival.name}`,
        setting: `INT./EXT. ${bible.town.name.toUpperCase()} SQUARE - LATE AFTERNOON. Sweeping holiday brass score.`,
        description:
          satire === 1
            ? `When a key delivery stalls in the snow, ${pFirst} and ${lFirst} rally neighbors from his ${lWorld.hangout} to ${bible.town.landmark}. Pairing their strengths turns chaos into pure joy.`
            : satire === 2
              ? `With ${bible.festival.signatureActivity} near disaster, ${pFirst} pairs her ${pWorld.jobShort} instincts with ${lFirst} and his ${lWorld.craftProp}. Half of ${bible.town.name} pitches in while ${companion.name} supervises.`
              : `Facing a catastrophic tinsel shortage, ${pFirst} and ${lFirst} mobilize the entire zip code for ${bible.festival.signatureActivity}. ${pFirst} realizes this chaotic town beats her ${pWorld.oldLife}.`,
        tropeTag: 'Small-Town Teamwork',
      };
  }
}

function buildClimaxScene(
  bible: StoryBible,
  satire: SatireTier,
  rng: Rng
): StandoutScene {
  const [protagonist, loveInterest, , elder, companion] = bible.characters;
  const pWorld = getProtagonistWorld(bible.protagonistOption.id);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const talent = lowerFirst(trimPeriod(protagonist.secretTalent));

  switch (pickIndex(rng, 5)) {
    // 0. Midnight Gazebo Countdown
    case 0:
      return {
        label: 'The Festival Climax',
        title: `Midnight at ${bible.festival.name}`,
        setting: `EXT. ${bible.town.landmark.toUpperCase()} - CHRISTMAS EVE NIGHT. 40,000 fairy lights against a velvet sky.`,
        description:
          satire === 1
            ? `As the clock ticks toward ${bible.festival.highStakesTradition}, ${pFirst} steps forward using ${talent} to unite ${bible.town.name}. At midnight, she ${pWorld.pivot} and kisses ${lFirst}.`
            : satire === 2
              ? `With ninety seconds left before ${bible.festival.highStakesTradition}, ${pFirst} deploys ${talent} to save the square. A single theatrical snowflake lands right on cue as she kisses ${lFirst}.`
              : `Seconds before chaos wrecks ${bible.festival.highStakesTradition}, ${pFirst} rescues ${bible.town.name} with ${talent} while ${shortElderName(elder.name)} winks skyward. She ${pWorld.pivot} and kisses ${lFirst}.`,
        tropeTag: 'Midnight Countdown',
      };

    // 1. The Secret-Talent Showstopper
    case 1:
      return {
        label: 'The Festival Climax',
        title: `The Ninety-Second Showstopper`,
        setting: `EXT. ${bible.town.name.toUpperCase()} FESTIVAL STAGE - CHRISTMAS EVE. Hushed crowd, glowing evergreen archway.`,
        description:
          satire === 1
            ? `When ${bible.festival.highStakesTradition} hits a snag, ${lFirst} hands ${pFirst} his ${lWorld.craftProp} and smiles. Unleashing ${talent}, she brings ${bible.town.name} to its feet and kisses ${lFirst}.`
            : satire === 2
              ? `Just as ${bible.festival.highStakesTradition} unravels, ${pFirst} unveils the Chekhov's gun of ${talent} to thunderous applause. Dropping her ${pWorld.prop} for good, she kisses ${lFirst} onstage.`
              : `With zero rehearsal and pure adrenaline, ${pFirst} hijacks ${bible.festival.highStakesTradition} using ${talent}, moving ${shortElderName(elder.name)} to peppermint tears. The whole square erupts as she kisses ${lFirst}.`,
        tropeTag: 'Hidden Talent Payoff',
      };

    // 2. The Highway Turnaround
    case 2:
      return {
        label: 'The Festival Climax',
        title: `U-Turn at the ${bible.town.name} Sign`,
        setting: `EXT. ${bible.town.name.toUpperCase()} TOWN LINE - CHRISTMAS EVE. Headlights slicing fresh snowfall.`,
        description:
          satire === 1
            ? `Halfway back to her ${pWorld.oldLife}, ${pFirst} spins the car around for ${bible.town.name}. Racing in, she saves ${bible.festival.highStakesTradition} with ${talent} and kisses ${lFirst}.`
            : satire === 2
              ? `Blocked from the highway by ${companion.name}, ${pFirst} charges back to ${bible.town.landmark}. Saving the finale via ${talent}, she ${pWorld.pivot} and kisses ${lFirst}.`
              : `Executing a snowy U-turn defying rental insurance, ${pFirst} barrels back into ${bible.town.name}. Deploying ${talent} at full sprint, she kisses ${lFirst} while ${companion.name} takes a victory lap.`,
        tropeTag: 'Grand Turnaround',
      };

    // 3. Live Local-Cable Miracle
    case 3:
      return {
        label: 'The Festival Climax',
        title: `Live From ${bible.town.landmark}`,
        setting: `EXT. ${bible.town.landmark.toUpperCase()} - CHRISTMAS EVE NIGHT. Channel 4 camera beside the town tree.`,
        description:
          satire === 1
            ? `With local cameras rolling on ${bible.festival.name}, ${pFirst} joins ${lFirst} and saves ${bible.festival.highStakesTradition} using ${talent}. Speaking from the heart, she kisses her favorite ${lWorld.jobShort}.`
            : satire === 2
              ? `Live on ${bible.town.name}'s Channel 4 special, ${pFirst} rescues ${bible.festival.highStakesTradition} with ${talent} as snow starts on cue. She kisses ${lFirst} while the anchor pans away.`
              : `Broadcast on local cable, ${pFirst} salvages ${bible.festival.highStakesTradition} via ${talent} and crashes the station switchboard. She ${pWorld.pivot} and kisses ${lFirst} live on air.`,
        tropeTag: 'Small-Town Broadcast',
      };

    // 4. Candlelit Town-Square Finale
    default:
      return {
        label: 'The Festival Climax',
        title: `Snowfall Over ${bible.town.name}`,
        setting: `EXT. ${bible.town.name.toUpperCase()} TOWN SQUARE - CHRISTMAS EVE. Paper lanterns swaying beneath fresh snow.`,
        description:
          satire === 1
            ? `Under glowing lanterns outside ${bible.town.landmark}, ${pFirst} saves ${bible.festival.highStakesTradition} with ${talent}. As gentle snow falls, she ${pWorld.pivot} and kisses ${lFirst}.`
            : satire === 2
              ? `Surrounded by candlelit neighbors in ${bible.town.name}, ${pFirst} pulls off ${bible.festival.highStakesTradition} via ${talent} as snow falls from clear skies. She and ${lFirst} share a picture-perfect kiss.`
              : `As ${bible.town.name} gathers around ${bible.town.landmark}, ${pFirst} clinches ${bible.festival.highStakesTradition} with ${talent} while ${shortElderName(elder.name)} nods knowingly. She kisses ${lFirst} beneath legally deniable Christmas snowfall.`,
        tropeTag: 'Miraculous Snowfall Kiss',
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
  const [protagonist, loveInterest, fiance, elder, companion] = bible.characters;
  const template = bible.coldReadTemplate;
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const fFirst = firstName(fiance.name);

  const tokens: Record<string, string> = {
    protagonist: pFirst,
    loveInterest: lFirst,
    town: bible.town.name,
    festival: bible.festival.name,
    fiance: fFirst,
    elder: elder.name,
    companion: companion.name,
    wardrobe: withArticle(shortWardrobe(protagonist.signatureWardrobe)),
    landmark: bible.town.landmark,
  };

  const toneKey =
    satire === 1 ? 'cozy' : satire === 2 ? 'winking' : 'unhinged';

  return {
    sceneTitle: template.sceneTitle,
    setting: interpolateTemplate(template.settingTemplate, tokens),
    roleA: `${protagonist.name} (${protagonist.roleLabel} — brisk, determined, secretly melting)`,
    roleB: `${loveInterest.name} (${loveInterest.roleLabel} — warm, wry, inexplicably immune to cold)`,
    lines: template.lines.map((line) => ({
      speaker: line.speaker,
      direction: line.direction,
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
    logline: buildLogline(bible, satire, rng),
    townName: `${bible.town.name}, ${bible.town.stateOrRegion}`,
    townMotto: bible.town.motto,
    acts: {
      act1: buildAct1(bible, satire, rng),
      act2: buildAct2(bible, satire, rng),
      misunderstanding78Min: buildMisunderstanding(bible, satire),
      act3: buildAct3(bible, satire, rng),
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
