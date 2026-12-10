import {
  SERVICE_AREA_MAP_CONTEXT_PATH,
  SERVICE_AREA_MAP_REGIONS,
  SERVICE_AREA_MAP_STATE_LINES,
  SERVICE_AREA_MAP_TOWNS,
  SERVICE_AREA_MAP_VIEWBOX,
} from '@/data/service-area-map';
import { MAP_REGIONS, regionBySlug } from '@/lib/service-area-map-regions';

const NAVY = '#011B33';
const CHAMPAGNE = '#D6B285';

/** Label side per town so names never collide (viewBox units). */
const LABEL: Record<string, { dx: number; dy: number; anchor: 'start' | 'end' | 'middle' }> = {
  Martinsburg: { dx: -10, dy: 6, anchor: 'end' },
  'Charles Town': { dx: -10, dy: 6, anchor: 'end' },
  'Berkeley Springs': { dx: 6, dy: -12, anchor: 'end' },
  Winchester: { dx: -10, dy: 6, anchor: 'end' },
  Leesburg: { dx: -10, dy: -6, anchor: 'end' },
  Warrenton: { dx: 10, dy: 6, anchor: 'start' },
  Fairfax: { dx: -10, dy: 6, anchor: 'end' },
  Arlington: { dx: 10, dy: 20, anchor: 'start' },
  Rockville: { dx: 4, dy: 26, anchor: 'middle' },
  Frederick: { dx: 10, dy: -6, anchor: 'start' },
  Hagerstown: { dx: 10, dy: -8, anchor: 'start' },
  Columbia: { dx: 10, dy: 6, anchor: 'start' },
  Chambersburg: { dx: 10, dy: 6, anchor: 'start' },
};

/**
 * Static SVG of the counties we serve. A server component with no client JS:
 * the map is visible with scripts off, hover and keyboard focus are CSS-only,
 * and each county is a real link to its existing service-area page. The checker highlights a county by setting data-active on the
 * wrapper (see ServiceAreaFinder), which the generated CSS below matches.
 */
export default function ServiceAreaMap() {
  const { width, height } = SERVICE_AREA_MAP_VIEWBOX;
  const css = MAP_REGIONS.map(
    (r) => `[data-active="${r.slug}"] [data-region="${r.slug}"] path{fill:${CHAMPAGNE};stroke:${NAVY};stroke-width:2.5}` +
      // Keyboard focus on the highlighted county must still read: invert it (navy fill, champagne ring). Higher specificity than the active rule above.
      `[data-active="${r.slug}"] [data-region="${r.slug}"]:focus-visible path{fill:${NAVY};stroke:${CHAMPAGNE};stroke-width:5;paint-order:stroke}`
  ).join('');
  return (
    <figure className="m-0">
      <style>{css}</style>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="group"
        aria-labelledby="svc-map-title svc-map-desc"
        className="w-full h-auto rounded-lg bg-[#eef1f4]"
        data-testid="service-area-map"
      >
        <title id="svc-map-title">Map of the counties Real Elite Contracting serves</title>
        <desc id="svc-map-desc">
          Counties in Virginia, Maryland, West Virginia and Pennsylvania that we serve are shaded
          navy. Each county links to its service area page.
        </desc>
        <path d={SERVICE_AREA_MAP_CONTEXT_PATH} fill="#dde2e8" stroke="#ffffff" strokeWidth={1} />
        {SERVICE_AREA_MAP_REGIONS.map((r) => {
          const meta = regionBySlug(r.slug);
          if (!meta) return null;
          const name = `${meta.label}, ${meta.state}`;
          return (
            <a
              key={r.slug}
              href={`/service-areas/${meta.pageSlug}`}
              data-region={r.slug}
              aria-label={`${name}: we serve this area. Open the service area page.`}
              className="group outline-none cursor-pointer"
            >
              <title>{name}</title>
              <path
                d={r.d}
                fill={NAVY}
                stroke="#ffffff"
                strokeWidth={1.5}
                className="transition-colors group-hover:fill-[#D6B285] group-focus-visible:fill-[#D6B285] group-focus-visible:stroke-[#011B33] group-focus-visible:stroke-[3px]"
              />
            </a>
          );
        })}
        <path d={SERVICE_AREA_MAP_STATE_LINES} fill="none" stroke="#8a97a6" strokeWidth={1.2} pointerEvents="none" />
        <g pointerEvents="none" aria-hidden="true">
          {SERVICE_AREA_MAP_TOWNS.map((t) => {
            const l = LABEL[t.name] ?? { dx: 10, dy: 6, anchor: 'start' as const };
            return (
              <g key={t.name}>
                <circle cx={t.x} cy={t.y} r={5} fill={CHAMPAGNE} stroke={NAVY} strokeWidth={2} />
                <text
                  x={t.x + l.dx}
                  y={t.y + l.dy}
                  textAnchor={l.anchor}
                  fontSize={20}
                  fontWeight={700}
                  fontFamily="inherit"
                  fill="#0b1f33"
                  stroke="#ffffff"
                  strokeWidth={5}
                  paintOrder="stroke"
                  strokeLinejoin="round"
                >
                  {t.name}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      <figcaption className="mt-3 text-sm text-charcoal-600">
        <span className="inline-block w-3 h-3 align-middle mr-1.5 rounded-sm" style={{ background: NAVY }} aria-hidden="true" />
        Counties we serve. Tap or hover a county to see its page.
      </figcaption>
    </figure>
  );
}
