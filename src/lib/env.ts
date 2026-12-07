/**
 * Typed, centralized access to environment variables.
 *
 * Before this module, `process.env.X` was read raw in ~8 files with the
 * variable names spelled out as bare strings and defaults applied ad hoc.
 * This is the single catalog of every env var the app reads, with a typed
 * return for each and a one-line note on what it powers. The contract
 * mirrors `.env.example`.
 *
 * Behavior is intentionally identical to the previous inline reads:
 *
 *  - Every accessor reads `process.env` LIVE on each call (it does not cache
 *    a value at import time). Call sites that previously read at module scope
 *    still read at module scope; call sites that read per-request (e.g.
 *    `sendSms`, the /api/voice handler) still read per-request. This keeps
 *    the existing tests — which mutate `process.env` between cases — green.
 *  - Accessors return the raw value (`string | undefined`). Existing `||`
 *    defaults are intentionally left at their call sites so this migration is
 *    a pure in-place substitution with no semantic change.
 *
 * Server-only: most of these are secrets (Resend, Twilio, Upstash). Do not
 * import this module into a Client Component. The `NEXT_PUBLIC_*` accessors
 * reference the literal `process.env.NEXT_PUBLIC_*` so Next.js can still
 * statically inline them at build time.
 */

export const env = {
  /** Unset keeps booking disabled. */
  bookingUrl: (): string | undefined => process.env.NEXT_PUBLIC_BOOKING_URL,
  /** Vercel-injected deploy environment: 'production' | 'preview' | 'development'. */
  vercelEnv: (): string | undefined => process.env.VERCEL_ENV,

  // ── Analytics (public, env-gated) ────────────────────────────────────────
  /**
   * GA4 measurement ID. GA loads ONLY in Vercel production so local dev and
   * preview deploys never pollute real analytics; `NEXT_PUBLIC_GA_ID`
   * overrides the built-in default. Outside production it returns whatever
   * `NEXT_PUBLIC_GA_ID` is set to (usually undefined → GA does not load).
   */
  gaMeasurementId: (): string | undefined =>
    process.env.VERCEL_ENV === 'production'
      ? process.env.NEXT_PUBLIC_GA_ID ?? 'G-W9QH965H3Y'
      : process.env.NEXT_PUBLIC_GA_ID,
  /** Google Tag Manager container ID. No-op until set. */
  gtmId: (): string | undefined => process.env.NEXT_PUBLIC_GTM_ID,
  /**
   * Microsoft Clarity project ID (heatmaps + session recordings).
   * Same production default as GA so a missing env var cannot drop the tag.
   * `NEXT_PUBLIC_CLARITY_ID` overrides. Preview/dev stay opt-in.
   */
  clarityId: (): string | undefined =>
    process.env.VERCEL_ENV === 'production'
      ? process.env.NEXT_PUBLIC_CLARITY_ID ?? 'y6j2ghobe7'
      : process.env.NEXT_PUBLIC_CLARITY_ID,

  // ── Resend (estimate / lead email) ───────────────────────────────────────
  /** Resend API key. When absent the estimate route returns 503 gracefully. */
  resendApiKey: (): string | undefined => process.env.RESEND_API_KEY,
  /** Override inbox for estimate emails (call sites apply the default). */
  estimateToEmail: (): string | undefined => process.env.ESTIMATE_TO_EMAIL,

  // ── Twilio (speed-to-lead SMS + missed-call routing) ─────────────────────
  twilioAccountSid: (): string | undefined => process.env.TWILIO_ACCOUNT_SID,
  twilioAuthToken: (): string | undefined => process.env.TWILIO_AUTH_TOKEN,
  twilioFromNumber: (): string | undefined => process.env.TWILIO_FROM_NUMBER,
  twilioToNumber: (): string | undefined => process.env.TWILIO_TO_NUMBER,
  /** Overrides header reconstruction for Twilio webhook signature checks. */
  twilioWebhookBaseUrl: (): string | undefined =>
    process.env.TWILIO_WEBHOOK_BASE_URL,
  /** Number the inbound call forwards to before it counts as missed. */
  missedCallForwardNumber: (): string | undefined =>
    process.env.MISSED_CALL_FORWARD_NUMBER,

  // ── Review engine ────────────────────────────────────────────────────────
  /** Gate for the internal review-request tool. */
  adminToolsKey: (): string | undefined => process.env.ADMIN_TOOLS_KEY,
  /** Review destination link (call site falls back to BUSINESS.social.google). */
  googleReviewLink: (): string | undefined => process.env.GOOGLE_REVIEW_LINK,

  // ── Google Solar (instant roof quote) ────────────────────────────────────
  googleSolarApiKey: (): string | undefined => process.env.GOOGLE_SOLAR_API_KEY,
  /**
   * Global cap on Google HTTP calls from /api/roof-estimate per 24h.
   * Default 300 at the call site. One measurement spends two (Geocoding,
   * then Solar). Cache hits do not count. Unset is fine. In production,
   * Google is skipped when Upstash is unset so a missing counter cannot
   * run up the bill; the manual quote still continues.
   */
  roofEstimateDailyCap: (): string | undefined => process.env.ROOF_ESTIMATE_DAILY_CAP,

  // ── Upstash Redis (durable rate limiting) ────────────────────────────────
  upstashRedisUrl: (): string | undefined => process.env.UPSTASH_REDIS_REST_URL,
  upstashRedisToken: (): string | undefined =>
    process.env.UPSTASH_REDIS_REST_TOKEN,
  /**
   * Global cap on customer confirmation emails per 24h. Default 150 at the
   * call site. Unset is fine; production still skips confirmations when
   * Upstash itself is unset.
   */
  estimateConfirmDailyCap: (): string | undefined =>
    process.env.ESTIMATE_CONFIRM_DAILY_CAP,
  /** Global cap on owner speed-to-lead SMS per 24h. Default 40 at the call site. */
  estimateSmsDailyCap: (): string | undefined => process.env.ESTIMATE_SMS_DAILY_CAP,

  // ── Cloudflare Turnstile (estimate bot check) ────────────────────────────
  /**
   * Server secret. When unset, /api/estimate does not require a token
   * (today's behavior) and logs a one-line warning. When set, a missing
   * or invalid token is rejected and nothing is sent.
   */
  turnstileSecretKey: (): string | undefined => process.env.TURNSTILE_SECRET_KEY,
  /**
   * Site key inlined into the estimate form widget. Must be the literal
   * NEXT_PUBLIC_ name so the client bundle can read it. Both keys stay
   * unset until Jose adds them in Vercel.
   */
  turnstileSiteKey: (): string | undefined =>
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,

  // ── Supabase (durable lead ledger) ───────────────────────────────────────
  /** Supabase project URL. When absent, the lead ledger no-ops (email/SMS
   *  remain the source of truth for delivery). */
  supabaseUrl: (): string | undefined => process.env.SUPABASE_URL,
  /** Supabase service-role key — server-only; bypasses RLS to insert leads.
   *  Both this and the URL must be set for the ledger to write. */
  supabaseServiceRoleKey: (): string | undefined =>
    process.env.SUPABASE_SERVICE_ROLE_KEY,

  // ── Grokbot sales ops ────────────────────────────────────────────────────
  /** draft_only | safe_autopilot | full_autopilot. Default safe_autopilot. */
  salesAgentMode: (): string | undefined => process.env.SALES_AGENT_MODE,
  /** Bearer key for /api/agents/grokbot/* (ChatGPT bridge + tools). */
  grokbotApiKey: (): string | undefined => process.env.GROKBOT_API_KEY,
  /**
   * Comma-separated scope override for GROKBOT_API_KEY. Unset or blank
   * keeps the reduced default (every scope except leads:send). A set
   * value with no recognized scope grants nothing. ADMIN_TOOLS_KEY
   * ignores this and always has every scope.
   */
  grokbotScopes: (): string | undefined => process.env.GROKBOT_SCOPES,
  /** Optional follow-up cadence, e.g. "2h,24h,3d,7d". */
  salesFollowupCadence: (): string | undefined => process.env.SALES_FOLLOWUP_CADENCE,
  thumbtackWebhookUser: (): string | undefined => process.env.THUMBTACK_WEBHOOK_USER,
  thumbtackWebhookPassword: (): string | undefined =>
    process.env.THUMBTACK_WEBHOOK_PASSWORD,
  /** Shared Bearer / X-Webhook-Token for paste-URL or simulated posts. */
  thumbtackWebhookToken: (): string | undefined => process.env.THUMBTACK_WEBHOOK_TOKEN,
  /** Optional HMAC secret if Thumbtack (or a proxy) signs the body. */
  thumbtackWebhookSecret: (): string | undefined => process.env.THUMBTACK_WEBHOOK_SECRET,
  /** Partner API OAuth access token — required to send Thumbtack replies. */
  thumbtackAccessToken: (): string | undefined => process.env.THUMBTACK_ACCESS_TOKEN,
  thumbtackBusinessId: (): string | undefined => process.env.THUMBTACK_BUSINESS_ID,
  xaiApiKey: (): string | undefined => process.env.XAI_API_KEY,
  openaiApiKey: (): string | undefined => process.env.OPENAI_API_KEY,

  // ── Vercel AI Gateway (AI lead summary) ──────────────────────────────────
  /** API key for the Vercel AI Gateway (ai-gateway.vercel.sh). When absent,
   *  the AI "heads up" lead summary is skipped — the owner email/SMS/ledger
   *  flow is completely unaffected. See src/lib/ai-lead-summary.ts. */
  aiGatewayApiKey: (): string | undefined => process.env.AI_GATEWAY_API_KEY,

  // ── Job Board lead webhook (website + phone leads) ───────────────────────
  /** Where finished website leads are POSTed. Unset → no-op. */
  leadWebhookUrl: (): string | undefined => process.env.LEAD_WEBHOOK_URL,
  /** Sent as Authorization: Bearer when set. */
  leadWebhookSecret: (): string | undefined => process.env.LEAD_WEBHOOK_SECRET,

  /**
   * Customer SMS gate. Unset, or any value other than "true" / "1", sends
   * nothing to customers: enrollment confirmation, missed-call text-back,
   * and review-request SMS. Owner alerts are not covered by this flag.
   * Jose sets it in Vercel only after the A2P campaign is approved.
   */
  smsConsentConfirmationEnabled: (): string | undefined =>
    process.env.SMS_CONSENT_CONFIRMATION_ENABLED,
} as const;
