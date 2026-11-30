# SEO round 15: top luxury ZIP service gaps and sources

Audited against fetched `origin/main` at `8c1f208` on 2026-10-11. The repo's `CONTENT` keys and generated sitemap are the publication checks; the earlier candidates file predates recent merges. Six services were checked for every requested town. `Present` means an authored service key exists at `/services/<service>/<slug>` on the baseline. All ten named towns already have area pages, so this round adds no area page.

| Town (slug) | Kitchens | Bathrooms | Basements | Additions | Decks | Outdoor living |
|---|---|---|---|---|---|---|
| Fairfax Station 22039 (`fairfax-station-va`) | Present | Present | Present | Present | Present | Present |
| Oakton 22124 (`oakton-va`) | Present | Present | Present | Present | Present | Present |
| Clifton 20124 (`clifton-va`) | Present | Present | Present | Present | Present | Present |
| Fort Hunt 22308 (`fort-hunt-va`) | Present | Present | Present | **Missing → added** | **Missing → added** | **Missing → added** |
| Dunn Loring 22027 (`dunn-loring-va`) | Present | Present | Present | Present | Present | Present |
| Clarksville 21029 (`clarksville-md`) | Present | Present | Present | Present | Present | Present |
| Potomac (`potomac-md`) | Present | Present | Present | Present | Present | Present |
| McLean (`mclean-va`) | Present | Present | Present | Present | Present | Present |
| Great Falls, VA (`great-falls-va`) | Present | Present | Present | Present | Present | Present |
| Bethesda (`bethesda-md`) | Present | Present | Present | Present | Present | Present |

Only three of the 60 requested service combinations were absent on the baseline, so the 16-page cap leaves 13 unused slots. Clarksville additions, decks, and outdoor living arrived in round 14. The Clifton and Fairfax Station kitchen, bathroom, and basement `CONTENT` keys also exist on this baseline, while the task's retirement note describes an older state; this round leaves all existing keys and redirects untouched. No Middleburg, Burke, or Brambleton page was added. Great Falls refers to the Virginia service area.

## Official jurisdiction and permit sources checked

