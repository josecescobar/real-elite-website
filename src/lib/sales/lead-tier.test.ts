import { describe, it, expect, vi } from 'vitest';
import {
  budgetLowerBoundDollars,
  safeScoreWebLead,
  scoreWebLead,
  tierForScore,
  TIER_A_BUDGET_FLOOR,
  TIER_A_MIN_SCORE,
  TIER_B_BUDGET_FLOOR,
  TIER_B_MIN_SCORE,
} from './lead-tier';

describe('thresholds', () => {
  it('are 70 / 50 for score and $200K / $100K for budget floors', () => {
    expect(TIER_A_MIN_SCORE).toBe(70);
    expect(TIER_B_MIN_SCORE).toBe(50);
    expect(TIER_A_BUDGET_FLOOR).toBe(200_000);
    expect(TIER_B_BUDGET_FLOOR).toBe(100_000);
  });
  it('tierForScore flips exactly at 70 and 50', () => {
    expect(tierForScore(100)).toBe('A');
    expect(tierForScore(70)).toBe('A');
    expect(tierForScore(69)).toBe('B');
    expect(tierForScore(50)).toBe('B');
    expect(tierForScore(49)).toBe('C');
    expect(tierForScore(0)).toBe('C');
  });
});

describe('budgetLowerBoundDollars', () => {
  it('reads the lower bound of consultation and estimate labels', () => {
    expect(budgetLowerBoundDollars('$200K – $400K')).toBe(200_000);
    expect(budgetLowerBoundDollars('$100K – $200K')).toBe(100_000);
    expect(budgetLowerBoundDollars('$400K+')).toBe(400_000);
    expect(budgetLowerBoundDollars('$50k – $100k')).toBe(50_000);
    expect(budgetLowerBoundDollars('Under $50K')).toBe(0);
    expect(budgetLowerBoundDollars('Not sure yet')).toBeNull();
    expect(budgetLowerBoundDollars(undefined)).toBeNull();
  });
});

// Fixtures whose score is below 50 so only the budget floors can move them.
const LOW = { service: 'Handyman', zip: '20777', timeline: 'Just exploring' } as const;

describe('tiers by score alone', () => {
  it('A: score 85, nearby ZIP, small budget, soon', () => {
    const r = scoreWebLead({ service: 'Kitchen Remodeling', zip: '25401', budgetRange: '$25k – $50k', timeline: '1–3 months' });
    expect(r).toMatchObject({ tier: 'A', score: 85 });
  });
  it('B: score 61, no budget help', () => {
    const r = scoreWebLead({ service: 'Bathroom Remodeling', zip: '22205', budgetRange: '$25k – $50k', timeline: 'Just exploring' });
    expect(r).toMatchObject({ tier: 'B', score: 61 });
  });
  it('C: score 49 with a $50K-$100K budget (below both floors)', () => {
    const r = scoreWebLead({ ...LOW, budgetRange: '$50k – $100k' });
    expect(r).toMatchObject({ tier: 'C', score: 49 });
  });
});

describe('budget floors (score is 49 in every case)', () => {
  it('$200K+ in area lifts C to A', () => {
    expect(scoreWebLead({ ...LOW, budgetRange: '$200K – $400K' })).toMatchObject({ tier: 'A', score: 49 });
  });
  it('$100K-$200K in area lifts C to B, not A', () => {
    expect(scoreWebLead({ ...LOW, budgetRange: '$100K – $200K' })).toMatchObject({ tier: 'B', score: 49 });
  });
  it('the $100K floor never lowers an A', () => {
    expect(
      scoreWebLead({ service: 'Kitchen Remodeling', zip: '25401', budgetRange: '$100K – $200K', timeline: '1–3 months' }).tier
    ).toBe('A');
  });
  it('out of area, floors do not apply', () => {
    expect(scoreWebLead({ ...LOW, zip: '90210', budgetRange: '$400K+' }).tier).toBe('C');
    expect(scoreWebLead({ ...LOW, zip: '90210', budgetRange: '$100K – $200K' }).tier).toBe('C');
  });
});

describe('served-area geography comes from the site data', () => {
  it.each([
    ['20777', 'Highland MD (Howard)'],
    ['21104', 'Marriottsville MD (Howard)'],
    ['22205', 'Arlington VA'],
    ['17201', 'Chambersburg PA (Franklin)'],
  ])('a $200K kitchen in %s (%s) is A and not "outside usual area"', (zip) => {
    const r = scoreWebLead({ service: 'Kitchen Remodeling', zip, budgetRange: '$200K – $400K' });
    expect(r.tier).toBe('A');
    expect(r.reason).not.toMatch(/outside/);
  });
  it('a low-score $200K lead in each of those ZIPs is still A by the floor', () => {
    for (const zip of ['20777', '21104', '22205', '17201']) {
      const r = scoreWebLead({ ...LOW, zip, budgetRange: '$200K – $400K' });
      expect(r.score).toBeLessThan(50);
      expect(r.tier).toBe('A');
    }
  });
  it('a town name alone counts (Chambersburg, Arlington)', () => {
    expect(scoreWebLead({ ...LOW, zip: undefined, town: 'Chambersburg', budgetRange: '$400K+' }).tier).toBe('A');
    expect(scoreWebLead({ ...LOW, zip: undefined, town: 'Arlington', budgetRange: '$400K+' }).tier).toBe('A');
  });
});

describe('safeScoreWebLead', () => {
  it('returns null and logs one fixed string when the thrown value is hostile', async () => {
    vi.resetModules();
    const hostile = {
      get message(): string {
        throw new Error('getter exploded');
      },
    };
    vi.doMock('./score', () => ({
      scoreLead: () => {
        throw hostile;
      },
    }));
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const mod = await import('./lead-tier');
    expect(mod.safeScoreWebLead({ service: 'Kitchen', zip: '20777' })).toBeNull();
    expect(err.mock.calls).toEqual([['lead tier scoring failed']]);
    vi.doUnmock('./score');
    err.mockRestore();
  });
  it('returns a result normally', () => {
    expect(safeScoreWebLead({ service: 'Kitchen', zip: '20777', budgetRange: '$400K+' })?.tier).toBe('A');
  });
});

describe('geography credit is equal across served areas (below the budget floors)', () => {
  const ask = { service: 'Kitchen Remodeling', budgetRange: '$50k – $100k', timeline: 'As soon as possible' } as const;
  it('20777, 21104, 22205, 17201 and Ellicott City 21042 score identically; 90210 scores lower', () => {
    const scores = ['20777', '21104', '22205', '17201', '21042'].map((zip) => scoreWebLead({ ...ask, zip }).score);
    expect(new Set(scores).size).toBe(1);
    const far = scoreWebLead({ ...ask, zip: '90210' }).score;
    expect(far).toBeLessThan(scores[0]);
    expect(scores[0] - far).toBe(9); // adjacent: 8 geography + 1 travel
  });
  it('town-only Mount Airy and Woodbine MD count as served', () => {
    const served = scoreWebLead({ ...ask, zip: '21042' }).score;
    for (const town of ['Mount Airy', 'Woodbine', 'Mount Airy, MD', 'woodbine md']) {
      const r = scoreWebLead({ ...ask, zip: undefined, town });
      expect(r.score).toBe(served);
      expect(r.reason).not.toMatch(/outside/);
    }
    expect(scoreWebLead({ ...ask, zip: undefined, town: 'Beverly Hills' }).score).toBeLessThan(served);
  });
});
