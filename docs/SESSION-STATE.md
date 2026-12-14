# Real Elite — Session State & Handoff

> **Purpose:** The single entry point for a new working session. Read this first. It captures where
> the project stands, the conventions to follow, and the prioritized backlog — so work continues
> seamlessly without the prior conversation.
>
> **Last updated:** 2026-12-11. The weekly source summary below covers merged
> PRs #293–#305; the older PR tables remain a historical inventory through #292.
> This is source verification, not a fresh production deployment check.

---

## Weekly source check — 2026-12-11

The following changes are on GitHub `main`, even where their PR titles say
"Preview" or "do not merge". Those titles are historical; source presence does
not establish current production deployment or authorize another merge.

- [#293](https://github.com/josecescobar/real-elite-website/pull/293): Job Board delivery sends the intake secret in `x-lead-intake-secret`.
- [#296](https://github.com/josecescobar/real-elite-website/pull/296): `/leave-a-review` provides a noindex Google review short link.
- [#297](https://github.com/josecescobar/real-elite-website/pull/297): lead delivery and analytics include the resolved county.
- [#298](https://github.com/josecescobar/real-elite-website/pull/298) and [#299](https://github.com/josecescobar/real-elite-website/pull/299): local landing pages offer quick free-visit intake; the booking button remains gated by `NEXT_PUBLIC_BOOKING_URL`, with booking disabled when unset.
- [#302](https://github.com/josecescobar/real-elite-website/pull/302): `/kitchen-visualizer` lets visitors try sample kitchen finishes; this illustrates combinations rather than transforming an uploaded room photo.
- [#303](https://github.com/josecescobar/real-elite-website/pull/303): gallery photos open in a full-screen viewer with category captions.
- [#304](https://github.com/josecescobar/real-elite-website/pull/304): CSS scroll reveals, staggered entrances and card hover motion polish the site.
- [#305](https://github.com/josecescobar/real-elite-website/pull/305): `/service-areas` includes the service-area map and town/ZIP checker, including Maryland.

### Documentation release note — Fixed

- You can find the merged intake, review-link, visualizer, gallery and service-area changes in this source summary instead of relying on the historical table ending at #292.

## 1. Where we are right now

`main` contains the shipped work below. The first table is the July 2026 foundation (#50–#68);
the second table lists PRs from #69 to #292 (July–December 2026) merged to `main`.
Later changes are summarized in the weekly source check above.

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

Every PR below is a first-parent commit on `origin/main` as of `03031f7` (184 PRs, generated from
`git log --first-parent origin/main`; rows whose title reads "merge of branch" are merge commits,
shown by branch name). PR numbers with no first-parent commit on `main` (closed unmerged, never
opened as a PR, or landed inside another PR): #74–#75, #82, #84, #87–#92, #95, #97–#98, #107, #109–#113, #121, #161–#162, #167–#173, #175–#176, #179, #197, #200, #207, #248, #270–#271, #274–#275. #191 was reverted by #193.

| PR | Merged | Title |
|----|--------|-------|
| #69 | 2026-07-06 | Refresh session-state handoff through the MDW phases |
| #70 | 2026-07-07 | Add Real Elite Platform master blueprint (design-only strategy doc) |
| #71 | 2026-07-07 | Add root error/loading boundaries and startup env validation |
| #72 | 2026-07-07 | Triage npm audit findings: apply safe fixes, track the rest |
| #73 | 2026-07-12 | merge of branch `codex/website-enhancements` |
| #76 | 2026-07-12 | merge of branch `codex/premium-market-launch` |
| #77 | 2026-07-12 | merge of branch `codex/premium-campaign-operations` |
| #78 | 2026-07-12 | merge of branch `codex/rollback-premium-campaign` |
| #79 | 2026-07-18 | docs: deployment recovery verification |
| #80 | 2026-07-25 | feat: fill Our Work — photo wall on /projects + 5 project case studies |
| #81 | 2026-07-25 | build(deps): bump lucide-react from 0.577.0 to 1.26.0 |
| #83 | 2026-07-25 | build(deps): stop Dependabot proposing the unusable TypeScript 7 major |
| #85 | 2026-07-25 | fix(mobile): make filter chip rows swipe horizontally instead of wrapping |
| #86 | 2026-07-26 | feat: site quality audit + preflight; fix invisible contact map and SEO budgets |
| #93 | 2026-08-21 | docs: add COLLABORATION.md for multi-tool workflow |
| #94 | 2026-08-21 | fix(deps): patch js-yaml and nanoid high-severity advisories |
| #96 | 2026-08-21 | docs: clarify Cursor can run local or as a cloud agent |
| #99 | 2026-08-23 | Improve mobile homepage LCP by deferring third-party scripts |
| #100 | 2026-09-24 | feat: publish Loudoun Typical Deck permit facts |
| #101 | 2026-09-24 | Align public NAP to Martinsburg 25405 |
| #102 | 2026-09-24 | fix: drop unverified 40+ years claim |
| #103 | 2026-09-24 | Rewrite Leesburg deck pages with town vs county permit facts |
| #104 | 2026-09-24 | feat: rewrite Ashburn deck pages with county permit and HOA facts |
| #105 | 2026-09-24 | feat: rewrite Middleburg hub with town vs county permit facts |
| #106 | 2026-09-24 | Finish Loudoun pages with verified permit facts |
| #108 | 2026-09-06 | merge of branch `cursor/grokbot-sales-ops-13b0` |
| #114 | 2026-09-16 | merge of branch `claude/seo-audit-open-windsor-6pqcdl` |
| #115 | 2026-09-15 | merge of branch `claude/dep-security-patch-6pqcdl` |
| #116 | 2026-09-15 | merge of branch `claude/wv-roofing-pages-6pqcdl` |
| #117 | 2026-09-16 | merge of branch `claude/loudoun-outdoor-living-6pqcdl` |
| #118 | 2026-09-15 | merge of branch `claude/nova-basement-snippets-6pqcdl` |
| #119 | 2026-09-15 | merge of branch `claude/guide-cta-intent-6pqcdl` |
| #120 | 2026-09-16 | merge of branch `dependabot/npm_and_yarn/production-dependencies-187fcc25d0` |
| #122 | 2026-09-15 | merge of branch `claude/wv-basements-decks-6pqcdl` |
| #123 | 2026-09-15 | merge of branch `claude/roof-guide-snippet-6pqcdl` |
| #124 | 2026-09-16 | merge of branch `claude/deck-guide-snippet-6pqcdl` |
| #125 | 2026-09-16 | merge of branch `claude/fix-audit-ctr-6pqcdl` |
| #126 | 2026-09-16 | merge of branch `claude/dev-deps-except-eslint-6pqcdl` |
| #127 | 2026-09-16 | merge of branch `claude/funnel-events-6pqcdl` |
| #128 | 2026-09-16 | merge of branch `claude/restore-crew-claim-6pqcdl` |
| #129 | 2026-09-16 | merge of branch `claude/roofing-review-playbook-6pqcdl` |
| #130 | 2026-09-17 | merge of branch `claude/phone-click-instrumentation-6pqcdl` |
| #131 | 2026-09-17 | merge of branch `claude/gbp-service-area-rebalance-6pqcdl` |
| #132 | 2026-09-17 | merge of branch `claude/claude-md-workflow-6pqcdl` |
| #133 | 2026-09-17 | merge of branch `claude/search-traffic-reality-6pqcdl` |
| #134 | 2026-09-17 | merge of branch `claude/gbp-paving-gap-6pqcdl` |
| #135 | 2026-09-17 | merge of branch `claude/gbp-paving-shipped-6pqcdl` |
| #136 | 2026-09-17 | Measure the demand: what the keyword data does and doesn't say |
| #137 | 2026-09-17 | merge of branch `claude/nextjs-agent-rules-block-6pqcdl` |
| #138 | 2026-09-17 | Guard every app route against inheriting the homepage canonical |
| #139 | 2026-09-17 | Noindex the miss branch of every dynamic route |
| #140 | 2026-09-17 | Record the NoVA basement finding — demand is regional, not municipal |
| #141 | 2026-09-17 | Recommend the altitude the site should be built at — re-tier, don't restructure |
| #142 | 2026-09-17 | Re-tier the service-area model: one catalog, derived views |
| #143 | 2026-09-17 | Register the seven unconfirmed operational claims and ratchet them |
| #144 | 2026-09-17 | Correct the altitude doc: the altitude is per trade, not just per market |
| #145 | 2026-09-17 | Keep consolidated areas out of every derived view, and enforce the redirect |
| #146 | 2026-09-18 | Add the Northern Virginia region tier and its hub page |
| #147 | 2026-09-18 | Add the regional basement page, and link the area pages to their own combos |
| #148 | 2026-09-18 | Retire the ten Tier C combos, redirecting to the most specific surviving page |
| #149 | 2026-09-18 | Cross-link the Loudoun basement guide and the regional page |
| #150 | 2026-09-18 | Freeze the Phase 5 measurement baseline before December reads it |
| #151 | 2026-09-18 | Check the Phase 3 directory list against live SERPs, and stop asserting an unverified profile |
| #152 | 2026-09-18 | Gate the footer on the verified profile list, and guard both consumers from built output |
| #153 | 2026-09-18 | Half the service+city pages are not in Google's index |
| #154 | 2026-09-18 | Correct the index-coverage cohort twice: page age, then survivorship bias |
| #155 | 2026-09-18 | Every still-live page that earned nothing has never been fetched — 20 of 20 |
| #156 | 2026-09-18 | The link analysis measured a graph Google never saw — withdrawn |
| #157 | 2026-09-18 | The blog is half unfetched, and it is where the clicks are |
| #158 | 2026-09-18 | Age is not eliminated — only the direction I proposed is |
| #159 | 2026-09-20 | Add Loudoun outdoor living inspiration preview |
| #160 | 2026-09-20 | Refresh weak site images and document photo audit |
| #163 | 2026-09-27 | merge of branch `feat/luxury-loudoun-2026-09` |
| #164 | 2026-09-27 | Lead premium county pages with a design consultation. |
| #165 | 2026-09-27 | content: publish six sourced Loudoun guides with RSS |
| #166 | 2026-09-27 | Add draft-only MediaForge case-study import |
| #174 | 2026-09-28 | merge of branch `release/website-2026-09-28` |
| #177 | 2026-09-28 | build(deps): bump the production-dependencies group across 1 directory with 2 updates |
| #178 | 2026-09-28 | build(deps-dev): bump the development-dependencies group across 1 directory with 4 updates |
| #180 | 2026-09-30 | Add staged area status so unpublished towns cannot render |
| #181 | 2026-09-30 | Stage Maryland and Pennsylvania towns behind the license gate. |
| #182 | 2026-09-30 | TCPA consent on quote forms and Job Board lead webhook |
| #183 | 2026-09-30 | Quote the family-run review text in the setup guide. |
| #184 | 2026-09-30 | Projects page: finished work only + labeled design inspiration |
| #185 | 2026-09-30 | Add carrier-required SMS terms for A2P 10DLC |
| #186 | 2026-09-30 | Trim the photo wall to 12 strong shots in even rows. |
| #187 | 2026-09-30 | Privacy: Twilio's exact SMS sentence + registered brand name |
| #188 | 2026-09-30 | Title the SMS terms page Terms & Conditions with an SMS Terms section. |
| #189 | 2026-09-30 | Publish eight Martinsburg and Charles Town remodel pages |
| #190 | 2026-09-30 | Ship the site-audit lead fixes that do not wait on new facts. |
| #191 | 2026-09-30 | Remove Design inspiration labels and drop stock from project surfaces |
| #192 | 2026-10-10 | Flag JSX string and title-prop Inspiration labels in the guard. |
| #193 | 2026-09-30 | Revert "Remove Design inspiration labels and drop stock from project surfaces (#191)" |
| #194 | 2026-09-30 | Publish the live verbal SMS script and the missing A2P disclosures. |
| #195 | 2026-10-01 | Send SMS enrollment confirmation only when the flag is on |
| #196 | 2026-11-19 | merge of branch `feat/rea-831-sms-terms-a2p` |
| #198 | 2026-10-08 | build(deps): bump the production-dependencies group with 2 updates |
| #199 | 2026-10-08 | build(deps-dev): bump the development-dependencies group with 4 updates |
| #201 | 2026-10-09 | SEO round 1: Ashburn kitchen/bath, Martinsburg decks, Martinsburg contractor page |
| #202 | 2026-10-09 | Publish Maryland town pages (12 staged + Hagerstown) |
| #203 | 2026-10-09 | Add the two verified Thumbtack reviews as labeled site content. |
| #204 | 2026-10-09 | SEO round 2: Loudoun basement phrases and Winchester kitchen page |
| #205 | 2026-10-09 | Pin source-map-js to 1.2.2 so the high-severity npm audit gate passes. |
| #206 | 2026-10-10 | build(deps-dev): bump the development-dependencies group across 1 directory with 4 updates |
| #208 | 2026-10-09 | SEO round 3: Purcellville + Lansdowne pages; de-duplicate McLean/Vienna/Great Falls |
| #209 | 2026-10-09 | Fail the Thumbtack webhook closed and forward new leads to the Job Board intake. |
| #210 | 2026-10-09 | SEO round 4: close-in luxury towns (Waterford, Hamilton, Berryville, Shepherdstown, The Plains, Upperville, Marshall, Warrenton) |
| #211 | 2026-10-09 | SEO: Middleburg kitchen page + permit guide back-links |
| #212 | 2026-10-09 | Replace editor-style gallery caption with plain customer copy |
| #213 | 2026-10-09 | Add Outdoor Living and Stairs & Railings service pages |
| #214 | 2026-10-09 | SEO round 5: outdoor living and stairs town pages |
| #215 | 2026-10-10 | West Virginia towns: Harpers Ferry, Kearneysville, Bunker Hill |
| #216 | 2026-10-10 | SEO round 6: eight Tier A towns (Maryland and northern Virginia) |
| #217 | 2026-10-10 | Remove research-note language from live town and service copy; add site-wide copy-leaks guard |
| #218 | 2026-10-10 | SEO round 7: seven Tier A/B towns (Howard, Montgomery, Loudoun) |
| #219 | 2026-10-10 | SEO round 8: richest-county towns (Howard, Montgomery, Fauquier) |
| #220 | 2026-10-10 | SEO round 9: kitchens, baths, and basements for six Fairfax-area towns |
| #221 | 2026-10-10 | SEO round 10: additions, decks, and outdoor living for four Fairfax-area towns |
| #222 | 2026-10-11 | SEO round 11: richest-county towns (Annandale, Rockville, Derwood, Colesville, Takoma Park, Columbia) |
| #223 | 2026-10-11 | SEO round 12: Silver Spring, Aspen Hill, Bluemont, Myersville + service gaps in richest towns |
| #224 | 2026-10-11 | SEO round 13: Vienna, Chevy Chase, Arlington, Falls Church |
| #225 | 2026-10-11 | County permit guides: Fairfax, Loudoun, Arlington, Montgomery, Howard, Frederick |
| #226 | 2026-10-11 | SEO round 14: richest remaining gaps (Howard, Loudoun, Fauquier, Prince William, Montgomery) |
| #227 | 2026-10-11 | SEO round 15: add Fort Hunt exterior service pages |
| #228 | 2026-10-11 | License wording: WV, VA and PA together; keep Purple Heart; drop unbacked credentials (supersedes #179) |
| #229 | 2026-10-12 | Remove "Design inspiration" captions; keep every stock photo |
| #230 | 2026-10-12 | Permit guides batch 2: Berkeley, Jefferson, Washington MD, Franklin PA, Fauquier, Prince William |
| #231 | 2026-10-12 | Add six batch 3 permit guides |
| #232 | 2026-10-12 | Link town pages to their county permit guides |
| #233 | 2026-10-12 | Faster /reviews and /projects; contrast and star-rating accessibility fixes |
| #234 | 2026-10-12 | Service-matched testimonials + deck permit/HOA block |
| #235 | 2026-10-12 | Copy: replace editor-note sentences with homeowner voice |
| #236 | 2026-10-12 | Kitchen backsplash before/after (Falling Waters, WV) |
| #237 | 2026-10-12 | Enhance Falling Waters backsplash photos |
| #238 | 2026-10-14 | build(deps): bump the production-dependencies group with 2 updates |
| #239 | 2026-10-14 | build(deps-dev): bump the development-dependencies group with 2 updates |
| #240 | 2026-10-14 | SEO round 16: luxury town pages — deck+HOA permit block, Fairfax basement sheet, licensed-trade wording |
| #241 | 2026-10-14 | SEO round 17: Cabin John, Garrett Park, West Friendship, Alexandria service pages + Fairfax Fast Track guide |
| #242 | 2026-10-14 | SEO round 18: Glenwood, Ashton, Olney, Reston, Alexandria outdoor + Montgomery fast-track guide |
| #243 | 2026-10-14 | SEO round 19: add 12 service-by-city pages for Reston, Woodbine, and the ranked county gaps. |
| #244 | 2026-10-15 | SEO round 20: 12 wealthy-county pages + Manassas/Manassas Park permit guide |
| #245 | 2026-11-19 | merge of branch `seo/meta-descriptions-2026-10-15` |
| #246 | 2026-10-15 | REA-3029: complete, natural meta descriptions under 160 chars |
| #247 | 2026-10-16 | SEO round 13: 10 FAQ pair adds + 10 new service x city pages |
| #249 | 2026-11-01 | build(deps-dev): bump the development-dependencies group across 1 directory with 6 updates |
| #250 | 2026-10-19 | REA-3442: Fairfax, Montgomery, and Howard county pages |
| #251 | 2026-10-20 | merge of branch `cursor/rea-3443-project-trust` |
| #252 | 2026-10-20 | merge of branch `claude/quick-wins-2026-10-20` |
| #253 | 2026-10-24 | merge of branch `feat/rea-3835-llms-md-twins` |
| #254 | 2026-10-24 | merge of branch `fix/security-next-16-4-patch` |
| #255 | 2026-11-01 | build(deps): bump the production-dependencies group across 1 directory with 3 updates |
| #256 | 2026-10-25 | SEO: one tight local narrative on 10 overlapping service-area pages (REA-4003) |
| #257 | 2026-10-25 | Security: harden public health responses and production CSP (audit PR-E, LOW) |
| #258 | 2026-10-25 | Security PR-A (HIGH H1): estimate form spam protection, send caps, no-name emails, redacted logs |
| #259 | 2026-10-25 | Security PR-B (M1): admin keys header-only, no analytics on internal tools, keys out of localStorage |
| #260 | 2026-10-25 | Security PR-D (M3): roof-estimate Turnstile, address cache, daily Google cap |
| #261 | 2026-10-25 | Security PR-C (M4): per-key scopes, customer-data gating, rate limits on agent/admin APIs |
| #262 | 2026-10-30 | docs: competitor backlink audit 2026-10-30 |
| #263 | 2026-11-19 | merge of branch `factory/small-fix-comment-spelling` |
| #264 | 2026-11-08 | build(deps): bump lucide-react |
| #265 | 2026-11-08 | build(deps-dev): bump the development-dependencies group with 3 updates |
| #266 | 2026-11-10 | build(deps): bump the production-dependencies group with 3 updates |
| #267 | 2026-11-10 | build(deps-dev): bump the development-dependencies group across 1 directory with 7 updates |
| #268 | 2026-11-19 | merge of branch `dependabot/npm_and_yarn/production-dependencies-2ad3bc6f50` |
| #269 | 2026-11-19 | merge of branch `dependabot/npm_and_yarn/development-dependencies-129e98b8fc` |
| #272 | 2026-11-23 | Remove unverified SAM registration claims from public pages |
| #273 | 2026-11-29 | Recover unshipped Highland MD + Dayton MD pages (SEO round 15 leftover) |
| #276 | 2026-11-30 | Link the wealthy-county hubs from the homepage and the footer |
| #277 | 2026-11-30 | Add Montgomery, Howard, Arlington and Pennsylvania to areaServed schema |
| #278 | 2026-11-30 | Say the first site visit is free on the homepage and fix the tagline |
| #279 | 2026-11-30 | Homepage: verified 5.0 Google rating + three real Google reviews |
| #280 | 2026-11-30 | build(deps): bump the production-dependencies group across 1 directory with 2 updates |
| #281 | 2026-11-30 | build(deps-dev): bump the development-dependencies group across 1 directory with 7 updates |
| #282 | 2026-11-30 | Qualify Highland/Dayton permit copy by county; no license-state caveat on Maryland pages |
| #283 | 2026-11-30 | SEO round 21: strengthen pages Google already shows |
| #284 | 2026-11-30 | Free first site visit everywhere; no unconfirmed promises (Fable 5.2) |
| #285 | 2026-11-30 | Call/visit box on every permit guide and blog post (Fable 5.2) |
| #286 | 2026-11-30 | Fix GA4: site CSP blocked every hit; measurable leads without PII (Fable 5.2) |
| #287 | 2026-12-01 | SEO map push: bathroom, deck, roofing and home-turf pages |
| #288 | 2026-12-01 | Design consultation: region-neutral copy and six required fields |
| #289 | 2026-12-01 | Honest proof on service+city pages with no photo or matching review |
| #290 | 2026-12-01 | Take the Bethesda builder photos off the site (job was painting only) |
| #291 | 2026-12-02 | Name Maryland in the service area; drop WV/VA/PA license-state lists from generic copy |
| #292 | 2026-12-04 | Website: instant roof + deck quote tools on service pages — REA-5127 |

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
