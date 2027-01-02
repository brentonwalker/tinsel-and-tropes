import type { MovieLevers, MovieTreatment } from '@/lib/schemas';

export interface PosterAsset {
  src: string;
  alt: string;
  label: string;
  isNanoBanana?: boolean;
}

const POSTER_LIBRARY = {
  historicInn: {
    src: '/posters/historic-inn.jpg',
    alt: 'Snow-dusted historic timber inn glowing with warm golden windows and holiday garlands at twilight',
    label: 'Historic Inn Key Art',
    isNanoBanana: true,
  },
  townGazebo: {
    src: '/posters/town-gazebo.svg',
    alt: 'Snow-dusted wooden village gazebo strung with warm golden fairy lights beneath twilight pines',
    label: 'Town Gazebo Illustration',
  },
  holidayBakery: {
    src: '/posters/holiday-bakery.svg',
    alt: 'Warm glowing artisan holiday bakery storefront with striped cranberry awning in falling snow',
    label: 'Holiday Bakery Illustration',
  },
  snowedIn: {
    src: '/posters/snowed-in.svg',
    alt: 'Snowy mountain village road at dusk with glowing streetlamps and a vintage red pickup truck',
    label: 'Snowed-In Lane Illustration',
  },
  royalPalace: {
    src: '/posters/royal-palace.svg',
    alt: 'Fairytale alpine chateau with glowing arched windows perched above a candlelit village',
    label: 'Alpine Palace Illustration',
  },
  treeFarm: {
    src: '/posters/tree-farm.svg',
    alt: 'Rows of snow-dusted Douglas firs strung with Edison bulbs beside a glowing rustic cocoa barn',
    label: 'Evergreen Tree Farm Illustration',
  },
  springVineyard: {
    src: '/posters/spring-vineyard.svg',
    alt: 'Golden-hour hillside vineyard and stone tasting terrace draped in wisteria and warm champagne string lights',
    label: 'Hillside Vineyard Illustration',
  },
  springBotanical: {
    src: '/posters/spring-botanical.svg',
    alt: 'Sunlit glass Victorian botanical conservatory overflowing with blush peonies and glowing garden lanterns',
    label: 'Botanical Conservatory Illustration',
  },
  springFlowerShop: {
    src: '/posters/spring-flower-shop.svg',
    alt: 'Storybook village flower shop and patisserie storefront framed by climbing blush roses and a striped awning',
    label: 'Village Flower Atelier Illustration',
  },
  springEstateTent: {
    src: '/posters/spring-estate-tent.svg',
    alt: 'Candlelit grand white garden marquee tent on a blooming country estate lawn beneath twilight blossoms',
    label: 'Estate Garden Marquee Illustration',
  },
  springChapelGazebo: {
    src: '/posters/spring-chapel-gazebo.svg',
    alt: 'Whitewashed stone village chapel and blossom-draped garden gazebo glowing at spring twilight',
    label: 'Chapel & Blossom Gazebo Illustration',
  },
} satisfies Record<string, PosterAsset>;

