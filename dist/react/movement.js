const EASE = 'cubic-bezier(.2, .8, .2, 1)', MIDDLE = '50% 50%', still = { transform: 'none' };
/** The longest an icon moves, waits included. */
export const LONGEST = 720;
export const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// Distances are in the units of a 24 by 24 icon. Every movement ends at the resting shape.
const nudge = (x, y) => [still, { transform: `translate(${x}px, ${y}px)`, offset: .4 }, still];
const swing = (...degrees) => [0, ...degrees, 0].map((d) => ({ transform: `rotate(${d}deg)` }));
const spin = (degrees) => [{ transform: 'rotate(0deg)' }, { transform: `rotate(${degrees}deg)` }];
const from = (transform, opacity = 1) => [{ transform, opacity }, { transform: 'none', opacity: 1 }];
const through = (transform, offset = .4) => [still, { transform, offset }, still];
const pop = [{ transform: 'scale(.3)', opacity: .2 }, { transform: 'scale(1.2)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1 }];
const beat = [still, { transform: 'scale(1.16)', offset: .35 }, { transform: 'scale(.96)', offset: .7 }, still];
const inTurn = (parts, frames, ms, apart, pivot) => parts.map((p, n) => [[p], frames, ms, n * apart, pivot]);
export const iconMoves = {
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
    // things
    calendar: [[[0, 1], nudge(0, -1.6), 400], [[3], 'draw', 320, 100]], 'chart-column': inTurn([3, 2, 1], from('scaleY(.1)'), 380, 80, '50% 71%'), 'trending-up': [[[1], 'draw', 460], [[0], pop, 280, 340, '79% 42%']],
    'file-text': inTurn([2, 3, 4], 'draw', 240, 110), folder: [['*', through('skewX(-9deg)'), 440, 0, '50% 85%']], image: [[[1], from('translateY(5px)', .2), 480], [[2], 'draw', 440, 60]], inbox: [[[0], from('translateY(-5px)', .2), 460]],
    layers: [[[0], nudge(0, -2.6), 440], [[2], nudge(0, 2.6), 440]], link: [[[0], nudge(1.8, -1.8), 460], [[1], nudge(-1.8, 1.8), 460]], mail: [[[0], from('scaleY(-1)'), 460, 0, '50% 29%']],
    moon: [['*', swing(-22, 8), 540]], sun: [[[0], beat, 480], [[1, 2, 3, 4, 5, 6, 7, 8], spin(45), 520]], user: [[[0, 1], nudge(0, 1.8), 440]], users: [[[0, 3], nudge(-1.4, 0), 460], [[1, 2], nudge(1.4, 0), 460]],
};
/** Icons that tell the reader something, so they also play when they appear. */
const TELLS = ['check', 'circle-check', 'circle-alert', 'circle-x', 'triangle-alert'];
const ICON = '.ui-icon';
const nameOf = (icon) => (icon.getAttribute('data-icon') ?? [...icon.classList].map((c) => c.replace(/^ui-icon-?/, '')).find((n) => n in iconMoves));
/** Plays an icon once. While it moves, another call changes nothing. A CSS icon (a <span>) has no lines, so it moves as a whole. */
export function playIcon(icon) {
    const moves = iconMoves[nameOf(icon)], lines = icon.querySelector('g');
    if (!moves || reducedMotion() || icon.getAnimations({ subtree: true }).length)
        return;
    const whole = moves.filter(([parts]) => parts === '*');
    for (const [parts, frames, duration, delay = 0, transformOrigin = MIDDLE] of lines ? moves : whole.length ? whole : [['*', beat, 440]]) {
        for (const el of parts === '*' ? [lines ?? icon] : parts.map((i) => lines.children[i])) {
            if (frames === 'draw') {
                const long = el.getTotalLength(), strokeDasharray = `${long} ${long + 4}`;
                el.animate([{ strokeDasharray, strokeDashoffset: long }, { strokeDasharray, strokeDashoffset: 0 }], { duration, delay, easing: 'ease-out', fill: 'backwards' });
            }
            else
                el.animate(frames.map((f) => ({ ...f, transformOrigin })), { duration, delay, easing: frames.length > 2 ? 'ease-in-out' : EASE, fill: 'backwards' });
        }
    }
}
const HOLDER = 'button, a, label, summary, [role=option], [role=menuitem]';
const isOff = (el) => el.matches(':disabled, [aria-disabled=true]') || !!el.querySelector(':scope > input:disabled');
/** Plays the icons that belong to a control, not those of another control inside it. */
function playIn(holder) { if (!isOff(holder))
    for (const icon of holder.querySelectorAll(ICON))
        if (icon.closest(HOLDER) === holder)
            playIcon(icon); }
/** The line under the open tab, and the pill behind the open page in a slim side menu, slide from the old one to the new one. */
const MARKERS = [['.ui-tabs', '.ui-tab', '::after'], ['.ui-side-menu-slim', '.ui-side-item', '::before']];
const isOpen = (el) => el.getAttribute('aria-selected') === 'true' || !['false', '', null].includes(el.getAttribute('aria-current'));
function slide(records) {
    if (reducedMotion())
        return;
    for (const [box, item, pseudoElement] of MARKERS) {
        const touched = records.map((r) => r.target).filter((el) => el.matches(item)), to = touched.find(isOpen);
        const was = to && touched.find((el) => el !== to && !isOpen(el) && el.closest(box) === to.closest(box));
        if (!to || !was || !to.closest(box))
            continue;
        const a = was.getBoundingClientRect(), b = to.getBoundingClientRect();
        if (!a.width || !b.width)
            continue;
        to.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scaleX(${a.width / b.width})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 320, easing: EASE, pseudoElement });
    }
}
let stop;
/**
 * Turns movement on for the whole page, and gives back what turns it off. An icon plays once when the pointer or the keyboard
 * reaches the control it is in; the control itself stays where it is. Markers slide, and panels open with a short growth.
 */
export function startMotion() {
    if (stop)
        return stop;
    const over = (e) => {
        if (e.pointerType === 'touch')
            return;
        const holder = e.target.closest?.(HOLDER);
        if (holder && !(e.relatedTarget instanceof Node && holder.contains(e.relatedTarget)))
            playIn(holder);
    };
    const focus = (e) => { const el = e.target, holder = el.matches(':focus-visible') && el.closest(HOLDER); if (holder)
        playIn(holder); };
    const watch = new MutationObserver((records) => {
        slide(records.filter((r) => r.type === 'attributes'));
        for (const r of records)
            for (const n of r.addedNodes)
                if (n instanceof Element)
                    for (const icon of [n, ...n.querySelectorAll(ICON)])
                        if (icon.matches(ICON) && TELLS.includes(nameOf(icon) ?? ''))
                            playIcon(icon);
    });
    document.documentElement.dataset.motion = '';
    document.addEventListener('pointerover', over, { passive: true });
    document.addEventListener('focusin', focus);
    watch.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-selected', 'aria-current'] });
    return (stop = () => { document.removeEventListener('pointerover', over); document.removeEventListener('focusin', focus); watch.disconnect(); delete document.documentElement.dataset.motion; stop = undefined; });
}
