import type {
  LoveInterestWorld,
  ProtagonistWorld,
  SeasonPack,
} from '../season-packs/types';

export type { LoveInterestWorld, ProtagonistWorld };

/**
 * Pack-aware archetype world resolver.
 * Keeps protagonist props, old-life anchors, career pivots, and love-interest
 * hangouts coherent across every SeasonPack without any hardcoded seasonal text.
 */

const GENERIC_PROTAGONIST_WORLD: ProtagonistWorld = {
  prop: 'overpacked city calendar',
  oldLife: 'relentless metropolitan routine',
  pivot: 'chooses a warmer, slower life in town',
  jobShort: 'city visitor',
};

const GENERIC_LOVE_INTEREST_WORLD: LoveInterestWorld = {
  hangout: 'sunlit town workshop',
  craftProp: 'handcrafted local keepsake',
  jobShort: 'local fixture',
};

export function getProtagonistWorld(
  archetypeId: string,
  pack?: SeasonPack
): ProtagonistWorld {
  const worlds = pack?.archetypeWorlds;
  if (worlds) {
    return (
      worlds.protagonist[archetypeId] ??
      worlds.defaultProtagonist ??
      GENERIC_PROTAGONIST_WORLD
    );
  }
  return GENERIC_PROTAGONIST_WORLD;
}

export function getLoveInterestWorld(
  archetypeId: string,
  pack?: SeasonPack
): LoveInterestWorld {
  const worlds = pack?.archetypeWorlds;
  if (worlds) {
    return (
      worlds.loveInterest[archetypeId] ??
      worlds.defaultLoveInterest ??
      GENERIC_LOVE_INTEREST_WORLD
    );
  }
  return GENERIC_LOVE_INTEREST_WORLD;
}
