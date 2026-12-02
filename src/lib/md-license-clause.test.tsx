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
