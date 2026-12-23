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
      ? `amicably closed with ${fiance.name}`
      : `cleanly parted with ${fiance.name}`;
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
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const fFirst = firstName(fiance.name);
  const crisis = resolveCrisisPhrase(bible);
  const townFull = `${bible.town.name}, ${bible.town.stateOrRegion}`;
  const town = bible.town.name;
  const pRole = protagonist.roleLabel.toLowerCase();
  const lRole = loveInterest.roleLabel.toLowerCase();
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
        return `Returning to snow-dusted ${townFull} for the first time in years, ${pRole} ${protagonist.name} finds herself swept up in ${crisis}—and unexpectedly drawn to ${loveInterest.name}, the ${lRole} who makes her rethink the city life waiting back home.`;
      }
      if (satire === 2) {
        return `${protagonist.name} swore she would only spend forty-eight hours back in ${town}, yet ${crisis} quickly derails her pristine calendar—testing her engagement to ${fianceDescriptor}—the moment ${lRole} ${lFirst} hands her a suspiciously bottomless mug of cocoa.`;
      }
      return `Dragged back to ${town} in heels wholly unsuited for New England physics, ${protagonist.name} gets legally cornered into ${crisis}, forcing her to navigate ${fianceDescriptor} while resisting the gravitational pull of ${lFirst}'s coatless flannel.`;
    }

    // 1. Ticking-Clock Crisis Open
    case 1: {
      if (satire === 1) {
        return `With Christmas Eve fast approaching and ${crisis} hanging in the balance, ${protagonist.name} teams up with ${lRole} ${loveInterest.name} in ${townFull}, discovering that the holiday miracle she needs most might be right in front of her.`;
      }
      if (satire === 2) {
        return `Nothing ruins a tight corporate itinerary like ${crisis}—especially when ${protagonist.name} is stuck in ${town} with zero cell bars, a distant fiancé named ${fFirst}, and ${loveInterest.name}, a devastatingly patient ${lRole} with an opinion about slowing down.`;
      }
      return `The countdown is on: ${crisis} has ${town} in full tinsel panic, leaving ${protagonist.name} seventy-two hours to save the holidays, resolve things with ${fianceDescriptor}, and survive ${lFirst}'s aggressive small-town competence.`;
    }

    // 2. Forced Co-Chairs
    case 2: {
      if (satire === 1) {
        return `Drafted into an unlikely partnership over ${crisis}, ${protagonist.name} and ${loveInterest.name} clash over every detail in ${town}—until late nights by ${bible.town.landmark} turn their rivalry into the warmest connection of the season.`;
      }
      if (satire === 2) {
        return `When ${town} drafts ${pRole} ${protagonist.name} and stubborn ${lRole} ${loveInterest.name} to tackle ${crisis} together, ${pFirst}'s spreadsheets collide with ${lFirst}'s folksy charm while ${fianceDescriptor} waits back in the city.`;
      }
      return `Trapped as unwilling co-chairs in charge of ${crisis}, ${protagonist.name} and ${loveInterest.name} must survive synchronized wreath-hanging, a meddling village in ${town}, and ${fianceDescriptor}'s total inability to survive without artisanal valet parking.`;
    }

    // 3. Blizzard Detour & City Fiancé
    case 3: {
      if (satire === 1) {
        return `A winter detour strands ${protagonist.name} in charming ${townFull} while her fiancé ${fiance.name} stays glued to the city, leaving her to pitch in on ${crisis} alongside ${loveInterest.name}—and rethink everything she thought she wanted.`;
      }
      if (satire === 2) {
        return `After a suspiciously localized storm traps ${protagonist.name} in ${town} and ${fianceDescriptor} stays put in his corner office, she gets roped into ${crisis} with ${lRole} ${loveInterest.name} and rapidly forgets her return flight.`;
      }
      return `Two inches of ornamental snow strand ${protagonist.name} in ${town} while ${fianceDescriptor} schedules a synergy call over Christmas Eve, leaving ${pFirst} to tackle ${crisis} with ${lFirst} and discover that flannel beats a vested merger every time.`;
    }

    // 4. Town-Eye View
    case 4: {
      if (satire === 1) {
        return `In ${townFull}, everyone knows ${crisis} will take a little holiday magic—and the whole town is quietly rooting for big-city visitor ${protagonist.name} and local ${lRole} ${loveInterest.name} to find more than a solution before Christmas Eve.`;
      }
      if (satire === 2) {
        return `The tight-knit citizens of ${town} have two holiday goals: pulling off ${crisis} and subtly ensuring workaholic ${protagonist.name} finds her true match in ${loveInterest.name} once things wrap up cleanly with ${fiance.name}.`;
      }
      return `In ${town}, a village with suspiciously zero traffic and infinite fairy lights, ${crisis} becomes the ultimate excuse for the locals to trap ${protagonist.name} in a gazebo with ${lFirst} until she resolves her engagement to ${fiance.name} and buys a bakery.`;
    }

    // 5. Undercover / Secret Agenda
    default: {
      if (satire === 1) {
        return `${protagonist.name} arrives in ${townFull} determined to handle ${crisis} quietly and return to ${fiance.name} by Monday, never expecting ${lRole} ${loveInterest.name} to thaw her guarded heart.`;
      }
      if (satire === 2) {
        return `Sent to ${town} with a strict deadline and a carefully guarded plan around ${crisis}, ${protagonist.name} tries to keep things strictly professional—until ${loveInterest.name} wrecks her exit strategy and makes her question her future with ${fFirst}.`;
      }
      return `${protagonist.name} sneaks into ${town} to resolve ${crisis} with ruthless corporate efficiency, only to get outmaneuvered by a possibly supernatural elder, ${lFirst}'s suspiciously rugged jawline, and ${fianceDescriptor}'s terrible timing.`;
    }
  }
}

