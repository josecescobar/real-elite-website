/**
 * Town-first service URLs: /service-areas/{town}/{service}.
 *
 * Copy is assembled from pages that already exist. This file holds only the
 * fields that are not already a single source elsewhere:
 * - titles and descriptions (unique SERP fields for these URLs)
 * - cost-guide excerpts (the matching blog post)
 * - which service-page FAQs to repeat
 *
 * The route template reads the town blurb from CITY_DATA, the scope list from SERVICE_DATA. Do not add prices,
 * timelines, headcount, awards, or years in business here.
 */

import { CITY_DATA, ALL_SERVICE_AREAS, type ServiceArea } from '@/lib/constants';
import type { FeaturedServiceSlug, ComboCitySlug } from '@/lib/service-city-content';
import { SERVICE_DATA, type ServiceFAQ } from '@/lib/services-data';
import type { ConsultationProjectType } from '@/lib/cta-intent';

export type TownServiceSlug = 'basements' | 'kitchens';
export type TownSlug = 'ashburn-va' | 'leesburg-va';

export type GuideFaq = { question: string; answer: string };

export type TownServicePage = {
  townSlug: TownSlug;
  serviceSlug: TownServiceSlug;
  /** Visible H1. One per page. */
  h1: string;
  /** <title>, kept inside the 60-character SERP budget. */
  title: string;
  /** Meta description, kept at or under 160 characters. */
  description: string;
  /** Questions copied from SERVICE_DATA[service].faqs, in render order. */
  serviceFaqQuestions: readonly string[];
  /**
   * Sentences taken from the matching cost guide. Not Real Elite price lists.
   * Third-party ranges stay attributed the way the guide attributes them.
   */
  costParagraphs: readonly string[];
  /** Q&A copied from the matching cost guide. */
  guideFaqs: readonly GuideFaq[];
  costGuideSlug: string;
  costGuideLabel: string;
  /** Local planning copy when this page answers a different intent from the service page. */
  planningParagraphs: readonly string[];
  serviceLinkLabel: string;
};

const BASEMENT_GUIDE = 'basement-remodeling-cost-ashburn-leesburg-2026';
const KITCHEN_GUIDE = 'kitchen-remodel-cost-loudoun-county-2026';

const BASEMENT_SERVICE_FAQS = [
  'Is my basement a candidate for finishing?',
  'Do I need egress windows?',
  'Can I add a bathroom or wet bar?',
  'Will the basement be warm enough?',
  'Do I need a permit to finish a basement in Loudoun County?',
] as const;

const KITCHEN_SERVICE_FAQS = [
  'How long does a kitchen remodel take?',
  'Can I live in my house during the kitchen remodel?',
  'Do you handle the appliance install?',
  'What cabinetry brands do you work with?',
] as const;

const BASEMENT_RANGES =
  "Mayflower Virginia publishes Northern Virginia basement tiers of $55,000–$65,000 essential, $85,000–$110,000 premium, and $150,000–$300,000 or more luxury. These are one contractor's planning ranges, not Real Elite prices or a Loudoun County average. Denny + Gardner describes an overall labor-and-materials range of about $50,000 to upward of $100,000 for an upscale renovation, with waste disposal, equipment, design, and permits as other budget considerations. The sources use different scopes and exclusions, so use them only to frame the conversation.";

const BASEMENT_ELECTRICAL =
  "Real Elite does not take electrical work. Include the separately licensed electrical provider's scope in the overall plan so a remodeling estimate does not leave that part unaccounted for.";

const KITCHEN_RANGES =
  "HomeAdvisor reports a national kitchen remodel average of $26,945 and a typical range of $14,589–$41,559, while its total-makeover category runs $65,000–$130,000 or more. These are national reference figures, not measured Loudoun averages or Real Elite quotes. A 2025 DMV report from Four Seasons Home Improvement lists $28,500 for a minor midrange kitchen and $72,000 for a major upscale kitchen. Those are that publisher's regional benchmarks, not a ceiling for a custom kitchen.";

const KITCHEN_ELECTRICAL =
  'Real Elite does not take electrical work. Identify the separately licensed electrical provider and its scope before agreeing to the project.';

const KITCHEN_PERMIT_FEE =
  "Loudoun's Residential Additions and Alterations page lists an alteration building fee of 1% of construction cost plus $130 for plan review, and it requires structural details and applicable trade permits. This is not a flat fee for every kitchen remodel.";

const KITCHEN_PERMITS_ASHBURN = `${KITCHEN_PERMIT_FEE} Ashburn is unincorporated Loudoun County, so building and zoning run through LandMARC. ${KITCHEN_ELECTRICAL}`;

