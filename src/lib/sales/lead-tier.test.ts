import { describe, it, expect } from 'vitest';
import { budgetLowerBoundDollars, scoreWebLead, tierForScore } from './lead-tier';

describe('tierForScore', () => {
  it('uses 70 and 50 as the A and B cut-offs', () => {
    expect(tierForScore(70)).toBe('A');
    expect(tierForScore(69)).toBe('B');
    expect(tierForScore(50)).toBe('B');
    expect(tierForScore(49)).toBe('C');
  });
});

describe('budgetLowerBoundDollars', () => {
  it('reads the lower bound of consultation and estimate labels', () => {
    expect(budgetLowerBoundDollars('$200K – $400K')).toBe(200_000);
    expect(budgetLowerBoundDollars('$400K+')).toBe(400_000);
    expect(budgetLowerBoundDollars('$50k – $100k')).toBe(50_000);
    expect(budgetLowerBoundDollars('Under $50K')).toBe(0);
    expect(budgetLowerBoundDollars('Not sure yet')).toBeNull();
    expect(budgetLowerBoundDollars(undefined)).toBeNull();
  });
});

describe('scoreWebLead', () => {
  it('A: $200K+ kitchen in Loudoun, asap', () => {
    const r = scoreWebLead({
      service: '[Luxury Consultation] Kitchen',
      zip: '20176',
      budgetRange: '$200K – $400K',
      timeline: 'As soon as possible',
    });
    expect(r.tier).toBe('A');
    expect(r.reason).toContain('ZIP 20176');
  });

  it('A: $200K+ in an adjacent (Montgomery) ZIP via the budget floor', () => {
    const r = scoreWebLead({
      service: 'Addition',
      zip: '20854',
      budgetRange: '$400K+',
      timeline: '12+ months',
    });
    expect(r.tier).toBe('A');
  });

  it('B: mid budget, nearby ZIP', () => {
    const r = scoreWebLead({
      service: 'Bathroom Remodeling',
      zip: '25401',
      budgetRange: '$50k – $100k',
      timeline: '1–3 months',
    });
    expect(['A', 'B']).toContain(r.tier);
    expect(r.tier).not.toBe('C');
  });

  it('C: small budget, no timeline pressure, far away', () => {
    const r = scoreWebLead({
      service: 'Handyman',
      zip: '90210',
      budgetRange: 'Under $10k',
      timeline: 'Just exploring',
    });
    expect(r.tier).toBe('C');
  });

  it('does not lift a large budget outside the service area', () => {
    const r = scoreWebLead({ service: 'Kitchen', zip: '90210', budgetRange: '$400K+' });
    expect(r.tier).not.toBe('A');
  });
});
