import { readFileSync } from 'node:fs';
// @ts-expect-error The repository does not include @types/react-dom.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import DesignConsultationPage, { metadata } from './page';

// The interactive form is the client boundary. The shell must render without it.
vi.mock('./LuxuryConsultationFormClient', () => ({ default: () => null }));

describe('design consultation server shell', () => {
  it('keeps the page a server component with the form isolated behind Suspense', () => {
    const source = readFileSync(`${process.cwd()}/src/app/design-consultation/page.tsx`, 'utf8');
    expect(source).not.toMatch(/^["']use client["']/);
    expect(source).toContain('<LuxuryConsultationFormClient />');
    expect(source).toContain('<Suspense');
  });

  it('renders headings, introduction, trust points and FAQ in server HTML', () => {
    const html = renderToStaticMarkup(<DesignConsultationPage />);
    expect(html).toContain('Tell us about the house.');
    expect(html).toContain('We start with a short call');
    expect(html).toContain('First site visit free');
    expect(html).toContain('Project lead, not a salesperson');
    expect(html).toContain('Is the consultation free?');
    expect(html).toContain('The call and the first site visit are at no charge.');
    expect(html).toContain('How do HOA and permit reviews affect the timeline?');
    expect(html).toContain('West Virginia · Virginia · Maryland · Nearby Pennsylvania');
    expect(html).not.toContain('Loudoun County first');
    expect(metadata.description).toContain('Pennsylvania');
  });
});
