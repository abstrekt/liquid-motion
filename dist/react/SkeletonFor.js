'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useLayoutEffect, useRef, useState } from 'react';
import { cx } from './shared.js';
const MEDIA = new Set(['svg', 'img', 'video', 'canvas', 'iframe', 'progress', 'meter']);
/** What is painted and lower than this is one shape, like a button or a field. Anything taller, like a card, keeps its own ground with shapes on it. */
const LOW = 64;
const clear = (colour) => colour === 'transparent' || /[,/]\s*0\)$/.test(colour);
const inside = (a, b) => a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.w <= b.x + b.w + 1 && a.y + a.h <= b.y + b.h + 1;
const cut = (a, b) => { const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y); return { x, y, w: Math.min(a.x + a.w, b.x + b.w) - x, h: Math.min(a.y + a.h, b.y + b.h) - y }; };
/** The shapes of what is really there: a bar for each line of words, a block for each picture, button and field, and the ground of each card. */
function shapesOf(real) {
    const from = real.getBoundingClientRect(), shapes = [], blocks = [];
    const boxOf = (r) => ({ x: r.x - from.x, y: r.y - from.y, w: r.width, h: r.height });
    const add = (box, radius, clip, plate) => {
        const seen = clip ? cut(box, clip) : box;
        if (seen.w < 3 || seen.h < 3 || blocks.some((b) => inside(seen, b)))
            return;
        // A picture that fills a frame with round corners gets those corners.
        shapes.push({ ...seen, radius: clip && inside(clip, seen) ? clip.radius : radius, plate });
        if (!plate)
            blocks.push(seen);
    };
    const words = (node, style, clip) => {
        const range = document.createRange(), lines = [], size = parseFloat(style.fontSize), high = Math.max(6, size * .72);
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) {
            const box = boxOf(r), last = lines.at(-1);
            if (last && Math.abs(last.y - box.y) < size / 2) {
                const end = Math.max(last.x + last.w, box.x + box.w);
                last.x = Math.min(last.x, box.x);
                last.w = end - last.x;
            }
            else
                lines.push(box);
        }
        for (const l of lines)
            add({ ...l, y: l.y + (l.h - high) / 2, h: high }, 'var(--ui-radius-check)', clip);
    };
    const walk = (el, style, clip) => {
        for (const node of el.childNodes) {
            if (node instanceof Text) {
                if (node.data.trim())
                    words(node, style, clip);
                continue;
            }
            if (!(node instanceof Element))
                continue;
            const own = getComputedStyle(node), box = boxOf(node.getBoundingClientRect()), tag = node.localName, radius = own.borderRadius;
            if (own.display === 'none' || own.visibility === 'hidden' || own.opacity === '0' || node.classList.contains('ui-hidden'))
                continue;
            const painted = !clear(own.backgroundColor) || own.backgroundImage !== 'none';
            if (node.matches('input[type=range]'))
                add({ ...box, y: box.y + box.h / 2 - 3, h: 6 }, '3px', clip);
            else if (MEDIA.has(tag))
                add(box, radius === '0px' ? 'var(--ui-radius-check)' : radius, clip);
            else if (painted && box.h <= LOW)
                add(box, radius, clip);
            else if (tag === 'input' || tag === 'textarea' || tag === 'select')
                add(box, radius, clip);
            else {
                if (painted)
                    add(box, radius, clip, `${own.backgroundImage === 'none' ? '' : `${own.backgroundImage} `}${own.backgroundColor}`);
                walk(node, own, own.overflowX === 'visible' ? clip : { ...(clip ? cut(box, clip) : box), radius });
            }
        }
    };
    walk(real, getComputedStyle(real));
    return shapes;
}
/**
 * Loading shapes that match what will come, because they are taken from it. Draw the real thing inside, with a few sample
 * values while its data is on the way: nobody sees or reaches it until `loading` is false, and nothing jumps when it shows.
 * `label` is for screen readers.
 */
export function SkeletonFor({ loading, label = 'Loading', className, children, ...rest }) {
    const real = useRef(null), was = useRef(loading), [shapes, setShapes] = useState([]);
    useLayoutEffect(() => {
        const el = real.current;
        el.inert = loading;
        if (!loading) {
            // It has been in its place all along, so it doesn't arrive a second time.
            if (was.current)
                for (const a of el.getAnimations({ subtree: true }))
                    if (a instanceof CSSAnimation && a.effect?.getComputedTiming().endTime !== Infinity)
                        a.finish();
            was.current = false;
            setShapes([]);
            return;
        }
        was.current = true;
        let on = true;
        const draw = () => { if (on)
            setShapes(shapesOf(el)); }, watch = new ResizeObserver(draw);
        draw();
        watch.observe(el);
        void document.fonts?.ready.then(draw);
        return () => { on = false; watch.disconnect(); };
    }, [loading]);
    return (_jsxs("div", { ...rest, "aria-busy": loading, className: cx('ui-skeleton-for', className), children: [loading && _jsx("span", { role: "status", className: "ui-hidden", children: label }), _jsx("div", { ref: real, className: cx('ui-skeleton-real', loading && 'ui-skeleton-waits'), children: children }), loading && _jsx("div", { "aria-hidden": true, className: "ui-skeleton-shapes", children: shapes.map((s, i) => _jsx("span", { className: s.plate ? undefined : 'ui-skeleton', style: { left: s.x, top: s.y, width: s.w, height: s.h, borderRadius: s.radius, background: s.plate, '--ui-lean': Math.min(1, 40 / s.h), '--ui-turn': Math.round(s.y / 56) } }, i)) })] }));
}
