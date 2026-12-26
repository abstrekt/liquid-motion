import { expect, it } from 'vitest';
import { gelPath } from '../src/react/gel.ts';
import { bent, calm, glides } from '../src/react/glides.ts';

const BALL = { w: 20, h: 20, round: 10 }, PILL = { w: 92, h: 28, round: 14 };
/** Points along an outline. */
function outline(path: string): [number, number][] {
  const n = path.match(/[MLC][^MLCZ]*/g)!.map((c) => [c[0], c.match(/-?[\d.]+/g)!.map(Number)] as const), out: [number, number][] = [];
  for (const [c, v] of n) {
    if (c !== 'C') { for (let i = 0; i < v.length; i += 2) out.push([v[i]!, v[i + 1]!]); continue; }
    const [x, y] = out.at(-1)!;
    for (let i = 1; i <= 12; i++) { const t = i / 12, u = 1 - t, at = (a: number, b: number, d: number, e: number) => u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * e; out.push([at(x, v[0]!, v[2]!, v[4]!), at(y, v[1]!, v[3]!, v[5]!)]); }
  }
  return out;
}
const span = (path: string, i: 0 | 1) => { const all = outline(path).map((p) => p[i]); return [Math.min(...all), Math.max(...all)] as const; };

it('at rest the outline is the resting box', () => {
  for (const rest of [BALL, PILL]) {
    const path = gelPath(rest.w / 2, rest.h / 2, rest);
    expect(span(path, 0)).toEqual([0, rest.w]);
    expect(span(path, 1)).toEqual([0, rest.h]);
  }
});
it('is one closed shape that never turns inwards, however far it is drawn or flattened', () => {
  for (const rest of [BALL, PILL, { ...PILL, round: 6 }]) for (const drawn of [-64, -40, -20, -3, 0, 3, 20, 40, 64]) for (const squash of [-.34, -.17, 0, .06]) {
    const path = gelPath(50, rest.h / 2, rest, drawn, squash), points = outline(path).filter((p, i, all) => !i || Math.hypot(p[0] - all[i - 1]![0], p[1] - all[i - 1]![1]) > .05);
    expect(path.match(/M/g)).toHaveLength(1);
    points.forEach((b, i) => {
      const a = points.at(i - 1)!, c = points[(i + 1) % points.length]!;
      // A hair of slack, for coordinates written with two decimals.
      expect((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), `${drawn} ${squash}`).toBeGreaterThan(-.12);
    });
  }
});
it('the other way it is the same shape in a mirror, and longer means thinner', () => {
  for (const drawn of [4, 12, 22]) {
    const right = outline(gelPath(0, 10, BALL, drawn)), left = outline(gelPath(0, 10, BALL, -drawn));
    const xs = (all: [number, number][], sign: number) => all.map((p) => `${Math.round(p[0] * sign * 10) / 10 + 0}`).sort();
    expect(xs(left, -1)).toEqual(xs(right, 1));
    const tall = span(gelPath(0, 10, BALL, drawn), 1);
    expect(tall[1] - tall[0]).toBeLessThan(20);
  }
});
it('on its way a segmented pill has another shape for every kind, and rings show once it is there', () => {
  // How thick it is along its length, and how deep the hollow behind it is.
  const shape = (kind: keyof typeof glides) => {
    const glide = glides[kind], points = outline(gelPath(0, 14, PILL, 30 * (glide.tail ?? 1), 0, (box) => bent(glide, { ...calm(), go: .8, sway: .8 }, 1.25, box, 1)));
    const xs = points.map((p) => p[0]), back = Math.min(...xs), long = Math.max(...xs) - back;
    const edge = (at: number) => { let most = 0; points.forEach((b, i) => { const a = points.at(i - 1)!, t = (at - a[0]) / (b[0] - a[0]); if (t >= 0 && t <= 1) most = Math.max(most, Math.abs(a[1] + (b[1] - a[1]) * t - 14)); }); return most; };
    return [...[.1, .2, .35, .5, .65, .8, .9].map((f) => edge(back + long * f)), Math.min(...points.flatMap((b, i) => { const a = points.at(i - 1)!; return (a[1] - 14) * (b[1] - 14) <= 0 && a[1] !== b[1] ? [a[0] + (b[0] - a[0]) * (14 - a[1]) / (b[1] - a[1])] : []; })) - back];
  };
  const kinds = ['none', 'gel', 'bend', 'splash', 'spread'] as const;
  kinds.forEach((a, i) => kinds.slice(i + 1).forEach((b) => { const other = shape(b); expect(Math.max(...shape(a).map((n, k) => Math.abs(n - other[k]!))), `${a} and ${b}`).toBeGreaterThan(2); }));
  const { fill } = glides.rings;
  expect(fill!('red', { ...calm(), since: .1 }, 46, 1.25)).toMatch(/^radial/);
  expect(fill!('red', calm(), 46, 1.25)).toMatch(/^conic/);
});