// ---------------------------------------------------------------------------
// Act I Builders — 4 distinct structures (2 crisp sentences max)
// ---------------------------------------------------------------------------

function buildAct1(bible: StoryBible, satire: SatireTier, rng: Rng): string {
  const [protagonist, loveInterest, , elder, companion] = bible.characters;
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
        return `${protagonist.name} enters ${bible.town.name} with zero cell bars, vowing to finish ${crisis} by Friday. At ${bible.town.landmark}, ${companion.name}'s leash-tangle drops her into ${loveInterest.name}'s coat-free arms${magicTag}.`;
      }
      return `${protagonist.name} skids into ${bible.town.name} on two inches of ornamental snow en route to ${crisis}. Outside ${bible.town.landmark}, ${companion.name} steals her glove and herds her into flannel-clad ${loveInterest.name}${magicTag}.`;
    }

    // 1. Storm-Trapped & Guarded First Impression
    case 1: {
      if (satire === 1) {
        return `A sudden flurry traps ${protagonist.name} in ${bible.town.name} to tackle ${crisis}. When ${loveInterest.name} offers warm cocoa at ${bible.town.landmark}, ${pFirst} insists she needs no help—while ${companion.name} refuses to leave${magicTag}.`;
      }
      if (satire === 2) {
        return `Stranded in ${bible.town.name} with zero bars over ${crisis}, ${protagonist.name} clashes instantly with small-town pace. Enter ${loveInterest.name}, rescuing her from a snowbank with a polite lecture about slowing down${magicTag}.`;
      }
      return `Before ${protagonist.name} can unpack spreadsheets for ${crisis}, ${elder.name} quietly cancels ${bible.town.name}'s lone tow truck. Stranded in city heels, ${pFirst} collides with coatless ${loveInterest.name} while ${companion.name} steals her keys${magicTag}.`;
    }

    // 2. Town-Square Spectacle Open
    case 2: {
      if (satire === 1) {
        return `${bible.town.landmark} is abuzz over ${crisis} when ${protagonist.name} arrives in ${bible.town.name}. One stray wreath and a nudge from ${companion.name} leave her face-to-face with guarded ${loveInterest.name}${magicTag}.`;
      }
      if (satire === 2) {
        return `${protagonist.name} marches into ${bible.town.name}'s hubbub over ${crisis}, clutching a color-coded timeline. Within minutes, ${companion.name} triggers a black-ice collision with ${loveInterest.name} over spiced cider${magicTag}.`;
      }
      return `The second ${protagonist.name} hits ${bible.town.name} to manage ${crisis}, the square watches her battle slush in designer heels. ${loveInterest.name} catches her one-handed beside ${bible.town.landmark} while ${companion.name} approves loudly${magicTag}.`;
    }

    // 3. Deadline Clash
    default: {
      if (satire === 1) {
        return `Determined to resolve ${crisis} without getting attached, ${protagonist.name} arrives in ${bible.town.name} strictly on business. Outside ${bible.town.landmark}, ${loveInterest.name} and ${companion.name} spark an unforgettable meet-cute${magicTag}.`;
      }
      if (satire === 2) {
        return `${protagonist.name} arrives in ${bible.town.name} swearing ${crisis} won't cost her weekend. One frosty run-in with ${loveInterest.name} and ${companion.name} at ${bible.town.landmark} wrecks her forty-eight-hour exit plan${magicTag}.`;
      }
      return `${protagonist.name} storms into ${bible.town.name} treating ${crisis} like a Q4 takeover, unaware ${elder.name} booked her all week. When ${companion.name} trips her into ${lFirst}'s chest at ${bible.town.landmark}, her calendar flatlines${magicTag}.`;
    }
  }
}

