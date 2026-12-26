// The rim of a glass panel bends what is behind it, like the edge of a real lens. Only on a see-through look (--ui-glass-panel
// is set), and only where the browser can bend a backdrop: Chrome and Edge. Everywhere else the panel keeps its blur from
// 65-glass.css. No React here.
const NS = 'http://www.w3.org/2000/svg';
/** How wide the rim is, and how far in from the edge it fetches what it shows. In pixels. */
const RIM = 13, PULL = 22;
/** How much of the panel's own colour is left at the very edge, of what there is in its middle. */
const THIN = .45;
const PANELS = '.ui-dialog, .ui-menu, .ui-popover, .ui-options';

const bends = () => (navigator as { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands.some(({ brand }) => brand === 'Chromium') ?? false;

/** How far a point is inside a rounded box, and which way is straight in. The four corners may differ, as on a side sheet. */
function inward(x: number, y: number, w: number, h: number, corners: number[]): [number, number, number] {
  const right = x > w / 2, low = y > h / 2, r = corners[low ? (right ? 2 : 3) : (right ? 1 : 0)]!;
  const a = right ? w - x : x, b = low ? h - y : y, sx = right ? -1 : 1, sy = low ? -1 : 1;
  if (a < r && b < r) { const dx = r - a, dy = r - b, d = Math.hypot(dx, dy) || 1; return [r - d, sx * dx / d, sy * dy / d]; }
  return a < b ? [a, sx, 0] : [b, 0, sy];
}
/** Red and green say how far to fetch from, sideways and down; blue says how much of it is rim. */
function picture(w: number, h: number, corners: number[]): string {
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h }), ink = canvas.getContext('2d');
  if (!ink) return '';
  const image = ink.createImageData(w, h), { data } = image;
  data.fill(128);
  for (let i = 3; i < data.length; i += 4) { data[i] = 255; data[i - 1] = 0; }
  const dot = (x: number, y: number) => {
    const [deep, nx, ny] = inward(x + .5, y + .5, w, h, corners), far = 1 - Math.max(0, deep) / RIM;
    if (far <= 0) return;
    const i = (y * w + x) * 4, pull = far * far;
    data[i] = 128 + 127 * pull * nx; data[i + 1] = 128 + 127 * pull * ny; data[i + 2] = 255 * far * far * (3 - 2 * far);
  };
  // Only the rim, and the corners a round edge cuts deeper into.
  const hem = Math.ceil(Math.max(RIM, ...corners));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (y >= hem && y < h - hem && x >= hem && x < w - hem) x = w - hem; dot(x, y); }
  ink.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

type Pane = { svg: SVGSVGElement; size: ResizeObserver };
const panes = new Map<HTMLElement, Pane>();
let count = 0;

export function unglaze(el: HTMLElement): void {
  const pane = panes.get(el);
  if (!pane) return;
  panes.delete(el);
  pane.size.disconnect(); pane.svg.remove();
  for (const name of ['backdrop-filter', 'background']) el.style.removeProperty(name);
}
function glaze(el: HTMLElement): void {
  unglaze(el);
  const style = getComputedStyle(el), w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
  if (!style.getPropertyValue('--ui-glass-panel') || w < RIM * 3 || h < RIM * 3) return;
  const corners = [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius].map((r) => Math.min(parseFloat(r) || 0, w / 2, h / 2));
  const href = picture(w, h, corners);
  if (!href) return;
  const make = (name: string, set: Record<string, string | number>, ...inside: SVGElement[]) => { const part = document.createElementNS(NS, name); for (const k in set) part.setAttribute(k, String(set[k])); part.append(...inside); return part; };
  const id = `ui-glass-${++count}`, tint = style.backgroundColor, whole = { x: 0, y: 0, width: w, height: h };
  // The middle is frosted and tinted as in the stylesheet. The rim is clearer, and fetches from further in. Both are one
  // filter, because a panel has no part of its own that could be tinted less.
  const filter = make('filter', { id, ...whole, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' },
    make('feImage', { href, ...whole, preserveAspectRatio: 'none', result: 'map' }),
    make('feColorMatrix', { in: 'map', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0', result: 'edge' }),
    make('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 20, result: 'far' }),
    make('feColorMatrix', { in: 'far', type: 'saturate', values: 1.7, result: 'frost' }),
    make('feFlood', { 'flood-color': tint, result: 'tint' }),
    make('feComposite', { in: 'tint', in2: 'frost', operator: 'over', result: 'middle' }),
    make('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 1.6, result: 'near' }),
    make('feDisplacementMap', { in: 'near', in2: 'map', scale: PULL * 2, xChannelSelector: 'R', yChannelSelector: 'G', result: 'bent' }),
    make('feFlood', { 'flood-color': tint, 'flood-opacity': THIN, result: 'thin' }),
    make('feComposite', { in: 'thin', in2: 'bent', operator: 'over', result: 'clear' }),
    make('feComposite', { in: 'clear', in2: 'edge', operator: 'in', result: 'rim' }),
    make('feComposite', { in: 'rim', in2: 'middle', operator: 'over' }));
  const svg = make('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }, filter) as SVGSVGElement;
  document.body.append(svg);
  el.style.setProperty('backdrop-filter', `url(#${id})`);
  el.style.setProperty('background', 'none');
  const size = new ResizeObserver(() => { if (Math.round(el.offsetWidth) !== w || Math.round(el.offsetHeight) !== h) { if (el.offsetWidth) glaze(el); else unglaze(el); } });
  size.observe(el);
  panes.set(el, { svg, size });
}

/** Once a panel is there and has settled. Returns what stops it. */
export function startGlass(): () => void {
  if (!bends()) return () => {};
  const toggled = async (e: Event) => {
    const el = e.target;
    if (!(el instanceof HTMLElement) || !el.matches(PANELS)) return;
    if ((e as ToggleEvent).newState !== 'open') return unglaze(el);
    if (!getComputedStyle(el).getPropertyValue('--ui-glass-panel')) return;
    // A panel that grows on its way starts a new movement in place of the old one, so look again until nothing moves. Glass that
    // came too early would lie under the colour of the way in, and the panel would be nearly white.
    for (let on = el.getAnimations(); on.length > 0; on = el.getAnimations().filter((a) => a.playState !== 'finished')) await Promise.allSettled(on.map((a) => a.finished));
    if (el.isConnected && el.matches(':popover-open, :modal')) glaze(el);
  };
  // Another look or another light while a panel is open.
  const again = () => { for (const el of [...panes.keys()]) glaze(el); };
  const look = new MutationObserver(again), dark = matchMedia('(prefers-color-scheme: dark)');
  look.observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette', 'data-theme'] });
  dark.addEventListener('change', again);
  document.addEventListener('toggle', toggled, true);
  return () => { look.disconnect(); dark.removeEventListener('change', again); document.removeEventListener('toggle', toggled, true); for (const el of [...panes.keys()]) unglaze(el); };
}
