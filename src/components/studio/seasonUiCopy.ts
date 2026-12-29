import type { SeasonPackId } from '@/lib/schemas';
import { getSeasonPack } from '@/lib/season-packs';
import type { SeasonPack } from '@/lib/season-packs/types';

export interface ResolvedSeasonUiCopy {
  premiereRibbon: string;
  mixerHeading: string;
  ctaVariants: readonly string[];
  act2Subtitle: string;
  act3Subtitle: string;
  execTeamLabel: string;
  execSubtitle: string;
  bingoTitle: string;
  couchPassVoteLabel: string;
  couchGenreTag: string;
}

type SeasonPackWithOptionalUiCopy = SeasonPack & {
  ambientLabel?: string;
  uiCopy?: Partial<ResolvedSeasonUiCopy>;
};

const DEFAULT_CHRISTMAS_UI_COPY: ResolvedSeasonUiCopy = {
  premiereRibbon: 'PREMIERES DEC 24 • 8/7c',
  mixerHeading: 'Dial Your Holiday Formula',
  ctaVariants: [
    'Cue the Snowfall!',
    'Unleash the Flannel',
    'Pour the Cocoa & Pitch',
    'Summon the Gazebo',
    'Roll the Sleigh Bells',
    'Bake the Plot',
    'Cue the 78-Min Twist',
    'Greenlight This Miracle',
  ],
  act2Subtitle: 'Festival Prep & Flannel Conversion',
  act3Subtitle: 'Grand Gesture & Snowfall Kiss',
  execTeamLabel: 'Showrunner & Holiday Development Team',
  execSubtitle: 'VP of Seasonal Synergy & Cocoa Continuity',
  bingoTitle: 'Holiday Trope Bingo',
  couchPassVoteLabel: 'Needs More Cocoa',
  couchGenreTag: 'holiday two-hander',
};

const SEASON_SHORT_LABELS: Record<SeasonPackId, string> = {
  christmas: 'Christmas',
  'spring-wedding': 'Spring',
  'autumn-harvest': 'Autumn',
  'summer-coastal': 'Summer',
  'cozy-mystery': 'Mystery',
};

/**
 * Safely resolves pack-driven UI copy with Christmas defaults so components
 * remain resilient both before and after new SeasonPack fields are populated.
 */
export function resolveSeasonUiCopy(
  packOrId?: SeasonPack | SeasonPackId
): ResolvedSeasonUiCopy {
  const pack: SeasonPackWithOptionalUiCopy =
    typeof packOrId === 'string'
      ? getSeasonPack(packOrId)
      : (packOrId ?? getSeasonPack('christmas'));

  const ui = pack.uiCopy;
  const ctaVariants =
    Array.isArray(ui?.ctaVariants) && ui.ctaVariants.length > 0
      ? ui.ctaVariants
      : DEFAULT_CHRISTMAS_UI_COPY.ctaVariants;

  return {
    premiereRibbon:
      ui?.premiereRibbon?.trim() || DEFAULT_CHRISTMAS_UI_COPY.premiereRibbon,
    mixerHeading:
      ui?.mixerHeading?.trim() || DEFAULT_CHRISTMAS_UI_COPY.mixerHeading,
    ctaVariants,
    act2Subtitle:
      ui?.act2Subtitle?.trim() || DEFAULT_CHRISTMAS_UI_COPY.act2Subtitle,
    act3Subtitle:
      ui?.act3Subtitle?.trim() || DEFAULT_CHRISTMAS_UI_COPY.act3Subtitle,
    execTeamLabel:
      ui?.execTeamLabel?.trim() || DEFAULT_CHRISTMAS_UI_COPY.execTeamLabel,
    execSubtitle:
      ui?.execSubtitle?.trim() || DEFAULT_CHRISTMAS_UI_COPY.execSubtitle,
    bingoTitle: ui?.bingoTitle?.trim() || DEFAULT_CHRISTMAS_UI_COPY.bingoTitle,
    couchPassVoteLabel:
      ui?.couchPassVoteLabel?.trim() ||
      DEFAULT_CHRISTMAS_UI_COPY.couchPassVoteLabel,
    couchGenreTag:
      ui?.couchGenreTag?.trim() || DEFAULT_CHRISTMAS_UI_COPY.couchGenreTag,
  };
}

export function getSeasonShortLabel(packId?: SeasonPackId): string {
  if (!packId) return SEASON_SHORT_LABELS.christmas;
  return SEASON_SHORT_LABELS[packId] ?? getSeasonPack(packId).name;
}
