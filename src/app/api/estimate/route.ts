import { NextResponse } from 'next/server';
import { BUSINESS } from '@/lib/constants';
import { env } from '@/lib/env';
import { buildOwnerLeadSms } from '@/lib/owner-sms';
import { rateLimit, getClientIp, reserveCustomerConfirmation, reserveOwnerSms } from '@/lib/rate-limit';
import { verifyTurnstile } from '@/lib/turnstile';
import { redactForLog } from '@/lib/redact';
import { recordLead, inferLeadType } from '@/lib/leads';
import { describeLeadSource, leadSourceNote } from '@/lib/lead-source';
import { summarizeLead } from '@/lib/ai-lead-summary';
import { safeScoreWebLead } from '@/lib/sales/lead-tier';
import { readSmsConsent } from '@/lib/sms-consent';
import { FIRST_VISIT_PATH } from '@/lib/first-visit';
import { sendSmsConsentConfirmation } from '@/lib/sms-confirmation';
import {
  buildLeadWebhookPayload,
  postLeadWebhook,
  websiteLeadCallSid,
} from '@/lib/lead-webhook';

const RESEND_API_KEY = env.resendApiKey();
const TO_EMAIL = env.estimateToEmail() || 'info@realelitecontracting.com';

// Speed-to-lead: Twilio SMS notification to the owner the second a
// qualified inquiry lands. All four vars must be set or the SMS step
// is silently skipped (the form still works on email alone). Setup
// guide: docs/SPEED_TO_LEAD_SETUP.md
const TWILIO_ACCOUNT_SID = env.twilioAccountSid();
const TWILIO_AUTH_TOKEN = env.twilioAuthToken();
const TWILIO_FROM_NUMBER = env.twilioFromNumber();
const TWILIO_TO_NUMBER = env.twilioToNumber();

const MAX = {
  fullName: 100,
  email: 200,
  phone: 30,
  service: 80,
  message: 2000,
  zip: 12,
  propertyType: 200,
  timeline: 60,
  budgetRange: 60,
  // Qualifying intake fields from the design-consultation form (2026-09).
  // Optional, so every older client and the standard estimate form keep
  // working unchanged.
  town: 80,
  referralSource: 80,
  address: 300,
  // First-touch attribution (client-captured; see src/lib/attribution.ts).
  utmSource: 200,
  utmMedium: 200,
  utmCampaign: 200,
  referrer: 200,
  landingPath: 300,
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[\d\s\-+().]{7,30}$/;
const ZIP_RE = /^\d{5}(?:-\d{4})?$/;

const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 };

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Warm, plain confirmation sent to the customer after any form submission.
 * The greeting is generic on purpose: the submitted name is attacker-controlled
 * and must not be echoed (mail clients auto-link a name that looks like a URL).
 * The optional checkbox is SMS-only, so a checked box never promises a call.
 */
