// One body of gel, for whatever slides: a slider's ball, a switch's thumb, a segmented choice's pill. No React here.
//
// The body has a front, which goes where the control says, and a back on a spring that chases it. How far the back is behind
// is the whole shape: a longer, thinner body, blunt in front and narrowing behind. Going the other way puts the back on the
// other side, so it bends the other way by itself, and a change of mind half way keeps the speed it had.
import { bent, calm, chosen, glides, live, write } from './glides.js';
import { reducedMotion } from './reduced.js';
export function dials(el) {
    const style = getComputedStyle(el), read = (name, least, most) => { const n = parseFloat(style.getPropertyValue(name)); return Number.isNaN(n) ? 1 : Math.min(most, Math.max(least, n)); };
    const viscosity = read('--ui-viscosity', .25, 4);
    // `pace`: how many times longer everything takes than at 1.
    return { liquid: read('--ui-liquid', 0, 2), viscosity, pace: viscosity ** .4 / read('--ui-speed', .25, 3) };
}
/** How many times longer a far way takes than one to the next place, `size` being about one place. Hardly any: a longer way is a faster one, so near and far are over in one and the same beat. */
export const farther = (way, size) => Math.min(1.12, Math.max(1, (Math.abs(way) / size) ** .06));
const bodies = new Map();
// Springs: how quick (per second) and how damped (1 never swings past). The back gives way under speed; the squash rings a little.
// A body that glides is slacker than one in the hand, or a short way such as a switch's would hardly bend it.
const GLIDE = [24, .9], BACK = [26, .8], BACK_IN_HAND = [38, .8], SQUASH = [30, .38], WIDTH = [30, .7];
/** The most a body glides, in pixels per second: any faster and it would skip more than its own length from one frame to the next. */
const TOP = 6000;
/** Past its place: at most this much of its thickness, reached softly. */
const PAST = .24;
const STEP = 1 / 240;
/** Mouse reports come unevenly, some frames with none. What the finger moved is handed to the shape over about this many seconds, so the shape doesn't flicker. */
const EVEN = .03;
/** The most a body is drawn out, against its thickness. It gets there softly, so a very fast drag has no hard stop in it. */
const DRAWN = 1.15;
/** How much a stop from full speed flattens it against where it stops. */
const FLAT = .17;
const soft = (n, most) => (most ? most * Math.tanh(n / most) : 0);
const spring = (at, speed, [quick, damped], h) => speed + (-quick * quick * at - 2 * damped * quick * speed) * h;
/**
 * The outline, always one closed curve that never turns inwards: two ends and two straight sides. `drawn` is how far the back
 * is behind the front, in pixels, below zero when the front is on the left. With no `drawn` and no `squash` it is the resting box.
 */
