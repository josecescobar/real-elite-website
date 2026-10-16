import fs from 'node:fs';
import path from 'node:path';
import { generalContractorAreaServed } from './area-served';
import { getAllPosts } from './blog';
import {
  ALL_SERVICE_AREAS,
  BUSINESS,
  CITY_DATA,
  SERVICES,
  formatAreaPlace,
  servicePillarHref,
  type ServiceArea,
} from './constants';
import { DESIGN_BUILD_PROCESS } from './design-build-process';
import { PERMIT_GUIDES } from './permit-guides';
import { SERVICE_DATA } from './services-data';

/**
 * Business facts already published in public/llms.txt. Carried verbatim.
 * Do not add licenses, ratings, dates, or prices here.
 */
const BUSINESS_FACTS = `# Real Elite Contracting

> Family-run general contractor serving West Virginia's Eastern Panhandle,
> Frederick County MD, Winchester VA, and Loudoun County / Northern Virginia.
> Remodeling and exterior craftsmanship — "Military Precision. Civilian Excellence."

Real Elite Contracting holds WV Contractor License WV062432, Virginia Class A
Contractor 2705198604 (HIC, residential) and Pennsylvania Home Improvement
Contractor PA225060. Family-run by brothers Jose and Miguel. Miguel
is a U.S. military veteran and Purple Heart recipient. No federal veteran
certification is held. There is no publicly published founding date, and the
company does not display fabricated review ratings: star/aggregate ratings appear only
when mirrored from the verified Google Business Profile.

## Contact & facts
- Phone: (681) 534-5515
- Email: info@realelitecontracting.com
- Base: Martinsburg, WV 25405 (Eastern Panhandle)
- Hours: Mon–Fri 7:00 AM–6:00 PM, Sat 8:00 AM–2:00 PM
- Free written estimates; a real project lead responds after reviewing your request.
- Instant AI roof quote: ${BUSINESS.url}/instant-roof-quote`;

const PROOF = `## Proof
- Project photography (detailed case studies awaiting confirmation): ${BUSINESS.url}/projects
- Review Center (links to Google; on-site quotes awaiting confirmation): ${BUSINESS.url}/reviews
- How we work (the process): ${BUSINESS.url}/process`;

function oneLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function firstSentence(text: string): string {
  const flat = oneLine(text);
  const sentence = flat.split(/(?<=\.)\s/)[0];
  return sentence || flat;
}

function areaDescription(area: ServiceArea): string {
  const data = CITY_DATA[area.slug];
  if (data?.seoDescription) return oneLine(data.seoDescription);
  if (data?.description) return firstSentence(data.description);
  return formatAreaPlace(area);
}

function countyDescription(name: string, state: string): string {
  const area = ALL_SERVICE_AREAS.find((row) => row.city === name && row.state === state);
  if (area) return areaDescription(area);
  const guide = PERMIT_GUIDES.find((row) => row.county === name && row.state === state);
  if (guide) return oneLine(guide.cardBlurb);
  for (const row of ALL_SERVICE_AREAS) {
    if (row.state !== state) continue;
    const text = CITY_DATA[row.slug]?.description ?? '';
    const match = text.match(/county seat of ([A-Z][A-Za-z]+ County)/);
    if (match?.[1] !== name) continue;
    return firstSentence(text);
  }
  return `${name}, ${state}`;
}

function serviceDescription(slug: string, fallback: string): string {
  const meta = SERVICE_DATA[slug]?.metaDescription;
  return oneLine(meta ?? fallback);
}

function serviceLines(): string {
  return SERVICES.map((service) => {
    const href = `${BUSINESS.url}${servicePillarHref(service.slug)}`;
    return `- ${service.title}: ${serviceDescription(service.slug, service.description)} ${href}`;
  }).join('\n');
}

