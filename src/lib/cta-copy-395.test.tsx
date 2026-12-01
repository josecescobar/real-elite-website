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

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('notFound');
  },
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
  trackEstimateStep: vi.fn(),
  trackLead: vi.fn(),
}));

afterEach(() => cleanup());

const TAGLINE = 'Family-run. One project lead, start to finish.';
/** Copy that gated the site visit or promised a response time. */
const GATING = /No in-home visit|review the fit|4-hour|\b\d+[- ]hour response/i;

/**
 * Wording that makes the first site visit conditional on fit, budget or
 * investment. The visit is free and offered to everyone; asking about rooms,
 * range and timing on the call is fine, conditioning the visit on them is not.
 */
const VISIT_GATING: RegExp[] = [
  /\bif it fits\b/i,
  /\bonly if it fits\b/i,
  /whether (?:it|the project) fits/i,
  /if the project fits/i,
  /whether a site visit/i,
  /design-build fit/i,
  // Offering something only "to qualified inquiries". The privacy policy's
  // "which marketing produces qualified inquiries" is not an offer and stays.
  /\b(?:to|for) qualified inquir(?:y|ies)/i,
  /before scheduling an in-home/i,
  /No in-home visit/i,
  /review the fit/i,
  /yes or no on fit/i,
  /(?:scope|range|timing|investment|budget)[^.]{0,40}\b(?:fit|line up)\b[^.]{0,40}\b(?:come out|visit|measure)/i,
  /(?:visit|come out|measure)[^.]{0,60}\b(?:if|when|once|until)\b[^.]{0,40}\b(?:fits?|budget (?:is|are) right|line up)/i,
  /\b\d+[- ]hour response|(reach out|call you|respond|get back to you|inspection)[^.]{0,40}within \d+ (business )?hours|call you inside it|call within your requested window|Inside the call window|inside your window|same-week (appointments|inspections)|usually same-week/i,
];

/** Sentences that say the first site visit is free, in any of the shipped wordings. */
const FREE_VISIT = /first site visit (?:is|are) free|free first site visit|first site visit are at no charge|first site visit free/i;

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
const flat = (text: string | null | undefined) => (text ?? '').replace(/\s+/g, ' ');

/** Every non-test source or content file under a directory. */
function sourceFiles(dir: string): string[] {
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
    for (const rel of [...sourceFiles('src'), ...sourceFiles('content')]) {
      const source = read(rel);
      expect(source, rel).not.toMatch(/estimate fee/i);
      const visible = withoutComments(source);
      expect(visible, rel).not.toMatch(/Design inspiration/i);
      expect(visible, rel).not.toMatch(/No in-home visit|review the fit|4-hour response/i);
      // Whitespace is collapsed so a phrase wrapped across JSX lines still matches.
      const prose = flat(visible);
      for (const pattern of VISIT_GATING) {
        expect(prose, `${rel} ${pattern}`).not.toMatch(pattern);
      }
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

describe('rendered pages welcome the free first site visit', () => {
  function expectWelcoming(text: string, label: string) {
    expect(text, label).toMatch(FREE_VISIT);
    for (const pattern of VISIT_GATING) {
      expect(text, `${label} ${pattern}`).not.toMatch(pattern);
    }
    expect(text, label).not.toMatch(/estimate fee/i);
  }

  it('/design-consultation: free visit, no fit gate, region-neutral head', async () => {
    const mod = await import('@/app/design-consultation/page');
    const { container } = render(<mod.default />);
    const text = flat(container.textContent);
    expectWelcoming(text, '/design-consultation');
    expect(text).toContain('First site visit free');
    expect(text).toContain('The free site visit');
    expect(text).not.toMatch(/Site visit only/i);

    const meta = JSON.stringify(mod.metadata);
    expect(meta).toMatch(/West Virginia, Virginia, Maryland (?:and|or) nearby Pennsylvania/);
    expect(meta).toMatch(/free first site visit/);
    expect(String(mod.metadata.title)).not.toMatch(/Loudoun/);
    expect(String(mod.metadata.description)).not.toMatch(/Loudoun/);
    for (const pattern of VISIT_GATING) expect(meta, String(pattern)).not.toMatch(pattern);
    // The hero no longer scopes the page to one county.
    expect(text).not.toContain('Design consultation · Loudoun County');
    expect(text).not.toContain('For Loudoun County projects');
  });

  it('the consultation form success message sets up the free visit', () => {
    const form = flat(read('src/components/consultation/LuxuryConsultationForm.tsx'));
    expect(form).toContain('set up your free first site visit.');
    expect(form).not.toMatch(/the right next step/);
  });

  it('/process: free visit, no fit gate', async () => {
    const { default: ProcessPage } = await import('@/app/process/page');
    const { container } = render(<ProcessPage />);
    expectWelcoming(flat(container.textContent), '/process');
  });

  it('/investment and the homepage closing CTA: free visit, no fit gate', async () => {
    const { default: InvestmentPage } = await import('@/app/investment/page');
    const investment = render(<InvestmentPage />);
    expectWelcoming(flat(investment.container.textContent), '/investment');
    investment.unmount();

    const { default: ConsultationCTA } = await import('@/components/home/ConsultationCTA');
    const cta = render(<ConsultationCTA />);
    expectWelcoming(flat(cta.container.textContent), 'ConsultationCTA');
  });

  it('a service+city page: free visit in the rail and the closing CTA, no gate', async () => {
    const { default: ComboPage } = await import('@/app/services/[service]/[city]/page');
    const { container } = render(
      await ComboPage({ params: Promise.resolve({ service: 'bathrooms', city: 'mclean-va' }) }),
    );
    const text = flat(container.textContent);
    expectWelcoming(text, '/services/bathrooms/mclean-va');
    expect(text).toContain('The first site visit is free.');
    expect(text).toContain('The call and the first site visit are free.');
    expect(text).toContain(TAGLINE);
    expect(text).toContain(`Call ${BUSINESS.phone}`);
  }, 60_000);
});
