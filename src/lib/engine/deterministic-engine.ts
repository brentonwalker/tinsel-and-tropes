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

/**
 * Returns a natural, un-bracketed crisis phrase without mechanical
 * "(Crisis Label: ...)" formatting. Honors a user-locked crisis if set.
 */
function resolveCrisisPhrase(bible: StoryBible): string {
  const lockedCrisis = bible.levers.lockedFields?.crisis?.trim();
  if (lockedCrisis) {
    // Strip any legacy "Label: detail" prefix so it weaves cleanly into prose.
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
// Strict "No Cheating Unless Diabolical" Morality Helpers
// ---------------------------------------------------------------------------

type FianceMoralityTier = 'amicable' | 'ultimatum' | 'diabolical';

function getFianceMoralityTier(fianceAwfulness: number): FianceMoralityTier {
  if (fianceAwfulness <= 2) return 'amicable';
  if (fianceAwfulness === 3) return 'ultimatum';
  return 'diabolical';
}

function buildAct2FianceBeat(
  bible: StoryBible,
  satire: SatireTier
): string {
  const [protagonist, , fiance] = bible.characters;
  const pFirst = firstName(protagonist.name);
  const tier = getFianceMoralityTier(bible.levers.fianceAwfulness);

  if (tier === 'amicable') {
    if (satire === 1) {
      return `On an honest call, ${pFirst} and ${fiance.name} part ways amicably before feelings go further.`;
    }
    if (satire === 2) {
      return `Obeying holiday-movie ethics, ${pFirst} and ${fiance.name} end their engagement politely on a mature video call.`;
    }
    return `To appease Standards & Practices, ${pFirst} and ${fiance.name} hold a healthy breakup call before mistletoe deploys.`;
  }

  if (tier === 'ultimatum') {
    if (satire === 1) {
      return `Meanwhile, ${fiance.name} delivers a pompous ultimatum and ends their engagement by voicemail, freeing ${pFirst}.`;
    }
    if (satire === 2) {
      return `Right on cue, ${fiance.name} fires off a condescending ultimatum voicemail ending their engagement first.`;
    }
    return `Enter ${fiance.name}, who dumps ${pFirst} via a 47-second Bluetooth voice memo—officially clearing her conscience.`;
  }

  // diabolical (fianceAwfulness >= 4)
  if (satire === 1) {
    return `Behind ${pFirst}'s back, ${fiance.name} sets a heartless holiday sabotage scheme in motion.`;
  }
  if (satire === 2) {
    return `Escalating to full villain, ${fiance.name} launches a secret holiday sabotage scheme behind ${pFirst}'s back.`;
  }
  return `Going full Christmas-Eve supervillain, ${fiance.name} launches a diabolical town-sabotage plot even the dog clocks.`;
}

function buildAct3FianceResolution(
  bible: StoryBible,
  satire: SatireTier
): string {
  const [, , fiance] = bible.characters;
  const tier = getFianceMoralityTier(bible.levers.fianceAwfulness);

  if (tier === 'amicable') {
    return satire === 1
      ? `having parted amicably with ${fiance.name}`
      : `cleanly parted from ${fiance.name}`;
  }
  if (tier === 'ultimatum') {
    return satire === 1
      ? `freed by ${fiance.name}'s ultimatum`
      : `unburdened by ${fiance.name}'s voicemail breakup`;
  }
  return satire === 1
    ? `having handed back ${fiance.name}'s ring`
    : `having returned ${fiance.name}'s ring on the spot`;
}

function buildFianceVillainArc(
  bible: StoryBible,
  satire: SatireTier,
  rng: Rng
): FianceVillainArc | undefined {
  const tier = getFianceMoralityTier(bible.levers.fianceAwfulness);
  if (tier === 'amicable') {
    return undefined;
  }

  const [protagonist, , fiance] = bible.characters;
  const pFirst = firstName(protagonist.name);
  const scheme = lowerFirst(trimPeriod(bible.fianceScheme));

  if (tier === 'ultimatum') {
    const theCrime =
      satire === 1
        ? `${fiance.name} ${scheme}, treating ${bible.town.name} like an inconvenient layover.`
        : satire === 2
          ? `${fiance.name} ${scheme} and demands ${pFirst} abandon ${bible.festival.name} before Friday.`
          : `${fiance.name} ${scheme}, furious that ${bible.town.name} lacks valet parking and fiber Wi-Fi.`;

    const caughtRedHanded =
      satire === 1
        ? `He delivers a pompous ultimatum and ends the engagement by voicemail, cleanly freeing ${pFirst} before any kiss.`
        : satire === 2
          ? `He fires off a condescending ultimatum voice memo calling off the engagement first—conveniently clearing ${pFirst}'s conscience.`
          : `He dumps ${pFirst} via a 47-second Bluetooth voice memo when she chooses ${bible.town.name}, officially releasing her for small-town romance.`;

    const karmicExit =
      satire === 1
        ? `${fiance.name} stomps back to the city muttering about valet parking and Q4 metrics.`
        : satire === 2
          ? `Refusing to learn a single lesson, ${fiance.name} stomps back to the city muttering about valet parking and Q4 metrics.`
          : `${fiance.name} stomps back to the city in Italian loafers, muttering about valet parking, Q4 metrics, and the audacity of holiday cheer.`;

    return {
      statusLabel: 'ULTIMATUM FIANCÉ',
      theCrime,
      caughtRedHanded,
      karmicExit,
    };
  }

  // diabolical (fianceAwfulness >= 4)
  const theCrime =
    satire === 1
      ? `Behind ${pFirst}'s back, ${fiance.name} secretly ${scheme} right on the eve of ${bible.festival.name}.`
      : satire === 2
        ? `Going full holiday villain behind ${pFirst}'s back, ${fiance.name} secretly ${scheme} without an ounce of remorse.`
        : `Achieving peak Christmas-Eve supervillainy behind ${pFirst}'s back, ${fiance.name} secretly ${scheme} while bragging into his Bluetooth earpiece.`;

  const exposures = [
    `A live hot-mic at the ${bible.town.name} gazebo broadcasts his entire scheme to the square, prompting ${pFirst} to hand back the ring on the spot.`,
    `His leaked demolition contract lands on the inn lobby desk in front of the whole town, prompting ${pFirst} to hand back the ring on the spot.`,
    `Caught red-handed bragging on local cable outside ${bible.town.landmark}, he is dumped immediately as ${pFirst} hands back the ring on the spot.`,
  ];

  const exits = [
    `His luxury SUV gets towed straight out of town by the municipal snowplow while he threatens to sue the entire zip code.`,
    `His prized corporate merger implodes live on air as the town cheers, leaving him fuming and completely unrepentant.`,
    `He flees down the interstate refusing to apologize while furiously clutching his Bluetooth earpiece and cursing ${bible.town.name}.`,
  ];

  return {
    statusLabel: 'UNREDEEMABLE VILLAIN',
    theCrime,
    caughtRedHanded: exposures[pickIndex(rng, exposures.length)],
    karmicExit: exits[pickIndex(rng, exits.length)],
  };
}

// ---------------------------------------------------------------------------
// Logline Builders — 6 genuinely distinct narrative structures
// ---------------------------------------------------------------------------

function buildLogline(
  bible: StoryBible,
  satire: SatireTier,
  rng: Rng
): string {
  const [protagonist, loveInterest, fiance] = bible.characters;
  const pWorld = getProtagonistWorld(bible.protagonistOption.id);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const fFirst = firstName(fiance.name);
  const crisis = resolveCrisisPhrase(bible);
  const townFull = `${bible.town.name}, ${bible.town.stateOrRegion}`;
  const town = bible.town.name;
  const tier = getFianceMoralityTier(bible.levers.fianceAwfulness);

  const fianceDescriptor =
    tier === 'amicable'
      ? `well-meaning city fiancé ${fiance.name}`
      : tier === 'ultimatum'
        ? `pompous city fiancé ${fiance.name}`
        : `diabolical city fiancé ${fiance.name}`;

  const structureIndex = pickIndex(rng, 6);

  switch (structureIndex) {
    // 0. Reluctant Homecoming
    case 0: {
      if (satire === 1) {
        return `Returning to snow-dusted ${townFull} for the first time in years, ${pWorld.jobShort} ${protagonist.name} gets swept up in ${crisis}—and unexpectedly drawn to ${loveInterest.name}, the local ${lWorld.jobShort} who makes her rethink her ${pWorld.oldLife}.`;
      }
      if (satire === 2) {
        return `${protagonist.name} swore she would only spend forty-eight hours back in ${town}, yet ${crisis} quickly derails her ${pWorld.oldLife}—testing her engagement to ${fianceDescriptor}—the moment ${lWorld.jobShort} ${lFirst} hands her a bottomless mug of cocoa.`;
      }
      return `Dragged back to ${town} clutching her ${pWorld.prop} in heels unsuited for winter physics, ${protagonist.name} gets cornered into ${crisis}, forcing her to navigate ${fianceDescriptor} while resisting ${lFirst}'s coatless flannel.`;
    }

    // 1. Ticking-Clock Crisis Open
    case 1: {
      if (satire === 1) {
        return `With Christmas Eve fast approaching and ${crisis} hanging in the balance, ${pWorld.jobShort} ${protagonist.name} teams up with ${lWorld.jobShort} ${loveInterest.name} in ${townFull}, discovering that the holiday miracle she needs most might be right in front of her.`;
      }
      if (satire === 2) {
        return `Nothing derails ${protagonist.name}'s ${pWorld.oldLife} like ${crisis}—especially when she's stuck in ${town} with zero cell bars, a distant fiancé named ${fFirst}, and ${loveInterest.name}, a devastatingly patient ${lWorld.jobShort} with opinions about slowing down.`;
      }
      return `The countdown is on: ${crisis} has ${town} in full tinsel panic, leaving ${pWorld.jobShort} ${protagonist.name} seventy-two hours to guard her ${pWorld.prop}, resolve things with ${fianceDescriptor}, and survive ${lFirst}'s aggressive small-town competence.`;
    }

    // 2. Forced Co-Chairs
    case 2: {
      if (satire === 1) {
        return `Drafted into an unlikely partnership over ${crisis}, ${protagonist.name} and ${loveInterest.name} clash over every detail in ${town}—until late nights at ${lFirst}'s ${lWorld.hangout} turn their rivalry into the warmest connection of the season.`;
      }
      if (satire === 2) {
        return `When ${town} drafts ${pWorld.jobShort} ${protagonist.name} and stubborn ${lWorld.jobShort} ${loveInterest.name} to tackle ${crisis} together, ${pFirst}'s ${pWorld.prop} collides with ${lFirst}'s folksy charm while ${fianceDescriptor} waits back in the city.`;
      }
      return `Trapped as unwilling co-chairs in charge of ${crisis}, ${protagonist.name} and ${loveInterest.name} must survive synchronized wreath-hanging, a meddling village in ${town}, and ${fianceDescriptor}'s inability to survive without artisanal valet parking.`;
    }

    // 3. Blizzard Detour & City Fiancé
    case 3: {
      if (satire === 1) {
        return `A winter detour strands ${protagonist.name} in charming ${townFull} while her fiancé ${fiance.name} stays glued to the city, leaving her to pitch in on ${crisis} alongside ${loveInterest.name}—and rethink her ${pWorld.oldLife}.`;
      }
      if (satire === 2) {
        return `After a suspiciously localized storm traps ${protagonist.name} in ${town} while ${fianceDescriptor} stays put in the city, she gets roped into ${crisis} with ${lWorld.jobShort} ${loveInterest.name} and rapidly forgets her ${pWorld.oldLife}.`;
      }
      return `Two inches of ornamental snow strand ${protagonist.name} in ${town} while ${fianceDescriptor} schedules a Christmas Eve synergy call, leaving ${pFirst} to tackle ${crisis} at ${lFirst}'s ${lWorld.hangout} and discover that flannel beats everything.`;
    }

    // 4. Town-Eye View
    case 4: {
      if (satire === 1) {
        return `In ${townFull}, everyone knows ${crisis} will take a little holiday magic—and the whole town is quietly rooting for ${pWorld.jobShort} ${protagonist.name} and local ${lWorld.jobShort} ${loveInterest.name} to find more than a solution before Christmas Eve.`;
      }
      if (satire === 2) {
        return `The tight-knit citizens of ${town} have two holiday goals: pulling off ${crisis} and subtly ensuring ${pWorld.jobShort} ${protagonist.name} finds her true match in ${loveInterest.name} once things wrap up cleanly with ${fiance.name}.`;
      }
      return `In ${town}, a village with suspiciously zero traffic and infinite fairy lights, ${crisis} becomes the locals' excuse to trap ${protagonist.name} in a gazebo with ${lFirst} until she resolves things with ${fiance.name} and ${pWorld.pivot}.`;
    }

    // 5. Undercover / Secret Agenda
    default: {
      if (satire === 1) {
        return `${protagonist.name} arrives in ${townFull} determined to handle ${crisis} quietly and return to ${fiance.name} by Monday, never expecting ${lWorld.jobShort} ${loveInterest.name} to thaw her guarded heart.`;
      }
      if (satire === 2) {
        return `Sent to ${town} with her ${pWorld.prop} and a strict deadline around ${crisis}, ${protagonist.name} tries to keep things strictly professional—until ${loveInterest.name} wrecks her exit strategy and makes her question her future with ${fFirst}.`;
      }
      return `${protagonist.name} sneaks into ${town} with her ${pWorld.prop} to resolve ${crisis} on her own terms, only to get outmaneuvered by a possibly supernatural elder, ${lFirst}'s rugged jawline, and ${fianceDescriptor}'s terrible timing.`;
    }
  }
}

// ---------------------------------------------------------------------------
// Act I Builders — 4 distinct structures (2 crisp sentences max)
// ---------------------------------------------------------------------------

function buildAct1(bible: StoryBible, satire: SatireTier, rng: Rng): string {
  const [protagonist, loveInterest, , elder, companion] = bible.characters;
  const pWorld = getProtagonistWorld(bible.protagonistOption.id);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const crisis = resolveCrisisPhrase(bible);
  const magicTag =
    bible.levers.magicalRealism === 3
      ? ` as ${elder.name} smiles knowingly`
      : bible.levers.magicalRealism === 2
        ? ` as the clock chimes thirteen`
        : '';

  const pattern = pickIndex(rng, 4);

  switch (pattern) {
    // 0. Cell-Signal Arrival & Landmark Collision
    case 0: {
      if (satire === 1) {
        return `${protagonist.name} arrives in ${bible.town.name}, hoping to wrap up ${crisis} in forty-eight hours. Outside ${bible.town.landmark}, ${companion.name} tumbles her straight into ${loveInterest.name}'s steady arms${magicTag}.`;
      }
      if (satire === 2) {
        return `${protagonist.name} enters ${bible.town.name} with zero cell bars, vowing to finish ${crisis} by Friday. At ${bible.town.landmark}, ${companion.name}'s leash-tangle drops her and her ${pWorld.prop} into ${loveInterest.name}'s arms${magicTag}.`;
      }
      return `${protagonist.name} skids into ${bible.town.name} on two inches of ornamental snow en route to ${crisis}. Outside ${bible.town.landmark}, ${companion.name} swipes her glove and herds her into flannel-clad ${loveInterest.name}${magicTag}.`;
    }

    // 1. Storm-Trapped & Guarded First Impression
    case 1: {
      if (satire === 1) {
        return `A sudden flurry traps ${protagonist.name} in ${bible.town.name} to tackle ${crisis}. When ${loveInterest.name} offers warm cocoa at his ${lWorld.hangout}, ${pFirst} insists she needs no help—while ${companion.name} refuses to leave${magicTag}.`;
      }
      if (satire === 2) {
        return `Stranded in ${bible.town.name} with zero bars over ${crisis}, ${protagonist.name} clashes instantly with small-town pace. Enter ${loveInterest.name}, rescuing her from a snowbank with a polite lecture about slowing down${magicTag}.`;
      }
      return `Before ${protagonist.name} can unpack her ${pWorld.prop} for ${crisis}, ${elder.name} quietly cancels ${bible.town.name}'s lone tow truck. Stranded in city heels, ${pFirst} collides with coatless ${loveInterest.name} while ${companion.name} steals her keys${magicTag}.`;
    }

    // 2. Town-Square Spectacle Open
    case 2: {
      if (satire === 1) {
        return `${bible.town.landmark} is abuzz over ${crisis} when ${protagonist.name} arrives in ${bible.town.name}. One stray wreath and a nudge from ${companion.name} leave her face-to-face with guarded ${lWorld.jobShort} ${loveInterest.name}${magicTag}.`;
      }
      if (satire === 2) {
        return `${protagonist.name} marches into ${bible.town.name}'s hubbub over ${crisis}, clutching her ${pWorld.prop}. Within minutes, ${companion.name} triggers a black-ice collision with ${loveInterest.name} over spiced cider${magicTag}.`;
      }
      return `The second ${protagonist.name} hits ${bible.town.name} to manage ${crisis}, the square watches her battle slush in designer heels. ${loveInterest.name} catches her one-handed while balancing his ${lWorld.craftProp}${magicTag}.`;
    }

    // 3. Deadline Clash
    default: {
      if (satire === 1) {
        return `Determined to resolve ${crisis} and get back to her ${pWorld.oldLife}, ${protagonist.name} arrives strictly on business. Outside ${bible.town.landmark}, ${loveInterest.name} and ${companion.name} spark an unforgettable meet-cute${magicTag}.`;
      }
      if (satire === 2) {
        return `${protagonist.name} arrives in ${bible.town.name} swearing ${crisis} won't cost her weekend. One frosty run-in with ${loveInterest.name} and ${companion.name} at ${bible.town.landmark} wrecks her forty-eight-hour exit plan${magicTag}.`;
      }
      return `${protagonist.name} storms into ${bible.town.name} bringing full ${pWorld.oldLife} energy to ${crisis}, unaware ${elder.name} booked her all week. When ${companion.name} trips her into ${lFirst}'s chest, her ${pWorld.prop} hits the snow${magicTag}.`;
    }
  }
}

// ---------------------------------------------------------------------------
// Act II Builders — 4 distinct structures (2 crisp sentences max)
// ---------------------------------------------------------------------------

function buildAct2(bible: StoryBible, satire: SatireTier, rng: Rng): string {
  const [protagonist, loveInterest, , elder, companion] = bible.characters;
  const pWorld = getProtagonistWorld(bible.protagonistOption.id);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const lFlaw = lowerFirst(trimPeriod(loveInterest.fatalFlaw));
  const fianceBeat = buildAct2FianceBeat(bible, satire);

  const flannelTouch =
    bible.levers.flannelDensity >= 4
      ? 'matching buffalo plaid'
      : bible.levers.flannelDensity >= 2
        ? 'borrowed cozy knitwear'
        : 'softened city cashmere';

  const pattern = pickIndex(rng, 4);

  switch (pattern) {
    // 0. Festival Prep Montage & Fiancé Beat
    case 0: {
      if (satire === 1) {
        return `Co-chairing ${bible.festival.name}, ${pFirst} and ${lFirst} trade her ${pWorld.oldLife} for ${bible.festival.signatureActivity} and ${flannelTouch}. ${fianceBeat}`;
      }
      if (satire === 2) {
        return `Forced to co-chair ${bible.festival.name}, ${pFirst} and ${lFirst} survive ${bible.festival.signatureActivity}, a playful flour smudge, and ${flannelTouch}. ${fianceBeat}`;
      }
      return `Drafted into ${bible.festival.name}, ${pFirst} and ${lFirst} crush ${bible.festival.signatureActivity} in ${flannelTouch} while ${companion.name} locks the ornament shed. ${fianceBeat}`;
    }

    // 1. Late-Night Hangout Confessional
    case 1: {
      if (satire === 1) {
        return `At ${lFirst}'s ${lWorld.hangout} after ${bible.festival.signatureActivity} in ${flannelTouch}, ${lFirst} opens his guarded heart and confesses why he ${lFlaw}. ${fianceBeat}`;
      }
      if (satire === 2) {
        return `Between ${bible.festival.signatureActivity} and empty coffee cups at ${lFirst}'s ${lWorld.hangout}, ${pFirst} adopts ${flannelTouch} and gets ${lFirst} to admit he ${lFlaw}. ${fianceBeat}`;
      }
      return `Over weightless cocoa mugs at ${lFirst}'s ${lWorld.hangout}, ${pFirst} yields to ${flannelTouch} while ${lFirst} confesses he ${lFlaw}. ${fianceBeat}`;
    }

    // 2. Meddling Town Conspiracy
    case 2: {
      if (satire === 1) {
        return `Nudged by ${elder.name} and ${companion.name}, ${pFirst} and ${lFirst} dive into ${bible.festival.signatureActivity} in ${flannelTouch} and easy laughter. ${fianceBeat}`;
      }
      if (satire === 2) {
        return `${elder.name} and ${companion.name} transparently rig ${bible.festival.name} errands until ${pFirst} wears ${flannelTouch} and enjoys ${bible.festival.signatureActivity} with ${lFirst}. ${fianceBeat}`;
      }
      return `${elder.name} commits light municipal fraud to trap ${pFirst} and ${lFirst} in ${bible.festival.signatureActivity}, achieving full ${flannelTouch} conversion by Thursday. ${fianceBeat}`;
    }

    // 3. Rivals-to-Allies Montage
    default: {
      if (satire === 1) {
        return `Their tug-of-war over ${bible.festival.name} softens into effortless teamwork during ${bible.festival.signatureActivity} wrapped in ${flannelTouch}. ${fianceBeat}`;
      }
      if (satire === 2) {
        return `Trading her ${pWorld.prop} for ${bible.festival.signatureActivity}, ${pFirst} melts into ${flannelTouch} beside ${lFirst} while ${companion.name} photobombs every glance. ${fianceBeat}`;
      }
      return `A sleigh-bell montage turns ${pFirst} and ${lFirst} into ${flannelTouch}-clad masters of ${bible.festival.signatureActivity} around his ${lWorld.craftProp} as ${elder.name} nods. ${fianceBeat}`;
    }
  }
}

// ---------------------------------------------------------------------------
// 78-Minute Misunderstanding Builder (2 crisp sentences max)
// ---------------------------------------------------------------------------

function buildMisunderstanding(bible: StoryBible, satire: SatireTier): string {
  const [protagonist, loveInterest, fiance] = bible.characters;
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const { overheardFragment, innocentTruth } = bible.misunderstanding;
  const tier = getFianceMoralityTier(bible.levers.fianceAwfulness);
  const truth = lowerFirst(trimPeriod(innocentTruth));

  const ringTag =
    tier === 'diabolical'
      ? ` right after exposing ${fiance.name}'s scheme and handing back his ring`
      : '';

  if (satire === 1) {
    return `Overhearing only ${overheardFragment}, ${pFirst} packs her bags heartbroken${ringTag}. She leaves before ${lFirst} can explain ${truth}.`;
  }
  if (satire === 2) {
    return `Catching only ${overheardFragment} and refusing a single follow-up question, ${pFirst} bolts into the snow${ringTag}. She completely misses that ${truth}.`;
  }
  return `At minute 78:00, ${pFirst} overhears ${overheardFragment} and flees on cue${ringTag}. Neither lead utters the 10-second truth: ${truth}.`;
}

// ---------------------------------------------------------------------------
// Act III Builders — 4 distinct structures (2 crisp sentences max, smooth prose)
// ---------------------------------------------------------------------------

function buildAct3(bible: StoryBible, satire: SatireTier, rng: Rng): string {
  const [protagonist, loveInterest, , elder, companion] = bible.characters;
  const pWorld = getProtagonistWorld(bible.protagonistOption.id);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const talent = lowerFirst(trimPeriod(protagonist.secretTalent));
  const fianceResCap = upperFirst(buildAct3FianceResolution(bible, satire));
  const magicSuffix =
    bible.levers.magicalRealism === 3
      ? ` beneath a suspiciously Santa-approved snowfall`
      : bible.levers.magicalRealism === 2
        ? ` as snow begins falling right on cue`
        : '';

  const pattern = pickIndex(rng, 4);

  switch (pattern) {
    // 0. Roadside Interception & Talent Payoff
    case 0: {
      if (satire === 1) {
        return `${elder.name} reveals the truth, and ${companion.name} guides ${pFirst} back to save ${bible.festival.name} with ${talent}. ${fianceResCap}, she ${pWorld.pivot} and kisses ${lFirst}${magicSuffix}.`;
      }
      if (satire === 2) {
        return `${companion.name} intercepts ${pFirst}'s rental while ${elder.name} clears the mix-up, sending her back to rescue ${bible.festival.name} via ${talent}. ${fianceResCap}, she kisses ${lFirst} and ${pWorld.pivot}${magicSuffix}.`;
      }
      return `${companion.name} blocks the highway while ${elder.name} sends ${pFirst} roaring back to save ${bible.festival.name} via ${talent}. ${fianceResCap}, she ${pWorld.pivot} and kisses ${lFirst}${magicSuffix}.`;
    }

    // 1. Ninety-Second Festival Save
    case 1: {
      if (satire === 1) {
        return `Tipped off by ${elder.name}, ${pFirst} races into ${bible.town.landmark} and saves ${bible.festival.highStakesTradition} using ${talent}. ${fianceResCap}, she kisses ${lFirst} and chooses ${bible.town.name}${magicSuffix}.`;
      }
      if (satire === 2) {
        return `With ninety seconds before ${bible.festival.highStakesTradition} implodes, ${pFirst} deploys ${talent} to save the square. ${fianceResCap}, she kisses ${lFirst} to spontaneous four-part harmony${magicSuffix}.`;
      }
      return `Seconds before ${bible.festival.highStakesTradition} collapses, ${pFirst} storms ${bible.town.landmark} and unleashes ${talent} to save the town. ${fianceResCap}, she ${pWorld.pivot} and kisses ${lFirst}${magicSuffix}.`;
    }

    // 2. Grand Gesture at the Gazebo
    case 2: {
      if (satire === 1) {
        return `${lFirst} catches ${pFirst} before the highway, and together her ${talent} turns ${bible.festival.name} into a triumph. ${fianceResCap}, they share a Christmas Eve kiss beneath glowing garland${magicSuffix}.`;
      }
      if (satire === 2) {
        return `After ${companion.name} herds them together to fix the mix-up, ${pFirst} rescues ${bible.festival.name} with ${talent}. ${fianceResCap}, they kiss beneath a single theatrical snowflake${magicSuffix}.`;
      }
      return `Once ${elder.name} forces one clarifying sentence, ${pFirst} sprints back to ${bible.town.landmark} and saves the town with ${talent}. ${fianceResCap}, she kisses ${lFirst} as caroling erupts${magicSuffix}.`;
    }

    // 3. Christmas Eve Miracle Finale
    default: {
      if (satire === 1) {
        return `Choosing her heart over her ${pWorld.oldLife}, ${pFirst} hurries back and saves ${bible.festival.highStakesTradition} with ${talent}. ${fianceResCap}, she and ${lFirst} kiss surrounded by cheering neighbors${magicSuffix}.`;
      }
      if (satire === 2) {
        return `Ditching her suitcase at ${companion.name}'s nudge, ${pFirst} charges back and rescues ${bible.festival.highStakesTradition} via ${talent}. ${fianceResCap}, she kisses ${lFirst} beneath ${bible.town.landmark}'s glow${magicSuffix}.`;
      }
      return `Abandoning her ${pWorld.prop} mid-turn, ${pFirst} rides ${companion.name}'s chaos back to save ${bible.festival.highStakesTradition} via ${talent}. ${fianceResCap}, she kisses ${lFirst} in full flannel enlightenment${magicSuffix}.`;
    }
  }
}

// ---------------------------------------------------------------------------
// Standout Scenes — 5 Distinct Templates per Scene Slot (125 combos!)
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
  const pWardrobe = protagonist.signatureWardrobe.toLowerCase();
  const lWardrobe = loveInterest.signatureWardrobe.toLowerCase();

  switch (pickIndex(rng, 5)) {
    // 0. Black Ice & Landmark Collision
    case 0:
      return {
        label: 'The Meet-Cute',
        title: `Black Ice & ${bible.town.landmark}`,
        setting: `EXT. ${bible.town.landmark.toUpperCase()} - LATE AFTERNOON. Golden-hour snow, zero slush, suspiciously pristine town square.`,
        description:
          satire === 1
            ? `${pFirst} steps out in ${pWardrobe}, juggling her ${pWorld.prop}, when ${companion.name} bounds over with a stolen mitten. She slips on a patch of frost and is caught mid-fall by ${lFirst}, whose dry wit immediately disarms her.`
            : satire === 2
              ? `${pFirst} tries to wrangle her ${pWorld.prop} while crossing an icy square in ${pWardrobe}. ${companion.name} executes a textbook leash-tangle, launching her into ${lFirst}'s steadying arms as he asks if she brought a real coat.`
              : `${pFirst}'s phone drops to zero bars the exact second her heel snaps outside ${bible.town.landmark}. ${companion.name} confiscates her ${pWorld.prop} and herds her into ${lFirst}, who catches her one-handed while carrying his ${lWorld.craftProp} in ${lWardrobe}.`,
        tropeTag: 'Heels on Black Ice',
      };

    // 1. The Last Parking Spot / Rental Car Standoff
    case 1:
      return {
        label: 'The Meet-Cute',
        title: `The Last Spot on Main Street`,
        setting: `EXT. ${bible.town.name.toUpperCase()} MAIN STREET - DUSK. Twinkling garlands, freshly plowed curbs, one coveted parking space.`,
        description:
          satire === 1
            ? `${pFirst} eases her rental into the lone open curb space outside ${bible.town.landmark} at the exact moment ${lFirst} signals from the other side with his ${lWorld.craftProp}. A brisk tug-of-war over small-town etiquette melts into grudging amusement when ${companion.name} hops straight into ${pFirst}'s passenger seat.`
            : satire === 2
              ? `Fresh off her ${pWorld.oldLife}, ${pFirst} claims the last Main Street spot with ruthless parallel-parking precision, blocking ${lFirst} mid-errand. Their frosty bumper-to-bumper standoff gets hijacked when ${companion.name} mediates from the hood in festive knitwear.`
              : `${pFirst} executes an aggressive big-city merge into ${bible.town.name}'s single open parking spot while clutching her ${pWorld.prop}, cutting off ${lFirst} in ${lWardrobe}. Before she can lecture him on right-of-way, ${companion.name} locks her keys inside the car.`,
        tropeTag: 'Small-Town Standoff',
      };

    // 2. The Spilled Cocoa / Counter Mix-Up
    case 2:
      return {
        label: 'The Meet-Cute',
        title: `The Cocoa Counter Mix-Up`,
        setting: `INT. ${lWorld.hangout.toUpperCase()} - MORNING. Warm Edison bulbs, cinnamon steam, brass door bell jingling.`,
        description:
          satire === 1
            ? `Ducking into ${lFirst}'s ${lWorld.hangout} to escape the wind, ${pFirst} reaches for the last mug of spiced cocoa at the same instant he does. A splash barely misses her ${pWorld.prop}, sparking warm banter as ${lFirst} insists on pouring her a fresh cup.`
            : satire === 2
              ? `Distracted by her ${pWorld.prop} inside ${lFirst}'s ${lWorld.hangout}, ${pFirst} accidentally grabs his bespoke peppermint cocoa and critiques the cinnamon ratio to his face. ${lFirst} raises an amused eyebrow in ${lWardrobe} while ${companion.name} nudges them elbow-to-elbow.`
              : `Charging into ${lFirst}'s ${lWorld.hangout} in ${pWardrobe}, ${pFirst} collides with ${lFirst} in a slow-motion cocoa splash that somehow misses both outfits entirely. While ${pFirst} frantically rescues her ${pWorld.prop}, ${lFirst} hands her an unmistakably weightless replacement cup.`,
        tropeTag: 'Spilled Cocoa Meet-Cute',
      };

    // 3. Mistaken Identity at the Hangout
    case 3:
      return {
        label: 'The Meet-Cute',
        title: `Mistaken Identity at ${lFirst}'s Place`,
        setting: `INT. ${lWorld.hangout.toUpperCase()} - AFTERNOON. Pine boughs, warm timber beams, and ${lFirst} elbow-deep in holiday prep.`,
        description:
          satire === 1
            ? `Tipped off by ${elder.name}, ${pFirst} arrives at ${lFirst}'s ${lWorld.hangout} expecting a stuffy committee liaison—and mistakes ${lFirst} for a hired hand until he reveals he runs the whole place. Her flustered apology earns a quiet, unmistakable smile.`
            : satire === 2
              ? `Storming into ${lFirst}'s ${lWorld.hangout} with her ${pWorld.prop}, ${pFirst} delivers a brisk speech about ${bible.festival.name} to the guy polishing his ${lWorld.craftProp}—only to learn he's ${lFirst}, the ${lWorld.jobShort} she has to impress. ${elder.name} watches from the doorway, thrilled.`
              : `Mistaking ${lFirst} for a temporary seasonal helper at his own ${lWorld.hangout}, ${pFirst} assigns him three urgent tasks before realizing he is ${bible.town.name}'s beloved ${lWorld.jobShort}. Unbothered in ${lWardrobe}, ${lFirst} hands her his ${lWorld.craftProp} and welcomes her to town.`,
        tropeTag: 'Mistaken Identity',
      };

    // 4. Stranded Snowbank Rescue
    default:
      return {
        label: 'The Meet-Cute',
        title: `Snowbank Rescue on County Road 9`,
        setting: `EXT. ${bible.town.name.toUpperCase()} APPROACH ROAD - TWILIGHT. Cinematic flurries, zero cell bars, headlights glowing in the pines.`,
        description:
          satire === 1
            ? `When a sudden drift slides ${pFirst}'s sedan off the road outside ${bible.town.name}, ${lFirst} pulls up with a tow chain and his ${lWorld.craftProp} in the back. Even though ${pFirst} insists she can handle it herself, his steady kindness thaws her guard.`
            : satire === 2
              ? `Two miles from ${bible.town.name}, ${pFirst} loses both traction and cell service while fretting over her ${pWorld.oldLife}. ${lFirst} materializes out of the flurries in ${lWardrobe} with ${companion.name} riding shotgun, offering a ride and a gentle tease about city tires.`
              : `Defeated by a decorative two-inch snowbank, ${pFirst} stands in ${pWardrobe} waving her ${pWorld.prop} at the sky for signal. ${lFirst} arrives like a flannel-clad lighthouse, towing her out while ${companion.name} claims the front seat for the ride into ${bible.town.name}.`,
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
  const pWardrobe = protagonist.signatureWardrobe.toLowerCase();
  const lFlaw = lowerFirst(trimPeriod(loveInterest.fatalFlaw));

  switch (pickIndex(rng, 5)) {
    // 0. Garland & Fairy-Light Blitz
    case 0:
      return {
        label: 'The Montage',
        title: `40,000 Lights Before Dusk`,
        setting: `EXT. ${bible.town.name.toUpperCase()} TOWN SQUARE & ${bible.town.landmark.toUpperCase()} - DAY. Upbeat acoustic jingle-bell folk score.`,
        description:
          satire === 1
            ? `Over a lively afternoon of ${bible.festival.signatureActivity}, ${pFirst} and ${lFirst} untangle miles of warm fairy lights around ${bible.town.landmark}. With her ${pWorld.prop} forgotten on a bench, ${pFirst} laughs harder than she has all year.`
            : satire === 2
              ? `Set to royalty-free sleigh bells, ${pFirst} and ${lFirst} blitz through ${bible.festival.signatureActivity} and wrap every lamppost in ${bible.town.name} with industrial-grade sparkle. ${elder.name} nods from behind a wreath while ${companion.name} tangles them together in garland.`
              : `In a dizzying 90-second montage of ${bible.festival.signatureActivity}, ${pFirst} and ${lFirst} deploy 40,000 fairy lights across ${bible.town.landmark} with zero visible extension cords. ${elder.name} dims the square on cue while ${companion.name} herds them beneath three separate mistletoe sprigs.`,
        tropeTag: '40,000 Fairy Lights',
      };

    // 1. Competitive Baking / Crafting Showdown
    case 1:
      return {
        label: 'The Montage',
        title: `The ${bible.festival.name} Showdown`,
        setting: `INT. ${lWorld.hangout.toUpperCase()} - AFTERNOON. Warm hearth glow, flying powdered sugar, playful rivalry in full swing.`,
        description:
          satire === 1
            ? `Inside ${lFirst}'s ${lWorld.hangout}, friendly competition over ${bible.festival.signatureActivity} turns into an afternoon of laughter, flour-dusted aprons, and shared stories. Working alongside ${lFirst} and his ${lWorld.craftProp}, ${pFirst} realizes how much she missed creating without a deadline.`
            : satire === 2
              ? `A heated ${bible.festival.signatureActivity} contest at ${lFirst}'s ${lWorld.hangout} escalates rapidly into an obligatory playful flour smudge across ${pFirst}'s nose. Even as a driven ${pWorld.jobShort}, she can't stay competitive once ${companion.name} steals a gingerbread roof.`
              : `Determined to out-craft a ${lWorld.jobShort} on his home turf at ${lFirst}'s ${lWorld.hangout}, ${pFirst} approaches ${bible.festival.signatureActivity} with terrifying focus—until ${lFirst} lands a cinematic flour smudge and ${elder.name} declares them co-champions on vibes alone.`,
        tropeTag: 'Playful Flour Smudge',
      };

    // 2. The Flannel & Knitwear Conversion
    case 2:
      return {
        label: 'The Montage',
        title: `Operation: Structural Buffalo Plaid`,
        setting: `INT./EXT. ${bible.town.name.toUpperCase()} GENERAL STORE & ${lWorld.hangout.toUpperCase()} - DAY. Bouncy winter-folk montage.`,
        description:
          satire === 1
            ? `Seeing ${pFirst} shiver during ${bible.festival.signatureActivity}, ${lFirst} drags her into town for real winter boots and a soft plaid coat. By sunset, she has swapped the armor of her ${pWorld.oldLife} for ${pWardrobe} and effortless warmth.`
            : satire === 2
              ? `Cut by cut during ${bible.festival.signatureActivity}, ${pFirst}'s sharp city silhouette softens into ${pWardrobe} while ${lFirst} approves every knit scarf. Her ${pWorld.prop} stays zipped inside her tote as ${companion.name} models a matching plaid bandana.`
              : `In a rapid-fire makeover between rounds of ${bible.festival.signatureActivity}, ${bible.town.name} systematically converts ${pFirst} from her ${pWorld.oldLife} into peak ${pWardrobe}. By beat four, she is gesturing passionately with a weightless cocoa cup like a lifelong local.`,
        tropeTag: 'Peak Flannel Conversion',
      };

    // 3. Snowed-In Candlelight Power Outage
    case 3:
      return {
        label: 'The Montage',
        title: `Candlelit Power Outage`,
        setting: `INT. ${lWorld.hangout.toUpperCase()} - NIGHT. Flickering beeswax candles, snow pressed against frosted panes, crackling hearth.`,
        description:
          satire === 1
            ? `When a brief winter squall flickers the lights at ${lFirst}'s ${lWorld.hangout}, ${pFirst} and ${lFirst} pause ${bible.festival.signatureActivity} beside the fire. In the quiet glow, he admits why he ${lFlaw}, and she confesses how lonely her ${pWorld.oldLife} has become.`
            : satire === 2
              ? `A suspiciously localized power outage traps ${pFirst} and ${lFirst} in his ${lWorld.hangout} with nothing but candles, his ${lWorld.craftProp}, and emotional honesty. Between sips of cider, ${lFirst} admits he ${lFlaw} while ${companion.name} blocks the door.`
              : `With the town transformer conveniently failing right on cue, ${pFirst} and ${lFirst} are stranded in his ${lWorld.hangout} under gallery-grade candlelight. Her ${pWorld.prop} forgotten, ${pFirst} listens as ${lFirst} confesses he ${lFlaw}—while ${elder.name} stands suspiciously near the breaker box.`,
        tropeTag: 'Candlelit Confessional',
      };

    // 4. Town-Wide Last-Minute Rescue Mission
    default:
      return {
        label: 'The Montage',
        title: `All Hands for ${bible.festival.name}`,
        setting: `INT./EXT. ${bible.town.name.toUpperCase()} SQUARE & ${lWorld.hangout.toUpperCase()} - LATE AFTERNOON. Sweeping holiday brass score.`,
        description:
          satire === 1
            ? `When a key delivery for ${bible.festival.name} stalls in the snow, ${pFirst} and ${lFirst} rally neighbors from his ${lWorld.hangout} to ${bible.town.landmark}. Pairing her ${pWorld.jobShort} instincts with his ${lWorld.jobShort} know-how, they turn chaos into pure holiday joy.`
            : satire === 2
              ? `With ${bible.festival.signatureActivity} on the brink of disaster, ${pFirst} puts her ${pWorld.jobShort} skills to work beside ${lFirst} and his ${lWorld.craftProp}. Half of ${bible.town.name} pitches in at record speed while ${companion.name} supervises from a snowbank.`
              : `Facing a catastrophic tinsel shortage, ${pFirst} and ${lFirst} mobilize the entire zip code of ${bible.town.name} in a choreographed ${bible.festival.signatureActivity} rescue. Even ${elder.name} sprints past carrying garlands as ${pFirst} realizes this town beats her ${pWorld.oldLife} by miles.`,
        tropeTag: 'Small-Town Teamwork',
      };
  }
}

function buildClimaxScene(
  bible: StoryBible,
  satire: SatireTier,
  rng: Rng
): StandoutScene {
  const [protagonist, loveInterest, fiance, elder, companion] = bible.characters;
  const pWorld = getProtagonistWorld(bible.protagonistOption.id);
  const lWorld = getLoveInterestWorld(bible.loveInterestOption.id);
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const tier = getFianceMoralityTier(bible.levers.fianceAwfulness);
  const talent = lowerFirst(trimPeriod(protagonist.secretTalent));
  const magicBeat = lowerFirst(trimPeriod(bible.magicalBeat));

  const climaxFianceClause =
    tier === 'amicable'
      ? `with ${fiance.name} already having wished her well after their mature mutual breakup`
      : tier === 'ultimatum'
        ? `already freed by ${fiance.name}'s pompous voicemail breakup`
        : `with ${fiance.name}'s ring already handed back on the spot after his Christmas Eve sabotage was exposed`;

  switch (pickIndex(rng, 5)) {
    // 0. Midnight Gazebo Countdown
    case 0:
      return {
        label: 'The Festival Climax',
        title: `Midnight at ${bible.festival.name}`,
        setting: `EXT. ${bible.town.landmark.toUpperCase()} - CHRISTMAS EVE NIGHT. 40,000 fairy lights blazing against a velvet sky.`,
        description:
          satire === 1
            ? `As the clock ticks toward ${bible.festival.highStakesTradition}, ${pFirst} steps into the gazebo and uses ${talent} to unite the entire town. ${upperFirst(climaxFianceClause)}, ${pFirst} ${pWorld.pivot} and takes ${lFirst}'s hands at the stroke of midnight.`
            : satire === 2
              ? `With ninety seconds left on the countdown to ${bible.festival.highStakesTradition}, ${pFirst} deploys ${talent} to save the square. A single theatrical snowflake lands right on cue—${climaxFianceClause}—as ${pFirst} and ${lFirst} seal the deal.`
              : `Seconds before midnight implodes ${bible.festival.highStakesTradition}, ${pFirst} saves the municipality with ${talent} while ${elder.name} pulls off ${magicBeat}. Completely guilt-free—${climaxFianceClause}—she ${pWorld.pivot} and kisses ${lFirst} to four-part harmony.`,
        tropeTag: 'Midnight Countdown',
      };

    // 1. The Secret-Talent Showstopper
    case 1:
      return {
        label: 'The Festival Climax',
        title: `The Ninety-Second Showstopper`,
        setting: `EXT. ${bible.town.name.toUpperCase()} FESTIVAL STAGE - CHRISTMAS EVE. Hushed crowd, glowing evergreen archway, spotlights on ${pFirst}.`,
        description:
          satire === 1
            ? `When ${bible.festival.highStakesTradition} hits a last-minute snag, ${lFirst} hands ${pFirst} his ${lWorld.craftProp} and urges her to trust herself. Stepping forward with ${talent}, she brings ${bible.town.name} to its feet—and, ${climaxFianceClause}, pulls ${lFirst} into a joyful kiss.`
            : satire === 2
              ? `Just as ${bible.festival.highStakesTradition} threatens to unravel, ${pFirst} unveils the Chekhov's gun of ${talent} to thunderous applause from ${bible.town.name}. ${upperFirst(climaxFianceClause)}, she drops her ${pWorld.prop} for good and kisses ${lFirst} onstage.`
              : `With zero rehearsal and maximum holiday adrenaline, ${pFirst} hijacks ${bible.festival.highStakesTradition} with ${talent}, causing ${elder.name} to wipe away a single peppermint-scented tear. ${upperFirst(climaxFianceClause)}, the entire town bursts into applause as she kisses ${lFirst}.`,
        tropeTag: 'Hidden Talent Payoff',
      };

    // 2. The Highway / Airport Turnaround
    case 2:
      return {
        label: 'The Festival Climax',
        title: `U-Turn at the ${bible.town.name} Sign`,
        setting: `EXT. ${bible.town.name.toUpperCase()} TOWN LINE TO ${bible.town.landmark.toUpperCase()} - CHRISTMAS EVE. Headlights slicing fresh snowfall.`,
        description:
          satire === 1
            ? `Halfway back toward her ${pWorld.oldLife}, ${pFirst} realizes her heart never left ${bible.town.name} and spins the car around. Racing into ${bible.town.landmark} just in time to save ${bible.festival.highStakesTradition} with ${talent}, she kisses ${lFirst}, ${climaxFianceClause}.`
            : satire === 2
              ? `Blocked from the interstate by ${companion.name} and a timely speech from ${elder.name}, ${pFirst} ditches her escape to her ${pWorld.oldLife} and charges back to ${bible.town.landmark}. After rescuing ${bible.festival.name} via ${talent}—${climaxFianceClause}—she ${pWorld.pivot} and kisses ${lFirst}.`
              : `Executing a dramatic snowy U-turn that defies rental-car insurance, ${pFirst} leaves her ${pWorld.prop} on the passenger seat and barrels back into ${bible.festival.name}. Deploying ${talent} at full sprint—${climaxFianceClause}—she kisses ${lFirst} while ${companion.name} takes a victory lap.`,
        tropeTag: 'Grand Turnaround',
      };

    // 3. Live Local-Cable Miracle
    case 3:
      return {
        label: 'The Festival Climax',
        title: `Live From ${bible.town.landmark}`,
        setting: `EXT. ${bible.town.landmark.toUpperCase()} - CHRISTMAS EVE NIGHT. Local Channel 4 camera glowing beside the towering town tree.`,
        description:
          satire === 1
            ? `With local television cameras rolling on ${bible.festival.name}, ${pFirst} steps beside ${lFirst} and saves ${bible.festival.highStakesTradition} using ${talent}. As the whole county watches—${climaxFianceClause}—${pFirst} speaks from the heart and kisses her favorite ${lWorld.jobShort}.`
            : satire === 2
              ? `Live on ${bible.town.name}'s beloved Channel 4 holiday special, ${pFirst} rescues ${bible.festival.highStakesTradition} with ${talent} while ${elder.name} triggers ${magicBeat}. ${upperFirst(climaxFianceClause)}, ${pFirst} and ${lFirst} kiss as the news anchor politely pans to the snow.`
              : `Broadcast across three counties in glorious local-cable resolution, ${pFirst} salvages ${bible.festival.highStakesTradition} via ${talent} and delivers a speech so heartfelt it crashes the station's switchboard. ${upperFirst(climaxFianceClause)}, she ${pWorld.pivot} and kisses ${lFirst} live on air.`,
        tropeTag: 'Small-Town Broadcast',
      };

    // 4. Candlelit Town-Square Finale
    default:
      return {
        label: 'The Festival Climax',
        title: `Snowfall Over ${bible.town.name}`,
        setting: `EXT. ${bible.town.name.toUpperCase()} TOWN SQUARE - CHRISTMAS EVE. Hundreds of paper lanterns swaying beneath fresh snow.`,
        description:
          satire === 1
            ? `Under a canopy of glowing lanterns stretching from ${lFirst}'s ${lWorld.hangout} to ${bible.town.landmark}, ${pFirst} saves ${bible.festival.highStakesTradition} with ${talent}. As gentle snow begins to fall—${climaxFianceClause}—she ${pWorld.pivot} and kisses ${lFirst}.`
            : satire === 2
              ? `Surrounded by every neighbor in ${bible.town.name} holding candles, ${pFirst} pulls off ${bible.festival.highStakesTradition} via ${talent} right as snow materializes from a clear sky. ${upperFirst(climaxFianceClause)}, she and ${lFirst} share a picture-perfect kiss.`
              : `As ${bible.town.name} gathers in lantern-lit formation around ${bible.town.landmark}, ${pFirst} clinches ${bible.festival.highStakesTradition} with ${talent} and ${elder.name} subtly orchestrates ${magicBeat}. ${upperFirst(climaxFianceClause)}, ${pFirst} kisses ${lFirst} beneath legally deniable Christmas Eve snowfall.`,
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
    wardrobe: protagonist.signatureWardrobe.toLowerCase(),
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
  const fianceVillainArc = buildFianceVillainArc(bible, satire, rng);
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
    ...(fianceVillainArc ? { fianceVillainArc } : {}),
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
