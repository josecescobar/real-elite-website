import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import DeferredAnalytics from './DeferredAnalytics';

const pathState = vi.hoisted(() => ({ pathname: '/' }));

vi.mock('next/navigation', () => ({
  usePathname: () => pathState.pathname,
}));

afterEach(() => {
  pathState.pathname = '/';
  document.head.querySelectorAll('script').forEach((node) => node.remove());
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('DeferredAnalytics', () => {
  it('does not inject gtag or Clarity until idle or interaction', () => {
    render(<DeferredAnalytics gaId="G-W9QH965H3Y" clarityId="y6j2ghobe7" />);

    expect(
      document.querySelector('script[src*="googletagmanager.com/gtag/js"]')
    ).toBeNull();
    expect(document.querySelector('script[src*="clarity.ms/tag"]')).toBeNull();
  });

  it('loads both tags on the first user interaction', async () => {
    render(<DeferredAnalytics gaId="G-W9QH965H3Y" clarityId="y6j2ghobe7" />);

    window.dispatchEvent(new Event('pointerdown'));

    await waitFor(() => {
      expect(
        document.querySelector('script[src="https://www.googletagmanager.com/gtag/js?id=G-W9QH965H3Y"]')
      ).toBeTruthy();
      expect(
        document.querySelector('script[src="https://www.clarity.ms/tag/y6j2ghobe7"]')
      ).toBeTruthy();
    });

    expect(typeof window.gtag).toBe('function');
  });

  it('is a no-op when no measurement IDs are provided', () => {
    render(<DeferredAnalytics />);
    window.dispatchEvent(new Event('pointerdown'));
    expect(document.querySelectorAll('script[src]')).toHaveLength(0);
  });

  it('does not load GA4, Clarity, or GTM on internal tool paths', async () => {
    for (const pathname of ['/sales', '/review-request', '/sales/', '/review-request/']) {
      document.head.querySelectorAll('script').forEach((node) => node.remove());
      document.body.innerHTML = '';
      pathState.pathname = pathname;
      const view = render(
        <DeferredAnalytics gaId="G-W9QH965H3Y" clarityId="y6j2ghobe7" gtmId="GTM-TEST" />
      );
      window.dispatchEvent(new Event('pointerdown'));
      await waitFor(() => {
        expect(document.querySelector('script[src*="googletagmanager.com"]')).toBeNull();
      });
      expect(document.querySelector('script[src*="clarity.ms"]')).toBeNull();
      expect(view.container.innerHTML).not.toMatch(/googletagmanager|clarity\.ms/);
      view.unmount();
    }
  });

  it('still loads GA4 and the GTM noscript frame on public pages', async () => {
    pathState.pathname = '/kitchens';
    const { container } = render(
      <DeferredAnalytics gaId="G-W9QH965H3Y" clarityId="y6j2ghobe7" gtmId="GTM-TEST" />
    );
    expect(container.innerHTML).toContain(
      'https://www.googletagmanager.com/ns.html?id=GTM-TEST'
    );
    window.dispatchEvent(new Event('pointerdown'));
    await waitFor(() => {
      expect(
        document.querySelector('script[src="https://www.googletagmanager.com/gtag/js?id=G-W9QH965H3Y"]')
      ).toBeTruthy();
    });
  });
});
