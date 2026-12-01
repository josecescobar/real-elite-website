# GA4 is not counting your leads — verified 2026-09-17

**Property:** Real Elite Contracting (`529942883`) · one web stream, `G-W9QH965H3Y`, created 2026-03-25.

## The finding

GA4 has three key events configured:

| Key event | Created | Fired by the site? |
| --- | --- | --- |
| `purchase` | 2026-03-25 | no |
| `close_convert_lead` | 2026-03-25 | no |
| `qualify_lead` | 2026-03-25 | no |

All three were created at property setup and are GA4's stock e-commerce /
CRM lead-stage defaults. None of the three appears anywhere in the site's
source. The event the site actually fires on a completed form is
`generate_lead`, and it is **not** marked as a key event.

Consequence: **key events over the 90 days to 2026-09-16 = 0**, across all
channels. The dashboard has been reporting zero conversions the whole time.

## The tracking itself works

Raw event counts, 2026-06-19 → 2026-09-16:

| Event | Count |
| --- | --- |
| `page_view` | 770 |
| `session_start` | 479 |
| `estimate_step_view` | 425 |
| `first_visit` | 399 |
| `user_engagement` | 326 |
| `scroll` | 66 |
| `form_start` (GA4 enhanced measurement) | 10 |
| `estimate_cta_click` | 7 |
| `estimate_step_advance` | 6 |
| `generate_lead` | **3** |
| `form_submit` | 3 |
| `estimate_step_submit` | 3 |
| `phone_click` | 2 |
| `post_lead_click` | 2 |
| `estimate_step_abandon` | 2 |

Three real leads. GA4 counted none of them.

## Fix (2 minutes, and only you can do it)

Read access to GA4 is not write access to GA4 configuration, so this one is
yours:

1. GA4 → **Admin** → **Data display** → **Key events** → **New key event**
2. Type `generate_lead` → Save
3. Repeat for `phone_click`

Typing the name directly is more reliable than the toggle on the Events
list, which only shows events seen in the last 48 hours.

Optional cleanup: `close_convert_lead` and `qualify_lead` are deletable and
will never fire — removing them stops the key-events report filling with
zero rows. `purchase` is a GA4 default and can be left alone.

This is not retroactive. GA4 starts counting from the moment you flip it;
the three leads already banked stay uncounted.

## Two things the numbers actually say

**`estimate_step_view` is not an engagement metric.** It fires when the form
renders, not when someone touches it — 425 views against 6 advances is a
measure of how many pages embed the form, not of drop-off. The
`estimate_step_start` event added on 2026-09-16 fires on first interaction
and is the honest top of that funnel; it postdates this window, so the next
pull is the first that can read it.

**The form is not the problem.** GA4's own `form_start` → `form_submit` is
10 → 3, a 30% completion rate once someone actually begins. The constraint
is upstream: 399 users in 90 days, about 4 a day. Traffic, not conversion.

## Why `phone_click` read 2

Because 34 of the site's 41 phone links fired nothing — every page template
behind the service, city, project, paving and combo pages rendered a bare
`<a href="tel:...">`. Fixed by routing all of them through `PhoneLink`; a
guard test now fails the build if a bare one comes back. Expect this number
to jump, and treat pre-2026-09-17 phone data as a floor, not a count.

---

## Re-verified 2026-09-18 — unchanged, and worse than stated above

Read again a day later against the live property. Nothing has moved, and one
figure above understates the problem:

- The three key events are still `purchase`, `close_convert_lead` and
  `qualify_lead`. Still none of them appear in the site's source.
- The finding above says "key events over the 90 days to 2026-09-16 = 0". The
  true figure is **0 over the property's entire lifetime**, 2026-03-25 →
  2026-09-17, all channels. There has never been a counted conversion on this
  property — not one that lapsed, one that never existed.
- Property health is otherwise clean: one web stream, `G-W9QH965H3Y`, enhanced
  measurement on, **zero configuration issues**, 41 organic sessions and 32
  users in the 48 days to 2026-09-17 at a 56% engagement rate.

That last point is the one worth holding on to: **the tag is fine and the data
is flowing.** This is a two-minute mapping error in the admin UI, not a
tracking implementation problem, and it is the single cheapest unblock
available anywhere in this project.

The baseline that depends on it is frozen in
`docs/phase-5-baseline-2026-09-18.md`.

### This does NOT gate the December lead read

An earlier version of this line said the 2026-12-15 read "can compare
impressions and positions but not leads". That was wrong, and it would have
sent whoever follows this document past the very comparison they should run.

**Raw events are already readable.** The table above — `generate_lead` 3,
`phone_click` 2, `form_submit` 3 — was pulled with none of these marked as key
events. The key-event flag governs GA4's *conversion reporting*, not whether
the event is recorded or queryable.

**And comparing key events across December would manufacture a result**,
precisely because the flag is not retroactive (see above). Flip it in October,
compare key events in December, and the baseline window is zero by
construction — a rise that measures when a checkbox was ticked.

So December compares **raw `generate_lead` and `phone_click` counts**. Both
series carry an instrumentation discontinuity that must be handled — the phone
links before 2026-09-16, and `trackLead()` before 2026-07-06 — and
`phase-5-baseline-2026-09-18.md` states both.

