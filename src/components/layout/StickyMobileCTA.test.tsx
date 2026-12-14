import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import StickyMobileCTA from './StickyMobileCTA';
import { BUSINESS } from '@/lib/constants';
import { trackEvent } from '@/lib/analytics';

const pathname = vi.hoisted(() => ({ current: '/about' }));

vi.mock('next/navigation', () => ({ usePathname: () => pathname.current }));
vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }));

describe('StickyMobileCTA', () => {
  beforeEach(() => {
    vi.mocked(trackEvent).mockClear();
    pathname.current = '/about';
  });

  it('renders Call, Text and the primary action, all tagged sticky_mobile', () => {
    render(<StickyMobileCTA />);
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(3);

    const [call, text, primary] = links;
    expect(call).toHaveAttribute('href', `tel:${BUSINESS.phoneRaw}`);
    expect(call).toHaveAttribute('data-ga-location', 'sticky_mobile');
    expect(text.getAttribute('href')).toMatch(/^sms:/);
    expect(text).toHaveAttribute('data-ga-location', 'sticky_mobile');
    expect(primary).toHaveAttribute('href', '/contact#estimate');
  });

  it('fires the primary CTA event with the sticky_mobile location', async () => {
    render(<StickyMobileCTA />);
    await userEvent.click(screen.getByRole('link', { name: 'Free Estimate' }));
    expect(trackEvent).toHaveBeenCalledWith('estimate_cta_click', { location: 'sticky_mobile' });
  });

  it('gives the primary button a visible, offset focus ring', () => {
    render(<StickyMobileCTA />);
    const primary = screen.getByRole('link', { name: 'Free Estimate' });
    expect(primary).toHaveClass('focus-ring');
    expect(primary).not.toHaveClass('focus-visible:ring-brand-red');
  });
});

describe('space reserved for the sticky bar', () => {
  const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8');

  it('defines the bar height once as a custom property', () => {
    expect(css).toMatch(/--sticky-cta-h:\s*\d+px;/);
  });

  it('pads the body by that height below lg', () => {
    expect(css).toContain('padding-bottom: calc(var(--sticky-cta-h) + env(safe-area-inset-bottom));');
    expect(css).not.toContain('calc(72px + env(safe-area-inset-bottom))');
  });
});
