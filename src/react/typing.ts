// A box you type in, answered key by key as if it were liquid. No React here.
// Every key adds to one body that is already moving, at the place of the text cursor, so fast typing builds up and a pause lets it
// settle. Taking letters away goes the other way round. The words and the cursor never move: only the fill behind them and its edge do.
// Which answer it is, is chosen with `--ui-typing` on the page, a part of it or one box.
import { type Dials, dials } from './gel.ts';
import { reducedMotion } from './reduced.ts';
import { fit, outline, type Skin, stretch, wobble } from './skin.ts';
import { STEP } from './water.ts';

const BOX = ':is(input, textarea).ui-input, .ui-search > input, .ui-number > input', HOST = '.ui-search, .ui-number';
/** What has a text cursor in it. A date or a colour is picked rather than typed. */
const WORDS = ['text', 'search', 'email', 'url', 'tel', 'number', 'password', 'textarea'];
/** How far the edge may leave the box, in pixels. */
const PAST = 24;
/** What is changed on the box while it moves, and put back after. */
const OURS = ['clip-path', 'box-shadow', 'background-image'] as const;

/** One key: where, how long ago in seconds, and whether it added (1) or took away (-1). */
type Key = { x: number; y: number; age: number; way: number };
type Typed = {
  name: TypingName; host: HTMLElement; before: string[][]; w: number; h: number; dials: Dials; keys: Key[]; at: number; owed: number;
  skin: Skin;
  /** For what follows the cursor: where it is, how fast it goes, how far its back is behind, and how much of it is there. */
  x: number; y: number; speed: number; tail: number; there: number;
};
type Way = {
  /** Seconds after which a key does nothing new. */
  lasts: number; step: (t: Typed) => void;
  /** Draws it, and tells whether there is still something to see. */
  draw: (t: Typed) => boolean;
};
const live = new Map<HTMLElement, Typed>();
let asked = 0, mirror: HTMLElement | undefined;

const bell = (far: number, wide: number) => Math.exp(-far * far / (2 * wide * wide));
const newest = (t: Typed) => t.keys[t.keys.length - 1];
const tone = (part: number, color = '--ui-ink') => `color-mix(in srgb, var(${color}) ${(part * 100).toFixed(1)}%, transparent)`;

/** Paints under the words. The box's tint while it has the keyboard is `!important` (70-focus.css), so this has to be too, and lays that tint below. */
const paint = (host: HTMLElement, what: string) => host.style.setProperty('background-image', what, 'important');

export const ways = {
  /** The edge swells above and below the cursor, and the wave runs along it to both ends. */
  swell: {
    lasts: .1,
    step(t) {
      const { skin, h, w } = t, most = Math.min(5, h * .11) * t.dials.liquid, end = Math.min(skin.r + 6, w / 2);
      skin.spots.forEach((s, i) => {
        let n = 0;
        if (!s.outX) for (const k of t.keys) { const edge = s.y < 0 ? k.y : h - k.y; n += k.way * Math.sin(Math.PI * Math.min(1, k.age / .1)) * bell(s.x + w / 2 - Math.max(end, Math.min(w - end, k.x)), 15) * bell(Math.max(0, edge - 24), 30); }
        skin.goal[i] = most * Math.max(-.7, Math.min(.8, n));
      });
      wobble(skin, { run: 240, beat: 4.4, calm: 8, thick: 70 * t.dials.viscosity / 2.6 });
    },
    draw({ host, skin, w, h }) {
      host.style.clipPath = `path("${outline(skin, w / 2, h / 2)}")`;
      // A shadow with a hard edge is the same fill, only outside the box; the outline cuts it to shape.
      host.style.boxShadow = `0 0 0 ${PAST}px ${getComputedStyle(host).backgroundColor}`;
      return skin.out.some((n) => Math.abs(n) > .1);
    },
  },
  /** A soft ring runs out from the cursor behind the words; taking a letter away draws one in. */
  ripple: {
    lasts: .55, step: () => {},
    draw(t) {
      if (!t.keys.length) return false;
      paint(t.host, t.keys.map(({ x, y, age, way }) => {
        const f = Math.min(1, age / .55), run = way > 0 ? 1 - (1 - f) ** 1.8 : (1 - f) ** 1.8, r = 4 + 84 * run, wide = 5 + 9 * run, much = tone(.22 * Math.min(1, t.dials.liquid) * Math.sin(Math.PI * Math.min(1, f * 4 + .15) / 2) * (1 - f) ** 1.2);
        return `radial-gradient(circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, transparent ${Math.max(0, r - wide).toFixed(1)}px, ${much} ${r.toFixed(1)}px, transparent ${(r + wide).toFixed(1)}px)`;
      }).join());
      return true;
    },
  },
  /** A soft pool of the accent colour glides along under the cursor, longer the faster you type, and dries up in a pause. */
  follow: {
    lasts: .16,
    step(t) {
      const to = newest(t), quick = 26, back = 13;
      // Where the last key was stays its place, also once that key is over.
      if (to) { goals.set(t, to); t.there += (1 - t.there) * 14 * STEP; } else t.there -= t.there * 2.2 * STEP;
      const goal = goals.get(t)!, was = t.x;
      t.speed += (quick * quick * (goal.x - t.x) - 2 * .9 * quick * t.speed) * STEP; t.x += t.speed * STEP; t.y += (goal.y - t.y) * 18 * STEP;
      t.tail += t.x - was; t.tail -= t.tail * back * STEP;
    },
    draw(t) {
      const { liquid } = t.dials, last = newest(t), beat = last ? Math.sin(Math.PI * Math.min(1, last.age / .16)) * last.way : 0, tail = 46 * Math.tanh(t.tail * liquid / 46);
      const wide = 17 + Math.abs(tail) * .8 + 4 * beat * liquid, tall = Math.min(t.h * .36, 15) - Math.abs(tail) * .06 + 2.5 * beat * liquid, at = `${(t.x - tail * .7).toFixed(1)}px ${t.y.toFixed(1)}px`, much = .24 * t.there;
      paint(t.host, `radial-gradient(${wide.toFixed(1)}px ${tall.toFixed(1)}px at ${at}, ${tone(much, '--ui-accent-fill')} 84%, transparent)`);
      return t.there > .02;
    },
  },
} satisfies Record<string, Way>;
export type TypingName = keyof typeof ways;
const goals = new WeakMap<Typed, Key>();

