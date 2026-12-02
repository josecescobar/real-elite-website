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
  it('no shared component or page outside the license pages lists only WV/VA/PA licenses', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    // License-number disclosures (footer, paving FAQ, about, city trust points) are required disclosures, not state lists.
    const ALLOWED = ['capability-statement', 'warranty', 'about', 'claims.ts', 'CityPageTemplate.tsx', 'service-city-content.ts', 'Footer.tsx', 'app/paving/page.tsx', '.test.'];
    const BAD = /licensed and insured in West Virginia, Virginia and Pennsylvania|Licensed WV · VA · PA|WV, VA and PA contractor licenses|WV &amp; PA licensed|CONTRACTOR_LICENSES\.summary/;
    const hits: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) walk(full);
        else if (/\.(ts|tsx)$/.test(e.name) && !ALLOWED.some((a) => full.includes(a)) && BAD.test(fs.readFileSync(full, 'utf8'))) hits.push(full);
      }
    };
    walk(path.resolve(__dirname, '..'));
    expect(hits).toEqual([]);
  });
});
