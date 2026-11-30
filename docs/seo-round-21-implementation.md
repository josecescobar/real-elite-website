# SEO round 21 — implementation report

2026-11-30. Branch `seo/round-21-striking-distance`. No commits, redirects, page removals, or new public URLs. All changes use existing repo content and citations.

## Page-by-page changes

| Page | Changes | Source |
|---|---|---|
| `/services/basements/fairfax-va` | Deepened jurisdiction FAQ and added a local planning section separating City of Fairfax, Fairfax County/PLUS, and independent Falls Church; linked both permit guides, the county overview, and the regional basement hub. | [src/lib/service-city-content.ts:4974](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/service-city-content.ts:4974) |
| `/services/basements/northern-virginia` | Added a 25-link directory matching the region ancestry plus seven additional Virginia locations, covering all 32 other published Virginia basement pages. Added permit routing guidance and links to Fairfax County, Loudoun, and the independent-city guide. No retired combinations were republished. | [src/lib/service-city-content.ts:1172](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/service-city-content.ts:1172) |
| `/services/kitchens/ashburn-va` | Added scope-planning copy, a supporting link to the Ashburn kitchen planning page, and the Loudoun permit guide. Kept this service URL as the existing canonical/primary hiring page; its title and H1 remain unchanged. | [src/lib/service-city-content.ts:762](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/service-city-content.ts:762) |
| `/service-areas/ashburn-va/kitchens` | Gave the page distinct planning/budget title, H1, description, and three original planning paragraphs instead of repeating the service intro. Added a direct scope-and-estimate link to the primary service URL. Kept the existing canonical behavior and URL availability. | [src/lib/town-service-pages.ts:110](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/town-service-pages.ts:110) |
| `/services/basements/ashburn-va` | Added room-based budget planning and contextual links to the cost article, Loudoun permit guide, and NoVA basement hub. | [src/lib/service-city-content.ts:921](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/service-city-content.ts:921) |
| `/blog/basement-remodeling-cost-ashburn-leesburg-2026` | Added the exact-match “basement remodeling Ashburn VA” anchor to the Ashburn service page; retained existing links to Leesburg, Purcellville, and other pages. | [content/blog/basement-remodeling-cost-ashburn-leesburg-2026.md:80](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/content/blog/basement-remodeling-cost-ashburn-leesburg-2026.md:80) |
| `/services/decks/ellicott-city-md` | Added a site-visit FAQ distinguishing boards from structural changes, local scope copy, and links to the Howard guide, local outdoor living, and the area overview. | [src/lib/service-city-content.ts:8822](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/service-city-content.ts:8822) |
| `/service-areas/sterling-va` | Added basement-focused title, H1, description, three local FAQs, and links to the regional hub, Ashburn service, Loudoun permits, and nearby cost research. | [src/lib/constants.ts:1329](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/constants.ts:1329) |
| `/services/basements/columbia-md` | Expanded the existing jurisdiction FAQ with village review questions, added room-planning copy, and linked Howard permits, the Columbia overview, and Ellicott City basements. Preserved the existing three-FAQ cap. | [src/lib/service-city-content.ts:7540](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/service-city-content.ts:7540) |
| `/services/outdoor-living/olney-md` | Added a screened-porch FAQ based on the existing fast-track exclusions and linked the Montgomery permit guide alongside existing Olney service links. | [src/lib/service-city-content.ts:9887](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/service-city-content.ts:9887) |
| `/services/basements/frederick-md` | Added a city-versus-county jurisdiction FAQ and kitchen/expedited-review planning section, with links to the permit guide, existing Frederick permit/cost article, and area overview. | [src/lib/service-city-content.ts:1122](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/service-city-content.ts:1122) |
| `/service-areas/fairfax-county-va` | Added explicit links to City of Fairfax basement remodeling, labeled with its separate city jurisdiction, and the NoVA basement directory. | [src/lib/constants.ts:1197](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/constants.ts:1197) |
| `/service-areas/northern-virginia` | Added visible links to the basement hub and City of Fairfax basement service. | [src/lib/constants.ts:1175](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/constants.ts:1175) |
| `/service-areas/ashburn-va` | Added an explicit scope-and-estimate link to the primary Ashburn kitchen service URL. | [src/lib/constants.ts:1152](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/constants.ts:1152) |
| `/permit-guides/fairfax-county-va` | Added a related-service link to City of Fairfax basements with a separate-city-permits label; did not misassign the city to the county guide’s jurisdiction list. | [src/lib/permit-guides.ts:347](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/permit-guides.ts:347) |
| `/blog/kitchen-remodel-cost-loudoun-county-2026` | Kept the service URL as the local hiring link and clarified the supporting town URL anchor as planning and budget references. | [content/blog/kitchen-remodel-cost-loudoun-county-2026.md:73](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/content/blog/kitchen-remodel-cost-loudoun-county-2026.md:73) |
| `/blog/asphalt-vs-concrete-vs-tar-and-chip-driveways-eastern-panhandle-2026` | Rewrote SEO title and description around “asphalt vs concrete driveway” and “chip seal vs asphalt”; comparison body and URL are retained. | [content/blog/asphalt-vs-concrete-vs-tar-and-chip-driveways-eastern-panhandle-2026.md:3](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/content/blog/asphalt-vs-concrete-vs-tar-and-chip-driveways-eastern-panhandle-2026.md:3) |
| `/permit-guides/howard-county-md` | Rewrote the title and description to identify the office/jurisdiction checks, project rules, or filing steps the reader gets. Description is unique and ≤155 characters. | [src/lib/permit-guides.ts:1064](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/permit-guides.ts:1064) |
| `/permit-guides/frederick-county-va` | Rewrote the title and description to identify the office/jurisdiction checks, project rules, or filing steps the reader gets. Description is unique and ≤155 characters. | [src/lib/permit-guides-batch3.ts:54](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/permit-guides-batch3.ts:54) |
| `/permit-guides/frederick-county-md` | Rewrote the title and description to identify the office/jurisdiction checks, project rules, or filing steps the reader gets. Description is unique and ≤155 characters. | [src/lib/permit-guides.ts:1216](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/permit-guides.ts:1216) |
| `/permit-guides/montgomery-county-md` | Rewrote the title and description to identify the office/jurisdiction checks, project rules, or filing steps the reader gets. Description is unique and ≤155 characters. | [src/lib/permit-guides.ts:862](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/permit-guides.ts:862) |
| `/permit-guides/loudoun-county-va` | Rewrote the title and description to identify the office/jurisdiction checks, project rules, or filing steps the reader gets. Description is unique and ≤155 characters. | [src/lib/permit-guides.ts:690](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/permit-guides.ts:690) |
| `/permit-guides/carroll-county-md` | Rewrote the title and description to identify the office/jurisdiction checks, project rules, or filing steps the reader gets. Description is unique and ≤155 characters. | [src/lib/permit-guides-batch3.ts:238](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/permit-guides-batch3.ts:238) |

