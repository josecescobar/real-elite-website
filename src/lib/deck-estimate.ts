/**
 * Deck planner choices. This module does not publish a price.
 * Homeowner-facing rates stay on the existing roof quote until deck rates
 * are confirmed. Do not add placeholder dollar amounts here.
 */

export type DeckMaterialSlug = 'pressure-treated' | 'composite' | 'premium' | 'other';

export type DeckMaterial = {
  slug: DeckMaterialSlug;
  label: string;
  blurb: string;
};

export const DECK_MATERIALS: DeckMaterial[] = [
  {
    slug: 'pressure-treated',
    label: 'Pressure-treated wood',
    blurb: 'Wood decking. It needs periodic sealing or staining.',
  },
  {
    slug: 'composite',
    label: 'Composite',
    blurb: 'Capped composite boards. No annual stain is required.',
  },
  {
    slug: 'premium',
    label: 'PVC',
    blurb: 'Cellular PVC boards, including lines used near shade and water.',
  },
  {
    slug: 'other',
    label: 'Not sure yet',
    blurb: 'Cedar, hardwood, or a larger outdoor-living build. We sort that out on the visit.',
  },
];

export function getDeckMaterial(slug: string): DeckMaterial | undefined {
  return DECK_MATERIALS.find((material) => material.slug === slug);
}

export const ELEVATION_OPTIONS = [
  { value: 'ground', label: 'Ground level', hint: 'Under 2 ft off the ground' },
  { value: 'raised', label: 'Raised', hint: '2–8 ft up, with a staircase' },
  { value: 'elevated', label: 'Elevated', hint: '8 ft or more, or off a second story' },
] as const;

export type ElevationValue = (typeof ELEVATION_OPTIONS)[number]['value'];

export const PRESET_SIZES: { w: number; l: number }[] = [
  { w: 10, l: 10 },
  { w: 10, l: 12 },
  { w: 12, l: 16 },
  { w: 16, l: 16 },
  { w: 16, l: 20 },
  { w: 20, l: 20 },
];

/** Reasonable bounds for a residential deck dimension, in feet. */
export const DECK_MIN_DIM = 4;
export const DECK_MAX_DIM = 80;
