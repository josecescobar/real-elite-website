import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  ANALYTICS_EVENTS,
  initGtag,
  trackEvent,
  trackEstimateStep,
  trackLead,
} from '@/lib/analytics';

function stubWindow(gtag?: unknown) {
  vi.stubGlobal('window', {
    gtag,
    dataLayer: [],
    location: { pathname: '/test-page', href: 'https://www.realelitecontracting.com/test-page' },
  });
  vi.stubGlobal('document', { referrer: '', title: 'Test page' });
}

/** dataLayer entries are `arguments` objects; make them comparable. */
function commands(): unknown[][] {
  return (window.dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('trackEvent', () => {
  it('is a no-op (no throw) when window is unavailable', () => {
    expect(() => trackEvent('estimate_submit')).not.toThrow();
  });

  it('holds an event fired before gtag is configured instead of dropping it', () => {
    stubWindow(undefined);
    expect(() => trackEvent('estimate_submit')).not.toThrow();
    // Not on the dataLayer yet: gtag.js discards an event that precedes config.
    expect(window.dataLayer).toHaveLength(0);
    expect(window.__reaPendingGaEvents).toEqual([
      { name: 'estimate_submit', params: { page_path: '/test-page' } },
    ]);
  });

  it('forwards the event name and current path to gtag', () => {
    const gtag = vi.fn();
    stubWindow(gtag);
    trackEvent('estimate_submit');
    expect(gtag).toHaveBeenCalledWith('event', 'estimate_submit', {
      page_path: '/test-page',
    });
  });

  it('merges caller params alongside the page path', () => {
    const gtag = vi.fn();
    stubWindow(gtag);
    trackEvent('cta_click', { location: 'hero' });
    expect(gtag).toHaveBeenCalledWith('event', 'cta_click', {
      page_path: '/test-page',
      location: 'hero',
    });
  });
});

describe('trackEstimateStep', () => {
  it('namespaces the action and includes the step number', () => {
    const gtag = vi.fn();
    stubWindow(gtag);
    trackEstimateStep('advance', 2, 'estimate', { service: 'roofing' });
    expect(gtag).toHaveBeenCalledWith('event', 'estimate_step_advance', {
      page_path: '/test-page',
      step: 2,
      form: 'estimate',
      service: 'roofing',
    });
  });

  /**
   * Both intakes emit these event names. Without the discriminator a GA4
   * report cannot separate the two funnels — which is how "17 form views, 0
   * advances" became unreadable: some of those views were the single-step
   * consultation form, which never emits an advance at all.
   */
  it('tags every event with the funnel it came from', () => {
    const gtag = vi.fn();
    stubWindow(gtag);
    trackEstimateStep('view', 1, 'luxury_consultation');
    expect(gtag).toHaveBeenCalledWith('event', 'estimate_step_view', {
      page_path: '/test-page',
      step: 1,
      form: 'luxury_consultation',
    });
  });

  it('emits a distinct start event for first interaction', () => {
    const gtag = vi.fn();
    stubWindow(gtag);
    trackEstimateStep('start', 1, 'estimate');
    expect(gtag).toHaveBeenCalledWith('event', 'estimate_step_start', {
      page_path: '/test-page',
      step: 1,
      form: 'estimate',
    });
  });
});

describe('trackLead', () => {
  it('fires the canonical generate_lead event with its params', () => {
    const gtag = vi.fn();
    stubWindow(gtag);
    trackLead({ lead_type: 'estimate', service: 'roofing', value_band: '$25k – $50k' });
    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith('event', 'generate_lead', {
      page_path: '/test-page',
      form: 'estimate_multistep',
      lead_type: 'estimate',
      service: 'roofing',
      value_band: '$25k – $50k',
      lead_region: 'unknown',
    });
  });

  it('works with only the required lead_type', () => {
    const gtag = vi.fn();
    stubWindow(gtag);
    trackLead({ lead_type: 'roof_quote' });
    expect(gtag).toHaveBeenCalledWith('event', 'generate_lead', {
      page_path: '/test-page',
      form: 'roof_quote',
      lead_type: 'roof_quote',
      lead_region: 'unknown',
    });
  });
});

describe('initGtag', () => {
  it('queues js, config and the landing page_view, in that order', () => {
    stubWindow(undefined);
    vi.stubGlobal('document', { referrer: 'https://www.google.com/', title: 'Landing' });
    initGtag('G-TEST');
    const queued = commands();
    expect(queued[0][0]).toBe('js');
    expect(queued[1]).toEqual([
      'set',
      {
        page_location: 'https://www.realelitecontracting.com/test-page',
        page_referrer: 'https://www.google.com/',
      },
    ]);
    expect(queued[2]).toEqual(['config', 'G-TEST', { send_page_view: false }]);
    expect(queued[3]).toEqual([
      'event',
      'page_view',
      {
        page_location: 'https://www.realelitecontracting.com/test-page',
        page_referrer: 'https://www.google.com/',
        page_title: 'Landing',
      },
    ]);
  });

  it('leaves page_referrer off when the visitor arrived with none', () => {
    stubWindow(undefined);
    initGtag('G-TEST');
    expect(commands()[3][2]).not.toHaveProperty('page_referrer');
    expect(commands()[1][1]).not.toHaveProperty('page_referrer');
  });

  it('sends events that fired earlier after config, keeping their order and path', () => {
    stubWindow(undefined);
    trackEvent(ANALYTICS_EVENTS.phoneClick, { location: 'hero' });
    trackEvent('estimate_step_view', { step: 1 });
    initGtag('G-TEST');
    const queued = commands();
    const names = queued.map((c) => (c[0] === 'event' ? c[1] : c[0]));
    expect(names).toEqual(['js', 'set', 'config', 'page_view', 'phone_click', 'estimate_step_view']);
    expect(queued[4][2]).toEqual({ page_path: '/test-page', location: 'hero' });
    expect(window.__reaPendingGaEvents).toEqual([]);
  });

  it('puts later events straight on the dataLayer, where they wait for gtag.js', () => {
    stubWindow(undefined);
    initGtag('G-TEST');
    trackEvent(ANALYTICS_EVENTS.smsClick, { location: 'sticky_mobile' });
    expect(commands().at(-1)).toEqual([
      'event',
      'sms_click',
      { page_path: '/test-page', location: 'sticky_mobile' },
    ]);
  });

  it('configures once, however many times it is called', () => {
    stubWindow(undefined);
    initGtag('G-TEST');
    initGtag('G-TEST');
    expect(commands().filter((c) => c[0] === 'config')).toHaveLength(1);
    expect(commands().filter((c) => c[1] === 'page_view')).toHaveLength(1);
  });

  it('keeps only the most recent 100 events while unconfigured', () => {
    stubWindow(undefined);
    for (let i = 0; i < 130; i += 1) trackEvent('estimate_step_view', { step: i });
    expect(window.__reaPendingGaEvents).toHaveLength(100);
    expect(window.__reaPendingGaEvents?.at(-1)?.params.step).toBe(129);
  });
});

describe('personal data never reaches gtag', () => {
  function stubLanding(href: string, referrer = '') {
    const url = new URL(href);
    vi.stubGlobal('window', {
      gtag: undefined,
      dataLayer: undefined,
      location: { pathname: url.pathname, href },
    });
    vi.stubGlobal('document', { referrer, title: 'Contact' });
  }

  it('strips email and phone from the landing URL and the referrer', () => {
    stubLanding(
      'https://www.realelitecontracting.com/contact?email=customer%40example.com&phone=2025550142&utm_source=google&gclid=abc#estimate',
      'https://partner.example/thanks?email=customer@example.com&ref=1'
    );
    initGtag('G-TEST');
    const sent = JSON.stringify(commands());
    expect(sent).not.toMatch(/customer|2025550142|%40|estimate/);

    const clean = 'https://www.realelitecontracting.com/contact?utm_source=google&gclid=abc';
    const [, context] = commands()[1];
    expect(context).toEqual({
      page_location: clean,
      page_referrer: 'https://partner.example/thanks?ref=1',
    });
    expect(commands()[3][2]).toMatchObject({
      page_location: clean,
      page_referrer: 'https://partner.example/thanks?ref=1',
    });
  });

  it('redacts email, phone and URL values passed as event params', () => {
    const gtag = vi.fn();
    stubWindow(gtag);
    trackEvent('post_lead_click', {
      action: 'call',
      link_url: 'https://www.realelitecontracting.com/thanks?name=Jane&utm_source=google#top',
      note: 'reach me at jane@example.com or (202) 555-0142',
      step: 2,
    });
    expect(gtag).toHaveBeenCalledWith('event', 'post_lead_click', {
      page_path: '/test-page',
      action: 'call',
      link_url: 'https://www.realelitecontracting.com/thanks?utm_source=google',
      note: 'reach me at (redacted) or (redacted)',
      step: 2,
    });
  });
});

it('sends only the resolved region from submitted location fields', () => {
  const gtag = vi.fn();
  stubWindow(gtag);
  trackLead({ lead_type: 'estimate', zip: '20854-1234', town: 'private free text' });
  expect(gtag).toHaveBeenCalledTimes(1);
  expect(gtag).toHaveBeenCalledWith('event', 'generate_lead', {
    page_path: '/test-page', form: 'estimate_multistep', lead_type: 'estimate',
    lead_region: 'montgomery-county-md',
  });
});
