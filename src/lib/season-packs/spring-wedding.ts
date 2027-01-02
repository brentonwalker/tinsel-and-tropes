import type { SeasonPack } from './types';

/**
 * Flagship Spring Fling / Wedding Season Pack:
 * "Aisle & Alibi — The Spring Fling Pitch Studio"
 *
 * Populates the full decoupled SeasonPack contract (including archetypeWorlds,
 * uiCopy, seasonalMotifs, nuanceMap, satire-stratified pools, and cast-guarded
 * Cold Read scripts) with 100% spring garden, vineyard, and wedding-season craft.
 */
const springWeddingPackData = {
  id: 'spring-wedding' as const,
  name: 'Aisle & Alibi',
  subtitle: 'The Spring Fling Pitch Studio',
  badgeText: 'A Spring Fling Original',
  available: true,
  previewTeaser:
    'Destination vineyards, runaway florists, and rival wedding planners sharing one estate barn.',
  theme: {
    '--bg-canvas': '#162B23',
    '--bg-surface': '#223E33',
    '--bg-card': '#FCF9F4',
    '--text-primary': '#1F2421',
    '--text-muted': '#5D6661',
    '--accent-primary': '#2D5344',
    '--accent-secondary': '#B84B62',
    '--accent-gold': '#C89E4A',
    '--border-subtle': '#E3DBD0',
    '--card-glow': 'rgba(200, 158, 74, 0.22)',
  },
  ambientEffect: 'petals' as const,
  ambientLabel: 'Petals',
  seedPrefixes: ['PEONY', 'AISLE', 'VOWS', 'PETAL', 'CHAMPAGNE', 'ARBOR'],
  uiCopy: {
    premiereRibbon: 'PREMIERES JUNE 14 • 8/7c',
    mixerHeading: 'Dial Your Spring Fling Formula',
    ctaVariants: [
      'Cue the Petals!',
      'Pop the Prosecco & Pitch',
      'Save the Seating Chart',
      'Roll the Wedding Bells',
    ],
    act2Subtitle: 'Venue Prep & Garden Truce',
    act3Subtitle: 'Grand Gesture & Petal-Shower Kiss',
    execTeamLabel: 'Spring Fling Development Team',
    execSubtitle: 'Network Notes & Floral Continuity',
    bingoTitle: 'Spring Wedding Trope Bingo',
    couchPassVoteLabel: 'Needs More Peonies',
    couchGenreTag: 'spring wedding romance',
    sliderDefaults: {
      flannel: {
        label: 'Chiffon & Linen Density',
        leftLabel: 'City Blazer',
        rightLabel: 'Full Botanical Couture',
      },
      magic: {
        label: 'Garden Destiny',
        leftLabel: 'Grounded',
        rightLabel: 'Enchanted Arbor',
      },
      fiance: {
        label: 'Fiancé Awfulness',
        leftLabel: 'Mildly Mismatched',
        rightLabel: 'Venue-Flipping Villain',
      },
    },
  },
  archetypeWorlds: {
    protagonist: {
      'rival-wedding-planner': {
        prop: 'color-coded seating binder',
        oldLife: 'Manhattan celebrity-wedding agency',
        pivot: 'tosses the laminated run-of-show into the fountain',
        jobShort: 'luxury wedding planner',
      },
      'runaway-florist': {
        prop: 'brass floral shears and a peony crate',
        oldLife: 'high-pressure downtown floral studio',
        pivot: 'trades wholesale spreadsheets for wild garden stems',
        jobShort: 'boutique florist',
      },
      'bridal-magazine-editor': {
        prop: 'annotated Bridal Issue galley proof',
        oldLife: 'cutthroat metropolitan bridal magazine',
        pivot: 'spikes the cynical cover feature for a real love story',
        jobShort: 'bridal magazine editor',
      },
      'pastry-tier-chef': {
        prop: 'offset palette knife and buttercream piping bag',
        oldLife: 'Michelin-starred pastry kitchen',
        pivot: 'swaps sterile plated desserts for a sunlit country bakery',
        jobShort: 'couture cake architect',
      },
      'estate-venue-heir': {
        prop: 'unsigned vineyard closing deed',
        oldLife: 'minimalist urban architecture firm',
        pivot: 'tears up the resort buyout offer and restores the family estate',
        jobShort: 'reluctant estate heir',
      },
      'divorce-attorney': {
        prop: 'monogrammed prenup leather folio',
        oldLife: 'glass-tower family-law practice',
        pivot: 'redlines the cynical clause and bets on romance',
        jobShort: 'family-law attorney',
      },
      'wedding-photographer': {
        prop: 'vintage medium-format film camera',
        oldLife: 'relentless luxury-destination shooting schedule',
        pivot: 'puts down the lens long enough to step into the frame',
        jobShort: 'editorial photographer',
      },
      'bridal-couture-designer': {
        prop: 'velvet pincushion and French lace swatch book',
        oldLife: 'Seventh Avenue bridal showroom',
        pivot: 'stitches an unscripted gown by lantern light',
        jobShort: 'bridal gown designer',
      },
      'destination-travel-writer': {
        prop: 'well-thumbed honeymoon itinerary notebook',
        oldLife: 'nonstop solo travel column',
        pivot: 'cancels the return flight to stay in one valley',
        jobShort: 'honeymoon travel writer',
      },
      'classical-cellist': {
        prop: 'carbon-fiber cello case and rosin tin',
        oldLife: 'grueling international conservatory tour',
        pivot: 'improvises an unscripted encore under the wisteria',
        jobShort: 'touring classical cellist',
      },
    },
    loveInterest: {
      'vineyard-vintner': {
        hangout: 'sun-warmed limestone tasting cellar',
        craftProp: 'hand-labeled estate rosé reserve',
        jobShort: 'third-generation vintner',
      },
      'botanical-gardener': {
        hangout: 'glass-domed Victorian conservatory',
        craftProp: 'heirloom blush peony cuttings',
        jobShort: 'head botanical gardener',
      },
      'local-officiant-mayor': {
        hangout: 'wisteria-draped town hall portico',
        craftProp: 'leather-bound town vow ledger',
        jobShort: 'town mayor and officiant',
      },
      'rival-planner': {
        hangout: 'barn-loft event workshop',
        craftProp: 'hand-sketched reception floorplan',
        jobShort: 'event producer',
      },
      'widowed-innkeeper': {
        hangout: 'wraparound garden-inn veranda',
        craftProp: 'copper lemonade pitcher and guestbook',
        jobShort: 'estate garden innkeeper',
        isCulinary: true,
      },
      'artisan-cheesemaker': {
        hangout: 'hillside orchard fromagerie',
        craftProp: 'aged lavender-rind tasting board',
        jobShort: 'artisan cheesemaker',
        isCulinary: true,
      },
      'antique-restorer': {
        hangout: 'sunlit stone chapel courtyard',
        craftProp: 'hand-carved cedar wedding arbor',
        jobShort: 'chapel and gazebo restorer',
      },
      'indie-bandleader': {
        hangout: 'string-lit courtyard bandstand',
        craftProp: 'vintage acoustic guitar and setlist',
        jobShort: 'acoustic reception bandleader',
      },
      'incognito-aristocrat': {
        hangout: 'hedge-maze stone folly',
        craftProp: 'wax-sealed estate crest signet',
        jobShort: 'incognito estate aristocrat',
      },
      'childhood-best-man': {
        hangout: 'lakeside boathouse deck',
        craftProp: 'folded index cards of childhood toasts',
        jobShort: 'loyal childhood best man',
      },
    },
    defaultProtagonist: {
      prop: 'color-coded wedding timeline binder',
      oldLife: 'hectic city career',
      pivot: 'chooses the sunlit valley over the express train home',
      jobShort: 'big-city specialist',
    },
    defaultLoveInterest: {
      hangout: 'rose-bordered estate courtyard',
      craftProp: 'hand-tied lavender bundle',
      jobShort: 'small-town artisan',
    },
  },
  levers: {
    protagonistArchetypes: [
      {
        id: 'rival-wedding-planner',
        label: 'Type-A Luxury Wedding Planner',
        shortTag: 'Clipboard Royalty',
        description:
          'Carries three backup boutonnieres, a laser level, and zero patience for improvisation.',
        flavorHint:
          'elite destination wedding producer who schedules romance down to the 90-second bouquet toss',
      },
      {
        id: 'runaway-florist',
        label: 'Overbooked Boutique Florist',
        shortTag: 'Peony Perfectionist',
        description:
          'Can revive a wilted ranunculus at dawn but has not taken a weekend off since 2022.',
        flavorHint:
          'botanical stylist with pollen on {{pPoss}} cuff and a cooler van running on sheer optimism',
      },
      {
        id: 'bridal-magazine-editor',
        label: 'Cynical Bridal Magazine Editor',
        shortTag: 'Cover Story',
        description:
          'Sent to write a breezy feature on small-town weddings while secretly doubting soulmates.',
        flavorHint:
          'glossy magazine editor hiding a red-inked draft inside a straw weekender tote',
      },
      {
        id: 'pastry-tier-chef',
        label: 'Stressed Couture Cake Architect',
        shortTag: 'Fondant Savant',
        description:
          'Builds gravity-defying five-tier lemon-elderflower towers while dodging humidity.',
        flavorHint:
          'precision wedding-cake chef who treats buttercream structural integrity like aerospace engineering',
      },
      {
        id: 'estate-venue-heir',
        label: 'Reluctant Vineyard Estate Heir',
        shortTag: 'Inherited Aisle',
        description:
          'Only flew in for 48 hours to close the estate sale before June wedding season starts.',
        flavorHint:
          'urban architectural minimalist who inherited a sprawling rose-covered wedding manor',
      },
      {
        id: 'divorce-attorney',
        label: 'Pragmatic Prenup Attorney',
        shortTag: 'Ironclad Clause',
        description:
          'Reads wedding vows like binding contracts and objects to bouquet tosses on liability grounds.',
        flavorHint:
          'sharp-suited family-law litigator dragged into officiating a sisterly vineyard wedding',
      },
      {
        id: 'wedding-photographer',
        label: 'Jaded Editorial Photographer',
        shortTag: 'Golden-Hour Cynic',
        description:
          'Has shot 180 first kisses at sunset without ever letting anyone stand beside {{pObj}} in the frame.',
        flavorHint:
          'celebrated destination photographer chasing one last golden-hour portfolio cover',
      },
      {
        id: 'bridal-couture-designer',
        label: 'Overworked Bridal Gown Designer',
        shortTag: 'Silk & Pins',
        description:
          'Can hand-bead French Chantilly lace in a moving sedan but forgets to eat lunch.',
        flavorHint:
          'atelier couture designer racing to finish an heirloom silk gown before Saturday noon',
      },
      {
        id: 'destination-travel-writer',
        label: 'Burned-Out Honeymoon Columnist',
        shortTag: 'Solo Itinerary',
        description:
          'Reviews romantic getaways for a living while booking every candlelit table for one.',
        flavorHint:
          'travel columnist assigned to rank the country’s most charming spring wedding valley',
      },
      {
        id: 'classical-cellist',
        label: 'Exhausted Touring Cellist',
        shortTag: 'Canon in D',
        description:
          'Swore never to play Pachelbel again until a hometown chapel booking changes everything.',
        flavorHint:
          'conservatory-trained cellist filling in for a stranded string quartet at a hillside estate',
      },
    ],
    loveInterestArchetypes: [
      {
        id: 'vineyard-vintner',
        label: 'Charming Third-Generation Vintner',
        shortTag: 'Estate Reserve',
        description:
          'Knows every hillside grapevine by sunlight exposure and rolls linen sleeves effortlessly.',
        flavorHint:
          'third-generation hillside vintner bottling a rare spring rosé from {{lPoss}} grandparents’ vines',
      },
      {
        id: 'botanical-gardener',
        label: 'Stoic Conservatory Botanist',
        shortTag: 'Heirloom Bloom',
        description:
          'Claims to dislike wedding fuss while secretly cultivating rare blush peonies for the altar.',
        flavorHint:
          'quiet head botanist tending a 1904 glass conservatory with soil-dusted linen cuffs',
      },
      {
        id: 'local-officiant-mayor',
        label: 'Warm-Hearted Town Mayor & Officiant',
        shortTag: 'By the Power',
        description:
          'Has married 47 couples beneath the gazebo and remembers every single dog’s name in town.',
        flavorHint:
          'beloved small-town mayor and wedding officiant who writes bespoke vows on cream stationery',
      },
      {
        id: 'rival-planner',
        label: 'Laid-Back Local Event Producer',
        shortTag: 'Spontaneous Rival',
        description:
          'Plans unforgettable vineyard receptions on the back of a cocktail napkin and somehow never misses a cue.',
        flavorHint:
          'effortlessly charming local event producer who treats every seating crisis as an adventure',
      },
      {
        id: 'widowed-innkeeper',
        label: 'Devoted Single-Parent Estate Innkeeper',
        shortTag: 'Garden Host',
        description:
          'Bakes lavender scones at sunrise and takes hospitality advice from a delightfully candid eight-year-old.',
        flavorHint:
          'warm-hearted garden-inn proprietor keeping a beloved family wedding bed-and-breakfast thriving',
      },
      {
        id: 'artisan-cheesemaker',
        label: 'Rugged Orchard & Fromagerie Owner',
        shortTag: 'Tasting Room',
        description:
          'Pairs honeycomb brie with heirloom cider and communicates affection via charcuterie.',
        flavorHint:
          'hillside orchardist and cheesemaker supplying every rehearsal dinner in the county',
      },
      {
        id: 'antique-restorer',
        label: 'Quiet Chapel & Gazebo Restorer',
        shortTag: 'Carved Archway',
        description:
          'Rebuilds 19th-century stone arches by hand and refuses to rush good timber or good love.',
        flavorHint:
          'master architectural restorer hand-carving cedar trellises for the valley’s historic chapel',
      },
      {
        id: 'indie-bandleader',
        label: 'Acoustic Reception Bandleader',
        shortTag: 'First Dance',
        description:
          'Reads a dance floor in four bars and secretly writes original ballads on the chapel steps.',
        flavorHint:
          'velvet-voiced acoustic bandleader who turns every awkward rehearsal dinner into magic',
      },
      {
        id: 'incognito-aristocrat',
        label: 'Incognito European Estate Duke',
        shortTag: 'Noble Guest',
        description:
          'Slipped away from royal protocol for a week of anonymity while clearly overqualified at croquet.',
        flavorHint:
          'incognito duke of a sunlit Mediterranean duchy pretending to be a modest garden hand',
      },
      {
        id: 'childhood-best-man',
        label: 'Childhood Friend Turned Best Man',
        shortTag: 'Toastmaster',
        description:
          'Still remembers who cheated at 2011 lawn croquet and has been waiting ten summers to say hello again.',
        flavorHint:
          'disarmingly steady childhood friend returning as best man with a pocketful of old inside jokes',
      },
    ],
    crises: [
      {
        id: 'double-booked-venue',
        label: 'Double-Booked Estate Barn',
        shortTag: 'One Barn, Two Brides',
        description:
          'A clerical slip booked two Saturday weddings into the same wisteria barn with 72 hours to spare.',
        flavorHint: 'uniting two rival wedding parties sharing one double-booked estate barn',
      },
      {
        id: 'missing-wedding-rings',
        label: 'Vanished 1924 Heirloom Rings',
        shortTag: 'Ring Sleuth',
        description:
          'The bride’s great-grandmother’s sapphire bands disappeared between the rehearsal brunch and the garden.',
        flavorHint: 'recovering the missing 1924 heirloom wedding rings before Saturday vows',
      },
      {
        id: 'florist-walkout',
        label: '48-Hour Floral Meltdown',
        shortTag: 'Peony Emergency',
        description:
          'The celebrity florist quit over a shade of ivory, leaving 120 tables and a 20-foot arbor completely bare.',
        flavorHint: 'sourcing and weaving 3,000 spring blooms before the Saturday processional',
      },
      {
        id: 'save-the-vineyard',
        label: 'Save the Family Vineyard',
        shortTag: 'Estate Foreclosure',
        description:
          'A soulless hospitality syndicate wants to bulldoze the 1912 tasting barn into a private helipad.',
        flavorHint: 'saving the historic family vineyard before the June closing deadline',
      },
      {
        id: 'cake-disaster',
        label: 'The Five-Tier Cake Collapse',
        shortTag: 'Buttercream Clock',
        description:
          'One rogue croquet ball toppled the lemon-elderflower centerpiece 24 hours before the reception.',
        flavorHint: 'rebuilding a gravity-defying five-tier wedding cake before sunset',
      },
      {
        id: 'runaway-bride-groom',
        label: 'Cold-Feet Destination Detour',
        shortTag: 'Altar Pause',
        description:
          'The wedding couple panicked and vanished to a hillside inn, leaving the planner and best man to find them.',
        flavorHint: 'tracking down a runaway wedding couple across three sunlit vineyard towns',
      },
      {
        id: 'fake-plus-one',
        label: 'The Fake Plus-One Pact',
        shortTag: 'Pretend Fiancé',
        description:
          'One harmless white lie at the welcome cocktail hour spirals into an entire town planning their engagement brunch.',
        flavorHint: 'surviving a fake plus-one pact through three days of wedding festivities',
      },
      {
        id: 'botanical-gala-threat',
        label: 'Rescue the Spring Blossom Gala',
        shortTag: 'Conservatory Clause',
        description:
          'The glasshouse roof permit stalled and the annual charity wedding showcase must dazzle the endowment board.',
        flavorHint: 'rescuing the historic botanical conservatory’s annual Blossom Gala',
      },
      {
        id: 'royal-garden-nuptials',
        label: 'The Secret Aristocratic Vows',
        shortTag: 'Crown & Peonies',
        description:
          'A centuries-old family charter requires the heir to host an authentic village wedding celebration before June solstice.',
        flavorHint: 'pulling off an incognito aristocratic garden wedding before the charter expires',
      },
      {
        id: 'rainstorm-tent-crisis',
        label: 'Forecast: 100% Wedding Monsoon',
        shortTag: 'Sailcloth Stakes',
        description:
          'A surprise spring cloudburst threatens the outdoor hilltop ceremony unless the entire estate pivots overnight.',
        flavorHint: 'moving a 200-guest hilltop wedding under sailcloth before the spring cloudburst hits',
      },
    ],
  },
  seedTables: {
    towns: [
      {
        name: 'Briarwood Valley',
        stateOrRegion: 'Sonoma Foothills, California',
        motto: 'Where Every Vine Remembers a Vow',
        landmark: 'The 1908 Wisteria Stone Arbor',
      },
      {
        name: 'Meadowlark Crossing',
        stateOrRegion: 'Blue Ridge, Virginia',
        motto: 'Good Peonies, Better Company',
        landmark: 'The Glasshouse Conservatory Fountain',
      },
      {
        name: 'Lindenbrook',
        stateOrRegion: 'Hudson Valley, New York',
        motto: 'Champagne Before Noon Is Encouraged',
        landmark: 'The Covered Rose-Petal Bridge',
      },
      {
        name: 'Cloverfield Springs',
        stateOrRegion: 'Willamette Valley, Oregon',
        motto: 'Slow Toasts, Long Summers',
        landmark: 'The Cedar Barn Bell Tower',
      },
      {
        name: 'Wisteria Cove',
        stateOrRegion: 'Finger Lakes, New York',
        motto: 'Two Lakes, One Gazebo',
        landmark: 'The Lakeside Chapel Pier',
      },
      {
        name: 'Honeysuckle Ridge',
        stateOrRegion: 'Berkshires, Massachusetts',
        motto: 'Every Garden Gate Stands Open',
        landmark: 'The Sunlit Terraced Orangery',
      },
      {
        name: 'Marigold Hollow',
        stateOrRegion: 'Hill Country, Texas',
        motto: 'Wildflowers Never Miss a Cue',
        landmark: 'The Limestone Tasting Pavilion',
      },
      {
        name: 'Alderbloom',
        stateOrRegion: 'Door County, Wisconsin',
        motto: 'Cherry Blossoms & Second Chances',
        landmark: 'The Orchard Bandstand Gazebo',
      },
      {
        name: 'Camellia Bend',
        stateOrRegion: 'Lowcountry, South Carolina',
        motto: 'Sweet Tea & Stronger Promises',
        landmark: 'The Live-Oak Courtyard Arch',
      },
      {
        name: 'Verbena Falls',
        stateOrRegion: 'Shenandoah, Virginia',
        motto: 'Never Rush a Garden Waltz',
        landmark: 'The Old Mill Rose Terrace',
      },
    ],
    festivals: [
      {
        name: 'Blossom & Vows Weekend',
        signatureActivity: 'peony-archway weaving',
        highStakesTradition: 'lighting 300 floating garden lanterns on the reflecting pond',
      },
      {
        name: 'June Rose Promenade',
        signatureActivity: 'champagne-tower pouring',
        highStakesTradition: 'leading the twilight string-quartet first waltz',
      },
      {
        name: 'Vineyard Bridal Showcase',
        signatureActivity: 'boutonniere-pinning',
        highStakesTradition: 'uncorking the centennial estate rosé reserve at sunset',
      },
      {
        name: 'Wisteria Garden Jubilee',
        signatureActivity: 'ribbon-bouquet tying',
        highStakesTradition: 'ringing the restored 1904 chapel bell at golden hour',
      },
      {
        name: 'Heirloom Peony Pageant',
        signatureActivity: 'elderflower-cake frosting',
        highStakesTradition: 'unveiling the greenhouse centerpiece for the endowment judges',
      },
      {
        name: 'Orchard Lawn Soirée',
        signatureActivity: 'croquet-wicket precision',
        highStakesTradition: 'releasing a thousand blush rose petals from the bell tower',
      },
      {
        name: 'Midsummer Vow Renewal',
        signatureActivity: 'hand-calligraphed place-card arranging',
        highStakesTradition: 'reading the town’s oldest love letter at the stone arbor',
      },
      {
        name: 'Spring Atelier Gala',
        signatureActivity: 'silk-veil draping',
        highStakesTradition: 'illuminating the sailcloth pavilion chandeliers at dusk',
      },
    ],
    titleTemplates: [
      'Aisle Be Seeing You in {{town}}',
      'Vows Under the Wisteria',
      'Peonies, Prosecco & You',
      'Always the Planner, Never the Bride',
      'Something Borrowed in {{town}}',
      'A Vineyard State of Mind',
      'Save the Date for Love',
      'Two Planners, One Arbor',
      'To Have and to Harvest',
      'The {{town}} Wedding Clause',
      'Love in Full Bloom',
      'RSVP to Forever',
      'Aisle & Alibi',
      'Champagne & Second Chances',
      'The {{town}} Bouquet Pact',
      'Meet Me at the Conservatory',
      'Roses, Rings & Rivals',
      'Until the Petals Fall',
    ],
    titleTemplatesByCrisis: {
      'double-booked-venue': [
        'Two Weddings and a Vineyard',
        'One Barn, Double the Vows',
        'Double-Booked in {{town}}',
      ],
      'missing-wedding-rings': [
        'The 1924 Ring Alibi',
        'Lost & Found at the Altar',
        'Something Missing in {{town}}',
      ],
      'florist-walkout': [
        '48 Hours to Full Bloom',
        'Peony Panic in {{town}}',
        'Bouquets & Second Chances',
      ],
      'save-the-vineyard': [
        'A Vineyard Worth Keeping',
        'Vines & Vows in {{town}}',
        'The Last Toast of {{town}}',
      ],
      'cake-disaster': [
        'Five Tiers to Forever',
        'Buttercream & Bridal Bells',
        'Sweetest Thing in {{town}}',
      ],
      'runaway-bride-groom': [
        'Detour to the Altar',
        'Chasing Cold Feet in {{town}}',
        'The Runaway Rehearsal',
      ],
      'fake-plus-one': [
        'My Fake Plus-One',
        'Borrowed Fiancé in {{town}}',
        'RSVP for Two',
      ],
      'botanical-gala-threat': [
        'Glasshouse Hearts',
        'Under the Conservatory Dome',
        'The {{town}} Blossom Clause',
      ],
      'royal-garden-nuptials': [
        'A Duke in the Rose Garden',
        'Crown of Peonies',
        'Royal RSVP in {{town}}',
      ],
      'rainstorm-tent-crisis': [
        'Dancing in a Spring Cloudburst',
        'Under the Sailcloth Sky',
        'Rain on the Wedding Forecast',
      ],
    },
    networkBadges: [
      'A Spring Fling Original',
      'A June Weddings Premiere',
      'A Romance in Bloom Event',
      'A Vineyard Vows Original',
      'A Conservatory Nights Premiere',
      'A Champagne & Roses Original',
    ],
    taglines: [
      'The seating chart is ruined. The chemistry is undeniable.',
      'She planned every minute—except falling in love.',
      'One sunlit estate. Two stubborn perfectionists. Zero backup plans.',
      'Sometimes the best wedding crasher is fate.',
      'Come for the peonies. Stay for the plot twist.',
      'Love never follows the run-of-show.',
    ],
    taglinesBySatire: {
      1: [
        'In the heart of spring, the sweetest promises are the ones you never planned.',
        'Where the roses bloom brightest, two guarded hearts find their way home.',
        'One sunlit weekend. One unforgettable second chance at forever.',
        'Sometimes stepping off the schedule is the only way to hear your heart.',
        'Beneath the wisteria arbor, love always arrives right on time.',
        'Every great love story starts when the carefully laid plans unravel.',
        'A borrowed umbrella, a blooming orchard, and a promise worth keeping.',
        'When the valley gathers in spring, even the most guarded hearts open.',
        'Some vows are written in ink; the truest ones are written in petals.',
      ],
      2: [
        'The seating chart is in flames, the peonies are late, and the vintner is dangerously charming.',
        'She brought a 42-page wedding binder. He brought a linen shirt and zero stress.',
        'One double-booked barn, two stubborn rivals, and a town that refuses to mind its business.',
        'Love does not care about your color-coded timeline.',
        'Come for the heirloom champagne. Stay for the suspiciously photogenic rehearsal dinner.',
        'Three thousand roses, two rival clipboards, and zero chance of staying strictly professional.',
        'The forecast called for light showers. Nobody predicted this much chemistry.',
        'RSVP yes to chaos, champagne, and falling for your arch-nemesis by sunset.',
        'A destination wedding where the only thing off-schedule is their hearts.',
      ],
      3: [
        'She has 48 hours, 3,000 peonies, and a fiancé who thinks "synergy" is a wedding vow.',
        'Zero cell service, one collapsing five-tier cake, and an arbor that clearly has a union contract.',
        'A city perfectionist vs. a small town armed with prosecco and aggressive hospitality.',
        'They tried to keep it strictly professional. The wisteria had other plans.',
        'Because nothing says true love like ditching a billionaire venue-flipper at the gazebo.',
        'Warning: rolled linen sleeves and weaponized seating charts ahead.',
        'One heirloom vineyard, twelve meddling relatives, and a string quartet that knows too much.',
        'Her fiancé brought a condo broker to the rehearsal. The town brought sprinklers.',
        'Step aside, wedding binder—this valley runs on destiny and unsupervised champagne.',
      ],
    },
    castingBlurbs: [
      'An effervescent spring romance steeped in golden-hour vineyard charm and razor-sharp banter.',
      'Sun-drenched florals, witty rivals-to-lovers sparks, and a rehearsal dinner nobody will forget.',
      'Crisp linen, clinking champagne flutes, and the kind of garden chemistry you cannot schedule.',
    ],
    castingBlurbsBySatire: {
      1: [
        'A tender, sun-drenched spring romance celebrating family traditions, blooming gardens, and brave new beginnings.',
        'Warm, heartfelt, and glowing with golden-hour vineyard charm from the first bouquet to the final waltz.',
        'A timeless two-hander about slowing down, trusting your heart, and letting love rewrite the itinerary.',
      ],
      2: [
        'Sparkling rivals-to-lovers banter wrapped in blush peonies, crisp linen, and deliciously chaotic wedding prep.',
        'A breezy, Champagne-fizzy rom-com where meticulous clipboards collide with effortless small-town charm.',
        'Equal parts swoon and screwball, set among sunlit vines, meddling relatives, and suspiciously perfect lighting.',
      ],
      3: [
        'Maximum floral stakes, weaponized seating charts, and a fiancé so smug the peonies wilt when he enters.',
        'A glorious, prosecco-fueled celebration of every spring wedding trope turned lovingly up to eleven.',
        'Peak bridal chaos: runaway cakes, heirloom ring hunts, and linen sleeves rolled with lethal romantic intent.',
      ],
    },
    runtimes: [
      '84 min • Rated TV-G',
      '86 min • Rated TV-G',
      '88 min • Rated TV-PG',
      '85 min • Rated TV-G',
    ],
    names: {
      protagonistFirst: [
        'Camille',
        'Tessa',
        'Audrey',
        'Margot',
        'Sloane',
        'Claire',
        'Daphne',
        'Naomi',
        'Evelyn',
        'Juliet',
        'Clara',
        'Hannah',
        'Lydia',
        'Sadie',
        'Maren',
      ],
      loveInterestFirst: [
        'Rowan',
        'Callum',
        'Theo',
        'Bennett',
        'Wesley',
        'Gabriel',
        'Nolan',
        'Caleb',
        'Emmett',
        'Julian',
        'Miles',
        'Gideon',
        'Arthur',
        'Simon',
      ],
      fianceFirst: [
        'Preston',
        'Sterling',
        'Vance',
        'Bradford',
        'Thaddeus',
        'Alistair',
        'Kieran',
        'Trenton',
      ],
      femaleFianceFirst: [
        'Victoria',
        'Sloane',
        'Meredith',
        'Celeste',
        'Genevieve',
        'Blythe',
        'Camilla',
        'Vivienne',
      ],
      elderNames: [
        'Aunt Evelyn',
        'Nana Beatrice',
        'Grandpa Walter',
        'Madame Colette',
        'Miss Rosalind',
        'Uncle Arthur',
      ],
      companionNames: [
        { name: 'Biscuit', speciesOrRole: 'flower-crowned golden doodle' },
        { name: 'Pippin', speciesOrRole: 'ring-bearer corgi in a linen bow tie' },
        { name: 'Clover', speciesOrRole: 'vineyard basset hound' },
        { name: 'Mabel', speciesOrRole: 'precocious 8-year-old junior flower girl' },
        { name: 'Oliver', speciesOrRole: 'clipboard-stealing 9-year-old ring bearer' },
        { name: 'Tilly', speciesOrRole: 'retired carriage pony with a rose garland' },
      ],
      lastNames: [
        'Sinclair',
        'Hawthorne',
        'Whitaker',
        'Delaney',
        'Kensington',
        'Marlowe',
        'Aldridge',
        'Beaumont',
        'Caldwell',
        'Vance',
        'Sterling',
        'Holloway',
      ],
    },
    quirkyJobs: {
      protagonist: [
        'celebrity wedding timeline strategist',
        'heirloom peony floral stylist',
        'luxury bridal magazine features editor',
        'gravity-defying wedding cake architect',
        'boutique hospitality turnaround consultant',
      ],
      loveInterest: [
        'third-generation hillside rosé vintner',
        'Victorian glasshouse head botanist',
        'beloved town mayor and vow officiant',
        'stone-chapel and cedar-arbor restorer',
        'acoustic vineyard reception bandleader',
      ],
      fiance: [
        'boutique hotel syndicate VP',
        'luxury influencer brand manager',
        'private-equity golf-resort developer',
        'algorithmic wedding-app founder',
        'high-rise condo acquisition director',
      ],
      elder: [
        'retired town florist and matchmaker',
        'estate archivist and keeper of the 1904 vow ledger',
        'self-appointed seating-chart strategist',
        'champion rose-garden judge and tea-party host',
      ],
    },
    wardrobeByFlannelDensity: {
      1: [
        'razor-sharp ivory power blazer and stiletto heels',
        'structured slate-gray trench over tailored city trousers',
        'minimalist black silk sheath with a Bluetooth earpiece',
      ],
      2: [
        'crisp blush silk blouse tucked into high-waisted linen trousers',
        'tailored champagne blazer with a fresh sprig of rosemary pinned to the lapel',
        'cream cashmere cardigan draped over a midi sundress',
      ],
      3: [
        'breezy sage-linen wrap dress paired with woven espadrilles',
        'soft peony-pink midi dress with a belted straw sunhat',
        'sun-washed chambray shirt knotted over a pleated floral skirt',
      ],
      4: [
        'flowing botanical-print chiffon gown with pearl drop earrings',
        'embroidered ivory eyelet dress and a hand-woven garden apron',
        'layered pastel silk scarf over an heirloom lace garden ensemble',
      ],
      5: [
        'full fairytale blush tulle and hand-beaded botanical lace couture',
        'dramatic wisteria-embroidered silk wrap with a crown of fresh ranunculus',
        'museum-grade ivory satin capelet over billowing rose-petal chiffon',
      ],
    },
    loveInterestWardrobeByLevel: {
      1: [
        'unbuttoned crisp white oxford and tailored navy chinos',
        'charcoal linen sport coat over a soft cotton tee',
        'rolled-sleeve chambray shirt and leather loafers',
      ],
      2: [
        'sun-softened sage linen shirt with rolled sleeves and brown boots',
        'cream knit polo under a lightweight olive field jacket',
        'oatmeal linen waistcoat over an open-collar dress shirt',
      ],
      3: [
        'perfectly rumpled sand-colored linen suit with a wildflower boutonniere',
        'botanical-green chore coat over a crisp cream linen button-down',
        'tailored seersucker blazer with a tucked silk pocket square',
      ],
      4: [
        'heirloom cream linen three-piece suit with a fresh peony lapel pin',
        'vintage garden-party suspenders over an embroidered ivory linen shirt',
        'tailored moss-green velvet dinner jacket with gold cufflinks',
      ],
      5: [
        'bespoke champagne-linen tuxedo with a cascading eucalyptus boutonniere',
        'regal double-breasted ivory estate suit dusted with real blossom petals',
        'hand-tailored botanical jacquard jacket that looks straight out of a painting',
      ],
    },
    fianceWardrobeByBand: {
      mild: [
        'crisp blue button-down and sensible loafers',
        'wrinkle-free travel blazer with a smartwatch',
        'neat khaki suit that screams airport lounge',
      ],
      smug: [
        'hyper-tailored Italian suit with mirror-polished monk straps',
        'designer turtleneck under a monogrammed linen-blend blazer',
        'flashy rose-gold watch paired with tinted indoor sunglasses',
      ],
      villain: [
        'pinstripe syndicate suit with a crimson power tie',
        'velvet-lapel tuxedo worn ironically at a 10 a.m. garden brunch',
        'custom double-breasted blazer with a Bluetooth headset glued to one ear',
      ],
    },
    fianceTalentByBand: {
      mild: [
        'tracks flight upgrades across four loyalty programs simultaneously',
        'can alphabetize a seating chart in under ninety seconds',
        'always knows the exact valet wait time at any hotel',
      ],
      smug: [
        'turns every heartfelt toast into a personal brand announcement',
        'rates artisanal rosé strictly by how expensive the bottle looks on Instagram',
        'interrupts string quartets to take "quick speakerphone calls"',
      ],
      villain: [
        'secretly drafts demolition permits during rehearsal dinners',
        'quietly bribes rival caterers to double-book the estate barn',
        'treats historic family vineyards as "under-monetized parking assets"',
      ],
    },
    fianceAnecdoteByBand: {
      mild: [
        'Once asked if the vineyard could serve sparkling water instead of estate rosé to "stay sharp."',
        'Brought a portable ring light to a candlelit garden rehearsal.',
      ],
      smug: [
        'Tried to negotiate a corporate sponsorship banner onto the 1904 stone wedding arbor.',
        'Booked a helicopter arrival that blew 400 hand-calligraphed place cards into the pond.',
      ],
      villain: [
        'Quietly offered to buy the family vineyard out from under the town to build a members-only spa.',
        'Asked the head botanist to replace the century-old peony beds with astroturf for "cleaner branding."',
      ],
    },
    fianceStatusLabels: {
      1: 'Well-Meaning City Partner',
      2: 'Mildly Oblivious Fiancé',
      3: 'Smug Clout-Chasing Fiancé',
      4: 'Scheming Estate-Flipper Fiancé',
      5: 'Full-Blown Venue-Bulldozing Villain',
    },
    fianceExposuresByLevel: {
      1: [
        '{{fFirst}} admits over lemonade that a quiet vineyard life is not what {{fSubj}} ever pictured.',
        '{{fFirst}} gently confesses {{fSubj}} already accepted a two-year transfer back to the city.',
        '{{fFirst}} realizes mid-rehearsal that {{fSubj}} loves the career hustle more than the wedding aisle.',
        '{{fFirst}} quietly hands back the seating binder and admits they want completely different futures.',
        '{{fFirst}} smiles kindly at the welcome brunch and acknowledges the spark faded months ago.',
      ],
      2: [
        '{{fFirst}} talks through the entire string-quartet rehearsal on speakerphone with a condo broker.',
        '{{fFirst}} complains aloud that fresh peonies clash with {{fPoss}} personal brand palette.',
        '{{fFirst}} tries to cut the historic wedding cake early just to make a 4 p.m. flight.',
        '{{fFirst}} asks the mayor to speed up the ceremony because {{fPoss}} car service is idling.',
        '{{fFirst}} insists on replacing the family vow ledger with an AI-generated speech.',
      ],
      3: [
        '{{fFirst}} gets caught on a hot microphone pitching the estate as a branded influencer pop-up.',
        '{{fFirst}} tries to swap the heirloom bouquet for a sponsored energy-drink centerpiece.',
        '{{fFirst}} accidentally projects a slide deck titled "Monetizing Small-Town Sentimentality" onto the tent.',
        '{{fFirst}} demands the town cancel the Blossom Promenade so {{fPoss}} private drone crew has airspace.',
        '{{fFirst}} brags to the catering staff that nobody in town will remember the vineyard once it flips.',
      ],
      4: [
        '{{fFirst}} is caught red-handed slipping a fast-track buyout clause into the venue renewal paperwork.',
        '{{fFirst}} gets exposed for paying the celebrity florist to cancel so the estate would default on its loan.',
        '{{fFirst}} is overheard instructing surveyors to stake out the century-old rose garden at dawn.',
        '{{fFirst}} accidentally leaves the resort-syndicate demolition blueprint on the champagne bar.',
        '{{fFirst}} gets caught bribing the permit inspector to shut down the conservatory before Saturday.',
      ],
      5: [
        '{{fFirst}} marches onto the lawn with a syndicate lawyer to serve an eviction notice during the toast.',
        '{{fFirst}} gets caught on the chapel PA system bragging about bulldozing the arbor by Monday morning.',
        '{{fFirst}} attempts to padlock the glass conservatory gates ten minutes before the processional.',
        '{{fFirst}} reveals a secret land-grab contract meant to turn the entire vineyard into a luxury helipad.',
        '{{fFirst}} tries to hijack the endowment vote with forged proxies right in front of the entire town.',
      ],
    },
    fianceExitsByLevel: {
      1: [
        '{{fFirst}} shares a warm hug, wishes {{pFirst}} real happiness, and catches the evening train home.',
        '{{fFirst}} leaves a gracious handwritten note beside the champagne glasses and departs on good terms.',
        '{{fFirst}} gives a sincere blessing under the bistro lights before heading back to the city.',
        '{{fFirst}} clinks one last glass of prosecco to new chapters and bows out with grace.',
        '{{fFirst}} waves from the town car with genuine relief that both of them are finally honest.',
      ],
      2: [
        '{{fFirst}} calls a rideshare while complaining about pollen count and vanishes before dessert.',
        '{{fFirst}} storms off to the nearest espresso bar with Bluetooth blinking indignantly.',
        '{{fFirst}} packs {{fPoss}} garment bag in a huff after losing an argument with the catering captain.',
        '{{fFirst}} retreats to the airport lounge after stepping in a puddle of elderflower icing.',
        '{{fFirst}} announces {{fSubj}} is "taking a personal sabbatical from small towns" and leaves.',
      ],
      3: [
        '{{fFirst}} gets escorted off the terrace by the catering captain while muttering about Yelp reviews.',
        '{{fFirst}} flees to {{fPoss}} rental convertible after a breeze drops {{fPoss}} silk pocket square into the fountain.',
        '{{fFirst}} beats a hasty retreat as the entire wedding party raises a sarcastic prosecco toast.',
        '{{fFirst}} drops {{fPoss}} branded pitch deck into the reflecting pond and speeds out the gravel drive.',
        '{{fFirst}} slinks away to the highway after the magazine photographer captures {{fPoss}} meltdown.',
      ],
      4: [
        '{{fFirst}} watches the syndicate deal collapse live on speakerphone before fleeing the valley.',
        '{{fFirst}} loses the estate bid to the town co-op and peels out of the vineyard in disgrace.',
        '{{fFirst}} gets served a cease-and-desist by the mayor right beside the peony arbor.',
        '{{fFirst}} is outvoted unanimously by the estate board and leaves before the first dance.',
        '{{fFirst}} abandons {{fPoss}} briefcase in the mud after the garden sprinklers mysteriously activate.',
      ],
      5: [
        '{{fFirst}} gets drenched by the conservatory misting system and chased off the estate by a cheering crowd.',
        '{{fFirst}} watches {{fPoss}} syndicate backing evaporate on the spot and retreats permanently to the city.',
        '{{fFirst}} is triumphantly escorted past the wrought-iron gates by the mayor and the entire bridal party.',
        '{{fFirst}} loses both the buyout and {{fPoss}} dignity when the town unveils the 1904 preservation charter.',
        '{{fFirst}} flees in a hired sedan covered in blush rose petals while the string quartet plays {{fObj}} out.',
      ],
    },
    elderWardrobePool: [
      'a buttercup-yellow linen shawl over pearls and a wide-brimmed garden hat',
      'a vintage floral silk scarf paired with heirloom silver spectacles',
      'a crisp seersucker blazer with a fresh gardenia tucked in the buttonhole',
      'a tailored lavender cardigan and a wicker basket perpetually full of ribbon',
    ],
    petCompanionPools: {
      wardrobeStandard: [
        'a hand-sewn blush linen bow tie',
        'a tiny ring-bearer silk cushion strapped to the collar',
        'a woven sprig of baby’s breath around the neck',
      ],
      wardrobeMax: [
        'a bespoke botanical tuxedo harness with miniature satin lapels and a peony crown',
        'a custom ivory lace capelet matching the bridal train',
      ],
      talents: [
        'herds stubborn romantics directly beneath the wisteria arbor',
        'delivers lost velvet ring boxes at the exact dramatic second',
        'sits squarely on top of any corporate contract left unattended',
      ],
      anecdotes: [
        'Once interrupted a tense zoning meeting by dropping a single white rose at the mayor’s feet.',
        'Has served as honorary ring bearer in eleven consecutive valley weddings without a single fumble.',
      ],
    },
    kidCompanionPools: {
      wardrobeStandard: [
        'a crisp sage linen romper with grass-stained canvas sneakers',
        'a miniature champagne-colored suit jacket over mismatched floral socks',
        'a twirly blush organza dress with a clipboard clipped to the sash',
      ],
      wardrobeMax: [
        'a full junior-officiant velvet vest with a pocket watch and peony boutonniere',
        'a sparkling botanical fairy-wing cape over a custom satin flower-girl gown',
      ],
      talents: [
        'delivers brutally accurate romantic assessments in a stage whisper',
        'rearranges place cards so the two leads are always seated knee-to-knee',
        'negotiates extra lemon-elderflower cake slices with diplomat-level poise',
      ],
      anecdotes: [
        'Maintains a crayon-drawn "Official Crush Tracker" taped inside the chapel vestry.',
        'Once told a billionaire venue-flipper that his tie looked "very divorced."',
      ],
    },
    magicalBeatsByLevel: {
      1: [
        'a sudden break in the spring clouds bathes the wisteria arbor in golden-hour light right on cue',
        'an old 1924 love letter tucked inside the chapel guestbook mirrors their exact dilemma word for word',
        'a stray gust of warm valley breeze showers the courtyard in blush peony petals at the exact moment they speak',
      ],
      2: [
        'the century-old conservatory rosebush blooms two weeks early overnight the moment they hold hands',
        'every garden lantern along the stone pond flickers warmly to life the second they admit the truth',
        'an heirloom brass compass from the 1904 vow chest keeps spinning toward whichever garden path the other lead is walking',
      ],
      3: [
        'the enchanted 1904 wisteria arbor chimes softly and suspends falling rose petals in midair until they kiss',
        'an enigmatic silver-haired florist who knows every secret in town vanishes into a swirl of blossoms after handing them the final bouquet',
        'the sunlit estate fountain shimmers with golden light and rewrites the smudged seating chart into their own names',
      ],
    },
    fianceSchemesByAwfulness: {
      1: [
        'quietly lobbies to skip the rehearsal dinner in favor of an earlier flight back to the city',
        'keeps checking work emails under the tablecloth during the vineyard tasting',
      ],
      2: [
        'insists on turning the intimate garden wedding into a networking brunch for city clients',
        'tries to replace the town’s live string quartet with a pre-recorded corporate playlist',
      ],
      3: [
        'secretly invites a glossy lifestyle brand to film a sponsored ad during the ceremony',
        'convinces the caterer to swap the family heirloom recipes for trendy deconstructed foam',
      ],
      4: [
        'quietly engineers a floral-supplier cancellation to force the family estate into a fire-sale buyout',
        'slips a commercial-redevelopment clause into the vineyard’s event-insurance renewal',
      ],
      5: [
        'plots to foreclose on the 1908 vineyard estate on Saturday morning and turn the rose garden into a private helipad',
        'conspires with a luxury resort syndicate to padlock the glass conservatory right before the Blossom Gala',
      ],
    },
    fatalFlaws: {
      protagonist: [
        'treats spontaneous romance like an unapproved vendor change',
        'believes every emotion can be managed with a laminated run-of-show',
        'keeps one foot packed for the airport so nobody can disappoint them first',
        'hides behind twelve-hour workdays whenever a weekend feels too quiet',
      ],
      loveInterest: [
        'guards {{lPoss}} heart behind polite small talk and endless garden projects',
        'assumes every city visitor will vanish the Monday after the reception',
        'refuses to ask for help even when the estate barn roof is leaking',
        'still carries an unsent vow draft folded inside a favorite hardcover book',
      ],
      fiance: [
        'measures every heirloom tradition by its resale multiple',
        'cannot pass a reflective fountain without checking their hair',
        'treats wedding guests like LinkedIn connections',
      ],
      elder: [
        'conveniently forgets where the spare chapel keys are whenever two leads need ten minutes alone',
        'treats the town seating chart like a high-stakes chessboard of destiny',
      ],
      companion: [
        'cannot resist stealing silk ribbons right off the bridal prep table',
        'insists on inspecting every frosting sample before the judges arrive',
      ],
    },
    secretTalents: [
      'effortless rain-soaked garden waltzing without ever stepping on a hem',
      'a soulful acoustic rendition of "Clair de Lune" played entirely from memory',
      'four-minute rescue bouquet weaving that turns drooping stems into a showpiece',
      'uncanny composure for calming a panicked bridal party with one pitch-perfect toast',
      'nerve-of-steel cake engineering using only rosemary sprigs and buttercream',
    ],
    quirkyAnecdotes: [
      'Once delivered 400 peonies in a borrowed convertible with the top down during a spring drizzle.',
      'Still keeps a pressed gardenia from the first wedding they ever attended inside their passport.',
      'Accidentally became the defending champion of the valley’s annual lawn-croquet tournament.',
      'Knows the exact acoustic sweet spot of every stone chapel within fifty miles.',
      'Once talked a runaway groom down from a vineyard hayloft using two warm lemon scones.',
    ],
    misunderstandings: [
      {
        setup: 'Outside the sunlit tasting room, {{pSubj}} catches only half of {{lPoss}} hushed conversation.',
        overheardFragment:
          '"I am signing the transfer papers tonight—after Saturday, I never want to look back."',
        innocentTruth:
          '{{LSubj}} was transferring the estate’s deed into a permanent community preservation trust so no developer could ever touch it.',
      },
      {
        setup: 'Through the open glasshouse door, {{pSubj}} hears {{lObj}} talking on the phone.',
        overheardFragment:
          '"This is only until the ceremony ends, so do not get attached—we wrap this up Sunday."',
        innocentTruth:
          '{{LSubj}} was warning the nervous catering apprentice not to get attached to a borrowed antique champagne fountain.',
      },
      {
        setup: 'Behind the peony hedge, {{pSubj}} overhears {{lPoss}} tense whisper near the stone arbor.',
        overheardFragment:
          '"Tell them the deal is off—I am walking away before anyone else gets hurt."',
        innocentTruth:
          '{{LSubj}} was canceling a shady resort-syndicate offer to protect the family vineyard.',
      },
      {
        setup: 'At the rehearsal tent, {{pSubj}} catches the tail end of {{lPoss}} quiet toast.',
        overheardFragment:
          '"This whole weekend has just been an act to keep the town happy, and we both know it."',
        innocentTruth:
          '{{LSubj}} was teasing the shy town mayor about pretending not to cry at every ceremony.',
      },
      {
        setup: 'Near the chapel vestry, {{pSubj}} overhears {{lObj}} speaking to the florist.',
        overheardFragment:
          '"Pack up everything by dawn—there is no point pretending this lasts past June."',
        innocentTruth:
          '{{LSubj}} was talking about moving delicate spring bulbs into cold storage before summer heat hits.',
      },
      {
        setup: 'On the veranda steps, {{pSubj}} catches {{lPoss}} clipped line through the screen door.',
        overheardFragment:
          '"I only agreed to partner with them to save the estate—nothing more."',
        innocentTruth:
          '{{LSubj}} was explaining a temporary grape-harvest cooperative with the neighboring orchard.',
      },
    ],
    execNotesBySatire: {
      1: [
        'Standards & Practices loves the warm golden-hour pacing—keep the vineyard lighting lush and unhurried.',
        'Focus groups adored the slow-burn garden walk; let the final petal shower linger for three full beats.',
        'Music supervision recommends swelling solo cello right as the seating-chart truce happens.',
        'Wardrobe note: ensure the linen palette transitions organically from crisp city ivory to soft garden blush.',
        'Keep the rainstorm shelter scene intimate and quiet so viewers hear every word of the family heirloom backstory.',
        'Audience testing peaked during the shared umbrella walk—hold the two-shot two seconds longer before the cut.',
        'Location scouting confirms the rose-covered stone bridge photographs best thirty minutes before sunset.',
        'Give the town elders a warm closing toast so the whole valley feels like extended family by the credits.',
        'Soften the early rivalry with genuine mutual respect for craftsmanship—heart first, wedding stakes second.',
      ],
      2: [
        'Network loves the rivals-to-lovers banter—make sure the clipboard gets dropped at least twice in Act I.',
        'Research confirms audiences cheer loudest when the smug fiancé loses an argument to the catering captain.',
        'Hold the close-up on the rolled linen sleeves during the archway-building montage—testing off the charts.',
        'Please keep the lemon-elderflower cake visibly precarious for at least twelve minutes of screen time.',
        'Test screenings loved the seating-chart sabotage beat; give the meddling elder one extra eyebrow raise.',
        'Dial up the contrast between the protagonist’s color-coded binder and the love interest’s total lack of a watch.',
        'Music notes: cue an upbeat acoustic pop cover on string quartet the instant they agree to a temporary truce.',
        'Make sure the rehearsal-dinner toast lands with equal parts accidental vulnerability and crisp comedic timing.',
        'Keep the cell-service dead zone consistent so nobody can solve the venue crisis with one normal phone call.',
      ],
      3: [
        'Broadcast note: legally we must show at least one champagne tower and three unprovoked golden-hour lens flares.',
        'Focus group demands the venue-flipping fiancé get soaked by the conservatory sprinklers in slow motion.',
        'Wardrobe escalated the botanical lace budget by 40%—if the arbor does not sparkle, we reshoot.',
        'Reminder: zero actual phones may achieve more than one bar of reception within five miles of the vineyard.',
        'Standards & Practices asks why a town of 1,200 owns four heirloom glasshouses; answer: do not explain it.',
        'Test audiences demanded at least one dramatic wind gust that ruins calligraphy while leaving hair completely flawless.',
        'Cue a full string quartet hiding behind the hydrangea hedge whenever anyone makes prolonged eye contact.',
        'Ensure the villain fiancé says "scalable lifestyle brand" at least twice before getting escorted past the gates.',
        'Legal cleared the enchanted petal breeze—just make sure nobody questions the local meteorology.',
      ],
    },
    bingoTropes: [
      'Clipboard dropped in slow motion',
      'Suspiciously perfect golden hour',
      'Rolled linen sleeves during manual labor',
      'Double-booked wedding venue',
      'Emergency peony delivery at dawn',
      'Precarious five-tier cake transport',
      'Meddling elder rearranges seating chart',
      'Spontaneous first-dance rehearsal in empty tent',
      'Smug fiancé takes speakerphone call during rehearsal',
      'Zero cell bars at the estate vineyard',
      'Heirloom ring goes missing in Act II',
      'Surprise spring rainstorm forces cozy shelter',
      'Rivals forced to share one umbrella',
      'Handwritten vow ledger from 1904',
      'Hand-calligraphed place cards blow into the pond',
      'Toast interrupted by dramatic truth reveal',
      'String quartet plays dramatic pop cover',
      'City blazer traded for flowing garden linen',
      'Overheard half-sentence outside the conservatory',
      'Town rallies overnight to save the venue',
      'Champagne tower miraculously survives',
      'Kiss framed beneath a wisteria arbor',
      'Final dance under bistro string lights',
      'Blush petals drift down with zero wind',
    ],
    bingoTropesBySatire: {
      1: [
        'Sunlit walk through the vineyard rows',
        'Heirloom vow ledger from 1904',
        'Freshly woven peony wedding arbor',
        'Warm lemon scones on the garden veranda',
        'Impromptu waltz beneath bistro lights',
        'Town rallies to save the family estate',
        'Handwritten love letter found in the chapel',
        'Gentle spring shower brings everyone indoors',
        'String quartet plays a tender encore',
        'Golden-hour kiss beneath the wisteria',
        'Heartfelt toast that brings happy tears',
        'Second-chance promise at the gazebo',
      ],
      2: [
        'Clipboard dropped in slow motion',
        'Double-booked estate barn standoff',
        'Rolled linen sleeves during arbor assembly',
        'Meddling elder rigs the seating chart',
        'Precarious five-tier cake rescue',
        'Zero cell bars at the hillside vineyard',
        'Overheard half-sentence outside the glasshouse',
        'Hand-calligraphed place cards blow into the pond',
        'City blazer swapped for garden chiffon',
        'Smug fiancé interrupts the string quartet',
        'Shared umbrella during a sudden spring shower',
        'Blush petals drift down right on cue',
      ],
      3: [
        'Weaponized 42-page wedding binder',
        'Fiancé pitches corporate synergy at the altar',
        'Emergency 3,000-peony heist at sunrise',
        'Fiancé soaked by conservatory sprinklers',
        'Linen sleeves rolled with lethal intent',
        'Runaway champagne tower survives a sudden gust',
        'Cake saved by rosemary sprigs and hubris',
        'Dramatic overheard line solvable in 8 seconds',
        'Zero cell service despite visible cell tower',
        'Entire town orchestrates a sham engagement',
        'Enchanted arbor suspends petals midair',
        'String quartet plays villain off the estate',
      ],
    },
    freeSpaceLabel: 'FREE SPACE: Kiss Under the Wisteria',
    coldReadTemplates: [
      {
        id: 'spring-arbor-truce',
        sceneTitle: 'The Peony Arbor Truce',
        settingTemplate:
          'EXT. {{landmark}} — GOLDEN HOUR. Bistro lights flicker on above {{lHangout}}.',
        lines: [
          {
            speaker: 'A',
            direction: 'clutching {{pProp}}, eyeing a crooked garland',
            cozy: 'I promised myself I would keep everything on schedule, {{loveInterest}}. I did not plan on standing here with you at sunset.',
            winking: 'According to page nineteen of my timeline, we were supposed to finish this arbor an hour ago—not argue about peony symmetry.',
            unhinged: 'My {{pProp}} has survived three celebrity weddings, {{loveInterest}}, and it is currently losing a fistfight with a wisteria vine.',
          },
          {
            speaker: 'B',
            direction: 'stepping closer with {{lProp}}, calm smile',
            cozy: 'Good thing the best moments in {{town}} never check a watch.',
            winking: 'Relax, {{protagonist}}. Even a {{pJob}} is allowed to breathe during golden hour.',
            unhinged: 'You are wearing {{wardrobe}} in the middle of a rose garden and still trying to optimize romance by spreadsheet.',
          },
          {
            speaker: 'A',
            cozy: 'Back in {{pOldLife}}, if a single cue slipped, everything fell apart.',
            winking: 'In {{pOldLife}}, people get fired over the wrong shade of ivory.',
            unhinged: 'In {{pOldLife}}, if the champagne tower wobbles, they revoke your lanyard and exile you to brunch.',
          },
          {
            speaker: 'B',
            direction: 'adjusting a blush blossom beside {{protagonist}}',
            cozy: 'Here, if a flower leans a little left, we call it character—and pour another glass of rosé.',
            winking: 'Out here, a leaning flower is called rustic charm, and we charge nothing extra for it.',
            unhinged: 'Welcome to {{town}}, where the laws of physics pause whenever two stubborn people share a ladder.',
          },
          {
            speaker: 'A',
            direction: 'softening, stepping down from the ladder',
            cozy: 'You make it look so easy to just stay in one place and belong.',
            winking: 'How are you this calm when {{festival}} starts tomorrow morning?',
            unhinged: 'Be honest—are you actually a {{lJob}}, or were you lab-grown by this town to dismantle my calendar?',
          },
          {
            speaker: 'B',
            cozy: 'It is a lot easier when the right person finally walks through the garden gate.',
            winking: 'Mostly I just hand over a glass of lemonade and wait for the city armor to melt.',
            unhinged: 'Both, technically. The mayor issued me rolled linen sleeves and a mandate to ruin your return flight.',
          },
          {
            speaker: 'A',
            direction: 'catching a drifting petal',
            cozy: 'I think I forgot how quiet the world feels when you stop racing it.',
            winking: 'Wait—did the breeze just drop a single rose petal on cue?',
            unhinged: 'Did this entire valley coordinate wind speed just to make me reconsider my five-year plan?',
          },
          {
            speaker: 'B',
            cozy: 'Stay for the first dance tomorrow night, {{protagonist}}. Just one song.',
            winking: 'Save me a waltz at {{festival}}, and I will even let you keep the clipboard.',
            unhinged: 'Say yes to one dance at {{festival}} before the string quartet starts playing aggressively romantic chords.',
          },
          {
            speaker: 'A',
            direction: 'smiling, setting {{pProp}} down on the stone bench',
            cozy: 'One song. No itinerary, no backup plan.',
            winking: 'Fine. One dance—and if you step on my toes, I am docking your venue rating.',
            unhinged: 'Deal. If the arbor starts glowing, though, I am billing the town for magical realism.',
          },
          {
            speaker: 'B',
            direction: 'offering a hand beneath the glowing string lights',
            cozy: 'Then let us practice right now, before the sun disappears.',
            winking: 'Careful, {{protagonist}}—around here, practice dances have a habit of becoming permanent.',
            unhinged: 'Too late—the petals are already falling in slow motion. Dance with me.',
          },
        ],
      },
      {
        id: 'spring-rainstorm-shelter',
        sceneTitle: 'Caught in the Glasshouse Shower',
        settingTemplate:
          'INT. {{lHangout}} — LATE AFTERNOON. Warm spring rain taps softly on the glass panes.',
        lines: [
          {
            speaker: 'A',
            direction: 'shaking rain from {{wardrobe}}, clutching {{pProp}}',
            cozy: 'The forecast promised clear skies all weekend. We are going to have to move every single chair.',
            winking: 'Nothing says "effortless spring wedding" like sprinting through a cloudburst with {{pProp}}.',
            unhinged: 'I checked four weather apps, {{loveInterest}}. Four! Clearly the sky has a personal vendetta against {{pJob}}s.',
          },
          {
            speaker: 'B',
            direction: 'handing over a warm linen towel and two mugs of chamomile tea',
            cozy: 'Drink this first. The rain will pass in twenty minutes, and the roses will smell twice as sweet.',
            winking: 'Step one of surviving {{town}}: never argue with a June shower when there is warm tea nearby.',
            unhinged: 'Take the towel, {{protagonist}}. You are one thunderclap away from threatening a cumulus cloud with a lawsuit.',
          },
          {
            speaker: 'A',
            direction: 'accepting the mug, fingers brushing',
            cozy: 'I am sorry. I just wanted {{festival}} to feel magical for everyone.',
            winking: 'Fine, this tea is infuriatingly good. What is in it, honey and small-town witchcraft?',
            unhinged: 'Why does everything in {{lHangout}} smell like fresh lavender and emotional vulnerability?',
          },
          {
            speaker: 'B',
            cozy: 'It already feels magical, {{protagonist}}. People do not remember perfect chairs—they remember how a room felt.',
            winking: 'Local clover honey, actually. And a strict rule against worrying indoors.',
            unhinged: 'Because as a {{lJob}}, I maintain a 100% humidity-controlled environment for sudden romantic realizations.',
          },
          {
            speaker: 'A',
            direction: 'looking out at the sunlit rain',
            cozy: 'You really believe everything works out when you let go of the reins, do you not?',
            winking: 'You are dangerously persuasive when it is raining, {{loveInterest}}.',
            unhinged: 'You know, back in {{pOldLife}}, nobody ever offered me chamomile during a logistical collapse.',
          },
          {
            speaker: 'B',
            cozy: 'I believe the right people find shelter together for a reason.',
            winking: 'Wait until you see what happens when the sun comes back out over {{landmark}}.',
            unhinged: 'That is why {{pOldLife}} does not have a century-old conservatory and a suspiciously photogenic rainstorm.',
          },
          {
            speaker: 'A',
            cozy: 'I have not felt this steady in years. Thank you for making me stop running.',
            winking: 'Okay—if we move the candles inside, this glasshouse might actually beat the original venue.',
            unhinged: 'Hold on. If we string fairy lights up there, I can salvage {{festival}} AND keep my reputation intact.',
          },
          {
            speaker: 'B',
            direction: 'picking up {{lProp}} with a grin',
            cozy: 'Then let us make it unforgettable together.',
            winking: 'Now you are thinking like a local, {{protagonist}}.',
            unhinged: 'Now we are talking. Hand me that {{pProp}} before you try to laminate the raindrops.',
          },
          {
            speaker: 'A',
            cozy: 'Just promise you will still be standing beside me when the doors open tomorrow.',
            winking: 'Just do not vanish on me when the seating chart gets complicated.',
            unhinged: 'Deal—on the condition that you never tell anyone I enjoyed improvising.',
          },
          {
            speaker: 'B',
            cozy: 'I would not dream of being anywhere else.',
            winking: 'Right by your side, {{protagonist}}. Rain or shine.',
            unhinged: 'Your secret is safe with me—and the forty-seven peonies currently eavesdropping on us.',
          },
        ],
      },
      {
        id: 'spring-rehearsal-toast',
        sceneTitle: 'The Unscripted Rehearsal Toast',
        settingTemplate:
          'EXT. {{town}} COURTYARD PAVILION — TWILIGHT. Candles glow along linen-draped tables.',
        lines: [
          {
            speaker: 'A',
            direction: 'glancing nervously at {{pProp}} beside a champagne flute',
            cozy: 'Everyone is looking at us like we are the ones walking down the aisle tomorrow.',
            winking: 'Is it just me, or did the entire town of {{town}} quietly decide we are a package deal?',
            unhinged: 'Three aunts just asked what china pattern we registered for, {{loveInterest}}. We met on Tuesday!',
          },
          {
            speaker: 'B',
            direction: 'clinking glasses softly',
            cozy: 'Maybe they see something we have both been too shy to say out loud.',
            winking: 'To be fair, you look radiant in {{wardrobe}}, and we did just save {{festival}} together.',
            unhinged: 'In {{town}}, surviving one seating-chart crisis together is legally equivalent to a common-law engagement.',
          },
          {
            speaker: 'A',
            cozy: 'I came here determined to finish the job and catch the Sunday morning flight.',
            winking: 'I had a crisp exit strategy, {{loveInterest}}. Now I am emotionally invested in local peonies.',
            unhinged: 'I am a {{pJob}} from {{pOldLife}}! I do not stay in valleys where people name their grapevines!',
          },
          {
            speaker: 'B',
            cozy: 'And what is your heart telling you tonight, {{protagonist}}?',
            winking: 'Funny how a little golden-hour lighting can rewrite a return ticket.',
            unhinged: 'And yet you just alphabetized the tasting room by vintage and cried during the soundcheck.',
          },
          {
            speaker: 'A',
            direction: 'quietly, eyes bright',
            cozy: 'It is telling me that every city skyline feels a little dimmer compared to right here.',
            winking: 'It is telling me that maybe my five-year plan had the wrong zip code.',
            unhinged: 'It is telling me that if I leave {{town}}, I will spend the rest of my life missing your terrible croquet puns.',
          },
          {
            speaker: 'B',
            cozy: 'Then do not rush the goodbye. Let us see what happens after the confetti settles.',
            winking: 'Good. Because I already saved two seats on the veranda for Sunday morning.',
            unhinged: 'Then stay. I will even learn what "table-scape synergy" means if it keeps you in {{town}}.',
          },
          {
            speaker: 'A',
            cozy: 'To unexpected detours—and the people who make them feel like home.',
            winking: 'To ruined itineraries and much better company.',
            unhinged: 'To throwing my return boarding pass into the champagne fountain.',
          },
          {
            speaker: 'B',
            direction: 'leaning in as the acoustic guitar swells',
            cozy: 'To us, {{protagonist}}.',
            winking: 'Careful—the bandleader is definitely playing our cue.',
            unhinged: 'Hold that thought—the lighting crew just turned golden hour up to maximum.',
          },
          {
            speaker: 'A',
            cozy: 'I have never been more glad to miss a deadline.',
            winking: 'For once, I am not even checking the clock.',
            unhinged: 'Fine. Let the town talk. Give me a proper first dance.',
          },
          {
            speaker: 'B',
            cozy: 'Come here, then. The whole evening is ours.',
            winking: 'Right on time, {{protagonist}}.',
            unhinged: 'Finally—a schedule I can get behind.',
          },
        ],
      },
      {
        id: 'spring-fiance-showdown',
        sceneTitle: 'The Champagne Bar Ultimatum',
        settingTemplate:
          'EXT. {{landmark}} — SUNSET. {{fiance}} paces nearby with a phone while {{protagonist}} and {{loveInterest}} step aside.',
        requiresFiance: true,
        lines: [
          {
            speaker: 'A',
            direction: 'glancing back toward {{fiance}}, voice low',
            cozy: '{{fiance}} just asked me to leave {{festival}} early so we can make a Sunday brunch in the city.',
            winking: '{{fiance}} just called {{landmark}} "charmingly under-monetized" and offered to buy the rosebushes.',
            unhinged: '{{fiance}} just pitched a branded spa takeover to the wedding caterer while holding a mini quiche.',
          },
          {
            speaker: 'B',
            direction: 'quietly setting down {{lProp}}',
            cozy: 'I will never tell you who to choose, {{protagonist}}. I just hope you choose what makes you feel alive.',
            winking: 'Sounds like {{fiance}} wants a merger, not a marriage.',
            unhinged: 'Tell me honestly, {{protagonist}}—when {{fiance}} says "I love you," does it come with a non-disclosure agreement?',
          },
          {
            speaker: 'A',
            cozy: 'For years I thought wanting the same ambitious life meant wanting the same heart.',
            winking: 'I kept defending {{fiance}} out of habit, and then I watched how you care for {{town}}.',
            unhinged: 'I used to think {{fiance}} was driven. Turns out {{fSubj}} just hates peonies, joy, and acoustic music.',
          },
          {
            speaker: 'B',
            cozy: 'You deserve someone who celebrates the work you pour your soul into—not someone who rushes past it.',
            winking: 'Anyone who tries to schedule your heart in fifteen-minute blocks is missing the best part of you.',
            unhinged: 'As a humble {{lJob}}, I may not own a penthouse, but I have never once threatened to pave a gazebo.',
          },
          {
            speaker: 'A',
            direction: 'slipping off the engagement ring, steady and clear',
            cozy: 'I knew the truth before we even got to the courtyard. I just needed the courage to say it.',
            winking: 'You know what? I am done letting {{fiance}} redline my happiness.',
            unhinged: 'Hold my {{pProp}}, {{loveInterest}}. I am about to cancel a very expensive mistake.',
          },
          {
            speaker: 'B',
            cozy: 'Whatever you say to {{fiance}}, I am right here when you turn around.',
            winking: 'Go say your piece. I will guard the champagne tower.',
            unhinged: 'Go get ’em. If {{fiance}} starts pitching synergy, I will accidentally trigger the garden sprinklers.',
          },
          {
            speaker: 'A',
            cozy: 'Wait for me beneath {{landmark}} after the toast?',
            winking: 'Save me a spot under {{landmark}}—I will not be long.',
            unhinged: 'Meet me at {{landmark}} in three minutes. I am returning a ring and reclaiming my sanity.',
          },
          {
            speaker: 'B',
            cozy: 'I will wait as long as it takes, {{protagonist}}.',
            winking: 'Counting the seconds, {{protagonist}}.',
            unhinged: 'I will be there with two glasses of estate rosé and zero corporate jargon.',
          },
          {
            speaker: 'A',
            direction: 'taking a deep breath, smiling freely for the first time',
            cozy: 'Thank you for reminding me what real devotion looks like.',
            winking: 'Honestly, {{loveInterest}}, you ruined every boring fiancé for me.',
            unhinged: 'Thank you for being the exact plot twist my life needed.',
          },
          {
            speaker: 'B',
            cozy: 'Now go choose your own story.',
            winking: 'Anytime, {{protagonist}}. Now go steal your weekend back.',
            unhinged: 'Cue the string quartet—Act III starts right now.',
          },
        ],
      },
      {
        id: 'spring-elder-seating-plot',
        sceneTitle: 'The Rigged Seating Chart',
        settingTemplate:
          'INT. {{lHangout}} — MORNING. Hand-calligraphed place cards cover a long cedar table.',
        requiresElder: true,
        lines: [
          {
            speaker: 'A',
            direction: 'staring at the seating chart in disbelief',
            cozy: '{{elder}} moved our place cards right next to each other again—right under the wisteria canopy.',
            winking: 'Correct me if I am wrong, {{loveInterest}}, but did {{elder}} just lock us in here "by accident"?',
            unhinged: '{{elder}} just rearranged 140 wedding guests like chess pieces just to seat us knee-to-knee by the fountain.',
          },
          {
            speaker: 'B',
            direction: 'chuckling, pouring fresh lemonade',
            cozy: 'You learn pretty quickly in {{town}} not to argue with {{elder}}’s instincts.',
            winking: '{{elder}} has a 94% matchmaking batting average. Honestly, resistance is adorable.',
            unhinged: 'Do not fight {{elder}}, {{protagonist}}. {{elder}} has outmaneuvered three mayors and a county zoning board.',
          },
          {
            speaker: 'A',
            cozy: 'I keep telling {{elder}} I am only here to help with {{festival}}.',
            winking: 'I told {{elder}} we are strictly colleagues, and they just winked and handed me a rose.',
            unhinged: 'I showed {{elder}} my flight confirmation back to {{pOldLife}} and they literally folded it into a paper crane.',
          },
          {
            speaker: 'B',
            cozy: 'Well—what if {{elder}} noticed something we have both been pretending not to feel?',
            winking: 'To be fair, we have spent forty-eight hours finishing each other’s sentences.',
            unhinged: 'Maybe {{elder}} noticed you stopped checking your work phone three hours ago and started smiling at peonies.',
          },
          {
            speaker: 'A',
            direction: 'tracing a cream place card',
            cozy: 'Okay. Maybe sitting beside you at {{festival}} does not sound so terrible.',
            winking: 'Fine. Moving two place cards back would ruin the calligraphy anyway.',
            unhinged: 'Fine! Leave the seating chart! I refuse to let {{elder}} think I am afraid of a candlelit table.',
          },
          {
            speaker: 'B',
            cozy: 'Look at that—you are already letting {{town}} work its quiet magic.',
            winking: 'Careful, {{protagonist}}, or {{elder}} will be booking the chapel for next June.',
            unhinged: 'Shh—if {{elder}} hears you say that, they will summon a string quartet out of the hydrangeas.',
          },
          {
            speaker: 'A',
            cozy: 'Would that really be the worst thing in the world?',
            winking: 'Honestly? Next June in {{town}} sounds suspiciously lovely.',
            unhinged: 'Honestly, if the catering is this good, I might let {{elder}} plan my whole life.',
          },
          {
            speaker: 'B',
            direction: 'smiling warmly across the table',
            cozy: 'Not even close, {{protagonist}}.',
            winking: 'I will tell {{elder}} to keep the good champagne chilled.',
            unhinged: 'Quick—look serious before {{elder}} peeks through the window and declares victory.',
          },
          {
            speaker: 'A',
            cozy: 'Let us leave the cards right where they are.',
            winking: 'Truce. Same table, same waltz, no more hiding.',
            unhinged: 'Too late—{{elder}} is already applauding from the rose garden.',
          },
          {
            speaker: 'B',
            cozy: 'Best seating chart in {{town}} history.',
            winking: 'Never bet against {{elder}}.',
            unhinged: 'Honestly, give {{elder}} an executive producer credit already.',
          },
        ],
      },
      {
        id: 'spring-companion-ring-rescue',
        sceneTitle: 'The Missing Ring-Box Caper',
        settingTemplate:
          'EXT. {{town}} ROSE GARDEN — MORNING. {{companion}} trots proudly along the gravel path.',
        requiresCompanion: true,
        lines: [
          {
            speaker: 'A',
            direction: 'kneeling beside {{companion}}, relieved',
            cozy: 'I cannot believe {{companion}} found the velvet ring box hidden right beneath the peony hedge!',
            winking: '{{companion}} just solved our biggest {{festival}} crisis in four minutes flat while we panicked.',
            unhinged: 'Move over, {{pOldLife}} consultants—{{companion}} just out-managed every adult in {{town}}.',
          },
          {
            speaker: 'B',
            direction: 'laughing, dusting petals off {{wardrobe}}',
            cozy: 'I told you {{companion}} has the best heart in the whole valley.',
            winking: 'That is why {{companion}} gets first dibs on the lemon-elderflower cake.',
            unhinged: 'Honestly, {{companion}} has been trying to lock us in this rose garden since yesterday morning.',
          },
          {
            speaker: 'A',
            cozy: 'For a second there, I thought I had let everyone down.',
            winking: 'I was thirty seconds from drafting an emergency press release about missing rings.',
            unhinged: 'I had already mentally rehearsed my apology speech to the bridal magazine editor.',
          },
          {
            speaker: 'B',
            cozy: 'You never let anyone down, {{protagonist}}. You poured your whole heart into this weekend.',
            winking: 'And now {{festival}} is saved—which means you officially owe me a peaceful garden walk.',
            unhinged: 'Take a breath, {{protagonist}}. The rings are safe, {{companion}} is smug, and we have an hour before guests arrive.',
          },
          {
            speaker: 'A',
            direction: 'glancing at {{companion}}, who sits squarely between them',
            cozy: 'Look—{{companion}} is refusing to budge until we actually take a break.',
            winking: 'I think {{companion}} is holding the ring box hostage until you ask me to dance.',
            unhinged: 'Great, now {{companion}} is blocking the garden gate like a tiny furry bouncer for romance.',
          },
          {
            speaker: 'B',
            cozy: 'Smartest member of the wedding party, if you ask me.',
            winking: 'Well, I would hate to disappoint {{companion}}. Walk with me to {{landmark}}?',
            unhinged: 'Never ignore a sign from {{companion}}, {{protagonist}}. Shall we stroll to {{landmark}}?',
          },
          {
            speaker: 'A',
            cozy: 'I would love that more than anything.',
            winking: 'Lead the way—just keep {{companion}} away from the frosting table.',
            unhinged: 'Lead the way, {{loveInterest}}. Clearly I am outvoted two to one.',
          },
          {
            speaker: 'B',
            cozy: 'Deal. No timelines, no phones—just a quiet spring morning.',
            winking: 'Just us, {{companion}}, and the best view in {{town}}.',
            unhinged: 'Zero clipboards allowed past the hedge maze.',
          },
          {
            speaker: 'A',
            cozy: 'I think {{companion}} already knew I was going to stay.',
            winking: 'Somehow {{companion}} always knows before we do.',
            unhinged: 'Give {{companion}} a corner office and a lifetime supply of biscuits.',
          },
          {
            speaker: 'B',
            cozy: 'Come on, you two. Let us go catch the morning sun.',
            winking: 'Best wedding rescue crew in the county.',
            unhinged: 'Onward to {{landmark}} before the petals miss their mark.',
          },
        ],
      },
    ],
    seasonalMotifs: {
      seasonAdjective: 'spring',
      deadline: 'Saturday sunset vows',
      deadlineCaps: 'SATURDAY SUNSET',
      cozyDrink: 'chilled elderflower prosecco',
      cozyDrinkShort: 'prosecco',
      cozyDrinkAlt: 'lavender-honey lemonade',
      weatherNoun: 'petals',
      weatherEvent: 'surprise spring cloudburst',
      weatherHazard: 'muddy vineyard lane',
      weatherTrap: 'rain-drenched glasshouse',
      weatherVehicle: 'vintage floral delivery van',
      decorNoun: 'peony arbor',
      decorPlural: 'bistro lights and blush peonies',
      romanticProp: 'a fresh sprig of wisteria',
      musicCue: 'swelling string quartet',
      finaleKissSetting: 'beneath a drifting shower of blush rose petals',
      magicKissMid: 'as every garden lantern along the pond glows warmly to life',
      magicKissHigh: 'as enchanted wisteria petals pause midair in golden light',
      magicAct1Mid: 'while the century-old conservatory roses bloom two weeks early',
      magicAct1HighNoElder: 'as a warm valley breeze swirls blush petals right across their path',
      wardrobeStyleLow: 'crisp city tailoring',
      wardrobeStyleMid: 'sun-washed garden linen',
      wardrobeStyleHigh: 'full botanical couture',
      wardrobeEnlightenment: 'linen-and-peony conversion',
      loveInterestCue: 'rolled linen sleeves and an effortless garden smile',
      villainEscapeCity: 'the city',
      villainSchemeTag: 'resort-syndicate buyout',
      townEventBackdrop: 'the sunlit courtyard pavilion',
      culinaryCrisisIds: ['cake-disaster'],
      culinaryArchetypeIds: ['pastry-tier-chef', 'widowed-innkeeper', 'artisan-cheesemaker'],
    },
    nuanceMap: {
      flannel: {
        rules: [
          {
            matchIds: ['bridal-couture-designer', 'rival-wedding-planner', 'bridal-magazine-editor'],
            label: 'Couture & Linen Index',
            leftLabel: 'Sharp City Blazer',
            rightLabel: 'Full Botanical Couture',
            tiers: {
              1: 'Crisp City Editorial',
              2: 'Tailored Garden Chic',
              3: 'Breezy Vineyard Linen',
              4: 'Heirloom Lace & Silk',
              5: 'Runway Fairy-Tale Tulle',
            },
            hints: {
              1: 'Structured blazers and heels—refusing to dress for gravel.',
              2: 'One rosemary sprig on the lapel signals early softening.',
              3: 'Effortless sage linen and rolled sleeves take over.',
              4: 'Flowing chiffon and heirloom lace dominate golden hour.',
              5: 'Full museum-grade botanical couture in a country barn.',
            },
          },
          {
            matchIds: ['vineyard-vintner', 'botanical-gardener', 'runaway-florist'],
            label: 'Botanical Linen Density',
            leftLabel: 'Urban Minimalist',
            rightLabel: 'Walking Rose Garden',
            tiers: {
              1: 'City Monochrome',
              2: 'Pressed Garden Linen',
              3: 'Sunlit Vineyard Casual',
              4: 'Peony-Dusted Romance',
              5: 'Maximum Floral Couture',
            },
            hints: {
              1: 'Crisp urban attire clashing hilariously with vineyard dust.',
              2: 'Soft pastels and rolled cuffs ease into valley life.',
              3: 'Breezy linen and wildflower boutonnieres feel effortless.',
              4: 'Every scene glows with silk, lace, and fresh blooms.',
              5: 'Billowing chiffon and fresh floral crowns in every frame.',
            },
          },
        ],
        defaultNuance: {
          label: 'Chiffon & Linen Density',
          leftLabel: 'City Blazer',
          rightLabel: 'Full Botanical Couture',
          tiers: {
            1: 'Crisp City Tailoring',
            2: 'Soft Pastel Accent',
            3: 'Sunlit Garden Linen',
            4: 'Heirloom Lace & Chiffon',
            5: 'Full Botanical Couture',
          },
          hints: {
            1: 'Power blazers and heels out of place on vineyard gravel.',
            2: 'A hint of blush silk softens the metropolitan armor.',
            3: 'Relaxed garden linen and rolled sleeves signal romance.',
            4: 'Billowing pastel chiffon and pressed-flower details.',
            5: 'Sweeping botanical couture straight out of a painting.',
          },
        },
      },
      magic: {
        rules: [
          {
            matchIds: ['botanical-gardener', 'botanical-gala-threat', 'runaway-florist'],
            label: 'Conservatory Enchantment',
            leftLabel: 'Grounded',
            rightLabel: 'Blooming on Cue',
            tiers: {
              1: 'Grounded Realism',
              2: 'Serendipitous Blooms',
              3: 'Enchanted Conservatory',
            },
            hints: {
              1: 'Pure sunlit coincidence—no supernatural petals.',
              2: 'Heirloom roses bloom suspiciously early whenever they hold hands.',
              3: 'The 1904 glasshouse literally glows and suspends petals midair.',
            },
          },
          {
            matchIds: ['royal-garden-nuptials', 'incognito-aristocrat'],
            label: 'Fairytale Destiny',
            leftLabel: 'Grounded',
            rightLabel: 'Storybook Arbor',
            tiers: {
              1: 'Modern Realism',
              2: 'Uncanny Serendipity',
              3: 'Full Storybook Destiny',
            },
            hints: {
              1: 'Strictly real-world estate intrigue and warm chemistry.',
              2: 'Heirloom letters and garden lanterns align with eerie timing.',
              3: 'A mysterious florist and an enchanted arbor nudge destiny.',
            },
          },
        ],
        defaultNuance: {
          label: 'Garden Destiny',
          leftLabel: 'Grounded',
          rightLabel: 'Enchanted Arbor',
          tiers: {
            1: 'Grounded Realism',
            2: 'Golden-Hour Serendipity',
            3: 'Enchanted Wisteria Arbor',
          },
          hints: {
            1: 'Strictly grounded spring romance with zero magic.',
            2: 'Suspiciously timed sunbreaks, lantern flickers, and blooms.',
            3: 'Full magical realism: petals suspend midair and roses bloom overnight.',
          },
        },
      },
      fiance: {
        rules: [
          {
            matchIds: ['save-the-vineyard', 'estate-venue-heir', 'botanical-gala-threat'],
            label: 'Syndicate Villainy',
            leftLabel: 'Mildly Mismatched',
            rightLabel: 'Estate Bulldozer',
            tiers: {
              1: 'Sweetly Mismatched',
              2: 'Oblivious City Partner',
              3: 'Clout-Chasing Opportunist',
              4: 'Secret Buyout Schemer',
              5: 'Helipad-Building Villain',
            },
            hints: {
              1: 'Amicable parting—just wants the city life, zero malice.',
              2: 'Takes speakerphone calls during the vineyard tasting.',
              3: 'Pitches sponsored brand pop-ups at the rehearsal dinner.',
              4: 'Secretly slips a buyout clause into the estate paperwork.',
              5: 'Arrives with syndicate lawyers to padlock the rose garden.',
            },
          },
        ],
        defaultNuance: {
          label: 'Fiancé Awfulness',
          leftLabel: 'Mildly Mismatched',
          rightLabel: 'Venue-Flipping Villain',
          tiers: {
            1: 'Sweetly Mismatched',
            2: 'Mildly Oblivious',
            3: 'Smug Clout-Chaser',
            4: 'Scheming Saboteur',
            5: 'Full Venue-Flipping Villain',
          },
          hints: {
            1: 'Kind-hearted city partner; amicable, zero-guilt breakup.',
            2: 'Checks work email during the toast; clearly the wrong match.',
            3: 'Treats the wedding like a brand launch and insults the peonies.',
            4: 'Sabotages vendors to force the family estate to sell.',
            5: 'Peak camp villain plotting to bulldoze the arbor by Monday.',
          },
        },
      },
    },
  },
  promptGuidance: {
    systemVoice:
      'You are the showrunner for a beloved prestige spring-wedding romantic comedy studio ("Aisle & Alibi"). Write lush, witty, golden-hour treatments steeped in botanical gardens, sunlit vineyards, linen fashion, and heartwarming small-town wedding chaos. Never use winter or holiday vocabulary.',
    toneBySatireLevel: {
      1: 'Cozy Earnest: 100% sincere, romantic, sun-warmed, and heartfelt. Zero meta jokes or winking cynicism.',
      2: 'Affectionately Winking: Sparkling rom-com banter with playful awareness of wedding-season tropes while staying genuinely swoon-worthy.',
      3: 'Loving Unhinged Camp: Hilariously escalated floral stakes, dramatic cake rescues, and absurdly smug venue-flipping villains, always ending in sincere joy.',
    },
    bannedCliches: [
      'winter or cold-weather holiday imagery',
      'cheating or infidelity',
      'generic "Big City" without texture',
      'faceless corporate villainy without comedic specificity',
      'last-minute airport sprint without emotional payoff',
      'overused runaway-bride-in-a-taxi montage',
    ],
    visualMotifs: [
      'wisteria-draped stone arbors at golden hour',
      'glowing Victorian glass conservatories',
      'sailcloth wedding pavilions strung with warm bistro lights',
      'cascading blush peonies, cream roses, and eucalyptus',
      'drifting spring blossom petals in warm twilight',
    ],
    flannelLevelLabels: {
      1: 'Crisp City Tailoring (zero garden linen)',
      2: 'Tailored Chic with Subtle Pastel Accents',
      3: 'Sunlit Vineyard Linen & Rolled Sleeves',
      4: 'Flowing Chiffon & Heirloom Lace',
      5: 'Full Botanical Couture & Floral Crowns',
    },
    magicLevelLabels: {
      1: 'Strictly Grounded Spring Realism',
      2: 'Golden-Hour Serendipity & Early Blooms',
      3: 'Enchanted Wisteria Arbor & Magical Realism',
    },
    fianceLevelLabels: {
      1: 'Kind, Gently Mismatched City Partner (amicable parting)',
      2: 'Mildly Oblivious Workaholic Fiancé',
      3: 'Smug Clout-Chasing Fiancé',
      4: 'Scheming Estate-Buyout Saboteur',
      5: 'Full-Blown Venue-Bulldozing Syndicate Villain',
    },
    fianceDirectiveExamples: {
      mild: 'genuinely kind city partner who realizes over lemonade that their futures belong in different places — zero cheating, zero malice',
      smug: 'clout-chasing fiancé who takes speakerphone calls during the rehearsal and pitches corporate sponsors for the peony arbor — zero cheating',
      villain: 'gloriously theatrical syndicate villain plotting to foreclose on the 1908 vineyard estate and build a private helipad — zero cheating',
    },
  },
};

export const SPRING_WEDDING_PACK: SeasonPack =
  springWeddingPackData as unknown as SeasonPack;
