'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Button } from './Button.js';
import { Icon, showIcon } from './Icon.js';
import { IconButton } from './IconButton.js';
import { cx } from './shared.js';
export function Card({ title, actions, className, children, ...rest }) {
    return _jsxs("section", { ...rest, className: cx('ui-card', className), children: [(title || actions) && _jsxs("div", { className: "ui-card-head", children: [_jsx("h3", { className: "ui-card-title", children: title }), actions] }), children] });
}
/** A card that is one big link. Put no other link or button inside. */
export const CardLink = ({ title, className, children, ...rest }) => _jsxs("a", { ...rest, className: cx('ui-card ui-card-link', className), children: [title && _jsx("span", { className: "ui-card-title", children: title }), children] });
export const List = ({ className, ...rest }) => _jsx("ul", { ...rest, className: cx('ui-list', className) });
const rowParts = ({ start, title, detail, end }) => _jsxs(_Fragment, { children: [start, _jsxs("span", { className: "ui-row-text", children: [_jsx("span", { className: "ui-row-title", children: title }), detail && _jsx("span", { className: "ui-row-detail", children: detail })] }), end && _jsx("span", { className: "ui-row-end", children: end })] });
/** One row of a List. With `href` or `onClick` the whole row is a link or a button, so `end` can't hold another. */
export function ListRow({ start, title, detail, end, href, onClick, picked, disabled, className }) {
    const name = cx('ui-row', className), inside = rowParts({ start, title, detail, end: picked ? _jsxs(_Fragment, { children: [end, _jsx(Icon, { name: "check" })] }) : end });
    if (href)
        return _jsx("li", { children: _jsx("a", { href: disabled ? undefined : href, role: disabled ? 'link' : undefined, "aria-disabled": disabled || undefined, "aria-current": picked || undefined, className: name, children: inside }) });
    if (onClick)
        return _jsx("li", { children: _jsx("button", { type: "button", onClick: onClick, disabled: disabled, "aria-pressed": picked, className: name, children: inside }) });
    return _jsx("li", { children: _jsx("div", { className: name, children: inside }) });
}
/** A small label. With `onRemove` it has a cross. */
export function Chip({ tone, icon, onRemove, removeLabel = 'Remove', className, children, ...rest }) {
    return _jsxs("span", { ...rest, className: cx('ui-chip', tone && `ui-chip-${tone}`, className), children: [showIcon(icon), _jsx("span", { className: "ui-chip-label", children: children }), onRemove && _jsx("button", { type: "button", className: "ui-chip-remove", "aria-label": typeof children === 'string' ? `${removeLabel} ${children}` : removeLabel, onClick: onRemove, children: _jsx(Icon, { name: "x" }) })] });
}
const letters = (name) => { const words = name.trim().split(/\s+/); return [words[0], words.length > 1 ? words.at(-1) : ''].map((w) => [...(w ?? '')][0] ?? '').join('').toUpperCase(); };
/** A picture, or the first letters of the name when there is none or it doesn't load. */
export function Avatar({ name, src, size, className, ...rest }) {
    const [failed, setFailed] = useState(), look = cx('ui-avatar', size && `ui-avatar-${size}`, className);
    return src && failed !== src ? _jsx("img", { alt: name, ...rest, src: src, className: look, onError: () => setFailed(src) }) : _jsx("span", { role: "img", "aria-label": name, ...rest, className: look, children: letters(name) });
}
/** Leave `value` out when the end isn't known. */
export function Progress({ label, value, max = 100, valueText, hideLabel, className, ...rest }) {
    return _jsxs("div", { children: [!hideLabel && _jsxs("div", { className: "ui-progress-head", "aria-hidden": true, children: [_jsx("span", { children: label }), valueText && _jsx("span", { children: valueText })] }), _jsx("progress", { "aria-label": label, "aria-valuetext": valueText, ...rest, value: value, max: max, className: cx('ui-progress', className) })] });
}
/** The shape of what is coming. Put `aria-busy` on the part of the page that is loading. */
export const Skeleton = ({ width, height, radius, style, className, ...rest }) => _jsx("span", { "aria-hidden": true, ...rest, style: { width, height, borderRadius: radius, ...style }, className: cx('ui-skeleton', className) });
const times = (n) => [...Array(n).keys()];
const OUTLINES = {
    page: () => _jsxs(_Fragment, { children: [_jsx(Skeleton, { width: "40%", height: 32 }), _jsx(Skeleton, { width: "70%" }), times(2).map((i) => _jsx(Skeleton, { height: 120, radius: "var(--ui-radius-panel)" }, i))] }),
    list: () => times(5).map((i) => _jsxs("div", { className: "ui-outline-row", children: [_jsx(Skeleton, { width: 32, height: 32, radius: "50%" }), _jsxs("div", { className: "ui-outline-lines", children: [_jsx(Skeleton, { width: `${60 - i * 6}%`, height: 14 }), _jsx(Skeleton, { width: `${34 + i * 4}%`, height: 12 })] })] }, i)),
    cards: () => _jsxs(_Fragment, { children: [_jsx(Skeleton, { width: "30%", height: 28 }), _jsx("div", { className: "ui-outline-grid", children: times(6).map((i) => _jsx(Skeleton, { height: 140, radius: "var(--ui-radius-panel)" }, i)) })] }),
    table: () => times(6).map((row) => _jsx("div", { className: "ui-outline-columns", children: times(4).map((i) => _jsx(Skeleton, { width: row ? '80%' : '50%', height: row ? 16 : 12 }, i)) }, row)),
    form: () => _jsxs(_Fragment, { children: [times(3).map((i) => _jsxs("div", { className: "ui-outline-lines", children: [_jsx(Skeleton, { width: "22%", height: 12 }), _jsx(Skeleton, { height: 44, radius: "var(--ui-radius-field)" })] }, i)), _jsx(Skeleton, { width: 120, height: 40, radius: "var(--ui-radius-control)" })] }),
};
export const outlineShapes = Object.keys(OUTLINES);
/** A page that is still loading, in the shape of what will come. `label` is for screen readers. */
export function PageOutline({ shape = 'page', label = 'Loading', className, ...rest }) {
    return _jsxs("div", { role: "status", ...rest, className: cx('ui-outline', className), children: [_jsx("span", { className: "ui-hidden", children: label }), OUTLINES[shape]()] });
}
const EIGHT = 'M32 16C26 7 21 4 15 4a12 12 0 1 0 0 24c6 0 11-3 17-12S43 4 49 4a12 12 0 1 1 0 24c-6 0-11-3-17-12Z';
/** A small loop that keeps being drawn. It says nothing to a screen reader: put words beside it, or use `LongWait`. */
export const Loop = ({ className, ...rest }) => _jsxs("svg", { viewBox: "0 0 64 32", "aria-hidden": true, ...rest, className: cx('ui-loop', className), children: [_jsx("path", { className: "ui-loop-track", d: EIGHT }), _jsx("path", { className: "ui-loop-line", d: EIGHT, pathLength: 100 })] });
/** For a wait of more than a few seconds: the loop, what is going on, and anything else to say about it. */
export function LongWait({ title, className, children, ...rest }) {
    return _jsxs("div", { role: "status", ...rest, className: cx('ui-wait', className), children: [_jsx(Loop, {}), _jsx("p", { className: "ui-wait-title", children: title }), children && _jsx("div", { children: children })] });
}
export function EmptyView({ icon = 'inbox', title, actions, className, children, ...rest }) {
    return _jsxs("section", { ...rest, className: cx('ui-view', className), children: [showIcon(icon), _jsx("h2", { className: "ui-view-title", children: title }), children && _jsx("div", { className: "ui-view-text", children: children }), actions && _jsx("div", { className: "ui-view-actions", children: actions })] });
}
export function ErrorView({ title, onRetry, retryLabel = 'Try again', actions, className, children, ...rest }) {
    return _jsx(EmptyView, { role: "alert", ...rest, icon: "triangle-alert", title: title, className: cx('ui-view-error', className), actions: (onRetry || actions) && _jsxs(_Fragment, { children: [onRetry && _jsx(Button, { kind: "primary", onClick: onRetry, children: retryLabel }), actions] }), children: children });
}
const noticeIcon = { accent: 'info', green: 'circle-check', yellow: 'circle-alert', red: 'triangle-alert' };
/** `red` is read out at once, the others when the reader is free. */
export function Notice({ tone = 'accent', icon, title, actions, onClose, closeLabel = 'Close', className, children, ...rest }) {
    return (_jsxs("div", { role: tone === 'red' ? 'alert' : 'status', ...rest, className: cx('ui-notice', tone !== 'accent' && `ui-notice-${tone}`, className), children: [showIcon(icon ?? noticeIcon[tone]), _jsxs("div", { className: "ui-notice-text", children: [title && _jsx("div", { className: "ui-notice-title", children: title }), children] }), (actions || onClose) && _jsxs("div", { className: "ui-notice-actions", children: [actions, onClose && _jsx(IconButton, { icon: "x", label: closeLabel, onClick: onClose })] })] }));
}
export const KeyValueList = ({ items, className, ...rest }) => _jsx("dl", { ...rest, className: cx('ui-keyvalue', className), children: items.map((it, i) => _jsxs("div", { children: [_jsx("dt", { children: it.name }), _jsx("dd", { children: it.value })] }, i)) });
