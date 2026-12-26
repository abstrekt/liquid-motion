'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from 'react';
import { Icon, showIcon, Steady } from './Icon.js';
import { cx } from './shared.js';
/** `slim` is 96 wide, with the icon above its word. */
export const SideMenu = ({ slim, className, ...rest }) => _jsx("nav", { ...rest, className: cx('ui-side-menu', slim && 'ui-side-menu-slim', className) });
/** Items at the foot of the menu. */
export const SideEnd = ({ className, ...rest }) => _jsx("div", { ...rest, className: cx('ui-side-end', className) });
export const SideHeading = ({ className, ...rest }) => _jsx("div", { ...rest, className: cx('ui-side-heading', className) });
/** With a router's own link, put the class `ui-side-item` on that link instead. */
export function SideItem({ icon, current, count, className, children, ...rest }) {
    return _jsxs("a", { ...rest, "aria-current": current ? 'page' : undefined, className: cx('ui-side-item', className), children: [showIcon(icon), _jsx("span", { className: "ui-side-label", children: children }), count !== undefined && _jsx("span", { className: "ui-count", children: count > 99 ? '99+' : count })] });
}
export function TopBar({ start, title, end, className, children, ...rest }) {
    return _jsxs("header", { ...rest, className: cx('ui-top-bar', className), children: [start, title && _jsx("div", { className: "ui-top-title", children: title }), children && _jsx("div", { className: "ui-top-middle", children: children }), end && _jsx("div", { className: "ui-top-end", children: end })] });
}
/** Tabs inside a page. The arrow keys, Home and End move between them. For tabs that are pages, use links with the class `ui-tab`. */
export function Tabs({ tabs, value, defaultValue, onValue, className, 'aria-label': label, ...rest }) {
    const id = useId(), [own, setOwn] = useState(defaultValue ?? tabs.find((t) => !t.disabled)?.value), now = value ?? own, open = tabs.find((t) => t.value === now);
    const pick = (v) => { setOwn(v); if (v !== now)
        onValue?.(v); };
    const key = (e) => {
        const all = [...e.currentTarget.querySelectorAll('[role=tab]:not(:disabled)')], at = all.indexOf(document.activeElement);
        const to = { ArrowRight: all[(at + 1) % all.length], ArrowLeft: all.at(at - 1), Home: all[0], End: all.at(-1) }[e.key];
        if (to) {
            e.preventDefault();
            to.focus();
            to.click();
        }
    };
    return (_jsxs("div", { ...rest, className: className, children: [_jsx("div", { className: "ui-tabs", role: "tablist", "aria-label": label, onKeyDown: key, children: tabs.map((t) => _jsxs("button", { type: "button", role: "tab", id: `${id}-${t.value}`, "aria-selected": t.value === now, "aria-controls": t.value === now && t.content !== undefined ? `${id}-panel` : undefined, tabIndex: t.value === now ? 0 : -1, disabled: t.disabled, className: "ui-tab", onClick: () => pick(t.value), children: [showIcon(t.icon), typeof t.label === 'string' ? _jsx(Steady, { text: t.label }) : t.label, t.count !== undefined && _jsx("span", { className: "ui-count", children: t.count })] }, t.value)) }), open?.content !== undefined && _jsx("div", { className: "ui-tab-panel", role: "tabpanel", id: `${id}-panel`, "aria-labelledby": `${id}-${now}`, tabIndex: 0, children: open.content })] }));
}
/**
 * `current` is how far the work is: without a `state` of its own, a step is done before it and still to come after it.
 * `open` is the step the reader looks at, when that can be another one.
 */
export function Steps({ steps, current, open, words, className, ...rest }) {
    const say = { done: 'Done', again: 'Do again', wrong: 'Needs attention', ...words };
    return (_jsx("ol", { ...rest, className: cx('ui-steps', className), children: steps.map((s, i) => {
            const state = s.state ?? (current === undefined || i > current ? undefined : i === current ? 'now' : 'done');
            const said = state && state !== 'now' ? _jsxs("span", { className: "ui-hidden", children: [", ", say[state]] }) : null;
            return _jsx("li", { className: "ui-step", "data-state": state, "data-open": open === undefined ? undefined : i === open, "aria-current": i === (open ?? current) ? 'step' : undefined, children: s.href ? _jsxs("a", { href: s.href, children: [s.label, said] }) : _jsxs("span", { children: [s.label, said] }) }, i);
        }) }));
}
/** Which page numbers to show: the ends, and one on either side of the open page. null is a gap. */
export function pageNumbers(page, pages) {
    if (pages <= 7)
        return Array.from({ length: pages }, (_, i) => i + 1);
    const from = Math.max(2, Math.min(page - 1, pages - 4)), to = Math.min(pages - 1, Math.max(page + 1, 5));
    return [1, ...(from > 2 ? [null] : []), ...Array.from({ length: to - from + 1 }, (_, i) => from + i), ...(to < pages - 1 ? [null] : []), pages];
}
export function Pagination({ page, pages, onPage, words = { back: 'Previous page', next: 'Next page', page: 'Page' }, className, ...rest }) {
    return (_jsx("nav", { "aria-label": "Pages", ...rest, className: className, children: _jsxs("ul", { className: "ui-pages", children: [_jsx("li", { children: _jsx("button", { type: "button", className: "ui-page", "aria-label": words.back, "aria-disabled": page <= 1 || undefined, onClick: () => { if (page > 1)
                            onPage(page - 1); }, children: _jsx(Icon, { name: "chevron-left" }) }) }), pageNumbers(page, pages).map((n, i) => _jsx("li", { children: n === null ? _jsx("span", { className: "ui-page-gap", "aria-hidden": true, style: { display: 'block' }, children: "\u2026" }) : _jsx("button", { type: "button", className: "ui-page", "aria-label": `${words.page} ${n}`, "aria-current": n === page ? 'page' : undefined, onClick: () => { if (n !== page)
                            onPage(n); }, children: n }) }, n ?? `gap-${i}`)), _jsx("li", { children: _jsx("button", { type: "button", className: "ui-page", "aria-label": words.next, "aria-disabled": page >= pages || undefined, onClick: () => { if (page < pages)
                            onPage(page + 1); }, children: _jsx(Icon, { name: "chevron-right" }) }) })] }) }));
}
/** The last one is the open page, so it isn't a link. */
export function Breadcrumbs({ items, className, ...rest }) {
    return _jsx("nav", { "aria-label": "Breadcrumbs", ...rest, className: className, children: _jsx("ol", { className: "ui-crumbs", children: items.map((it, i) => _jsx("li", { children: i === items.length - 1 ? _jsx("span", { "aria-current": "page", children: it.label }) : _jsx("a", { href: it.href, children: it.label }) }, i)) }) });
}