export function gelPath(middle, centre, { w, h, round }, drawn = 0, squash = 0, bend) {
    const far = Math.abs(drawn), much = Math.min(1, far / (h * DRAWN)), long = w + far;
    const thick = h * (w / long) ** .36 * (1 - squash * .8), half = thick / 2;
    const left = middle - w / 2 - Math.max(0, drawn) - squash * h / 2, right = middle + w / 2 - Math.min(0, drawn) + squash * h / 2;
    // On the way the corners turn into full round ends, whatever they are at rest.
    const corner = Math.min(round, w / 2, h / 2), tall = Math.min(half, corner + (h / 2 - corner) * Math.min(1, much * 3) + (thick - h) / 2);
    const flat = Math.max(0, w - 2 * corner);
    const front = corner * (1 + .1 * much), behind = Math.min(right - left - front, corner + far + flat * .55 * much);
    const [a, b] = drawn >= 0 ? [behind, front] : [front, behind];
    // How full each end is: .55 is a round one. The back slopes in sooner along its sides and keeps a round tip, so it is a drop and never a point.
    const slope = (end) => (end === behind && far > 0 ? .55 - .17 * much : .55), ROUND = .55;
    const p = (x, y) => [x, centre + y], l = slope(a) * a, r = slope(b) * b, k = tall * (1 - ROUND);
    const line = { from: p(left + a, -half), to: [[p(right - b, -half)], [p(right - b + r, -half), p(right, k - half), p(right, tall - half)], [p(right, half - tall)], [p(right, half - k), p(right - b + r, half), p(right - b, half)],
            [p(left + a, half)], [p(left + a - l, half), p(left, half - k), p(left, half - tall)], [p(left, tall - half)], [p(left, k - half), p(left + a - l, -half), p(left + a, -half)]] };
    return write(line, bend?.({ x: (left + right) / 2, y: centre, w: right - left, h: thick }));
}
/** A spring in a thicker or thinner liquid. One that must not swing past its place says how damped it stays at least, and one that must not creep the last few pixels how damped at most. */
const thick = ([quick, damped], { viscosity, pace }, least = 0, most = 1.2) => [quick / pace, Math.min(most, Math.max(least, damped * Math.sqrt(viscosity)))];
function advance(body, moved, h) {
    // What sits in a track, a pill or a switch, may not swing out of it, however thin the liquid.
    const { liquid } = body.dials, slack = Math.sqrt(Math.max(.25, liquid)), [quick, damped] = body.holder.follows && body.gripped ? BACK_IN_HAND : BACK;
    body.offSpeed = spring(body.off, body.offSpeed, body.holder.room ? [GLIDE[0] / body.dials.pace / body.far, Math.min(1, Math.max(.4, (body.glide?.swing ?? .66) * Math.sqrt(body.dials.viscosity / 2.6)))] : thick([GLIDE[0] / body.far, GLIDE[1]], body.dials, .8, 1), h);
    body.offSpeed = Math.max(-TOP / body.dials.pace, Math.min(TOP / body.dials.pace, body.offSpeed));
    body.owed += moved;
    const given = body.owed * (1 - Math.exp(-h / EVEN)), slid = body.offSpeed * h + given;
    body.owed -= given;
    body.off += body.offSpeed * h;
    // `back` is how far behind the front it is, so the front moving away adds to it.
    body.back += slid;
    body.backSpeed = spring(body.back, body.backSpeed, thick([quick / slack, damped], body.dials, body.holder.follows ? .3 : .75), h);
    body.back += body.backSpeed * h;
    // Losing speed flattens it, gaining speed draws it out: the same whichever way it goes.
    const speed = slid / h, gained = Math.abs(speed) - Math.abs(body.speed);
    body.speed = speed;
    body.squashSpeed = spring(body.squash, body.squashSpeed, thick(SQUASH, body.dials, .15), h) + gained * .016 * liquid;
    body.squash += body.squashSpeed * h;
}
/** Where a body with room past its place is drawn, and how much shorter it is there: in the open it swings a little past, at the end of its track it is pressed against the wall instead. */
function past(body, rest) {
    const { off, way, holder, dials: { liquid } } = body, over = off * way;
    if (!holder.room || over <= 0)
        return { off, pressed: 0 };
    const [left, right] = holder.room(), free = Math.max(0, way > 0 ? right - body.target - rest.w / 2 : body.target - rest.w / 2 - left);
    const open = soft(over, rest.h * PAST * liquid), out = Math.min(open, soft(over, free)), pressed = open - out;
    return { off: way * (out + pressed / 2), pressed };
}
/** Whatever it does, it stays in its track. */
function inside({ holder }, { h }, bend) {
    if (!holder.room)
        return bend;
    const [left, right] = holder.room(), from = holder.origin(), hem = left;
    return (x, y) => { const [a, b] = bend?.(x, y) ?? [x, y]; return [Math.min(right - from, Math.max(left - from, a)), Math.min(h + hem, Math.max(-hem, b))]; };
}
function draw(el, body, rest) {
    const { off, pressed } = past(body, rest), { liquid } = body.dials, drawn = soft(body.back * (body.glide?.tail ?? 1), rest.h * DRAWN * liquid), flat = FLAT * liquid, squash = Math.max(-flat, Math.min(.06, soft(body.squash, flat)));
    // What has a place to swing past is flattened from behind only: from both sides, its front would be back before it was seen to pass.
    const x = body.target + off - body.holder.origin() + (body.glide ? body.way * Math.max(0, -squash) * rest.h / 2 * Math.max(0, Math.min(1, 1 + off * body.way / 20)) : 0);
    el.style.setProperty('--ui-gel', gelPath(x, rest.h / 2, { ...rest, w: body.w - pressed }, drawn, squash, (box) => inside(body, rest, bent(body.glide, body.feel, liquid * (body.holder.gives ?? 1), box, body.way))));
    if (body.glide?.fill && liquid)
        el.style.setProperty('--ui-gel-fill', body.glide.fill(body.holder.color ?? 'var(--ui-accent-soft)', body.feel, rest.w / 2, liquid));
    if (body.holder.follows) {
        el.style.setProperty('--ui-gel-off', `${body.off.toFixed(2)}px`);
        el.style.setProperty('--ui-gel-at', `${(body.target + body.off).toFixed(2)}px`);
    }
}
function clear(el) { bodies.delete(el); for (const name of ['--ui-gel', '--ui-gel-off', '--ui-gel-at', '--ui-gel-fill'])
    el.style.removeProperty(name); }
