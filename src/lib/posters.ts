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
} satisfies Record<string, PosterAsset>;

/**
 * Matches the current story levers (and optional generated treatment) to the
 * best-fitting bespoke holiday poster artwork.
 */
export function getMatchedPoster(
  levers: MovieLevers,
  treatment?: MovieTreatment
): PosterAsset {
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
 * (gemini-2.5-flash-image) poster generation.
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

  return [
    'Painterly gouache and oil-illustration holiday television movie poster background in 2:3 vertical composition.',
    'Cozy twilight pine-teal night sky, warm glowing amber candlelight windows, cranberry-red holiday ribbons and garlands, soft falling snow, and snow-dusted New England evergreens.',
    visualAnchors,
    'Include deep dark pine-night vignette framing across the top third and bottom quarter so white and gold poster typography reads crisply over the artwork.',
    'Strictly NO text, NO title letters, NO logos, NO watermarks, and NO borders.',
  ].join(' ');
}
