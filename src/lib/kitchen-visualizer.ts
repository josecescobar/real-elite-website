/**
 * Data and pure helpers for the kitchen visualizer (preview-only page).
 * The three looks are kits from the Real Elite materials library; the other
 * chips only show the idea. Nothing here is a price or a product promise.
 */

export type PartKey = 'lo' | 'up' | 'top' | 'bs' | 'hw' | 'fl' | 'wall';

export type Finish = {
  name: string;
  /** Swatch colour, also the flat fill in the drawing. */
  color: string;
  /** SVG fill for patterned surfaces (countertop, backsplash, floor). */
  paint?: string;
  /** 1 when the finish shows wood grain (cabinets). */
  grain?: 0 | 1;
  /** Part of the dated "Today" kitchen only; never offered as a chip. */
  dated?: true;
};

export type FinishSet = Record<string, Finish>;

const CABINETS: FinishSet = {
  white: { name: 'Satin white shaker', color: '#f2f1ec', grain: 0 },
  hickory: { name: 'Natural hickory', color: '#c99a66', grain: 1 },
  navy: { name: 'Ink blue', color: '#26395a', grain: 0 },
  sage: { name: 'Sage green', color: '#8fa088', grain: 0 },
  charcoal: { name: 'Charcoal', color: '#3b3e42', grain: 0 },
  oak: { name: 'Honey oak', color: '#c4843c', grain: 1, dated: true },
};

const COUNTERTOPS: FinishSet = {
  quartz: { name: 'White quartz', color: '#f3f2ee', paint: 'url(#kv-tq)' },
  calacatta: { name: 'Calacatta-look quartz', color: '#f6f5f2', paint: 'url(#kv-tc)' },
  laminate: { name: 'White laminate', color: '#ebeae5', paint: '#ebeae5' },
  butcher: { name: 'Butcher block', color: '#b98350', paint: 'url(#kv-tb)' },
  granite: { name: 'Black granite', color: '#26282c', paint: 'url(#kv-tg)' },
  almond: { name: 'Almond laminate', color: '#e3d6b6', paint: '#e3d6b6', dated: true },
};

const BACKSPLASHES: FinishSet = {
  subway: { name: 'Gloss white 3x6 subway', color: '#f7f7f5', paint: 'url(#kv-bs)' },
  zellige: { name: 'Oat zellige-look', color: '#e7dcc8', paint: 'url(#kv-bz)' },
  slab: { name: 'Calacatta-look tile', color: '#f4f2ee', paint: 'url(#kv-bc)' },
  paint: { name: 'Painted wall', color: '#d9d1c3', paint: 'var(--kv-wall)' },
  square: { name: '4x4 almond tile', color: '#e2d5b8', paint: 'url(#kv-bq)', dated: true },
};

const HARDWARE: FinishSet = {
  black: { name: 'Matte black', color: '#1c1c1e' },
  nickel: { name: 'Satin nickel', color: '#b8bcc0' },
  brass: { name: 'Brushed brass', color: '#b8904b' },
  knob: { name: 'Brass knobs', color: '#c9a24e', dated: true },
};

const FLOORS: FinishSet = {
  oak: { name: 'White oak LVP', color: '#c8a57a', paint: 'url(#kv-fp)' },
  walnut: { name: 'Dark walnut', color: '#5c3f2c', paint: 'url(#kv-fp)' },
  gray: { name: 'Gray porcelain 12x24', color: '#9d9c98', paint: 'url(#kv-ft)' },
  vinyl: { name: 'Sheet vinyl', color: '#d8ccb0', paint: 'url(#kv-ft)', dated: true },
};

const WALLS: FinishSet = {
  warm: { name: 'Warm white', color: '#efece4' },
  greige: { name: 'Greige', color: '#d9d1c3' },
  gray: { name: 'Soft gray', color: '#cfd4d6' },
  green: { name: 'Deep green', color: '#41544a' },
  beige: { name: 'Builder beige', color: '#e0cfae', dated: true },
};

export type PartGroup = { key: PartKey; label: string; finishes: FinishSet };

export const PART_GROUPS: readonly PartGroup[] = [
  { key: 'lo', label: 'Lower cabinets', finishes: CABINETS },
  { key: 'up', label: 'Upper cabinets', finishes: CABINETS },
  { key: 'top', label: 'Countertop', finishes: COUNTERTOPS },
  { key: 'bs', label: 'Backsplash', finishes: BACKSPLASHES },
  { key: 'hw', label: 'Hardware and faucet', finishes: HARDWARE },
  { key: 'fl', label: 'Floor', finishes: FLOORS },
  { key: 'wall', label: 'Wall paint', finishes: WALLS },
];

