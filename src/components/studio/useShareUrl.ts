'use client';

import { useMemo } from 'react';
import type { MovieLevers } from '@/lib/schemas';

/**
 * Builds a deterministic share URL encoding the active Season Pack, seed,
 * levers, and optional Family Cast overrides.
 */
export function useShareUrl(levers: MovieLevers, seed: string): string {
  return useMemo(() => {
    const params = new URLSearchParams();
    params.set('season', levers.seasonPackId);
    params.set('seed', seed);
    params.set('p', levers.protagonistArchetype);
    params.set('l', levers.loveInterestArchetype);
    params.set('c', levers.crisis);
    params.set('pg', levers.protagonistGender ?? 'female');
    params.set('lg', levers.loveInterestGender ?? 'male');
    params.set('hf', levers.hasFiance === false ? '0' : '1');
    params.set('he', levers.hasMeddlingElder === false ? '0' : '1');
    params.set('ct', levers.companionType ?? 'random');
    params.set('s', String(levers.satireLevel));
    params.set('f', String(levers.flannelDensity));
    params.set('m', String(levers.magicalRealism));
    params.set('a', String(levers.fianceAwfulness));
    if (levers.familyCast?.protagonistName) {
      params.set('fp', levers.familyCast.protagonistName);
    }
    if (levers.familyCast?.loveInterestName) {
      params.set('fl', levers.familyCast.loveInterestName);
    }
    if (levers.familyCast?.meddlingElderName) {
      params.set('fe', levers.familyCast.meddlingElderName);
    }
    if (levers.familyCast?.petOrKidName) {
      params.set('fk', levers.familyCast.petOrKidName);
    }
    if (levers.familyCast?.fianceName) {
      params.set('ff', levers.familyCast.fianceName);
    }
    if (typeof window !== 'undefined') {
      return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    }
    return `/?${params.toString()}`;
  }, [levers, seed]);
}
