import type { CSSProperties } from 'react';

/**
 * The drawn sample kitchen (an elevation, not a photo). Finishes arrive as CSS
 * custom properties on the <svg> (see `themeVars`), so repainting is a style
 * change with no re-layout. Pattern ids are `kv-*` and match `paint` values in
 * src/lib/kitchen-visualizer.ts.
 */

const FADE = { transition: 'fill .45s ease' } as const;
const fill = (name: string): CSSProperties => ({ ...FADE, fill: `var(${name})` });

type Pull = '' | 'v' | 'vl' | 'vt' | 'vtl' | 'h';

function Door({
  x, y, w, h, upper = false, pull = '', knobs,
}: {
  x: number; y: number; w: number; h: number; upper?: boolean; pull?: Pull; knobs: boolean;
}) {
  const colour = upper ? '--kv-up' : '--kv-lo';
  const grain = upper ? '--kv-gu' : '--kv-gl';
  const inset = h > 40 ? 8 : 6;
  const hw = { ...FADE, fill: 'var(--kv-hwc)' } as CSSProperties;
  let px = 0;
  let py = 0;
  let horizontal = false;
  if (pull === 'v') { px = x + w - 11; py = y + h / 2; }
  if (pull === 'vl') { px = x + 11; py = y + h / 2; }
  if (pull === 'vt') { px = x + w - 11; py = y + h - 26; }
  if (pull === 'vtl') { px = x + 11; py = y + h - 26; }
  if (pull === 'h') { px = x + w / 2; py = y + h / 2; horizontal = true; }
  const hasPull = pull !== '';
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={1.5} style={fill(colour)} stroke="rgba(0,0,0,.28)" strokeWidth={0.8} />
      <rect x={x} y={y} width={w} height={h} fill="url(#kv-grain)" style={{ opacity: `var(${grain})` }} />
      <rect x={x + inset} y={y + inset} width={w - 2 * inset} height={h - 2 * inset} fill="rgba(0,0,0,.05)" stroke="rgba(0,0,0,.22)" strokeWidth={0.8} />
      <path d={`M${x + inset + 1} ${y + h - inset - 1}V${y + inset + 1}H${x + w - inset - 1}`} fill="none" stroke="rgba(255,255,255,.38)" strokeWidth={1} />
      {hasPull && !knobs && !horizontal ? (
        <rect x={px - 1.75} y={py - 17} width={3.5} height={34} rx={1.7} style={hw} />
      ) : null}
      {hasPull && !knobs && horizontal ? (
        <rect x={px - 18} y={py - 1.7} width={36} height={3.5} rx={1.7} style={hw} />
      ) : null}
      {hasPull && knobs ? <circle cx={px} cy={py} r={3.6} style={hw} /> : null}
    </g>
  );
}

const VEINS = Array.from({ length: 6 }, (_, i) => 6 + i * 7);
const CALACATTA = Array.from({ length: 4 }, (_, i) => 10 + i * 22);
const ZELLIGE_TONES = ['#e9dfcb', '#e2d5bd', '#efe7d6', '#dccdb2', '#e6dac4', '#f1eadb'];
const ZELLIGE = [0, 1].flatMap((r) => [0, 1, 2].map((c) => ({ r, c, tone: ZELLIGE_TONES[(r * 3 + c) % 6] })));

/** Deterministic speckle so the server and client markup match. */
const SPECKLE = (() => {
  const dots: { x: number; y: number; r: number; tone: string }[] = [];
  let s = 7;
  for (let i = 0; i < 40; i++) {
    s = (s * 16807) % 2147483647;
    const x = s % 40;
    s = (s * 16807) % 2147483647;
    const y = s % 40;
    dots.push({ x, y, r: (s % 3) * 0.35 + 0.35, tone: s % 2 ? '#5a5d63' : '#0d0e10' });
  }
  return dots;
})();

