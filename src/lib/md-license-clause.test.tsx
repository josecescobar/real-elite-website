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

describe('generic copy carries no WV/VA/PA-only license list', () => {
  // Numbered disclosures (CONTRACTOR_LICENSES.summary in footer, paving FAQ, about,
  // city trust points) are required license-number disclosures and are not matched.
  // Only the license pages themselves may use the short state-list wording.
  it('no page, component, data file or blog post states licenses as a WV/VA/PA-only list', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const ROOT = path.resolve(__dirname, '../..');
    const ALLOWED = [
      path.join('src', 'app', 'capability-statement'),
      path.join('src', 'app', 'warranty'),
      path.join('src', 'lib', 'claims.ts'),
    ];
    const BAD =
      /licensed(?: and insured| & insured| &amp; insured|,)? (?:in )?(?:WV|West Virginia),? (?:VA|Virginia),? (?:and |& |&amp; )?(?:PA|Pennsylvania)|insured and licensed in (?:WV|West Virginia)|Licensed WV · VA · PA|(?:WV|West Virginia), (?:VA|Virginia) and (?:PA|Pennsylvania) contractor licenses|WV &amp; PA licensed|WV & PA licensed/i;
    const hits: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, e.name);
        const rel = path.relative(ROOT, full);
        if (e.isDirectory()) walk(full);
        else if (
          /\.(ts|tsx|md|mdx)$/.test(e.name) &&
          !e.name.includes('.test.') &&
          !ALLOWED.some((a) => rel.startsWith(a)) &&
          BAD.test(fs.readFileSync(full, 'utf8'))
        )
          hits.push(rel);
      }
    };
    walk(path.join(ROOT, 'src'));
    walk(path.join(ROOT, 'content'));
    expect(hits).toEqual([]);
  });

  it('the guard pattern catches the known variants', () => {
    const BAD_SAMPLES = [
      'is licensed and insured in WV, VA and PA.',
      'licensed in West Virginia, Virginia and Pennsylvania',
      'Licensed & insured in WV, VA and PA.',
      "We're insured and licensed in West Virginia, Virginia and Pennsylvania",
      'Licensed WV · VA · PA',
      'Virginia Class A · WV &amp; PA licensed',
    ];
    const BAD =
      /licensed(?: and insured| & insured| &amp; insured|,)? (?:in )?(?:WV|West Virginia),? (?:VA|Virginia),? (?:and |& |&amp; )?(?:PA|Pennsylvania)|insured and licensed in (?:WV|West Virginia)|Licensed WV · VA · PA|(?:WV|West Virginia), (?:VA|Virginia) and (?:PA|Pennsylvania) contractor licenses|WV &amp; PA licensed|WV & PA licensed/i;
    for (const sample of BAD_SAMPLES) expect(BAD.test(sample), sample).toBe(true);
  });
});