export type Selection = Record<PartKey, string>;

export type Look = {
  id: string;
  name: string;
  tier: 'Premium' | 'Mid-range';
  picks: Selection;
};

export const LOOKS: readonly Look[] = [
  {
    id: 'warm-wood-white-quartz',
    name: 'Warm wood + white quartz',
    tier: 'Premium',
    picks: { lo: 'hickory', up: 'hickory', top: 'quartz', bs: 'slab', hw: 'nickel', fl: 'oak', wall: 'warm' },
  },
  {
    id: 'white-shaker-black-hardware',
    name: 'White shaker + black hardware',
    tier: 'Mid-range',
    picks: { lo: 'white', up: 'white', top: 'laminate', bs: 'subway', hw: 'black', fl: 'oak', wall: 'warm' },
  },
  {
    id: 'two-tone-navy-white',
    name: 'Two-tone navy / white',
    tier: 'Mid-range',
    picks: { lo: 'navy', up: 'white', top: 'laminate', bs: 'zellige', hw: 'black', fl: 'oak', wall: 'warm' },
  },
];

/** The dated kitchen the "Today" toggle shows. */
export const BEFORE: Selection = {
  lo: 'oak', up: 'oak', top: 'almond', bs: 'square', hw: 'knob', fl: 'vinyl', wall: 'beige',
};

export const BEFORE_LABEL = 'Today: a typical dated kitchen';
export const BEFORE_SUB = 'Honey oak, almond laminate, 4x4 tile, sheet vinyl';

export function findLook(id: string): Look {
  return LOOKS.find((look) => look.id === id) ?? LOOKS[0];
}

export function finishOf(part: PartKey, id: string): Finish {
  const group = PART_GROUPS.find((g) => g.key === part)!;
  return group.finishes[id] ?? Object.values(group.finishes)[0];
}

/** Chips offered for a part: everything except the dated "Today" finishes. */
export function chipsFor(group: PartGroup): [string, Finish][] {
  return Object.entries(group.finishes).filter(([, finish]) => !finish.dated);
}

export function isCustomMix(look: Look, picks: Selection): boolean {
  return PART_GROUPS.some(({ key }) => picks[key] !== look.picks[key]);
}

export function lookTitle(look: Look, picks: Selection, showBefore: boolean): string {
  if (showBefore) return BEFORE_LABEL;
  return isCustomMix(look, picks) ? 'Your mix' : look.name;
}

export function lookSubtitle(look: Look, picks: Selection, showBefore: boolean): string {
  if (showBefore) return BEFORE_SUB;
  return isCustomMix(look, picks)
    ? `Started from ${look.name}`
    : `${look.tier} look from our materials library`;
}

/** Plain-text summary of the picks. No contact details, no prices. */
export function buildSummary(look: Look, picks: Selection): string {
  const header = `Kitchen look: ${
    isCustomMix(look, picks) ? `Custom mix, started from ${look.name}` : look.name
  }`;
  const lines = PART_GROUPS.map(({ key, label }) => `${label}: ${finishOf(key, picks[key]).name}`);
  return [header, ...lines].join('\n');
}

/** CSS custom properties that repaint the drawing for one selection. */
export function themeVars(picks: Selection): Record<string, string | number> {
  const lo = finishOf('lo', picks.lo);
  const up = finishOf('up', picks.up);
  const top = finishOf('top', picks.top);
  const bs = finishOf('bs', picks.bs);
  const hw = finishOf('hw', picks.hw);
  const fl = finishOf('fl', picks.fl);
  const wall = finishOf('wall', picks.wall);
  return {
    '--kv-lo': lo.color,
    '--kv-up': up.color,
    '--kv-gl': lo.grain ?? 0,
    '--kv-gu': up.grain ?? 0,
    '--kv-topp': top.paint ?? top.color,
    '--kv-topc': top.color,
    '--kv-wall': wall.color,
    '--kv-bsp': bs.paint ?? bs.color,
    '--kv-hwc': hw.color,
    '--kv-flc': fl.color,
    '--kv-flp': fl.paint ?? fl.color,
  };
}
