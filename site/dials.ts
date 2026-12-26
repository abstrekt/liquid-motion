/* What can be set about the movement, for the live page and the gallery alike. The names are the CSS variables without `--ui-`. */
export const DIALS = [
  { name: 'liquid', label: 'Liquid', hint: 'How far things bend and swell.', min: 0, max: 2, start: 1.25 },
  { name: 'viscosity', label: 'Viscosity', hint: 'Thin like water, or thick like honey.', min: .25, max: 4, start: 2.6 },
  { name: 'speed', label: 'Speed', hint: 'Of everything that moves.', min: .25, max: 3, start: 1 },
] as const;
export const PRESSES = [{ value: 'rings', label: 'Rings and water' }, { value: 'gel', label: 'Soft gel' }, { value: 'bend', label: 'Bending water' }, { value: 'splash', label: 'Splash' }, { value: 'spread', label: 'Slow spread' }, { value: 'none', label: 'No press effect' }];
export const TYPINGS = [{ value: 'swell', label: 'Swelling edge' }, { value: 'ripple', label: 'Rings per key' }, { value: 'follow', label: 'Pool that follows' }, { value: 'none', label: 'No typing effect' }];
export type Moves = Record<(typeof DIALS)[number]['name'], number> & { press: string; typing: string };
export const MOVES: Moves = { liquid: 1.25, viscosity: 2.6, speed: 1, press: 'rings', typing: 'none' };
/** Safari keeps the old movement of a loading shape when `--ui-press` changes under it, so take the shapes out and put them back. */
export function redrawLoading() {
  const all = [...document.querySelectorAll<HTMLElement>('.ui-skeleton')];
  for (const e of all) e.style.display = 'none';
  void document.body.offsetHeight;
  for (const e of all) e.style.display = '';
}
