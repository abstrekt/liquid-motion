import { kinds } from './kinds.js';
/** How a press on `el` is answered, and how what glides in it moves. A name nobody knows means the usual one. */
export function chosen(el) {
    const name = getComputedStyle(el).getPropertyValue('--ui-press').trim();
    return name === 'none' ? undefined : Object.hasOwn(kinds, name) ? name : 'rings';
}
export const calm = () => ({ go: 0, sway: 0, swaySpeed: 0, since: -1 });
/** Swings and dies away after arriving: `often` a second, gone after about three times `long` seconds. */
const ring = ({ since }, often, long) => (since < 0 ? 0 : Math.sin(2 * Math.PI * often * since) * Math.exp(-since / long));
export const plain = (color) => `conic-gradient(${color} 0 0)`;
const RINGS = .34;
export const glides = {
    none: { swing: .66, sway: [20, .8], after: 0 },
    /** Keeps its drop shape on the way, and lands like one: a soft ring runs out through it. */
    rings: {
        swing: .66, sway: [20, .8], after: RINGS,
        fill(color, { since }, reach, liquid) {
            const f = since / RINGS;
            if (!(f > 0 && f < 1))
                return plain(color);
            const run = 1 - (1 - f) ** 1.7, at = 4 + reach * run, wide = 10 + reach * .14, much = 19 * Math.min(1, liquid) * (1 - f) ** 1.1 * Math.min(1, f * 8);
            return `radial-gradient(circle, ${color} ${Math.max(0, at - wide).toFixed(1)}px, color-mix(in srgb, var(--ui-ink) ${much.toFixed(1)}%, ${color}) ${at.toFixed(1)}px, ${color} ${(at + wide).toFixed(1)}px)`;
        },
    },
    /** Jelly: on its way the pill of a menu is fat in the middle and a long one is pulled thin there, between two round ends. Then it lands, is squeezed flat and wobbles. */
    gel: {
        swing: .56, sway: [26, .8], tail: .4, taper: .6, after: .4,
        bend({ u, v, wide }, feel, size) {
            const jig = ring(feel, 4.8, .13);
            if (wide)
                return [size * (.36 * feel.sway - .5 * jig) * u * (1 - v * v), size * .2 * jig * v * (1 - u * u)];
            return [-size * .2 * jig * u, size * (.26 * jig - .27 * feel.sway) * v * (1 - u * u) ** 1.5];
        },
    },
    /** A sheet pulled through water: its middle goes first and both ends trail behind, then they swing through to the front. */
    bend: {
        swing: .7, sway: [19, .3], tail: .15, stretch: .3, taper: 0, after: .34,
        // A long one shows it behind: a hollow there, while its front stays round.
        bend({ u, v, wide }, { sway }, size) { return [-size * sway * (wide ? .5 * (v * v - .3) : (.5 - .3 * u) * (Math.sin(v * Math.PI / 2) ** 2 - .4)), 0]; },
    },
    /** Heaps up in front, and waves stand along its edge where it lands. Along a long one they run on the way already. */
    splash: {
        swing: .56, sway: [26, .7], tail: .4, taper: .5, after: .4,
        bend({ u, v, long, thick, wide }, feel, size) {
            const high = size * (wide ? .17 : .1) * ring(feel, 4.6, .13), wave = (px) => Math.cos(px * 2 * Math.PI / Math.max(30, size * 1.5));
            // There is hardly room above and below a long one, so its waves go inwards.
            return wide ? [u * high * wave(v * thick), size * .16 * feel.sway * u * v] : [0, v * (high * wave(u * long) - size * .11 * feel.sway * (1 - wave((u - 1) * long)))];
        },
    },
    /** Poured out: a narrow tongue goes ahead and opens to the sides once it is there. */
    spread: {
        swing: .82, sway: [22, 1], tail: .15, taper: 0, after: .25,
        bend({ u, v, thick }, { sway }, size) { return [0, -v * Math.min(thick * .6, size * 1.6) * sway * ((1 + u) / 2) ** 1.5]; },
    },
};
const SMALL = 1 / 480;
/** Lets a body feel `seconds` more of its way. */
export function live(feel, go, arrived, [quick, damped], seconds, { pace }) {
    feel.go = go;
    if (arrived)
        feel.since = feel.since < 0 ? 0 : feel.since + seconds / pace ** .5;
    else
        feel.since = -1;
    for (let left = seconds; left > 1e-6; left -= SMALL) {
        const h = Math.min(left, SMALL), q = quick / pace ** .5;
        feel.swaySpeed += (-q * q * (feel.sway - go) - 2 * damped * q * feel.swaySpeed) * h;
        feel.sway += feel.swaySpeed * h;
    }
}
const text = ([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`;
/** Writes an outline as CSS. With `bend` every part of it is cut into short lines, always as many, and each point goes where `bend` puts it. */
export function write({ from, to }, bend, straight = 24, curved = 10) {
    if (!bend)
        return `path("M ${text(from)}${to.map((p) => ` ${p.length > 1 ? 'C' : 'L'} ${p.map(text).join(' ')}`).join('')} Z")`;
    const all = [];
    let a = from;
    for (const p of to) {
        const b = p[p.length - 1], parts = p.length > 1 ? curved : straight;
        for (let i = 1; i <= parts; i++) {
            const t = i / parts, s = 1 - t, at = (k) => (p.length > 1 ? s ** 3 * a[k] + 3 * s * s * t * p[0][k] + 3 * s * t * t * p[1][k] + t ** 3 * b[k] : s * a[k] + t * b[k]);
            all.push(bend(at(0), at(1)));
        }
        a = b;
    }
    return `path("M ${text(all[all.length - 1])} L ${all.map(text).join(' ')} Z")`;
}
/** About as wide as it is long the way it goes, or wider, such as the pill of a menu, a slim one too. */
export const isWide = ({ w, h }, upright) => upright && w > h * .9;
/** How a body with its middle at `x`, `y` bends. `way` is 1 or -1: which way it goes, along `x` or, `upright`, along `y`. `wide` is `isWide` of the body at rest: the same for a whole trip, or its shape would jump when it is stretched. `most`: the most it has to give, in pixels. */
export function bent(glide, feel, liquid, box, way, upright = false, wide = false, most = 44) {
    const long = Math.max(1, (upright ? box.h : box.w) / 2), thick = Math.max(1, (upright ? box.w : box.h) / 2), size = Math.min(most, long * 2, thick * 2) * liquid / 1.25;
    const bend = glide?.bend, taper = wide ? size * .5 * (glide?.taper ?? 1) * feel.sway : 0;
    if (!glide || (!bend && !wide))
        return;
    return (x, y) => {
        const a = x - box.x, b = y - box.y, u = way * (upright ? b : a) / long, v = (upright ? a : b) / thick, spot = { u: Math.max(-1, Math.min(1, u)), v: Math.max(-1, Math.min(1, v)), long, thick, wide }, [du, across] = bend?.(spot, feel, size) ?? [0, 0], dv = across - spot.v * taper * (1 - spot.u) / 2;
        return upright ? [x + dv, y + way * du] : [x + way * du, y + dv];
    };
}
