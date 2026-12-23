import type { MovieLevers } from '@/lib/schemas';

export interface TropeSliderNuance {
  label: string;
  leftLabel: string;
  rightLabel: string;
  valueLabel: string;
  effectHint: string;
}

export interface AllTropeSliderNuances {
  flannel: TropeSliderNuance;
  magic: TropeSliderNuance;
  fiance: TropeSliderNuance;
}

function getFlannelNuance(levers: MovieLevers): TropeSliderNuance {
  const { protagonistArchetype, loveInterestArchetype, crisis, flannelDensity } =
    levers;

  // Bakery / Bake-Off nuance
  if (
    protagonistArchetype === 'artisan-baker' ||
    crisis === 'bakeoff-showdown' ||
    loveInterestArchetype === 'childhood-rival'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Starched Linen',
      2: '2 · Gingham Potholder',
      3: '3 · Cinnamon Apron',
      4: '4 · Heritage Flannel',
      5: '5 · Flour-Dusted Plaid',
    };
    const hints: Record<number, string> = {
      1: 'Crisp chef whites and spotless counters—zero accidental flour smudges.',
      2: 'Subtle kitchen charm with one tasteful gingham ribbon on the pie box.',
      3: 'Warm apron layers and an inevitable Act II frosting-smudge truce.',
      4: 'Cozy plaid cuffs rolled up over sourdough bowls and chaotic whisking.',
      5: 'Full flour-dusted buffalo plaid—every montage ends in a powdered-sugar snowfall.',
    };
    return {
      label: 'Apron & Flannel Cozy',
      leftLabel: 'Starched Linen',
      rightLabel: 'Flour-Dusted Plaid',
      valueLabel: tiers[flannelDensity] ?? String(flannelDensity),
      effectHint: hints[flannelDensity] ?? hints[3],
    };
  }

  // Rugged outdoor / woodworker / tree-farm / vet nuance
  if (
    loveInterestArchetype === 'tree-farm-heir' ||
    loveInterestArchetype === 'widowed-woodworker' ||
    loveInterestArchetype === 'grumpy-veterinarian'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Tailored Wool',
      2: '2 · Shearling Collar',
      3: '3 · Barn-Coat Plaid',
      4: '4 · Cedar-Scented Henley',
      5: '5 · Sub-Zero Plaid Immunity',
    };
    const hints: Record<number, string> = {
      1: 'Sensible winter coats—everyone actually zips up when it snows.',
      2: 'A rugged waxed canvas jacket enters the wardrobe by minute 22.',
      3: 'Sturdy barn coats and flannel overshirts built for chopping firewood.',
      4: 'Sleeves rolled to the elbows in 18°F weather while restoring an antique sleigh.',
      5: 'Total thermodynamic immunity: open flannel over a henley in a raging blizzard.',
    };
    return {
      label: 'Rugged Plaid & Barn-Coat Index',
      leftLabel: 'Tailored Wool',
      rightLabel: 'Sub-Zero Plaid',
      valueLabel: tiers[flannelDensity] ?? String(flannelDensity),
      effectHint: hints[flannelDensity] ?? hints[3],
    };
  }

  // Royal nuance
  if (
    loveInterestArchetype === 'incognito-prince' ||
    crisis === 'royal-coronation'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Tailored Velvet',
      2: '2 · Cashmere Tartan',
      3: '3 · Alpine Lodge Plaid',
      4: '4 · Royal Undercover Flannel',
      5: '5 · Crown Over Buffalo Plaid',
    };
    const hints: Record<number, string> = {
      1: 'Full ballroom couture, embroidered sashes, and zero casual knitwear.',
      2: 'Quiet-luxury tartan scarves that whisper "undercover aristocrat."',
      3: 'A prince awkwardly learning how to wear a borrowed plaid overshirt.',
      4: 'He insists he is "just Greg" in heavy flannel while keeping perfect posture.',
      5: 'Coronation cape draped proudly over heavyweight lumberjack buffalo plaid.',
    };
    return {
      label: 'Royal Tartan vs. Flannel',
      leftLabel: 'Tailored Velvet',
      rightLabel: 'Crown & Plaid',
      valueLabel: tiers[flannelDensity] ?? String(flannelDensity),
      effectHint: hints[flannelDensity] ?? hints[3],
    };
  }

  // Event planner / festival nuance
  if (
    protagonistArchetype === 'event-planner' ||
    crisis === 'festival-disaster'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Gala Sequins',
      2: '2 · Blazer & Scarf',
      3: '3 · Clipboard Plaid',
      4: '4 · Gazebo-Build Flannel',
      5: '5 · Structural Tartan',
    };
    const hints: Record<number, string> = {
      1: 'Color-coded gala attire and stiletto heels on an icy town square.',
      2: 'A structured blazer softened by one reluctant borrow of a knit scarf.',
      3: 'Ditches the heels for boots and a plaid flannel while hanging fairy lights.',
      4: 'Full-on flannel transformation mid-gazebo-reconstruction montage.',
      5: 'Even the gala bunting and clipboard lanyard are upholstered in buffalo plaid.',
    };
    return {
      label: 'Gala-to-Flannel Conversion',
      leftLabel: 'Gala Sequins',
      rightLabel: 'Structural Tartan',
      valueLabel: tiers[flannelDensity] ?? String(flannelDensity),
      effectHint: hints[flannelDensity] ?? hints[3],
    };
  }

  // Default Flannel Density
  const defaultTiers: Record<number, string> = {
    1: '1 · Cashmere Only',
    2: '2 · Accent Scarf',
    3: '3 · Weekend Plaid',
    4: '4 · Full Lumberjack',
    5: '5 · Structural Plaid',
  };
  const defaultHints: Record<number, string> = {
    1: 'Keeps the big-city cashmere blazer intact from opening credits to finale.',
    2: 'Gradual cozy softening via one suspiciously photogenic plaid scarf.',
    3: 'Classic Act II flannel conversion during the cocoa-and-decorating montage.',
    4: 'Heavyweight plaid takes over the entire cast wardrobe by minute 45.',
    5: 'Load-bearing buffalo plaid on every human, golden retriever, and porch railing.',
  };
  return {
    label: 'Flannel Density',
    leftLabel: 'Cashmere Blazer',
    rightLabel: 'Structural Plaid',
    valueLabel: defaultTiers[flannelDensity] ?? String(flannelDensity),
    effectHint: defaultHints[flannelDensity] ?? defaultHints[3],
  };
}

