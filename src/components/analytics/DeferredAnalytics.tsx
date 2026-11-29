'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ensureGtagStub } from '@/lib/analytics';
import { isAnalyticsExcludedPath } from '@/lib/analytics-paths';

type DeferredAnalyticsProps = {
  gaId?: string;
  clarityId?: string;
  gtmId?: string;
};

const INTERACTION_EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
/** Fallback so heatmaps still start if the visitor never interacts. Long
 *  enough that lab LCP/FCP are not waiting on gtag.js / Clarity. */
const FALLBACK_TIMEOUT_MS = 6000;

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

function gtmNoscriptHtml(id: string): string | null {
  // GTM container ids are a fixed shape. Reject anything else so the
  // noscript HTML cannot be bent into markup.
  if (!/^GTM-[A-Z0-9]+$/i.test(id)) return null;
  return `<iframe src="https://www.googletagmanager.com/ns.html?id=${id}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe>`;
}

function loadGtm(id: string) {
  const w = window as Window & { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  injectScript(`https://www.googletagmanager.com/gtm.js?id=${id}`);
}

/**
 * Loads GA4, Microsoft Clarity, and GTM.
 * `/sales` and `/review-request` are skipped entirely so an access key
 * cannot ride along in `page_location` or a session replay.
 *
 * GTM starts after hydration, matching the old root-layout tag. GA4 and
 * Clarity wait for first input or 6s so they don't contend with the LCP
 * hero, and `ensureGtagStub()` queues events until gtag.js lands.
 */
export default function DeferredAnalytics({ gaId, clarityId, gtmId }: DeferredAnalyticsProps) {
  const pathname = usePathname();
  const excluded = isAnalyticsExcludedPath(pathname);

  useEffect(() => {
    if (excluded) return;

    // GTM used to start from the root layout on afterInteractive. Keep that
    // early load on public pages. GA4 and Clarity stay deferred.
    if (gtmId && gtmNoscriptHtml(gtmId)) loadGtm(gtmId);
    if (!gaId && !clarityId) return;

    if (gaId) {
      ensureGtagStub();
    }

    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      cleanup();

      if (gaId) {
        ensureGtagStub();
        window.gtag!('js', new Date());
        window.gtag!('config', gaId);
        injectScript(`https://www.googletagmanager.com/gtag/js?id=${gaId}`);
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
  }, [gaId, clarityId, gtmId, excluded]);

  if (excluded || !gtmId) return null;
  const noscript = gtmNoscriptHtml(gtmId);
  if (!noscript) return null;

  return <noscript dangerouslySetInnerHTML={{ __html: noscript }} />;
}