export default function KitchenDrawing({
  vars,
  knobs,
}: {
  vars: Record<string, string | number>;
  knobs: boolean;
}) {
  const style = vars as CSSProperties;
  return (
    <svg
      viewBox="0 0 800 520"
      role="img"
      aria-label="Drawn sample kitchen showing the selected finishes"
      className="block w-full h-auto rounded-lg"
      style={style}
      data-testid="kitchen-drawing"
    >
      <defs>
        <linearGradient id="kv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9cc3e4" /><stop offset="1" stopColor="#e8f1f7" /></linearGradient>
        <linearGradient id="kv-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9ea3a8" /><stop offset=".45" stopColor="#e4e7ea" /><stop offset="1" stopColor="#8d9297" /></linearGradient>
        <linearGradient id="kv-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".22" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
        <linearGradient id="kv-floorShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".22" /><stop offset=".4" stopColor="#000" stopOpacity=".04" /><stop offset="1" stopColor="#000" stopOpacity=".12" /></linearGradient>
        <radialGradient id="kv-glow" cx=".5" cy=".3" r=".6"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <pattern id="kv-grain" width="70" height="180" patternUnits="userSpaceOnUse">
          <path d="M6 0C9 60 3 120 7 180M18 0C15 50 22 110 17 180M31 0C34 70 28 130 32 180M44 0C41 40 47 120 43 180M57 0C61 60 54 140 58 180" stroke="rgba(90,50,20,.22)" strokeWidth={1.1} fill="none" />
          <path d="M12 0C13 90 10 140 12 180M38 0C36 80 40 150 37 180M64 0C66 70 62 130 65 180" stroke="rgba(255,240,210,.18)" strokeWidth={1.4} fill="none" />
        </pattern>
        <pattern id="kv-tq" width="220" height="44" patternUnits="userSpaceOnUse">
          <rect width="220" height="44" fill="#f3f2ee" />
          {VEINS.map((y) => (
            <path key={y} d={`M0 ${y}C40 ${y - 5} 90 ${y + 6} 140 ${y - 2}S200 ${y + 4} 220 ${y}`} stroke="rgba(120,120,125,.16)" strokeWidth={0.7} fill="none" />
          ))}
        </pattern>
        <pattern id="kv-tc" width="240" height="90" patternUnits="userSpaceOnUse">
          <rect width="240" height="90" fill="#f6f5f2" />
          {CALACATTA.map((y) => (
            <g key={y}>
              <path d={`M-10 ${y}C40 ${y - 14} 70 ${y + 18} 130 ${y + 4}S210 ${y - 10} 250 ${y + 12}`} stroke="rgba(95,95,100,.45)" strokeWidth={1.3} fill="none" />
              <path d={`M20 ${y + 6}C60 ${y + 2} 100 ${y + 12} 160 ${y + 8}`} stroke="rgba(176,146,90,.35)" strokeWidth={0.7} fill="none" />
            </g>
          ))}
        </pattern>
        <pattern id="kv-tb" width="28" height="40" patternUnits="userSpaceOnUse">
          <rect width="28" height="40" fill="#b98350" /><rect width="7" height="40" fill="#a8723f" /><rect x="14" width="5" height="40" fill="#c69261" /><rect x="22" width="2" height="40" fill="#8f5f33" />
        </pattern>
        <pattern id="kv-tg" width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill="#26282c" />
          {SPECKLE.map((d, i) => (<circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.tone} />))}
        </pattern>
        <pattern id="kv-bs" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#f7f7f5" />
          <path d="M0 .3H12M0 6.3H12M.3 0V6M6.3 6V12" stroke="#cfcfca" strokeWidth={0.7} />
          <path d="M1 1.4H11M1 7.4H5.5M7 7.4H12" stroke="#fff" strokeWidth={0.6} />
        </pattern>
        <pattern id="kv-bz" width="36" height="12" patternUnits="userSpaceOnUse">
          <rect width="36" height="12" fill="#cbbfa8" />
          {ZELLIGE.map(({ r, c, tone }) => (<rect key={`${r}${c}`} x={c * 12 + (r ? 6 : 0)} y={r * 6} width={11.4} height={5.4} fill={tone} />))}
        </pattern>
        <pattern id="kv-bc" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="scale(.7)">
          <rect width="60" height="60" fill="#d7d4ce" /><rect width="29.4" height="59.4" fill="#f4f2ee" /><rect x="30" width="29.4" height="59.4" fill="#f1efea" />
          <path d="M0 18C10 12 20 30 29 24M30 40C40 34 50 50 60 44" stroke="rgba(100,100,105,.4)" strokeWidth={1} fill="none" />
        </pattern>
        <pattern id="kv-bq" width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill="#cdbf9f" /><rect width="13.2" height="13.2" fill="#e2d5b8" />
        </pattern>
        <pattern id="kv-fp" width="200" height="22" patternUnits="userSpaceOnUse">
          <rect width="200" height="22" style={fill('--kv-flc')} />
          <rect y="11" width="200" height="11" style={fill('--kv-flc')} opacity=".9" />
          <rect y="11" width="200" height="11" fill="#000" opacity=".05" />
          <path d="M0 .4H200M0 11.4H200M70 0V11M160 0V11M25 11V22M115 11V22" stroke="rgba(0,0,0,.28)" strokeWidth={0.8} />
          <path d="M5 4H60M80 7H150M30 16H100M125 18H190" stroke="rgba(0,0,0,.08)" strokeWidth={1} />
        </pattern>
        <pattern id="kv-ft" width="64" height="32" patternUnits="userSpaceOnUse">
          <rect width="64" height="32" style={fill('--kv-flc')} />
          <path d="M0 .4H64M.4 0V32" stroke="rgba(0,0,0,.25)" strokeWidth={0.8} />
          <path d="M2 2H62" stroke="rgba(255,255,255,.2)" strokeWidth={1} />
        </pattern>
      </defs>

      <rect width="800" height="430" style={fill('--kv-wall')} />
      <rect width="800" height="430" fill="url(#kv-glow)" />
      <rect x="0" y="206" width="800" height="88" style={fill('--kv-bsp')} />

      {/* window */}
      <rect x="336" y="54" width="128" height="150" fill="#f6f5f1" />
      <rect x="346" y="64" width="108" height="130" fill="url(#kv-sky)" />
      <path d="M346 168C362 150 380 160 392 146C404 136 420 152 434 140C444 134 452 146 454 150V194H346Z" fill="#7fa58a" />
      <path d="M346 182C366 172 390 180 410 170C426 164 444 174 454 172V194H346Z" fill="#5f8a6c" />
      <rect x="398" y="64" width="4" height="130" fill="#f6f5f1" /><rect x="346" y="126" width="108" height="4" fill="#f6f5f1" />
      <rect x="330" y="200" width="140" height="7" fill="#ffffff" stroke="rgba(0,0,0,.12)" />

      {/* crown */}
      <rect x="26" y="26" width="300" height="9" style={fill('--kv-up')} stroke="rgba(0,0,0,.25)" strokeWidth={0.8} />
      <rect x="474" y="26" width="120" height="9" style={fill('--kv-up')} stroke="rgba(0,0,0,.25)" strokeWidth={0.8} />
      <rect x="726" y="26" width="58" height="9" style={fill('--kv-up')} stroke="rgba(0,0,0,.25)" strokeWidth={0.8} />

      {/* upper cabinets */}
      <Door upper knobs={knobs} x={30} y={34} w={96} h={174} pull="vt" />
      <Door upper knobs={knobs} x={128} y={34} w={96} h={174} pull="vt" />
      <Door upper knobs={knobs} x={226} y={34} w={96} h={174} pull="vtl" />
      <Door upper knobs={knobs} x={478} y={34} w={55} h={174} pull="vt" />
      <Door upper knobs={knobs} x={535} y={34} w={55} h={174} pull="vtl" />
      <Door upper knobs={knobs} x={730} y={34} w={50} h={174} pull="vt" />

      {/* hood */}
      <path d="M634 20H686V150H634Z" fill="url(#kv-steel)" />
      <path d="M602 150H718L730 196H590Z" fill="url(#kv-steel)" stroke="rgba(0,0,0,.25)" strokeWidth={0.8} />
      <rect x="590" y="194" width="140" height="6" fill="#7e8388" />
      <rect x="0" y="208" width="800" height="16" fill="url(#kv-shade)" />

      {/* decor */}
      <path d="M520 290C512 262 516 240 528 240C540 240 544 262 536 290Z" fill="#e9e6df" stroke="rgba(0,0,0,.2)" strokeWidth={0.8} />
      <path d="M528 242C522 220 512 206 506 196M528 242C532 222 544 210 552 200M528 242C528 224 530 212 534 202" stroke="#6b5a45" strokeWidth={1.4} fill="none" />
      <g fill="#7fa071"><ellipse cx="507" cy="200" rx="5" ry="3" /><ellipse cx="551" cy="203" rx="5" ry="3" /><ellipse cx="534" cy="205" rx="4" ry="2.6" /><ellipse cx="515" cy="214" rx="4" ry="2.6" /><ellipse cx="545" cy="220" rx="4" ry="2.6" /></g>
      <path d="M150 292C150 276 210 276 210 292Z" fill="#f0ede6" stroke="rgba(0,0,0,.2)" strokeWidth={0.8} />
      <circle cx="166" cy="281" r="7" fill="#e8c547" /><circle cx="180" cy="278" r="7" fill="#f0d055" /><circle cx="194" cy="282" r="7" fill="#e3bb3c" />
      <rect x="240" y="244" width="40" height="48" rx="6" style={fill('--kv-topc')} stroke="rgba(0,0,0,.25)" strokeWidth={0.8} />

      {/* counter */}
      <rect x="20" y="290" width="580" height="10" style={fill('--kv-topp')} />
      <rect x="720" y="290" width="70" height="10" style={fill('--kv-topp')} />
      <rect x="20" y="299" width="580" height="13" style={fill('--kv-topp')} />
      <rect x="720" y="299" width="70" height="13" style={fill('--kv-topp')} />
      <rect x="20" y="299" width="580" height="13" fill="#000" opacity=".08" /><rect x="720" y="299" width="70" height="13" fill="#000" opacity=".08" />
      <path d="M20 290H600M720 290H790" stroke="rgba(255,255,255,.6)" strokeWidth={1} />
      <rect x="352" y="292" width="96" height="6" rx="3" fill="#7d8287" />

      {/* faucet */}
      <path d="M396 292V258C396 240 420 240 420 256V266" fill="none" style={{ ...FADE, stroke: 'var(--kv-hwc)' }} strokeWidth={5} strokeLinecap="round" />
      <rect x="390" y="286" width="12" height="7" rx="2" style={fill('--kv-hwc')} />
      <rect x="406" y="282" width="4" height="10" rx="2" style={fill('--kv-hwc')} />

      {/* lower cabinets */}
      <Door knobs={knobs} x={30} y={312} w={96} h={32} pull="h" />
      <Door knobs={knobs} x={30} y={346} w={96} h={34} pull="h" />
      <Door knobs={knobs} x={30} y={382} w={96} h={34} pull="h" />
      <Door knobs={knobs} x={128} y={312} w={96} h={104} pull="vt" />
      <Door knobs={knobs} x={226} y={312} w={96} h={104} pull="vtl" />
      <Door knobs={knobs} x={330} y={312} w={140} h={22} />
      <Door knobs={knobs} x={330} y={336} w={69} h={80} pull="vt" />
      <Door knobs={knobs} x={401} y={336} w={69} h={80} pull="vtl" />
      <Door knobs={knobs} x={478} y={312} w={112} h={26} pull="h" />
      <Door knobs={knobs} x={478} y={340} w={112} h={76} pull="vt" />
      <Door knobs={knobs} x={730} y={312} w={50} h={104} pull="vt" />

      {/* range */}
      <rect x="600" y="284" width="120" height="132" fill="url(#kv-steel)" stroke="rgba(0,0,0,.3)" strokeWidth={0.8} />
      <rect x="600" y="284" width="120" height="8" fill="#2b2d30" />
      <g fill="#2b2d30">{[618, 642, 666, 690].map((x) => (<circle key={x} cx={x + 3} cy="303" r="4.5" />))}</g>
      <rect x="612" y="318" width="96" height="10" rx="3" fill="#c9cdd1" stroke="rgba(0,0,0,.25)" />
      <rect x="614" y="334" width="92" height="72" rx="3" fill="#1d1f22" />
      <rect x="622" y="342" width="76" height="20" fill="rgba(255,255,255,.07)" />

      {/* toe kick + floor */}
      {[[30, 292], [330, 260], [730, 50]].map(([x, w]) => (
        <g key={x}>
          <rect x={x} y="416" width={w} height="14" style={fill('--kv-lo')} />
          <rect x={x} y="416" width={w} height="14" fill="#000" opacity=".45" />
        </g>
      ))}
      <rect x="600" y="416" width="120" height="14" fill="#2b2d30" />
      <rect x="0" y="430" width="800" height="90" style={{ fill: 'var(--kv-flp)' }} />
      <rect x="0" y="430" width="800" height="90" fill="url(#kv-floorShade)" />
    </svg>
  );
}
