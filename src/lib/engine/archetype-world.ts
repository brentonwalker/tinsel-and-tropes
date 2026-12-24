/**
 * Maps each protagonist and love-interest archetype to coherent props,
 * old-life anchors, career pivots, and local hangouts so generated prose
 * never hands a Pop Star a "Q4 spreadsheet" or a Surgeon a "bakery apron".
 */

export interface ProtagonistWorld {
  prop: string;
  oldLife: string;
  pivot: string;
  jobShort: string;
}

export interface LoveInterestWorld {
  hangout: string;
  craftProp: string;
  jobShort: string;
}

const PROTAGONIST_WORLDS: Record<string, ProtagonistWorld> = {
  'city-exec': {
    prop: 'Q4 merger deck',
    oldLife: 'corner-office acquisition pipeline',
    pivot: 'leaves corporate mergers behind for small-town life',
    jobShort: 'city exec',
  },
  'artisan-baker': {
    prop: 'heirloom sourdough starter',
    oldLife: 'pressure-cooker city pastry kitchen',
    pivot: 'turns the town hearth into {{pPoss}} dream bakery',
    jobShort: 'artisan baker',
  },
  'undercover-journalist': {
    prop: 'snarky exposé draft',
    oldLife: 'Manhattan magazine deadline',
    pivot: 'scraps the cynical hit piece for an honest love story',
    jobShort: 'lifestyle journalist',
  },
  'event-planner': {
    prop: 'color-coded gala clipboard',
    oldLife: 'high-strung metropolitan event circuit',
    pivot: 'ditches rigid schedules for joyful small-town traditions',
    jobShort: 'gala planner',
  },
  'heiress-skeptic': {
    prop: 'real-estate closing folder',
    oldLife: 'minimalist city architecture firm',
    pivot: 'rips up the sale papers and keeps the family inn alive',
    jobShort: 'reluctant inn heir',
  },
  'big-city-lawyer': {
    prop: 'estate dissolution brief',
    oldLife: 'billable-hour law partnership',
    pivot: 'trades billable hours for a new chapter in town',
    jobShort: 'estate attorney',
  },
  'romance-novelist': {
    prop: 'overdue holiday manuscript',
    oldLife: 'writer’s-blocked city apartment',
    pivot: 'finishes {{pPoss}} best chapter yet by living it',
    jobShort: 'romance novelist',
  },
  'museum-curator': {
    prop: 'white-glove appraisal kit',
    oldLife: 'velvet-rope museum gallery',
    pivot: 'realizes the rarest heirloom is the life {{pSubj}} built here',
    jobShort: 'heirloom appraiser',
  },
  'pop-star-incognito': {
    prop: 'oversized sunglasses and burner phone',
    oldLife: 'nonstop stadium tour and paparazzi',
    pivot: 'chooses real harmony over tabloid headlines',
    jobShort: 'incognito pop star',
  },
  'cynical-doctor': {
    prop: 'buzzing hospital pager',
    oldLife: 'double-shift city ER schedule',
    pivot: 'finally slows down and joins the local clinic',
    jobShort: 'ER surgeon',
  },
};

const LOVE_INTEREST_WORLDS: Record<string, LoveInterestWorld> = {
  'widowed-woodworker': {
    hangout: 'cedar-scented woodshop',
    craftProp: 'hand-carved sleigh runner',
    jobShort: 'woodworker',
  },
  'tree-farm-heir': {
    hangout: 'snowy balsam ridge',
    craftProp: 'vintage red pickup',
    jobShort: 'tree farmer',
  },
  'incognito-prince': {
    hangout: 'fireside alpine lodge',
    craftProp: 'suspiciously royal signet ring',
    jobShort: 'incognito royal',
  },
  'grumpy-veterinarian': {
    hangout: 'lantern-lit barn clinic',
    craftProp: 'rescue puppy in a knit sweater',
    jobShort: 'town vet',
  },
  'childhood-rival': {
    hangout: 'rival cocoa counter across the square',
    craftProp: 'secret spiced-cider recipe',
    jobShort: 'hometown rival',
  },
  'small-town-firefighter': {
    hangout: 'tinsel-draped firehouse',
    craftProp: 'overflowing holiday toy crate',
    jobShort: 'firefighter',
  },
  'bookshop-owner': {
    hangout: 'candlelit corner bookshop',
    craftProp: 'first-edition winter anthology',
    jobShort: 'bookshop owner',
  },
  'ski-patrol-medic': {
    hangout: 'mountain patrol cabin',
    craftProp: 'insulated rescue thermos',
    jobShort: 'ski-patrol medic',
  },
  'single-dad-chef': {
    hangout: 'warm corner pie diner',
    craftProp: 'cast-iron cinnamon skillet',
    jobShort: 'diner chef',
  },
  'christmas-historian': {
    hangout: 'historic town archive',
    craftProp: '1890s brass handbell',
    jobShort: 'town historian',
  },
};

const DEFAULT_PROTAGONIST_WORLD: ProtagonistWorld = {
  prop: 'overpacked city calendar',
  oldLife: 'relentless metropolitan routine',
  pivot: 'chooses a warmer, slower life in town',
  jobShort: 'city visitor',
};

const DEFAULT_LOVE_INTEREST_WORLD: LoveInterestWorld = {
  hangout: 'snow-dusted town workshop',
  craftProp: 'steaming thermos of spiced cider',
  jobShort: 'local charm-factory',
};

export function getProtagonistWorld(archetypeId: string): ProtagonistWorld {
  return PROTAGONIST_WORLDS[archetypeId] ?? DEFAULT_PROTAGONIST_WORLD;
}

export function getLoveInterestWorld(archetypeId: string): LoveInterestWorld {
  return LOVE_INTEREST_WORLDS[archetypeId] ?? DEFAULT_LOVE_INTEREST_WORLD;
}
