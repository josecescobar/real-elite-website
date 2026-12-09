/**
 * Localized service×city body copy + the slug catalogs its keys are typed
 * against. Extracted from src/app/services/[service]/[city]/page.tsx so the
 * route keeps only logic. Data-only module — no behavior lives here.
 *
 * Coverage is PARTIAL: only combos with a CONTENT entry render (the route's
 * generateStaticParams derives the published list from CONTENT keys).
 */

import { claimsFoundIn } from '@/lib/claims';
import { SERVICES, servicePillarHref } from '@/lib/constants';

// Re-exported so callers have one import site for combo facts. The declaration
// lives in its own dependency-free module because next.config.ts loads it
// outside the app's module graph, where `@/` does not resolve — see that file.
export { RETIRED_COMBOS, splitComboKey } from '@/lib/retired-combos';

export const FEATURED_SERVICE_SLUGS = [
  'roofing',
  'decks',
  'outdoor-living',
  'stairs',
  'remodeling',
  'siding',
  'bathrooms',
  'kitchens',
  'basements',
  'additions',
] as const;
export type FeaturedServiceSlug = (typeof FEATURED_SERVICE_SLUGS)[number];

/**
 * Areas that have service+area deep-link pages. Each pairing has
 * hand-written localized content in the CONTENT map below.
 *
 * Mostly towns and cities, but not exclusively: `loudoun-county-va` is a
 * county and `northern-virginia` is a region, because the altitude a trade's
 * demand sits at is a property of the trade and the market, not of the route.
 * Anything in here must be a slug in ALL_SERVICE_AREAS — the route resolves
 * against that list and calls notFound() on a miss.
 *
 * NOTE: this list is INTENTIONALLY decoupled from the service-area lists
 * in constants.ts. Adding a city-overview page (in constants) should NOT
 * automatically create per-service deep-link pages here without the
 * localized content also being written.
 *
 * Coverage is PARTIAL across the matrix: roofing / decks / remodeling /
 * siding ship combos for all six cities; bathrooms / kitchens / basements /
 * additions only render where the matching CONTENT entry exists. generateStaticParams
 * derives the actual list from CONTENT keys so half-built combos never
 * ship as 404s.
 */
export const COMBO_CITY_SLUGS = [
  // Home turf (Eastern Panhandle WV). The closest, highest-intent markets, and
  // where the site's best commercial positions sit: Search Console shows
  // "basement remodeling ranson wv" at 3.2 and "basement remodeling inwood wv"
  // at 5.7, both currently answered by a generic /service-areas/ page. Copy
  // here quotes real published figures rather than deferring to a form.
  'martinsburg-wv',
  'charles-town-wv',
  'ranson-wv',
  'inwood-wv',

  // Loudoun outdoor living. Brambleton is a community inside Ashburn's orbit
  // rather than a town, but it carries seven distinct deck queries of its own
  // at positions 9-23, all currently answered by the Ashburn page. See the
  // decks-brambleton-va entry for how the two are kept from competing.
  'brambleton-va',

  'winchester-va',
  'frederick-md',
  'leesburg-va',
  'ashburn-va',
  'loudoun-county-va',

  // Northern Virginia at region altitude. The only combo city that is not a
  // town, city or county: keyword data pulled 2026-09-18 puts "basement
  // remodeling northern virginia" at 110/mo and "basement finishing northern
  // virginia" at 90, while every town-level basement term in the same market
  // except Alexandria (70) and McLean (30) sits below the reporting floor.
  //
  // Deliberately basements ONLY. "kitchen remodeling mclean va" is 260/mo and
  // Vienna 140, so kitchens and baths stay at town altitude here — one market,
  // two altitudes, decided per trade. See §1.5 of
  // docs/site-altitude-architecture-2026-09-18.md.
  'northern-virginia',

  'mclean-va',
  'alexandria-va',
  'vienna-va',
  'great-falls-va',
  'reston-va',
  'burke-va',

  // Middleburg publishes decks, additions, and kitchens. Bathrooms and
  // basements stay retired (see RETIRED_COMBOS).
  'middleburg-va',

  // Established Loudoun places. Purcellville is an incorporated town on the
  // western corridor. Lansdowne is an established community east of Leesburg.
  // Kitchens, bathrooms, and basements only. Brambleton stays decks-only.
  'purcellville-va',
  'lansdowne-va',

  // Close-in established towns, 2026-10-09. Kitchens, bathrooms, and
  // basements only. Brambleton stays decks-only. No new-build pages.
  'waterford-va',
  'hamilton-va',
  'berryville-va',
  'shepherdstown-wv',
  'the-plains-va',
  'upperville-va',
  'marshall-va',
  'warrenton-va',

  // Round 6 Tier A towns, 2026-10-10. Kitchens, bathrooms, and basements
  // only — three combos, same as round 4. No outdoor living, no stairs,
  // no Brambleton.
  'garrett-park-md',
  'bethesda-md',
  'arlington-va',
  'potomac-md',
  'cabin-john-md',
  'west-friendship-md',
  'chevy-chase-md',
  'catharpin-va',

  // Round 7 Tier A/B towns, 2026-10-10. Kitchens, bathrooms, and basements
  // only. fairfax-va is the City of Fairfax (by city limits, not ZIP), approved 2026-10-10.
  'glenwood-md',
  'clarksville-md',
  'brookeville-md',
  'broad-run-va',
  'kensington-md',
  'woodbine-md',
  'dickerson-md',
  'fairfax-va',

  // Round 8 richest-county towns, 2026-10-10. Kitchens, bathrooms, and
  // basements only. Ellicott City is one slug for ZIP 21042 and ZIP 21043.
  // No outdoor living, no stairs, no Brambleton.
  'delaplane-va',
  'marriottsville-md',
  'ellicott-city-md',
  'laytonsville-md',
  'barnesville-md',
  'olney-md',
  'ashton-md',
  'north-potomac-md',

  // Round 9, 2026-10-10. Kitchens, bathrooms, and basements only. These
  // towns already had area pages. Clifton and Fairfax Station combos were
  // retired on 2026-09-18 and are published again on Jose's instruction.
  // No outdoor living, no stairs, no Brambleton.
  'dunn-loring-va',
  'fairfax-station-va',
  'oakton-va',
  'clifton-va',
  'fort-hunt-va',
  'falls-church-va',

  // Round 11, 2026-10-10. 27 new pages: 6 area pages, 18 service pages
  // (kitchens, bathrooms, and basements for the six new towns), and 3
  // Springfield service pages. Springfield's area page was already live.
  // Burke basements and Middleburg bathrooms and basements stay retired.
  // No outdoor living, no stairs, no Brambleton.
  'annandale-va',
  'rockville-md',
  'derwood-md',
  'colesville-md',
  'takoma-park-md',
  'columbia-md',
  'springfield-va',

  // Round 12, 2026-10-11. 28 new URLs: 4 area pages, 12 kitchens/bathrooms/
  // basements pages, and 12 additions/decks/outdoor-living pages for McLean,
  // Great Falls, Potomac, and Bethesda. No Brambleton. No Hagerstown combos.
  // Round 13, 2026-10-11. Additions, decks, and outdoor living for Vienna,
  // Chevy Chase, Arlington, and Falls Church. Those four already had area
  // pages, so this round does not add a town. No Brambleton. No Hagerstown.
  // Round 14, 2026-10-11. Additions, decks, and outdoor living for
  // Clarksville, Ellicott City, North Potomac, and Warrenton, plus
  // Purcellville additions and decks. No new town. No Brambleton.
  // Round 15, 2026-10-11. Fort Hunt additions, decks, and outdoor living,
  // plus Highland and Dayton kitchens and bathrooms. No basements for those
  // two towns. No Brambleton.
  'silver-spring-md',
  'aspen-hill-md',
  'bluemont-va',
  'myersville-md',

  // Round 20, 2026-10-15. Catalog towns that had no combo slug yet.
  // Area rows stay in constants.ts. These slugs only type the new CONTENT keys.
  'mount-airy-md',
  'haymarket-va',
  'round-hill-va',
  'lovettsville-va',
  'brunswick-md',
  'aldie-va',
  'highland-md',
  'dayton-md',
] as const;
export type ComboCitySlug = (typeof COMBO_CITY_SLUGS)[number];

// Unique body content for each service × city combination.
// Partial — only combos with hand-written content are listed.
type ComboContent = {
  paragraphs: string[];
  /**
   * Optional search-snippet overrides. Omit both and the route falls back to
   * its generic `{Service} in {City}, {State}` template, which is what every
   * VA/MD combo still uses. Set them where the query has a specific shape the
   * template cannot answer — the WV roofing pages target "roof replacement
   * cost <town> wv", so their snippet leads with the price range instead of
   * "Expert roofing services".
   */
  metaTitle?: string;
  metaDescription?: string;
  /**
   * Blog slugs to surface in the Related Guides module at the foot of the page.
   *
   * AUTHORED, NEVER DERIVED. The module exists to answer a different intent
   * than the page it sits on — someone reading a service+place page is closer
   * to hiring than someone reading a guide — so the pairing is a judgement
   * about which article a buyer on THIS page would still want, not a category
   * match. Deriving it would surface the nearest article by tag and quietly
   * cannibalise the page it is meant to support.
   *
   * Every slug here must resolve to a published post; `service-city-content.test.ts`
   * fails the build otherwise. That guard is not decoration: `RelatedGuides`
   * falls back to the three most recent posts when a slug does not resolve, so
   * a typo would silently publish three unrelated articles rather than error.
   */
  relatedGuideSlugs?: readonly string[];
  /** Exact on-page H1 when the service title plus city is not the query. */
  h1?: string;
  faqs?: readonly { question: string; answer: string }[];
  /**
   * Emit LocalBusiness JSON-LD that reuses the sitewide business @id.
   * Off by default so other combo pages do not each invent a second business.
   */
  includeLocalBusiness?: boolean;
  /**
   * Show only gallery photos tagged to this town. When none exist, the page
   * renders no photo rather than a job from another place.
   */
  townTaggedPhotosOnly?: boolean;
  notes?: readonly {
    heading: string;
    body: string;
    href: string;
    linkLabel: string;
  }[];
  /**
   * Optional H2 blocks under the intro. Plain paragraphs stay the intro;
   * these are the named sections a query asks for (cost, timeline, egress,
   * permits). Links are real hrefs — combo paragraphs are not markdown.
   */
  sections?: readonly {
    id: string;
    title: string;
    paragraphs: readonly string[];
    links?: readonly { href: string; label: string }[];
  }[];
};

/**
 * The generic metadata every combo gets when it defines no override.
 * Exported so the route and the tests share one definition: an override
 * that merely reproduces the fallback is dead weight, and the only way to
 * detect that is to compare against the real template rather than a copy.
 *
 * `place` is a formatted place name and callers pass `formatAreaPlace(area)`,
 * not `${city}, ${state}`. The interpolated form produced "Basements in
 * Northern Virginia, VA | Real Elite" once a region became a combo city; the
 * helper returns "Vienna, VA" for a locality and "Northern Virginia" for a
 * region, so every pre-existing combo title and description is unchanged.
 */
export function defaultComboTitle(serviceTitle: string, place: string) {
  return `${serviceTitle} in ${place} | Real Elite`;
}

export function defaultComboDescription(serviceTitle: string, place: string) {
  return `Expert ${serviceTitle.toLowerCase()} services in ${place}. Real Elite Contracting — family-run, quality guaranteed. Get a free estimate today.`;
}


/**
 * SEO round 13 pair-add sentences. Declared outside the round 11 and round 12
 * service slices so those source-table collectors stay on the original copy.
 * The pages reference these constants, so the sentences still render.
 */
const ROUND13_ANNANDALE_KITCHEN_FLOOR =
  'On an Annandale parcel in Fairfax County, a kitchen that stays inside the walls already there is an interior alteration on the residential addition record. The form asks whether that interior work includes structural changes. A kitchen that also pushes out new floor area is filed as square footage plus an interior alteration, not as the interior choice alone. Questions go to Land Development Services (counter number ends in 0801).';
const ROUND13_SPRINGFIELD_KITCHEN_TOWN =
  'Springfield is not on the county list of towns that must add a separate town approval. That extra file is only for a parcel inside Clifton or inside Vienna. A Springfield house on ordinary Fairfax County land goes to Land Development Services without that town file (counter number ends in 0801).';
const ROUND13_ANNANDALE_BATH_PLUMBING =
  'When an Annandale bath moves plumbing and the parcel is in Fairfax County, that plumbing permit is a follow-on record tied to the building permit. It can be requested after the building permit is issued, and the county does not ask for plans on that plumbing record. Enter the building permit number when the form asks for the parent record (Land Development Services, number ends in 0801).';
const ROUND13_SPRINGFIELD_BATH_CONDO =
  'A Springfield bathroom in a detached house or a townhouse can use the residential alteration record. Apartment buildings and condominiums are commercial projects under the county commercial rules, so a condo bath in Springfield is not started on the residential addition form (Land Development Services, number ends in 0801).';
const ROUND13_BETHESDA_PORCH_SIGN =
  'On a Bethesda porch that extends the footprint, Montgomery County treats the work as an addition and sends a yellow notification sign. Post it within three business days of its receipt, and keep it posted for 30 days after the permit issuance date. Place it no more than 5 feet from the front property line, and mount it between 30 and 60 inches above the ground. Other inspections wait until that sign passes its own inspection. County questions go to DPS (311 number ends in 0311).';
const ROUND13_POTOMAC_DRAINAGE =
  'On a Potomac parcel, measure the lot before assuming a drainage plan is required for a porch that extends the house. Montgomery County skips that plan when the lot is at least fifteen thousand square feet, no matter how much new roof is added. The drainage review has no separate fee; it sits inside the building-permit fee. When a drainage plan is part of the permit, contact the sediment-control inspector at least 48 hours before the requested inspection to schedule the pre-construction meeting. Potomac questions about that drainage step go to DPS (311 number ends in 0311).';
const ROUND13_GREAT_FALLS_OCCUPANCY =
  'When occupancy approval applies to a Great Falls addition, Fairfax County calls that document a Residential Use Permit. It is issued for a residential unit after all permits have final inspections and the conditions are met. Fairfax County does not say every addition receives one. That step is scheduled with the inspector by email to LDSBuildingInspections@fairfaxcounty.gov (counter number ends in 0801).';
const ROUND13_MCLEAN_SITE =
  'Before a McLean addition is filed, the county plan-ahead list calls out floodplains and Resource Protection Areas as conditions that can change the review. Check this parcel for both before the PLUS application is started. Land Development Services remains the building office when the parcel is in Fairfax County (counter number ends in 0801).';

export const CONTENT: Partial<Record<`${FeaturedServiceSlug}-${ComboCitySlug}`, ComboContent>> = {
  // ── ROOFING ──────────────────────────────────────────────────────────────

  'roofing-martinsburg-wv': {
    metaTitle: 'Roof Replacement Cost in Martinsburg, WV | Real Elite',
    relatedGuideSlugs: [
      'roof-replacement-cost-eastern-panhandle-2026',
      'storm-damage-roof-repair-insurance-eastern-panhandle-2026',
    ],
    faqs: [
      {
        question: 'How much does a new roof cost in Martinsburg, WV?',
        answer:
          'Our published Eastern Panhandle figure for a full replacement is roughly $9,000 to $22,000. Roof area, pitch, how many old layers come off, the material, and any rotted decking uncovered at tear-off decide where a Martinsburg house falls. Each of those is its own line on the written estimate.',
      },
      {
        question: 'Are roof estimates in Martinsburg free?',
        answer:
          'Yes. The first site visit is free, and what you receive afterward is written and itemized. The instant roof quote on this site gives a ballpark before anyone climbs a ladder.',
      },
      {
        question: 'Can a storm-damaged Martinsburg roof be repaired instead of replaced?',
        answer:
          'Sometimes. We look at the roof and photograph the damage first, then tell you plainly whether a repair will hold or the roof is at the end of its life.',
      },
    ],
    metaDescription:
      'What a roof replacement really costs in Martinsburg, WV — the $9,000 to $22,000 range, what moves the number, and a free written estimate for your project.',
    paragraphs: [
      "Martinsburg sits in the Eastern Panhandle along the I-81 corridor, where roofs take a beating from both directions: humid summers with fast-moving thunderstorms and hail, then a winter of freeze-thaw cycles that work water under shingles and into flashing. Most roofs here reach the end of their service life somewhere between year eighteen and year twenty-five, and the first sign is rarely a leak — it is granule loss in the gutters, curling at the edges, or a stain on an upstairs ceiling after a hard rain.",
      "A roof replacement in the Eastern Panhandle typically runs about $9,000 to $22,000. Where your roof lands in that range comes down to four things: square footage and pitch, how many old layers have to come off, whether you choose architectural shingles or standing seam metal, and whether rotted decking turns up once the old roof is stripped. We put all four in writing before the job starts, and we will tell you what the decking allowance is rather than discovering it on invoice day.",
      "We work across Berkeley County — the older homes around downtown and Queen Street, where steeper pitches and original framing need a careful hand, and the newer subdivisions out toward Spring Mills, Hedgesville and the Route 11 corridor, where full replacements move quickly. Family-run by brothers Jose and Miguel. Miguel is a U.S. military veteran and Purple Heart recipient. Real Elite Contracting serves West Virginia, Virginia, Maryland and Pennsylvania. Discuss site supervision, communication, and cleanup arrangements during the estimate.",
      "If a storm came through, do not wait on the insurance company to tell you what happened. We will inspect the roof, document the damage properly, and deal with the adjuster directly. If the roof can be repaired rather than replaced, we will say so — an honest repair keeps you as a customer longer than a replacement you did not need.",
    ],
  },

  'roofing-charles-town-wv': {
    metaTitle: 'Roof Replacement Cost in Charles Town, WV | Real Elite',
    relatedGuideSlugs: [
      'roof-replacement-cost-eastern-panhandle-2026',
      'storm-damage-roof-repair-insurance-eastern-panhandle-2026',
    ],
    faqs: [
      {
        question: 'What does a roof replacement cost in Charles Town, WV?',
        answer:
          'Budget inside the $9,000 to $22,000 band our Eastern Panhandle roofing guide publishes. Dormers, a steep pitch, extra tear-off layers, and decking repairs are what push a Charles Town roof toward the top of it.',
      },
      {
        question: 'Is a roofing estimate in Charles Town free?',
        answer:
          'Yes. The visit costs nothing, and the price arrives as line items on paper instead of one figure quoted by phone.',
      },
      {
        question: 'Do you repair roofs in Charles Town, or only replace them?',
        answer:
          'Both. After a storm we inspect the roof, take photos of what we find, and say whether the job is a repair or a replacement.',
      },
    ],
    metaDescription:
      'Roof replacement in Charles Town, WV — the real $9,000 to $22,000 range, storm and insurance claims, and a free written estimate for your project.',
    paragraphs: [
      "Charles Town and the surrounding Jefferson County communities sit at the eastern edge of the Panhandle, close enough to the Blue Ridge to catch the weather that rolls over it. Summer storms arrive fast and hard, winter brings ice and the freeze-thaw cycle that opens seams around chimneys and valleys, and the shade from mature trees keeps north-facing slopes damp long enough to grow moss and algae. All of it shortens the life of a roof that looked fine three years ago.",
      "Expect a roof replacement here to fall in the $9,000 to $22,000 range. Size and pitch set the baseline; tear-off of multiple old layers, the material tier you pick, and any decking that has to be replaced move it from there. You get that broken out as line items on a written estimate, not a single number over the phone. Any contractor who will not itemize is hiding where the money goes.",
      "The historic streets around Washington and George have homes with steep pitches, dormers, slate, and detailing that does not forgive a rushed install, and Jefferson County's historic review adds a step that is easy to get wrong. Out toward Ranson, Route 9 and the Route 340 corridor, the newer subdivisions are straightforward architectural shingle replacements we can turn around fast. We handle permitting for both, and we know which one you are.",
      "Storm damage is where most Charles Town homeowners meet us. We will get out to look, photograph what we find for the claim, and give you a straight read on whether you are looking at a repair or a replacement. Review the proposed scope and warranty terms before signing. Discuss site supervision, communication, and cleanup arrangements during the estimate.",
    ],
  },

  'roofing-winchester-va': {
    paragraphs: [
      "Winchester's location at the northern gateway to Virginia's Shenandoah Valley means your roof faces some of the most demanding weather in the region. Hot, humid summers bring afternoon thunderstorms, while winters deliver freezing rain, ice dams, and heavy snowfall that stress aging roofing systems. For homeowners in Winchester, VA, a quality roof isn't just curb appeal — it's essential protection for one of your biggest investments.",
      "Real Elite Contracting provides professional roofing services across Winchester and the surrounding Frederick County communities. Whether you're dealing with wind damage from a Shenandoah Valley storm, worn shingles in the Shawnee District, or you need a proactive replacement along Senseny Road, our experienced crews deliver clean, durable results every time. We work with premium architectural shingles from GAF and Owens Corning, backed by manufacturer warranties that protect your home for decades.",
      "Winchester's mix of historic and newer homes creates unique roofing challenges. The Victorian and Federal-style homes in Old Town Winchester often feature steep pitches, dormers, and intricate valleys that demand precision craftsmanship. We're experienced working on complex historic rooflines while maintaining the character that defines these neighborhoods. For newer suburban developments along Route 7, Route 522, and the Millwood corridor, we offer efficient full replacements with fast turnaround times.",
      "We handle the entire process — from initial inspection and detailed estimate to final cleanup and permit coordination. When storm damage is involved, we work directly with your insurance company to simplify the claims process. Our goal is a stress-free experience that leaves you with a beautiful, long-lasting roof.",
    ],
  },

  'roofing-frederick-md': {
    paragraphs: [
      "Frederick, Maryland sits along the I-70 corridor in a region known for unpredictable Mid-Atlantic weather — nor'easters, summer thunderstorms, and ice storms that push roofing systems to their limits. As Frederick County's largest city and one of the fastest-growing markets in Maryland, homeowners here need a roofing contractor who understands both historic preservation and modern construction standards.",
      "Real Elite Contracting serves Frederick homeowners from the historic downtown district along Market Street all the way out to the newer developments in Urbana and Jefferson. Our roofing teams are skilled at replacing and repairing roofs on the 19th and early 20th century homes that line Carroll Creek's revitalized corridor, where preserving architectural character matters as much as performance.",
      "For Frederick's rapidly growing suburban neighborhoods — including Ballenger Creek, New Market, and communities along Buckeystown Pike — we specialize in high-efficiency full replacements using premium architectural shingles. We're familiar with Frederick County permitting and work to keep your project on schedule. Storm damage repairs, emergency tarping, and complete insurance-supported replacements are all within our scope.",
      "Review the proposed scope and warranty terms before signing.",
    ],
  },

  'roofing-leesburg-va': {
    paragraphs: [
      "Real Elite Contracting replaces and repairs roofs for Leesburg homeowners. A Leesburg mailing address is not Town limits — Lansdowne and River Creek often sit in unincorporated Loudoun. We check the parcel before we file. We install architectural shingles and standing-seam metal when the job calls for them.",
      "Inside Town, exterior work that also needs a Loudoun County building permit starts with Town zoning through eTRAKiT. The county issues the building permit after that. If the parcel is in the H-1 Old and Historic District, a roof replacement or material change needs a Certificate of Appropriateness. Outside Town, county building and zoning run through LandMARC. We put the current Town and county fees in the written estimate instead of guessing them here.",
      "A county permit is not HOA approval. We submit both tracks in parallel when the lot has an association. For One Loudoun and Lansdowne we use the current packet.",
      "What you get is the paperwork product: Town or county path, whether a COA is in play, and an honest read on repair versus replacement from on-roof photos. Manufacturer warranties are registered when the product qualifies.",
    ],
  },

  'roofing-ashburn-va': {
    paragraphs: [
      "Real Elite Contracting replaces and repairs roofs for Ashburn homeowners. Ashburn is unincorporated Loudoun County — building and zoning run through LandMARC, not a town office. We work Brambleton, Broadlands, Ashburn Farm, and One Loudoun when the parcel sits in those associations.",
      "A county permit is not HOA approval. In Brambleton, official design review covers essentially all exterior changes, including color and material, and removals. In South Riding, staff can rubber-stamp a short list that includes roof replacement; a county permit still does not substitute for Architectural Standards approval. For One Loudoun and Ashburn Farm we submit the current packet.",
      "We photograph the roof, tell you whether repair or replacement is the honest call, and put published county fees and the association's current review window in the written estimate. We do not promise a one-day replacement as a rule — weather, material lead time, and HOA approval set the calendar.",
      "Debris comes off the site and we magnet-sweep the yard. Manufacturer warranties are registered when the product qualifies.",
    ],
  },

  'roofing-loudoun-county-va': {
    paragraphs: [
      "Real Elite Contracting replaces and repairs roofs across Loudoun County. We work the western corridor first — Purcellville, Round Hill, Lovettsville, western Leesburg, selected Middleburg — then the master-planned communities when the parcel is there. We install architectural shingles and standing-seam metal when the job calls for them. Project scope is discussed at the estimate.",
      "Leesburg, Purcellville, and Middleburg issue town zoning first; the county still issues the building permit. Everywhere else, building and zoning run through LandMARC. Historic-district exteriors in Old Town Leesburg or Middleburg need a Certificate of Appropriateness on top of that.",
      "A county permit is not HOA approval. Brambleton reviews essentially all exterior changes, including color. South Riding can rubber-stamp roof replacement on a short staff list — a new deck is not on that list, and a county permit still is not HOA approval.",
      "Review the proposed scope and warranty terms before signing.",
    ],
  },

  // ── DECKS ──────────────────────────────────────────────────────────────

  /**
   * Home-turf decks. "composite decking martinsburg" (29 impressions, position
   * 26.4) and "decking martinsburg" (12, position 33) currently land on the
   * generic /services/decks hub, which names no town. The per-square-foot
   * figures here are the ones the deck-cost guide already publishes for the
   * Eastern Panhandle, so the site does not contradict itself.
   */
  'decks-martinsburg-wv': {
    metaTitle: 'Deck Builders Martinsburg WV | Real Elite Contracting',
    h1: 'Deck Builders Martinsburg WV',
    includeLocalBusiness: true,
    faqs: [
      {
        question: 'How much does a deck cost in Martinsburg, WV?',
        answer:
          'Our deck-cost guide lists pressure-treated pine at about $15 to $25 per square foot installed and composite at about $30 to $55. Height, stairs, railing, and overall size set the total for a particular yard.',
      },
      {
        question: 'Do I need a permit for a deck in Berkeley County?',
        answer:
          'Usually. A deck attached to the house, one standing more than 30 inches off the ground, or one set on permanent footings generally needs a county building permit. A parcel inside Martinsburg city limits may be reviewed by the city instead.',
      },
      {
        question: 'Is composite decking worth it over pressure-treated in Martinsburg?',
        answer:
          'That comes down to upkeep. Pine is cheaper on day one but tends to want sanding and stain within its first few years in this climate. Composite costs more at the start and skips that chore.',
      },
    ],
    metaDescription:
      'Deck builders Martinsburg WV. Composite about $30 to $55 per square foot; pressure-treated about $15 to $25. Berkeley County permit note below.',
    relatedGuideSlugs: [
      'deck-cost-per-square-foot-eastern-panhandle-2026',
      'deck-permits-berkeley-jefferson-county-wv-2026',
    ],
    notes: [
      {
        heading: 'Berkeley County permits',
        body: 'Berkeley County generally requires a building permit for an attached deck, a deck more than 30 inches above grade, or a deck on permanent footings. Inside Martinsburg city limits the city may run its own review. A Martinsburg mailing address is not the same as city limits. Permit fees vary by project, so we confirm yours when we check the parcel. Check the county portal, and the deck permit guide linked below, for the current process.',
        href: 'https://onestop.berkeleywv.org',
        linkLabel: 'Berkeley County OneStop permitting',
      },
    ],
    paragraphs: [
      'People searching for deck builders Martinsburg WV are usually replacing a deck that has already lived through several winters. Martinsburg decks take the full Eastern Panhandle year: humid summers with fast thunderstorms, then a winter of freeze and thaw that works water into fasteners and board ends. Pressure-treated pine here often needs sanding and staining by about year three. Many Berkeley County homeowners replacing a fifteen-year-old deck do not replace it in kind.',
      'Installed cost in this market is the Eastern Panhandle range the deck-cost guide already publishes: about $15 to $25 per square foot for pressure-treated pine and $30 to $55 per square foot for composite such as Trex or TimberTech. On a typical 400 square foot deck that is a real spread. Composite costs more up front and skips the annual maintenance weekend. It holds color on the west-facing exposures common out toward Spring Mills, and it does not splinter where children are barefoot.',
      'We build across Berkeley County. Older homes near downtown and Queen Street need a careful look at grade and existing framing before anything is designed. Newer subdivisions toward Spring Mills, Hedgesville, and the Route 11 corridor are often a straightforward replacement. Footings go below the frost line. In this part of West Virginia that is not a detail to eyeball.',
      'You get a written, itemized estimate before anything is torn out. Framing, decking, railing, footings, and any structural work are separate lines. Family-run by brothers Jose and Miguel. Miguel is a U.S. military veteran and Purple Heart recipient. WV Contractor License WV062432. Serving West Virginia, Virginia, Maryland and Pennsylvania.',
    ],
  },

  /**
   * Charles Town decks. Same published Eastern Panhandle per-square-foot
   * figures as Martinsburg (deck-cost guide). The permit path is not the
   * same: city limits file with Charles Town, a Charles Town mailing address
   * outside the city files with Jefferson County.
   */
  'decks-charles-town-wv': {
    metaTitle: 'Composite Decks in Charles Town, WV | Real Elite',
    metaDescription:
      'Composite decks in Charles Town run about $30 to $55 a square foot. City permits inside limits; Jefferson County outside.',
    relatedGuideSlugs: [
      'deck-permits-berkeley-jefferson-county-wv-2026',
      'deck-cost-per-square-foot-eastern-panhandle-2026',
    ],
    paragraphs: [
      "A Charles Town deck is decided at the house. An older lot can be tight, shaded, and graded toward a stone or block foundation, and that is something we measure before we design. A later house may still have the original pressure-treated builder deck. We look at the framing, the ledger, and the boards and say whether a replacement is the job.",
      "Installed cost is the Eastern Panhandle range the deck-cost guide already publishes: about $15 to $25 per square foot for pressure-treated pine and $30 to $55 per square foot for composite such as Trex or TimberTech. A Charles Town mailing address is not city limits. Inside the city, the Building Inspection office at City Hall, 101 E. Washington Street, lists decks and porches as work that needs a building permit. Apply in person or through MGO. The Department of Community Development answers at 304-724-3248.",
      "Outside city limits, that mailing address is Jefferson County. The Office of Building Permits and Inspections is at 116 East Washington Street, Suite 100 (304-725-2998, permits@jeffersoncountywv.org). County applications go through MGO Connect. The published deck-permit guide treats an attached deck, a walking surface more than 30 inches above grade, or permanent footings as a permit in both Berkeley and Jefferson counties. We check the parcel before we file. City fees vary, so we confirm the fee for your address before filing.",
      "Footings go below the frost line. The written estimate itemizes framing, decking, railing, and footings. WV Contractor License WV062432.",
    ],
  },

  'decks-winchester-va': {
    paragraphs: [
      "Real Elite Contracting builds decks and outdoor living for Winchester homeowners — composite builds, railing and lighting, and the next step when you want a roof or screen. A Winchester mailing address is not automatically City limits: parcels along Route 7, Senseny Road, and the county line often sit in Frederick County, Virginia. We check the parcel before we file. We install Trex, TimberTech, and AZEK when the job calls for them; we do not advertise a manufacturer Pro or Platinum badge we do not hold.",
      "Inside the City, building permits run through City of Winchester Zoning and Inspections on the City permit portal. The 2021 Virginia Uniform Statewide Building Code is what the City reviews against. Outside City limits, Frederick County, Virginia issues the building permit. The City points applicants to the municipal fee schedule, and we put the current amount in the written estimate.",
      "What you file with the application is the paperwork product: a site plan with setbacks, framing and footing details, and ledger, railing, and stair notes. If the parcel is in Old Town, we check whether historic-district design review applies before we lock materials. HOA review, when the lot has one, is a separate track from the City or county building permit.",
      "We install to the approved plans and the Virginia Residential Code, and document each inspection.",
    ],
  },

  'decks-frederick-md': {
    paragraphs: [
      "Real Elite Contracting builds decks and outdoor living for Frederick County homeowners — composite builds, railing and lighting, and the next step when you want a roof or screen. The City of Frederick and the Town of Mt. Airy issue their own building permits. Everywhere else in the county, building permits and zoning certificates run through Frederick County Permits and Inspections on the County application portal. We check the parcel before we file. We install Trex, TimberTech, and AZEK when the job calls for them; we do not advertise a manufacturer Pro or Platinum badge we do not hold.",
      "The County's published deck-and-porch process treats three designs as different jobs: an open deck has no covering; a covered porch adds a roof; a screened porch adds a roof and screened walls. A site plan or plot plan with setbacks is required on every application. A permit is required when a deck or porch is replaced, even in the same location, and when railings or structural members are replaced. After staff marks the application complete, review agencies have a published one-week due date from assignment.",
      "We put the current County fee-schedule line items in the written estimate instead of guessing them here — the County publishes separate building, zoning-review, filing, and automation fees, and incorporated towns drop the zoning-review fee. Historic-district or municipal design review, when it applies, is a separate track from the building permit.",
      "What you get is the paperwork product: we tell you whether you are in the City, Mt. Airy, or the County, which path the design is on (open deck vs covered vs screened), and we file the portal set. We install to the approved plans and document each inspection.",
    ],
  },

  'decks-leesburg-va': {
    metaTitle: 'Composite Deck Builder in Leesburg, VA | Real Elite',
    faqs: [
      {
        question: 'Who permits a deck in Leesburg, VA?',
        answer:
          'Inside Town limits, the Town of Leesburg approves zoning first and Loudoun County issues the building permit afterward. A Leesburg mailing address outside the Town skips the Town step and files with the county alone.',
      },
      {
        question: 'Does a deck in the Leesburg historic district need extra approval?',
        answer:
          'Yes. In the H-1 Old and Historic District a new deck needs a Certificate of Appropriateness before construction. A National Register listing by itself does not trigger that; the Town overlay does.',
      },
      {
        question: 'How do I start a deck estimate in Leesburg?',
        answer:
          'Book the free site visit. We check whether the lot is in Town or county, measure the yard, and send a written estimate that names the permit route.',
      },
    ],
    metaDescription:
      'Composite decks and outdoor living in Leesburg — Lansdowne, Cascades and Countryside. TimberTech, Azek and Trex, with HOA approvals handled.',
    paragraphs: [
      "Real Elite Contracting builds decks and outdoor living for Leesburg homeowners — composite builds, railing and lighting, and the next step when you want a roof or screen. We work the Town and western Leesburg first because that is the practical truck path from Martinsburg. A Leesburg mailing address is not the same as Town of Leesburg limits: Lansdowne and River Creek often carry a Leesburg address and sit in unincorporated Loudoun. We check the parcel before we file. We install Trex, TimberTech, and AZEK when the job calls for them; we do not advertise a manufacturer Pro or Platinum badge we do not hold.",
      "Inside Town limits the order is fixed. The Town of Leesburg issues the zoning permit first through eTRAKiT — decks, balconies, and exterior stairs need Town zoning (typically without engineering review). Loudoun County issues the building permit after that; the county will not release a building permit until the Town zoning permit is approved. Typical Deck Detail still applies to the county building set when the design qualifies: single-level, attached, residential, joist overhangs of 2 feet or less, and no roof, screen, hot tub, gazebo, or detached structure. Published county fees inside an incorporated town are $100 for Typical under 1,000 sq ft (building permit only) and $230 for full plans under 1,000 sq ft (building plus plan review). Outside Town limits those same county paths are $265 and $395 because they include county zoning. Town zoning has its own fee — we put the current Town amount in the written estimate instead of guessing it here. County inspections still apply: footing before concrete, framing before decking, final. Framing and final may combine when framing is at least 42 inches above grade.",
      "If the parcel is in the H-1 Old and Historic District, every exterior construction project — including a new deck — needs a Certificate of Appropriateness. Some COAs are staff-approved; others go to the Board of Architectural Review. A National Register listing is honorary and is not the same as the Town H-1 overlay. Gateway District rules are lighter on single-family detached houses. Any HOA review is a separate track from Town zoning and the county building permit. We submit what applies in parallel so the layers do not stack.",
      "What you get is the paperwork product: we tell you whether you are in Town or unincorporated county, which county path the design is on (Typical vs full plans), and whether a COA is in play. We prepare the Town eTRAKiT zoning set (plat to engineer's scale, owner consent) and the county LandMARC building set. We install to the Virginia Uniform Statewide Building Code and the approved Typical Detail or stamped plans, and document each inspection.",
    ],
  },

  /**
   * Brambleton gets its own page rather than more Ashburn copy because it
   * carries its own named demand: "composite deck builder in brambleton va"
   * (pos 11.1), "pvc decking brambleton va" (9.2), "deck installation
   * brambleton va" (10.6) and four more, ~172 impressions, every one of them
   * currently served by /services/decks/ashburn-va.
   *
   * To keep the two from competing, this page is about Brambleton's HOA design
   * review and its small, closely-spaced lots, while the Ashburn page's snippet
   * (below) is retargeted at Ashburn's own communities. The bodies overlap only
   * where a homeowner would genuinely expect them to.
   */
  'decks-brambleton-va': {
    metaTitle: 'Composite Deck Builder in Brambleton, VA | Real Elite',
    metaDescription:
      'Custom composite and PVC decks in Brambleton — Trex, TimberTech and Azek, built to Loudoun County code. We carry the HOA design review from drawing to approval.',
    paragraphs: [
      "Brambleton was built dense and built quickly, and that shapes every deck we put in here. Lots are close together, sight lines to neighbours are short, and the grade behind a townhome or single-family often drops away faster than owners expect. A deck in Brambleton has to earn its space: the right height to sit level with the kitchen door, the right railing to keep the yard feeling open rather than fenced in, and a footprint that leaves usable ground underneath instead of a dead shaded strip.",
      "Nearly every project in Brambleton passes through the community's architectural review before a single post goes in. We prepare the submission the way the committee expects to receive it — dimensioned plan, elevation, material and colour selections, and the finished-height detail that causes most of the rejections we see on plans homeowners drew themselves. The Loudoun County permit runs in parallel. You are not chasing either one; that is our job, and it is the part that usually decides whether you are entertaining on the deck in June or in September.",
      "Composite and PVC are the right call on these lots and it is not close. Trex, TimberTech and Azek hold their colour through the full-sun western exposures common in Brambleton, they do not splinter where children are barefoot, and they skip the annual sanding and staining that pressure-treated boards demand by year three. We will walk you through the boards in daylight rather than off a chip, because the greys and the warm browns read very differently against Brambleton's brick and siding palettes than they do in a showroom.",
      "Most Brambleton decks we build are doing more than one job: a dining zone that clears the door swing, a lounge corner that catches evening light, lighting worked into the posts and risers so the space survives past dusk, and often a pergola or roof over part of it for the July afternoons. Discuss site supervision, communication, and cleanup arrangements during the estimate.",
    ],
  },

  'decks-ashburn-va': {
    // Snippet retargeted to Ashburn's own communities now that Brambleton has
    // a dedicated page. The body still mentions Brambleton in passing, which is
    // natural for a neighbouring community and not worth rewriting.
    metaTitle: 'Custom Deck Builder in Ashburn, VA | Real Elite',
    faqs: [
      {
        question: 'Do I need a permit to build a deck in Ashburn, VA?',
        answer:
          'Yes. Ashburn is unincorporated Loudoun County, so a deck takes a county building permit plus a county zoning permit, both filed through LandMARC.',
      },
      {
        question: 'What is the Loudoun County Typical Deck Detail?',
        answer:
          'It is the quicker county review route for a simple deck: one level, attached to the house, with no roof, screen, hot tub, or gazebo. On that route the county lists a $265 combined building and zoning fee for a deck under 1,000 square feet.',
      },
      {
        question: 'Does a county deck permit cover my Ashburn HOA?',
        answer:
          'No. Loudoun County does not enforce covenants, so Broadlands, Ashburn Farm, One Loudoun, and similar associations review the design on their own schedule. We file the association packet alongside the county application.',
      },
    ],
    metaDescription:
      'Composite decks in Ashburn — One Loudoun, Broadlands and Ashburn Farm. Trex, TimberTech and Azek, with HOA and Loudoun permits handled.',
    paragraphs: [
      "Real Elite Contracting builds decks and outdoor living for Ashburn homeowners — composite builds, railing and lighting, and the next step when you want a roof or screen. Ashburn is unincorporated Loudoun County, not a town: there is no separate municipal zoning office. County building and zoning run through LandMARC. We work Brambleton, Broadlands, Ashburn Farm, and One Loudoun when the parcel sits in those associations. We install Trex, TimberTech, and AZEK when the job calls for them; we do not advertise a manufacturer Pro or Platinum badge we do not hold.",
      "Every Ashburn deck needs a Loudoun County building permit and a county zoning permit. Typical Deck Detail is the fast path: single-level, attached, residential, joist overhangs of 2 feet or less, and no roof, screen, hot tub, gazebo, or detached structure. Published county fee on that path is $265 (building plus zoning) under 1,000 sq ft. A roofed patio, screened porch, or three-season room drops out of Typical and needs full structural plans: $395 under 1,000 sq ft. Those numbers are from Loudoun Building and Development — not a contractor guess. County inspections: footing before concrete, framing before decking, final. Framing and final may combine when framing is at least 42 inches above grade. Published minimum footing depth is 24 inches on solid soil.",
      "A county permit is not HOA approval. The county does not enforce covenants. We submit both tracks in parallel so they do not stack. In Brambleton, official design review covers essentially all exterior changes, permanent or temporary; the Covenants Committee typically meets the second Monday, applications are due 9:00 AM Friday ten days prior (holiday weeks shift — we use the published calendar), and decision letters usually follow 5–7 business days after the meeting. In Broadlands, Declaration 7.5 requires prior written consent for any exterior addition; decks are a listed Modifications Subcommittee project. Applications are due at noon Wednesday, one week before the meeting; March–October the subcommittee meets the first and third Wednesdays at 7:00 PM, November–February the third Wednesday; result letters are normally emailed within a week of the meeting. For One Loudoun and Ashburn Farm we submit the current association packet.",
      "What you get is the paperwork product: we tell you which county path the design is on (Typical vs full plans), which association reviews the lot, and we prepare the LandMARC set plus the ARC packet. We install to the Virginia Uniform Statewide Building Code and the approved Typical Detail or stamped plans, and document each inspection.",
    ],
  },

  'decks-loudoun-county-va': {
    // The body already publishes the $25k-$75k+ range this market works in, so
    // the snippet leads with it. A homeowner pricing an outdoor-living buildout
    // self-qualifies before the click, which is the point on a consultation CTA.
    metaTitle: 'Outdoor Living & Deck Builder — Loudoun County, VA',
    metaDescription:
      'Composite decks, outdoor kitchens and pergolas in Loudoun County. Most projects run $25,000 to $75,000+, built to county code.',
    paragraphs: [
      "Real Elite Contracting builds decks and outdoor living for Loudoun County homeowners — composite builds, railing and lighting, and the next step up when you want a roof or screen. We work the western corridor first (Purcellville, Round Hill, Lovettsville, western Leesburg, selected Middleburg) because that is the practical truck path from Martinsburg. We install Trex, TimberTech, and AZEK when the job calls for them; we do not advertise a manufacturer Pro or Platinum badge we do not hold.",
      "Every Loudoun County deck needs a building permit and a zoning permit. The county's Typical Deck Detail is the fast path: it applies only to a single-level, residential, attached deck with no roof, no screen, no hot tub, no gazebo, and no detached structure. On that path the published county fee is $265, building review is 2 days, and zoning review is 2 days (intake completeness is 2–5 business days). A roofed patio, screened porch, or three-season room drops out of Typical and needs full structural plans: $395, 15-day building review, and 10-day zoning review. Those numbers are from Loudoun Building and Development — not a contractor guess. Leesburg, Purcellville, and Middleburg permit separately from the county. Published minimum footing depth is 24 inches on solid soil.",
      "A county permit is not HOA approval. The county does not enforce covenants. We submit both tracks in parallel so they do not stack. For Brambleton, official design review covers essentially all exterior changes; the Covenants Committee typically meets the second Monday of the month, with applications due 9:00 AM Friday ten days prior. For South Riding, written Architectural Standards approval is required before exterior work; a county permit does not substitute, and staff can rubber-stamp only a short list (roof and window replacement are on that list — a new deck is not).",
      "What you get from us is the paperwork product, not a slogan: we tell you which path your design is on (Typical vs full plans), prepare the county set and the ARC packet, and put the real review days into the written estimate. Pier inspections happen before concrete; framing inspections happen before decking. Review the proposed scope and warranty terms before signing.",
    ],
  },

  'decks-middleburg-va': {
    paragraphs: [
      "Real Elite Contracting builds decks and outdoor living for selected Middleburg homeowners — composite builds, railing and lighting, and the next step when you want a roof or screen. A Middleburg mailing address is not automatically Town limits: parcels along Atoka, Foxcroft, and Goose Creek are often unincorporated Loudoun. We check the parcel before we file. We install Trex, TimberTech, and AZEK when the job calls for them; we do not advertise a manufacturer Pro or Platinum badge we do not hold.",
      "Inside Town limits the order is fixed. The Town of Middleburg issues a Zoning Location Permit first — required for a deck, shed, fence, detached garage, or any work that also needs a Loudoun County building permit. The county issues the building permit after that. Typical Deck Detail still applies to the county building set when the design qualifies; published county fees inside an incorporated town are $100 for Typical under 1,000 sq ft (building permit only) and $230 for full plans under 1,000 sq ft. Outside Town those same county paths are $265 and $395 because they include county zoning. Town zoning has its own fee — we put the current Town amount in the written estimate.",
      "If the parcel is in the Middleburg Historic District, exterior work — including a new deck — needs a Certificate of Appropriateness from the Historic District Review Committee. Complete applications are due 14 days before the meeting. A county permit is not a COA, and a COA is not a building permit. We submit what applies in parallel so the layers do not stack.",
      "What you get is the paperwork product: Town or unincorporated county, Typical vs full plans, and whether HDRC review is in play. We prepare the Town zoning set and the county LandMARC building set. We install to the Virginia Uniform Statewide Building Code and the approved Typical Detail or stamped plans, and document each inspection.",
    ],
  },

  // ── REMODELING ────────────────────────────────────────────────────────────

  'remodeling-winchester-va': {
    paragraphs: [
      "Winchester, Virginia's real estate market has been growing steadily, driven by its historic charm, Shenandoah Valley setting, and proximity to Northern Virginia. Whether you own a 19th-century Victorian in Old Town or a 1980s colonial on the outskirts, home remodeling is one of the smartest investments you can make. Real Elite Contracting delivers full-service interior and exterior remodeling across Winchester and Frederick County.",
      "From kitchen and bathroom renovations to full home makeovers, Real Elite handles every phase of your Winchester remodeling project with care and expertise. Our crews are experienced with the unique construction methods found in older Winchester homes — plaster walls, older electrical systems, and load-bearing configurations that require careful planning. We update homes to modern standards while preserving the historic character that makes Winchester properties so desirable.",
      "Winchester's growing real estate market means thoughtful remodeling pays dividends. Kitchen remodels, primary bathroom upgrades, and main floor conversions are consistently among the highest-ROI projects in the Winchester metro area. Real Elite helps homeowners prioritize updates that improve daily living and maximize resale value — with design guidance, material selection help, and transparent pricing from the first conversation.",
      "We serve all of Winchester's neighborhoods — from the historic Shawnee District and Old Town to the growing communities along Route 7 and Senseny Road. Whether you're preparing your home for sale, updating after a purchase, or simply improving your quality of life, Real Elite is Winchester's trusted remodeling contractor.",
    ],
  },

  'remodeling-frederick-md': {
    paragraphs: [
      "Frederick, Maryland's blend of historic character and rapid suburban growth makes it one of the most exciting remodeling markets in the Mid-Atlantic. Downtown Frederick's revitalization along Market Street and Carroll Creek has inspired homeowners throughout the county to invest in their properties — from gut-renovating century-old rowhouses near the historic district to modernizing 1990s colonials in Ballenger Creek and Urbana.",
      "Real Elite Contracting brings full-service remodeling to Frederick homeowners, handling everything from kitchen and bathroom renovations to basement finishing, main-floor open concepts, and exterior facelifts. Our team is experienced with the construction challenges unique to Frederick County — older home foundations, plaster walls, and older plumbing systems — and we have the expertise to modernize your home while respecting its structure.",
      "Frederick's growing community of young professionals and families has driven demand for modern open-concept layouts, chef's kitchens, and spa-style bathrooms. Real Elite designs and builds spaces that match today's lifestyle expectations while staying within realistic budgets. We offer transparent pricing with detailed scopes of work so you always know exactly what you're getting.",
      "From the historic district out to the newest subdivisions along I-70, Real Elite serves Frederick County homeowners with the same commitment to quality and communication. We handle all Frederick County permits and inspections, keep your project on schedule, and leave your home cleaner than we found it.",
    ],
  },

  'remodeling-leesburg-va': {
    paragraphs: [
      "Real Elite Contracting remodels Leesburg homes — kitchens, baths, additions, and whole-home work. A Leesburg mailing address is not Town limits. We check the parcel before we file.",
      "Pure interior cosmetic work (paint, cabinet fronts in place, tile-on-tile in an unchanged footprint) usually skips both Town zoning and HOA review. Anything that relocates plumbing or electrical, opens a wall, or changes the exterior needs Loudoun County permits. Inside Town, that county building permit waits on Town zoning. H-1 Old and Historic District exteriors also need a Certificate of Appropriateness.",
      "A county permit is not HOA approval. We submit what applies in parallel so the layers do not stack.",
      "Written scope, line-item estimate, inspections documented.",
    ],
  },

  'remodeling-ashburn-va': {
    paragraphs: [
      "Real Elite Contracting remodels Ashburn homes — kitchens, baths, finished lower levels, and whole-home work. Ashburn is unincorporated Loudoun County. Building and zoning run through LandMARC.",
      "Interior work that relocates plumbing or electrical, or that opens a load-bearing wall, needs county permits and, when the wall is structural, stamped drawings. Purely cosmetic interior work usually skips HOA review. Exterior changes (windows, siding, additions, decks) need the association packet in parallel with the county set. Brambleton reviews essentially all exterior changes.",
      "The written estimate is the number.",
      "Inspections documented. The written estimate is the number.",
    ],
  },

  'remodeling-loudoun-county-va': {
    paragraphs: [
      "Real Elite Contracting remodels Loudoun County homes — kitchens, baths, additions, and whole-home work — and we lead the western corridor first. Leesburg, Purcellville, and Middleburg issue town zoning before the county building permit. Everywhere else, LandMARC handles building and zoning.",
      "A county permit is not HOA approval. Exterior scopes run both tracks in parallel. Historic-district exteriors in Old Town Leesburg or Middleburg add a Certificate of Appropriateness. Load-bearing changes need stamped structural drawings before the county will issue.",
      "Line items go in the written estimate.",
      "Discuss communication and the inspection sequence.",
    ],
  },

  // ── SIDING ────────────────────────────────────────────────────────────────

  'siding-winchester-va': {
    paragraphs: [
      "Winchester, Virginia's homes face a demanding exterior environment — hot, humid summers, winter ice storms, and the occasional Shenandoah Valley windstorm that tests every material on your home's exterior. Quality siding isn't just cosmetic; it's the primary moisture and weather barrier protecting your home's structure. Real Elite Contracting provides expert siding installation and replacement for Winchester homeowners who want protection and curb appeal that lasts.",
      "We install vinyl siding, fiber cement siding (James Hardie), and engineered wood products across Winchester and Frederick County. Vinyl siding is the most popular choice for Winchester's suburban and rural homes — it's low-maintenance, highly durable, and available in dozens of profiles and colors. Fiber cement is the premium option for homes near historic districts and upscale neighborhoods, offering the authentic texture of wood without the rot and maintenance headaches.",
      "Old Town Winchester's older homes often feature wood lap siding, cedar shingles, or stucco that has reached the end of its service life. We help homeowners in the Shawnee District, the historic corridor along Amherst and Cork Streets, and the Route 7 growth areas transition to modern siding systems that dramatically improve energy efficiency, moisture protection, and curb appeal.",
      "Beyond aesthetics, new siding significantly improves your home's insulation performance. We install foam-backed siding and house wrap systems that reduce heating and cooling costs — a meaningful benefit given the Shenandoah Valley's temperature extremes. New siding transforms your home's look and performance in a single project.",
    ],
  },

  'siding-frederick-md': {
    paragraphs: [
      "Frederick, Maryland's blend of historic rowhouses, established suburban neighborhoods, and new construction creates a wide range of siding needs across the county. From fiber cement replacements on 100-year-old downtown homes to vinyl upgrades on 1990s colonials in Ballenger Creek, Real Elite Contracting serves the full spectrum of Frederick's siding market with professional installation and honest assessments.",
      "Maryland's humid continental climate — with wet springs, hot summers, and cold winters — puts serious demands on your home's exterior siding. Moisture infiltration behind failing siding is one of the leading causes of structural damage in older Frederick homes. Real Elite performs thorough moisture assessments before installation, replacing any damaged sheathing and installing proper house wrap to ensure your new siding performs as intended.",
      "For Frederick's historic district homes near Carroll Creek and Market Street, we offer James Hardie fiber cement siding in profiles that honor the architectural history of the neighborhood while providing modern performance and longevity. For the newer suburban developments along I-70 in Jefferson, Urbana, and New Market, we offer a full range of vinyl siding systems with insulation backing that improve your home's comfort and energy efficiency.",
      "Real Elite handles all Frederick County permits, and our installation crews are experienced working in occupied homes with minimal disruption to your daily routine. We offer multi-day scheduling for larger jobs and keep the work area clean throughout the project.",
    ],
  },

  'siding-leesburg-va': {
    paragraphs: [
      "Real Elite Contracting installs and replaces siding for Leesburg homeowners — vinyl, fiber cement, and engineered wood when the job calls for them. A Leesburg mailing address is not Town limits. We check the parcel before we file. We do not advertise a James Hardie or manufacturer Pro badge we do not hold.",
      "Siding is exterior work. Inside Town, Town zoning comes first and the county building permit follows. H-1 Old and Historic District parcels need a Certificate of Appropriateness before material or color changes. Outside Town, LandMARC handles building and zoning. HOA review is a separate track.",
      "House wrap, window and door flashing, and a moisture check of the sheathing are part of the scope we write down.",
      "Current Town and county fees go in the written estimate. Manufacturer warranties are registered when the product qualifies.",
    ],
  },

  'siding-ashburn-va': {
    paragraphs: [
      "Real Elite Contracting installs and replaces siding for Ashburn homeowners. Ashburn is unincorporated Loudoun County. Building and zoning run through LandMARC. We do not advertise a James Hardie or manufacturer Pro badge we do not hold.",
      "Siding is an exterior change. A county permit is not HOA approval. Brambleton reviews essentially all exterior changes, including color and material. Broadlands requires Modifications Subcommittee written consent before visible exterior work. For One Loudoun and Ashburn Farm we use the current packet — no blog color lists.",
      "We inspect sheathing before we cover it, install house wrap and flashing, and put published county fees plus the association's current review window in the written estimate.",
      "Manufacturer warranties are registered when the product qualifies.",
    ],
  },

  'siding-loudoun-county-va': {
    paragraphs: [
      "Real Elite Contracting installs and replaces siding across Loudoun County — vinyl, fiber cement, and stone veneer when the job calls for them. We work the western corridor first.",
      "Leesburg, Purcellville, and Middleburg issue town zoning first. Historic-district exteriors need a Certificate of Appropriateness. Unincorporated parcels use LandMARC for building and zoning. A county permit is not HOA approval. Brambleton reviews essentially all exterior changes. South Riding requires written Architectural Standards approval before exterior work.",
      "Substrate, weather barrier, weep screed, and flashing are in the written scope when the wall needs them. Color and profile come from the current association packet, not a blog list.",
      "Fees and review days go in the estimate. Manufacturer warranties are registered when the product qualifies. Review the proposed scope and warranty terms before signing.",
    ],
  },

  // ── BATHROOMS ────────────────────────────────────────────────────────────

  'bathrooms-martinsburg-wv': {
    // Retitled 2026-12-01. Search Console showed no bathroom query ranking for
    // this page and the local map results are led by bath specialists, so the
    // title and H1 now carry the phrase people type.
    metaTitle: 'Bathroom Remodeling Martinsburg WV | Real Elite Contracting',
    h1: 'Bathroom Remodeling Martinsburg WV',
    metaDescription:
      'Bathroom remodeling in Martinsburg, WV: tub-to-shower conversions, tile, and vanities. City or Berkeley County permit confirmed. Free site visit.',
    includeLocalBusiness: true,
    relatedGuideSlugs: ['walk-in-shower-cost-wv-md-va-2026'],
    faqs: [
      {
        question: 'Who issues the permit for a bathroom remodel in Martinsburg?',
        answer:
          'The parcel decides. A house inside city limits goes through the City of Martinsburg Planning Department on MGO Connect. A Martinsburg address beyond the city line goes to Berkeley County Building Permits and Inspections. We look the parcel up before anything is filed.',
      },
      {
        question: 'How is a Martinsburg bathroom remodel priced?',
        answer:
          'From a free visit to the house. Wet-area work, fixture moves, and each permitted trade show up as separate lines, so you can see what a tub-to-shower conversion or a vanity relocation adds.',
      },
      {
        question: 'Can an older Martinsburg bathroom take a walk-in shower?',
        answer:
          'That is answered at the house. In a small plaster bath with a single wet wall we check the framing, the drain position, and the fan before we draw a shower, and the finding goes into the written scope.',
      },
    ],
    paragraphs: [
      "A Martinsburg bathroom is something we assess on the walkthrough. An older primary bath may be a small plaster room with one wet wall and a tub that was never built as a walk-in shower. A later builder bath may have a fiberglass surround, a vanity that does not hold what the room needs, and a fan that does not clear the space. Those are conditions to check at the individual home.",
      "A Martinsburg mailing address is not city limits. Inside the city, the Planning Department at City Hall, 232 N. Queen Street, issues the building permit. The city's published examples of permit work include remodeling bathrooms, plus plumbing and electrical systems. Applications go through MGO Connect. The Planning Department's published number is (304) 264-2131.",
      'Outside the city, Berkeley County Building Permits and Inspections at 400 West Stephen Street, Suite 202, requires a permit to alter a building or to replace plumbing, electrical, gas, or mechanical systems. The county office publishes 304-264-1966. We check the parcel before we file. We price every Martinsburg bathroom on a free written estimate for your home.',
      "The written estimate itemizes the wet-area work, the fixture moves, and the trades the permit covers. WV Contractor License WV062432.",
    ],
  },

  'bathrooms-charles-town-wv': {
    metaTitle: 'Charles Town Bathroom Remodels | Real Elite',
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Charles Town, WV?',
        answer:
          'Inside the city, the Building Inspection office at City Hall. A Charles Town address past the city line belongs to the Jefferson County Office of Building Permits and Inspections. Either office accepts the application through MGO.',
      },
      {
        question: 'Is the first bathroom visit in Charles Town free?',
        answer:
          'Yes. We look at the layout, the plumbing stack, and the ventilation in person, then write an itemized estimate for that bathroom.',
      },
    ],
    metaDescription:
      'Bathroom remodels in Charles Town. City permits cover remodels and plumbing. Jefferson County reviews parcels outside the city limits.',
    paragraphs: [
      "A Charles Town bathroom is checked at the house, not assigned by neighborhood. An older bath can be a tight plaster room that shares a plumbing stack with the kitchen. A later builder bath can be a tub-shower combo and a single vanity. We confirm the layout, the stack, and the ventilation on site.",
      "Inside Charles Town city limits, the Building Inspection office at City Hall, 101 E. Washington Street, requires a building permit for remodels, and its published list also names plumbing and electrical. Apply in person or through MGO. The Department of Community Development is at 304-724-3248. The city publishes the codes it enforces, including the International Residential Code 2018,.",
      'A Charles Town mailing address outside the city is Jefferson County. The Office of Building Permits and Inspections, 116 East Washington Street, Suite 100, requires permits for remodeling and for plumbing, mechanical, and electrical work (304-725-2998, permits@jeffersoncountywv.org). County filings go through MGO Connect, which the county launched on August 25, 2025. We check the parcel before we file. We price every Charles Town bathroom on a free written estimate for your home.',
      "The written estimate itemizes waterproofing, the fixture layout, and whichever trades the permit names. WV Contractor License WV062432.",
    ],
  },

  'bathrooms-frederick-md': {
    paragraphs: [
      "Frederick, Maryland is the strongest bathroom-remodel market in our service area. The mix of historic downtown homes near Market Street and Carroll Creek, established mid-century neighborhoods, and the explosive growth in Ballenger Creek, Urbana, Jefferson, and New Market means we see the full spectrum of bathroom work — from gut renovations of original 1920s tile bathrooms to primary-suite upgrades in 1990s colonials hitting the 25-year mark.",
      "Real Elite Contracting builds Frederick bathrooms with Schluter-Kerdi waterproofing systems behind every shower, real tile setting (no shortcuts on substrate or backer board), and curbless walk-in shower designs that are increasingly the standard request. We coordinate the licensed plumber when plumbing has to move and the licensed electrician for lighting upgrades to current Maryland code, and we schedule their inspections. We still build the custom vanity and settle the finish decisions that separate a remodel that looks great in year five from one that doesn't.",
      "Typical Frederick bathroom investment in 2026 lands in the $20,000–$45,000 range for a full primary suite — depending on tile selection, fixture tier (Moen / Delta vs. Brizo / Hansgrohe / Kohler Artifacts), shower complexity, and whether the layout changes. Powder rooms run $8,000–$15,000. Guest baths fall in between. We bring a detailed line-item estimate to your free walkthrough so you can see exactly where the budget is going before signing anything.",
      "Frederick County permits are required for any work involving plumbing, electrical, or structural changes, and the county is fairly strict about inspections. We coordinate the licensed electrician and plumber for a Frederick bath and schedule their rough-in and final inspections, so you're not chasing paperwork on your own remodel. Discuss site supervision, communication, and cleanup arrangements during the estimate.",
    ],
  },

  'bathrooms-leesburg-va': {
    // Title, H1, FAQs and a planning section added 2026-12-01. Search Console
    // had "bathroom remodeling leesburg" at position 22-24 on a four-line page.
    metaTitle: 'Bathroom Remodeling Leesburg VA | Real Elite Contracting',
    h1: 'Bathroom Remodeling Leesburg VA',
    metaDescription:
      'Bathroom remodeling in Leesburg, VA: showers, tile, vanities, and primary-suite rebuilds. Town or county permit route confirmed. Free site visit.',
    faqs: [
      {
        question: 'Do I need a permit to remodel a bathroom in Leesburg, VA?',
        answer:
          'When plumbing or electrical is relocated, yes: Loudoun County issues the building permit and the trade permits. For a house inside Town limits, the Town zoning sign-off has to come first.',
      },
      {
        question: 'Will my HOA review a Leesburg bathroom remodel?',
        answer:
          'Normally not while everything stays indoors. Adding a window, a skylight, or any new opening in an outside wall is what brings the association in.',
      },
      {
        question: 'How do I get a price for a bathroom in Leesburg?',
        answer:
          'Start with the free site visit. We measure the room, look at the existing shower and drain, and follow up with a line-item estimate in writing.',
      },
    ],
    sections: [
      {
        id: 'leesburg-bathroom-planning',
        title: 'Planning a Leesburg bathroom remodel',
        paragraphs: [
          'Three questions shape a Leesburg bathroom before any tile is chosen. Is the house inside the Town or in the county? Does a drain, supply line, or circuit have to move? Does anything on the outside of the house change? The answers set the permit route, the inspection count, and whether an association or the historic board sees the plan.',
          'A shower that stays on its existing drain is a different job from one that shifts across the room. We record which one you have during the walkthrough, so the estimate reflects the real plumbing work and not a guess.',
        ],
        links: [
          { href: '/permit-guides/loudoun-county-va', label: 'Loudoun County permit guide for remodels' },
          { href: '/blog/primary-bathroom-remodel-cost-loudoun-county-2026', label: 'Primary bathroom cost guide for Loudoun County' },
          { href: '/service-areas/leesburg-va', label: 'All Leesburg remodeling services' },
        ],
      },
    ],
    paragraphs: [
      "Real Elite Contracting remodels Leesburg bathrooms — showers, tile, vanities, and full primary-suite rebuilds. A Leesburg mailing address is not Town limits. We check the parcel before we file.",
      "Plumbing or electrical relocation needs a Loudoun County building permit (and the matching trade permits). Inside Town, that county permit waits on Town zoning. A purely interior bath with no window or exterior change usually skips HOA review; a new window, skylight, or exterior wall opening does not. H-1 exteriors need a Certificate of Appropriateness.",
      "Waterproofing, slope-to-drain, and the inspection sequence (rough plumbing, rough electrical, final) are in the written scope. Line items go in the estimate.",
      "Discuss site supervision and communication.",
    ],
  },

  'bathrooms-ashburn-va': {
    metaTitle: 'Bathroom Remodel Ashburn VA | Real Elite Contracting',
    h1: 'Bathroom Remodel Ashburn VA',
    metaDescription:
      'Bathroom remodel Ashburn VA in Brambleton, Broadlands, One Loudoun, Ashburn Farm, and Belmont Greene. Free written estimate for your home.',
    includeLocalBusiness: true,
    faqs: [
      {
        question: 'Do you remodel bathrooms in Brambleton and Broadlands?',
        answer:
          'Yes. A bathroom remodel in Ashburn, VA also covers One Loudoun, Ashburn Farm, and Belmont Greene when the parcel is in those communities. Ashburn is unincorporated Loudoun County, so the building permit path is LandMARC.',
      },
      {
        question: 'What does a bathroom remodel in Ashburn, VA cost?',
        answer:
          'We price every Ashburn bathroom on a free written estimate for your home. Waterproofing, the shower assembly, tile, and any plumbing move are separate lines on the written estimate. A nearby-market cost guide is linked below. It is not an Ashburn quote.',
      },
      {
        question: 'Who permits a bathroom remodel in Ashburn?',
        answer:
          'Loudoun County, through LandMARC, when the work needs a building permit. Plumbing or electrical relocation needs trade permits. Association review usually applies only if a window, skylight, or other exterior element changes.',
      },
    ],
    paragraphs: [
      'A bathroom remodel in Ashburn, VA is a wet-area job, not a fixture swap with a new city name on it. We work Brambleton, Broadlands, One Loudoun, Ashburn Farm, and Belmont Greene. Ashburn is unincorporated Loudoun County. Building and zoning run through LandMARC.',
      'Most of the risk is behind the tile. A shower conversion needs a sloped pan, a waterproofing layer, and a drain that is already in the right place or is moved on a permit. A vanity move is a plumbing relocation, not a cabinet decision. We open the wall, confirm the substrate, and put that finding in the scope before the finish schedule is locked.',
      'Every Ashburn bathroom is priced on a free written estimate for your home. A nearby-market range is only a planning guide. Waterproofing and slope-to-drain are in the written scope. The estimate is line-itemed. The schedule depends on scope, selections, permits, and how much of the existing tile has to come out.',
      'County inspections run in published order: rough plumbing, rough electrical, then final. Association review usually applies only if the bath changes a window, skylight, or other exterior element. A county permit is not association approval when both apply.',
    ],
  },

  'bathrooms-loudoun-county-va': {
    // Title, H1, FAQs and a community directory added 2026-12-01. "loudoun
    // county va bathroom remodeling" sat at position 13.8 on a four-line page.
    metaTitle: 'Bathroom Remodeling Loudoun County VA | Real Elite',
    h1: 'Bathroom Remodeling in Loudoun County, VA',
    metaDescription:
      'Bathroom remodeling across Loudoun County, VA: Leesburg, Ashburn, and Purcellville. Town and county permit steps sorted out. Free site visit.',
    faqs: [
      {
        question: 'Which Loudoun towns add a zoning step before a bathroom permit?',
        answer:
          'Leesburg, Purcellville, and Middleburg. When a bathroom there needs a building permit, the town clears zoning before the county will issue it. Ashburn and the other unincorporated communities file directly in LandMARC.',
      },
      {
        question: 'What triggers a permit on a Loudoun County bathroom?',
        answer:
          'Relocating plumbing or electrical does, through county trade permits and their inspections. Changing a load-bearing wall additionally calls for stamped drawings.',
      },
      {
        question: 'Where in Loudoun County do you remodel bathrooms?',
        answer:
          'Countywide. We start on the western side, around Purcellville, Round Hill, Lovettsville, and Leesburg, and continue east to Ashburn.',
      },
    ],
    sections: [
      {
        id: 'loudoun-bathroom-communities',
        title: 'Bathroom remodeling by Loudoun community',
        paragraphs: [
          'Loudoun is one county with several permit routes, so the local detail lives on the community pages. Pick the page that matches your address, then use the county permit guide for the filing order.',
        ],
        links: [
          { href: '/services/bathrooms/leesburg-va', label: 'Bathroom remodeling in Leesburg' },
          { href: '/services/bathrooms/ashburn-va', label: 'Bathroom remodel in Ashburn' },
          { href: '/services/bathrooms/purcellville-va', label: 'Purcellville bathroom remodeling' },
          { href: '/permit-guides/loudoun-county-va', label: 'Loudoun County remodel permit guide' },
          { href: '/blog/primary-bathroom-remodel-cost-loudoun-county-2026', label: 'What a primary bathroom costs in Loudoun County' },
        ],
      },
    ],
    paragraphs: [
      "Real Elite Contracting remodels Loudoun County bathrooms and we lead the western corridor first. Leesburg, Purcellville, and Middleburg issue town zoning before the county building permit when the work needs one. Unincorporated parcels use LandMARC.",
      "Plumbing or electrical relocation needs county trade permits and inspections. Exterior openings need the association packet in parallel. Historic-district exteriors need a Certificate of Appropriateness. Load-bearing changes need stamped drawings.",
      "Waterproofing, slope-to-drain, and the inspection order are in the written scope.",
      "Discuss site supervision.",
    ],
  },

  'bathrooms-winchester-va': {
    paragraphs: [
      "Winchester, Virginia bathroom remodels are a strong segment of the local home-improvement market. The mix of historic Old Town homes near Loudoun Street, the Shawnee District, and the rapidly growing Senseny Road / Route 7 corridor means we see everything from gut renovations of century-old bathrooms to primary-suite refreshes in 2000s subdivisions. Real Elite Contracting brings the same quality standard to both.",
      "Most Winchester bathroom projects we build feature walk-in shower conversions (curbless options where the substrate allows), real tile work — floor, walls, and niches — vanity and fixture replacement. We coordinate the licensed plumber when a Winchester fixture has to move and the licensed electrician for lighting and ventilation upgrades, and we schedule their inspections. That work turns a bathroom from functional into actually enjoyable. Schluter-Kerdi waterproofing systems are standard on every shower, not an upsell — that detail is what separates a 25-year bathroom from one that has moisture problems by year 8.",
      "Typical Winchester primary bathroom investment in 2026 runs $18,000–$40,000 depending on layout, tile selection, and fixture tier. Hall baths and guest baths fall in the $12,000–$25,000 range. Powder rooms run $6,000–$13,000. We bring detailed line-item estimates so there's no ambiguity about what's included — and no surprise change orders after the demo crew arrives.",
      "Frederick County permits cover most Winchester bathroom work involving plumbing or electrical changes. For homes in the historic district along Loudoun Street and around the Old Town Walking Mall, additional historic-district review may apply — we coordinate that submission as part of the workflow. Discuss site supervision, communication, and cleanup arrangements during the estimate.",
    ],
  },

  // ── KITCHENS ─────────────────────────────────────────────────────────────

  'kitchens-martinsburg-wv': {
    // Retitled 2026-12-01 to the phrase the tracker measures ("kitchen
    // remodeling martinsburg wv" was outside the top 40 on 2026-11-30).
    metaTitle: 'Kitchen Remodeling Martinsburg WV | Real Elite Contracting',
    h1: 'Kitchen Remodeling Martinsburg WV',
    includeLocalBusiness: true,
    relatedGuideSlugs: ['kitchen-remodel-cost-wv-md-va-2026'],
    faqs: [
      {
        question: 'Do I need a permit to remodel a kitchen in Martinsburg?',
        answer:
          'Inside city limits, yes. The City of Martinsburg names kitchen remodeling as permit work, and plumbing or electrical changes ride on that same permit. Past the city line, Berkeley County requires a permit when the building is altered or those systems are replaced.',
      },
      {
        question: 'Can you open the wall between my Martinsburg kitchen and dining room?',
        answer:
          'We find out on site. Whether that wall carries load is confirmed at the house before it enters the design, and a wall change is written into both the estimate and the permit.',
      },
      {
        question: 'What does a Martinsburg kitchen estimate include?',
        answer:
          'Cabinets and counters are listed apart from any wall, plumbing, or electrical change, so each decision carries its own price. The first visit is free.',
      },
    ],
    metaDescription:
      'Kitchen remodels in Martinsburg. City of Martinsburg permits inside city limits; Berkeley County permits the parcels outside them.',
    paragraphs: [
      "A Martinsburg kitchen is read at the house. An older kitchen may still be a small original room, with plaster walls and plumbing that was never laid out for an island. A later plan may have builder cabinets, a peninsula, and a wall that may or may not be the one you can open into the dining room. We confirm the layout and the structure before we price the work.",
      "A Martinsburg mailing address is not city limits. Inside the city, the Planning Department at City Hall, 232 N. Queen Street, lists remodeling kitchens among the projects that need a building permit before work starts. The same permit covers plumbing and electrical when those systems change. Apply through MGO Connect. The Planning Department publishes (304) 264-2131.",
      'Outside city limits, Berkeley County Building Permits and Inspections at 400 West Stephen Street, Suite 202, requires a permit to alter a building or to replace electrical, gas, mechanical, or plumbing systems. That office publishes 304-264-1966 and takes applications from 8 AM to 5 PM, Monday through Friday. We check the parcel before we file. We price every Martinsburg kitchen on a free written estimate for your home.',
      "The written estimate itemizes cabinets, counters, and any wall, plumbing, or electrical move the permit has to cover. WV Contractor License WV062432.",
    ],
  },

  'kitchens-charles-town-wv': {
    metaTitle: 'Charles Town Kitchen Remodels | Real Elite',
    metaDescription:
      'Kitchen remodels in Charles Town. City building permits at 101 E. Washington Street; Jefferson County reviews parcels outside city limits.',
    paragraphs: [
      "A Charles Town kitchen is a house-by-house question. An older kitchen can be a small room with plaster, a single window, and a stack shared with the bath. A later builder layout can be stock cabinets, a peninsula, and a dining wall that becomes a structural question if you want it open. We confirm the stack, the cabinets, and the wall on site.",
      "Inside city limits, the Building Inspection office at City Hall, 101 E. Washington Street, requires a building permit for remodels. Plumbing and electrical are on the same published list. Apply in person or through MGO. The Department of Community Development is at 304-724-3248.",
      'Outside the city, a Charles Town address is Jefferson County. The Office of Building Permits and Inspections at 116 East Washington Street, Suite 100, requires permits for remodeling and for plumbing, mechanical, and electrical work. The published contact is 304-725-2998 and permits@jeffersoncountywv.org. County applications go through MGO Connect. We check the parcel before we file. We price every Charles Town kitchen on a free written estimate for your home.',
      "The written estimate itemizes the cabinet run, the counters, and any plumbing or electrical relocation. WV Contractor License WV062432.",
    ],
  },

  'kitchens-frederick-md': {
    paragraphs: [
      "Frederick, Maryland kitchen remodels are one of the most-requested project types in our pipeline. Frederick's mix of historic downtown homes, established mid-century neighborhoods, and rapidly growing Ballenger Creek / Urbana / Jefferson construction creates demand across the full price range — gut renovations of 1920s rowhouse kitchens near Market Street, open-concept conversions in 1990s colonials, and primary-kitchen builds in newer suburban construction.",
      "Real Elite Contracting builds Frederick kitchens in the $40,000–$120,000 range, with most landing between $55,000 and $85,000. That includes custom or semi-custom cabinetry, quartz or natural stone counters, layout changes where needed, full appliance replacement, lighting design that actually works, real tile or wood floor refinishing, and the trim and finish work that separates a kitchen that looks great in year five from one that doesn't.",
      "Layout changes — opening kitchens to dining rooms, relocating islands, removing load-bearing walls — are a recurring request in Frederick's older homes. We engage a structural engineer when load-bearing walls are involved, pull the necessary Frederick County permits, and coordinate the inspections. We tell you upfront which walls can come down and which can't, and what each option actually costs.",
      "Kitchen remodels are long projects in any market and Frederick is no exception. The project schedule depends on scope, approvals, selections, and availability. Discuss site supervision, communication, and cleanup arrangements during the estimate. Most Frederick kitchen projects also involve some flooring extension into adjacent rooms — we coordinate that scope as part of the project.",
    ],
  },

  'kitchens-leesburg-va': {
    paragraphs: [
      "Real Elite Contracting remodels Leesburg kitchens — layout, cabinetry, counters, and the trades behind the walls. A Leesburg mailing address is not Town limits.",
      "Opening a load-bearing wall needs stamped structural drawings and a Loudoun County building permit. Plumbing or electrical relocation needs the matching trade permits. Inside Town, the county building permit waits on Town zoning. HOA review usually applies only if the kitchen changes windows or another exterior element. H-1 exteriors need a Certificate of Appropriateness.",
      "Cabinet lead time is what it is — we put the real weeks in the written timeline before demo.",
      "Discuss site supervision, communication, and cleanup arrangements during the estimate.",
    ],
  },

  'kitchens-ashburn-va': {
    metaTitle: 'Kitchen Remodel Ashburn VA | Real Elite Contracting',
    h1: 'Kitchen Remodel Ashburn VA',
    metaDescription:
      'Kitchen remodel Ashburn VA for Brambleton, Broadlands, One Loudoun, Ashburn Farm, and Belmont Greene. National HomeAdvisor ranges, not an Ashburn quote.',
    includeLocalBusiness: true,
    faqs: [
      {
        question: 'Do you remodel kitchens in Brambleton and Broadlands?',
        answer:
          'Yes. A kitchen remodel in Ashburn, VA also covers One Loudoun, Ashburn Farm, and Belmont Greene when the parcel is in those communities. Ashburn is unincorporated Loudoun County, so the building permit path is LandMARC.',
      },
      {
        question: 'What does a kitchen remodel in Ashburn, VA cost?',
        answer:
          'The kitchen cost guide on this site cites HomeAdvisor national figures: a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Ashburn quote. Your written estimate is line-itemed.',
      },
      {
        question: 'Who permits a kitchen remodel in Ashburn?',
        answer:
          'Loudoun County, through LandMARC. A load-bearing opening needs stamped drawings and a county building permit. Plumbing or electrical relocation needs trade permits. Association review usually applies only if a window or other exterior element changes.',
      },
    ],
    paragraphs: [
      'A kitchen remodel in Ashburn, VA starts with the house in front of us, not a package. We work Brambleton, Broadlands, One Loudoun, Ashburn Farm, and Belmont Greene. Ashburn is unincorporated Loudoun County. Building and zoning run through LandMARC.',
      'Opening a load-bearing wall needs stamped structural drawings and a county building permit. Moving a sink or a range circuit is a trade permit, not a finish selection. Association review usually applies only if a window or other exterior element changes. A county permit is not association approval when both apply.',
      'The kitchen cost guide on this site cites HomeAdvisor national figures: a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Ashburn quote. Cabinets, counters, appliances, and any wall or trade move are separate lines on the written estimate.',
      'Cabinet lead time is named in the estimate before demo. The written estimate is the number for the house.',
    ],
    sections: [
      {
        id: "ashburn-kitchen-planning",
        title: "From an Ashburn kitchen plan to a written scope",
        paragraphs: [
          "For the site visit, separate the cabinet and counter choices from changes to walls, plumbing locations, or exterior openings. That gives us a scope to measure against the house before pricing the work.",
          "Our Ashburn planning page groups the published budget references and local approval questions. Use this service page when you are ready to discuss the layout and request a free written estimate."
        ],
        links: [
          {
            href: "/service-areas/ashburn-va/kitchens",
            label: "Planning an Ashburn kitchen: scope and budget notes"
          },
          {
            href: "/permit-guides/loudoun-county-va",
            label: "Loudoun kitchen alteration permit guide"
          }
        ]
      }
    ],
  },

  'kitchens-loudoun-county-va': {
    paragraphs: [
      "Real Elite Contracting remodels Loudoun County kitchens and we lead the western corridor first. Towns (Leesburg, Purcellville, Middleburg) issue zoning before the county building permit when the work needs one. Unincorporated parcels use LandMARC.",
      "Load-bearing changes need stamped drawings. Plumbing and electrical relocation need trade permits. Exterior openings need the association packet in parallel. Historic-district exteriors need a Certificate of Appropriateness.",
      "Cabinet and stone lead times go in the written timeline before demo. Adjacent rooms stay on one contract when they are part of the same job.",
      "Discuss site supervision and communication.",
    ],
  },

  'kitchens-winchester-va': {
    h1: 'Kitchen Remodel Winchester VA',
    metaTitle: 'Kitchen Remodel Winchester VA | Real Elite',
    metaDescription:
      'Kitchen remodel Winchester VA for Old Town and the Route 7 corridor. City permits inside limits; Frederick County, Virginia permits outside.',
    relatedGuideSlugs: ['kitchen-remodel-cost-wv-md-va-2026'],
    paragraphs: [
      "A kitchen remodel in Winchester, VA starts with which jurisdiction the house is actually in. Old Town along Loudoun Street and the Walking Mall is the City. A Winchester mailing address along Route 7, Senseny Road, or the Shawnee edge can sit in Frederick County, Virginia. We check the parcel before we file.",
      "Inside the City, building permits run through City of Winchester Zoning and Inspections on the City permit portal. The 2021 Virginia Uniform Statewide Building Code is what the City reviews against. Outside City limits, Frederick County, Virginia issues the building permit. Opening a load-bearing wall needs stamped structural drawings on whichever set applies. Plumbing relocation needs the matching trade permit. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work, and that scope stays on the estimate as its own line.",
      "Historic-district review can apply in Old Town before materials are locked. An association review, when the lot has one, is a separate track from the City or county building permit. We price each Winchester kitchen on a free written estimate for your home. For planning, the kitchen service lists regional tiers, and the regional cost guide covers the Eastern Panhandle, Frederick, Maryland, and Loudoun County. Those ranges are not a Winchester survey and not a quote for this house.",
      "The written estimate itemizes cabinets, counters, and any wall or plumbing move the permit has to cover. Cabinet lead time goes in the written timeline before demo. Discuss site supervision, communication, and cleanup arrangements during the estimate.",
    ],
  },

  'basements-leesburg-va': {
    h1: 'Basement Finishing Leesburg VA',
    metaTitle: 'Basement Finishing Leesburg VA | Real Elite',
    metaDescription:
      'Basement finishing Leesburg VA. Typical county path is 1% plus a $65 minimum; a kitchen adds $165. Town zoning first inside Town limits.',
    relatedGuideSlugs: [
      'basement-remodeling-cost-ashburn-leesburg-2026',
      'luxury-basement-finishing-loudoun-northern-virginia-2026',
      'loudoun-county-permits-hoa-guide-2026',
    ],
    paragraphs: [
      "Real Elite Contracting finishes Leesburg lower levels — family rooms, a bath, or an in-law suite when the floor plan and egress allow it. We work the Town and western Leesburg first. A Leesburg mailing address is not Town of Leesburg limits: Lansdowne and River Creek often carry a Leesburg address and sit in unincorporated Loudoun. We check the parcel before we file.",
      "What you get is the paperwork product: Town or unincorporated county, Typical versus full plans, and whether a Certificate of Appropriateness is in play. We prepare the Town eTRAKiT zoning set and the county LandMARC building set. County inspections run in published order — trade rough-ins before building framing, insulation before cover, then finals.",
      "We install to the Virginia Uniform Statewide Building Code and the approved Typical Detail or stamped plans, and document each inspection. Every Leesburg basement is priced on a free written estimate for your home. For planning, the Ashburn and Leesburg basement cost guide shows Mayflower Virginia ranges. Those ranges are one contractor's planning figures, not a Real Elite price.",
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          "Your written estimate prices your home. Mayflower Virginia publishes Northern Virginia basement tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. These are one contractor's planning ranges, not Real Elite prices or a Loudoun County average.",
          "The same guide gives a separate example of a 1,000-square-foot basement with one bathroom starting around $115,000–$165,000. That example does not describe every project in the tier table. Do not multiply a generic starting rate by floor area and assume the result includes a bathroom.",
        ],
        links: [
          {
            href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026',
            label: 'Ashburn and Leesburg basement cost guide',
          },
          {
            href: '/services/basements/loudoun-county-va',
            label: 'Basement finishing Loudoun County',
          },
        ],
      },
      {
        id: 'timeline',
        title: 'Timeline',
        paragraphs: [
          "The project schedule depends on scope, approvals, selections, and availability. In Town, that sequence starts with the parcel check: Town limits versus a Leesburg mailing address in Lansdowne or River Creek. Town zoning, when the house is inside Town, has to be approved before Loudoun County releases the building permit. Finish selections do not go on the written timeline until that order is clear.",
        ],
        links: [
          {
            href: '/blog/luxury-basement-finishing-loudoun-northern-virginia-2026',
            label: 'Luxury basement finishing guide',
          },
        ],
      },
      {
        id: 'egress',
        title: 'Egress',
        paragraphs: [
          "A bedroom in a Leesburg lower level needs an emergency egress window. Sill height, opening size, and window-well dimensions go on the plans, and that opening is exterior work. In the H-1 Old and Historic District it also needs a Certificate of Appropriateness. The cost guide says to check the escape arrangement before calling the room a bedroom. An existing window's presence alone does not establish compliance. HOA review usually applies only when that new window or door is cut.",
        ],
        links: [
          {
            href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026',
            label: 'Cost guide: bedroom escape',
          },
          {
            href: '/blog/luxury-basement-finishing-loudoun-northern-virginia-2026',
            label: 'Luxury guide: egress behind the walls',
          },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          "Inside Town limits the order is fixed. The Town's published home-improvement table treats interior or basement finish-out as Town zoning, typically without engineering review, plus a Loudoun County building permit. The county will not release the building permit until Town zoning is approved. Outside Town limits, county building and zoning run through LandMARC.",
          "County work has two paths: Typical Finished Basement Details in lieu of custom drawings, or a complete plan set. Typical cannot be used if the job alters a load-bearing wall, an exterior wall, a beam, or a column. Published Typical fees are 1% of construction cost excluding electrical, mechanical, plumbing, and gas, with a $65 minimum. Full plans add a published $130 plan review fee. A kitchen in the basement adds a published $165 county zoning fee. Trade permits are separate. Moisture comes first: perimeter check, sump if one exists, vapor control under the finish floor.",
        ],
        links: [
          {
            href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026',
            label: 'Published Loudoun basement fees',
          },
          {
            href: '/blog/loudoun-county-permits-hoa-guide-2026',
            label: 'Loudoun County permits and HOA guide',
          },
        ],
      },
    ],
  },

  'basements-ashburn-va': {
    metaDescription:
      'Finished basements in Ashburn. Typical Loudoun path is 1% plus $65 minimum; a kitchen adds $165. LandMARC plus HOA when egress is cut.',
    paragraphs: [
      "Real Elite Contracting finishes Ashburn lower levels — family rooms, a bath, or an in-law suite when the floor plan and egress allow it. Ashburn is unincorporated Loudoun County, not a town. Building and zoning run through LandMARC. We work Brambleton, Broadlands, Ashburn Farm, and One Loudoun when the parcel sits in those associations.",
      "Every finished basement needs a Loudoun County building and zoning application, plus trade permits for electrical, plumbing, mechanical, and gas when those systems are in the job. Typical Finished Basement Details can stand in for custom drawings unless the job alters a load-bearing wall, an exterior wall, a beam, or a column. Published Typical fees are 1% of construction cost excluding those trades, with a $65 minimum. Full plans add a published $130 plan review fee. A kitchen in the basement adds a published $165 zoning fee. A bedroom needs an emergency egress window; that opening is exterior work.",
      "A county permit is not HOA approval. We file the association packet in parallel when we cut a new window or door. Brambleton reviews essentially all exterior changes; the Covenants Committee typically meets the second Monday, applications due 9:00 AM Friday ten days prior, decision letters usually 5–7 business days after. Broadlands needs Modifications Subcommittee written consent before visible exterior work; applications due noon Wednesday one week prior. For One Loudoun and Ashburn Farm we use the current packet. Moisture comes first.",
      "What you get is the paperwork product: Typical vs full plans, which association reviews the lot, and the LandMARC set plus the ARC packet when egress is in play. County inspections: trade rough-ins before building framing, insulation before cover, then finals. We install to the Virginia Uniform Statewide Building Code and the approved Typical Detail or stamped plans, and document each inspection.",
    ],
    sections: [
      {
        id: "ashburn-cost",
        title: "Plan the Ashburn basement budget around the rooms",
        paragraphs: [
          "An Ashburn basement with a family room, a bath, or a kitchen is a different estimate in each case. Mark those rooms on a sketch before comparing the third-party ranges in our cost article; those figures provide context rather than a price for your property."
        ],
        links: [
          {
            href: "/blog/basement-remodeling-cost-ashburn-leesburg-2026",
            label: "Ashburn and Leesburg basement remodeling cost guide"
          },
          {
            href: "/permit-guides/loudoun-county-va",
            label: "Loudoun finished-basement permit checklist"
          },
          {
            href: "/services/basements/northern-virginia",
            label: "Compare Northern Virginia basement locations"
          }
        ]
      }
    ],
  },

  'basements-loudoun-county-va': {
    h1: 'Basement Finishing Loudoun County',
    metaTitle: 'Basement Finishing Loudoun County | Real Elite',
    metaDescription:
      'Basement finishing Loudoun County. Typical path is 1% plus a $65 minimum; full plans add $130. Western corridor first.',
    relatedGuideSlugs: [
      'basement-remodeling-cost-ashburn-leesburg-2026',
      'luxury-basement-finishing-loudoun-northern-virginia-2026',
      'loudoun-county-permits-hoa-guide-2026',
    ],
    paragraphs: [
      "Real Elite Contracting finishes Loudoun County lower levels and leads with the western corridor — Purcellville, Round Hill, Lovettsville, western Leesburg, and selected Middleburg — because that is the practical truck path from Martinsburg.",
      "Town and county are different filings. Leesburg, Purcellville, and Middleburg issue town zoning before the county will release a building permit. Unincorporated parcels use LandMARC for building and zoning. We name which one the parcel is before the estimate is a commitment.",
      "We install to the Virginia Uniform Statewide Building Code and the approved Typical Detail or stamped plans, and document each inspection. Planning a wine cellar or home theater? Our luxury basement guide walks through those rooms in detail.",
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          "Mayflower Virginia's Northern Virginia tiers are $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. These are one contractor's planning ranges, not Real Elite prices or a Loudoun County average.",
          "Denny + Gardner describes an overall labor-and-materials range of about $50,000 to upward of $100,000 for an upscale renovation, with waste disposal, equipment, design, and permits as other budget considerations. The two sources use different scopes, so use them only to frame the conversation. A house in Purcellville or Round Hill is quoted from that house, not from the Ashburn tier table.",
        ],
        links: [
          {
            href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026',
            label: 'Ashburn and Leesburg basement cost guide',
          },
          {
            href: '/services/basements/leesburg-va',
            label: 'Basement finishing Leesburg VA',
          },
          {
            href: '/services/basements/purcellville-va',
            label: 'Basement finishing Purcellville VA',
          },
          {
            href: '/services/basements/lansdowne-va',
            label: 'Basement finishing Lansdowne VA',
          },
        ],
      },
      {
        id: 'timeline',
        title: 'Timeline',
        paragraphs: [
          "How long does a Loudoun County basement take? It depends on the scope, permits and approvals, your selections, and crew availability. We give you a written schedule before work starts. Incorporated towns add a step the unincorporated county does not. Leesburg, Purcellville, and Middleburg issue town zoning before the county building permit. Unincorporated parcels go through LandMARC only. That path goes in the written timeline before demo.",
        ],
        links: [
          {
            href: '/blog/luxury-basement-finishing-loudoun-northern-virginia-2026',
            label: 'Luxury basement finishing guide',
          },
        ],
      },
      {
        id: 'egress',
        title: 'Egress',
        paragraphs: [
          "A bedroom needs an emergency egress window anywhere in the county. On a western-corridor lot the cut is often the first exterior change an association or a historic district sees. The luxury guide treats code-compliant egress as work behind the walls, not a finish upgrade. The cost guide asks for the escape arrangement to be documented before finishes are priced. A county permit is not HOA approval, and an egress cut in Old Town Leesburg or the Middleburg Historic District also needs a Certificate of Appropriateness. Moisture comes first: perimeter check, sump if one exists, vapor control under the finish floor.",
        ],
        links: [
          {
            href: '/blog/luxury-basement-finishing-loudoun-northern-virginia-2026',
            label: 'Luxury guide: code-compliant egress',
          },
          {
            href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026',
            label: 'Cost guide: document the escape first',
          },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          "Every finished basement needs a Loudoun County building and zoning application, plus trade permits when electrical, plumbing, mechanical, or gas is in the job. Typical Finished Basement Details can stand in for custom drawings unless the job alters a load-bearing wall, an exterior wall, a beam, or a column. Published Typical fees are 1% of construction cost excluding those trades, with a $65 minimum. Full plans add a published $130 plan review fee. A kitchen in the basement adds a published $165 zoning fee.",
          "Leesburg, Purcellville, and Middleburg issue town zoning first. The county will not release the building permit without it. County inspections run in published order: trade rough-ins before building framing, insulation before cover, then finals.",
        ],
        links: [
          {
            href: 'https://www.loudoun.gov/1172/Finished-Basements',
            label: 'Loudoun County: Finished Basements',
          },
          {
            href: '/investment#lower-levels',
            label: 'Published basement investment tiers',
          },
          {
            href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026',
            label: 'Published Loudoun basement fees',
          },
          {
            href: '/blog/loudoun-county-permits-hoa-guide-2026',
            label: 'Loudoun County permits and HOA guide',
          },
          {
            href: '/services/basements/leesburg-va',
            label: 'Leesburg town-zoning path',
          },
        ],
      },
    ],
  },

  // ── BASEMENTS ────────────────────────────────────────────────────────────

  /**
   * Eastern Panhandle basements. These carry the best commercial positions on
   * the site — "basement remodeling ranson wv" at 3.2, "basement remodel ranson
   * wv" at 5.1, "basement remodeling inwood wv" at 5.7 — all currently answered
   * by a generic /service-areas/ page with a template snippet.
   *
   * No whole-project WV basement range is published anywhere on the site, so
   * these deliberately do NOT quote one. The egress window figure is published
   * (see the basement-egress-window-cost guide) and is used instead: it is true,
   * specific, and it is the line item that actually catches WV homeowners out.
   */
  'basements-ranson-wv': {
    metaTitle: 'Basement Finishing & Remodeling in Ranson, WV | Real Elite',
    metaDescription:
      'Finished basements in Ranson — family room, guest suite, full bath, and the egress window Jefferson County code requires, $3,500 to $6,500 installed.',
    paragraphs: [
      "Ranson has more unfinished basement square footage than almost anywhere else in Jefferson County, and it is nearly all recent. The Flowing Springs and Powhatan Place developments put hundreds of homes up with full-height lower levels roughed for nothing but a furnace, and the families who bought them are now out of room upstairs. That is the typical Ranson brief: a family room, a guest bedroom with its own bath, and somewhere to put the things that have taken over the garage.",
      "The part that catches people out is egress. West Virginia code will not let you call a lower-level room a bedroom without a compliant egress window, and on the newer Ranson builds that usually means cutting the foundation wall and setting a window well. That is a real line item, $3,500 to $6,500 installed, and we put it on the estimate at the start rather than after the framing is up. If your plan does not include a bedroom, you do not need one, and we will tell you that too.",
      "Everything before the finishes decides how the basement ages. We check the perimeter and the slab for moisture before a single stud goes up, verify the sump and its backup, and use an insulated subfloor system where the slab reads cold or damp. Then framing to code. We coordinate the licensed HVAC contractor for a properly sized run or a dedicated mini-split, and the licensed electrician for the Ranson lower level, and we schedule their inspections. Insulation is what makes that lower level comfortable in February instead of merely finished.",
      "We pull the Jefferson County permits and schedule the licensed electrician, plumber, and HVAC contractor for their inspections. You get a written, itemized estimate before demolition, with framing, those licensed trades, insulation, drywall, flooring and finishes as separate lines, so you can see exactly where the money goes and hold the final invoice against it. Family-run by brothers Jose and Miguel. Miguel is a U.S. military veteran and Purple Heart recipient. Real Elite Contracting serves West Virginia, Virginia, Maryland and Pennsylvania.",
    ],
  },

  'basements-inwood-wv': {
    metaTitle: 'Basement Finishing & Remodeling in Inwood, WV | Real Elite',
    metaDescription:
      'Finished basements in Inwood and the Route 51 corridor — family room, guest suite, full bath, plus the egress window WV code requires from $3,500.',
    paragraphs: [
      "Inwood grew fast and it grew new. The subdivisions along the Route 51 corridor and out toward Gerrardstown Road went up on what was farmland a generation ago, and almost all of them came with a full basement left unfinished. Families here tend to finish them for the same reasons: a second living space that is not the front room, a bedroom for a relative or a returning adult child, and a place for the treadmill that is currently a coat rack.",
      "Berkeley County enforces egress the way the code is written. A lower-level bedroom needs a compliant egress window, which on most Inwood builds means cutting the foundation and setting a well — $3,500 to $6,500 installed, quoted up front, not discovered later. Plenty of Inwood basements do not need one, because the plan is a family room and a bath rather than a bedroom. We will tell you which one you are looking at before you are committed to anything.",
      "Because these houses are newer, the slabs are usually sound and the moisture work is quick, but we still check rather than assume: perimeter inspection, sump and battery backup verified, insulated subfloor where the slab needs it. From there it is code framing. We coordinate the licensed HVAC contractor for a run sized to the Inwood room or a dedicated mini-split, and the licensed electrician for that lower level, and we schedule their inspections, then insulation and the finishes. Skipping the moisture step is the shortcut that shows up three years later in the baseboards.",
      "We pull the Berkeley County permit and schedule the licensed electrician, plumber, and HVAC contractor for their Inwood inspections. The estimate is written and itemized before any work starts, with each trade broken out so the number is something you can check rather than something you have to trust. Family-run by brothers Jose and Miguel. Miguel is a U.S. military veteran and Purple Heart recipient. Real Elite Contracting serves West Virginia, Virginia, Maryland and Pennsylvania.",
    ],
  },

  'basements-charles-town-wv': {
    metaTitle: 'Basement Finishing & Remodeling in Charles Town, WV',
    metaDescription:
      'Finished basements in Charles Town, from historic-district stone cellars to newer full-height builds. Egress windows to Jefferson County code from $3,500.',
    paragraphs: [
      "Charles Town basements come in two very different shapes and the difference decides the whole project. The historic streets around Washington and George sit on older stone or block foundations with lower headroom, uneven floors and, often, a moisture history worth taking seriously. The newer subdivisions out toward Route 9 and the Ranson line have full-height poured walls roughed in for a future finish. We quote them differently because they genuinely are different jobs.",
      "On the older homes, the honest conversation happens before design. Some of those cellars want a dehumidification and drainage plan and a modest finish rather than a full build-out, and we would rather say so than sell you drywall that will not last. Where the headroom and the foundation do support a full finish, the result is worth having: a guest suite, a library or den, a workshop that is not the garage.",
      "Newer Charles Town builds are straightforward, and the main code point is egress. Jefferson County requires a compliant egress window for any lower-level bedroom — $3,500 to $6,500 installed on a typical foundation, on the estimate from the start. Moisture control still comes first regardless of the home's age: perimeter check, sump and backup, insulated subfloor where the slab calls for it.",
      "We pull the Jefferson County permits, coordinate the inspections, and where the property sits in the historic district we handle that review too. Every job starts with a written, itemized estimate. Family-run by brothers Jose and Miguel. Miguel is a U.S. military veteran and Purple Heart recipient. Real Elite Contracting serves West Virginia, Virginia, Maryland and Pennsylvania.",
    ],
  },

  'basements-martinsburg-wv': {
    metaTitle: 'Martinsburg Basement Finishing | Real Elite',
    metaDescription:
      'Finished basements in Martinsburg. Egress windows run $3,500 to $6,500. City permits inside limits; Berkeley County outside.',
    relatedGuideSlugs: ['basement-egress-window-cost-eastern-panhandle-2026'],
    paragraphs: [
      "A Martinsburg basement is one of two jobs, and which one you have is decided on site. An older cellar can sit on stone or block, with lower headroom and a moisture history that has to be read before anyone talks about drywall. A later house can have a full-height lower level that was left as mechanical space. We do not treat a street or a subdivision as one basement type.",
      "A lower-level bedroom needs a compliant egress window. The Eastern Panhandle egress-window guide publishes that opening at $3,500 to $6,500 installed, and that is the range we use for planning. A family room and a bath do not automatically need that cut. We say which one the plan is before the estimate is a commitment.",
      "A Martinsburg mailing address is not city limits. Inside the city, the Planning Department at 232 N. Queen Street implements the West Virginia State Building Code the city has adopted, and it lists a change to the interior of a structure as permit work. Apply through MGO Connect. Outside the city, Berkeley County Building Permits and Inspections at 400 West Stephen Street, Suite 202, requires a permit to alter a building or to replace electrical, mechanical, or plumbing systems (304-264-1966).",
      "Moisture is checked before framing: perimeter, sump if one is there, and the slab. The written estimate itemizes framing, the trades, and the egress opening when the plan includes a bedroom. WV Contractor License WV062432.",
    ],
  },

  'basements-frederick-md': {
    metaDescription:
      'Basement finishing in Frederick, MD — family room, guest suite, full bath, proper moisture control. Most projects run $55,000 to $70,000, itemized up front.',
    paragraphs: [
      "Frederick, Maryland is the strongest basement-finishing market in our service area. The combination of Frederick County's housing stock — most newer homes in Ballenger Creek, Urbana, Jefferson, and New Market have full unfinished basements as standard construction — and the local demand for additional living space at a fraction of an addition's cost makes basement finishing one of the highest-ROI projects a Frederick homeowner can build.",
      "Real Elite Contracting builds Frederick basements built to pass inspection. Moisture control comes first — sump pump verification, perimeter waterproofing assessment, vapor barrier installation under any framing — because the cheap shortcut on moisture is what creates mold problems in year three. Then code-compliant framing with proper egress windows where required. We coordinate the licensed electrician and plumber for rough-in under Frederick County rules and the licensed HVAC contractor for an extension or a dedicated mini-split, and we schedule their inspections, then the insulation and drywall that turn raw space into living space.",
      "Typical Frederick basement-finishing scope in 2026 runs $35,000–$85,000 depending on square footage and feature mix. Standard finished family room with full bath, wet bar, and laundry rough-in lands around $55,000–$70,000. In-law suites with full kitchens, bedrooms, and accessible bathrooms run higher. We provide detailed line-item estimates with everything broken out — framing, electrical, plumbing, HVAC, insulation, drywall, flooring, finishes — so you see exactly where the budget goes.",
      "Basement finishing requires permits and inspections — framing, electrical, plumbing, mechanical, final — through the office serving the property. The City of Frederick issues building permits within city limits; outside the City of Frederick and Mount Airy, building permits go through Frederick County. The inspector sequence matters; we coordinate it so trades don't lose days waiting on each other. Cover supervision, homeowner updates, and daily cleanup for the Frederick basement at the site visit. Egress windows, fire-blocking, and the other code requirements that separate properly finished basements from problem basements are non-negotiable in our work.",
    ],
    faqs: [{question: "Does a Frederick basement use the city or county building office?", answer: "Inside the City of Frederick, the city issues building permits for the lower level. Frederick County handles county parcels outside the municipalities that issue their own permits, so establish the property boundary before using the county basement checklist."}],
    sections: [
      {
        id: "frederick-permit-planning",
        title: "Frederick basement approvals and room choices",
        paragraphs: [
          "The county guide lists a basement finish without a kitchen as eligible for expedited review. Confirm that route with the permit office for the property before assuming a room layout qualifies."
        ],
        links: [
          {
            href: "/permit-guides/frederick-county-md",
            label: "Frederick County and city permit routing"
          },
          {
            href: "/blog/frederick-md-home-improvement-permits-costs-2026",
            label: "Frederick remodeling permits and cost planning"
          },
          {
            href: "/service-areas/frederick-md",
            label: "Frederick remodeling services"
          }
        ]
      }
    ],
  },

  // ── BASEMENTS · NORTHERN VIRGINIA (region) ───────────────────────────────
  //
  // The one combo at region altitude, and the reason the altitude doc exists.
  // "basement remodeling northern virginia" 110/mo KD 0 $31 CPC, "basement
  // finishing northern virginia" 90/mo $99 CPC, "basement remodeling fairfax
  // va" 70/mo $132 CPC — against every town-level basement term in the same
  // market sitting below the reporting floor bar Alexandria and McLean.
  //
  // Round 21 adds jurisdiction guidance and a directory of the published
  // Virginia basement pages; local entries retain their own permit scope.
  //
  // Every figure below is an endpoint this site already publishes: $55,000 is
  // the low end of the Burke range, $400,000+ the high end of Great Falls.
  // No new price is introduced here — CLAUDE.md forbids it, and a regional
  // page inventing a regional number would be the easiest way to break it.
  'basements-northern-virginia': {
    // The title takes "basement remodeling" (110/mo) and the description takes
    // "basement finishing" (90/mo), so the page targets both head terms
    // without either field reading as a keyword list. The generic fallback
    // would say "Basements in Northern Virginia", which is neither term.
    metaTitle: 'Basement Remodeling in Northern Virginia | Real Elite',
    metaDescription:
      'Basement finishing across Fairfax, Loudoun and Alexandria. Published scope runs $55,000 in Burke to $400,000+ in Great Falls, itemized before work starts.',
    paragraphs: [
      "Northern Virginia's basement demand is regional before it is local, and the housing stock is why. Fairfax County, Loudoun County and the city of Alexandria were built out largely between the 1960s and the 2000s on full-height unfinished lower levels with walkout or areaway access — square footage the house already has, already heats, and is not using. A homeowner in Vienna, Burke, Ashburn or Belle Haven is usually not shopping for a Vienna contractor or a Burke contractor; they are shopping for someone who finishes lower levels in Northern Virginia, and they narrow down afterwards.",
      "The technical order of work is the same across the region, and the sequence matters more than the finish schedule. Moisture and vapor control come first: perimeter inspection, sump pump and battery backup verification, and dimple-mat or insulated subfloor systems where the slab condition calls for them. The shortcut taken there is the one that resurfaces three years later as a mold problem behind finished cabinetry. From there it is code-compliant framing and egress where bedrooms are planned. We coordinate the licensed electrician for the lower-level wiring and zoned lighting, and the licensed HVAC contractor for an extension or a dedicated mini-split where the existing system will not carry the added load, and we schedule their inspections. Surround pre-wire stays with that electrician. Millwork and finishes are what make the space read as a room rather than a finished basement.",
      'Budget varies more by house than by town, which is the honest version of a regional price. Across Northern Virginia, finished lower-level scope runs from $55,000 at the smaller Burke and Reston end to $400,000+ for an estate-scale Great Falls build with a media room, wine room and second entertaining kitchen. Most Fairfax and Loudoun County projects land between those poles, and the variables that move a number are square footage, the feature mix, and how much millwork and stone the build carries. Estimates are issued line by line — framing, electrical, plumbing, HVAC, insulation, drywall, flooring, millwork, stone and finishes broken out separately — so the figure can be read rather than taken on trust.',
      "Permitting is the one part of a Northern Virginia basement that is genuinely not regional. Fairfax County, Loudoun County and the City of Alexandria each run their own permit and inspection process, and a lower level with bedrooms, a bath or a bar needs framing, electrical, plumbing, mechanical and final inspections in whichever jurisdiction the house sits in. Family-run by brothers Jose and Miguel. Miguel is a U.S. military veteran and Purple Heart recipient. Real Elite Contracting is headquartered in Martinsburg, West Virginia, and serves West Virginia, Virginia, Maryland and Pennsylvania.",
    ],
    // §2.3 of the architecture doc. The Loudoun luxury-basement guide covers
    // the room programme and finish tiers — theatre, wet bar, wine room, guest
    // suite — which this page deliberately does not, because it is a hiring
    // page and that is a research question. Different intent, so linking it
    // adds a reason to stay rather than a competing landing page.
    relatedGuideSlugs: ['luxury-basement-finishing-loudoun-northern-virginia-2026'],
    sections: [
      {
        id: "additional-virginia-basements",
        title: "Additional Virginia basement locations",
        paragraphs: [
          "Considering a lower level in one of these Virginia communities? Use the matching service information below to prepare questions for the house, rather than carrying a Fairfax or Loudoun filing assumption into a different jurisdiction."
        ],
        links: [
          { href: "/services/basements/delaplane-va", label: "Delaplane basement remodeling" },
          {
            href: "/services/basements/berryville-va",
            label: "Berryville basement remodeling"
          },
          {
            href: "/services/basements/the-plains-va",
            label: "The Plains basement remodeling"
          },
          {
            href: "/services/basements/upperville-va",
            label: "Upperville basement remodeling"
          },
          {
            href: "/services/basements/marshall-va",
            label: "Marshall basement remodeling"
          },
          {
            href: "/services/basements/warrenton-va",
            label: "Warrenton basement remodeling"
          }
        ]
      },
      {
        id: "local-basement-pages",
        title: "Northern Virginia basement finishing by location",
        paragraphs: [
          "Find basement finishing by community or county below. Compare the local scope and permit context, then confirm the jurisdiction for your property before choosing an application."
        ],
        links: [
          { href: "/services/basements/warrenton-va", label: "Basement finishing in Warrenton" },
          { href: "/services/basements/marshall-va", label: "Basement finishing in Marshall" },
          { href: "/services/basements/the-plains-va", label: "Basement finishing in The Plains" },
          { href: "/services/basements/upperville-va", label: "Basement finishing in Upperville" },
          {
            href: "/services/basements/leesburg-va",
            label: "Basement finishing in Leesburg"
          },
          {
            href: "/services/basements/ashburn-va",
            label: "Basement finishing in Ashburn"
          },
          {
            href: "/services/basements/loudoun-county-va",
            label: "Basement finishing in Loudoun County"
          },
          {
            href: "/services/basements/purcellville-va",
            label: "Basement finishing in Purcellville"
          },
          {
            href: "/services/basements/lansdowne-va",
            label: "Basement finishing in Lansdowne"
          },
          {
            href: "/services/basements/waterford-va",
            label: "Basement finishing in Waterford"
          },
          {
            href: "/services/basements/hamilton-va",
            label: "Basement finishing in Hamilton"
          },
          {
            href: "/services/basements/mclean-va",
            label: "Basement finishing in McLean"
          },
          {
            href: "/services/basements/alexandria-va",
            label: "Basement finishing in Alexandria"
          },
          {
            href: "/services/basements/vienna-va",
            label: "Basement finishing in Vienna"
          },
          {
            href: "/services/basements/great-falls-va",
            label: "Basement finishing in Great Falls"
          },
          {
            href: "/services/basements/reston-va",
            label: "Basement finishing in Reston"
          },
          {
            href: "/services/basements/arlington-va",
            label: "Basement finishing in Arlington"
          },
          {
            href: "/services/basements/catharpin-va",
            label: "Basement finishing in Catharpin"
          },
          {
            href: "/services/basements/broad-run-va",
            label: "Basement finishing in Broad Run"
          },
          {
            href: "/services/basements/fairfax-va",
            label: "Basement finishing in Fairfax"
          },
          {
            href: "/services/basements/dunn-loring-va",
            label: "Basement finishing in Dunn Loring"
          },
          {
            href: "/services/basements/fairfax-station-va",
            label: "Basement finishing in Fairfax Station"
          },
          {
            href: "/services/basements/oakton-va",
            label: "Basement finishing in Oakton"
          },
          {
            href: "/services/basements/clifton-va",
            label: "Basement finishing in Clifton"
          },
          {
            href: "/services/basements/fort-hunt-va",
            label: "Basement finishing in Fort Hunt"
          },
          {
            href: "/services/basements/falls-church-va",
            label: "Basement finishing in Falls Church"
          },
          {
            href: "/services/basements/annandale-va",
            label: "Basement finishing in Annandale"
          },
          {
            href: "/services/basements/springfield-va",
            label: "Basement finishing in Springfield"
          },
          {
            href: "/services/basements/bluemont-va",
            label: "Basement finishing in Bluemont"
          }
        ]
      },
      {
        id: "permit-jurisdictions",
        title: "Choose the permit office before the room layout",
        paragraphs: [
          "A Northern Virginia basement plan starts with the property boundary: Loudoun uses LandMARC, while Fairfax County applications go to Land Development Services through PLUS. The independent cities of Fairfax and Falls Church have separate permit offices.",
          "Use the local page below to narrow the scope to your address, then bring the room list, any prior permit records, and questions about moisture or bedroom escape to a free site visit."
        ],
        links: [
          {
            href: "/permit-guides/fairfax-county-va",
            label: "Fairfax County permit requirements"
          },
          {
            href: "/permit-guides/loudoun-county-va",
            label: "Loudoun basement and zoning requirements"
          },
          {
            href: "/permit-guides/falls-church-city-of-fairfax-va",
            label: "Fairfax City and Falls Church permit offices"
          }
        ]
      }
    ],
  },

  // ── PURCELLVILLE, VA ─────────────────────────────────────────────────────
  'kitchens-purcellville-va': {
    h1: 'Kitchen Remodeling in Purcellville, VA',
    metaDescription:
      'Kitchen remodeling in Purcellville, VA for the historic village on Route 7. Town zoning comes before the county building permit.',
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Purcellville?',
        answer:
          'Inside town limits, the Town of Purcellville approves zoning before Loudoun County issues the building permit. A load-bearing opening needs stamped drawings on that county permit. Plumbing relocation needs a trade permit. Electrical relocation is a separately licensed trade.',
      },
      {
        question: 'Is a Purcellville address always inside town limits?',
        answer:
          'No. Wright Farm and Mayfair sit in the county Joint Land Management Area beside the town. We check the parcel before we file. Unincorporated parcels use LandMARC for building and zoning.',
      },
      {
        question: 'What does kitchen remodeling in Purcellville, VA cost?',
        answer:
          'We price every Purcellville project on a free written estimate for your home. The Loudoun kitchen cost guide cites HomeAdvisor national figures: a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. The written estimate prices this house.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Purcellville, VA starts with an older house, not a new-build package. The town is the historic village on Business Route 7 in western Loudoun: late-19th and early-20th century houses along Main Street, plus later lots. A small original kitchen can still have plaster, a single window, and a stack shared with the bath. We confirm the stack and the walls on site.',
      'A Purcellville mailing address is not always town limits. Wright Farm and Mayfair sit in the Joint Land Management Area. Inside town limits, town zoning is approved before Loudoun County issues the building permit. Outside town, building and zoning run through LandMARC. Opening a load-bearing wall needs stamped structural drawings. Moving a sink is a plumbing permit. Electrical relocation is a separately licensed trade, and Real Elite does not take electrical work. That scope stays on the estimate as its own line.',
      'The Loudoun kitchen cost guide cites HomeAdvisor national figures: a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Purcellville quote. Cabinets, counters, and any wall or plumbing move are separate lines. Cabinet lead time goes in the written timeline before demo.',
      'Lots outside the town sewer are often on well and septic. A kitchen that stays in the existing footprint is a different filing from a bedroom addition, which needs Loudoun Health Department approval before the building permit. We name which filing the parcel is before the estimate is a commitment.',
    ],
  },

  'bathrooms-purcellville-va': {
    h1: 'Bathroom Remodeling in Purcellville, VA',
    metaDescription:
      'Bathroom remodeling in Purcellville, VA for older village baths and later houses on Route 7. Town zoning when a county permit is required.',
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Purcellville?',
        answer:
          'Plumbing or electrical relocation needs a Loudoun County trade permit. Inside town limits, town zoning is approved before the county releases a building permit. A bath that does not change a window or an exterior wall usually stays off association review. Unincorporated parcels, including the Joint Land Management Area, use LandMARC.',
      },
      {
        question: 'What does bathroom remodeling in Purcellville, VA cost?',
        answer:
          'We price every Purcellville bathroom on a free written estimate for your home. Waterproofing, the shower pan, tile, and any plumbing move are separate lines on the written estimate. The Loudoun primary-bathroom cost guide is a nearby-market reference, not a quote for this house.',
      },
      {
        question: 'Do older Purcellville baths need a different scope?',
        answer:
          'Often, yes. A village bath can be a small room with plaster and a stack that also serves the kitchen. We open the wall and confirm the substrate before the finish schedule is locked. A later house on Route 7 is a different layout, and we price that house, not the village next door.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Purcellville, VA is a wet-area job in an older town. The village along Main Street still has small original baths: plaster, a tight footprint, and plumbing that was never laid out for a curbless shower. Later houses on Route 7 are a separate plan. We read the room we are standing in.',
      'Inside town limits, town zoning comes before the Loudoun County building permit when the work needs one. Wright Farm and Mayfair are not automatically in town. They sit in the Joint Land Management Area, and those parcels use LandMARC. A vanity move is a plumbing relocation. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work.',
      'Every Purcellville bathroom is priced on a free written estimate for your home. A nearby-market range is only a planning guide. Waterproofing and slope-to-drain are in the written scope. The estimate is line-itemed. County inspections, when a permit is required, run rough plumbing, then final.',
      'A new window or skylight is exterior work and a different review from an interior tile job. Lots off the town sewer are often on well and septic. That matters for a bedroom addition, not for a bath that keeps the existing stack. We say which one the project is.',
    ],
  },

  'basements-purcellville-va': {
    h1: 'Basement Finishing in Purcellville, VA',
    metaDescription:
      'Basement finishing in Purcellville, VA. Town zoning first. Typical county path is 1% plus a $65 minimum.',
    faqs: [
      {
        question: 'Who permits basement finishing in Purcellville, VA?',
        answer:
          'Inside town limits, the Town approves zoning before Loudoun County releases the building permit. Unincorporated parcels, including Wright Farm and Mayfair in the Joint Land Management Area, use LandMARC. Typical Finished Basement Details cannot be used if the job alters a load-bearing wall, an exterior wall, a beam, or a column.',
      },
      {
        question: 'What does a finished basement in Purcellville cost?',
        answer:
          'The Ashburn and Leesburg cost guide cites Mayflower Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are one contractor’s planning ranges, not a Purcellville average and not a Real Elite price. Published Typical fees are 1% of construction cost excluding electrical, mechanical, plumbing, and gas, with a $65 minimum.',
      },
      {
        question: 'Can a Purcellville lower level include a bedroom?',
        answer:
          'Only with an emergency egress window that meets the code dimensions on the plans. That opening is exterior work. On a well-and-septic lot, adding a bedroom also needs Loudoun Health Department approval before the building permit. An existing window does not, by itself, make the room a legal bedroom.',
      },
    ],
    paragraphs: [
      'Basement finishing in Purcellville, VA follows the western Loudoun corridor, not an Ashburn subdivision. The town is a historic village on Route 7. Some older houses have low cellars and stone or block foundations. Later lots have a conventional unfinished lower level. A Purcellville mailing address can still sit outside town limits, in the Joint Land Management Area at Wright Farm or Mayfair. We check the parcel before we file.',
      'Inside town limits the order is fixed: town zoning, then the Loudoun County building permit. The county will not release that permit until town zoning is approved. Outside town, building and zoning run through LandMARC. We install to the Virginia Uniform Statewide Building Code and the approved Typical Detail or stamped plans.',
      'Mayflower Virginia lists $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are that contractor’s ranges, not a Real Elite price and not a Purcellville average. Loudoun’s Typical basement fee is 1% of construction cost excluding electrical, mechanical, plumbing, and gas, with a $65 minimum.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Mayflower Virginia publishes Northern Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. These are one contractor’s planning ranges, not Real Elite prices and not a western Loudoun average.',
          'A village cellar with limited headroom is not the same scope as a full-height walkout. Do not apply the Ashburn tier table to a Main Street house and call it a quote. The written estimate is the number for the foundation in front of us.',
        ],
        links: [
          {
            href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026',
            label: 'Ashburn and Leesburg basement cost guide',
          },
          {
            href: '/services/basements/loudoun-county-va',
            label: 'Basement finishing Loudoun County',
          },
        ],
      },
      {
        id: 'timeline',
        title: 'Timeline',
        paragraphs: [
          'The schedule starts with the parcel. Town limits add a zoning step that a Joint Land Management Area lot does not. Finish selections stay off the written timeline until that path is named. After approvals, the calendar depends on scope, selections, and crew availability. We put that schedule in writing before demo.',
        ],
        links: [
          {
            href: '/blog/luxury-basement-finishing-loudoun-northern-virginia-2026',
            label: 'Luxury basement finishing guide',
          },
        ],
      },
      {
        id: 'egress',
        title: 'Egress',
        paragraphs: [
          'A bedroom needs an emergency egress window. Sill height, opening size, and the window well go on the plans. On an older Purcellville foundation that cut can be the hard part of the job, and it is exterior work. The cost guide says to check the escape arrangement before calling the room a bedroom. Moisture comes first: a perimeter check, a sump if one exists, and vapor control under the finish floor.',
        ],
        links: [
          {
            href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026',
            label: 'Cost guide: bedroom escape',
          },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'County work has two paths: Typical Finished Basement Details, or a complete plan set. Typical cannot be used if the job alters a load-bearing wall, an exterior wall, a beam, or a column. Published Typical fees are 1% of construction cost excluding electrical, mechanical, plumbing, and gas, with a $65 minimum. Full plans add a published $130 plan review fee. A kitchen in the basement adds a published $165 county zoning fee. Trade permits are separate. Inside town, those county fees still wait on town zoning.',
        ],
        links: [
          {
            href: '/blog/loudoun-county-permits-hoa-guide-2026',
            label: 'Loudoun County permits and HOA guide',
          },
          {
            href: '/service-areas/purcellville-va',
            label: 'Purcellville service area',
          },
        ],
      },
    ],
  },

  // ── LANSDOWNE, VA ────────────────────────────────────────────────────────
  'kitchens-lansdowne-va': {
    h1: 'Kitchen Remodeling in Lansdowne, VA',
    metaDescription:
      'Kitchen remodeling in Lansdowne, VA for established houses near Leesburg and the Potomac. A Leesburg address is not Town zoning.',
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Lansdowne?',
        answer:
          'Lansdowne is unincorporated Loudoun County. Building and zoning run through LandMARC, not the Town of Leesburg. A load-bearing opening needs stamped drawings and a county building permit. Plumbing relocation needs a trade permit. Association review usually applies only if a window or other exterior element changes.',
      },
      {
        question: 'Does a Leesburg mailing address put the house in the Town of Leesburg?',
        answer:
          'No. Many Lansdowne houses use a Leesburg address and sit east of town along Route 7, near the Potomac. We check the parcel. Town of Leesburg zoning does not apply to an unincorporated Lansdowne lot.',
      },
      {
        question: 'What does kitchen remodeling in Lansdowne, VA cost?',
        answer:
          'We price every Lansdowne project on a free written estimate for your home. The Loudoun kitchen cost guide cites HomeAdvisor national figures: a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Cabinets, counters, and any wall or plumbing move are lines on the written estimate.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Lansdowne, VA is work in an established community, not a price-shopped new subdivision. The houses are mostly 1990s and 2000s production and custom homes on public water and sewer, east of Leesburg along Route 7 and the Potomac. Many still have the builder kitchen: a peninsula, stock cabinets, and a dining wall that may or may not be the one you can open.',
      'A Leesburg mailing address does not make the parcel Town of Leesburg. Lansdowne is unincorporated Loudoun County. Building and zoning run through LandMARC. Opening a load-bearing wall needs stamped structural drawings and a county building permit. Moving a sink or a gas range is a trade permit. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work; a licensed electrician handles that part.',
      'We price every kitchen on a free written estimate for your home, so we don\'t list a fixed Lansdowne price. For planning, the Loudoun kitchen cost guide cites HomeAdvisor’s national typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those figures are national, not a quote for this house. Cabinet lead time is named before demo.',
      'A county permit is not association approval. Lansdowne has more than one association. We identify the one that governs the address and use its current packet when a window or other exterior element changes. An interior kitchen that leaves the outside alone is a different track. The community is on public water and sewer, so this is not a well-and-septic filing.',
    ],
  },

  'bathrooms-lansdowne-va': {
    h1: 'Bathroom Remodeling in Lansdowne, VA',
    metaDescription:
      'Bathroom remodeling in Lansdowne, VA for established houses near the Potomac. County permits through LandMARC, not the Town of Leesburg.',
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Lansdowne?',
        answer:
          'Loudoun County, through LandMARC, when the work needs a building permit. Lansdowne is unincorporated. A Leesburg mailing address does not move the parcel into the Town of Leesburg. Plumbing relocation needs a trade permit. Association review usually applies only if a window, skylight, or other exterior element changes.',
      },
      {
        question: 'What does bathroom remodeling in Lansdowne, VA cost?',
        answer:
          'We price every Lansdowne bathroom on a free written estimate for your home. Waterproofing, the shower assembly, tile, and any plumbing move are separate lines on the written estimate. The Loudoun primary-bathroom cost guide is a nearby-market reference, not a quote for this house.',
      },
      {
        question: 'Are Lansdowne primary baths still the builder layout?',
        answer:
          'Many 1990s and 2000s houses still have the original primary bath: a tub-shower, a builder vanity, and a fan that does not clear the room. Replacing that is a different job from moving the stack. We open the wall and confirm the substrate before the finish schedule is locked.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Lansdowne, VA is a wet-area rebuild in an established house near Leesburg and the Potomac. The community is unincorporated Loudoun County. The housing is mostly 1990s and 2000s, on public water and sewer, and a lot of primary baths are still the builder tub, the builder vanity, and a fan that was never sized for a steam shower.',
      'A Leesburg mailing address is not Town of Leesburg zoning. Building and zoning run through LandMARC. A shower conversion needs a sloped pan, a waterproofing layer, and a drain that is already in the right place or is moved on a permit. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work.',
      'We price every Lansdowne bathroom on a free written estimate for your home. Waterproofing and slope-to-drain are in the written scope. The estimate is line-itemed. The schedule depends on scope, selections, permits, and how much of the existing tile has to come out.',
      'Association review usually applies only when the bath changes a window, skylight, or other exterior element. There is more than one association in Lansdowne. We confirm which one governs the address and use its current standards. A county permit is not that approval.',
    ],
  },

  'basements-lansdowne-va': {
    h1: 'Basement Finishing in Lansdowne, VA',
    metaDescription:
      'Basement finishing in Lansdowne, VA. Unincorporated Loudoun, through LandMARC. Typical path is 1% plus a $65 minimum.',
    faqs: [
      {
        question: 'Who permits basement finishing in Lansdowne, VA?',
        answer:
          'Loudoun County, through LandMARC. Lansdowne is unincorporated. A Leesburg mailing address does not send the permit to the Town of Leesburg. Typical Finished Basement Details cannot be used if the job alters a load-bearing wall, an exterior wall, a beam, or a column.',
      },
      {
        question: 'Does the association review an indoor basement?',
        answer:
          'Usually only when the work cuts a new window, door, or window well. That opening is exterior. Lansdowne has more than one association, so we identify the one for the address and use its current packet. A county permit is not association approval.',
      },
      {
        question: 'What does a finished basement in Lansdowne cost?',
        answer:
          'The Ashburn and Leesburg cost guide cites Mayflower Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are one contractor’s planning ranges, not a Lansdowne average and not a Real Elite price. Published Typical fees are 1% of construction cost excluding electrical, mechanical, plumbing, and gas, with a $65 minimum.',
      },
    ],
    paragraphs: [
      'Basement finishing in Lansdowne, VA is the unfinished lower level that came with a 1990s or 2000s house east of Leesburg, along Route 7 and the Potomac. The community is established and on public water and sewer. It is not a new-build subdivision and it is not a well-and-septic village. Many of these houses still have an open basement with builder mechanicals and a rough-in that may or may not be where the bath should go.',
      'Lansdowne is unincorporated Loudoun County. A Leesburg mailing address does not make it Town of Leesburg. Building and zoning run through LandMARC. There is no town zoning step. We install to the Virginia Uniform Statewide Building Code and the approved Typical Detail or stamped plans, and we document each inspection.',
      'Mayflower Virginia lists $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are that contractor’s ranges, not a Real Elite price and not a Lansdowne average. Loudoun’s Typical basement fee is 1% of construction cost excluding electrical, mechanical, plumbing, and gas, with a $65 minimum. An egress cut is exterior work, so the association packet runs in parallel when a bedroom is in the plan.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'For planning a Lansdowne lower level, our Ashburn and Leesburg basement cost guide shows typical regional ranges. Mayflower Virginia’s Northern Virginia tiers are $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. These are one contractor’s planning ranges, not Real Elite prices.',
          'Price the house: ceiling height under the first-floor framing, whether a bath rough-in exists, and whether a bedroom needs a new window well on the Potomac side of the lot.',
        ],
        links: [
          {
            href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026',
            label: 'Ashburn and Leesburg basement cost guide',
          },
          {
            href: '/services/basements/leesburg-va',
            label: 'Basement finishing Leesburg VA',
          },
        ],
      },
      {
        id: 'timeline',
        title: 'Timeline',
        paragraphs: [
          'There is no Town of Leesburg zoning wait on an unincorporated Lansdowne lot. The calendar still depends on county review, association review when an egress opening is cut, finish selections, and crew availability. We write that sequence down before demo.',
        ],
        links: [
          {
            href: '/blog/luxury-basement-finishing-loudoun-northern-virginia-2026',
            label: 'Luxury basement finishing guide',
          },
        ],
      },
      {
        id: 'egress',
        title: 'Egress',
        paragraphs: [
          'A bedroom needs an emergency egress window anywhere in the county. In Lansdowne that cut is often the first exterior change the association sees. Sill height, opening size, and the window well go on the plans. An existing window’s presence does not establish compliance. Moisture comes first: perimeter check, sump if one exists, vapor control under the finish floor.',
        ],
        links: [
          {
            href: '/blog/luxury-basement-finishing-loudoun-northern-virginia-2026',
            label: 'Luxury guide: egress',
          },
          {
            href: '/blog/hoa-approval-remodels-brambleton-lansdowne-ashburn-farm-2026',
            label: 'Lansdowne association review',
          },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Every finished basement needs a Loudoun County building and zoning application through LandMARC, plus trade permits for electrical, plumbing, mechanical, and gas when those systems are in the job. Published Typical fees are 1% of construction cost excluding those trades, with a $65 minimum. Full plans add a published $130 plan review fee. A kitchen in the basement adds a published $165 zoning fee. Typical details cannot replace plans when the job alters a load-bearing wall, an exterior wall, a beam, or a column. The association application is a separate track when the egress opening changes the outside.',
        ],
        links: [
          {
            href: '/blog/loudoun-county-permits-hoa-guide-2026',
            label: 'Loudoun County permits and HOA guide',
          },
          {
            href: '/service-areas/lansdowne-va',
            label: 'Lansdowne service area',
          },
        ],
      },
    ],
  },

  // ── ROUND 4: CLOSE-IN ESTABLISHED TOWNS ─────────────────────────────────
  'kitchens-waterford-va': {
    h1: 'Kitchen Remodeling in Waterford, VA',
    metaDescription:
      'Kitchen remodeling in Waterford, VA for the historic village. Exterior changes in the county district need a certificate.',
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Waterford?',
        answer:
          'Waterford is unincorporated Loudoun County. Building and zoning run through LandMARC. A load-bearing opening needs stamped drawings. Plumbing relocation needs a trade permit. Electrical relocation is a separately licensed trade, and Real Elite does not take electrical work.',
      },
      {
        question: 'Does the historic district review an interior kitchen?',
        answer:
          'Loudoun County\'s Waterford Historic and Cultural Conservation District covers the central village. Most exterior changes there need a Certificate of Appropriateness from the Historic District Review Committee. An interior kitchen that leaves the outside alone is not that exterior review. A new window or an addition is.',
      },
      {
        question: 'What does kitchen remodeling in Waterford, VA cost?',
        answer:
          'We price every Waterford kitchen on a free written estimate for that house. The Loudoun kitchen cost guide cites HomeAdvisor national figures: a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Waterford quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Waterford, VA starts in an unincorporated village northwest of Leesburg, not in a town zoning office. The county historic district covers the central village. A kitchen that stays inside the existing walls is a different filing from a new window or a bump-out on Main Street or Second Street.',
      'Building and zoning run through LandMARC. Opening a bearing wall needs stamped structural drawings. Moving a sink is a plumbing permit. Electrical relocation stays a separately licensed trade. Real Elite does not take electrical work; a licensed electrician handles that part.',
      'Many village and edge lots are on well and septic. A kitchen that keeps the existing footprint is not the bedroom-addition filing that needs Loudoun Health Department approval first. We name which filing the parcel is before the estimate is a commitment. The Loudoun kitchen cost guide cites HomeAdvisor national figures of $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Waterford quote.',
    ],
  },

  'bathrooms-waterford-va': {
    h1: 'Bathroom Remodeling in Waterford, VA',
    metaDescription:
      'Bathroom remodeling in Waterford, VA for older village baths. Exterior changes in the central historic district need a certificate.',
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Waterford?',
        answer:
          'Loudoun County, through LandMARC, when the work needs a building or trade permit. Waterford is unincorporated. A vanity move is a plumbing relocation. Electrical relocation is a separately licensed trade.',
      },
      {
        question: 'Does a Waterford bath need historic review?',
        answer:
          'Only when the work changes the outside of a house in the county\'s Waterford Historic and Cultural Conservation District. That district covers the central village. An interior tile job that leaves the windows and walls as they are stays off that certificate.',
      },
      {
        question: 'What does bathroom remodeling in Waterford, VA cost?',
        answer:
          'We price every Waterford bathroom on a free written estimate for that house. Waterproofing, the shower pan, tile, and any plumbing move are separate lines. The Loudoun primary-bathroom cost guide is a nearby-market reference, not a quote for this house.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Waterford, VA is a wet-area job in a small historic village. Original baths along the central streets are tight rooms with plaster and a stack that may also serve the kitchen. Houses on the village edge are a separate plan. We read the room we are standing in.',
      'The county historic district covers the central village, and most exterior changes there need a Certificate of Appropriateness before work starts. A shower conversion that stays inside, with a sloped pan and a waterproofing layer, is not that exterior filing. A new window is. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work.',
      'Every Waterford bathroom is priced on a free written estimate. Waterproofing and slope-to-drain are in the written scope. Lots on well and septic matter when a bedroom is added, not when the bath keeps the existing stack. We say which one the project is.',
    ],
  },

  'basements-waterford-va': {
    h1: 'Basement Finishing in Waterford, VA',
    metaDescription:
      'Basement finishing in Waterford, VA. Loudoun County permit. Typical fee is 1% plus a $65 minimum.',
    faqs: [
      {
        question: 'Who permits basement finishing in Waterford, VA?',
        answer:
          'Loudoun County, through LandMARC. Waterford is unincorporated, so there is no town zoning step. Typical Finished Basement Details cannot be used if the job alters a load-bearing wall, an exterior wall, a beam, or a column.',
      },
      {
        question: 'Does the historic district review a lower level?',
        answer:
          'An interior finish that leaves the outside alone does not need the Certificate of Appropriateness. An egress window or areaway in the central village is exterior work in the Waterford Historic and Cultural Conservation District, and that certificate comes first.',
      },
      {
        question: 'What does a finished basement in Waterford cost?',
        answer:
          'The Ashburn and Leesburg cost guide cites Mayflower Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are one contractor\'s planning ranges, not a Waterford average and not a Real Elite price. Published Typical fees are 1% of construction cost excluding electrical, mechanical, plumbing, and gas, with a $65 minimum.',
      },
    ],
    paragraphs: [
      'Basement finishing in Waterford, VA is often a low cellar or a stone foundation, not an Ashburn walkout. The village is unincorporated Loudoun County. Some houses at the edge have a conventional unfinished lower level. We check the foundation before we talk about a bedroom.',
      'There is no town zoning step. Building and zoning run through LandMARC. We install to the Virginia Uniform Statewide Building Code and the approved Typical Detail or stamped plans. An egress cut in the central historic district is exterior work and needs a Certificate of Appropriateness.',
      'Mayflower Virginia lists $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are that contractor\'s ranges, not a Real Elite price and not a Waterford average. Loudoun\'s Typical basement fee is 1% of construction cost excluding electrical, mechanical, plumbing, and gas, with a $65 minimum.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Mayflower Virginia publishes Northern Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. These are one contractor\'s planning ranges, not Real Elite prices and not a Waterford average. A village cellar with limited headroom is not the same scope as a full-height walkout.',
        ],
        links: [
          { href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026', label: 'Ashburn and Leesburg basement cost guide' },
          { href: '/service-areas/waterford-va', label: 'Waterford service area' },
        ],
      },
      {
        id: 'timeline',
        title: 'Timeline',
        paragraphs: [
          'Historic-district review applies when the lower level changes the outside of a house in the central village. An interior finish does not add that step. After the county path is named, the calendar depends on scope, selections, and crew availability. We put that schedule in writing before demo.',
        ],
      },
      {
        id: 'egress',
        title: 'Egress',
        paragraphs: [
          'A bedroom needs an emergency egress window. On an older Waterford foundation that cut can be the hard part of the job, and in the central district it is historic-review work. An existing window does not, by itself, make the room a legal bedroom. On a well-and-septic lot, adding a bedroom also needs Loudoun Health Department approval before the building permit.',
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'County work has two paths: Typical Finished Basement Details, or a complete plan set. Published Typical fees are 1% of construction cost excluding electrical, mechanical, plumbing, and gas, with a $65 minimum. Full plans add a published $130 plan review fee. A kitchen in the basement adds a published $165 county zoning fee.',
        ],
        links: [
          { href: '/blog/loudoun-county-permits-hoa-guide-2026', label: 'Loudoun County permits guide' },
        ],
      },
    ],
  },

  'kitchens-hamilton-va': {
    h1: 'Kitchen Remodeling in Hamilton, VA',
    metaDescription:
      'Kitchen remodeling in Hamilton, VA for the village on Route 7. Town zoning comes before the county building permit.',
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Hamilton?',
        answer:
          'Inside town limits, the Town of Hamilton approves zoning before Loudoun County issues the building permit. A load-bearing opening needs stamped drawings. Plumbing relocation needs a trade permit. Electrical relocation is a separately licensed trade.',
      },
      {
        question: 'Is Hamilton in a county historic district?',
        answer:
          'No. Hamilton is not one of Loudoun County\'s six historic overlay districts. A Hamilton mailing address can still sit outside town limits. We check the parcel. Unincorporated lots use LandMARC.',
      },
      {
        question: 'What does kitchen remodeling in Hamilton, VA cost?',
        answer:
          'We price every Hamilton kitchen on a free written estimate for that house. The Loudoun kitchen cost guide cites HomeAdvisor national figures: a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Hamilton quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Hamilton, VA is work in a small incorporated town on Route 7, between Purcellville and Leesburg. The core is a 19th-century village. Later houses toward the edges are a different plan, and many of those lots are on well and septic rather than town utilities.',
      'Inside town limits, town zoning is approved before Loudoun County issues the building permit. A Hamilton address is not automatically town limits. Outside town, building and zoning run through LandMARC. Opening a bearing wall needs stamped drawings. Real Elite does not take electrical work.',
      'A kitchen that stays in the existing footprint is a different filing from a bedroom addition, which needs Loudoun Health Department approval on a well-and-septic lot before the building permit. The Loudoun kitchen cost guide cites HomeAdvisor national figures of $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Cabinet lead time goes in the written timeline before demo.',
    ],
  },

  'bathrooms-hamilton-va': {
    h1: 'Bathroom Remodeling in Hamilton, VA',
    metaDescription:
      'Bathroom remodeling in Hamilton, VA for village baths and later houses on Route 7. Town zoning when a county permit is required.',
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Hamilton?',
        answer:
          'Plumbing relocation needs a Loudoun County trade permit. Inside town limits, town zoning is approved before the county releases a building permit. Hamilton is not in a county historic overlay. Unincorporated parcels use LandMARC.',
      },
      {
        question: 'What does bathroom remodeling in Hamilton, VA cost?',
        answer:
          'We price every Hamilton bathroom on a free written estimate for that house. Waterproofing, the shower pan, tile, and any plumbing move are separate lines. The Loudoun primary-bathroom cost guide is a nearby-market reference, not a quote for this house.',
      },
      {
        question: 'Do older Hamilton baths need a different scope?',
        answer:
          'Often. A village bath can be a small room with plaster and a shared stack. A later house on the edge of town is a different layout. We open the wall and confirm the substrate before the finish schedule is locked.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Hamilton, VA is a wet-area rebuild in an older Loudoun town. The village core still has small original baths. Houses toward Purcellville and Leesburg on Route 7 are a later layout. We price the room in front of us, not the next street over.',
      'Inside town limits, town zoning comes before the Loudoun County building permit when the work needs one. Hamilton is not one of the county\'s six historic overlay districts, so there is no county Certificate of Appropriateness for an ordinary interior bath. A new window is still exterior work and a different review.',
      'Every Hamilton bathroom is priced on a free written estimate. Waterproofing and slope-to-drain are in the written scope. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. Lots off the town sewer are often on well and septic, which matters for a bedroom addition and not for a bath that keeps the existing stack.',
    ],
  },

  'basements-hamilton-va': {
    h1: 'Basement Finishing in Hamilton, VA',
    metaDescription:
      'Basement finishing in Hamilton, VA. Town zoning, then the county permit. Typical fee is 1% plus a $65 minimum.',
    faqs: [
      {
        question: 'Who permits basement finishing in Hamilton, VA?',
        answer:
          'Inside town limits, the Town approves zoning before Loudoun County releases the building permit. Unincorporated parcels use LandMARC. Typical Finished Basement Details cannot be used if the job alters a load-bearing wall, an exterior wall, a beam, or a column.',
      },
      {
        question: 'Can a Hamilton lower level include a bedroom?',
        answer:
          'Only with an emergency egress window that meets the code dimensions on the plans. That opening is exterior work. On a well-and-septic lot, adding a bedroom also needs Loudoun Health Department approval before the building permit.',
      },
      {
        question: 'What does a finished basement in Hamilton cost?',
        answer:
          'The Ashburn and Leesburg cost guide cites Mayflower Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are one contractor\'s planning ranges, not a Hamilton average and not a Real Elite price. Published Typical fees are 1% of construction cost excluding electrical, mechanical, plumbing, and gas, with a $65 minimum.',
      },
    ],
    paragraphs: [
      'Basement finishing in Hamilton, VA follows the western Loudoun corridor on Route 7. The town is a small 19th-century village between Purcellville and Leesburg. Some older houses have low cellars. Later lots have a conventional unfinished lower level. A Hamilton mailing address can still sit outside town limits.',
      'Inside town limits the order is fixed: town zoning, then the Loudoun County building permit. Hamilton is not a county historic overlay, so an interior finish does not pick up a Certificate of Appropriateness. An egress window is still exterior work. Outside town, building and zoning run through LandMARC.',
      'Mayflower Virginia lists $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are that contractor\'s ranges, not a Real Elite price and not a Hamilton average. Loudoun\'s Typical basement fee is 1% of construction cost excluding electrical, mechanical, plumbing, and gas, with a $65 minimum.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Mayflower Virginia publishes Northern Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. These are one contractor\'s planning ranges, not Real Elite prices. A village cellar is not the Ashburn tier table.',
        ],
        links: [
          { href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026', label: 'Ashburn and Leesburg basement cost guide' },
          { href: '/service-areas/hamilton-va', label: 'Hamilton service area' },
        ],
      },
      {
        id: 'timeline',
        title: 'Timeline',
        paragraphs: [
          'Town limits add a zoning step that an unincorporated Hamilton-address lot does not. Finish selections stay off the written timeline until that path is named. After approvals, the calendar depends on scope, selections, and crew availability.',
        ],
      },
      {
        id: 'egress',
        title: 'Egress',
        paragraphs: [
          'A bedroom needs an emergency egress window anywhere in the county. On an older Hamilton foundation that opening is exterior work. An existing window does not establish compliance. Moisture comes first: a perimeter check, a sump if one exists, and vapor control under the finish floor.',
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Published Typical fees are 1% of construction cost excluding electrical, mechanical, plumbing, and gas, with a $65 minimum. Full plans add a published $130 plan review fee. A kitchen in the basement adds a published $165 county zoning fee. Inside town, those county fees still wait on town zoning.',
        ],
        links: [
          { href: '/blog/loudoun-county-permits-hoa-guide-2026', label: 'Loudoun County permits guide' },
        ],
      },
    ],
  },

  'kitchens-berryville-va': {
    h1: 'Kitchen Remodeling in Berryville, VA',
    metaDescription:
      'Kitchen remodeling in Berryville, VA. Clarke County issues the building permit, including inside the town.',
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Berryville?',
        answer:
          'Clarke County Building Department, at 101 Chalmers Court in Berryville, phone (540) 955-5112. The county reviews permits throughout Clarke County, including the towns of Berryville and Boyce. A zoning permit is a prerequisite, and the two reviews can run together. Inside the town, owners may also need the Town Planner.',
      },
      {
        question: 'Does the historic district review an interior kitchen?',
        answer:
          'Exterior work inside the Berryville Historic District needs a Certificate of Appropriateness from the town Architectural Review Board before the town zoning permit. The county still issues the building permit. The district is not the whole 22611 ZIP. An interior kitchen that leaves the outside alone is not that certificate.',
      },
      {
        question: 'What does kitchen remodeling in Berryville, VA cost?',
        answer:
          'We price every Berryville kitchen on a free written estimate for that house. The Loudoun kitchen cost guide cites HomeAdvisor national figures: a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Clarke County quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Berryville, VA is work in Clarke County\'s county seat, where the housing in ZIP 22611 has a Census median year built of 1981. That is established houses, not a new subdivision. A small older kitchen and a later house on the edge of town are different jobs.',
      'Clarke County Building Department issues the building permit for the county and for the towns of Berryville and Boyce. The counter is the first floor of 101 Chalmers Court. Planning staff on the second floor issue the zoning permit, which is required before the building permit, and the reviews can run at the same time. The county asks for 20 to 30 business days for plan review. Inside the town, call the Town Planner at (540) 955-4081 when the parcel is in town limits.',
      'A load-bearing opening needs stamped drawings. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. The Loudoun kitchen cost guide cites HomeAdvisor national figures of $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Berryville quote. The written estimate prices this house.',
    ],
  },

  'bathrooms-berryville-va': {
    h1: 'Bathroom Remodeling in Berryville, VA',
    metaDescription:
      'Bathroom remodeling in Berryville, VA. Clarke County permits the work. Historic review applies inside the town district.',
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Berryville?',
        answer:
          'Clarke County Building Department when the work needs a building or trade permit, including inside the Town of Berryville. Phone (540) 955-5112. Plumbing relocation is a trade permit. Inside the Berryville Historic District, exterior changes need the town Architectural Review Board first.',
      },
      {
        question: 'What does bathroom remodeling in Berryville, VA cost?',
        answer:
          'We price every Berryville bathroom on a free written estimate for that house. Waterproofing, the shower assembly, tile, and any plumbing move are separate lines. A nearby-market bathroom guide is a planning reference, not a quote for this house.',
      },
      {
        question: 'Is every Berryville bath in the historic district?',
        answer:
          'No. The Architectural Review Board reviews certificates inside the Berryville Historic District. ZIP 22611 is larger than that district and larger than the town. We check the parcel.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Berryville, VA is a wet-area job in Clarke County\'s older housing stock. ZIP 22611\'s median year built is 1981. Village baths near the historic district and later baths outside town are not the same room.',
      'The county Building Department at 101 Chalmers Court issues the building permit, including for houses inside the town. A shower that stays inside needs a sloped pan and a waterproofing layer. A new window inside the Berryville Historic District is exterior work: the Architectural Review Board certificate, then the town zoning permit, then the county building permit.',
      'Every Berryville bathroom is priced on a free written estimate. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. The schedule depends on scope, selections, the 20-to-30-business-day county review window, and whether the historic district is in the path.',
    ],
  },

  'basements-berryville-va': {
    h1: 'Basement Finishing in Berryville, VA',
    metaDescription:
      'Basement finishing in Berryville, VA. Clarke County issues the permit. A published tier starts at $55,000.',
    faqs: [
      {
        question: 'Who permits basement finishing in Berryville, VA?',
        answer:
          'Clarke County Building Department, 101 Chalmers Court, phone (540) 955-5112. That office covers the county and the towns of Berryville and Boyce. A zoning permit from county Planning is required and can be reviewed with the building permit. Inside the town, the Town Planner may also need to see the project.',
      },
      {
        question: 'Does an egress window need historic review?',
        answer:
          'When the opening is on a house inside the Berryville Historic District, yes. The town Architectural Review Board certificate comes before the town zoning permit. The county still issues the building permit. Houses outside that district do not use the town board.',
      },
      {
        question: 'What does a finished basement in Berryville cost?',
        answer:
          'The Ashburn and Leesburg cost guide cites Mayflower Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are one contractor\'s Northern Virginia planning ranges, not a Berryville average and not a Real Elite price. The written estimate prices this foundation.',
      },
    ],
    paragraphs: [
      'Basement finishing in Berryville, VA is a lower level in Clarke County, about 40 minutes from Martinsburg. The Census median year built for ZIP 22611 is 1981. Some houses have a full unfinished basement. Older village houses may have a low cellar. We look at the foundation before we name a bedroom.',
      'Clarke County issues the building permit at 101 Chalmers Court, including inside the Town of Berryville. Plan review is published at 20 to 30 business days. An interior finish on county land is county zoning plus the building permit. An egress opening inside the Berryville Historic District adds the town Architectural Review Board.',
      'Planning ranges cited on our Ashburn and Leesburg basement cost guide are Mayflower Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are that contractor\'s ranges, not a Real Elite price and not a Clarke County average. Headroom, moisture, and whether a bedroom needs a new well decide the Berryville number.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Mayflower Virginia publishes Northern Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. These are one contractor\'s planning ranges, not Real Elite prices and not a Berryville quote. Price the ceiling height and the moisture history in this house.',
        ],
        links: [
          { href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026', label: 'Ashburn and Leesburg basement cost guide' },
          { href: '/service-areas/berryville-va', label: 'Berryville service area' },
        ],
      },
      {
        id: 'timeline',
        title: 'Timeline',
        paragraphs: [
          'Clarke County asks for 20 to 30 business days for plan review after the application is in. A historic-district certificate, when the egress opening sits in the town district, comes before that county permit. We write the sequence down before demo.',
        ],
      },
      {
        id: 'egress',
        title: 'Egress',
        paragraphs: [
          'A bedroom needs an emergency escape opening that meets the code dimensions on the plans. In the Berryville Historic District that cut is exterior review. An existing window does not establish compliance. Moisture control comes before finishes.',
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'File with Clarke County Building Department at 101 Chalmers Court, phone (540) 955-5112, email permits@clarkecounty.gov. Zoning and building can be reviewed together. Inside the Town of Berryville, the Town Planner is at Suite A, (540) 955-4081. Boyce uses the same county building office and is a different town.',
        ],
      },
    ],
  },

  'kitchens-shepherdstown-wv': {
    h1: 'Kitchen Remodeling in Shepherdstown, WV',
    metaDescription:
      'Kitchen remodeling in Shepherdstown, WV for older houses on German Street and outside the corporation.',
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Shepherdstown?',
        answer:
          'Inside town limits, the Town of Shepherdstown issues project permits for construction and additions at Town Hall, 104 North King Street, and we confirm with the Town whether your kitchen needs one. Exterior work in the historic district needs a Certificate of Appropriateness from the Historic Landmarks Commission before the building permit. Outside the corporation, Jefferson County Office of Building Permits and Inspections at 116 East Washington Street, Suite 100, in Charles Town.',
      },
      {
        question: 'Does a Shepherdstown address always mean the town?',
        answer:
          'No. A Shepherdstown mailing address can sit in Jefferson County outside the corporation. We check the parcel before we file. County permits go to (304) 725-2998. The town office is a different counter.',
      },
      {
        question: 'What does kitchen remodeling in Shepherdstown, WV cost?',
        answer:
          'We price every Shepherdstown kitchen on a free written estimate for that house. Cabinets, counters, and any wall or plumbing move are separate lines. WV Contractor License WV062432.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Shepherdstown, WV is work in the oldest town in the state, founded in 1762, with Shepherd University beside the German Street corridor. Older houses here still have small original kitchens, plaster, and stacks that were never laid out for an island.',
      'Inside town limits, the Town of Shepherdstown handles project permits for construction and additions at 104 North King Street; we check with the Town what your remodel needs before work starts. Much of the town is in a historic district. Exterior changes there need a Certificate of Appropriateness from the Historic Landmarks Commission before the building permit. A kitchen that leaves the outside alone is not that certificate. A new window or a bump-out is.',
      'Outside the corporation, Jefferson County takes remodeling permits at 116 East Washington Street, Suite 100, in Charles Town, phone (304) 725-2998. Applications are not taken in after 4:30 p.m. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. WV Contractor License WV062432. The written estimate is the number for this house.',
    ],
  },

  'bathrooms-shepherdstown-wv': {
    h1: 'Bathroom Remodeling in Shepherdstown, WV',
    metaDescription:
      'Bathroom remodeling in Shepherdstown, WV. Town permit inside the corporation. County permit outside it.',
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Shepherdstown?',
        answer:
          'Inside town, we confirm with the Town at 104 North King Street whether your bathroom needs a project permit; construction and additions do. Exterior work in the historic district needs the Historic Landmarks Commission certificate first. Outside town, Jefferson County at 116 East Washington Street, Suite 100, Charles Town, phone (304) 725-2998.',
      },
      {
        question: 'What does bathroom remodeling in Shepherdstown, WV cost?',
        answer:
          'We price every Shepherdstown bathroom on a free written estimate for that house. Waterproofing, tile, and any plumbing move are separate lines. WV Contractor License WV062432.',
      },
      {
        question: 'Do German Street baths need historic review?',
        answer:
          'When the work changes the exterior of a house in the town historic district, yes. The certificate comes before the town building permit. An interior bath that leaves the windows and walls as they are is not that filing. Confirm the parcel is inside the corporation first.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Shepherdstown, WV means a wet-area rebuild in an older house, often a tight bath off a German Street or King Street plan, or a later house toward Shepherd Grade. The university town and the county land around it are not the same permit counter.',
      'Inside town limits, construction and additions need a Town project permit, and we confirm with the Town what an interior remodel needs. The Historic Landmarks Commission issues the Certificate of Appropriateness for exterior work in the historic district, and that certificate comes before the building permit. A combined application covers a project that is both inside the corporation and inside the district.',
      'A shower conversion needs a sloped pan and a waterproofing layer. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. WV Contractor License WV062432. County land uses the Jefferson County office in Charles Town, not Town Hall.',
    ],
  },

  'basements-shepherdstown-wv': {
    h1: 'Basement Finishing in Shepherdstown, WV',
    metaDescription:
      'Basement finishing in Shepherdstown, WV. Town permit in the corporation. Published egress range is $3,500 to $6,500.',
    faqs: [
      {
        question: 'Who permits basement finishing in Shepherdstown, WV?',
        answer:
          'Inside town limits, we confirm with the Town at 104 North King Street which permits your basement needs; construction and additions need a Town project permit. An areaway or egress opening in the historic district needs the Historic Landmarks Commission certificate before the building permit. Outside the corporation, Jefferson County lists finished basements among the work that needs a permit, at 116 East Washington Street, Suite 100, Charles Town.',
      },
      {
        question: 'What does an egress window cost here?',
        answer:
          'The Eastern Panhandle egress guide publishes an installed range of $3,500 to $6,500. That is the window and well, not the whole basement, and it is not a Real Elite price for the finish. The written estimate prices this foundation.',
      },
      {
        question: 'Can a Shepherdstown cellar be a bedroom?',
        answer:
          'Only with an emergency escape opening that meets the code dimensions on the plans. An existing window does not establish that. In the town historic district the new opening is exterior review. On county land it is a Jefferson County permit.',
      },
    ],
    paragraphs: [
      'Basement finishing in Shepherdstown, WV is often a low older cellar near German Street, or a conventional lower level on a later lot outside the original town. A Shepherdstown mailing address does not decide which one, and it does not decide the permit counter.',
      'Inside town limits, the Town issues project permits for construction and additions, and we confirm with the Town what your basement needs. Jefferson County, for land outside town, lists finished basements, remodeling, and additions at the Office of Building Permits and Inspections, 116 East Washington Street, Suite 100, Charles Town, phone (304) 725-2998. No applications after 4:30 p.m.',
      'Our Eastern Panhandle egress guide publishes $3,500 to $6,500 installed for the window and well. That figure is not the basement finish and not a Real Elite price. WV Contractor License WV062432. Moisture comes before drywall. The written estimate is the number for this house.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'The egress window, when a bedroom is in the plan, is published in the Eastern Panhandle guide at $3,500 to $6,500 installed. That is one line. The finish itself is priced on the written estimate for this foundation, not copied from a Loudoun tier table.',
        ],
        links: [
          { href: '/blog/basement-egress-window-cost-eastern-panhandle-2026', label: 'Eastern Panhandle egress window guide' },
          { href: '/service-areas/shepherdstown-wv', label: 'Shepherdstown service area' },
        ],
      },
      {
        id: 'timeline',
        title: 'Timeline',
        paragraphs: [
          'Town historic review, when the opening changes the outside, comes before the town building permit. County land skips the Historic Landmarks Commission and uses the Charles Town counter. We write that sequence down before demo.',
        ],
      },
      {
        id: 'egress',
        title: 'Egress',
        paragraphs: [
          'A legal bedroom needs an emergency escape opening. The Eastern Panhandle guide puts the installed window and well at $3,500 to $6,500, depending on how deep the cut is. An existing window does not establish compliance.',
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Town Hall is 104 North King Street. The combined application covers projects inside both the corporation and the historic district. Jefferson County\'s office is 116 East Washington Street, Suite 100, Charles Town, (304) 725-2998, permits@jeffersoncountywv.org. WV Contractor License WV062432.',
        ],
      },
    ],
  },

  'kitchens-the-plains-va': {
    h1: 'Kitchen Remodeling in The Plains, VA',
    metaDescription:
      'Kitchen remodeling in The Plains, VA. Town zoning is $50, then Fauquier County inspects the building permit.',
    faqs: [
      {
        question: 'Who permits a kitchen remodel in The Plains?',
        answer:
          'Inside town, an approved Town zoning permit comes first. The published zoning and sign permit fee is $50. Fauquier County then provides the building inspections. Outside town, the county office at 16 Courthouse Square in Warrenton takes the building and zoning application. Phone (540) 422-8230.',
      },
      {
        question: 'Does every Plains kitchen need the Architectural Review Board?',
        answer:
          'The town says the Historic District includes all properties within the town, and improvements there need ARB approval. There is no ARB fee. An interior kitchen that does not change the exterior may still need the town zoning permit. Land outside the town is not the town historic district.',
      },
      {
        question: 'What does kitchen remodeling in The Plains, VA cost?',
        answer:
          'We price every Plains kitchen on a free written estimate for that house. The Loudoun kitchen cost guide cites HomeAdvisor national figures: a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Fauquier quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in The Plains, VA is work in a small incorporated Fauquier town, charter dated 1972, where ZIP 20198 is larger than the town. Census figures for the ZIP, not the town line, show a median year built of 1982, with the largest single group built in 1939 or earlier. That mix is older houses and later houses, not one kitchen.',
      'Inside town, the zoning and sign permit is required before the building permit and the published fee is $50. Fauquier County provides the building inspections from 16 Courthouse Square in Warrenton. The Historic District includes every property in the town. Exterior improvements need the Architectural Review Board, and that application has no fee. Town Hall is 6451 Main Street, phone (540) 364-4945.',
      'A Plains mailing address can sit outside the town. Those parcels skip the town ARB and use the county combined building and zoning application. The county zoning fee is $110, including the technology fee. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. HomeAdvisor national figures cited in the Loudoun kitchen guide run $14,589 to $41,559 typical. Those are not a Plains quote.',
    ],
  },

  'bathrooms-the-plains-va': {
    h1: 'Bathroom Remodeling in The Plains, VA',
    metaDescription:
      'Bathroom remodeling in The Plains, VA. Town historic review covers every property inside the town limits.',
    faqs: [
      {
        question: 'Who permits a bathroom remodel in The Plains?',
        answer:
          'Fauquier County issues the building permit. Inside town, an approved zoning permit is required first, published fee $50. Exterior improvements need the Architectural Review Board. Outside town, file at 16 Courthouse Square, Warrenton, (540) 422-8230.',
      },
      {
        question: 'What does bathroom remodeling in The Plains, VA cost?',
        answer:
          'We price every Plains bathroom on a free written estimate for that house. Waterproofing, tile, and any plumbing move are separate lines. A nearby-market bathroom guide is a planning reference, not a quote for this house.',
      },
      {
        question: 'Does the historic district cover the whole ZIP?',
        answer:
          'No. The town says the Historic District includes all properties within the town. ZIP 20198 extends into the county. County land does not use the town Architectural Review Board.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in The Plains, VA is a wet-area job in a town whose historic district covers every property inside the limits. Older baths in the village and later baths on county land in ZIP 20198 are different rooms and different filings.',
      'The town zoning permit, published at $50, comes before Fauquier County will inspect the building permit. Exterior changes need Architectural Review Board approval, and the ARB charges no fee. An interior shower that leaves the windows and siding alone is still checked against whether the parcel is inside the town.',
      'Every Plains bathroom is priced on a free written estimate. Waterproofing and slope-to-drain are in the written scope. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. Warrenton\'s town building counter is not this path.',
    ],
  },

  'basements-the-plains-va': {
    h1: 'Basement Finishing in The Plains, VA',
    metaDescription:
      'Basement finishing in The Plains, VA. Town zoning is $50, then the Fauquier County building permit.',
    faqs: [
      {
        question: 'Who permits basement finishing in The Plains, VA?',
        answer:
          'Fauquier County provides the building inspections. Inside town, an approved zoning permit is required first. The published town fee is $50. The county online portal accepts finished-basement permits. An egress opening inside town is an exterior improvement and needs the Architectural Review Board.',
      },
      {
        question: 'What does a finished basement in The Plains cost?',
        answer:
          'The Ashburn and Leesburg cost guide cites Mayflower Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are one contractor\'s planning ranges, not a Plains average and not a Real Elite price. The town zoning fee is $50. The county zoning fee outside town is $110, including the technology fee.',
      },
      {
        question: 'Can a lower level in The Plains include a bedroom?',
        answer:
          'Only with an emergency egress opening on the plans. Inside the town that opening is historic-district review because the district includes all properties in town. An existing window does not establish compliance.',
      },
    ],
    paragraphs: [
      'Basement finishing in The Plains, VA starts with which side of the town line the house is on. Inside town, every property is in the historic district. Outside town, ZIP 20198 is ordinary Fauquier County. Cellars in the older village houses and full-height lower levels on later lots are not the same scope.',
      'The town zoning and sign permit is $50 and is required before the county building permit. Fauquier County Department of Community Development is at 16 Courthouse Square, Warrenton, phone (540) 422-8230. In-person applications stop at 4:00 p.m. The county adopted the 2021 Virginia Uniform Statewide Building Code effective January 18, 2024.',
      'Mayflower Virginia tiers cited in the Ashburn and Leesburg guide are $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are that contractor\'s ranges, not a Real Elite price and not a Plains average. The written estimate prices this foundation.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Mayflower Virginia publishes Northern Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. These are one contractor\'s planning ranges, not Real Elite prices. The town zoning fee of $50 and the county zoning fee of $110 are permit fees, not the construction price.',
        ],
        links: [
          { href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026', label: 'Ashburn and Leesburg basement cost guide' },
          { href: '/service-areas/the-plains-va', label: 'The Plains service area' },
        ],
      },
      {
        id: 'timeline',
        title: 'Timeline',
        paragraphs: [
          'Architectural Review Board meetings are monthly. Exterior work inside town has to make that agenda before the county building permit. An interior finish that does not change the outside still needs the town zoning permit. We write the order down before demo.',
        ],
      },
      {
        id: 'egress',
        title: 'Egress',
        paragraphs: [
          'A bedroom needs an emergency escape opening. Inside The Plains that cut is an exterior improvement in a historic district that covers the whole town. County land outside town uses the county permit and does not use the town ARB.',
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Town Hall is 6451 Main Street, phone (540) 364-4945. County building permits are filed at 16 Courthouse Square, Warrenton, (540) 422-8230. The county portal accepts finished-basement permits. Delinquent real-estate taxes have to be paid before the county issues the permit.',
        ],
      },
    ],
  },

  'kitchens-upperville-va': {
    h1: 'Kitchen Remodeling in Upperville, VA',
    metaDescription:
      'Kitchen remodeling in Upperville, VA. Unincorporated Fauquier. County permits at 16 Courthouse Square.',
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Upperville?',
        answer:
          'Fauquier County Department of Community Development, 16 Courthouse Square, Warrenton, phone (540) 422-8230. Upperville is unincorporated. There is no town zoning step. A load-bearing opening needs stamped drawings. The county zoning fee is $110, including the technology fee.',
      },
      {
        question: 'Does the National Register district restrict a kitchen?',
        answer:
          'No. Fauquier County says National Register listing does not restrict private property, and the Board of Supervisors has not adopted a local historic overlay in the county. Warrenton and The Plains are the towns with their own overlay districts. Upperville is not those towns.',
      },
      {
        question: 'What does kitchen remodeling in Upperville, VA cost?',
        answer:
          'We price every Upperville kitchen on a free written estimate for that house. The Loudoun kitchen cost guide cites HomeAdvisor national figures: a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Upperville quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Upperville, VA is work in an unincorporated village on Route 50 at the Loudoun line. The Virginia Department of Historic Resources lists the Upperville Historic District on the National Register. That listing is not a local permit overlay. The kitchen in a village house and the kitchen in a later house on acreage are different plans.',
      'Building permits go to Fauquier County at 16 Courthouse Square in Warrenton, not to Loudoun LandMARC and not to a town hall. Office hours are 8:00 a.m. to 4:30 p.m., and in-person applications stop at 4:00 p.m. The county uses a combined building and zoning application. Zoning is required for most work, including some interior renovations. The zoning fee is $110, including the technology fee.',
      'Opening a bearing wall needs stamped drawings. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. HomeAdvisor national figures cited in the Loudoun kitchen guide are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are not an Upperville quote.',
    ],
  },

  'bathrooms-upperville-va': {
    h1: 'Bathroom Remodeling in Upperville, VA',
    metaDescription:
      'Bathroom remodeling in Upperville, VA. Fauquier County permits. National Register listing does not add a local board.',
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Upperville?',
        answer:
          'Fauquier County, at 16 Courthouse Square in Warrenton, phone (540) 422-8230. Plumbing relocation is a residential trade permit, and the county portal accepts those. There is no Upperville town counter.',
      },
      {
        question: 'What does bathroom remodeling in Upperville, VA cost?',
        answer:
          'We price every Upperville bathroom on a free written estimate for that house. Waterproofing, tile, and any plumbing move are separate lines. A nearby-market bathroom guide is a planning reference, not a quote for this house.',
      },
      {
        question: 'Is Upperville in Loudoun County for permits?',
        answer:
          'No. The village is in Fauquier County on the Loudoun line. Confirm the parcel. Loudoun LandMARC is the wrong office for a Fauquier parcel.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Upperville, VA is a wet-area rebuild in a Route 50 village that sits in Fauquier, not in a Loudoun town. Older baths in the National Register village and later baths on the surrounding lots are different layouts. The register listing does not create a design-review board.',
      'Fauquier County says National Register status places no obligations on private owners, and the Board has not adopted a county historic overlay. The permit is the county combined building and zoning application. A new window is still a building-permit question. It is not a Warrenton or Plains certificate.',
      'Every Upperville bathroom is priced on a free written estimate. Waterproofing and slope-to-drain are in the written scope. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. The county zoning fee is $110, including the technology fee.',
    ],
  },

  'basements-upperville-va': {
    h1: 'Basement Finishing in Upperville, VA',
    metaDescription:
      'Basement finishing in Upperville, VA. Fauquier County permit. The county zoning fee is $110.',
    faqs: [
      {
        question: 'Who permits basement finishing in Upperville, VA?',
        answer:
          'Fauquier County Department of Community Development, 16 Courthouse Square, Warrenton, phone (540) 422-8230. The county online portal accepts finished-basement permits. Upperville has no town zoning step. A building permit is required for renovations and alterations to an existing house.',
      },
      {
        question: 'Does the historic district review an egress window?',
        answer:
          'Not through a county overlay. The county says it has not adopted a local historic overlay, and National Register listing does not restrict private property. An egress opening is still a building-permit item. It is not the Warrenton Certificate of Appropriateness.',
      },
      {
        question: 'What does a finished basement in Upperville cost?',
        answer:
          'The Ashburn and Leesburg cost guide cites Mayflower Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are one contractor\'s planning ranges, not an Upperville average and not a Real Elite price. The county zoning fee is $110, including the technology fee.',
      },
    ],
    paragraphs: [
      'Basement finishing in Upperville, VA is a lower level in an unincorporated Fauquier village on Route 50. Some village houses have older cellars. Later houses on acreage may have a full unfinished basement. We look at the foundation before we talk about rooms.',
      'The permit counter is Fauquier County in Warrenton, phone (540) 422-8230. There is no municipal step. The 2021 Virginia Uniform Statewide Building Code took effect in the county on January 18, 2024. Delinquent real-estate taxes have to be paid before the county issues the permit.',
      'Mayflower Virginia tiers cited in the Ashburn and Leesburg guide are $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are that contractor\'s ranges, not a Real Elite price and not an Upperville average. The county zoning fee of $110 is a permit fee, not the construction price.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Mayflower Virginia publishes Northern Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. These are one contractor\'s planning ranges, not Real Elite prices. Ceiling height under the first floor decides more than the ZIP.',
        ],
        links: [
          { href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026', label: 'Ashburn and Leesburg basement cost guide' },
          { href: '/service-areas/upperville-va', label: 'Upperville service area' },
        ],
      },
      {
        id: 'timeline',
        title: 'Timeline',
        paragraphs: [
          'There is no town board waiting on an Upperville lot. The calendar is county review, selections, and crew availability. In-person applications are not accepted after 4:00 p.m. We put the schedule in writing before demo.',
        ],
      },
      {
        id: 'egress',
        title: 'Egress',
        paragraphs: [
          'A bedroom needs an emergency escape opening sized on the plans. National Register status does not replace that code item and does not add a local architectural board. An existing window does not establish compliance.',
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'File at 16 Courthouse Square, Warrenton, VA 20186, phone (540) 422-8230. The county portal accepts finished-basement permits and residential trade permits. The zoning fee is $110, including the technology fee. Confirm the parcel is Fauquier, not Loudoun, before filing.',
        ],
      },
    ],
  },

  'kitchens-marshall-va': {
    h1: 'Kitchen Remodeling in Marshall, VA',
    metaDescription:
      'Kitchen remodeling in Marshall, VA. Unincorporated Fauquier. County permits at 16 Courthouse Square.',
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Marshall?',
        answer:
          'Fauquier County Department of Community Development, 16 Courthouse Square, Warrenton, phone (540) 422-8230. Marshall is unincorporated. There is no town permit office. The county zoning fee is $110, including the technology fee.',
      },
      {
        question: 'Does Warrenton historic review apply in Marshall?',
        answer:
          'No. The Certificate of Appropriateness is for the Warrenton Historic District. Marshall is a different place in the same county. Do not use the town\'s 30-inch deck rule here either.',
      },
      {
        question: 'What does kitchen remodeling in Marshall, VA cost?',
        answer:
          'We price every Marshall kitchen on a free written estimate for that house. The Loudoun kitchen cost guide cites HomeAdvisor national figures: a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Marshall quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Marshall, VA is work in unincorporated Fauquier County, ZIP 20115. Census figures for the ZIP show a median year built of 1983 and mostly one-unit detached houses. That is established housing from the 1970s through the 2000s, not a new-build subdivision and not one architectural style.',
      'There is no Marshall town hall for permits. Building and zoning go to Fauquier County at 16 Courthouse Square in Warrenton. A building permit is required for additions and for renovations or alterations. A zoning permit is required for most work, including some interior renovations. The fee is $110, including the technology fee. In-person applications stop at 4:00 p.m.',
      'Opening a bearing wall needs stamped drawings. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. HomeAdvisor national figures cited in the Loudoun kitchen guide are $14,589 to $41,559 typical. Those are not a Marshall quote. The written estimate prices this house.',
    ],
  },

  'bathrooms-marshall-va': {
    h1: 'Bathroom Remodeling in Marshall, VA',
    metaDescription:
      'Bathroom remodeling in Marshall, VA for established Fauquier houses. County permits, no town historic board.',
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Marshall?',
        answer:
          'Fauquier County, phone (540) 422-8230. Plumbing relocation can go through the county portal as a residential trade permit. There is no municipal zoning step.',
      },
      {
        question: 'What does bathroom remodeling in Marshall, VA cost?',
        answer:
          'We price every Marshall bathroom on a free written estimate for that house. Waterproofing, tile, and any plumbing move are separate lines. A nearby-market bathroom guide is a planning reference, not a quote for this house.',
      },
      {
        question: 'Are Marshall baths in a historic district?',
        answer:
          'The permit path is the county combined application.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Marshall, VA is a wet-area rebuild in established detached houses. The ZIP\'s median year built is 1983. A 1970s bath and a 1990s primary bath are different layouts, and we open the wall before the finish schedule is locked.',
      'Fauquier County is the only permit counter. The office is 16 Courthouse Square, Warrenton. The zoning fee is $110, including the technology fee. A shower conversion needs a sloped pan and a waterproofing layer. A new window is a building-permit item, not a Warrenton historic certificate.',
      'Every Marshall bathroom is priced on a free written estimate. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. We file an association packet only when the deed or the owner names one.',
    ],
  },

  'basements-marshall-va': {
    h1: 'Basement Finishing in Marshall, VA',
    metaDescription:
      'Basement finishing in Marshall, VA. Unincorporated Fauquier. The county zoning fee is $110.',
    faqs: [
      {
        question: 'Who permits basement finishing in Marshall, VA?',
        answer:
          'Fauquier County Department of Community Development, 16 Courthouse Square, Warrenton, phone (540) 422-8230. The county portal accepts finished-basement permits. Marshall has no town zoning step.',
      },
      {
        question: 'What does a finished basement in Marshall cost?',
        answer:
          'The Ashburn and Leesburg cost guide cites Mayflower Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are one contractor\'s planning ranges, not a Marshall average and not a Real Elite price. The county zoning fee is $110, including the technology fee.',
      },
      {
        question: 'Can a Marshall lower level include a bedroom?',
        answer:
          'Only with an emergency egress opening that meets the code dimensions on the plans. That opening is exterior work and a county permit item. An existing window does not establish compliance.',
      },
    ],
    paragraphs: [
      'Basement finishing in Marshall, VA is the unfinished lower level in established Fauquier houses, ZIP 20115, median year built 1983. These are not new-construction basements and they are not Warrenton town basements. We check ceiling height and moisture before we draw rooms.',
      'The county requires a building permit for renovations and alterations, and a zoning permit for most work, including some interior renovations. File at 16 Courthouse Square. Hours are Monday through Friday, 8:00 a.m. to 4:30 p.m. In-person applications are not accepted after 4:00 p.m. The 2021 Virginia Uniform Statewide Building Code took effect January 18, 2024.',
      'Mayflower Virginia tiers cited in the Ashburn and Leesburg guide are $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are that contractor\'s ranges, not a Real Elite price and not a Marshall average. The $110 county zoning fee is not the construction price.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Mayflower Virginia publishes Northern Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. These are one contractor\'s planning ranges, not Real Elite prices. A 1980s ranch cellar and a two-story house are not the same number.',
        ],
        links: [
          { href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026', label: 'Ashburn and Leesburg basement cost guide' },
          { href: '/service-areas/marshall-va', label: 'Marshall service area' },
        ],
      },
      {
        id: 'timeline',
        title: 'Timeline',
        paragraphs: [
          'There is no town zoning wait in Marshall. County review, selections, and crew availability set the calendar. Delinquent real-estate taxes have to be paid before the county issues the permit. We put the schedule in writing before demo.',
        ],
      },
      {
        id: 'egress',
        title: 'Egress',
        paragraphs: [
          'A bedroom needs an emergency escape opening on the plans. That cut is a county building-permit item. It is not the Town of Warrenton historic certificate. Moisture control comes before finishes.',
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Fauquier County, 16 Courthouse Square, Warrenton, VA 20186, (540) 422-8230. The portal accepts finished-basement permits and residential trade permits. The zoning fee is $110, including the technology fee. Warrenton town rules stop at the town line.',
        ],
      },
    ],
  },

  'kitchens-warrenton-va': {
    h1: 'Kitchen Remodeling in Warrenton, VA',
    metaDescription:
      'Kitchen remodeling in Warrenton, VA. Town permits inside the limits. County permits on the rest of the ZIP.',
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Warrenton?',
        answer:
          'Inside the town, the Department of Community Development, phone (540) 347-1101. Outside the town, Fauquier County at 16 Courthouse Square, phone (540) 422-8230. ZIP 20186 and ZIP 20187 are both centered in the county, so a Warrenton mailing address is not town limits.',
      },
      {
        question: 'Does the historic district review an interior kitchen?',
        answer:
          'A Certificate of Appropriateness is required before exterior alterations inside the Warrenton Historic District. An interior kitchen that leaves the outside alone is not that certificate. Which streets are inside the district has to be read off the map for the parcel.',
      },
      {
        question: 'What does kitchen remodeling in Warrenton, VA cost?',
        answer:
          'We price every Warrenton kitchen on a free written estimate for that house. The Loudoun kitchen cost guide cites HomeAdvisor national figures: a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Warrenton quote. ZIP 20186 and ZIP 20187 are different housing mixes.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Warrenton, VA has to start with the town line. The town charter dates to 1816. ZIP 20187 is mostly detached houses with a median year built of 1991. ZIP 20186 is a different mix, median year built 1987.',
      'Inside town, applications go to the Department of Community Development, phone (540) 347-1101. The town requires a permit for alterations to plumbing, electrical, or HVAC. Exterior alterations in the Warrenton Historic District need a Certificate of Appropriateness first. Outside town, Fauquier County takes the combined building and zoning application at 16 Courthouse Square. The county zoning fee is $110, including the technology fee.',
      'A load-bearing opening needs stamped drawings. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. HomeAdvisor national figures cited in the Loudoun kitchen guide are $14,589 to $41,559 typical. Those are not a Warrenton quote. The written estimate prices this house.',
    ],
  },

  'bathrooms-warrenton-va': {
    h1: 'Bathroom Remodeling in Warrenton, VA',
    metaDescription:
      'Bathroom remodeling in Warrenton, VA. Town counter inside the limits. County counter on county land.',
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Warrenton?',
        answer:
          'Inside the town, phone (540) 347-1101. The town lists alterations to plumbing among work that needs a permit. Outside the town, Fauquier County at 16 Courthouse Square, (540) 422-8230. A mailing address does not choose the counter.',
      },
      {
        question: 'What does bathroom remodeling in Warrenton, VA cost?',
        answer:
          'We price every Warrenton bathroom on a free written estimate for that house. Waterproofing, tile, and any plumbing move are separate lines. A nearby-market bathroom guide is a planning reference, not a quote for this house.',
      },
      {
        question: 'Does historic review apply to every Warrenton bath?',
        answer:
          'No. The certificate is for exterior alterations inside the Warrenton Historic District. An interior bath that leaves the outside alone is not that filing. County land outside town does not use the town certificate.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Warrenton, VA is a wet-area job that changes with the ZIP. Town houses, ZIP 20187\'s detached stock, and ZIP 20186\'s different mix are not one bath. We open the wall and confirm the substrate before the finish schedule is locked.',
      'Inside town, the Department of Community Development handles the permit, phone (540) 347-1101. A new window in the historic district needs a Certificate of Appropriateness before the exterior alteration. Outside town, the county office at 16 Courthouse Square takes plumbing trade permits on its portal. In-person county applications stop at 4:00 p.m.',
      'Every Warrenton bathroom is priced on a free written estimate. Waterproofing and slope-to-drain are in the written scope. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. The town\'s 30-inch deck rule is a deck rule, and it applies inside the town only.',
    ],
  },

  'basements-warrenton-va': {
    h1: 'Basement Finishing in Warrenton, VA',
    metaDescription:
      'Basement finishing in Warrenton, VA. Outside town, the Fauquier County zoning fee is $110.',
    faqs: [
      {
        question: 'Who permits basement finishing in Warrenton, VA?',
        answer:
          'Inside the town, the Department of Community Development, phone (540) 347-1101. The town requires a permit to finish a basement, and an areaway or egress window needs additional zoning review. Outside the town, Fauquier County at 16 Courthouse Square, phone (540) 422-8230. The county portal accepts finished-basement permits.',
      },
      {
        question: 'What does a finished basement in Warrenton cost?',
        answer:
          'The Ashburn and Leesburg cost guide cites Mayflower Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are one contractor\'s planning ranges, not a Warrenton average and not a Real Elite price. Outside town, the county zoning fee is $110, including the technology fee.',
      },
      {
        question: 'Does every Warrenton basement use the town rules?',
        answer:
          'No. Both ZIPs are centered in Fauquier County, outside an incorporated place. Town rules, including the historic-district certificate, apply inside the town. County land uses the county office.',
      },
    ],
    paragraphs: [
      'Basement finishing in Warrenton, VA splits at the town line. Inside town, the town requires a permit to finish a basement, and an areaway or egress window needs additional zoning review. Outside town, ZIP 20186 and ZIP 20187 are Fauquier County. The two ZIPs are different housing mixes, median years built 1987 and 1991.',
      'The town counter is the Department of Community Development, phone (540) 347-1101. The county counter is 16 Courthouse Square, phone (540) 422-8230, hours 8:00 a.m. to 4:30 p.m. A Certificate of Appropriateness applies before exterior alterations in the Warrenton Historic District, not before an interior finish on county land.',
      'Mayflower Virginia tiers cited in the Ashburn and Leesburg guide are $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. Those are that contractor\'s ranges, not a Real Elite price and not a Warrenton average. The county zoning fee of $110 is a permit fee. The written estimate prices this foundation.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Mayflower Virginia publishes Northern Virginia tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. These are one contractor\'s planning ranges, not Real Elite prices. ZIP 20186 and ZIP 20187 are not one house type.',
        ],
        links: [
          { href: '/blog/basement-remodeling-cost-ashburn-leesburg-2026', label: 'Ashburn and Leesburg basement cost guide' },
          { href: '/service-areas/warrenton-va', label: 'Warrenton service area' },
        ],
      },
      {
        id: 'timeline',
        title: 'Timeline',
        paragraphs: [
          'Town zoning review for an areaway adds a step the county parcel does not have. Historic-district review applies only when the exterior change is inside the district. We name the parcel\'s counter before the schedule is a commitment.',
        ],
      },
      {
        id: 'egress',
        title: 'Egress',
        paragraphs: [
          'Inside town, an areaway or egress window needs additional zoning review on top of the basement permit. A bedroom still needs an opening that meets the code dimensions. An existing window does not establish compliance. In the historic district that opening is also a certificate question.',
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Town phone (540) 347-1101. County office 16 Courthouse Square, Warrenton, (540) 422-8230. The county zoning fee outside town is $110, including the technology fee. In-person county applications are not accepted after 4:00 p.m. The town links a Typical Basement Details packet for work inside town.',
        ],
      },
    ],
  },

  // ── KITCHENS · MIDDLEBURG, VA ────────────────────────────────────────────
  // Restored from 29675c4. Bathrooms and basements stay retired.
  'kitchens-middleburg-va': {
    h1: 'Kitchen Remodel Middleburg VA',
    metaTitle: 'Kitchen Remodel Middleburg VA | Real Elite',
    metaDescription:
      'Kitchen remodel Middleburg VA. Zoning Location Permit before the county building permit. Historic District exteriors need a Certificate of Appropriateness.',
    includeLocalBusiness: true,
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: [
      'loudoun-county-permits-hoa-guide-2026',
      'luxury-kitchen-renovation-loudoun-northern-virginia-2026',
    ],
    faqs: [
      {
        question: 'Does a Middleburg mailing address decide the kitchen permit path?',
        answer:
          'No. Parcels along Atoka, Foxcroft, and Goose Creek are often unincorporated Loudoun, and those use county building and zoning. Inside Town, a Zoning Location Permit comes before the Loudoun County building permit.',
      },
      {
        question: 'Does the Middleburg Historic District review an interior kitchen?',
        answer:
          'A purely interior kitchen does not change the exterior. In the Historic District, exterior changes visible from a public street need a Certificate of Appropriateness from the Historic District Review Committee. Routine maintenance and exact in-kind repair or replacement are exempt, but any change in form, material, or color is not. Complete applications are due 14 days before the meeting. A county permit is not that certificate.',
      },
      {
        question: 'What does a kitchen remodel in Middleburg, VA cost?',
        answer:
          'We price every Middleburg kitchen on a free written estimate for your home. Many edge lots are on well and septic. That changes a bedroom addition, not a kitchen that stays inside the existing footprint.',
      },
    ],
    paragraphs: [
      'A kitchen remodel in Middleburg, VA is a Route 50 town job with two different houses behind the same ZIP. Inside the Historic District the kitchen often sits in an older house on a tight lot along Main Street. Along Atoka, Foxcroft, and Goose Creek the mailing address is still Middleburg and the parcel is often unincorporated county, on a larger lot, frequently on well and septic. We check the parcel before we describe the permit path.',
      'Inside Town limits, work that needs a Loudoun County building permit starts with a Town Zoning Location Permit. The county issues building permits county-wide and still expects that town step first. Outside Town, county building and zoning apply. A kitchen that opens a load-bearing wall needs stamped drawings on the county set. A fixture swap that does not move piping is a different scope from a sink relocation, and the written estimate says which one the house is. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work; a licensed electrician handles that part.',
      'In the Historic District, exterior changes visible from a public street also need a Certificate of Appropriateness from the Historic District Review Committee. Exact in-kind repair or replacement is exempt; any change in form, material, or color is not. Complete applications are due 14 days before the meeting. An interior cabinet and counter job does not become that review unless a street-visible window or other exterior element changes. A county permit is not the certificate. Conservation easements show up on some western Loudoun lots. We read the parcel before the footprint of any opening is locked.',
      'We price every Middleburg kitchen on a free written estimate for your home. Cabinets, counters, and any wall or plumbing move are separate lines. Well and septic on the unincorporated edge lots changes a bedroom addition, not a kitchen that stays inside the existing house.',
    ],
  },

  // ── BATHROOMS · MCLEAN, VA ───────────────────────────────────────────────
  'bathrooms-mclean-va': {
    paragraphs: [
      "McLean, Virginia is one of the most discerning bathroom-renovation markets in the country. Buyers in Langley Forest, Salona Village, Chesterbrook, and Franklin Park expect primary baths that read as private spas — large-format porcelain, curbless walk-in showers with linear drains, freestanding soaking tubs, double-vanity layouts with stone tops, heated floors, towel warmers, and lighting designed scene by scene. The Northern Virginia market also has a deep bench of architects and designers, and many McLean projects come to us with a designer already engaged. We execute to that design with the precision the relationship requires.",
      "Real Elite Contracting renovates primary baths and powder rooms across McLean with the level of craft this address expects. Typical McLean primary-bath scope in 2026 runs $60,000–$130,000+ depending on size, layout changes, and material grade. Featured projects often include curbless showers with body sprays and rain heads, custom inset cabinetry, slab quartzite or marble counters, premium fixture lines (Brizo, Hansgrohe, Kohler Artifacts), and floors heated underfoot. Powder rooms in McLean homes routinely land in the $15,000–$30,000 range when finishes match the rest of the house.",
      "We respect the architecture of the home. Many McLean primaries sit in the original footprint of a larger home where layout changes — opening to the adjoining closet for a true primary suite, repositioning plumbing for a cleaner shower geometry — make a meaningful difference. We model the changes, value-engineer the parts of the budget that don't change the visible result, and protect the spend for the surfaces and fixtures the eye actually lands on.",
      "Discuss site supervision, communication, and cleanup arrangements during the estimate. Review the proposed scope and warranty terms before signing. Fairfax County permits and inspections are handled by us; communication with the homeowner, the designer, and any HOA architectural review is consolidated through one point of contact.",
    ],
  },

  // ── BATHROOMS · ALEXANDRIA, VA ───────────────────────────────────────────
  'bathrooms-alexandria-va': {
    paragraphs: [
      "Alexandria bathroom renovations require a contractor who can work as comfortably inside a 1790s Old Town townhouse as inside a 1950s Belle Haven center-hall colonial. The city's historic architecture, restrictive layouts, and Old Town Historic District standards make Alexandria primary baths some of the most technically demanding renovations we take on — and some of the most beautiful when they are done with respect for the envelope they live inside.",
      "Real Elite Contracting renovates primary baths and powder rooms across Old Town, Belle Haven, Rosemont, North Ridge, and Beverley Hills with attention to period accuracy where it matters and contemporary spa specification where the design calls for it. Typical Alexandria primary-bath scope in 2026 runs $50,000–$120,000+ depending on the level of structural and plumbing work the floor plan requires. Old Town townhouses often need a licensed plumber to route new lines, plus floor framing reinforcement to support modern fixtures. We coordinate that plumber, schedule the plumbing inspection, and document the structural changes for the historic-district record where applicable.",
      "Finish work is where Alexandria bathrooms earn their character. We specify period-respectful tile patterns (hex mosaic, marble basketweave, subway with pencil liners), traditional vanity profiles in inset cabinetry, polished nickel or unlacquered brass fittings where the architecture asks for it, and clawfoot or freestanding tubs that are at home in a historic envelope. For more contemporary Belle Haven and Rosemont homes, we shift to large-format slabs, curbless walk-in showers, and clean-lined contemporary fixture lines without losing the workmanship standard.",
      "Old Town Historic District permitting and the city's Board of Architectural Review add a layer to the front of any project that affects building exteriors; for interior bathroom work, standard City of Alexandria permits and Fairfax County (for unincorporated addresses) handle the trade inspections. We carry the paperwork, coordinate the inspection sequence, and keep your name off the bureaucracy. Review the proposed scope and warranty terms before signing.",
    ],
  },

  // ── KITCHENS · MCLEAN, VA ────────────────────────────────────────────────
  'kitchens-mclean-va': {
    paragraphs: [
      "McLean kitchens are some of the most carefully specified residential projects in the country. The combination of the address, the size of the homes, and the architectural and design talent available locally means a McLean primary kitchen is often a $150,000–$400,000+ undertaking — and worth every dollar when the result lands. From estate homes off Old Dominion Drive to refined mid-century properties in Langley Forest and the newer custom builds along Chesterbrook Road, the McLean kitchen brief is consistent: serve the entertaining the family actually does, in a space that reads as bespoke from cabinet to ceiling.",
      "For a kitchen project in McLean, bring any designer or architect drawings to the consultation. Typical scope in 2026 includes custom inset cabinetry from a tier-one shop (often paint-grade or rift-cut white oak), full-slab quartzite or natural-stone countertops with mitered apron edges, integrated panel-front appliance suites (Sub-Zero, Wolf, Miele, La Cornue), professional ventilation that disappears into millwork, scullery or butler's pantry build-outs, and lighting designed as a layered system rather than a single ceiling fixture.",
      "Where there's room to reshape the plan, the highest-impact McLean kitchen work is structural — removing the bearing wall between the original kitchen and dining room, expanding into a former breakfast area, or relocating mechanical to clean up sight lines and ceiling height. We bring a structural engineer in early when those moves are on the table, value-engineer the parts of the budget the eye won't see, and protect the spend for the cabinetry, stone, and fixtures that define the room.",
      "Discuss site supervision, communication, and cleanup arrangements during the estimate. Review the proposed scope and warranty terms before signing. We coordinate the licensed HVAC contractor for a McLean kitchen and schedule the mechanical inspection, and the designer or architect stays on one point of contact — you stay focused on the decisions that actually require you, which are mostly the fun ones.",
    ],
  },

  // ── KITCHENS · ALEXANDRIA, VA ────────────────────────────────────────────
  'kitchens-alexandria-va': {
    paragraphs: [
      "Alexandria kitchens range from museum-quality historic restorations in Old Town townhouses to architecturally substantial colonials and contemporary updates in Belle Haven, Rosemont, North Ridge, and Beverley Hills. Each calls for a different sensibility, and the contractor who delivers consistently in this city is one who can read which sensibility the home is asking for and execute to it without compromise.",
      "Real Elite Contracting builds Alexandria kitchens with the same craft standard we bring to McLean, calibrated to the architectural pedigree of the address. Typical Alexandria primary-kitchen scope in 2026 runs $80,000–$300,000+ depending on the home, the cabinetry brief (inset paint-grade vs. flat-panel walnut vs. period-respectful furniture-style), the stone (honed soapstone, marble, quartzite), and the appliance specification. Old Town historic kitchens are often the most technically demanding: supplemental floor framing, plaster walls a licensed electrician has to re-route, and mechanical equipment a licensed HVAC contractor has to thread through a 19th-century chase. We coordinate those trades and schedule their inspections.",
      "Old Town Historic District review applies to any change that affects building exteriors; the interior kitchen work itself is permitted through the City of Alexandria for interior renovations, electrical, plumbing, and mechanical. We hold the paperwork and coordinate the trade inspection sequence. For the design itself, we work closely with the kitchen and interior designers Alexandria homeowners typically bring to a project of this size, and we execute the spec the design calls for — not a contractor's interpretation of it.",
      "Discuss site supervision, communication, and cleanup arrangements during the estimate. Review the proposed scope and warranty terms before signing. We work clean, we communicate proactively, and we treat the rest of your home like the historic asset it is.",
    ],
  },

  // ── BASEMENTS · MCLEAN, VA ───────────────────────────────────────────────
  'basements-mclean-va': {
    h1: 'Basement Finishing in McLean, VA',
    metaDescription:
      'Basement finishing in McLean, VA. Most entertainment lower levels run $150,000 to $220,000, itemized before work starts.',
    faqs: [
      {
        question: 'Who permits a basement in McLean?',
        answer:
          'Fairfax County Land Development Services. McLean is unincorporated. There is no town zoning step. Framing, electrical, plumbing, mechanical, and final inspections apply when those trades are in the job.',
      },
      {
        question: 'Does every McLean street have an HOA review?',
        answer:
          'No. ZIP 22102 near Tysons and Route 123 is more likely to have an association. Many estate streets in ZIP 22101, along Georgetown Pike, Old Dominion Drive, and Chain Bridge Road, do not. A county permit is not association approval when an association does apply.',
      },
      {
        question: 'What does basement finishing in McLean, VA cost?',
        answer:
          'A typical McLean lower level runs $90,000–$250,000+. A finished entertainment level with a media room, wet bar, full bath, guest suite, and gym usually lands at $150,000–$220,000. The written estimate itemizes framing, trades, and finishes for the house.',
      },
    ],
    paragraphs: [
      "Basement finishing in McLean, VA splits by ZIP. ZIP 22101 is the estate streets along Georgetown Pike, Old Dominion Drive, and Chain Bridge Road: large lots and one-off houses, often with a full-height walkout. ZIP 22102 sits closer to Tysons and Route 123, with more attached housing around the commercial core and a different lower-level footprint. We price the house, not a McLean average.",
      "McLean is unincorporated Fairfax County. Building permits go through Land Development Services. There is no town office in front of the county. Some neighborhoods require association review, and many estate streets do not. A county permit is not HOA approval.",
      "Typical scope runs $90,000–$250,000+, and a finished entertainment level with a media room, wet bar, full bath, guest suite, and gym usually lands at $150,000–$220,000. Slab moisture is checked before finishes are ordered. A bedroom needs a code egress opening, drawn on the plans. The estimate breaks out framing, electrical, plumbing, HVAC, insulation, drywall, flooring, millwork, stone, and finishes.",
      "Fairfax County inspections cover framing, electrical, plumbing, mechanical, and final when those systems are in the job. The schedule depends on scope, approvals, selections, and availability. Review the proposed scope and warranty terms before signing.",
    ],
  },

  // ── BASEMENTS · ALEXANDRIA, VA ───────────────────────────────────────────
  'basements-alexandria-va': {
    metaDescription:
      'Finished lower levels in Alexandria, from row-house basements to full entertainment levels. Typical scope runs $80,000 to $200,000+, itemized up front.',
    paragraphs: [
      "Alexandria basement work splits cleanly into two categories: historic Old Town townhouse cellars, which need a very specific technical approach (often around moisture, ceiling height, and structure), and the larger walkout or full lower levels in the colonial and contemporary homes of Belle Haven, Rosemont, North Ridge, and Beverley Hills. Real Elite Contracting handles both, and the right answer for each is rarely the same.",
      "For Belle Haven and the post-war neighborhoods, lower-level finishes follow the same playbook as a luxury Fairfax County build: moisture control first and code-compliant framing with proper egress. We coordinate the licensed electrician and plumber for rough-in and the licensed HVAC contractor for the lower level, and we schedule their inspections. Surround pre-wire stays with that electrician, and millwork elevates the space. Typical scope runs $80,000–$200,000+ depending on square footage and feature mix — finished family room, full bath, wet bar, guest suite, and dedicated gym or office.",
      "Old Town historic cellars are a different conversation. Ceiling heights, original masonry walls, exposed beam structures, and existing mechanical chases all influence what's possible and what's wise. We often recommend a more restrained finish in these spaces — wine storage, a quiet workshop, a guest room with its own bath — that respects the period character of the home above. Where moisture control or structural reinforcement is required, we do it correctly and document it for the historic record.",
      "Permitting runs through the City of Alexandria for interior work; framing, electrical, plumbing, mechanical, and final inspections are all required. We carry the paperwork and coordinate the sequence. Review the proposed scope and warranty terms before signing.",
    ],
  },

  // ── BATHROOMS · VIENNA, VA ───────────────────────────────────────────────
  'bathrooms-vienna-va': {
    paragraphs: [
      'Vienna is one of the most thoughtful primary-bath markets in Fairfax County — a homeowner population that has weighed its options, often comes in with a designer already engaged, and expects an installer-grade contractor with the discipline to execute the design as drawn. The homes range from mid-century properties in Wolftrap and Country Club Manor to substantial newer builds along the Maple Avenue corridor and out toward Hunter Mill, and the primary-bath brief tends to be spa-grade and structurally ambitious.',
      "Real Elite Contracting renovates Vienna primary baths and powder rooms with the level of craft Fairfax County's design community expects. Typical Vienna primary-bath scope in 2026 runs $55,000–$110,000+ depending on size, layout changes, and material grade. Featured projects routinely include curbless walk-in showers with linear drains, freestanding soaking tubs, double-vanity layouts with stone tops, slab-edge mitered details, premium fixture lines (Brizo, Hansgrohe, Kohler Artifacts), heated floors, and lighting designed scene by scene rather than a single ceiling fixture.",
      "Where there's room to rework the plan, we engage early — opening a primary into an adjoining closet for a true suite, repositioning plumbing for a cleaner shower geometry, repositioning the toilet to a private compartment for a more refined room. We model the proposed changes, value-engineer the parts of the budget that won't change the visible result, and protect the spend for the surfaces and fixtures the eye actually lands on.",
      "We coordinate the licensed plumber for this Vienna bath and schedule the plumbing inspection with the other county inspections. Review the proposed scope and warranty terms before signing.",
    ],
  },

  // ── KITCHENS · VIENNA, VA ────────────────────────────────────────────────
  'kitchens-vienna-va': {
    h1: 'Kitchen Remodeling in Vienna, VA',
    metaDescription:
      'Kitchen remodeling in Vienna, VA. Town zoning, county building permit. Published scope runs $130,000 to $300,000+.',
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Vienna?',
        answer:
          'Inside town limits, the Town of Vienna reviews zoning and site plans. Fairfax County Land Development Services issues the building permit. A Vienna mailing address is not always inside town limits. Oakton and Dunn Loring are separate communities.',
      },
      {
        question: 'What does kitchen remodeling in Vienna, VA cost?',
        answer:
          'A Vienna kitchen usually runs $130,000–$300,000+, depending on cabinetry, appliances, and whether a wall opens. The written estimate itemizes this house.',
      },
      {
        question: 'Do Maple Avenue infill kitchens follow the same path as a mid-century ranch?',
        answer:
          'The permit offices are the same inside town. The houses are not. A mid-century kitchen on a tree-lined street is often a closed room with a bearing wall to the dining room. Newer infill along Maple Avenue and Hunter Mill Road may already be open. We confirm the structure before we price a removal.',
      },
    ],
    paragraphs: [
      "Kitchen remodeling in Vienna, VA is a town project. Vienna is incorporated. ZIPs 22180, 22181, and 22182 cover mid-century houses on tree-lined streets, later colonials, and newer infill along Maple Avenue and Hunter Mill Road. A Vienna mailing address can still be Oakton or Dunn Loring. We check the parcel before we file.",
      "Inside town, the town reviews zoning and site plans. Fairfax County Land Development Services is the building official. Opening a load-bearing wall needs stamped structural drawings and the county building permit. Plumbing relocation needs the matching trade permit. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work, and that scope stays on the estimate as its own line.",
      "A Vienna kitchen usually runs $130,000–$300,000+. Cabinetry, stone, appliances, and whether the dining wall comes out move the number. A closed mid-century kitchen and an already-open Maple Avenue plan are different jobs. Cabinet lead time goes in the written timeline before demo.",
      "Bring the drawings if a designer is already on the job. We coordinate Fairfax County permitting and the town zoning submission. Review the proposed scope and warranty terms before signing. The schedule depends on scope, approvals, selections, and availability.",
    ],
  },

  // ── BASEMENTS · VIENNA, VA ───────────────────────────────────────────────
  'basements-vienna-va': {
    h1: 'Basement Finishing in Vienna, VA',
    metaDescription:
      'Basement finishing in Vienna, VA. Town zoning, county building permit. Most projects run $130,000 to $180,000.',
    faqs: [
      {
        question: 'Who permits a basement in Vienna?',
        answer:
          'Inside town limits, the Town of Vienna reviews zoning and site plans, including grading. Fairfax County Land Development Services is the building official. A Vienna mailing address is not always inside town limits. Oakton and Dunn Loring are separate communities.',
      },
      {
        question: 'What does basement finishing in Vienna, VA cost?',
        answer:
          'A typical Vienna lower level runs $80,000–$200,000+. A finished entertainment level with a media room, wet bar, full bath, and guest suite usually lands at $130,000–$180,000. The written estimate is line-itemed for the house.',
      },
      {
        question: 'Are Vienna lower levels the same as McLean estates?',
        answer:
          'No. Vienna is an incorporated town. ZIPs 22180, 22181, and 22182 cover mid-century houses on tree-lined streets, later colonials, and newer infill along Maple Avenue and Hunter Mill Road. Ceiling height and walkout access vary house to house. A mid-century ranch is a different room from an estate lower level.',
      },
    ],
    paragraphs: [
      'Basement finishing in Vienna, VA starts with whether the house is inside the town. Vienna is an incorporated town in Fairfax County. A Vienna mailing address can still be Oakton or Dunn Loring, and those places are outside the town. ZIPs 22180, 22181, and 22182 cover the town and its edges: mid-century houses, later colonials, and newer infill along Maple Avenue and Hunter Mill Road.',
      "Inside town, Fairfax County Land Development Services is the building official. The town reviews zoning and site plans, including grading, against the town code. That is a different front door from unincorporated McLean, which has no town zoning step. We check the parcel before we file.",
      "Typical scope runs $80,000–$200,000+, and a finished entertainment level with a media room, wet bar, full bath, and guest suite usually lands at $130,000–$180,000. A mid-century lower level is often tighter on ceiling height than a later colonial. Slab moisture is checked before cabinetry is ordered. A bedroom needs an egress opening drawn to the code dimensions.",
      "County inspections cover framing, electrical, plumbing, mechanical, and final when those systems are in the job. The schedule depends on scope, town zoning, county review, selections, and availability. Review the proposed scope and warranty terms before signing.",
    ],
  },

  // ── BATHROOMS · GREAT FALLS, VA ──────────────────────────────────────────
  'bathrooms-great-falls-va': {
    paragraphs: [
      "Great Falls primary baths are some of the most ambitious residential bathroom projects in the country. The combination of the estate-class housing stock, the architectural and design talent the address attracts, and the homeowner expectation of a primary suite that reads as a private wing means a typical Great Falls primary bath is a $100,000–$200,000+ undertaking executed in close collaboration with the designer and a tier-one cabinet shop.",
      "Real Elite Contracting renovates Great Falls primary baths with the craft this market expects. Featured projects routinely include a separate wet room with curbless walk-in shower and freestanding soaking tub under one envelope, his-and-her vanity towers, a private water closet, heated floors zoned by area, full integrated lighting design, and stone selected slab-by-slab. We work with custom cabinet shops, stone fabricators, and fixture specialists across the metro area, and we execute to whatever specification the design calls for.",
      "On larger Great Falls projects, the primary-bath renovation is often part of a primary-suite expansion that opens into the closet, the adjoining bedroom, or a former secondary room. We bring a structural engineer in early when those changes are on the table, model the geometry for the homeowner and designer, and value-engineer the parts of the budget that won't change the visible result.",
      "We coordinate the licensed plumber on a Great Falls primary bath and schedule that inspection with the county. Review the proposed scope and warranty terms before signing. We work discreetly and respect the rest of the home as the asset it is.",
    ],
  },

  // ── KITCHENS · GREAT FALLS, VA ───────────────────────────────────────────
  'kitchens-great-falls-va': {
    paragraphs: [
      "Great Falls kitchens are designed around catering and entertaining at a scale most residential kitchens aren't built for. The typical brief includes a separate scullery or butler's pantry, professional-spec ventilation, full-height integrated refrigeration and freezer columns, a 60-inch range or a French range from a top-tier maker (La Cornue, Lacanche), a second prep sink, custom inset cabinetry from a tier-one shop, and stone selected slab-by-slab. Project scope routinely lands $200,000–$500,000+ depending on the cabinetry brief, the appliance specification, and the structural changes the plan requires.",
      "For a kitchen project in Great Falls, bring any designer or architect drawings to the consultation. Changes to bearing walls and ceiling heights require a review of the proposed design, professional responsibilities, and contractor qualifications before a scope is agreed.",
      "Discuss site supervision, communication, and cleanup arrangements during the estimate. Review the proposed scope and warranty terms before signing. We coordinate the licensed HVAC contractor for a Great Falls kitchen and schedule the mechanical inspection. Design-team coordination for that Great Falls kitchen stays with the same project lead.",
      "The project schedule depends on scope, approvals, selections, and availability. We protect the home and the family during the build, schedule deliveries to minimize disruption, and treat the project as a long-term partnership rather than a transaction.",
    ],
  },

  // ── BASEMENTS · GREAT FALLS, VA ──────────────────────────────────────────
  'basements-great-falls-va': {
    h1: 'Basement Finishing in Great Falls, VA',
    metaDescription:
      'Basement finishing in Great Falls, VA. Estate lower levels usually run $250,000 to $350,000, and can reach $400,000+.',
    faqs: [
      {
        question: 'Who permits a basement in Great Falls?',
        answer:
          'Fairfax County Land Development Services. Great Falls is unincorporated, ZIP 22066. It is not one master-planned community, and there is no town zoning step. Where a lot is on a private well or septic system, a new bedroom also needs Fairfax County Health Department approval before the building permit.',
      },
      {
        question: 'What does basement finishing in Great Falls, VA cost?',
        answer:
          'A typical Great Falls lower level runs $150,000–$400,000+. A fully finished entertainment level with a media room, wet bar, wine room, fitness room, guest suite, and gym usually lands at $250,000–$350,000. The written estimate itemizes the house.',
      },
      {
        question: 'Is a Great Falls lower level a townhouse basement?',
        answer:
          'No. The housing is large-lot custom houses along Georgetown Pike, Riverbend Road, and Seneca Road. Walkout access, ceiling height, and the distance to a septic field are lot-specific. We measure those before we draw a bedroom.',
      },
    ],
    paragraphs: [
      "Basement finishing in Great Falls, VA is work on large lots. Great Falls is unincorporated Fairfax County, ZIP 22066. The houses are custom builds along Georgetown Pike, Riverbend Road, and Seneca Road. It is not one association and not one floor plan. A lower level here is often a second entertaining floor: media room, wet bar, wine storage, fitness, and a guest suite, when the slab and the septic field allow it.",
      "Building permits go through Fairfax County Land Development Services. There is no town zoning office. Where the lot is on a private well or septic system, a new bedroom needs Fairfax County Health Department approval before the building permit. That step does not apply to a sewered McLean or Vienna lot, and we do not skip it here.",
      "Typical scope runs $150,000–$400,000+, and a fully finished entertainment level with a media room, wet bar, wine room, fitness room, guest suite, and gym usually lands at $250,000–$350,000. Slab moisture and the existing HVAC capacity are checked before millwork is ordered. A bedroom needs an egress opening on the plans.",
      "County inspections cover framing, electrical, plumbing, mechanical, and final when those systems are in the job. The schedule depends on scope, health-department review when a bedroom is added on well or septic, selections, and availability. Review the proposed scope and warranty terms before signing.",
    ],
  },

  // ── BATHROOMS · RESTON, VA ───────────────────────────────────────────────
  'bathrooms-reston-va': {
    paragraphs: [
      "Reston primary baths are some of the most design-aware renovations in Fairfax County. The original villages — Lake Anne, Hunters Woods, North Point, South Lakes — drew design-conscious owners from the start, and the renovation pipeline still reflects that. A typical Reston primary bath is a $50,000–$100,000+ project executed in close collaboration with a designer, with finish quality and execution discipline weighted as heavily as the line items themselves.",
      "Real Elite Contracting renovates Reston primary baths and powder rooms with the level of craft this market expects. Featured projects routinely include curbless walk-in showers with linear drains, freestanding soaking tubs, double-vanity layouts with stone tops, slab-edge mitered details, premium fixture lines, heated floors, and lighting designed scene by scene. For the lakefront homes around Lake Anne and Lake Audubon, we design with the view in mind and the privacy constraints the architecture requires.",
      "Where there's room to reshape the plan, we engage early. Many Reston primaries sit in original footprints that have aged into awkward layouts; opening into a closet, repositioning plumbing for a cleaner shower geometry, or relocating the toilet to a private compartment can transform a functional bathroom into a refined room.",
      "We coordinate the licensed plumber for a Reston bath and schedule the plumbing inspection. The county permit inspections sit on that same calendar. Review the proposed scope and warranty terms before signing.",
    ],
  },

  // ── KITCHENS · RESTON, VA ────────────────────────────────────────────────
  'kitchens-reston-va': {
    paragraphs: [
      "Reston kitchens are a strong primary-renovation market — a community of design-conscious owners whose homes were architecturally distinctive on day one and now deserve current-spec interiors. Typical Reston primary-kitchen scope in 2026 runs $100,000–$250,000+ depending on the cabinetry brief, the appliance specification, and the structural changes the plan requires.",
      "For a kitchen project in Reston, bring any designer or architect drawings to the consultation. Featured scope includes custom inset or full-overlay cabinetry from a tier-one shop, full-slab quartzite or natural-stone countertops, integrated panel-front appliance suites (Sub-Zero, Wolf, Miele), professional ventilation, scullery or butler's pantry build-outs where the plan supports them, and layered lighting designed as a system rather than a single ceiling fixture.",
      "Many Reston kitchens benefit from removing the original wall between the kitchen and dining or family room. Where structural changes are on the table, we bring a structural engineer in early, model the geometry for the homeowner and designer, value-engineer the parts that won't be visible, and protect the spend for the cabinetry, stone, and fixtures that define the room.",
      "Discuss site supervision, communication, and cleanup arrangements during the estimate. Review the proposed scope and warranty terms before signing. We coordinate the licensed HVAC contractor for a Reston kitchen and schedule the mechanical inspection. Design coordination for that Reston kitchen stays with the same project lead.",
    ],
  },

  // ── BASEMENTS · RESTON, VA ───────────────────────────────────────────────
  'basements-reston-va': {
    metaDescription:
      'Finished lower levels in Reston — media room, wet bar, full bath, guest suite. Most projects run $110,000 to $160,000, itemized line by line up front.',
    paragraphs: [
      "Reston homes typically have generous lower levels — often walkouts with full ceiling height — and a finished lower level is one of the highest-impact projects the home can build. The typical Reston basement brief includes a media room, wet bar, full bath, guest suite, and sometimes a dedicated gym or yoga room. The build adds a full additional tier of livable space.",
      "Real Elite Contracting builds Reston lower levels to the same standard as the upper floors. Moisture and vapor control come first — perimeter inspection, sump pump verification, dimple-mat or insulated subfloor systems where required. From there: code-compliant framing and egress where bedrooms are planned. We coordinate the licensed electrician for Reston wiring and zoned lighting, and the licensed HVAC contractor for an extension or a dedicated mini-split, and we schedule their inspections. Surround pre-wire stays with that electrician, and the millwork and finishes turn the space into a true room.",
      "Typical Reston basement-finishing scope in 2026 runs $70,000–$180,000+ depending on square footage and feature mix. A finished entertainment lower level with media room, wet bar, full bath, and guest suite usually lands in the $110,000–$160,000 range. We provide detailed line-item estimates with framing, electrical, plumbing, HVAC, insulation, drywall, flooring, millwork, and finishes all broken out.",
      "Fairfax County permits and inspections are required for framing, electrical, plumbing, mechanical, and final. We coordinate the inspector sequence so trades don't lose days waiting on each other. Review the proposed scope and warranty terms before signing. The project schedule depends on scope, approvals, selections, and availability.",
    ],
  },

  // ── BATHROOMS · BURKE, VA ────────────────────────────────────────────────
  'bathrooms-burke-va': {
    paragraphs: [
      "Burke is one of the strongest mid-to-upper-tier bathroom-renovation markets in Fairfax County. The substantial homes of Burke Centre, Lake Braddock, Longwood Knolls, and Kings Park West are typically owner-occupied long-term, which means primary baths get renovated to last — not to flip. Typical Burke primary-bath scope in 2026 runs $40,000–$80,000+ depending on size, layout changes, and material grade.",
      "Real Elite Contracting renovates Burke primary baths and powder rooms with the level of craft this market expects. Featured projects routinely include walk-in showers with glass enclosures, soaking tubs, double-vanity layouts with stone tops, slab-edge details, quality fixture lines, and the layout changes that transform a 1990s primary bath into a refined room.",
      "Where there's room to reshape the plan — opening into a closet, repositioning plumbing for a cleaner shower geometry, relocating the toilet to a private compartment — those changes often deliver the highest-impact result on a Burke primary bath. We model the changes, value-engineer the parts that won't change the visible result, and protect the spend for the surfaces and fixtures the eye actually lands on.",
      "We coordinate the licensed plumber for a Burke bath and schedule the plumbing inspection before the county final. Review the proposed scope and warranty terms before signing.",
    ],
  },

  // ── KITCHENS · BURKE, VA ─────────────────────────────────────────────────
  'kitchens-burke-va': {
    paragraphs: [
      "Burke kitchens are a strong bread-and-butter premium-remodel market — substantial homes whose original kitchens have aged into layouts and finishes that don't match how the family actually lives and entertains. Typical Burke primary-kitchen scope in 2026 runs $70,000–$160,000+ depending on the cabinetry brief, the appliance specification, and the structural changes the plan requires.",
      "Real Elite Contracting builds Burke kitchens with the same craft we bring to the McLean / Great Falls market, calibrated to the Burke project brief. Featured scope includes custom or semi-custom cabinetry from a quality shop, quartz or natural-stone countertops, integrated or premium freestanding appliance suites (Sub-Zero, Wolf, Bosch, Thermador), proper ventilation, and layered lighting.",
      "Many Burke kitchens benefit from removing the original wall between the kitchen and family room. Where structural changes are on the table, we bring a structural engineer in early, model the geometry, value-engineer the parts that won't be visible, and protect the spend for the cabinetry, stone, and fixtures that define the room.",
      "Discuss site supervision, communication, and cleanup arrangements during the estimate. Review the proposed scope and warranty terms before signing. We coordinate the licensed HVAC contractor for a Burke kitchen and schedule the mechanical inspection. Design coordination for that Burke kitchen stays with the same project lead.",
    ],
  },

  // ── ADDITIONS · LOUDOUN ───────────────────────────────────────────────────

  'additions-leesburg-va': {
    paragraphs: [
      "Real Elite Contracting builds Leesburg additions — a bump-out, a single room, a second story when the structure allows it, or a screened porch. Loudoun publishes a screened porch as a residential addition, not a Typical Deck. We work the Town and western Leesburg first. A Leesburg mailing address is not Town of Leesburg limits: Lansdowne and River Creek often carry a Leesburg address and sit in unincorporated Loudoun. We check the parcel before we file.",
      "Inside Town limits the order is fixed. The Town's published home-improvement table treats home additions and expansions as Town zoning plus engineering review, then a Loudoun County building permit. The county will not release the building permit until Town zoning is approved. The county set needs a plat (house, addition location, distances to the sides and rear) and a comprehensive structural plan. Published county fees: $395 at or under 1,000 square feet (building, plan review, and county zoning bundled); over 1,000 square feet, 1% of construction cost plus a $335 plan review fee plus county zoning. Trade permits are separate. If the addition adds a bedroom on well and septic, Health Department approval comes before the county application.",
      "If the parcel is in the H-1 Old and Historic District, the addition needs a Certificate of Appropriateness. Outside Town limits, county building and zoning run through LandMARC. A county permit is not HOA approval — we file the association packet in parallel. Environmentally sensitive lots and conservation easements can add review; we check those before we lock the design.",
      "What you get is the paperwork product: Town or unincorporated county, the published fee path, and whether a COA is in play. We prepare the Town eTRAKiT zoning set and the county LandMARC addition set. County inspections for additions: footing, foundation, framing, insulation, and final, plus trade rough-ins and finals. Approved plans stay on the job. We install to the Virginia Uniform Statewide Building Code and the stamped plans, and document each inspection.",
    ],
  },

  'additions-ashburn-va': {
    paragraphs: [
      "Real Elite Contracting builds Ashburn additions — a bump-out, a single room, a second story when the structure allows it, or a screened porch. Loudoun publishes a screened porch as a residential addition, not a Typical Deck. Ashburn is unincorporated Loudoun County, not a town. Building and zoning run through LandMARC. We work Brambleton, Broadlands, Ashburn Farm, and One Loudoun when the parcel sits in those associations.",
      "Every addition needs a Loudoun County building and zoning application, a plat showing the house, the addition, and setbacks, and a comprehensive structural plan. Published county fees: $395 at or under 1,000 square feet (building, plan review, and county zoning bundled); over 1,000 square feet, 1% of construction cost plus a $335 plan review fee plus county zoning. Trade permits (electrical, plumbing, mechanical, gas) are separate. Gas permits for residential additions have required plan review since October 1, 2025.",
      "A county permit is not HOA approval. We file the association packet in parallel. Brambleton reviews essentially all exterior changes; the Covenants Committee typically meets the second Monday, applications due 9:00 AM Friday ten days prior, decision letters usually 5–7 business days after. Broadlands Declaration 7.5 requires Modifications Subcommittee written consent before an exterior addition; applications due noon Wednesday one week prior. For One Loudoun and Ashburn Farm we use the current packet.",
      "What you get is the paperwork product: the published fee path, which association reviews the lot, and the LandMARC set plus the ARC packet. County inspections: footing, foundation, framing, insulation, and final, plus trade rough-ins and finals. Approved plans stay on the job. We install to the Virginia Uniform Statewide Building Code and the stamped plans, and document each inspection.",
    ],
  },

  'additions-loudoun-county-va': {
    paragraphs: [
      "Real Elite Contracting builds Loudoun County additions — a bump-out, a single room, a second story when the structure allows it, or a screened porch. The county publishes a screened porch as a residential addition, not a Typical Deck. We work the western corridor first (Purcellville, Round Hill, Lovettsville, western Leesburg, selected Middleburg) because that is the practical truck path from Martinsburg.",
      "Every addition needs a Loudoun County building and zoning application, a plat with setbacks, and a comprehensive structural plan. Published county fees: $395 at or under 1,000 square feet (building, plan review, and county zoning bundled); over 1,000 square feet, 1% of construction cost plus a $335 plan review fee plus county zoning. Leesburg, Purcellville, and Middleburg issue town zoning first — the county will not release the building permit without it. If the addition adds a bedroom on well and septic, Health Department approval comes before the county application. Conservation easements are more common in western Loudoun; we check the parcel before we lock the design.",
      "A county permit is not HOA approval. An addition is exterior work: HOA review in master-planned communities, and a Certificate of Appropriateness in Old Town Leesburg or the Middleburg Historic District.",
      "What you get is the paperwork product: the published fee path, town vs unincorporated county, and whether HOA or COA review is in play. County inspections: footing, foundation, framing, insulation, and final, plus trade rough-ins and finals. We install to the Virginia Uniform Statewide Building Code and the stamped plans, and document each inspection.",
    ],
  },

  'additions-middleburg-va': {
    paragraphs: [
      "Real Elite Contracting builds selected Middleburg additions — a bump-out, a single room, or a screened porch when the lot and the architecture allow it. Loudoun publishes a screened porch as a residential addition, not a Typical Deck. A Middleburg mailing address is not Town limits: parcels along Atoka, Foxcroft, and Goose Creek are often unincorporated Loudoun. We check the parcel before we file.",
      "Inside Town limits the order is fixed. An addition needs a Town Zoning Location Permit first, then the Loudoun County building permit. The county set needs a plat (house, addition, setbacks) and a comprehensive structural plan. Published county fees: $395 at or under 1,000 square feet (building, plan review, and county zoning bundled); over 1,000 square feet, 1% of construction cost plus a $335 plan review fee plus county zoning. Town zoning has its own fee — we put the current Town amount in the written estimate. If the addition adds a bedroom on well and septic, Health Department approval comes first. Conservation easements can limit what the lot will take.",
      "If the parcel is in the Historic District, the addition needs a Certificate of Appropriateness from the Historic District Review Committee. Complete applications are due 14 days before the meeting. A county permit is not a COA.",
      "What you get is the paperwork product: Town or unincorporated county, the published fee path, and whether HDRC review is in play. We prepare the Town zoning set and the county LandMARC addition set. County inspections: footing, foundation, framing, insulation, and final, plus trade rough-ins and finals. We install to the Virginia Uniform Statewide Building Code and the stamped plans, and document each inspection.",
    ],
  },

  'additions-martinsburg-wv': {
    metaTitle: 'Martinsburg Home Additions | Real Elite',
    metaDescription:
      'Home additions in Martinsburg. The city requires a permit to enlarge a house. Berkeley County reviews parcels outside city limits.',
    paragraphs: [
      "A Martinsburg addition follows the lot we measure. On an older house the side yard can be small, the foundation older, and a bump-out has to respect the house that is already there. On a later lot, a single room or a second story is a different structural question. We confirm the yard, the foundation, and the structure before we lock a footprint.",
      "Inside city limits, the Planning Department at City Hall, 232 N. Queen Street, lists enlarging or adding to an existing structure as work that needs a building permit. The city's own FAQ says new buildings or additions must also include a survey or site plan. Apply through MGO Connect. The published Planning number is (304) 264-2131.",
      'Outside the city, Berkeley County requires a permit to enlarge a structure. The application at 400 West Stephen Street, Suite 202, asks for construction plans and a plot plan showing existing structures. If the work is inside a mapped 100-year floodplain, the county requires a Floodplain Certificate. The county office publishes 304-264-1966. We check the parcel before we lock a footprint. We price every Martinsburg addition on a free written estimate for your home.',
      "The written estimate itemizes foundation, framing, and the trades the permit names. WV Contractor License WV062432.",
    ],
  },

  'additions-charles-town-wv': {
    metaTitle: 'Charles Town Home Additions | Real Elite',
    metaDescription:
      'Home additions in Charles Town. The city lists additions as permit work. Jefferson County reviews parcels outside the city limits.',
    paragraphs: [
      "A Charles Town addition starts with the foundation in front of us. On an older house the work can be a room tied into stone or block, and the yard may be tight. On a newer house the question may be a bedroom, a larger kitchen, or a screened porch. We check the foundation and the lot rather than assuming a subdivision type.",
      "Inside city limits, the Building Inspection office at City Hall, 101 E. Washington Street, lists additions on the work that needs a building permit, along with plumbing, electrical, and HVAC when those systems are in the job. Apply in person or through MGO. The Department of Community Development is at 304-724-3248.",
      "Outside the city, Jefferson County's Office of Building Permits and Inspections at 116 East Washington Street, Suite 100, lists building additions among the work that needs a permit, and it requires compliance with the International Residential Code version adopted by the State of West Virginia. The published contact is 304-725-2998 and permits@jeffersoncountywv.org. Filings go through MGO Connect. We check the parcel before we file. We price every Charles Town addition on a free written estimate for your home.",
      "The written estimate itemizes the foundation, the framing, and the trades. WV Contractor License WV062432.",
    ],
  },

  // ── OUTDOOR LIVING · round 5 (REA-2371) ──────────────────────────────────
  'outdoor-living-loudoun-county-va': {
    h1: 'Outdoor Living Loudoun County VA',
    metaTitle: 'Outdoor Living Loudoun County VA | Real Elite',
    metaDescription:
      'Outdoor Living Loudoun County VA. A roof or screen needs full plans, not the Typical Deck Detail. Free written estimate after a site walk.',
    includeLocalBusiness: true,
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: [
      'covered-patio-outdoor-living-cost-loudoun-county-2026',
      'loudoun-county-permits-hoa-guide-2026',
      'luxury-outdoor-living-decks-loudoun-northern-virginia-2026',
    ],
    faqs: [
      {
        question: 'Does a screened porch in Loudoun County use the Typical Deck Detail?',
        answer:
          'No. Loudoun requires full plans, not the Typical Deck Detail, for a deck with a roof or screen. The county publishes a screened porch as a residential addition, not a Typical Deck.',
      },
      {
        question: 'Who permits outdoor living in an incorporated Loudoun town?',
        answer:
          'Leesburg, Purcellville, and Middleburg issue town zoning before the county building permit. Unincorporated Loudoun, including Ashburn, uses LandMARC for building and zoning. We check the parcel before we file.',
      },
      {
        question: 'What does outdoor living in Loudoun County cost?',
        answer:
          'Full outdoor living builds with multiple levels, a pergola, and built-ins typically run $35k–$80k+. A smaller screened porch or patio roof is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Outdoor living in Loudoun County, VA is the screened porch, covered patio, or pergola that turns the back of the house into a room you use from spring through fall. Real Elite Contracting builds those spaces on the western corridor first: Purcellville, Round Hill, Lovettsville, western Leesburg, and selected Middleburg. That is the practical truck path from Martinsburg.',
      'A roof or a screen takes the job off the Typical Deck Detail. Loudoun requires full plans for a deck with a roof or screen, and the county publishes a screened porch as a residential addition, not a Typical Deck. Leesburg, Purcellville, and Middleburg issue town zoning before the county releases the building permit. Unincorporated parcels file building and zoning through LandMARC. Published minimum footing depth on a Loudoun deck is 24 inches on solid soil, and a porch roof sits on footings the same way.',
      'Gas and electrical for an outdoor kitchen or a fire feature are licensed trades. Real Elite does not take electrical work. Lighting on these builds is solar post-cap and step lights. A county permit is not HOA approval. When the lot has an association, that packet goes in parallel with the county set.',
      'Full outdoor living builds with multiple levels, a pergola, and built-ins typically run $35k–$80k+. A smaller porch or patio roof is a free written estimate after a site walk. The estimate names the permit path for the parcel and the design.',
    ],
  },

  'outdoor-living-leesburg-va': {
    h1: 'Outdoor Living Leesburg VA',
    metaTitle: 'Outdoor Living Leesburg VA | Real Elite',
    metaDescription:
      'Outdoor Living Leesburg VA. Town zoning before the county permit. H-1 exteriors need a Certificate of Appropriateness. Free written estimate after a site walk.',
    includeLocalBusiness: true,
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: [
      'covered-patio-outdoor-living-cost-loudoun-county-2026',
      'loudoun-county-permits-hoa-guide-2026',
    ],
    faqs: [
      {
        question: 'Is a Leesburg address always inside Town limits?',
        answer:
          'No. Lansdowne and River Creek often carry a Leesburg address and sit in unincorporated Loudoun. Those parcels use LandMARC. Inside Town limits, zoning comes before the county building permit.',
      },
      {
        question: 'Does a screened porch in Leesburg need full plans?',
        answer:
          'Yes. Loudoun requires full plans, not the Typical Deck Detail, for a deck with a roof or screen. Inside Town limits that county set waits on Town zoning. The Town zoning permit covers decks, balconies, and exterior stairs.',
      },
      {
        question: 'Does the Leesburg H-1 district review a porch?',
        answer:
          'In the H-1 Old and Historic District, every exterior construction project needs a Certificate of Appropriateness. Some certificates are staff-approved. Others go to the Board of Architectural Review. A National Register listing is not the same as the Town H-1 overlay.',
      },
    ],
    paragraphs: [
      'Outdoor living in Leesburg, VA starts with the parcel, not the mailing address. Lansdowne and River Creek often use a Leesburg address and sit in unincorporated Loudoun. Inside Town limits the house is a different filing. We check the parcel before we describe a screened porch, a patio roof, or a pergola.',
      'Inside Town limits the order is fixed. The Town of Leesburg issues the zoning permit first. Decks, balconies, and exterior stairs need that Town zoning, and the county will not release the building permit until it is approved. A roof or a screen needs full plans, not the Typical Deck Detail. Outside Town, building and zoning run through LandMARC.',
      'If the parcel is in the H-1 Old and Historic District, every exterior construction project needs a Certificate of Appropriateness. Some are staff-approved. Others go to the Board of Architectural Review. A National Register listing is honorary and is not the Town H-1 overlay. Any HOA review is a separate track from Town zoning and the county building permit.',
      'Gas and electrical for an outdoor kitchen or a fire feature are licensed trades. Real Elite does not take electrical work. Lighting is solar post-cap and step lights. Every Leesburg outdoor living project is a free written estimate after a site walk.',
    ],
  },

  'outdoor-living-ashburn-va': {
    h1: 'Outdoor Living Ashburn VA',
    metaTitle: 'Outdoor Living Ashburn VA | Real Elite',
    metaDescription:
      'Outdoor Living Ashburn VA. LandMARC for Broadlands, Ashburn Farm, and One Loudoun. A roof or screen needs full plans. Free written estimate after a site walk.',
    includeLocalBusiness: true,
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: [
      'covered-patio-outdoor-living-cost-loudoun-county-2026',
      'loudoun-county-permits-hoa-guide-2026',
    ],
    faqs: [
      {
        question: 'Who permits a screened porch in Ashburn?',
        answer:
          'Ashburn is unincorporated Loudoun County. There is no town zoning office. Building and zoning run through LandMARC. A covered patio, screened porch, or three-season room needs full plans, not the Typical Deck Detail.',
      },
      {
        question: 'Is a county permit the same as HOA approval in Ashburn?',
        answer:
          'No. The county does not enforce covenants. Broadlands requires prior written consent for an exterior addition. We submit the association packet in parallel with the LandMARC set.',
      },
      {
        question: 'What does outdoor living in Ashburn cost?',
        answer:
          'Every Ashburn screened porch, patio roof, or pergola is a free written estimate after a site walk. Gas and electrical for an outdoor kitchen or a fire feature are licensed trades. Lighting is solar post-cap and step lights.',
      },
    ],
    paragraphs: [
      'Outdoor living in Ashburn, VA is a county job, not a town job. Ashburn is unincorporated Loudoun. There is no separate municipal zoning office. Building and zoning run through LandMARC. We work Broadlands, Ashburn Farm, and One Loudoun when the parcel sits in those associations.',
      'A covered patio, screened porch, or three-season room drops out of the Typical Deck Detail. Loudoun requires full plans for a deck with a roof or screen. The county publishes a screened porch as a residential addition. County inspections still follow the deck sequence when the structure is a deck with a roof: footing before concrete, framing before decking, then final.',
      'A county permit is not HOA approval. Broadlands requires prior written consent for an exterior addition. One Loudoun and Ashburn Farm use the current association packet for that address.',
      'Gas and electrical for an outdoor kitchen or a fire feature are licensed trades. Real Elite does not take electrical work. Lighting is solar post-cap and step lights. The price for this lot is a free written estimate after a site walk.',
    ],
  },

  'outdoor-living-purcellville-va': {
    h1: 'Outdoor Living Purcellville VA',
    metaTitle: 'Outdoor Living Purcellville VA | Real Elite',
    metaDescription:
      'Outdoor Living Purcellville VA. Town zoning before the county permit. Wright Farm and Mayfair use LandMARC. Free written estimate after a site walk.',
    includeLocalBusiness: true,
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: [
      'covered-patio-outdoor-living-cost-loudoun-county-2026',
      'loudoun-county-permits-hoa-guide-2026',
    ],
    faqs: [
      {
        question: 'Who permits a screened porch in Purcellville?',
        answer:
          'Inside town limits, the Town of Purcellville approves zoning before Loudoun County issues the building permit. A roof or screen needs full plans, not the Typical Deck Detail. Wright Farm and Mayfair sit in the Joint Land Management Area and use LandMARC.',
      },
      {
        question: 'Is a Purcellville address always inside town limits?',
        answer:
          'No. Wright Farm and Mayfair sit in the county Joint Land Management Area beside the town. We check the parcel before we file. Unincorporated parcels use LandMARC for building and zoning.',
      },
      {
        question: 'What does outdoor living in Purcellville cost?',
        answer:
          'Every Purcellville porch, patio roof, or pergola is a free written estimate after a site walk. Lots outside the town sewer are often on well and septic. A porch that does not add a bedroom is a different filing from a bedroom addition, which needs Loudoun Health Department approval first.',
      },
    ],
    paragraphs: [
      'Outdoor living in Purcellville, VA is a western Loudoun village job on Business Route 7, not an Ashburn subdivision. Late-19th and early-20th century houses along Main Street sit on tighter lots. Later houses toward the edge are a different yard. A screened porch or patio roof has to respect the house that is already there.',
      'A Purcellville mailing address is not always town limits. Wright Farm and Mayfair sit in the Joint Land Management Area. Inside town limits, town zoning is approved before Loudoun County issues the building permit. Outside town, building and zoning run through LandMARC. A roof or a screen needs full plans, not the Typical Deck Detail. The county publishes a screened porch as a residential addition.',
      'Lots outside the town sewer are often on well and septic. A porch that does not add a bedroom is a different filing from a bedroom addition, which needs Loudoun Health Department approval before the county application. We name which filing the parcel is before the estimate is a commitment.',
      'Gas and electrical for an outdoor kitchen or a fire feature are licensed trades. Real Elite does not take electrical work. Lighting is solar post-cap and step lights. The number for this house is a free written estimate after a site walk.',
    ],
  },

  'outdoor-living-middleburg-va': {
    h1: 'Screened Porch & Outdoor Living Middleburg VA',
    metaTitle: 'Screened Porch & Outdoor Living Middleburg VA | Real Elite',
    metaDescription:
      'Screened Porch & Outdoor Living Middleburg VA. Zoning Location Permit first. Street-visible Historic District changes need a certificate.',
    includeLocalBusiness: true,
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: [
      'covered-patio-outdoor-living-cost-loudoun-county-2026',
      'loudoun-county-permits-hoa-guide-2026',
    ],
    faqs: [
      {
        question: 'Does a Middleburg mailing address decide the porch permit?',
        answer:
          'No. Parcels along Atoka, Foxcroft, and Goose Creek are often unincorporated Loudoun, and those use county building and zoning. Inside Town, a Zoning Location Permit comes before the Loudoun County building permit.',
      },
      {
        question: 'Does the Middleburg Historic District review a screened porch?',
        answer:
          'Yes, when the porch is an exterior change visible from a public street. That needs a Certificate of Appropriateness from the Historic District Review Committee. Exact in-kind repair or replacement is exempt. Any change in form, material, or color is not. Complete applications are due 14 days before the meeting. A county permit is not that certificate.',
      },
      {
        question: 'What does a screened porch in Middleburg cost?',
        answer:
          'Every Middleburg screened porch, patio roof, or pergola is a free written estimate after a site walk. A roof or screen needs full plans, not the Typical Deck Detail. Many edge lots are on well and septic.',
      },
    ],
    paragraphs: [
      'A screened porch in Middleburg, VA is a Route 50 town job with two different lots behind the same ZIP. Inside the Historic District the yard is often tight along the street. Along Atoka, Foxcroft, and Goose Creek the mailing address is still Middleburg and the parcel is often unincorporated county, frequently on well and septic. We check the parcel before we describe the permit path.',
      'Inside Town limits, a deck or porch that needs a Loudoun County building permit starts with a Town Zoning Location Permit. The county issues building permits county-wide and still expects that town step first. Outside Town, county building and zoning apply through LandMARC. A roof or a screen needs full plans, not the Typical Deck Detail. The county publishes a screened porch as a residential addition.',
      'In the Historic District, exterior changes visible from a public street need a Certificate of Appropriateness from the Historic District Review Committee. Exact in-kind repair or replacement is exempt. Any change in form, material, or color is not. A new screened porch is a change in form, not an in-kind repair. Complete applications are due 14 days before the meeting. A county permit is not the certificate. Conservation easements show up on some western Loudoun lots. We read the parcel before the footprint is locked.',
      'Gas and electrical for an outdoor kitchen or a fire feature are licensed trades. Real Elite does not take electrical work. Lighting is solar post-cap and step lights. The price is a free written estimate after a site walk.',
    ],
  },

  'outdoor-living-waterford-va': {
    h1: 'Outdoor Living Waterford VA',
    metaTitle: 'Outdoor Living Waterford VA | Real Elite',
    metaDescription:
      'Outdoor Living Waterford VA. LandMARC permits. Exterior changes in the county historic district need a certificate. Free written estimate after a site walk.',
    includeLocalBusiness: true,
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: [
      'covered-patio-outdoor-living-cost-loudoun-county-2026',
      'loudoun-county-permits-hoa-guide-2026',
    ],
    faqs: [
      {
        question: 'Who permits a screened porch in Waterford?',
        answer:
          'Waterford is unincorporated Loudoun County. There is no town zoning step. Building and zoning run through LandMARC. A roof or screen needs full plans, not the Typical Deck Detail.',
      },
      {
        question: 'Does the Waterford historic district review a porch?',
        answer:
          'Loudoun County Historic and Cultural Conservation District covers the central village. Most exterior changes there need a Certificate of Appropriateness from the Historic District Review Committee. A screened porch or porch roof in that district is exterior work. An interior job that leaves the outside alone is not.',
      },
      {
        question: 'What does outdoor living in Waterford cost?',
        answer:
          'Every Waterford porch, patio roof, or pergola is a free written estimate after a site walk. Many village and edge lots are on well and septic. A porch that does not add a bedroom is not the bedroom-addition filing.',
      },
    ],
    paragraphs: [
      'Outdoor living in Waterford, VA starts in an unincorporated village northwest of Leesburg, not in a town zoning office. The county historic district covers the central village. A screened porch on Main Street or Second Street is a different review from a patio roof on a house at the village edge. We read the lot we are standing on.',
      'There is no town zoning step. Building and zoning run through LandMARC. A roof or a screen needs full plans, not the Typical Deck Detail. The county publishes a screened porch as a residential addition, not a Typical Deck. We file the LandMARC set for the design the parcel will actually take.',
      'Most exterior changes in the county Waterford Historic and Cultural Conservation District need a Certificate of Appropriateness from the Historic District Review Committee before work starts. A new porch roof or screened porch in the central village is that exterior work. Gas and electrical for an outdoor kitchen or a fire feature are licensed trades. Real Elite does not take electrical work. Lighting is solar post-cap and step lights.',
      'Many village and edge lots are on well and septic. A porch that keeps the existing house and does not add a bedroom is not the filing that needs Loudoun Health Department approval first. The price is a free written estimate after a site walk.',
    ],
  },

  'outdoor-living-martinsburg-wv': {
    h1: 'Outdoor Living Martinsburg WV',
    metaTitle: 'Outdoor Living Martinsburg WV | Real Elite',
    metaDescription:
      'Outdoor Living Martinsburg WV. A Martinsburg address is not always city limits. Free written estimate after a site walk.',
    includeLocalBusiness: true,
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: [
      'deck-permits-berkeley-jefferson-county-wv-2026',
      'deck-cost-per-square-foot-eastern-panhandle-2026',
    ],
    faqs: [
      {
        question: 'Who permits a screened porch in Martinsburg?',
        answer:
          'A Martinsburg mailing address is not city limits. Berkeley County generally requires a building permit for an attached deck, a deck more than 30 inches above grade, or a deck on permanent footings. Inside city limits the city may run its own review. A porch that enlarges the house is on the city list of work that needs a permit.',
      },
      {
        question: 'Where do Martinsburg porch permits get filed?',
        answer:
          'Inside city limits, the Planning Department at City Hall, 232 N. Queen Street, lists enlarging or adding to an existing structure as work that needs a building permit. Apply through MGO Connect. The published Planning number is (304) 264-2131. Outside the city, Berkeley County reviews the parcel. County applications are on the Berkeley County OneStop portal.',
      },
      {
        question: 'What does outdoor living in Martinsburg cost?',
        answer:
          'Every Martinsburg screened porch, patio roof, or pergola is a free written estimate after a site walk. Gas and electrical for an outdoor kitchen or a fire feature are licensed trades. Lighting is solar post-cap and step lights.',
      },
    ],
    paragraphs: [
      'Outdoor living in Martinsburg, WV follows the house, not a subdivision package. Older homes near downtown and Queen Street need a careful look at grade and the existing wall before a porch roof ties in. Newer lots toward Spring Mills, Hedgesville, and the Route 11 corridor are often a clearer replacement or a new cover over a patio. We measure the yard before we lock a footprint.',
      'A Martinsburg mailing address is not city limits. Berkeley County generally requires a building permit for an attached deck, a deck more than 30 inches above grade, or a deck on permanent footings. A screened porch or patio roof is attached and sits on permanent footings, so that is where we start. Inside city limits the city may run its own review.',
      'Inside the city, the Planning Department at City Hall, 232 N. Queen Street, lists enlarging or adding to an existing structure as work that needs a building permit. The city FAQ says new buildings or additions must also include a survey or site plan. Apply through MGO Connect. The published Planning number is (304) 264-2131. Outside the city, Berkeley County Building Permits and Inspections is at 400 West Stephen Street, Suite 202, and publishes 304-264-1966. County filings go through the Berkeley County OneStop portal. We check the parcel before we file.',
      'Gas and electrical for an outdoor kitchen or a fire feature are licensed trades. Real Elite does not take electrical work. Lighting is solar post-cap and step lights. The price is a free written estimate after a site walk.',
    ],
  },

  'outdoor-living-charles-town-wv': {
    h1: 'Outdoor Living Charles Town WV',
    metaTitle: 'Outdoor Living Charles Town WV | Real Elite',
    metaDescription:
      'Outdoor Living Charles Town WV. City permits for porches inside limits. Jefferson County reviews parcels outside. Free written estimate after a site walk.',
    includeLocalBusiness: true,
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: [
      'deck-permits-berkeley-jefferson-county-wv-2026',
      'deck-cost-per-square-foot-eastern-panhandle-2026',
    ],
    faqs: [
      {
        question: 'Who permits a porch in Charles Town?',
        answer:
          'Inside city limits, the Building Inspection office at City Hall, 101 E. Washington Street, lists decks and porches as work that needs a building permit. Apply in person or through MGO. The Department of Community Development is at 304-724-3248. Outside the city, Jefferson County reviews the parcel.',
      },
      {
        question: 'Is a Charles Town address always inside the city?',
        answer:
          'No. Outside city limits the mailing address is Jefferson County. The Office of Building Permits and Inspections is at 116 East Washington Street, Suite 100. The published contact is 304-725-2998 and permits@jeffersoncountywv.org. County applications go through MGO Connect.',
      },
      {
        question: 'When does a Charles Town porch need a permit?',
        answer:
          'The published deck-permit guide treats an attached deck, a walking surface more than 30 inches above grade, or permanent footings as a permit in both Berkeley and Jefferson counties. A screened porch or patio roof on permanent footings is that kind of structure. We check the parcel before we file. The price is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Outdoor living in Charles Town, WV is decided at the house. An older lot can be tight, shaded, and graded toward a stone or block foundation, and a porch roof has to meet that wall. A later house may still have an open builder deck that the owner wants covered or screened. We look at the framing, the ledger, and the yard before we design.',
      'A Charles Town mailing address is not city limits. Inside the city, the Building Inspection office at City Hall, 101 E. Washington Street, lists decks and porches as work that needs a building permit. Apply in person or through MGO. The Department of Community Development answers at 304-724-3248.',
      'Outside city limits, that mailing address is Jefferson County. The Office of Building Permits and Inspections is at 116 East Washington Street, Suite 100. The published contact is 304-725-2998 and permits@jeffersoncountywv.org. County applications go through MGO Connect. The published deck-permit guide treats an attached deck, a walking surface more than 30 inches above grade, or permanent footings as a permit in both Berkeley and Jefferson counties. We check the parcel before we file.',
      'Gas and electrical for an outdoor kitchen or a fire feature are licensed trades. Real Elite does not take electrical work. Lighting is solar post-cap and step lights. Footings go below the frost line. The price is a free written estimate after a site walk.',
    ],
  },

  // ── STAIRS · round 5 (REA-2371) ──────────────────────────────────────────
  'stairs-loudoun-county-va': {
    h1: 'Stair Remodeling Loudoun County VA',
    metaTitle: 'Stair Remodeling Loudoun County VA | Real Elite',
    metaDescription:
      'Stair Remodeling Loudoun County VA. Treads on a sound stair usually need no permit. New exterior stairs do. We confirm with the county before work starts.',
    includeLocalBusiness: true,
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: ['loudoun-county-permits-hoa-guide-2026'],
    faqs: [
      {
        question: 'Do I need a permit to redo stairs in Loudoun County?',
        answer:
          'Replacing treads, risers, or balusters on a sound stair usually needs no permit. Structural or layout changes, and new exterior stairs, do. We confirm with the county before work starts.',
      },
      {
        question: 'Do exterior stairs in Leesburg use town zoning?',
        answer:
          'Inside the Town of Leesburg, exterior stairs need Town zoning before Loudoun County releases the building permit. Purcellville and Middleburg also issue town zoning first when the work needs a county permit. Unincorporated Loudoun uses LandMARC.',
      },
      {
        question: 'What does stair remodeling in Loudoun County cost?',
        answer:
          'Every Loudoun staircase is a free written estimate after a site walk. The number depends on the step count, the tread material, and whether the balusters and handrail are part of the job.',
      },
    ],
    paragraphs: [
      'Stair remodeling in Loudoun County, VA covers two different jobs. Inside, it is carpet to hardwood treads, painted or stained risers, and wood or iron balusters on a stair that already stands. Outside, it is deck and porch stairs with a consistent rise and run, solid stringers, and a graspable handrail. We look at the stair that is there before we say which job it is.',
      'Replacing treads, risers, or balusters on a sound stair usually needs no permit. Structural or layout changes, and new exterior stairs, do. We confirm with the county before work starts. Leesburg, Purcellville, and Middleburg issue town zoning before the county building permit when the work needs one. Inside Leesburg, exterior stairs are on the Town zoning list. Unincorporated Loudoun, including Ashburn, uses LandMARC.',
      'A county permit is not HOA approval when the stair changes the exterior. We submit the association packet in parallel on those lots. Interior tread and baluster work that leaves the outside alone is a different track. Real Elite does not take electrical work. The price is a free written estimate after a site walk.',
    ],
  },

  'stairs-martinsburg-wv': {
    h1: 'Stair Remodeling Martinsburg WV',
    metaTitle: 'Stair Remodeling Martinsburg WV | Real Elite',
    metaDescription:
      'Stair Remodeling Martinsburg WV. Treads on a sound stair usually need no permit. New exterior stairs do. We confirm with the county before work starts.',
    includeLocalBusiness: true,
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: ['deck-permits-berkeley-jefferson-county-wv-2026'],
    faqs: [
      {
        question: 'Do I need a permit to redo stairs in Martinsburg?',
        answer:
          'Replacing treads, risers, or balusters on a sound stair usually needs no permit. Structural or layout changes, and new exterior stairs, do. We confirm with the county before work starts. A Martinsburg mailing address is not always city limits, so the confirming office depends on the parcel.',
      },
      {
        question: 'Who reviews new exterior stairs in Martinsburg?',
        answer:
          'Inside city limits the city may run its own review. The Planning Department is at City Hall, 232 N. Queen Street. Outside the city, Berkeley County generally requires a building permit for an attached deck, a deck more than 30 inches above grade, or a deck on permanent footings. New exterior stairs on that kind of structure follow the parcel we measure.',
      },
      {
        question: 'What does stair remodeling in Martinsburg cost?',
        answer:
          'Every Martinsburg staircase is a free written estimate after a site walk. Interior tread and baluster work is a different scope from new deck or porch stairs, and the estimate says which one the house is.',
      },
    ],
    paragraphs: [
      'Stair remodeling in Martinsburg, WV is usually one of two stairs. In an older house near Queen Street the interior stair may still wear carpet, with loose treads and a rail that moves when you lean on it. On a later house toward Spring Mills, Hedgesville, or the Route 11 corridor the worn piece is often the deck or porch stair, which takes more weather than the rest of the deck.',
      'Replacing treads, risers, or balusters on a sound stair usually needs no permit. Structural or layout changes, and new exterior stairs, do. We confirm with the county before work starts. A Martinsburg mailing address is not city limits. Inside the city, the Planning Department at City Hall, 232 N. Queen Street, may run its own review. The published Planning number is (304) 264-2131.',
      'Outside the city, Berkeley County generally requires a building permit for an attached deck, a deck more than 30 inches above grade, or a deck on permanent footings. New exterior stairs on that structure are part of the same parcel check. The county office is at 400 West Stephen Street, Suite 202, and publishes 304-264-1966. Filings outside the city go through the Berkeley County OneStop portal. The price is a free written estimate after a site walk.',
    ],
  },

  // ── ROUND 6: TIER A TOWNS ────────────────────────────────────────────────
  'kitchens-garrett-park-md': {
    h1: 'Kitchen Remodeling in Garrett Park, MD',
    metaDescription:
      'Kitchen remodeling in Garrett Park, MD. County and town approval both apply. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Garrett Park?',
        answer:
          'Both Montgomery County and the town. Garrett Park needs both county and city approval. The town contact is P.O. Box 84, phone 301-933-7488. County questions go to 240-777-0311.',
      },
      {
        question: 'Does replacing cabinets in Garrett Park need a permit?',
        answer:
          'The county home-improvements list says installing, repairing, or replacing cabinets most likely will not. An interior alteration, including a layout change, likely will. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. Plumbing is a WSSC contact on the county list.',
      },
      {
        question: 'What does kitchen remodeling in Garrett Park, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Garrett Park quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Garrett Park, MD starts in a small incorporated town of late-19th-century houses, ZIP 20896, not in a Bethesda subdivision. Kenilworth Avenue and Waverly Avenue still read as a village grid beside the MARC station.',
      'Montgomery County lists Garrett Park under both county and city approval. A cabinet swap that leaves the walls alone is the county\'s likely-no-permit case. Opening the room, moving the sink, or changing the layout is an interior alteration, which the county says will likely need a permit. A town approval is required only when the scope and Garrett Park\'s rules call for it. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Garrett Park quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-garrett-park-md': {
    h1: 'Bathroom Remodeling in Garrett Park, MD',
    metaDescription:
      'Bathroom remodeling in Garrett Park, MD for older town baths. County and town approval both apply. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Garrett Park?',
        answer:
          'Montgomery County and the town both, because the county lists Garrett Park under both approvals. Bathroom caulking is on the county\'s likely-no-permit list. An interior alteration likely needs a permit. Plumbing questions go to WSSC.',
      },
      {
        question: 'Does a Garrett Park shower conversion need a county permit?',
        answer:
          'A layout change is an interior alteration, which the county says will likely need a permit. Caulking alone is on the other list. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does bathroom remodeling in Garrett Park, MD cost?',
        answer:
          'Every Garrett Park bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines on that estimate.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Garrett Park, MD is a wet-area rebuild in a small town house. Original baths along the village streets are often tight rooms with plaster and a stack that may also serve the kitchen.',
      'The county lists Garrett Park for both county and town approval. Bathroom caulking is on the likely-no-permit list. Rebuilding the shower, moving the vanity, or opening a wall is an interior alteration, which likely needs a permit. Plumbing is a WSSC contact on the county list. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'Every Garrett Park bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope. The town approval is named before demo, because the county says both approvals are required.',
    ],
  },

  'basements-garrett-park-md': {
    h1: 'Basement Finishing in Garrett Park, MD',
    metaDescription:
      'Basement finishing in Garrett Park, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Garrett Park, MD?',
        answer:
          'Montgomery County and the town. Garrett Park needs both county and city approval. An interior alteration will likely need a county permit. The town contact is 301-933-7488.',
      },
      {
        question: 'Is a Garrett Park cellar the same scope as a full-height walkout?',
        answer:
          'Often no. Many houses in the town are late-19th-century, and the lower level can be a low cellar. Headroom and the stair are checked before a bedroom is discussed.',
      },
      {
        question: 'What does a finished basement in Garrett Park cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Garrett Park quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Garrett Park, MD is often a low older cellar under a late-19th-century house, not a full-height suburban walkout. The town sits in ZIP 20896 beside the MARC station.',
      'The county requires both county and town approval for Garrett Park. Finishing the lower level is an interior alteration, which the home-improvements list says will likely need a permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Plumbing questions go to WSSC.',
      'A Garrett Park cellar can be planned from $55,000. That figure is a planning reference for a finished lower level, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Garrett Park cellar can start at $55,000. Limited headroom changes the scope. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/garrett-park-md', label: 'Garrett Park service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Garrett Park needs both county and city approval. The Department of Permitting Services is at 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311, Monday through Friday, 7:30 a.m. to 4 p.m. The town contact is P.O. Box 84, phone 301-933-7488.',
        ],
      },
    ],
  },

  'kitchens-bethesda-md': {
    h1: 'Kitchen Remodeling in Bethesda, MD',
    metaDescription:
      'Kitchen remodeling in Bethesda, MD for ZIPs 20816, 20817, and 20814. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Bethesda?',
        answer:
          'Montgomery County Department of Permitting Services, 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. Bethesda is not on the list of towns that add a municipal permit. The Town of Oakmont, which uses a Bethesda 20817 mailing address, is listed as county permit only.',
      },
      {
        question: 'Does a Bethesda kitchen need a permit for new cabinets only?',
        answer:
          'The county says cabinet install, repair, or replacement most likely will not. An interior alteration likely will. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. Plumbing questions go to WSSC.',
      },
      {
        question: 'What does kitchen remodeling in Bethesda, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Bethesda quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Bethesda, MD covers three ZIPs that are not one street. ZIP 20816 is the Westmoreland and Kenwood side. ZIP 20817 runs toward Bradley Boulevard. ZIP 20814 sits closer to downtown and NIH.',
      'The county office is the Department of Permitting Services in Wheaton. Bethesda is not on the municipal extra-permit list. A 20817 address can still be the Town of Oakmont, which the county lists as county permit only, so the parcel is checked before the filing is named. A cabinet replacement is the county\'s likely-no-permit case. A layout change is an interior alteration. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Bethesda quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-bethesda-md': {
    h1: 'Bathroom Remodeling in Bethesda, MD',
    metaDescription:
      'Bathroom remodeling in Bethesda, MD across ZIPs 20816, 20817, and 20814. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Bethesda?',
        answer:
          'Montgomery County Department of Permitting Services, phone 240-777-0311. An interior alteration will likely need a permit. Bathroom caulking is on the likely-no-permit list. Plumbing questions go to WSSC.',
      },
      {
        question: 'Are 20816 and 20814 the same bathroom scope?',
        answer:
          'Not usually. A mid-century bath in 20816 and a later primary suite nearer downtown are different rooms. The estimate is for the room we open, not for the ZIP average.',
      },
      {
        question: 'What does bathroom remodeling in Bethesda, MD cost?',
        answer:
          'Every Bethesda bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Bethesda, MD is a different room in 20816 than in 20814. A mid-century bath off a center-hall colonial in Westmoreland is not a later primary suite nearer downtown or NIH.',
      'County permits run through the Department of Permitting Services in Wheaton. Bathroom caulking is on the likely-no-permit list. A shower rebuild or a moved vanity is an interior alteration, which likely needs a permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Plumbing questions go to WSSC.',
      'Every Bethesda bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope. Oakmont, where a 20817 address is actually that town, is still a county permit on the municipalities list.',
    ],
  },

  'basements-bethesda-md': {
    h1: 'Basement Finishing in Bethesda, MD',
    metaDescription:
      'Basement finishing in Bethesda, MD for ZIPs 20816, 20817, and 20814. Planning ranges start at $55,000.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Bethesda, MD?',
        answer:
          'Montgomery County Department of Permitting Services, 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. Finishing a lower level is an interior alteration, which the county says will likely need a permit.',
      },
      {
        question: 'Does the ZIP pick the Bethesda permit office?',
        answer:
          'No. ZIPs 20816, 20817, and 20814 use the county office. The Town of Oakmont is the exception the county names, and it is still a county permit.',
      },
      {
        question: 'What does a finished basement in Bethesda cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Bethesda quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Bethesda, MD is a lower level under a house in 20816, 20817, or 20814. Headroom and the stair come first. A Kenwood colonial and a house nearer NIH are not the same foundation.',
      'The county treats an interior alteration as work that will likely need a permit. The office is in Wheaton, phone 240-777-0311, 7:30 a.m. to 4 p.m. Monday through Friday. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'A Bethesda lower level in 20816, 20817, or 20814 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Bethesda lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/bethesda-md', label: 'Bethesda service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Bethesda is not on the county list of towns that add a municipal building permit. The Department of Permitting Services lobby is at 2425 Reedie Drive, 7th floor, Wheaton. The county says no appointment is necessary during 7:30 a.m. to 4 p.m. office hours.',
        ],
      },
    ],
  },

  'kitchens-arlington-va': {
    h1: 'Kitchen Remodeling in Arlington, VA',
    metaDescription:
      'Kitchen remodeling in Arlington, VA for ZIPs 22207, 22205, and 22213. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Arlington?',
        answer:
          'Arlington County, through the Permit Arlington Center at 2100 Clarendon Boulevard. The county permits list includes a residential building permit, a plumbing and gas permit, and an electrical permit.',
      },
      {
        question: 'Does Arlington list a cabinet-only permit exemption?',
        answer:
          'The county permit list includes a residential building permit, plumbing and gas, electrical, mechanical, and waterproofing a basement. It does not list a cabinet-only exemption. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. Gas work is a licensed trade.',
      },
      {
        question: 'What does kitchen remodeling in Arlington, VA cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Arlington quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Arlington, VA starts with the north-county ZIPs 22207, 22205, and 22213. The houses are established. ZIP 22205 includes the Westover and Bluemont side. ZIP 22213 is the smaller pocket, not a second county.',
      'Arlington County says a permit gives permission for construction and for installing plumbing. The Permit Arlington Center is at the Ellen M. Bozman Government Center, 2100 Clarendon Boulevard. Listed types include a residential building permit, plumbing and gas, electrical, and mechanical. Electrical work and gas work are separately licensed trades. Real Elite does not take electrical work.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Arlington quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-arlington-va': {
    h1: 'Bathroom Remodeling in Arlington, VA',
    metaDescription:
      'Bathroom remodeling in Arlington, VA for established houses in ZIPs 22207, 22205, and 22213. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Arlington?',
        answer:
          'Arlington County. The permits list includes a residential building permit and a plumbing and gas permit. The center is at 2100 Clarendon Boulevard. Electrical work is a separately licensed trade.',
      },
      {
        question: 'What does bathroom remodeling in Arlington, VA cost?',
        answer:
          'Every Arlington bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Are 22207 and 22205 the same bath?',
        answer:
          'No. A north Arlington colonial and a Westover or Bluemont house are different rooms. The scope follows the bath we open.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Arlington, VA is a wet-area job in an established north-county house. ZIP 22207 colonials, ZIP 22205 houses around Westover and Bluemont, and the smaller 22213 pocket are not one layout.',
      'Arlington County files a residential building permit and a plumbing and gas permit at 2100 Clarendon Boulevard. Electrical work and gas work are separately licensed trades. Real Elite does not take electrical work. A fixture change and a relocated drain are named separately on the estimate.',
      'Every Arlington bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope. Falls Church and Alexandria use different permit offices.',
    ],
  },

  'basements-arlington-va': {
    h1: 'Basement Finishing in Arlington, VA',
    metaDescription:
      'Basement finishing in Arlington, VA. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Arlington, VA?',
        answer:
          'Arlington County, through the Permit Arlington Center at 2100 Clarendon Boulevard. The county list includes a residential building permit and waterproofing a basement. Electrical, plumbing and gas, and mechanical are separate listed types.',
      },
      {
        question: 'Is an Arlington finished-basement price the county permit fee?',
        answer:
          'No. Permit fees stay on the county schedule. The price for the house is a free written estimate after a site walk.',
      },
      {
        question: 'What does a finished basement in Arlington cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not an Arlington quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Arlington, VA is a lower level in north-county housing, ZIPs 22207, 22205, and 22213. Some of those houses have a conventional unfinished level. Others are tighter. The stair and the headroom decide the scope.',
      'The county permits list includes a residential building permit and waterproofing a basement, filed through the Permit Arlington Center at 2100 Clarendon Boulevard. Electrical work and gas work are separately licensed trades. Real Elite does not take electrical work.',
      'An Arlington lower level in 22207, 22205, or 22213 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for an Arlington lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/arlington-va', label: 'Arlington service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Arlington County describes a permit as permission for construction and for installing plumbing, among other work. Waterproofing a basement is a named type on the same permits list. The center address is 2100 Clarendon Boulevard.',
        ],
      },
    ],
  },

  'kitchens-potomac-md': {
    h1: 'Kitchen Remodeling in Potomac, MD',
    metaDescription:
      'Kitchen remodeling in Potomac, MD, ZIP 20854, along River Road and Falls Road. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Potomac?',
        answer:
          'Montgomery County Department of Permitting Services in Wheaton, phone 240-777-0311. Potomac is not on the list of municipalities that add a town permit.',
      },
      {
        question: 'Does a Potomac cabinet replacement need a permit?',
        answer:
          'The county says cabinet install, repair, or replacement most likely will not. An interior alteration likely will. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work. Plumbing questions go to WSSC.',
      },
      {
        question: 'What does kitchen remodeling in Potomac, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Potomac quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Potomac, MD is a large-lot job along River Road and Falls Road in ZIP 20854, not a downtown Bethesda kitchen and not a Garrett Park village kitchen.',
      'Potomac is not on the county list of towns that add a municipal permit. The office is 2425 Reedie Drive, 7th floor, Wheaton. A cabinet replacement is the likely-no-permit case on the home-improvements list. Opening a bearing wall or moving the sink is an interior alteration. Association rules are outside that list. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Potomac quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-potomac-md': {
    h1: 'Bathroom Remodeling in Potomac, MD',
    metaDescription:
      'Bathroom remodeling in Potomac, MD for large-lot houses in ZIP 20854. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Potomac?',
        answer:
          'Montgomery County, phone 240-777-0311. Potomac does not add a town permit on the municipalities list. An interior alteration will likely need a permit. Bathroom caulking most likely will not.',
      },
      {
        question: 'What does bathroom remodeling in Potomac, MD cost?',
        answer:
          'Every Potomac bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Is a Potomac primary bath a different scope from a hall bath?',
        answer:
          'Usually. A 1980s or 1990s primary suite on Falls Road and a smaller hall bath are written as different lines. Plumbing stays a WSSC contact. Electrical work is a separately licensed trade.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Potomac, MD is usually a primary suite in a large-lot house on River Road or Falls Road, ZIP 20854, often a shower built to a 1980s or 1990s plan.',
      'The county office in Wheaton takes the building permit. Potomac is not a municipality on the extra-approval list. Caulking is on the likely-no-permit list. A new shower pan and a moved vanity are an interior alteration. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'Every Potomac bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope. An association review, where the lot has one, is separate from the county permit.',
    ],
  },

  'basements-potomac-md': {
    h1: 'Basement Finishing in Potomac, MD',
    metaDescription:
      'Basement finishing in Potomac, MD, ZIP 20854. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Potomac, MD?',
        answer:
          'Montgomery County Department of Permitting Services, phone 240-777-0311. Potomac is not on the municipal extra-permit list. An interior alteration will likely need a permit.',
      },
      {
        question: 'Are Potomac lower levels all walkouts?',
        answer:
          'No. Some houses open to the rear yard. A 1960s colonial on River Road may not. The foundation is checked before a bedroom is discussed.',
      },
      {
        question: 'What does a finished basement in Potomac cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Potomac quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Potomac, MD is a lower level under a large-lot house in ZIP 20854. Some of those houses have a walkout toward the rear yard. A River Road colonial from the 1960s may not.',
      'The county home-improvements list treats an interior alteration as work that will likely need a permit. There is no Potomac town permit counter. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'A Potomac lower level in ZIP 20854 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Potomac cellar can start at $55,000. A low cellar is not a walkout. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/potomac-md', label: 'Potomac service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'The Department of Permitting Services is at 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. Potomac is absent from the list of municipalities that require a town permit in addition to the county permit.',
        ],
      },
    ],
  },

  'kitchens-cabin-john-md': {
    h1: 'Kitchen Remodeling in Cabin John, MD',
    metaDescription:
      'Kitchen remodeling in Cabin John, MD, ZIP 20818, along MacArthur Boulevard. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Cabin John?',
        answer:
          'Montgomery County Department of Permitting Services, phone 240-777-0311. Cabin John is not on the list of municipalities that add a town permit. Glen Echo, next door, is on a different list.',
      },
      {
        question: 'Does a Cabin John cabinet swap need a permit?',
        answer:
          'The county says cabinet install, repair, or replacement most likely will not. An interior alteration likely will. Electrical relocation is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Cabin John, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Cabin John quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Cabin John, MD is a MacArthur Boulevard house in ZIP 20818, a narrow community between the canal and the Cabin John Parkway. The kitchens are often the original footprint, close to the road.',
      'Cabin John is not on the county municipalities list. Glen Echo is, under county permit before city approval, and that is a different address. Cabinet replacement is the county\'s likely-no-permit case. A layout change is an interior alteration. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Plumbing questions go to WSSC.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Cabin John quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-cabin-john-md': {
    h1: 'Bathroom Remodeling in Cabin John, MD',
    metaDescription:
      'Bathroom remodeling in Cabin John, MD, ZIP 20818. Montgomery County permit when the work is an interior alteration. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Cabin John?',
        answer:
          'Montgomery County, phone 240-777-0311. Cabin John does not add a town permit on the county list. Bathroom caulking most likely does not need a permit. An interior alteration likely does.',
      },
      {
        question: 'What does bathroom remodeling in Cabin John, MD cost?',
        answer:
          'Every Cabin John bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Why is a Cabin John bath often a full rebuild?',
        answer:
          'Many houses along MacArthur Boulevard still have one original full bath. A shower conversion in that room is a different scope from a later primary suite in Potomac. Plumbing questions go to WSSC. Electrical work is a separately licensed trade.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Cabin John, MD is a small-community bath on MacArthur Boulevard, ZIP 20818, where the house may sit close to the road and the original bath is still the only full bath.',
      'The county counter is in Wheaton. Caulking is on the likely-no-permit list. Rebuilding the shower is an interior alteration. Glen Echo\'s town step does not transfer to a Cabin John parcel. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'Every Cabin John bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope. The estimate says whether the stack stays or moves.',
    ],
  },

  'basements-cabin-john-md': {
    h1: 'Basement Finishing in Cabin John, MD',
    metaDescription:
      'Basement finishing in Cabin John, MD, ZIP 20818. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Cabin John, MD?',
        answer:
          'Montgomery County Department of Permitting Services, phone 240-777-0311. Cabin John is not on the municipal extra-permit list. An interior alteration will likely need a permit.',
      },
      {
        question: 'What is checked before a Cabin John lower level is finished?',
        answer:
          'Headroom, the stair, and moisture. Houses along MacArthur Boulevard sit near the Potomac. A dry reading on one day is not a finish plan. Electrical work is a separately licensed trade.',
      },
      {
        question: 'What does a finished basement in Cabin John cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Cabin John quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Cabin John, MD is a lower level on a MacArthur Boulevard lot in ZIP 20818, close to the Potomac, where groundwater and the stair matter before any finish plan.',
      'The county lists interior alteration as work that will likely need a permit. There is no Cabin John town permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Plumbing questions go to WSSC.',
      'A Cabin John lower level along MacArthur Boulevard can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Cabin John cellar can start at $55,000. A low cellar is not a Potomac walkout. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/cabin-john-md', label: 'Cabin John service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Department of Permitting Services, 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. Cabin John is not listed among the municipalities that require a town approval in addition to the county permit.',
        ],
      },
    ],
  },

  'kitchens-west-friendship-md': {
    h1: 'Kitchen Remodeling in West Friendship, MD',
    metaDescription:
      'Kitchen remodeling in West Friendship, MD, ZIP 21794. Howard County permits through DILP. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in West Friendship?',
        answer:
          'Howard County Department of Inspections, Licenses and Permits, 3430 Courthouse Drive, Ellicott City, phone 410-313-2455. Residential building permits require electronic submission. Electrical and plumbing have separate applications.',
      },
      {
        question: 'Are Howard County filing fees the project price?',
        answer:
          'No. The county says filing fees are nonrefundable and payable when the application is made. Amounts stay on the fee schedule. The project price is a free written estimate after a site walk.',
      },
      {
        question: 'What does kitchen remodeling in West Friendship, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Howard County quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in West Friendship, MD is a western Howard County house in ZIP 21794, along MD 32, not an Ellicott City townhouse and not a Frederick city lot.',
      'The county department that issues permits is the Department of Inspections, Licenses and Permits in Ellicott City. Residential building permits require electronic submission. Electrical and plumbing are separate applications. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Filing fees are nonrefundable and due when the application is made. The dollar amounts stay on the county schedule.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a West Friendship quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-west-friendship-md': {
    h1: 'Bathroom Remodeling in West Friendship, MD',
    metaDescription:
      'Bathroom remodeling in West Friendship, MD. Howard County DILP permits. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in West Friendship?',
        answer:
          'Howard County Department of Inspections, Licenses and Permits, phone 410-313-2455. Plumbing has its own application. Electrical work is a separately licensed trade.',
      },
      {
        question: 'What does bathroom remodeling in West Friendship, MD cost?',
        answer:
          'Every West Friendship bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines. County filing fees are not that price.',
      },
      {
        question: 'Is West Friendship a Columbia village bath?',
        answer:
          'No. ZIP 21794 is western Howard County along MD 32. A detached house there is a different room from a planned-community bath farther east.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in West Friendship, MD is a rural Howard County bath in ZIP 21794. The house is more often a detached home on MD 32 than a planned-community unit.',
      'Permits go through DILP at 3430 Courthouse Drive, Ellicott City. Residential building permits require electronic submission. Plumbing has a permit application separate from the building permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'Every West Friendship bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope. Frederick County rules do not transfer across the county line.',
    ],
  },

  'basements-west-friendship-md': {
    h1: 'Basement Finishing in West Friendship, MD',
    metaDescription:
      'Basement finishing in West Friendship, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in West Friendship, MD?',
        answer:
          'Howard County Department of Inspections, Licenses and Permits, 3430 Courthouse Drive, Ellicott City, phone 410-313-2455. Residential building permits require electronic submission.',
      },
      {
        question: 'Are Howard County filing fees the West Friendship project price?',
        answer:
          'No. Filing fees are nonrefundable and due when the application is made. The amounts stay on the county fee schedule. The project price is a free written estimate after a site walk.',
      },
      {
        question: 'What does a finished basement in West Friendship cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a West Friendship quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in West Friendship, MD is a lower level in western Howard County, ZIP 21794. The houses along MD 32 are detached. A low cellar and a full-height walkout are different jobs, and the foundation decides which one it is.',
      'Howard County requires electronic submission for residential building permits. The office is DILP in Ellicott City, phone 410-313-2455. Electrical, plumbing, and mechanical applications are listed separately. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'A West Friendship lower level along MD 32 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a West Friendship lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/west-friendship-md', label: 'West Friendship service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'DILP is at 3430 Courthouse Drive, Ellicott City, MD 21043. The county says residential building permits require electronic submission, and that filing fees are nonrefundable and payable when the application is made. The Licenses and Permits Division number is 410-313-2455, option 4.',
        ],
      },
    ],
  },

  'kitchens-chevy-chase-md': {
    h1: 'Kitchen Remodeling in Chevy Chase, MD',
    metaDescription:
      'Kitchen remodeling in Chevy Chase, MD, ZIP 20815. Approval order follows the municipality. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Chevy Chase?',
        answer:
          'Montgomery County, plus the municipality on the parcel. The Town of Chevy Chase, Section 3, Section 5, and Martin\'s Additions are listed as county permit before city approval. North Chevy Chase is listed as both. Friendship Heights is county permit only. For Chevy Chase Village, we confirm the order with the village at 5906 Connecticut Avenue.',
      },
      {
        question: 'Does a cabinet replacement need a permit?',
        answer:
          'Cabinet install, repair, or replacement most likely will not need a permit. An interior alteration likely will. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Chevy Chase, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Chevy Chase quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Chevy Chase, MD has to name the municipality first, because ZIP 20815 is several towns and villages along Connecticut Avenue, not one permit counter.',
      "For the Town of Chevy Chase, Section 3, Section 5, and Martin's Additions, the order is county permit before city approval. North Chevy Chase requires both. Friendship Heights is county permit only. For Chevy Chase Village, we confirm the order at 5906 Connecticut Avenue, phone 301-654-7300. A layout change is an interior alteration. Electrical work is a separately licensed trade. Real Elite does not take electrical work.",
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Chevy Chase quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-chevy-chase-md': {
    h1: 'Bathroom Remodeling in Chevy Chase, MD',
    metaDescription:
      'Bathroom remodeling in Chevy Chase, MD. The municipality in ZIP 20815 sets the approval order. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Chevy Chase?',
        answer:
          'Montgomery County and, where the county requires it, the town or village. County phone 240-777-0311. The Town of Chevy Chase office is 4301 Willow Lane, phone 301-654-7144.',
      },
      {
        question: 'What does bathroom remodeling in Chevy Chase, MD cost?',
        answer:
          'Every Chevy Chase bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does caulking a Chevy Chase bath need the town step?',
        answer:
          'Bathroom caulking most likely will not need a permit. Municipal rules are separate from that guidance. An interior alteration likely needs a permit. The parcel\'s municipality is checked either way.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Chevy Chase, MD depends on which municipality owns the parcel inside ZIP 20815. The Town of Chevy Chase, the Village, and the numbered sections do not share one approval order.',
      'County staff are at the Department of Permitting Services in Wheaton. The town or village step follows the list: county permit first for the Town, Section 3, Section 5, and Martin\'s Additions; both approvals for North Chevy Chase; county only for Friendship Heights. For Chevy Chase Village, we confirm the order with the village. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Plumbing questions go to WSSC.',
      'Every Chevy Chase bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope. The municipality is named in that estimate before any filing.',
    ],
  },

  'basements-chevy-chase-md': {
    h1: 'Basement Finishing in Chevy Chase, MD',
    metaDescription:
      'Basement finishing in Chevy Chase, MD, ZIP 20815. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Chevy Chase, MD?',
        answer:
          'Montgomery County, and the municipality when the county requires it. An interior alteration will likely need a county permit. The Town of Chevy Chase is listed as county permit before city approval.',
      },
      {
        question: 'Why can two Chevy Chase neighbors file in a different order?',
        answer:
          'ZIP 20815 contains more than one municipality. Friendship Heights is county permit only. North Chevy Chase is both. For Chevy Chase Village, we confirm the order with the village. The parcel, not the ZIP, picks the order.',
      },
      {
        question: 'What does a finished basement in Chevy Chase cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Chevy Chase quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Chevy Chase, MD is a lower level inside ZIP 20815, and the municipality on the deed changes the order of county and town approval.',
      'The county says an interior alteration will likely need a permit, and that several municipalities require a permit in addition to the county permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work. The Town of Chevy Chase office is 4301 Willow Lane, phone 301-654-7144.',
      'A Chevy Chase lower level in ZIP 20815 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Chevy Chase lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/chevy-chase-md', label: 'Chevy Chase service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          "County questions go to 240-777-0311 at 2425 Reedie Drive, 7th floor, Wheaton. Town of Chevy Chase, Section 3, Section 5, and Martin's Additions are county-then-city. North Chevy Chase is both. Friendship Heights is county only. Chevy Chase Village is listed in both sequences.",
        ],
      },
    ],
  },

  'kitchens-catharpin-va': {
    h1: 'Kitchen Remodeling in Catharpin, VA',
    metaDescription:
      'Kitchen remodeling in Catharpin, VA, ZIP 20143. Structural and plumbing changes need a county permit. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Catharpin?',
        answer:
          'Prince William County Building Development Division, phone (703) 792-4311. The residential list says altering structural members, plumbing, electrical, or mechanical systems always requires a permit. Cabinetry or trim replacement does not.',
      },
      {
        question: 'Does a Catharpin cabinet replacement need a building permit?',
        answer:
          'The county says installation or replacement of cabinetry or trim does not require a permit. Removing a structural member, or altering plumbing or electrical, does. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Catharpin, VA cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Catharpin quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Catharpin, VA is a western Prince William house in ZIP 20143, on the rural side of the county toward Route 15, not a Haymarket subdivision kitchen.',
      'The county residential list says installation or replacement of cabinetry or trim does not require a permit, and that removing or altering structural members, or altering plumbing, electrical, or heating and air conditioning, always does. Zoning is a separate counter for exterior work. An association covenant is not the county permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Gas work is a licensed trade.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Catharpin quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-catharpin-va': {
    h1: 'Bathroom Remodeling in Catharpin, VA',
    metaDescription:
      'Bathroom remodeling in Catharpin, VA. A fixture swap and a moved drain are different Prince William filings. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Catharpin?',
        answer:
          'Prince William County Building Development Division, phone (703) 792-4311. Replacing existing plumbing fixtures does not require a permit when the supply and the drain, waste, and vent stay as they are. Altering the plumbing does.',
      },
      {
        question: 'What does bathroom remodeling in Catharpin, VA cost?',
        answer:
          'Every Catharpin bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does a new shower pan in Catharpin change the filing?',
        answer:
          'When the drain, waste, and vent change, a permit is required. A same-location fixture with those pipes left alone does not need a permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Catharpin, VA is a wet-area rebuild in a western Prince William house, ZIP 20143, where a fixture swap and a relocated drain are different filings.',
      'The county says replacing existing plumbing fixtures does not require a permit when the supply and the drain, waste, and vent are not altered. Altering the plumbing always does. Electrical work is a separately licensed trade. Real Elite does not take electrical work. The division phone is (703) 792-4311.',
      'Every Catharpin bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope. The estimate says whether the waste lines stay or move, because that is the county\'s split.',
    ],
  },

  'basements-catharpin-va': {
    h1: 'Basement Finishing in Catharpin, VA',
    metaDescription:
      'Basement finishing in Catharpin, VA. A finished basement always needs a permit. Planning ranges start at $55,000.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Catharpin, VA?',
        answer:
          'Prince William County Building Development Division. The residential list says a permit is always required for finishing a basement. Applications and floor plans go through ePortal. Zoning approval comes first.',
      },
      {
        question: 'Can a Catharpin basement include a second kitchen?',
        answer:
          'Only with the zoning step the county names for a secondary food-preparation area. The zoning counter is open 8 a.m. to 4 p.m. Monday through Friday, and no approvals are issued after 4 p.m.',
      },
      {
        question: 'What does a finished basement in Catharpin cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Catharpin quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Catharpin, VA is a lower level in western Prince William County, ZIP 20143. The county says finishing a basement always requires a permit. This is not a Haymarket production-house basement and it is not a Nokesville basement.',
      'Applications go through the county ePortal. Zoning approval is step one, at a counter open 8 a.m. to 4 p.m., with no approvals after 4 p.m. The floor plan has to show room dimensions, square footage, intended uses, and whether each room is already finished. A second kitchen has its own zoning step. If a contractor applies, the county asks for a Virginia contractor license and a Prince William County business license. Electrical work and gas work are separately licensed trades. Real Elite does not take electrical work.',
      'A Catharpin lower level in ZIP 20143 can be planned from $55,000. That figure is a planning reference, not a quote for this house. Permit fees come from the county fee schedule. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Catharpin lower level can start at $55,000. County permit fees are separate from the project price. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/catharpin-va', label: 'Catharpin service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Prince William County says finishing a basement always requires a permit. Zoning is first. Plan intake wants the floor plan and the building, mechanical, plumbing, and electrical applications that apply. Inspections run 8 a.m. to 3 p.m. Monday through Friday. The division phone is (703) 792-4311.',
        ],
      },
    ],
  },

  'kitchens-glenwood-md': {
    h1: 'Kitchen Remodeling in Glenwood, MD',
    metaDescription:
      'Kitchen remodeling in Glenwood, MD, ZIP 21737. Howard County permits through DILP. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Glenwood?',
        answer:
          'Howard County Department of Inspections, Licenses and Permits, 3430 Courthouse Drive, Ellicott City, phone 410-313-2455, option 4. Residential building permits require electronic submission. Electrical and plumbing have separate applications.',
      },
      {
        question: 'Does a Glenwood kitchen on a well change the first step?',
        answer:
          'When the house is on a private well and septic, the county requires Health Department approval first. That number is 410-313-6300. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Glenwood, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Howard County quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Glenwood, MD is a western Howard County kitchen in ZIP 21737, on a detached house near MD 97 and Ten Oaks Road.',
      'The county department that issues permits is the Department of Inspections, Licenses and Permits in Ellicott City. Residential building permits require electronic submission. Filing fees are nonrefundable and due when the application is made. Electrical work is a separately licensed trade. Real Elite does not take electrical work. A well-and-septic lot needs Health Department approval at 410-313-6300 before that filing.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Glenwood quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-glenwood-md': {
    h1: 'Bathroom Remodeling in Glenwood, MD',
    metaDescription:
      'Bathroom remodeling in Glenwood, MD. Howard County DILP permits. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Glenwood?',
        answer:
          'Howard County Department of Inspections, Licenses and Permits, phone 410-313-2455. Plumbing has its own application. Electrical work is a separately licensed trade.',
      },
      {
        question: 'What does bathroom remodeling in Glenwood, MD cost?',
        answer:
          'Every Glenwood bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines. County filing fees are not that price.',
      },
      {
        question: 'Is a Glenwood bath a Columbia village bath?',
        answer:
          'No. ZIP 21737 is western Howard County along MD 97. A detached house there is a different room from a planned-community bath farther east.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Glenwood, MD is a rural Howard County bath in ZIP 21737, where a well-and-septic lot has a health step before the building permit.',
      'Permits go through DILP at 3430 Courthouse Drive, Ellicott City. Residential building permits require electronic submission. The front counter closes at 5:00 p.m., and the county asks visitors to arrive by 4:00 p.m. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'Every Glenwood bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope. Health Department approval, when the house is on a private well and septic, is 410-313-6300.',
    ],
  },

  'basements-glenwood-md': {
    h1: 'Basement Finishing in Glenwood, MD',
    metaDescription:
      'Basement finishing in Glenwood, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Glenwood, MD?',
        answer:
          'Howard County Department of Inspections, Licenses and Permits, 3430 Courthouse Drive, Ellicott City, phone 410-313-2455. Residential building permits require electronic submission.',
      },
      {
        question: 'Are Howard County filing fees the Glenwood project price?',
        answer:
          'No. Filing fees are nonrefundable and due when the application is made. The amounts stay on the county fee schedule. The project price is a free written estimate after a site walk.',
      },
      {
        question: 'What does a finished basement in Glenwood cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Glenwood quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Glenwood, MD is a lower level on a western Howard County lot in ZIP 21737, where the foundation and any well-and-septic approval come before the finish plan.',
      'Howard County requires electronic submission for residential building permits. The office is DILP in Ellicott City, phone 410-313-2455, option 4. A private well and septic needs Health Department approval at 410-313-6300. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'A Glenwood lower level along MD 97 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Glenwood lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/glenwood-md', label: 'Glenwood service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'DILP is at 3430 Courthouse Drive, Ellicott City, MD 21043. The county says residential building permits require electronic submission, and that filing fees are nonrefundable and payable when the application is made. General permit questions use 410-313-2455, option 4. Arrive by 4:00 p.m.',
        ],
      },
    ],
  },

  'kitchens-clarksville-md': {
    h1: 'Kitchen Remodeling in Clarksville, MD',
    metaDescription:
      'Kitchen remodeling in Clarksville, MD, ZIP 21029. Howard County permits through DILP. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Clarksville?',
        answer:
          'Howard County Department of Inspections, Licenses and Permits, phone 410-313-2455, option 4. Residential building permits require electronic submission. Electrical, plumbing, and mechanical applications are separate.',
      },
      {
        question: 'Are Howard County filing fees the Clarksville project price?',
        answer:
          'No. Filing fees are nonrefundable and payable when the application is made. Amounts stay on the fee schedule. The project price is a free written estimate after a site walk.',
      },
      {
        question: 'What does kitchen remodeling in Clarksville, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Clarksville quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Clarksville, MD is a southern Howard County kitchen in ZIP 21029, near the MD 108 and MD 32 crossing.',
      'Clarksville uses the county office in Ellicott City, not a town hall. Residential building permits require electronic submission. Electrical, plumbing, and mechanical applications are listed separately. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Filing fees are nonrefundable and due when the application is made.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Clarksville quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-clarksville-md': {
    h1: 'Bathroom Remodeling in Clarksville, MD',
    metaDescription:
      'Bathroom remodeling in Clarksville, MD. Howard County DILP permits. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Clarksville?',
        answer:
          'Howard County Department of Inspections, Licenses and Permits, phone 410-313-2455. Plumbing has its own application. Electrical work is a separately licensed trade.',
      },
      {
        question: 'What does bathroom remodeling in Clarksville, MD cost?',
        answer:
          'Every Clarksville bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does a Clarksville water heater need its own permit?',
        answer:
          'The county says a plumbing permit for a water heater, gas or electric, must be pulled by a master plumber, and an inspection is required. That is a plumbing permit, not the project price.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Clarksville, MD is a ZIP 21029 bath near MD 108, and the plumbing application is separate from the residential building permit.',
      'Permits go through DILP at 3430 Courthouse Drive, Ellicott City. Residential building permits require electronic submission. Electrical work is a separately licensed trade. Real Elite does not take electrical work. A water-heater replacement needs a plumbing permit pulled by a master plumber.',
      'Every Clarksville bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope. Filing fees are nonrefundable and are not that price.',
    ],
  },

  'basements-clarksville-md': {
    h1: 'Basement Finishing in Clarksville, MD',
    metaDescription:
      'Basement finishing in Clarksville, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Clarksville, MD?',
        answer:
          'Howard County Department of Inspections, Licenses and Permits, 3430 Courthouse Drive, Ellicott City, phone 410-313-2455. Residential building permits require electronic submission.',
      },
      {
        question: 'Does Clarksville use a town building department?',
        answer:
          'No. ZIP 21029 files with the county department in Ellicott City. Electrical, plumbing, and mechanical applications are separate from the building permit.',
      },
      {
        question: 'What does a finished basement in Clarksville cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Clarksville quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Clarksville, MD is a lower level in southern Howard County, ZIP 21029, filed electronically with DILP in Ellicott City.',
      'The office is 3430 Courthouse Drive, phone 410-313-2455, option 4. Filing fees are nonrefundable and payable when the application is made. Electrical work is a separately licensed trade. Real Elite does not take electrical work. A low cellar and a full-height walkout are different jobs.',
      'A Clarksville lower level near MD 32 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Clarksville lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/clarksville-md', label: 'Clarksville service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'DILP is at 3430 Courthouse Drive, Ellicott City, MD 21043. Residential building permits require electronic submission. The Licenses and Permits Division number is 410-313-2455, option 4. The front counter closes at 5:00 p.m. Arrive by 4:00 p.m.',
        ],
      },
    ],
  },

  'kitchens-brookeville-md': {
    h1: 'Kitchen Remodeling in Brookeville, MD',
    metaDescription:
      'Kitchen remodeling in Brookeville, MD starts with the town. Inside the Town of Brookeville, town approval comes before the county application.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Brookeville?',
        answer:
          'Inside the Town of Brookeville, town approval comes before the county application; a ZIP 20833 home outside town limits goes straight to Montgomery County. Town questions go to 5 High Street, Brookeville, MD 20833, phone 301-570-4465. County questions go to 240-777-0311.',
      },
      {
        question: 'Does a cabinet replacement in Brookeville skip the town?',
        answer:
          'Cabinet install, repair, or replacement most likely will not need a permit. An interior alteration likely will. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Brookeville, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Brookeville quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Brookeville, MD starts with the parcel: inside the Town of Brookeville, the county requires town approval before the county application; outside town limits, the county permit is the path.',
      'Town questions go to 5 High Street, Brookeville, MD 20833, phone 301-570-4465. County staff are at 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. A layout change is an interior alteration. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Plumbing questions go to WSSC.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Brookeville quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-brookeville-md': {
    h1: 'Bathroom Remodeling in Brookeville, MD',
    metaDescription:
      'Bathroom remodeling in Brookeville, MD. Inside town limits, town approval comes before the county application. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Brookeville?',
        answer:
          'Inside the Town of Brookeville, the town, then Montgomery County; outside town limits, the county. Town questions go to 301-570-4465 at 5 High Street. County phone 240-777-0311.',
      },
      {
        question: 'What does bathroom remodeling in Brookeville, MD cost?',
        answer:
          'Every Brookeville bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does caulking a Brookeville bath skip the town?',
        answer:
          'Bathroom caulking most likely will not need a permit. Municipality rules are separate from that guidance. An interior alteration likely needs a permit. Town questions go to 301-570-4465.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Brookeville, MD: for a home inside the Town of Brookeville, the county requires town approval first, then the county application. A ZIP 20833 home outside town limits uses the county alone.',
      'County staff are at the Department of Permitting Services in Wheaton. Town questions go to 5 High Street, phone 301-570-4465. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Plumbing questions go to WSSC.',
      'Every Brookeville bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope. When the home is inside town limits, the town step is named in that estimate before any filing.',
    ],
  },

  'basements-brookeville-md': {
    h1: 'Basement Finishing in Brookeville, MD',
    metaDescription:
      'Basement finishing in Brookeville, MD, ZIP 20833. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Brookeville, MD?',
        answer:
          'Inside the Town of Brookeville, the town first, then Montgomery County; outside town limits, the county. An interior alteration will likely need a county permit. Town phone 301-570-4465.',
      },
      {
        question: 'Where do Brookeville town questions go?',
        answer:
          '5 High Street, Brookeville, MD 20833, phone 301-570-4465. County questions go to 240-777-0311 at 2425 Reedie Drive, 7th floor, Wheaton.',
      },
      {
        question: 'What does a finished basement in Brookeville cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Brookeville quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Brookeville, MD: if the home is inside the Town of Brookeville, the county wants town approval before the county application; outside town limits, the county permit is the path.',
      'The county says an interior alteration will likely need a permit. Town questions go to 5 High Street, phone 301-570-4465. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Association rules, where a lot has them, sit outside the county list.',
      'A Brookeville lower level in ZIP 20833 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Brookeville lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/brookeville-md', label: 'Brookeville service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Inside town limits, town approval is required before the county application. Town questions go to 5 High Street, Brookeville, MD 20833, phone 301-570-4465. County questions go to 240-777-0311 at 2425 Reedie Drive, 7th floor, Wheaton.',
        ],
      },
    ],
  },

  'kitchens-broad-run-va': {
    h1: 'Kitchen Remodeling in Broad Run, VA',
    metaDescription:
      'Kitchen remodeling in Broad Run, VA, ZIP 20137. Loudoun County alteration permits. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Broad Run?',
        answer:
          'Loudoun County Building and Development, 1 Harrison Street SE, Leesburg, phone 703-777-0220. Renovations and alterations are on the typical residential permit list. Apply in LandMARC or in person.',
      },
      {
        question: 'What does a Broad Run alteration fee cover?',
        answer:
          'The county sets a residential alteration building permit fee at 1% of construction costs, plus a $130 plan review fee. That is a county fee, not the project price. Electrical, gas, mechanical, and plumbing are separate trade permits.',
      },
      {
        question: 'What does kitchen remodeling in Broad Run, VA cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Broad Run quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Broad Run, VA is an alteration of existing space in ZIP 20137, south of Leesburg along Evergreen Mills Road.',
      'Loudoun County says an alteration changes the use of existing square footage. The application is signed by the property owner and can go through LandMARC or the Leesburg counter, Monday through Friday, 8:30 a.m. to 5 p.m. If the parcel is inside an incorporated town, the county asks for an approved town zoning permit with the application. Electrical work and gas work are separately licensed trades. Real Elite does not take electrical work. Plan review is required for gas permits on residential alterations as of October 1, 2025.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Broad Run quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-broad-run-va': {
    h1: 'Bathroom Remodeling in Broad Run, VA',
    metaDescription:
      'Bathroom remodeling in Broad Run, VA. Loudoun County trade permits cover plumbing. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Broad Run?',
        answer:
          'Loudoun County Building and Development, phone 703-777-0220. Plumbing is a separate trade permit. A lot on a well and septic needs Health Department approval before the application, at (703) 777-0234.',
      },
      {
        question: 'What does bathroom remodeling in Broad Run, VA cost?',
        answer:
          'Every Broad Run bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines. The county alteration fee is not that price.',
      },
      {
        question: 'Does a Broad Run bath inside a town file only with the county?',
        answer:
          'The county says a parcel inside an incorporated town needs an approved town zoning permit with the application. We confirm the permit steps with the county before work starts.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Broad Run, VA is a Loudoun County bath in ZIP 20137, and plumbing is its own trade permit beside the building permit.',
      'Questions go to 1 Harrison Street SE, Leesburg, phone 703-777-0220. Electrical work is a separately licensed trade. Real Elite does not take electrical work. A well-and-septic lot needs Health Department approval before applying, at (703) 777-0234. The counter is open 8:30 a.m. to 5 p.m. Monday through Friday.',
      'Every Broad Run bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope. County fees stay on the county schedule.',
    ],
  },

  'basements-broad-run-va': {
    h1: 'Basement Finishing in Broad Run, VA',
    metaDescription:
      'Basement finishing in Broad Run, VA. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Broad Run, VA?',
        answer:
          'Loudoun County Building and Development, phone 703-777-0220. Finished basements are on the typical residential permit list. A building and zoning permit covers architectural and structural work. Electrical, gas, mechanical, and plumbing are separate.',
      },
      {
        question: 'What county fee applies to a Broad Run finished basement?',
        answer:
          'For the county typical finished basement, fees are 1% of the construction cost, not including electrical, mechanical, plumbing, and gas, with a $65 minimum. A personal kitchen adds a $165 zoning permit fee. Plan review, when required, adds $130. Those are county fees, not the project price.',
      },
      {
        question: 'What does a finished basement in Broad Run cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Broad Run quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Broad Run, VA is a finished lower level in Loudoun County, ZIP 20137, and the county lists finished basements among work that typically needs a permit.',
      'A building and zoning application, signed by the property owner, covers architectural and structural work. If the parcel is inside an incorporated town, the county asks for an approved town zoning permit with the application. Trade permits are separate. Apply in LandMARC or at 1 Harrison Street SE, Leesburg. Electrical work and gas work are separately licensed trades. Real Elite does not take electrical work.',
      'A Broad Run lower level in ZIP 20137 can be planned from $55,000. That figure is a planning reference, not a quote for this house. County basement fees start from 1% of construction cost with a $65 minimum, excluding the trades. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Broad Run lower level can start at $55,000. County fees are separate from the project price. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/broad-run-va', label: 'Broad Run service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Building and Development is at 1 Harrison Street SE, Leesburg, VA 20175, phone 703-777-0220. Hours are Monday through Friday, 8:30 a.m. to 5 p.m. The county typical finished-basement fee is 1% of construction cost, excluding electrical, mechanical, plumbing, and gas, with a $65 minimum. A personal kitchen adds a $165 zoning fee.',
        ],
      },
    ],
  },

  'kitchens-kensington-md': {
    h1: 'Kitchen Remodeling in Kensington, MD',
    metaDescription:
      'Kitchen remodeling in Kensington, MD, ZIP 20895. The county permit comes before town approval. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Kensington?',
        answer:
          'The Town of Kensington requires the county permit prior to city approval. Town questions go to 3710 Mitchell Street, Kensington, MD 20895, phone 301-949-2424. Chevy Chase View uses a Kensington mailing address and is listed for both county and city approval.',
      },
      {
        question: 'Does a cabinet replacement need a permit?',
        answer:
          'Cabinet install, repair, or replacement most likely will not need a permit. An interior alteration likely will. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Kensington, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Kensington quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Kensington, MD has to name the municipality, because a 20895 mailing address is not one permit order.',
      'The Town of Kensington requires the county permit prior to city approval. Town questions go to 3710 Mitchell Street, phone 301-949-2424. Chevy Chase View, P.O. Box 136, Kensington, MD 20895, is listed for both county and city approval. A layout change is an interior alteration. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Kensington quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-kensington-md': {
    h1: 'Bathroom Remodeling in Kensington, MD',
    metaDescription:
      'Bathroom remodeling in Kensington, MD. The municipality in ZIP 20895 sets the approval order. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Kensington?',
        answer:
          'Montgomery County and, where the county requires it, the town. The Town of Kensington office is 3710 Mitchell Street, phone 301-949-2424. County phone 240-777-0311.',
      },
      {
        question: 'What does bathroom remodeling in Kensington, MD cost?',
        answer:
          'Every Kensington bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does caulking a Kensington bath need the town step?',
        answer:
          'Bathroom caulking most likely will not need a permit. Municipality rules are separate from that guidance. An interior alteration likely needs a permit. The parcel is checked either way.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Kensington, MD depends on whether the parcel is the Town of Kensington or another municipality that uses a Kensington address.',
      'County staff are at the Department of Permitting Services in Wheaton. Town of Kensington questions go to 3710 Mitchell Street, phone 301-949-2424. Chevy Chase View is listed for both approvals and uses a Kensington post office box. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Plumbing questions go to WSSC.',
      'Every Kensington bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope. The municipality is named in that estimate before any filing.',
    ],
  },

  'basements-kensington-md': {
    h1: 'Basement Finishing in Kensington, MD',
    metaDescription:
      'Basement finishing in Kensington, MD, ZIP 20895. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Kensington, MD?',
        answer:
          'The county permit first, then the Town of Kensington. An interior alteration will likely need a county permit. Kensington requires the county permit prior to city approval. Town phone 301-949-2424.',
      },
      {
        question: 'Why can two Kensington neighbors file in a different order?',
        answer:
          'ZIP 20895 is not one municipality. The Town of Kensington requires the county permit prior to city approval. Chevy Chase View uses a Kensington mailing address and is listed for both county and city approval. The parcel picks the order.',
      },
      {
        question: 'What does a finished basement in Kensington cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Kensington quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Kensington, MD is a lower level in ZIP 20895, and the county permit comes before Town of Kensington approval.',
      'The county says an interior alteration will likely need a permit, and that several municipalities require a permit in addition to the county permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Town questions go to 3710 Mitchell Street, Kensington, MD 20895, phone 301-949-2424.',
      'A Kensington lower level in ZIP 20895 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Kensington lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/kensington-md', label: 'Kensington service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Town of Kensington questions go to 3710 Mitchell Street, phone 301-949-2424. Kensington requires the county permit prior to city approval. Chevy Chase View, which uses a Kensington post office box, is listed for both. County questions go to 240-777-0311.',
        ],
      },
    ],
  },

  'kitchens-woodbine-md': {
    h1: 'Kitchen Remodeling in Woodbine, MD',
    metaDescription:
      'Kitchen remodeling in Woodbine, MD, ZIP 21797. The parcel decides the county permit office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Woodbine?',
        answer:
          'The parcel decides. A Howard County parcel uses the Department of Inspections, Licenses and Permits, 3430 Courthouse Drive, Ellicott City, phone 410-313-2455, option 4. Carroll County zoning cases also list Woodbine addresses in ZIP 21797.',
      },
      {
        question: 'Is every Woodbine kitchen the same county filing?',
        answer:
          'No. ZIP 21797 includes Woodbine addresses in Carroll County zoning cases, including 5407 Woodbine Road. Filing fees on a Howard County application are nonrefundable and payable when the application is made. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the office for the parcel before work starts.',
      },
      {
        question: 'What does kitchen remodeling in Woodbine, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Woodbine quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Woodbine, MD is a ZIP 21797 kitchen along MD 94, and the parcel decides whether the filing is Howard County or Carroll County.',
      'A Howard County parcel uses DILP in Ellicott City. Residential building permits require electronic submission. A house on a private well and septic needs Health Department approval at 410-313-6300 first. Carroll County zoning cases include Woodbine addresses in this ZIP. We confirm the county and the permit office for the parcel before work starts. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Woodbine quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-woodbine-md': {
    h1: 'Bathroom Remodeling in Woodbine, MD',
    metaDescription:
      'Bathroom remodeling in Woodbine, MD. The parcel decides the county permit office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Woodbine?',
        answer:
          'The parcel decides. A Howard County parcel uses the Department of Inspections, Licenses and Permits, phone 410-313-2455. Plumbing has its own application. A water heater, gas or electric, needs a plumbing permit pulled by a master plumber.',
      },
      {
        question: 'What does bathroom remodeling in Woodbine, MD cost?',
        answer:
          'Every Woodbine bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines. County filing fees are not that price.',
      },
      {
        question: 'Is every Woodbine bath the same county filing?',
        answer:
          'No. ZIP 21797 includes Woodbine addresses in Carroll County zoning cases. A Howard County parcel uses DILP in Ellicott City. We confirm the office for the parcel before work starts.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Woodbine, MD is a ZIP 21797 bath, and a water-heater change on a Howard County parcel is a plumbing permit pulled by a master plumber.',
      'A Howard County parcel uses DILP at 3430 Courthouse Drive, Ellicott City, phone 410-313-2455. Residential building permits require electronic submission. Carroll County zoning cases include Woodbine addresses in this ZIP. We confirm the county and the permit office for the parcel before work starts. Electrical work is a separately licensed trade. Real Elite does not take electrical work. A water-heater inspection is required on that Howard County plumbing permit.',
      'Every Woodbine bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-woodbine-md': {
    h1: 'Basement Finishing in Woodbine, MD',
    metaDescription:
      'Basement finishing in Woodbine, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Woodbine, MD?',
        answer:
          'The parcel decides. A Howard County parcel uses the Department of Inspections, Licenses and Permits, 3430 Courthouse Drive, Ellicott City, phone 410-313-2455. Residential building permits require electronic submission. We confirm the office before work starts.',
      },
      {
        question: 'Are Howard County filing fees the Woodbine project price?',
        answer:
          'No. Filing fees are nonrefundable and due when the application is made. The amounts stay on the county fee schedule. The project price is a free written estimate after a site walk.',
      },
      {
        question: 'What does a finished basement in Woodbine cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Woodbine quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Woodbine, MD is a lower level in ZIP 21797 along MD 94, and the parcel decides the county permit office.',
      'A Howard County parcel requires electronic submission for a residential building permit. That office is in Ellicott City, phone 410-313-2455, option 4. A private well and septic needs Health Department approval at 410-313-6300. Carroll County zoning cases include Woodbine addresses in this ZIP. We confirm the county and the permit office for the parcel before work starts. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'A Woodbine lower level along MD 94 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Woodbine lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/woodbine-md', label: 'Woodbine service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'When the parcel is in Howard County, DILP is at 3430 Courthouse Drive, Ellicott City, MD 21043. Residential building permits require electronic submission, and filing fees are nonrefundable and payable when the application is made. The Licenses and Permits Division number is 410-313-2455, option 4. We confirm the county for the parcel before work starts.',
        ],
      },
    ],
  },

  'kitchens-dickerson-md': {
    h1: 'Kitchen Remodeling in Dickerson, MD',
    metaDescription:
      'Kitchen remodeling in Dickerson, MD, ZIP 20842. Montgomery County permits in Wheaton. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Dickerson?',
        answer:
          'County questions go to the Department of Permitting Services, 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. We confirm the permit steps for the parcel before work starts.',
      },
      {
        question: 'Does an interior kitchen change in Dickerson need a permit?',
        answer:
          'The county says an interior alteration will likely need a permit, and that cabinet install, repair, or replacement most likely will not. Electrical work is on the likely-permit list. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Dickerson, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Dickerson quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Dickerson, MD is a western Montgomery County kitchen in ZIP 20842, along MD 28. We confirm the permit steps for the parcel before work starts.',
      'County questions go to the Department of Permitting Services in Wheaton. An interior alteration will likely need a permit. Cabinets most likely will not. Plumbing questions go to WSSC. A well or a septic system likely needs a permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Dickerson quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-dickerson-md': {
    h1: 'Bathroom Remodeling in Dickerson, MD',
    metaDescription:
      'Bathroom remodeling in Dickerson, MD. Montgomery County permits. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Dickerson?',
        answer:
          'County questions go to the Department of Permitting Services, phone 240-777-0311. We confirm the permit steps for the parcel before work starts. Plumbing questions go to WSSC.',
      },
      {
        question: 'What does bathroom remodeling in Dickerson, MD cost?',
        answer:
          'Every Dickerson bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does caulking a Dickerson bath need a county permit?',
        answer:
          'Bathroom caulking most likely will not need a permit. An interior alteration likely will. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Dickerson, MD is a Montgomery County bath in ZIP 20842. We confirm the permit steps for the parcel before work starts.',
      'The county office is the Department of Permitting Services in Wheaton, phone 240-777-0311, Monday through Friday, 7:30 a.m. to 4 p.m. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Plumbing questions go to WSSC. A well or a septic system is on the likely-permit list.',
      'Every Dickerson bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-dickerson-md': {
    h1: 'Basement Finishing in Dickerson, MD',
    metaDescription:
      'Basement finishing in Dickerson, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Dickerson, MD?',
        answer:
          'County questions go to the Department of Permitting Services, phone 240-777-0311. We confirm the permit steps for the parcel before work starts. An interior alteration will likely need a permit.',
      },
      {
        question: 'What is checked before a Dickerson lower level is finished?',
        answer:
          'Headroom, the stair, and moisture. Houses along MD 28 sit near the Potomac and the Monocacy. A dry reading on one day is not a finish plan. Electrical work is a separately licensed trade.',
      },
      {
        question: 'What does a finished basement in Dickerson cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Dickerson quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Dickerson, MD is a lower level in western Montgomery County, ZIP 20842, and the county treats an interior alteration as work that will likely need a permit.',
      'County questions go to 240-777-0311. We confirm the permit steps for the parcel before work starts. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Plumbing questions go to WSSC. A well or a septic system likely needs a permit.',
      'A Dickerson lower level along MD 28 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Dickerson cellar can start at $55,000. A low cellar is not a walkout on every MD 28 lot. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/dickerson-md', label: 'Dickerson service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Department of Permitting Services, 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. We confirm the permit steps for the parcel before work starts.',
        ],
      },
    ],
  },

  'kitchens-fairfax-va': {
    h1: 'Kitchen Remodeling in Fairfax, VA',
    metaDescription:
      'Kitchen remodeling in Fairfax, VA, inside the City of Fairfax. City Code Administration permits inside city limits. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in the City of Fairfax?',
        answer:
          'The Office of Code Administration, 10455 Armstrong Street, Suite 208, Fairfax, VA 22030, phone (703) 385-7830. A residential building permit covers alterations. A Fairfax address outside city limits is a Fairfax County parcel.',
      },
      {
        question: 'Does a wall change in a City of Fairfax kitchen need a permit?',
        answer:
          'Yes. The city requires a building permit to add, remove, or modify a wall, whether it is load-bearing or not. Electrical work and gas work are separately licensed trades. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Fairfax, VA cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a City of Fairfax quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in the independent City of Fairfax. ZIPs 22030, 22031 and 22032 each include city and county addresses; a county parcel uses Fairfax County Land Development Services.',
      'Inside the city, questions go to the Office of Code Administration, 10455 Armstrong Street, Suite 208, phone (703) 385-7830. A wall change needs a building permit. Electrical work and gas work are separately licensed trades. Real Elite does not take electrical work. We confirm the permit steps with the city before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a City of Fairfax quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-fairfax-va': {
    h1: 'Bathroom Remodeling in Fairfax, VA',
    metaDescription:
      'Bathroom remodeling in Fairfax, VA, in the City of Fairfax. A shower pan needs a plumbing permit. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in the City of Fairfax?',
        answer:
          'The Office of Code Administration, phone (703) 385-7830, at 10455 Armstrong Street, Suite 208. A shower pan needs a plumbing permit even when it is replaced in the same place.',
      },
      {
        question: 'What does bathroom remodeling in Fairfax, VA cost?',
        answer:
          'Every City of Fairfax bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines. City filing fees are not that price.',
      },
      {
        question: 'Does a same-place shower pan in the city skip the permit?',
        answer:
          'No. The city requires a plumbing permit for a shower pan, including a replacement in the same location. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in the City of Fairfax: inside city limits, a shower pan needs a plumbing permit even when it stays in the same place.',
      'Questions go to Code Administration at 10455 Armstrong Street, Suite 208, phone (703) 385-7830. Office hours are 8:30 a.m. to 5:00 p.m. Monday through Friday. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps with the city before work starts.',
      'Every City of Fairfax bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-fairfax-va': {
    h1: 'Basement Finishing in Fairfax, VA',
    metaDescription:
      'Basement finishing in Fairfax, VA, inside the City of Fairfax. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in the City of Fairfax?',
        answer:
          'The Office of Code Administration, 10455 Armstrong Street, Suite 208, phone (703) 385-7830. Alterations in the City of Fairfax fall under a residential building permit. The city inspects renovations and major repairs. A basement inside the independent City of Falls Church goes to that city’s permit office. For a Fairfax County property, start with county Land Development Services; inside the City of Fairfax, contact city Code Administration. Establish the parcel’s jurisdiction before selecting an application.',
      },
      {
        question: 'Does a Fairfax lower level use the city or the county permit office?',
        answer:
          'It depends on the parcel, not the ZIP. ZIPs 22030, 22031 and 22032 each include city and county addresses. Inside city limits, the city issues the permit; a Fairfax County parcel uses Land Development Services. We confirm which one applies before work starts.',
      },
      {
        question: 'What does a finished basement in the City of Fairfax cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a City of Fairfax quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in the independent City of Fairfax: inside city limits, an alteration needs a residential building permit from the city.',
      'Code Administration reviews plans and inspects renovations and major repairs. The office is 10455 Armstrong Street, Suite 208, phone (703) 385-7830. Phone hours are 7:00 a.m. to 5:00 p.m. Monday through Friday. A Fairfax address that sits in Fairfax County uses Land Development Services. Electrical work and gas work are separately licensed trades. Real Elite does not take electrical work.',
      'A City of Fairfax lower level can be planned from $55,000. That figure is a planning reference, not a quote for this house. The city fee for repairs and alterations is $93.60 plus 1% of the project cost over $1,000. That is a city fee, not the project price. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: "jurisdiction",
        title: "Fairfax basement remodeling: city, county, or Falls Church?",
        paragraphs: [
          "A Fairfax mailing address can describe a city property or a county property, including within ZIPs 22030, 22031, and 22032. This service page covers the City of Fairfax; the county guide explains the separate PLUS application path for county parcels.",
          "For a Fairfax County basement finish, Land Development Services requires a building permit, with trade permits where the scope calls for them. Vienna and Clifton add town review, while the City of Fairfax and the City of Falls Church operate their own permit offices.",
          "At the site visit, we review the stair, existing openings, moisture concerns, and the intended rooms together. A family room and a lower level intended for sleeping need different questions settled before a finish list becomes a written scope."
        ],
        links: [
          {
            href: "/permit-guides/fairfax-county-va",
            label: "Fairfax County basement permits and town review"
          },
          {
            href: "/permit-guides/falls-church-city-of-fairfax-va",
            label: "City of Fairfax and Falls Church permit guide"
          },
          {
            href: "/services/basements/northern-virginia",
            label: "Northern Virginia basement finishing hub"
          },
          {
            href: "/service-areas/fairfax-county-va",
            label: "Fairfax County remodeling service area"
          }
        ]
      },
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a City of Fairfax lower level can start at $55,000. The city fee for repairs and alterations is separate from that figure. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/fairfax-va', label: 'Fairfax service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Office of Code Administration and Fire Marshal, 10455 Armstrong Street, Suite 208, Fairfax, VA 22030, phone (703) 385-7830. Office hours are Monday through Friday, 8:30 a.m. to 5:00 p.m. We confirm the permit steps with the city before work starts.',
        ],
      },
    ],
  },

  'kitchens-delaplane-va': {
    h1: 'Kitchen Remodeling in Delaplane, VA',
    metaDescription:
      'Kitchen remodeling in Delaplane, VA, ZIP 20144. Fauquier County building and trade permits. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Delaplane?',
        answer:
          'Fauquier County, 16 Courthouse Square, Warrenton, phone 540-422-8230. Building and trade permits are required for a kitchen remodel, including a wall or partition change. We confirm the permit steps for the parcel before work starts.',
      },
      {
        question: 'Does a Delaplane kitchen need a zoning permit too?',
        answer:
          'A zoning permit is typically not required for an interior renovation, and it may be required for a basement or when the scope leaves the kitchen. The walk-through program is suspended indefinitely. Electrical work and gas work are separately licensed trades. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Delaplane, VA cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Delaplane quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Delaplane, VA is a Fauquier County kitchen along Route 17 in ZIP 20144, between Upperville and Marshall.',
      'Questions go to 16 Courthouse Square, Warrenton, VA 20186, phone 540-422-8230. Office hours are Monday through Friday, 8:00 a.m. to 4:30 p.m., and in-person applications stop at 4 p.m. Building and trade permits cover a kitchen remodel. The walk-through program is suspended indefinitely. A zoning permit may still apply when the scope is a basement or leaves the interior. Electrical work and gas work are separately licensed trades. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Delaplane quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-delaplane-va': {
    h1: 'Bathroom Remodeling in Delaplane, VA',
    metaDescription:
      'Bathroom remodeling in Delaplane, VA. A new bath on public water needs the utility approval. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Delaplane?',
        answer:
          'Fauquier County Community Development, phone 540-422-8230, at 16 Courthouse Square, Warrenton. Building and trade permits are required for a bath remodel. We confirm the permit steps for the parcel before work starts.',
      },
      {
        question: 'What does bathroom remodeling in Delaplane, VA cost?',
        answer:
          'Every Delaplane bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does a new Delaplane bath on a well need the Health Department?',
        answer:
          'Adding bedrooms on a private well and septic needs a Health Department construction permit or the SAP form. A new bathroom on public water and sewer needs the public utility approval. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Delaplane, VA is a Fauquier County bath in ZIP 20144, and building and trade permits are required for the remodel.',
      'The office is 16 Courthouse Square, Warrenton, phone 540-422-8230, Monday through Friday, 8:00 a.m. to 4:30 p.m. Building and trade permits are required for a bath remodel. A zoning permit is typically not required for an interior renovation. Electrical work and gas work are separately licensed trades. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'Every Delaplane bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-delaplane-va': {
    h1: 'Basement Finishing in Delaplane, VA',
    metaDescription:
      'Basement finishing in Delaplane, VA. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Delaplane, VA?',
        answer:
          'Fauquier County, 16 Courthouse Square, Warrenton, phone 540-422-8230. A zoning permit may be required when the work is a basement. We confirm the permit steps for the parcel before work starts.',
      },
      {
        question: 'What is different about a Delaplane lower level?',
        answer:
          'The county says a zoning permit is typically not required for an interior renovation, and that it may be required for a basement. A conservation easement on the parcel needs the county attorney compliance form. The passed final inspection is the certificate of occupancy for a residential alteration.',
      },
      {
        question: 'What does a finished basement in Delaplane cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Delaplane quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Delaplane, VA is a lower level in Fauquier County, ZIP 20144, and a zoning permit may be required because the work is a basement.',
      'Questions go to 16 Courthouse Square, Warrenton, phone 540-422-8230. The walk-through program is suspended indefinitely. In-person applications are not accepted after 4 p.m. If the parcel is in a conservation easement, the county attorney compliance form goes with the application. Electrical work and gas work are separately licensed trades. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'A Delaplane lower level along Route 17 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Delaplane lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/delaplane-va', label: 'Delaplane service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Community Development, 16 Courthouse Square, Warrenton, VA 20186, phone 540-422-8230. Office hours are Monday through Friday, 8:00 a.m. to 4:30 p.m. A zoning permit may be required for a basement. We confirm the permit steps for the parcel before work starts.',
        ],
      },
    ],
  },

  'kitchens-marriottsville-md': {
    h1: 'Kitchen Remodeling in Marriottsville, MD',
    metaDescription:
      'Kitchen remodeling in Marriottsville, MD, ZIP 21104. The parcel decides the county. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Marriottsville?',
        answer:
          'The parcel decides the county. When it is Howard County, questions go to 3430 Courthouse Drive, Ellicott City, phone 410-313-2455, option 4. We confirm the permit steps for the parcel before work starts.',
      },
      {
        question: 'Does a Marriottsville cabinet swap need the Health Department?',
        answer:
          'A cabinet replacement is not a well-and-septic question. When the parcel is in Howard County and the house is on a private well and septic, Health Department approval comes before a permit that the work requires. That number is 410-313-6300. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Marriottsville, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Marriottsville quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Marriottsville, MD is a kitchen in ZIP 21104, along Marriottsville Road near the Patapsco. The mailing town does not decide the county.',
      'When the parcel is in Howard County, questions go to 3430 Courthouse Drive, Ellicott City, MD 21043, phone 410-313-2455, option 4. The front counter closes at 5:00 p.m. Arrive by 4:00 p.m. A private well and septic in Howard County needs Health Department approval before the permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Marriottsville quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-marriottsville-md': {
    h1: 'Bathroom Remodeling in Marriottsville, MD',
    metaDescription:
      'Bathroom remodeling in Marriottsville, MD. A water heater needs a master plumber permit. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Marriottsville?',
        answer:
          'The parcel decides the county. When it is Howard County, questions go to 410-313-2455, option 4, at 3430 Courthouse Drive, Ellicott City. We confirm the permit steps for the parcel before work starts.',
      },
      {
        question: 'What does bathroom remodeling in Marriottsville, MD cost?',
        answer:
          'Every Marriottsville bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does a Marriottsville water heater need its own permit?',
        answer:
          'When the parcel is in Howard County, a plumbing permit for a water heater, gas or electric, must be pulled by a master plumber, and an inspection is required. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Marriottsville, MD is a bath in ZIP 21104. The parcel decides the county before a water-heater permit is assigned.',
      'When the parcel is in Howard County, questions go to 3430 Courthouse Drive, Ellicott City, phone 410-313-2455, option 4. Arrive by 4:00 p.m. A Howard County house on a private well and septic needs Health Department approval first, at 410-313-6300. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'Every Marriottsville bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-marriottsville-md': {
    h1: 'Basement Finishing in Marriottsville, MD',
    metaDescription:
      'Basement finishing in Marriottsville, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Marriottsville, MD?',
        answer:
          'The parcel decides the county. When it is Howard County, questions go to 3430 Courthouse Drive, Ellicott City, phone 410-313-2455. We confirm the permit steps for the parcel before work starts.',
      },
      {
        question: 'Does a Marriottsville lower level on a well start at the Health Department?',
        answer:
          'When the parcel is in Howard County and the house is on a private well and septic, Health Department approval comes before the permit. That number is 410-313-6300. Electrical work is a separately licensed trade.',
      },
      {
        question: 'What does a finished basement in Marriottsville cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Marriottsville quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Marriottsville, MD is a lower level in ZIP 21104. The parcel decides which county office is asked.',
      'When the parcel is in Howard County, questions go to 3430 Courthouse Drive, phone 410-313-2455, option 4. The front counter closes at 5:00 p.m. A private well and septic in Howard County needs Health Department approval first. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'A Marriottsville lower level near the Patapsco can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Marriottsville lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/marriottsville-md', label: 'Marriottsville service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'When the parcel is in Howard County, questions go to 3430 Courthouse Drive, Ellicott City, MD 21043, phone 410-313-2455, option 4. Arrive by 4:00 p.m. We confirm the permit steps for the parcel before work starts.',
        ],
      },
      {
        id: 'parcel-office',
        title: 'Where does a Marriottsville basement go if the parcel is not Howard County?',
        paragraphs: [
          'A Marriottsville lower level is not automatically a Howard County permit. When the parcel is in Carroll County, the finished basement needs Carroll\'s building permit, and the electrical permit and any new plumbing permit have to be applied for before that building permit is issued. Carroll\'s office is 225 North Center Street, Westminster (main number ends in 2400). A Baltimore County parcel is filed with Permits, Approvals and Inspections at 111 West Chesapeake Avenue, Towson (number ends in 3353).',
        ],
      },
    ],
  },

  'kitchens-ellicott-city-md': {
    h1: 'Kitchen Remodeling in Ellicott City, MD',
    metaDescription:
      'Kitchen remodeling in Ellicott City, MD, for ZIP 21042 and ZIP 21043. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Ellicott City?',
        answer:
          'The parcel decides the county. When it is Howard County, questions go to 3430 Courthouse Drive, Ellicott City, MD 21043, phone 410-313-2455, option 4. ZIP 21042 and ZIP 21043 are the mailing area.',
      },
      {
        question: 'Does a Main Street kitchen file somewhere else?',
        answer:
          'We confirm the permit office from the parcel, not the ZIP. A house in ZIP 21042 and a house in ZIP 21043 are both Ellicott City mailing areas. When the parcel is in Howard County, questions go to the Courthouse Drive office. Arrive by 4:00 p.m. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Ellicott City, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Ellicott City quote.',
      },
    ],
    paragraphs: [
      'We remodel kitchens in Ellicott City, MD, in ZIP 21042 or ZIP 21043. The ZIP code alone does not decide which county issues the permit.',
      'When the parcel is in Howard County, questions go to 3430 Courthouse Drive, Ellicott City, MD 21043, phone 410-313-2455, option 4. The front counter closes at 5:00 p.m. A private well and septic in Howard County needs Health Department approval first, at 410-313-6300. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Ellicott City quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-ellicott-city-md': {
    h1: 'Bathroom Remodeling in Ellicott City, MD',
    metaDescription:
      'Bathroom remodeling in Ellicott City, MD, in ZIP 21042 or ZIP 21043. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Ellicott City?',
        answer:
          'The parcel decides the county. When it is Howard County, questions go to 410-313-2455, option 4, at 3430 Courthouse Drive. ZIP 21042 and ZIP 21043 are the mailing area.',
      },
      {
        question: 'What does bathroom remodeling in Ellicott City, MD cost?',
        answer:
          'Every Ellicott City bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does an Ellicott City water heater need a plumber permit?',
        answer:
          'When the parcel is in Howard County, a plumbing permit for a water heater, gas or electric, must be pulled by a master plumber, and an inspection is required. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Ellicott City, MD is a bath in ZIP 21042 or ZIP 21043. The parcel decides the county before an office is named.',
      'When the parcel is in Howard County, questions go to 410-313-2455, option 4. Arrive by 4:00 p.m. Plumbing and mechanical questions can also go to 410-313-1840. A Howard County water heater needs a plumbing permit pulled by a master plumber. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'Every Ellicott City bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-ellicott-city-md': {
    h1: 'Basement Finishing in Ellicott City, MD',
    metaDescription:
      'Basement finishing in Ellicott City, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Ellicott City, MD?',
        answer:
          'The parcel decides the county. When it is Howard County, questions go to 3430 Courthouse Drive, Ellicott City, phone 410-313-2455. ZIP 21042 and ZIP 21043 are the mailing area.',
      },
      {
        question: 'Does a lower level near the Patapsco use a different office?',
        answer:
          'We confirm the permit office from the parcel, not the ZIP. When the parcel is in Howard County, questions go to the Courthouse Drive counter. A Howard County house on a private well and septic needs Health Department approval first, at 410-313-6300. We confirm the permit steps for the parcel before work starts.',
      },
      {
        question: 'What does a finished basement in Ellicott City cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not an Ellicott City quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Ellicott City, MD is a lower level in ZIP 21042 or ZIP 21043. We confirm the permit office from the parcel, not the ZIP.',
      'When the parcel is in Howard County, questions go to 410-313-2455, option 4. The front counter closes at 5:00 p.m. Electrical work is a separately licensed trade. Real Elite does not take electrical work. A low cellar on Main Street and a full-height lower level in ZIP 21042 are different jobs. We confirm the permit steps for the parcel before work starts.',
      'An Ellicott City lower level can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for an Ellicott City lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/ellicott-city-md', label: 'Ellicott City service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'When the parcel is in Howard County, questions go to 3430 Courthouse Drive, Ellicott City, MD 21043, phone 410-313-2455, option 4. ZIP 21042 and ZIP 21043 are the mailing area. Arrive by 4:00 p.m.',
        ],
      },
      {
        id: 'howard-form',
        title: 'What does the Howard form ask for on an Ellicott City lower level?',
        paragraphs: [
          'When the parcel is in Howard County, the online interior-alteration form for a finished lower level asks for the count of bedrooms, full baths, and half baths the work affects, and whether water is public or a private well and sewage is public or septic. If a new window or door is cut for egress, the plot plan has to mark that opening. Questions still go to DILP at 3430 Courthouse Drive (number ends in 2455).',
        ],
      },
    ],
  },

  'kitchens-laytonsville-md': {
    h1: 'Kitchen Remodeling in Laytonsville, MD',
    metaDescription:
      'Kitchen remodeling in Laytonsville, MD, ZIP 20882. Town approval comes first only when the parcel is in the town. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Laytonsville?',
        answer:
          'The parcel decides. When it is in the Town of Laytonsville, city approval is required before the county application. Town questions go to P.O. Box 5158, Laytonsville, MD 20882, phone 301-869-0042. A county parcel uses 240-777-0311.',
      },
      {
        question: 'Does a cabinet replacement in Laytonsville skip the town?',
        answer:
          'Installing, repairing, or replacing cabinets most likely will not need a permit. Municipality rules are separate from that guidance. An interior alteration likely will. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Laytonsville, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Laytonsville quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Laytonsville, MD is a kitchen in ZIP 20882 along MD 108. The ZIP does not put the house inside the town.',
      'When the parcel is in the Town of Laytonsville, city approval is required before the county application. Town questions go to P.O. Box 5158, Laytonsville, MD 20882, phone 301-869-0042. A county parcel uses 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311, Monday through Friday, 7:30 a.m. to 4 p.m. An interior alteration will likely need a permit. Cabinets most likely will not. Plumbing questions go to WSSC. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Laytonsville quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-laytonsville-md': {
    h1: 'Bathroom Remodeling in Laytonsville, MD',
    metaDescription:
      'Bathroom remodeling in Laytonsville, MD. Town approval comes first only when the parcel is in the town. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Laytonsville?',
        answer:
          'The parcel decides. When it is in the Town of Laytonsville, town questions go to 301-869-0042 before the county application. A county parcel uses 240-777-0311. Bathroom caulking most likely will not need a permit. An interior alteration likely will.',
      },
      {
        question: 'What does bathroom remodeling in Laytonsville, MD cost?',
        answer:
          'Every Laytonsville bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does a Laytonsville bath on a septic system change the filing?',
        answer:
          'A well or a septic system likely needs a permit. A house on its own well and septic has additional requirements. Plumbing questions go to WSSC. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Laytonsville, MD confirms the parcel before the town at P.O. Box 5158 is treated as the first stop.',
      'When the parcel is in the Town of Laytonsville, the town phone is 301-869-0042 and city approval comes before the county application. A county parcel uses the Wheaton office, phone 240-777-0311, 7:30 a.m. to 4 p.m. Bathroom caulking most likely will not need a permit. A renovation other than a repair does. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'Every Laytonsville bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-laytonsville-md': {
    h1: 'Basement Finishing in Laytonsville, MD',
    metaDescription:
      'Basement finishing in Laytonsville, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Laytonsville, MD?',
        answer:
          'The parcel decides. When it is in the Town of Laytonsville, town approval comes first, phone 301-869-0042, then the county at 240-777-0311. An interior alteration will likely need a permit. We confirm the permit steps for the parcel before work starts.',
      },
      {
        question: 'What is checked before a Laytonsville lower level is finished?',
        answer:
          'Headroom, the stair, moisture, and whether the parcel is inside the town. Town-before-county applies to a Town of Laytonsville parcel. A well or a septic system likely needs a permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does a finished basement in Laytonsville cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Laytonsville quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Laytonsville, MD confirms whether the parcel is in the town before a filing order is assumed.',
      'When the parcel is in the Town of Laytonsville, town questions go to P.O. Box 5158, Laytonsville, MD 20882, phone 301-869-0042, and city approval is required before the county application. A county parcel uses 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. Permits are applied for electronically. A non-refundable filing fee is paid at application unless state law exempts it. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'A Laytonsville lower level off MD 108 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Laytonsville lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/laytonsville-md', label: 'Laytonsville service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'When the parcel is in the Town of Laytonsville, questions go to P.O. Box 5158, Laytonsville, MD 20882, phone 301-869-0042, and city approval is required before the county application. A county parcel uses 240-777-0311.',
        ],
      },
    ],
  },

  'kitchens-barnesville-md': {
    h1: 'Kitchen Remodeling in Barnesville, MD',
    metaDescription:
      'Kitchen remodeling in Barnesville, MD, ZIP 20837. The parcel decides the town or the county office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Barnesville?',
        answer:
          'The parcel decides. A Town of Barnesville parcel needs city approval first. Town questions go to P.O. Box 95, Barnesville, MD 20838, phone 240-415-1659. A Poolesville parcel uses 301-428-8927. A county parcel in neither town uses 240-777-0311.',
      },
      {
        question: 'Does a Barnesville cabinet replacement skip the town?',
        answer:
          'Installing, repairing, or replacing cabinets most likely will not need a permit. Municipality rules are separate from that guidance. An interior alteration likely will. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Barnesville, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Barnesville quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Barnesville, MD is a kitchen in ZIP 20837. The ZIP can be Barnesville, Poolesville, or a county parcel in neither town.',
      'When the parcel is in the Town of Barnesville, questions go to P.O. Box 95, Barnesville, MD 20838, phone 240-415-1659, and city approval is required before the county application. A Poolesville parcel uses P.O. Box 158, Poolesville, MD 20837, phone 301-428-8927, and also needs city approval first. A county parcel in neither town uses Wheaton, phone 240-777-0311. An interior alteration will likely need a permit. Cabinets most likely will not. Plumbing questions go to WSSC. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Barnesville quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-barnesville-md': {
    h1: 'Bathroom Remodeling in Barnesville, MD',
    metaDescription:
      'Bathroom remodeling in Barnesville, MD. The parcel decides the town or the county office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Barnesville?',
        answer:
          'The parcel decides. A Town of Barnesville parcel uses 240-415-1659 before the county application. A Poolesville parcel uses 301-428-8927. A county parcel in neither town uses 240-777-0311.',
      },
      {
        question: 'What does bathroom remodeling in Barnesville, MD cost?',
        answer:
          'Every Barnesville bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does caulking a Barnesville bath need a county permit?',
        answer:
          'Bathroom caulking most likely will not need a permit. An interior alteration likely will. A well or a septic system likely needs a permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Barnesville, MD confirms the parcel first. ZIP 20837 can be Barnesville, Poolesville, or a county parcel in neither town.',
      'A Town of Barnesville parcel uses 240-415-1659, and city approval comes before the county application. A Poolesville parcel uses 301-428-8927. A county parcel in neither town uses 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. Bathroom caulking most likely will not need a permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'Every Barnesville bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-barnesville-md': {
    h1: 'Basement Finishing in Barnesville, MD',
    metaDescription:
      'Basement finishing in Barnesville, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Barnesville, MD?',
        answer:
          'The parcel decides. A Town of Barnesville parcel uses P.O. Box 95, Barnesville, MD 20838, phone 240-415-1659, before the county application. A county parcel in neither Barnesville nor Poolesville uses 240-777-0311.',
      },
      {
        question: 'What is checked before a Barnesville lower level is finished?',
        answer:
          'Headroom, the stair, moisture, and whether the parcel is in a town. Poolesville shares ZIP 20837 and requires city approval first when the parcel is in that town. A county parcel in neither town does not use that town-first order. A well or a septic system likely needs a permit. Electrical work is a separately licensed trade.',
      },
      {
        question: 'What does a finished basement in Barnesville cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Barnesville quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Barnesville, MD confirms the parcel before a town or the county office is assumed.',
      'A parcel in the Town of Barnesville uses 240-415-1659, and city approval is required before the county application. A parcel in the Town of Poolesville uses 301-428-8927 and the same town-first order. A county parcel in neither town uses 240-777-0311. An interior alteration will likely need a permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'A Barnesville lower level can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Barnesville lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/barnesville-md', label: 'Barnesville service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'When the parcel is in the Town of Barnesville, questions go to P.O. Box 95, Barnesville, MD 20838, phone 240-415-1659, and city approval is required before the county application. A county parcel in neither Barnesville nor Poolesville uses 240-777-0311.',
        ],
      },
    ],
  },

  'kitchens-olney-md': {
    h1: 'Kitchen Remodeling in Olney, MD',
    metaDescription:
      'Kitchen remodeling in Olney, MD, ZIP 20832. Montgomery County permits in Wheaton. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Olney?',
        answer:
          'County questions go to the Department of Permitting Services, 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. We confirm the permit steps for the parcel before work starts. Plumbing questions go to WSSC.',
      },
      {
        question: 'Does an interior kitchen change in Olney need a permit?',
        answer:
          'An interior alteration will likely need a permit. Installing, repairing, or replacing cabinets most likely will not. Countertops do not need a permit when no structural change is made. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Olney, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Olney quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Olney, MD is a Montgomery County kitchen in ZIP 20832, where Georgia Avenue meets MD 108.',
      'County questions go to Wheaton, phone 240-777-0311, Monday through Friday, 7:30 a.m. to 4 p.m. A renovation other than a repair needs a permit before work starts. Cabinets most likely will not. Permits are applied for electronically. Plumbing questions go to WSSC. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Olney quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-olney-md': {
    h1: 'Bathroom Remodeling in Olney, MD',
    metaDescription:
      'Bathroom remodeling in Olney, MD, ZIP 20832. Montgomery County permits in Wheaton. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Olney?',
        answer:
          'County questions go to 240-777-0311. We confirm the permit steps for the parcel before work starts. Bathroom caulking most likely will not need a permit. Plumbing questions go to WSSC.',
      },
      {
        question: 'What does bathroom remodeling in Olney, MD cost?',
        answer:
          'Every Olney bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does replacing a faucet in Olney need a permit?',
        answer:
          'Replacing a faucet does not need a permit when no structural change is made. A renovation other than a repair does. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Olney, MD is a ZIP 20832 bath near Georgia Avenue, and a renovation other than a repair needs a permit before work starts.',
      'The county office is 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. No appointment is necessary. Hours are 7:30 a.m. to 4 p.m. Bathroom caulking most likely will not need a permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'Every Olney bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-olney-md': {
    h1: 'Basement Finishing in Olney, MD',
    metaDescription:
      'Basement finishing in Olney, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Olney, MD?',
        answer:
          'County questions go to the Department of Permitting Services, phone 240-777-0311. A renovation other than a repair needs a permit before work starts. We confirm the permit steps for the parcel before work starts.',
      },
      {
        question: 'What is checked before an Olney lower level is finished?',
        answer:
          'Headroom, the stair, and moisture. A house on its own well and septic has additional requirements. The county does not enforce deed restrictions. Electrical work is a separately licensed trade.',
      },
      {
        question: 'What does a finished basement in Olney cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not an Olney quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Olney, MD is a lower level in ZIP 20832, and a renovation other than a repair needs a permit before the work starts.',
      'County questions go to 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. An interior alteration will likely need a permit. Plans are submitted electronically, and hard copies of the approved drawings stay on the job for the inspector. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'An Olney lower level off Georgia Avenue can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for an Olney lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/olney-md', label: 'Olney service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Department of Permitting Services, 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. Hours are Monday through Friday, 7:30 a.m. to 4 p.m. We confirm the permit steps for the parcel before work starts.',
        ],
      },
    ],
  },

  'kitchens-ashton-md': {
    h1: 'Kitchen Remodeling in Ashton, MD',
    metaDescription:
      'Kitchen remodeling in Ashton, MD, ZIP 20861. Montgomery County permits in Wheaton. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Ashton?',
        answer:
          'County questions go to the Department of Permitting Services, phone 240-777-0311. Sandy Spring shares ZIP 20861. We confirm the permit steps for the parcel before work starts.',
      },
      {
        question: 'Does an Ashton kitchen on a well need an extra step?',
        answer:
          'A house on its own well and septic has additional requirements. A well or a septic system likely needs a permit. Cabinets most likely will not. An interior alteration likely will. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Ashton, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Ashton quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Ashton, MD is a Montgomery County kitchen in ZIP 20861, along MD 108 toward New Hampshire Avenue.',
      'County questions go to 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. Sandy Spring shares the ZIP. An interior alteration will likely need a permit. Cabinets most likely will not. Plumbing questions go to WSSC. A well or a septic system likely needs a permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Ashton quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-ashton-md': {
    h1: 'Bathroom Remodeling in Ashton, MD',
    metaDescription:
      'Bathroom remodeling in Ashton, MD, ZIP 20861. Montgomery County permits in Wheaton. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Ashton?',
        answer:
          'County questions go to 240-777-0311. We confirm the permit steps for the parcel before work starts. Plumbing questions go to WSSC.',
      },
      {
        question: 'What does bathroom remodeling in Ashton, MD cost?',
        answer:
          'Every Ashton bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does caulking an Ashton bath need a permit?',
        answer:
          'Bathroom caulking most likely will not need a permit. A renovation other than a repair will. A house on its own well and septic has additional requirements. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Ashton, MD is a ZIP 20861 bath along MD 108, and a house on a well and septic has additional requirements.',
      'The county office is in Wheaton, phone 240-777-0311, 7:30 a.m. to 4 p.m. Monday through Friday. Bathroom caulking most likely will not need a permit. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'Every Ashton bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-ashton-md': {
    h1: 'Basement Finishing in Ashton, MD',
    metaDescription:
      'Basement finishing in Ashton, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Ashton, MD?',
        answer:
          'County questions go to the Department of Permitting Services, 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. We confirm the permit steps for the parcel before work starts.',
      },
      {
        question: 'What is checked before an Ashton lower level is finished?',
        answer:
          'Headroom, the stair, and moisture. Sandy Spring shares ZIP 20861. A house on its own well and septic has additional requirements. Electrical work is a separately licensed trade.',
      },
      {
        question: 'What does a finished basement in Ashton cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not an Ashton quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Ashton, MD is a lower level in ZIP 20861, and a house on a well and septic has additional requirements before the finish is planned.',
      'County questions go to 240-777-0311. An interior alteration will likely need a permit. Inspections are requested at least 24 hours ahead. Electrical work is a separately licensed trade. Real Elite does not take electrical work. Municipality rules and homeowners-association rules are separate from the county guidance. We confirm the permit steps for the parcel before work starts.',
      'An Ashton lower level along MD 108 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for an Ashton lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/ashton-md', label: 'Ashton service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Department of Permitting Services, 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. We confirm the permit steps for the parcel before work starts.',
        ],
      },
    ],
  },

  'kitchens-north-potomac-md': {
    h1: 'Kitchen Remodeling in North Potomac, MD',
    metaDescription:
      'Kitchen remodeling in North Potomac, MD, ZIP 20878. The parcel decides the permit office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in North Potomac?',
        answer:
          'The parcel decides. The City of Gaithersburg is city permit only. A county parcel uses the Department of Permitting Services, phone 240-777-0311. We confirm the office before work starts.',
      },
      {
        question: 'Does a North Potomac cabinet replacement need a permit?',
        answer:
          'Installing, repairing, or replacing cabinets most likely will not. An interior alteration likely will. Countertops do not, when no structural change is made. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in North Potomac, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a North Potomac quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in North Potomac, MD is a Montgomery County kitchen in ZIP 20878, along Darnestown Road, and the parcel decides the permit office.',
      'The City of Gaithersburg is city permit only. A county parcel uses 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. An interior alteration will likely need a permit. Cabinets most likely will not. Plumbing questions go to WSSC. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a North Potomac quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-north-potomac-md': {
    h1: 'Bathroom Remodeling in North Potomac, MD',
    metaDescription:
      'Bathroom remodeling in North Potomac, MD, ZIP 20878. Montgomery County permits when the parcel is in the county. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in North Potomac?',
        answer:
          'The parcel decides. County questions go to 240-777-0311 when the house is in the county permit area. The City of Gaithersburg is city permit only. We confirm the office before work starts.',
      },
      {
        question: 'What does bathroom remodeling in North Potomac, MD cost?',
        answer:
          'Every North Potomac bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does a faucet replacement in North Potomac need a permit?',
        answer:
          'Replacing a faucet does not need a permit when no structural change is made. A renovation other than a repair does. Plumbing questions go to WSSC. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in North Potomac, MD is a ZIP 20878 bath along Darnestown Road, and Gaithersburg city permit rules are checked before a county filing is assumed.',
      'County questions go to Wheaton, phone 240-777-0311, when the parcel is in the county permit area. Bathroom caulking most likely will not need a permit. A renovation other than a repair will. Electrical work is a separately licensed trade. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'Every North Potomac bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-north-potomac-md': {
    h1: 'Basement Finishing in North Potomac, MD',
    metaDescription:
      'Basement finishing in North Potomac, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in North Potomac, MD?',
        answer:
          'The parcel decides. The City of Gaithersburg is city permit only. A county parcel uses the Department of Permitting Services, phone 240-777-0311. We confirm the office before work starts.',
      },
      {
        question: 'What is checked before a North Potomac lower level is finished?',
        answer:
          'Headroom, the stair, moisture, and which office issues the permit. The county does not enforce deed restrictions. A common-ownership community is asked separately. Electrical work is a separately licensed trade.',
      },
      {
        question: 'What does a finished basement in North Potomac cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a North Potomac quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in North Potomac, MD is a lower level in ZIP 20878, and the parcel decides whether the county or the City of Gaithersburg is the permit office.',
      'When the parcel is in the county permit area, questions go to 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311. A renovation other than a repair needs a permit before work starts. Eligible applications can use Fast Track review. Other applications are reviewed by the county, and by WSSC when plumbing is in the scope. Electrical work is a separately licensed trade. Real Elite does not take electrical work.',
      'A North Potomac lower level along Darnestown Road can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a North Potomac lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [
          { href: '/service-areas/north-potomac-md', label: 'North Potomac service area' },
        ],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Department of Permitting Services, 2425 Reedie Drive, 7th floor, Wheaton, phone 240-777-0311, when the parcel is in the county permit area. The City of Gaithersburg is city permit only. We confirm the office before work starts.',
        ],
      },
    ],
  },

  'kitchens-dunn-loring-va': {
    h1: 'Kitchen Remodeling in Dunn Loring, VA',
    metaDescription:
      'Kitchen remodeling in Dunn Loring, VA. A 22027 address near Vienna does not pick the permit office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Dunn Loring?',
        answer:
          'The parcel decides. If the home is inside the Town of Vienna, Fairfax County is the building official and town questions go to 127 Center Street South, Vienna, VA 22180, phone 703-255-6300. If the parcel is outside the town, questions go to Land Development Services, phone 703-222-0801. We confirm the office before work starts.',
      },
      {
        question: 'Does a Dunn Loring cabinet replacement need a permit?',
        answer:
          'Kitchen cabinets and countertops do not need a permit. A kitchen renovation does. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Dunn Loring, VA cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Dunn Loring quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Dunn Loring, VA starts with the parcel, because a 22027 address beside the Dunn Loring-Merrifield Metro can sit near the Town of Vienna.',
      'If the home is inside the Town of Vienna, submission materials go to Fairfax County before the town review. Town questions go to 127 Center Street South, phone 703-255-6300. If the parcel is outside the town, questions go to 12055 Government Center Parkway, Suite 324, Fairfax, VA 22035, phone 703-222-0801. A kitchen renovation needs a permit. Cabinets and countertops do not. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Dunn Loring quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-dunn-loring-va': {
    h1: 'Bathroom Remodeling in Dunn Loring, VA',
    metaDescription:
      'Bathroom remodeling in Dunn Loring, VA. The parcel decides the permit office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Dunn Loring?',
        answer:
          'The parcel decides. If the home is inside the Town of Vienna, town questions go to 703-255-6300 after the county application. If the parcel is outside the town, questions go to 703-222-0801. We confirm the office before work starts.',
      },
      {
        question: 'What does bathroom remodeling in Dunn Loring, VA cost?',
        answer:
          'Every Dunn Loring bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does a new shower in Dunn Loring need a permit?',
        answer:
          'A bathroom remodel needs a permit. A bathroom vanity does not. Replacing tile does not. A new or relocated shower does. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Dunn Loring, VA is a wet-area job on a 22027 house at I-66 and the Beltway, and the mailing name does not pick the permit office.',
      'If the home is inside the Town of Vienna, Fairfax County is the building official and the town reviews the application after the county submission. Land Development Services is open Monday through Thursday, 8 a.m. to 4 p.m., and Friday, 9:15 a.m. to 4 p.m. A bathroom remodel needs a permit. A vanity does not. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'The site walk for a Dunn Loring bath is free, and the written estimate comes after it. The estimate names the waterproofing and the slope to the drain before tile is ordered.',
    ],
  },

  'basements-dunn-loring-va': {
    h1: 'Basement Finishing in Dunn Loring, VA',
    metaDescription:
      'Basement finishing in Dunn Loring, VA. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Dunn Loring, VA?',
        answer:
          'The parcel decides. If the home is inside the Town of Vienna, the town approval is uploaded with the county record. Town questions go to 703-255-6300. If the parcel is outside the town, questions go to 703-222-0801. A finished basement needs a permit.',
      },
      {
        question: 'What is checked before a Dunn Loring lower level is finished?',
        answer:
          'Headroom, the stair, moisture, and whether the parcel is inside the Town of Vienna. A project in that town needs a separate town approval.',
      },
      {
        question: 'What does a finished basement in Dunn Loring cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Dunn Loring quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Dunn Loring, VA is a lower level beside the Dunn Loring-Merrifield Metro, and the parcel decides whether town review applies.',
      'If the home is inside the Town of Vienna, questions go to 127 Center Street South, Vienna, VA 22180, phone 703-255-6300. If the home is inside the Town of Vienna, the town approval is uploaded to the county record. If the parcel is outside the town, questions go to Land Development Services, phone 703-222-0801. A finished basement is an interior alteration that needs a permit. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'A Dunn Loring lower level off Gallows Road can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Dunn Loring lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/dunn-loring-va', label: 'Dunn Loring service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'If the home is inside the Town of Vienna, questions go to 127 Center Street South, phone 703-255-6300. If the parcel is outside the town, questions go to 12055 Government Center Parkway, Suite 324, phone 703-222-0801. We confirm the permit steps for the parcel before work starts.',
        ],
      },
    ],
  },

  'kitchens-fairfax-station-va': {
    h1: 'Kitchen Remodeling in Fairfax Station, VA',
    metaDescription:
      'Kitchen remodeling in Fairfax Station, VA. ZIP 22039 does not pick the permit office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Fairfax Station?',
        answer:
          'The parcel decides. If the home is inside the Town of Clifton, town questions go to 12641 Chapel Road, Clifton, VA 20124, phone 571-781-2404. If the parcel is outside the town, questions go to Land Development Services, phone 703-222-0801. We confirm the office before work starts.',
      },
      {
        question: 'Does a Fairfax Station kitchen on a well need another call?',
        answer:
          'If the house is on a private well or septic system, the Health Department may review the package. Those questions go to 703-246-2201. A kitchen renovation needs a permit. Cabinets and countertops do not. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Fairfax Station, VA cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Fairfax Station quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Fairfax Station, VA is a larger-lot kitchen in ZIP 22039, toward Crosspointe, South Run, and the roads that run to Clifton.',
      'The parcel decides the office. If the home is inside the Town of Clifton, email drawings to clerk@cliftonva.gov before the county will take the building permit. Town questions go to 571-781-2404. If the parcel is outside the town, questions go to 12055 Government Center Parkway, Suite 324, phone 703-222-0801. A kitchen renovation needs a permit. Cabinets and countertops do not. If the house is on a well or septic system, Health Department questions go to 703-246-2201. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'The price for this house is a free written estimate after a site walk. HomeAdvisor national figures, not a Fairfax Station quote, are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more.',
    ],
  },

  'bathrooms-fairfax-station-va': {
    h1: 'Bathroom Remodeling in Fairfax Station, VA',
    metaDescription:
      'Bathroom remodeling in Fairfax Station, VA. The parcel decides the permit office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Fairfax Station?',
        answer:
          'The parcel decides. A parcel outside the Town of Clifton uses Land Development Services, phone 703-222-0801. If the home is inside the town, questions go to clerk@cliftonva.gov. We confirm the office before work starts.',
      },
      {
        question: 'What does bathroom remodeling in Fairfax Station, VA cost?',
        answer:
          'Every Fairfax Station bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does replacing a vanity in Fairfax Station need a permit?',
        answer:
          'A bathroom vanity does not need a permit. Replacing tile does not. A bathroom remodel does, and a new or relocated tub or shower does. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Fairfax Station, VA is a primary bath on acreage in ZIP 22039. A well or septic system can add a Health Department review.',
      'If the house is on a private well or septic system, questions go to 703-246-2201. If the home is inside the Town of Clifton, the town signs off before the county application. If the parcel is outside the town, questions go to Land Development Services, 12055 Government Center Parkway, Suite 324, phone 703-222-0801. A bathroom remodel needs a permit. A like-for-like plumbing replacement that does not change location does not. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'A Fairfax Station primary bath is priced only after the site walk. The written estimate separates the pan, the tile, and any move of the plumbing.',
    ],
  },

  'basements-fairfax-station-va': {
    h1: 'Basement Finishing in Fairfax Station, VA',
    metaDescription:
      'Basement finishing in Fairfax Station, VA. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Fairfax Station, VA?',
        answer:
          'The parcel decides. If the parcel is outside the Town of Clifton, questions go to Land Development Services, phone 703-222-0801. If the home is inside the town, questions go to 571-781-2404. A finished basement needs a permit.',
      },
      {
        question: 'What is checked before a Fairfax Station lower level is finished?',
        answer:
          'Headroom, the stair, moisture, and whether the parcel is inside the Town of Clifton. A house on a well or septic system may also get a Health Department review. Health Department questions go to 703-246-2201.',
      },
      {
        question: 'What does a finished basement in Fairfax Station cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Fairfax Station quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Fairfax Station, VA is a lower level south of the county core, and a Fairfax Station address is not a Town of Clifton permit.',
      'If the home is inside the Town of Clifton, town sign-off comes first and questions go to 12641 Chapel Road, phone 571-781-2404. If the parcel is outside the town, questions go to 703-222-0801 at 12055 Government Center Parkway, Suite 324. A finished basement needs a permit. Walk-in service after 3:45 p.m. may be limited. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'A Fairfax Station lower level toward South Run can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Fairfax Station lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/fairfax-station-va', label: 'Fairfax Station service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'If the parcel is outside the Town of Clifton, questions go to Land Development Services, phone 703-222-0801. If the home is inside the town, questions go to clerk@cliftonva.gov. We confirm the permit steps for the parcel before work starts.',
        ],
      },
    ],
  },

  'kitchens-oakton-va': {
    h1: 'Kitchen Remodeling in Oakton, VA',
    metaDescription:
      'Kitchen remodeling in Oakton, VA. Route 123, ZIP 22124. The parcel decides the permit office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Oakton?',
        answer:
          'The parcel decides. If the home is inside the Town of Vienna, town questions go to 127 Center Street South, phone 703-255-6300, after the county application. If the parcel is outside the town, questions go to 703-222-0801. We confirm the office before work starts.',
      },
      {
        question: 'Does an Oakton countertop replacement need a permit?',
        answer:
          'Kitchen cabinets and countertops do not need a permit. A kitchen renovation does. Projects located in the Town of Vienna need a separate town approval uploaded with the county record. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Oakton, VA cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Oakton quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Oakton, VA is a Route 123 kitchen in ZIP 22124, between the Vienna streets and the Fairfax line.',
      'The Oakton name does not place the house in the Town of Vienna. If the home is inside the town, Fairfax County is the building official and materials go to the county before the town review at 703-255-6300. If the parcel is outside the town, questions go to Land Development Services, 12055 Government Center Parkway, Suite 324, phone 703-222-0801. A kitchen renovation needs a permit. Cabinets and countertops do not. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'A Route 123 kitchen is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those figures are national, not an Oakton quote.',
    ],
  },

  'bathrooms-oakton-va': {
    h1: 'Bathroom Remodeling in Oakton, VA',
    metaDescription:
      'Bathroom remodeling in Oakton, VA. The parcel decides the permit office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Oakton?',
        answer:
          'The parcel decides. If the home is inside the Town of Vienna, questions go to Town Hall at 127 Center Street South, phone 703-255-6300. If the parcel is outside the town, questions go to 703-222-0801. We confirm the office before work starts.',
      },
      {
        question: 'What does bathroom remodeling in Oakton, VA cost?',
        answer:
          'Every Oakton bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does tile replacement in an Oakton bath need a permit?',
        answer:
          'Replacing tile does not need a permit. A bathroom vanity does not. A bathroom remodel does. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Oakton, VA is a bath on a wooded lot in ZIP 22124.',
      'If the home is inside the Town of Vienna, the town review follows the county application. Town questions go to 703-255-6300. If the parcel is outside the town, questions go to 703-222-0801, Monday through Thursday, 8 a.m. to 4 p.m., and Friday, 9:15 a.m. to 4 p.m. A bathroom remodel needs a permit. Replacing tile does not. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'An Oakton bath on a wooded lot is a free written estimate after a site walk. The scope calls out waterproofing before the finish is chosen.',
    ],
  },

  'basements-oakton-va': {
    h1: 'Basement Finishing in Oakton, VA',
    metaDescription:
      'Basement finishing in Oakton, VA. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Oakton, VA?',
        answer:
          'The parcel decides. If the home is inside the Town of Vienna, questions go to 703-255-6300. If the parcel is outside the town, questions go to Land Development Services, phone 703-222-0801. A finished basement needs a permit.',
      },
      {
        question: 'What is checked before an Oakton lower level is finished?',
        answer:
          'Headroom, the stair, moisture, and whether the parcel is inside the Town of Vienna. A project in that town needs the town approval uploaded with the county record.',
      },
      {
        question: 'What does a finished basement in Oakton cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not an Oakton quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Oakton, VA is a lower level along Route 123, and the parcel decides whether Vienna town review follows the county application.',
      'If the home is inside the Town of Vienna, questions go to 127 Center Street South, Vienna, VA 22180, phone 703-255-6300. If the parcel is outside the town, questions go to 12055 Government Center Parkway, Suite 324, phone 703-222-0801. A finished basement needs a permit. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'An Oakton lower level closer to I-66 can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for an Oakton lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/oakton-va', label: 'Oakton service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'If the home is inside the Town of Vienna, questions go to 703-255-6300. If the parcel is outside the town, questions go to Land Development Services, phone 703-222-0801. We confirm the permit steps for the parcel before work starts.',
        ],
      },
    ],
  },

  'kitchens-clifton-va': {
    h1: 'Kitchen Remodeling in Clifton, VA',
    metaDescription:
      'Kitchen remodeling in Clifton, VA. A 20124 address is not the town line. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Clifton?',
        answer:
          'The parcel decides. If the home is inside the Town of Clifton, email drawings to clerk@cliftonva.gov before the county application. Town questions go to 12641 Chapel Road, phone 571-781-2404. If the parcel is outside the town, questions go to 703-222-0801. We confirm the office before work starts.',
      },
      {
        question: 'Does an interior Clifton kitchen need a town use permit?',
        answer:
          'Purely internal work, such as plumbing or drywall, is not a permit the town issues. Email drawings to clerk@cliftonva.gov for the sign-off before the county application. Construction or renovation of the building is a separate path and needs a use permit, a certificate of appropriateness, and the mayor\'s signature. Cabinets and countertops do not need a county permit. A kitchen renovation does.',
      },
      {
        question: 'What does kitchen remodeling in Clifton, VA cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Clifton quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Clifton, VA has to separate the one-quarter-square-mile town, chartered March 10, 1902, from the rest of ZIP 20124.',
      'If the home is inside the Town of Clifton, the county parcel profile lists Springfield Town of Clifton in the District field. Purely internal work, such as plumbing or drywall, is not a permit the town issues. Email drawings to clerk@cliftonva.gov, or call 571-781-2404, for the sign-off before Fairfax County will take the building-permit application. Construction or renovation of the building is a separate path and needs a use permit, a certificate of appropriateness, and the mayor\'s signature. If the parcel is outside the town, questions go to Land Development Services, phone 703-222-0801. A kitchen renovation needs a permit. Cabinets and countertops do not. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'A kitchen inside the quarter-square-mile town and a kitchen on the rest of ZIP 20124 are both a free written estimate after a site walk. HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Clifton quote.',
    ],
  },

  'bathrooms-clifton-va': {
    h1: 'Bathroom Remodeling in Clifton, VA',
    metaDescription:
      'Bathroom remodeling in Clifton, VA. The parcel decides the permit office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Clifton?',
        answer:
          'The parcel decides. If the home is inside the Town of Clifton, questions go to 12641 Chapel Road, Clifton, VA 20124, phone 571-781-2404. If the parcel is outside the town, questions go to 703-222-0801. We confirm the office before work starts.',
      },
      {
        question: 'What does bathroom remodeling in Clifton, VA cost?',
        answer:
          'Every Clifton bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does an interior Clifton bath skip the town?',
        answer:
          'If the home is inside the town, purely internal work is not a town-issued permit, and the town still signs off before the county application. A bathroom remodel needs a county permit. A vanity does not. Replacing tile does not. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Clifton, VA treats a village bath on Main Street and a bath on a county lot in ZIP 20124 as different permit paths.',
      'If the home is inside the Town of Clifton, email the drawings to clerk@cliftonva.gov. The town does not issue the permit for plumbing or drywall modifications, and Fairfax County will not take the building-permit application until the town signs off. If the parcel is outside the town, questions go to 12055 Government Center Parkway, Suite 324, phone 703-222-0801. A bathroom remodel needs a permit. A like-for-like plumbing replacement that stays in the same place does not. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'A Main Street bath and a ZIP 20124 bath outside the town are each a free written estimate after a site walk. The written scope names the pan and the drain.',
    ],
  },

  'basements-clifton-va': {
    h1: 'Basement Finishing in Clifton, VA',
    metaDescription:
      'Basement finishing in Clifton, VA. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Clifton, VA?',
        answer:
          'The parcel decides. If the District field says Springfield Town of Clifton, questions go to clerk@cliftonva.gov, phone 571-781-2404, before the county application. If the parcel is outside the town, questions go to 703-222-0801. A finished basement needs a permit.',
      },
      {
        question: 'What is checked before a Clifton lower level is finished?',
        answer:
          'Headroom, the stair, moisture, and whether the parcel is inside the one-quarter-square-mile town. A house on a well or septic system may also get a Health Department review. Health Department questions go to 703-246-2201.',
      },
      {
        question: 'What does a finished basement in Clifton cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Clifton quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Clifton, VA starts by checking whether the parcel profile says Springfield Town of Clifton.',
      'If the home is inside the town, a finished lower level that stays internal needs the town sign-off before Land Development Services will take the building permit. Purely internal work is not a permit the town issues. Email drawings to clerk@cliftonva.gov. Construction or renovation of the building, including adding a room, is a separate path and needs a use permit, a certificate of appropriateness, and the mayor\'s signature. Town questions go to 12641 Chapel Road, phone 571-781-2404. If the parcel is outside the town, questions go to 703-222-0801. A finished basement needs a permit. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'A Clifton lower level outside the village can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Clifton lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/clifton-va', label: 'Clifton service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'If the home is inside the Town of Clifton, questions go to clerk@cliftonva.gov, phone 571-781-2404. If the parcel is outside the town, questions go to Land Development Services, phone 703-222-0801. We confirm the permit steps for the parcel before work starts.',
        ],
      },
    ],
  },

  // Round 15: Fort Hunt's Alexandria mailing address is on Fairfax County parcels.
  // Parcel jurisdiction and project-specific scope are checked before filing.
  'additions-fort-hunt-va': {
    h1: 'Home Additions in Fort Hunt, VA',
    metaTitle: 'Fort Hunt VA Home Additions | Real Elite',
    metaDescription:
      'Plan a Fort Hunt home addition around the existing house and its Fairfax County parcel. Free site visit and written estimate from Real Elite.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Where is a Fort Hunt addition permit filed?',
        answer:
          'For a Fort Hunt house on a Fairfax County parcel, Land Development Services handles the residential building application through PLUS. We verify the parcel before choosing the filing office because an Alexandria mailing address alone does not identify the jurisdiction.',
      },
      {
        question: 'What should be settled before drawing an addition?',
        answer:
          'We look at the existing house, the intended use of the new space, and the lot constraints during a free site visit before preparing a written scope.',
      },
    ],
    paragraphs: [
      'An addition in Fort Hunt can connect new living space to an established 22308 home without losing the way the existing rooms work. We start with the connection between old and new construction, then shape the footprint to the particular lot.',
      'Fort Hunt homes have Alexandria mailing addresses, but their Fairfax County parcels use Land Development Services for residential building permits. The county places additions in its residential addition and alteration process and accepts applications through PLUS. We confirm the parcel and proposed footprint before the permit package is prepared.',
      'A free site visit lets us study how the planned room meets the house and yard. Real Elite then provides a written estimate for that Fort Hunt addition.',
    ],
  },

  'decks-fort-hunt-va': {
    h1: 'Deck Building in Fort Hunt, VA',
    metaTitle: 'Fort Hunt VA Deck Building | Real Elite',
    metaDescription:
      'Build a Fort Hunt deck that suits the house and backyard. Fairfax County parcel review, free site visit, and written estimate.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a new Fort Hunt deck need county review?',
        answer:
          'Fairfax County identifies a new deck as residential addition work that requires a building permit. We check the parcel and design before filing through the county process.',
      },
      {
        question: 'How is the deck layout chosen?',
        answer:
          'The free site visit covers the door location, the yard, and how the deck should connect with the home so the written estimate reflects the actual site.',
      },
    ],
    paragraphs: [
      'A Fort Hunt deck should make the transition from the house to the yard feel deliberate. We measure the door and ground relationship before choosing the platform size and stair position for a 22308 property.',
      'For a Fort Hunt parcel in Fairfax County, Land Development Services reviews the new deck as residential addition work. An Alexandria postal address does not turn that parcel into a City of Alexandria permit application; the property record controls the route.',
      'Real Elite offers a free site visit and a written estimate for the deck once its layout and construction scope are clear.',
    ],
  },

  'outdoor-living-fort-hunt-va': {
    h1: 'Outdoor Living in Fort Hunt, VA',
    metaTitle: 'Fort Hunt VA Outdoor Living | Real Elite',
    metaDescription:
      'Create a Fort Hunt screened porch or outdoor gathering space around the existing home. Free site visit and written estimate.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who reviews a Fort Hunt screened porch?',
        answer:
          'A screened porch on a Fairfax County parcel goes through Land Development Services as residential addition work. We verify the property before deciding how to file the design.',
      },
      {
        question: 'Can the outdoor space fit an existing house?',
        answer:
          'We study the roof connection, access from the home, and how the new space will be used before setting the project scope at the free site visit.',
      },
    ],
    paragraphs: [
      'Outdoor living in Fort Hunt may mean a sheltered place to gather just beyond the main floor. A screened porch design begins with the existing roof and openings so the new space belongs to the house.',
      'Fairfax County includes screened porches and sunrooms in its residential addition permit guidance. Fort Hunt houses with Alexandria mailing addresses remain Fairfax County parcels, so Land Development Services is the building office for those properties. We confirm the specific parcel and design before an application is submitted.',
      'During a free site visit, Real Elite reviews the house and yard, then prepares a written estimate for the proposed Fort Hunt outdoor space.',
    ],
  },

  'kitchens-fort-hunt-va': {
    h1: 'Kitchen Remodeling in Fort Hunt, VA',
    metaDescription:
      'Kitchen remodeling in Fort Hunt, VA. ZIP 22308 does not pick the permit office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Fort Hunt?',
        answer:
          'The parcel decides. If the parcel is in the City of Alexandria, questions go to Code Administration, 301 King Street, Suite 4200, Alexandria, VA 22314, phone 703-746-4200. If the parcel is in Fairfax County, questions go to Land Development Services, phone 703-222-0801. We confirm the office before work starts.',
      },
      {
        question: 'Does a Fort Hunt cabinet swap need a county permit?',
        answer:
          'When the parcel is in Fairfax County, kitchen cabinets and countertops do not need a permit. A kitchen renovation does. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Fort Hunt, VA cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Fort Hunt quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Fort Hunt, VA is a kitchen along Fort Hunt Road where ZIP 22308 still mails as Alexandria.',
      'The mailing name does not decide the office. If the parcel is in the City of Alexandria, questions go to 301 King Street, Suite 4200, phone 703-746-4200, Monday through Friday, 8 a.m. to 5 p.m. If the parcel is in Fairfax County, questions go to 12055 Government Center Parkway, Suite 324, phone 703-222-0801. A kitchen renovation needs a permit on a county parcel. Cabinets and countertops do not. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'A Fort Hunt kitchen is a free written estimate after a site walk, whether the parcel is in the city or the county. HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Fort Hunt quote.',
    ],
  },

  'bathrooms-fort-hunt-va': {
    h1: 'Bathroom Remodeling in Fort Hunt, VA',
    metaDescription:
      'Bathroom remodeling in Fort Hunt, VA. The parcel decides the permit office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Fort Hunt?',
        answer:
          'The parcel decides. A City of Alexandria parcel uses 703-746-4200. A Fairfax County parcel uses 703-222-0801. We confirm the office before work starts.',
      },
      {
        question: 'What does bathroom remodeling in Fort Hunt, VA cost?',
        answer:
          'Every Fort Hunt bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does a Fort Hunt shower replacement need a permit?',
        answer:
          'On a Fairfax County parcel, a bathroom remodel needs a permit, and a new or relocated shower does. A vanity does not. Replacing tile does not. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Fort Hunt, VA is a bath on a parkway lot, and the Alexandria mailing name does not choose the permit counter.',
      'If the parcel is in the City of Alexandria, questions go to Code Administration, 301 King Street, Suite 4200, phone 703-746-4200. If the parcel is in Fairfax County, questions go to Land Development Services, phone 703-222-0801, and a bathroom remodel needs a permit. A like-for-like plumbing replacement that does not change location does not. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'A parkway bath in Fort Hunt is a free written estimate after a site walk. Waterproofing stays in the scope even when the fixture does not move.',
    ],
  },

  'basements-fort-hunt-va': {
    h1: 'Basement Finishing in Fort Hunt, VA',
    metaDescription:
      'Basement finishing in Fort Hunt, VA. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Fort Hunt, VA?',
        answer:
          'The parcel decides. If the parcel is in Fairfax County, questions go to Land Development Services, phone 703-222-0801, and a finished basement needs a permit. If the parcel is in the City of Alexandria, questions go to 703-746-4200.',
      },
      {
        question: 'What is checked before a Fort Hunt lower level is finished?',
        answer:
          'Headroom, the stair, moisture, and which city or county the parcel sits in. ZIP 22308 does not settle that.',
      },
      {
        question: 'What does a finished basement in Fort Hunt cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Fort Hunt quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Fort Hunt, VA is a lower level in ZIP 22308, and the parcel decides between the city and the county.',
      'If the parcel is in the City of Alexandria, questions go to 301 King Street, Suite 4200, Alexandria, VA 22314, phone 703-746-4200. If the parcel is in Fairfax County, questions go to 12055 Government Center Parkway, Suite 324, phone 703-222-0801, and a finished basement needs a permit. Real Elite does not take electrical work. We confirm the permit steps for the parcel before work starts.',
      'A Fort Hunt lower level along the parkway can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Fort Hunt lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/fort-hunt-va', label: 'Fort Hunt service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'If the parcel is in the City of Alexandria, questions go to 703-746-4200. If the parcel is in Fairfax County, questions go to Land Development Services, phone 703-222-0801. We confirm the permit steps for the parcel before work starts.',
        ],
      },
    ],
  },

  'kitchens-falls-church-va': {
    h1: 'Kitchen Remodeling in Falls Church, VA',
    metaDescription:
      'Kitchen remodeling in Falls Church, VA. The parcel decides the permit office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Falls Church?',
        answer:
          'The parcel decides. If the home is inside the city, questions go to 300 Park Avenue, Falls Church, VA 22046, phone 703-248-5080. If the parcel is in Fairfax County, questions go to Land Development Services, phone 703-222-0801. A Falls Church mailing address extends far outside the city limits.',
      },
      {
        question: 'Does a gas range swap in the city need a permit?',
        answer:
          'If the home is inside the city, any work on a gas appliance needs a permit, including a direct replacement of a furnace or stove. Real Elite does not take gas work. Framing also needs a city permit. Paint, patch, carpet, and drywall replacement do not.',
      },
      {
        question: 'What does kitchen remodeling in Falls Church, VA cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Falls Church quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Falls Church, VA can be a city kitchen or a county kitchen, and the envelope does not settle which.',
      'If the home is inside the city, questions go to 300 Park Avenue, Falls Church, VA 22046, phone 703-248-5080, email permits@fallschurchva.gov. The counter is open Monday through Friday, 8 a.m. to 5 p.m., and closed to the public on the last Wednesday of the month. Anything that involves framing needs a permit. Any work on a gas appliance needs a permit. Real Elite does not take gas work. Paint, patch, carpet, and drywall replacement do not need a city permit. If the parcel is in Fairfax County, questions go to 703-222-0801, a kitchen renovation needs a permit, and cabinets and countertops do not. Real Elite does not take electrical work. We confirm the permit steps with the city or the county before work starts.',
      'The price for a Falls Church kitchen is a free written estimate after a site walk. HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a quote for this house.',
    ],
  },

  'bathrooms-falls-church-va': {
    h1: 'Bathroom Remodeling in Falls Church, VA',
    metaDescription:
      'Bathroom remodeling in Falls Church, VA. The parcel decides the permit office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Falls Church?',
        answer:
          'The parcel decides. If the home is inside the city, questions go to 703-248-5080 at 300 Park Avenue. If the parcel is in Fairfax County, questions go to 703-222-0801. We confirm the office before work starts.',
      },
      {
        question: 'What does bathroom remodeling in Falls Church, VA cost?',
        answer:
          'Every Falls Church bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does a same-place plumbing fixture in the city need a permit?',
        answer:
          'If the home is inside the city, a single-family house can replace a plumbing fixture without a permit. Framing needs a permit. On a Fairfax County parcel, a bathroom remodel needs a permit and a vanity does not. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Falls Church, VA follows the parcel: a bath inside the city and a bath on a county parcel that mails as Falls Church do not share a permit counter.',
      'If the home is inside the city, questions go to the permit counter at 300 Park Avenue, phone 703-248-5080. In a single-family house, replacing a plumbing fixture does not need a city permit, and framing does. The counter is closed to the public on the last Wednesday of the month. If the parcel is in Fairfax County, questions go to Land Development Services, phone 703-222-0801, a bathroom remodel needs a permit, and replacing tile does not. Real Elite does not take electrical work. We confirm the permit steps with the city or the county before work starts.',
      'A city bath and a county bath that mails as Falls Church are each a free written estimate after a site walk. The scope names waterproofing and the slope to the drain.',
    ],
  },

  'basements-falls-church-va': {
    h1: 'Basement Finishing in Falls Church, VA',
    metaDescription:
      'Basement finishing in Falls Church, VA. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Falls Church, VA?',
        answer:
          'The parcel decides. If the home is inside the city, questions go to 300 Park Avenue, phone 703-248-5080, and anything that involves framing needs a permit. If the parcel is in Fairfax County, questions go to 703-222-0801, and a finished basement needs a permit.',
      },
      {
        question: 'Does a Falls Church ZIP pick the basement permit office?',
        answer:
          'No. A Falls Church mailing address extends far outside the city limits. The parcel decides. We confirm the city or the county before work starts.',
      },
      {
        question: 'What does a finished basement in Falls Church cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Falls Church quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Falls Church, VA is a lower level whose permit office depends on the parcel, not on the mailing address.',
      'If the home is inside the city, questions go to 300 Park Avenue, Falls Church, VA 22046, phone 703-248-5080, and plans go by email to permits@fallschurchva.gov. Anything that involves framing needs a permit. Real Elite does not take gas work. If the parcel is in Fairfax County, questions go to 12055 Government Center Parkway, Suite 324, phone 703-222-0801, and a finished basement needs a permit. Real Elite does not take electrical work. We confirm the permit steps with the city or the county before work starts.',
      'A Falls Church lower level can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Falls Church lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/falls-church-va', label: 'Falls Church service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'If the home is inside the city, questions go to 300 Park Avenue, phone 703-248-5080. If the parcel is in Fairfax County, questions go to Land Development Services, phone 703-222-0801. We confirm the permit steps with the city or the county before work starts.',
        ],
      },
    ],
  },

  // Round 10 (REA-2476), wording repair REA-2484 after the REA-2481 source review.
  // Additions, decks, and outdoor living for four Fairfax-area towns.
  // Permit sentences cite pages opened for that review:
  // https://www.fairfaxcounty.gov/landdevelopment/when-permit-required
  // https://www.fairfaxcounty.gov/landdevelopment/permit-library/addition-alteration-residential
  // https://www.cliftonva.gov/town_administration/faqs.php
  // https://www.fairfaxcounty.gov/landdevelopment/permit-library
  // https://www.cliftonva.gov/town_administration/town_council/applications.php
  // Vienna is named only where the county addition page names it. No Vienna phone is quoted.

  'additions-dunn-loring-va': {
    h1: 'Home Additions in Dunn Loring, VA',
    metaDescription:
      'Home Additions in Dunn Loring, VA. The parcel picks the office, not the 22027 ZIP. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in Dunn Loring?',
        answer:
          'The parcel decides. For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record.',
      },
      {
        question: 'Does a Dunn Loring ZIP pick the addition permit office?',
        answer:
          'No. A Dunn Loring mailing address is not a permit counter. We confirm the parcel before work starts.',
      },
      {
        question: 'Does a second story in Dunn Loring use the same county record as a bump-out?',
        answer:
          'Fairfax County treats a bump-out and a second story as a new addition to an existing home. Both need a permit. Whether the house can take a second story is a structure question, not a ZIP question.',
      },
    ],
    paragraphs: [
      'The Dunn Loring station is at Gallows Road and I-66, just outside the Capital Beltway. Check the specific parcel and setbacks before designing the addition/deck/porch. The 22027 ZIP does not pick the office. We check the parcel before we lock a footprint.',
      'For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record. The office is at 12055 Government Center Pkwy, Suite 324, Fairfax, VA 22035. Fairfax County requires a permit for a new addition to an existing home, including a bump-out and a second story. Apply in PLUS under the Building tab. The house is residential when it is a detached one- or two-family dwelling or a townhouse no more than 3 stories above ground. If the house is on a well or septic, the Health Department may review the package. If the project includes electrical, plumbing, or mechanical work, separate trade permits may be required. Real Elite does not take electrical work.',
      'If the parcel is inside the Town of Vienna, the town approval has to be uploaded to the county PLUS record. A Dunn Loring mailing address does not decide which file applies. The price for the house is a free written estimate after a site walk.',
    ],
  },

  'decks-dunn-loring-va': {
    h1: 'Decks in Dunn Loring, VA',
    metaDescription:
      'Decks in Dunn Loring, VA. A deck is a county addition record. The parcel picks the office. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Dunn Loring deck need its own permit type?',
        answer:
          'Fairfax County counts a deck as a new addition to an existing home, filed as Additional Square Footage.',
      },
      {
        question: 'Who answers deck questions for a Dunn Loring address?',
        answer:
          'The parcel decides. For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record.',
      },
    ],
    paragraphs: [
      'A Dunn Loring deck is a county addition record. The Dunn Loring station is at Gallows Road and I-66, just outside the Capital Beltway. Check the specific parcel and setbacks before designing the addition/deck/porch. We measure the parcel before we draw the frame.',
      'For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record. The office is at 12055 Government Center Pkwy, Suite 324. Fairfax County requires a permit for a new addition to an existing home, and that includes decks. A deck is filed as Additional Square Footage, and the application goes in PLUS under the Building tab. If the project includes electrical, plumbing, or mechanical work, separate trade permits may be required. Real Elite does not take electrical work.',
      'If the parcel is inside the Town of Vienna, Fairfax County says the town approval is uploaded to the PLUS record. The mailing name does not make that choice. The price for the deck is a free written estimate after a site walk.',
    ],
  },

  'outdoor-living-dunn-loring-va': {
    h1: 'Outdoor Living in Dunn Loring, VA',
    metaDescription:
      'Outdoor Living in Dunn Loring, VA. A screened porch is on the county addition list. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Is a screened porch in Dunn Loring a deck permit?',
        answer:
          'Fairfax County uses the residential Addition/Alteration (ALTR) record for these projects and files Screened Porch, Sunroom, and Deck as separate Additional Square Footage categories.',
      },
      {
        question: 'Does a Dunn Loring mailing address pick the porch permit office?',
        answer:
          'No. For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record.',
      },
    ],
    paragraphs: [
      'Outdoor living in Dunn Loring is a screened porch or a sunroom on the county addition list, not a spare bedroom. The Dunn Loring station is at Gallows Road and I-66, just outside the Capital Beltway. Check the specific parcel and setbacks before designing the addition/deck/porch. We confirm the parcel before we size the roof.',
      'For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record. The office is at 12055 Government Center Pkwy, Suite 324. Fairfax County requires a permit for a new addition, and that includes sunrooms and screen porches. In PLUS, screened porches and sunrooms are filed as Additional Square Footage. A detached gazebo is on the detached-structures list, not the porch list. If the project includes electrical, plumbing, or mechanical work, separate trade permits may be required. Real Elite does not take electrical work.',
      'If the parcel is inside the Town of Vienna, the town approval is uploaded to the county PLUS record. We do not treat the 22027 mailing name as that approval. The price is a free written estimate after a site walk.',
    ],
  },

  'additions-fairfax-station-va': {
    h1: 'Home Additions in Fairfax Station, VA',
    metaDescription:
      'Home Additions in Fairfax Station, VA. A mailing address alone does not establish town jurisdiction. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Fairfax Station address pick the addition permit office?',
        answer:
          'No. A Fairfax Station mailing address alone does not establish town jurisdiction. Check the parcel’s District field before applying town rules.',
      },
      {
        question: 'What if the Fairfax Station parcel is inside the Town of Clifton?',
        answer:
          'The town FAQ says an added room needs a use permit from the Planning Commission, a certificate of appropriateness from the Architectural Review Board, and a Fairfax County building permit. The town approval is uploaded to the county PLUS record.',
      },
      {
        question: 'Where do Fairfax County building-permit questions go?',
        answer:
          'For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record. The office is at 12055 Government Center Pkwy, Suite 324.',
      },
    ],
    paragraphs: [
      'A Fairfax Station mailing address alone does not establish town jurisdiction. Check the parcel’s District field before applying town rules. The mailing address does not establish whether separate town approval applies; verify the parcel before filing the Fairfax County building record. We read the parcel before we draw the room.',
      'If the parcel is inside the Town of Clifton, the town FAQ says a room addition needs a use permit from the Planning Commission, design plans to the Architectural Review Board for a certificate of appropriateness, and a Fairfax County building permit. The town FAQ also says the county will not grant that building permit unless the applicant shows the certificate and the use permit, and the mayor or a designated representative signs the county application. Town questions go to 12641 Chapel Rd, Clifton, VA 20124, phone (571) 781-2404, or clerk@cliftonva.gov. That town approval is uploaded to the county PLUS record.',
      'For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record. The office is at 12055 Government Center Pkwy, Suite 324. Fairfax County treats a bump-out and a second story as a new addition that needs a permit. Apply in PLUS under the Building tab. If the house is on a well or septic, the Health Department may review the package. If the project includes electrical, plumbing, or mechanical work, separate trade permits may be required. Real Elite does not take electrical work. The price for the house is a free written estimate after a site walk.',
    ],
  },

  'decks-fairfax-station-va': {
    h1: 'Decks in Fairfax Station, VA',
    metaDescription:
      'Decks in Fairfax Station, VA. Check the parcel District field before applying town rules. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Is a Fairfax Station deck its own permit type?',
        answer:
          'No. Fairfax County counts a deck as a new addition to an existing home, filed as Additional Square Footage.',
      },
      {
        question: 'Can a Fairfax Station deck parcel be inside Clifton?',
        answer:
          'A Fairfax Station mailing address alone does not establish town jurisdiction. Check the parcel’s District field before applying town rules. The county requires separate town approval documentation for a project inside Clifton. For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record.',
      },
    ],
    paragraphs: [
      'A Fairfax Station deck is on the county list of new additions that need a permit. A Fairfax Station mailing address alone does not establish town jurisdiction. Check the parcel’s District field before applying town rules. The mailing address does not establish whether separate town approval applies; verify the parcel before filing the Fairfax County building record. We confirm the parcel before we set the posts.',
      'For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record. The office is at 12055 Government Center Pkwy, Suite 324. Fairfax County requires a permit for a new addition, and that includes decks. In PLUS, a deck is filed as Additional Square Footage. If the project includes electrical, plumbing, or mechanical work, separate trade permits may be required. Real Elite does not take electrical work.',
      'If the parcel is inside the Town of Clifton, the county requires separate town approval documentation for a project inside Clifton. Ask the Town Clerk which town approvals apply to this deck. The county addition and alteration record says that town approval is uploaded to the PLUS record. The price is a free written estimate after a site walk.',
    ],
  },

  'outdoor-living-fairfax-station-va': {
    h1: 'Outdoor Living in Fairfax Station, VA',
    metaDescription:
      'Outdoor Living in Fairfax Station, VA. A screened porch is a county addition. Clifton is a parcel question. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a screened porch in Fairfax Station use the deck record?',
        answer:
          'Fairfax County uses the residential Addition/Alteration (ALTR) record for these projects and files Screened Porch, Sunroom, and Deck as separate Additional Square Footage categories.',
      },
      {
        question: 'Who permits outdoor living on a Fairfax Station parcel?',
        answer:
          'A Fairfax Station mailing address alone does not establish town jurisdiction. Check the parcel’s District field before applying town rules. For a project in the Town of Clifton, obtain the town’s required approval and upload its documentation to the Fairfax County PLUS record. For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record.',
      },
    ],
    paragraphs: [
      'A screened porch in Fairfax Station is on the county addition list. A Fairfax Station mailing address alone does not establish town jurisdiction. Check the parcel’s District field before applying town rules. Clifton Road is a local landmark; check the parcel District field before applying town rules. The mailing address does not establish whether separate town approval applies; verify the parcel before filing the Fairfax County building record. We read the parcel before we frame the roof.',
      'For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record. The office is at 12055 Government Center Pkwy, Suite 324. Fairfax County counts sunrooms and screen porches as a new addition that needs a permit. Screened porches and sunrooms are filed as Additional Square Footage. A detached gazebo is on the detached-structures list. If the project includes electrical, plumbing, or mechanical work, separate trade permits may be required. Real Elite does not take electrical work.',
      'If the parcel is inside the Town of Clifton, the town FAQ says an addition needs a certificate of appropriateness, and a use permit is required to build an addition to an existing structure. That town approval is uploaded to the county PLUS record. The price is a free written estimate after a site walk.',
    ],
  },

  'additions-oakton-va': {
    h1: 'Home Additions in Oakton, VA',
    metaDescription:
      'Home Additions in Oakton, VA. Route 123 does not pick the office. The parcel does. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does an Oakton address mean the Town of Vienna?',
        answer:
          'No. Oakton is a mailing name along Route 123. For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record.',
      },
      {
        question: 'Where is an Oakton addition filed?',
        answer:
          'For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record. The office is at 12055 Government Center Pkwy, Suite 324. The application is in PLUS under the Building tab.',
      },
    ],
    paragraphs: [
      'An Oakton addition sits along Route 123 between Vienna and Fairfax, and the 22124 mailing address does not establish town jurisdiction. Route 123, Hunter Mill Road, and Jermantown Road are Oakton landmarks; verify the parcel and any town approval before filing. We check the parcel before we lock the footprint.',
      'For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record. The office is at 12055 Government Center Pkwy, Suite 324, Fairfax, VA 22035. Fairfax County treats a bump-out and a second story as a new addition that needs a permit. Apply in PLUS under the Building tab. The residential path is limited to a detached one- or two-family dwelling or a townhouse no more than 3 stories above ground. If the house is on a well or septic, the Health Department may review the package. If the project includes electrical, plumbing, or mechanical work, separate trade permits may be required. Real Elite does not take electrical work.',
      'If the parcel is inside the Town of Vienna, the town approval has to be uploaded to the county PLUS record. The Oakton name does not place the house in that town. The price for the house is a free written estimate after a site walk.',
    ],
  },

  'decks-oakton-va': {
    h1: 'Decks in Oakton, VA',
    metaDescription:
      'Decks in Oakton, VA. A deck counts as a county addition. Vienna is a parcel question. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'How does Fairfax County classify an Oakton deck?',
        answer:
          'Fairfax County counts a deck as a new addition to an existing home, filed as Additional Square Footage.',
      },
      {
        question: 'Does Route 123 put an Oakton deck in the Town of Vienna?',
        answer:
          'No. The parcel decides. For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record.',
      },
    ],
    paragraphs: [
      'An Oakton deck counts as a county addition. Route 123, Hunter Mill Road, and Jermantown Road are Oakton landmarks; verify the parcel and any town approval before filing. The mailing address does not establish whether separate town approval applies; verify the parcel before filing the Fairfax County building record. We measure the parcel before we order the frame.',
      'For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record. The office is at 12055 Government Center Pkwy, Suite 324. Fairfax County requires a permit for a new addition, and that includes decks. A deck is filed as Additional Square Footage, and the application goes through PLUS. If the project includes electrical, plumbing, or mechanical work, separate trade permits may be required. Real Elite does not take electrical work.',
      'If the parcel is inside the Town of Vienna, Fairfax County says the town approval is uploaded to the PLUS record. We do not treat the Route 123 name as the town line. The price for the deck is a free written estimate after a site walk.',
    ],
  },

  'outdoor-living-oakton-va': {
    h1: 'Outdoor Living in Oakton, VA',
    metaDescription:
      'Outdoor living in Oakton, VA means screened porches and sunrooms, which Fairfax County files as Additional Square Footage. Every estimate is free.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Is an Oakton screened porch filed as a deck?',
        answer:
          'Fairfax County uses the residential Addition/Alteration (ALTR) record for these projects and files Screened Porch, Sunroom, and Deck as separate Additional Square Footage categories.',
      },
      {
        question: 'Who permits a porch on an Oakton parcel?',
        answer:
          'The parcel decides. For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record.',
      },
    ],
    paragraphs: [
      'Outdoor living in Oakton means a screened porch or a sunroom, and the Vienna line is a parcel question, not a Route 123 question. Route 123, Hunter Mill Road, and Jermantown Road are Oakton landmarks; verify the parcel and any town approval before filing. We confirm the parcel before we size the roof.',
      'For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record. The office is at 12055 Government Center Pkwy, Suite 324. Fairfax County counts sunrooms and screen porches as a new addition that needs a permit. In PLUS, screened porches and sunrooms are filed as Additional Square Footage. A detached gazebo is on the detached-structures list. If the project includes electrical, plumbing, or mechanical work, separate trade permits may be required. Real Elite does not take electrical work.',
      'If the parcel is inside the Town of Vienna, the town approval is uploaded to the county PLUS record. The Oakton mailing name does not make that filing. The price is a free written estimate after a site walk.',
    ],
  },

  'additions-clifton-va': {
    h1: 'Home Additions in Clifton, VA',
    metaDescription:
      'Home Additions in Clifton, VA. For a parcel inside the Town of Clifton, a town use permit, then the county building permit.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Clifton ZIP mean the house is inside the town?',
        answer:
          'No. The town FAQ says to read the Fairfax County parcel profile. The District field says Springfield Town of Clifton when the address is inside the town.',
      },
      {
        question: 'What does the town require before a county addition permit?',
        answer:
          'For a parcel inside the Town of Clifton, the town FAQ says an added room needs a use permit from the Planning Commission, a certificate of appropriateness from the Architectural Review Board, and a Fairfax County building permit. The mayor or a designated representative must sign the county application. The use-permit application goes to the Town Clerk at least 15 days before the Planning Commission meeting.',
      },
      {
        question: 'Where do questions go if the parcel is outside the town?',
        answer:
          'For a parcel outside the Town of Clifton, Fairfax County Land Development Services handles the building permit. For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record.',
      },
    ],
    paragraphs: [
      'For a parcel inside the Town of Clifton, an addition needs a town use permit and a county building permit, and the district field is how the parcel is checked. The town FAQ says the Fairfax County parcel profile shows Springfield Town of Clifton when the address is inside the town. A 20124 mailing address is not that field. We read the parcel before we draw the room.',
      'If the parcel is inside the Town of Clifton, the town FAQ says an added room needs a use permit from the Planning Commission, design plans to the Architectural Review Board for a certificate of appropriateness, and a Fairfax County building permit. A use permit is required to build an addition to an existing structure. The application goes to the Town Clerk at least 15 days before the Planning Commission meeting. The Planning Commission reviews use permits on the last Tuesday of each month at 7:30 p.m. at Acacia Lodge, 7135 Main Street. The town FAQ says the county will not grant the building permit unless the applicant shows the certificate and the use permit, and the mayor or a designated representative signs the county application. Town questions go to 12641 Chapel Rd, Clifton, VA 20124, phone (571) 781-2404, or clerk@cliftonva.gov. That town approval is uploaded to the county PLUS record.',
      'For a parcel outside the Town of Clifton, Fairfax County Land Development Services handles the building permit. For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record. The office is at 12055 Government Center Pkwy, Suite 324. Fairfax County treats a bump-out and a second story as a new addition that needs a permit. Apply in PLUS under the Building tab. If the house is on a well or septic, the Health Department may review the package. If the project includes electrical, plumbing, or mechanical work, separate trade permits may be required. Real Elite does not take electrical work. The price for the house is a free written estimate after a site walk.',
    ],
  },

  'decks-clifton-va': {
    h1: 'Decks in Clifton, VA',
    metaDescription:
      'Decks in Clifton, VA. For a parcel inside the Town of Clifton, the town has its own approval, then the county building permit.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'How does Fairfax County classify a Clifton deck?',
        answer:
          'Fairfax County counts a deck as a new addition to an existing home, filed as Additional Square Footage. Fairfax County also says a project on a parcel inside the Town of Clifton needs a separate town approval uploaded to the PLUS record.',
      },
      {
        question: 'Does the town treat a deck as internal work?',
        answer:
          'Fairfax County lists decks among additions requiring a permit. Clifton describes separate paths for purely internal work and for additions or new structures, but its FAQ does not explicitly classify a deck. For a parcel inside the Town of Clifton, confirm the town approvals with the Town Clerk.',
      },
    ],
    paragraphs: [
      'A deck in Clifton is on Fairfax County\'s list of new additions that need a permit. For a parcel inside the Town of Clifton, the county requires separate town approval documentation. The town FAQ says the District field on the Fairfax County parcel profile reads Springfield Town of Clifton when the address is inside the town. We check that field before we draw the frame.',
      'If the parcel is inside the Town of Clifton, the town FAQ requires a use permit to build an addition to an existing structure or to erect a new structure, and a certificate of appropriateness for an addition or a new structure. Fairfax County counts a deck as a new addition, so we ask the Town Clerk which town approvals apply to this deck. The town FAQ says the county building permit is not granted unless the applicant shows the certificate and the use permit, and the mayor or a designated representative signs the county application. Town questions go to 12641 Chapel Rd, Clifton, VA 20124, phone (571) 781-2404. The town approval is uploaded to the county PLUS record.',
      'For a parcel outside the Town of Clifton, Fairfax County Land Development Services handles the building permit. For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record. The office is at 12055 Government Center Pkwy, Suite 324. In PLUS, a deck is filed as Additional Square Footage. If the project includes electrical, plumbing, or mechanical work, separate trade permits may be required. Real Elite does not take electrical work. The price for the deck is a free written estimate after a site walk.',
    ],
  },

  'outdoor-living-clifton-va': {
    h1: 'Outdoor Living in Clifton, VA',
    metaDescription:
      'Outdoor Living in Clifton, VA. For a parcel inside the Town of Clifton, a screened porch needs a town certificate and a county addition record.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Is a screened porch in Clifton filed as a deck?',
        answer:
          'Fairfax County uses the residential Addition/Alteration (ALTR) record for these projects and files Screened Porch, Sunroom, and Deck as separate Additional Square Footage categories. For a parcel inside the Town of Clifton, Fairfax County says the town approval is uploaded to PLUS.',
      },
      {
        question: 'What town approval does a Clifton porch need?',
        answer:
          'For a parcel inside the Town of Clifton, the town FAQ says a certificate of appropriateness is required for an addition, and a use permit is required to build an addition to an existing structure. Fairfax County lists gazebos under detached buildings and structures. Clifton’s FAQ discusses use permits for sheds or ancillary buildings; ask the Town Clerk what applies to a proposed gazebo.',
      },
    ],
    paragraphs: [
      'A screened porch in Clifton is an addition on the county list. For a parcel inside the Town of Clifton, the town requires a certificate of appropriateness for an addition. The town FAQ says to confirm the parcel on the Fairfax County profile, where the District field says Springfield Town of Clifton inside the town. A village lot on Main Street still needs the parcel District field before town rules apply. A 20124 address is not that field.',
      'If the parcel is inside the Town of Clifton, the town FAQ requires a certificate of appropriateness for an addition to an existing building, and a use permit to build an addition to an existing structure. Fairfax County counts a screen porch and a sunroom as a new addition that needs a county permit. The town FAQ says the county will not grant the building permit unless the applicant shows the certificate and the use permit, and the mayor or a designated representative signs the application. Town questions go to 12641 Chapel Rd, Clifton, VA 20124, phone (571) 781-2404, or clerk@cliftonva.gov. That approval is uploaded to the county PLUS record.',
      'For a parcel outside the Town of Clifton, Fairfax County Land Development Services handles the building permit. For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801. If the parcel is within Clifton or Vienna, the county also requires the applicable town approval to be uploaded to the PLUS record. The office is at 12055 Government Center Pkwy, Suite 324. Screened porches and sunrooms are filed as Additional Square Footage. A detached gazebo is on the detached-structures list, not the porch list. If the project includes electrical, plumbing, or mechanical work, separate trade permits may be required. Real Elite does not take electrical work. The price is a free written estimate after a site walk.',
    ],
  },

  // ── ROUND 11 · ANNANDALE, VA ─────────────────────────────────────────────
  'kitchens-annandale-va': {
    h1: 'Kitchen Remodeling in Annandale, VA',
    metaTitle: 'Kitchen Remodel Annandale VA | Real Elite',
    metaDescription:
      'Kitchen remodeling in Annandale, VA, the 22003 area. Fairfax County permits a kitchen renovation. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Annandale?',
        answer:
          'When it is in Fairfax County, questions go to Land Development Services, 12055 Government Center Parkway, Suite 324, Fairfax, VA 22035, phone 703-222-0801.',
      },
      {
        question: 'Does an Annandale cabinet replacement need a permit?',
        answer:
          'Kitchen cabinets and countertops do not need a permit. A kitchen renovation does. Real Elite does not take electrical work. Real Elite does not take gas work.',
      },
      {
        question: 'What does kitchen remodeling in Annandale, VA cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Annandale quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Annandale, VA starts along Little River Turnpike and Columbia Pike, where many houses date from the late 1960s.',
      'When the parcel is in Fairfax County, questions go to 703-222-0801. Interior alterations include kitchen renovations. Kitchen cabinets and countertops do not need a permit. New, repair, or relocated electrical fixtures need a permit. Real Elite does not take electrical work. New, repair, or relocated mechanical or gas fixtures need a permit. Real Elite does not take gas work. We confirm the steps for this house before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Annandale quote. The price for this house is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'floor-area',
        title: 'Is an Annandale kitchen filed as extra floor area?',
        paragraphs: [ROUND13_ANNANDALE_KITCHEN_FLOOR],
      },
    ],
  },

  'bathrooms-annandale-va': {
    h1: 'Bathroom Remodeling in Annandale, VA',
    metaTitle: 'Bathroom Remodel Annandale VA | Real Elite',
    metaDescription:
      'Bathroom remodeling in Annandale, VA, the 22003 area. A bathroom remodel is an interior alteration. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Annandale?',
        answer:
          'When the parcel is in Fairfax County, questions go to 12055 Government Center Parkway, Suite 324, Fairfax, VA 22035, phone 703-222-0801. We confirm the steps before work starts.',
      },
      {
        question: 'What does bathroom remodeling in Annandale, VA cost?',
        answer:
          'Every Annandale bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does a vanity replacement in Annandale need a permit?',
        answer:
          'Bathroom countertops and a vanity do not need a permit. A bathroom remodel does. Real Elite does not take electrical work. Real Elite does not take gas work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Annandale, VA is a late-1960s bath in the 22003 area, and a bathroom remodel is an interior alteration.',
      'County questions go to Land Development Services, phone 703-222-0801, when the parcel is in Fairfax County. New, repair, or relocated plumbing or gas fixtures need a permit. Real Elite does not take electrical work. Real Elite does not take gas work. We confirm the steps for this house before work starts.',
      'Every Annandale bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
    sections: [
      {
        id: 'plumbing-record',
        title: 'When is the plumbing record filed for an Annandale bath?',
        paragraphs: [ROUND13_ANNANDALE_BATH_PLUMBING],
      },
    ],
  },

  'basements-annandale-va': {
    h1: 'Basement Finishing in Annandale, VA',
    metaTitle: 'Basement Finishing Annandale VA | Real Elite',
    metaDescription:
      'Basement finishing in Annandale, VA. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Annandale, VA?',
        answer:
          'When the parcel is in Fairfax County, questions go to 703-222-0801. Interior alterations include finished basements. We confirm the steps for this house before work starts.',
      },
      {
        question: 'What is checked before an Annandale lower level is finished?',
        answer:
          'Headroom, the stair, and moisture. If the house is on a well or septic system, the Health Department may review the package. Real Elite does not take electrical work.',
      },
      {
        question: 'What does a finished basement in Annandale cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not an Annandale quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Annandale, VA is a lower level in a late-1960s house along Columbia Pike, and a finished basement is an interior alteration.',
      'When the parcel is in Fairfax County, questions go to 12055 Government Center Parkway, Suite 324, Fairfax, VA 22035, phone 703-222-0801. Real Elite does not take electrical work. Real Elite does not take gas work. We confirm the steps for this house before work starts.',
      'An Annandale lower level can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for an Annandale lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/annandale-va', label: 'Annandale service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Land Development Services, 12055 Government Center Parkway, Suite 324, Fairfax, VA 22035, phone 703-222-0801, when the parcel is in Fairfax County. Interior alterations include finished basements. We confirm the steps for this house before work starts.',
        ],
      },
    ],
  },

  // ── ROUND 11 · ROCKVILLE, MD ─────────────────────────────────────────────
  'kitchens-rockville-md': {
    h1: 'Kitchen Remodeling in Rockville, MD',
    metaTitle: 'Kitchen Remodel Rockville MD | Real Elite',
    metaDescription:
      'Kitchen remodeling in Rockville, MD, the 20850 and 20852 area. The City of Rockville is city permit only. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Rockville?',
        answer:
          'The City of Rockville is city permit only. City questions go to 111 Maryland Ave., Rockville, MD 20850, phone 240-314-8240. A county parcel uses 240-777-0311. We confirm the steps before work starts.',
      },
      {
        question: 'Does a Rockville cabinet replacement need a permit?',
        answer:
          'Installing, repairing, or replacing cabinets most likely will not. An interior alteration likely will. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Rockville, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Rockville quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Rockville, MD is a 1990s kitchen in Fallsgrove or King Farm. DPS does not have jurisdictions for properties located within the city limits of Rockville.',
      'The City of Rockville and the City of Gaithersburg are city permit only. Inside the city, questions go to 240-314-8240. Building and trade permit applications are submitted through MGO Connect. Hours are Monday through Friday, 8:30 a.m. to 5 p.m. A county parcel uses 2425 Reedie Drive, 7th Floor, Wheaton, phone 240-777-0311. An interior alteration will likely need a permit. Cabinets most likely will not. Plumbing questions go to WSSC. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Rockville quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-rockville-md': {
    h1: 'Bathroom Remodeling in Rockville, MD',
    metaTitle: 'Bathroom Remodel Rockville MD | Real Elite',
    metaDescription:
      'Bathroom remodeling in Rockville, MD. City permits apply only inside the city. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Rockville?',
        answer:
          'City questions go to permits@rockvillemd.gov or 240-314-8240. A county parcel uses 240-777-0311. We confirm the steps before work starts.',
      },
      {
        question: 'What does bathroom remodeling in Rockville, MD cost?',
        answer:
          'Every Rockville bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does caulking a Rockville bath need a permit?',
        answer:
          'Bathroom caulking most likely will not need a permit. An interior alteration likely will. Plumbing questions go to WSSC. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Rockville, MD is a bath in Hungerford or along Montrose Road. DPS does not have jurisdictions for properties located within the city limits of Rockville.',
      'When the parcel is inside the City of Rockville, questions go to Rockville City Hall, 111 Maryland Ave., phone 240-314-8240. When the parcel is in the county permit area, hours are 7:30 a.m. to 4 p.m. Monday through Friday, and no appointment is necessary. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'Every Rockville bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-rockville-md': {
    h1: 'Basement Finishing in Rockville, MD',
    metaTitle: 'Basement Finishing Rockville MD | Real Elite',
    metaDescription:
      'Basement finishing in Rockville, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Rockville, MD?',
        answer:
          'The City of Rockville is city permit only, phone 240-314-8240. A county parcel uses the Department of Permitting Services, phone 240-777-0311. We confirm the steps before work starts.',
      },
      {
        question: 'What is checked before a Rockville lower level is finished?',
        answer:
          'Headroom, the stair, and moisture. Municipality rules and homeowners-association rules are separate from the county guidance. Real Elite does not take electrical work.',
      },
      {
        question: 'What does a finished basement in Rockville cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Rockville quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Rockville, MD is a lower level in Fallsgrove, King Farm, or Hungerford. The City of Rockville is city permit only.',
      'Inside the city, questions go to 111 Maryland Ave., Rockville, MD 20850, phone 240-314-8240. A county parcel uses 2425 Reedie Drive, 7th Floor, Wheaton, phone 240-777-0311. An interior alteration will likely need a permit. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'A Rockville lower level can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Rockville lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/rockville-md', label: 'Rockville service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'City of Rockville, 111 Maryland Ave., phone 240-314-8240, when the parcel is inside the city. Department of Permitting Services, 2425 Reedie Drive, 7th Floor, Wheaton, phone 240-777-0311, when the parcel is in the county permit area.',
        ],
      },
    ],
  },

  // ── ROUND 11 · DERWOOD, MD ───────────────────────────────────────────────
  'kitchens-derwood-md': {
    h1: 'Kitchen Remodeling in Derwood, MD',
    metaTitle: 'Kitchen Remodel Derwood MD | Real Elite',
    metaDescription:
      'Kitchen remodeling in Derwood, MD, the 20855 area. The City of Rockville is city permit only. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Derwood?',
        answer:
          'The City of Rockville and the City of Gaithersburg are city permit only. A county parcel uses 240-777-0311.',
      },
      {
        question: 'Does a Derwood cabinet replacement need a permit?',
        answer:
          'Installing, repairing, or replacing cabinets most likely will not. An interior alteration likely will. Plumbing questions go to WSSC. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Derwood, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Derwood quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Derwood, MD is an early-1980s kitchen along Muncaster Mill Road.',
      'The City of Rockville and the City of Gaithersburg are city permit only. A county parcel uses 2425 Reedie Drive, 7th Floor, Wheaton, phone 240-777-0311, 7:30 a.m. to 4 p.m. Monday through Friday. An interior alteration will likely need a permit. Cabinets most likely will not. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Derwood quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-derwood-md': {
    h1: 'Bathroom Remodeling in Derwood, MD',
    metaTitle: 'Bathroom Remodel Derwood MD | Real Elite',
    metaDescription:
      'Bathroom remodeling in Derwood, MD, the 20855 area. County permits when the parcel is in the county. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Derwood?',
        answer:
          'Rockville city questions go to 240-314-8240 when the parcel is inside that city. A county parcel uses 240-777-0311. We confirm the steps before work starts.',
      },
      {
        question: 'What does bathroom remodeling in Derwood, MD cost?',
        answer:
          'Every Derwood bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does caulking a Derwood bath need a permit?',
        answer:
          'Bathroom caulking most likely will not need a permit. An interior alteration likely will. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Derwood, MD is an early-1980s bath near Redland, and Rockville or Gaithersburg rules apply only when the parcel is inside that city.',
      'A county parcel uses Wheaton, phone 240-777-0311, and no appointment is necessary. Plumbing questions go to WSSC. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'Every Derwood bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-derwood-md': {
    h1: 'Basement Finishing in Derwood, MD',
    metaTitle: 'Basement Finishing Derwood MD | Real Elite',
    metaDescription:
      'Basement finishing in Derwood, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Derwood, MD?',
        answer:
          'The City of Rockville and the City of Gaithersburg are city permit only. A county parcel uses 2425 Reedie Drive, 7th Floor, Wheaton, phone 240-777-0311.',
      },
      {
        question: 'What is checked before a Derwood lower level is finished?',
        answer:
          'Headroom, the stair, and moisture. A well or a septic system will likely need a permit. Real Elite does not take electrical work.',
      },
      {
        question: 'What does a finished basement in Derwood cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Derwood quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Derwood, MD is a lower level along Muncaster Mill Road.',
      'City permit only applies to the City of Rockville and the City of Gaithersburg. A county parcel uses 240-777-0311. An interior alteration will likely need a permit. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'A Derwood lower level along Muncaster Mill Road can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Derwood lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/derwood-md', label: 'Derwood service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Department of Permitting Services, 2425 Reedie Drive, 7th Floor, Wheaton, phone 240-777-0311, when the parcel is in the county permit area. The City of Rockville is city permit only. We confirm the steps before work starts.',
        ],
      },
    ],
  },

  // ── ROUND 11 · COLESVILLE, MD ────────────────────────────────────────────
  'kitchens-colesville-md': {
    h1: 'Kitchen Remodeling in Colesville, MD',
    metaTitle: 'Kitchen Remodel Colesville MD | Real Elite',
    metaDescription:
      'Kitchen remodeling in Colesville, MD, the 20905 area. Montgomery County permits in Wheaton. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Colesville?',
        answer:
          'When the parcel is in the county permit area, questions go to 2425 Reedie Drive, 7th Floor, Wheaton, phone 240-777-0311.',
      },
      {
        question: 'Does a Colesville cabinet replacement need a permit?',
        answer:
          'Installing, repairing, or replacing cabinets most likely will not. An interior alteration likely will. Plumbing questions go to WSSC. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Colesville, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Colesville quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Colesville, MD is an early-1980s kitchen along New Hampshire Avenue and Randolph Road.',
      'County questions go to Wheaton, phone 240-777-0311, Monday through Friday, 7:30 a.m. to 4 p.m., and no appointment is necessary. An interior alteration will likely need a permit. Cabinets most likely will not. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Colesville quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-colesville-md': {
    h1: 'Bathroom Remodeling in Colesville, MD',
    metaTitle: 'Bathroom Remodel Colesville MD | Real Elite',
    metaDescription:
      'Bathroom remodeling in Colesville, MD, the 20905 area. Montgomery County permits in Wheaton. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Colesville?',
        answer:
          'County questions go to 240-777-0311 when the parcel is in the county permit area. We confirm the steps for this house before work starts. Plumbing questions go to WSSC.',
      },
      {
        question: 'What does bathroom remodeling in Colesville, MD cost?',
        answer:
          'Every Colesville bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does caulking a Colesville bath need a permit?',
        answer:
          'Bathroom caulking most likely will not need a permit. An interior alteration likely will. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Colesville, MD is an early-1980s bath off Colesville Road.',
      'The county office is 2425 Reedie Drive, 7th Floor, Wheaton, phone 240-777-0311. No appointment is necessary. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'Every Colesville bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-colesville-md': {
    h1: 'Basement Finishing in Colesville, MD',
    metaTitle: 'Basement Finishing Colesville MD | Real Elite',
    metaDescription:
      'Basement finishing in Colesville, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Colesville, MD?',
        answer:
          'When the parcel is in the county permit area, questions go to the Department of Permitting Services, phone 240-777-0311. An interior alteration will likely need a permit. We confirm the steps before work starts.',
      },
      {
        question: 'What is checked before a Colesville lower level is finished?',
        answer:
          'Headroom, the stair, and moisture. A well or a septic system will likely need a permit. Municipality rules are separate from the county guidance. Real Elite does not take electrical work.',
      },
      {
        question: 'What does a finished basement in Colesville cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Colesville quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Colesville, MD is a lower level along New Hampshire Avenue. An interior alteration will likely need a permit.',
      'County questions go to 2425 Reedie Drive, 7th Floor, Wheaton, phone 240-777-0311. Hours are 7:30 a.m. to 4 p.m. Monday through Friday. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'A Colesville lower level along New Hampshire Avenue can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Colesville lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/colesville-md', label: 'Colesville service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Department of Permitting Services, 2425 Reedie Drive, 7th Floor, Wheaton, phone 240-777-0311, when the parcel is in the county permit area. We confirm the steps for this house before work starts.',
        ],
      },
    ],
  },

  // ── ROUND 11 · TAKOMA PARK, MD ───────────────────────────────────────────
  'kitchens-takoma-park-md': {
    h1: 'Kitchen Remodeling in Takoma Park, MD',
    metaTitle: 'Kitchen Remodel Takoma Park MD | Real Elite',
    metaDescription:
      'Kitchen remodeling in Takoma Park, MD, the 20912 area. A county permit starts with a municipality letter. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Takoma Park?',
        answer:
          'A project that requires a Montgomery County permit first requires a Municipality Letter from Takoma Park. City questions go to 7500 Maple Avenue, 3rd Floor, phone 301-891-7119. County questions go to 240-777-0311.',
      },
      {
        question: 'Is the Takoma Park municipality letter the building permit?',
        answer:
          'No. The municipality letter is not a permit. There is no fee for the municipality letter. An interior alteration will likely need a permit from the county. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Takoma Park, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Takoma Park quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Takoma Park, MD is a mid-century kitchen along Maple Avenue, and a county permit starts with a city municipality letter.',
      'The municipality letter is not a permit. Housing questions go to 7500 Maple Avenue, 3rd Floor, Takoma Park, MD 20912, phone 301-891-7119. County questions go to 2425 Reedie Drive, 7th Floor, Wheaton, phone 240-777-0311. Cabinets most likely will not need a permit. Real Elite does not take electrical work. County questions go to 240-777-0311 when the parcel is in the county permit area.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Takoma Park quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-takoma-park-md': {
    h1: 'Bathroom Remodeling in Takoma Park, MD',
    metaTitle: 'Bathroom Remodel Takoma Park MD | Real Elite',
    metaDescription:
      'Bathroom remodeling in Takoma Park, MD, the 20912 area. The municipality letter is not the building permit. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Takoma Park?',
        answer:
          'City approval is required prior to the county application. The municipality letter comes first when the project needs a Montgomery County permit. County questions go to 240-777-0311. We confirm the steps before work starts.',
      },
      {
        question: 'What does bathroom remodeling in Takoma Park, MD cost?',
        answer:
          'Every Takoma Park bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does caulking a Takoma Park bath need a permit?',
        answer:
          'Bathroom caulking most likely will not need a permit. An interior alteration likely will. Plumbing questions go to WSSC. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Takoma Park, MD is a 1950s bath near Flower Avenue, and the municipality letter is not the building permit.',
      'There is no fee for the municipality letter. County hours are 7:30 a.m. to 4 p.m. Monday through Friday, and no appointment is necessary. Real Elite does not take electrical work. County questions go to 240-777-0311 when the parcel is in the county permit area.',
      'Every Takoma Park bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-takoma-park-md': {
    h1: 'Basement Finishing in Takoma Park, MD',
    metaTitle: 'Basement Finishing Takoma Park MD | Real Elite',
    metaDescription:
      'Basement finishing in Takoma Park, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Takoma Park, MD?',
        answer:
          'A Montgomery County permit first requires a Municipality Letter from Takoma Park, phone 301-891-7119. County questions go to 240-777-0311. We confirm the steps before work starts.',
      },
      {
        question: 'What is checked before a Takoma Park lower level is finished?',
        answer:
          'Headroom, the stair, and moisture. Construction within 50 feet of an urban forest tree may require a Tree Impact Assessment. The Urban Forest Manager can be reached at 301-891-7612. Real Elite does not take electrical work.',
      },
      {
        question: 'What does a finished basement in Takoma Park cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Takoma Park quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Takoma Park, MD is a lower level along Maple Avenue. Construction within 50 feet of an urban forest tree may require a Tree Impact Assessment.',
      'The municipality letter comes before the county permit, and it is not itself a permit. County questions go to 2425 Reedie Drive, 7th Floor, Wheaton, phone 240-777-0311. An interior alteration will likely need a permit. Real Elite does not take electrical work. County questions go to 240-777-0311 when the parcel is in the county permit area.',
      'A Takoma Park lower level along Maple Avenue can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Takoma Park lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/takoma-park-md', label: 'Takoma Park service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Municipality letter questions go to 7500 Maple Avenue, 3rd Floor, Takoma Park, MD 20912, phone 301-891-7119. County questions go to 240-777-0311. Construction within 50 feet of an urban forest tree may require a Tree Impact Assessment.',
        ],
      },
    ],
  },

  // ── ROUND 11 · COLUMBIA, MD ──────────────────────────────────────────────
  'kitchens-columbia-md': {
    h1: 'Kitchen Remodeling in Columbia, MD',
    metaTitle: 'Kitchen Remodel Columbia MD | Real Elite',
    metaDescription:
      "Kitchen remodeling in Columbia, MD, the 21044 area. Howard County permits at 410-313-2455. Free written estimate after a site walk.",
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Columbia?',
        answer:
          'Howard County questions go to 3430 Courthouse Drive, Ellicott City, MD 21043, phone 410-313-2455, option 4. Howard County questions for the parcel go to 3430 Courthouse Drive, Ellicott City, MD 21043, phone 410-313-2455.',
      },
      {
        question: 'Does a Columbia kitchen need village approval?',
        answer:
          "If the work changes the exterior of a Columbia Association assessed property, village approval is a completely separate process from the county permit. Harper's Choice questions go to 410-730-3888. Real Elite does not take electrical work.",
      },
      {
        question: 'What does kitchen remodeling in Columbia, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Columbia quote.',
      },
    ],
    paragraphs: [
      "Kitchen remodeling in Columbia, MD is a 1970s or 1980s kitchen in the 21044 area, in villages such as Harper's Choice and Wilde Lake.",
      'County questions go to 410-313-2455. The front counter closes at 5:00 p.m. Arrive by 4:00 p.m. If the work changes the exterior on Columbia Association assessed property, the village review is separate from that permit. Real Elite does not take electrical work. Real Elite does not take gas work. Howard County questions for the parcel go to 3430 Courthouse Drive, Ellicott City, MD 21043, phone 410-313-2455.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Columbia quote. The price for this house is a free written estimate after a site walk.',
    ],
  },

  'bathrooms-columbia-md': {
    h1: 'Bathroom Remodeling in Columbia, MD',
    metaTitle: 'Bathroom Remodel Columbia MD | Real Elite',
    metaDescription:
      'Bathroom remodeling in Columbia, MD, the 21044 area. Howard County permits in Ellicott City. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Columbia?',
        answer:
          'Questions go to the Department of Inspections, Licenses and Permits, phone 410-313-2455, option 4. The front counter at 3430 Courthouse Drive closes at 5:00 p.m. Arrive by 4:00 p.m.',
      },
      {
        question: 'What does bathroom remodeling in Columbia, MD cost?',
        answer:
          'Every Columbia bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does a Columbia house on a well change the first step?',
        answer:
          'All properties served by a private well and septic require prior Health Department approval. That number is 410-313-6300. Real Elite does not take electrical work. Real Elite does not take gas work.',
      },
    ],
    paragraphs: [
      "Bathroom remodeling in Columbia, MD is a village bath in Harper's Choice or Wilde Lake. Howard County questions go to Courthouse Drive in Ellicott City.",
      'The office is 3430 Courthouse Drive, phone 410-313-2455. Wilde Lake questions about an exterior change go to 410-730-3987, and that review is separate from the county permit. Real Elite does not take electrical work. Howard County questions for the parcel go to 3430 Courthouse Drive, Ellicott City, MD 21043, phone 410-313-2455.',
      'Every Columbia bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },

  'basements-columbia-md': {
    h1: 'Basement Finishing in Columbia, MD',
    metaTitle: 'Basement Finishing Columbia MD | Real Elite',
    metaDescription:
      'Basement finishing in Columbia, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Columbia, MD?',
        answer:
          'For questions about the Columbia basement parcel, contact Howard County at 3430 Courthouse Drive, Ellicott City, MD 21043, or call 410-313-2455. For Columbia Association assessed property, an exterior change is a village approval question as well as a Howard County permit question. Identify the village and describe the proposed opening before treating the county filing as the entire approval process.',
      },
      {
        question: 'What is checked before a Columbia lower level is finished?',
        answer:
          "Headroom, the stair, and moisture. If the work changes the exterior of a Columbia Association assessed property, village approval is a separate process. Harper's Choice questions go to 410-730-3888. Real Elite does not take electrical work.",
      },
      {
        question: 'What does a finished basement in Columbia cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Columbia quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Columbia, MD is a lower level in an older village house, and an exterior change on assessed property is a separate village review from the county permit.',
      'County questions go to 410-313-2455, option 4. Arrive by 4:00 p.m. The front counter closes at 5:00 p.m. A private well and septic needs Health Department approval first, at 410-313-6300. Real Elite does not take electrical work. Real Elite does not take gas work. Howard County questions for the parcel go to 3430 Courthouse Drive, Ellicott City, MD 21043, phone 410-313-2455.',
      "A Columbia lower level in Harper's Choice or Wilde Lake can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.",
    ],
    sections: [
      {
        id: "columbia-room-plan",
        title: "Columbia lower-level planning before finishes",
        paragraphs: [
          "Bring the village name and any records for earlier basement work to the Columbia site visit. We can review the stair, moisture, and intended use together, then separate interior work from an exterior opening that needs its own approval questions."
        ],
        links: [
          {
            href: "/permit-guides/howard-county-md",
            label: "Howard County basement permit requirements"
          },
          {
            href: "/service-areas/columbia-md",
            label: "Columbia village and remodeling information"
          },
          {
            href: "/services/basements/ellicott-city-md",
            label: "Ellicott City basement service page"
          }
        ]
      },
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Columbia lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/columbia-md', label: 'Columbia service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Department of Inspections, Licenses and Permits, 3430 Courthouse Drive, Ellicott City, MD 21043, phone 410-313-2455. Village architectural review, when the exterior of Columbia Association assessed property changes, is a completely separate process.',
        ],
      },
    ],
  },

  // ── ROUND 11 · SPRINGFIELD, VA ───────────────────────────────────────────
  'kitchens-springfield-va': {
    h1: 'Kitchen Remodeling in Springfield, VA',
    metaTitle: 'Kitchen Remodel Springfield VA | Real Elite',
    metaDescription:
      'Kitchen remodeling in Springfield, VA. A kitchen renovation needs a Fairfax County permit. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Springfield?',
        answer:
          'When the parcel is in Fairfax County, questions go to Land Development Services, phone 703-222-0801.',
      },
      {
        question: 'Does a Springfield cabinet replacement need a permit?',
        answer:
          'Kitchen cabinets and countertops do not need a permit. A kitchen renovation does. Real Elite does not take electrical work. Real Elite does not take gas work.',
      },
      {
        question: 'What does kitchen remodeling in Springfield, VA cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Springfield quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Springfield, VA is a kitchen in West Springfield or North Springfield. A kitchen renovation needs a Fairfax County permit.',
      'Questions go to 12055 Government Center Parkway, Suite 324, Fairfax, VA 22035, phone 703-222-0801. Interior alterations include kitchen renovations. Real Elite does not take electrical work. Real Elite does not take gas work. We confirm the steps for this house before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Springfield quote. The price for this house is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'town-file',
        title: 'Does a Springfield kitchen add a town approval file?',
        paragraphs: [ROUND13_SPRINGFIELD_KITCHEN_TOWN],
      },
    ],
  },

  'bathrooms-springfield-va': {
    h1: 'Bathroom Remodeling in Springfield, VA',
    metaTitle: 'Bathroom Remodel Springfield VA | Real Elite',
    metaDescription:
      'Bathroom remodeling in Springfield, VA. A bathroom remodel is an interior alteration. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Springfield?',
        answer:
          'When the parcel is in Fairfax County, questions go to 703-222-0801. Interior alterations include bathroom remodels. We confirm the steps before work starts.',
      },
      {
        question: 'What does bathroom remodeling in Springfield, VA cost?',
        answer:
          'Every Springfield bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does a vanity replacement in Springfield need a permit?',
        answer:
          'Bathroom countertops and a vanity do not need a permit. A bathroom remodel does. Real Elite does not take electrical work. Real Elite does not take gas work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Springfield, VA is a bath in West Springfield or North Springfield, and a bathroom remodel is an interior alteration.',
      'County questions go to Land Development Services, 12055 Government Center Parkway, Suite 324, phone 703-222-0801, when the parcel is in Fairfax County. Real Elite does not take electrical work. Real Elite does not take gas work. We confirm the steps for this house before work starts.',
      'Every Springfield bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
    sections: [
      {
        id: 'condo-record',
        title: 'Does a Springfield condo bath use the house record?',
        paragraphs: [ROUND13_SPRINGFIELD_BATH_CONDO],
      },
    ],
  },

  'basements-springfield-va': {
    h1: 'Basement Finishing in Springfield, VA',
    metaTitle: 'Basement Finishing Springfield VA | Real Elite',
    metaDescription:
      'Basement finishing in Springfield, VA. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Springfield, VA?',
        answer:
          'When the parcel is in Fairfax County, questions go to 703-222-0801. Interior alterations include finished basements. We confirm the steps for this house before work starts.',
      },
      {
        question: 'What is checked before a Springfield lower level is finished?',
        answer:
          'Headroom, the stair, and moisture. If the house is on a well or septic system, the Health Department may review the package. Real Elite does not take electrical work.',
      },
      {
        question: 'What does a finished basement in Springfield cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Springfield quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Springfield, VA is a lower level in Newington Forest or the older Springfield streets, and a finished basement needs a permit when the parcel is in Fairfax County.',
      'Questions go to 12055 Government Center Parkway, Suite 324, Fairfax, VA 22035, phone 703-222-0801. Real Elite does not take electrical work. Real Elite does not take gas work. We confirm the steps for this house before work starts.',
      'A Springfield lower level can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Springfield lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/springfield-va', label: 'Springfield service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'Land Development Services, 12055 Government Center Parkway, Suite 324, Fairfax, VA 22035, phone 703-222-0801, when the parcel is in Fairfax County. Interior alterations include finished basements.',
        ],
      },
    ],
  },

  // ROUND12_SERVICES_START
  'kitchens-silver-spring-md': {
    h1: 'Kitchen Remodeling in Silver Spring, MD',
    metaTitle: 'Kitchen Remodel Silver Spring MD | Real Elite',
    metaDescription:
      'Kitchen remodeling in Silver Spring, MD updates late-1950s houses along Georgia Avenue. Every estimate is free and written after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Silver Spring?',
        answer:
          'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton.',
      },
      {
        question: 'Does a Silver Spring cabinet replacement need a permit?',
        answer:
          'If you are installing, painting, repairing, or replacing the following on your home or property you most likely will not need a permit: Cabinets - Install, Repair, Replace. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Interior Alteration. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Silver Spring, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Silver Spring quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Silver Spring, MD starts along Georgia Avenue and Colesville Road, where many houses date from the late 1950s.',
      'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Interior Alteration. If you are installing, painting, repairing, or replacing the following on your home or property you most likely will not need a permit: Cabinets - Install, Repair, Replace. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Plumbing - Contact WSSC. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Electrical Work. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Silver Spring quote. The price for this house is a free written estimate after a site walk.',
    ],
  },
  'bathrooms-silver-spring-md': {
    h1: 'Bathroom Remodeling in Silver Spring, MD',
    metaTitle: 'Bath Remodel Silver Spring MD | Real Elite',
    metaDescription:
      'Bathroom remodeling in Silver Spring, MD updates late-1950s baths along Wayne Avenue and Georgia Avenue in 20901. Every estimate is free.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Silver Spring?',
        answer:
          'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. We confirm the steps before work starts.',
      },
      {
        question: 'Does caulking a Silver Spring bath need a permit?',
        answer:
          'If you are installing, painting, repairing, or replacing the following on your home or property you most likely will not need a permit: Bathroom Caulking. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Interior Alteration. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Plumbing - Contact WSSC. Real Elite does not take electrical work.',
      },
      {
        question: 'What does bathroom remodeling in Silver Spring, MD cost?',
        answer:
          'Every Silver Spring bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Silver Spring, MD is a late-1950s bath along Wayne Avenue and Georgia Avenue in the 20901 area.',
      'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. If you are installing, painting, repairing, or replacing the following on your home or property you most likely will not need a permit: Bathroom Caulking. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Interior Alteration. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Plumbing - Contact WSSC. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'Every Silver Spring bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },
  'basements-silver-spring-md': {
    h1: 'Basement Finishing in Silver Spring, MD',
    metaTitle: 'Basement Finish Silver Spring MD | Real Elite',
    metaDescription:
      'Basement finishing in Silver Spring, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Silver Spring, MD?',
        answer:
          'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Interior Alteration. We confirm the steps for this house before work starts.',
      },
      {
        question: 'What is checked before a Silver Spring lower level is finished?',
        answer:
          'Headroom, the stair, and moisture. Montgomery County home-improvement permit information does not include municipality and homeowner association rules and regulations. Real Elite does not take electrical work.',
      },
      {
        question: 'What does a finished basement in Silver Spring cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Silver Spring quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Silver Spring, MD is a lower level in a late-1950s house along Colesville Road in the 20901 area.',
      'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Interior Alteration. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'A Silver Spring lower level can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Silver Spring lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/silver-spring-md', label: 'Silver Spring service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Interior Alteration.',
        ],
      },
    ],
  },
  'kitchens-aspen-hill-md': {
    h1: 'Kitchen Remodeling in Aspen Hill, MD',
    metaTitle: 'Kitchen Remodel Aspen Hill MD | Real Elite',
    metaDescription:
      'Kitchen remodeling in Aspen Hill, MD. The two primary ZIP codes comprising Aspen Hill are 20853 and 20906. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Aspen Hill?',
        answer:
          'Aspen Hill is a census designated place in Montgomery County. When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. The two primary ZIP codes comprising Aspen Hill are 20853 and 20906.',
      },
      {
        question: 'Does an Aspen Hill cabinet replacement need a permit?',
        answer:
          'If you are installing, painting, repairing, or replacing the following on your home or property you most likely will not need a permit: Cabinets - Install, Repair, Replace. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Interior Alteration. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Plumbing - Contact WSSC. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Aspen Hill, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Aspen Hill quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Aspen Hill, MD starts on Aspen Hill Road and Connecticut Avenue, where many houses date from the mid-1960s. The two primary ZIP codes comprising Aspen Hill are 20853 and 20906.',
      'Aspen Hill is a census designated place in Montgomery County. When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Interior Alteration. If you are installing, painting, repairing, or replacing the following on your home or property you most likely will not need a permit: Cabinets - Install, Repair, Replace. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not an Aspen Hill quote. The price for this house is a free written estimate after a site walk.',
    ],
  },
  'bathrooms-aspen-hill-md': {
    h1: 'Bathroom Remodeling in Aspen Hill, MD',
    metaTitle: 'Bath Remodel Aspen Hill MD | Real Elite',
    metaDescription:
      'Bathroom remodeling in Aspen Hill, MD. The two primary ZIP codes comprising Aspen Hill are 20853 and 20906. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Aspen Hill?',
        answer:
          'Aspen Hill is a census designated place in Montgomery County. When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton.',
      },
      {
        question: 'What does bathroom remodeling in Aspen Hill, MD cost?',
        answer:
          'Every Aspen Hill bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
      {
        question: 'Does caulking an Aspen Hill bath need a permit?',
        answer:
          'If you are installing, painting, repairing, or replacing the following on your home or property you most likely will not need a permit: Bathroom Caulking. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Interior Alteration. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Plumbing - Contact WSSC. Real Elite does not take electrical work.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Aspen Hill, MD is a mid-1960s bath on Aspen Hill Road, kept separate from Fallsgrove and King Farm. The two primary ZIP codes comprising Aspen Hill are 20853 and 20906.',
      'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. Office hours are 7:30 a.m.- 4 p.m. Monday-Friday, and no appointment is necessary. If you are installing, painting, repairing, or replacing the following on your home or property you most likely will not need a permit: Bathroom Caulking. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Plumbing - Contact WSSC. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'Every Aspen Hill bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },
  'basements-aspen-hill-md': {
    h1: 'Basement Finishing in Aspen Hill, MD',
    metaTitle: 'Basement Finish Aspen Hill MD | Real Elite',
    metaDescription:
      'Basement finishing in Aspen Hill, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Aspen Hill, MD?',
        answer:
          'Aspen Hill is a census designated place in Montgomery County. When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton.',
      },
      {
        question: 'What is checked before an Aspen Hill lower level is finished?',
        answer:
          'Headroom, the stair, and moisture. Montgomery County home-improvement permit information does not include municipality and homeowner association rules and regulations. Real Elite does not take electrical work.',
      },
      {
        question: 'What does a finished basement in Aspen Hill cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not an Aspen Hill quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Aspen Hill, MD is a lower level in a mid-1960s house on Aspen Hill Road. The two primary ZIP codes comprising Aspen Hill are 20853 and 20906.',
      'Aspen Hill is a census designated place in Montgomery County. When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Interior Alteration. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'An Aspen Hill lower level can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for an Aspen Hill lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/aspen-hill-md', label: 'Aspen Hill service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. Aspen Hill is a census designated place in Montgomery County. If you are constructing, demolishing, adding, installing, altering any of the following you will likely need a permit: Interior Alteration.',
        ],
      },
    ],
  },
  'kitchens-bluemont-va': {
    h1: 'Kitchen Remodeling in Bluemont, VA',
    metaTitle: 'Kitchen Remodel Bluemont VA | Real Elite',
    metaDescription:
      'Kitchen remodeling in Bluemont, VA. The drive from Martinsburg is 61 minutes on Route 7. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Bluemont?',
        answer:
          'When the parcel is in Loudoun County, call Building and Development at 703-777-0220, option 1. Hours: Monday through Friday, 8:30 a.m. to 5 p.m.',
      },
      {
        question: 'Does a Bluemont kitchen on well and septic need a health step?',
        answer:
          'If your lot is served by well and septic, contact the Health Department to obtain approval before applying for permits. Real Elite does not take electrical work. Real Elite does not take gas work.',
      },
      {
        question: 'What does kitchen remodeling in Bluemont, VA cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Bluemont quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Bluemont, VA starts on the ridge along Route 7, where many houses date from the early 1980s. The drive from Martinsburg is 61 minutes on Route 7.',
      'When the parcel is in Loudoun County, call Building and Development at 703-777-0220, option 1. In person paper submission goes to Building and Development, Loudoun County Government Center, 1 Harrison Street, SE, Leesburg, Virginia 20175. Residential alterations change the use of existing square footage, not including condominiums. If your property is located in an incorporated town within Loudoun County, submit an approved zoning permit from the town with your application. Real Elite does not take electrical work. Real Elite does not take gas work. We confirm the steps for this house before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Bluemont quote. The price for this house is a free written estimate after a site walk.',
    ],
  },
  'bathrooms-bluemont-va': {
    h1: 'Bathroom Remodeling in Bluemont, VA',
    metaTitle: 'Bath Remodel Bluemont VA | Real Elite',
    metaDescription:
      'Bathroom remodeling in Bluemont, VA, on the 20135 ridge. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Bluemont?',
        answer:
          'When the parcel is in Loudoun County, call Building and Development at 703-777-0220, option 1. Inspections must be scheduled one work day in advance.',
      },
      {
        question: 'What does bathroom remodeling in Bluemont, VA cost?',
        answer:
          'Every Bluemont bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Bluemont, VA is an early-1980s bath on a ridge lot west of Round Hill, in the 20135 area.',
      'When the parcel is in Loudoun County, call Building and Development at 703-777-0220, option 1. Hours: Monday through Friday, 8:30 a.m. to 5 p.m. If your lot is served by well and septic, contact the Health Department to obtain approval before applying for permits. Real Elite does not take electrical work. Real Elite does not take gas work. We confirm the steps for this house before work starts.',
      'Every Bluemont bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },
  'basements-bluemont-va': {
    h1: 'Basement Finishing in Bluemont, VA',
    metaTitle: 'Basement Finish Bluemont VA | Real Elite',
    metaDescription:
      'Basement finishing in Bluemont, VA. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Bluemont, VA?',
        answer:
          'When the parcel is in Loudoun County, call Building and Development at 703-777-0220, option 1. Residential alterations change the use of existing square footage, not including condominiums. We confirm the steps for this house before work starts.',
      },
      {
        question: 'What is checked before a Bluemont lower level is finished?',
        answer:
          'Headroom, the stair, and moisture. Some parcels have conservation easements that may limit what is permitted on a property. Health department approval will also be required if a bedroom is being added for a dwelling served by well and septic. Real Elite does not take electrical work.',
      },
      {
        question: 'What does a finished basement in Bluemont cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Bluemont quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Bluemont, VA is a lower level in an early-1980s house on the ridge along Route 7. The drive from Martinsburg is 61 minutes on Route 7.',
      'When the parcel is in Loudoun County, call Building and Development at 703-777-0220, option 1. In person paper submission goes to Building and Development, Loudoun County Government Center, 1 Harrison Street, SE, Leesburg, Virginia 20175. Residential alterations change the use of existing square footage, not including condominiums. Inspections must be scheduled one work day in advance. Real Elite does not take electrical work. Real Elite does not take gas work. We confirm the steps for this house before work starts.',
      'A Bluemont lower level can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Bluemont lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/bluemont-va', label: 'Bluemont service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'When the parcel is in Loudoun County, call Building and Development at 703-777-0220, option 1. Residential alterations change the use of existing square footage, not including condominiums.',
        ],
      },
    ],
  },
  'kitchens-myersville-md': {
    h1: 'Kitchen Remodeling in Myersville, MD',
    metaTitle: 'Kitchen Remodel Myersville MD | Real Elite',
    metaDescription:
      'Kitchen remodeling in Myersville, MD. The drive from Martinsburg is 55 minutes on I-70. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a kitchen remodel in Myersville?',
        answer:
          'Applicants must apply for a Building Permit through the Frederick County Department of Planning & Permitting located at 30 North Market Street, Frederick, MD 21701. The Town of Myersville zoning certificate application must be submitted to the Town of Myersville between the hours of 8:00 AM and 4:00 PM, Monday through Friday at Myersville Town Hall.',
      },
      {
        question: 'Does a Myersville interior change need approval?',
        answer:
          'Approval is required for modifications, alterations or changing the usage of any building or structure. Real Elite does not take electrical work.',
      },
      {
        question: 'What does kitchen remodeling in Myersville, MD cost?',
        answer:
          'The price for the house is a free written estimate after a site walk. HomeAdvisor national figures are a typical range of $14,589 to $41,559, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Myersville quote.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Myersville, MD starts on Main Street, where many houses date from the early 1980s. The drive from Martinsburg is 55 minutes on I-70, the closest of these new markets.',
      'When the parcel is in Frederick County, questions go to the Department of Permits and Inspections, 30 N. Market St., Frederick, MD 21701, phone 301-600-2313. Monday - Friday 8 a.m. - 4 p.m. Zoning certificates for properties within municipalities must be applied for prior to Building Permit application at the Department of Permits and Inspections. Approval is required for modifications, alterations or changing the usage of any building or structure. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'HomeAdvisor national figures are $14,589 to $41,559 typical, an average of $26,945, and a total makeover of $65,000 to $130,000 or more. Those are national figures, not a Myersville quote. The price for this house is a free written estimate after a site walk.',
    ],
  },
  'bathrooms-myersville-md': {
    h1: 'Bathroom Remodeling in Myersville, MD',
    metaTitle: 'Bath Remodel Myersville MD | Real Elite',
    metaDescription:
      'Bathroom remodeling in Myersville, MD, the 21773 area on Main Street. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a bathroom remodel in Myersville?',
        answer:
          'Town questions go to Myersville Town Hall, 301 Main Street, P.O. Box 295, Myersville, MD 21773, phone (301) 293-4281. Applicants must apply for a Building Permit through the Frederick County Department of Planning & Permitting located at 30 North Market Street, Frederick, MD 21701.',
      },
      {
        question: 'What does bathroom remodeling in Myersville, MD cost?',
        answer:
          'Every Myersville bathroom is a free written estimate after a site walk. Waterproofing, the shower pan, tile, and any plumbing move are separate lines.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Myersville, MD is an early-1980s bath on Main Street in the 21773 area.',
      'Applicants must apply for a Building Permit through the Frederick County Department of Planning & Permitting located at 30 North Market Street, Frederick, MD 21701. The Town of Myersville zoning certificate application must be submitted to the Town of Myersville between the hours of 8:00 AM and 4:00 PM, Monday through Friday at Myersville Town Hall. When the parcel is in Frederick County, questions go to the Department of Permits and Inspections, 30 N. Market St., Frederick, MD 21701, phone 301-600-2313. The City of Frederick and Mt. Airy are responsible for their own building permits. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'Every Myersville bathroom is priced on a free written estimate after a site walk. Waterproofing and slope-to-drain are in the written scope.',
    ],
  },
  'basements-myersville-md': {
    h1: 'Basement Finishing in Myersville, MD',
    metaTitle: 'Basement Finish Myersville MD | Real Elite',
    metaDescription:
      'Basement finishing in Myersville, MD. Planning ranges start at $55,000. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits basement finishing in Myersville, MD?',
        answer:
          'When the parcel is in Frederick County, questions go to the Department of Permits and Inspections, 30 N. Market St., Frederick, MD 21701, phone 301-600-2313. Zoning certificates for properties within municipalities must be applied for prior to Building Permit application at the Department of Permits and Inspections.',
      },
      {
        question: 'What is checked before a Myersville lower level is finished?',
        answer:
          'Headroom, the stair, and moisture. Approval is required for modifications, alterations or changing the usage of any building or structure. Real Elite does not take electrical work.',
      },
      {
        question: 'What does a finished basement in Myersville cost?',
        answer:
          'A finished basement can be planned from $55,000. That figure is a planning reference, not a Myersville quote and not a Real Elite price. The price for the house is a free written estimate after a site walk.',
      },
    ],
    paragraphs: [
      'Basement finishing in Myersville, MD is a lower level in an early-1980s house on Main Street. The drive from Martinsburg is 55 minutes on I-70, the closest of these new markets.',
      'When the parcel is in Frederick County, questions go to the Department of Permits and Inspections, 30 N. Market St., Frederick, MD 21701, phone 301-600-2313. Monday - Friday 8 a.m. - 4 p.m. Applicants must apply for a Building Permit through the Frederick County Department of Planning & Permitting located at 30 North Market Street, Frederick, MD 21701. The Town of Myersville zoning certificate application must be submitted to the Town of Myersville between the hours of 8:00 AM and 4:00 PM, Monday through Friday at Myersville Town Hall. Town questions go to Myersville Town Hall, 301 Main Street, P.O. Box 295, Myersville, MD 21773, phone (301) 293-4281. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'A Myersville lower level can be planned from $55,000. That figure is a planning reference, not a quote for this house. The price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'cost',
        title: 'Cost',
        paragraphs: [
          'Planning for a Myersville lower level can start at $55,000. The price for the house is a free written estimate after a site walk.',
        ],
        links: [{ href: '/service-areas/myersville-md', label: 'Myersville service area' }],
      },
      {
        id: 'permit',
        title: 'Permits',
        paragraphs: [
          'When the parcel is in Frederick County, questions go to the Department of Permits and Inspections, 30 N. Market St., Frederick, MD 21701, phone 301-600-2313. Approval is required for modifications, alterations or changing the usage of any building or structure.',
        ],
      },
    ],
  },
  'additions-mclean-va': {
    h1: 'Home Additions in McLean, VA',
    metaTitle: 'Home Addition McLean VA | Real Elite',
    metaDescription:
      'We build home additions in McLean, VA on the estate lots along Georgetown Pike. When the parcel is in Fairfax County, questions go to Land Development Services.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in McLean?',
        answer:
          'When the parcel is in Fairfax County, questions go to Land Development Services, 12055 Government Center Pkwy, Suite 324, Fairfax, VA 22035, phone 703-222-0801. Monday through Thursday from 8 a.m. to 4 p.m. and Friday from 9:15 a.m. to 4 p.m.',
      },
      {
        question: 'Does a McLean bump-out need a permit?',
        answer:
          'Includes decks, sunrooms, screen porches, front porch/stoops, bump outs, second story additions, dormers, garages, carports, etc. Apply for your residential addition/alteration building record online in PLUS under the Building tab.',
      },
      {
        question: 'What site conditions can change a McLean addition review?',
        answer: ROUND13_MCLEAN_SITE,
      },
    ],
    paragraphs: [
      'Home additions in McLean, VA start on the estate lots along Georgetown Pike, Old Dominion Drive, and Chain Bridge Road.',
      'When the parcel is in Fairfax County, questions go to Land Development Services, 12055 Government Center Pkwy, Suite 324, Fairfax, VA 22035, phone 703-222-0801. Includes decks, sunrooms, screen porches, front porch/stoops, bump outs, second story additions, dormers, garages, carports, etc. Apply for your residential addition/alteration building record online in PLUS under the Building tab. If your project includes electrical, plumbing or mechanical (often referred to as "trades") work, separate trades permits may be required. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'The price for a McLean addition on an estate lot along Georgetown Pike, Old Dominion Drive, or Chain Bridge Road is a free written estimate after a site walk.',
    ],
  },
  'decks-mclean-va': {
    h1: 'Decks in McLean, VA',
    metaTitle: 'Deck Builder McLean VA | Real Elite',
    metaDescription:
      'We frame decks in McLean, VA on the estate lots along Georgetown Pike. When the parcel is in Fairfax County, questions go to Land Development Services.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a McLean deck need a permit?',
        answer:
          'Includes decks, sunrooms, screen porches, front porch/stoops, bump outs, second story additions, dormers, garages, carports, etc. When the parcel is in Fairfax County, questions go to Land Development Services, 12055 Government Center Pkwy, Suite 324, Fairfax, VA 22035, phone 703-222-0801.',
      },
      {
        question: 'Where is a McLean deck filed?',
        answer:
          'Apply for your residential addition/alteration building record online in PLUS under the Building tab. Additional Square Footage: Breezeway, Attached Carport, Deck, Dormer, Attached Garage, Attached Shed, One-story with Basement Below, One-story on Slab, One-story with Crawl Space, Screened Porch, Second-story Over Existing Structure, Sunroom, Three-story and Above, Two-story with Basement Below, Two-story on Slab.',
      },
    ],
    paragraphs: [
      'Decks in McLean, VA are framed on the estate lots along Georgetown Pike and Chain Bridge Road, where the yard can take a full run of posts.',
      'When the parcel is in Fairfax County, questions go to Land Development Services, 12055 Government Center Pkwy, Suite 324, Fairfax, VA 22035, phone 703-222-0801. Monday through Thursday from 8 a.m. to 4 p.m. and Friday from 9:15 a.m. to 4 p.m. Includes decks, sunrooms, screen porches, front porch/stoops, bump outs, second story additions, dormers, garages, carports, etc. If your project includes electrical, plumbing or mechanical (often referred to as "trades") work, separate trades permits may be required. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'The price for a McLean deck on an estate lot along Georgetown Pike or Chain Bridge Road is a free written estimate after a site walk.',
    ],
  },
  'outdoor-living-mclean-va': {
    h1: 'Outdoor Living in McLean, VA',
    metaTitle: 'Outdoor Living McLean VA | Real Elite',
    metaDescription:
      'Outdoor living in McLean, VA means a porch or sunroom on an estate lot. When the parcel is in Fairfax County, questions go to Land Development Services.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a McLean patio need a permit?',
        answer:
          'A permit is NOT required for on-grade paver and concrete patios (including wood patios)*. *NOTE: Depending on the size and location of your project, additional approvals may be necessary. For more information, please contact one of the following: Site-related approval may be required. Please visit the Land Disturbance 101 web page, email, or call 703-222-0801, TTY 711 to find out more before you dig. Setbacks and other zoning requirements may apply. Contact Zoning at 703-222-1082, TTY 711 or by email at DPDZoningPermits@fairfaxcounty.gov, for more information. For work in the VDOT right-of-way, call 703-259-1773, TTY 711 or email novafairfaxpermits@vdot.virginia.gov. Includes decks, sunrooms, screen porches, front porch/stoops, bump outs, second story additions, dormers, garages, carports, etc.',
      },
      {
        question: 'Who permits a McLean screened porch?',
        answer:
          'When the parcel is in Fairfax County, questions go to Land Development Services, 12055 Government Center Pkwy, Suite 324, Fairfax, VA 22035, phone 703-222-0801. Additional Square Footage: Breezeway, Attached Carport, Deck, Dormer, Attached Garage, Attached Shed, One-story with Basement Below, One-story on Slab, One-story with Crawl Space, Screened Porch, Second-story Over Existing Structure, Sunroom, Three-story and Above, Two-story with Basement Below, Two-story on Slab.',
      },
    ],
    paragraphs: [
      'Outdoor living in McLean, VA is a screened porch or a sunroom on an estate lot along Old Dominion Drive, not a spare bedroom.',
      'When the parcel is in Fairfax County, questions go to Land Development Services, 12055 Government Center Pkwy, Suite 324, Fairfax, VA 22035, phone 703-222-0801. The lot is an estate lot along Old Dominion Drive. A permit is NOT required for on-grade paver and concrete patios (including wood patios)*. *NOTE: Depending on the size and location of your project, additional approvals may be necessary. For more information, please contact one of the following: Site-related approval may be required. Please visit the Land Disturbance 101 web page, email, or call 703-222-0801, TTY 711 to find out more before you dig. Setbacks and other zoning requirements may apply. Contact Zoning at 703-222-1082, TTY 711 or by email at DPDZoningPermits@fairfaxcounty.gov, for more information. For work in the VDOT right-of-way, call 703-259-1773, TTY 711 or email novafairfaxpermits@vdot.virginia.gov. Includes decks, sunrooms, screen porches, front porch/stoops, bump outs, second story additions, dormers, garages, carports, etc. If your project includes electrical, plumbing or mechanical (often referred to as "trades") work, separate trades permits may be required. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'The price for a screened porch or sunroom on a McLean estate lot along Old Dominion Drive is a free written estimate after a site walk.',
    ],
  },
  'additions-great-falls-va': {
    h1: 'Home Additions in Great Falls, VA',
    metaTitle: 'Home Addition Great Falls VA | Real Elite',
    metaDescription:
      'We build home additions in Great Falls, VA on large lots along Georgetown Pike. Questions go to Fairfax County Land Development Services at 703-222-0801.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in Great Falls?',
        answer:
          'When the parcel is in Fairfax County, questions go to Land Development Services, 12055 Government Center Pkwy, Suite 324, Fairfax, VA 22035, phone 703-222-0801. Staff from the Permit Application Center, Health Department (if on well or septic), Building Plan Review, Site Technician Review team, Fire Marshal’s Office, Wastewater and Zoning may review your package for completeness and compliance with the building code and county ordinances.',
      },
      {
        question: 'Does a Great Falls second story need a permit?',
        answer:
          'Includes decks, sunrooms, screen porches, front porch/stoops, bump outs, second story additions, dormers, garages, carports, etc. Apply for your residential addition/alteration building record online in PLUS under the Building tab.',
      },
      {
        question: 'When can a Great Falls addition be occupied?',
        answer: ROUND13_GREAT_FALLS_OCCUPANCY,
      },
    ],
    paragraphs: [
      'Home additions in Great Falls, VA start on the large lots along Georgetown Pike, Riverbend Road, and Seneca Road.',
      'When the parcel is in Fairfax County, questions go to Land Development Services, 12055 Government Center Pkwy, Suite 324, Fairfax, VA 22035, phone 703-222-0801. Monday through Thursday from 8 a.m. to 4 p.m. and Friday from 9:15 a.m. to 4 p.m. Staff from the Permit Application Center, Health Department (if on well or septic), Building Plan Review, Site Technician Review team, Fire Marshal’s Office, Wastewater and Zoning may review your package for completeness and compliance with the building code and county ordinances. If your project includes electrical, plumbing or mechanical (often referred to as "trades") work, separate trades permits may be required. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'The price for a Great Falls addition on a large lot along Georgetown Pike, Riverbend Road, or Seneca Road is a free written estimate after a site walk.',
    ],
  },
  'decks-great-falls-va': {
    h1: 'Decks in Great Falls, VA',
    metaTitle: 'Deck Builder Great Falls VA | Real Elite',
    metaDescription:
      'We build decks in Great Falls, VA on lots along Riverbend Road and Seneca Road. Questions go to Fairfax County Land Development Services at 703-222-0801.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Great Falls deck need a permit?',
        answer:
          'Includes decks, sunrooms, screen porches, front porch/stoops, bump outs, second story additions, dormers, garages, carports, etc. Apply for your residential addition/alteration building record online in PLUS under the Building tab.',
      },
      {
        question: 'Who answers deck questions for a Great Falls lot?',
        answer:
          'When the parcel is in Fairfax County, questions go to Land Development Services, 12055 Government Center Pkwy, Suite 324, Fairfax, VA 22035, phone 703-222-0801. Staff from the Permit Application Center, Health Department (if on well or septic), Building Plan Review, Site Technician Review team, Fire Marshal’s Office, Wastewater and Zoning may review your package for completeness and compliance with the building code and county ordinances.',
      },
    ],
    paragraphs: [
      'Decks in Great Falls, VA sit on the large lots along Riverbend Road and Seneca Road, where the frame has room to clear the setback.',
      'When the parcel is in Fairfax County, questions go to Land Development Services, 12055 Government Center Pkwy, Suite 324, Fairfax, VA 22035, phone 703-222-0801. Includes decks, sunrooms, screen porches, front porch/stoops, bump outs, second story additions, dormers, garages, carports, etc. Additional Square Footage: Breezeway, Attached Carport, Deck, Dormer, Attached Garage, Attached Shed, One-story with Basement Below, One-story on Slab, One-story with Crawl Space, Screened Porch, Second-story Over Existing Structure, Sunroom, Three-story and Above, Two-story with Basement Below, Two-story on Slab. If your project includes electrical, plumbing or mechanical (often referred to as "trades") work, separate trades permits may be required. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'The price for a Great Falls deck on a large lot along Riverbend Road or Seneca Road is a free written estimate after a site walk.',
    ],
  },
  'outdoor-living-great-falls-va': {
    h1: 'Outdoor Living in Great Falls, VA',
    metaTitle: 'Outdoor Living Great Falls VA | Real Elite',
    metaDescription:
      'Outdoor living in Great Falls, VA means a screened porch or sunroom on a large lot. Questions go to Fairfax County Land Development Services at 703-222-0801.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Is a Great Falls screened porch the same record as a patio?',
        answer:
          'A permit is NOT required for on-grade paver and concrete patios (including wood patios)*. *NOTE: Depending on the size and location of your project, additional approvals may be necessary. For more information, please contact one of the following: Site-related approval may be required. Please visit the Land Disturbance 101 web page, email, or call 703-222-0801, TTY 711 to find out more before you dig. Setbacks and other zoning requirements may apply. Contact Zoning at 703-222-1082, TTY 711 or by email at DPDZoningPermits@fairfaxcounty.gov, for more information. For work in the VDOT right-of-way, call 703-259-1773, TTY 711 or email novafairfaxpermits@vdot.virginia.gov. Includes decks, sunrooms, screen porches, front porch/stoops, bump outs, second story additions, dormers, garages, carports, etc. Additional Square Footage: Breezeway, Attached Carport, Deck, Dormer, Attached Garage, Attached Shed, One-story with Basement Below, One-story on Slab, One-story with Crawl Space, Screened Porch, Second-story Over Existing Structure, Sunroom, Three-story and Above, Two-story with Basement Below, Two-story on Slab.',
      },
      {
        question: 'Who permits outdoor living on a Great Falls parcel?',
        answer:
          'When the parcel is in Fairfax County, questions go to Land Development Services, 12055 Government Center Pkwy, Suite 324, Fairfax, VA 22035, phone 703-222-0801. Staff from the Permit Application Center, Health Department (if on well or septic), Building Plan Review, Site Technician Review team, Fire Marshal’s Office, Wastewater and Zoning may review your package for completeness and compliance with the building code and county ordinances.',
      },
    ],
    paragraphs: [
      'Outdoor living in Great Falls, VA is a screened porch or a sunroom on a large lot along Georgetown Pike, west of the McLean estates.',
      'When the parcel is in Fairfax County, questions go to Land Development Services, 12055 Government Center Pkwy, Suite 324, Fairfax, VA 22035, phone 703-222-0801. The lot is a large lot along Georgetown Pike, west of the McLean estates. Staff from the Permit Application Center, Health Department (if on well or septic), Building Plan Review, Site Technician Review team, Fire Marshal’s Office, Wastewater and Zoning may review your package for completeness and compliance with the building code and county ordinances. A permit is NOT required for on-grade paver and concrete patios (including wood patios)*. *NOTE: Depending on the size and location of your project, additional approvals may be necessary. For more information, please contact one of the following: Site-related approval may be required. Please visit the Land Disturbance 101 web page, email, or call 703-222-0801, TTY 711 to find out more before you dig. Setbacks and other zoning requirements may apply. Contact Zoning at 703-222-1082, TTY 711 or by email at DPDZoningPermits@fairfaxcounty.gov, for more information. For work in the VDOT right-of-way, call 703-259-1773, TTY 711 or email novafairfaxpermits@vdot.virginia.gov. Includes decks, sunrooms, screen porches, front porch/stoops, bump outs, second story additions, dormers, garages, carports, etc. If your project includes electrical, plumbing or mechanical (often referred to as "trades") work, separate trades permits may be required. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'The price for a screened porch or sunroom on a Great Falls lot along Georgetown Pike is a free written estimate after a site walk.',
    ],
  },
  'additions-potomac-md': {
    h1: 'Home Additions in Potomac, MD',
    metaTitle: 'Home Addition Potomac MD | Real Elite',
    metaDescription:
      'We build home additions in Potomac, MD on wooded lots along River Road and Falls Road. The County does not enforce covenants and deed restrictions.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in Potomac?',
        answer:
          'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. A permit is required if you extend the area, height or overall footprint of an existing one- or two-family dwelling or their existing accessory structures.',
      },
      {
        question: 'Do Potomac covenants replace the county permit?',
        answer:
          'The County does not enforce covenants and deed restrictions. You may also need a permit or other permission if you live in a Montgomery County municipality that requires it.',
      },
    ],
    paragraphs: [
      'Home additions in Potomac, MD start on the wooded lots along River Road and Falls Road, where a wing has room beside the existing house.',
      'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. Office hours are 7:30 a.m.- 4 p.m. Monday-Friday, and no appointment is necessary. A permit is required if you extend the area, height or overall footprint of an existing one- or two-family dwelling or their existing accessory structures. Properties with an individual well and septic system will have additional requirements. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'The price for a Potomac addition on a wooded lot along River Road or Falls Road is a free written estimate after a site walk.',
    ],
  },
  'decks-potomac-md': {
    h1: 'Decks in Potomac, MD',
    metaTitle: 'Deck Builder Potomac MD | Real Elite',
    metaDescription:
      'Decks in Potomac, MD. A building permit is required for all decks regardless of the height above grade. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Potomac deck need a permit at any height?',
        answer:
          'A building permit is required for all decks regardless of the height above grade. Inspections shall be requested at least 24 hours prior to the inspection date.',
      },
      {
        question: 'Can Potomac deck details include a screened porch?',
        answer:
          'Montgomery County Residential Deck Details may be used in lieu of construction plans for single-span, single-level decks. Decks built from the Montgomery County Residential Deck Details for single-span, single-level decks cannot be constructed with roofs, screened porches, hot tubs, or other additional loads.',
      },
    ],
    paragraphs: [
      'Decks in Potomac, MD are built on the wooded lots along Falls Road and Glen Road, where the grade often drops away from the first floor.',
      'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. A building permit is required for all decks regardless of the height above grade. Properties with an individual well and septic system will have additional requirements. The County does not enforce covenants and deed restrictions. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'The price for a Potomac deck on a wooded lot along Falls Road or Glen Road, where the grade often drops away from the first floor, is a free written estimate after a site walk.',
    ],
  },
  'outdoor-living-potomac-md': {
    h1: 'Outdoor Living in Potomac, MD',
    metaTitle: 'Outdoor Living Potomac MD | Real Elite',
    metaDescription:
      'Outdoor living in Potomac, MD means a porch or patio on a wooded lot. A building permit is required for all decks regardless of the height above grade.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Potomac patio need a permit?',
        answer:
          'If you are installing, painting, repairing, or replacing the following on your home or property you most likely will not need a permit: Patios. A building permit is required for all decks regardless of the height above grade.',
      },
      {
        question: 'Who permits a Potomac screened porch?',
        answer:
          'A permit is required if you extend the area, height or overall footprint of an existing one- or two-family dwelling or their existing accessory structures. Decks built from the Montgomery County Residential Deck Details for single-span, single-level decks cannot be constructed with roofs, screened porches, hot tubs, or other additional loads. When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton.',
      },
    ],
    paragraphs: [
      'Outdoor living in Potomac, MD is a screened porch or a patio on a wooded lot along River Road, not a finished bedroom.',
      'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. If you are installing, painting, repairing, or replacing the following on your home or property you most likely will not need a permit: Patios. A permit is required if you extend the area, height or overall footprint of an existing one- or two-family dwelling or their existing accessory structures. You may also need a permit or other permission if you live in a Montgomery County municipality that requires it. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'The price for a screened porch or patio on a wooded Potomac lot along River Road is a free written estimate after a site walk.',
      ROUND13_POTOMAC_DRAINAGE,
    ],
  },
  'additions-bethesda-md': {
    h1: 'Home Additions in Bethesda, MD',
    metaTitle: 'Home Addition Bethesda MD | Real Elite',
    metaDescription:
      'We build home additions in Bethesda, MD on 20816 lots along Bradley Boulevard and in Kenwood. The County does not enforce covenants and deed restrictions.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in Bethesda?',
        answer:
          'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. Office hours are 7:30 a.m.- 4 p.m. Monday-Friday, and no appointment is necessary.',
      },
      {
        question: 'What inspection timing does a Bethesda addition follow?',
        answer:
          'Inspections shall be requested at least 24 hours prior to the date the inspection is needed. A permit is required if you extend the area, height or overall footprint of an existing one- or two-family dwelling or their existing accessory structures.',
      },
    ],
    paragraphs: [
      'Home additions in Bethesda, MD start on the lots in 20816 along Bradley Boulevard and in Kenwood, and on the 20817 side toward the boulevard.',
      'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. A permit is required if you extend the area, height or overall footprint of an existing one- or two-family dwelling or their existing accessory structures. The County does not enforce covenants and deed restrictions. You may also need a permit or other permission if you live in a Montgomery County municipality that requires it. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'The price for a Bethesda addition on a 20816 lot along Bradley Boulevard or in Kenwood is a free written estimate after a site walk.',
    ],
  },
  'decks-bethesda-md': {
    h1: 'Decks in Bethesda, MD',
    metaTitle: 'Deck Builder Bethesda MD | Real Elite',
    metaDescription:
      'Decks in Bethesda, MD. A building permit is required for all decks regardless of the height above grade. Free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Bethesda deck need a permit at any height?',
        answer:
          'A building permit is required for all decks regardless of the height above grade.',
      },
      {
        question: 'Which deck plans can skip a custom drawing in Bethesda?',
        answer:
          'Montgomery County Residential Deck Details may be used in lieu of construction plans for single-span, single-level decks. Decks built from the Montgomery County Residential Deck Details for single-span, single-level decks cannot be constructed with roofs, screened porches, hot tubs, or other additional loads.',
      },
    ],
    paragraphs: [
      'Decks in Bethesda, MD are framed behind the houses in Kenwood and along Bradley Boulevard, where the yard is tighter than a Potomac lot.',
      'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. A building permit is required for all decks regardless of the height above grade. The County does not enforce covenants and deed restrictions. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'The price for a Bethesda deck behind a Kenwood or Bradley Boulevard house, on a tighter yard than a Potomac lot, is a free written estimate after a site walk.',
    ],
  },
  'outdoor-living-bethesda-md': {
    h1: 'Outdoor Living in Bethesda, MD',
    metaTitle: 'Outdoor Living Bethesda MD | Real Elite',
    metaDescription:
      'Outdoor living in Bethesda, MD means a porch or patio in Kenwood. A building permit is required for all decks regardless of the height above grade.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Bethesda patio need a permit?',
        answer:
          'If you are installing, painting, repairing, or replacing the following on your home or property you most likely will not need a permit: Patios. A building permit is required for all decks regardless of the height above grade.',
      },
      {
        question: 'Who permits a Bethesda screened porch?',
        answer:
          'A permit is required if you extend the area, height or overall footprint of an existing one- or two-family dwelling or their existing accessory structures. When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton.',
      },
    ],
    paragraphs: [
      'Outdoor living in Bethesda, MD is a screened porch or a patio behind a Kenwood or Bradley Boulevard house, on a lot tighter than Potomac.',
      'When the parcel is in Montgomery County, call MC 311 (240-777-0311) or visit the Montgomery County Department of Permitting Services (DPS) customer service lobby at 2425 Reedie Drive, 7th Floor, in Wheaton. If you are installing, painting, repairing, or replacing the following on your home or property you most likely will not need a permit: Patios. Decks built from the Montgomery County Residential Deck Details for single-span, single-level decks cannot be constructed with roofs, screened porches, hot tubs, or other additional loads. You may also need a permit or other permission if you live in a Montgomery County municipality that requires it. Real Elite does not take electrical work. We confirm the steps for this house before work starts.',
      'The price for a screened porch or patio behind a Kenwood or Bradley Boulevard house in Bethesda is a free written estimate after a site walk.',
      ROUND13_BETHESDA_PORCH_SIGN,
    ],
  },
  // ROUND13_SERVICES_START
  'additions-vienna-va': {
    h1: 'Home Additions in Vienna, VA',
    metaTitle: 'Home Addition Vienna VA | Real Elite',
    metaDescription:
      'Home additions in Vienna, VA. We measure the house and the yard, then price the job with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in Vienna?',
        answer:
          'When the parcel is inside the Town of Vienna, town questions go to Town Hall. Fairfax County is the building official for the Town of Vienna and completes its review before the permit is issued. Real Elite handles the paperwork for this Vienna addition.',
      },
      {
        question: 'How do the town and county reviews fit together for a Vienna addition?',
        answer:
          'Vienna and Clifton projects need a separate approval from the town itself. When the county permit is required, the county packet is submitted before the town packet. That town approval is added to the county PLUS record through the Digital Plan Room under a Town of Vienna Approval name.',
      },
    ],
    paragraphs: [
      'A Vienna addition starts with the footprint of the house we measure and the yard that can hold it.',
      'Town planning and zoning accepts the town review, and with public works and parks and recreation it checks site plans and the county building application against Vienna zoning chapter 18 and the other town rules that apply. The town zoning and subdivision code in that review was updated effective January 1, 2024. The residential addition or alteration record is started online in PLUS, under the Building tab. County permit questions for this addition go to Land Development Services. Real Elite leaves electrical work to an electrician. We walk this house before the addition drawings are finished.',
      'The price for this Vienna addition is a free written estimate after a site walk.',
    ],
  },
  'decks-vienna-va': {
    h1: 'Decks in Vienna, VA',
    metaTitle: 'Deck Builder Vienna VA | Real Elite',
    metaDescription:
      'Decks in Vienna, VA. The yard, the stair, and the ledger are measured before we price the build with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Vienna deck need a town approval as well as the county record?',
        answer:
          'For a deck on a parcel inside the Town of Vienna, Town Hall answers the town questions. If the deck needs a Fairfax County permit, send that county set in before the Town of Vienna set.',
      },
      {
        question: 'How is a Vienna deck categorized on the county record?',
        answer:
          'On the county addition or alteration record, a deck is one of the added-square-footage types, grouped with sunrooms and screened porches. Separate trade permits may be required for this Vienna deck. Real Elite handles that deck paperwork.',
      },
    ],
    paragraphs: [
      'A Vienna deck is framed to the ledger, the stair, and the yard behind the house we measure.',
      'County questions for this deck go to Land Development Services. Wiring on this deck is outside our scope. The framing for this deck is confirmed on the house before lumber is ordered.',
      'Pricing for this Vienna deck waits on a free written estimate after a site walk.',
    ],
  },
  'outdoor-living-vienna-va': {
    h1: 'Outdoor Living in Vienna, VA',
    metaTitle: 'Outdoor Living Vienna VA | Real Elite',
    metaDescription:
      'Outdoor living in Vienna, VA. A screened porch or a patio is priced from the yard we measure, on a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Vienna patio need a county building permit?',
        answer:
          'An on-grade patio in Fairfax County does not need a county building permit, but the size and the location can still need another approval.',
      },
      {
        question: 'Who reviews a Vienna screened porch?',
        answer:
          'A porch on a parcel inside the Town of Vienna starts with town questions at Town Hall. A screened porch is in the same county addition-and-alteration group as a deck or a sunroom. When a screened porch needs a Fairfax County permit, the county materials go in before the Town of Vienna review.',
      },
    ],
    paragraphs: [
      'Vienna outdoor living here means a screened porch or a patio on the yard we measure.',
      'Town planning and zoning, with public works and parks and recreation, reviews the county building application for a porch against Vienna zoning chapter 18 and the other town rules that apply. We do not run electrical circuits on these Vienna projects. The porch and patio scope for this house is settled before any work starts.',
      'A Vienna porch or patio is priced with a free written estimate after a site walk.',
    ],
  },
  'additions-chevy-chase-md': {
    h1: 'Home Additions in Chevy Chase, MD',
    metaTitle: 'Home Addition Chevy Chase MD | Real Elite',
    metaDescription:
      'Home additions in Chevy Chase, MD. The house is measured first, and the price is a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in Chevy Chase?',
        answer:
          'On a Montgomery County parcel in Chevy Chase, permit questions go to the county permitting office in Wheaton. Extending the area, height, or footprint of a one-family or two-family house, or of an accessory structure, needs a permit.',
      },
      {
        question: 'Which Chevy Chase filing order applies when the town and the county both have a say?',
        answer:
          "Several municipalities require their own building permit in addition to the county permit. Montgomery County puts a county permit before city approval for the Town of Chevy Chase, Chevy Chase Section 3, Chevy Chase Section 5, the Village of Martin's Additions, and Chevy Chase Village. City approval before the county application is a second listing that names Chevy Chase Village. The Town of Chevy Chase keeps its own municipal permit contact.",
      },
    ],
    paragraphs: [
      'A Chevy Chase addition is priced from the house we measure, room by room.',
      'Electrical work is not part of what this crew does. The steps for this addition are confirmed on the house before we start.',
      'This Chevy Chase addition is priced with a free written estimate after a site walk.',
    ],
  },
  'decks-chevy-chase-md': {
    h1: 'Decks in Chevy Chase, MD',
    metaTitle: 'Deck Builder Chevy Chase MD | Real Elite',
    metaDescription:
      'Decks in Chevy Chase, MD. Height and span are set on the yard we measure, then priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Chevy Chase deck need a permit at any height?',
        answer:
          'Every deck needs a building permit, at any height above grade. A lot on its own well and septic has extra requirements for that deck. Ask for the inspection at least 24 hours before the inspection date.',
      },
      {
        question: 'Can the county deck details include a screened porch?',
        answer:
          'A single-span, single-level deck may rely on the published county deck details instead of a custom plan set. A deck built from those details cannot add a roof, a screened porch, a hot tub, or another extra load.',
      },
    ],
    paragraphs: [
      'A Chevy Chase deck takes its height and span from the yard behind the house we measure.',
      'For a deck on a Montgomery County parcel, start with the county permitting office in Wheaton. Deed restrictions and covenants are outside county enforcement. The Village of North Chevy Chase is listed for both county and city approval. Friendship Heights is listed for a county permit only. An electrician handles any wiring on this deck. We check this deck on the house before lumber is ordered.',
      'The Chevy Chase deck price is a free written estimate after a site walk.',
    ],
  },
  'outdoor-living-chevy-chase-md': {
    h1: 'Outdoor Living in Chevy Chase, MD',
    metaTitle: 'Outdoor Living Chevy Chase MD | Real Elite',
    metaDescription:
      'Outdoor living in Chevy Chase, MD. A patio or a screened porch is priced from the measured yard, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Chevy Chase patio need a permit?',
        answer:
          'A patio that is only being installed, repainted, repaired, or replaced most likely will not need a county permit. A screened porch that extends the house footprint needs a permit.',
      },
      {
        question: 'Do town rules sit outside the county patio list?',
        answer:
          'A municipality in the county can still require its own permission. Municipality rules and homeowner-association rules sit outside the county permit guidance. Questions about a municipality or special taxing district go to that place directly. Chevy Chase Village keeps its own municipal permit contact.',
      },
    ],
    paragraphs: [
      'Chevy Chase outdoor living on these pages is a patio or a screened porch on the measured yard.',
      'Patio and porch questions for a Montgomery County parcel start at the county permitting office in Wheaton. Lighting and outlets on this porch stay with an electrician. The porch and patio scope for this Chevy Chase house is settled before work starts.',
      'A Chevy Chase patio or porch is priced on a free written estimate after a site walk.',
    ],
  },
  'additions-arlington-va': {
    h1: 'Home Additions in Arlington, VA',
    metaTitle: 'Home Addition Arlington VA | Real Elite',
    metaDescription:
      'Home additions in Arlington, VA. We draw the work from the house we measure and price it with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in Arlington?',
        answer:
          'On an Arlington County parcel, the residential building permit goes in online through Permit Arlington. Building permit questions for this addition are handled through that same Permit Arlington process.',
      },
      {
        question: 'How long is the published Arlington addition review?',
        answer:
          'The published review for a residential addition route, called RADD, is about 10 business days. An addition over 500 square feet on an existing single-family house needs mechanical plans. Real Elite handles the plans paperwork for this Arlington addition.',
      },
    ],
    paragraphs: [
      'An Arlington addition is drawn from the house we measure, not from a stock plan.',
      'The public counter for Permit Arlington is staffed Monday through Thursday, with a short day each third Wednesday. Electrical code compliance on that permit is checked in the field. Electrical plans are not part of the plan review for that application. We do not install electrical systems on this addition. We lock the steps for this house before the addition drawings are final.',
      'This Arlington addition is priced through a free written estimate after a site walk.',
    ],
  },
  'decks-arlington-va': {
    h1: 'Decks in Arlington, VA',
    metaTitle: 'Deck Builder Arlington VA | Real Elite',
    metaDescription:
      'Decks in Arlington, VA. The layout is set to the house we measure, and the price is a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'What plat does an Arlington deck application need?',
        answer:
          'The plat has to be scaled, show the structures and the public easements, and show the deck to scale with the setbacks. A deck taller than four feet needs elevation drawings of each side and a lot-coverage figure, either on the plans or on the worksheet for that zoning district.',
      },
      {
        question: 'Will a store deck plan pass Arlington review?',
        answer:
          'Home-center deck drawings are generally not accepted for the county permit application. Setbacks are the zoning rules for where a structure can sit on the lot. Zoning questions on fences and decks are a county zoning contact, separate from the building permit counter.',
      },
    ],
    paragraphs: [
      'An Arlington deck layout is set on the yard we measure, including the stair and the ledger.',
      'A deck on an Arlington County parcel is applied for online through Permit Arlington. Deck lighting that needs wiring belongs to an electrician. The steps for this deck are walked on the house before layout starts.',
      'The Arlington deck number is a free written estimate after a site walk.',
    ],
  },
  'outdoor-living-arlington-va': {
    h1: 'Outdoor Living in Arlington, VA',
    metaTitle: 'Outdoor Living Arlington VA | Real Elite',
    metaDescription:
      'Outdoor living in Arlington, VA. A screened porch on the house we measure is priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Is an Arlington screened porch filed as an addition?',
        answer:
          'Exterior work, including a deck change or a window well for egress, is treated as an addition. A screened porch changes the exterior, so it follows that addition path.',
      },
      {
        question: 'Who answers setback questions for an Arlington porch?',
        answer:
          'Where a porch can sit on the lot is a setback under the zoning ordinance. Porch permit questions use the county building permit process.',
      },
    ],
    paragraphs: [
      'Arlington outdoor living here is a screened porch on the house we measure.',
      'A screened porch on an Arlington County parcel is submitted online through Permit Arlington. Store-bought deck plans are generally not accepted with the county application. Power for this porch stays with an electrician. We settle the porch steps for this house before work starts.',
      'An Arlington screened porch is priced on a free written estimate after a site walk.',
    ],
  },
  'additions-falls-church-va': {
    h1: 'Home Additions in Falls Church, VA',
    metaTitle: 'Home Addition Falls Church VA | Real Elite',
    metaDescription:
      'Home additions in Falls Church, VA. We size the work to the house we measure and price it with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in the City of Falls Church?',
        answer:
          'When the parcel is inside the City of Falls Church, the city permit counter takes the application. The city permit counter stays shut to the public for the final Wednesday each month.',
      },
      {
        question: 'Does a wall change in the city need a permit?',
        answer:
          'Structural framing on this Falls Church addition needs a city permit. Any wall change needs a permit, whether or not the wall is load bearing. Gas work needs a permit too, including a stove or fireplace insert replacement.',
      },
    ],
    paragraphs: [
      'A Falls Church addition is sized to the house we measure and the way that house is built.',
      'Addition drawings should separate what is already there, what is being changed, and what is new. The city estimates major residential review, including a new house or a major addition, at three to four weeks, and it says that timing is an estimate rather than a guaranteed response. A parcel in Fairfax County, rather than inside the city, uses Land Development Services for the building permit. Electrical and gas fittings stay off our scope for this addition. The steps for this addition are walked on the house before we start.',
      'This Falls Church addition is priced with a free written estimate after a site walk.',
    ],
  },
  'decks-falls-church-va': {
    h1: 'Decks in Falls Church, VA',
    metaTitle: 'Deck Builder Falls Church VA | Real Elite',
    metaDescription:
      'Decks in Falls Church, VA. Ledger and footing locations are set on site, and the price is a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'What drawings does a Falls Church deck need?',
        answer:
          'Deck drawings need joist and beam sizes, footing and post layout, ledger connections, and how the guard posts attach. The deck location goes on a survey plat drawn to scale.',
      },
      {
        question: 'Does the city accept a deck design guide in place of plans?',
        answer:
          'The city does not accept the design guide in place of plans. Some townhouses need a site-plan amendment through the planning department before the building permit for a deck can be approved.',
      },
    ],
    paragraphs: [
      'A Falls Church deck is framed from the ledger and the footing locations we find on site.',
      'For a deck on a parcel inside the City of Falls Church, use the city permit counter. Simple residential review, including a deck or a kitchen or basement remodel, is estimated at two weeks. If this deck sits on a Fairfax County parcel, take the county building questions to Land Development Services. We leave the deck wiring to an electrician. We confirm this deck on the house itself before framing starts.',
      'The Falls Church deck price comes from a free written estimate after a site walk.',
    ],
  },
  'outdoor-living-falls-church-va': {
    h1: 'Outdoor Living in Falls Church, VA',
    metaTitle: 'Outdoor Living Falls Church VA | Real Elite',
    metaDescription:
      'Outdoor living in Falls Church, VA. A screened porch or a patio on the measured yard is priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Falls Church screened porch need a city permit?',
        answer:
          'A screened porch that includes structural framing needs a city permit in Falls Church. A porch on a parcel inside the City of Falls Church is handled at the city permit counter.',
      },
      {
        question: 'Does a patio on a county parcel use the city counter?',
        answer:
          'For a parcel in Fairfax County, an on-grade patio skips the county building permit, though size and place can still call for a separate approval. County questions for that patio parcel go to Land Development Services.',
      },
    ],
    paragraphs: [
      'Falls Church outdoor living here is a screened porch or a patio on the yard we measure.',
      'Electrical and gas fittings are not our trade on this porch. The porch and patio steps are walked on this house before work starts.',
      'A Falls Church porch or patio is priced on a free written estimate after a site walk.',
    ],
  },

  // ROUND14_SERVICES_START
  'additions-clarksville-md': {
    h1: 'Home Additions in Clarksville, MD',
    metaTitle: 'Home Addition Clarksville MD | Real Elite',
    metaDescription:
      'Home additions in Clarksville, MD. The side yard and the existing foundation are measured first, then priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in Clarksville?',
        answer:
          'A Clarksville addition on a Howard County parcel is filed with the Department of Inspections, Licenses and Permits. Homeowners of a one-family or two-family house may act as their own general contractor for a Clarksville alteration or addition when they own the house and it is their primary residence.',
      },
      {
        question: 'How is a Clarksville addition priced?',
        answer:
          'We price this Clarksville addition with a free written estimate after a site walk. Wiring stays with an electrician.',
      },
    ],
    paragraphs: [
      'A Clarksville addition starts from the side yard and the foundation already under the house.',
      'Drawings for this addition are walked on the house before they are treated as final. Circuit work on this Clarksville addition stays with an electrician.',
      'The Clarksville addition price is a free written estimate after a site walk.',
    ],
  },
  'decks-clarksville-md': {
    h1: 'Decks in Clarksville, MD',
    metaTitle: 'Deck Builder Clarksville MD | Real Elite',
    metaDescription:
      'Decks in Clarksville, MD. Footing size and the ledger are set on the yard we measure, then priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Clarksville deck need a permit?',
        answer:
          'On a Howard County parcel in Clarksville, only a deck smaller than 25 square feet skips footings and a permit, so a deck of any larger size needs a permit. Footings for that Clarksville deck have to be at least 18 inches across, or 16 by 16 inches, and at least 30 inches deep.',
      },
      {
        question: 'How is a Clarksville deck priced?',
        answer:
          'This Clarksville deck is priced with a free written estimate after a site walk. An electrician handles any lighting that needs wiring.',
      },
    ],
    paragraphs: [
      'A Clarksville deck is framed from the ledger and the footing spots we mark on the yard.',
      'We check the house wall before lumber for this deck is ordered.',
      'Pricing for this Clarksville deck waits on a free written estimate after a site walk.',
    ],
  },
  'outdoor-living-clarksville-md': {
    h1: 'Outdoor Living in Clarksville, MD',
    metaTitle: 'Outdoor Living Clarksville MD | Real Elite',
    metaDescription:
      'Outdoor living in Clarksville, MD. A porch or a patio on the measured yard is priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which code covers a Clarksville porch?',
        answer:
          'Howard County adopted a September 7, 2025 code bill that covers the 2024 International Residential Code, and a porch on a Clarksville parcel is reviewed under that adoption. That department reviews construction documents before it issues the permit.',
      },
      {
        question: 'Does replacing Clarksville deck boards need a permit?',
        answer:
          'Replacing only the deck boards on a Clarksville porch or deck, and leaving the structure underneath, is ordinary repair and does not need a Howard County permit.',
      },
    ],
    paragraphs: [
      'Clarksville outdoor living here is a porch or a patio on the yard we measure.',
      'Outlet and light circuits on this Clarksville porch stay with an electrician. We settle those porch steps on the house before any material is ordered.',
      'A Clarksville porch or patio is priced with a free written estimate after a site walk.',
    ],
  },
  'additions-ellicott-city-md': {
    h1: 'Home Additions in Ellicott City, MD',
    metaTitle: 'Home Addition Ellicott City MD | Real Elite',
    metaDescription:
      'Home additions in Ellicott City, MD. We size the room to the house we measure and price it with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in Ellicott City?',
        answer:
          'An Ellicott City addition on a Howard County parcel is taken in by the Department of Inspections, Licenses and Permits at the Courthouse Drive counter in Ellicott City. Private well and septic on an Ellicott City addition need Health Department approval before that county permit moves ahead.',
      },
      {
        question: 'How is an Ellicott City addition priced?',
        answer:
          'We price this Ellicott City addition with a free written estimate after a site walk. Electrical work on the addition stays with an electrician.',
      },
    ],
    paragraphs: [
      'An Ellicott City addition is sized to the house we measure, including the way the floors already land.',
      'The room sequence for this Ellicott City house is settled before the addition drawings are final.',
      'This Ellicott City addition is priced through a free written estimate after a site walk.',
    ],
  },
  'decks-ellicott-city-md': {
    h1: 'Decks in Ellicott City, MD',
    metaTitle: 'Deck Builder Ellicott City MD | Real Elite',
    metaDescription:
      'Decks in Ellicott City, MD. Frost depth and the ledger are confirmed on site, then priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: "What should I bring to an Ellicott City deck site visit?",
        answer: "Bring any drawings for the existing Ellicott City deck and identify whether you want boards replaced or a different frame, stair, or layout. Howard County describes a board-only replacement that leaves the structural undercarriage as ordinary repair."
      },
      {
        question: 'How deep is frost protection for an Ellicott City deck?',
        answer:
          'An Ellicott City deck on a Howard County parcel, when it is attached to the house, needs frost protection thirty inches into the ground, and Howard County allows more than one footing method for that depth.',
      },
      {
        question: 'Can Ellicott City deck boards be replaced without a permit?',
        answer:
          'Swapping Ellicott City deck boards for the same boards or for plastic wood, without touching the frame, is ordinary repair. Howard County does not require a permit for that board-only swap on an Ellicott City deck.',
      },
    ],
    paragraphs: [
      'An Ellicott City deck layout follows the stair, the ledger, and the yard we measure.',
      'Deck lighting that needs a circuit belongs to an electrician. The Ellicott City ledger and stair are checked on the house before framing starts.',
      'The Ellicott City deck number comes from a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: "ellicott-deck-scope",
        title: "Separate deck repairs from a new Ellicott City layout",
        paragraphs: [
          "We measure the ledger connection, stairs, and yard before writing the Ellicott City deck scope. Keep a board replacement and a framing change as separate decisions when reviewing the county permit guide."
        ],
        links: [
          {
            href: "/permit-guides/howard-county-md",
            label: "Howard County deck permits and repair exemptions"
          },
          {
            href: "/services/outdoor-living/ellicott-city-md",
            label: "Ellicott City outdoor living options"
          },
          {
            href: "/service-areas/ellicott-city-md",
            label: "Ellicott City remodeling service area"
          }
        ]
      }
    ],
  },
  'outdoor-living-ellicott-city-md': {
    h1: 'Outdoor Living in Ellicott City, MD',
    metaTitle: 'Outdoor Living Ellicott City MD | Real Elite',
    metaDescription:
      'Outdoor living in Ellicott City, MD. A porch or patio on the yard we measure is priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Do new Ellicott City guardrails need a permit?',
        answer:
          'Replacing handrails or guardrails on an Ellicott City deck or porch needs a permit, because the county treats them as a structural element.',
      },
      {
        question: 'Where does an Ellicott City porch application go?',
        answer:
          'Ellicott City porch questions on a Howard County parcel go to the Department of Inspections, Licenses and Permits. That department reviews construction documents and inspects the work for code compliance.',
      },
    ],
    paragraphs: [
      'Ellicott City outdoor living here is a screened porch or a patio on the yard we measure.',
      'We settle the porch scope for this house before any work starts. Circuits on the porch are an electrician job.',
      'An Ellicott City porch or patio is priced on a free written estimate after a site walk.',
    ],
  },
  'additions-north-potomac-md': {
    h1: 'Home Additions in North Potomac, MD',
    metaTitle: 'Home Addition North Potomac MD | Real Elite',
    metaDescription:
      'Home additions in North Potomac, MD. The house is measured room by room, and the price is a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in North Potomac?',
        answer:
          'On a Montgomery County parcel in North Potomac, the permitting lobby is in Wheaton. Extending the footprint of a one-family or two-family house in North Potomac needs a Montgomery County addition permit.',
      },
      {
        question: 'How long can North Potomac addition review take?',
        answer:
          'For a North Potomac addition that is not on the faster track, the county says regular review may take up to 17 calendar days. Real Elite handles the plans paperwork for this addition.',
      },
    ],
    paragraphs: [
      'A North Potomac addition is drawn from the rooms we measure, not from a stock footprint.',
      'Electrical work is outside what this crew does. The sequence for this addition is confirmed on the house before we start.',
      'The North Potomac addition figure is a free written estimate after a site walk.',
    ],
  },
  'decks-north-potomac-md': {
    h1: 'Decks in North Potomac, MD',
    metaTitle: 'Deck Builder North Potomac MD | Real Elite',
    metaDescription:
      'Decks in North Potomac, MD. Height and span come from the yard we measure, then the price is a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a North Potomac deck on footings need a permit?',
        answer:
          'A North Potomac deck on a Montgomery County parcel that sits on footings needs a building permit no matter the height above the ground.',
      },
      {
        question: 'Can a North Potomac deck use the fast track?',
        answer:
          'An eligible North Potomac deck application can move on the residential fast track, which the county says can finish in as little as a few hours.',
      },
    ],
    paragraphs: [
      'A North Potomac deck takes its height and span from the yard behind the house we measure.',
      'An electrician handles wiring on this deck. We look at the ledger on the house before lumber is ordered.',
      'A North Potomac deck is priced by a free written estimate after a site walk.',
    ],
  },
  'outdoor-living-north-potomac-md': {
    h1: 'Outdoor Living in North Potomac, MD',
    metaTitle: 'Outdoor Living North Potomac MD | Real Elite',
    metaDescription:
      'Outdoor living in North Potomac, MD. A screened porch on the measured yard is priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Can a North Potomac screened porch use the deck details?',
        answer:
          'A North Potomac screened porch on a county parcel cannot use the county single-span deck details in place of its own plans.',
      },
      {
        question: 'Where does the North Potomac porch sign go?',
        answer:
          'The yellow permit sign for that North Potomac porch has to go up within three business days and stay posted for 30 days, within 5 feet of the front property line.',
      },
    ],
    paragraphs: [
      'North Potomac outdoor living on these builds is a screened porch or a patio on the measured yard.',
      'Porch lighting on this North Potomac job stays with an electrician. We settle that porch scope on the house before work starts.',
      'North Potomac outdoor work is priced with a free written estimate after a site walk.',
    ],
  },
  'additions-warrenton-va': {
    h1: 'Home Additions in Warrenton, VA',
    metaTitle: 'Home Addition Warrenton VA | Real Elite',
    metaDescription:
      'Home additions in Warrenton, VA. We measure the house and the lot, then price the work with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition inside the Town of Warrenton?',
        answer:
          'When the parcel is inside the Town of Warrenton, the town Community Development department takes the building permit, and online filing is open for that town permit.',
      },
      {
        question: 'Who permits a Warrenton addition on county land?',
        answer:
          'A Warrenton addition on county land, outside the town, is handled by Fauquier County Building, Permitting, and Inspections, which states that the Town of Warrenton has its own jurisdiction.',
      },
    ],
    paragraphs: [
      'A Warrenton addition follows the lot we measure and the foundation already under the house.',
      'Gas fittings and electrical stay off our scope for this addition. We walk the addition steps on the house before drawings are treated as final.',
      'This Warrenton addition is priced on a free written estimate after a site walk.',
    ],
  },
  'decks-warrenton-va': {
    h1: 'Decks in Warrenton, VA',
    metaTitle: 'Deck Builder Warrenton VA | Real Elite',
    metaDescription:
      'Decks in Warrenton, VA. The ledger and the stair are set on site, and the price is a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Where is a county-land Warrenton deck filed?',
        answer:
          'A deck on a Fauquier County parcel outside the Town of Warrenton can be applied for on the county land development portal, which lists deck permits among its online applications.',
      },
      {
        question: 'Where is a deck inside the Town of Warrenton filed?',
        answer:
          'Inside the Town of Warrenton, the deck uses the town jurisdiction, which the county names separately from the county building work.',
      },
    ],
    paragraphs: [
      'A Warrenton deck is framed from the ledger and the footing locations we find on site.',
      'Any wired lighting on this Warrenton deck stays with an electrician. Layout is checked on the house before framing starts.',
      'The Warrenton deck price is a free written estimate after a site walk.',
    ],
  },
  'outdoor-living-warrenton-va': {
    h1: 'Outdoor Living in Warrenton, VA',
    metaTitle: 'Outdoor Living Warrenton VA | Real Elite',
    metaDescription:
      'Outdoor living in Warrenton, VA. A porch or a patio measured on the lot is priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who takes a porch inside the Town of Warrenton?',
        answer:
          'A screened porch inside the Town of Warrenton is submitted to the town Community Development department, which issues the town permits.',
      },
      {
        question: 'Who takes a porch on Fauquier County land near Warrenton?',
        answer:
          'County questions for a porch on a Fauquier parcel outside the town go to Building, Permitting, and Inspections. That division reviews building plans for projects in the county.',
      },
    ],
    paragraphs: [
      'Warrenton outdoor living here is a screened porch or a patio on the yard we measure.',
      'Gas fittings and porch circuits on this Warrenton job stay with the licensed trades. We walk the porch and patio steps on the house before work starts.',
      'A Warrenton porch or patio is priced through a free written estimate after a site walk.',
    ],
  },
  'additions-purcellville-va': {
    h1: 'Home Additions in Purcellville, VA',
    metaTitle: 'Home Addition Purcellville VA | Real Elite',
    metaDescription:
      'Home additions in Purcellville, VA. The house and the lot are measured first, and the price is a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who issues the building permit for a Purcellville addition?',
        answer:
          'Loudoun County issues every building permit for a parcel inside the Town of Purcellville, and the town zoning permit has to come first. The town lists a home addition as work that needs both the Purcellville zoning permit and the Loudoun County building permit.',
      },
      {
        question: 'What plat does the Purcellville addition zoning set need?',
        answer:
          'The town zoning set for a Purcellville addition should show the work on a plat and the distance to the property lines.',
      },
    ],
    paragraphs: [
      'A Purcellville addition is tied to the house we measure, on a lot that may be tight along the older streets.',
      'We do not run electrical on this addition. The addition steps are walked on the house before the drawings are final.',
      'The Purcellville addition price is a free written estimate after a site walk.',
    ],
  },
  'decks-purcellville-va': {
    h1: 'Decks in Purcellville, VA',
    metaTitle: 'Deck Builder Purcellville VA | Real Elite',
    metaDescription:
      'Decks in Purcellville, VA. The yard and the ledger are measured before we price the build with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Purcellville deck need both a town permit and a county permit?',
        answer:
          'The town lists a deck on a parcel inside the town as work that needs both a Purcellville zoning permit and a Loudoun County building permit. The published town zoning fee for a Purcellville deck is $75.',
      },
      {
        question: 'What should the Purcellville deck plat show?',
        answer:
          'A plat for this Purcellville deck should show the proposed change and the distance to the property lines when it goes to the town.',
      },
    ],
    paragraphs: [
      'A Purcellville deck is set to the ledger, the stair, and the yard behind the house we measure.',
      'Wiring for this Purcellville deck stays with an electrician. Framing is confirmed on the house before lumber is ordered.',
      'This Purcellville deck is priced with a free written estimate after a site walk.',
    ],
  },

  // ROUND17_SERVICES_START
  // Cabin John, Garrett Park, West Friendship, and Alexandria exterior pages.
  // Alexandria outdoor living is not in this round.
  'additions-cabin-john-md': {
    h1: 'Home Additions in Cabin John, MD',
    metaTitle: 'Cabin John MD Home Addition | Real Elite',
    metaDescription:
      'Home additions in Cabin John, MD. County DPS reviews the MacArthur Boulevard footprint, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in Cabin John?',
        answer:
          'A Cabin John addition on a Montgomery County parcel is filed with the Department of Permitting Services. Cabin John is absent from the municipalities that keep a separate building counter, so there is no town permit step in front of the county.',
      },
      {
        question: 'Who handles wiring and plumbing on a Cabin John addition?',
        answer:
          'Licensed electricians, plumbers, and HVAC contractors do that work. Real Elite coordinates them and does not install electrical, plumbing, or mechanical systems on the addition.',
      },
    ],
    paragraphs: [
      'A Cabin John addition is planned against the narrow lots along MacArthur Boulevard, where the house already sits close to the road and the C&O Canal.',
      'The Census Bureau American Community Survey 2024 five-year estimates for the Cabin John census place show a median owner-occupied value of $1,312,900 and a median year built of 1977. Confirm the parcel is in Montgomery County before drawings are treated as final. Department of Permitting Services is the building office for that parcel.',
      'Wiring, supply piping, and mechanical equipment on this Cabin John addition stay with licensed trades Real Elite schedules. Real Elite does not install those systems. The Cabin John addition price is a free written estimate after a site walk of the MacArthur Boulevard house.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'County permit',
        paragraphs: [
          'Because Cabin John is not an incorporated city, the addition application does not start at a town hall. Montgomery County Department of Permitting Services takes the building permit for the parcel.',
        ],
        links: [
          { href: '/service-areas/cabin-john-md', label: 'Cabin John service area' },
          { href: '/services/decks/cabin-john-md', label: 'Cabin John decks' },
          { href: '/services/outdoor-living/cabin-john-md', label: 'Cabin John outdoor living' },
        ],
      },
    ],
  },
  'decks-cabin-john-md': {
    h1: 'Decks in Cabin John, MD',
    metaTitle: 'Cabin John MD Deck Builder | Real Elite',
    metaDescription:
      'Decks in Cabin John, MD. The county building office covers this unincorporated community, priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Where is a Cabin John deck permit filed?',
        answer:
          'On a Montgomery County parcel in Cabin John, the building permit goes to the Department of Permitting Services. The community is not one of the municipalities with its own building permit.',
      },
      {
        question: 'Does Real Elite wire a Cabin John deck?',
        answer:
          'No. If the deck design includes a light or an outlet, an electrician pulls that trade permit. Real Elite coordinates the electrician and does not do the electrical work.',
      },
    ],
    paragraphs: [
      'A Cabin John deck has to fit a yard squeezed between MacArthur Boulevard and the canal, often with a short run from the back door to the grade.',
      'Owner-occupied housing in the Cabin John census place is 831 units, 95.1 percent of occupied homes, in the American Community Survey 2024 five-year estimates. The parcel is checked before a filing office is chosen. Montgomery County Department of Permitting Services is the office when the land is in the county and outside any municipality that runs its own counter.',
      'Ledger height and stair location are marked on the house before lumber is ordered. Pricing for this Cabin John deck waits on a free written estimate after a site walk along the canal-side lot.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Deck filing',
        paragraphs: [
          'Cabin John deck paperwork is a county building permit, not a municipal building permit. Confirm the parcel sits in Montgomery County before the set is prepared.',
        ],
        links: [
          { href: '/service-areas/cabin-john-md', label: 'Cabin John service area' },
          { href: '/services/additions/cabin-john-md', label: 'Cabin John additions' },
        ],
      },
    ],
  },
  'outdoor-living-cabin-john-md': {
    h1: 'Outdoor Living in Cabin John, MD',
    metaTitle: 'Cabin John MD Outdoor Living | Real Elite',
    metaDescription:
      'Outdoor living in Cabin John, MD. A MacArthur Boulevard porch is filed with county DPS, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who reviews a Cabin John screened porch?',
        answer:
          'Montgomery County Department of Permitting Services reviews a porch that changes the house on a Cabin John parcel. Cabin John does not keep a separate municipal building office.',
      },
      {
        question: 'Who installs porch utilities in Cabin John?',
        answer:
          'A circuit, a moved hose bib, or a heater is coordinated with the licensed trade that holds that permit. Real Elite does not perform electrical, plumbing, or HVAC work on the porch.',
      },
    ],
    paragraphs: [
      'Outdoor living in Cabin John means a porch or a patio on a tight MacArthur Boulevard lot, not a wide Potomac acreage plan.',
      'The margin of error on the Cabin John census-place median owner-occupied value is $171,340 in the American Community Survey 2024 five-year estimates, beside a median of $1,312,900. That figure describes the census place, not one house. The building office for the parcel is Montgomery County Department of Permitting Services.',
      'Porch scope is settled on the house before materials are ordered. A Cabin John porch or patio is priced with a free written estimate after a site walk of the yard beside MacArthur Boulevard.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Porch filing',
        paragraphs: [
          'A Cabin John porch application follows the county parcel. No town building department sits between the house and Montgomery County Department of Permitting Services.',
        ],
        links: [
          { href: '/service-areas/cabin-john-md', label: 'Cabin John service area' },
          { href: '/services/decks/cabin-john-md', label: 'Cabin John decks' },
        ],
      },
    ],
  },
  'additions-garrett-park-md': {
    h1: 'Home Additions in Garrett Park, MD',
    metaTitle: 'Garrett Park MD Home Addition | Real Elite',
    metaDescription:
      'Home additions in Garrett Park, MD. The town building permit comes before the county permit, priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'What order do Garrett Park addition permits follow?',
        answer:
          'File the Town of Garrett Park building permit before the Montgomery County building permit. When the house is in the Garrett Park historic district, the county Historic Area Work Permit comes first. A county permit is still required for an alteration to a structure and for demolition.',
      },
      {
        question: 'How long does the town say a Garrett Park addition filing takes?',
        answer:
          'The town says to plan on several weeks, and it says incomplete or incorrect submittals extend that processing time. That is the town note, not a Real Elite promise. Electrical, plumbing, and heating work is arranged with licensed trades. Real Elite does not perform that work.',
      },
    ],
    paragraphs: [
      'A Garrett Park addition has to fit a late-19th-century house on the town grid near the MARC station, where Kenilworth Avenue and Waverly Avenue still read as a village.',
      'Garrett Park town, in the American Community Survey 2024 five-year estimates, has a median owner-occupied value of $1,005,700 and a median year built of 1952. The parcel decides the historic-district step. Town building permit first, then the Montgomery County building permit, and the county Historic Area Work Permit ahead of both when the house is in the historic district.',
      'Room layout is walked on the house before the addition drawings are treated as final. This Garrett Park addition is priced through a free written estimate after a site walk of the village house.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Town then county',
        paragraphs: [
          'Garrett Park is an incorporated town. An addition is one of the project types the town names with decks and porches. The town application is not a substitute for the Montgomery County building permit.',
        ],
        links: [
          { href: '/service-areas/garrett-park-md', label: 'Garrett Park service area' },
          { href: '/services/decks/garrett-park-md', label: 'Garrett Park decks' },
          { href: '/services/outdoor-living/garrett-park-md', label: 'Garrett Park outdoor living' },
        ],
      },
    ],
  },
  'decks-garrett-park-md': {
    h1: 'Decks in Garrett Park, MD',
    metaTitle: 'Garrett Park MD Deck Builder | Real Elite',
    metaDescription:
      'Decks in Garrett Park, MD. Town permit first, then the county, with a historic-district step when it applies, and a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Garrett Park deck need both a town permit and a county permit?',
        answer:
          'Yes. The town building permit is applied for before the Montgomery County building permit, and a deck is named in that town guidance. A house in the Garrett Park historic district also needs the county Historic Area Work Permit first.',
      },
      {
        question: 'Is the town processing note a build schedule?',
        answer:
          'No. The town says applicants should allow several weeks, and that inadequate or incorrect information can stretch the timeline. Deck outlets, when the design includes them, are an electrician permit. Real Elite coordinates that trade and does not wire the deck.',
      },
    ],
    paragraphs: [
      'A Garrett Park deck is framed behind a small-lot town house, and the town permit guidance names decks along with additions and porches.',
      'The Garrett Park town estimate in the 2024 five-year American Community Survey counts 313 owner-occupied units and an owner share of 96.6 percent. Confirm whether the parcel is inside the historic district before the packet order is set. Historic-district houses start with the county Historic Area Work Permit, then the town building permit, then Montgomery County.',
      'The ledger and the stair are checked on the house before lumber is ordered. The Garrett Park deck figure comes from a free written estimate after a site walk on the town lot.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Deck permits',
        paragraphs: [
          'A Garrett Park deck does not skip the town filing just because Montgomery County also reviews it. The two permits are sequential, with the town application ahead of the county building permit.',
        ],
        links: [
          { href: '/service-areas/garrett-park-md', label: 'Garrett Park service area' },
          { href: '/services/additions/garrett-park-md', label: 'Garrett Park additions' },
        ],
      },
    ],
  },
  'outdoor-living-garrett-park-md': {
    h1: 'Outdoor Living in Garrett Park, MD',
    metaTitle: 'Garrett Park MD Outdoor Living | Real Elite',
    metaDescription:
      'Outdoor living in Garrett Park, MD. Porches follow the town permit, then the county permit, priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a porch in Garrett Park?',
        answer:
          'The town names porches with additions and decks. Apply for the Town of Garrett Park building permit before the Montgomery County building permit. A historic-district house needs the county Historic Area Work Permit before those building permits.',
      },
      {
        question: 'What does the town say about processing time?',
        answer:
          'Plan on several weeks, in the town guidance, and expect a longer wait if the submitted information is inadequate or incorrect. Porch lighting, plumbing, or a heater is handed to the licensed trade for that permit. Real Elite does not do electrical, plumbing, or HVAC work.',
      },
    ],
    paragraphs: [
      'Outdoor living in Garrett Park is usually a porch on an older town house, and the town groups porches with additions and decks when it describes work that needs permits.',
      'The margin of error on Garrett Park town median owner-occupied value is $59,270 in the American Community Survey 2024 five-year estimates. The parcel is read for the historic district before any porch filing. County Historic Area Work Permit first when that district applies, town building permit next, Montgomery County building permit after the town application.',
      'We settle the porch opening on the house before any material is ordered. A Garrett Park porch is priced on a free written estimate after a site walk beside the older town houses.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Porch permits',
        paragraphs: [
          'A Garrett Park porch still needs the Montgomery County permit when the work alters the structure. The town filing comes before that county building permit.',
        ],
        links: [
          { href: '/service-areas/garrett-park-md', label: 'Garrett Park service area' },
          { href: '/services/decks/garrett-park-md', label: 'Garrett Park decks' },
        ],
      },
    ],
  },
  'additions-west-friendship-md': {
    h1: 'Home Additions in West Friendship, MD',
    metaTitle: 'West Friendship MD Home Addition | Real Elite',
    metaDescription:
      'Home additions in West Friendship, MD. Howard County DILP reviews an unincorporated parcel, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in West Friendship?',
        answer:
          'Howard County Department of Inspections, Licenses and Permits takes the building application. West Friendship is not an incorporated city, so there is no city building counter for this parcel.',
      },
      {
        question: 'Are trade permits part of a West Friendship addition?',
        answer:
          'Electrical, plumbing, and mechanical work can need their own permits. Real Elite coordinates those licensed trades and does not perform the electrical, plumbing, or HVAC work.',
      },
    ],
    paragraphs: [
      'A West Friendship addition starts on a rural Howard County lot in the 21794 mailing area, west of the more suburban county and outside any incorporated city.',
      'West Friendship is not a census place. The American Community Survey 2024 five-year estimates for ZIP Code Tabulation Area 21794 show a median owner-occupied value of $999,400 and a median year built of 1994. That is a ZIP-tabulation figure, not a town median. The parcel is confirmed in Howard County, and Department of Inspections, Licenses and Permits is the building office.',
      'Foundation and side-yard room are measured before the addition footprint is locked. The West Friendship addition number is a free written estimate after a site walk of the rural Howard County lot.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Howard County filing',
        paragraphs: [
          'A West Friendship addition is a Howard County Department of Inspections, Licenses and Permits application. Do not treat the 21794 median as a town statistic.',
        ],
        links: [
          { href: '/service-areas/west-friendship-md', label: 'West Friendship service area' },
          { href: '/services/decks/west-friendship-md', label: 'West Friendship decks' },
          { href: '/services/outdoor-living/west-friendship-md', label: 'West Friendship outdoor living' },
        ],
      },
    ],
  },
  'decks-west-friendship-md': {
    h1: 'Decks in West Friendship, MD',
    metaTitle: 'West Friendship MD Deck Builder | Real Elite',
    metaDescription:
      'Decks in West Friendship, MD. Howard County DILP is the building office for this unincorporated area, priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Where is a West Friendship deck permit filed?',
        answer:
          'With Howard County Department of Inspections, Licenses and Permits, after the parcel is confirmed in Howard County. West Friendship has no incorporated-city building department.',
      },
      {
        question: 'Who wires a West Friendship deck?',
        answer:
          'An electrician Real Elite schedules, when the deck adds lighting or a circuit. Real Elite builds the deck and does not do the electrical work.',
      },
    ],
    paragraphs: [
      'A West Friendship deck is set on a detached-house lot along MD 32, in a community that is not an incorporated city.',
      'ZIP Code Tabulation Area 21794, the geography used for West Friendship, has 657 owner-occupied units and a 99.5 percent owner share in the American Community Survey 2024 five-year estimates. Those counts are not a town census. Deck footing spots are marked on the lot, and the building permit goes to Howard County Department of Inspections, Licenses and Permits.',
      'The ledger is checked on the house wall before lumber for this deck is ordered. A West Friendship deck is priced by a free written estimate after a site walk along the MD 32 corridor.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Deck office',
        paragraphs: [
          'Use the Howard County inspections department for a West Friendship deck. The mailing name does not create a separate city permit.',
        ],
        links: [
          { href: '/service-areas/west-friendship-md', label: 'West Friendship service area' },
          { href: '/services/additions/west-friendship-md', label: 'West Friendship additions' },
        ],
      },
    ],
  },
  'outdoor-living-west-friendship-md': {
    h1: 'Outdoor Living in West Friendship, MD',
    metaTitle: 'West Friendship MD Outdoor Living | Real Elite',
    metaDescription:
      'Outdoor living in West Friendship, MD. A porch on a Howard County parcel is filed with DILP, priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who reviews a West Friendship porch?',
        answer:
          'Howard County Department of Inspections, Licenses and Permits, once the parcel is confirmed in Howard County. West Friendship is unincorporated, so the county department is the building office.',
      },
      {
        question: 'Who handles porch utilities in West Friendship?',
        answer:
          'Mechanical, plumbing, and electrical scopes are licensed-trade work. Real Elite lines up those contractors and does not self-perform electrical, plumbing, or HVAC.',
      },
    ],
    paragraphs: [
      'Outdoor living in West Friendship is a porch or a patio on a semi-rural Howard County lot, and the mailing name is not an incorporated city.',
      'The margin of error on the ZIP Code Tabulation Area 21794 median owner-occupied value is $72,411 in the American Community Survey 2024 five-year estimates. Do not read that ZIP figure as a West Friendship town median. Porch drawings wait until the parcel is confirmed with Howard County Department of Inspections, Licenses and Permits.',
      'The porch connection to the existing roof is settled before materials are ordered. The West Friendship porch or patio price is a free written estimate after a site walk of that Howard County parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Porch office',
        paragraphs: [
          'A West Friendship porch permit is a Howard County Department of Inspections, Licenses and Permits filing. Keep every West Friendship census number labeled as ZIP Code Tabulation Area 21794, not a town median.',
        ],
        links: [
          { href: '/service-areas/west-friendship-md', label: 'West Friendship service area' },
          { href: '/services/decks/west-friendship-md', label: 'West Friendship decks' },
        ],
      },
    ],
  },
  'additions-alexandria-va': {
    h1: 'Home Additions in Alexandria, VA',
    metaTitle: 'Alexandria VA Home Addition | Real Elite',
    metaDescription:
      'Home additions in Alexandria, VA. City Permit Center or Fairfax County, depending on the parcel, priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: ['fairfax-county-fast-track-basement-review'],
    faqs: [
      {
        question: 'Who permits a home addition in Alexandria?',
        answer:
          'Inside the City of Alexandria, the Department of Code Administration Permit Center takes the application in APEX. A Fairfax County parcel with an Alexandria postal address goes to Fairfax County Land Development Services instead. Confirm the parcel.',
      },
      {
        question: 'Which Alexandria ZIPs are entirely in the city?',
        answer:
          'The city tax guide for new residents puts 22301, 22305, 22313, and 22314 entirely in the city. ZIPs 22302, 22304, 22311, and 22312 are shared with Fairfax County. The ZIP does not replace a parcel check. Electrical, plumbing, and mechanical work can need separate trade permits, which Real Elite coordinates and does not perform.',
      },
    ],
    paragraphs: [
      'An Alexandria addition starts only after the parcel is confirmed, because an Alexandria street address can sit inside the independent city or in Fairfax County.',
      'The City of Alexandria, in the American Community Survey 2024 five-year estimates, has 32,065 owner-occupied units and a median year built of 1974. Code Administration includes the Permit Center, property-maintenance inspections, new-construction inspections, plan review, and administrative services. City applications are filed in APEX. A county parcel uses Fairfax County Land Development Services.',
      'The connection between the new room and the existing house is measured before drawings are finished. This Alexandria addition is priced with a free written estimate after a site walk once the parcel city or county is confirmed.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Confirm the parcel',
        paragraphs: [
          'Do not choose the Alexandria Permit Center from the mailing address alone. Fairfax County Land Development Services is the building office when the parcel is in the county.',
        ],
        links: [
          { href: '/service-areas/alexandria-va', label: 'Alexandria service area' },
          { href: '/services/decks/alexandria-va', label: 'Alexandria decks' },
          {
            href: '/blog/fairfax-county-fast-track-basement-review',
            label: 'Fairfax County Fast Track review',
          },
        ],
      },
    ],
  },
  'decks-alexandria-va': {
    h1: 'Decks in Alexandria, VA',
    metaTitle: 'Alexandria VA Deck Builder | Real Elite',
    metaDescription:
      'Decks in Alexandria, VA. The parcel picks the city Permit Center or Fairfax County Land Development Services, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: ['fairfax-county-fast-track-basement-review'],
    faqs: [
      {
        question: 'Does an Alexandria mailing address mean the city permits the deck?',
        answer:
          'Not always. Some Alexandria postal addresses are in Fairfax County. The city Permit Center, inside Department of Code Administration and filed in APEX, applies only when the parcel is inside the city. Fairfax County Land Development Services applies when the parcel is in the county.',
      },
      {
        question: 'How do the shared Alexandria ZIPs affect a deck filing?',
        answer:
          'ZIPs 22302, 22304, 22311, and 22312 are shared with Fairfax County, while 22301, 22305, 22313, and 22314 are entirely in the city. Confirm the parcel either way. A deck light or a new circuit is an electrician job. Real Elite coordinates that licensed trade and does not self-perform electrical, plumbing, or mechanical work.',
      },
    ],
    paragraphs: [
      'An Alexandria deck follows the parcel, not the mailing name: the independent city and Fairfax County do not share one building counter.',
      'Alexandria citywide owner-occupied median value is $735,100 in the American Community Survey 2024 five-year estimates, and the owner share is 42.1 percent. Those city figures do not tell you which office holds the parcel. City decks go through the Permit Center in APEX. County decks go through Fairfax County Land Development Services.',
      'Door height and grade are measured before the platform and stair are drawn. An Alexandria deck is priced with a free written estimate after a site walk of the house and its parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'City or county',
        paragraphs: [
          'Read the parcel before a deck set is sent. An Alexandria street address in Fairfax County is a Land Development Services application, not an APEX city filing.',
        ],
        links: [
          { href: '/service-areas/alexandria-va', label: 'Alexandria service area' },
          { href: '/services/additions/alexandria-va', label: 'Alexandria additions' },
          {
            href: '/blog/fairfax-county-fast-track-basement-review',
            label: 'Fairfax County Fast Track review',
          },
        ],
      },
    ],
  },
  // Round 18: Alexandria outdoor living, Glenwood, Ashton, Olney, and Reston additions.
  'outdoor-living-alexandria-va': {
    h1: 'Outdoor Living in Alexandria, VA',
    metaTitle: 'Alexandria VA Outdoor Living | Real Elite',
    metaDescription:
      'Outdoor living in Alexandria, VA. The parcel picks the city Permit Center or Fairfax County, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: ['fairfax-county-fast-track-basement-review'],
    faqs: [
      {
        question: 'Who permits a porch or a fence in Alexandria?',
        answer:
          'Inside the city, Department of Code Administration Permit Center takes the filing in APEX. A Fairfax County parcel with an Alexandria postal address goes to Fairfax County Land Development Services. The city residential examples name decks, porches, and stoops, and they name fences taller than 6 feet. That fence line is a building-permit example, not a Board of Architectural Review rule, and it is not every fence.',
      },
      {
        question: 'When does the Board of Architectural Review apply to exterior work?',
        answer:
          'The city has two local historic districts, the Old and Historic Alexandria District and the Parker-Gray District. Local boundaries are not the National Register boundaries, and the Historic Preservation department does not regulate National Register districts. New construction, and an exterior change to a structure inside a local district that can be seen from a public right-of-way, needs a Certificate of Appropriateness from the Board or from Preservation staff. Buildings City Council has designated as One Hundred-Year-Old Buildings are also under the Board, including buildings outside those two districts. Work that stays inside the building does not need Board approval.',
      },
    ],
    paragraphs: [
      'An Alexandria porch, patio, or pergola follows the parcel, because a street address can sit in the independent city or in Fairfax County.',
      'The City of Alexandria housing figures in the American Community Survey 2024 five-year estimates are citywide, not a ZIP median, with a median year built of 1974 and an owner-occupied share of 42.1 percent. The city tax guide still says some Alexandria postal addresses are in Fairfax County. ZIPs 22301, 22305, 22313, and 22314 sit entirely in the city. ZIPs 22302, 22304, 22311, and 22312 are shared with Fairfax County, and ZIP 22206 is shared with Arlington County.',
      'Accessory structures on the city permit list name sheds, garages, and playhouses greater than 200 square feet. That size line is not a porch rule. Porches are a separate item on the same list. This Alexandria outdoor project is priced with a free written estimate after a site walk once the parcel is confirmed.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Historic review is not the building clock',
        paragraphs: [
          'Demolition, or covering more than 25 square feet of exterior material, needs a Permit to Demolish even when the work cannot be seen from the street. The city spells that covering capsulation. Historic staff approval, once the required documents are in, normally finishes in under five business days. Zoning review can stretch that span. It is historic staff approval, not the building-permit clock. The Permit Center says a support team can answer an inquiry within 24 hours or one business day. That reply time is not a plan-review duration.',
          'Do not treat the whole city as a historic district, and do not treat every porch, patio, pergola, or fence as Board work. A patio and a pergola are not named in the Certificate of Appropriateness sentence. Fence, gate, and wall chapters published for the two local districts are design guidance for district projects, not a citywide fence permit.',
        ],
        links: [
          { href: '/service-areas/alexandria-va', label: 'Alexandria service area' },
          { href: '/services/additions/alexandria-va', label: 'Alexandria additions' },
          { href: '/services/decks/alexandria-va', label: 'Alexandria decks' },
          {
            href: '/blog/fairfax-county-fast-track-basement-review',
            label: 'Fairfax County Fast Track review',
          },
        ],
      },
    ],
  },
  'additions-glenwood-md': {
    h1: 'Home Additions in Glenwood, MD',
    metaTitle: 'Glenwood MD Home Addition | Real Elite',
    metaDescription:
      'Home additions in Glenwood, MD. Howard County DILP reviews a confirmed county parcel, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in Glenwood?',
        answer:
          'Confirm the parcel is in Howard County first. The building office for that parcel is the Department of Inspections, Licenses and Permits. Every residential building permit for a Glenwood addition has to be sent electronically. The addition packet is the Residential Miscellaneous and Addition checklist, and applications go through the Citizen\'s Access Portal.',
      },
      {
        question: 'What drawings does the Glenwood addition checklist ask for?',
        answer:
          'The additions block asks for a site-specific plot plan to scale with dimensions and elevations, plus construction drawings: floor plans, elevations from all four sides, wall bracing, and a detailed cross-section showing the size of materials. Plans must meet the currently adopted energy code. The checklist address is 3430 Court House Drive, Ellicott City. Mechanical, electrical, and plumbing reviews are coordinated trades. Real Elite schedules those licensed contractors and does not install electrical, plumbing, or HVAC.',
      },
    ],
    paragraphs: [
      'A Glenwood addition is drawn only after the parcel is confirmed in Howard County, because the mailing name does not choose the building office.',
      'Glenwood is not a census place. The American Community Survey 2024 five-year estimates for ZIP Code Tabulation Area 21738 show a median owner-occupied value of $914,300 and a median year built of 1992. That ZIP-tabulation figure is not a town median.',
      'The Plan Review Division describes technical review of building, life safety, mechanical, electrical, plumbing, fire protection, and accessibility codes before a building permit is issued. The Plan Review Division does not publish an average residential review time. Council Bill 24-2025, effective September 7, 2025, is described as covering the 2024 International Residential Code along with the building, mechanical, energy, and swimming-pool codes. That adoption note is not a claim that a particular Glenwood detail changed. The Glenwood addition price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Howard County addition filing',
        paragraphs: [
          'Use Howard County Department of Inspections, Licenses and Permits for a Glenwood addition once the parcel is in the county. Keep the housing figures labeled as ZIP Code Tabulation Area 21738.',
        ],
        links: [
          { href: '/service-areas/glenwood-md', label: 'Glenwood service area' },
          { href: '/services/decks/glenwood-md', label: 'Glenwood decks' },
          { href: '/services/outdoor-living/glenwood-md', label: 'Glenwood outdoor living' },
        ],
      },
    ],
  },
  'decks-glenwood-md': {
    h1: 'Decks in Glenwood, MD',
    metaTitle: 'Glenwood MD Deck Builder | Real Elite',
    metaDescription:
      'Decks in Glenwood, MD. Howard County DILP covers decks once the parcel is confirmed, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which Glenwood decks need a Howard County permit?',
        answer:
          'The county deck answer treats a deck under 25 square feet as the only size that skips both footings and a permit. Every other deck needs a permit. Where a footing is required, that answer sets a minimum of 18 inches in diameter, or 16 by 16 inches, and a depth of at least 30 inches.',
      },
      {
        question: 'Does replacing Glenwood deck boards need a permit?',
        answer:
          'Replacing deck boards only, and not the structural undercarriage, is ordinary repair and does not need a permit. Replacing handrails or guardrails does need a permit, because the county calls those a structural element. A light on this Glenwood deck is an electrician\'s permit. Real Elite lines up that electrician and does not wire the deck.',
      },
    ],
    paragraphs: [
      'A Glenwood deck is filed with Howard County after the parcel is confirmed, on a detached-house lot rather than a village street.',
      'ZIP Code Tabulation Area 21738, the geography used for Glenwood housing counts, has 1,101 owner-occupied units and a 98.2 percent owner share in the American Community Survey 2024 five-year estimates. Those counts are not a Glenwood town median.',
      'The footing inspection checks that footings are at least 30 inches below finished grade. The framing inspection checks that materials are pressure treated or otherwise weatherproof. A deck that exceeds the issued guidelines needs prior approval from the Plan Review Division. The final inspection checks guardrails, handrails, stairs, landings, flashings, attachments, and spacing. A Glenwood deck is priced with a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Deck inspection and plans',
        paragraphs: [
          'The owner does not have to be home for the Glenwood deck inspection. A locked yard should be left open, pets restrained away from the deck, and the permit posted. Construction plans are required for decks of every size, regardless of height. Screened porches are a different filing.',
        ],
        links: [
          { href: '/service-areas/glenwood-md', label: 'Glenwood service area' },
          { href: '/services/additions/glenwood-md', label: 'Glenwood additions' },
          { href: '/services/outdoor-living/glenwood-md', label: 'Glenwood outdoor living' },
        ],
      },
    ],
  },
  'outdoor-living-glenwood-md': {
    h1: 'Outdoor Living in Glenwood, MD',
    metaTitle: 'Glenwood MD Outdoor Living | Real Elite',
    metaDescription:
      'Outdoor living in Glenwood, MD. Porches, pergolas, and sheds go to Howard County DILP, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'When does a Glenwood shed or pavilion need construction plans?',
        answer:
          'Construction plans are required for an accessory structure of 200 square feet or more. The county memo names pavilions, gazebos, pergolas, and sheds. A plot plan with dimensions to the property lines remains required. A shed needs a building permit when it is greater than 200 square feet, and a shed larger than 400 square feet needs a frost footing at least 30 inches below grade.',
      },
      {
        question: 'Does every Glenwood fence need a building permit?',
        answer:
          'No. The residential handout limits the fence block to a fence over 7 feet or a fence around a swimming pool. Porch utilities, when the design includes them, stay with the licensed trade. Real Elite coordinates electrical, plumbing, and HVAC and does not perform that work.',
      },
    ],
    paragraphs: [
      'Outdoor living in Glenwood means a porch, pavilion, gazebo, pergola, or shed on a Howard County parcel, not a deck.',
      'The margin of error on the ZIP Code Tabulation Area 21738 median owner-occupied value is $83,991 in the American Community Survey 2024 five-year estimates. That ZIP-tabulation figure is not a Glenwood town median, and Glenwood is not a census place.',
      'Porches have their own block on the residential online handout, separate from decks: screened porch, open covered porch, porch type, and porch foundation. The sample work line is a screened porch with a landing and steps. This Glenwood porch or pavilion is priced with a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Porch, shed, and grading forms',
        paragraphs: [
          'The county forms page links a grading-permit checklist and a standard erosion and sediment control plan for a Glenwood patio that needs grading review. No square-foot trigger for that patio grading permit is stated with those forms. Confirm the parcel is in Howard County before the Department of Inspections, Licenses and Permits packet is prepared.',
        ],
        links: [
          { href: '/service-areas/glenwood-md', label: 'Glenwood service area' },
          { href: '/services/additions/glenwood-md', label: 'Glenwood additions' },
          { href: '/services/decks/glenwood-md', label: 'Glenwood decks' },
        ],
      },
    ],
  },
  'additions-ashton-md': {
    h1: 'Home Additions in Ashton, MD',
    metaTitle: 'Ashton MD Home Addition | Real Elite',
    metaDescription:
      'Home additions in Ashton, MD. Montgomery County DPS reviews the parcel, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: ['montgomery-county-residential-fast-track-review'],
    faqs: [
      {
        question: 'Who permits a home addition in Ashton?',
        answer:
          'Ashton is not on Montgomery County\'s municipalities list, so the addition does not start at a Rockville, Gaithersburg, Takoma Park, Garrett Park, Kensington, Brookeville, Laytonsville, or Barnesville counter. Montgomery County Department of Permitting Services is the building office. General permit questions go to 240-777-0311. An Ashton addition is outside the residential fast-track list.',
      },
      {
        question: 'When does an Ashton addition need a drainage plan?',
        answer:
          'A drainage plan is required before a permit when an addition increases the building footprint by more than 400 square feet, on a residential lot under 15,000 square feet, and a stormwater management plan has not already been approved. Measure outside wall to outside wall. Electrical, plumbing, and HVAC on the addition are licensed trades Real Elite coordinates and does not self-perform.',
      },
    ],
    paragraphs: [
      'An Ashton addition is planned for the Ashton-Sandy Spring community along MD 108, and the parcel stays with Montgomery County rather than a town hall.',
      'Ashton-Sandy Spring is a census designated place, census place 2402762, and not an incorporated town. The American Community Survey 2024 five-year estimates for that place show a median owner-occupied value of $809,200 and a median year built of 1986.',
      'When the work does not conform to the 2021 International Residential Code, or it is attached to a townhouse, or it is unusual or complex, the county requires construction drawings signed and sealed by an architect or professional engineer, with the seal, signature, date, and certification statement. The Ashton addition price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Addition drawing set',
        paragraphs: [
          'The architectural set for an Ashton addition includes existing and proposed floor plans, the use of each space, means of egress, floor-by-floor square footage of added and altered space, and locations of smoke and carbon monoxide alarms. The fast-track clock for eligible small projects is a separate guide, and an addition is not on that list.',
        ],
        links: [
          { href: '/service-areas/ashton-md', label: 'Ashton service area' },
          { href: '/services/decks/ashton-md', label: 'Ashton decks' },
          { href: '/services/outdoor-living/ashton-md', label: 'Ashton outdoor living' },
          {
            href: '/blog/montgomery-county-residential-fast-track-review',
            label: 'Montgomery fast-track review',
          },
        ],
      },
    ],
  },
  'decks-ashton-md': {
    h1: 'Decks in Ashton, MD',
    metaTitle: 'Ashton MD Deck Builder | Real Elite',
    metaDescription:
      'Decks in Ashton, MD. Montgomery County DPS takes the deck permit, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: ['montgomery-county-residential-fast-track-review'],
    faqs: [
      {
        question: 'Can an Ashton deck use the county deck details instead of custom plans?',
        answer:
          'The county Residential Deck Details may replace construction plans for a single-span, single-level deck. That shortcut cannot be used when the deck is built with a roof, a screened porch, a hot tub, or another added load. A building permit is required for every deck, whatever the height above grade.',
      },
      {
        question: 'Which Ashton decks can use the fast track?',
        answer:
          'Single-level decks are on the eligible list. A property served by a private well or a private septic system is not eligible. A two-level deck is not eligible. If the house is in a common-ownership community, the association\'s own process is a separate contact and is not the county permit. Deck wiring is coordinated with an electrician. Real Elite does not do the electrical work.',
      },
    ],
    paragraphs: [
      'An Ashton deck is a Montgomery County Department of Permitting Services filing, because the Ashton parcel is not inside a municipality with its own building counter.',
      'The Ashton-Sandy Spring census designated place, census place 2402762, has 1,825 owner-occupied units and a 94.0 percent owner share in the American Community Survey 2024 five-year estimates. Those Ashton figures describe the census designated place, not an incorporated town.',
      'The site plan shows the deck on the house location plat or house location survey, with distances from the deck to the lot lines and the height from grade to the top of the deck. Sheets are no smaller than 11 by 17 inches, and the minimum scale is 1/4 inch equals 1 foot. If a county easement is on the lot, construction may not encroach into the ground or the air space of that easement. An Ashton deck is priced with a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Ashton deck footings',
        paragraphs: [
          'Footing details on the Montgomery deck sheet set a minimum depth of 30 inches, require the footings to bear on solid soil, and print a minimum soil bearing capacity of 1,500 psf. That sheet is not the Howard County deck exception for a deck under 25 square feet.',
        ],
        links: [
          { href: '/service-areas/ashton-md', label: 'Ashton service area' },
          { href: '/services/additions/ashton-md', label: 'Ashton additions' },
          { href: '/services/outdoor-living/ashton-md', label: 'Ashton outdoor living' },
          {
            href: '/blog/montgomery-county-residential-fast-track-review',
            label: 'Montgomery fast-track review',
          },
        ],
      },
    ],
  },
  'outdoor-living-ashton-md': {
    h1: 'Outdoor Living in Ashton, MD',
    metaTitle: 'Ashton MD Outdoor Living | Real Elite',
    metaDescription:
      'Outdoor living in Ashton, MD. Fence and shed permits go to Montgomery County DPS, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: ['montgomery-county-residential-fast-track-review'],
    faqs: [
      {
        question: 'Does an Ashton fence need a Montgomery County permit?',
        answer:
          'Montgomery County requires a permit before any kind of fence is installed. Swapping a fence for the same type, in the same place, and at the same height does not need a new permit when that fence was already installed under a fence permit. A replacement needs a permit when the existing fence never had one. A fence that sits in an easement needs a Fence in an Easement approval.',
      },
      {
        question: 'How tall can an Ashton fence be, and how fast is that permit?',
        answer:
          'Montgomery County caps a fence or a wall at 6 feet 6 inches, aside from the exceptions the fence page lists. One of those exceptions is a residential corner lot: within 15 feet of where the front and side street lines meet, a fence or other visual block is limited to 3 feet above the curb. Measure that height from the lowest ground under the fence. The county says a fence permit is usually issued within three days after the application is filed. Real Elite coordinates any licensed trade the fence or shed needs and does not self-perform electrical, plumbing, or HVAC.',
      },
    ],
    paragraphs: [
      'Outdoor living in Ashton covers fences, sheds, and gazebos on a Montgomery County parcel, filed with the Department of Permitting Services rather than a town building counter.',
      'The margin of error on the Ashton-Sandy Spring census designated place median owner-occupied value is $90,259 in the American Community Survey 2024 five-year estimates. Census place 2402762 is not an incorporated town.',
      'A shed, gazebo, or other detached structure that is not lived in can be filed without construction plans when it is under 200 square feet. The county limits that review to zoning. An Ashton fence, shed, or gazebo is priced with a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Fence and shed filing',
        paragraphs: [
          'Ashton fence and shed paperwork stays with Montgomery County Department of Permitting Services. The community is not one of the municipalities that keep a separate building counter.',
        ],
        links: [
          { href: '/service-areas/ashton-md', label: 'Ashton service area' },
          { href: '/services/additions/ashton-md', label: 'Ashton additions' },
          { href: '/services/decks/ashton-md', label: 'Ashton decks' },
          {
            href: '/blog/montgomery-county-residential-fast-track-review',
            label: 'Montgomery fast-track review',
          },
        ],
      },
    ],
  },
  'additions-olney-md': {
    h1: 'Home Additions in Olney, MD',
    metaTitle: 'Olney MD Home Addition | Real Elite',
    metaDescription:
      'Home additions in Olney, MD. Montgomery County DPS reviews the Olney parcel, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: ['montgomery-county-residential-fast-track-review'],
    faqs: [
      {
        question: 'Who permits a home addition in Olney?',
        answer:
          'Olney is absent from the county municipalities list. A parcel there is not filed at a city counter in Rockville, Gaithersburg, or Takoma Park, and it is not filed at Garrett Park, Kensington, Brookeville, Laytonsville, or Barnesville. The building office is Montgomery County Department of Permitting Services, and general permit questions use 240-777-0311.',
      },
      {
        question: 'Does a county permit replace an Olney association review?',
        answer:
          'No. Reconstruction or a renovation of an existing Olney house, other than a repair, needs a permit first. In the county description, reconstruction includes partial demolition that does not itself need a demolition permit. Montgomery County leaves covenants and deed restrictions to the homeowner or civic association. A Department of Permitting Services permit is not that association\'s approval. Real Elite coordinates licensed electrical, plumbing, and HVAC trades and does not perform that work.',
      },
    ],
    paragraphs: [
      'An Olney addition is a Montgomery County filing for the Olney census designated place, where Georgia Avenue meets MD 108.',
      'Olney is a census designated place, census place 2458900, and not an incorporated town. The American Community Survey 2024 five-year estimates for that place show a median owner-occupied value of $656,600 and a median year built of 1986.',
      'The structural set asks for an existing footing plan and a proposed footing plan, plus a framing plan for each floor and a roof framing plan, with location, size, spacing, and material of the framing members. The Olney addition price is a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Olney addition sheets',
        paragraphs: [
          'Each door and window on the schedule needs its size, glazing type, and U-value. Plans use a sheet at least 11 by 17 inches. The county will not accept a photo of a plan, graph paper, or lined paper. The drainage drawing shows property lines, lot area, easement widths, corner and mid-side elevations, downspout locations, and arrows for the drainage pattern that exists and the pattern being proposed. Grading on the lot must not block drainage that already comes from a neighboring property.',
        ],
        links: [
          { href: '/service-areas/olney-md', label: 'Olney service area' },
          { href: '/services/decks/olney-md', label: 'Olney decks' },
          { href: '/services/outdoor-living/olney-md', label: 'Olney outdoor living' },
          {
            href: '/blog/montgomery-county-residential-fast-track-review',
            label: 'Montgomery fast-track review',
          },
        ],
      },
    ],
  },
  'decks-olney-md': {
    h1: 'Decks in Olney, MD',
    metaTitle: 'Olney MD Deck Builder | Real Elite',
    metaDescription:
      'Decks in Olney, MD. Montgomery County DPS reviews the deck on its own clock, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: ['montgomery-county-residential-fast-track-review'],
    faqs: [
      {
        question: 'How long does Montgomery County say an Olney deck permit can take?',
        answer:
          'Montgomery County puts an eligible Olney deck on its residential fast track, and it describes that path as sometimes finishing in a few hours. The same office says a complete application can still take as long as 17 days before the permit is issued. That pair is not a promise of a few hours. The Olney parcel is not inside a municipality with its own building counter, so the filing stays with Montgomery County Department of Permitting Services.',
      },
      {
        question: 'What is the Olney deck inspection order?',
        answer:
          'The inspection order is a footing inspection, then a framing inspection, then a final inspection. Ask for the inspection at least 24 hours ahead, and have the permit number and the Contact ID printed on the permit. Printed drawings and the other documents have to be on the job site for the inspector. Stairway lights, an outlet, or a hot tub can also need an electrical permit. Real Elite schedules that electrician for an Olney deck and does not do the electrical work.',
      },
    ],
    paragraphs: [
      'An Olney deck follows the Montgomery County deck permit process, which is a different packet from an Olney addition.',
      'The Olney census designated place, census place 2458900, has 10,554 owner-occupied units and an 89.2 percent owner share in the American Community Survey 2024 five-year estimates. Those Olney counts describe the census designated place, not an incorporated town.',
      'For a townhouse, the pertinent section of the approved subdivision site plan can stand in for a house location plat. If Zoning has no plat for an older house, a record plat can be used when the structures and distances are drawn on it. An Olney deck is priced with a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Olney deck code and rails',
        paragraphs: [
          'A factory-built guardrail for an Olney deck needs a listing from a code agency the county accepts, and the application has to include that product\'s current evaluation report. One-family and two-family houses, together with accessory structures such as decks, are covered by the Montgomery County Building Code. The county adopts the 2021 International Residential Code for those houses and the 2017 National Electrical Code through that building code.',
        ],
        links: [
          { href: '/service-areas/olney-md', label: 'Olney service area' },
          { href: '/services/additions/olney-md', label: 'Olney additions' },
          { href: '/services/outdoor-living/olney-md', label: 'Olney outdoor living' },
          {
            href: '/blog/montgomery-county-residential-fast-track-review',
            label: 'Montgomery fast-track review',
          },
        ],
      },
    ],
  },
  'outdoor-living-olney-md': {
    h1: 'Outdoor Living in Olney, MD',
    metaTitle: 'Olney MD Outdoor Living | Real Elite',
    metaDescription:
      'Outdoor living in Olney, MD. Fence setbacks and shed eligibility sit with Montgomery County DPS, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: ['montgomery-county-residential-fast-track-review'],
    faqs: [
      {
        question: "What happens if an Olney outdoor project includes a screened porch?",
        answer: "Montgomery County’s residential fast track excludes a screened porch. Put that structure on the Olney scope before discussing review eligibility; a small detached shed and a screened porch do not use the same eligibility test."
      },
      {
        question: 'Where can an Olney fence skip the usual setback?',
        answer:
          'Deer fencing skips the building-line and setback rules in an agricultural zone and in a rural residential zone. On property that is neither agricultural nor rural residential, that fencing skips those rules only behind the front wall of the house, and the skip does not apply when the lot adjoins a national historical park. A wall or fence must not sit in a required drainage, utility, or similar easement unless the agency with jurisdiction over that easement approves it.',
      },
      {
        question: 'Are Olney sheds and screened porches on the fast track?',
        answer:
          'Sheds, gazebos, and other detached nonhabitable accessory structures under 200 square feet are eligible. A complex design, a structural modification, or an unusual design is taken in for the regular review process. A property on a private well or private septic system is not eligible for this track. A screened porch is not eligible. Real Elite coordinates licensed trades for any utility work and does not self-perform electrical, plumbing, or HVAC.',
      },
    ],
    paragraphs: [
      'Outdoor living in Olney is a fence, shed, gazebo, or screened porch on a Montgomery County parcel, filed with the Department of Permitting Services.',
      'The margin of error on the Olney census designated place median owner-occupied value is $14,917 in the American Community Survey 2024 five-year estimates. Census place 2458900 is not an incorporated town.',
      'On an Olney corner lot in a residential zone, a deer fence has to stay even with or behind the front wall of the house, and it cannot sit nearer the street than that wall. An Olney fence, shed, or gazebo is priced with a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Olney fence and shed path',
        paragraphs: [
          'Olney is not on the municipalities list, so fence and shed review for that parcel does not move to a town counter. Montgomery County Department of Permitting Services remains the building office, and general permit questions use 240-777-0311.',
        ],
        links: [
          { href: '/service-areas/olney-md', label: 'Olney service area' },
          { href: '/permit-guides/montgomery-county-md', label: 'Montgomery County outdoor project permits' },
          { href: '/services/additions/olney-md', label: 'Olney additions' },
          { href: '/services/decks/olney-md', label: 'Olney decks' },
          {
            href: '/blog/montgomery-county-residential-fast-track-review',
            label: 'Montgomery fast-track review',
          },
        ],
      },
    ],
  },
  'additions-reston-va': {
    h1: 'Home Additions in Reston, VA',
    metaTitle: 'Reston VA Home Addition | Real Elite',
    metaDescription:
      'Home additions in Reston, VA. Fairfax County Land Development Services files the addition in PLUS, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    relatedGuideSlugs: ['fairfax-county-fast-track-basement-review'],
    faqs: [
      {
        question: 'Who permits a home addition in Reston?',
        answer:
          'Fairfax County describes Reston as unincorporated, and county agencies supply its schools, its roads, its law enforcement, and its other local government services. The residential addition or alteration record is filed in PLUS under the Building tab, and a property owner may apply in their own name. Review can include the Permit Application Center, the Health Department if the house is on a well or septic system, Building Plan Review, the Site Technician Review team, the Fire Marshal\'s Office, Wastewater, and Zoning.',
      },
      {
        question: 'Does the county name Reston for a separate town approval?',
        answer:
          'The residential addition page names a separate town approval for Clifton and for Vienna only. Reston is not in that sentence. That is not a statement that Reston is free of every other approval. The owner should check any association rules for the house. That step is private. It is not the Fairfax County permit, and a county permit is not association approval. Building permits, trade permits for electrical, mechanical, and plumbing, and land-disturbance permits are separate. Real Elite coordinates the trade permits and does not do electrical, plumbing, or HVAC work.',
      },
    ],
    paragraphs: [
      'A Reston addition is a Fairfax County Land Development Services project, filed for an unincorporated community rather than a town hall.',
      'Owner-occupied housing counted for Reston in the American Community Survey 2024 five-year estimates shows a median value of $642,000, 17,395 owner-occupied units, a 60.6 percent owner share, and a median year built of 1984.',
      'The county\'s Erosion and Stormwater Management Ordinance covers land-disturbing activity of 2,500 square feet or more, and work cannot start until a site-related plan is approved. The county\'s calculation adds the project footprint, a 10-foot-wide work zone around all sides, a 10-foot-wide access path from the existing street or driveway to the footprint, and, when the work includes excavation, the footprint of excavated material set aside on the lot. Letter to Industry 09-05 is the county pointer for that math. A Reston addition is priced with a free written estimate after a site walk.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Reston addition filing',
        paragraphs: [
          'Confirm the Reston parcel is in Fairfax County and file the addition with Land Development Services. The town-approval sentence that names Clifton and Vienna does not name Reston.',
        ],
        links: [
          { href: '/service-areas/reston-va', label: 'Reston service area' },
          { href: '/services/basements/reston-va', label: 'Reston basements' },
          {
            href: '/blog/fairfax-county-fast-track-basement-review',
            label: 'Fairfax County Fast Track review',
          },
        ],
      },
    ],
  },

  // Round 19: Reston decks and outdoor living, eight ranked gaps, three Woodbine pages.
  'decks-reston-va': {
    h1: 'Decks in Reston, VA',
    metaTitle: 'Reston VA Deck Builder | Real Elite',
    metaDescription:
      'Decks in Reston, VA. Fairfax County files the unincorporated deck in PLUS, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which Reston deck disturbance can stay off a land-disturbance plan?',
        answer:
          'Disturbance under 2,500 square feet is on the Fairfax County exemption list, along with minor work such as home gardens, individual home landscaping, and repairs and maintenance. Those exemptions are specific, and county staff usually have to interpret whether one of them applies to the Reston deck.',
      },
      {
        question: 'Does Reston add a town permit for a deck?',
        answer:
          'Reston has no town building counter for a deck. Confirm the parcel is in Fairfax County and file the deck with Land Development Services in PLUS.',
      },
    ],
    paragraphs: [
      'A Reston deck goes to Fairfax County Land Development Services in PLUS because Reston is unincorporated and has no town building counter.',
      'Decks are on the county eligible residential Fast Track list. Fairfax County describes a push to cut that residential plan review from five business days to one business day. Eligibility still depends on scope, complexity, and the code, and staff should be asked before the application is filed. That timing is not a promise that every Reston deck is reviewed in one business day.',
      'The county building official requires a building permit before a new Reston deck is built and before an existing Reston deck is replaced. When the house is in a condo or a homeowners association, association management is checked first because the bylaws may restrict the deck. That association check is the owner\'s own step and does not replace the county building permit. Real Elite coordinates electrical, plumbing, and HVAC on a Reston deck and does not perform that work. The Reston deck price is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Reston deck filing',
        paragraphs: [
          'Ask Fairfax County staff whether the Reston deck scope qualifies before treating the shorter Fast Track review as the clock for that parcel.',
        ],
        links: [
          { href: '/service-areas/reston-va', label: 'Reston service area' },
          { href: '/services/additions/reston-va', label: 'Reston additions' },
          { href: '/services/outdoor-living/reston-va', label: 'Reston pergolas' },
        ],
      },
    ],
  },

  'outdoor-living-reston-va': {
    h1: 'Outdoor Living in Reston, VA',
    metaTitle: 'Reston VA Pergola Rules | Real Elite',
    metaDescription:
      'Outdoor living in Reston, VA. A pergola follows Fairfax County setbacks, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Can a Reston pergola share the deck permit?',
        answer:
          'A pergola set on a Reston deck may need its own permit, and the manufacturing details plus the size decide. Fairfax County suggests building that deck and that pergola together under one building permit.',
      },
      {
        question: 'Where can a freestanding Reston pergola sit?',
        answer:
          'A pergola standing in the Reston yard on its own follows the zoning rules for where that kind of structure may sit. The building code requires a permit for a freestanding accessory structure larger than 256 square feet.',
      },
    ],
    paragraphs: [
      'A Reston pergola is an outdoor-living filing with Fairfax County Land Development Services on an unincorporated parcel, separate from the open-deck facts.',
      'A Reston deck that carries a pergola often has to sit inside the same setbacks as the house. A partial extension of that deck into a setback is allowed only when the height and depth limits for the extension are met.',
      'A screened porch or a sunroom in Reston is not filed from these pergola rules. The Reston pergola price is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Pergola setbacks',
        paragraphs: [
          'Read the Reston parcel\'s setbacks before the pergola is drawn, whether it rides on the deck or stands alone in the yard.',
        ],
        links: [
          { href: '/service-areas/reston-va', label: 'Reston outdoor service area' },
          { href: '/services/decks/reston-va', label: 'Reston open decks' },
        ],
      },
    ],
  },

  'additions-rockville-md': {
    h1: 'Home Additions in Rockville, MD',
    metaTitle: 'Rockville MD Addition Rules | Real Elite',
    metaDescription:
      'Home additions in Rockville, MD. City rules apply only on an in-city parcel, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who permits a home addition in Rockville?',
        answer:
          'Use the City of Rockville only when the parcel is inside the city. A Rockville postal address on a county parcel is filed with Montgomery County Department of Permitting Services. A 20850 or 20852 mailing address does not prove the parcel is inside the city.',
      },
      {
        question: 'What does the city require before Rockville addition work starts?',
        answer:
          'The city requires a permit before electrical, plumbing, mechanical, or structural work starts. Real Elite coordinates those trades for a Rockville addition and does not perform the electrical, plumbing, or HVAC work. Work in or next to the public right-of-way, and work that affects trees or stormwater facilities, also needs permits.',
      },
      {
        question: 'When does a Rockville addition need NGBS Green certification?',
        answer:
          'Starting August 1, 2026, a residential project that falls under the city\'s green-building regulations has to obtain NGBS Green certification from an accredited verifier. The project is registered in the NGBS online portal, and the registration confirmation goes in with the construction documents before the permit is issued.',
      },
    ],
    paragraphs: [
      'A Rockville addition uses the City of Rockville only when the parcel sits inside the city limits.',
      'Rockville city, census place 2467675, shows a median owner-occupied value of $682,300 with a margin of error of $18,120, 14,199 owner-occupied units, a 52.6 percent owner share, and a median year built of 1979 in the American Community Survey 2024 five-year estimates. That Rockville figure is a city figure, not a ZIP median.',
      'Most Rockville permits need one or more inspections before the city treats the work as finished. Construction in the city is regulated by the Rockville City Code and the Maryland Fire Prevention Code, among other codes. The Rockville addition price is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'City parcel first',
        paragraphs: [
          'Confirm the Rockville parcel is inside the city before the addition set is prepared for the city counter.',
        ],
        links: [
          { href: '/service-areas/rockville-md', label: 'Rockville service area' },
          { href: '/services/kitchens/rockville-md', label: 'Rockville kitchens' },
        ],
      },
    ],
  },

  'decks-annandale-va': {
    h1: 'Decks in Annandale, VA',
    metaTitle: 'Annandale VA Deck Details | Real Elite',
    metaDescription:
      'Decks in Annandale, VA. Fairfax County typical deck details cover one level, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which Annandale decks can use the county typical details?',
        answer:
          'Those details cover a residential deck with a single level. Using them for a multi-level deck that shares posts and footings is prohibited. Any departure needs county staff approval before construction, and a copy with Section 10 filled in has to be on the Annandale job site at each required inspection.',
      },
      {
        question: 'What loads and lumber do the Annandale deck details assume?',
        answer:
          'The framing in the details is designed for a 40 psf live load, a 10 psf dead load, normal duration, and wet service, with deflection of L/360 on main spans and L/180 on overhangs, and a 220-pound point load. Lumber in the details is preservative-treated southern pine, grade #2 or better. Lumber that is not native to North America, including Ipe, may be used as Annandale decking only, and using it in a guard is prohibited. Footing concrete in the details has a minimum compressive strength of 3,000 psi.',
      },
      {
        question: 'How deep are Annandale deck footings?',
        answer:
          'Annandale deck footings bear on solid ground 24 inches below grade, and deeper when solid ground is not found at that depth. County inspectors check that bearing before concrete is placed. When the edge of an Annandale deck footing is closer than 5 feet to an existing exterior house wall, the footing bears at the same elevation as the house footings.',
      },
    ],
    paragraphs: [
      'An Annandale deck is drawn from Fairfax County typical deck details, and Annandale is not a town, not Clifton, and not Vienna.',
      'Annandale owner-occupied housing shows a median value of $681,300, 9,087 owner-occupied units, a 65.4 percent owner share, and a median year built of 1968.',
      'The county typical deck details used for an Annandale deck are based on the 2021 Virginia Residential Code, and the sheets print version 2021.0 with the date January 5, 2024. A deck built from these Annandale details is not approved for a privacy screen, a planter, built-in seating, a guard post mounted on the surface, or a hot tub. The Annandale deck price is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Single-level details',
        paragraphs: [
          'Keep the Annandale deck on the single-level county details unless staff have approved a departure before construction.',
        ],
        links: [
          { href: '/service-areas/annandale-va', label: 'Annandale service area' },
          { href: '/services/kitchens/annandale-va', label: 'Annandale kitchens' },
        ],
      },
    ],
  },

  'additions-takoma-park-md': {
    h1: 'Home Additions in Takoma Park, MD',
    metaTitle: 'Takoma Park MD Addition | Real Elite',
    metaDescription:
      'Home additions in Takoma Park, MD. The city letter precedes the county filing, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which county rows name Takoma Park?',
        answer:
          'One heading, for city approval before the county application, includes the name Takoma Park. A different heading, for both county and city approval, includes the name City of Takoma Park. Those two rows stay separate, and the city letter page is what describes the letter.',
      },
      {
        question: 'What does the Takoma Park letter flag?',
        answer:
          'A renovation, a building project, or an outdoor project that needs a Department of Permitting Services permit needs the city letter first. The city\'s own examples of that outdoor work are a fence, a deck, and a driveway. The letter is how the city flags its own permits on top of the county permit: tree protection, stormwater, and work in the city right-of-way. The city\'s examples of right-of-way work are a driveway apron, a dumpster, and a fence.',
      },
      {
        question: 'Is every Takoma Park house in the historic district?',
        answer:
          'A county Historic Area Work Permit applies when the Takoma Park property is in the historic district. That is not a claim that every Takoma Park house is in the district. Skipping the city\'s permit rules can bring a stop-work order and other actions the city describes as administrative.',
      },
    ],
    paragraphs: [
      'A Takoma Park addition keeps the two county municipality rows apart and starts from the city letter, then Montgomery County Department of Permitting Services.',
      'Takoma Park city, census place 2476650, has a median owner-occupied value of $749,200, a margin of error of $37,123, 3,753 owner-occupied units, a 54.2 percent owner share, and a median year built of 1954. Those Takoma Park figures are city figures.',
      'The Takoma Park addition price is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Letter, then county',
        paragraphs: [
          'Read the Takoma Park parcel against both county municipality headings before the addition application is assembled.',
        ],
        links: [
          { href: '/service-areas/takoma-park-md', label: 'Takoma Park service area' },
          { href: '/services/kitchens/takoma-park-md', label: 'Takoma Park kitchens' },
        ],
      },
    ],
  },

  'additions-colesville-md': {
    h1: 'Home Additions in Colesville, MD',
    metaTitle: 'Colesville MD Addition Code | Real Elite',
    metaDescription:
      'Home additions in Colesville, MD. Montgomery County energy rules govern the addition, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which energy rules apply to a Colesville addition?',
        answer:
          'The addition packet follows the 2021 International Energy Conservation Code as amended by Montgomery County Executive Regulation 13-24. An addition that does not increase conditioned floor area by more than 70 square feet is exempt from the building thermal-envelope rules of Section R402, except the glazing rules, when the building with the addition does not use more energy than the existing building.',
      },
      {
        question: 'What energy notes go on the Colesville plans?',
        answer:
          'With the energy selection form, the Colesville plans mark the thermal envelope, show insulation R-values or U-factors and where the insulation goes, and show each window and door U-factor from Table R402.1.2. The mechanical system design criteria form is prepared by a mechanical contractor. Real Elite coordinates that trade for the Colesville addition and does not do the HVAC work.',
      },
      {
        question: 'Which other Colesville addition sheets are in the packet?',
        answer:
          'The submittal includes a Maryland Department of Assessments and Taxation Real Property Data Search printout that shows the land area. When the Colesville house is in a historic location, the packet includes stamped plans and a letter of conditions from the Historic Preservation Commission. Work that disturbs 5,000 square feet, or that moves 100 cubic yards of earth, needs a sediment-control permit. A Colesville revision can be filed only before final inspection. Changes are dated and clouded, and the revision uses the same permit number in the Department of Permitting Services online service.',
      },
    ],
    paragraphs: [
      'A Colesville addition is a Montgomery County Department of Permitting Services energy-code filing for the parcel.',
      'Colesville is a census designated place, census place 2418475, and not an incorporated city. The American Community Survey 2024 five-year estimates for that place show a median owner-occupied value of $616,800, a margin of error of $18,161, 3,940 owner-occupied units, an 83.0 percent owner share, and a median year built of 1968. That Colesville median is not a town median.',
      'The Colesville addition price is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Energy envelope',
        paragraphs: [
          'Mark the Colesville thermal envelope on the plans that go with the energy selection form.',
        ],
        links: [
          { href: '/service-areas/colesville-md', label: 'Colesville service area' },
          { href: '/services/kitchens/colesville-md', label: 'Colesville kitchens' },
        ],
      },
    ],
  },

  'additions-columbia-md': {
    h1: 'Home Additions in Columbia, MD',
    metaTitle: 'Columbia MD Addition Counts | Real Elite',
    metaDescription:
      'Home additions in Columbia, MD. Howard County counts the addition only, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'How are Columbia addition rooms counted?',
        answer:
          'Stories on the Columbia addition form are counted above grade only, and only for the addition. Bedroom count is the proposed bedrooms, and room count leaves out bathrooms and closets. A full bath on that form is a three-piece bathroom or larger, and a half bath is a two-piece bathroom. Both counts cover only the bathrooms the addition affects.',
      },
      {
        question: 'What square footage and drawings does the Columbia addition upload?',
        answer:
          'Gross square footage is the total of every floor of the Columbia addition. The uploads are a plot plan drawn to scale, dimensioned, and located to the property lines, with the well or septic shown when the lot has one, and construction drawings sent to ProjectDox by invite, signed and sealed when that applies.',
      },
    ],
    paragraphs: [
      'A Columbia addition is counted on the Howard County single-family addition block once the parcel is confirmed in Howard County.',
      'Columbia here is the Howard County census designated place, census place 2419125. The American Community Survey 2024 five-year estimates for that place show a median owner-occupied value of $497,400, a margin of error of $10,302, 26,665 owner-occupied units, a 64.8 percent owner share, and a median year built of 1983. That Columbia median is not a town median.',
      'Howard County DILP is the building office for a Columbia addition on a Howard County parcel. The Columbia addition price is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Addition counts only',
        paragraphs: [
          'Limit the Columbia story, bedroom, bath, and floor-area counts to the addition itself.',
        ],
        links: [
          { href: '/service-areas/columbia-md', label: 'Columbia service area' },
          { href: '/services/kitchens/columbia-md', label: 'Columbia kitchens' },
        ],
      },
    ],
  },

  'decks-kensington-md': {
    h1: 'Decks in Kensington, MD',
    metaTitle: 'Kensington MD Town Deck | Real Elite',
    metaDescription:
      'Decks in Kensington, MD. Town approval comes before the county application, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'What order does a Kensington deck follow?',
        answer:
          'A Kensington parcel inside the town takes town approval before the Montgomery County application. That order on the county municipalities list groups Kensington with Barnesville, Brookeville, Chevy Chase Village, Laytonsville, Poolesville, Takoma Park, the Village of Drummond, and Washington Grove.',
      },
      {
        question: 'How does Town Hall describe a Kensington building permit?',
        answer:
          'The town resident FAQ says a building permit is needed in most cases, and Town Hall staff are who to ask which type applies. The resident FAQ lists Town Hall hours as Monday through Friday, 8:00 a.m. to 4:00 p.m. Whether a Kensington house is inside the town limits is checked on the town boundary map, and Town Hall is the contact when the map is unclear.',
      },
    ],
    paragraphs: [
      'A Kensington deck inside the town takes town approval before the county application is filed.',
      'Kensington is a town, census place 2443500, so the town median applies: $943,500, margin of error $48,966, 451 owner-occupied units, a 50.5 percent owner share, and a median year built of 1959.',
      'A Kensington property in a common-ownership community should contact that community about its own process, and that contact is not the Montgomery County permit. The Kensington deck price is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Town approval first',
        paragraphs: [
          'Check the Kensington boundary map for the parcel before the town approval and the later county application are sequenced.',
        ],
        links: [
          { href: '/service-areas/kensington-md', label: 'Kensington service area' },
          { href: '/services/kitchens/kensington-md', label: 'Kensington kitchens' },
        ],
      },
    ],
  },

  'decks-dickerson-md': {
    h1: 'Decks in Dickerson, MD',
    metaTitle: 'Dickerson MD Footing Deck | Real Elite',
    metaDescription:
      'Decks in Dickerson, MD. A footing-supported deck needs a county permit, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who may apply for a Dickerson deck permit?',
        answer:
          'A homeowner may apply for the Dickerson building permit in the homeowner\'s own name. When a contractor will build the Dickerson deck, the Department of Permitting Services suggests listing that contractor as the party responsible for the work.',
      },
      {
        question: 'How are Dickerson deck plans and fees handled?',
        answer:
          'Dickerson deck plans are submitted electronically in Department of Permitting Services eServices, and the applicant follows the ePlans submittal requirements. Unless state law exempts it, the filing fee paid with the Dickerson deck application is not refundable, and the county names credit card and check as the payment methods. After the fees and the other Dickerson deck requirements are met, the permit and the approved drawings are issued electronically. Hard copies of those approved drawings have to be on the Dickerson job site for the inspector.',
      },
    ],
    paragraphs: [
      'A Dickerson deck that bears on footings is a Montgomery County Department of Permitting Services filing.',
      'Dickerson owner-occupied figures in the American Community Survey 2024 five-year estimates belong to ZIP Code Tabulation Area 20842, which is not a census place and not a town median: median value $745,800, margin of error $105,925, 661 owner-occupied units, an 82.4 percent owner share, and a median year built of 1979.',
      'A building permit is required when the Dickerson deck is supported by footings, at any height above grade. The Dickerson deck price is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Footing-supported decks',
        paragraphs: [
          'Treat a Dickerson deck on footings as permit work even when the platform sits low to the grade.',
        ],
        links: [
          { href: '/service-areas/dickerson-md', label: 'Dickerson service area' },
          { href: '/services/kitchens/dickerson-md', label: 'Dickerson kitchens' },
        ],
      },
    ],
  },

  'decks-woodbine-md': {
    h1: 'Decks in Woodbine, MD',
    metaTitle: 'Woodbine MD Deck Split | Real Elite',
    metaDescription:
      'Decks in Woodbine, MD. The parcel county picks the office, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which office permits a Woodbine deck?',
        answer:
          'ZIP Code Tabulation Area 21797 sits in both Carroll County and Howard County on the Census relationship file. The ZIP does not choose the permit office. A parcel in Howard County uses Howard County DILP. A parcel in Carroll County uses Carroll County Permits and Inspections. Carroll County\'s zoning-case list includes Woodbine mailing addresses in ZIP 21797, so a Woodbine mailing address can be a Carroll parcel.',
      },
      {
        question: 'What does Carroll County ask for on a deck?',
        answer:
          'On a Carroll parcel, deck construction is treated as an addition to a home, so it needs permits and inspections. Carroll\'s fillable deck drawings can be used for a Woodbine deck when they match the design, and an original plan is required when they do not. The Woodbine deck filing keeps the standard open-deck plan. The Carroll packet asks for two copies of the construction plans, a plot plan, a building-permit and zoning application, the fee, and an owner-contractor affidavit. Carroll building permits are filed in person, with residential solar as the online exception, and the counter takes walk-ins from 8:00 a.m. to 4:30 p.m.',
      },
    ],
    paragraphs: [
      'A Woodbine deck waits on the parcel\'s county, because ZIP 21797 does not select the permit office.',
      'Woodbine housing counts in the American Community Survey 2024 five-year estimates are for ZIP Code Tabulation Area 21797, not a census place and not a town median: median value $735,600, margin of error $59,507, 2,612 owner-occupied units, a 91.7 percent owner share, and a median year built of 1985.',
      'The Woodbine deck price is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Confirm the county',
        paragraphs: [
          'Name the Woodbine deck office only after the parcel is placed in Howard County or in Carroll County.',
        ],
        links: [
          { href: '/service-areas/woodbine-md', label: 'Woodbine service area' },
          { href: '/services/kitchens/woodbine-md', label: 'Woodbine kitchens' },
          { href: '/services/outdoor-living/woodbine-md', label: 'Woodbine roofed decks' },
        ],
      },
    ],
  },

  'outdoor-living-woodbine-md': {
    h1: 'Outdoor Living in Woodbine, MD',
    metaTitle: 'Woodbine MD Roofed Deck | Real Elite',
    metaDescription:
      'Outdoor living in Woodbine, MD. Roofed deck drawings follow the parcel county, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which Carroll drawings cover a roofed Woodbine deck?',
        answer:
          'Carroll publishes separate fillable drawings for a deck with a shed roof and a deck with a gable roof, and those drawings are not the standard open-deck plan. Howard County DILP is the office only when that outdoor-living parcel is in Howard County. Carroll County Permits and Inspections is the office only when that outdoor-living parcel is in Carroll County.',
      },
      {
        question: 'Who files a Woodbine spa, hot tub, or grill permit?',
        answer:
          'A hot tub, a spa, or another permanent electric piece on a Carroll parcel also needs an electrical permit, filed by an electrician after the building application. Real Elite coordinates that electrical trade for a Woodbine spa or hot tub and does not perform the electrical work. Running water, or gas piping to a grill, on a Carroll parcel needs a plumbing and gas permit filed by a plumber. Real Elite coordinates that plumbing trade for the Woodbine grill or wet bar and does not perform the plumbing work. Carroll lets electrical, plumbing, and gas permits be dropped off, mailed, or filed online, which is a different path from the in-person building permit.',
      },
    ],
    paragraphs: [
      'A Woodbine porch roof, spa, or grill line follows the parcel\'s county, not the 21797 mailing name.',
      'Confirm the Woodbine parcel\'s county before a porch roof or a spa is drawn, because the ZIP digits do not name the building counter.',
      'The Woodbine outdoor living price is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Roofed drawings',
        paragraphs: [
          'Use the Carroll shed-roof or gable-roof drawings only when they match the Woodbine design on a Carroll parcel.',
        ],
        links: [
          { href: '/service-areas/woodbine-md', label: 'Woodbine outdoor service area' },
          { href: '/services/decks/woodbine-md', label: 'Woodbine open decks' },
          { href: '/services/additions/woodbine-md', label: 'Woodbine additions' },
        ],
      },
    ],
  },

  'additions-woodbine-md': {
    h1: 'Home Additions in Woodbine, MD',
    metaTitle: 'Woodbine MD Addition Split | Real Elite',
    metaDescription:
      'Home additions in Woodbine, MD. Howard and Carroll filings stay parcel-specific, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which county receives a Woodbine addition?',
        answer:
          'The Census relationship file places ZIP Code Tabulation Area 21797 in Carroll County and in Howard County. Neither the name Woodbine nor ZIP 21797 selects the office. When the addition parcel is in Howard County, the office is Howard County DILP. When the addition parcel is in Carroll County, the office is Carroll County Permits and Inspections. Carroll\'s zoning-case list is what shows Woodbine addresses inside ZIP 21797, and it is not a map of every house.',
      },
      {
        question: 'What does the Howard County addition block ask for in Woodbine?',
        answer:
          'On a Howard County parcel, the single-family addition block asks whether a roadside-tree project permit applies and for its number. That block also asks for the energy method used to meet the county\'s currently adopted energy code, and for water supply, public or private well, and sewage, public sewer or septic. Fireplace count is the number to be installed on the Woodbine addition, and the type is chosen when the count is above zero. A condo or homeowners association letter is uploaded when one applies to the Howard County addition.',
      },
      {
        question: 'Is there a Carroll addition checklist for Woodbine?',
        answer:
          'Carroll\'s page with addition in the address is a new-home packet, so it is not used as a Woodbine addition checklist. The Woodbine addition still waits on a confirmed Carroll parcel before any Carroll submittal is described.',
      },
    ],
    paragraphs: [
      'A Woodbine addition is submitted to whichever county contains the parcel.',
      'A Woodbine mailing address can belong to either county on the Census relationship file, so the addition office is read from the parcel rather than from the ZIP.',
      'The Woodbine addition price is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Parcel before packet',
        paragraphs: [
          'Hold the Woodbine addition packet until the parcel is confirmed in Howard County or in Carroll County.',
        ],
        links: [
          { href: '/service-areas/woodbine-md', label: 'Woodbine addition service area' },
          { href: '/services/basements/woodbine-md', label: 'Woodbine basements' },
        ],
      },
    ],
  },

  'additions-mount-airy-md': {
    h1: 'Home Additions in Mount Airy, MD',
    metaTitle: 'Mount Airy MD Addition Conflict | Real Elite',
    metaDescription:
      'Home additions in Mount Airy, MD. Carroll and Frederick sources disagree on the building-permit counter for an in-town parcel.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'What zoning signature does a Mount Airy addition use when a building permit is required?',
        answer:
          'When the addition needs a building permit, the town signature is the zoning approval, and the zoning-certificate page says that project does not also get a separate zoning certificate. After the county uploads the application, the town checks it against the town zoning code and the approved site plan, and the planning director signs only after the town permit fees are paid. Construction inspections are arranged with the county.',
      },
      {
        question: 'Why is the Mount Airy building-permit office left unresolved?',
        answer:
          'Frederick County still describes Mount Airy as outside the building permits that county processes. Both of those readings were still published on October 15, 2026, so the owner confirms which office will accept the application for that parcel. Carroll County is not the last word by itself.',
      },
    ],
    paragraphs: [
      'A Mount Airy addition cannot pick its building-permit counter from the town name, the postal code, or the county the parcel sits in.',
      'For a parcel inside the town limits, the town building-permit page sends that permit to the Carroll County Bureau of Permits and Inspections, and that path includes a parcel on the Frederick County side of the town.',
      'Pricing for a Mount Airy addition is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Confirm the accepting office',
        paragraphs: [
          'Hold the Mount Airy addition filing until the owner confirms which office will accept that parcel.',
        ],
        links: [{ href: '/service-areas/mount-airy-md', label: 'Mount Airy service area' }],
      },
    ],
  },

  'decks-haymarket-va': {
    h1: 'Decks in Haymarket, VA',
    metaTitle: 'Haymarket VA Deck Permit Path | Real Elite',
    metaDescription:
      'Decks in Haymarket, VA. Town zoning comes before the Prince William building permit when the parcel is inside the town.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'When does Prince William require a building permit for a Haymarket deck?',
        answer:
          'Prince William asks for a building permit when a residential deck is built, altered, given structural work, or fitted with a replacement guardrail. If the whole walking surface stays within 16.5 inches of finished grade, that building permit is skipped unless the deck also carries a heavier load such as a hot tub, and zoning approval still applies to that low Haymarket deck.',
      },
      {
        question: 'What has to happen before Prince William will accept a Haymarket deck inside the town?',
        answer:
          'Inside the town, zoning approval comes first, and the county will not take the building application until the town has issued that zoning approval. A simple residential deck plan can be reviewed the same day by a residential plan reviewer when the applicant reaches the counter by 10:30 in the morning. The county typical deck design may be used for that simple plan and may not be used for a custom deck. Decks that miss that morning review go through ePortal. A Haymarket mailing address outside the town does not use the town step.',
      },
      {
        question: 'Who issues the trade permits that travel with a Haymarket building permit?',
        answer:
          'Prince William County Development Services issues the construction, mechanical, electrical, and plumbing permits after the transfer dated January 15, 2018. Real Elite coordinates those three trades for a Haymarket deck and does not perform the mechanical, electrical, or plumbing work.',
      },
    ],
    paragraphs: [
      'A Haymarket deck uses town zoning before the county building permit only after the owner confirms the parcel is inside the town.',
      'The town building and zoning page and the building-department transfer page both date that handoff to January 15, 2018.',
      'Pricing for a Haymarket deck is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Confirm the town parcel',
        paragraphs: [
          'Confirm the Haymarket parcel is inside the town before the town zoning signature is treated as required.',
        ],
        links: [{ href: '/service-areas/haymarket-va', label: 'Haymarket service area' }],
      },
    ],
  },

  'decks-rockville-md': {
    h1: 'Decks in Rockville, MD',
    metaTitle: 'Rockville MD City Deck Rules | Real Elite',
    metaDescription:
      'Decks in Rockville, MD. The city address finder places the parcel, and a city deck is not filed with the county.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'How is a Rockville deck parcel placed inside or outside the city?',
        answer:
          'The city services page warns that a Rockville mailing address can sit outside the city and points readers to the city address finder. That finder decides the deck parcel, and the postal code is not the city line.',
      },
      {
        question: 'What does the city require before structural deck work in Rockville?',
        answer:
          'Properties inside the city need a permit before structural work starts. The city keeps a deck permit application of its own, apart from the general residential construction application. Those applications go through MGO Connect, and most of them also need an inspection before the work is treated as finished. The city names the Rockville City Code and the Maryland fire prevention code among the rules it enforces.',
      },
      {
        question: 'Which code dates apply, and does the Rockville express window cover a deck?',
        answer:
          'An ordinance adopted May 20, 2024 updated Chapter 5 and adopted the I-Codes with local amendments, including the 2021 International Residential Code. Many of those updates took effect May 29, 2024, and some were deferred until December 1, 2024. The express pilot reviews applications that are complete and paid online on Tuesdays from 8:30 until 12:30, for a printed list of certain fences, HVAC equipment, furnaces, water heaters, and accessory structures under 200 square feet or from 200 to 500 square feet. Accessory dwelling units are left off that list. A deck is not named on the eligible list or the ineligible list, an application tied to a building permit is ineligible, and a Rockville deck is not treated as one of those accessory structures.',
      },
    ],
    paragraphs: [
      'A Rockville deck is filed with City of Rockville Inspection Services only after the parcel is shown to sit inside the city.',
      'Montgomery County lists the City of Rockville with the City of Gaithersburg as city-permit-only, so an in-city deck is not sent to the county permitting department for the building permit.',
      'Pricing for a Rockville deck is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Use the address finder',
        paragraphs: [
          'Run the Rockville address finder on the deck parcel before any city application is prepared.',
        ],
        links: [
          { href: '/service-areas/rockville-md', label: 'Rockville service area' },
          { href: '/services/additions/rockville-md', label: 'Rockville additions' },
        ],
      },
    ],
  },

  'additions-frederick-md': {
    h1: 'Home Additions in Frederick, MD',
    metaTitle: 'Frederick MD City Addition | Real Elite',
    metaDescription:
      'Home additions in Frederick, MD. The city addition application is separate from the one-stop counter for an in-city parcel.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which code applies to a Frederick addition applied for after 2025?',
        answer:
          'For a permit applied for after December 31, 2025, the 2021 International Residential Code applies together with the Maryland Building Performance Standards. The city dates that change to January 1, 2026 and pairs the 2021 International Building Code and the 2021 energy code with it. The plumbing-code edition in the next city note is a different code and is not substituted here.',
      },
      {
        question: 'Can a Frederick addition use the Tuesday one-stop counter?',
        answer:
          'The in-person counter runs on Tuesdays from 8 until 11 at 140 West Patrick Street. Its published eligible list includes residential decks and porches, and basement finishes that do not create a new dwelling unit. Residential additions are absent from that list, so a Frederick addition does not use that counter. Someone who does use the counter for an eligible project is told not to start an online application as well.',
      },
      {
        question: 'Where are Frederick addition applications and payments accepted?',
        answer:
          'The municipal annex is open to the public from 8 until 2 on weekdays. Applications and card payments can go through the city OpenGov portal, and in-person payments during those annex hours are the other path the city names. A payment instruction that arrives by email is not how the city collects a permit fee.',
      },
    ],
    paragraphs: [
      'A Frederick addition on a parcel inside the city is filed with City of Frederick Building and Permits, in the public works department.',
      'The city lists Residential Addition as its own building and zoning application, separate from the deck and porch application and separate from interior renovations and finished basements.',
      'Pricing for a Frederick addition is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'City addition application',
        paragraphs: [
          'Keep a Frederick addition on the city addition application rather than the Tuesday counter.',
        ],
        links: [
          { href: '/service-areas/frederick-md', label: 'Frederick service area' },
          { href: '/services/decks/frederick-md', label: 'Frederick decks' },
        ],
      },
    ],
  },

  'additions-laytonsville-md': {
    h1: 'Home Additions in Laytonsville, MD',
    metaTitle: 'Laytonsville MD Addition Order | Real Elite',
    metaDescription:
      'Home additions in Laytonsville, MD. Town approval precedes the county application for a parcel inside the town.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which Laytonsville form is the addition, and when may work start?',
        answer:
          'The forms page treats a building permit as the application for new building construction or for a structure over $1,500. A fence, a pool, or tree removal uses a different town form. When county approval is required, the town permit is required for the county application. Work stays held until the application is approved and the town clerk issues the permit. An application is not complete until the town has the pieces it asks for, including the filing fee.',
      },
      {
        question: 'Where does the county place Laytonsville relative to its own application?',
        answer:
          'Montgomery County lists Laytonsville among the municipalities whose approval comes before the county application. That matching row is used for Laytonsville alone.',
      },
      {
        question: 'What other approvals can sit in front of a Laytonsville addition?',
        answer:
          'A property in a subdivision that has a homeowners association needs that association approval before the town application is submitted. An alteration, improvement, or addition to a structure in the town historic district zone uses the town historic district work permit.',
      },
    ],
    paragraphs: [
      'A Laytonsville addition inside the town starts with the Town of Laytonsville, then Montgomery County when the county also has to approve the work.',
      'The $1,500 figure on the town forms page is the permit threshold for a structure, not a project price for the addition.',
      'Pricing for a Laytonsville addition is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Town permit first',
        paragraphs: [
          'File the Laytonsville town permit before the county application when the county also has to approve the addition.',
        ],
        links: [
          { href: '/service-areas/laytonsville-md', label: 'Laytonsville service area' },
          { href: '/services/kitchens/laytonsville-md', label: 'Laytonsville kitchens' },
        ],
      },
    ],
  },

  'decks-brookeville-md': {
    h1: 'Decks in Brookeville, MD',
    metaTitle: 'Brookeville MD Deck Boundary | Real Elite',
    metaDescription:
      'Decks in Brookeville, MD. A mailing address outside the town streets is a county parcel with no town permit.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which streets does the town use for a Brookeville address inside the town?',
        answer:
          'The town says a street address inside the town is on High Street, Market Street, Water Street, Church Street, North Street, or South Street. The surrounding area is also called Brookeville and can carry a Brookeville mailing address, and those residents are in Montgomery County and are not residents of the town. Use that street list and the town boundary map before naming a town step. A mailing address outside that list is a county parcel and does not receive a town permit.',
      },
      {
        question: 'What county permit follows town approval for a Brookeville deck on footings?',
        answer:
          'For a parcel inside the town, Montgomery County lists Brookeville in the group whose approval comes before the county application. The county requires a building permit for a deck that bears on footings, at any height above grade. That county permit is the step after town approval, and it is the only permit step for a Brookeville mailing address that is not in the town.',
      },
      {
        question: 'When may county deck details replace Brookeville construction plans?',
        answer:
          'Those county details may replace construction plans only for a single-span, single-level deck. They may not be used when the deck has a roof, a screened porch, a hot tub, or another extra load.',
      },
    ],
    paragraphs: [
      'A Brookeville deck follows a town step only when the parcel is inside the town, and a Brookeville mailing address by itself does not establish that.',
      'The town FAQ describes the town as about 60 acres, with 54 properties and about 135 residents, and those figures are the town description of itself.',
      'Pricing for a Brookeville deck is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Streets before the town step',
        paragraphs: [
          'Match the Brookeville parcel to the street list or the boundary map before a town approval is placed ahead of the county deck permit.',
        ],
        links: [
          { href: '/service-areas/brookeville-md', label: 'Brookeville service area' },
          { href: '/services/kitchens/brookeville-md', label: 'Brookeville kitchens' },
        ],
      },
    ],
  },

  'additions-round-hill-va': {
    h1: 'Home Additions in Round Hill, VA',
    metaTitle: 'Round Hill VA Addition Filing | Real Elite',
    metaDescription:
      'Home additions in Round Hill, VA. Town zoning stays in force beside the Loudoun building permit for an in-town parcel.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'What does Round Hill planning take for an addition inside the town?',
        answer:
          'The town has planning and zoning jurisdiction inside its limits. It takes land-development applications for additions and similar work and enforces the town zoning ordinance. Rezonings go to the town council.',
      },
      {
        question: 'Does a Loudoun building permit replace Round Hill zoning approval?',
        answer:
          'The county Department of Building and Development issues building permits and grading permits for the entire county, and it issues zoning permits for properties outside the incorporated towns. A county approval still leaves any separate town approval in place, and the applicant still has to obtain the Round Hill town approval.',
      },
      {
        question: 'What does the county additions packet require for a Round Hill house?',
        answer:
          'Loudoun treats a residential addition as square footage added to the house, and condominiums fall outside that definition. The application needs the owner signature, the plat for the addition, and plans that detail the structural elements. A paper filing uses three sets of plans and the house location plat. Filing is online in LandMARC or in person on weekdays. A bedroom added to a house served by well and septic also needs health-department approval. Gas permits for residential alterations and additions have required plan review since October 1, 2025. The counter is open weekdays from 8:30 until 5. Real Elite coordinates the gas trade on a Round Hill addition and does not perform that work.',
      },
    ],
    paragraphs: [
      'A Round Hill addition inside the town uses Town of Round Hill planning and zoning together with a Loudoun County building permit.',
      'Loudoun names Round Hill on its incorporated-towns list, and the addition uses the town zoning role rather than any deck rule from that same town note.',
      'Pricing for a Round Hill addition is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Town zoning stays',
        paragraphs: [
          'Keep the Round Hill town zoning approval in place even after Loudoun issues the building permit.',
        ],
        links: [{ href: '/service-areas/round-hill-va', label: 'Round Hill service area' }],
      },
    ],
  },

  'decks-lovettsville-va': {
    h1: 'Decks in Lovettsville, VA',
    metaTitle: 'Lovettsville VA Deck Permits | Real Elite',
    metaDescription:
      'Decks in Lovettsville, VA. Confirm the parcel is inside the town before the town zoning permit is attached to the county filing.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which two permits does Loudoun require for a Lovettsville deck?',
        answer:
          'Loudoun requires both a building permit and a zoning permit for every Lovettsville deck. When the property is inside an incorporated town, the county application includes the town zoning permit that has already been approved, and that attachment is the Lovettsville step. The building permit stays with the county.',
      },
      {
        question: 'When can the typical deck detail replace a full Lovettsville plan set?',
        answer:
          'The typical deck detail may stand in for a full plan set only when the deck meets every condition in that packet, and the application has to say the typical detail is what will be built. A deck that misses those conditions needs a complete plan set. Inspectors can reject Lovettsville work that follows neither the packet nor the code. Dollar amounts on the fee table stay off this filing note, because the rows split typical details from full plans and split parcels inside a town from parcels outside one.',
      },
      {
        question: 'How is the Lovettsville county deck packet filed?',
        answer:
          'The county deck page accepts a LandMARC filing, or an in-person filing on weekdays from 8:30 until 5, with the plans or the typical packet and the house-location plat showing the deck drawn on it.',
      },
    ],
    paragraphs: [
      'A Lovettsville deck uses a town zoning permit and then a Loudoun County building permit only after the owner confirms the parcel is inside the town.',
      'No Lovettsville form name, counter hour, or staff name is stated.',
      'Pricing for a Lovettsville deck is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Confirm the town line',
        paragraphs: [
          'Confirm the Lovettsville parcel is inside the town before the town zoning permit is attached to the county deck application.',
        ],
        links: [{ href: '/service-areas/lovettsville-va', label: 'Lovettsville service area' }],
      },
    ],
  },

  'decks-myersville-md': {
    h1: 'Decks in Myersville, MD',
    metaTitle: 'Myersville MD Deck Zoning | Real Elite',
    metaDescription:
      'Decks in Myersville, MD. The town zoning certificate is filed before the Frederick County building permit for the parcel.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'What does the Myersville planning office handle?',
        answer:
          'The town planning office reviews zoning certificates and permit applications, enforces the zoning ordinance, and also administers forest conservation and floodplain rules. Office hours on that page are weekdays from 8 until 4.',
      },
      {
        question: 'Which Frederick County paragraph routes a Myersville deck?',
        answer:
          'The county requires approval for new construction in the county and in its municipalities, and it excepts the City of Frederick and Mount Airy, which it says handle their own building permits. For a municipality the county does permit, the zoning certificate from that municipality is filed before the county building-permit application. That same filing note names a deck among the accessory structures that need approval.',
      },
      {
        question: 'Which checklist applies, and is the one-day review promised?',
        answer:
          'The county publishes a deck checklist and a deck information guide for this work. A covered or screened porch uses a different checklist and is not the Myersville deck submittal. Expedited residential review is offered for projects that meet the county criteria, with decks, sheds, and basement finishes named as examples. An eligible applicant can receive the permit within one business day, and that timing is not promised for a Myersville deck that has not been checked against the criteria.',
      },
    ],
    paragraphs: [
      'A Myersville deck starts with a Town of Myersville zoning certificate and then a Frederick County building permit.',
      'Myersville is a municipality the county permits. It is not the City of Frederick, and it is not Mount Airy.',
      'Pricing for a Myersville deck is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Zoning certificate first',
        paragraphs: [
          'File the Myersville zoning certificate before the Frederick County deck application.',
        ],
        links: [
          { href: '/service-areas/myersville-md', label: 'Myersville service area' },
          { href: '/services/kitchens/myersville-md', label: 'Myersville kitchens' },
        ],
      },
    ],
  },

  'outdoor-living-brunswick-md': {
    h1: 'Outdoor Living in Brunswick, MD',
    metaTitle: 'Brunswick MD Porch Checklist | Real Elite',
    metaDescription:
      'Outdoor living in Brunswick, MD. The city zoning certificate and the county porch checklist follow a confirmed city parcel.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who takes the Brunswick zoning certificate?',
        answer:
          'The city planning department handles zoning and zoning certificates and tells the applicant to apply online. The planning office on that page is 811 West Potomac Street, open weekdays from 8 until 4:30.',
      },
      {
        question: 'Which Frederick County checklist covers a Brunswick porch?',
        answer:
          'The county residential checklist gives a covered or screened porch its own submittal, separate from the deck checklist and the deck information guide. The porch submittal is the one used for this Brunswick work.',
      },
      {
        question: 'What other county trigger applies, and is a porch on the expedited list?',
        answer:
          'Frederick County also requires approval for a modification, an alteration, or a change in the use of a building or structure. A screened porch is not moved onto the expedited list, which names decks, sheds, and basement finishes.',
      },
    ],
    paragraphs: [
      'Brunswick outdoor living uses the City of Brunswick zoning certificate only after the owner confirms the parcel is inside the city.',
      'Brunswick is a city with its own planning department, not a county place name standing in for the city limits.',
      'Pricing for Brunswick outdoor living is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Confirm the city parcel',
        paragraphs: [
          'Confirm the Brunswick parcel is inside the city before the zoning certificate and the porch checklist are prepared.',
        ],
        links: [{ href: '/service-areas/brunswick-md', label: 'Brunswick service area' }],
      },
    ],
  },

  'additions-kensington-md': {
    h1: 'Home Additions in Kensington, MD',
    metaTitle: 'Kensington MD Addition Town | Real Elite',
    metaDescription:
      'Home additions in Kensington, MD. ZIP 20895 is larger than the town, so the parcel is read from the town map first.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does ZIP 20895 put an addition inside the Town of Kensington?',
        answer:
          'The town says it is an incorporated municipality inside the larger area people associate with ZIP 20895. Its 2025 map description puts that ZIP on the larger area and the town on the smaller area. Town residents and residents outside the boundary do not receive the same town services. A 20895 address is not the town line, so the parcel is confirmed on that map before a town step is used.',
      },
      {
        question: 'What order does the county municipalities page record for a Kensington addition?',
        answer:
          'That page places Kensington in the group whose approval comes before the county application. The addition follows that order only when the map shows the parcel inside the town.',
      },
      {
        question: 'Where does the town send a resident who asks whether an addition needs a permit?',
        answer:
          'The resident FAQ answers the building-permit question with a yes for most cases and sends the resident to town hall to learn which permit applies, along with the town permit information. The permits link opens the town permit portal, and those portal screens stay undescribed. Town office hours on the do-I-live-here page are weekdays from 8 until 4. No phone number is printed with those hours.',
      },
    ],
    paragraphs: [
      'A Kensington addition uses a town step only after the town map shows the parcel inside the municipal boundary.',
      'A Kensington mailing address in ZIP 20895 can sit outside the town, and that postal code does not choose the permit office.',
      'Pricing for a Kensington addition is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Map before town approval',
        paragraphs: [
          'Read the Kensington parcel on the town map before town approval is placed ahead of the county addition application.',
        ],
        links: [
          { href: '/service-areas/kensington-md', label: 'Kensington service area' },
          { href: '/services/decks/kensington-md', label: 'Kensington decks' },
        ],
      },
    ],
  },

  'outdoor-living-aldie-va': {
    h1: 'Outdoor Living in Aldie, VA',
    metaTitle: 'Aldie VA Outdoor Living County | Real Elite',
    metaDescription:
      'Outdoor living in Aldie, VA. Loudoun County issues the building permit and the zoning permit for this unincorporated parcel.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which Aldie decks cannot use the Loudoun typical deck detail?',
        answer:
          'The typical deck detail cannot be used for a deck built with a roof, a screened porch, a hot tub, a gazebo, or a deck that stands off the house.',
      },
      {
        question: 'How does Loudoun classify a screened porch in Aldie?',
        answer:
          'The county treats a screened porch as a residential addition. An open deck and a screened porch are not the same application.',
      },
      {
        question: 'Who pulls an electrical permit for stair lighting, a hot tub, or a spa in Aldie?',
        answer:
          'An electrical permit may also be required for stairway illumination, a hot tub, or a spa. Real Elite coordinates that electrical trade for an Aldie project and does not pull the electrical permit as the electrician.',
      },
    ],
    paragraphs: [
      'Aldie outdoor living is permitted by Loudoun County Building and Development because Aldie is unincorporated and has no town zoning office.',
      'The county issues both the building permit and the zoning permit for an Aldie parcel, and there is no town hall to send the reader to.',
      'Pricing for Aldie outdoor living is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'County porch and deck paths',
        paragraphs: [
          'File an Aldie screened porch on the county addition path and an open Aldie deck on the county deck path.',
        ],
        links: [{ href: '/service-areas/aldie-va', label: 'Aldie service area' }],
      },
    ],
  },

  // ── SEO ROUND 13 · TEN SERVICE x CITY PAGES ──────────────────────────────
  'additions-annandale-va': {
    h1: 'Home Additions in Annandale, VA',
    metaTitle: 'Annandale Addition County File | Real Elite',
    metaDescription:
      'Home additions in Annandale, VA are filed from the parcel unless the land sits inside Clifton or Vienna, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does an Annandale addition add a town approval file?',
        answer:
          'An unincorporated Annandale parcel uses the Fairfax County residential addition record. A Clifton or Vienna town file is added only when the land itself is inside one of those towns. Counter questions for that record end in 0801.',
      },
      {
        question: 'Who performs the trades on an Annandale addition?',
        answer:
          'Real Elite coordinates electrical, plumbing, and HVAC for an Annandale addition and does not perform those trades. The written scope names the trade permits after the parcel is confirmed. No printed Annandale addition figure stands in for that scope.',
      },
      {
        question: 'How is an Annandale addition priced?',
        answer:
          'The Annandale addition number is written only after the parcel is walked, and it is not borrowed from a Springfield or Burke scope.',
      },
    ],
    paragraphs: [
      'Home additions in Annandale, VA are filed from the parcel, which is read before a 22003 mailing name is treated as the office.',
      'The residential addition record is the county filing for added floor area on ordinary Fairfax County land in Annandale. Springfield, Clifton, and Vienna are not substituted for that parcel check.',
      'Pricing for an Annandale addition is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'County record, parcel first',
        paragraphs: [
          'Keep an Annandale addition on the county record unless the parcel is inside Clifton or inside Vienna.',
        ],
        links: [
          { href: '/service-areas/annandale-va', label: 'Annandale service area' },
          { href: '/services/basements/annandale-va', label: 'Annandale basements' },
        ],
      },
    ],
  },

  'outdoor-living-annandale-va': {
    h1: 'Outdoor Living in Annandale, VA',
    metaTitle: 'Annandale Porch Square Footage | Real Elite',
    metaDescription:
      'Outdoor living in Annandale, VA files a screened porch as additional square footage on the county record, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'How is an Annandale screened porch filed?',
        answer:
          'A screened porch on an Annandale parcel is an additional-square-footage type on the residential addition record. An on-grade patio is not filed under that same square-footage choice. Counter questions end in 0801.',
      },
      {
        question: 'Does Annandale attach a town porch approval?',
        answer:
          'Annandale porch filings stay with Land Development Services unless the parcel is inside Clifton or inside Vienna. The 22003 mailing area does not create that town file.',
      },
      {
        question: 'Who handles lighting on an Annandale porch?',
        answer:
          'Real Elite coordinates the electrical trade for lighting on an Annandale porch and does not perform the electrical work. The porch price is a free written estimate after a site walk of the parcel.',
      },
    ],
    paragraphs: [
      'Outdoor living in Annandale, VA starts by separating a screened porch, which adds floor area, from a patio that stays on grade.',
      'The porch uses the additional-square-footage choice on the Fairfax County residential addition record. Real Elite coordinates electrical for that porch and does not perform it.',
      'Pricing for Annandale outdoor living is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Porch as added floor area',
        paragraphs: [
          'File an Annandale screened porch as additional square footage, and check the parcel before any town approval is added.',
        ],
        links: [
          { href: '/service-areas/annandale-va', label: 'Annandale service area' },
          { href: '/services/decks/annandale-va', label: 'Annandale decks' },
        ],
      },
    ],
  },

  'additions-springfield-va': {
    h1: 'Home Additions in Springfield, VA',
    metaTitle: 'Springfield VA Addition Parcel | Real Elite',
    metaDescription:
      'Home additions in Springfield, VA follow the parcel on whether a town approval joins the county record, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Does a Springfield addition include a town approval?',
        answer:
          'A Springfield addition on ordinary Fairfax County land is filed with Land Development Services and does not include a separate town approval. Clifton and Vienna are the towns that add that file, and the parcel is what shows whether the land is inside either one. The counter number ends in 0801.',
      },
      {
        question: 'Which trades stay outside Real Elite on a Springfield addition?',
        answer:
          'Real Elite coordinates electrical, plumbing, and HVAC on a Springfield addition and does not perform those trades. Each trade permit is named after the parcel office is known.',
      },
      {
        question: 'What does a Springfield addition cost?',
        answer:
          'The Springfield addition number is written after the parcel is walked, and it is not taken from an Annandale scope.',
      },
    ],
    paragraphs: [
      'Home additions in Springfield, VA are scoped in West Springfield or North Springfield only after the parcel, not the mailing name, picks the office.',
      'Added floor area uses the county residential addition record. A town approval is attached when the parcel is inside Clifton or inside Vienna, and Springfield itself is not that attachment.',
      'Pricing for a Springfield addition is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Parcel before town file',
        paragraphs: [
          'Read the Springfield parcel before a Clifton or Vienna town approval is added to the addition record.',
        ],
        links: [
          { href: '/service-areas/springfield-va', label: 'Springfield service area' },
          { href: '/services/kitchens/springfield-va', label: 'Springfield kitchens' },
        ],
      },
    ],
  },

  'decks-springfield-va': {
    h1: 'Decks in Springfield, VA',
    metaTitle: 'Springfield Deck Floor Area | Real Elite',
    metaDescription:
      'Decks in Springfield, VA are additional square footage on the Fairfax County addition record, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'How does Fairfax County classify a Springfield deck?',
        answer:
          'A deck on a Springfield parcel is an additional-square-footage type on the residential addition record. It is not submitted as an interior alteration. Questions on that Springfield deck record end in 0801.',
      },
      {
        question: 'Does a Springfield deck need its own town file?',
        answer:
          'Springfield deck permits remain at Land Development Services when the parcel is outside Clifton and outside Vienna. The place name on the mail does not open a town deck file.',
      },
      {
        question: 'Who pulls electrical for a Springfield deck light?',
        answer:
          'Real Elite coordinates electrical for Springfield deck lighting and does not perform that work.',
      },
    ],
    paragraphs: [
      'Decks in Springfield, VA are drawn for the parcel and filed as added floor area on the Fairfax County residential addition record.',
      'West Springfield and North Springfield use that county record when the land is not inside Clifton and not inside Vienna. Real Elite coordinates the electrical trade and does not perform it.',
      'Pricing for a Springfield deck is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Deck as added floor area',
        paragraphs: [
          'Submit a Springfield deck as additional square footage on the county addition record after the parcel is confirmed.',
        ],
        links: [
          { href: '/service-areas/springfield-va', label: 'Springfield service area' },
          { href: '/services/basements/springfield-va', label: 'Springfield basements' },
        ],
      },
    ],
  },

  'kitchens-aldie-va': {
    h1: 'Kitchen Remodeling in Aldie, VA',
    metaTitle: 'Aldie VA Kitchen Alteration | Real Elite',
    metaDescription:
      'Kitchen remodeling in Aldie, VA files a kitchen that changes existing space as a Loudoun alteration, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Where is an Aldie kitchen alteration filed?',
        answer:
          'A kitchen that changes existing space on an Aldie parcel is a residential alteration. It is filed in LandMARC or at Building and Development, 1 Harrison Street SE, Leesburg. The counter number ends in 0220.',
      },
      {
        question: 'Does Aldie add a town zoning permit for a kitchen?',
        answer:
          'An incorporated-town zoning permit is added only when the parcel is inside an incorporated town. Aldie is not an incorporated town, and the parcel is still confirmed before that kitchen alteration is filed.',
      },
      {
        question: 'Who performs plumbing and electrical in an Aldie kitchen?',
        answer:
          'Real Elite coordinates electrical, plumbing, and HVAC for an Aldie kitchen and does not perform those trades.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Aldie, VA is an interior alteration, and the village mailing name is not what selects the Loudoun counter.',
      'The residential alteration covers a kitchen that changes existing space. Real Elite coordinates the mechanical trades for that kitchen and does not perform them.',
      'Pricing for an Aldie kitchen is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Alteration, then parcel',
        paragraphs: [
          'File an Aldie kitchen that changes existing space as a Loudoun residential alteration, then confirm the parcel is not inside an incorporated town.',
        ],
        links: [
          { href: '/service-areas/aldie-va', label: 'Aldie service area' },
          { href: '/services/outdoor-living/aldie-va', label: 'Aldie outdoor living' },
        ],
      },
    ],
  },

  'additions-upperville-va': {
    h1: 'Home Additions in Upperville, VA',
    metaTitle: 'Upperville Addition County File | Real Elite',
    metaDescription:
      'Home additions in Upperville, VA use one Fauquier County combined building and zoning application, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Where is an Upperville addition filed?',
        answer:
          'An Upperville addition uses Fauquier County\'s combined building and zoning application. The counter is 16 Courthouse Square in Warrenton, and the number ends in 8230. In-person applications for that addition stop at 4 p.m.',
      },
      {
        question: 'What extra county steps can an Upperville bedroom addition pick up?',
        answer:
          'Extra bedrooms on a well-and-septic Upperville parcel need the Health Department bedroom count. A land-disturbing permit may also be required, and that is decided from the parcel rather than from the village name. Real Elite coordinates plumbing for the addition and does not perform it.',
      },
      {
        question: 'Does Upperville have a town permit office for additions?',
        answer:
          'Upperville has no town permit office, so the addition goes to the county counter once the parcel is confirmed in Fauquier County.',
      },
    ],
    paragraphs: [
      'Home additions in Upperville, VA start from the parcel in this unincorporated village, which does not keep a municipal permit counter.',
      'The combined building and zoning application is the county filing. Real Elite coordinates plumbing and HVAC on an Upperville addition and does not perform either trade.',
      'Pricing for an Upperville addition is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Combined county application',
        paragraphs: [
          'Take an Upperville addition to the Warrenton counter on the combined application after the parcel is confirmed.',
        ],
        links: [
          { href: '/service-areas/upperville-va', label: 'Upperville service area' },
          { href: '/services/kitchens/upperville-va', label: 'Upperville kitchens' },
        ],
      },
    ],
  },

  'decks-the-plains-va': {
    h1: 'Decks in The Plains, VA',
    metaTitle: 'The Plains VA Deck Parcel | Real Elite',
    metaDescription:
      'Decks in The Plains, VA let the parcel decide the town zoning step before the county deck filing, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which application covers a deck in The Plains?',
        answer:
          'Fauquier lists decks and porches with residential projects and takes a deck on one combined building and zoning application. The Warrenton counter is 16 Courthouse Square, the number ends in 8230, and in-person applications are not taken after 4 p.m.',
      },
      {
        question: 'Does a 20198 address put a Plains deck inside the town?',
        answer:
          'A 20198 address can sit outside the Town of The Plains. The parcel is checked first. An in-town parcel still takes the town zoning step before the county building permit. A parcel outside the town does not use that town step.',
      },
      {
        question: 'Who performs electrical work on a deck in The Plains?',
        answer:
          'Real Elite coordinates electrical for a deck in The Plains and does not perform that work.',
      },
    ],
    paragraphs: [
      'Decks in The Plains, VA are permitted from the parcel, because a Plains mailing address can fall outside the incorporated town.',
      'The county deck filing is the combined building and zoning application, and an in-town parcel still takes town zoning before that filing. Real Elite coordinates the electrical trade on a Plains deck and does not do that work.',
      'Pricing for a deck in The Plains is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'Town zoning only in town',
        paragraphs: [
          'Check whether the Plains parcel is inside the town before the town zoning step is placed ahead of the county deck application.',
        ],
        links: [
          { href: '/service-areas/the-plains-va', label: 'The Plains service area' },
          { href: '/services/kitchens/the-plains-va', label: 'The Plains kitchens' },
        ],
      },
    ],
  },

  'outdoor-living-kensington-md': {
    h1: 'Outdoor Living in Kensington, MD',
    metaTitle: 'Kensington Porch Parcel First | Real Elite',
    metaDescription:
      'Outdoor living in Kensington, MD treats an extending porch as an addition, and ZIP 20895 is not the town line, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Is a Kensington porch filed as an addition?',
        answer:
          'A porch that extends the footprint on a Kensington-area parcel is an addition. County questions use the 311 number that ends in 0311. The parcel is identified before that filing starts.',
      },
      {
        question: 'Does every 20895 porch use the Town of Kensington step?',
        answer:
          'The town step applies when the parcel is inside the Town of Kensington, and then the county permit comes before town approval. A 20895 address can also belong to another municipality, including Chevy Chase View. The ZIP does not choose the office.',
      },
      {
        question: 'Who handles electrical on a Kensington porch?',
        answer:
          'Real Elite coordinates electrical for a Kensington porch and does not perform it.',
      },
    ],
    paragraphs: [
      'Outdoor living in Kensington, MD is a porch or patio whose office is chosen from the parcel, not from ZIP 20895.',
      'A footprint-extending porch is handled as an addition. On a Town of Kensington parcel the county permit comes before town approval. Real Elite coordinates electrical for that porch and does not perform the work.',
      'Pricing for Kensington outdoor living is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'County permit, then town',
        paragraphs: [
          'Use the town approval after the county permit only when the Kensington parcel is inside the town.',
        ],
        links: [
          { href: '/service-areas/kensington-md', label: 'Kensington service area' },
          { href: '/services/additions/kensington-md', label: 'Kensington additions' },
        ],
      },
    ],
  },

  'decks-columbia-md': {
    h1: 'Decks in Columbia, MD',
    metaTitle: 'Columbia MD Deck Application | Real Elite',
    metaDescription:
      'Decks in Columbia, MD go through a Howard County filing that asks for use, water, sewage, and a plot plan, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'What does the Howard deck form ask for in Columbia?',
        answer:
          'The Columbia deck application asks for the existing use, whether water is a public supply or a private well, and whether sewage is public or a private septic system, plus a plot plan. The counter is 3430 Courthouse Drive, and the number ends in 2455.',
      },
      {
        question: 'Is village architectural review the Columbia deck permit?',
        answer:
          'When a deck changes the exterior of a Columbia Association property, village architectural review stays separate from the Howard County permit. The parcel\'s village is named in the written scope. The county filing is still DILP.',
      },
      {
        question: 'Who performs electrical work on a Columbia deck?',
        answer:
          'Real Elite coordinates electrical for a Columbia deck and does not perform it.',
      },
    ],
    paragraphs: [
      'Decks in Columbia, MD are Howard County filings for a village parcel, including Harper\'s Choice and Wilde Lake, and the village name does not select the county counter.',
      'The deck form records existing use, the water source, and the sewage type, and it includes a plot plan. Real Elite coordinates electrical for the deck and does not perform it.',
      'Pricing for a Columbia deck is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'County deck, village review apart',
        paragraphs: [
          'File the Columbia deck with DILP, and keep village architectural review apart when the exterior of a Columbia Association property changes.',
        ],
        links: [
          { href: '/service-areas/columbia-md', label: 'Columbia service area' },
          { href: '/services/additions/columbia-md', label: 'Columbia additions' },
        ],
      },
    ],
  },

  'additions-haymarket-va': {
    h1: 'Home Additions in Haymarket, VA',
    metaTitle: 'Haymarket Addition ePortal Path | Real Elite',
    metaDescription:
      'Home additions in Haymarket, VA send plans through the county ePortal rather than the deck walk-through window, with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Where do Haymarket addition plans go?',
        answer:
          'Addition plans for a Haymarket parcel go through the Prince William County ePortal. The division number on the residential buildings page ends in 4311. The parcel is confirmed inside or outside the Town of Haymarket before the filing is treated as county-only.',
      },
      {
        question: 'Can a Haymarket addition use the morning walk-through?',
        answer:
          'The walk-through from 8 a.m. to 11 a.m. is for a residential deck with no roof. A Haymarket addition does not use that review window and stays on the ePortal plan path.',
      },
      {
        question: 'Who performs the trades on a Haymarket addition?',
        answer:
          'Real Elite coordinates electrical, plumbing, and HVAC on a Haymarket addition and does not perform that work.',
      },
    ],
    paragraphs: [
      'Home additions in Haymarket, VA are routed from the parcel, because the incorporated town and the county land around it do not share one zoning step.',
      'County addition plans are submitted in the ePortal. When the parcel is inside the Town of Haymarket, town zoning still precedes the county building application. Real Elite coordinates the mechanical trades and does not perform them.',
      'Pricing for a Haymarket addition is a free written estimate after a site walk of the parcel.',
    ],
    sections: [
      {
        id: 'permit',
        title: 'ePortal, not the deck window',
        paragraphs: [
          'Send Haymarket addition plans through the county ePortal after the parcel is checked against the town boundary.',
        ],
        links: [
          { href: '/service-areas/haymarket-va', label: 'Haymarket service area' },
          { href: '/services/decks/haymarket-va', label: 'Haymarket decks' },
        ],
      },
    ],
  },
  'kitchens-highland-md': {
    h1: 'Kitchen Remodeling in Highland, MD',
    metaTitle: 'Kitchen Remodel Highland MD | Real Elite',
    metaDescription:
      'Kitchen Remodeling in Highland, MD. The layout is measured on the house, then priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Can a Highland homeowner pull the building permit as the contractor?',
        answer:
          "For a confirmed Howard County parcel in Highland, an owner whose house is their primary residence may act as the general contractor for a one-family or two-family alteration under the county's rules.",
      },
      {
        question: 'Who pulls the plumbing permit for a Highland kitchen water heater?',
        answer:
          'For a confirmed Howard County parcel in Highland, a kitchen water heater plumbing permit must be pulled by a master plumber, and Howard County requires an inspection.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Highland, MD starts from the cabinet run and the walls we measure in the 20777 house.',
      'We settle the Highland kitchen sequence on the house before any material is ordered. Circuits in this Highland kitchen stay with an electrician.',
      'The Highland kitchen figure is a free written estimate after a site walk.',
    ],
  },
  'bathrooms-highland-md': {
    h1: 'Bathroom Remodeling in Highland, MD',
    metaTitle: 'Bathroom Remodel Highland MD | Real Elite',
    metaDescription:
      'Bathroom Remodeling in Highland, MD. The pan and the drain are measured first, then priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which plumbing code covers a Highland bathroom?',
        answer:
          "For a confirmed Howard County parcel in Highland, the county's September 7, 2025 plumbing adoption applies to a bathroom alteration that changes the plumbing.",
      },
      {
        question: 'What if the Highland bathroom is on a well and septic?',
        answer:
          'For a confirmed Howard County parcel in Highland with a private well and septic, contact the Howard County Health Department about approval before bathroom work; its line is 410-313-6300.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Highland, MD is a bath we measure in the house, including the pan and the drain.',
      'Tile and waterproofing for this Highland bath are written into the scope. An electrician handles any new circuit in this bath.',
      'This Highland bathroom is priced with a free written estimate after a site walk.',
    ],
  },
  'kitchens-dayton-md': {
    h1: 'Kitchen Remodeling in Dayton, MD',
    metaTitle: 'Kitchen Remodel Dayton MD | Real Elite',
    metaDescription:
      'Kitchen Remodeling in Dayton, MD. Appliance locations are measured on the house, then priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Which residential code covers a Dayton kitchen alteration?',
        answer:
          "For a confirmed Howard County parcel in Dayton, the county's September 7, 2025 residential code adoption applies to a kitchen alteration.",
      },
      {
        question: 'Does the same department inspect a Dayton kitchen?',
        answer:
          'For a confirmed Howard County parcel in Dayton, the Department of Inspections, Licenses and Permits accepts the kitchen filing and inspects buildings for code compliance.',
      },
    ],
    paragraphs: [
      'Kitchen remodeling in Dayton, MD starts from the 21036 house we measure, including how the appliances already sit.',
      'We lock the Dayton kitchen layout on site before cabinets are ordered. New circuits in this Dayton kitchen stay with an electrician.',
      'The Dayton kitchen price is a free written estimate after a site walk.',
    ],
  },
  'bathrooms-dayton-md': {
    h1: 'Bathroom Remodeling in Dayton, MD',
    metaTitle: 'Bathroom Remodel Dayton MD | Real Elite',
    metaDescription:
      'Bathroom Remodeling in Dayton, MD. The shower pan is measured first, then priced with a free written estimate after a site walk.',
    townTaggedPhotosOnly: true,
    faqs: [
      {
        question: 'Who answers plumbing questions for a Dayton bathroom?',
        answer:
          'For a confirmed Howard County parcel in Dayton, plumbing and mechanical questions about a bathroom can go to 410-313-1840. Building questions can go to 410-313-1810.',
      },
      {
        question: 'Can a Dayton bathroom filing go in on an Energy Saving Day?',
        answer:
          'For a confirmed Howard County parcel in Dayton, Howard County says Energy Saving Days do not stop electronic bathroom permit submissions.',
      },
    ],
    paragraphs: [
      'Bathroom remodeling in Dayton, MD is scoped from the existing bath we measure, including the shower pan.',
      'Waterproofing for this Dayton bath is written into the scope before work starts. Circuits in this Dayton bath stay with an electrician.',
      'A Dayton bathroom is priced with a free written estimate after a site walk.',
    ],
  },
};

/**
 * The most specific published URL for a service in a given area: the
 * service+area page when one exists, the service pillar otherwise.
 *
 * Derived from CONTENT because CONTENT is exactly what the combo route's
 * generateStaticParams publishes, so this can never return a path that 404s.
 *
 * It replaced a hardcoded allowlist in CityPageTemplate — four service slugs
 * crossed with four city slugs — which had gone badly stale: twenty areas have
 * published service+area pages, so most area pages were sending visitors and
 * internal links to the generic pillar while their own local page went
 * unlinked. The Northern Virginia hub pointed at /services/basements rather
 * than /services/basements/northern-virginia, the regional page the altitude
 * plan is built around.
 *
 * Lives here rather than in the template because "which URL represents this
 * service in this area" is a fact about what is published, not about layout —
 * and a pure function is testable without rendering a page.
 */
/**
 * Does this combo's own copy quote a dollar figure?
 *
 * Used to decide whether the generic `SERVICE_DATA.investment` tiers should
 * render alongside it. Those tiers describe the Eastern Panhandle home market
 * and understate the premium markets badly: basements top out at
 * "$90k – $140k+" while the Great Falls page publishes $250,000–$350,000 as a
 * TYPICAL build, and bathrooms top out at "$45k – $75k+" against Great Falls'
 * published $100,000–$200,000+. A page showing both tells a $250,000 buyer two
 * incompatible things about the same job.
 *
 * Codex found this on the regional basement page, where it is sharpest because
 * that page's snippet asserts a regional band — but it already shipped on
 * thirty-seven premium combos.
 *
 * Deliberately NOT a blanket premium check. Loudoun pages that publish only
 * official permit fees (Typical Deck $265, Typical Basement $65, additions
 * $395) must keep the generic tiers — those fees are not a job range.
 * Suppressing the block there would remove information rather than a
 * contradiction.
 *
 * The real fix is market-specific investment data in SERVICE_DATA, which is a
 * schema change and its own PR. This stops the contradiction reaching a reader
 * without inventing a number, which CLAUDE.md forbids.
 */
/**
 * The ids of the unconfirmed operational claims this combo's OWN localized
 * copy already publishes.
 *
 * Used per-bullet: the combo template may render a trust bullet only when the
 * page's copy already makes every claim that bullet would introduce.
 *
 * ## Why this exists, and the argument it replaces
 *
 * I gated the template's bullets on `market === 'premium'` and justified it by
 * specificity: a promise scoped to the exact service and town is worse in a
 * dispute than the same promise in a sitewide banner. Codex refuted that on
 * the pages the gate actually affects, and it was right. THIRTY-SIX of the
 * forty-seven premium combos already make those promises in their own
 * paragraphs — copy scoped to the exact service and town. On those pages the
 * bullets add nothing in kind, so withholding them reduces nothing and only
 * churns live copy.
 *
 * So the gate now acts where it reduces exposure and nowhere else:
 *
 * - home market → bullets render, unchanged.
 * - premium, own copy makes claims → bullets render. Unchanged from what
 * ships today, and `claims.ts` stays the accurate retraction worklist
 * rather than being partially pre-applied by template logic.
 * - premium, own copy makes none → bullets withheld. Here the template IS
 * the only source of the town-and-service-scoped promise, which is the
 * case the specificity argument was always about. Eleven existing pages,
 * and every new premium page — including
 * /services/basements/northern-virginia, whose copy was written clean.
 *
 * That last line is the one that matters: the original finding on #146 was a
 * NEW url publishing unconfirmed claims, and this keeps them off one.
 *
 * ## Why this returns ids rather than a boolean
 *
 * It was a boolean — "does the copy make ANY unconfirmed claim" — and I called
 * the resulting coarseness an acceptable stopping point. Codex showed it was
 * not, with the case I had underweighted: a NEW premium combo whose copy
 * carries only an unrelated claim such as `active-work-timeline` would satisfy
 * that predicate and be handed all four bullets, none of which its copy made.
 * That defeats the new-page boundary, which is the gate's whole remaining
 * justification. `bathrooms-ashburn-va` is the existing page that shows the
 * classification.
 *
 * So the question is asked per bullet, against the claims that bullet would
 * introduce. A bullet carrying two claims needs BOTH already present — half
 * the bullet's copy being pre-existing does not license the other half.
 *
 * This is still a workaround for a decision that has not been made. The real
 * fix is the owner ruling on the seven claims in claims.ts: confirm them and
 * every gate comes out, retract them and that file is the worklist.
 */
export function unconfirmedClaimIdsInCombo(serviceSlug: string, areaSlug: string): string[] {
  const entry = CONTENT[`${serviceSlug}-${areaSlug}` as keyof typeof CONTENT];
  if (!entry) return [];
  return claimsFoundIn(JSON.stringify(entry))
    .filter((c) => c.status === 'unconfirmed')
    .map((c) => c.id);
}

/**
 * County permit fees ($65, $265, $395) are not job pricing. Treating any
 * `$` figure as a published range hid the generic investment block on
 * Loudoun pages whose only dollars are official Typical / full-plans fees.
 * A figure at or under this floor is incidental; above it is a project range.
 */
const JOB_PRICING_FLOOR = 25_000;

export function comboPublishesPricing(serviceSlug: string, areaSlug: string): boolean {
  const entry = CONTENT[`${serviceSlug}-${areaSlug}` as keyof typeof CONTENT];
  if (!entry) return false;
  const figures = (JSON.stringify(entry).match(/\$[\d,]+/g) ?? []).map((f) =>
    Number(f.replace(/[$,]/g, ''))
  );
  return figures.some((n) => n > JOB_PRICING_FLOOR);
}

export function serviceHrefForArea(serviceSlug: string, areaSlug: string): string {
  return `${serviceSlug}-${areaSlug}` in CONTENT
    ? `/services/${serviceSlug}/${areaSlug}`
    : // Not `/services/${serviceSlug}` — paving's pillar is `/paving`, and
      // interpolating the slug here put a 308 on all 26 area pages.
      servicePillarHref(serviceSlug);
}