## Titles and descriptions: old → new

These are metadata values passed through the existing route helpers. All nine new descriptions fit within 155 characters. The driveway article changes SEO fields; its editorial headline stays unchanged.

### `/permit-guides/howard-county-md`

| Field | Old | New |
|---|---|---|
| Title | Howard County Remodel Permits: Deck, Basement, Bath | Howard County MD Permits: Decks, Basements & Exemptions |
| Description | Learn which Howard County, MD remodels need a permit, from decks and basements to sheds and fences. DILP handles permits for Ellicott City and Columbia. | Find Howard County deck and basement permit rules, repair exemptions, the DILP office, and filing steps for Columbia and Ellicott City. (135 characters) |

### `/permit-guides/frederick-county-md`

| Field | Old | New |
|---|---|---|
| Title | Frederick County Remodel Permits: Deck, Basement, Bath | Frederick County MD Permits: County, City or Town? |
| Description | Learn which Frederick County, MD remodels need a permit, from decks and basements to additions and sheds. The City of Frederick issues its own building permits. | Check Frederick County, MD deck and basement permit rules, expedited review eligibility, and when Frederick city or Mount Airy issues the permit. (145 characters) |

### `/permit-guides/montgomery-county-md`

| Field | Old | New |
|---|---|---|
| Title | Montgomery County Remodel Permits: Deck, Basement, Bath | Montgomery County MD Permits: DPS, WSSC & City Rules |
| Description | Which Montgomery County, MD remodels need a permit: decks, basements, baths, kitchens, fences, sheds. DPS vs. Rockville and Gaithersburg, WSSC, HOA, and HAWP. | Find Montgomery County, MD deck, basement, fence, and shed permit rules, plus DPS, WSSC, city jurisdiction, and historic approval steps. (136 characters) |

### `/permit-guides/loudoun-county-va`

| Field | Old | New |
|---|---|---|
| Title | Loudoun County Remodel Permits: Deck, Basement, Bath | Loudoun County VA Permits: LandMARC, Town Zoning & HOA |
| Description | Which Loudoun County remodels need a permit: decks, basements, additions, kitchens, baths, roofs. County vs. town zoning, the LandMARC steps, and the HOA note. | Check Loudoun deck and basement permits, LandMARC filing steps, town zoning before county approval, and separate HOA review for exterior changes. (145 characters) |

### `/permit-guides/frederick-county-va`

| Field | Old | New |
|---|---|---|
| Title | Frederick County and Winchester VA Remodel Permits | Frederick County VA & Winchester: Which Permit Office? |
| Description | A permit starting point for decks, basements, bathrooms, additions, and exterior work in Frederick County and the independent City of Winchester, Virginia. | Find the permit office for a Frederick County or Winchester, VA remodel, plus deck, basement, and addition questions to check before filing. (140 characters) |

