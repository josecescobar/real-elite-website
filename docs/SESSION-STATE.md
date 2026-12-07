# Real Elite — Session State & Handoff

> **Purpose:** The single entry point for a new working session. Read this first. It captures where
> the project stands, the conventions to follow, and the prioritized backlog — so work continues
> seamlessly without the prior conversation.
>
> **Last updated:** 2026-12-06 (current through PR #292, `03031f7`; the PR table below matches
> `git log --first-parent origin/main`).

---

## 1. Where we are right now

`main` contains the shipped work below. The first table is the July 2026 foundation (#50–#68);
the second table covers #69–#292 (July–December 2026), grouped by theme. Numbers missing from
the run (for example #73–#78, #107–#135) were not merged to `main` as first-parent commits.

| PR | Title | What it delivered |
|----|-------|-------------------|
| **#50** | Phase 1: SEO & architecture hardening | Type-safe env layer (`src/lib/env.ts`), service-area single source, SEO factory + breadcrumb helper (`src/lib/seo.ts`), focus-ring tokens, `docs/PHASE-1-REPORT.md`. |
| **#51** | Website v2 product blueprint | `docs/V2-BLUEPRINT.md`. |
| **#53** | Project System foundation | The v2 keystone: `src/lib/projects/` (typed model + helpers + integrity tests), `ProjectPageTemplate`/`ProjectCard`, `/projects` routes + dynamic OG, one exemplary project. |
| **#54*** | Session handoff + strategy docs | This file + `docs/PROJECT-OBJECT-SPEC.md` + `docs/OPERATING-MANUAL.md`. (*Landed via #60's refresh; the original #54 PR is still open and stale — safe to close.) |
| **#57** | Project System integration | Nav/footer/homepage → `/projects`; service + city proof rails (`getProjectsByService`/`ByCity`); project→guides rail; per-page Twitter cards in `buildMetadata`; image-exists test; mobile drawer renders `UTILITY_LINKS`. |
| **#58** | Engineering hardening | Project auto-registration codegen (`scripts/generate-projects-registry.mjs` → `registry.generated.ts`, staleness-guard test, `generate:projects` in prebuild); service+city `CONTENT` map extracted to `src/lib/service-city-content.ts` (route 1,085 → 441 lines). |
| **#59** | Resource Center + Review contract | Guides consolidated at `/resources` (301s from `/guides*`; article URLs at `/blog/[slug]` untouched); resource-type taxonomy (`RESOURCE_TYPES`); citable `answer:` blocks (mechanism + 3 exemplars); blog pages on `buildMetadata`; `getAllPosts` memoized; unified `Review` contract in `src/lib/reviews/types.ts` (types only). |
| **#60** | Audit closeout | Mega-menu ARIA fix (no `role="menu"`, Escape closes); unused stock-CDN entries removed from CSP + `remotePatterns`; sticky-CTA padding single-sourced in `globals.css`; this doc refreshed. |
| **#61** | Million-Dollar Website plan | `docs/MILLION-DOLLAR-WEBSITE-PLAN.md` — the MDW audit + phased implementation plan that PRs #63–#68 execute. |
| **#63** | MDW Phase 0: measurement + activation | UTM/referrer attribution (`src/lib/attribution.ts` + `AttributionTracker`), lead ledger (`src/lib/leads.ts`, `docs/LEAD_LEDGER_SETUP.md`), analytics event additions, estimate API enrichment, new env accessors. |
| **#64** | MDW Phase 1: Review Center | `src/lib/reviews/` gained `data.ts` (the corpus: first-party testimonials migrated verbatim from `TESTIMONIALS`, `verified: false` throughout) + `index.ts` helpers + integrity tests; `ReviewCard`/`ReviewsSection`; `/reviews` rebuilt on the contract; review rails on service + city templates; `docs/PROJECT-INTAKE.md`. |
| **#65** | MDW Phase 1.7: Gallery → Projects convergence | `/gallery` cross-links into the Project System; `/projects` hub enriched. |
| **#66** | MDW Phase 2: Authority / GEO | `answer:` blocks authored for the whole corpus; **4 new cost-guide articles** (basement egress window, deck cost/sqft, roof replacement, walk-in shower) → **31 articles, 31/31 with answers** (test-enforced in `blog.test.ts`); `public/llms.txt`; GuideTemplate schema additions. |
| **#67** | MDW Phase 3: Conversion system | `/estimate` hub page; homepage `LuxuryBand`; `SuccessNextSteps` second-acts on form successes; nav/mega-menu updates. |
| **#68** | MDW Phase 4: Local depth | Jurisdiction permit-guide blocks on `CityPageTemplate`. |

### Merged since July (#69 → #292)

| PRs | Date | What it delivered |
|----|------|-------------------|
| #69–#72 | Jul 6–7 | Session-state refresh; platform blueprint (design-only); root error/loading boundaries and startup env validation; npm audit triage. |
| #79–#86 | Jul 18–26 | Deployment recovery doc; "Our Work" photo wall + 5 project case studies; mobile filter-chip fix; site quality audit + preflight (`npm run audit:site`), which exposed and fixed the invisible `/contact` map. |
| #93–#99 | Aug 21–23 | `COLLABORATION.md`; patched js-yaml and nanoid advisories; mobile homepage LCP (third-party scripts deferred). |
| #100–#106 | Sep 24 | Loudoun permit facts: typical deck permit, Leesburg, Ashburn, Middleburg; NAP aligned to Martinsburg 25405; unverified "40+ years" claim dropped. |
| #136–#158 | Sep 17–18 | Measurement and re-tiering: one service-area catalog with derived views, canonical guards, noindex on dynamic-route misses, Northern Virginia hub + regional basement page, ten Tier C combos retired with redirects, the Phase 5 baseline frozen, and the index-coverage findings recorded. |
| #159–#166 | Sep 20–27 | Loudoun outdoor living preview, photo audit and image refresh, design consultation lead on premium county pages, six sourced Loudoun guides with RSS, draft-only MediaForge case-study import. |
| #180–#195 | Sep 30–Oct 1 | Staged-area status (unpublished towns cannot render); TCPA consent on quote forms and the Job Board lead webhook; carrier-required SMS terms for A2P 10DLC; projects page shows finished work; eight Martinsburg and Charles Town remodel pages. #191 was reverted by #193. |
| #201–#237 | Oct 9–12 | SEO rounds 1–15: new town and service pages across WV, VA, MD (Maryland towns published in #202), Outdoor Living and Stairs & Railings services, county permit guides (batches 1–3), copy-leak guard, license wording (#228), Thumbtack webhook fails closed, Falling Waters backsplash photos. |
| #238–#248 | Oct 14–Nov 1 | SEO rounds 16–20, FAQ pair adds, REA-3029 meta descriptions under 160 chars, Dependabot bumps. |
| #250–#262 | Oct 19–30 | Fairfax/Montgomery/Howard county pages (REA-3442), local-narrative cleanup (REA-4003), security PR-A to PR-E (estimate form spam protection, header-only admin keys, roof-estimate Turnstile, agent/admin API scopes, CSP hardening), competitor backlink audit. |
| #264–#267, #280–#281 | Nov 8–30 | Dependency bumps. |
| #272–#279 | Nov 23–30 | Unverified SAM claims removed; Highland + Dayton MD pages; wealthy-county hubs linked from homepage and footer; areaServed schema adds Montgomery, Howard, Arlington, Pennsylvania; first site visit free on the homepage; verified 5.0 Google rating and three real Google reviews on the homepage. |
| #282–#286 | Nov 30 | Highland/Dayton copy qualified by county, no license-state caveat on Maryland pages; SEO round 21; free first visit everywhere; call/visit box on every permit guide and blog post; GA4 fixed (CSP had blocked every hit; leads measurable without PII). |
| #287–#292 | Dec 1–4 | SEO map push (bathroom, deck, roofing, home turf); design consultation region-neutral with six required fields; honest proof fallback on service+city pages; Bethesda builder photos removed; Maryland named in the service area; instant roof + deck quote tools on service pages (REA-5127). |

**PR #62 (answer blocks for 24 articles) was closed unmerged as superseded by #66** — both
independently authored equivalent answers; do not re-land it.

A **Fable 5 model audit** (2026-07) reviewed the whole site; its High findings are all resolved
(#57–#60). Remaining Low/deferred items are in the backlog below.

**Status (2026-12-06):** `main` is at `03031f7` (#292). Full gate: `npm run typecheck && npm run
lint && npm test && npm run build && npm run test:built`. Live sitemap is 590 URLs; it never goes
below that (add-only). Shipping flow: Codex builds in a worktree, Sentinel reviews the exact head
SHA, the Claude operator pushes, opens the PR and ships; builders do not push.

**Open PRs (per `AI-SHARED/plans/website/2026-12-06-next-90-days.md`; git cannot show PR state):**
#179 (license wording, superseded in part by #228; close after the lead-path check) and #197
(booking pilot, ships dark with the flag unset; step 5 rebuilds it on current main). The July
list (#52, #54, #55, #56) is old; check GitHub before acting on it.

---

## 2. Architecture & conventions to follow (do not violate these)

- **Single source of truth.** Business data → `src/lib/constants.ts`. Env → `src/lib/env.ts`.
  Metadata/breadcrumbs → `src/lib/seo.ts` (`buildMetadata` emits canonical + OG + Twitter).
  Service+city copy → `src/lib/service-city-content.ts`. Reviews → `src/lib/reviews/` (consumers
  read only through `index.ts` helpers, never hardcode a quote). Leads/attribution →
  `src/lib/leads.ts` / `src/lib/attribution.ts`. Never duplicate these facts inline.
- **Content modeling.** Structured content = typed TS modules (`services-data.ts`, `paving-data.ts`,
  `src/lib/projects/`, `src/lib/reviews/`). Articles = markdown in `content/blog/` (42 posts) via
  `src/lib/blog.ts` — frontmatter: `title, date, excerpt, slug, featuredImage, category,
  type (RESOURCE_TYPES), answer (required — test-enforced), author`.
- **The Project System** (`src/lib/projects/`) is the public lens of `docs/PROJECT-OBJECT-SPEC.md`:
  no address/price (budget band + city slug; first names only). **Adding a project = drop a file in
  `data/` + `npm run generate:projects`** (staleness test enforces). Consumers use the helpers;
  integrity tests validate service/city/guide slugs + image paths.
- **URL identity is immutable.** Article URLs live at `/blog/[slug]`; browse hubs at `/resources`,
  `/projects`, `/reviews`, `/estimate`. Old URLs get permanent redirects in `next.config.ts` —
  never break a canonical.
- **Honest trust only.** No fabricated reviews/projects/ratings. `SOCIAL_PROOF.verified` gates
  AggregateRating; the `Review` contract's `verified` flag stays `false` for all first-party
  reviews so no Review/AggregateRating JSON-LD is emitted for them (only third-party `google`
  reviews mirrored from the live profile may be verified). Answer blocks must faithfully summarize
  the article they sit on. `public/llms.txt` states these commitments publicly — keep it truthful.
- **Reuse, don't reinvent.** `Container`, `SectionHeader`, `Button`, `GuideCard`, `components/seo/*`,
  `renderOgCard`, `PrecisionProcess`, `AssurancesBand`, `RelatedProjectsRail`, both `RelatedGuides`,
  `ReviewCard`/`ReviewsSection`. No new dependencies without cause.
- **Standing site rules (2026-12):** add-only (never remove or redirect a live page; sitemap stays
  at 590 or more; `RETIRED_COMBOS` unchanged). Maryland is named wherever states are listed
  (WV, VA, MD, PA) with no license caveats. No "inspiration" labels. The first site visit is
  free; there is no estimate fee. No new price, response-time, warranty or crew promise without a
  source already in the repo. Phone links go through `PhoneLink` / `SmsLink` and end in 5515. New
  forms need Turnstile, rate limiting, unchecked-by-default SMS consent, and a single
  `generate_lead` event with no personal data sent to GA4. Review/AggregateRating JSON-LD stays
  off for self-hosted reviews.
- **Changes are additive and low-risk by default;** verification gate above must pass; branch off
  `main` as `claude/<topic>`; logical commits; PR when asked (user merges). After opening a PR, watch
  CI/reviews; stop when merged/closed. Before starting work, check what recently merged — parallel
  sessions ship to this repo (see #62's supersession).

Stack: Next.js 16 (App Router) · React 19 · TS strict · Tailwind v4 (`@theme` in `globals.css`) ·
Vitest · Vercel. Alias `@/* → src/*`.

---

## 3. Key files & docs

- **Strategy:** `docs/PHASE-1-REPORT.md` · `docs/V2-BLUEPRINT.md` · `docs/PROJECT-OBJECT-SPEC.md` ·
  `docs/OPERATING-MANUAL.md` (how everything fits) · `docs/MILLION-DOLLAR-WEBSITE-PLAN.md` (the
  MDW phased plan; Phases 0–4 shipped).
- **Project System:** `src/lib/projects/{types,index,registry.generated,projects.test}.ts`,
  `data/*` · `src/components/projects/*` · `src/app/projects/*` · `scripts/generate-projects-registry.mjs`.
- **Resource Center:** `src/lib/blog.ts` (categories + `RESOURCE_TYPES` + answers) ·
  `src/app/resources/*` · `src/app/blog/[slug]/*` · `src/components/blog/*`, `shared/GuideCard.tsx` ·
  `public/llms.txt`.
- **Review System:** `src/lib/reviews/{types,data,index,reviews.test}.ts` ·
  `src/components/reviews/*` · `src/app/reviews/page.tsx` · `src/lib/social-proof.ts`.
- **Leads & attribution:** `src/lib/leads.ts` · `src/lib/attribution.ts` ·
  `src/app/api/estimate/route.ts` · `docs/LEAD_LEDGER_SETUP.md`.

---

## 4. Prioritized backlog

**Step 0 for every working session — run the site audit and clear any `error`
finding first.** `npm run audit:site` (see `docs/SITE-QUALITY-LOOP.md`) crawls all
178 routes and grades findings. An `error` means something is broken for users or
crawlers *right now* on the live site, so it outranks everything below. Its first
run found a Google Map that had been invisible on `/contact` for months — the CSP
`frame-src` never allowed the embed — while lint, typecheck, tests and the build
were all green. None of the existing gates can see that class of bug.

Current standing: **0 error · 0 warn · 1 info** — the whole 178-route corpus is
inside its SEO budgets, with no broken embeds, dead links, missing alt text or
unlabelled fields. The single `info` is `/resources/financing` at 244 words
(min 300); it needs real financing-partner detail from the owner to grow
honestly, so it is parked rather than padded.

Keep it there: the audit is a ratchet, not a one-off. Anything that regresses a
count is a bug in the change that caused it. Then:

1. **Real data from the owner (the binding constraint — everything below compounds on it):**
   job photos + details (+ consented reviews) → author more projects (proof rails auto-populate)
   and grow the review corpus (`docs/PROJECT-INTAKE.md` is the intake checklist);
   Google Business rating/count → flip `SOCIAL_PROOF.verified` honestly and admit `google`-source
   reviews into `src/lib/reviews/data.ts` with `verified: true`.
2. **Owner action — triage the open PRs:** #179 and #197 (see section 1). The 90-day plan is
   `AI-SHARED/plans/website/2026-12-06-next-90-days.md`; its build steps supersede the older
   backlog items below where they overlap.
3. **Per-type resource routes** (`/resources/type/[type]`) + `/projects` pagination/filters once the
   corpora grow.
4. **Unify "our work":** migrate `GALLERY_IMAGES` consumers toward the project registry (audit
   finding #3) — best done as real projects replace loose photos. #65 cross-linked the two; full
   convergence still pending.
5. Minor: consolidate the duplicated final-CTA sections into a shared component; `TrackedLink`
   wrapper so `Footer` can be a server component; naming collision between the two `RelatedGuides`.

When picking up: read this file, then `docs/SITE-QUALITY-LOOP.md`, then
`docs/OPERATING-MANUAL.md` — then run the audit and take the top unblocked item.

**Shipping rule for audit work:** a PR that claims an audit fix must quote the
before/after counts. "Improved SEO" is not a result; "warn 33 → 21" is.
