import { lookupCounty } from './county-lookup';
/**
 * Posts a website lead to the Job Board in the same JSON shape elite-agent
 * uses for phone leads (see elite-agent SETUP.md, LEAD_WEBHOOK_URL).
 *
 * LEAD_WEBHOOK_URL unset → no-op. When LEAD_WEBHOOK_SECRET is set it is sent
 * in `x-lead-intake-secret`, not as a Bearer token: the Job Board runs inside
 * Paperclip, whose API treats any `Authorization: Bearer` as an agent token
 * and rejects the request before the plugin sees it. Failures are logged and never thrown: email
 * delivery stays the path that must succeed.
 *
 * `call_sid` is a website idempotency key (`web-<uuid>`). The Job Board
 * intake requires that field today; the `web-` prefix keeps form leads
 * distinct from Twilio call SIDs.
 */

import { env } from '@/lib/env';
import type { StoredSmsConsent } from '@/lib/sms-consent';
import { redactForLog } from './redact';

const POST_TIMEOUT_MS = 2500;

export type WebsiteLeadForWebhook = {
  name: string;
  phone: string;
  email: string;
  service: string;
  message?: string;
  zip?: string;
  town?: string;
  address?: string;
  howHeard?: string;
  /** One line of first-touch attribution (see src/lib/lead-source.ts). */
  sourceNote?: string | null;
  consent: StoredSmsConsent;
};

/**
 * The Job Board intake builds its stored message as
 * `summary + "\njob: <job_type>" + "\ncall_sid: <sid>"` and cuts the result
 * at this many characters (job-board src/lead-intake.ts). Anything past it
 * is silently lost.
 */
export const JOB_BOARD_MESSAGE_MAX = 2000;

/**
 * The summary sent to the Job Board: the customer's message, then the
 * source note. The message is shortened when needed so that the note, the
 * job line and the call_sid line all survive the intake's cut — a long
 * message used to push the source note off the end.
 */
export function buildWebhookSummary(input: {
  message?: string;
  sourceNote?: string | null;
  service: string;
  callSid: string;
}): string {
  const message = input.message ?? '';
  const note = input.sourceNote ?? '';
  if (!note) return message;
  const tail = `\njob: ${input.service}`.length + `\ncall_sid: ${input.callSid}`.length;
  const separator = '\n\n';
  const room = JOB_BOARD_MESSAGE_MAX - tail - note.length - separator.length;
  if (!message || room <= 0) return note.slice(0, Math.max(0, JOB_BOARD_MESSAGE_MAX - tail));
  const body = message.length > room ? `${message.slice(0, room - 1).trimEnd()}…` : message;
  return `${body}${separator}${note}`;
}

export function websiteLeadCallSid(): string {
  return `web-${crypto.randomUUID()}`;
}

export function buildLeadWebhookPayload(
  input: WebsiteLeadForWebhook,
  callSid: string
): Record<string, unknown> {
  const county = lookupCounty(input);
  const countyNote = `County: ${county}`;
  const sourceNote = input.sourceNote?.includes(countyNote)
    ? input.sourceNote
    : `${countyNote}${input.sourceNote ? ` · ${input.sourceNote}` : ''}`;
  return {
    source: 'real_elite_contracting',
    company_name: 'Real Elite Contracting',
    name: input.name,
    phone: input.phone,
    callback_number: input.phone,
    called_number: '',
    email: input.email,
    address: input.address ?? '',
    town: input.town ?? '',
    county,
    zip: input.zip ?? '',
    job_type: input.service,
    urgency: 'normal',
    how_heard: input.howHeard || 'website',
    summary: buildWebhookSummary({
      message: input.message,
      sourceNote,
      service: input.service,
      callSid,
    }),
    spam: false,
    urgent: false,
    outcome: 'website_form',
    recording_link: null,
    transcript_link: null,
    call_sid: callSid,
    timestamp: input.consent.timestamp,
    consent: input.consent.consent,
    consent_timestamp: input.consent.timestamp,
    consent_page_url: input.consent.pageUrl,
    consent_text_version: input.consent.textVersion,
    consent_text: input.consent.text,
    ip: input.consent.ip,
    user_agent: input.consent.userAgent,
  };
}

/** Stable Job Board idempotency id for one Thumbtack negotiation. */
export function thumbtackLeadCallSid(negotiationId: string): string {
  return `tt-${negotiationId}`;
}

/**
 * Job Board intake shape for a Thumbtack negotiation. Same field set as the
 * form webhook, without invented SMS consent. State is kept on `town` so a
 * Maryland (or any other) lead is not stripped of location. `source` is
 * `thumbtack`; the intake may still remap that field from the call_sid prefix.
 */
export function buildThumbtackLeadWebhookPayload(input: {
  negotiationId: string;
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  category?: string;
  message?: string;
  receivedAt?: string;
  urgency?: string;
}): Record<string, unknown> {
  const city = input.city?.trim() ?? '';
  const state = input.state?.trim() ?? '';
  return {
    source: 'thumbtack',
    company_name: 'Real Elite Contracting',
    name: input.name?.trim() ?? '',
    phone: input.phone?.trim() ?? '',
    callback_number: input.phone?.trim() ?? '',
    called_number: '',
    email: input.email?.trim() ?? '',
    address: input.address?.trim() ?? '',
    town: [city, state].filter(Boolean).join(', '),
    county: '',
    zip: input.zip?.trim() ?? '',
    state,
    job_type: input.category?.trim() ?? '',
    urgency: input.urgency?.trim() || 'normal',
    how_heard: 'thumbtack',
    summary: input.message ?? '',
    spam: false,
    urgent: false,
    outcome: 'thumbtack_lead',
    recording_link: null,
    transcript_link: null,
    call_sid: thumbtackLeadCallSid(input.negotiationId),
    timestamp: input.receivedAt ?? new Date().toISOString(),
  };
}

/** Resolves true only when the webhook is configured and returned 2xx. Never throws. */
export async function postLeadWebhook(payload: Record<string, unknown>): Promise<boolean> {
  const url = env.leadWebhookUrl()?.trim();
  if (!url) return false;

  const secret = env.leadWebhookSecret()?.trim();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (secret) headers['x-lead-intake-secret'] = secret;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(POST_TIMEOUT_MS),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.error('Lead webhook failed', { status: res.status, body: redactForLog(body, 500) });
      return false;
    }
    return true;
  } catch (err) {
    console.error('Lead webhook error', redactForLog(err));
    return false;
  }
}
