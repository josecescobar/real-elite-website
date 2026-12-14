/**
 * The canonical GA4 event names, re-exported from `src/lib/analytics.ts`.
 * Every tracked surface uses these, and `src/lib/analytics-surfaces.test.ts`
 * fails if one drifts.
 *
 * In its own dependency-free module so components can import the names
 * without pulling in (or, in tests, mocking away) the tracking functions.
 *
 * Key events to mark in GA4 Admin: `generate_lead`, `phone_click`,
 * `sms_click`. The CTA clicks are intent signals, not conversions.
 */
export const ANALYTICS_EVENTS = {
  /** One per successful form submission, on every intake. */
  lead: 'generate_lead',
  /** Any `tel:` link. */
  phoneClick: 'phone_click',
  /** Any `sms:` link. */
  smsClick: 'sms_click',
  /** Any `mailto:` link (an ordinary event, not a key event). /contact keeps
   *  its older `contact_method_click` so its GA4 report stays continuous. */
  emailClick: 'email_click',
  consultationCtaClick: 'consultation_cta_click',
  estimateCtaClick: 'estimate_cta_click',
  roofQuoteCtaClick: 'roof_quote_cta_click',
  /** Form-specific submit events, kept for funnel reports. */
  formSubmit: 'form_submit',
  roofQuoteSubmit: 'roof_quote_submit',
  estimateStepSubmit: 'estimate_step_submit',
} as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];
