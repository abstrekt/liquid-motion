// Movement, for projects that want it. Nothing here runs until startMotion() is called, and none of it plays for a reader
// who asked the computer for less. No React in this file, so any page can use it: import { startMotion } from '…/motion'.
import { opened, opening } from './arrive.ts';
import { dry, fall, splash, warm } from './drop.ts';
import { dials, pour, settle, type Holder } from './gel.ts';
import { bent, calm as rested, chosen, glides, isWide, type Line, live, plain, write } from './glides.ts';
import { startGlass } from './glass.ts';
import type { IconName } from './icons.generated.ts';
import { reducedMotion } from './reduced.ts';
import { still as calm, type as typed } from './typing.ts';

export { reducedMotion };

const EASE = 'cubic-bezier(.34, 1.4, .5, 1)', MIDDLE = '50% 50%', still = { transform: 'none' };
/** The longest an icon moves, waits included. */
export const LONGEST = 720;

/** What moves (lines by their place in the drawing, or '*' for the whole icon), how, for how long, after what wait, round which point. */
export type Move = [parts: number[] | '*', frames: Keyframe[] | 'draw', ms: number, wait?: number, pivot?: string];
// Distances are in the units of a 24 by 24 icon. Every movement ends at the resting shape.
const nudge = (x: number, y: number): Keyframe[] => {
  // Longer along the way it goes and thinner across it, then the other way round as it lands.
  const shape = (k: number) => `scale(${1 + (Math.abs(x) >= Math.abs(y) ? k : -k)}, ${1 + (Math.abs(x) >= Math.abs(y) ? -k : k)})`;
  return [still, { transform: `translate(${x}px, ${y}px) ${shape(.14)}`, offset: .4 }, { transform: shape(-.07), offset: .75 }, still];
};
const swing = (...degrees: number[]): Keyframe[] => [0, ...degrees, 0].map((d) => ({ transform: `rotate(${d}deg)` }));
const spin = (degrees: number): Keyframe[] => [{ transform: 'rotate(0deg)' }, { transform: `rotate(${degrees}deg)` }];
const from = (transform: string, opacity = 1): Keyframe[] => [{ transform, opacity }, { transform: 'none', opacity: 1 }];
const through = (transform: string, offset = .4): Keyframe[] => [still, { transform, offset }, still];
const pop: Keyframe[] = [{ transform: 'scale(.3)', opacity: .2 }, { transform: 'scale(1.2)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1 }];
const beat: Keyframe[] = [still, { transform: 'scale(1.16)', offset: .35 }, { transform: 'scale(.96)', offset: .7 }, still];
const inTurn = (parts: number[], frames: Move[1], ms: number, apart: number, pivot?: string): Move[] => parts.map((p, n) => [[p], frames, ms, n * apart, pivot]);

export const iconMoves: Record<IconName, Move[]> = {
  // where to go
  'arrow-down': [['*', nudge(0, 4), 420]], 'arrow-left': [['*', nudge(-4, 0), 420]], 'arrow-right': [['*', nudge(4, 0), 420]], 'arrow-up': [['*', nudge(0, -4), 420]],
  'chevron-down': [['*', nudge(0, 3.5), 420]], 'chevron-left': [['*', nudge(-3.5, 0), 420]], 'chevron-right': [['*', nudge(3.5, 0), 420]], 'chevron-up': [['*', nudge(0, -3.5), 420]],
  'chevrons-up-down': [[[0], nudge(0, 2.4), 420], [[1], nudge(0, -2.4), 420]], 'external-link': [[[0, 1], nudge(2.6, -2.6), 440]], 'log-out': [[[0, 1], nudge(3, 0), 440]],
  house: [[[0], through('scaleX(.35)', .45), 560, 0, '37% 60%']], globe: [[[1], from('scaleX(-1)'), 560]], menu: inTurn([0, 1, 2], 'draw', 260, 90), monitor: [[[0], from('scaleY(.2)'), 400, 0, '50% 42%'], [[1], from('scaleX(.1)'), 300, 160, '50% 88%']],
  // what to do
  archive: [[[0], nudge(0, -3), 480], [[2], 'draw', 300, 180]], copy: [[[0], nudge(1.6, 1.6), 440], [[1], nudge(-1.6, -1.6), 440]], download: [[[0, 2], nudge(0, 3.4), 440]], upload: [[[0, 1], nudge(0, -3.4), 440]],
  ellipsis: inTurn([2, 0, 1], nudge(0, -3.5), 340, 70), 'list-filter': inTurn([0, 1, 2], 'draw', 260, 90), minus: [['*', through('scaleX(.4)'), 380]], plus: [['*', spin(90), 420]], x: [['*', spin(90), 380]],
  'pencil-line': [[[1, 2], swing(-10, 6, -4), 520, 0, '10% 90%'], [[0], 'draw', 360, 140]], 'rotate-ccw': [['*', spin(-360), 560]], settings: [['*', spin(60), 520]],
  search: [['*', [still, { transform: 'translate(-2px, -2px) rotate(-12deg)' }, { transform: 'translate(2px, -1px)' }, still], 560]],
  'share-2': [[[1], pop, 300, 0, '25% 50%'], [[3, 4], 'draw', 220, 120], [[0], pop, 300, 240, '75% 21%'], [[2], pop, 300, 240, '75% 79%']], 'trash-2': [[[3, 4], swing(-14, 5), 480, 0, '12% 25%']],
  // what it says
  bell: [['*', swing(13, -10, 6), 560, 0, '50% 10%']], check: [[[0], 'draw', 380]], 'circle-check': [[[0], beat, 440], [[1], 'draw', 340, 120]], circle: [['*', beat, 440]],
  'circle-alert': [[[0], beat, 440], [[1], nudge(0, -2.5), 440, 60], [[2], pop, 300, 160, '50% 67%']], 'circle-question-mark': [[[0], beat, 440], [[1], 'draw', 380, 60], [[2], pop, 240, 320, '50% 71%']],
  'circle-x': [[[0], beat, 440], [[1], 'draw', 220, 100], [[2], 'draw', 220, 220]], info: [[[0], beat, 440], [[1], 'draw', 280, 80], [[2], pop, 280, 240, '50% 33%']], 'triangle-alert': [['*', swing(9, -7, 4), 480, 0, '50% 85%']],
  clock: [[[1], spin(360), 600]], eye: [[[0, 1], through('scaleY(.1)'), 420]], heart: [['*', beat, 460]], lock: [[[1], nudge(0, -3), 440]], sparkles: [[[0], through('scale(.6) rotate(25deg)'), 520, 0, '46% 54%'], [[1, 2], pop, 380, 180, '83% 17%'], [[3], pop, 300, 280, '17% 83%']],
  star: [['*', spin(72), 520]], flag: [['*', [still, { transform: 'skewY(8deg)' }, { transform: 'skewY(-5deg)' }, still], 560, 0, '17% 50%']], tag: [['*', swing(-12, 8, -4), 520, 0, '31% 31%']],
  // speaking and listening
  mic: [[[2], nudge(0, -2.4), 440], [[1], 'draw', 340, 100]], 'audio-lines': inTurn([0, 1, 2, 3, 4, 5], through('scaleY(.4)'), 380, 50, MIDDLE), square: [['*', beat, 440]],
  'volume-2': [[[1], 'draw', 240, 60], [[2], 'draw', 280, 180]], play: [['*', nudge(2.6, 0), 420]], 'message-circle': [['*', swing(-8, 6, -3), 520, 0, '15% 90%']],
  // things
  calendar: [[[0, 1], nudge(0, -1.6), 400], [[3], 'draw', 320, 100]], 'chart-column': inTurn([3, 2, 1], from('scaleY(.1)'), 380, 80, '50% 71%'), 'trending-up': [[[1], 'draw', 460], [[0], pop, 280, 340, '79% 42%']],
  'file-text': inTurn([2, 3, 4], 'draw', 240, 110), folder: [['*', through('skewX(-9deg)'), 440, 0, '50% 85%']], image: [[[1], from('translateY(5px)', .2), 480], [[2], 'draw', 440, 60]], inbox: [[[0], from('translateY(-5px)', .2), 460]],
  layers: [[[0], nudge(0, -2.6), 440], [[2], nudge(0, 2.6), 440]], link: [[[0], nudge(1.8, -1.8), 460], [[1], nudge(-1.8, 1.8), 460]], mail: [[[0], from('scaleY(-1)'), 460, 0, '50% 29%']],
  moon: [['*', swing(-22, 8), 540]], sun: [[[0], beat, 480], [[1, 2, 3, 4, 5, 6, 7, 8], spin(45), 520]], user: [[[0, 1], nudge(0, 1.8), 440]], users: [[[0, 3], nudge(-1.4, 0), 460], [[1, 2], nudge(1.4, 0), 460]],
};
/**
 * Moves for icons the package doesn't draw, under the names projects give them. Add your own here at run time
 * (`ownMoves.mine = […]`). A drawing with no entry still moves: it beats as a whole.
 */
export const ownMoves: Record<string, Move[]> = {
  play: [['*', nudge(3, 0), 420]], pause: [[[0], nudge(0, -2.4), 420], [[1], nudge(0, -2.4), 420, 90]], 'volume-2': [[[1, 2], pop, 300, 0, '30% 50%']],
  captions: [[[1], 'draw', 420]], maximize: [['*', through('scale(1.2)'), 420]], minimize: [['*', through('scale(.8)'), 420]], studio: [['*', through('scaleX(1.12)'), 420]],
  'pop-out': [[[1], nudge(2, 2), 440]], timeline: inTurn([1, 2, 3], 'draw', 240, 100), library: [[[0], swing(-12, 4), 480, 0, '75% 80%']],
  music: [['*', swing(-10, 8, -4), 560, 0, '40% 80%']], lightbulb: [[[0], beat, 440], [[1, 2], nudge(0, 1.4), 360, 80]], clapperboard: [[[0, 1, 2], swing(-10, 3), 500, 0, '12% 45%']],
  palette: [['*', swing(-14, 9, -4), 560]], brain: [['*', beat, 480]], waypoints: [['*', spin(90), 520]], compass: [[[1], spin(360), 620]], shuffle: [['*', nudge(3, 0), 420]],
  database: [[[0], nudge(0, -2.4), 440]], ticket: [['*', swing(-10, 7, -3), 520]],
};
/** Icons that tell the reader something, so they also play when they appear. */
const TELLS = ['check', 'circle-check', 'circle-alert', 'circle-x', 'triangle-alert'];

// `data-icon` alone is enough, so a drawing from anywhere can move without taking the package's look.
const ICON = '.ui-icon, [data-icon]';
const movesOf = (name: string | undefined) => (name ? (iconMoves as Record<string, Move[]>)[name] ?? ownMoves[name] : undefined);
const nameOf = (icon: Element) => icon.getAttribute('data-icon') ?? [...icon.classList].map((c) => c.replace(/^ui-icon-?/, '')).find((n) => movesOf(n));
/** Plays an icon once. While it moves, another call changes nothing. A CSS icon (a <span>) has no lines, so it moves as a whole. */
export function playIcon(icon: Element) {
  // The press and release scaling is a CSS transition; only a move already playing holds this one back.
  if (reducedMotion() || icon.getAnimations({ subtree: true }).some((a) => !('transitionProperty' in a))) return;
  // A drawing's lines sit in a <g>, or straight in the <svg>. A move naming a line it doesn't have moves the whole instead.
  const lines = icon.querySelector(':scope > g') ?? (icon.querySelector(':scope > path, :scope > circle, :scope > rect, :scope > line') ? icon : null);
  let moves = movesOf(nameOf(icon)) ?? [['*', beat, 440] as Move];
  if (lines && moves.some(([parts]) => parts !== '*' && parts.some((i) => i >= lines.children.length))) moves = [['*', beat, 440]];
  const whole = moves.filter(([parts]) => parts === '*');
  for (const [parts, frames, duration, delay = 0, transformOrigin = MIDDLE] of lines ? moves : whole.length ? whole : [['*', beat, 440] as Move]) {
    for (const el of parts === '*' ? [lines ?? icon] : parts.map((i) => lines!.children[i]!)) {
      if (frames === 'draw') {
        const long = (el as SVGGeometryElement).getTotalLength(), strokeDasharray = `${long} ${long + 4}`;
        el.animate([{ strokeDasharray, strokeDashoffset: long }, { strokeDasharray, strokeDashoffset: 0 }], { duration, delay, easing: 'ease-out', fill: 'backwards' });
      } else el.animate(frames.map((f) => ({ ...f, transformOrigin })), { duration, delay, easing: frames.length > 2 ? 'ease-in-out' : EASE, fill: 'backwards' });
    }
  }
}

const HOLDER = 'button, a, label, summary, [role=option], [role=menuitem]';
const isOff = (el: Element) => el.matches(':disabled, [aria-disabled=true]') || !!el.querySelector(':scope > input:disabled');
/** Plays the icons that belong to a control, not those of another control inside it. */
function playIn(holder: Element) { if (!isOff(holder)) for (const icon of holder.querySelectorAll(ICON)) if (icon.closest(HOLDER) === holder) playIcon(icon); }

/** A box inside whatever holds the shape: where it starts and how big it is. */
export type Box = { x: number; y: number; w: number; h: number };
/**
 * The mark's own shape, as a path: a drop at each end and a waist between them. `head` and `tail` are how thick the two
 * ends are and `waist` the middle, each from 0 to 1. With all three at 1 it is the plain rounded box it rests as.
 */
export function drops(w: number, h: number, round: number, head = 1, tail = 1, waist = 1, upright = false, back = false, bend?: Parameters<typeof write>[1], straight?: number, curved?: number): string {
  const [long, thick] = upright ? [h, w] : [w, h], mid = thick / 2;
  const a = mid * (back ? head : tail), b = mid * (back ? tail : head), n = mid * waist;
  const ra = Math.min(round, a, long / 2), rb = Math.min(round, b, long / 2), k = .45;
  const pull = (8 * n - a - b) / 6;
  const p = (u: number, v: number) => (upright ? [mid + v, u] : [u, mid + v]) as [number, number], low = long * .42, high = long * .58;
  const line: Line = { from: p(ra, -a), to: [[p(low, -pull), p(high, -pull), p(long - rb, -b)], [p(long - rb * k, -b), p(long, -b + rb * k), p(long, -b + rb)], [p(long, b - rb)], [p(long, b - rb * k), p(long - rb * k, b), p(long - rb, b)],
    [p(high, pull), p(low, pull), p(ra, a)], [p(ra * k, a), p(0, a - ra * k), p(0, a - ra)], [p(0, -a + ra)], [p(0, -a + ra * k), p(ra * k, -a), p(ra, -a)]] };
  return write(line, bend, straight, curved);
}
const FRAMES = 30, mix = (a: number, b: number, t: number) => a + (b - a) * t;
const frames = (at: (t: number) => Keyframe, many = FRAMES): Keyframe[] => Array.from({ length: many + 1 }, (_, i) => at(i / many));
/** In milliseconds: a tick filling its box, and a marker gliding to the item just picked, which must not keep the reader waiting. A far one is there sooner still. */
const TRAVEL = 480, GLIDES = 280;
/** How long a trip of `way` takes, against one to the next item: the farther, the shorter, so a jump over a whole menu is snappy. */
const sooner = (way: number, size: number) => Math.min(1, Math.max(.68, (way / size) ** -.2));
/** How a marker gets from one place to another, as gel would: the front rounds and leaves first, the back is dragged into a tail, and it wobbles to rest. However far it goes, the tail is no longer than the marker: it is one drop on its way, never a band over all that lies between. */
export function travel(el: Element, pseudoElement: string, from: Box, to: Box): void {
  const upright = Math.abs(to.y - from.y) > Math.abs(to.x - from.x);
  const [u, len] = upright ? (['y', 'h'] as const) : (['x', 'w'] as const);
  const back = to[u] < from[u], round = parseFloat(getComputedStyle(el, pseudoElement).borderTopLeftRadius) || 0;
  // A marker that isn't longer than it is wide keeps its box and is bent instead (glides.ts): a neck across it looks like a bone, not a drop.
  const wide = isWide(to, upright), { liquid, pace } = dials(el);
  const way = Math.abs(to[u] - from[u]), far = sooner(way, Math.max(from[len], to[len], 1)), most = Math.max(from[len], to[len]) * Math.max(.01, Math.min(1.6, liquid * .8));
  // Having arrived, its own kind of liquid still has something to do in the same place.
  const glide = glides[liquid ? chosen(el) ?? 'none' : 'none'], glideFor = GLIDES * pace * far, after = glide.after * 1000 * pace ** .5 * far, duration = glideFor + after, many = Math.round(FRAMES * duration / glideFor);
  const feel = rested(), color = getComputedStyle(el, pseudoElement).backgroundColor;
  // Painted far past its own box, or whatever bends out of the box would be cut off.
  const paint = (reach: number) => ({ background: 'none', borderImage: `${glide.fill?.(color, feel, reach, liquid) ?? plain(color)} fill 0 / 0 / 99px` });
  const shape = (w: number, h: number) => bent(glide, feel, liquid, { x: w / 2, y: h / 2, w, h }, back ? -1 : 1, upright, wide);
  const list = frames((all) => {
    const t = Math.min(1, all * duration / glideFor);
    // It gets going within the first tenth instead of starting at full speed, which looks like a jump over a long way.
    const lead = 1 - (1 - t ** 1.3) ** 3, slow = mix(lead, (t * t * (3 - 2 * t)) ** Math.max(1, liquid), Math.min(1, liquid));
    const trail = way ? lead - ((wide ? glide.stretch : glide.tail) ?? 1) * most * Math.tanh(Math.max(0, lead - slow) * way / most) / way : lead;
    const start = mix(from[u], to[u], back ? lead : trail), end = mix(from[u] + from[len], to[u] + to[len], back ? trail : lead);
    live(feel, way ? Math.tanh(Math.max(0, lead - slow) * way / most * 1.8) : 0, 1 - lead < .06, glide.sway, all ? duration / many / 1000 / far : 0, { liquid, viscosity: 1, pace });
    if (all === 1) Object.assign(feel, rested());
    if (t === 1) return { left: `${to.x}px`, top: `${to.y}px`, width: `${to.w}px`, height: `${to.h}px`, right: 'auto', bottom: 'auto', ...paint(Math.max(to.w, to.h) / 2), clipPath: drops(to.w, to.h, round, 1, 1, 1, upright, false, shape(to.w, to.h)) };
    const box = { x: mix(from.x, to.x, t), y: mix(from.y, to.y, t), w: mix(from.w, to.w, t), h: mix(from.h, to.h, t) };
    const stretch = Math.max(0, (end - start) / box[len] - 1);
    box[u] = start; box[len] = Math.max(1, end - start);
    // Having arrived it is still soft: it squashes against its stop, then bulges back, each time less.
    const late = Math.max(0, (t - .65) / .35), wobble = .14 * liquid * Math.sin(Math.PI * 2 * late) * (1 - late);
    const [thick, v] = upright ? (['w', 'x'] as const) : (['h', 'y'] as const), squash = box[len] * wobble, bulge = Math.min(box[thick], box[len]) * wobble * .8;
    box[len] -= squash; box[u] += back ? 0 : squash;
    box[thick] += bulge; box[v] -= bulge / 2;
    const tail = wide ? 1 : Math.max(.28, 1 - stretch * 1.8 * liquid);
    return { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px`, right: 'auto', bottom: 'auto', ...paint(Math.max(box.w, box.h) / 2),
      clipPath: drops(box.w, box.h, mix(round, Math.max(round, Math.min(to.w, to.h) / 2), Math.sin(Math.PI * t)), 1, tail, (1 + tail) / 2 * (wide ? 1 : .94), upright, back, shape(box.w, box.h)) };
  }, many);
  el.animate(list, { duration, pseudoElement, id: 'ui-liquid' });
}
/** A tick just set runs in along its own line, short end first, and gives a little as it arrives. */
export function tick(el: Element): void {
  const { liquid, pace } = dials(el), wide = `${1 + .14 * liquid} ${1 - .1 * liquid}`;
  // It is one line that only ever goes to the right, so uncovering it from the left draws it. The room around it is for the give.
  el.animate([{ clipPath: 'inset(-20% 100% -20% -20%)' }, { clipPath: 'inset(-20%)' }], { duration: 300 * pace, easing: 'cubic-bezier(.3, 0, .2, 1)', pseudoElement: '::before', id: 'ui-liquid' });
  el.animate([{ scale: '1' }, { scale: wide, offset: .55 }, { scale: '1' }], { duration: 420 * pace, easing: 'ease-in-out', pseudoElement: '::before', id: 'ui-liquid-tick' });
}
/** A radio's dot just picked: two drops, one larger, run together into it, the way the package's own sign is drawn. */
export function merge(el: Element, undo = false): void {
  const style = getComputedStyle(el, '::before'), w = parseFloat(style.width), h = parseFloat(style.height);
  if (!w || !h) return;
  const fill = undo ? { background: getComputedStyle(el).getPropertyValue('--ui-on-accent') } : {};
  const list = frames((t) => {
    const apart = (1 - t) ** 2, settle = .12 * Math.sin(Math.PI * 2 * Math.max(0, t - .5));
    const wide = w * (1 + apart * .9 - settle), tall = h * (1 + settle * .5);
    return { ...fill, ...(undo && { scale: `${t}` }), width: `${wide}px`, height: `${tall}px`, clipPath: drops(wide, tall, Math.min(w, h) / 2 + (t === 1 ? 0 : 1), 1, mix(1, .6, apart), Math.max(.06, 1 - apart * 1.5)) };
  });
  // The last step is the resting mark, so the shape that clips it goes with the animation.
  el.animate(list, { duration: TRAVEL * dials(el).pace, pseudoElement: '::before', direction: undo ? 'reverse' : 'normal', id: 'ui-liquid' });
}
const boxOf = (el: Element, pseudoElement: string): Box => {
  const s = getComputedStyle(el, pseudoElement);
  return { x: parseFloat(s.left), y: parseFloat(s.top), w: parseFloat(s.width), h: parseFloat(s.height) };
};
/** The marker's animation, if it is still on the way: a second move starts from where this one has got to. */
const onTheWay = (el: Element, pseudoElement: string) => el.getAnimations({ subtree: true }).find((a) => a.id === 'ui-liquid' && (a.effect as KeyframeEffect).target === el && (a.effect as KeyframeEffect).pseudoElement === pseudoElement);

/** The line under the open tab, and the pill behind the open page in a side menu, flow from the old one to the new one. */
const MARKERS = [['.ui-tabs', '.ui-tab', '::after'], ['.ui-side-menu', '.ui-side-item', '::before']] as const;
const isOpen = (el: Element) => el.getAttribute('aria-selected') === 'true' || !['false', '', null].includes(el.getAttribute('aria-current'));
function slide(records: MutationRecord[]) {
  if (reducedMotion()) return;
  for (const [box, item, pseudoElement] of MARKERS) {
    const touched = records.map((r) => r.target as Element).filter((el) => el.matches(item)), to = touched.find(isOpen);
    const was = to && touched.find((el) => el !== to && !isOpen(el) && el.closest(box) === to.closest(box));
    if (!to || !was || !to.closest(box)) continue;
    const a = was.getBoundingClientRect(), b = to.getBoundingClientRect(), rest = boxOf(to, pseudoElement);
    if (!a.width || !b.width || !(rest.w > 0)) continue;
    const moving = onTheWay(was, pseudoElement), now = moving && boxOf(was, pseudoElement);
    // Both items draw their marker alike, so the old one rests in the same place inside its own item.
    const start = { x: a.left - b.left + (now ? now.x : rest.x), y: a.top - b.top + (now ? now.y : rest.y), w: now ? now.w : rest.w + a.width - b.width, h: now ? now.h : rest.h + a.height - b.height };
    moving?.cancel();
    travel(to, pseudoElement, start, rest);
  }
}
// What slides as one body of gel (gel.ts): how each control says where its body rests.
const isRtl = (el: Element) => getComputedStyle(el).direction === 'rtl';
/** A segmented choice's pill: over the picked part. */
const pill = (group: Element): Holder | undefined => {
  const part = () => group.querySelector<HTMLElement>(':scope > .ui-choice:has(:checked)');
  // Where the browser can't tie the pill to its part there is none, and the part fills by itself.
  if (!part() || getComputedStyle(group, '::after').content === 'none') return;
  const round = parseFloat(getComputedStyle(group, '::after').borderTopLeftRadius) || 0;
  let last = { x: 0, w: 1, h: 1, round };
  const rest = () => { const el = part(); return (last = el ? { x: el.offsetLeft + el.offsetWidth / 2, w: el.offsetWidth, h: el.offsetHeight, round } : last); };
  const gap = parseFloat(getComputedStyle(group).paddingLeft) || 0;
  return { rest, origin: () => last.x - last.w / 2, room: () => [gap / 2, group.clientWidth - gap / 2] };
};
/** A switch's thumb: a finger on it makes it lean towards the side it will go to. */
const thumb = (input: HTMLInputElement): Holder => {
  const box = getComputedStyle(input, '::before'), gap = parseFloat(box.top), h = parseFloat(box.height), rtl = isRtl(input);
  const held = () => !input.disabled && input.matches(':active, .ui-check:active > *'), right = () => input.checked !== rtl;
  return { held, color: 'currentColor', gives: .4, room: () => [gap / 2, input.offsetWidth - gap / 2], origin: () => (right() ? input.offsetWidth - gap - h : gap), rest: () => {
    const w = held() ? h * 1.22 : h;
    return { x: right() ? input.offsetWidth - gap - w / 2 : gap + w / 2, w, h, round: h / 2 };
  } };
};
const BALL = 20;
/** The middle of a slider's ball, in pixels from its left end. */
function along(el: HTMLInputElement): number {
  const min = Number(el.min || 0), max = Number(el.max || 100), part = max > min ? (el.valueAsNumber - min) / (max - min) : 0;
  return BALL / 2 + (isRtl(el) ? 1 - part : part) * (el.offsetWidth - BALL);
}
/** A slider's ball. The browser draws it, so it takes its outline from the slider instead of having anything laid over it. */
const ball = (el: HTMLInputElement): Holder => ({
  rest: () => ({ x: along(el), w: BALL, h: BALL, round: BALL / 2 }), origin: () => along(el) - BALL / 2,
  // Far apart stops are jumps even under a finger, so the ball glides between them.
  held: () => !el.disabled && el.matches(':active'), follows: Number(el.step || 1) / (Number(el.max || 100) - Number(el.min || 0)) * el.offsetWidth < 8 || el.step === 'any',
});
const SLIDER = 'input.ui-slider';
const seen = new WeakMap<Element, number>();
/** Pours a slider's ball to its value, from where it was last seen. */
function flow(el: HTMLInputElement, always = false) {
  const now = along(el), was = seen.get(el) ?? now;
  seen.set(el, now);
  // Its own drawing writes its style too, which must not wake it again.
  if (always || now !== was) pour(el, ball(el), was);
}
const before = new WeakMap<Element, number>(), radios = new WeakMap<Element, HTMLInputElement>();
const groupOf = (input: HTMLInputElement) => input.form ?? input.getRootNode() as Document;
function remember(e: Event) {
  const target = e.target as Element, group = target.closest?.('.ui-segmented');
  if (group) before.set(group, pill(group)?.rest().x ?? NaN);
  const control = target.closest?.('label')?.control ?? target;
  if (!(control instanceof HTMLInputElement) || control.disabled) return;
  if (control.matches(SLIDER)) { if (e.type === 'pointerdown') flow(control, true); else seen.set(control, along(control)); }
  if (control.matches('.ui-switch') && e.type === 'pointerdown') pour(control, thumb(control));
  if (control.type === 'radio' && control.name) {
    const was = groupOf(control).querySelector<HTMLInputElement>(`input[type=radio][name="${CSS.escape(control.name)}"]:checked`);
    if (was) radios.set(control, was);
  }
}
function picked(e: Event) {
  const input = e.target;
  if (reducedMotion() || !(input instanceof HTMLInputElement)) return;
  const group = input.closest<HTMLElement>('.ui-segmented');
  if (group) {
    const from = before.get(group), body = pill(group);
    if (body && from !== undefined && !Number.isNaN(from)) pour(group, body, from);
    return;
  }
  if (input.matches('.ui-switch')) {
    const body = thumb(input), now = body.rest().x;
    pour(input, body, input.offsetWidth - now);
    return;
  }
  const moving = onTheWay(input, '::before');
  moving?.cancel();
  if (input.matches('.ui-checkbox, .ui-radio')) {
    if (!input.closest('.ui-choice')) splash(input);
    // Picked with the arrow keys or the space bar: nothing was pressed that a drop could have fallen on yet.
    else if (input.matches(':focus-visible')) fall(input);
    // A chip's tick is drawn by its label, not by the box inside it.
    const chip = input.closest('.ui-choice');
    if (input.checked) { if (chip || input.matches('.ui-checkbox')) tick(chip ?? input); else merge(input); }
    const was = radios.get(input);
    if (was && was !== input && !was.checked && was.matches('.ui-radio')) merge(was, true);
  }
}

/** A finger may only be starting to scroll, so it counts once it has tapped. A key has no place, so its drop falls in the middle. */
let pointer = '';
function pressed(e: PointerEvent | MouseEvent | KeyboardEvent) {
  const target = e.target as Element;
  if (e instanceof KeyboardEvent) { if (!e.repeat && (e.key === 'Enter' || e.key === ' ') && !target.matches('input, select, textarea')) fall(target); return; }
  if (e.type === 'pointerdown') pointer = (e as PointerEvent).pointerType;
  // A key clicks too, with a count of 0, and a label passes its click on to its input.
  else if (!e.detail || target.matches('input')) return;
  if (e.button === 0 && (pointer === 'touch') === (e.type === 'click')) fall(target, { x: e.clientX, y: e.clientY });
}

const note = (root: ParentNode) => { for (const el of root.querySelectorAll<HTMLInputElement>(SLIDER)) seen.set(el, along(el)); };
const flowed = (e: Event) => { if (e.target instanceof HTMLInputElement && e.target.matches(SLIDER)) flow(e.target); };

let stop: (() => void) | undefined;
/**
 * Turns movement on for the whole page, and gives back what turns it off. An icon plays once when the pointer or the keyboard
 * reaches the control it is in, and grows under the pointer. Whatever slides bends like gel, by the way it is going. The controls' own springy hover and press are plain CSS, and are there without this.
 */
export function startMotion(): () => void {
  if (stop) return stop;
  const over = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const holder = (e.target as Element).closest?.(HOLDER);
    if (holder && !(e.relatedTarget instanceof Node && holder.contains(e.relatedTarget))) playIn(holder);
  };
  const focus = (e: FocusEvent) => { const el = e.target as Element, holder = el.matches(':focus-visible') && el.closest(HOLDER); if (holder) playIn(holder); };
  const watch = new MutationObserver((records) => {
    slide(records.filter((r) => r.attributeName === 'aria-selected' || r.attributeName === 'aria-current'));
    opened(records);
    // A value set by the project moves a slider or a bar as much as a finger does.
    for (const r of records) if (r.type === 'attributes' && (r.target as Element).matches(SLIDER)) flow(r.target as HTMLInputElement);
    for (const r of records) for (const n of r.addedNodes) if (n instanceof Element) for (const icon of [n, ...n.querySelectorAll(ICON)]) if (icon.matches(ICON) && TELLS.includes(nameOf(icon) ?? '')) playIcon(icon);
    // The same icon turned into another one, such as a waiting clock into a tick, is news too.
    for (const r of records) if (r.attributeName === 'data-icon' && TELLS.includes(nameOf(r.target as Element) ?? '')) { for (const a of (r.target as Element).getAnimations({ subtree: true })) a.cancel(); playIcon(r.target as Element); }
  });
  if (!reducedMotion()) document.documentElement.dataset.motion = '';
  document.addEventListener('pointerover', over, { passive: true });
  document.addEventListener('focusin', focus);
  document.addEventListener('beforetoggle', opening, true);
  document.addEventListener('pointerdown', remember, true);
  document.addEventListener('keydown', remember, true);
  for (const type of ['pointerdown', 'click', 'keydown'] as const) document.addEventListener(type, pressed);
  document.addEventListener('change', picked);
  document.addEventListener('input', flowed);
  document.addEventListener('input', typed);
  note(document);
  setTimeout(warm, 300);
  const unglaze = startGlass();
  watch.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-selected', 'aria-current', 'data-icon', 'style', 'value', 'open'] });
  return (stop = () => { unglaze(); document.removeEventListener('pointerover', over); document.removeEventListener('focusin', focus); document.removeEventListener('beforetoggle', opening, true); document.removeEventListener('pointerdown', remember, true); document.removeEventListener('keydown', remember, true); for (const type of ['pointerdown', 'click', 'keydown'] as const) document.removeEventListener(type, pressed); document.removeEventListener('change', picked); document.removeEventListener('input', flowed); document.removeEventListener('input', typed); watch.disconnect(); settle(); dry(); calm(); delete document.documentElement.dataset.motion; stop = undefined; });
}
