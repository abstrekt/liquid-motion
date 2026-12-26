// The ways a control can answer a press. Each is one entry in `kinds`; drop.ts finds the control, gives it a layer to draw on and keeps time.
import { type Dials } from './gel.ts';
import { type Skin, wobble } from './skin.ts';
import { flow, type Grid, RUN, STEP, type Splash, type Water } from './water.ts';

/** `wide`: how wide it is in pixels, when it isn't the usual size. */
export type Drop = { x: number; y: number; age: number; wide?: number };
/** One press, while it is seen. Places are in pixels from the control's top left corner. */
export type Press = {
  w: number; h: number; drops: Drop[]; dials: Dials; grid: Grid; water: Water; skin: Skin;
  /** Whether the words are light, so what is under them is dark. */
  light: boolean;
  /** How far it is pushed in, 0 to 1, with its speed, and the point it is pushed in around. */
  give: number; giveSpeed: number; hub: { x: number; y: number };
};
export type Kind = {
  /** Seconds after which a drop does nothing new. */
  lasts: number;
  step: (press: Press) => void;
  /** Light (above 0) or shade (below) on one cell, of 255. `k` is its place in `grid.wet`; `x`, `y` its middle. */
  tone?: (press: Press, k: number, x: number, y: number) => number;
  /** Works with the sheet of water in `water`. */
  water?: boolean;
  /** Its edge moves, so the control's fill is drawn by a layer that can leave the control's box. */
  shape?: boolean;
  /** More fill beside the skin's outline, as an SVG path that runs clockwise. */
  more?: (press: Press, x: number, y: number) => string;
  /** How the words move, all as one: how much smaller they get, and how far down. */
  words?: (press: Press) => { small: number; down: number };
  /** Stays pushed in for as long as it is held. */
  waits?: boolean;
  /** Bends the words too, as waves pass under them. */
  bends?: boolean;
  /** What a radio or checkbox sends out into the page around it. Without it, only the mark itself gives. */
  page?: boolean;
};

const ease = (from: number, to: number, t: number) => { const f = Math.max(0, Math.min(1, (t - from) / (to - from))); return f * f * (3 - 2 * f); };
/** A quick press: in, and out again at HELD. */
export const HELD = .09;
const held = (age: number) => ease(0, .03, age) * (1 - ease(HELD, HELD + .04, age));
const bell = (far: number, wide: number) => Math.exp(-far * far / (2 * wide * wide));
/** The strengths below were set by eye at these two values of the dials. */
const LIQUID = 1.25, VISCOSITY = 2.6;
const much = (press: Press) => press.dials.liquid / LIQUID;
/** A small control has less to give. */
const room = (press: Press) => Math.min(1, press.h / 40);
const newest = (press: Press) => press.drops[press.drops.length - 1]!;

function yields(press: Press, beat: number, calm: number) {
  let to = 0;
  for (const d of press.drops) to = Math.max(to, held(d.age));
  press.giveSpeed += ((2 * Math.PI * beat) ** 2 * (to - press.give) - calm * press.giveSpeed) * STEP; press.give += press.giveSpeed * STEP;
  const { x, y } = newest(press); press.hub.x += (x - press.hub.x) * 20 * STEP; press.hub.y += (y - press.hub.y) * 20 * STEP;
}
/** Averages each value with its two neighbours, `times` over. */
function soften(from: Float32Array, to: Float32Array, times: number) {
  const n = from.length;
  for (let t = 0; t < times; t++) { for (let i = 0; i < n; i++) to[i] = (from[(i + n - 1) % n]! + 2 * from[i]! + from[(i + 1) % n]!) / 4; from.set(to); }
}
/** Pushes the skin to where `goal` says each spot should be, then lets it move. */
function push(press: Press, goal: (x: number, y: number) => number, run: number, beat: number, calm: number, thick: number) {
  const { skin, dials: { viscosity } } = press, by = viscosity / VISCOSITY;
  skin.spots.forEach((s, i) => { skin.goal[i] = goal(s.x + press.w / 2, s.y + press.h / 2); });
  wobble(skin, { run, beat, calm: calm * by ** .5, thick: thick * by });
}

