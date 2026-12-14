import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ANALYTICS_EVENTS, LEAD_FORM_NAMES } from '@/lib/analytics';
import { primaryCtaForPath } from '@/lib/cta-intent';

/**
 * The event names GA4 reports, Google Ads imports and the GA4 key-event
 * settings are keyed on. Renaming one silently zeroes a report, so the names
 * are written out here a second time on purpose: change one and this fails.
 *
 * Key events to mark in GA4 Admin: generate_lead, phone_click, sms_click.
 */
describe('canonical GA4 event names', () => {
  it('are exactly these', () => {
    expect(ANALYTICS_EVENTS).toEqual({
      lead: 'generate_lead',
      phoneClick: 'phone_click',
      smsClick: 'sms_click',
      emailClick: 'email_click',
      consultationCtaClick: 'consultation_cta_click',
      estimateCtaClick: 'estimate_cta_click',
      roofQuoteCtaClick: 'roof_quote_cta_click',
      formSubmit: 'form_submit',
      roofQuoteSubmit: 'roof_quote_submit',
      estimateStepSubmit: 'estimate_step_submit',
    });
  });

  it('names one form per intake on generate_lead', () => {
    expect(LEAD_FORM_NAMES).toEqual({
      estimate: 'estimate_multistep',
      roof_quote: 'roof_quote',
      luxury_consultation: 'luxury_consultation',
    });
  });
});

const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8');
const count = (source: string, needle: string | RegExp) =>
  source.split(needle).length - 1;

describe('every lead form fires generate_lead once, after the server accepted it', () => {
  const FORMS = [
    { file: 'src/components/shared/MultiStepEstimateForm.tsx', leadType: 'estimate' },
    { file: 'src/components/consultation/LuxuryConsultationForm.tsx', leadType: 'luxury_consultation' },
    { file: 'src/components/roof-quote/RoofQuoteTool.tsx', leadType: 'roof_quote' },
  ] as const;

  it.each(FORMS)('$file', ({ file, leadType }) => {
    const source = read(file);

    // One submit path, one lead event, tagged with this intake.
    expect(count(source, "fetch('/api/estimate'"), 'posts to /api/estimate once').toBe(1);
    expect(count(source, 'trackLead('), 'calls trackLead once').toBe(1);
    expect(source).toContain(`lead_type: '${leadType}'`);

    // Only after a successful response: the !ok branch throws before it.
    const post = source.indexOf("fetch('/api/estimate'");
    const notOk = source.indexOf('.ok)', post);
    const lead = source.indexOf('trackLead(', post);
    const failure = source.indexOf('catch', lead);
    expect(notOk).toBeGreaterThan(post);
    expect(lead, 'trackLead comes after the response.ok check').toBeGreaterThan(notOk);
    expect(failure, 'trackLead sits inside the try, before the catch').toBeGreaterThan(lead);

    // The first-touch source goes to the server with the lead.
    expect(source).toContain('...attributionPayload()');
  });

  it('are the only places that post a lead', () => {
    // A new form that posts to the lead API must be added to FORMS above.
    const others = [
      'src/app/contact/page.tsx',
      'src/components/home/HomeEstimate.tsx',
      'src/app/design-consultation/LuxuryConsultationFormClient.tsx',
    ];
    for (const file of others) expect(read(file)).not.toContain("fetch('/api/estimate'");
  });
});

describe('contact and CTA surfaces use the canonical names', () => {
  it('PhoneLink fires phone_click and SmsLink fires sms_click', () => {
    expect(read('src/components/analytics/PhoneLink.tsx')).toContain(
      'eventName={ANALYTICS_EVENTS.phoneClick}'
    );
    expect(read('src/components/analytics/SmsLink.tsx')).toContain(
      'eventName={ANALYTICS_EVENTS.smsClick}'
    );
  });

  it.each([
    'src/components/layout/Header.tsx',
    'src/components/layout/StickyMobileCTA.tsx',
    'src/components/layout/Footer.tsx',
    'src/components/home/CTASection.tsx',
    'src/app/contact/page.tsx',
  ])('%s renders its phone number through PhoneLink', (file) => {
    expect(read(file)).toMatch(/<PhoneLink\s/);
  });

  it.each([
    'src/components/layout/Header.tsx',
    'src/components/layout/StickyMobileCTA.tsx',
    'src/components/home/CTASection.tsx',
    'src/components/home/HomeEstimate.tsx',
    'src/components/shared/SendPhotosBlock.tsx',
    'src/app/contact/page.tsx',
  ])('%s renders its text link through SmsLink', (file) => {
    expect(read(file)).toMatch(/<SmsLink\s/);
  });

  it('the header consultation buttons fire consultation_cta_click', () => {
    expect(
      count(read('src/components/layout/Header.tsx'), `trackEvent('${ANALYTICS_EVENTS.consultationCtaClick}'`)
    ).toBe(2);
  });

  it('the sticky CTA picks one of the three canonical CTA events for every path', () => {
    const allowed = [
      ANALYTICS_EVENTS.consultationCtaClick,
      ANALYTICS_EVENTS.estimateCtaClick,
      ANALYTICS_EVENTS.roofQuoteCtaClick,
    ];
    expect(primaryCtaForPath('/').eventName).toBe('consultation_cta_click');
    expect(primaryCtaForPath('/services/roofing').eventName).toBe('roof_quote_cta_click');
    expect(primaryCtaForPath('/services/decks').eventName).toBe('estimate_cta_click');
    expect(primaryCtaForPath('/about').eventName).toBe('estimate_cta_click');
    for (const path of ['/', '/contact', '/paving', '/instant-roof-quote', '/projects/x']) {
      expect(allowed).toContain(primaryCtaForPath(path).eventName);
    }
    expect(read('src/components/layout/StickyMobileCTA.tsx')).toContain(
      'trackEvent(primaryCta.eventName'
    );
  });

  it('the root layout mounts the site-wide tel:/sms: tracker and the early-tap script', () => {
    const layout = read('src/app/layout.tsx');
    expect(layout).toContain('<ContactLinkTracker />');
    expect(layout).toContain('EARLY_CONTACT_CLICK_SCRIPT');
    // config must be queued before early taps are replayed.
    expect(layout.indexOf('<DeferredAnalytics')).toBeLessThan(layout.indexOf('<ContactLinkTracker />'));
  });
});

/**
 * Analytics never rewrites the address bar. A history.replaceState from here
 * bypasses the Next.js router's own history state, so a refresh could bring
 * the old URL back (Codex review 2026-11-30). URLs are sanitized on the way
 * to gtag instead; see analytics-sanitize.ts.
 */
describe('analytics code leaves browser history alone', () => {
  const FILES = [
    'src/lib/analytics.ts',
    'src/lib/analytics-events.ts',
    'src/lib/analytics-sanitize.ts',
    'src/lib/analytics-exclusions.ts',
    'src/lib/attribution.ts',
    'src/lib/contact-link-tracking.ts',
    'src/components/analytics/AttributionTracker.tsx',
    'src/components/analytics/ContactLinkTracker.tsx',
    'src/components/analytics/DeferredAnalytics.tsx',
    'src/components/analytics/GoogleTagManager.tsx',
    'src/components/analytics/PhoneLink.tsx',
    'src/components/analytics/SmsLink.tsx',
    'src/components/analytics/TrackedLink.tsx',
  ];

  it.each(FILES)('%s calls neither replaceState nor pushState', (file) => {
    expect(read(file)).not.toMatch(/replaceState|pushState/);
  });
});
