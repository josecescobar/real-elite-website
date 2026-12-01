'use client';

import type { ComponentPropsWithoutRef, MouseEvent } from 'react';
import { trackEvent } from '@/lib/analytics';
import { contactEventForHref, recordedByEarlyScript } from '@/lib/contact-link-tracking';

type TrackedLinkProps = ComponentPropsWithoutRef<'a'> & {
  eventName: string;
  eventParams?: Record<string, string | number | boolean | undefined>;
};

/**
 * Tiny client island so server-rendered CTAs can still fire GA4 events
 * without pulling a whole section into the hydration bundle.
 *
 * `data-ga-event` marks the link as tracked here, so ContactLinkTracker's
 * site-wide `tel:` / `sms:` listener does not count the same click twice.
 * `data-ga-location` lets a tap that lands before hydration keep its slot.
 */
export default function TrackedLink({
  eventName,
  eventParams,
  onClick,
  ...props
}: TrackedLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // A tel:/sms: tap that lands while React is still hydrating is seen
    // twice: by the inline early-tap script and, once React replays it, here.
    // The early script's copy is the one ContactLinkTracker sends.
    const alreadyRecorded =
      recordedByEarlyScript(event.nativeEvent) && contactEventForHref(props.href) === eventName;
    if (!alreadyRecorded) trackEvent(eventName, eventParams);
    onClick?.(event);
  };

  return (
    <a
      {...props}
      data-ga-event={eventName}
      data-ga-location={
        typeof eventParams?.location === 'string' ? eventParams.location : undefined
      }
      onClick={handleClick}
    />
  );
}
