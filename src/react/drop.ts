// A press, answered as if the control were liquid. No React here.
// This file finds the control, lays a layer under its words, keeps time and cleans up. What the liquid does is in kinds.ts:
// one of several answers, chosen with `--ui-press` on the page, a part of it or one control.
import { type Dials, dials } from './gel.ts';
import { chosen } from './glides.ts';
import { HELD, type Kind, type KindName, kinds, type Press } from './kinds.ts';
import { type Lens, lens, pass } from './lens.ts';
import { reducedMotion } from './reduced.ts';
import { fit, outline, stretch } from './skin.ts';
import { DRY, grid, RUN, STEP, still } from './water.ts';

/** What is only pressed. Where a marker moves to what was pressed (tabs, side menus, segmented choices, switches, sliders), that is the answer already. */
const SURFACE = '.ui-button, .ui-choice, .ui-tab, .ui-page, .ui-option, .ui-card-link, .ui-chip-remove, .ui-sort, .ui-toast-action, .ui-dropdown-button, .ui-row:is(a, button)';
/** The longest any of it is seen after the last press, in seconds at a viscosity of 1. */
const LONGEST = 2.4;
/** How far a moving edge may leave the control's box, in pixels. */
const PAST = 36;
/** How far light and shade reach over it, so a rim that swells out is as light or dark as the rest. */
const RIM = 24;
/** What is changed on the control while its liquid moves, and put back after. */
const OURS = ['position', 'isolation', 'transform', 'background-clip', 'filter', '--ui-squish'] as const;

type Pool = Press & {
  name: KindName; kind: Kind; host: HTMLElement; mark?: HTMLElement; before: string[];
  /** What was added to the control, and on it the canvas for light and shade and the layer that draws the fill. */
  layer: HTMLElement; canvas?: HTMLCanvasElement; ink?: CanvasRenderingContext2D; image?: ImageData; cut: { left: number; right: number; bottom: number }; lens?: Lens;
  /** The control has no fill of its own right now, so the moving shape is given a faint one. */
  bare: boolean; rim: number;
  /** Tells when the control changes size, such as a chip whose tick comes in. Asking on every frame would make the browser lay the page out once more each time. */
  sizes?: ResizeObserver;
  at: number; owed: number; age: number;
};
const pools = new Map<HTMLElement, Pool>();
let asked = 0;

let probe: CanvasRenderingContext2D | null | undefined;
const dots = new Map<string, number[]>();
/** A colour as four numbers up to 255. Any way of writing one is understood, by painting one dot with it. */
function dot(color: string): number[] {
  const known = dots.get(color);
  if (known) return known;
  probe ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  if (!probe) return [0, 0, 0, 255];
  probe.clearRect(0, 0, 1, 1); probe.fillStyle = color; probe.fillRect(0, 0, 1, 1);
  const found = [...probe.getImageData(0, 0, 1, 1).data];
  if (dots.size > 60) dots.clear();
  dots.set(color, found);
  return found;
}
/** Reads one colour ahead of time, because the first one is slow and the first press must not wait for it. */
export const warm = (): void => { dot('#000'); };
/** Whether the words on a control are light, so what is under them is dark. */
const lightWords = (el: Element) => { const [r, g, b] = dot(getComputedStyle(el).color); return r! * .3 + g! * .59 + b! * .11 > 140; };

