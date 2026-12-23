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

  // Bakery / Diner Chef / Bake-Off nuance
  if (
    protagonistArchetype === 'artisan-baker' ||
    loveInterestArchetype === 'single-dad-chef' ||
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
      4: 'Cozy plaid cuffs rolled up over sourdough bowls and pancake griddles.',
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

  // Bookshop / Romance Novelist / Christmas Historian nuance
  if (
    protagonistArchetype === 'romance-novelist' ||
    loveInterestArchetype === 'bookshop-owner' ||
    loveInterestArchetype === 'christmas-historian' ||
    crisis === 'save-the-bookshop'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Pressed Tweed',
      2: '2 · Cashmere Cardigan',
      3: '3 · Library Plaid',
      4: '4 · Fireside Cable-Knit',
      5: '5 · First-Edition Tartan',
    };
    const hints: Record<number, string> = {
      1: 'Sharp literary tweed and horn-rimmed glasses—strictly scholarly polish.',
      2: 'Soft wool cardigans layered over vintage bookmarks and handwritten notes.',
      3: 'Cozy bookshop plaid paired with fingerless reading mittens and spiced tea.',
      4: 'Chunky cable-knits and brushed tartan while cataloging rare 1898 ledgers.',
      5: 'Every bookshelf ladder, armchair throw, and scarf is upholstered in heritage plaid.',
    };
    return {
      label: 'Cardigan & Bookshop Cozy',
      leftLabel: 'Pressed Tweed',
      rightLabel: 'First-Edition Tartan',
      valueLabel: tiers[flannelDensity] ?? String(flannelDensity),
      effectHint: hints[flannelDensity] ?? hints[3],
    };
  }

  // Ski Patrol / Firefighter / ER Surgeon / Roadtrip nuance
  if (
    protagonistArchetype === 'cynical-doctor' ||
    loveInterestArchetype === 'ski-patrol-medic' ||
    loveInterestArchetype === 'small-town-firefighter' ||
    crisis === 'stranded-airport-roadtrip'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Crisp Parka',
      2: '2 · Borrowed Beanie',
      3: '3 · Alpine Flannel',
      4: '4 · Firehouse Buffalo Plaid',
      5: '5 · Sub-Zero Henley Defiance',
    };
    const hints: Record<number, string> = {
      1: 'Sensible technical outerwear—everyone actually zips up during a blizzard.',
      2: 'One reluctantly borrowed knit beanie enters the scene by mile 120.',
      3: 'Sturdy mountain flannel layered under rescue vests and wool mittens.',
      4: 'Heavyweight firehouse plaid while wrapping 400 toy-drive bicycles by midnight.',
      5: 'Total windchill immunity: open buffalo plaid in 12°F alpine gusts.',
    };
    return {
      label: 'Alpine & Rescue Flannel',
      leftLabel: 'Crisp Parka',
      rightLabel: 'Sub-Zero Plaid',
      valueLabel: tiers[flannelDensity] ?? String(flannelDensity),
      effectHint: hints[flannelDensity] ?? hints[3],
    };
  }

  // Pop Star / Fake Dating / Heirloom Appraiser / Toy Workshop nuance
  if (
    protagonistArchetype === 'pop-star-incognito' ||
    protagonistArchetype === 'museum-curator' ||
    crisis === 'fake-dating-holidays' ||
    crisis === 'save-the-toy-factory' ||
    crisis === 'missing-heirloom'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Couture Disguise',
      2: '2 · Incognito Knit Beanie',
      3: '3 · Workshop Plaid',
      4: '4 · Matching Couple Tartan',
      5: '5 · Full Toymaker Flannel',
    };
    const hints: Record<number, string> = {
      1: 'Designer sunglasses and tailored coats that somehow fool zero locals.',
      2: 'One suspiciously effective knit beanie and a white-glove heirloom scarf.',
      3: 'Cozy workshop flannel while painting wooden trains or hunting clues.',
      4: 'Coordinating couple plaid that makes the fake-dating pact dangerously convincing.',
      5: 'Head-to-toe heritage tartan—even the hand-carved nutcrackers wear matching plaid.',
    };
    return {
      label: 'Disguise-to-Tartan Index',
      leftLabel: 'Couture Disguise',
      rightLabel: 'Full Tartan',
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

  // Event planner / Estate Lawyer / festival nuance
  if (
    protagonistArchetype === 'event-planner' ||
    protagonistArchetype === 'big-city-lawyer' ||
    crisis === 'festival-disaster'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Power Suit & Heels',
      2: '2 · Blazer & Scarf',
      3: '3 · Clipboard Plaid',
      4: '4 · Gazebo-Build Flannel',
      5: '5 · Structural Tartan',
    };
    const hints: Record<number, string> = {
      1: 'Color-coded gala or courtroom attire and stiletto heels on an icy square.',
      2: 'A structured blazer softened by one reluctant borrow of a knit scarf.',
      3: 'Ditches the heels for boots and a plaid flannel while hanging fairy lights.',
      4: 'Full-on flannel transformation mid-gazebo-reconstruction montage.',
      5: 'Even the legal briefcase and clipboard lanyard are upholstered in buffalo plaid.',
    };
    return {
      label: 'Power-Suit-to-Flannel Index',
      leftLabel: 'Power Suit',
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
  const { protagonistArchetype, loveInterestArchetype, crisis, magicalRealism } =
    levers;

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

  // Heirloom / Toy Workshop / Historian nuance
  if (
    crisis === 'missing-heirloom' ||
    crisis === 'save-the-toy-factory' ||
    protagonistArchetype === 'museum-curator' ||
    loveInterestArchetype === 'christmas-historian'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Archival Detective Work',
      2: '2 · Glowing Glass Clues',
      3: '3 · North Pole Workshop Ties',
    };
    const hints: Record<number, string> = {
      1: 'Pure sleuthing through 1898 ledgers, attic trunks, and dusty blueprints.',
      2: 'The missing star topper chimes faintly whenever true love gets close.',
      3: 'Wooden trains assemble themselves overnight while a bearded craftsman winks.',
    };
    return {
      label: 'Heirloom & Workshop Wonder',
      leftLabel: 'Archival Clues',
      rightLabel: 'North Pole Magic',
      valueLabel: tiers[magicalRealism] ?? String(magicalRealism),
      effectHint: hints[magicalRealism] ?? hints[2],
    };
  }

  // Snowed-in blizzard / 600-mile roadtrip nuance
  if (
    crisis === 'snowed-in-deadline' ||
    crisis === 'stranded-airport-roadtrip' ||
    loveInterestArchetype === 'ski-patrol-medic'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Ordinary Weather',
      2: '2 · Suspicious Blizzard',
      3: '3 · Sentient Snowstorm',
    };
    const hints: Record<number, string> = {
      1: 'A realistic winter storm knocks out the highway and grounds regional flights.',
      2: 'Every detour sign points them straight toward a glowing inn and one last room.',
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

  // Bookshop / Novelist / Fake Dating nuance
  if (
    crisis === 'save-the-bookshop' ||
    crisis === 'fake-dating-holidays' ||
    protagonistArchetype === 'romance-novelist' ||
    loveInterestArchetype === 'bookshop-owner'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Literary Serendipity',
      2: '2 · Fateful Margin Notes',
      3: '3 · Self-Writing Love Story',
    };
    const hints: Record<number, string> = {
      1: 'Grounded charm—just well-timed snowfalls and a suspiciously wise town elder.',
      2: 'Every book pulled from the shelf falls open to a passage mirroring their day.',
      3: 'A vintage typewriter finishes the last chapter on its own by midnight chimes.',
    };
    return {
      label: 'Storybook Fate Factor',
      leftLabel: 'Literary Serendipity',
      rightLabel: 'Self-Writing Magic',
      valueLabel: tiers[magicalRealism] ?? String(magicalRealism),
      effectHint: hints[magicalRealism] ?? hints[2],
    };
  }

  // Festival disaster / Toy Drive nuance
  if (
    crisis === 'festival-disaster' ||
    loveInterestArchetype === 'small-town-firefighter'
  ) {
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

  // Corporate Villainy (City Exec / Estate Lawyer / Save the Inn / Toy Factory / Bookshop)
  if (
    protagonistArchetype === 'city-exec' ||
    protagonistArchetype === 'heiress-skeptic' ||
    protagonistArchetype === 'big-city-lawyer' ||
    crisis === 'save-the-inn' ||
    crisis === 'save-the-bookshop' ||
    crisis === 'save-the-toy-factory'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Amicable City Match',
      2: '2 · Polite Mutual Split',
      3: '3 · Pompous Ultimatum',
      4: '4 · Secret Demolition Filing',
      5: '5 · Christmas Eve Bulldozer',
    };
    const hints: Record<number, string> = {
      1: 'Decent finance partner—an honest, mature mutual breakup before any romance.',
      2: 'Well-meaning but mismatched; they part kindly on a heart-to-heart call.',
      3: 'Issues a smug city ultimatum and ends the engagement first via voicemail.',
      4: 'Secretly files demolition permits—exposed at Minute 78, ring returned on the spot.',
      5: 'Brings bulldozers on Christmas Eve—exposed at Minute 78 for an instant ring return.',
    };
    return {
      label: 'Corporate Villainy',
      leftLabel: 'Amicable Split',
      rightLabel: 'Christmas Eve Bulldozer',
      valueLabel: tiers[fianceAwfulness] ?? String(fianceAwfulness),
      effectHint: hints[fianceAwfulness] ?? hints[3],
    };
  }

  // Editorial / Celebrity / Publicity Pressure (Journalist / Pop Star / Novelist / Fake Dating)
  if (
    protagonistArchetype === 'undercover-journalist' ||
    protagonistArchetype === 'pop-star-incognito' ||
    protagonistArchetype === 'romance-novelist' ||
    crisis === 'fake-dating-holidays'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Amicable PR Split',
      2: '2 · Respectful Parting',
      3: '3 · Smug Text Breakup',
      4: '4 · Leaks the Secret Story',
      5: '5 · Paparazzi Ambush',
    };
    const hints: Record<number, string> = {
      1: 'Polite city partner—mature mutual breakup before any small-town sparks.',
      2: 'Realizes over a kind call that they want totally different chapters.',
      3: 'Calls off the engagement first via a pompous text about "brand alignment."',
      4: 'Secretly leaks her draft/identity to tabloids—exposed at Minute 78, ring returned.',
      5: 'Stages a Christmas Eve paparazzi ambush—ring handed back on the spot.',
    };
    return {
      label: 'Publicity & Ego Villainy',
      leftLabel: 'Amicable Split',
      rightLabel: 'Paparazzi Ambush',
      valueLabel: tiers[fianceAwfulness] ?? String(fianceAwfulness),
      effectHint: hints[fianceAwfulness] ?? hints[3],
    };
  }

  // Culinary Snobbery & Sabotage (Bake-off / Baker / Single-Dad Diner Chef)
  if (
    protagonistArchetype === 'artisan-baker' ||
    loveInterestArchetype === 'single-dad-chef' ||
    crisis === 'bakeoff-showdown'
  ) {
    const tiers: Record<number, string> = {
      1: '1 · Polite Food Critic',
      2: '2 · Mutual Kitchen Split',
      3: '3 · Voicemail Ultimatum',
      4: '4 · Franchises Grandma’s Pie',
      5: '5 · Proofing-Oven Saboteur',
    };
    const hints: Record<number, string> = {
      1: 'Polite partner who prefers minimalist dining; amicable mutual breakup first.',
      2: 'Honest heart-to-heart call reveals they want different worlds—zero cheating.',
      3: 'Delivers a pompous ultimatum over homemade pie and breaks it off first.',
      4: 'Secretly sells Grandma’s recipe—exposed at Minute 78, ring returned on the spot.',
      5: 'Unplugs the proofing oven on Christmas Eve—exposed at Minute 78, instant ring return.',
    };
    return {
      label: 'Culinary Snobbery & Sabotage',
      leftLabel: 'Amicable Split',
      rightLabel: 'Oven Saboteur',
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
      1: '1 · Courteous Diplomat',
      2: '2 · Amicable Farewell',
      3: '3 · Snobbish Ultimatum',
      4: '4 · Scheming Viscount',
      5: '5 · Christmas Eve Coup',
    };
    const hints: Record<number, string> = {
      1: 'Courteous city match—honest, amicable mutual breakup before any royal kiss.',
      2: 'Polite farewell call wishing her happiness before the coronation ball.',
      3: 'Breaks off the engagement first via a pompous message mocking village life.',
      4: 'Conspires to rig the 1742 treaty—exposed at Minute 78, ring handed back on the spot.',
      5: 'Attempts a Christmas Eve palace sabotage—exposed at Minute 78 for instant justice.',
    };
    return {
      label: 'Aristocratic Scheming',
      leftLabel: 'Courteous Split',
      rightLabel: 'Palace Coup Energy',
      valueLabel: tiers[fianceAwfulness] ?? String(fianceAwfulness),
      effectHint: hints[fianceAwfulness] ?? hints[3],
    };
  }

  // Default Fiancé Awfulness (covers ER Doctor, Appraiser, Roadtrip, Missing Heirloom, Firefighter, Ski Patrol, etc.)
  const defaultTiers: Record<number, string> = {
    1: '1 · Amicable Mutual Split',
    2: '2 · Kind Heart-to-Heart',
    3: '3 · Pompous Ultimatum',
    4: '4 · Secret Festival Sabotage',
    5: '5 · Christmas Eve Bulldozer',
  };
  const defaultHints: Record<number, string> = {
    1: 'Zero cheating: an amicable, grown-up mutual breakup before any romance.',
    2: 'Honest heart-to-heart call where both wish each other well before Act III.',
    3: 'Delivers a pompous ultimatum or ends it first via text/voicemail.',
    4: 'Commits secret holiday sabotage—exposed at Minute 78, ring returned on the spot.',
    5: 'Diabolical Christmas Eve demolition plot exposed at Minute 78—instant ring return.',
  };
  return {
    label: 'Fiancé Awfulness',
    leftLabel: 'Amicable Split',
    rightLabel: 'Diabolical Villain',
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