function getMagicNuance(levers: MovieLevers): TropeSliderNuance {
  const { loveInterestArchetype, crisis, magicalRealism } = levers;

  // Royal magic nuance
  if (
    loveInterestArchetype === 'incognito-prince' ||
    crisis === 'royal-coronation'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Diplomatic Protocol',
      2: '2 · Royal Coincidence',
      3: '3 · 1742 Enchanted Treaty',
    };
    const hints: Record<number, string> = {
      1: 'Strict palace etiquette—every plot twist has a plausible diplomatic explanation.',
      2: 'Suspiciously charmed sleigh rides and a royal butler who knows too much.',
      3: 'An ancient alpine prophecy, glowing heirloom bells, and an unexplained Santa.',
    };
    return {
      label: 'Royal Magic & Decree',
      leftLabel: 'Diplomatic Protocol',
      rightLabel: '1742 Enchanted Treaty',
      valueLabel: tiers[magicalRealism] ?? String(magicalRealism),
      effectHint: hints[magicalRealism] ?? hints[2],
    };
  }

  // Snowed-in blizzard nuance
  if (crisis === 'snowed-in-deadline') {
    const tiers: Record<number, string> = {
      1: '1 · Ordinary Weather',
      2: '2 · Suspicious Blizzard',
      3: '3 · Sentient Snowstorm',
    };
    const hints: Record<number, string> = {
      1: 'A realistic winter storm knocks out the highway and cell tower.',
      2: 'The storm clears the exact second they admit their feelings on the porch.',
      3: 'A bearded plow driver who vanishes into twinkling snowdrifts definitely knows Santa.',
    };
    return {
      label: 'Blizzard Fate & Timing',
      leftLabel: 'Ordinary Weather',
      rightLabel: 'Sentient Snowstorm',
      valueLabel: tiers[magicalRealism] ?? String(magicalRealism),
      effectHint: hints[magicalRealism] ?? hints[2],
    };
  }

  // Festival disaster nuance
  if (crisis === 'festival-disaster') {
    const tiers: Record<number, string> = {
      1: '1 · Local Volunteers',
      2: '2 · Miraculous Timing',
      3: '3 · Secret Santa Benefactor',
    };
    const hints: Record<number, string> = {
      1: 'Pure small-town elbow grease and a surprisingly well-stocked hardware store.',
      2: 'A last-minute choir, working string lights, and snow right on the finale cue.',
      3: 'A twinkly-eyed stranger funds the gazebo and disappears with a faint sleighbell.',
    };
    return {
      label: 'Jubilee Miracle Factor',
      leftLabel: 'Local Volunteers',
      rightLabel: 'Secret Santa Benefactor',
      valueLabel: tiers[magicalRealism] ?? String(magicalRealism),
      effectHint: hints[magicalRealism] ?? hints[2],
    };
  }

  // Default Magical Realism
  const defaultTiers: Record<number, string> = {
    1: '1 · Grounded',
    2: '2 · Suspiciously Convenient',
    3: '3 · Full Santa Magic',
  };
  const defaultHints: Record<number, string> = {
    1: 'Zero supernatural winks—just cozy coincidences and great timing.',
    2: 'Snow starts falling right on cue and the town elder knows everyone’s secrets.',
    3: 'Unexplained Santa cameo, wish-granting ornaments, and charmed midnight bells.',
  };
  return {
    label: 'Magical Realism',
    leftLabel: 'Grounded',
    rightLabel: 'Unexplained Santa',
    valueLabel: defaultTiers[magicalRealism] ?? String(magicalRealism),
    effectHint: defaultHints[magicalRealism] ?? defaultHints[2],
  };
}

