// A sheet of water, worked out cell by cell: what falls in pushes it down, it swings back, and waves run out and bounce off the edge. No React here.

/** Steps this short keep the sums steady: a wave must not cross a cell in one step, least of all in thick water. */
export const STEP = 1 / 360;
const CELLS = 20000;

/** The cells of one control or patch. `cell` is the size of one in pixels. */
export type Grid = {
  w: number; h: number; cell: number;
  /** The cells inside the edge, and for each its four neighbours; at the edge a cell is its own neighbour, which is what throws a wave back. */
  wet: Int32Array; near: Int32Array;
  /** How much of each is seen: all of it, or less and less towards the rim of a patch on the page. */
  seen: Float32Array;
};
/** No cells at all, for what is drawn by its edge alone. */
export const DRY: Grid = { w: 0, h: 0, cell: 1, wet: new Int32Array(), near: new Int32Array(), seen: new Float32Array() };
const grids = new Map<string, Grid>();
/** The cells of a box of this size. They never change, so the next control of the same size gets the same ones. */
export function grid(width: number, height: number, round: number, fade?: { from: number; to: number }): Grid {
  const name = [width, height, round, fade?.from, fade?.to].join(), known = grids.get(name) ?? cells(width, height, round, fade);
  if (grids.size > 12) grids.clear();
  grids.set(name, known);
  return known;
}
function cells(width: number, height: number, round: number, fade?: { from: number; to: number }): Grid {
  const cell = Math.max(1.5, Math.sqrt(width * height / CELLS)), w = Math.max(3, Math.round(width / cell)), h = Math.max(3, Math.round(height / cell));
  const r = Math.min(round / cell, w / 2, h / 2), inside = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return false;
    const dx = Math.max(0, r - x - .5, x + .5 - (w - r)), dy = Math.max(0, r - y - .5, y + .5 - (h - r));
    return dx * dx + dy * dy <= r * r + .5;
  };
  const wet: number[] = [], near: number[] = [], seen: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y)) {
    const i = y * w + x, far = fade ? Math.hypot(x + .5 - w / 2, y + .5 - h / 2) * cell : 0;
    wet.push(i); near.push(inside(x - 1, y) ? i - 1 : i, inside(x + 1, y) ? i + 1 : i, inside(x, y - 1) ? i - w : i, inside(x, y + 1) ? i + w : i);
    seen.push(fade ? Math.max(0, Math.min(1, (fade.to - far) / (fade.to - fade.from))) : 1);
  }
  return { w, h, cell, wet: Int32Array.from(wet), near: Int32Array.from(near), seen: Float32Array.from(seen) };
}

/** How a drop hits: how wide it is in pixels, how hard, and how long it takes to swing once, in seconds. `thick` takes the short waves first, `calm` takes all alike. */
export type Splash = { wide: number; push: number; swing: number; thick: number; calm: number };
/** How fast a wave runs, in pixels a second. */
export const RUN = 230;
export type Water = { high: Float32Array; speed: Float32Array; bend: Float32Array };
export const still = ({ w, h }: Grid): Water => ({ high: new Float32Array(w * h), speed: new Float32Array(w * h), bend: new Float32Array(w * h) });

export function flow({ w, h, cell, wet, near }: Grid, { high, speed, bend }: Water, drops: { x: number; y: number; age: number; wide?: number }[], how: Splash, viscosity: number): void {
  for (const drop of drops) {
    if (drop.age > how.swing * 5) continue;
    // It pushes down in the middle and up around it by as much, so there is never more or less water than before.
    const push = how.push * Math.cos(2 * Math.PI * drop.age / how.swing) * Math.exp(-drop.age / how.swing) * STEP, wide = (drop.wide ?? how.wide) / cell, reach = Math.ceil(wide * 4);
    const cx = Math.round(drop.x / cell - .5), cy = Math.round(drop.y / cell - .5);
    for (let y = Math.max(0, cy - reach); y <= Math.min(h - 1, cy + reach); y++) for (let x = Math.max(0, cx - reach); x <= Math.min(w - 1, cx + reach); x++) {
      const q = ((x - cx) ** 2 + (y - cy) ** 2) / (2 * wide * wide);
      speed[y * w + x]! -= push * (1 - q) * Math.exp(-q);
    }
  }
  const pull = (RUN / cell) ** 2 * STEP, drag = Math.min(.15, how.thick * viscosity * STEP / (cell * cell)), keep = Math.exp(-how.calm * STEP);
  for (let k = 0, j = 0; k < wet.length; k++, j += 4) {
    const i = wet[k]!, a = near[j]!, b = near[j + 1]!, c = near[j + 2]!, d = near[j + 3]!;
    bend[i] = pull * (high[a]! + high[b]! + high[c]! + high[d]! - 4 * high[i]!) + drag * (speed[a]! + speed[b]! + speed[c]! + speed[d]! - 4 * speed[i]!);
  }
  for (let k = 0; k < wet.length; k++) { const i = wet[k]!; speed[i] = (speed[i]! + bend[i]!) * keep; high[i]! += speed[i]! * STEP; }
}
