import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { ALL_SERVICE_AREAS, CITY_DATA } from '@/lib/constants';
import CityPageTemplate from '@/components/services/CityPageTemplate';

vi.mock('next/link', () => ({
  default: ({ children, ...props }: { children: React.ReactNode; [k: string]: unknown }) => (
    <a {...props}>{children}</a>
  ),
}));

vi.mock('next/image', () => ({
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
  notFound: vi.fn(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

const STATE_LIST = 'licensed and insured in West Virginia, Virginia and Pennsylvania';

const MD_PAGES = ALL_SERVICE_AREAS.filter((a) => a.state === 'MD' && CITY_DATA[a.slug]).map((a) => a.slug);

describe('Maryland pages carry no license-state caveat', () => {
  it('covers the Maryland pages, including Highland and Dayton', () => {
    expect(MD_PAGES).toEqual(expect.arrayContaining(['highland-md', 'dayton-md', 'frederick-md']));
  });

  it.each(MD_PAGES)('%s does not list WV/VA/PA while leaving Maryland out', (slug) => {
    const city = ALL_SERVICE_AREAS.find((a) => a.slug === slug)!;
    const { container } = render(<CityPageTemplate city={city} data={CITY_DATA[slug]} />);
    const text = container.textContent ?? '';
    expect(text).toContain('We are headquartered in Martinsburg, WV.');
    expect(text).not.toContain(STATE_LIST);
  });

  it('names the four-state service area (Maryland included) on non-Maryland pages, with no license-state list', () => {
    const slug = 'martinsburg-wv';
    const city = ALL_SERVICE_AREAS.find((a) => a.slug === slug);
    expect(city).toBeTruthy();
    const { container } = render(<CityPageTemplate city={city!} data={CITY_DATA[slug]} />);
    const text = container.textContent ?? '';
    expect(text).toContain('serve West Virginia, Virginia, Maryland and Pennsylvania');
    expect(text).not.toContain(STATE_LIST);
  });
});

/**
 * A sentence is a WV/VA/PA-only license list when it talks about licensing,
 * names West Virginia, Virginia and Pennsylvania, and leaves Maryland out.
 * Exempt: the full numbered disclosure (all three license numbers in one
 * sentence, i.e. CONTRACTOR_LICENSES.summary or its spelled-out copies), and
 * the license pages themselves (capability statement, warranty, claims.ts).
 */
const FULL_DISCLOSURE = (s: string) => /WV062432/.test(s) && /2705198604/.test(s) && /PA225060/.test(s);
function isThreeStateLicenseList(sentence: string): boolean {
  if (FULL_DISCLOSURE(sentence)) return false;
  if (!/licen[cs]/i.test(sentence)) return false;
  if (/\b(MD|Maryland)\b/.test(sentence)) return false;
  const wv = /\b(WV|West Virginia)\b/.test(sentence);
  const va = /\b(VA|Virginia)\b/.test(sentence.replace(/West Virginia/g, ''));
  const pa = /\b(PA|Pennsylvania)\b/.test(sentence);
  return wv && va && pa;
}
const sentences = (text: string) => text.split(/\n|(?<=[.!?])\s+/);
const textHasList = (text: string) => sentences(text).some(isThreeStateLicenseList);

describe('generic copy carries no WV/VA/PA-only license list', () => {
  it('flags the known bad variants and allows the approved exceptions', () => {
    const bad = [
      'Real Elite Contracting is licensed and insured in WV, VA and PA.',
      'Family-run, licensed in West Virginia, Virginia and Pennsylvania, and we pull permits.',
      'Licensed WV · VA · PA',
      'Virginia Class A · WV &amp; PA licensed',
      'Real Elite Contracting is an insured contractor, licensed in West Virginia (WV062432), Virginia and Pennsylvania.',
      "you're hiring an insured contractor that holds West Virginia Contractor License WV062432, plus Virginia and Pennsylvania licenses.",
      'Insured, and licensed in Virginia (Class A Contractor 2705198604, HIC), West Virginia and Pennsylvania, with full HOA submission handling.',
      'WV, VA and PA contractor licenses; request insurance documentation.',
    ];
    const ok = [
      'We are insured and licensed in West Virginia (WV062432).',
      'WV Contractor License WV062432 · Virginia Class A Contractor 2705198604 (HIC) · Pennsylvania Home Improvement Contractor PA225060',
      'Family-run and insured, serving West Virginia, Virginia, Maryland and Pennsylvania.',
      'Insured, licensed in Virginia (Class A Contractor 2705198604, HIC), and serving West Virginia, Virginia, Maryland and Pennsylvania, with full HOA submission handling.',
    ];
    // Run every sample through the same splitter the repository scan uses.
    for (const s of bad) expect(textHasList(`Intro sentence. ${s} Closing sentence.`), s).toBe(true);
    for (const s of ok) expect(textHasList(`Intro sentence. ${s} Closing sentence.`), s).toBe(false);
  });

  it('no page, component, data file or blog post carries one', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const ROOT = path.resolve(__dirname, '../..');
    const ALLOWED = [
      path.join('src', 'app', 'capability-statement'),
      path.join('src', 'app', 'warranty'),
      path.join('src', 'lib', 'claims.ts'),
    ];
    const hits: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, e.name);
        const rel = path.relative(ROOT, full);
        if (e.isDirectory()) walk(full);
        else if (/\.(ts|tsx|md|mdx)$/.test(e.name) && !e.name.includes('.test.') && !ALLOWED.some((a) => rel.startsWith(a))) {
          for (const s of sentences(fs.readFileSync(full, 'utf8'))) if (isThreeStateLicenseList(s)) hits.push(`${rel}: ${s.trim().slice(0, 120)}`);
        }
      }
    };
    walk(path.join(ROOT, 'src'));
    walk(path.join(ROOT, 'content'));
    expect(hits).toEqual([]);
  });
});
