# SEO round 13 plan — duplicate-pair adds and new page candidates

Plan only. No page edits, deploys, merges, or installs.

- Parent: REA-3087. This file is the REA-3089 deliverable.
- Site: realelitecontracting.com. Real Elite only.
- Content base: `origin/main` at `1da08b9e12d3b4002e21ffcaaf0788d0a64c3118` (fetched 2026-10-15). The 2026-10-15 quality audit read `7cf4ed9`; `main` has since taken the REA-3029 meta-description commit. Line numbers below are from `1da08b9` in `src/lib/service-city-content.ts`.
- Live sitemap checked with `curl -sL https://www.realelitecontracting.com/sitemap-0.xml`: **568** `<loc>` URLs. Every candidate below was absent.
- Add-only. Do not rewrite or remove the duplicated blocks. Maryland stays in the service area. No license caveats. No estimate fees. No driving routes. Government facts are paraphrased from pages opened for this plan. Phone numbers are last four digits only; the full counter number is on the cited page.

## How to read a pair

Shared template (not treated as pair duplication): "free written estimate after a site walk," "Real Elite does not take electrical work," the HomeAdvisor national range, the $55,000 basement planning line, and the county lobby address reused across many towns.

Pair duplication means an authored FAQ answer, paragraph, or permit section that matches the other town in the pair, including a town-name swap. Similarity is `difflib.SequenceMatcher` on the quoted answer text.

No pair was free of real duplication. All five have at least one exact answer match.

---

## Part 1 — five flagged pairs

### 1. Kitchens: Annandale and Springfield

| | Annandale | Springfield |
|---|---|---|
| Key | `kitchens-annandale-va` | `kitchens-springfield-va` |
| Lines | 6620–6648 | 7268–7296 |

**Exact duplicate (1.000).** Cabinet FAQ answers are the same string.

- Annandale lines 6633–6635, question "Does an Annandale cabinet replacement need a permit?"
- Springfield lines 7281–7283, question "Does a Springfield cabinet replacement need a permit?"
- Shared answer: "Kitchen cabinets and countertops do not need a permit. A kitchen renovation does. Real Elite does not take electrical work. Real Elite does not take gas work."

**Near-duplicate (0.967).** Cost FAQ answers, lines 6638–6640 and 7286–7288. Same HomeAdvisor sentence; only "Annandale" / "Springfield" changes. Paragraph 3 (6646 and 7294) is the same pattern. That HomeAdvisor block is also the sitewide kitchen template, so it is template overlap, not a pair-only sentence. The cabinet answer is the pair-only exact copy (it also appears, shorter, on two other Fairfax kitchens, without the gas sentence).

**Not duplicates.** Opening paragraphs. Annandale 6644 names Little River Turnpike, Columbia Pike, and late-1960s houses. Springfield 7292 names West Springfield and North Springfield. Annandale paragraph 2 (6645) adds the cabinet exemption and the electrical and gas fixture permit lines. Springfield paragraph 2 (7293) does not.

**Add, do not rewrite.**