const KITCHEN_PERMITS_LEESBURG = `${KITCHEN_PERMIT_FEE} For a home inside an incorporated town, that county page requires an approved town zoning permit with the application. A Leesburg mailing address alone does not determine the parcel's jurisdiction. ${KITCHEN_ELECTRICAL}`;

export const TOWN_SERVICE_PAGES: readonly TownServicePage[] = [
  {
    townSlug: 'ashburn-va',
    serviceSlug: 'basements',
    h1: 'Planning a Basement Remodel in Ashburn, VA',
    title: 'Ashburn, VA Basement Remodel Budget Guide | Real Elite',
    description:
      'Plan an Ashburn basement budget around the rooms you want. Compare published ranges and check moisture, window wells and HOA review before requesting bids.',
    serviceLinkLabel: 'Basement remodeling in Ashburn and free estimates',
    planningParagraphs: [
      'Sketch the family room first, then mark any proposed bath or bedroom. Ask for separate estimates for the open space, plumbing and new exterior openings so you can see what each room adds.',
      'In Ashburn, note any signs of water and measure the height below ducts and beams. If a bedroom needs a new window well, flag that exterior change for your HOA and include it in the plans for Loudoun County.',
    ],
    serviceFaqQuestions: BASEMENT_SERVICE_FAQS,
    costParagraphs: [BASEMENT_RANGES, BASEMENT_ELECTRICAL],
    guideFaqs: [
      {
        question: 'Does the HOA matter for an indoor basement project in Ashburn?',
        answer:
          "Confirm the association's rules. A new window well, exterior opening, or walkout should be reviewed as an exterior change. A county permit is not HOA approval.",
      },
    ],
    costGuideSlug: BASEMENT_GUIDE,
    costGuideLabel: 'Basement remodeling cost in Ashburn and Leesburg',
  },
  {
    townSlug: 'ashburn-va',
    serviceSlug: 'kitchens',
    h1: 'Planning a Kitchen Remodel in Ashburn, VA',
    title: 'Ashburn, VA Kitchen Remodel Budget Guide | Real Elite',
    description:
      'Budget for an Ashburn kitchen remodel. Compare cabinet and counter choices, see published cost ranges and check LandMARC and HOA steps for layout changes.',
    serviceFaqQuestions: KITCHEN_SERVICE_FAQS,
    costParagraphs: [KITCHEN_RANGES, KITCHEN_PERMITS_ASHBURN],
    guideFaqs: [
      {
        question: 'Can I use the national average as my Ashburn kitchen budget?',
        answer:
          'Use it as context. A quote is useful only when it describes the layout, selections, existing conditions, allowances, and exclusions. These national figures are not measured Loudoun averages or Real Elite quotes.',
      },
    ],
    costGuideSlug: KITCHEN_GUIDE,
    costGuideLabel: 'Kitchen remodel cost in Loudoun County',
    serviceLinkLabel: 'Kitchen remodeling in Ashburn and free estimates',
    planningParagraphs: [
      'Planning an Ashburn kitchen starts with three lists: what stays, what moves, and what changes outside. Cabinet and counter selections belong on the first pass, alongside any proposed wall opening or sink relocation.',
      'For Brambleton, Broadlands, One Loudoun, Ashburn Farm, or Belmont Greene, identify the association before proposing a window change. Ashburn uses Loudoun County’s LandMARC process, while an association decision remains a separate approval.',
      'Use the attributed ranges below to prepare budget questions rather than select a fixed package. For a measured layout, cabinet scope, and written estimate for the house, continue to our Ashburn kitchen remodeling service page.',
    ],
  },
  {
    townSlug: 'leesburg-va',
    serviceSlug: 'basements',
    h1: 'Planning a Basement Remodel in Leesburg, VA',
    title: 'Leesburg, VA Basement Remodel Budget Guide | Real Elite',
    description:
      'Build a Leesburg basement budget by comparing an open family room with a bedroom or bath. Check town boundaries and window options before you price the work.',
    serviceLinkLabel: 'Basement remodeling in Leesburg and free estimates',
    planningParagraphs: [
      'Start with the parcel. A Leesburg mailing address can fall outside town limits. Confirm which zoning office handles the property before including application costs in your budget.',
      'Mark existing windows and plumbing on a sketch. Compare the cost of keeping the space open with adding a bedroom or bath. Ask each bidder to list any window well, drainage and plumbing work separately.',
    ],
    serviceFaqQuestions: BASEMENT_SERVICE_FAQS,
    costParagraphs: [BASEMENT_RANGES, BASEMENT_ELECTRICAL],
    guideFaqs: [
      {
        question: 'Does a Leesburg address always mean town zoning?',
        answer:
          "Confirm the parcel's jurisdiction. The county's town-zoning instruction applies to property within an incorporated town, not simply to the postal city on an address. Lansdowne and River Creek often carry a Leesburg address and sit in unincorporated Loudoun.",
      },
      {
        question: 'Can a basement bedroom use the existing window?',
        answer:
          "Have the proposed escape arrangement checked against the applicable requirements before calling the room a bedroom. An existing window's presence alone does not establish compliance.",
      },
    ],
    costGuideSlug: BASEMENT_GUIDE,
    costGuideLabel: 'Basement remodeling cost in Ashburn and Leesburg',
  },
  {
    townSlug: 'leesburg-va',
    serviceSlug: 'kitchens',
    h1: 'Planning a Kitchen Remodel in Leesburg, VA',
    title: 'Leesburg, VA Kitchen Remodel Budget Guide | Real Elite',
    description:
      'Plan a Leesburg kitchen remodel with a cabinet and layout checklist, published budget ranges and local permit questions to ask before comparing estimates.',
    serviceLinkLabel: 'Kitchen remodeling in Leesburg and free estimates',
    planningParagraphs: [
      'Price two layouts on the same cabinet and counter allowance. Keep the sink and walls in place on the first sketch. On the second, mark each moved fixture or wall so the bids show what the new layout costs.',
      'For a house inside Leesburg town limits, account for town zoning before the county building permit. Ask whether a proposed opening needs structural drawings and whether a window change needs association review.',
    ],
    serviceFaqQuestions: KITCHEN_SERVICE_FAQS,
    costParagraphs: [KITCHEN_RANGES, KITCHEN_PERMITS_LEESBURG],
    guideFaqs: [
      {
        question: 'Does a Leesburg mailing address decide the kitchen permit path?',
        answer:
          "No. A Leesburg mailing address alone does not determine the parcel's jurisdiction. Inside town limits, town zoning is approved before Loudoun County issues the building permit.",
      },
      {
        question: 'Can I use the national average as my Leesburg kitchen budget?',
        answer:
          'Use it as context. A quote is useful only when it describes the layout, selections, existing conditions, allowances, and exclusions. These national figures are not measured Loudoun averages or Real Elite quotes.',
      },
    ],
    costGuideSlug: KITCHEN_GUIDE,
    costGuideLabel: 'Kitchen remodel cost in Loudoun County',
  },
];

