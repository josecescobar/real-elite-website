import { afterEach, describe, expect, it, vi } from 'vitest';
import { postLeadWebhook } from './lead-webhook';

describe('postLeadWebhook error logging', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete process.env.LEAD_WEBHOOK_URL;
  });

  it('returns false when unconfigured and true on a 2xx', async () => {
    expect(await postLeadWebhook({})).toBe(false);
    process.env.LEAD_WEBHOOK_URL = 'https://job-board.example/api/leads';
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 200 })));
    expect(await postLeadWebhook({})).toBe(true);
  });

  it('redacts the full body before truncating, so values across the 500-char cut never leak', async () => {
    process.env.LEAD_WEBHOOK_URL = 'https://job-board.example/api/leads';
    const phone = '+16815550142';
    const email = 'jane.doe@example.com';
    // The phone straddles character 500; the email follows right after it.
    const body = `${'x'.repeat(495)}${phone} ${email} tail`;
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body, { status: 422 })));
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(await postLeadWebhook({})).toBe(false);
    const logged = JSON.stringify(error.mock.calls);
    expect(logged).toContain('Lead webhook failed');
    expect(logged).not.toMatch(/68155|55501|5550142/);
    expect(logged).not.toContain('jane');
    expect(logged).not.toContain('example.com');
  });
});

describe('buildWebhookSummary — the source note survives the Job Board cut', () => {
  /** What job-board src/lead-intake.ts does with the payload. */
  const jobBoardMessage = (summary: string, job: string, callSid: string) =>
    [summary, job ? `job: ${job}` : '', `call_sid: ${callSid}`].filter(Boolean).join('\n').slice(0, 2000);

  const note = 'Website source: Organic search (www.google.com) · Landing page: /services/decks/ashburn-va';
  const callSid = 'web-123e4567-e89b-42d3-a456-426614174000';
  const service = '[Luxury Consultation] Outdoor Living / Custom Deck';

  it('shortens a 2,000-character message so note, job and call_sid all fit', async () => {
    const { buildWebhookSummary, JOB_BOARD_MESSAGE_MAX } = await import('./lead-webhook');
    const message = 'x'.repeat(2000); // the form's maximum
    const summary = buildWebhookSummary({ message, sourceNote: note, service, callSid });

    const stored = jobBoardMessage(summary, service, callSid);
    expect(stored.length).toBeLessThanOrEqual(JOB_BOARD_MESSAGE_MAX);
    expect(stored).toContain(note);
    expect(stored).toContain(`job: ${service}`);
    expect(stored.endsWith(`call_sid: ${callSid}`)).toBe(true);
    expect(summary.startsWith('xxxx')).toBe(true);
    expect(summary).toContain('…\n\nWebsite source:');
  });

  it('leaves a short message whole', async () => {
    const { buildWebhookSummary } = await import('./lead-webhook');
    expect(buildWebhookSummary({ message: 'Deck is rotting', sourceNote: note, service, callSid })).toBe(
      `Deck is rotting\n\n${note}`
    );
  });

  it('is just the message when there is no note, and just the note when there is no message', async () => {
    const { buildWebhookSummary } = await import('./lead-webhook');
    expect(buildWebhookSummary({ message: 'Hello', sourceNote: null, service, callSid })).toBe('Hello');
    expect(buildWebhookSummary({ sourceNote: note, service, callSid })).toBe(note);
  });

  it('holds with the longest attribution the form accepts', async () => {
    const { buildWebhookSummary } = await import('./lead-webhook');
    const longNote = `Website source: Paid: ${'s'.repeat(200)} / ${'m'.repeat(200)} / ${'c'.repeat(200)} · Landing page: /${'p'.repeat(299)}`;
    const longService = 'S'.repeat(80);
    const summary = buildWebhookSummary({
      message: 'y'.repeat(2000),
      sourceNote: longNote,
      service: longService,
      callSid,
    });
    const stored = jobBoardMessage(summary, longService, callSid);
    expect(stored).toContain(longNote);
    expect(stored.endsWith(`call_sid: ${callSid}`)).toBe(true);
  });
});

it('preserves county and attribution within the Job Board intake limit', async () => {
  const { buildLeadWebhookPayload, JOB_BOARD_MESSAGE_MAX } = await import('./lead-webhook');
  const callSid = 'web-county-test';
  const service = 'S'.repeat(80);
  const payload = buildLeadWebhookPayload({
    name: '', phone: '', email: '', service, zip: '21029', message: 'x'.repeat(2000),
    sourceNote: 'Website source: Paid: ' + 's'.repeat(900),
    consent: { consent: false, timestamp: '', pageUrl: '', textVersion: '', text: '', ip: '', userAgent: '' },
  }, callSid);
  const stored = `${payload.summary}\njob: ${service}\ncall_sid: ${callSid}`;
  expect(stored.length).toBeLessThanOrEqual(JOB_BOARD_MESSAGE_MAX);
  expect(stored).toContain('County: howard-county-md');
  expect(stored).toContain('Website source: Paid:');
  expect(payload.county).toBe('howard-county-md');
});
