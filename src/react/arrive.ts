// How whatever opens comes in: a side sheet, a menu, a dialog, a toast. It is the liquid chosen with `--ui-press`, the same
// one that answers a press and carries the pill of a menu (glides.ts). One outline does it all; the content holds still inside. No React here.
import { dials } from './gel.ts';
import { bent, calm, chosen, type Feel, type Glide, glides, live, plain } from './glides.ts';
import { unglaze } from './glass.ts';
import { drops } from './movement.ts';
import { reducedMotion } from './reduced.ts';

/** `from`: the side it comes from. `slides`: pixels it comes from outside its place; what doesn't slide grows out of that side. */
type Way = { from: 'right' | 'top' | 'bottom'; slides?: number; ms: number; /** The most it bends, in pixels. */ size: number; /** The side it comes from is held: a wall, or the button it hangs on. */ held?: boolean; /** Lies on a page of its own colour, so it needs its shadow to be seen on the way. */ shade?: boolean; /** Its points along a side that goes across its way, and along one that goes with it. */ parts?: number; along?: number; fades?: boolean };
/** A panel leaves in this part of the time its way in takes, before that settles. */
const LEAVE = .55;
/** Everything that opens. The first that fits counts. */
const PANELS = '.ui-sheet, .ui-dialog, .ui-menu, .ui-popover, .ui-options, .ui-tooltip';
/** A panel's button may be on any side of it, for the browser flips a panel that has no room. */
function hangs(el: HTMLElement): Way['from'] {
  const id = CSS.escape(el.id), button = el.id ? document.querySelector(`[popovertarget="${id}"], [aria-controls="${id}"], [aria-describedby~="${id}"]`) : null;
  if (!button) return el.matches('.ui-tooltip') ? 'bottom' : 'top';
  const a = button.getBoundingClientRect(), b = el.getBoundingClientRect();
  return a.top + a.height / 2 > b.top + b.height / 2 ? 'bottom' : 'top';
}
function wayOf(el: HTMLElement): Way {
  if (el.matches('.ui-sheet')) return { from: 'right', slides: el.offsetWidth, ms: 290, size: 110, held: true, parts: 48 };
  if (el.matches('.ui-dialog')) return { from: 'bottom', slides: 36, ms: 250, size: 64, parts: 40, fades: true };
  if (el.matches('.ui-toast')) return { from: 'right', slides: 90, ms: 250, size: 34, along: 40, fades: true };
  return { from: hangs(el), ms: el.matches('.ui-tooltip') ? 150 : 200, size: 44, held: true, fades: true, shade: !el.matches('.ui-tooltip') };
}

/** A panel is far bigger than a pill and is read while it comes, so each kind gives more or less here. None narrows behind: that is for a pill pulled out of its place. */
const own: Record<keyof typeof glides, { gain: number; /** The same for a slim one. */ slim?: number; bend?: Glide['bend'] }> = {
  none: { gain: 1 },
  // The round nose of a drop, which fills out to its corners.
  rings: { gain: 1, bend: ({ u, v }, { sway }, size) => [-size * .55 * sway * Math.max(0, u) * v ** 4, 0] },
  gel: { gain: 1.2 },
  // A slim one, a toast, has no room for the deep hollow a pill has behind.
  bend: { gain: 1.1, bend: (spot, feel, size) => (spot.wide ? glides.bend.bend!(spot, feel, size) : [-size * .32 * feel.sway * (spot.v ** 2 - .4), 0]) },
  splash: { gain: 1.5, slim: .6 }, spread: { gain: .6 },
};
const panel = (kind: keyof typeof glides): Glide => ({ ...glides[kind], taper: 0, ...(own[kind].bend && { bend: own[kind].bend }) });

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** It sets off within the first tenth, then slows all the way to its place. */
const lead = (t: number) => 1 - (1 - t ** 1.3) ** 3;
/** Out it only gathers speed: it is not awaited, and nobody reads it any more. */
const off = (t: number) => t ** 1.7;
/** Steps through a way in, or `out`, from where it is already: `at` gets how far along it is and what it feels, and gives a keyframe. */
function steps(el: Element, ms: number, at: (far: number, feel: Feel, liquid: number) => Keyframe, out = false, start = 0) {
  const { liquid, pace, viscosity } = dials(el), glide = glides[liquid ? chosen(el) ?? 'none' : 'none'], feel = calm();
  const way = ms * pace, duration = out ? way : way + glide.after * 1000 * pace ** .5, many = Math.round(duration / 18), list: Keyframe[] = [];
  let was = start;
  for (let i = 0; i <= many; i++) {
    const t = Math.min(1, i * duration / many / way), far = out ? start * (1 - off(t)) : start + (1 - start) * lead(t);
    live(feel, Math.min(1, Math.abs(far - was) * way / (duration / many) / 1.7), !out && far > .94, glide.sway, i ? duration / many / 1000 : 0, { liquid, viscosity, pace });
    was = far;
    list.push(at(far, i === many && !out ? calm() : feel, liquid));
  }
  return { list, duration, glide };
}