export function townServicePath(page: Pick<TownServicePage, 'townSlug' | 'serviceSlug'>): string {
  return `/service-areas/${page.townSlug}/${page.serviceSlug}`;
}

/** Matching contractor page, separate from the planning guide. */
export function contractorPath(
  page: Pick<TownServicePage, 'townSlug' | 'serviceSlug'>
): string {
  return `/services/${page.serviceSlug}/${page.townSlug}`;
}

export function townServiceComboKey(
  page: Pick<TownServicePage, 'townSlug' | 'serviceSlug'>
): `${FeaturedServiceSlug}-${ComboCitySlug}` {
  return `${page.serviceSlug}-${page.townSlug}`;
}

export function getTownServicePage(
  townSlug: string,
  serviceSlug: string
): TownServicePage | undefined {
  return TOWN_SERVICE_PAGES.find(
    (page) => page.townSlug === townSlug && page.serviceSlug === serviceSlug
  );
}

export function townServiceArea(page: TownServicePage): ServiceArea {
  const area = ALL_SERVICE_AREAS.find((entry) => entry.slug === page.townSlug);
  if (!area) {
    throw new Error(`Town service page names an unknown area: ${page.townSlug}`);
  }
  return area;
}

export function consultationTypeFor(serviceSlug: TownServiceSlug): ConsultationProjectType {
  return serviceSlug === 'basements' ? 'basement' : 'kitchen';
}

export function serviceFaqsFor(page: TownServicePage): ServiceFAQ[] {
  const data = SERVICE_DATA[page.serviceSlug];
  if (!data) {
    throw new Error(`No service data for ${page.serviceSlug}`);
  }
  return page.serviceFaqQuestions.map((question) => {
    const found = data.faqs.find((faq) => faq.question === question);
    if (!found) {
      throw new Error(`${page.serviceSlug} has no FAQ titled "${question}"`);
    }
    return found;
  });
}

/** Every sentence this URL adds or repeats, for the claims guard. */
export function collectTownServiceText(page: TownServicePage): string {
  const town = CITY_DATA[page.townSlug];
  const service = SERVICE_DATA[page.serviceSlug];
  const faqs = [...serviceFaqsFor(page), ...page.guideFaqs];
  return [
    page.h1,
    page.title,
    page.description,
    town?.description ?? '',
    ...(town?.neighborhoods ?? []),
    ...page.planningParagraphs,
    page.serviceLinkLabel,
    service?.scope.title ?? '',
    ...(service?.scope.items ?? []),
    ...page.costParagraphs,
    ...faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join('\n');
}