Annandale FAQ to add. Source opened: [Fairfax County LDS, Addition/Alteration (ALTR) - Residential](https://www.fairfaxcounty.gov/landdevelopment/permit-library/addition-alteration-residential). On that page, Step 2 splits type of work into additional square footage, interior alterations (with structural changes, or without), or both.

> Question: Is an Annandale kitchen filed as extra floor area?
>
> On an Annandale parcel in Fairfax County, a kitchen that stays inside the walls already there is an interior alteration on the residential addition record. The form asks whether that interior work includes structural changes. A kitchen that also pushes out new floor area is filed as square footage plus an interior alteration, not as the interior choice alone. Questions go to Land Development Services (counter number ends in 0801).

Springfield FAQ to add. Same ALTR page. It names a separate town approval only for projects in the towns of Clifton or Vienna.

> Question: Does a Springfield kitchen add a town approval file?
>
> Springfield is not on the county list of towns that must add a separate town approval. That extra file is only for a parcel inside Clifton or inside Vienna. A Springfield house on ordinary Fairfax County land goes to Land Development Services without that town file (counter number ends in 0801).

### 2. Bathrooms: Annandale and Springfield

| | Annandale | Springfield |
|---|---|---|
| Key | `bathrooms-annandale-va` | `bathrooms-springfield-va` |
| Lines | 6650–6678 | 7298–7326 |

**Exact duplicate (1.000).** Vanity FAQ answers.

- Annandale lines 6668–6670
- Springfield lines 7316–7318
- Shared answer: "Bathroom countertops and a vanity do not need a permit. A bathroom remodel does. Real Elite does not take electrical work. Real Elite does not take gas work."

This vanity sentence appears only on these two pages.

**Near-duplicate.** Cost FAQ answers (6664–6665 and 7312–7313) swap the town name and otherwise match, including "Waterproofing, the shower pan, tile, and any plumbing move are separate lines." Paragraph 3 (6676 and 7324) matches except the town name: "priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope." The slope-to-drain sentence is sitewide bathroom template (dozens of towns). The vanity answer is the pair-only exact copy.

**Not duplicates.** Annandale paragraph 1 (6674) is a late-1960s bath in 22003. Springfield paragraph 1 (7322) is West Springfield or North Springfield. Annandale paragraph 2 (6675) says new, repair, or relocated plumbing or gas fixtures need a permit. Springfield paragraph 2 (7323) does not.

**Add, do not rewrite.** Same ALTR page.

Annandale FAQ. The page says plumbing permits are child records of the building permit, can be obtained after the building permit is issued, and do not require plans. The building permit number is entered as the related parent record.

> Question: When is the plumbing record filed for an Annandale bath?
>
> When an Annandale bath moves plumbing and the parcel is in Fairfax County, that plumbing permit is a follow-on record tied to the building permit. It can be requested after the building permit is issued, and the county does not ask for plans on that plumbing record. Enter the building permit number when the form asks for the parent record (Land Development Services, number ends in 0801).

Springfield FAQ. The same page says apartment buildings and condos are commercial and need commercial permits. A residential record is a detached one- or two-family dwelling or a townhouse, no more than three stories above ground.

> Question: Does a Springfield condo bath use the house record?
>
> A Springfield bathroom in a detached house or a townhouse can use the residential alteration record. Apartment buildings and condominiums are commercial projects on that county page, so a condo bath in Springfield is not started on the residential addition form (Land Development Services, number ends in 0801).

### 3. Outdoor living: Bethesda and Potomac

| | Bethesda | Potomac |
|---|---|---|
| Key | `outdoor-living-bethesda-md` | `outdoor-living-potomac-md` |
| Lines | 8046–8068 | 7974–7996 |

**Exact duplicate (1.000).** Patio FAQ answers.

- Bethesda lines 8054–8056, "Does a Bethesda patio need a permit?"
- Potomac lines 7982–7984, "Does a Potomac patio need a permit?"
- Shared answer: "If you are installing, painting, repairing, or replacing the following on your home or property you most likely will not need a permit: Patios. A building permit is required for all decks regardless of the height above grade."

That patio sentence is also pasted into both body paragraphs (Bethesda 8066, Potomac 7994).

**Partial overlap, not the same FAQ.** Screened-porch FAQs both carry the footprint-extension sentence and the DPS lobby sentence (Bethesda 8058–8061, Potomac 7986–7989). Potomac's porch FAQ also says single-span deck details cannot carry a roof or screened porch. Bethesda puts that deck-details sentence in paragraph 2 instead of the FAQ. Opening lines differ: Bethesda 8065 is Kenwood or Bradley Boulevard, on a tighter lot than Potomac. Potomac 7993 is a wooded lot along River Road.

**Add, do not rewrite.**

Bethesda paragraph to add. Source opened: [Montgomery County DPS, Residential Additions Permit Process](https://www.montgomerycountymd.gov/department-permitting-services/all-permits/residential-permits/residential-additions-permit-process). A project that extends area, height, or footprint is an addition. DPS sends a yellow notification sign in person or by mail. Posting starts within three business days of receipt. The 30-day display period runs after the permit issuance date. The sign sits no more than 5 feet from the front property line and is mounted between 30 and 60 inches above the ground. Other inspections wait until that sign passes inspection.

> On a Bethesda porch that extends the footprint, Montgomery County treats the work as an addition and sends a yellow notification sign. Post it within three business days of its receipt, and keep it posted for 30 days after the permit issuance date. Place it no more than 5 feet from the front property line, and mount it between 30 and 60 inches above the ground. Other inspections wait until that sign passes its own inspection. County questions go to DPS (311 number ends in 0311).

Potomac paragraph to add. Source opened: [Montgomery County DPS, Drainage Plan](https://www.montgomerycountymd.gov/department-permitting-services/all-permits/right-way-permits/drainage-plan). Drainage-plan review has no separate fee; it is included in the building-permit fee. Before construction starts, and at least 48 hours before the requested inspection, the applicant contacts the sediment-control inspector to schedule the pre-construction meeting. A lot of 15,000 square feet or more skips the drainage plan regardless of new roof area. Do not copy the Colesville sentence about 5,000 square feet or 100 cubic yards, and do not copy the existing "more than 400 square feet" drainage sentence already on another page.

> On a Potomac parcel, measure the lot before assuming a drainage plan is required for a porch that extends the house. Montgomery County skips that plan when the lot is at least fifteen thousand square feet, no matter how much new roof is added. The drainage review has no separate fee; it sits inside the building-permit fee. When a drainage plan is part of the permit, contact the sediment-control inspector at least 48 hours before the requested inspection to schedule the pre-construction meeting. County questions go to DPS (311 number ends in 0311).

### 4. Additions: Great Falls and McLean

| | Great Falls | McLean |
|---|---|---|
| Key | `additions-great-falls-va` | `additions-mclean-va` |
| Lines | 7854–7876 | 7782–7804 |

**Exact duplicate (1.000).** The second FAQ answer is the same pasted county list.

- McLean lines 7795–7797, "Does a McLean bump-out need a permit?"
- Great Falls lines 7867–7869, "Does a Great Falls second story need a permit?"
- Shared answer: "Includes decks, sunrooms, screen porches, front porch/stoops, bump outs, second story additions, dormers, garages, carports, etc. Apply for your residential addition/alteration building record online in PLUS under the Building tab."

Both also share the Land Development Services address, the weekday hours, and the separate-trades sentence. Those lines are Fairfax template pasted into this pair and into the deck pages beside them.

**Not duplicates.** Opening paragraphs. McLean 7801 names estate lots on Georgetown Pike, Old Dominion Drive, and Chain Bridge Road. Great Falls 7873 names large lots on Georgetown Pike, Riverbend Road, and Seneca Road. Great Falls paragraph 2 (7874) includes the reviewer list (Permit Application Center, Health Department if on well or septic, Building Plan Review, Site, Fire Marshal, Wastewater, Zoning). McLean paragraph 2 (7802) does not.

**Add, do not rewrite.** Same Fairfax ALTR page.

Great Falls FAQ. The ALTR occupancy section says a Residential Use Permit is the occupancy permit for a residential unit after all permits have final inspections and the conditions are met. It does not say every addition receives one. Occupancy is coordinated with the inspector and scheduled by email to LDSBuildingInspections@fairfaxcounty.gov. Do not copy the existing "no more than 3 stories" sentence already used on other Fairfax pages.

> Question: When can a Great Falls addition be occupied?
>
> When occupancy approval applies to a Great Falls addition, Fairfax County calls that document a Residential Use Permit. It is issued for a residential unit after all permits have final inspections and the conditions are met. The county page does not say every addition receives one. That step is scheduled with the inspector by email to LDSBuildingInspections@fairfaxcounty.gov (counter number ends in 0801).

McLean FAQ. The plan-ahead list on the same page names floodplains and Resource Protection Areas as conditions that can change review. "Resource Protection" does not appear elsewhere in `service-city-content.ts`.

> Question: What site conditions can change a McLean addition review?
>
> Before a McLean addition is filed, the county plan-ahead list calls out floodplains and Resource Protection Areas as conditions that can change the review. Check this parcel for both before the PLUS application is started. Land Development Services remains the building office when the parcel is in Fairfax County (counter number ends in 0801).

### 5. Basements: Ellicott City and Marriottsville

| | Ellicott City | Marriottsville |
|---|---|---|
| Key | `basements-ellicott-city-md` | `basements-marriottsville-md` |
| Lines | 5027–5072 | 4921–4966 |

**Near-duplicate permit sections.** Both name 3430 Courthouse Drive, Ellicott City, option 4, and "Arrive by 4:00 p.m."

- Ellicott City permit section, lines 5068–5069, adds "ZIP 21042 and ZIP 21043 are the mailing area."
- Marriottsville permit section, lines 4962–4963, adds "We confirm the permit steps for the parcel before work starts."

The cost FAQ and cost section are the sitewide "$55,000 planning reference" template with the town name swapped (Ellicott City 5044–5046 and 5058–5059; Marriottsville 4938–4940 and 4952–4953). That template is on many basement pages, so it is shared template, not pair-only copy. The Howard counter block is also on the kitchen and bathroom pages for these two towns.

**Not duplicates.** Opening paragraphs. Ellicott City 5050–5051 names ZIP 21042 or 21043 and contrasts a low cellar on Main Street with a full-height lower level in 21042. Marriottsville 4944–4945 names ZIP 21104 and says the parcel decides the office. Ellicott City FAQ 2 (5039–5041) is the Main Street / ZIP check. Marriottsville FAQ 2 (4933–4935) is the well-and-septic Health Department step (number ends in 6300).

This pair still has real near-duplication in the permit section. It is not a "no duplication" pair.

**Add, do not rewrite.**

Ellicott City FAQ. Source opened: [Howard County DILP residential permit handout (11.05.2025, PDF dated on the county site March 2026)](https://www.howardcountymd.gov/sites/default/files/2026-03/HoCoResidentialOnlineBuildingPermitHandout11.05.2025.pdf) and [DILP](https://www.howardcountymd.gov/inspections-licenses-permits). The interior-alteration sample asks for bedrooms, full baths, and half baths affected, water supply (public or private well), and sewage (public or private septic). A new exterior window or door has to be marked on the plot plan.

> Question: What does the Howard form ask for on an Ellicott City lower level?
>
> When the parcel is in Howard County, the online interior-alteration form for a finished lower level asks for the count of bedrooms, full baths, and half baths the work affects, and whether water is public or a private well and sewage is public or septic. If a new window or door is cut for egress, the plot plan has to mark that opening. Questions still go to DILP at 3430 Courthouse Drive (number ends in 2455).

Marriottsville FAQ. Sources opened: [Carroll County, Finishing a Basement or Interior Renovation](https://www.carrollcountymd.gov/government/directory/public-works/permits-inspections/residential-projects/finishing-a-basement-or-interior-renovation/) and [Baltimore County Permits, Approvals and Inspections](https://www.baltimorecountymd.gov/departments/pai). Carroll requires a building permit for a finished basement. Electrical and plumbing permits must be applied for before the building permit is issued. Carroll's listed office is 225 North Center Street, Westminster, hours 8:00 a.m. to 5:00 p.m. (main number ends in 2400). Baltimore County PAI is 111 West Chesapeake Avenue, Towson (number ends in 3353).

> Question: Where does a Marriottsville basement go if the parcel is not Howard County?
>
> A Marriottsville lower level is not automatically a Howard County permit. When the parcel is in Carroll County, the finished basement needs Carroll's building permit, and the electrical permit and any new plumbing permit have to be applied for before that building permit is issued. Carroll's office is 225 North Center Street, Westminster (main number ends in 2400). A Baltimore County parcel is filed with Permits, Approvals and Inspections at 111 West Chesapeake Avenue, Towson (number ends in 3353).

---

## Part 2 — ten new page candidates

Checked against the live 568-URL sitemap and against `RETIRED_COMBOS` in `src/lib/retired-combos.ts`. None of these keys are retired. None are in the sitemap. Each town already has a `/service-areas/` page, so the new service page is not an orphan town. No new Brambleton page.

| URL | County | Why | Permit source opened |
|---|---|---|---|
| `/services/additions/annandale-va` | Fairfax | Area page plus kitchens, baths, basements, and decks are live. Additions are the gap next to the duplicated kitchen and bath pages. 22003. | [Fairfax LDS ALTR](https://www.fairfaxcounty.gov/landdevelopment/permit-library/addition-alteration-residential). Unincorporated parcel: county record, no Clifton/Vienna town file unless the parcel is actually inside those towns. |
| `/services/outdoor-living/annandale-va` | Fairfax | Same town. Decks are live; a porch or patio page is not. | Same ALTR page. A screened porch is an additional-square-footage type. An on-grade patio is the separate exemption already paraphrased on other Fairfax outdoor pages; do not paste that list again. |
| `/services/additions/springfield-va` | Fairfax | Pair town. Kitchens, baths, and basements are live. No additions, decks, or outdoor page. | Same ALTR page. Same Clifton/Vienna parcel check as the Springfield kitchen add above. |
| `/services/decks/springfield-va` | Fairfax | Annandale already has a deck page. Springfield does not. Adjacency inside Fairfax. | Same ALTR page. A deck is an additional-square-footage type on the residential addition record. |
| `/services/kitchens/aldie-va` | Loudoun | Only `/services/outdoor-living/aldie-va` is live. Aldie is a premium Loudoun town (parent `loudoun-county-va`). Kitchen is the interior gap. | [Loudoun Residential Additions and Alterations](https://www.loudoun.gov/5387/Residential-Additions-and-Alterations). A kitchen that changes existing space is a residential alteration, filed in LandMARC or at Building and Development, 1 Harrison Street SE, Leesburg (number ends in 0220). An incorporated-town zoning permit is added only when the parcel is inside an incorporated town. Aldie is not a town; confirm the parcel anyway. |
| `/services/additions/upperville-va` | Fauquier | Kitchens, baths, and basements are live. Additions are the gap. Upperville is an unincorporated Fauquier village on the Loudoun line (area copy already says there is no town permit office). | [Fauquier residential addition](https://www.fauquiercounty.gov/government/departments-a-g/community-development/building-permitting-inspections/residential-construction/addition). Combined building/zoning application. Extra bedrooms on well and septic need the Health Department bedroom count. A land-disturbing permit may be required. Office: 16 Courthouse Square, Warrenton (number ends in 8230). In-person applications stop at 4 p.m. |
| `/services/decks/the-plains-va` | Fauquier | Kitchens, baths, and basements are live. Decks are not. The Plains is an incorporated town; a 20198 address can be outside the town. Area page already routes in-town zoning before the county building permit. | [Fauquier residential construction](https://www.fauquiercounty.gov/government/departments-a-g/community-development/building-permitting-inspections/residential-construction) (the decks-porches child URL returned 404 when opened). That page lists Decks/Porches with residential projects, uses one combined building/zoning application, and does not take in-person applications after 4 p.m. Same Warrenton counter (number ends in 8230). In-town parcels still take the town zoning step already on the area page. |
| `/services/outdoor-living/kensington-md` | Montgomery | Additions, decks, kitchens, baths, and basements are live. Outdoor living is the only missing core service. ZIP 20895. A Kensington address can be the Town of Kensington or another municipality such as Chevy Chase View. | [DPS residential additions](https://www.montgomerycountymd.gov/department-permitting-services/all-permits/residential-permits/residential-additions-permit-process). A porch that extends the footprint is an addition (311 number ends in 0311). Keep the area-page rule: for a Town of Kensington parcel, the county permit comes before town approval. Do not treat every 20895 address as the town. |
| `/services/decks/columbia-md` | Howard | Additions, kitchens, baths, and basements are live. Decks and outdoor living are not. Columbia is Howard County (villages such as Harper's Choice and Wilde Lake). | [DILP](https://www.howardcountymd.gov/inspections-licenses-permits) and the [residential permit handout](https://www.howardcountymd.gov/sites/default/files/2026-03/HoCoResidentialOnlineBuildingPermitHandout11.05.2025.pdf). A deck application asks existing use, public or private well, and public or private septic, plus a plot plan. Counter at 3430 Courthouse Drive (number ends in 2455). Village architectural review, when the exterior of a Columbia Association property changes, stays separate from the county permit. |
| `/services/additions/haymarket-va` | Prince William | Only the deck page is live beside the area page. Haymarket parent is `prince-william-county-va`. Additions are the next gap. Confirm whether the parcel is inside the Town of Haymarket before treating it as county-only. | [Prince William Building Development, Residential Buildings, Structures, and Additions](https://www.pwcva.gov/department/building-development-division/residential-buildingaddition). Addition plans go through the county ePortal. The walk-through review (8 a.m. to 11 a.m.) is for a residential deck with no roof, not for an addition. Division number on that page ends in 4311. |

Candidate count: **10**.

---

## Implementation notes for the next round

- Add the ten short blocks above. Do not delete or rewrite the duplicated FAQ answers in this round.
- Grep each new sentence against `src/lib/service-city-content.ts` before commit. The sentences in this plan were checked against `1da08b9` and did not match an existing line.
- Do not paste county lists. The ALTR "includes decks, sunrooms..." list is already the duplicated text.
- Parcel first, mailing town second, on every new page.
- After build, sitemap should be 578 if all ten ship, and each new URL should return 200. This plan does not build or deploy.