| Towns / new-page sentence supported | Official page opened 2026-10-11 | Basis |
|---|---|---|
| Fort Hunt: Alexandria mailing name does not set permit jurisdiction | [City of Alexandria, determining city residence](https://alexandriava.gov/taxes/tax-guide-for-new-city-residents) | The city explicitly notes that some Alexandria postal addresses are in Fairfax County; 22308 is not listed among ZIPs wholly within the city. A [Fairfax County parcel report for a Fort Hunt Road 22308 address](https://www.fairfaxcounty.gov/gisapps/ParcelInfoReportJade/ParcelInfoReport.aspx?ParcelID=1112030011) confirms the local example. Confirm each actual job parcel. |
| Fort Hunt additions: county building office and online filing | [Fairfax County LDS residential addition/alteration guide](https://www.fairfaxcounty.gov/landdevelopment/permit-library/addition-alteration-residential) | LDS identifies additions as residential work and directs applicants to the PLUS Building tab. |
| Fort Hunt decks: county residential addition permit | [Fairfax County LDS permit-required guide](https://www.fairfaxcounty.gov/landdevelopment/when-permit-required) and [residential addition/alteration guide](https://www.fairfaxcounty.gov/landdevelopment/permit-library/addition-alteration-residential) | A new deck is within the county's new-addition permit guidance and is a distinct addition/alteration work type. |
| Fort Hunt screened porches and sunrooms: county residential addition review | [Fairfax County LDS permit-required guide](https://www.fairfaxcounty.gov/landdevelopment/when-permit-required) and [residential addition/alteration guide](https://www.fairfaxcounty.gov/landdevelopment/permit-library/addition-alteration-residential) | Both are named in the county's residential addition guidance. Scope and site conditions must be reviewed by parcel. |
| Fairfax Station, Oakton, Clifton-area, Dunn Loring, McLean, Great Falls: unincorporated parcel route | [Fairfax County LDS residential addition/alteration guide](https://www.fairfaxcounty.gov/landdevelopment/permit-library/addition-alteration-residential) | LDS handles building permits for Fairfax County parcels; place names and ZIPs do not substitute for checking the property record. |
| Incorporated Town of Clifton exception | [Town of Clifton FAQ](https://www.cliftonva.gov/town_administration/faqs.php) | Inside town limits, the town describes use and architectural approvals before the Fairfax County building permit. The exact town approvals depend on the project and parcel. |
| Incorporated Town of Vienna exception for any Oakton or Dunn Loring parcel actually inside town limits | [Town of Vienna residential projects](https://www.viennava.gov/Town-Departments/Planning-Zoning/Permits-Applications/Residential-Projects) | Town residential review can apply to additions, decks and related work; Fairfax County remains building official. Check the parcel boundary first. |
| Clarksville | [Howard County Department of Inspections, Licenses and Permits](https://www.howardcountymd.gov/inspections-licenses-permits) | DILP processes county construction permits. Its three exterior service pages already exist. |
| Potomac and Bethesda; potential incorporated Montgomery municipalities | [Montgomery County DPS municipalities page](https://www.montgomerycountymd.gov/department-permitting-services/homeowners/municipalities-page) | County building permits can coexist with municipal requirements in places including Chevy Chase, Somerset, and Glen Echo; apply municipal review only after parcel verification. The county page was indexed by search but direct page open was restricted by its robots policy on this audit, so no new customer copy relies on its details. |
| A parcel actually within the City of Alexandria | [City of Alexandria permits](https://www.alexandriava.gov/Permits) | City permitting applies by city jurisdiction. The new Fort Hunt pages discuss Fairfax County parcels; the city route remains a parcel-specific exception rather than a claim about all Alexandria mailing addresses. |

The three new pages paraphrase these sources and avoid government review checklists in customer copy. No driving route, travel time, census figure, license caveat, estimate fee, or unverified job photo was added.

## Verification

The production build generated 507 unique sitemap URLs, consistent with 504 baseline URLs plus three Fort Hunt service pages. Each of the three new `/services/.../fort-hunt-va` URLs occurs once. A sentence comparison of new string literals against all authored TypeScript/TSX strings in `src` and all Markdown/MDX in `content` found 41 new sentences of at least 35 normalized characters, zero repeats among the new sentences, and zero matches in the existing corpus. The new metadata titles are distinct and 39–40 characters, under `TITLE_MAX = 60`.

## Round 15 leftover: Highland and Dayton (recovered from commit 4213958, 2026-11-29)

Highland (20777) and Dayton (21036) were audited as missing in round 15 and never shipped. Each gets an area page plus a kitchen page and a bathroom page (six URLs total: `/service-areas/highland-md`, `/service-areas/dayton-md`, `/services/kitchens/highland-md`, `/services/bathrooms/highland-md`, `/services/kitchens/dayton-md`, `/services/bathrooms/dayton-md`). No basements, additions, decks, or outdoor-living pages for either town. No Brambleton page.

## Howard County: Highland and Dayton

Opened 2026-10-11. Highland is identified as a Howard County census-designated place in the 2020 Maryland place file. Highland Beach is a different town in Anne Arundel County. The Zippopotam.us ZIP lookups checked here return Highland for 20777 and Dayton for 21036. The 2020 ZCTA-county relationship file names Howard County for 21036, and both Howard County and Montgomery County for 20777. Permits for a confirmed Howard County parcel go to the Department of Inspections, Licenses and Permits.

- https://api.zippopotam.us/us/20777
- https://api.zippopotam.us/us/21036
- https://www2.census.gov/geo/docs/reference/codes2020/place/st24_md_place2020.txt
- https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_county20_natl.txt
- https://www.howardcountymd.gov/inspections-licenses-permits

| Sentence in the copy | URL opened | Quoted line |
|---|---|---|
| The Zippopotam.us ZIP lookup checked here returns Highland, Maryland for 20777. | https://api.zippopotam.us/us/20777 | "post code": "20777" "place name": "Highland" "state": "Maryland" |
| The 2020 county relationship file lists a Howard County part and a Montgomery County part for 20777. | https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_county20_natl.txt | 20777 ZCTA5 20777 Howard County 19196364 Montgomery County 338677 |
| The 2020 Maryland place file names Highland in Howard County. | https://www2.census.gov/geo/docs/reference/codes2020/place/st24_md_place2020.txt | Highland CDP CENSUS DESIGNATED PLACE U1 S Howard County |
| For a confirmed Howard County parcel, permits go through the Department of Inspections, Licenses and Permits. | https://www.howardcountymd.gov/inspections-licenses-permits | The Department of Inspections, Licenses & Permits (DILP) is responsible for the approval and issuance of various permits, licenses and the enforcement of County building codes and standards. |
| For that Howard County filing, call 410-313-2455 and choose option 4. | https://www.howardcountymd.gov/inspections-licenses-permits | For more information and direction, call (option #4) General Permits Related Information by phone at 410-313-2455. |
| If visiting the Courthouse Drive counter for a Howard County filing, arrive before 4:00 p.m. to allow time for processing before its 5:00 p.m. closing. | https://www.howardcountymd.gov/inspections-licenses-permits | 3430 Courthouse Drive Ellicott City, MD 21043 The office closes at 5:00 p.m., but please arrive by 4:00 p.m. to allow time for processing. |
| For a confirmed Howard County parcel in Highland, permit intake is through the Department of Inspections, Licenses and Permits; its public permits line is 410-313-2455. | https://www.howardcountymd.gov/inspections-licenses-permits | The Department of Inspections, Licenses & Permits (DILP) is responsible for the approval and issuance of various permits 410-313-2455 |
| Both Howard County and Montgomery County appear on the 20777 relationship row, and we confirm which one the house sits in before any paperwork. | https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_county20_natl.txt | 20777 ZCTA5 20777 Howard County Montgomery County |
| The Zippopotam.us ZIP lookup checked here returns Dayton, Maryland for 21036. | https://api.zippopotam.us/us/21036 | "post code": "21036" "place name": "Dayton" "state": "Maryland" |
| The 2020 county relationship file names Howard County on the 21036 row. | https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_county20_natl.txt | 21036 ZCTA5 21036 16195218 Howard County |
| For a confirmed Howard County parcel, permit intake goes through the Department of Inspections, Licenses and Permits at 3430 Courthouse Drive, Ellicott City, MD 21043. | https://www.howardcountymd.gov/inspections-licenses-permits | The Department of Inspections, Licenses & Permits (DILP) is responsible for the approval and issuance of various permits; 3430 Courthouse Drive Ellicott City, MD 21043 |
| The department reviews construction documents before issuing permits. | https://www.howardcountymd.gov/inspections-licenses-permits | reviewing construction documents, and inspecting buildings and structures for code compliance. |
| For a confirmed Howard County parcel in Dayton, permit intake uses the Department of Inspections, Licenses and Permits at 3430 Courthouse Drive. | https://www.howardcountymd.gov/inspections-licenses-permits | Inspections, Licenses & Permits 3430 Courthouse Drive |
| The relationship file names Howard County for 21036, and that is the county we confirm on the parcel before paperwork. | https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_county20_natl.txt | 21036 ZCTA5 21036 Howard County |
| For a confirmed Howard County parcel in Highland, an owner whose house is their primary residence may act as the general contractor for a one-family or two-family alteration under the county's rules. | https://www.howardcountymd.gov/inspections-licenses-permits | Homeowners of one and two-family dwellings, as defined by the Howard County Building Code, may act as their own general contractor for alterations and additions if they own the property in questions and the property is their primary residence. |
| For a confirmed Howard County parcel in Highland, a kitchen water heater plumbing permit must be pulled by a master plumber, and Howard County requires an inspection. | https://www.howardcountymd.gov/inspections-licenses-permits | A plumbing permit must be pulled by a Master Plumber and an inspection is required for all water heaters (gas and electric). |
| For a confirmed Howard County parcel in Highland, the county's September 7, 2025 plumbing adoption applies to a bathroom alteration that changes the plumbing. | https://www.howardcountymd.gov/inspections-licenses-permits | effective September 7th, 2025 CB 26-2025 covers the International Plumbing Code & the National Fuel & Gas Code (NFPA 54-2024). |
| For a confirmed Howard County parcel in Highland with a private well and septic, contact the Howard County Health Department about approval before bathroom work; its line is 410-313-6300. | https://www.howardcountymd.gov/inspections-licenses-permits | All properties served by private well and septic require prior Health Department approval. For information on obtaining approval, please contact the Howard County Health Department by phone at 410-313-6300. |
| For a confirmed Howard County parcel in Dayton, the county's September 7, 2025 residential code adoption applies to a kitchen alteration. | https://www.howardcountymd.gov/inspections-licenses-permits | effective September 7th, 2025 CB 24-2025: covers the 2024 International Building Code, International Residential Code, International Mechanical Code, International Energy Conservation Code and International Swimming Pool & Spa Code. |
| For a confirmed Howard County parcel in Dayton, the Department of Inspections, Licenses and Permits accepts the kitchen filing and inspects buildings for code compliance. | https://www.howardcountymd.gov/inspections-licenses-permits | reviewing construction documents, and inspecting buildings and structures for code compliance. |
| For a confirmed Howard County parcel in Dayton, plumbing and mechanical questions about a bathroom can go to 410-313-1840. | https://www.howardcountymd.gov/inspections-licenses-permits | Contact General Plumbing and Mechanical Information by phone at 410-313-1840. |
| Building questions can go to 410-313-1810. | https://www.howardcountymd.gov/inspections-licenses-permits | Contact General Building & Fire Protection Information by phone at 410-313-1810. |
| For a confirmed Howard County parcel in Dayton, Howard County says Energy Saving Days do not stop electronic bathroom permit submissions. | https://www.howardcountymd.gov/inspections-licenses-permits | Energy Saving Days do not impact electronic submissions. |