function getMatchedSpringPoster(
  levers: MovieLevers,
  treatment?: MovieTreatment
): PosterAsset {
  const { crisis, protagonistArchetype, loveInterestArchetype } = levers;

  // 1. Direct Spring Wedding crisis matches
  switch (crisis) {
    case 'save-the-vineyard':
    case 'fake-plus-one':
      return POSTER_LIBRARY.springVineyard;
    case 'botanical-gala-threat':
    case 'royal-garden-nuptials':
      return POSTER_LIBRARY.springBotanical;
    case 'florist-walkout':
    case 'cake-disaster':
      return POSTER_LIBRARY.springFlowerShop;
    case 'double-booked-venue':
    case 'rainstorm-tent-crisis':
      return POSTER_LIBRARY.springEstateTent;
    case 'missing-wedding-rings':
    case 'runaway-bride-groom':
      return POSTER_LIBRARY.springChapelGazebo;
    default:
      break;
  }

  // 2. Spring Wedding archetype matches when crisis is random
  if (
    loveInterestArchetype === 'vineyard-vintner' ||
    loveInterestArchetype === 'artisan-cheesemaker' ||
    protagonistArchetype === 'destination-travel-writer'
  ) {
    return POSTER_LIBRARY.springVineyard;
  }

  if (
    loveInterestArchetype === 'botanical-gardener' ||
    loveInterestArchetype === 'incognito-aristocrat' ||
    protagonistArchetype === 'classical-cellist'
  ) {
    return POSTER_LIBRARY.springBotanical;
  }

  if (
    protagonistArchetype === 'runaway-florist' ||
    protagonistArchetype === 'pastry-tier-chef' ||
    protagonistArchetype === 'bridal-couture-designer'
  ) {
    return POSTER_LIBRARY.springFlowerShop;
  }

  if (
    protagonistArchetype === 'rival-wedding-planner' ||
    protagonistArchetype === 'estate-venue-heir' ||
    protagonistArchetype === 'bridal-magazine-editor' ||
    loveInterestArchetype === 'rival-planner' ||
    loveInterestArchetype === 'indie-bandleader'
  ) {
    return POSTER_LIBRARY.springEstateTent;
  }

  if (
    loveInterestArchetype === 'local-officiant-mayor' ||
    loveInterestArchetype === 'widowed-innkeeper' ||
    loveInterestArchetype === 'antique-restorer' ||
    loveInterestArchetype === 'childhood-best-man' ||
    protagonistArchetype === 'divorce-attorney' ||
    protagonistArchetype === 'wedding-photographer'
  ) {
    return POSTER_LIBRARY.springChapelGazebo;
  }

  // 3. Treatment title/logline keyword fallback for Spring Wedding
  if (treatment) {
    const haystack = `${treatment.title} ${treatment.logline}`.toLowerCase();
    if (
      /\b(vineyard|vintner|merlot|chardonnay|winery|cellar|tasting|cheese|terrace)\b/.test(
        haystack
      )
    ) {
      return POSTER_LIBRARY.springVineyard;
    }
    if (
      /\b(conservatory|botanical|greenhouse|orchid|peony|aristocrat|royal\s*garden|cello|camellia)\b/.test(
        haystack
      )
    ) {
      return POSTER_LIBRARY.springBotanical;
    }
    if (
      /\b(florist|bouquet|petal|flower\s*shop|cake|tier|buttercream|patisserie|couture|atelier|bridal\s*gown)\b/.test(
        haystack
      )
    ) {
      return POSTER_LIBRARY.springFlowerShop;
    }
    if (
      /\b(marquee|tent|rainstorm|double-booked|estate|reception|bandleader|planner|gala)\b/.test(
        haystack
      )
    ) {
      return POSTER_LIBRARY.springEstateTent;
    }
    if (
      /\b(chapel|gazebo|aisle|ring|vow|officiant|altar|inn|elopement|bell\s*tower)\b/.test(
        haystack
      )
    ) {
      return POSTER_LIBRARY.springChapelGazebo;
    }
  }

  // 4. Flagship Spring Wedding default
  return POSTER_LIBRARY.springVineyard;
}

/**
 * Matches the current story levers (and optional generated treatment) to the
 * best-fitting bespoke poster artwork for the active Season Pack.
 */