function countyLines(): string {
  return generalContractorAreaServed()
    .filter((node) => node['@type'] === 'AdministrativeArea')
    .map((node) => {
      const guide = PERMIT_GUIDES.find(
        (row) => row.county === node.name && row.state === node.containedInPlace.name,
      );
      const href = guide
        ? `${BUSINESS.url}/permit-guides/${guide.slug}`
        : `${BUSINESS.url}/service-areas`;
      return `- ${node.name}, ${node.containedInPlace.name}: ${countyDescription(node.name, node.containedInPlace.name)} ${href}`;
    })
    .join('\n');
}

function areaLines(): string {
  return ALL_SERVICE_AREAS.map((area) => {
    return `- ${formatAreaPlace(area)}: ${areaDescription(area)} ${BUSINESS.url}/service-areas/${area.slug}`;
  }).join('\n');
}

function permitLines(): string {
  const guides = PERMIT_GUIDES.map((guide) => {
    return `- ${guide.h1}: ${oneLine(guide.cardBlurb)} ${BUSINESS.url}/permit-guides/${guide.slug}`;
  }).join('\n');
  return `${guides}
- All permit guides: Our county permit guides cover decks, basements, bathrooms, kitchens, roofs, and additions in Virginia, Maryland, West Virginia, and Pennsylvania. ${BUSINESS.url}/permit-guides`;
}

function blogLines(): string {
  const posts = getAllPosts()
    .map((post) => {
      const description = oneLine(post.seoDescription ?? post.excerpt);
      return `- ${post.title}: ${description} ${BUSINESS.url}/blog/${post.slug}`;
    })
    .join('\n');
  return `${posts}
- All resources: ${BUSINESS.url}/resources`;
}

/** Compact /llms.txt. Facts above the generated lists are the previous file, verbatim. */
export function buildLlmsTxt(): string {
  return `${BUSINESS_FACTS}

## Services
${serviceLines()}

${PROOF}

## Counties
${countyLines()}

## Service areas
${areaLines()}

## Permit guides
${permitLines()}

## Blog guides
${blogLines()}
`;
}

function processSection(): string {
  return DESIGN_BUILD_PROCESS.map((step) => {
    const detail = step.detail.map((paragraph) => oneLine(paragraph)).join(' ');
    return `### ${step.step} ${step.title}
${oneLine(step.summary)} ${detail} Deliverable: ${oneLine(step.deliverable)}`;
  }).join('\n\n');
}

/** Longer /llms-full.txt built only from pages and modules the site already publishes. */
export function buildLlmsFullTxt(): string {
  const visit = DESIGN_BUILD_PROCESS[0];
  return `${BUSINESS_FACTS}

## Services
${serviceLines()}

## Areas
### Counties
${countyLines()}

### Places
${areaLines()}

## Permit guides
${permitLines()}

## Blog guides
${blogLines()}

## Process
How a design-build project runs: ${BUSINESS.url}/process

${processSection()}

## Free site visits
- Free written estimates; a real project lead responds after reviewing your request.
- ${oneLine(visit.summary)}
- ${oneLine(visit.detail[1] ?? visit.detail[0])}
- Request a written estimate: ${BUSINESS.url}/estimate
- Contact: ${BUSINESS.url}/contact

## Contact
- Phone: (681) 534-5515
- Email: info@realelitecontracting.com
- Base: Martinsburg, WV 25405 (Eastern Panhandle)
- Hours: Mon–Fri 7:00 AM–6:00 PM, Sat 8:00 AM–2:00 PM
- ${BUSINESS.url}/contact

${PROOF}
`;
}

export function writeLlmsFiles(dir = path.join(process.cwd(), 'public')): { llms: string; full: string } {
  const llms = path.join(dir, 'llms.txt');
  const full = path.join(dir, 'llms-full.txt');
  fs.writeFileSync(llms, buildLlmsTxt());
  fs.writeFileSync(full, buildLlmsFullTxt());
  return { llms, full };
}
