import { CHRISTMAS_PACK } from './christmas';
import type { SeasonPack } from './types';

/**
 * v2 "Coming Soon" preview packs.
 * Setting `available: false` lets the Season Switcher render them as locked
 * previews with distinct palettes and teasers while sharing the exact SeasonPack
 * interface for effortless v2 activation.
 */
export const UPCOMING_PACKS: SeasonPack[] = [
  {
    ...CHRISTMAS_PACK,
    id: 'autumn-harvest',
    name: 'Fall into Flannel',
    subtitle: 'The Pumpkin Spice Pitch Studio',
    badgeText: 'A Harvest Heart Original',
    available: false,
    previewTeaser:
      'Apple-orchard feuds, flannel hayrides, and suspiciously competitive pie contests.',
    ambientEffect: 'leaves',
    theme: {
      '--bg-canvas': '#1C140F',
      '--bg-surface': '#291D15',
      '--bg-card': '#FBF5EC',
      '--text-primary': '#241C16',
      '--text-muted': '#6B5A4E',
      '--accent-primary': '#B85028',
      '--accent-secondary': '#4A5D3F',
      '--accent-gold': '#D49A3A',
      '--border-subtle': '#E6D6C3',
      '--card-glow': 'rgba(184, 80, 40, 0.24)',
    },
  },
  {
    ...CHRISTMAS_PACK,
    id: 'spring-wedding',
    name: 'Aisle & Alibi',
    subtitle: 'The Spring Fling Pitch Studio',
    badgeText: 'A Spring Fling Original',
    available: false,
    previewTeaser:
      'Destination vineyards, runaway florists, and rival wedding planners sharing one barn.',
    ambientEffect: 'petals',
    theme: {
      '--bg-canvas': '#1A171C',
      '--bg-surface': '#26202A',
      '--bg-card': '#FCF7F8',
      '--text-primary': '#262028',
      '--text-muted': '#6A5F6E',
      '--accent-primary': '#C96D85',
      '--accent-secondary': '#4E7A66',
      '--accent-gold': '#D4A857',
      '--border-subtle': '#EADCE1',
      '--card-glow': 'rgba(201, 109, 133, 0.22)',
    },
  },
  {
    ...CHRISTMAS_PACK,
    id: 'summer-coastal',
    name: 'Tide & Timber',
    subtitle: 'The Coastal Romance Pitch Studio',
    badgeText: 'A Summer Nights Original',
    available: false,
    previewTeaser:
      'Lighthouse restorations, clam-bake rivalries, and sailboat captains with secret pasts.',
    ambientEffect: 'fireflies',
    theme: {
      '--bg-canvas': '#0F1B24',
      '--bg-surface': '#162734',
      '--bg-card': '#F8F9FA',
      '--text-primary': '#1B2832',
      '--text-muted': '#576B78',
      '--accent-primary': '#1D6F8A',
      '--accent-secondary': '#D97B4A',
      '--accent-gold': '#D9B152',
      '--border-subtle': '#D8E3EA',
      '--card-glow': 'rgba(29, 111, 138, 0.24)',
    },
  },
  {
    ...CHRISTMAS_PACK,
    id: 'cozy-mystery',
    name: 'Scones & Suspects',
    subtitle: 'The Cozy Whodunit Pitch Studio',
    badgeText: 'A Cozy Whodunit Original',
    available: false,
    previewTeaser:
      'Amateur bookstore sleuths, poisoned prize scones, and charmingly exasperated sheriffs.',
    ambientEffect: 'none',
    theme: {
      '--bg-canvas': '#16131F',
      '--bg-surface': '#211C2E',
      '--bg-card': '#F8F6FB',
      '--text-primary': '#211D2B',
      '--text-muted': '#635C73',
      '--accent-primary': '#4A3B6B',
      '--accent-secondary': '#8C3B4A',
      '--accent-gold': '#C8A24A',
      '--border-subtle': '#DFDAE8',
      '--card-glow': 'rgba(74, 59, 107, 0.26)',
    },
  },
];
