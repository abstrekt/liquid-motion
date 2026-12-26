// The edge of a control as an elastic skin around gel: pushed out in one place, it runs along the edge both ways and settles. No React here.
import { STEP } from './water.ts';

/** Points on the edge closer than this, in pixels, would make the sums blow up; more than MOST of them would only cost time. */
const APART = 1.9, FEWEST = 12, MOST = 192;

/** One spot on the edge: where it is, measured from the middle, and which way is out. */
type Spot = { x: number; y: number; outX: number; outY: number };
/** The spot `along` pixels round the edge, clockwise from the middle of the right side. */
function spot(w: number, h: number, r: number, along: number): Spot {
  const side = h / 2 - r, arc = r * Math.PI / 2, quarter = side + arc + w / 2 - r, q = Math.min(3, Math.floor(along / quarter)), far = along - q * quarter, m = q % 2 ? quarter - far : far;
  let x = w / 2, y = m, outX = 1, outY = 0;
  if (m >= side + arc) { x = w / 2 - r - (m - side - arc); y = h / 2; outX = 0; outY = 1; }
  else if (m > side) { const a = (m - side) / r; outX = Math.cos(a); outY = Math.sin(a); x += r * (outX - 1); y = side + r * outY; }
  const left = q === 1 || q === 2 ? -1 : 1, top = q > 1 ? -1 : 1;
  return { x: x * left, y: y * top, outX: outX * left, outY: outY * top };
}
const round = (w: number, h: number, r: number) => 2 * (w + h) - (8 - 2 * Math.PI) * r;

export type Skin = {
  w: number; h: number; r: number; spots: Spot[]; apart: number;
  /** How far out each spot is, how fast it moves, and where it is being pushed to. */
  out: Float32Array; speed: Float32Array; goal: Float32Array; pull: Float32Array;
  /** The outline is drawn finer than it is worked out: each of these lies `at` between two spots. */
  drawn: (Spot & { at: number })[];
};
export function stretch(w: number, h: number, corner: number): Skin {
  const n = Math.max(FEWEST, Math.min(MOST, Math.floor(round(w, h, Math.min(corner, w / 2, h / 2)) / APART))), empty = () => new Float32Array(n);
  return fit({ w: 0, h: 0, r: 0, spots: [], apart: 0, out: empty(), speed: empty(), goal: empty(), pull: empty(), drawn: [] }, w, h, corner);
}
/** Lays the skin round another size, with the waves it has. A chip grows while its tick comes in. */
export function fit(skin: Skin, w: number, h: number, corner: number): Skin {
  const r = Math.min(corner, w / 2, h / 2), n = skin.out.length, all = round(w, h, r);
  if (skin.w === w && skin.h === h && skin.r === r) return skin;
  skin.w = w; skin.h = h; skin.r = r; skin.apart = all / n;
  skin.spots = Array.from({ length: n }, (_, i) => spot(w, h, r, (i + .5) * all / n));
  // Every straight side and every corner gets points of its own, so the outline meets each corner exactly where it starts.
  const side = h / 2 - r, arc = r * Math.PI / 2, top = w / 2 - r, straight = Math.max(4, all / 400);
  skin.drawn = [];
  let s = 0;
  for (const [long, step] of [[side, straight], [arc, 1.8], [2 * top, straight], [arc, 1.8], [2 * side, straight], [arc, 1.8], [2 * top, straight], [arc, 1.8], [side, straight]] as const) {
    const parts = Math.ceil(long / step);
    for (let i = 0; i < parts; i++) { const at = Math.min(all - 1e-6, s + long * i / parts); skin.drawn.push({ ...spot(w, h, r, at), at: at / all * n - .5 }); }
    s += long;
  }
  return skin;
}
/** `run`: how fast a wave goes along the edge, in pixels a second. `beat`: how often it swings back a second. `calm` and `thick` are what stops it. */
export type Give = { run: number; beat: number; calm: number; thick: number };
/** One step towards `goal`. What goes out in one place comes in elsewhere, so there is never more or less gel than before. */
export function wobble({ out, speed, goal, pull, apart }: Skin, { run, beat, calm, thick }: Give): void {
  const n = out.length, stiff = (2 * Math.PI * beat) ** 2, a = (run / apart) ** 2, b = Math.min(100, thick / (apart * apart));
  for (let i = 0; i < n; i++) { const p = (i + n - 1) % n, q = (i + 1) % n; pull[i] = a * (out[p]! + out[q]! - 2 * out[i]!) + b * (speed[p]! + speed[q]! - 2 * speed[i]!) - stiff * (out[i]! - goal[i]!) - calm * speed[i]!; }
  let mean = 0;
  for (let i = 0; i < n; i++) { speed[i]! += pull[i]! * STEP; out[i]! += speed[i]! * STEP; mean += out[i]! / n; }
  for (let i = 0; i < n; i++) out[i]! -= mean;
}
/** The outline as an SVG path. `x`, `y` is where the control's middle is in it. */
export function outline({ drawn, out }: Skin, x: number, y: number): string {
  const n = out.length;
  return `M${drawn.map((d) => {
    // Weighted over three spots, so a wave between two far apart is round and not a corner.
    const i = Math.round(d.at), f = d.at - i, o = out[(i + n - 1) % n]! * .5 * (.5 - f) ** 2 + out[(i + n) % n]! * (.75 - f * f) + out[(i + 1) % n]! * .5 * (.5 + f) ** 2;
    return `${(x + d.x + d.outX * o).toFixed(2)} ${(y + d.y + d.outY * o).toFixed(2)}`;
  }).join('L')}Z`;
}