// Rings and water
const DROP: Splash = { wide: 4, push: 55000, swing: .07, thick: 18, calm: 4.5 };
/** The two rings: how strong the first is, of 255, how wide in pixels, and how far they run before they are gone. */
const RING = 20, WIDE = 9, REACH = 240;
const SUN = [-.5, -.86] as const;
/** How strong the rings of a drop are at `far` pixels from it: one, and a fainter one behind it. */
function ring(far: number, age: number): number {
  const front = RUN * age, back = (front - far) / WIDE;
  if (back < 0 || back > 3.2 || front > REACH) return 0;
  return (back < 1.6 ? Math.sin(Math.PI * back / 1.6) ** 2 : .5 * Math.sin(Math.PI * (back - 1.6) / 1.6) ** 2) * (1 - front / REACH);
}
// Bending
const SWELL: Splash = { wide: 9, push: 24000, swing: .13, thick: 24, calm: 4.6 };
// Splashing
/** When the drop leaves the edge and when it is back in it, in seconds after the press. */
const LEAVES = .11, LANDS = .52;
const flight = (d: Drop) => (d.age - LEAVES) / (LANDS - LEAVES);
/** Where along the top edge a press splashes: not on a rounded end. */
const stem = ({ w, skin: { r } }: Press, d: Drop) => { const end = Math.min(r, w / 2); return Math.max(end, Math.min(w - end, d.x)); };
/** How big a splash is by where it was pressed: near the top edge the most, near the bottom about half of that. From the keyboard it is the middle. */
const splashes = ({ h }: Press, d: Drop) => 1 - .48 * Math.max(0, Math.min(1, d.y / h));
/** How high the edge is now at `x`, in pixels from the control's top, down being more. */
function surface({ w, h, skin: { spots, out } }: Press, x: number): number {
  let left = -Infinity, right = Infinity, a = 0, b = 0;
  spots.forEach((s, i) => {
    if (s.y > 0) return;
    const at = s.x + s.outX * out[i]! + w / 2, y = s.y + s.outY * out[i]! + h / 2;
    if (at <= x && at > left) { left = at; a = y; }
    if (at >= x && at < right) { right = at; b = y; }
  });
  return left === -Infinity ? b : right === Infinity ? a : right === left ? a : a + (b - a) * (x - left) / (right - left);
}
/** The liquid a splash throws up, as an outline that grows out of the edge. Low it is a broad heap, high it is a drop on a neck. */
function column(p: Press, d: Drop, left: number, top: number): string {
  const f = flight(d), big = splashes(p, d), size = Math.min(1, room(p) * 1.1) * big ** .55, tall = f > 0 && f < 1 ? 86 * big * f * (1 - f) * Math.min(1.25, much(p)) * room(p) : 0;
  if (tall < .4) return '';
  const x = stem(p, d), up = ease(3 * size, 17 * size, tall), head = (7 - 2.9 * up + 7 * (1 - ease(0, 8 * size, tall))) * size, neck = head * (1 - .72 * up * ease(.25, .62, f));
  const cap = Math.min(head * 1.1, tall * .8), under = tall - cap, foot = (5 + 7 * ease(0, 8 * size, tall)) * size, curve = Math.min(10 * size, under), lean = 5 * (x / p.w - .5) * up, sides: string[][] = [[], []];
  const wide = (z: number) => {
    if (z >= under) return head * Math.sqrt(Math.max(0, 1 - ((z - under) / cap) ** 2));
    const fillet = z < curve ? foot * (1 - Math.sqrt(Math.max(0, 1 - (1 - z / curve) ** 2))) : 0;
    return neck + (head - neck) * ease(under - 2.6 * head, under, z) + fillet;
  };
  for (const [side, points] of sides.entries()) {
    const way = side ? 1 : -1, most = .7 * Math.min(x, p.w - x), add = (z: number, r: number, down = 0) => { const at = x + way * Math.min(most, r); points.push(`${(left + at + lean * (z / tall) ** 2).toFixed(2)} ${(top + surface(p, at) - z + down).toFixed(2)}`); };
    add(0, wide(0), 2);
    for (let i = 0; i <= 14; i++) { const z = under * (i / 14) ** 1.6; add(z, wide(z)); }
    for (let i = 1; i <= 8; i++) { const z = under + cap * Math.sin(Math.PI / 2 * i / 8); add(z, wide(z)); }
  }
  // Its foot reaches under the edge, also while that is still a dip there.
  return `M${(left + x).toFixed(2)} ${(top + surface(p, x) + 3).toFixed(2)}L${sides[0]!.join('L')}L${sides[1]!.reverse().join('L')}Z`;
}
// Spreading: the front of the tone is a little uneven, like a liquid on a table.
const uneven = (angle: number) => 1 + .2 * (.5 * Math.sin(angle * 2 + 1.3) + .3 * Math.sin(angle * 3 + 4.1) + .2 * Math.sin(angle * 5 + .4));
const front = ({ w, h }: Press, d: Drop) => Math.min(300, 1.35 * Math.hypot(Math.max(d.x, w - d.x), h / 2)) * (1 - Math.exp(-d.age / .26));

