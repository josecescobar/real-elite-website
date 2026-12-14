# PLAN-fable — Real Elite website upgrade plan

Date: 2026-12-13. Branch studied: `fable/upgrade-2026-12` (at `41598f3`). Author: architect pass, read-only.
Method: source read, plus read-only `curl` of the live site (about 70 requests). No build or test was run.
Measurements marked "computed" are worked out from Tailwind classes, not taken on a device.

Bottom line: the site is in good shape on speed, tracking, sitemap and internal links. The real defects are on mobile (the sticky bar is taller than the space reserved for it), in the blog (pricing tables render as raw `|` text on 11 guides), and in a handful of accessibility and schema details. Ten small items below fix them in one branch. No banned claim needs removing; several need Jose's eyes.

---

## 1. Findings by area

### 1.1 Lead conversion

- **Good already.** Every `tel:` goes through `PhoneLink`, every `sms:` through `SmsLink` (guard tests). The sticky mobile bar has Call, Text and a page-aware primary action (`src/lib/cta-intent.ts:34-76`). The estimate form is three short steps with correct `type` / `autoComplete` / `inputMode` (`src/components/shared/MultiStepEstimateForm.tsx:363-372, 512-540`). Success states are focused and offer next steps (`MultiStepEstimateForm.tsx:266-289`, `src/components/shared/SuccessNextSteps.tsx`).
- **No trust signal at the point of submit.** Step 3 of the estimate form ends with Turnstile and the privacy notice only (`MultiStepEstimateForm.tsx:557-558`). The verified Google rating (`src/components/reviews/GoogleRatingLine.tsx`) and the license line (`CONTRACTOR_LICENSES.summary`, `src/lib/claims.ts:21-22`) are published elsewhere but not beside the button.
- **Email clicks are tracked three different ways.** Footer fires `email_click` (`src/components/layout/Footer.tsx:135-138`); contact fires `contact_method_click` (`src/app/contact/page.tsx:118-122`); six other `mailto:` links fire nothing (`src/app/not-found.tsx:64`, `src/app/error.tsx:70`, `src/app/privacy/page.tsx:112`, `src/app/sms-terms/page.tsx:195`, `src/app/capability-statement/page.tsx:191,371`). Neither event name is in `ANALYTICS_EVENTS` (`src/lib/analytics-events.ts:12-26`), which CLAUDE.md says is the single source.
- **Failed validation does not move focus.** `MultiStepEstimateForm.tsx:179-211` and `src/components/consultation/LuxuryConsultationForm.tsx:239-252` only call `setErrors`; on a phone the error can be off-screen.
- **Quick visit form success is not focused.** `src/components/conversion/QuickVisitForm.tsx:66` swaps the form for a `role="status"` div; focus drops to `<body>`.
- **Sticky bar shows on form pages** (`/contact`, `/estimate`, `/design-consultation`, quote tools, `/sales`, `/review-request`); `src/components/layout/StickyMobileCTA.tsx` has no path or focus check. Deferred: it is a conversion judgement, see the Deferred section.

### 1.2 Mobile layout