### `/permit-guides/carroll-county-md`

| Field | Old | New |
|---|---|---|
| Title | Carroll County MD Residential Remodel Permit Guide | Carroll County MD Permits: Remodel Checklist & Offices |
| Description | Carroll County permit guidance for decks, additions, basements, bathrooms, and exterior work, with address checks for Westminster and other municipalities. | Find Carroll County deck, basement, and addition permit questions, application steps, and municipal address checks before starting your remodel. (144 characters) |

### `/blog/asphalt-vs-concrete-vs-tar-and-chip-driveways-eastern-panhandle-2026`

| Field | Old | New |
|---|---|---|
| Title | Asphalt vs. Concrete vs. Tar-and-Chip Driveways | Asphalt vs Concrete Driveway &#124; Chip Seal vs Asphalt |
| Description | Asphalt runs $4–$7 per square foot installed here, or $4,000–$10,000 for a typical driveway. How it compares with concrete and tar-and-chip on life and upkeep. | Compare asphalt vs concrete driveway cost, upkeep, and lifespan, plus chip seal vs asphalt for Eastern Panhandle homes. See where sealcoating fits. (147 characters) |

### `/service-areas/ashburn-va/kitchens`

| Field | Old | New |
|---|---|---|
| Title | Kitchen Remodel in Ashburn, VA &#124; Real Elite | Ashburn VA Kitchen Remodel Planning & Budget &#124; Real Elite |
| Description | Kitchen remodel in Ashburn, VA. Layout, cabinetry, and counters, with LandMARC permits when the work needs them and HOA review for exterior changes. | Plan an Ashburn kitchen remodel with published budget references, LandMARC permit questions, and HOA checks before requesting a measured project scope. (151 characters) |

### `/service-areas/sterling-va`

| Field | Old | New |
|---|---|---|
| Title | Remodeling Contractor in Sterling, VA &#124; Real Elite | Basement Remodeler in Sterling VA &#124; Real Elite |
| Description | Bathroom remodels, kitchens, decks, roofing and additions in Sterling, VA — family-run, built with military precision. Free written estimate. | Basement remodeling in Sterling, VA: room planning, Loudoun LandMARC permits, and HOA review for exterior openings. Free site visit and written estimate. (153 characters) |

## Rendering and tests

- [src/components/services/CityPageTemplate.tsx:458](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/components/services/CityPageTemplate.tsx:458) — Renders optional authored area resource links.
- [src/app/permit-guides/[county]/page.tsx:291](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/app/permit-guides/[county]/page.tsx:291) — Renders optional related service links with jurisdiction-specific labels.
- [src/app/service-areas/[slug]/[service]/page.tsx:201](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/app/service-areas/[slug]/[service]/page.tsx:201) — Renders distinct optional planning copy; also renders the explicit service link.
- [src/lib/seo-round-21.test.tsx:79](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/src/lib/seo-round-21.test.tsx:79) — Checks rendered hub completeness, contextual links, kitchen cross-links and titles/H1, primary URL, exact-match blog anchor, permit metadata lengths/uniqueness, local FAQs, and uniqueness of the new section/planning sentences.
- [docs/seo-round-11-source-table.md:203](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/docs/seo-round-11-source-table.md:203) — Records reused Howard/Columbia citations for the existing source guard.
- [docs/seo-round-14-source-table.md:176](/Volumes/Silver T7/Projects/Real-Elite/real-elite-website/_worktrees/seo-round-21/docs/seo-round-14-source-table.md:176) — Records reused Howard deck repair guidance for the existing source guard.

## Existing sources reused

Fairfax County and independent-city routing come from the Fairfax guide and City of Fairfax/Falls Church guide in `permit-guides.ts` / `permit-guides-batch3.ts`. Frederick city/county and expedited-basement conditions come from the existing Frederick MD guide. Howard village approvals and deck repair conditions come from the round 11 and 14 source tables. Olney screened-porch eligibility comes from its existing combo FAQ and the Montgomery fast-track article. Sterling and Ashburn approval/community facts already appear in `constants.ts` and Loudoun permit guidance. No new fees, statistics, credentials, driving directions, or review claims were added.

## Validation results

- `npx vitest run`: **2,446 passed; 1 failed**, across 106 files. The sole failure is the unchanged `src/lib/sms-enrollment-sql.test.ts:95`: PostgreSQL `initdb` cannot create shared memory in this sandbox (`shmget: Operation not permitted`). All 11 new round-21 checks and all SEO/content/source/retired-combination guards passed. The suite is therefore not fully green in this environment.
- `npx tsc --noEmit`: passed, exit 0.
- `npx eslint` against all changed TypeScript/TSX files: passed, exit 0.
- `git diff --check`: passed.
- npm/network access did not block the requested commands. The remaining restriction is PostgreSQL shared-memory creation. No tests were skipped or weakened to bypass it.
- No production build or built-output claims suite was run; these results cover the source test suite and type/lint checks.