// ---------------------------------------------------------------------------
// Act II Builders — 4 distinct structures (2 crisp sentences max)
// ---------------------------------------------------------------------------

function buildAct2(bible: StoryBible, satire: SatireTier, rng: Rng): string {
  const [protagonist, loveInterest, , elder, companion] = bible.characters;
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
        return `Co-chairing ${bible.festival.name}, ${pFirst} and ${lFirst} trade city schedules for ${bible.festival.signatureActivity} and ${flannelTouch}. ${fianceBeat}`;
      }
      if (satire === 2) {
        return `Forced to co-chair ${bible.festival.name}, ${pFirst} and ${lFirst} survive ${bible.festival.signatureActivity}, a playful flour smudge, and ${flannelTouch}. ${fianceBeat}`;
      }
      return `Drafted into ${bible.festival.name}, ${pFirst} and ${lFirst} crush ${bible.festival.signatureActivity} in ${flannelTouch} while ${companion.name} locks the ornament shed. ${fianceBeat}`;
    }

    // 1. Late-Night Cocoa Confessional
    case 1: {
      if (satire === 1) {
        return `During ${bible.festival.signatureActivity} in ${flannelTouch}, ${lFirst} opens his guarded heart and confesses why he ${lFlaw}. ${fianceBeat}`;
      }
      if (satire === 2) {
        return `Between ${bible.festival.signatureActivity} and empty coffee cups, ${pFirst} adopts ${flannelTouch} and gets ${lFirst} to admit he ${lFlaw}. ${fianceBeat}`;
      }
      return `Over weightless cocoa mugs and ${bible.festival.signatureActivity}, ${pFirst} yields to ${flannelTouch} while ${lFirst} confesses he ${lFlaw}. ${fianceBeat}`;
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
        return `Trading spreadsheets for ${bible.festival.signatureActivity}, ${pFirst} melts into ${flannelTouch} beside ${lFirst} while ${companion.name} photobombs every glance. ${fianceBeat}`;
      }
      return `A sleigh-bell montage turns ${pFirst} and ${lFirst} into ${flannelTouch}-clad masters of ${bible.festival.signatureActivity} as ${elder.name} nods from behind a pine. ${fianceBeat}`;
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
// Act III Builders — 4 distinct structures (2 crisp sentences max)
// ---------------------------------------------------------------------------

