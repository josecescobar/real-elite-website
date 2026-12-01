'use client';

import type { ComponentPropsWithoutRef, MouseEvent } from 'react';
import { trackEvent } from '@/lib/analytics';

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
    trackEvent(eventName, eventParams);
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