let asked = 0;
function tick(time) {
    asked = 0;
    for (const [el, body] of bodies) {
        if (!el.isConnected || reducedMotion()) {
            clear(el);
            continue;
        }
        const rest = body.holder.rest(), held = !!body.holder.held?.(), jump = rest.x - body.target;
        const passed = Math.min(.05, Math.max(STEP, body.last === undefined ? 1 / 60 : (time - body.last) / 1000)), steps = Math.max(1, Math.round(passed / STEP)), h = passed / steps;
        body.last = time;
        // Under a finger the front is the finger. Anything else (a click on the line, a key, the project) is a place to glide to.
        const pinned = held && body.gripped && !!body.holder.follows;
        body.gripped = held;
        body.target = rest.x;
        if (!pinned) {
            body.off -= jump;
            if (Math.abs(jump) > .5) {
                body.way = Math.sign(jump);
                body.feel.since = -1;
            }
            if (Math.abs(jump) > .5)
                body.far = Math.min(1.2, farther(body.off, Math.max(60, rest.w)));
        }
        for (let i = 0; i < steps; i++) {
            advance(body, pinned ? jump / steps : 0, h);
            body.wSpeed = spring(body.w - rest.w, body.wSpeed, [WIDTH[0] * body.dials.viscosity ** .4 / body.dials.pace, WIDTH[1]], h);
            body.w += body.wSpeed * h;
        }
        if (body.glide)
            live(body.feel, Math.abs(Math.tanh(body.back / (rest.h * .6))), body.feel.since >= 0 || body.off * body.way > -2, body.glide.sway, passed, body.dials);
        const still = (!body.glide || (body.feel.since > body.glide.after && Math.abs(body.feel.sway) < .02)) && Math.abs(body.owed) < .05 && Math.abs(body.off) < .1 && Math.abs(body.offSpeed) < 3 && Math.abs(body.back) < .15 && Math.abs(body.backSpeed) < 4 && Math.abs(body.squash) < .004 && Math.abs(body.squashSpeed) < .15 && Math.abs(body.w - rest.w) < .1 && Math.abs(body.wSpeed) < 3;
        if (still && !held)
            clear(el);
        else
            draw(el, body, rest);
    }
    if (bodies.size)
        asked ||= requestAnimationFrame(tick);
}
/** Sets a control's body moving from where it was (`from`, its middle) to where it rests now. One already moving carries on from there. */
export function pour(el, holder, from) {
    if (reducedMotion() || matchMedia('(forced-colors: active)').matches)
        return;
    const rest = holder.rest();
    const glide = holder.room && glides[chosen(el) ?? 'none'];
    let body = bodies.get(el);
    if (!body) {
        const x = from ?? rest.x;
        body = { holder, target: x, off: 0, offSpeed: 0, owed: 0, back: 0, backSpeed: 0, squash: 0, squashSpeed: 0, speed: 0, dials: dials(el), w: rest.w, wSpeed: 0, gripped: false, far: farther(x - rest.x, Math.max(60, rest.w)), feel: calm(), way: Math.sign(rest.x - x) || 1 };
        bodies.set(el, body);
        // Drawn at once where it was, so the control never shows a frame of having arrived already.
        const now = holder.rest();
        draw(el, { ...body, target: now.x, off: x - now.x }, now);
    }
    else
        body.dials = dials(el);
    body.glide = glide;
    asked ||= requestAnimationFrame(tick);
}
/** Puts every body where it rests. */
export function settle() { for (const el of [...bodies.keys()])
    clear(el); cancelAnimationFrame(asked); asked = 0; }