function getFianceNuance(levers: MovieLevers): TropeSliderNuance {
  const { protagonistArchetype, loveInterestArchetype, crisis, fianceAwfulness } =
    levers;

  // Corporate Villainy (City Exec / Save the Inn / Heiress Skeptic)
  if (
    protagonistArchetype === 'city-exec' ||
    protagonistArchetype === 'heiress-skeptic' ||
    crisis === 'save-the-inn'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Mildly Workaholic',
      2: '2 · Bluetooth at Dinner',
      3: '3 · Hates Historic Charm',
      4: '4 · Boutique Parking Spa',
      5: '5 · Bulldozing the 1892 Inn',
    };
    const hints: Record<number, string> = {
      1: 'Polite finance partner who just prefers Aspen ski resorts over Vermont inns.',
      2: 'Takes a speakerphone merger call during the town tree lighting.',
      3: 'Calls the 1892 lodge "under-monetized square footage" within five minutes.',
      4: 'Arrives with renderings to replace the fireplace with a minimalist parking spa.',
      5: 'Secretly hired bulldozers for Christmas Eve morning—instant Act III breakup.',
    };
    return {
      label: 'Corporate Villainy',
      leftLabel: 'Mildly Workaholic',
      rightLabel: 'Bulldozing the 1892 Inn',
      valueLabel: tiers[fianceAwfulness] ?? String(fianceAwfulness),
      effectHint: hints[fianceAwfulness] ?? hints[3],
    };
  }

  // Editorial & City Pressure (Undercover Journalist)
  if (protagonistArchetype === 'undercover-journalist') {
    const tiers: Record<number, string> = {
      1: '1 · Polite Deadline Check',
      2: '2 · Snarky Pitch Notes',
      3: '3 · Hates Whimsy',
      4: '4 · Demands a Hit Piece',
      5: '5 · Leaks the Draft Early',
    };
    const hints: Record<number, string> = {
      1: 'City partner politely reminds her the magazine print deadline is Friday.',
      2: 'Texts "make it cynical!" while she is genuinely enjoying cocoa.',
      3: 'Mocks the town motto and insists small-town cheer is a marketing scam.',
      4: 'Threatens her column unless she files a brutal exposé by Christmas Eve.',
      5: 'Publishes her rough draft early to trigger the 78-minute misunderstanding.',
    };
    return {
      label: 'Editorial & City Pressure',
      leftLabel: 'Polite Deadline Check',
      rightLabel: 'Leaking the Hit Piece',
      valueLabel: tiers[fianceAwfulness] ?? String(fianceAwfulness),
      effectHint: hints[fianceAwfulness] ?? hints[3],
    };
  }

  // Culinary Snobbery & Sabotage (Bake-off / Baker)
  if (
    protagonistArchetype === 'artisan-baker' ||
    crisis === 'bakeoff-showdown'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Gluten-Skeptical',
      2: '2 · Critiques the Crumb',
      3: '3 · Hates Homemade Pie',
      4: '4 · Franchises the Recipe',
      5: '5 · Frosting Saboteur',
    };
    const hints: Record<number, string> = {
      1: 'Polite food-world partner who only eats deconstructed foam.',
      2: 'Brings a Michelin stopwatch to a church bake sale.',
      3: 'Refuses a warm slice of pie because it clashes with his brand deck.',
      4: 'Secretly pitches a mass-produced frozen version of Grandma’s kringle.',
      5: 'Unplugs the proofing oven before the championship—unforgivable pastry treason.',
    };
    return {
      label: 'Culinary Snobbery & Sabotage',
      leftLabel: 'Gluten-Skeptical',
      rightLabel: 'Frosting Saboteur',
      valueLabel: tiers[fianceAwfulness] ?? String(fianceAwfulness),
      effectHint: hints[fianceAwfulness] ?? hints[3],
    };
  }

  // Royal Rival / Court Intrigue
  if (
    loveInterestArchetype === 'incognito-prince' ||
    crisis === 'royal-coronation'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Stiff Aristocrat',
      2: '2 · Title-Obsessed',
      3: '3 · Snubs the Bakery',
      4: '4 · Scheming Viscount',
      5: '5 · Throne-Usurping Plot',
    };
    const hints: Record<number, string> = {
      1: 'Courteous city match who simply prefers private jets to sleighs.',
      2: 'Drops three aristocratic titles before taking off their cashmere coat.',
      3: 'Dismisses the village festival as "quaintly beneath palace standards."',
      4: 'Conspires with the royal advisor to force an arranged holiday engagement.',
      5: 'Attempts a full-blown Christmas Eve palace coup over a 1742 treaty loophole.',
    };
    return {
      label: 'Aristocratic Scheming',
      leftLabel: 'Stiff Aristocrat',
      rightLabel: 'Palace Coup Energy',
      valueLabel: tiers[fianceAwfulness] ?? String(fianceAwfulness),
      effectHint: hints[fianceAwfulness] ?? hints[3],
    };
  }

  // Default Fiancé Awfulness
  const defaultTiers: Record<number, string> = {
    1: '1 · Politely Busy',
    2: '2 · Chronic Bluetooth',
    3: '3 · Hates Pie',
    4: '4 · Condo Developer',
    5: '5 · Orphanage Bulldozer',
  };
  const defaultHints: Record<number, string> = {
    1: 'An amicable, grown-up realization that they simply want different lives.',
    2: 'Never removes the earpiece—even while being handed a mug of cider.',
    3: 'Dislikes snow, dogs, and pie; the town elders immediately clock the red flag.',
    4: 'Wants to turn Main Street into glass condos before New Year’s Day.',
    5: 'Cartoonishly villainous sabotage that makes the Act III breakup effortless.',
  };
  return {
    label: 'Fiancé Awfulness',
    leftLabel: 'Politely Busy',
    rightLabel: 'Bulldozing Orphanage',
    valueLabel: defaultTiers[fianceAwfulness] ?? String(fianceAwfulness),
    effectHint: defaultHints[fianceAwfulness] ?? defaultHints[3],
  };
}

/**
 * Computes trope-reactive slider labels, endpoints, tier badges, and 1-line
 * effect hints based on the active Protagonist, Love Interest, and Crisis.
 */
export function getTropeSliderNuance(
  levers: MovieLevers
): AllTropeSliderNuances {
  return {
    flannel: getFlannelNuance(levers),
    magic: getMagicNuance(levers),
    fiance: getFianceNuance(levers),
  };
}
