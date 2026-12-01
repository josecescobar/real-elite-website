'use client';

import type { ComponentPropsWithoutRef } from 'react';
import TrackedLink from '@/components/analytics/TrackedLink';
import { ANALYTICS_EVENTS } from '@/lib/analytics-events';
import { BUSINESS } from '@/lib/constants';
import { ESTIMATE_SMS_HREF } from '@/lib/estimate-sms';

type SmsLinkProps = Omit<ComponentPropsWithoutRef<'a'>, 'href'> & {
  /** Where on the page this link sits, e.g. `sticky_mobile`. */
  location: string;
};

/**
 * The one way to render a "text us" link. Same idea as PhoneLink: the href
 * (number + prefilled body) lives in one place and every tap fires
 * `sms_click` with its slot. A guard test in `SmsLink.test.tsx` fails if a
 * bare `sms:` link comes back.
 */
export default function SmsLink({ location, children, ...props }: SmsLinkProps) {
  return (
    <TrackedLink
      href={ESTIMATE_SMS_HREF}
      eventName={ANALYTICS_EVENTS.smsClick}
      eventParams={{ location }}
      {...props}
    >
      {children ?? BUSINESS.phone}
    </TrackedLink>
  );
}
