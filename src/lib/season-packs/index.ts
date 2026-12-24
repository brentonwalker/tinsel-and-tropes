import type { MovieLevers, SeasonPackId } from '../schemas';
import { CHRISTMAS_PACK } from './christmas';
import type { SeasonPack } from './types';
import { UPCOMING_PACKS } from './upcoming';

export const SEASON_PACKS: Record<SeasonPackId, SeasonPack> = {
  christmas: CHRISTMAS_PACK,
  'autumn-harvest': UPCOMING_PACKS[0],
  'spring-wedding': UPCOMING_PACKS[1],
  'summer-coastal': UPCOMING_PACKS[2],
  'cozy-mystery': UPCOMING_PACKS[3],
};

export function getSeasonPack(id: SeasonPackId = 'christmas'): SeasonPack {
  const pack = SEASON_PACKS[id];
  if (!pack || !pack.available) {
    return CHRISTMAS_PACK;
  }
  return pack;
}

export function getAllSeasonPacks(): SeasonPack[] {
  return [CHRISTMAS_PACK, ...UPCOMING_PACKS];
}

export const DEFAULT_LEVERS: MovieLevers = {
  seasonPackId: 'christmas',
  protagonistArchetype: 'random',
  loveInterestArchetype: 'random',
  crisis: 'random',
  satireLevel: 2,
  flannelDensity: 3,
  magicalRealism: 2,
  fianceAwfulness: 3,
  protagonistGender: 'female',
  loveInterestGender: 'male',
  hasFiance: true,
  hasMeddlingElder: true,
  companionType: 'random',
};

export type { SeasonPack } from './types';
export * from './types';
