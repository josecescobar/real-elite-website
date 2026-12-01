import { ANALYTICS_EVENTS } from './analytics-events';

/**
 * Site-wide `tel:` / `sms:` click tracking, shared by the inline head script
 * (taps before React hydrates) and ContactLinkTracker (everything after).
 */

/** Window property holding taps recorded before hydration. */
export const EARLY_CONTACT_CLICKS_KEY = '__reaEarlyContactClicks';
/** Window property holding the function that removes the early listener. */
export const EARLY_CONTACT_CLICKS_STOP_KEY = '__reaStopEarlyContactClicks';

/**
 * Set on a click event the early script has recorded. ContactLinkTracker
 * will send that click, so a React handler that sees the same event (the
 * click landed while React was hydrating) must not send it again.
 */
export const EARLY_CONTACT_CLICK_FLAG = '__reaEarlyContactClick';

/** True when the early script already recorded this click. */
export function recordedByEarlyScript(event: Event | null | undefined): boolean {
  return Boolean(event && (event as unknown as Record<string, unknown>)[EARLY_CONTACT_CLICK_FLAG]);
}

/** `location` sent for a `tel:` / `sms:` link that has no `data-ga-location`. */
export const UNLABELED_LINK_LOCATION = 'unlabeled_link';

export type EarlyContactClick = { href: string; location: string; path: string };

/** `phone_click` for `tel:`, `sms_click` for `sms:`, otherwise null. */
export function contactEventForHref(
  href: string | null | undefined
): typeof ANALYTICS_EVENTS.phoneClick | typeof ANALYTICS_EVENTS.smsClick | null {
  const value = (href ?? '').trim().toLowerCase();
  if (value.startsWith('tel:')) return ANALYTICS_EVENTS.phoneClick;
  if (value.startsWith('sms:')) return ANALYTICS_EVENTS.smsClick;
  return null;
}

/**
 * Inline script for the top of `<body>`. Server-rendered phone links work
 * before any JavaScript has loaded, so a visitor can tap "Call" before React
 * has attached a single handler. This records those taps; ContactLinkTracker
 * turns them into events when it mounts and then removes this listener.
 *
 * Plain ES5 on purpose: it runs as-is, outside the bundler.
 */
export const EARLY_CONTACT_CLICK_SCRIPT = `(function(){var w=window,q=w.${EARLY_CONTACT_CLICKS_KEY}=w.${EARLY_CONTACT_CLICKS_KEY}||[];function h(e){var t=e.target;var a=t&&t.closest?t.closest('a[href]'):null;if(!a)return;var f=a.getAttribute('href')||'';if(!/^(tel|sms):/i.test(f))return;if(q.length<20){q.push({href:f,location:a.getAttribute('data-ga-location')||'',path:w.location.pathname});e.${EARLY_CONTACT_CLICK_FLAG}=1;}}document.addEventListener('click',h,true);w.${EARLY_CONTACT_CLICKS_STOP_KEY}=function(){document.removeEventListener('click',h,true);};})();`;