function buildAct3(bible: StoryBible, satire: SatireTier, rng: Rng): string {
  const [protagonist, loveInterest, , elder, companion] = bible.characters;
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const talent = lowerFirst(trimPeriod(protagonist.secretTalent));
  const fianceResolution = buildAct3FianceResolution(bible, satire);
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
        return `${elder.name} reveals the truth and ${companion.name} guides ${pFirst} back to save ${bible.festival.name} with ${talent}. Under twinkling lights (${fianceResolution}), ${pFirst} and ${lFirst} kiss${magicSuffix}.`;
      }
      if (satire === 2) {
        return `${companion.name} intercepts ${pFirst}'s rental while ${elder.name} clears the mix-up, sending her back to rescue ${bible.festival.name} via ${talent}. Completely free (${fianceResolution}), she kisses ${lFirst}${magicSuffix}.`;
      }
      return `${companion.name} blocks the highway while ${elder.name} sends ${pFirst} roaring back to save ${bible.festival.name} via ${talent}. Guilt-free (${fianceResolution}), she quits by email and kisses ${lFirst}${magicSuffix}.`;
    }

    // 1. Ninety-Second Festival Save
    case 1: {
      if (satire === 1) {
        return `Tipped off by ${elder.name}, ${pFirst} races into ${bible.town.landmark} and saves ${bible.festival.highStakesTradition} using ${talent}. Beneath gentle snowfall (${fianceResolution}), she kisses ${lFirst} and chooses ${bible.town.name}${magicSuffix}.`;
      }
      if (satire === 2) {
        return `With ninety seconds before ${bible.festival.highStakesTradition} implodes, ${pFirst} deploys ${talent} to save the square. Under fairy lights (${fianceResolution}), she kisses ${lFirst} to spontaneous four-part harmony${magicSuffix}.`;
      }
      return `Seconds before ${bible.festival.highStakesTradition} collapses, ${pFirst} storms ${bible.town.landmark} and unleashes ${talent} to save the town. Guilt-free (${fianceResolution}), she kisses ${lFirst} and signs a storefront lease${magicSuffix}.`;
    }

    // 2. Grand Gesture at the Gazebo
    case 2: {
      if (satire === 1) {
        return `${lFirst} catches ${pFirst} before the highway, and together her ${talent} turns ${bible.festival.name} into a triumph. Beneath glowing garland (${fianceResolution}), they share a Christmas Eve kiss${magicSuffix}.`;
      }
      if (satire === 2) {
        return `After ${companion.name} herds them together to fix the mix-up, ${pFirst} rescues ${bible.festival.name} with ${talent}. With a clear slate (${fianceResolution}), they kiss beneath a theatrical snowflake${magicSuffix}.`;
      }
      return `Once ${elder.name} forces one clarifying sentence, ${pFirst} sprints back to ${bible.town.landmark} and saves the town with ${talent}. As caroling erupts (${fianceResolution}), she kisses ${lFirst}${magicSuffix}.`;
    }

    // 3. Christmas Eve Miracle Finale
    default: {
      if (satire === 1) {
        return `Choosing her heart over a flight, ${pFirst} hurries back and saves ${bible.festival.highStakesTradition} with ${talent}. Surrounded by cheering neighbors (${fianceResolution}), she and ${lFirst} kiss${magicSuffix}.`;
      }
      if (satire === 2) {
        return `Ditching her suitcase at ${companion.name}'s nudge, ${pFirst} charges back and rescues ${bible.festival.highStakesTradition} via ${talent}. Beneath ${bible.town.landmark}'s glow (${fianceResolution}), she kisses ${lFirst}${magicSuffix}.`;
      }
      return `Abandoning her rental mid-turn, ${pFirst} rides ${companion.name}'s chaos back to save ${bible.festival.highStakesTradition} via ${talent}. Guilt-free (${fianceResolution}), she kisses ${lFirst} in full flannel enlightenment${magicSuffix}.`;
    }
  }
}

// ---------------------------------------------------------------------------
// Standout Scenes & Cold-Read Script
// ---------------------------------------------------------------------------

