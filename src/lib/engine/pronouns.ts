import type { Rng } from './prng';

export type ResolvedGender = 'female' | 'male';
export type GenderPreference = 'female' | 'male' | 'random';

export interface Pronouns {
  /** Subject pronoun: "she" | "he" */
  subj: string;
  /** Object pronoun: "her" | "him" */
  obj: string;
  /** Possessive determiner: "her" | "his" */
  poss: string;
  /** Reflexive pronoun: "herself" | "himself" */
  refl: string;
  /** Capitalized subject pronoun: "She" | "He" */
  Subj: string;
  /** Capitalized possessive determiner: "Her" | "His" */
  Poss: string;
}

const FEMALE_PRONOUNS: Pronouns = {
  subj: 'she',
  obj: 'her',
  poss: 'her',
  refl: 'herself',
  Subj: 'She',
  Poss: 'Her',
};

const MALE_PRONOUNS: Pronouns = {
  subj: 'he',
  obj: 'him',
  poss: 'his',
  refl: 'himself',
  Subj: 'He',
  Poss: 'His',
};

export function getPronouns(gender: ResolvedGender): Pronouns {
  return gender === 'male' ? MALE_PRONOUNS : FEMALE_PRONOUNS;
}

export function resolveGender(
  pref: GenderPreference,
  rng: Rng
): ResolvedGender {
  if (pref === 'female' || pref === 'male') {
    return pref;
  }
  return rng() < 0.5 ? 'female' : 'male';
}

export function buildPronounTokens(
  protagonistGender: ResolvedGender,
  loveInterestGender: ResolvedGender,
  fianceGender: ResolvedGender = loveInterestGender
): Record<string, string> {
  const p = getPronouns(protagonistGender);
  const l = getPronouns(loveInterestGender);
  const f = getPronouns(fianceGender);

  return {
    pSubj: p.subj,
    pObj: p.obj,
    pPoss: p.poss,
    pRefl: p.refl,
    PSubj: p.Subj,
    PPoss: p.Poss,
    lSubj: l.subj,
    lObj: l.obj,
    lPoss: l.poss,
    lRefl: l.refl,
    LSubj: l.Subj,
    LPoss: l.Poss,
    fSubj: f.subj,
    fObj: f.obj,
    fPoss: f.poss,
    fRefl: f.refl,
    FSubj: f.Subj,
    FPoss: f.Poss,
  };
}

export function applyPronounTokens(
  text: string,
  tokens: Record<string, string>
): string {
  let result = text;
  for (const [key, value] of Object.entries(tokens)) {
    result = result.replaceAll(`{{${key}}}`, value);
  }
  return result;
}
