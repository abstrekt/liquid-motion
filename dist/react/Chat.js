'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import { Icon, showIcon } from './Icon.js';
import { IconButton } from './IconButton.js';
import { Tabs } from './Moving.js';
import { useBothRefs } from './refs.js';
import { cx } from './shared.js';
/** Scrolls inside its panel. With more below, its lower edge fades, so what waits there isn't missed. */
export function Scroller({ className, children, ref, onScroll, ...rest }) {
    const box = useRef(null), inner = useRef(null), both = useBothRefs(box, ref), [more, setMore] = useState(false);
    const look = () => { const b = box.current; setMore(!!b && b.scrollHeight - b.scrollTop - b.clientHeight > 8); };
    useEffect(() => { const o = new ResizeObserver(look); o.observe(box.current); o.observe(inner.current); return () => o.disconnect(); }, []);
    return _jsx("div", { role: "region", tabIndex: 0, ...rest, ref: both, onScroll: (e) => { look(); onScroll?.(e); }, className: cx('ui-scroller', more && 'ui-scroller-more', className), children: _jsx("div", { ref: inner, className: "ui-scroller-inner", children: children }) });
}
/** What was said, the newest in view. Only this part scrolls: the page never moves. `waiting` is how the answer stands while there is none. */
export function Messages({ messages, mineLabel, theirsLabel, empty, waiting, children, ...rest }) {
    const box = useRef(null), stays = useRef(true), last = messages.at(-1), waits = !!waiting;
    // A new message, the person's own or one to come, brings the end into view. A new answer taller than the box starts at its top.
    useEffect(() => {
        const b = box.current, m = b && [...b.querySelectorAll('.ui-message')].at(-1);
        if (b && m)
            b.scrollTop = last?.mine || waits ? b.scrollHeight : b.scrollTop + m.getBoundingClientRect().top - b.getBoundingClientRect().top;
        stays.current = true;
    }, [last?.id, waits]);
    // While one is being written the end stays in view, unless the reader scrolled up.
    useEffect(() => { const b = box.current; if (b && last?.soft && stays.current)
        b.scrollTop = b.scrollHeight; }, [last?.text, last?.soft]);
    return (_jsxs(Scroller, { ...rest, ref: box, onScroll: () => { const b = box.current; stays.current = b.scrollHeight - b.scrollTop - b.clientHeight < 40; }, children: [messages.length > 0 && _jsx("div", { className: "ui-messages", role: "log", children: messages.map((m) => (_jsxs("div", { className: cx('ui-message', m.mine && 'ui-message-mine'), "aria-busy": m.soft || undefined, children: [m.over && _jsx("span", { className: "ui-message-over", children: m.over }), _jsxs("div", { className: "ui-message-text", children: [_jsxs("span", { className: "ui-hidden", children: [m.mine ? mineLabel : theirsLabel, ": "] }), m.text] }), m.under] }, m.id))) }), !messages.length && !waiting && empty, waiting && _jsx("div", { role: "status", children: waiting }), children] }));
}
/** Things the person may want next, ready to press. */
export function Suggestions({ items, onPick, disabled, className, ...rest }) {
    if (!items.length)
        return null;
    return _jsx("div", { role: "group", ...rest, className: cx('ui-suggestions', className), children: items.map((s) => _jsxs("button", { type: "button", className: "ui-suggestion", disabled: disabled || s.disabled, onClick: () => onPick(s.value), children: [s.icon && showIcon(s.icon, 'small'), _jsxs("span", { children: [s.label, s.note && _jsxs(_Fragment, { children: [" ", _jsx("small", { children: s.note })] })] })] }, s.value)) });
}
/** The box a message is typed in: one line at rest. Enter sends, Shift and Enter makes a new line. */
export function MessageBox({ value, onValue, onSend, sendLabel, foot, about, tools, busy, error, disabled, className, ref, onKeyDown, onChange, ...rest }) {
    const area = useRef(null), both = useBothRefs(area, ref), ready = !disabled && !busy && !!value.trim(), send = () => { if (ready)
        onSend(); };
    const key = (e) => { onKeyDown?.(e); if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && !e.defaultPrevented) {
        e.preventDefault();
        send();
    } };
    return (_jsxs("form", { className: cx('ui-message-form', className), onSubmit: (e) => { e.preventDefault(); send(); }, children: [_jsxs("div", { className: cx('ui-message-box', !!value && 'ui-message-box-on'), children: [_jsx("textarea", { rows: 1, ...rest, ref: both, value: value, disabled: disabled, onChange: (e) => { onChange?.(e); onValue(e.currentTarget.value); }, onKeyDown: key }), value && (about || foot) && _jsxs("div", { className: "ui-message-foot", children: [about && _jsxs("button", { type: "button", className: "ui-message-about", "aria-label": about.removeLabel, onClick: () => { about.onRemove(); area.current?.focus(); }, children: [about.text, _jsx(Icon, { name: "x", size: "small" })] }), foot && _jsx("span", { children: foot })] }), _jsxs("div", { className: "ui-message-tools", children: [tools, _jsx(IconButton, { kind: "primary", icon: "arrow-up", type: "submit", label: sendLabel, busy: busy, disabled: !ready && !busy })] })] }), error && _jsxs("p", { className: "ui-error", role: "alert", children: [_jsx(Icon, { name: "circle-alert", size: "small" }), _jsx("span", { children: error })] })] }));
}
/** Tabs in a panel that is as tall as its place, with something at its foot that stays whichever is open. `whole`: drawn as it is; everything else scrolls inside. */
export function TabPanel({ tabs, foot, className, 'aria-label': label, value, onValue, ...rest }) {
    return (_jsxs("section", { ...rest, "aria-label": label, className: cx('ui-card', 'ui-tab-card', className), children: [_jsx(Tabs, { "aria-label": label, value: value, onValue: onValue, tabs: tabs.map(({ whole, content, ...t }) => ({ ...t, content: whole ? content : _jsx(Scroller, { "aria-label": t.label, children: content }, t.value) })) }), foot && _jsx("div", { className: "ui-tab-card-foot", children: foot })] }));
}
