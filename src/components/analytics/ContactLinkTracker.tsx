'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';
import {
  contactEventForHref,
  EARLY_CONTACT_CLICKS_KEY,
  EARLY_CONTACT_CLICKS_STOP_KEY,
  UNLABELED_LINK_LOCATION,
  type EarlyContactClick,
} from '@/lib/contact-link-tracking';

type EarlyClickWindow = Window & {
  [EARLY_CONTACT_CLICKS_KEY]?: EarlyContactClick[];
  [EARLY_CONTACT_CLICKS_STOP_KEY]?: () => void;
};

/**
 * Renders nothing. Makes sure every `tel:` and `sms:` tap on the site fires
 * `phone_click` / `sms_click`, whatever rendered the link:
 *
 * 1. Taps made before hydration, recorded by the inline script in the root
 *    layout, are sent now (with the path they happened on).
 * 2. A document-level listener then covers links that are not PhoneLink /
 *    SmsLink: the shared Button given a phone href, links inside article
 *    content, anything added later. Links that carry `data-ga-event` already track themselves
 *    and are skipped, so nothing is counted twice.
 */
export default function ContactLinkTracker() {
  useEffect(() => {
    const w = window as EarlyClickWindow;

    w[EARLY_CONTACT_CLICKS_STOP_KEY]?.();
    const early = w[EARLY_CONTACT_CLICKS_KEY] ?? [];
    w[EARLY_CONTACT_CLICKS_KEY] = [];
    for (const click of early) {
      const name = contactEventForHref(click.href);
      if (!name) continue;
      trackEvent(name, {
        location: click.location || UNLABELED_LINK_LOCATION,
        page_path: click.path,
        before_hydration: true,
      });
    }

    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const anchor = target?.closest?.('a[href]');
      if (!anchor) return;
      const name = contactEventForHref(anchor.getAttribute('href'));
      if (!name) return;
      if (anchor.hasAttribute('data-ga-event')) return; // PhoneLink / SmsLink / TrackedLink
      trackEvent(name, {
        location: anchor.getAttribute('data-ga-location') || UNLABELED_LINK_LOCATION,
      });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}