function buildStandoutScenes(
  bible: StoryBible,
  satire: SatireTier
): [StandoutScene, StandoutScene, StandoutScene] {
  const [protagonist, loveInterest, fiance, elder, companion] = bible.characters;
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const tier = getFianceMoralityTier(bible.levers.fianceAwfulness);

  const meetCute: StandoutScene = {
    label: 'The Meet-Cute',
    title: `Black Ice & ${bible.town.landmark}`,
    setting: `EXT. ${bible.town.landmark.toUpperCase()} - LATE AFTERNOON. Golden-hour snow, zero slush, suspiciously pristine town square.`,
    description:
      satire === 1
        ? `${pFirst} steps out of her city sedan in ${protagonist.signatureWardrobe.toLowerCase()}, juggling a laptop and a holiday checklist, when ${companion.name} bounds over with a stolen mitten. She slips on a patch of frost and is caught mid-fall by ${lFirst}, whose dry wit immediately disarms her.`
        : satire === 2
          ? `${pFirst} attempts to answer a Q4 email while navigating an icy crosswalk in ${protagonist.signatureWardrobe.toLowerCase()}. ${companion.name} executes a textbook leash-tangle, launching her into ${lFirst}'s steadying arms as he raises an eyebrow and asks if she brought a real coat.`
          : `${pFirst}'s phone drops to zero bars the exact second her heel snaps outside ${bible.town.landmark}. ${companion.name} confiscates her spare charger and herds her directly into ${lFirst}, who catches her one-handed while carrying an entire spruce tree in ${loveInterest.signatureWardrobe.toLowerCase()}.`,
    tropeTag: 'Heels on Black Ice',
  };

  const montage: StandoutScene = {
    label: 'The Montage',
    title:
      bible.levers.flannelDensity >= 4
        ? 'Operation: Structural Buffalo Plaid'
        : `Cider, Garland & ${bible.festival.name}`,
    setting: `INT./EXT. ${bible.town.name.toUpperCase()} TOWN SQUARE & BAKERY - DAY. Upbeat acoustic jingle-bell folk score.`,
    description:
      satire === 1
        ? `Over a lively afternoon of ${bible.festival.signatureActivity}, ${pFirst} and ${lFirst} string miles of warm lights, trade playful jabs over mugs of spiced cocoa, and discover how effortlessly they work as a team.`
        : satire === 2
          ? `Set to royalty-free sleigh bells, ${pFirst} and ${lFirst} tackle ${bible.festival.signatureActivity}, trade an obligatory playful flour smudge, and gesture passionately with unmistakably weightless paper coffee cups while ${elder.name} nods approvingly from behind a wreath.`
          : `In a dizzying 90-second montage of ${bible.festival.signatureActivity}, ${pFirst}'s wardrobe visibly thickens into ${protagonist.signatureWardrobe.toLowerCase()}, ${companion.name} locks them under three separate mistletoe sprigs, and ${elder.name} aggressively dims the gazebo lights.`,
    tropeTag:
      bible.levers.flannelDensity >= 4
        ? 'Peak Flannel Conversion'
        : 'Aggressive Cocoa Pour',
  };

  const climaxFianceClause =
    tier === 'amicable'
      ? `with ${fiance.name} already having wished her well after their mature mutual breakup`
      : tier === 'ultimatum'
        ? `having already been freed by ${fiance.name}'s pompous voicemail breakup`
        : `with ${fiance.name}'s ring already handed back on the spot after his Christmas Eve sabotage was exposed`;

  const climax: StandoutScene = {
    label: 'The Festival Climax',
    title: `Midnight at ${bible.festival.name}`,
    setting: `EXT. ${bible.town.landmark.toUpperCase()} - CHRISTMAS EVE NIGHT. 40,000 fairy lights blazing against a velvet sky.`,
    description:
      satire === 1
        ? `With ${bible.festival.highStakesTradition} moments away from failing, ${pFirst} steps forward and uses her hidden gift—${protagonist.secretTalent.toLowerCase()}—to unite the entire town. As the crowd cheers, ${climaxFianceClause}, ${lFirst} takes her hands beneath the first snowfall of the night.`
        : satire === 2
          ? `With ninety seconds left before ${bible.festival.highStakesTradition}, ${pFirst} deploys ${protagonist.secretTalent.toLowerCase()} to save the night. A single theatrical snowflake lands on cue—${climaxFianceClause}—as ${pFirst} and ${lFirst} seal the deal.`
          : `Seconds before ${bible.festival.highStakesTradition} implodes, ${pFirst} saves the entire municipality with ${protagonist.secretTalent.toLowerCase()}, ${elder.name} performs a legally deniable Christmas miracle (${bible.magicalBeat.toLowerCase()}), and—${climaxFianceClause}—the town erupts into four-part harmony as ${pFirst} and ${lFirst} kiss.`,
    tropeTag:
      bible.levers.magicalRealism === 3
        ? 'Legally Deniable Santa'
        : 'Miraculous Snowfall Kiss',
  };

  return [meetCute, montage, climax];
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

  return {
    id: `tr-${bible.seed.toLowerCase()}`,
    seasonPackId: bible.pack.id,
    seed: bible.seed,
    generationMode: 'deterministic',
    title: bible.title,
    tagline: bible.tagline,
    runtime: bible.runtime,
    rating: 'TV-G',
    networkBadge: bible.pack.badgeText,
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
    standoutScenes: buildStandoutScenes(bible, satire),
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
