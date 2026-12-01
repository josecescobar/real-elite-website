import { ANALYTICS_EVENTS } from './analytics-events';
import { isAnalyticsExcludedPath } from './analytics-exclusions';
import {
  queryHasPersonalData,
  sanitizeEventParams,
  sanitizePathForAnalytics,
  sanitizeUrlForAnalytics,
} from './analytics-sanitize';

type GtagParams = Record<string, string | number | boolean | undefined>;

type PendingEvent = { name: string; params: GtagParams };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    /** Events fired before `initGtag` ran. Flushed after `config`. */
    __reaPendingGaEvents?: PendingEvent[];
    /** Measurement ID `initGtag` configured, so a second call is a no-op. */
    __reaGtagConfigured?: string;
  }
}

export { ANALYTICS_EVENTS, type AnalyticsEventName } from './analytics-events';

/** Cap on events held before `initGtag`; GA is off in dev and preview. */
const MAX_PENDING_EVENTS = 100;

/**
 * Official GA4 dataLayer stub. Commands pushed here before `gtag.js` arrives
 * are run in order when the library loads.
 */
export function ensureGtagStub() {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === 'function') return;
  window.gtag = function gtag() {
    // GA's own snippet uses `arguments`, not rest params.
    window.dataLayer!.push(arguments);
  };
}

/**
 * Queue `js`, `config` and the landing `page_view`, then every event that
 * fired earlier. Called once, when DeferredAnalytics mounts — long before
 * `gtag.js` is downloaded.
 *
 * Order matters. gtag.js discards an `event` command that sits ahead of
 * `config` in the dataLayer (measured 2026-11-30: `estimate_step_view` queued
 * before `config` never produced a hit), so `config` goes first and events
 * that fired before this call wait in `__reaPendingGaEvents`.
 *
 * The landing `page_view` is sent by hand with the URL, referrer and title
 * read now. gtag.js reads them when it runs, which is after the first
 * interaction; a visitor whose first interaction is a link click is on the
 * second page by then, and the landing URL (with its `utm_*` / `gclid`) would
 * be lost. Later navigations are tracked by GA4 enhanced measurement.
 *
 * No raw URL reaches GA. `setPageContext` puts the sanitized `page_location`
 * (and referrer) on gtag's global parameters ahead of `config`, which
 * replaces the `location.href` / `document.referrer` gtag.js would otherwise
 * read for itself on every hit; DeferredAnalytics refreshes it on each client
 * navigation. It is a `set`, not a `config` field, because a `config` field
 * outranks `set` and could not be updated afterwards without a second
 * `config` call, which this property's tag ignores.
 */
export function initGtag(gaId: string) {
  if (typeof window === 'undefined') return;
  if (window.__reaGtagConfigured) return;
  window.__reaGtagConfigured = gaId;

  ensureGtagStub();
  window.gtag!('js', new Date());
  setPageContext({ location: window.location.href, referrer: document.referrer });
  window.gtag!('config', gaId, { send_page_view: false });
  trackPageView({
    location: window.location.href,
    referrer: document.referrer,
    title: document.title,
  });

  const pending = window.__reaPendingGaEvents ?? [];
  window.__reaPendingGaEvents = [];
  for (const { name, params } of pending) {
    window.gtag!('event', name, params);
  }
}

/**
 * Remove personal query parameters from the address bar itself (the fragment
 * and every other parameter stay). `setPageContext` covers the hits we and
 * gtag.js send for the current page, but GA4's enhanced measurement reads
 * the browser's own URL when a client navigation happens and reports the
 * page being left as `page_referrer` — measured 2026-11-30, a `?phone=` on
 * the landing URL reached GA that way. With the address bar clean there is
 * no raw URL left for it to read. A URL without personal data is not touched.
 */
export function scrubAddressBar() {
  if (typeof window === 'undefined') return;
  try {
    const { pathname, search, hash } = window.location;
    if (!queryHasPersonalData(search)) return;
    window.history.replaceState(
      window.history.state,
      '',
      sanitizePathForAnalytics(pathname + search) + hash
    );
  } catch {
    /* history unavailable — setPageContext still covers our own hits */
  }
}

/**
 * Set the sanitized URL and referrer every later hit is sent with, in place
 * of the raw `location.href` / `document.referrer` gtag.js reads by default.
 */
export function setPageContext(page: { location: string; referrer?: string }) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  const referrer = sanitizeUrlForAnalytics(page.referrer);
  window.gtag('set', {
    page_location: sanitizeUrlForAnalytics(page.location),
    ...(referrer ? { page_referrer: referrer } : {}),
  });
}