/** How much of `place` lies past the end of what scrolls around `host`. */
function room(host: HTMLElement, place: { x: number; y: number; w: number; h: number }) {
  let box = host.parentElement;
  while (box && box !== document.body && getComputedStyle(box).overflow === 'visible') box = box.parentElement;
  const page = !box || box === document.body || box === document.documentElement, el = page ? document.documentElement : box!, at = el.getBoundingClientRect(), own = host.getBoundingClientRect();
  const left = page ? 0 : at.left + el.clientLeft, top = page ? 0 : at.top + el.clientTop, back = getComputedStyle(el).direction === 'rtl';
  const past = (n: number, most: number) => Math.max(0, Math.min(most, n)), x = own.left + host.clientLeft + place.x, y = own.top + host.clientTop + place.y;
  return {
    left: back ? past(left + el.clientWidth - el.scrollLeft - el.scrollWidth - x, place.w) : 0,
    right: back ? 0 : past(x + place.w - (left - el.scrollLeft + el.scrollWidth), place.w),
    bottom: past(y + place.h - (top - el.scrollTop + el.scrollHeight), place.h),
  };
}
/** Lays the layer under what is in `host`. `place` is its box there, in pixels; `round` its corners; `fade` lets it run out into the page instead of ending at an edge. */
function dig(host: HTMLElement, name: KindName, place: { x: number; y: number; w: number; h: number }, round: number, turned: Dials, fade?: { from: number; to: number }): Pool | undefined {
  const kind: Kind = kinds[name], shape = !!kind.shape && !fade, rim = shape && kind.tone ? RIM : 0, cells = kind.tone || kind.water ? grid(place.w + 2 * rim, place.h + 2 * rim, rim ? 0 : round, fade) : DRY, style = getComputedStyle(host);
  const canvas = kind.tone && Object.assign(document.createElement('canvas'), { width: cells.w, height: cells.h, className: 'ui-drops', ariaHidden: 'true' }), ink = canvas?.getContext('2d') ?? undefined;
  if (kind.tone && !ink) return;
  const before = OURS.map((p) => host.style.getPropertyValue(p)), bare = shape && style.backgroundImage === 'none' && dot(style.backgroundColor)[3]! < 6;
  // Everything is read before anything is written, or the browser would lay the page out again in between.
  const box = shape ? { x: -PAST, y: -PAST, w: place.w + 2 * PAST, h: place.h + 2 * PAST } : place, light = lightWords(host), cut = fade || shape ? room(host, box) : { left: 0, right: 0, bottom: 0 };
  if (style.position === 'static') host.style.position = 'relative';
  // A room of its own, so the layer lies over the control's fill and under its words.
  host.style.isolation = 'isolate';
  if (canvas) Object.assign(canvas.style, { position: 'absolute', left: `${place.x}px`, top: `${place.y}px`, width: `${place.w + 2 * rim}px`, height: `${place.h + 2 * rim}px`, zIndex: '-1', pointerEvents: 'none', borderRadius: `${round}px` });
  // A chip grows as its tick comes in, and its water with it.
  if (canvas && !fade && !shape) Object.assign(canvas.style, { width: '100%', height: '100%', borderRadius: 'inherit' });
  let layer: HTMLElement = canvas!, glass: Lens | undefined;
  if (fade || shape) {
    layer = document.createElement('span'); layer.ariaHidden = 'true'; if (canvas) layer.append(canvas);
    // Nothing out here may make the page scroll, so it stops where the content does.
    Object.assign(layer.style, { position: 'absolute', left: `${box.x + cut.left}px`, top: `${box.y}px`, width: `${box.w - cut.left - cut.right}px`, height: `${box.h - cut.bottom}px`, overflow: 'hidden', zIndex: '-1', pointerEvents: 'none' });
    if (canvas) Object.assign(canvas.style, { left: `${place.x - box.x - cut.left - rim}px`, top: `${place.y - box.y - rim}px`, borderRadius: shape ? '0' : `${round}px` });
  }
  if (shape) {
    // The layer takes over the fill, whatever it is and while it changes: it inherits it, and the control's own shows only behind its letters, where nobody sees it.
    layer.className = 'ui-drops-body';
    Object.assign(layer.style, { background: 'inherit', backgroundClip: 'border-box', transition: 'none' });
    host.style.backgroundClip = 'text';
    // It gives by itself, so the squash of the stylesheet stays away.
    host.style.setProperty('--ui-squish', 'var(--ui-grow)');
    if (kind.bends) { glass = lens(place.w, place.h, PAST); }
  }
  host.append(layer); if (glass) layer.append(glass.el);
  const pool: Pool = { name, kind, host, before, layer, canvas, ink, image: ink?.createImageData(cells.w, cells.h), cut, lens: glass, bare, rim,
    w: place.w, h: place.h, grid: cells, water: still(kind.water ? cells : DRY), skin: stretch(place.w, place.h, round), drops: [], dials: turned, light,
    give: 0, giveSpeed: 0, hub: { x: 0, y: 0 }, at: performance.now(), owed: 0, age: 0 };
  if (shape) { pool.sizes = new ResizeObserver(() => resize(pool)); pool.sizes.observe(host, { box: 'border-box' }); }
  return pool;
}
function empty(pool: Pool) {
  pool.sizes?.disconnect();
  pool.layer.remove();
  OURS.forEach((p, i) => { if (pool.before[i]) pool.host.style.setProperty(p, pool.before[i]!); else pool.host.style.removeProperty(p); });
  pools.delete(pool.host);
}
/** Paints light and shade, and tells how strong the strongest of it is, of 255. */
function paint(pool: Pool): number {
  const { image, ink, kind, rim, grid: { wet, seen, cell, w } } = pool;
  if (!image || !ink) return 0;
  const { data } = image;
  let most = 0;
  for (let k = 0; k < wet.length; k++) {
    const i = wet[k]!, tone = kind.tone!(pool, k, (i % w + .5) * cell - rim, (Math.floor(i / w) + .5) * cell - rim), at = i * 4;
    most = Math.max(most, Math.abs(tone));
    data[at] = data[at + 1] = data[at + 2] = tone > 0 ? 255 : 0;
    data[at + 3] = Math.min(255, Math.abs(tone)) * seen[k]!;
  }
  ink.putImageData(image, 0, 0);
  return most;
}
/** Fits the layer to the control's new size, in the same frame. */
function resize(pool: Pool) {
  const { host, layer, skin, cut } = pool, w = host.clientWidth || host.offsetWidth, h = host.clientHeight || host.offsetHeight;
  if (!w || !h || (w === pool.w && h === pool.h)) return;
  pool.w = w; pool.h = h; fit(skin, w, h, parseFloat(getComputedStyle(host).borderTopLeftRadius) || 0);
  layer.style.width = `${w + 2 * PAST - cut.left - cut.right}px`; layer.style.height = `${h + 2 * PAST - cut.bottom}px`;
  if (pool.canvas) { pool.canvas.style.width = `${w + 2 * RIM}px`; pool.canvas.style.height = `${h + 2 * RIM}px`; }
  shape(pool);
}
/** Draws the edge and moves the words, and tells whether either is still away from its place. */
function shape(pool: Pool): boolean {
  const { host, layer, kind, skin, cut, w, h } = pool;
  const x = PAST - cut.left, y = PAST;
  layer.style.clipPath = `path("${outline(skin, x + w / 2, y + h / 2)}${kind.more?.(pool, x, y) ?? ''}")`;
  // A control without a fill still shows its shape, faintly.
  if (pool.bare) layer.style.boxShadow = `inset 0 0 0 999px rgb(${pool.light ? '255 255 255' : '0 0 0'} / ${.063 * Math.min(1, pool.age / .05) * Math.max(0, 1 - pool.age / .7)})`;
  if (kind.words) {
    // The control moves with its words, around the point it is pressed at, and the layer with its fill moves back by as much.
    const { small, down } = kind.words(pool), k = 1 / (1 + small), dx = pool.hub.x - w / 2, dy = pool.hub.y - h / 2;
    host.style.transform = `translate(${dx * (1 - k)}px, ${dy * (1 - k) + down}px) scale(${k})`;
    layer.style.transformOrigin = `${x + pool.hub.x}px ${y + pool.hub.y}px`;
    layer.style.transform = `scale(${1 / k}) translateY(${-down}px)`;
  }
  if (pool.lens) {
    // Once the wave is too faint to see the filter goes, so the words are sharp again.
    const d = pool.drops[pool.drops.length - 1]!, strength = pool.dials.liquid / 1.25 * Math.exp(-d.age / .4) * Math.min(1, d.age / .05), bends = strength > .06;
    if (bends) pass(pool.lens, d.x, d.y, 60 + RUN * d.age, strength);
    host.style.filter = bends ? pool.lens.filter : pool.before[OURS.indexOf('filter')]!;
  }
  let most = Math.abs(pool.give) * 8;
  for (const n of skin.out) most = Math.max(most, Math.abs(n));
  return most > .12;
}
/** The steps never fit a frame exactly. Moves what is drawn on by the time left over, and gives back what undoes it, so every frame shows its own moment. */
function ahead(pool: Pool): () => void {
  const { owed, drops, skin: { out, speed, pull }, give, giveSpeed } = pool;
  pull.set(out); for (let i = 0; i < out.length; i++) out[i]! += speed[i]! * owed;
  for (const d of drops) d.age += owed;
  pool.give = give + giveSpeed * owed;
  return () => { out.set(pull); for (const d of drops) d.age -= owed; pool.give = give; };
}
function tick(now: number) {
  asked = 0;
  for (const pool of [...pools.values()]) {
    const { kind, host } = pool, down = !!kind.shape && !pool.mark && host.matches(':active');
    // Thicker liquid does all of it more slowly. A tab that was away doesn't have to catch up.
    pool.owed += Math.min(.05, Math.max(0, (now - pool.at) / 1000)) / pool.dials.pace; pool.at = now;
    for (; pool.owed >= STEP; pool.owed -= STEP) {
      for (const d of pool.drops) if (!(kind.waits && down && d.age >= HELD - STEP && d.age < HELD)) d.age += STEP;
      kind.step(pool); pool.age += STEP;
    }
    const back = ahead(pool), tone = paint(pool), away = !!kind.shape && !pool.mark && shape(pool);
    back();
    if (!pool.layer.isConnected || (!down && (pool.age > LONGEST || (pool.age > .3 && tone < 1 && !away && pool.drops.every((d) => d.age > kind.lasts))))) empty(pool);
  }
  if (pools.size) asked = requestAnimationFrame(tick);
}
function drop(pool: Pool, turned: Dials, x: number, y: number, wide?: number) {
  pool.drops = pool.drops.filter((d) => d.age < pool.kind.lasts).slice(-3);
  // The first press sets the point it gives around; a later one draws that point over to itself.
  if (Math.abs(pool.give) < .01) pool.hub = { x, y };
  const more = pool.drops.push({ x, y, age: 0, wide }) > 1; pool.age = more ? .05 : 0; pool.dials = turned;
  if (!pools.size) pool.at = performance.now();
  pools.set(pool.host, pool);
  // Its shape is there at once: a browser that is slow with the first frame would show the bare layer.
  if (pool.kind.shape && !pool.mark) shape(pool);
  asked ||= requestAnimationFrame(tick);
}
/** The pool that is there, unless another kind was chosen since. */
function there(host: HTMLElement, name: KindName, mark?: HTMLElement): Pool | undefined {
  const pool = pools.get(host);
  if (pool && (pool.name !== name || pool.mark !== mark)) { empty(pool); return; }
  return pool;
}

