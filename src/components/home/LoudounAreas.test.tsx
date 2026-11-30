import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import LoudounAreas from './LoudounAreas';
import { ALL_SERVICE_AREAS } from '@/lib/constants';

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const areaHrefs = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('a'))
    .map((a) => a.getAttribute('href') ?? '')
    .filter((href) => /^\/service-areas\/[^/]+$/.test(href));

describe('LoudounAreas', () => {
  it('links the county hubs outside Loudoun from the homepage', () => {
    const hrefs = areaHrefs(render(<LoudounAreas />).container);
    for (const slug of [
      'fairfax-county-va',
      'arlington-va',
      'prince-william-county-va',
      'warrenton-va',
      'montgomery-county-md',
      'howard-county-md',
      'frederick-md',
      'hagerstown-md',
      'chambersburg-pa',
    ]) {
      expect(hrefs, slug).toContain(`/service-areas/${slug}`);
    }
  });

  it('only links service areas that have a live page', () => {
    const active = new Set(ALL_SERVICE_AREAS.map((a) => a.slug));
    for (const href of areaHrefs(render(<LoudounAreas />).container)) {
      expect(active.has(href.replace('/service-areas/', '')), href).toBe(true);
    }
  });
});