export function getMatchedPoster(
  levers: MovieLevers,
  treatment?: MovieTreatment
): PosterAsset {
  const activeSeasonId = treatment?.seasonPackId ?? levers.seasonPackId;
  if (activeSeasonId === 'spring-wedding') {
    return getMatchedSpringPoster(levers, treatment);
  }

  const { crisis, protagonistArchetype, loveInterestArchetype } = levers;

  // 1. Direct crisis matches take highest priority
  switch (crisis) {
    case 'save-the-inn':
    case 'save-the-bookshop':
    case 'fake-dating-holidays':
      return POSTER_LIBRARY.historicInn;
    case 'festival-disaster':
    case 'missing-heirloom':
      return POSTER_LIBRARY.townGazebo;
    case 'bakeoff-showdown':
      return POSTER_LIBRARY.holidayBakery;
    case 'snowed-in-deadline':
    case 'stranded-airport-roadtrip':
      return POSTER_LIBRARY.snowedIn;
    case 'royal-coronation':
      return POSTER_LIBRARY.royalPalace;
    case 'save-the-toy-factory':
      return POSTER_LIBRARY.treeFarm;
    default:
      break;
  }

  // 2. When crisis is random (or custom), match strong archetype signals
  if (
    loveInterestArchetype === 'incognito-prince' ||
    protagonistArchetype === 'pop-star-incognito'
  ) {
    return POSTER_LIBRARY.royalPalace;
  }

  if (
    protagonistArchetype === 'artisan-baker' ||
    loveInterestArchetype === 'childhood-rival' ||
    loveInterestArchetype === 'single-dad-chef'
  ) {
    return POSTER_LIBRARY.holidayBakery;
  }

  if (
    loveInterestArchetype === 'tree-farm-heir' ||
    loveInterestArchetype === 'widowed-woodworker' ||
    loveInterestArchetype === 'grumpy-veterinarian'
  ) {
    return POSTER_LIBRARY.treeFarm;
  }

  if (
    loveInterestArchetype === 'ski-patrol-medic' ||
    protagonistArchetype === 'cynical-doctor'
  ) {
    return POSTER_LIBRARY.snowedIn;
  }

  if (
    loveInterestArchetype === 'small-town-firefighter' ||
    loveInterestArchetype === 'christmas-historian' ||
    protagonistArchetype === 'museum-curator' ||
    protagonistArchetype === 'event-planner'
  ) {
    return POSTER_LIBRARY.townGazebo;
  }

  if (
    protagonistArchetype === 'heiress-skeptic' ||
    protagonistArchetype === 'romance-novelist' ||
    protagonistArchetype === 'big-city-lawyer' ||
    loveInterestArchetype === 'bookshop-owner'
  ) {
    return POSTER_LIBRARY.historicInn;
  }

  // 3. Secondary check against generated treatment title/logline when levers are random
  if (treatment) {
    const haystack = `${treatment.title} ${treatment.logline}`.toLowerCase();
    if (/\b(inn|lodge|bed\s*&\s*breakfast|b&b|manor|bookshop|books|novel)\b/.test(haystack)) {
      return POSTER_LIBRARY.historicInn;
    }
    if (/\b(prince|royal|crown|palace|chateau|duchess|coronation|pop\s*star|arena)\b/.test(haystack)) {
      return POSTER_LIBRARY.royalPalace;
    }
    if (/\b(bake|bakery|baker|gingerbread|kringle|frosting|cookie|pastry|oven|diner|chef|waffle)\b/.test(haystack)) {
      return POSTER_LIBRARY.holidayBakery;
    }
    if (/\b(tree\s*farm|douglas\s*fir|pine\s*farm|cocoa\s*barn|woodwork|sleigh|toy\s*workshop|wooden\s*toy)\b/.test(haystack)) {
      return POSTER_LIBRARY.treeFarm;
    }
    if (/\b(gazebo|jubilee|festival|gala|parade|town\s*square|star\s*topper|handbell|firefighter|toy\s*drive)\b/.test(haystack)) {
      return POSTER_LIBRARY.townGazebo;
    }
    if (/\b(snowed\s*in|blizzard|stranded|storm|pickup|road\s*trip|detour|ski\s*patrol|airport)\b/.test(haystack)) {
      return POSTER_LIBRARY.snowedIn;
    }
  }

  // 4. Default flagship key art
  return POSTER_LIBRARY.historicInn;
}

/**
 * Builds a rich painterly key-art prompt for optional live Nano Banana
 * (gemini-2.5-flash-image) poster generation, tailored to the active Season Pack.
 */
export function buildNanoBananaPosterPrompt(treatment: MovieTreatment): string {
  const lead = treatment.characters[0];
  const loveInterest = treatment.characters[1];
  const primaryScene = treatment.standoutScenes[0];

  const visualAnchors = [
    `Setting: ${treatment.townName} — "${treatment.townMotto}".`,
    primaryScene
      ? `Signature location inspiration: ${primaryScene.setting}.`
      : null,
    lead && loveInterest
      ? `Visual story cues: ${lead.signatureWardrobe} meets ${loveInterest.signatureWardrobe}.`
      : null,
    `Mood and premise: ${treatment.logline}`,
  ]
    .filter(Boolean)
    .join(' ');

  if (treatment.seasonPackId === 'spring-wedding') {
    return [
      'Painterly gouache and oil-illustration romantic spring wedding television movie poster background in 2:3 vertical composition.',
      'Golden-hour botanical vineyard and historic stone estate gardens, cascading blush peonies and lavender wisteria, warm champagne bistro string lights, drifting cherry-blossom petals, and lush sage-green cypresses.',
      visualAnchors,
      'Include deep dark botanical-forest vignette framing across the top third and bottom quarter so ivory and champagne-gold poster typography reads crisply over the artwork.',
      'Strictly NO text, NO title letters, NO logos, NO watermarks, and NO borders.',
    ].join(' ');
  }

  return [
    'Painterly gouache and oil-illustration holiday television movie poster background in 2:3 vertical composition.',
    'Cozy twilight pine-teal night sky, warm glowing amber candlelight windows, cranberry-red holiday ribbons and garlands, soft falling snow, and snow-dusted New England evergreens.',
    visualAnchors,
    'Include deep dark pine-night vignette framing across the top third and bottom quarter so white and gold poster typography reads crisply over the artwork.',
    'Strictly NO text, NO title letters, NO logos, NO watermarks, and NO borders.',
  ].join(' ');
}