export const kinds = {
  /** Two soft rings on faint water. The control keeps its shape. */
  rings: {
    lasts: REACH / RUN, page: true, water: true,
    step: (p) => flow(p.grid, p.water, p.drops, DROP, p.dials.viscosity),
    tone(p, k, x, y) {
      const { near, cell } = p.grid, { high } = p.water, { liquid } = p.dials, j = k * 4;
      // Lit from above on the left. On a light control only the shade shows well, on a dark one mostly the light.
      const slope = ((high[near[j + 1]!]! - high[near[j]!]!) * SUN[0] + (high[near[j + 3]!]! - high[near[j + 2]!]!) * SUN[1]) / (2 * cell) * -liquid;
      let rings = 0;
      for (const d of p.drops) rings += ring(Math.hypot(x - d.x, y - d.y), d.age);
      return slope / (1 + Math.abs(slope)) * (slope > 0 ? (p.light ? 24 : 80) : (p.light ? 32 : 14)) + Math.min(1.5, rings) * RING * Math.min(1, liquid) * (p.light ? 1 : -1);
    },
  },
  /** The whole control swells where it is pressed, and the bulge runs along its edge. */
  gel: {
    lasts: .15, shape: true, waits: true,
    step(p) {
      const wide = Math.min(30, p.h * .6), most = Math.min(7, p.h * .16) * p.dials.liquid * 1.7;
      push(p, (x, y) => { let n = 0; for (const d of p.drops) n = Math.max(n, held(d.age) * bell(Math.hypot(x - d.x, y - d.y), wide)); return n * most; }, 330, 4.2, 9, 90);
      yields(p, 4.6, 13);
    },
    tone: (p, _, x, y) => -33 * Math.max(0, p.give) * Math.min(1, much(p)) * bell(Math.hypot((x - p.hub.x) / 1.25, y - p.hub.y), 13),
    words: (p) => ({ small: .07 * p.give * Math.min(1.4, much(p)), down: 0 }),
  },
  /** A wave bends the words and the edge. Nothing gets lighter or darker. */
  bend: {
    lasts: 1.1, shape: true, bends: true, water: true,
    step(p) {
      flow(p.grid, p.water, p.drops, SWELL, p.dials.viscosity);
      const { w, h, cell } = p.grid, { high } = p.water, most = 2.6 * much(p);
      // The edge is as far out as the water beside it is high.
      p.skin.spots.forEach((s, i) => {
        const x = Math.max(0, Math.min(w - 1, Math.floor(((s.x - s.outX * cell) / p.skin.w + .5) * w))), y = Math.max(0, Math.min(h - 1, Math.floor(((s.y - s.outY * cell) / p.skin.h + .5) * h)));
        p.skin.goal[i] = most * Math.tanh(high[y * w + x]! * .55 * much(p) / (most || 1));
      });
      // The water is made of cells; smoothed along the edge, they don't show in it.
      soften(p.skin.goal, p.skin.out, Math.ceil(60 / p.skin.apart ** 2));
    },
  },
  /** The top edge dips and pushes liquid aside, which heaps up, stretches into a drop on a thinning neck and sinks back. */
  splash: {
    lasts: 1, shape: true, waits: true,
    step(p) {
      const by = much(p) * room(p);
      push(p, (x, y) => {
        if (y >= p.h / 2) return 0;
        let n = 0;
        for (const d of p.drops) {
          const far = x - stem(p, d), u = (far / 9) ** 2, f = flight(d), big = splashes(p, d), lands = Math.exp(-(((f - 1.03) / .07) ** 2));
          n += (held(d.age) * -11 - lands * 7 * big) * (1 - u) * Math.exp(-u / 2) + (f > 0 && f < 1 ? 5 * big * Math.sin(Math.PI * f) * bell(far, 15) : 0);
        }
        return Math.max(-11, n) * by;
      }, 210, 5, 10, 60);
      yields(p, 4.6, 12);
    },
    more: (p, left, top) => p.drops.map((d) => column(p, d, left, top)).join(''),
    words: (p) => ({ small: 0, down: 2.2 * p.give * Math.min(1.4, much(p)) }),
  },
  /** A soft tone runs out like honey, and the edge swells as it passes. */
  spread: {
    lasts: 1, shape: true, page: true,
    step: (p) => push(p, (x, y) => {
      let n = 0;
      for (const d of p.drops) { const lead = front(p, d) * uneven(Math.atan2(y - d.y, x - d.x)) - Math.hypot(x - d.x, y - d.y); n = Math.max(n, Math.exp(-(((lead - 6) / 20) ** 2)) * (1 - ease(.3, .8, d.age))); }
      return n * 4.4 * much(p) * room(p);
    }, 150, 5, 16, 160),
    tone(p, _, x, y) {
      let n = 0;
      for (const d of p.drops) { const f = front(p, d), soft = 5 + f * .12; n = Math.max(n, (1 - ease(-soft, soft, Math.hypot(x - d.x, y - d.y) - f * uneven(Math.atan2(y - d.y, x - d.x)))) * ease(0, .06, d.age) * (1 - ease(.38, 1, d.age))); }
      return n * (p.light ? 33 : -19) * Math.min(1, much(p));
    },
  },
} satisfies Record<string, Kind>;
export type KindName = keyof typeof kinds;
