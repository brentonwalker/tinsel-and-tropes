import {
  MovieLeversSchema,
  type ColdReadScript,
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
  const scheme = lowerFirst(trimPeriod(bible.fianceScheme));

  if (tier === 'amicable') {
    if (satire === 1) {
      return `Before feelings go any further, ${pFirst} and ${fiance.name} share an honest, heartfelt call where he ${scheme}—and both maturely realize they want different lives, ending their engagement amicably and wishing each other well.`;
    }
    if (satire === 2) {
      return `Obeying strict holiday-movie ethics, ${pFirst} refuses to cross any line until a refreshingly mature video call with ${fiance.name}—during which he ${scheme}—ends in a polite, mutual breakup with zero hard feelings.`;
    }
    return `Because Standards & Practices forbids cheating on a decent guy, ${pFirst} and ${fiance.name} hold a suspiciously healthy heart-to-heart where he ${scheme} and they mutually dissolve the engagement like grown-ups before a single mistletoe is deployed.`;
  }

  if (tier === 'ultimatum') {
    if (satire === 1) {
      return `Complicating matters, ${fiance.name} ${scheme}—then delivers a pompous ultimatum and breaks off the engagement by voicemail when ${pFirst} refuses to abandon ${bible.town.name}.`;
    }
    if (satire === 2) {
      return `Right on cue, ${fiance.name} ${scheme} before firing off a condescending ultimatum text that calls off the engagement first—conveniently clearing ${pFirst}'s conscience before Act III.`;
    }
    return `Enter ${fiance.name} with zero chill and a Bluetooth earpiece, who ${scheme} and then pompously dumps ${pFirst} via a 47-second voice memo—officially freeing her for small-town romance.`;
  }

  // diabolical (fianceAwfulness >= 4)
  if (satire === 1) {
    return `Meanwhile, ${fiance.name} crosses an unforgivable line when he ${scheme}, setting a heartless holiday betrayal in motion behind ${pFirst}'s back.`;
  }
  if (satire === 2) {
    return `Escalating straight to holiday-villain status, ${fiance.name} secretly ${scheme}—guaranteeing a dramatic ring-return showdown at the 78-minute mark.`;
  }
  return `Going full Christmas-Eve supervillain, ${fiance.name} ${scheme}, committing an explicitly diabolical holiday crime that even the town dog clocks immediately.`;
}