- **Sticky bar overhangs its reserved space.** The bar is two rows, about 121px computed (`StickyMobileCTA.tsx:30-50`: 12 + 44 + 8 + 44 + 12 + border). `src/app/globals.css:131-135` reserves `72px + safe-area`. The ~49px overhang currently lands in the footer's bottom padding, so nothing is hidden today, but only by coincidence.
- **The in-article CTA sits under the bar.** `src/components/blog/StickyInArticleCTA.tsx:54` is `bottom-[80px] z-30`; the bar is z-40 and ~121px tall, so roughly the lower 41px of the card, including part of its buttons, is covered on every guide.
- **Anchor targets hide under the sticky header** (~73px). No `scroll-mt-*` on `src/app/contact/page.tsx:177` (`#estimate`, the sticky bar's default target), `src/components/services/StickyEstimateRail.tsx:35`, `src/components/services/LuxuryConsultationRail.tsx:36`, `src/app/service-areas/[slug]/[service]/page.tsx:173`.
- **Mobile menu uses `100vh`** (`src/components/layout/Header.tsx:172`); on iOS Safari the last CTA buttons fall behind the toolbar. The menu also stays open after tapping the "Design-Build" parent link (`Header.tsx:184-186`).
- **Header row overflows at 320px.** Logo + Call + Text + Estimate + hamburger need ~305px inside a 272px box (`Header.tsx:50, 136-164`, computed). Fits at 360px with ~7px spare.
- **Tap targets under 44px** (computed): submenu links 36px (`Header.tsx:216`), "More" links 36px (`Header.tsx:241`), submenu toggle 40px (`Header.tsx:194`), footer phone and email ~20px stacked (`Footer.tsx:131,139`), in-article CTA dismiss button 16px (`StickyInArticleCTA.tsx:78-85`).
- **Unverified:** on a 390x844 phone with Safari toolbars, the homepage hero's primary button probably sits below the fold (`src/components/home/Hero.tsx:42-73`). Needs a device check before changing copy or padding.

### 1.3 Speed

- **Already tuned.** Live hero is a 22 KB AVIF at 828w with a responsive preload and `fetchPriority="high"` (`Hero.tsx:28-36`). GA4 and Clarity wait for first input or 6s (`src/components/analytics/DeferredAnalytics.tsx:13-15`). No third-party `<script src>` is in the live homepage HTML. Fonts are two self-hosted variable families with `display: swap` (`src/app/layout.tsx:35-47`). The lightbox and booking embed load on demand. Every `fill` image has `sizes`.
- **`priority` is deprecated in Next 16.** `node_modules/next/dist/docs/app/api-reference/components/image.md:296` says to use `preload`. Four uses: `Hero.tsx:32`, `src/components/services/ServicePageTemplate.tsx:110`, `src/components/blog/GuideTemplate.tsx:199`, `src/components/projects/ProjectPageTemplate.tsx:69`. Only the homepage hero also sets `fetchPriority="high"`.
- **Three font files are preloaded on every page**, including Newsreader italic, which only the accent word in headlines uses (`layout.tsx:35-41`). Possible LCP contention on slow connections; not measured.
- **Static files under `/images/` are served `max-age=0, must-revalidate`** (live header on `/images/logo.png`). Low impact because most images go through `/_next/image`.
- **Homepage HTML is 179 KB, 83 KB of it the inline RSC payload.** Inherent to the App Router; no action.

### 1.4 Local SEO and schema

- **Good already.** One sitewide `GeneralContractor` node with `@id …/#business`, NAP from `BUSINESS`, hours matching `BUSINESS.hours`, `sameAs` limited to verified profiles (`layout.tsx:136-190`). No review or rating schema (`src/lib/social-proof.ts:10`). Canonicals, titles (all sampled ≤ 60 chars) and descriptions are per-page via `buildMetadata` (`src/lib/seo.ts:82-120`). `FAQPage` and `BreadcrumbList` are present on service, combo, area, guide, paving and project templates. Live sitemap has 592 URLs; a 30-URL sample all returned 200. NAP is consistent: one phone, one email, Martinsburg WV 25405 everywhere.
- **Service pages declare a second, anonymous contractor.** `src/components/seo/ServiceSchema.tsx:29-41` emits a `provider` with no `@id` (confirmed live on `/services/roofing`). The combo route already does it correctly (`src/app/services/[service]/[city]/page.tsx:263-269`).
- **No `BreadcrumbList` on the top-level static pages**: `/about`, `/contact`, `/faq`, `/reviews`, `/projects`, `/gallery`, `/services`, `/service-areas`, `/resources`, `/estimate`, `/design-consultation`, `/financing`, `/veterans`, `/storm-damage` (confirmed live on `/contact`, `/faq`, `/about`).
- **Minor:** combo pages with `includeLocalBusiness` emit a `LocalBusiness` node under the same `@id` as the sitewide `GeneralContractor` (`[service]/[city]/page.tsx:283-293`). It merges harmlessly; no action.
- **Minor:** five links point at town-first duplicate pages that canonical elsewhere and are excluded from the sitemap: `src/lib/service-city-content.ts:1029`, `content/blog/basement-remodeling-cost-ashburn-leesburg-2026.md:78`, `content/blog/kitchen-remodel-cost-loudoun-county-2026.md:73`.
- **Minor:** `/projects/filtered` and `/reviews/filtered` answer directly with `index, follow` (canonical points to the parent, so it is safe).

### 1.5 Accessibility

- **OK and not re-checked:** skip link and landmarks (`layout.tsx:197-217`); labels on every field; `aria-invalid` / `aria-describedby` on field errors; icon `aria-hidden`; footer social link names; reduced-motion block (`globals.css:276-287`); no JS animation or autoplay.
- **Three `h3` come before the `h1` on every page.** The mega-menu column headings are `<h3>` (`src/components/layout/MegaMenu.tsx:36, 67`). Confirmed live: heading sequence starts `h3 h3 h3 h1`.
- **FAQ panel ids contain spaces.** `src/components/faq/FaqAccordion.tsx:25,33,44` builds `panel-${section.heading}-${idx}`; headings such as "Pricing & Timeline" (`src/app/faq/page.tsx:59`) produce an invalid id, so `aria-controls` breaks for those sections.
- **No global `:focus-visible` rule** in `globals.css`. Mobile-menu links, footer text links, hero inline links and breadcrumbs rely on the browser default, which is weak on the dark footer.
- **Invisible or clipped focus rings.** The sticky bar's primary button has a ring the same colour as the button and no offset (`StickyMobileCTA.tsx:50`). `.chip-row` (`globals.css:263-266`) sets `overflow-x: auto`, which clips rings on filter chips. `StickyInArticleCTA.tsx:66,73,78` have no focus style.
- **"Property type" is not a labelled group.** `MultiStepEstimateForm.tsx:398` is a `<label>` with no `htmlFor` over `aria-pressed` buttons; the error at `:419` is not tied to the group.
- **Contrast failures (computed from `@theme`):** `charcoal-400` on white is 3.58:1, used for "(optional)" at `MultiStepEstimateForm.tsx:447,465`, `LuxuryConsultationForm.tsx:561`, the placeholder at `LuxuryConsultationForm.tsx:175`, and the label at `src/app/resources/page.tsx:115`. `brand-red` on navy-900 is 3.23:1 for the 0.65rem eyebrow at `LuxuryConsultationRail.tsx:39`.
- **Escape in the mega menu drops focus to `<body>`** and the trigger link carries `aria-haspopup` with no `aria-expanded` (`Header.tsx:89-99`).

### 1.6 Design polish

- **Blog tables render as raw pipe text.** `GuideTemplate.tsx:269` calls `MDXRemote` without `remark-gfm` (not in `package.json`). Confirmed live: `/blog/deck-cost-per-square-foot-eastern-panhandle-2026` has zero `<table>` elements and shows `| Composite (Trex, TimberTech) | $30–$55 | …` as a paragraph. 11 posts in `content/blog/` contain tables, most of them the cost guides.
- **Very small uppercase labels.** `text-[0.6rem]` and `text-[0.65rem]` (9.6–10.4px) appear about 60 times (e.g. `Header.tsx:68`, `Footer.tsx:119`). Legible on desktop, strained on phones. Not changed in this plan.
- **Dead components.** `src/components/home/CTASection.tsx` and `HomeEstimate.tsx` are exported from the barrel but mounted nowhere; `BeforeAfter.tsx` likewise. Tests reference the first two (`src/lib/analytics-surfaces.test.ts:74,95`), so leave them.
- **No route-level `loading.tsx`.** Pages are static, so the gap is theoretical.
- **404 and error pages** are on-brand and carry phone, estimate and home links (`src/app/not-found.tsx`).

### 1.7 Broken links

- **No broken internal links, anchors, `tel:`, `sms:` or `mailto:` hrefs.** All 316 distinct internal targets in `src/`, `content/` and `public/` resolve. Every `#estimate` target the sticky bar uses exists. All contact hrefs use `BUSINESS.phoneRaw` / `BUSINESS.email`. `tests/built-links.test.ts` already fails CI on internal 404s and links to redirects.
- **Thumbtack review badge goes to a login page.** `src/lib/reviews/data.ts:30-31` is a `/profile/services/<id>/reviews` URL; signed-out requests get `302 → thumbtack.com/login`. Shown twice on live `/reviews`.
- **`/leave-a-review` lands on the site's own `/reviews`, not Google.** Live response is `307 → /reviews`, the fallback in `src/app/leave-a-review/route.ts:5`, which means `GOOGLE_REVIEW_LINK` is unset in production.
- **Sitemap vs routes:** no noindex, redirected or internal-tool URL is in the sitemap; no public page is orphaned. `/kitchen-visualizer`, `/warranty` and `/cost-guide` are thinly linked but reachable.

---

## 2. Upgrade items (one branch, in this order)

Each item is its own commit so any one can be reverted alone. Run `npm run typecheck && npm run lint && npm test && npm run build` before pushing.

### Item 1 — Reserve the real height of the mobile sticky bar
- **Area:** mobile layout, conversion. **Risk:** low. **Safe to build now:** yes.
- **Why:** bar is ~121px, body reserves 72px; the in-article CTA is half covered on every guide (1.2).
- **What:**
  - `src/app/globals.css`: add `--sticky-cta-h: 124px;` under `:root` and change the `max-width: 1023px` body rule to `padding-bottom: calc(var(--sticky-cta-h) + env(safe-area-inset-bottom))`.
  - `src/components/blog/StickyInArticleCTA.tsx:54`: replace `bottom-[80px]` with `bottom-[calc(var(--sticky-cta-h)+env(safe-area-inset-bottom)+8px)]`.
  - `src/components/layout/StickyMobileCTA.tsx:50`: replace the same-colour ring with the `focus-ring` class.
  - Do not change the bar's markup, labels, hrefs or events.
- **Verify:** new `StickyMobileCTA.test.tsx` asserting the three links, their `location` params and the `focus-ring` class; a `globals.css` text assertion that the body padding uses `--sticky-cta-h`. Manual: at 390px on a guide, the in-article card's buttons are fully visible above the bar.

### Item 2 — Render tables in the guides
- **Area:** design polish, mobile overflow. **Risk:** medium (one new free npm dependency). **Safe to build now:** yes, if `npm install` works; otherwise defer.
- **Why:** 11 guides show pricing tables as raw `|` text on the live site (1.6). The blog is where the search clicks are (`docs/SESSION-STATE.md`, PR #157).
- **What:**
  - `npm install remark-gfm` (MIT, no service, no env var).
  - `src/components/blog/GuideTemplate.tsx:269`: pass `options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}` to `MDXRemote`. Read the `next-mdx-remote` v6 README in `node_modules` first for the exact option shape.
  - Add a `table` entry to `mdxComponents` that wraps the table in `<div className="overflow-x-auto">`, plus `th` / `td` entries using existing tokens (`border-steel-200`, `text-sm`, `px-3 py-2`).
  - Check `src/lib/markdown-twins.ts` output is unchanged (the `.md` twins should keep raw tables).
- **Verify:** new test rendering a post with a table through the template and asserting one `<table>` inside an `overflow-x-auto` wrapper; `npm run test:built` after build; eyeball two cost guides at 360px. GFM also turns on autolinks and strikethrough: grep `content/blog` for `~~` and bare URLs and confirm none change.

### Item 3 — Mobile header and anchor fixes
- **Area:** mobile layout, nav. **Risk:** low. **Safe to build now:** yes.
- **Why:** forms land under the sticky header; iOS menu clipped; menu stays open; 320px overflow (1.2).
- **What:**
  - Add `scroll-mt-24` to `src/app/contact/page.tsx:177`, `StickyEstimateRail.tsx:35`, `LuxuryConsultationRail.tsx:36`, `src/app/service-areas/[slug]/[service]/page.tsx:173`.
  - `Header.tsx:172`: `max-h-[calc(100vh-4.5rem)]` → `max-h-[calc(100dvh-4.5rem)]`.
  - `Header.tsx`: close the mobile menu when `usePathname()` changes (one `useEffect`).
  - `Header.tsx:158-163`: hide the mobile "Estimate" text link below 360px (`hidden min-[360px]:inline-flex`); the sticky bar already carries that action.
  - `Header.tsx:194, 216, 241`: raise tap height to 44px (`min-h-11 flex items-center`; toggle `p-3.5`).
- **Verify:** extend `Header.test.tsx`: menu closes on pathname change; utility links carry `min-h-11`. Existing header tests must still pass unchanged.

### Item 4 — Accessibility quick fixes in shared components
- **Area:** accessibility. **Risk:** low. **Safe to build now:** yes.
- **Why:** findings in 1.5.
- **What:**
  - `MegaMenu.tsx:36, 67`: `<h3>` → `<p>` with the same classes.
  - `FaqAccordion.tsx:25`: build the key from the section index, not the heading text.
  - `globals.css`: add `:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }` plus an override using `--color-accent-light` inside `.bg-navy-900, .bg-navy-800`. Elements that already set `focus-visible:outline-none` with a ring are unaffected.
  - `globals.css` `.chip-row`: add `py-1` so rings are not clipped.
  - `StickyInArticleCTA.tsx:66,73,78`: add `focus-ring-on-navy`; give the dismiss button `min-h-11 min-w-11 inline-flex items-center justify-center`.
  - `Header.tsx:89-99`: on Escape, focus the trigger link instead of blurring; remove `aria-haspopup`.
- **Verify:** `Header.test.tsx` (Escape returns focus; check whether a test asserts `aria-haspopup` and update it); new `FaqAccordion.test.tsx` asserting every `aria-controls` matches `/^[\w-]+$/` and resolves to an element; a test that the document's first heading on a rendered layout is not from the menu.

### Item 5 — Estimate form: group label, focus on error, contrast
- **Area:** accessibility, conversion. **Risk:** low-medium (busiest form; 519-line test file). **Safe to build now:** yes.
- **Why:** 1.1 and 1.5. No field, copy, step, payload or event changes.
- **What (`MultiStepEstimateForm.tsx`):**
  - `:398-419`: wrap the property-type buttons in `<fieldset>` with a `<legend>` (same classes as the label) and `aria-describedby="propertyType-error"` when the error shows.
  - In `next()` and `handleSubmit`, after `setErrors`, focus the first field whose key has an error (`document.getElementById(key)?.focus()`; ids already match the keys).
  - `:447, 465`: `text-charcoal-400` → `text-charcoal-500`.
  - Same class swap at `LuxuryConsultationForm.tsx:175, 561`, `src/app/resources/page.tsx:115`; and `LuxuryConsultationRail.tsx:39` `text-brand-red` → `text-brand-red-light`.
  - `QuickVisitForm.tsx:66`: give the success container `tabIndex={-1}` and focus it on success, the same pattern as `MultiStepEstimateForm.tsx:124,147`.
- **Verify:** add cases to `MultiStepEstimateForm.test.tsx` (empty step 1 → focus on `#service`; property group has an accessible name) and `QuickVisitForm.test.tsx` (success is focused). The QuickVisit snapshot will change; review the diff and update it deliberately. `analytics-surfaces.test.ts` must pass untouched.

### Item 6 — Trust line beside the estimate submit button
- **Area:** conversion, trust placement. **Risk:** low. **Safe to build now:** yes.
- **Why:** no proof at the decision point (1.1). Uses only facts the site already publishes.
- **What:** in `MultiStepEstimateForm.tsx` step 3, above `PrivacyNotice`, render `<GoogleRatingLine />` followed by one line: `{CONTRACTOR_LICENSES.summary}` in `text-xs text-charcoal-500`. Import both from their existing modules. No new wording beyond those two sources. `GoogleRatingLine` renders nothing if `SOCIAL_PROOF.verified` is ever turned off, so the line degrades safely.
- **Verify:** test that step 3 contains the license summary string and a `[data-google-rating]` element, and that the form emits no JSON-LD. `tests/built-claims.test.ts` (via `npm run test:built`) must stay green; if `tests/claim-pages.json` needs regenerating, stop and flag it instead of widening an allowlist.

### Item 7 — One email-click event, used everywhere
- **Area:** conversion measurement. **Risk:** low. **Safe to build now:** yes.
- **Why:** three behaviours for the same action; two event names not in the canonical list (1.1).
- **What:**
  - `src/lib/analytics-events.ts:12` (source of `ANALYTICS_EVENTS`): add `emailClick: 'email_click'`. Update the pinned list in `src/lib/analytics-surfaces.test.ts:17-27` in the same commit.
  - Route the six untracked `mailto:` links through `TrackedLink` with `eventName={ANALYTICS_EVENTS.emailClick}` and a `location` param (`not_found_page`, `error_page`, `privacy`, `sms_terms`, `capability_statement`). `Footer.tsx:137` switches to the constant (same string).
  - Leave `contact_method_click` on `/contact` as is; renaming it would zero an existing GA4 report. See Deferred.
  - No change to GA4 admin; `email_click` stays an ordinary event, not a key event.
- **Verify:** new guard test modelled on `PhoneLink.test.tsx:70-85`: no bare `href={`mailto:` outside `TrackedLink` / `Button` in `src/app` and `src/components`. `error.tsx` is a client component; confirm `TrackedLink` imports cleanly there.

### Item 8 — Schema: one business entity, breadcrumbs on static pages
- **Area:** local SEO and schema. **Risk:** low. **Safe to build now:** yes.
- **Why:** 1.4.
- **What:**
  - `ServiceSchema.tsx:29-41`: replace the inline provider with `{ '@type': 'GeneralContractor', '@id': `${BUSINESS.url}/#business`, name, url, telephone }`, the exact shape at `[service]/[city]/page.tsx:263-269`. Drop the duplicated address block.
  - Add `<JsonLd schema={buildBreadcrumbSchema([...])} />` (Home → page) to the 14 static pages listed in 1.4, using the existing helper in `src/lib/seo.ts:128-140`. Names come from each page's existing H1 or nav label; no new copy.
  - Do not touch the sitewide node in `layout.tsx`, NAP values, or review-schema gates.
- **Verify:** new `ServiceSchema.test.tsx` (provider `@id` equals the layout's; no `address` key); extend `src/app/__tests__/pages.smoke.test.tsx` or add a table-driven test that each listed page emits exactly one `BreadcrumbList` whose last `item` equals its canonical. `built-claims` must still find zero `AggregateRating` / `Review` nodes.

### Item 9 — Next 16 image API: `priority` → `preload`
- **Area:** speed. **Risk:** low. **Safe to build now:** yes.
- **Why:** deprecated prop on all four LCP images (1.3); three of them lack `fetchPriority="high"`.
- **What:** in `Hero.tsx:32`, `ServicePageTemplate.tsx:110`, `GuideTemplate.tsx:199`, `ProjectPageTemplate.tsx:69` replace `priority` with `preload` and add `fetchPriority="high"` where missing. Read `node_modules/next/dist/docs/app/api-reference/components/image.md:268-296` first.
- **Verify:** `Hero.test.tsx` and the page smoke test still pass (image mocks may need the new prop name). After build, each of the four page types has one `<link rel="preload" as="image" … fetchPriority="high">`.

### Item 10 — Link and index hygiene
- **Area:** broken links, SEO. **Risk:** low. **Safe to build now:** yes.
- **Why:** 1.4 and 1.7.
- **What:**
  - Point the five town-first links at their canonical pages: `service-city-content.ts:1029` (`/services/kitchens/ashburn-va`), and the four links in the two blog posts named in 1.4 (`/services/{basements|kitchens}/{ashburn|leesburg}-va`). Leave `TownServiceCrossLinks` alone; it links the alternates on purpose.
  - Add `robots: { index: false, follow: true }` to the metadata of `src/app/projects/filtered/page.tsx` and `src/app/reviews/filtered/page.tsx`. Public `/projects?service=…` URLs are served by rewrite, so first confirm in `src/app/__tests__/filtered-ssr.test.tsx` and `src/lib/filtered-index-rewrites.test.ts` whether the filtered views are meant to be indexable. If they are, skip this bullet.
- **Verify:** `service-city-content.test.ts`, `blog.test.ts`, `markdown-twins.test.ts` (regenerate twins via `npm run generate:markdown-twins` if a guard fails), then `npm run test:built` for `built-links`.

---

## 3. Banned-claim audit (what is on the site today)

Searched `src/`, `content/` and `public/llms.txt` outside tests. No hit is clearly unverified against `docs/claims-audit-2026-09-27.md`, so **nothing is recommended for removal**. Details are in "Flag for Jose".

| Term | Hits | Verdict |
| --- | --- | --- |
| VOSB / SDVOSB / veteran-owned | 0 published | Clean. Guarded by `src/lib/__tests__/forbidden-claim-terms.ts:17-38`. `/veterans` states no federal certification is held (`src/app/veterans/page.tsx:47`). |
| "MD licensed" / Maryland license | 0 published | Clean. Guarded by `src/lib/claims.ts:261`. Only negative guidance in comments and the generic "verify Maryland licensing" tip at `content/blog/frederick-md-home-improvement-permits-costs-2026.md:81`. |
| NARI | 0 | Clean. |
| Fake or alternate phone numbers | 0 | Only `(681) 534-5515` / `+16815345515`. Other numbers are government permit offices. |
| "15 years" | 3 | None is company tenure: roof age (`src/app/full-property-perimeter/page.tsx:386`, `content/blog/ultimate-spring-exterior-checklist-eastern-panhandle.md:29`), basement durability (`content/blog/basement-finishing-frederick-md-guide.md:88`). |
| "24/7" | 1 | About a roof, not service hours (`content/blog/5-signs-you-need-a-new-roof-eastern-panhandle.md:15`). |
| GAF | 19 | Product mentions, not certification. See flags. |
| Trex | 33 | Product mentions plus one customer quote. See flags. |
| Purple Heart | 60 | All trace to one owner-stated sentence. See flags. |

---

## Deferred / needs Jose's OK

1. **Set `GOOGLE_REVIEW_LINK` in Vercel production.** `/leave-a-review` currently lands on the site's own `/reviews` page (live `307`). It is a Vercel environment change, so it is outside this branch. The value should be the Google "write a review" short link.
2. **Thumbtack badge URL.** `src/lib/reviews/data.ts:30-31` sends signed-out visitors to a login page. Needs the public profile URL from Jose, or approval to render the badge without a link.
3. **Hide the sticky bar on form pages and while a field is focused.** Likely helps form completion on Android, but it removes Call/Text from those pages. A conversion call, best made with GA4 data once key events are fixed (`docs/ga4-conversion-tracking.md`).
4. **Collapse the sticky bar to one row.** Would free ~50px of every mobile screen; changes the most-used conversion surface, so it needs a before/after read.
5. **Homepage hero on small phones.** Primary button is probably below the fold at 390x844 (computed, not device-verified). Fix would trim padding or the lead paragraph, which is owner-facing copy.
6. **Rename `/contact`'s `contact_method_click` to `email_click`.** Cleaner, but it breaks continuity in an existing GA4 event.
7. **Stop preloading the Newsreader italic file; add a cache header for `/images/*`.** Both are speed guesses without a measurement; run a mobile PageSpeed test first.
8. **Raise the 9.6–10.4px uppercase labels to 0.7rem sitewide.** About 60 call sites and a visible design change; wants a design decision.
9. **Delete dead components** (`CTASection`, `HomeEstimate`, `BeforeAfter`). Tests reference two of them; harmless to leave.
10. **Contact page title** is "Contact | Real Elite Contracting" (32 chars, no place or service). A stronger title is new owner-facing copy.

## Flag for Jose

No change is made to any of these. Each needs a yes/no from the owner.

1. **Purple Heart / veteran sentence — 60 places.** Source of truth is `FAMILY_RUN.sentence` (`src/lib/constants.ts:62-65`), repeated in pages, 20+ blog posts and `public/llms.txt:5`. The repo records it as Jose's own statement on 2026-09-28 (`constants.ts:55-60`, `forbidden-claim-terms.ts:32`) and it post-dates the claims audit. There is no supporting document in the repo. Not removed because the evidence shows owner confirmation, not the absence of it. Confirm it should stay as published.
2. **"One project lead" — registered as unconfirmed, published widely.** `src/lib/claims.ts:301-304` lists `named-project-lead` as `unconfirmed`, and the claims audit withdrew named-lead promises. It is the business tagline (`constants.ts:16`) and appears at `Hero.tsx:56`, `src/components/home/VeteranTrust.tsx:40`, `src/components/conversion/LocalProjectCTA.tsx:41`, `src/app/design-consultation/page.tsx:63`, `src/app/full-property-perimeter/page.tsx:109`, `src/components/services/CityPageTemplate.tsx:129`. `VeteranTrust.tsx:9` says Jose set that headline on 2026-10-27. The register and the copy disagree; one of them should be updated.
3. **Roof timeline "1–3 days".** `src/lib/services-data.ts:421` ("most jobs completed in 1–3 days"), `services-data.ts:473`, `src/app/faq/page.tsx:84` (durations for roofs, decks, baths, kitchens, basements, additions). The audit withdrew fixed active-work durations and `claims.ts:371-375` keeps `active-work-timeline` as `unconfirmed`. These may be tracked in that claim's `publishedIn` inventory; I did not confirm each one is.
4. **Manufacturer warranty wording.** `src/lib/service-city-content.ts:382` (Winchester roofing): "premium architectural shingles from GAF and Owens Corning, backed by manufacturer warranties that protect your home for decades." A warranty-duration promise. I did not confirm whether this combo is currently published or retired.
5. **GAF product mentions (not certification).** `services-data.ts:421, 437, 460`, `src/app/capability-statement/page.tsx:60`, `content/blog/architectural-vs-3-tab-shingles-eastern-panhandle.md:72` ("installs … GAF (Timberline HDZ) and Owens Corning"). The audit allows product-brand references. The draft case study `src/lib/projects/data/victorian-roof-replacement-martinsburg-wv.ts:36-101` also names GAF but is `status: 'draft'` and redirects, so it is not public. Confirm these are products the company actually installs.
6. **Trex product mentions (not a dealer or certification claim).** `services-data.ts:678-701`, `capability-statement/page.tsx:75`, `service-city-content.ts:470, 492, 536, 560, 564, 592`, and six deck guides. `content/blog/composite-vs-pressure-treated-decks-loudoun-county-va.md:125` says "We work with all three major composite manufacturers (Trex, TimberTech, AZEK) and bring real samples to your estimate", which is an operational claim. The Trex wording in `src/lib/reviews/data.ts:40-42` is a customer's own quote.
7. **"Real person, no call center."** `src/app/contact/page.tsx:41`. If the Alex AI receptionist answers any calls to this number, this line is inaccurate.
8. **Berkeley County permit office phone disagrees.** `content/blog/deck-permits-berkeley-jefferson-county-wv-2026.md:75` says 304-264-1923; `src/lib/constants.ts:911` (and `src/lib/wv-towns.test.tsx:106`) say (304) 264-1966. One is wrong; it is a county number, not the business's, so I did not guess.
9. **Footer line "Built with military precision."** `Footer.tsx:124-125` and `OWNER.title` (`constants.ts:9`). A motto, not a credential; listed only so it is a conscious choice.
