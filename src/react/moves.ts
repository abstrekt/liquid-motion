/* What can be set about the movement. The names are the CSS variables without `--ui-`. */
export const DIALS = [
  { name: 'liquid', label: 'Liquid', hint: 'How far things bend and swell.', min: 0, max: 2 },
  { name: 'viscosity', label: 'Viscosity', hint: 'Thin like water, or thick like honey.', min: .25, max: 4 },
  { name: 'speed', label: 'Speed', hint: 'Of everything that moves.', min: .25, max: 3 },
] as const;
export const PRESSES = [{ value: 'rings', label: 'Rings and water' }, { value: 'gel', label: 'Soft gel' }, { value: 'bend', label: 'Bending water' }, { value: 'splash', label: 'Splash' }, { value: 'spread', label: 'Slow spread' }, { value: 'none', label: 'No press effect' }];
export const TYPINGS = [{ value: 'swell', label: 'Swelling edge' }, { value: 'ripple', label: 'Rings per key' }, { value: 'follow', label: 'Pool that follows' }, { value: 'none', label: 'No typing effect' }];
export const LOADINGS = [{ value: 'rings', label: 'Rings' }, { value: 'gel', label: 'Soft gel' }, { value: 'bend', label: 'Bending water' }, { value: 'splash', label: 'Splash' }, { value: 'spread', label: 'Slow spread' }, { value: 'none', label: 'Sweep of light' }];
/** Templates: one motion for every element at once. One pick for everything: how far and how thick, the press, the typing and the loading shapes. The numbers are in the stylesheet too, under `data-moves` (60-motion.css). */
export const MOTIONS: { value: string; label: string; hint: string; set: Parts }[] = [
  { value: 'water', label: 'Water', hint: 'Rings run out from where you press.', set: { liquid: 1.25, viscosity: 2.6, speed: 1, press: 'rings', typing: 'ripple', loading: 'rings' } },
  { value: 'gel', label: 'Gel', hint: 'Soft and thick. It gives, then settles.', set: { liquid: 1.4, viscosity: 3.6, speed: .9, press: 'gel', typing: 'swell', loading: 'gel' } },
  { value: 'stream', label: 'Stream', hint: 'Water that bends as it runs.', set: { liquid: 1.5, viscosity: 1.4, speed: 1.1, press: 'bend', typing: 'follow', loading: 'bend' } },
  { value: 'splash', label: 'Splash', hint: 'A drop falls and the water jumps.', set: { liquid: 1.6, viscosity: 1, speed: 1.2, press: 'splash', typing: 'ripple', loading: 'splash' } },
  { value: 'ink', label: 'Ink', hint: 'Spreads slowly and calmly.', set: { liquid: .8, viscosity: 3.6, speed: .8, press: 'spread', typing: 'follow', loading: 'spread' } },
  { value: 'still', label: 'Still', hint: 'Hardly moves, with no effects.', set: { liquid: .3, viscosity: 2.6, speed: 1.2, press: 'none', typing: 'none', loading: 'none' } },
];
type Parts = Record<(typeof DIALS)[number]['name'], number> & { press: string; typing: string; loading: string };
export type Moves = Parts & { motion: string };
const WATER = MOTIONS[0]!;
const setOf = (motion: unknown) => MOTIONS.find((m) => m.value === motion) ?? WATER;
/** Every part of a motion, with your own changes to it on top: `movesOf({ motion: 'gel', speed: 2 })`. */
export function movesOf(moves: Partial<Moves> = {}): Moves {
  const { value, set } = setOf(moves.motion);
  return { ...set, ...Object.fromEntries(names.filter((n) => fits(n, moves[n])).map((n) => [n, moves[n]])), motion: value };
}
const KEY = 'ui-moves', names = ['liquid', 'viscosity', 'speed', 'press', 'typing', 'loading'] as const;
function fits(name: keyof Parts, v: unknown): boolean {
  if (name === 'press' || name === 'typing' || name === 'loading') return { press: PRESSES, typing: TYPINGS, loading: LOADINGS }[name].some((o) => o.value === v);
  const { min, max } = DIALS.find((d) => d.name === name)!;
  return typeof v === 'number' && v >= min && v <= max;
}
/** What the stylesheet starts with. */
export const MOVES: Moves = movesOf();
/** The motion when it isn't the usual one, and only the parts that differ from it, so a later change of a motion still reaches everyone who left it alone. */
export function changed(moves: Partial<Moves>): Partial<Moves> {
  const { value, set } = setOf(moves.motion);
  return { ...(value !== WATER.value && { motion: value }), ...Object.fromEntries(names.filter((n) => fits(n, moves[n]) && moves[n] !== set[n]).map((n) => [n, moves[n]])) };
}

/** What was picked in this browser; empty when nothing was, or when the browser keeps nothing. */
export function keptMoves(): Partial<Moves> {
  try { const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}'); return kept && typeof kept === 'object' ? changed(kept) : {}; } catch { return {}; }
}
export function keepMoves(moves: Partial<Moves>): void {
  try { const own = changed(moves); if (Object.keys(own).length) localStorage.setItem(KEY, JSON.stringify(own)); else localStorage.removeItem(KEY); } catch { /* It lasts until the page is loaded again. */ }
}
/** Sets the movement of a page, or of one part of it. What is left out goes back to the usual. */
export function applyMoves(moves: Partial<Moves>, root: HTMLElement = document.documentElement): void {
  const { style, dataset } = root, own = changed(moves), kind = () => getComputedStyle(root).getPropertyValue('--ui-loading'), before = kind();
  if (MOTIONS.some((m) => m.value === moves.motion)) dataset.moves = moves.motion; else delete dataset.moves;
  for (const n of names) if (n in own) style.setProperty(`--ui-${n}`, String(own[n])); else style.removeProperty(`--ui-${n}`);
  if (kind() === before) return;
  // Safari keeps the old movement of a loading shape when `--ui-loading` changes under it, so take the shapes out and put them back.
  const shapes = [...root.querySelectorAll<HTMLElement>('.ui-skeleton')], shown = shapes.map((e) => e.style.display);
  for (const e of shapes) e.style.display = 'none';
  void root.offsetHeight;
  shapes.forEach((e, i) => { e.style.display = shown[i]!; });
}
