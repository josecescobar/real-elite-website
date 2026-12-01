import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import LuxuryConsultationRail from '@/components/services/LuxuryConsultationRail';
import { BUSINESS } from '@/lib/constants';

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

afterEach(() => cleanup());

const TAGLINE = 'Family-run. One project lead, start to finish.';
/** Copy that gated the site visit or promised a response time. */
const GATING = /No in-home visit|review the fit|4-hour|\b\d+[- ]hour response/i;

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), 'utf8');

/** Every non-test source file under src/. */
function sourceFiles(dir = 'src'): string[] {
  return fs.readdirSync(path.join(process.cwd(), dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return sourceFiles(rel);
    if (!/\.(ts|tsx|md|mdx|json)$/.test(entry.name)) return [];
    if (/\.test\.(ts|tsx)$/.test(entry.name)) return [];
    return [rel];
  });
}

/** Source with comments dropped, so a note about a retired label is not a hit. */
function withoutComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((line) => !/^\s*(\/\/|\*)/.test(line))
    .join('\n');
}

describe('luxury consultation rail', () => {
  it('welcomes the free first site visit and gates nothing', () => {
    const { container } = render(<LuxuryConsultationRail />);
    const text = container.textContent ?? '';
    expect(text).not.toMatch(GATING);
    expect(text).toContain('The first site visit is free.');
    expect(text).toContain(TAGLINE);
    expect(text).not.toMatch(/estimate fee/i);
  });

  it('gives the phone call a button of the same weight as the request button', () => {
    render(<LuxuryConsultationRail initialProjectType="bathroom" />);
    const request = screen.getByRole('link', { name: /Request a Call/ });
    const call = screen.getByRole('link', { name: `Call ${BUSINESS.phone}` });
    expect(request.getAttribute('href')).toBe('/design-consultation?type=bathroom');
    expect(call.getAttribute('href')).toBe(`tel:${BUSINESS.phoneRaw}`);
    expect(BUSINESS.phone).toBe('(681) 534-5515');
    for (const cls of ['w-full', 'px-6', 'py-3.5', 'rounded-md', 'font-bold', 'text-sm']) {
      expect(request.className, cls).toContain(cls);
      expect(call.className, cls).toContain(cls);
    }
    // A filled button, not a text link under a divider.
    expect(call.className).toMatch(/\bbg-white\b/);
  });
});

describe('service+city closing CTA', () => {
  it('says the first site visit is free instead of reviewing the fit', () => {
    const page = read('src/app/services/[service]/[city]/page.tsx');
    expect(page).not.toMatch(GATING);
    expect(page).not.toMatch(/before scheduling an in-home/i);
    expect(page).toContain('The call and the first site visit are free.');
    expect(read('src/components/services/CityPageTemplate.tsx')).not.toMatch(GATING);
  });
});

describe('site-wide copy rules', () => {
  it('uses the family-run tagline', () => {
    expect(BUSINESS.tagline).toBe(TAGLINE);
  });

  it('never publishes "estimate fee", gating copy or a "Design inspiration" label', () => {
    for (const rel of sourceFiles()) {
      const source = read(rel);
      expect(source, rel).not.toMatch(/estimate fee/i);
      const visible = withoutComments(source);
      expect(visible, rel).not.toMatch(/Design inspiration/i);
      expect(visible, rel).not.toMatch(/No in-home visit|review the fit|4-hour response/i);
    }
  });

  it('labels the /projects stock section as ideas, not Real Elite work', () => {
    const page = read('src/components/projects/ProjectsIndex.tsx');
    expect(page).toContain('title="Design ideas"');
    expect(page).toContain('not Real Elite project photographs');
  });

  it('heads the homepage project-type cards honestly', () => {
    const cards = read('src/components/home/SignatureServices.tsx');
    expect(cards).toContain('Projects we take on');
    expect(withoutComments(cards)).not.toMatch(/Signature projects|our work|recent work|we built|projects we.ve built/i);
    expect(read('public/index.md')).not.toContain('Signature projects.');
  });
});
