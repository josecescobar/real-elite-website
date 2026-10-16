import {
  ALL_SERVICE_AREAS,
  CITY_DATA,
  GENERAL_CONTRACTOR_AREA_SERVED,
  areaSchemaType,
  type AreaState,
  type ServiceArea,
} from './constants';
import { PERMIT_GUIDES } from './permit-guides';

/**
 * One schema.org place in GeneralContractor / Service `areaServed`.
 *
 * Counties and regions stay `AdministrativeArea`. Incorporated `city` rows
 * are `City`. `town` rows stay `Place`: many of them are CDPs, and
 * `areaSchemaType` already refuses to call those cities. Every node carries
 * the catalog state in `containedInPlace`.
 */
export type AreaServedNode = {
  '@type': 'AdministrativeArea' | 'City' | 'Place';
  name: string;
  containedInPlace: { '@type': 'State'; name: AreaState };
};

function nodeType(area: ServiceArea): AreaServedNode['@type'] {
  if (areaSchemaType(area) === 'AdministrativeArea') return 'AdministrativeArea';
  if (area.kind === 'city') return 'City';
  return 'Place';
}

function fromArea(area: ServiceArea): AreaServedNode {
  return {
    '@type': nodeType(area),
    name: area.city,
    containedInPlace: { '@type': 'State', name: area.state },
  };
}

function placeKey(node: Pick<AreaServedNode, 'name' | 'containedInPlace'>): string {
  return `${node.name}|${node.containedInPlace.name}`;
}

function publishedAreaForLabel(label: string): ServiceArea {
  const parsed = label.match(/^(.*), ([A-Z]{2})$/);
  if (!parsed) throw new Error(`Unparseable areaServed label: ${label}`);
  const city = parsed[1];
  const state = parsed[2] as AreaState;
  const area = ALL_SERVICE_AREAS.find((row) => row.city === city && row.state === state);
  if (!area) throw new Error(`Legacy areaServed place is not a published area: ${label}`);
  return area;
}

/**
 * Counties named by a permit guide that links at least one published area
 * page. Combined labels ("Frederick County and Winchester") are skipped so
 * the node name stays a single county the guide actually uses.
 */
function countiesFromPublishedGuides(): AreaServedNode[] {
  const published = new Set(ALL_SERVICE_AREAS.map((area) => area.slug));
  const nodes: AreaServedNode[] = [];
  for (const guide of PERMIT_GUIDES) {
    if (!/ County$/.test(guide.county)) continue;
    if (!guide.areaSlugs.some((slug) => published.has(slug))) continue;
    nodes.push({
      '@type': 'AdministrativeArea',
      name: guide.county,
      containedInPlace: { '@type': 'State', name: guide.state },
    });
  }
  return nodes;
}

/**
 * Morgan County has a published town page and no county row or permit guide.
 * Berkeley Springs' existing description names it as the county seat.
 */
function countiesNamedAsSeat(): AreaServedNode[] {
  const nodes: AreaServedNode[] = [];
  for (const area of ALL_SERVICE_AREAS) {
    const text = CITY_DATA[area.slug]?.description ?? '';
    const match = text.match(/county seat of ([A-Z][A-Za-z]+ County)/);
    if (!match) continue;
    nodes.push({
      '@type': 'AdministrativeArea',
      name: match[1],
      containedInPlace: { '@type': 'State', name: area.state },
    });
  }
  return nodes;
}

/**
 * Sitewide areaServed, generated from published service-area rows.
 *
 * Order on the homepage and in the layout: the original 19 labels, then
 * every other published area in catalog order, then counties those pages
 * name that do not have their own area row. Nothing in the original 19 is
 * dropped.
 *
 * Pass the page's area on a service×city or service-area page. That place
 * moves to the front; the rest keep this order.
 */
function buildAreaServed(): AreaServedNode[] {
  const nodes: AreaServedNode[] = [];
  const seen = new Set<string>();
  const push = (node: AreaServedNode) => {
    const key = placeKey(node);
    if (seen.has(key)) return;
    seen.add(key);
    nodes.push(node);
  };

  for (const label of GENERAL_CONTRACTOR_AREA_SERVED) {
    push(fromArea(publishedAreaForLabel(label)));
  }
  for (const area of ALL_SERVICE_AREAS) push(fromArea(area));
  for (const county of countiesFromPublishedGuides()) push(county);
  for (const county of countiesNamedAsSeat()) push(county);
  return nodes;
}

let cachedAreaServed: AreaServedNode[] | null = null;

export function generalContractorAreaServed(focus?: ServiceArea | null): AreaServedNode[] {
  cachedAreaServed ??= buildAreaServed();
  if (!focus) return cachedAreaServed;
  const focusNode = fromArea(focus);
  const rest = cachedAreaServed.filter((node) => placeKey(node) !== placeKey(focusNode));
  return [focusNode, ...rest];
}
