import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('@real-elite/cal-embed', () => ({ getCalApi: vi.fn() }));
vi.mock('next/link', () => ({
  default: ({ children, ...props }: { children: React.ReactNode; [key: string]: unknown }) => (
    <a {...props}>{children}</a>
  ),
}));

import ServiceAreaMap from './ServiceAreaMap';
import ServiceAreaFinder, { checkArea } from './ServiceAreaFinder';
import { SERVICE_AREA_MAP_REGIONS } from '@/data/service-area-map';
import { MAP_REGIONS, regionPageIsActive } from '@/lib/service-area-map-regions';

beforeEach(() => {
  process.env.NEXT_PUBLIC_BOOKING_URL = 'https://booking.example.com/real-elite/free-estimate-visit';
});

describe('ServiceAreaMap', () => {
  it('gives the highlighted county a visible champagne focus-visible ring that beats the active style', () => {
    const { container } = render(<ServiceAreaMap />);
    const css = container.querySelector('style')?.textContent ?? '';
    const slug = MAP_REGIONS[0].slug;
    expect(css).toContain(`[data-active="${slug}"] [data-region="${slug}"]:focus-visible path{`);
    expect(css).toMatch(/:focus-visible path\{[^}]*stroke:#D6B285/);
  });
  it('renders a focusable, labelled link for every served county', () => {
    render(<ServiceAreaMap />);
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(MAP_REGIONS.length);
    for (const a of links) {
      expect(a.getAttribute('href')).toMatch(/^\/service-areas\/[a-z-]+$/);
      expect(a.getAttribute('aria-label')).toMatch(/we serve this area/);
    }
    expect(screen.getByTestId('service-area-map').querySelector('title')).not.toBeNull();
  });
  it('has path data for every region and links only to active catalog pages', () => {
    expect(SERVICE_AREA_MAP_REGIONS.map((r) => r.slug).sort()).toEqual(MAP_REGIONS.map((r) => r.slug).sort());
    for (const r of SERVICE_AREA_MAP_REGIONS) expect(r.d.length).toBeGreaterThan(20);
    for (const r of MAP_REGIONS) expect(regionPageIsActive(r)).toBe(true);
  });
});

describe('checkArea', () => {
  it('classifies input', () => {
    expect(checkArea('')).toEqual({ kind: 'empty' });
    expect(checkArea('20175')).toEqual({ kind: 'served', region: 'loudoun-county-va' });
    expect(checkArea('Martinsburg')).toEqual({ kind: 'served', region: 'berkeley-county-wv' });
    expect(checkArea('99999')).toEqual({ kind: 'unknown' });
    expect(checkArea('20137')).toEqual({ kind: 'unknown' });
    expect(checkArea('Mount Airy, MD')).toEqual({ kind: 'town', pageSlug: 'mount-airy-md', label: 'Mount Airy', state: 'MD' });
    expect(checkArea('Woodbine')).toEqual({ kind: 'town', pageSlug: 'woodbine-md', label: 'Woodbine', state: 'MD' });
  });
});

describe('ServiceAreaFinder', () => {
  it('answers yes for a multi-county town, links its page, highlights no county', async () => {
    const { container } = render(<ServiceAreaFinder><div>map</div></ServiceAreaFinder>);
    await userEvent.type(screen.getByLabelText(/zip code or town/i), 'Woodbine, MD{enter}');
    expect(screen.getByText('Yes, we come to you.')).toBeTruthy();
    expect(screen.getByRole('link', { name: /see the woodbine page/i }).getAttribute('href')).toBe('/service-areas/woodbine-md');
    expect(container.querySelector('[data-active]')?.getAttribute('data-active')).toBe('');
  });
  it('says yes with a booking button for a served ZIP and highlights the county', async () => {
    const { container } = render(<ServiceAreaFinder><div>map</div></ServiceAreaFinder>);
    await userEvent.type(screen.getByLabelText(/zip code or town/i), '20175');
    await userEvent.click(screen.getByRole('button', { name: /check my area/i }));
    expect(screen.getByText('Yes, we come to you.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Book a free estimate visit' })).toBeTruthy();
    expect(container.querySelector('[data-active="loudoun-county-va"]')).not.toBeNull();
  });
  it('is friendly, never a hard no, for unknown ZIPs', async () => {
    render(<ServiceAreaFinder><div>map</div></ServiceAreaFinder>);
    await userEvent.type(screen.getByLabelText(/zip code or town/i), '99999');
    await userEvent.click(screen.getByRole('button', { name: /check my area/i }));
    expect(screen.getByText('Not sure yet.')).toBeTruthy();
    expect(screen.getByRole('link', { name: '(681) 534-5515' })).toBeTruthy();
    expect(screen.queryByText(/we don.t serve|not in our service area/i)).toBeNull();
  });
  it('falls back to the estimate form link when booking is not configured', async () => {
    delete process.env.NEXT_PUBLIC_BOOKING_URL;
    render(<ServiceAreaFinder><div>map</div></ServiceAreaFinder>);
    await userEvent.type(screen.getByLabelText(/zip code or town/i), 'Leesburg');
    await userEvent.click(screen.getByRole('button', { name: /check my area/i }));
    expect(screen.getByRole('link', { name: 'Book a free estimate visit' }).getAttribute('href')).toBe('/contact#estimate');
  });
});
