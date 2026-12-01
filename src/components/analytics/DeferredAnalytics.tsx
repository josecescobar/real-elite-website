'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { initGtag, scrubAddressBar, setPageContext, trackPageView } from '@/lib/analytics';
import { isAnalyticsExcludedPath } from '@/lib/analytics-exclusions';

type DeferredAnalyticsProps = {
  gaId?: string;
  clarityId?: string;
};

const INTERACTION_EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
/** Fallback so heatmaps still start if the visitor never interacts. Long
 *  enough that lab LCP/FCP are not waiting on gtag.js / Clarity. */
const FALLBACK_TIMEOUT_MS = 6000;

function gtagScriptSrc(id: string) {
  return `https://www.googletagmanager.com/gtag/js?id=${id}`;
}

function injectScript(src: string) {
  const existing = document.querySelector(`script[src="${src}"]`);
  if (existing) return;
  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  document.head.appendChild(script);
}

function loadClarity(id: string) {
  const src = `https://www.clarity.ms/tag/${id}`;
  if (document.querySelector(`script[src="${src}"]`)) return;

  type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] };
  const w = window as Window & { clarity?: ClarityFn };
  w.clarity =
    w.clarity ||
    function clarity() {
      // Official Clarity snippet queues calls until the tag arrives.
      (w.clarity!.q = w.clarity!.q || []).push(arguments);
    };

  injectScript(src);
}

/** True once gtag.js has run; from then on it tracks navigations itself. */
function gtagLibraryLoaded() {
  return (window as Window & { google_tag_manager?: unknown }).google_tag_manager !== undefined;
}

/**
 * Loads GA4 (gtag, not GTM) and Microsoft Clarity after first paint.
 *
 * `next/script strategy="afterInteractive"` preloads gtag.js in `<head>`,
 * which contended with the LCP hero on Slow 4G and showed up as unused JS
 * in the Aug 22 2026 mobile PSI lab. We keep the tags — we just wait for
 * first input or 6s before downloading them.
 *
 * Only the download waits. `initGtag()` queues `js`, `config` and the
 * landing `page_view` on the dataLayer at mount, so the landing URL and
 * referrer are the ones the visitor arrived with, and every event fired
 * before the library arrives (a phone tap in the first seconds, a form
 * impression) sits behind `config` and is sent when it loads.
 *
 * Neither tag loads in a document that starts on an internal tool
 * (/sales, /review-request): they show lead PII and take an access key
 * (security audit 2026-10-24, M1). Tags already running cannot be
 * unloaded, so a soft navigation into a tool is handled by
 * AnalyticsFreeDocumentGuard, which reloads into a fresh document.
 */
export default function DeferredAnalytics({ gaId, clarityId }: DeferredAnalyticsProps) {
  const pathname = usePathname();
  // A boolean dep (not the pathname) so ordinary client navigations don't
  // re-run the load effect.
  const excluded = isAnalyticsExcludedPath(pathname);

  useEffect(() => {
    if (excluded) return;
    if (!gaId && !clarityId) return;

    if (gaId) {
      // Personal query params leave the address bar before any tag can read it.
      scrubAddressBar();
      initGtag(gaId);
    }

    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      cleanup();

      if (gaId) {
        injectScript(gtagScriptSrc(gaId));
      }

      if (clarityId) {
        loadClarity(clarityId);
      }
    };

    const onInteract = () => load();
    for (const event of INTERACTION_EVENTS) {
      window.addEventListener(event, onInteract, { once: true, passive: true });
    }

    const timeoutId = window.setTimeout(load, FALLBACK_TIMEOUT_MS);

    function cleanup() {
      for (const event of INTERACTION_EVENTS) {
        window.removeEventListener(event, onInteract);
      }
      window.clearTimeout(timeoutId);
    }

    return cleanup;
  }, [gaId, clarityId, excluded]);

  // Client navigations. Always: refresh the sanitized page_location /
  // page_referrer gtag sends with every hit. And, only before gtag.js has
  // loaded: send the page_view. Enhanced measurement only sees history
  // changes after the library is running, so a visitor who clicks a link as
  // their first interaction would have no page_view for the second page.
  const lastUrl = useRef<string | null>(null);
  useEffect(() => {
    if (excluded || !gaId) return;
    scrubAddressBar();
    const url = window.location.href;
    const previous = lastUrl.current;
    lastUrl.current = url;
    if (previous === null || previous === url) return; // landing page: initGtag sent it
    // Every later hit on this page carries the sanitized URL, not the raw one.
    setPageContext({ location: url, referrer: previous });
    if (gtagLibraryLoaded()) return;
    trackPageView({ location: url, referrer: previous, title: document.title });
  }, [pathname, gaId, excluded]);

  return null;
}
