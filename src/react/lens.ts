// Bends what is drawn, words too, as a ring of waves passes: an SVG filter that moves every point by what a picture says. No React here.
const NS = 'http://www.w3.org/2000/svg';
/** The most a point is moved, in pixels each way. More than this and words can't be read. */
const MOST = 1.3;

let picture = '';
/** One wave in a ring, long enough that no letter is torn. Red says how far to move sideways, green how far up or down; the middle of both is not at all. */
function waves(): string {
  if (picture) return picture;
  const size = 256, canvas = Object.assign(document.createElement('canvas'), { width: size, height: size }), ink = canvas.getContext('2d');
  if (!ink) return '';
  const image = ink.createImageData(size, size), { data } = image;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x + .5 - size / 2, dy = y + .5 - size / 2, r = Math.hypot(dx, dy) / (size / 2), f = (r - .25) / .75, i = (y * size + x) * 4;
    const move = f > 0 && f < 1 ? Math.sin(2 * Math.PI * f) * Math.sin(Math.PI * f) ** 2 : 0;
    data[i] = 128 + 127 * move * dx / (r * size / 2); data[i + 1] = 128 + 127 * move * dy / (r * size / 2); data[i + 2] = 128; data[i + 3] = 255;
  }
  ink.putImageData(image, 0, 0);
  return (picture = canvas.toDataURL());
}
/**
 * Safari counts a filter's pixels from the corner of the page, not of the control, so there everything is said in
 * parts of the control's width and height. The others don't agree on what a strength in parts means, so they get pixels.
 */
const inParts = () => navigator.vendor?.startsWith('Apple') ?? false;
let count = 0;
export type Lens = { filter: string; el: SVGSVGElement; image: SVGElement; maps: SVGElement[]; soft: SVGElement; w: number; h: number };
/** A lens for a control of this size, that may reach `past` pixels over its edge. */
export function lens(width: number, height: number, past: number): Lens {
  const make = (name: string, set: Record<string, string | number>, ...inside: SVGElement[]) => { const el = document.createElementNS(NS, name); for (const k in set) el.setAttribute(k, String(set[k])); el.append(...inside); return el; };
  // What one is in each direction: a pixel, or the whole control.
  const parts = inParts(), w = parts ? width : 1, h = parts ? height : 1, units = parts ? 'objectBoundingBox' : 'userSpaceOnUse';
  const id = `ui-lens-${++count}`, image = make('feImage', { href: waves(), preserveAspectRatio: 'none', x: 0, y: 0, width: 1, height: 1, result: 'waves' });
  // Sideways and then up or down, because in parts the two have a strength of their own. Blue is the middle everywhere.
  const maps = [make('feDisplacementMap', { in: 'SourceGraphic', in2: 'all', xChannelSelector: 'R', yChannelSelector: 'B', scale: 0, result: 'across' }), make('feDisplacementMap', { in: 'across', in2: 'all', xChannelSelector: 'B', yChannelSelector: 'G', scale: 0, result: 'bent' })];
  // Points are moved without smoothing between them, so a trace of blur takes the steps off. Safari blurs too much for that.
  const soft = make('feGaussianBlur', { in: 'bent', stdDeviation: 0 });
  const filter = make('filter', { id, filterUnits: units, primitiveUnits: units, x: -past / w, y: -past / h, width: (width + 2 * past) / w, height: (height + 2 * past) / h, 'color-interpolation-filters': 'sRGB' },
    make('feFlood', { 'flood-color': 'rgb(128 128 128)', result: 'calm' }), image, make('feMerge', { result: 'all' }, make('feMergeNode', { in: 'calm' }), make('feMergeNode', { in: 'waves' })), ...maps,
    ...parts ? [] : [soft]);
  const el = make('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute;pointer-events:none' }, filter) as SVGSVGElement;
  return { filter: `url(#${id})`, el, image, maps, soft, w, h };
}
/** Puts the ring's outer edge `far` pixels from a point, at a strength of 0 to 1 (more with more liquid). */
export function pass({ image, maps, soft, w, h }: Lens, x: number, y: number, far: number, strength: number): void {
  const r = Math.max(1, far);
  for (const [k, v] of [['x', (x - r) / w], ['y', (y - r) / h], ['width', r * 2 / w], ['height', r * 2 / h]] as const) image.setAttribute(k, v.toFixed(5));
  soft.setAttribute('stdDeviation', (.3 * Math.min(1, strength * 2)).toFixed(3));
  maps.forEach((map, i) => map.setAttribute('scale', (2 * MOST * strength / (i ? h : w)).toFixed(5)));
}