/**
 * A `page_view` with explicit URL and referrer. Only for the landing page and
 * for client navigations that happen before `gtag.js` has loaded. The URL
 * and referrer are sanitized here (see analytics-sanitize.ts).
 */
export function trackPageView(page: { location: string; referrer?: string; title?: string }) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  const referrer = sanitizeUrlForAnalytics(page.referrer);
  window.gtag('event', 'page_view', {
    page_location: sanitizeUrlForAnalytics(page.location),
    ...(referrer ? { page_referrer: referrer } : {}),
    ...(page.title ? { page_title: page.title } : {}),
  });
}

/**
 * Send a GA4 event with the current `page_path`.
 *
 * Before `initGtag` has run the event is held in `__reaPendingGaEvents` and
 * sent right after `config`. After it, the event goes on the dataLayer, where
 * it waits for `gtag.js` if the library has not been downloaded yet. Either
 * way a tap in the first seconds of a visit is kept.
 */
export function trackEvent(name: string, params: GtagParams = {}) {
  if (typeof window === 'undefined') return;
  // Internal tools never create GA globals (audit M1).
  if (isAnalyticsExcludedPath(window.location.pathname)) return;
  // Strings are cleaned of emails, phone numbers and personal query params.
  const payload = sanitizeEventParams({ page_path: window.location.pathname, ...params });
  if (typeof window.gtag === 'function') {
    window.gtag('event', name, payload);
    return;
  }
  const pending = (window.__reaPendingGaEvents = window.__reaPendingGaEvents ?? []);
  if (pending.length >= MAX_PENDING_EVENTS) pending.shift();
  pending.push({ name, params: payload });
}

/** Which intake produced the lead. */
export type LeadType = 'estimate' | 'roof_quote' | 'luxury_consultation';

/**
 * Which stepped intake a funnel event belongs to. Derived from LeadType so the
 * two vocabularies cannot drift; the roof quote is excluded because it is a
 * single-shot tool with no step funnel.
 */
export type EstimateFunnel = Extract<LeadType, 'estimate' | 'luxury_consultation'>;

/**
 * Funnel tracker for the stepped intake forms. Fires
 * `estimate_step_view`, `estimate_step_start`, `estimate_step_advance`,
 * `estimate_step_submit` and `estimate_step_abandon`.
 *
 * `form` is required because both intakes share these event names: without it
 * a GA4 report cannot tell the standard estimate funnel from the luxury
 * consultation one, and the consultation form — being single-step — never
 * emits `advance`, which makes a combined advance rate meaningless.
 *
 * The two early actions mean different things and are easy to confuse:
 *
 * - `view` fires when the form mounts. These forms render on the homepage,
 *   /contact, /paving, /storm-damage and every service+city page, so `view` is
 *   a form *impression* — roughly a page view, not an intent signal.
 * - `start` fires on the first real interaction with a field. This is the
 *   engagement signal. Measure the funnel from `start`, not from `view`.
 */
export function trackEstimateStep(
  action: 'view' | 'start' | 'advance' | 'submit' | 'abandon',
  step: number,
  form: EstimateFunnel,
  params: GtagParams = {}
) {
  trackEvent(`estimate_step_${action}`, { step, form, ...params });
}

/** The form name sent with `generate_lead`, one per intake. */
export const LEAD_FORM_NAMES: Record<LeadType, string> = {
  estimate: 'estimate_multistep',
  roof_quote: 'roof_quote',
  luxury_consultation: 'luxury_consultation',
};

/**
 * The ONE canonical "a lead happened" event, fired once on every successful
 * form submission across all three intakes (standard estimate, instant roof
 * quote, luxury consultation). It is emitted *alongside* the existing
 * form-specific events (`form_submit`, `roof_quote_submit`,
 * `estimate_step_submit`) — those stay for funnel analysis; this one is the
 * single event to mark as a GA4 key event and to import into Google Ads.
 * Uses GA4's recommended `generate_lead` event name.
 *
 * Carries `form` (which form) and `page_path` (which page it was on).
 *
 * `value_band` carries the budget-range *label* (e.g. "$25k – $50k"), not a
 * number — it is intentionally NOT GA4's reserved numeric `value` param, so it
 * can never be misread as monetized revenue.
 */
export function trackLead(params: {
  lead_type: LeadType;
  service?: string;
  city?: string;
  value_band?: string;
}) {
  trackEvent(ANALYTICS_EVENTS.lead, { form: LEAD_FORM_NAMES[params.lead_type], ...params });
}

/**
 * The free cost guide at /cost-guide was printed or saved as a PDF. There is
 * no email gate, so this click is the only signal the guide was taken.
 */
export function trackCostGuideDownload(location: string) {
  trackEvent('cost_guide_download', { location });
}
