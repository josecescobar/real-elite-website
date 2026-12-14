import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import YourFirstVisitPage, { metadata } from './page';
import { FIRST_VISIT_FAQS, FIRST_VISIT_PATH } from '@/lib/first-visit';

const copy = () => document.body.textContent ?? '';

describe('/your-first-visit', () => {
  it('has metadata, one h1 and a free visit that is never charged for', () => {
    render(<YourFirstVisitPage />);
    expect(metadata.alternates?.canonical).toContain(FIRST_VISIT_PATH);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(copy()).toMatch(/never charge to come out and look/i);
    expect(copy()).toMatch(/About an hour/);
  });

  it('lists Maryland with the other states and follows the copy rules', () => {
    render(<YourFirstVisitPage />);
    expect(copy()).toMatch(/West Virginia, Virginia, Maryland and Pennsylvania/);
    expect(copy()).not.toMatch(/inspiration|Brambleton|\$\s?\d|licen[sc]/i);
  });

  it('emits FAQ schema that matches the visible questions', () => {
    const { container } = render(<YourFirstVisitPage />);
    const schemas = [...container.querySelectorAll('script[type="application/ld+json"]')].map((n) => JSON.parse(n.textContent ?? '{}'));
    const faq = schemas.find((s) => s['@type'] === 'FAQPage');
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(FIRST_VISIT_FAQS.map((q) => q.question));
    for (const item of FIRST_VISIT_FAQS) expect(copy()).toContain(item.answer);
  });
});