/** Lets a panel that has just opened come in. One that gets its content a moment later, or grows on its way, goes on from where it was in its new size. */
export function arrive(el: HTMLElement): void {
  el.style.removeProperty('--ui-leave');
  if (reducedMotion() || !el.offsetWidth) return;
  const from = farOf(el);
  let way = comeIn(el, false, from), w = el.offsetWidth, h = el.offsetHeight;
  const watch = new ResizeObserver(() => {
    if (!el.offsetWidth || (el.offsetWidth === w && el.offsetHeight === h)) return;
    const at = way.map((a) => a.currentTime);
    if (way[0]!.playState === 'finished' || at.includes(null)) return watch.disconnect(); // there already, or stopped on its way
    [w, h] = [el.offsetWidth, el.offsetHeight]; way = comeIn(el, false, from); way.forEach((a, i) => { a.currentTime = at[i]!; }); follow();
  });
  const follow = () => { const last = way[1]!; last.onfinish = last.oncancel = () => { if (last === way[1]) watch.disconnect(); }; };
  follow(); watch.observe(el);
}
/** How far each panel is on its way, for one that is turned round before it got there. */
const ways = new WeakMap<HTMLElement, { body: Animation; at: number[] }>();
function farOf(el: HTMLElement): number {
  const way = ways.get(el);
  if (!way || way.body.playState !== 'running') return 0;
  return way.at[Math.min(way.at.length - 1, Math.round((way.body.effect!.getComputedTiming().progress ?? 1) * (way.at.length - 1)))]!;
}
/** The browser can keep a closed panel in its place above the page until it has left. Elsewhere it is gone at once. */
const LINGERS = typeof CSS !== 'undefined' && CSS.supports?.('overlay', 'auto');
/** How long a panel that has just been closed takes to leave, in milliseconds. 0: it is gone already. */
export const leaves = (el: HTMLElement | null): number => (el && LINGERS && 'motion' in document.documentElement.dataset && !reducedMotion() ? parseFloat(el.style.getPropertyValue('--ui-leave')) || 0 : 0);
/** Lets a panel that is being closed go back the way it came, bent the other way. It is closed at once for the keyboard and the pointer; only its picture stays, by the `display` transition in 60-motion.css. */
export function leave(el: HTMLElement): void {
  if (!leaves(el) || !el.offsetWidth) return;
  unglaze(el);
  comeIn(el, true, ways.get(el)?.body.playState === 'running' ? farOf(el) : 1);
}
function comeIn(el: HTMLElement, out: boolean, start: number): Animation[] {
  // The plain CSS way in, for a page without this.
  for (const a of el.getAnimations()) if (a.id === 'ui-arrive' || /^ui-(open|pour|flow|round)/.test((a as CSSAnimation).animationName ?? '')) a.cancel();
  const { from, slides = 0, ms, size, held, parts, along: points, fades, shade } = wayOf(el), style = getComputedStyle(el), color = style.backgroundColor, round = parseFloat(style.borderTopLeftRadius) || 0,
    // A see-through panel must not be painted twice: the colour that fills the shape is all there is on the way.
    sheer = !!style.getPropertyValue('--ui-glass-panel');
  const upright = from === 'top' || from === 'bottom', back = from === 'right' || from === 'bottom', way = back ? -1 : 1;
  // Held by a wall, it reaches into the wall, or its round corners would show there.
  const W = el.offsetWidth + (el.matches('.ui-sheet') ? 40 : 0), H = el.offsetHeight, wide = upright ? W > H * .5 : H > W * .5;
  const kind = dials(el).liquid ? chosen(el) ?? 'none' : 'none', glide = panel(kind);
  // Its outline cuts off its shadow. The layer the browser puts right under it (`::backdrop`) carries one along instead: a box as large, as round in front.
  const place = shade ? el.getBoundingClientRect() : undefined, under: Keyframe[] = [];
  const at: number[] = [], { list, duration } = steps(el, out ? ms * LEAVE : ms, (far, feel, liquid) => {
    at.push(far);
    const grown = slides ? 1 : far, w = upright ? W * mix(.8, 1, grown) : W * mix(.2, 1, grown), h = upright ? H * mix(.2, 1, grown) : H;
    const x = upright ? (W - w) / 2 : back ? W - w : 0, y = upright ? (back ? H - h : 0) : (H - h) / 2;
    const bend = bent(glide, feel, liquid, { x: w / 2, y: h / 2, w, h }, out ? -way : way, upright, wide, size * (wide ? own[kind].gain : own[kind].slim ?? 1));
    const bow = (px: number, py: number): [number, number] => {
      const [bx, by] = bend?.(px, py) ?? [px, py], along = upright ? py / h : px / w, free = held ? Math.max(0, Math.min(1, back ? 1 - along : along)) : 1;
      return [x + px + (bx - px) * free, y + py + (by - py) * free];
    }, corner = mix(Math.min(w, h, 88) / 2, round, far), shape = drops(w, h, corner, 1, 1, 1, upright, back, bow, parts, points);
    if (place) {
      const end = back ? 0 : h, tip = bow(w / 2, end)[1], [wideAt, side] = bow(w, end), slim = Math.max(0, w - wideAt), a = Math.min(y + (back ? 0 : h), tip, side), b = Math.max(y + (back ? 0 : h), tip, side), dips = (tip - side) * way + corner / 2, deep = Math.max(corner + slim * 2, dips), wideOf = dips > corner ? w * .5 : corner + slim * 1.4;
      const [top, bottom] = back ? [b - (b - a) / 2, y + h] : [y, a + (b - a) / 2], front = `${wideOf.toFixed(1)}px ${wideOf.toFixed(1)}px`, rest = `${corner.toFixed(1)}px ${corner.toFixed(1)}px`, d = `${deep.toFixed(1)}px ${deep.toFixed(1)}px`;
      under.push({ left: `${place.left + x}px`, top: `${place.top + top}px`, width: `${w}px`, height: `${Math.max(1, bottom - top)}px`, borderRadius: back ? `${front} ${rest} / ${d} ${rest}` : `${rest} ${front} / ${rest} ${d}`, opacity: Math.min(1, far * 2.5) });
    }
    const aside = (1 - far) * slides * -way;
    return { clipPath: shape, ...(sheer && { backgroundColor: 'transparent' }), borderImage: `${glide.fill?.(color, feel, Math.max(W, H) / 2, Math.min(1, liquid) * .6) ?? plain(color)} fill 0 / 0 / 99px`, ...(slides && { translate: upright ? `0 ${aside}px` : `${aside}px 0` }), ...(fades && { opacity: Math.min(1, far * 2.5) }) };
  }, out, start);
  // Gone, it stays gone until the browser takes it off the page.
  const how = { duration, id: 'ui-arrive', fill: out ? 'forwards' as const : 'none' as const }, body = el.animate(list, how);
  ways.set(el, { body, at });
  if (!out) el.style.setProperty('--ui-leave', `${Math.round(ms * LEAVE * dials(el).pace)}ms`);
  if (place) {
    const still = { position: 'fixed', right: 'auto', bottom: 'auto', margin: '0', background: 'none', boxShadow: style.boxShadow, pointerEvents: 'none' };
    // A browser that can't animate this layer only goes without the shadow on the way.
    try { return [body, el.animate(under.map((k) => ({ ...still, ...k })), { ...how, pseudoElement: '::backdrop' })]; } catch { /* below */ }
  }
  // Without one the shadow comes softly once it is there.
  return [body, el.animate(out ? [{ boxShadow: '0 0 0 transparent' }, { boxShadow: '0 0 0 transparent' }] : [{ boxShadow: '0 0 0 transparent' }, {}], out ? how : { duration: 160, delay: duration, fill: 'backwards', id: 'ui-arrive' })];
}

