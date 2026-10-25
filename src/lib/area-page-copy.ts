import {
  childAreasOf,
  formatAreaPlace,
  getServiceArea,
  type CityDataEntry,
  type ServiceArea,
} from '@/lib/constants';
import { paHicRegistrationLine } from '@/lib/claims';

const LEAD_LABEL: Record<string, string> = {
  kitchens: 'kitchens',
  bathrooms: 'primary suites',
  basements: 'lower levels',
  additions: 'additions',
  decks: 'decks and outdoor living',
  'outdoor-living': 'outdoor living',
  remodeling: 'whole-home remodeling',
  roofing: 'roofing',
  siding: 'siding',
};

function leadList(slugs: readonly string[]): string {
  return slugs
    .map((slug) => LEAD_LABEL[slug])
    .filter((label): label is string => Boolean(label))
    .slice(0, 5)
    .join(', ');
}

/** ZIP codes and road numbers already written in the area description. */
export function minedPlaceTokens(description: string): string[] {
  const found = [
    ...(description.match(/\b\d{5}\b/g) ?? []),
    ...(description.match(/\b(?:Route|Interstate|I-|MD|US)\s?-?\d+\b/g) ?? []),
  ];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const token of found) {
    const key = token.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(token);
  }
  return out.slice(0, 8);
}

function parentArea(area: ServiceArea): ServiceArea | null {
  return area.parent ? (getServiceArea(area.parent) ?? null) : null;
}

/**
 * Town-to-county (or county-to-town) sentence. Facts are the catalog parent
 * and child rows, not a new claim.
 */
export function areaRelationshipSentence(area: ServiceArea): string {
  const parent = parentArea(area);
  const children = childAreasOf(area.slug);
  if (children.length > 0) {
    const names = children
      .slice(0, 8)
      .map((child) => child.city)
      .join(', ');
    const inside = parent ? ` It sits inside ${formatAreaPlace(parent)}.` : '';
    const label = area.kind === 'region' ? 'Pages inside it include' : 'Town pages inside it include';
    return `${area.city} is the wider page. ${label} ${names}.${inside}`;
  }
  if (parent) {
    return `${area.city} has its own service-area page inside ${formatAreaPlace(parent)}. Use the county page for the wider market and this page for ${area.city} only.`;
  }
  return `${area.city} is its own service area in ${area.state}.`;
}

/**
 * Local block rendered above the shared description.
 * Neighborhoods, lead services, and road/ZIP tokens come from the existing
 * city record.
 */
export function areaLocalParagraphs(area: ServiceArea, data: CityDataEntry): string[] {
  const paragraphs = [areaRelationshipSentence(area)];
  const hoods = data.neighborhoods.slice(0, 6).join(', ');
  const leads = leadList(data.marketEmphasis);
  const tokens = minedPlaceTokens(data.description);

  if (hoods) {
    paragraphs.push(`Places named for ${area.city}: ${hoods}.`);
  }
  if (leads) {
    paragraphs.push(`Design-build work in ${area.city} leads with ${leads}.`);
  }
  if (tokens.length > 0) {
    paragraphs.push(`Roads and ZIP codes already in the ${area.city} description: ${tokens.join(', ')}.`);
  }
  return paragraphs;
}

export function comboHeroLead(area: ServiceArea, serviceTitle: string): string {
  const parent = parentArea(area);
  const children = childAreasOf(area.slug);
  if (children.length > 0) {
    const names = children
      .slice(0, 6)
      .map((child) => child.city)
      .join(', ');
    const noun = area.kind === 'region' ? 'Pages inside it include' : 'Town pages include';
    return `${serviceTitle} in ${area.city} is the wider market. ${noun} ${names}.`;
  }
  if (parent) {
    return `${serviceTitle} in ${area.city} is the town page. ${formatAreaPlace(parent)} is the wider market.`;
  }
  return `${serviceTitle} in ${area.city}. The price for this house is a written estimate.`;
}

export function areaProcessLine(city: string): string {
  return `A ${city} project uses a written scope, then the build, then a final walkthrough.`;
}

export function areaAssuranceLine(city: string): string {
  return `The ${city} estimate is where scope, documents, and site rules are discussed.`;
}

export function areaHeroSub(area: ServiceArea, consultation: boolean): string {
  if (consultation) {
    return `Design-build remodeling for ${area.city} homes covers kitchens, primary suites, lower levels, additions, and outdoor living.`;
  }
  return `Premium remodeling for ${area.city} homeowners starts with a written estimate. Project scope is discussed at the estimate.`;
}

export function areaServeAnswer(area: ServiceArea): string {
  const children = childAreasOf(area.slug);
  const named = children
    .slice(0, 5)
    .map((child) => child.city)
    .join(', ');
  const where = named
    ? `Yes. Real Elite Contracting works in ${area.city}, including ${named}.`
    : `Yes. Real Elite Contracting works in ${area.city}.`;
  const credential =
    area.state === 'MD'
      ? `${area.city} stays in the Maryland service area.`
      : area.state === 'PA'
        ? paHicRegistrationLine()
        : area.state === 'WV'
          ? 'WV Contractor License WV062432.'
          : 'Virginia Class A Contractor 2705198604 (HIC).';
  return `${where} ${credential} The office is in Martinsburg.`;
}

export function areaServicesAnswer(area: ServiceArea, data: CityDataEntry): string {
  const leads = leadList(data.marketEmphasis) || 'kitchens, primary suites, and lower levels';
  return `In ${area.city}, design-build work leads with ${leads}.`;
}

export function areaQuoteAnswer(city: string): string {
  return `Roofing in ${city} can start with the Instant Roof Quote for a ballpark from the address. Every other ${city} project is a written estimate.`;
}

export function areaOwnerAnswer(city: string): string {
  return `The ${city} work is run by brothers Jose and Miguel. Miguel is a U.S. military veteran and Purple Heart recipient.`;
}

export function areaConsultationLine(city: string): string {
  return `A phone consultation about a ${city} project covers the house, the scope, and the fit.`;
}

export function areaSameWeekLine(city: string): string {
  return `${city} sits inside the primary service radius, so on-site visits are typically scheduled within the same week.`;
}
