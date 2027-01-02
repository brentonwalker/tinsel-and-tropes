import type { MovieLevers } from '@/lib/schemas';
import { getSeasonPack } from '@/lib/season-packs';
import type { SeasonPack, SliderNuanceGroup } from '@/lib/season-packs/types';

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

function resolveGroupNuance(
  group: SliderNuanceGroup | undefined,
  activeIds: string[],
  value: number,
  fallback: { label: string; leftLabel: string; rightLabel: string },
  defaultTierIndex: number
): TropeSliderNuance {
  if (!group) {
    return {
      label: fallback.label,
      leftLabel: fallback.leftLabel,
      rightLabel: fallback.rightLabel,
      valueLabel: String(value),
      effectHint: `Calibrates ${fallback.label.toLowerCase()} across the treatment.`,
    };
  }

  const matched = group.rules.find((rule) =>
    rule.matchIds.some((id) => activeIds.includes(id))
  );
  const spec = matched ?? group.defaultNuance;

  return {
    label: spec.label,
    leftLabel: spec.leftLabel,
    rightLabel: spec.rightLabel,
    valueLabel: spec.tiers[value] ?? String(value),
    effectHint:
      spec.hints[value] ??
      spec.hints[defaultTierIndex] ??
      Object.values(spec.hints)[0] ??
      '',
  };
}

/**
 * Computes trope-reactive slider labels, endpoints, tier badges, and 1-line
 * effect hints from the active SeasonPack's `seedTables.nuanceMap`.
 * 100% pack-agnostic — zero hardcoded seasonal copy.
 */
export function getTropeSliderNuance(
  levers: MovieLevers,
  pack?: SeasonPack
): AllTropeSliderNuances {
  const activePack = pack ?? getSeasonPack(levers.seasonPackId);
  const nuanceMap = activePack.seedTables.nuanceMap;
  const defaults = activePack.uiCopy.sliderDefaults;
  const activeIds = [
    levers.protagonistArchetype,
    levers.loveInterestArchetype,
    levers.crisis,
  ];

  return {
    flannel: resolveGroupNuance(
      nuanceMap?.flannel,
      activeIds,
      levers.flannelDensity,
      defaults.flannel,
      3
    ),
    magic: resolveGroupNuance(
      nuanceMap?.magic,
      activeIds,
      levers.magicalRealism,
      defaults.magic,
      2
    ),
    fiance: resolveGroupNuance(
      nuanceMap?.fiance,
      activeIds,
      levers.fianceAwfulness,
      defaults.fiance,
      3
    ),
  };
}