/** How a row that has just come moves on its way up. It has no body of its own to bend, so it leans, stretches or bobs. */
const rows: Record<keyof typeof glides, (feel: Feel, bob: number) => string> = {
  none: () => 'none', rings: (_, bob) => `scale(${1 + .012 * bob})`,
  gel: ({ sway }, bob) => `scale(${1 - .05 * sway + .04 * bob}, ${1 + .22 * sway - .14 * bob})`,
  bend: ({ sway }) => `perspective(500px) rotateX(${-38 * sway}deg)`,
  splash: (_, bob) => `translateY(${-6 * bob}px)`,
  spread: ({ sway }) => `scaleX(${1 - .4 * sway})`,
};
/** The first ten rows of a list that has just come, one after another. */
export function arriveRows(list: Element): void {
  if (reducedMotion()) return;
  [...list.children].slice(0, 10).forEach((el, i) => {
    for (const a of el.getAnimations()) if (a.id === 'ui-arrive' || (a as CSSAnimation).animationName === 'ui-rise') a.cancel();
    const kind = dials(el).liquid ? chosen(el) ?? 'none' : 'none';
    const { list: way, duration } = steps(el, 230, (far, feel, liquid) => {
      const bob = feel.since < 0 ? 0 : Math.sin(feel.since * 28) * Math.exp(-feel.since / .12) * Math.min(1.4, liquid / 1.25);
      return { opacity: Math.min(1, far * 1.6), translate: `0 ${(1 - far) * 26}px`, transform: rows[kind](feel, bob) };
    });
    el.animate(way, { duration, delay: i * 40, fill: 'backwards', id: 'ui-arrive' });
  });
}