/** Answers a press on the control `target` is in, at that point of the window, or in its middle when it was pressed from the keyboard. A second press adds to the first. */
export function fall(target: Element, point?: { x: number; y: number }): void {
  const el = target.closest<HTMLElement>(SURFACE);
  if (!el || el.closest('.ui-segmented') || reducedMotion() || el.matches(':disabled, [aria-disabled=true]') || el.querySelector(':scope > input:disabled')) return;
  const turned = dials(el), name = chosen(el);
  if (!turned.liquid || !name) return;
  // The control may be swollen or squashed right now; the pool is measured without that.
  const seen = el.getBoundingClientRect(), w = el.clientWidth || el.offsetWidth, h = el.clientHeight || el.offsetHeight;
  if (!w || !h) return;
  const pool = there(el, name) ?? dig(el, name, { x: 0, y: 0, w, h }, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, turned);
  if (pool) drop(pool, turned, (point ? (point.x - seen.left) / seen.width : .5) * w, (point ? (point.y - seen.top) / seen.height : .5) * h);
}
/** A checkbox or radio just answered: it gives like jelly, and with some kinds something runs out from under it into the page. */
export function splash(mark: HTMLElement): void {
  if (reducedMotion()) return;
  const turned = dials(mark), { liquid, pace } = turned, host = mark.parentElement, name = chosen(mark);
  if (!liquid || !host || !name) return;
  for (const a of mark.getAnimations()) if (a.id === 'ui-drop') a.cancel();
  const give = (n: number) => `${1 + n * liquid} ${1 - n * liquid}`, { scale } = getComputedStyle(mark);
  // Starts from the squash it is held in, if it is, and ends at whatever size it has under the pointer.
  mark.animate([{ scale: scale === 'none' ? '1' : scale }, { scale: give(.16), offset: .28 }, { scale: give(-.1), offset: .52 }, { scale: give(.05), offset: .76 }, {}], { duration: 620 * pace, easing: 'ease-in-out', id: 'ui-drop' });
  if (!(kinds[name] as Kind).page) return;
  const a = mark.getBoundingClientRect(), b = host.getBoundingClientRect(), size = 72, x = a.left + a.width / 2 - b.left - size / 2, y = a.top + a.height / 2 - b.top - size / 2;
  // Marks side by side in one parent take turns: the liquid is always around the one just picked.
  const pool = there(host, name, mark) ?? dig(host, name, { x, y, w: size, h: size }, size / 2, turned, { from: 11, to: 32 });
  if (pool) { pool.mark = mark; drop(pool, turned, size / 2, size / 2, 5); }
}
/** Takes all the liquid away. */
export function dry(): void { for (const pool of [...pools.values()]) empty(pool); cancelAnimationFrame(asked); asked = 0; }
