import type { SeasonPack } from './types';

export const CHRISTMAS_PACK: SeasonPack = {
  id: 'christmas',
  name: 'Countdown to Christmas',
  subtitle: 'The Holiday Pitch Studio',
  badgeText: 'A Countdown to Cozy Original',
  available: true,
  theme: {
    '--bg-canvas': '#0F1C18',
    '--bg-surface': '#162822',
    '--bg-card': '#FAF6EE',
    '--text-primary': '#1E2421',
    '--text-muted': '#5C6660',
    '--accent-primary': '#9E2A2B',
    '--accent-secondary': '#1E4D3B',
    '--accent-gold': '#C89B3C',
    '--border-subtle': '#E3DAC9',
    '--card-glow': 'rgba(200, 155, 60, 0.22)',
  },
  ambientEffect: 'snow',
  levers: {
    protagonistArchetypes: [
      {
        id: 'city-exec',
        label: 'Burned-Out City Exec',
        shortTag: 'VP of Synergy',
        description: 'Answers emails in heels during a blizzard; owns zero flat shoes.',
        flavorHint:
          'corporate acquisitions strategist who schedules joy in 15-minute calendar holds',
      },
      {
        id: 'artisan-baker',
        label: 'Overwhelmed Artisan Baker',
        shortTag: 'Sourdough Savant',
        description: 'One viral food-critic review away from losing the family oven.',
        flavorHint:
          'gingerbread architect with flour perpetually smudged on one cheekbone',
      },
      {
        id: 'undercover-journalist',
        label: 'Cynical Lifestyle Journalist',
        shortTag: 'Secret Pitch',
        description: 'Sent to write a snarky exposé on small-town holiday cheer.',
        flavorHint:
          'magazine feature writer hiding a press badge inside a cashmere tote',
      },
      {
        id: 'event-planner',
        label: 'Type-A Gala Planner',
        shortTag: 'Clipboard Royalty',
        description: 'Color-codes ribbon widths and treats spontaneity as a safety hazard.',
        flavorHint:
          'luxury event producer who carries an emergency glue gun at all times',
      },
      {
        id: 'heiress-skeptic',
        label: 'Reluctant Inn Heiress',
        shortTag: 'Surprise Deed',
        description: 'Only came back for 48 hours to sign the closing papers.',
        flavorHint:
          'architectural minimalist who inherited a 14-room B&B with zero Wi-Fi',
      },
    ],
    loveInterestArchetypes: [
      {
        id: 'widowed-woodworker',
        label: 'Rugged Widowed Woodworker',
        shortTag: 'Hand-Carved Heart',
        description: 'Restores antique sleighs and communicates emotions via cedar shavings.',
        flavorHint:
          'custom furniture maker who refuses to wear a coat over his henley',
      },
      {
        id: 'tree-farm-heir',
        label: 'Flannel Tree-Farm Heir',
        shortTag: 'Balsam Royalty',
        description: 'Knows every Douglas fir by personality and drives a 1978 red pickup.',
        flavorHint:
          'third-generation tree farmer with a suspiciously clean vintage truck',
      },
      {
        id: 'incognito-prince',
        label: 'Incognito European Prince',
        shortTag: 'Duke of Aldovia-Adjacent',
        description: 'Escaped royal duties for a week; somehow terrible at hiding his accent.',
        flavorHint:
          'crown prince of a tiny alpine microstate pretending to be "just Greg"',
      },
      {
        id: 'grumpy-veterinarian',
        label: 'Stoic Town Veterinarian',
        shortTag: 'Reindeer Whisperer',
        description:
          'Claims he "doesn\'t do Christmas" while knitting sweaters for three-legged hounds.',
        flavorHint:
          'small-town vet who rescues stray barn cats and sighs meaningfully at snow',
      },
      {
        id: 'childhood-rival',
        label: 'High School Rival Turned Baker',
        shortTag: 'Enemies-to-Icing',
        description: 'Beat her in the 2012 Snowman Sculpting finals and never let it go.',
        flavorHint:
          'charming local rival who runs the competing cocoa stand across the town square',
      },
    ],
    crises: [
      {
        id: 'save-the-inn',
        label: 'Save the Historic Inn',
        shortTag: 'Foreclosure Clock',
        description:
          'A soulless developer wants to turn the 1892 lodge into a boutique parking spa.',
        flavorHint:
          'raising $50,000 by Christmas Eve to save the historic inn from demolition',
      },
      {
        id: 'festival-disaster',
        label: 'Rescue the Town Festival',
        shortTag: 'Gala in Peril',
        description: 'The headliner snowed out, the gazebo collapsed, and the mayor is panicking.',
        flavorHint:
          "rebuilding the town's 75th Annual Winter Jubilee in 72 hours flat",
      },
      {
        id: 'bakeoff-showdown',
        label: 'Win the Holiday Bake-Off',
        shortTag: 'Sugar-Glass Stakes',
        description: 'First prize pays off the mortgage—if the frosting survives sabotage.',
        flavorHint:
          'winning the regional Gingerbread & Kringle Championship against a smug rival',
      },
      {
        id: 'snowed-in-deadline',
        label: 'Snowed In Before the Promotion',
        shortTag: 'Blizzard Detour',
        description:
          'One freak storm traps her in town with zero cell bars and a ticking partner vote.',
        flavorHint:
          'surviving a 4-day freak blizzard that derails a career-defining pitch in Chicago',
      },
      {
        id: 'royal-coronation',
        label: 'The Christmas Eve Coronation Clause',
        shortTag: 'Crown vs. Cocoa',
        description: 'An archaic 1742 treaty requires a heartfelt holiday miracle before midnight.',
        flavorHint:
          'fulfilling an absurdly specific royal holiday decree before the midnight bells',
      },
    ],
  },
  seedTables: {
    towns: [
      {
        name: 'Bramblewick',
        stateOrRegion: 'Vermont',
        motto: 'Where Nobody Locks Their Doors or Their Feelings',
        landmark: 'The Crooked Bell Gazebo',
      },
      {
        name: 'Tallow Creek',
        stateOrRegion: 'Maine',
        motto: 'Hand-Dipped Candles & Unsolicited Life Advice Since 1884',
        landmark: 'Old Lantern Covered Bridge',
      },
      {
        name: 'Kestrel Hollow',
        stateOrRegion: 'Upstate New York',
        motto: 'Population 1,412 (Counting Three Very Influential Dogs)',
        landmark: 'The Clocktower Bakery & Hardware',
      },
      {
        name: 'Nutmeg Falls',
        stateOrRegion: 'New Hampshire',
        motto: 'Strictly 12% Flannel by Municipal Ordinance',
        landmark: "Miller's Mill & Hot Cider Annex",
      },
      {
        name: 'Wrenwood',
        stateOrRegion: 'Colorado',
        motto: 'Come for the Snow, Stay Because Your Rental Sedan Has Summer Tires',
        landmark: 'The Glassblowing Barn on Spruce Lane',
      },
      {
        name: 'Cinderberry',
        stateOrRegion: 'Michigan',
        motto: 'Official Gingerbread Capital of the Tri-County Area',
        landmark: 'The Heated Carousel Pavilion',
      },
      {
        name: 'Alderhearth',
        stateOrRegion: 'Oregon',
        motto: 'We Have Four Coffee Shops and Zero Traffic Lights',
        landmark: 'The Old Timber Opera House',
      },
      {
        name: 'Mitten Bay',
        stateOrRegion: 'Wisconsin',
        motto: "Home of the World's Most Aggressive Caroling Committee",
        landmark: 'Lakefront Skating Pier & Cocoa Shack',
      },
      {
        name: 'Cloverbridge',
        stateOrRegion: 'Massachusetts',
        motto: 'Voted Most Likely to Trap a Big-City Consultant in a Snowdrift',
        landmark: 'The Copper Kettle Bookshop & Sleigh Depot',
      },
      {
        name: 'Thistleford',
        stateOrRegion: 'Minnesota',
        motto: 'Where Every Stranded Stranger Leaves With a Loaf of Sourdough',
        landmark: 'The Starlight Skating Pavilion',
      },
    ],
    festivals: [
      {
        name: 'The 68th Annual Kringle & Lantern Jubilee',
        signatureActivity: 'synchronized snow-lantern floating on the frozen pond',
        highStakesTradition: 'the lighting of the 40-foot hand-carved wooden star',
      },
      {
        name: 'The Great Peppermint & Wreath Gala',
        signatureActivity: 'speed wreath-weaving under fairy lights',
        highStakesTradition: 'crowning the Honorary Keeper of the Town Hearth',
      },
      {
        name: 'The Winter Sleigh & Cider Pageant',
        signatureActivity: 'a suspiciously competitive horse-drawn sleigh parade',
        highStakesTradition: 'ringing the 1898 brass snow-bell at exactly 8:00 PM',
      },
      {
        name: 'The Midnight Cocoa & Caroling Showcase',
        signatureActivity: 'an amateur handbell choir that takes itself far too seriously',
        highStakesTradition: "unveiling the town's secret heirloom spice blend",
      },
      {
        name: 'The Frostbite Gingerbread Architectural Expo',
        signatureActivity: 'load-bearing gingerbread bridge engineering',
        highStakesTradition: "the Mayor's ceremonial first bite on live local cable",
      },
      {
        name: 'The Solstice Tinsel & Toboggan Ball',
        signatureActivity: 'a candlelit waltz on freshly Zamboni-buffed ice',
        highStakesTradition: 'releasing 200 biodegradable wish-ribbons from the bell tower',
      },
    ],
    titleTemplates: [
      'A {{town}} Christmas Miracle',
      'Snowed In at {{landmark}}',
      'The Twelve Deadlines of {{town}}',
      'Flannel & Forgiveness in {{town}}',
      'Christmas Under the {{festivalShort}}',
      'A Dash of Nutmeg, A Hint of {{protagonistFirst}}',
      'The {{town}} Cocoa Clause',
      'Wrapped in Plaid in {{town}}',
      'Mistletoe Over {{town}}',
      'One Last Sleigh to {{town}}',
    ],
    taglines: [
      'She came to close a deal. She left with a golden retriever and a bakery.',
      'One broken heel. Zero cell reception. Unlimited hot cocoa.',
      'This Christmas, the only merger on the table is their hearts.',
      'He builds bespoke sleighs. She builds Q4 slide decks. Snow happens.',
      'Some deadlines were meant to be snowed under.',
      'Warning: May contain trace amounts of unexplained magic and heavy knitwear.',
      'She scheduled fifteen minutes for holiday cheer. The blizzard had other plans.',
      'Between a historic gazebo and a corner office, the snow always wins.',
    ],
    castingBlurbs: [
      'Starring a beloved 2000s sitcom alum in an impeccably tailored wool coat and a ruggedly handsome actor who has definitely played a royal duke twice before.',
      'Featuring a perpetually glowing former soap lead opposite a man whose jawline was legally carved from Vermont maple.',
      "Starring America's favorite crisp-blazer protagonist and a charmingly gruff leading man who somehow never shivers in a thin henley.",
      'Co-starring a radiant lifestyle-network veteran with flawless blowout humidity-immunity and a flannel-clad heartthrob who holds empty mugs like Shakespearean props.',
    ],
    runtimes: ['1h 24m', '1h 26m', '1h 28m', '1h 22m'],
    names: {
      protagonistFirst: [
        'Clara',
        'Hannah',
        'Meredith',
        'Tessa',
        'Nora',
        'Audrey',
        'Paige',
        'Sloane',
        'Camille',
        'Lydia',
      ],
      loveInterestFirst: [
        'Luke',
        'Caleb',
        'Wyatt',
        'Owen',
        'Gideon',
        'Miles',
        'Callum',
        'Sawyer',
        'Bennett',
        'Declan',
      ],
      fianceFirst: [
        'Chadwick',
        'Preston',
        'Trent',
        'Bryce',
        'Kieran',
        'Grant',
        'Dorian',
        'Sterling',
      ],
      elderNames: [
        'Mayor Bernice Finch',
        'Grandpa Arthur',
        'Aunt Evelyn',
        'Barnaby (Possibly Santa)',
        'Mrs. Whitaker',
        'Old Man Hollis',
      ],
      companionNames: [
        { name: 'Barnaby', speciesOrRole: 'Matchmaking Golden Retriever' },
        { name: 'Waffles', speciesOrRole: 'Suspiciously Wise Bernese Mountain Dog' },
        { name: 'Pippa', speciesOrRole: 'Precocious 8-Year-Old Matchmaker' },
        { name: 'Cinnamon', speciesOrRole: 'Escape-Artist Miniature Horse' },
        { name: 'Toby', speciesOrRole: 'Deadpan 9-Year-Old Cocoa Entrepreneur' },
        { name: 'Biscuit', speciesOrRole: 'Scarf-Stealing Corgi' },
      ],
      lastNames: [
        'Vance',
        'Whitmore',
        'Callahan',
        'Mercer',
        'Holloway',
        'Sterling',
        'Bramwell',
        'Kensington',
        'Aldridge',
        'Pennington',
      ],
    },
    quirkyJobs: {
      protagonist: [
        'Senior VP of Brand Synergy for a luxury oat-milk conglomerate',
        'High-powered Manhattan real estate fixer',
        'Trend-forecasting editor for a ruthlessly minimalist lifestyle glossy',
        'Crisis PR consultant for artisanal tech startups',
        'Boutique hotel acquisition director who grades lobbies on spreadsheets',
      ],
      loveInterest: [
        'Third-generation custom sleigh & rocking-chair woodworker',
        'Heir to a struggling heirloom pine-tree farm and rescue barn',
        'Local architect who only restores 19th-century gazebos',
        'Incognito royal historian moonlighting as a volunteer cocoa barista',
        'Small-town veterinarian who doubles as the volunteer snowplow captain',
      ],
      fiance: [
        'Private equity associate who refers to snow as "unmonetized precipitation"',
        'Crypto-wellness venture partner wearing AirPods in every scene',
        'Boutique hotel chain heir trying to rebrand Christmas as "WinterQ4"',
        'Algorithmic real-estate disruptor who drinks lukewarm bone broth out of a titanium flask',
      ],
      elder: [
        '40-year Mayor and undisputed dictator of the Holiday Lights Zoning Board',
        "Owner of the town's combination bookstore, bakery, and unofficial matchmaker bureau",
        "Mysterious bearded sleigh-driver who knows everyone's childhood wish",
        'Retired town postmistress who has "accidentally" misrouted three engagements since 1994',
      ],
    },
    wardrobeByFlannelDensity: {
      1: [
        'Razor-sharp ivory cashmere trench coat and stilettos wildly unsuited for black ice',
        'Structured camel wool overcoat paired with a silk scarf that has never seen a snowflake',
        'Architectural slate-gray blazer and patent ankle boots that lose traction on contact with frost',
      ],
      2: [
        'Tailored cranberry peacoat with one reluctant plaid scarf borrowed from a stranger',
        'Crisp turtleneck under a heritage blazer that softens slightly by Act II',
        'Emerald wool wrap coat accented by a suspiciously cozy thrift-store mitten set',
      ],
      3: [
        'Classic crimson wool coat transitioning into a suspiciously flattering forest-green flannel',
        'Cable-knit fisherman sweater layered under a vintage barn jacket with brass snaps',
        'Burgundy puffer vest over brushed tartan twill that mysteriously matches the town banners',
      ],
      4: [
        'Double-layered buffalo plaid over a thermal henley, accented by hand-knitted mittens',
        'Heavyweight lumberjack overshirt with coordinating plaid beanie and shearling boots',
        'Quilted tartan shacket lined in sherpa fleece, paired with wool socks visible from orbit',
      ],
      5: [
        'Structural, load-bearing triple-layer buffalo plaid—even the dog wears matching tartan',
        'Full heritage flannel ensemble so dense it legally qualifies as a Vermont zip code',
        'Architectural fortress of brushed crimson-and-pine plaid with an emergency backup scarf',
      ],
    },
    magicalBeatsByLevel: {
      1: [
        'Purely grounded charm: just freak weather patterns, small-town generosity, and impeccable timing.',
        'Zero magic—only a suspiciously well-funded municipal holiday budget and a broken transmission.',
      ],
      2: [
        'Every time they nearly kiss, a single snow flurry begins on cue and the town clock chimes.',
        'A vintage snowglobe in the inn lobby mysteriously swaps its miniature figurines to mirror their day.',
        'The town square fairy lights flicker brighter whenever two people admit their true feelings.',
      ],
      3: [
        'The bearded inn handyman casually vanishes into a sleigh of glittering frost after paying off the mortgage in 1892 gold coins.',
        'An heirloom brass compass literally spins toward true love and briefly rewinds Christmas Eve by 45 minutes.',
        'A wish written on a cinnamon-scented ornament spontaneously rearranges the regional flight schedule and summons a localized miracle blizzard.',
      ],
    },
    fianceSchemesByAwfulness: {
      1: [
        'Politely realizes over a respectful FaceTime call that he genuinely prefers Aspen ski condos to cozy small-town mornings, wishing her well.',
        'Sends a thoughtful fruit basket and admits he has been secretly interviewing for a transfer to Zurich anyway.',
      ],
      2: [
        'Books a non-refundable holiday spa retreat in Scottsdale without asking and calls her town "adorably rustic."',
        'Shows up with a color-coded itinerary and insists on rating the local diner on an app during pie.',
      ],
      3: [
        'Shows up unannounced in a leased Range Rover, criticizes the local cider, and loudly pitches a "streamlined holiday pivot."',
        'Hijacks the town hall mic to offer everyone a 15% promo code for his disruptor-coffee brand.',
      ],
      4: [
        "Secretly leaks the town's foreclosure deadline to a rival developer while wearing a Bluetooth earpiece during caroling.",
        'Attempts to bribe the festival committee with sleek matte-black LEDs to replace the historic hand-carved star.',
      ],
      5: [
        'Arrives with bulldozers on Christmas Eve to replace the historic orphanage-adjacent inn with a "frictionless luxury parking cube."',
        'Files an emergency zoning injunction during the children\'s choir solo to rebrand the town square as "Synergy Plaza™."',
      ],
    },
    fatalFlaws: {
      protagonist: [
        'Has not taken an unscheduled breath since 2019 and treats hot cocoa like a KPI',
        'Refuses to admit she secretly loves handmade ornaments more than quarterly bonuses',
        'Carries two smartphones and still insists she is "totally unplugged"',
        'Color-codes her holiday spontaneity in 12-minute increments',
      ],
      loveInterest: [
        'Closed off his heart after one bad winter in 2018 and expresses vulnerability exclusively via woodworking',
        'Stubbornly refuses to ask for help even when the barn roof is literally sagging',
        'Gives cryptic, poetic speeches about cedar grain instead of just texting back',
        'Insists he is "not a holiday guy" while maintaining 14,000 impeccably untangled fairy lights',
      ],
      fiance: [
        'Cannot go 90 seconds without mentioning his "Q1 liquidity window"',
        'Visibly recoils from pine needles, dogs, and unbilled leisure time',
        'Calls every handmade craft "unscalable inventory"',
      ],
      elder: [
        'Routinely commits light municipal fraud to trap two attractive people in the same gazebo',
        'Speaks exclusively in ominous yet heartwarming baking metaphors',
        'Has never met a stranded motorist whose car transmission couldn\'t be "delayed until Tuesday"',
      ],
      companion: [
        'Steals mittens solely to force awkward hand-holding between leads',
        'Has an uncanny 100% success rate at locking couples inside supply closets',
        'Refuses to obey any command unless the speaker admits they have feelings',
      ],
    },
    secretTalents: [
      'Competitive 1990s figure-skating footwork they swore was retired for good',
      'Encyclopedic knowledge of heirloom sourdough fermentation and structural icing',
      'Classical cello mastery that saves the festival orchestra in the final 10 minutes',
      'Fluent wood-lathe restoration learned from a beloved late grandfather',
      'Unbeatable small-town trivia recall and emergency sleigh-harness repair',
      'Secret conservatory-level handbell choreography capable of rallying an entire town square',
    ],
    quirkyAnecdotes: [
      'Once won a regional gift-wrapping tournament using only twine and sheer Type-A willpower.',
      'Still keeps a slightly crushed papier-mâché star from 4th grade in the glovebox.',
      'Has been banned from two Manhattan spin studios for "excessively competitive holiday spirit."',
      'Names every pine tree on the east ridge after obscure 19th-century poets.',
      'Maintains a secret binder of cinnamon-roll ratios rated on a 100-point structural scale.',
      'Once accidentally adopted three barn cats during a single blizzard supply run.',
    ],
    misunderstandings: [
      {
        setup: 'At the 78-minute mark, she overhears a fragmented phone call outside the bakery.',
        overheardFragment:
          '"Once she signs the transfer tomorrow, we can finally clear out the old inn and move on."',
        innocentTruth:
          'He was actually talking about clearing out the storage attic to build her a surprise workshop studio.',
      },
      {
        setup: 'Right before the tree lighting, he spots an outdated draft slide deck open on her laptop.',
        overheardFragment:
          'Slide 1 reads: "PHASE 1: LIQUIDATE TOWN ASSETS & EXIT BY DEC 26."',
        innocentTruth:
          "It was her boss's original brief—she had already emailed her resignation and written a full preservation plan.",
      },
      {
        setup: 'During the rehearsal gala, she sees him hugging a glamorous woman by the sleighs.',
        overheardFragment:
          '"I can\'t believe we kept this secret from her all week—she\'s going to lose it!"',
        innocentTruth:
          "The woman is his sister, a celebrity pastry judge he secretly flew in to save the town's festival.",
      },
      {
        setup: 'Outside the gazebo during a snow squall, he catches only the tail end of her call with her assistant.',
        overheardFragment:
          '"Book the 6 AM flight—there is nothing left for me to fix in this town."',
        innocentTruth:
          'She was flying back to Manhattan solely to pack up her apartment and ship her furniture up north for good.',
      },
    ],
    execNotesBySatire: {
      1: [
        'Love the warmth here—can we add one more twinkly-light walk across the covered bridge before Act III?',
        'Make sure the cocoa mugs look visibly steaming in every exterior shot.',
        'The matchmaking companion tested at 99% approval in focus groups; give them two extra reaction shots.',
        'Can we soften the snowstorm lighting by 10% so the wool coats really pop on HD televisions?',
      ],
      2: [
        'Please confirm the coffee cups remain unmistakably empty when the leads gesture dramatically with them.',
        'The love interest is wearing a coat in Scene 2—lose it, we need him inexplicably warm in a thin flannel.',
        'Can the 78-minute misunderstanding be solved by a single 8-second clarifying sentence that nobody thinks to say?',
        'Make sure her blowout stays 100% salon-fresh even during the "catastrophic" Act I blizzard.',
      ],
      3: [
        'Legal says we cannot explicitly confirm the bearded handyman is Santa, only heavily imply he violates FAA airspace.',
        "Increase the fiancé's villainy by 40%—have him kick a snowman while on speakerphone with Davos.",
        'Budget note: we only have three bags of fake snow, so keep the blizzard strictly within a 6-foot radius of the leads.',
        'Standards & Practices flagged the gazebo collapse as "too realistic"—replace it with an emotionally symbolic wreath drop.',
      ],
    },
    bingoTropes: [
      'Protagonist wears heels on an icy sidewalk',
      'Suspiciously empty paper coffee cups',
      'Flannel shirt worn with zero coat in 18°F weather',
      'Aggressive flour smudge on nose during baking montage',
      'Big-city fiancé checks smartwatch mid-hug',
      'Single magical snowflake starts falling right at the kiss',
      'Wise elder drops suspiciously omniscient life advice',
      'Historic gazebo threatened by vague corporate synergy',
      'Cell phone loses all bars the second she crosses town limits',
      '78-minute overheard misunderstanding solvable in 10 seconds',
      'Red vintage pickup truck with zero rust in New England',
      'Matchmaking dog or kid orchestrates an accidental mistletoe trap',
      'Sudden career pivot to co-own a wildly unprofitable bakery/inn',
      'Deadpan reference to "the way things used to be before Mom/Dad passed"',
      'Town square somehow has 40,000 fairy lights on a 1,200-person tax base',
      'Spontaneous town-wide caroling in four-part harmony',
      'Unexplained snow-globe foreshadowing on a wooden counter',
      'Salon-perfect curls survive a Category 2 blizzard untouched',
      'Rental sedan defeated by two inches of ornamental powder',
      'Climax resolved in the final 90 seconds before midnight chimes',
    ],
    freeSpaceLabel: 'FREE SPACE: Unreasonably Pristine Wool Coat',
    coldReadTemplates: [
      {
        id: 'cocoa-truce',
        sceneTitle: 'The Midnight Cocoa Truce',
        settingTemplate:
          'INT. {{town}} INN KITCHEN - NIGHT. Snow taps softly against frosted panes. {{protagonist}} is frantically typing on a laptop with 2% battery while {{loveInterest}} slides a steaming mug across the butcher block.',
        lines: [
          {
            speaker: 'B',
            direction: 'sliding over an absurdly garnished mug',
            cozy: "You know, the Wi-Fi goes down every time the wind hits {{landmark}}. Might as well drink this while it's warm.",
            winking: "Here. Peppermint cocoa. And yes, the mug is suspiciously light, just hold it like it's piping hot.",
            unhinged: 'Drink this artisanal cocoa immediately. {{town}} ordinance 14-B forbids spreadsheets after 9 PM.',
          },
          {
            speaker: 'A',
            direction: 'not looking up from the laptop',
            cozy: "I can't relax, {{loveInterest}}. If I don't finish this plan before {{festival}}, everything falls apart.",
            winking: 'I\'m a senior strategist, {{loveInterest}}. I don\'t "relax." I optimize downtime into actionable joy.',
            unhinged: 'My fiancé {{fiance}} is on a red-eye from Davos to monetize {{landmark}}, and I have ONE bar of LTE!',
          },
          {
            speaker: 'B',
            direction: 'gently closing the laptop lid by two inches',
            cozy: 'Look around {{town}}. Nobody here is keeping score. Even {{companion}} figured that out hours ago.',
            winking: "You've been in {{town}} for thirty-six hours and you're already wearing {{wardrobe}}. You're losing the fight.",
            unhinged: 'Face it: {{companion}} already hid your car keys, and {{elder}} definitely forged your weather report.',
          },
          {
            speaker: 'A',
            direction: 'taking a reluctant sip, eyes widening',
            cozy: 'Wait... is that toasted cardamom? Why is everything in this town unreasonably good?',
            winking: "Oh no. That's dangerously good. Put cinnamon in it and I'll accidentally quit my six-figure job.",
            unhinged: 'What did you put in this?! I can literally feel my corporate ambition dissolving into flannel fibers!',
          },
          {
            speaker: 'B',
            direction: 'leaning against the counter, smiling',
            cozy: "Secret family recipe. Same one we're serving at {{festival}}. Stay one more day and I'll teach you.",
            winking: 'Stay for {{festival}}. Worst case, you get a great story. Best case, we have a painfully polite misunderstanding at minute 78.',
            unhinged: "Give me until Christmas Eve. If you don't fall in love with me and this financially doomed inn, I'll buy {{fiance}}'s condo.",
          },
          {
            speaker: 'A',
            direction: 'setting the mug down, softening',
            cozy: 'One more day. Strictly to help with the lanterns. Nothing else.',
            winking: 'Fine. One more day. Strictly professional. And do NOT start snowing romantically right now.',
            unhinged: 'Deal. Wait—did the chandelier just twinkle by itself? Is {{elder}} legally Santa?!',
          },
          {
            speaker: 'B',
            direction: 'glancing innocently toward the frosty window',
            cozy: "Looks like the storm's picking up anyway. Welcome to {{town}}, {{protagonist}}.",
            winking: 'Weird. Must be the draft. Welcome to {{town}}, {{protagonist}}.',
            unhinged: 'Legal advised me not to answer that. Grab a mitten, {{protagonist}}—we have a montage to film.',
          },
          {
            speaker: 'A',
            direction: 'smiling despite herself',
            cozy: "Don't get used to me agreeing with you.",
            winking: "Just promise me there's no flour fight tomorrow.",
            unhinged: "If anyone smudges frosting on my nose tomorrow, I'm billing the municipality.",
          },
          {
            speaker: 'B',
            direction: 'tossing a dish towel over his shoulder',
            cozy: 'No promises. Goodnight, {{protagonist}}.',
            winking: 'No promises—and your hair will somehow stay salon-perfect through the whole thing.',
            unhinged: 'Too late, {{companion}} already unlocked the industrial flour bin. Sleep tight!',
          },
          {
            speaker: 'A',
            direction: 'watching him leave, clutching the warm mug',
            cozy: '...Okay. Maybe one more cup.',
            winking: '...I am in so much narrative trouble.',
            unhinged: '...Cancel my Monday merger. I live in a snowglobe now.',
          },
        ],
      },
      {
        id: 'gazebo-standoff',
        sceneTitle: 'The Snow-Bell Gazebo Standoff',
        settingTemplate:
          'EXT. {{landmark}} - DUSK. Forty thousand fairy lights hum overhead. {{protagonist}} is wrestling a stubborn spool of garland in {{wardrobe}} while {{loveInterest}} arrives holding a thermos and zero winter coat.',
        lines: [
          {
            speaker: 'A',
            direction: 'tangled in twelve feet of pine garland',
            cozy: "I had this completely under control until the wind picked up. Don't laugh.",
            winking: 'Before you say anything, I have an MBA and this garland is clearly violating structural physics.',
            unhinged: 'If {{festival}} requires one more zip tie, I am calling OSHA and my therapist in the same conference call!',
          },
          {
            speaker: 'B',
            direction: 'calmly untangling her sleeve without breaking eye contact',
            cozy: 'You know, in {{town}}, we usually let someone hold the other end of the ladder.',
            winking: "Are you even wearing gloves, or are we just committed to the aesthetic? Also, yes, I'm fine in just this flannel.",
            unhinged: 'Hold still. {{companion}} bet {{elder}} twenty bucks you would try to project-manage a spruce tree.',
          },
          {
            speaker: 'A',
            direction: 'stepping off the bottom rung, slightly too close',
            cozy: 'Why do you always show up right when I am about to give up?',
            winking: 'Classic small-town timing. Did a magical chime cue your entrance or did you just hear me sigh?',
            unhinged: 'Wait—are you wearing a thin henley in twelve-degree weather?! Are you thermodynamically legal?!',
          },
          {
            speaker: 'B',
            direction: 'handing her a steaming cup of cider',
            cozy: "Because {{landmark}} matters to people here. And I think it's starting to matter to you too.",
            winking: "Because we're forty minutes in, which means it's time for our heartfelt banter about what Christmas used to mean.",
            unhinged: "Small-town immunity. Plus, {{fiance}}'s Range Rover just got wedged in a snowbank two blocks away, so I had free time.",
          },
          {
            speaker: 'A',
            direction: 'wrapping both hands around the cup',
            cozy: "Back in the city, December is just Q4 with louder music. Here... it actually feels real.",
            winking: "Don't look so smug. One warm cider does not mean I'm abandoning urban dentistry and reliable Thai delivery.",
            unhinged: 'Wait, {{fiance}} is stuck? Did {{elder}} "accidentally" plow a six-foot berm behind his tires again?',
          },
          {
            speaker: 'B',
            direction: 'glancing up as a single theatrical snowflake lands',
            cozy: "Stay through {{festival}}, {{protagonist}}. Let yourself see how it turns out.",
            winking: 'Look, snow right on cue. You cannot fight cinematography this aggressive.',
            unhinged: 'No comment. Look—the town square lights just dimmed for a slow dance. Run or accept your fate.',
          },
          {
            speaker: 'A',
            direction: 'softening, brushing snow from his shoulder',
            cozy: "You're ridiculously hard to argue with, {{loveInterest}}.",
            winking: 'Fine. You win this round. Just keep the empty coffee cups away from me.',
            unhinged: 'Fine! I will help save {{festival}}, I will pet {{companion}}, and I will wear the tartan!',
          },
          {
            speaker: 'B',
            direction: 'grinning as distant handbells begin to chime',
            cozy: 'Then let\'s finish these lights before the town choir starts rehearsing.',
            winking: 'Good call. The choir only knows one song, and they sing it in four-part harmony.',
            unhinged: 'Careful—say "tartan" three times in {{town}} and you automatically inherit a bakery.',
          },
          {
            speaker: 'A',
            direction: 'laughing, handing him the end of the garland',
            cozy: 'Okay, partner. Lead the way.',
            winking: 'Honestly? At this point, the bakery sounds better than my Monday standup.',
            unhinged: 'At least a bakery has scones instead of quarterly synergy decks.',
          },
          {
            speaker: 'B',
            direction: 'clicking the switch as the entire gazebo blazes gold',
            cozy: 'Now that looks like Christmas in {{town}}.',
            winking: 'And the municipal power grid holds for another miraculous season.',
            unhinged: 'Boom. Eat your heart out, Davos.',
          },
        ],
      },
    ],
  },
  promptGuidance: {
    systemVoice:
      "You are the head writers' room for a beloved holiday TV-movie network. Your tone is warm, witty, hyper-specific, and deeply affectionate toward cozy romance tropes—never mean-spirited, always laugh-out-loud recognizable.",
    toneBySatireLevel: {
      1: 'GENUINELY COZY: Play the tropes straight with heartfelt charm, sensory warmth, and gentle humor. No fourth-wall breaks.',
      2: 'WINKINGLY SELF-AWARE: Warm and romantic on the surface, with razor-sharp observational winks at classic tropes (empty coffee cups, inexplicable flannel immunity, 78-minute misunderstandings).',
      3: 'UNHINGED PARODY: Escalate the absurdity to comedic heights—hyper-specific corporate villainy, suspiciously omniscient elders, baffling municipal budgets, and meta-comedy—while still delivering a satisfyingly cozy happily-ever-after.',
    },
    bannedCliches: [
      'Evergreen',
      'Pinecrest',
      'Pine Falls',
      'Maple Creek',
      'Hollybrook',
      'Snowfall Hollow',
      'Mistletoe Falls',
    ],
    visualMotifs: [
      'twinkling fairy lights on every surface',
      'steaming ceramic mugs held with both hands',
      'pristine ankle-deep snow with zero slush',
      'vintage red pickup trucks',
      'hand-painted wooden festival banners',
    ],
  },
};