const LIKE = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontVariantNumeric', 'fontFeatureSettings', 'fontStretch', 'lineHeight', 'letterSpacing', 'wordSpacing', 'textTransform', 'textIndent', 'textAlign', 'direction', 'tabSize', 'overflowWrap', 'wordBreak', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'] as const;
/** Where the text cursor is in `host`, in pixels. A browser doesn't tell, so the words before it are laid out once more, unseen. A password is never read: its answer is always in the middle. */
function cursor(input: HTMLInputElement | HTMLTextAreaElement, host: HTMLElement, w: number, h: number): { x: number; y: number } {
  if (input.type === 'password') return { x: w / 2, y: h / 2 };
  const many = input.type === 'textarea', style = getComputedStyle(input), a = input.getBoundingClientRect(), b = host.getBoundingClientRect();
  mirror ??= Object.assign(document.createElement('div'), { ariaHidden: 'true' });
  for (const p of LIKE) mirror.style[p] = style[p];
  Object.assign(mirror.style, { position: 'fixed', top: '0', left: '0', visibility: 'hidden', pointerEvents: 'none', boxSizing: 'border-box', width: `${input.clientWidth}px`, whiteSpace: many ? 'pre-wrap' : 'pre' });
  const end = document.createElement('span'); end.textContent = '\u200b';
  mirror.replaceChildren(input.value.slice(0, input.selectionEnd ?? undefined), end);
  if (!mirror.isConnected) document.body.append(mirror);
  const x = a.left - b.left + end.offsetLeft - input.scrollLeft, y = many ? a.top - b.top + end.offsetTop + end.offsetHeight / 2 - input.scrollTop : h / 2;
  mirror.replaceChildren();
  return { x: Math.max(0, Math.min(w, x)), y: Math.max(0, Math.min(h, y)) };
}
const chosen = (el: Element): TypingName | undefined => { const name = getComputedStyle(el).getPropertyValue('--ui-typing').trim(); return Object.hasOwn(ways, name) ? name as TypingName : undefined; };
const round = (el: Element) => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;

function leave(t: Typed) {
  OURS.forEach((p, i) => { const [was, how] = t.before[i]!; if (was) t.host.style.setProperty(p, was, how); else t.host.style.removeProperty(p); });
  live.delete(t.host);
  if (!live.size) mirror?.remove();
}
function tick(now: number) {
  asked = 0;
  for (const t of [...live.values()]) {
    const { host } = t, way: Way = ways[t.name], w = host.offsetWidth, h = host.offsetHeight;
    if (!host.isConnected || !w || !h) { leave(t); continue; }
    // A box that grows with its words keeps the waves it has.
    if (w !== t.w || h !== t.h) { t.w = w; t.h = h; fit(t.skin, w, h, round(host)); }
    t.owed += Math.min(.05, Math.max(0, (now - t.at) / 1000)) / t.dials.pace; t.at = now;
    for (; t.owed >= STEP; t.owed -= STEP) {
      for (const k of t.keys) k.age += STEP;
      if (t.keys.length && t.keys[0]!.age >= way.lasts) t.keys.shift();
      way.step(t);
    }
    if (!way.draw(t) && !t.keys.length) leave(t);
  }
  if (live.size) asked = requestAnimationFrame(tick);
}

/** Answers what was just typed into `target`, or taken out of it. */
export function type(e: Event): void {
  const input = e.target;
  if (!(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) || !input.matches(BOX) || !WORDS.includes(input.type) || reducedMotion()) return;
  const host = input.closest<HTMLElement>(HOST) ?? input, name = chosen(host), turned = dials(host), w = host.offsetWidth, h = host.offsetHeight;
  let t = live.get(host);
  if (t && t.name !== name) { leave(t); t = undefined; }
  if (!name || !turned.liquid || !w || !h) return;
  const key: Key = { ...cursor(input, host, w, h), age: 0, way: (e as InputEvent).inputType?.startsWith('delete') ? -1 : 1 };
  if (!t) {
    t = { name, host, before: OURS.map((p) => [host.style.getPropertyValue(p), host.style.getPropertyPriority(p)]), w, h, dials: turned, keys: [], at: performance.now(), owed: 0, skin: stretch(w, h, round(host)), x: key.x, y: key.y, speed: 0, tail: 0, there: 0 };
    live.set(host, t);
  }
  t.dials = turned;
  // A key that is held down comes so fast that its answers would pile up: what follows this close joins the one before.
  const last = newest(t);
  if (name !== 'ripple' || !last || last.age > .06 || last.way !== key.way) t.keys = [...t.keys.slice(-9), key];
  asked ||= requestAnimationFrame(tick);
}
/** Takes all of it away. */
export function still(): void { for (const t of [...live.values()]) leave(t); cancelAnimationFrame(asked); asked = 0; }