/** The pile of toasts is shown a moment after a new one is in it. */
const met = new WeakSet<HTMLElement>();
const shown = (el: HTMLElement) => { if (met.has(el)) return; met.add(el); if (el.offsetWidth) arrive(el); else requestAnimationFrame(() => arrive(el)); };
/** Whatever has just been added or opened. */
export function opened(records: MutationRecord[]): void {
  for (const r of records) {
    const el = r.target as HTMLElement;
    if (r.attributeName === 'open' && el.matches('.ui-dialog')) { if (el.matches(':modal')) arrive(el); else if (!el.hasAttribute('open')) leave(el); }
    for (const n of r.addedNodes) if (n instanceof HTMLElement) for (const m of [n, ...n.querySelectorAll<HTMLElement>('.ui-toast, .ui-arrive')]) { if (m.matches('.ui-toast')) shown(m); else if (m.matches('.ui-arrive')) arriveRows(m); }
  }
}
/** A popover tells just before it opens or closes. Opened, it is there right after, and always before the next picture. */
export function opening(e: Event): void {
  const el = e.target as HTMLElement;
  if (!(el instanceof HTMLElement) || !el.matches(PANELS) || el.matches('dialog')) return;
  if ((e as ToggleEvent).newState !== 'open') return leave(el);
  queueMicrotask(() => { if (el.matches(':popover-open')) arrive(el); else requestAnimationFrame(() => { if (el.matches(':popover-open')) arrive(el); }); });
}