function buildAct3FianceResolution(
  bible: StoryBible,
  satire: SatireTier
): string {
  const [, , fiance] = bible.characters;
  const tier = getFianceMoralityTier(bible.levers.fianceAwfulness);

  if (tier === 'amicable') {
    return satire === 1
      ? `with her chapter with ${fiance.name} already closed amicably and kindly`
      : `having already parted ways with ${fiance.name} on mature, mutual terms`;
  }
  if (tier === 'ultimatum') {
    return satire === 1
      ? `free from ${fiance.name}'s pompous ultimatum`
      : `cleanly unburdened after ${fiance.name}'s own voicemail breakup`;
  }
  return satire === 1
    ? `having already handed back ${fiance.name}'s ring on the spot when his holiday sabotage came to light`
    : `having dramatically handed ${fiance.name} back his ring on the spot after his Christmas Eve scheme was exposed`;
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
  const pWardrobe = protagonist.signatureWardrobe.toLowerCase();
  const lWardrobe = loveInterest.signatureWardrobe.toLowerCase();
  const pFlaw = lowerFirst(trimPeriod(protagonist.fatalFlaw));
  const magicTag =
    bible.levers.magicalRealism === 3
      ? ` while ${elder.name} smiles knowingly from a lantern-lit porch`
      : bible.levers.magicalRealism === 2
        ? ` just as the town clock chimes an unexplained thirteenth time`
        : '';

  const pattern = pickIndex(rng, 4);

  switch (pattern) {
    // 0. Cell-Signal Arrival & Landmark Collision
    case 0: {
      if (satire === 1) {
        return `${protagonist.name} arrives in ${bible.town.name} wearing ${pWardrobe}, convinced she can wrap up ${crisis} in forty-eight hours. Outside ${bible.town.landmark}, ${companion.name} darts across the frosted square and tumbles her straight into the steady arms of ${loveInterest.name}${magicTag}.`;
      }
      if (satire === 2) {
        return `${protagonist.name} crosses the ${bible.town.name} line in ${pWardrobe}, losing all cell bars the instant she vows to finish ${crisis} by Friday. At ${bible.town.landmark}, ${companion.name} executes a precision leash-tangle that launches her tablet into a snowdrift and drops her into ${loveInterest.name}'s coat-free arms${magicTag}.`;
      }
      return `${protagonist.name} skids into ${bible.town.name} in ${pWardrobe}, her signal vanishing the millisecond her rental sedan touches two inches of ornamental snow en route to ${crisis}. Outside ${bible.town.landmark}, ${companion.name} steals her left glove and herds her into ${loveInterest.name}, who is hauling spruce lumber in ${lWardrobe}${magicTag}.`;
    }

    // 1. Storm-Trapped & Guarded First Impression
    case 1: {
      if (satire === 1) {
        return `A sudden flurry traps ${protagonist.name} in ${bible.town.name}, forcing the city visitor to take on ${crisis} with only ${pWardrobe} packed in her suitcase. When ${loveInterest.name} offers a warm thermos and dry humor at ${bible.town.landmark}, ${pFirst} insists she needs no help—even as ${companion.name} refuses to leave her side${magicTag}.`;
      }
      if (satire === 2) {
        return `Stranded in ${bible.town.name} with zero bars and a sudden stake in ${crisis}, ${protagonist.name} immediately clashes with the town's cozy pace because she ${pFlaw}. Enter ${loveInterest.name} in ${lWardrobe}, who rescues her from a snowbank and delivers a devastatingly polite lecture about slowing down${magicTag}.`;
      }
      return `Before ${protagonist.name} can even unpack her spreadsheets to tackle ${crisis}, ${elder.name} has quietly cancelled the lone tow truck in ${bible.town.name}. Stranded in ${pWardrobe}, ${pFirst} collides with ${loveInterest.name}—radiating 98.6-degree defiance of windchill—while ${companion.name} confiscates her rental keys${magicTag}.`;
    }

    // 2. Town-Square Spectacle Open
    case 2: {
      if (satire === 1) {
        return `${bible.town.landmark} is already abuzz over ${crisis} when ${protagonist.name} steps into ${bible.town.name} wearing ${pWardrobe}. One stray wreath and an eager nudge from ${companion.name} later, she is face-to-face with ${loveInterest.name}, whose guarded smile hides a soft spot for the holidays${magicTag}.`;
      }
      if (satire === 2) {
        return `${protagonist.name} marches into ${bible.town.name}'s holiday hubbub around ${crisis}, immediately standing out in ${pWardrobe} and clutching a color-coded timeline. Within five minutes, ${companion.name} orchestrates a black-ice collision with ${loveInterest.name}, sparking instant banter over a lukewarm mug of cider${magicTag}.`;
      }
      return `The moment ${protagonist.name} sets heel in ${bible.town.name} ("${bible.town.motto}") to manage ${crisis}, the town square drops everything to watch her navigate slush in ${pWardrobe}. ${loveInterest.name} catches her one-handed beside ${bible.town.landmark} while ${companion.name} loudly approves of the pairing${magicTag}.`;
    }

    // 3. Deadline Clash
    default: {
      if (satire === 1) {
        return `Determined to handle ${crisis} without getting attached, ${protagonist.name} arrives in ${bible.town.name} fighting her habit that she ${pFlaw}. Everything shifts outside ${bible.town.landmark}, where ${loveInterest.name} and ${companion.name} turn her brisk arrival into an unforgettable meet-cute${magicTag}.`;
      }
      if (satire === 2) {
        return `${protagonist.name} arrives in ${bible.town.name} swearing ${crisis} will not cost her a single weekend, though her fatal flaw—she ${pFlaw}—says otherwise. One frosty run-in with ${loveInterest.name} at ${bible.town.landmark} (assisted by ${companion.name}) blows her forty-eight-hour exit plan wide open${magicTag}.`;
      }
      return `${protagonist.name} storms into ${bible.town.name} treating ${crisis} like a Q4 hostile takeover, blissfully unaware that ${elder.name} has already booked her for the week. When ${companion.name} trips her directly into ${lFirst}'s flannel-clad chest at ${bible.town.landmark}, her corporate calendar officially flatlines${magicTag}.`;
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
      ? 'matching buffalo plaid layer for layer'
      : bible.levers.flannelDensity >= 2
        ? 'borrowed cozy knitwear'
        : 'softened city cashmere';

  const pattern = pickIndex(rng, 4);

  switch (pattern) {
    // 0. Festival Prep Montage & Fiancé Beat
    case 0: {
      if (satire === 1) {
        return `Thrown together to pull off ${bible.festival.name}, ${pFirst} and ${lFirst} trade city schedules for ${bible.festival.signatureActivity} and ${flannelTouch}, bonding over late-night spiced cocoa. ${fianceBeat}`;
      }
      if (satire === 2) {
        return `Forced to co-chair ${bible.festival.name}, ${pFirst} and ${lFirst} survive a mandatory montage of ${bible.festival.signatureActivity}, an artfully placed flour smudge, and ${pFirst}'s rapid surrender to ${flannelTouch}. ${fianceBeat}`;
      }
      return `Drafted into ${bible.festival.name} by ${elder.name}, ${pFirst} and ${lFirst} crush a hyper-caffeinated montage of ${bible.festival.signatureActivity} in ${flannelTouch} while ${companion.name} locks them inside the ornament shed. ${fianceBeat}`;
    }

    // 1. Late-Night Cocoa Confessional
    case 1: {
      if (satire === 1) {
        return `Between stringing lights at ${bible.town.landmark} and rehearsing ${bible.festival.signatureActivity} in ${flannelTouch}, ${lFirst} opens up about his guarded heart and why he ${lFlaw}. ${fianceBeat}`;
      }
      if (satire === 2) {
        return `Somewhere between ${bible.festival.signatureActivity} and gesturing passionately with unmistakably empty coffee cups, ${pFirst} adopts ${flannelTouch} and gets ${lFirst} to confess that he ${lFlaw}. ${fianceBeat}`;
      }
      return `Over three suspiciously weightless mugs of cocoa and ${bible.festival.signatureActivity}, ${pFirst} yields completely to ${flannelTouch} while ${lFirst} admits he ${lFlaw} in front of a weeping wreath committee. ${fianceBeat}`;
    }

    // 2. Meddling Town Conspiracy
    case 2: {
      if (satire === 1) {
        return `With gentle nudges from ${elder.name} and ${companion.name}, ${pFirst} and ${lFirst} pour their hearts into ${bible.festival.signatureActivity}, trading brisk tension for ${flannelTouch} and easy laughter. ${fianceBeat}`;
      }
      if (satire === 2) {
        return `${elder.name} and ${companion.name} transparently engineer every errand around ${bible.festival.name} until ${pFirst} is sporting ${flannelTouch} and actually enjoying ${bible.festival.signatureActivity} with ${lFirst}. ${fianceBeat}`;
      }
      return `${elder.name} commits light municipal fraud to trap ${pFirst} and ${lFirst} at ${bible.town.landmark} for ${bible.festival.signatureActivity}, achieving full conversion to ${flannelTouch} before Thursday noon. ${fianceBeat}`;
    }

    // 3. Rivals-to-Allies Montage
    default: {
      if (satire === 1) {
        return `What starts as a tug-of-war over ${bible.festival.name} softens into effortless teamwork as ${pFirst} and ${lFirst} tackle ${bible.festival.signatureActivity} wrapped in ${flannelTouch}. ${fianceBeat}`;
      }
      if (satire === 2) {
        return `Trading spreadsheets for ${bible.festival.signatureActivity} at ${bible.town.landmark}, ${pFirst} melts into ${flannelTouch} faster than she will admit to ${lFirst}—even as ${companion.name} photobombs every tender glance. ${fianceBeat}`;
      }
      return `A ninety-second sleigh-bell montage turns ${pFirst} and ${lFirst} from bickering strangers into ${flannelTouch}-clad masters of ${bible.festival.signatureActivity} while ${elder.name} nods from behind a giant pine. ${fianceBeat}`;
    }
  }
}

// ---------------------------------------------------------------------------
// 78-Minute Misunderstanding Builder
// ---------------------------------------------------------------------------

function buildMisunderstanding(bible: StoryBible, satire: SatireTier): string {
  const [protagonist, loveInterest, fiance] = bible.characters;
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const { setup, overheardFragment, innocentTruth } = bible.misunderstanding;
  const tier = getFianceMoralityTier(bible.levers.fianceAwfulness);

  const diabolicalExpose =
    tier === 'diabolical'
      ? satire === 1
        ? ` In the same stunned breath, ${fiance.name}'s secret holiday sabotage is exposed in front of the whole square, prompting ${pFirst} to hand back her engagement ring on the spot before fleeing into the snow.`
        : satire === 2
          ? ` Even worse, ${fiance.name}'s diabolical Christmas Eve sabotage is exposed seconds earlier—so ${pFirst} hands back the ring on the spot right before bolting from ${lFirst} without asking a single follow-up question.`
          : ` Meanwhile, ${fiance.name}'s Christmas Eve demolition scheme is exposed on live local cable, prompting ${pFirst} to slap the ring into his palm on the spot before sprinting into the snow because the mournful cello already started.`
      : '';

  if (satire === 1) {
    return `${setup} The fragmented line hangs in the winter air—${overheardFragment}—leaving ${pFirst} heartbroken and packing her suitcase before ${lFirst} can explain the innocent truth: ${innocentTruth}${diabolicalExpose}`;
  }
  if (satire === 2) {
    return `${setup} Hearing only ${overheardFragment}—and obeying the sacred TV-movie law against asking a single clarifying follow-up question—${pFirst} flees in a dramatic swirl of snow, completely missing the 10-second explanation: ${innocentTruth}${diabolicalExpose}`;
  }
  return `Right on schedule at minute 78:00, ${lowerFirst(setup)} The overheard snippet—${overheardFragment}—triggers an Olympic-level leap to conclusions, and despite standing six feet apart with functional vocal cords, neither ${pFirst} nor ${lFirst} utters the clarifying sentence (${trimPeriod(innocentTruth)}).${diabolicalExpose}`;
}

// ---------------------------------------------------------------------------
// Act III Builders — 4 distinct structures (2 crisp sentences max)
// ---------------------------------------------------------------------------

function buildAct3(bible: StoryBible, satire: SatireTier, rng: Rng): string {
  const [protagonist, loveInterest, , elder, companion] = bible.characters;
  const pFirst = firstName(protagonist.name);
  const lFirst = firstName(loveInterest.name);
  const talent = lowerFirst(trimPeriod(protagonist.secretTalent));
  const magicPhrase = lowerFirst(trimPeriod(bible.magicalBeat));
  const fianceResolution = buildAct3FianceResolution(bible, satire);
  const magicSuffix =
    bible.levers.magicalRealism === 3
      ? `—and in a wink of holiday magic, ${magicPhrase}`
      : bible.levers.magicalRealism === 2
        ? `—and right on cue, ${magicPhrase}`
        : '';

  const pattern = pickIndex(rng, 4);

  switch (pattern) {
    // 0. Roadside Interception & Talent Payoff
    case 0: {
      if (satire === 1) {
        return `Before ${pFirst} can leave ${bible.town.name}, ${elder.name} reveals the truth and ${companion.name} nudges her back to ${bible.town.landmark}, where she saves ${bible.festival.name} with her hidden gift for ${talent}. Under forty thousand twinkling lights—${fianceResolution}—${pFirst} and ${lFirst} share a snow-dusted kiss and choose a new chapter together${magicSuffix}.`;
      }
      if (satire === 2) {
        return `Minutes before ${pFirst}'s rental clears town limits, ${companion.name} stages a roadside interception and ${elder.name} drops the missing context, sending her sprinting back in terrible footwear to rescue ${bible.festival.name} via ${talent}. Completely free to start fresh—${fianceResolution}—${pFirst} kisses ${lFirst} beneath a picturesque flurry and pivots joyfully from spreadsheets to small-town life${magicSuffix}.`;
      }
      return `${companion.name} hijacks a sled to block the highway while ${elder.name} teleports into ${pFirst}'s passenger seat and sends her roaring back to save ${bible.festival.name} with ${talent}. Under snow falling strictly in a six-foot romantic radius—${fianceResolution}—${pFirst} quits her corporate job in one triumphant email and kisses ${lFirst} to choreographed town applause${magicSuffix}.`;
    }

    // 1. Ninety-Second Festival Save
    case 1: {
      if (satire === 1) {
        return `Learning the truth from ${elder.name} with ${bible.festival.highStakesTradition} on the brink of disaster, ${pFirst} races into ${bible.town.landmark} and rallies the square using ${talent}. When the cheers fade into gentle snowfall—${fianceResolution}—${lFirst} takes her hands and she decides ${bible.town.name} is finally home${magicSuffix}.`;
      }
      if (satire === 2) {
        return `With ninety seconds left before ${bible.festival.highStakesTradition} implodes, ${pFirst}—tipped off by ${elder.name} and ${companion.name}—deploys ${talent} to save the night. Beneath ${bible.town.landmark}'s fairy lights, ${fianceResolution}, she kisses ${lFirst} as the town choir erupts into spontaneous four-part harmony${magicSuffix}.`;
      }
      return `Seconds before ${bible.festival.highStakesTradition} collapses into municipal ruin, ${pFirst} storms ${bible.town.landmark} and unleashes ${talent} to save the entire square. With her conscience 100% clear—${fianceResolution}—${pFirst} and ${lFirst} seal the deal with a show-stopping kiss and a storefront lease before the closing credits even fade in${magicSuffix}.`;
    }

    // 2. Grand Gesture at the Gazebo
    case 2: {
      if (satire === 1) {
        return `${lFirst} tracks ${pFirst} down before she reaches the highway, and together they return to ${bible.town.landmark} where her quiet knack for ${talent} turns ${bible.festival.name} into an unforgettable triumph. Beneath the glowing garland—${fianceResolution}—they share a tender Christmas Eve kiss and toast to staying put in ${bible.town.name}${magicSuffix}.`;
      }
      if (satire === 2) {
        return `After ${companion.name} herds ${pFirst} and ${lFirst} into the same snow-dusted clearing to clear up the 78-minute mix-up, ${pFirst} steps up at ${bible.town.landmark} and rescues ${bible.festival.name} with ${talent}. With a completely clear slate—${fianceResolution}—a theatrical snowflake lands on cue as they kiss and launch a wildly cozy small-town venture${magicSuffix}.`;
      }
      return `Once ${elder.name} forces ${pFirst} and ${lFirst} to speak one single clarifying sentence, the pair sprints back to ${bible.town.landmark} where ${pFirst}'s mastery of ${talent} saves the entire municipality. As the town bursts into synchronized caroling—${fianceResolution}—${pFirst} kisses ${lFirst} under peak holiday wattage${magicSuffix}.`;
    }

    // 3. Christmas Eve Miracle Finale
    default: {
      if (satire === 1) {
        return `Choosing her heart over a return flight, ${pFirst} hurries back to ${bible.festival.name} and pairs with ${lFirst} to save ${bible.festival.highStakesTradition} through ${talent}. Surrounded by glowing lanterns and cheering neighbors—${fianceResolution}—they kiss beneath the first snowfall and begin their next chapter in ${bible.town.name}${magicSuffix}.`;
      }
      if (satire === 2) {
        return `Ditching her packed suitcase at the first nudge from ${companion.name}, ${pFirst} charges into ${bible.festival.name} and pulls off ${bible.festival.highStakesTradition} with ${talent}. Under ${bible.town.landmark}'s warm glow—${fianceResolution}—${pFirst} and ${lFirst} kiss to thunderous small-town approval and a brand-new career pivot${magicSuffix}.`;
      }
      return `Abandoning her rental sedan mid-turnaround, ${pFirst} rides ${companion.name}'s chaos straight back to ${bible.festival.name} and rescues ${bible.festival.highStakesTradition} via ${talent} while ${elder.name} winks directly at the camera. Completely guilt-free—${fianceResolution}—${pFirst} kisses ${lFirst} under 40,000 fairy lights and embraces full flannel enlightenment${magicSuffix}.`;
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
