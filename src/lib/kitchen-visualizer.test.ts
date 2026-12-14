import { describe, expect, it } from 'vitest';
import {
  BEFORE,
  LOOKS,
  PART_GROUPS,
  buildSummary,
  chipsFor,
  isCustomMix,
  lookSubtitle,
  lookTitle,
  themeVars,
} from './kitchen-visualizer';

describe('kitchen visualizer data', () => {
  it('has the three approved looks', () => {
    expect(LOOKS.map((l) => [l.name, l.tier])).toEqual([
      ['Warm wood + white quartz', 'Premium'],
      ['White shaker + black hardware', 'Mid-range'],
      ['Two-tone navy / white', 'Mid-range'],
    ]);
  });

  it('every look and the Today kitchen reference real finishes', () => {
    for (const selection of [...LOOKS.map((l) => l.picks), BEFORE]) {
      for (const group of PART_GROUPS) {
        expect(group.finishes[selection[group.key]], `${group.key}:${selection[group.key]}`).toBeDefined();
      }
    }
  });

  it('never offers dated finishes as chips', () => {
    for (const group of PART_GROUPS) {
      for (const [, finish] of chipsFor(group)) expect(finish.dated).toBeUndefined();
    }
  });

  it('summary names the look and every part, with no prices', () => {
    const text = buildSummary(LOOKS[0], LOOKS[0].picks);
    expect(text.split('\n')).toHaveLength(8);
    expect(text).toContain('Kitchen look: Warm wood + white quartz');
    expect(text).toContain('Countertop: White quartz');
    expect(text).not.toMatch(/\$/);
  });

  it('summary flags a custom mix', () => {
    const mixed = { ...LOOKS[1].picks, top: 'granite' };
    expect(isCustomMix(LOOKS[1], mixed)).toBe(true);
    expect(buildSummary(LOOKS[1], mixed)).toContain(
      'Kitchen look: Custom mix, started from White shaker + black hardware',
    );
    expect(lookTitle(LOOKS[1], mixed, false)).toBe('Your mix');
    expect(lookSubtitle(LOOKS[1], mixed, false)).toBe('Started from White shaker + black hardware');
  });

  it('Today overrides the title and the theme', () => {
    expect(lookTitle(LOOKS[0], LOOKS[0].picks, true)).toMatch(/^Today/);
    expect(themeVars(BEFORE)['--kv-lo']).toBe('#c4843c');
    expect(themeVars(LOOKS[2].picks)['--kv-lo']).toBe('#26395a');
    expect(themeVars(LOOKS[2].picks)['--kv-up']).toBe('#f2f1ec');
  });
});
