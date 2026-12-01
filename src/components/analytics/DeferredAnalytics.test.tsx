import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { trackEvent } from '@/lib/analytics';
import DeferredAnalytics from './DeferredAnalytics';

const nav = vi.hoisted(() => ({ pathname: null as string | null }));
vi.mock('next/navigation', () => ({ usePathname: () => nav.pathname }));

/** dataLayer entries are `arguments` objects; reduce each to its name. */
function queuedNames(): unknown[] {
  return (window.dataLayer ?? []).map((entry) => {
    const args = Array.from(entry as ArrayLike<unknown>);
    return args[0] === 'event' ? args[1] : args[0];
  });
}

function resetGaGlobals() {
  const w = window as unknown as Record<string, unknown>;
  for (const key of ['gtag', 'dataLayer', '__reaGtagConfigured', '__reaPendingGaEvents', 'google_tag_manager']) {
    delete w[key];
  }
}

afterEach(() => {
  resetGaGlobals();
  window.history.replaceState(null, '', '/');
  nav.pathname = null;
  document.head.querySelectorAll('script').forEach((node) => node.remove());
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

  it.each(['/sales', '/review-request'])('never loads GA4 or Clarity on %s (audit M1)', async (path) => {
    vi.useFakeTimers();
    try {
      nav.pathname = path;
      delete (window as { gtag?: unknown }).gtag;
      render(<DeferredAnalytics gaId="G-W9QH965H3Y" clarityId="y6j2ghobe7" />);
      window.dispatchEvent(new Event('pointerdown'));
      vi.advanceTimersByTime(10_000);
      expect(document.querySelectorAll('script[src]')).toHaveLength(0);
      expect(window.gtag).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });

  it('still loads on marketing pages', async () => {
    nav.pathname = '/services';
    render(<DeferredAnalytics gaId="G-W9QH965H3Y" clarityId="y6j2ghobe7" />);
    window.dispatchEvent(new Event('pointerdown'));
    await waitFor(() => {
      expect(document.querySelector('script[src*="clarity.ms/tag"]')).toBeTruthy();
    });
  });

  describe('events before gtag.js has loaded are queued, not dropped', () => {
    const GTAG_SCRIPT = 'script[src*="googletagmanager.com/gtag/js"]';

    it('queues config and the landing page_view at mount, before any download', () => {
      nav.pathname = '/';
      render(<DeferredAnalytics gaId="G-W9QH965H3Y" />);

      expect(document.querySelector(GTAG_SCRIPT)).toBeNull();
      expect(queuedNames()).toEqual(['js', 'config', 'page_view']);
    });

    it('records a phone tap made in the first seconds with no earlier interaction', () => {
      vi.useFakeTimers();
      try {
        nav.pathname = '/';
        render(<DeferredAnalytics gaId="G-W9QH965H3Y" />);
        vi.advanceTimersByTime(1500); // well inside the 6 s fallback window
        expect(document.querySelector(GTAG_SCRIPT)).toBeNull();

        // A tap is pointerdown (starts the download) then click (the event).
        window.dispatchEvent(new Event('pointerdown'));
        trackEvent('phone_click', { location: 'sticky_mobile' });

        expect(document.querySelector(GTAG_SCRIPT)).toBeTruthy();
        // The library has not run: the event is sitting on the dataLayer,
        // behind config, for gtag.js to send when it arrives.
        expect(queuedNames()).toEqual(['js', 'config', 'page_view', 'phone_click']);
        const tap = Array.from(window.dataLayer!.at(-1) as ArrayLike<unknown>);
        expect(tap[2]).toEqual({ page_path: '/', location: 'sticky_mobile' });
      } finally {
        vi.useRealTimers();
      }
    });

    it('sends events fired before the component mounted, after config', () => {
      nav.pathname = '/';
      trackEvent('estimate_step_view', { step: 1, form: 'estimate' });
      expect(window.dataLayer).toBeUndefined();

      render(<DeferredAnalytics gaId="G-W9QH965H3Y" />);
      expect(queuedNames()).toEqual(['js', 'config', 'page_view', 'estimate_step_view']);
    });

    it('still downloads gtag.js after 6 s when the visitor never interacts', () => {
      vi.useFakeTimers();
      try {
        nav.pathname = '/';
        render(<DeferredAnalytics gaId="G-W9QH965H3Y" />);
        vi.advanceTimersByTime(5999);
        expect(document.querySelector(GTAG_SCRIPT)).toBeNull();
        vi.advanceTimersByTime(1);
        expect(document.querySelector(GTAG_SCRIPT)).toBeTruthy();
      } finally {
        vi.useRealTimers();
      }
    });

    it('sends a page_view for a client navigation that beats gtag.js', () => {
      nav.pathname = '/';
      const view = render(<DeferredAnalytics gaId="G-W9QH965H3Y" />);
      const landing = window.location.href;

      window.history.pushState(null, '', '/about');
      nav.pathname = '/about';
      view.rerender(<DeferredAnalytics gaId="G-W9QH965H3Y" />);

      expect(queuedNames()).toEqual(['js', 'config', 'page_view', 'page_view']);
      const second = Array.from(window.dataLayer!.at(-1) as ArrayLike<unknown>)[2];
      expect(second).toMatchObject({
        page_location: new URL('/about', landing).href,
        page_referrer: landing,
      });
    });

    it('leaves later navigations to gtag.js once it is running', () => {
      nav.pathname = '/';
      const view = render(<DeferredAnalytics gaId="G-W9QH965H3Y" />);
      (window as unknown as Record<string, unknown>).google_tag_manager = {};

      window.history.pushState(null, '', '/about');
      nav.pathname = '/about';
      view.rerender(<DeferredAnalytics gaId="G-W9QH965H3Y" />);

      expect(queuedNames()).toEqual(['js', 'config', 'page_view']);
    });
  });
});
