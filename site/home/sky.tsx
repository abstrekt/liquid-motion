// The one sky outside every window. `at` runs from 0 (dawn) to 1 (deep night); the sun sets behind the hills at .7 and comes up again as the moon.
import type { KeyboardEvent, PointerEvent } from 'react';
type Rgb = [number, number, number];
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const mix = (a: string, b: string, k: number) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i]! - v) * k)).join(' ')})`; };
/** The colour at `at` on a list of [time, colour]. */
const along = (at: number, stops: [number, string][]) => { const i = Math.max(1, stops.findIndex(([t]) => t >= at)), [a, from] = stops[i - 1]!, [b, to] = stops[i]!; return mix(from, to, Math.min(1, Math.max(0, (at - a) / (b - a)))); };
const paint = (day: string, dusk: string, night: string): [number, string][] => [[0, dusk], [.16, day], [.5, day], [.66, dusk], [.8, night], [1, night]];
const SKY = paint('#cfe0e2', '#f3c3a0', '#222a48'), FAR = paint('#b5c9cf', '#d3a3a0', '#38426a'), MID = paint('#8fb0a6', '#a97f86', '#2c3658'), NEAR = paint('#6b9280', '#7c6470', '#222b49'), WATER = paint('#7fb0b8', '#c98f86', '#2b3a63'), WOOD = paint('#c4573a', '#a8452f', '#6d3540'), BLOOM = paint('#f0b6bd', '#eb9f9a', '#8a6a92'), CLOUD = paint('#f7f2e6', '#fbdcc0', '#39436b'), DISC = paint('#eab04c', '#e4694a', '#f2ead2');
export const NIGHT = .7;
export const isNight = (at: number) => at > NIGHT;
export const clock = (at: number) => { const h = 6 + at * 17, n = Math.floor(h); return `${n % 12 || 12}:${String(Math.floor((h % 1) * 6) * 10).padStart(2, '0')} ${n < 12 ? 'am' : 'pm'}`; };

export function Sky({ at, onAt, view = '0 0 300 260' }: { at: number; onAt?: (to: number) => void; view?: string }) {
  const c = (s: [number, string][]) => along(at, s), night = isNight(at), x = 70 + 160 * at, y = night ? 150 - 100 * Math.sin((at - NIGHT) / (1 - NIGHT) * Math.PI / 2) : 150 - 104 * Math.sin((at + .12) / (NIGHT + .12) * Math.PI);
  const drag = (e: PointerEvent<SVGGElement>) => { if (!e.buttons || !onAt) return; const m = e.currentTarget.ownerSVGElement!.getScreenCTM()!; onAt(Math.min(1, Math.max(0, ((e.clientX - m.e) / m.a - 70) / 160))); };
  const keys = (e: KeyboardEvent) => { const by = { ArrowRight: .05, ArrowUp: .05, ArrowLeft: -.05, ArrowDown: -.05 }[e.key]; if (by && onAt) { e.preventDefault(); onAt(Math.min(1, Math.max(0, at + by))); } };
  return <svg className="sky" viewBox={view} preserveAspectRatio="xMidYMid slice" aria-hidden={onAt ? undefined : true}>
    <path d="M-60-60h420v380H-60z" fill={c(SKY)} />
    <g fill="#f2ead2" opacity={Math.max(0, (at - .72) * 4)}>{[[30, 40], [78, 22], [120, 62], [168, 26], [214, 84], [262, 30], [284, 70], [52, 92], [146, 100]].map(([a, b], i) => <circle key={i} className="star" cx={a} cy={b} r={i % 3 ? 1.4 : 2.1} style={{ animationDelay: `${i * -.7}s` }} />)}</g>
    <g fill={c(CLOUD)}><path className="cloud" d="M20 70q4-14 18-10 8-14 24-6 14-4 18 10 12 0 12 8H8q0-6 12-2z" /><path className="cloud slow" d="M180 108q4-10 14-8 8-12 22-4 12-2 14 8 10 0 10 6h-70q0-4 10-2z" /></g>
    <g className="disc" {...(onAt && { role: 'slider', tabIndex: 0, 'aria-label': 'Time of day', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(at * 100), 'aria-valuetext': clock(at), onPointerDown: (e: PointerEvent<SVGGElement>) => { e.currentTarget.setPointerCapture(e.pointerId); }, onPointerMove: drag, onKeyDown: keys })} transform={`translate(${x} ${y})`}>
      <circle r="40" fill="transparent" /><circle r="21" fill={c(DISC)} /><circle r="18" cx={night ? 10 : 46} cy={night ? -6 : -40} fill={c(SKY)} opacity={night ? 1 : 0} />
    </g>
    <path d="M-60 176 20 112q12-9 24 0l46 34 52-52q12-11 24 0l58 54 40-30q10-8 20 0l116 78v90H-60z" fill={c(FAR)} style={{ pointerEvents: 'none' }} />
    <path d="M142 94q12-11 24 0l18 17-14-3-10 8-12-9-20 4z" fill={c(CLOUD)} />
    <path d="M-60 190q70-44 140-14t130-8 150 16v90H-60z" fill={c(MID)} />
    {/* The pagoda */}
    <g transform="translate(-20)"><g fill={c(WOOD)}><path d="M225 100h3v18h-3z" /><path d="M196 134q22-4 30-20 9 16 31 20l-3 5h-55zM192 156q24-4 32-18h5q8 14 32 18l-3 5h-63zM187 180q26-5 36-20h7q10 15 36 20l-3 6h-73z" /></g>
    <g fill={c(CLOUD)}><path d="M208 139h37v13h-37zM206 161h41v14h-41zM203 186h47v18h-47z" /></g>
    <path d="M222 190h9v14h-9z" fill={night ? '#f0b35c' : c(WOOD)} /><path d="M213 143h6v6h-6zM234 143h6v6h-6zM212 165h6v6h-6zM235 165h6v6h-6z" fill={night ? '#f0b35c' : c(WOOD)} /></g>
    <path d="M-60 208q80-18 170-6t250-6v90H-60z" fill={c(NEAR)} />
    <path className="river" d="M-120 226q15-6 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0v90h-480z" fill={c(WATER)} />
    {/* The cherry tree, near the window */}
    <path d="M-4 268q18-60 10-110 2-30 26-44l4 5q-18 16-16 38 14-18 34-20l1 6q-26 6-33 32 0 50 4 93z" fill={c(paint('#6b4a45', '#5a3c40', '#2c2440'))} />
    <g className="tree" fill={c(BLOOM)}><circle cx="8" cy="112" r="26" /><circle cx="40" cy="98" r="23" /><circle cx="66" cy="126" r="17" /><circle cx="26" cy="136" r="17" /><circle cx="-6" cy="142" r="20" /></g>
    <g fill={c(BLOOM)}>{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} className="petal" d="M0 0q5-5 8 0-3 5-8 0z" style={{ animationDelay: `${i * -1.7}s`, animationDuration: `${8 + i % 3 * 2}s`, offsetPath: `path("M${10 + i * 14} ${100 + i * 5}q40 30 60 70t${60 + i * 12} 70")` }} />)}</g>
    {!night && <g className="bird" fill="none" stroke={c(NEAR)} strokeWidth="2.4" strokeLinecap="round"><path d="M0 0q5-6 9 0 4-6 9 0M22 10q4-5 7 0 3-5 7 0" /></g>}
  </svg>;
}