function customerConfirmationContent(consent: boolean): { html: string; text: string } {
  const textStep = consent
    ? 'You agreed we may text this number about your project, including estimate scheduling and updates. Reply STOP to opt out.'
    : "We won't text this number unless you checked the text-message box on the form.";
  const htmlStep = consent
    ? `<li style="margin-bottom: 6px;">You agreed we may text this number about your project, including estimate scheduling and updates. Reply STOP to opt out.</li>`
    : `<li style="margin-bottom: 6px;">We won&#39;t text this number unless you checked the text-message box on the form.</li>`;
  const firstVisitUrl = `${BUSINESS.url}${FIRST_VISIT_PATH}`;
  const nextSteps = `<li style="margin-bottom: 6px;">A project lead will review your request and reply by email.</li>
          ${htmlStep}
          <li style="margin-bottom: 6px;"><a href="${firstVisitUrl}" style="color: #1a2744;">What to expect at your first visit</a>. The visit is free.</li>`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1a2744;">
      <div style="background-color: #1a2744; padding: 20px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 20px; letter-spacing: 0.5px;">Real Elite Contracting</h1>
        <p style="color: #c0392b; margin: 4px 0 0; font-size: 11px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase;">Built With Military Precision</p>
      </div>
      <div style="padding: 24px 20px; line-height: 1.6;">
        <p style="margin: 0 0 14px;">Hello,</p>
        <p style="margin: 0 0 14px;">Thanks for reaching out — we&#39;ve got your request and it&#39;s with a project lead now. Here&#39;s what happens next:</p>
        <ul style="margin: 0 0 16px; padding-left: 20px;">
          ${nextSteps}
        </ul>
        <p style="margin: 0 0 20px;">If you&#39;d rather not wait, you&#39;re always welcome to call or text us directly:</p>
        <div style="text-align: center; margin: 0 0 20px;">
          <a href="tel:${BUSINESS.phoneRaw}" style="display: inline-block; background-color: #c0392b; color: #ffffff; text-decoration: none; font-weight: bold; padding: 12px 28px; border-radius: 6px; font-size: 15px;">Call ${BUSINESS.phone}</a>
        </div>
        <p style="margin: 0; color: #5d5d5d; font-size: 13px;">Family-run and insured. Serving WV, VA, MD and PA.</p>
      </div>
    </div>
  `;
  const text = [
    'Hello,',
    '',
    "Thanks for reaching out — we've got your request and it's with a project lead now. Here's what happens next:",
    '',
    'A project lead will review your request and reply by email.',
    textStep,
    `What to expect at your first visit (the visit is free): ${firstVisitUrl}`,
    '',
    "If you'd rather not wait, you're always welcome to call or text us directly:",
    BUSINESS.phone,
    '',
    'Family-run and insured. Serving WV, VA, MD and PA.',
  ].join('\n');
  return { html, text };
}

type Field = keyof typeof MAX;
const REQUIRED: Field[] = ['fullName', 'email', 'phone', 'service'];
const OPTIONAL: Field[] = [
  'message',
  'zip',
  'propertyType',
  'timeline',
  'budgetRange',
  'town',
  'referralSource',
  'address',
  'utmSource',
  'utmMedium',
  'utmCampaign',
  'referrer',
  'landingPath',
];

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);

    const limit = await rateLimit(`estimate:${ip}`, RATE_LIMIT.max, RATE_LIMIT.windowMs);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } }
      );
    }

    const body = await request.json();
    const website = body?.website;

    // Honeypot: silently succeed so bots don't retry. This stays ahead of
    // Turnstile so a filled honeypot is never blocked by a missing token.
    if (typeof website === 'string' && website.length > 0) {
      return NextResponse.json({ message: 'Estimate request sent successfully' }, { status: 200 });
    }

    const turnstile = await verifyTurnstile(
      typeof body?.turnstileToken === 'string' ? body.turnstileToken : undefined,
      ip
    );
    if (!turnstile.ok) {
      return NextResponse.json(
        { error: 'Verification failed. Please try again.' },
        { status: 400 }
      );
    }

    // Collect + validate fields
    const values: Partial<Record<Field, string>> = {};
    const quickVisit = body?.form === 'quick_visit';
    const required: Field[] = quickVisit ? ['fullName', 'phone', 'service', 'zip'] : REQUIRED;
    const optional: Field[] = quickVisit ? ['email', ...OPTIONAL.filter((key) => key !== 'zip')] : OPTIONAL;
    for (const key of required) {
      const v = body?.[key];
      if (typeof v !== 'string' || !v.trim()) {
        return NextResponse.json({ error: 'Required fields are missing' }, { status: 400 });
      }
      if (v.length > MAX[key]) {
        return NextResponse.json({ error: `${key} is too long` }, { status: 400 });
      }
      values[key] = v.trim();
    }
    for (const key of optional) {
      const v = body?.[key];
      if (v === undefined || v === null || v === '') continue;
      if (typeof v !== 'string') {
        return NextResponse.json({ error: `${key} is invalid` }, { status: 400 });
      }
      if (v.length > MAX[key]) {
        return NextResponse.json({ error: `${key} is too long` }, { status: 400 });
      }
      values[key] = v.trim();
    }

    // Consultation briefs require six essentials; the standard estimate contract stays unchanged.
    if (values.service!.startsWith('[Luxury Consultation]')) {
      if (!values.zip || !values.message || values.service === '[Luxury Consultation]') {
        return NextResponse.json({ error: 'Required fields are missing' }, { status: 400 });
      }
    }

    if (values.email && !EMAIL_RE.test(values.email)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }
    if (!PHONE_RE.test(values.phone!)) {
      return NextResponse.json({ error: 'Invalid phone number' }, { status: 400 });
    }
    if (values.zip && !ZIP_RE.test(values.zip)) {
      return NextResponse.json({ error: 'Invalid ZIP code' }, { status: 400 });
    }

    const consent = readSmsConsent(body, {
      ip,
      userAgent: request.headers.get('user-agent') ?? '',
    });

    // Every delivery channel below (owner email, owner SMS, lead ledger, lead
    // webhook) is attempted independently, so one outage never drops the
    // others. The lead is accepted when at least one durable channel (owner
    // email, ledger, or webhook) succeeded.
    if (!RESEND_API_KEY) {
      console.error(
        'RESEND_API_KEY is not set — add it in Vercel project settings ' +
          '(see docs/DEPLOYMENT_CHECKLIST.md). Skipping the owner email; ' +
          'the SMS, ledger and webhook are still attempted.'
      );
    }

    // HTML-safe values
    const safe: Partial<Record<Field, string>> = {};
    for (const [key, value] of Object.entries(values)) {
      safe[key as Field] =
        key === 'message'
          ? escapeHtml(value as string).replace(/\n/g, '<br>')
          : escapeHtml(value as string);
    }

    // A/B/C tier from budget, timeline and ZIP. The owner email's reply_to is
    // the customer, so the letter and score never appear in the email: only
    // A-tier leads get a "Priority" subject prefix. A scoring failure yields
    // null and the lead goes out with the plain subject.
    const leadTier = safeScoreWebLead({
      service: values.service,
      message: values.message,
      zip: values.zip,
      town: values.town,
      budgetRange: values.budgetRange,
      timeline: values.timeline,
    });

    const rows: { label: string; html: string }[] = [
      { label: 'Name', html: safe.fullName ?? '' },
      { label: 'Email', html: safe.email ? `<a href="mailto:${safe.email}">${safe.email}</a>` : 'Not provided' },
      { label: 'Phone', html: `<a href="tel:${safe.phone}">${safe.phone}</a>` },
      {
        label: 'Text consent',
        html: consent.consent
          ? `Yes (${escapeHtml(consent.textVersion)})`
          : 'No',
      },
      { label: 'Service', html: safe.service ?? '' },
      ...(quickVisit ? [{ label: 'Form', html: 'quick_visit' }] : []),
    ];
    if (safe.address) rows.push({ label: 'Address', html: safe.address });
    if (safe.town) rows.push({ label: 'Town', html: safe.town });
    if (safe.zip) rows.push({ label: 'ZIP', html: safe.zip });
    if (safe.propertyType) rows.push({ label: 'Property', html: safe.propertyType });
    if (safe.timeline) rows.push({ label: 'Timeline', html: safe.timeline });
    if (safe.budgetRange) rows.push({ label: 'Budget', html: safe.budgetRange });
    if (safe.referralSource) rows.push({ label: 'Heard about us', html: safe.referralSource });

    // Attribution: where this lead came from, first-touch, captured in the
    // browser (src/lib/attribution.ts). It does not depend on GA4. The owner
    // email, the ledger and the Job Board summary all carry it.
    const attribution = {
      zip: values.zip,
      town: values.town,
      utmSource: values.utmSource,
      utmMedium: values.utmMedium,
      utmCampaign: values.utmCampaign,
      referrer: values.referrer,
      landingPath: values.landingPath,
    };
    rows.push({ label: 'Source', html: escapeHtml(describeLeadSource(attribution)) });
    if (safe.landingPath) rows.push({ label: 'Landing page', html: safe.landingPath });

    const rowsHtml = rows
      .map(
        (r) => `
        <tr>
          <td style="padding: 12px 8px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #1a2744; width: 130px;">${r.label}</td>
          <td style="padding: 12px 8px; border-bottom: 1px solid #e2e8f0; color: #1a2744;">${r.html}</td>
        </tr>`
      )
      .join('');

    const messageBlock = safe.message
      ? `
        <div style="margin-top: 20px; padding: 16px; background-color: white; border-radius: 8px; border: 1px solid #e2e8f0;">
          <h3 style="color: #1a2744; margin: 0 0 8px 0; font-size: 14px;">Project Details</h3>
          <p style="margin: 0; color: #333; line-height: 1.6;">${safe.message}</p>
        </div>`
      : '';

    // AI "heads up" summary — a short plain-English blurb of what the visitor
    // wants, for Jose/Miguel to skim before calling back. Purely additive:
    // env-gated on AI_GATEWAY_API_KEY and never throws, so an AI outage or
    // missing key never affects the email/SMS/ledger flow below. See
    // src/lib/ai-lead-summary.ts.
    const aiSummary = await summarizeLead({
      fullName: values.fullName!,
      service: values.service!,
      message: values.message,
      propertyType: values.town
        ? `${values.propertyType ?? ''}${values.propertyType ? ' · ' : ''}Town: ${values.town}`
        : values.propertyType,
      timeline: values.timeline,
      budgetRange: values.budgetRange,
      zip: values.zip,
    });
    const aiSummaryBlock = aiSummary
      ? `
        <div style="margin-top: 20px; padding: 16px; background-color: #eef2ff; border-radius: 8px; border: 1px solid #c7d2fe;">
          <h3 style="color: #1a2744; margin: 0 0 8px 0; font-size: 14px;">🤖 AI Heads-Up</h3>
          <p style="margin: 0; color: #333; line-height: 1.6;">${escapeHtml(aiSummary)}</p>
        </div>`
      : '';

    let ownerEmailOk = false;
    if (RESEND_API_KEY) {
      try {
        const resendResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: 'Real Elite Contracting <info@realelitecontracting.com>',
            to: [TO_EMAIL],
            subject: `${leadTier?.tier === 'A' ? '⭐ Priority — ' : ''}New lead: ${values.service} — ${values.fullName}`,
            reply_to: values.email,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background-color: #1a2744; padding: 20px; text-align: center;">
                  <h1 style="color: #ffffff; margin: 0; font-size: 22px; letter-spacing: 0.5px;">New Estimate Request</h1>
                  <p style="color: #c0392b; margin: 4px 0 0; font-size: 11px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase;">Built With Military Precision</p>
                </div>
                <div style="padding: 24px; background-color: #f8f9fa; border: 1px solid #e2e8f0;">
                  <table style="width: 100%; border-collapse: collapse;">${rowsHtml}</table>
                  ${messageBlock}
                  ${aiSummaryBlock}
                </div>
                <div style="padding: 16px; text-align: center; color: #718096; font-size: 12px;">
                  <p>This estimate request was submitted via realelitecontracting.com</p>
                </div>
              </div>
            `,
          }),
        });

        if (resendResponse.ok) {
          ownerEmailOk = true;
        } else {
          const errorData = await resendResponse.text().catch(() => '');
          console.error('Resend API error:', {
            status: resendResponse.status,
            body: redactForLog(errorData),
          });
        }
      } catch (err) {
        console.error('Resend API network error', redactForLog(err));
      }
    }

    // Owner speed-to-lead SMS. This is not a customer text. It is not gated
    // by SMS_CONSENT_CONFIRMATION_ENABLED. It goes only to TWILIO_TO_NUMBER
    // when all four Twilio credential vars are set. Scope is documented in
    // docs/SMS_ENROLLMENT_SETUP.md. Fire-and-forget so a Twilio outage never
    // breaks lead capture.
    if (
      TWILIO_ACCOUNT_SID &&
      TWILIO_AUTH_TOKEN &&
      TWILIO_FROM_NUMBER &&
      TWILIO_TO_NUMBER
    ) {
      const smsAllowed = await reserveOwnerSms();
      const smsBody = buildOwnerLeadSms({
        fullName: values.fullName!,
        service: values.service!,
        town: values.town,
        budgetRange: values.budgetRange,
        timeline: values.timeline,
        zip: values.zip,
        phone: values.phone!,
      });

      const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`;
      const twilioAuth = Buffer.from(
        `${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`
      ).toString('base64');

      const twilioForm = new URLSearchParams({
        From: TWILIO_FROM_NUMBER,
        To: TWILIO_TO_NUMBER,
        Body: smsBody,
      });

      if (smsAllowed.send) {
        fetch(twilioUrl, {
          method: 'POST',
          headers: {
            Authorization: `Basic ${twilioAuth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: twilioForm.toString(),
        })
          .then((res) => {
            if (!res.ok) {
              return res
                .text()
                .then((body) =>
                  console.error('Twilio SMS failed', {
                    status: res.status,
                    body: redactForLog(body),
                  })
                );
            }
          })
          .catch((err) => {
            console.error('Twilio SMS network error', redactForLog(err));
          });
      }
    }

    // Durable lead ledger. Attempted whether or not the owner email sent. It never throws.
    // Customer enrollment SMS below runs only when this insert echoes a
    // consent id. A ledger miss still leaves the form and customer email
    // successful. See src/lib/leads.ts.
    const isLuxuryLead = (values.service ?? '').startsWith('[Luxury Consultation]');
    // The ledger schema has no town / referral columns (docs/LEAD_LEDGER_SETUP.md),
    // so the two intake fields ride along in the message text rather than
    // as columns an insert would reject.
    const intakeNotes = [
      quickVisit ? 'Form: quick_visit' : null,
      values.town ? `Town: ${values.town}` : null,
      values.referralSource ? `Heard about us: ${values.referralSource}` : null,
    ].filter(Boolean);
    const ledgerMessage =
      intakeNotes.length > 0
        ? [values.message, intakeNotes.join(' · ')].filter(Boolean).join('\n\n')
        : values.message;
    const leadWrite = await recordLead({
      leadType: inferLeadType(values.service ?? ''),
      luxury: isLuxuryLead,
      fullName: values.fullName!,
      email: values.email ?? '',
      phone: values.phone!,
      service: values.service!,
      zip: values.zip,
      budgetRange: values.budgetRange,
      timeline: values.timeline,
      propertyType: values.propertyType,
      message: ledgerMessage,
      aiSummary: aiSummary ?? undefined,
      attribution,
      consent,
    });

    // Job Board ingest. Same JSON shape as elite-agent phone leads, plus
    // the consent record. Unset LEAD_WEBHOOK_URL is a no-op and never fails
    // the request. See src/lib/lead-webhook.ts.
    const webhookOk = await postLeadWebhook(
      buildLeadWebhookPayload(
        {
          name: values.fullName!,
          phone: values.phone!,
          email: values.email ?? '',
          service: values.service!,
          message: values.message,
          // The Job Board intake has no attribution fields, so the source
          // and landing page ride at the end of the summary text;
          // buildWebhookSummary keeps them inside the intake's 2,000 cut.
          sourceNote: [leadSourceNote(attribution), quickVisit ? 'Form: quick_visit' : ''].filter(Boolean).join(' · '),
          zip: values.zip,
          town: values.town,
          address: values.address,
          howHeard: values.utmSource || values.referralSource || values.referrer || 'website',
          consent,
        },
        websiteLeadCallSid()
      )
    );

    if (!ownerEmailOk && !leadWrite.ok && !webhookOk) {
      console.error('estimate: every durable delivery channel failed; lead not captured');
      if (!RESEND_API_KEY) {
        return NextResponse.json(
          {
            error: `We couldn't send the request automatically. Please call ${BUSINESS.phone} and we'll take it from there.`,
          },
          { status: 503 }
        );
      }
      return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
    }

    // Customer enrollment text. consentId is set only when Supabase echoed
    // the lead row. A skipped or failed ledger write leaves it null, the
    // text is not sent, and the form still succeeds.
    try {
      await sendSmsConsentConfirmation({
        phone: values.phone!,
        consent,
        consentId: leadWrite.ok ? leadWrite.consentId : null,
      });
    } catch (err) {
      console.error('SMS consent confirmation failed', redactForLog(err));
    }

    // Customer confirmation — a warm receipt so they know it landed and what
    // happens next. Non-fatal: the owner email above already captured the
    // lead, so a skip or a failure here is logged and the request still succeeds.
    const confirmationGate = RESEND_API_KEY && values.email
      ? await reserveCustomerConfirmation(values.email!, values.phone!)
      : { send: false };
    if (confirmationGate.send) {
      const confirmation = customerConfirmationContent(consent.consent);
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: 'Real Elite Contracting <no-reply@realelitecontracting.com>',
            to: [values.email],
            reply_to: TO_EMAIL,
            subject: 'We got your request — here’s what happens next',
            html: confirmation.html,
            text: confirmation.text,
          }),
        });
      } catch (err) {
        console.error('Customer confirmation email failed', redactForLog(err));
      }
    }

    return NextResponse.json(
      { message: 'Estimate request sent successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Estimate form error:', redactForLog(error));
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