The flag still needs fixing: it drives the owner's own dashboard, anything
Google Ads optimises toward, and every future reader of GA4 who does not have
this document open beside them. It simply is not what stands between Phase 5
and a lead comparison.

---

## 2026-11-30 — GA4 was receiving almost nothing: the site's own CSP blocked it

**Correction to "The tracking itself works" and "the tag is fine and the data
is flowing" above.** Both were true on 2026-09-18. They stopped being true
some time after, and nothing in the repo changed to cause it.

### What was measured

Chrome, a production build with the live Content-Security-Policy, arriving
with a `https://www.google.com/` referrer. Then the same against
`https://www.realelitecontracting.com/contact`, with every analytics request
intercepted so nothing reached GA4 or Clarity.

| Hit | Where gtag.js sent it | Result |
| --- | --- | --- |
| `page_view` (session start, `dr=https://www.google.com/`) | `https://analytics.google.com/g/collect` | refused by `connect-src` |
| same hit, gtag's retry | `https://www.google.com/g/collect` | refused by `connect-src` |
| companion ping | `https://stats.g.doubleclick.net/g/collect` | refused by `connect-src` |
| `scroll`, second `page_view`, `user_engagement` | same two hosts | refused |

Every hit in the visit was refused. `connect-src` allowed
`https://*.google-analytics.com` and `https://*.analytics.google.com`; a CSP
wildcard matches subdomains only, so the bare `analytics.google.com` gtag.js
now posts to was never covered.

This is why GA4 showed 114 sessions and 1 organic session in three months
against 157 organic clicks in Search Console. The referrer was never
stripped: the hit that carries it never left the browser. What GA4 did record
came from browsers or tag versions still using an allowed
`*.google-analytics.com` endpoint; which ones is not known.

### Second fault: events queued ahead of `config` were discarded

Since the 2026-08-23 deferral (#99) the dataLayer read
`[event …, js, config]` on any page with an estimate form, because the form's
`estimate_step_view` fired before the deferred loader queued `config`. gtag.js
sent no hit for those events at all.

### What changed in the repo (2026-11-30)

- `next.config.ts`: `connect-src` now allows `https://analytics.google.com`,
  `https://www.google.com` and `https://stats.g.doubleclick.net`.
  `next.config.test.ts` pins them.
- `src/lib/analytics.ts` `initGtag()`: `js`, `config` and the landing
  `page_view` (URL, referrer and title read at page load) are queued when the
  page mounts. Only the download of gtag.js still waits for first interaction
  or 6 s. Events fired earlier are held and sent after `config`.
- Every `tel:` and `sms:` link fires `phone_click` / `sms_click`: `PhoneLink`,
  the new `SmsLink`, and `ContactLinkTracker` for any other link, including
  taps made before React hydrates.
- `generate_lead` now carries `form` as well as `page_path`.
- `src/lib/analytics-sanitize.ts`: every URL and string parameter is cleaned
  of personal data before it reaches gtag, and the sanitized `page_location`
  replaces the raw one gtag.js would read for itself.
- `DeferredAnalytics` sends the `page_view` for every client navigation
  (see the required GA4 setting below).

Re-measured after the change: `page_view` (`_ss=1`, `dr=https://www.google.com/`)
sent to `analytics.google.com`, no CSP violations, `estimate_step_view` sent,
and a phone tap 1.2 s after load with no earlier interaction sent
`phone_click`.

### Still to do in GA4 Admin — two settings, both required

**1. Key events (unchanged, and still not done).** The public tag config on
2026-11-30 still lists `purchase`, `close_convert_lead` and `qualify_lead` as
the only key events. Mark `generate_lead`, `phone_click` and `sms_click`
(steps under "Fix" above).

**2. Turn off "Page changes based on browser history events".**

1. GA4 → **Admin** → **Data collection and modification** → **Data streams**
   → the web stream (`G-W9QH965H3Y`)
2. **Enhanced measurement** → the gear icon
3. Under **Page views** → **Show advanced settings**
4. Untick **Page changes based on browser history events** (leave "Page
   loads" ticked) → **Save**

Why it is required: the site now sends its own `page_view` for every client
navigation (any change of path or query string), with the URL and referrer
sanitized — personal query parameters (`email`, `phone`, `name`, `address`,
…) removed, and anything shaped like an email or phone number redacted, even
inside a `utm_*` value. GA4's history setting sends a second `page_view` for
the same navigation, built from the raw browser URL. Until it is off:

- every client navigation is counted as two page views, and
- that second hit can carry an unsanitized URL or referrer (measured
  2026-11-30: a `?phone=` on the landing URL reached GA as `page_referrer`
  on the next navigation).

Nothing is lost by turning it off. The site does not rewrite the address bar
to work around this; the setting is the fix.

### Reading the numbers across this date

Sessions, organic sessions and every event count will jump on the day this
deploys. That is the block lifting, not a traffic change. Do not compare GA4
figures across the deploy date; use Search Console clicks for the
before/after, and the "Source" line on lead emails for where leads came from.
