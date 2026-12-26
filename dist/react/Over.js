'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cloneElement, createContext, use, useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDialog } from './Dialog.js';
import { Icon, showIcon } from './Icon.js';
import { IconButton } from './IconButton.js';
import { useBothRefs } from './refs.js';
import { useKept } from './kept.js';
import { cx } from './shared.js';
import { onTop } from './toplayer.js';
/** A panel at the right edge, for details or a long form. A press outside closes it unless `closeOutside` is false. */
export function SideSheet({ ref, open, onClose, closeOutside = true, title, actions, onSubmit, closeLabel = 'Close', className, children, ...rest }) {
    const id = useId();
    const inside = _jsxs(_Fragment, { children: [_jsxs("div", { className: "ui-sheet-head", children: [_jsx("h2", { className: "ui-dialog-title", id: id, children: title }), _jsx(IconButton, { icon: "x", label: closeLabel, onClick: onClose })] }), _jsx("div", { className: "ui-dialog-body", children: children }), actions && _jsx("div", { className: "ui-dialog-actions", children: actions })] });
    const dialog = useDialog({ ...rest, open, onClose, closeOutside, inside: onSubmit ? _jsx("form", { onSubmit: (e) => { e.preventDefault(); onSubmit(e); }, children: inside }) : inside }, ref);
    return _jsx("dialog", { "aria-labelledby": id, ...rest, ...dialog, className: cx('ui-dialog ui-sheet', className) });
}
/** Ties a button to what it opens. The browser opens it, closes it on Escape or a press outside, and gives the focus back. */
function useOpener(trigger, kind, given) {
    const id = useId(), ref = useRef(null), both = useBothRefs(ref, given), [open, setOpen] = useState(false), anchor = `--ui-anchor-${id.replace(/[^\w-]/g, '')}`;
    return {
        id, ref, open, close: () => ref.current?.hidePopover(),
        button: cloneElement(trigger, { popoverTarget: id, 'aria-haspopup': kind, 'aria-expanded': open, style: { ...trigger.props.style, anchorName: anchor } }),
        panel: { ref: both, id, popover: 'auto', style: { positionAnchor: anchor }, onToggle: (e) => { if (e.target === e.currentTarget)
                setOpen(e.newState === 'open'); } },
    };
}
/** `trigger` is the button that opens it. The arrow keys, Home, End and a first letter move between the items. */
export function Menu({ trigger, items, side, 'aria-label': label }) {
    const { button, panel, open, close, ref } = useOpener(trigger, 'menu');
    const all = () => [...(ref.current?.querySelectorAll('[role=menuitem]:not([aria-disabled=true])') ?? [])];
    useEffect(() => { if (open)
        all()[0]?.focus(); }, [open]);
    const key = (e) => {
        const list = all(), at = list.indexOf(document.activeElement);
        const to = { ArrowDown: list[(at + 1) % list.length], ArrowUp: list.at(at - 1), Home: list[0], End: list.at(-1) }[e.key]
            ?? (/^\S$/.test(e.key) && !e.metaKey && !e.ctrlKey ? [...list.slice(at + 1), ...list].find((el) => el.textContent?.toLowerCase().startsWith(e.key.toLowerCase())) : undefined);
        if (to) {
            e.preventDefault();
            to.focus();
        }
        else if (e.key === 'Tab')
            close();
    };
    return (_jsxs(_Fragment, { children: [cloneElement(button, { onKeyDown: (e) => { trigger.props.onKeyDown?.(e); if (e.key === 'ArrowDown' && !open && !e.defaultPrevented) {
                    e.preventDefault();
                    e.currentTarget.click();
                } } }), _jsx("div", { ...panel, role: "menu", "aria-label": label, "data-side": side, className: "ui-menu", onKeyDown: key, children: items.map((it, i) => {
                    if (it === 'line')
                        return _jsx("div", { role: "separator", className: "ui-divider" }, i);
                    const props = { role: 'menuitem', tabIndex: -1, 'aria-disabled': it.disabled || undefined, className: cx('ui-option', it.danger && 'ui-option-danger'), children: _jsxs(_Fragment, { children: [showIcon(it.icon), _jsx("span", { className: "ui-option-text", children: it.label })] }) };
                    const pick = () => { if (it.disabled)
                        return; close(); it.onPick?.(); };
                    return it.href && !it.disabled ? _jsx("a", { ...props, href: it.href, onClick: pick }, i) : _jsx("button", { type: "button", ...props, onClick: pick }, i);
                }) })] }));
}
/** Anything that opens next to a button. `children` can be a function that gets `close`. */
export function Popover({ ref, trigger, title, side, width, className, style, 'aria-label': label, children, ...rest }) {
    const { button, panel, id, open, close, ref: own } = useOpener(trigger, 'dialog', ref);
    const inside = useKept(open, typeof children === 'function' ? (open ? children(close) : null) : children, own);
    return _jsxs(_Fragment, { children: [button, _jsxs("div", { ...rest, ...panel, role: "dialog", "aria-label": label, "aria-labelledby": title && !label ? `${id}-title` : undefined, "data-side": side, className: cx('ui-popover', className), style: { width, ...style, ...panel.style }, children: [title && _jsx("div", { className: "ui-popover-title", id: `${id}-title`, children: title }), inside] })] });
}
/** A few words about the one control inside it, shown on hover and keyboard focus. Never the only place for something the reader needs. */
export function Tooltip({ text, delay = 400, children }) {
    const id = useId(), ref = useRef(null), timer = useRef(undefined), anchor = `--ui-anchor-${id.replace(/[^\w-]/g, '')}`;
    const [open, setOpen] = useState(false);
    const turn = useCallback((on, after = 0) => { clearTimeout(timer.current); timer.current = setTimeout(() => { const el = ref.current; if (el && el.matches(':popover-open') !== on)
        el.togglePopover(on); setOpen(on); }, after); }, []);
    useEffect(() => () => clearTimeout(timer.current), []);
    // Escape puts it away, and nothing else.
    useEffect(() => { if (!open)
        return; const key = (e) => { if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        turn(false);
    } }; document.addEventListener('keydown', key, true); return () => document.removeEventListener('keydown', key, true); }, [open, turn]);
    return (_jsxs("span", { style: { display: 'contents' }, onPointerEnter: (e) => { if (e.pointerType !== 'touch')
            turn(true, delay); }, onPointerLeave: () => turn(false, 300), onFocus: (e) => { if (e.target.matches(':focus-visible'))
            turn(true); }, onBlur: () => turn(false), onPointerDown: () => turn(false), children: [cloneElement(children, { 'aria-describedby': cx(children.props['aria-describedby'], id), style: { ...children.props.style, anchorName: anchor } }), _jsx("span", { ref: ref, popover: "manual", role: "tooltip", id: id, className: "ui-tooltip", style: { positionAnchor: anchor }, children: text })] }));
}
const ToastContext = createContext(null);
/** Gives a function that shows a short message at the bottom right: `toast('Saved')`. What it gives back ends that message early. */
export function useToast() {
    const toast = use(ToastContext);
    if (!toast)
        throw new Error('useToast needs <Toasts> around the app.');
    return toast;
}
function Toast({ message, onGone, closeLabel }) {
    const [pointed, setPointed] = useState(false), [reached, setReached] = useState(false), gone = useRef(onGone), own = useRef(null), from = useRef(null);
    const held = pointed || reached;
    gone.current = onGone;
    // Goes by itself after 5 seconds, or 10 when there is something to press, but not while the pointer or the focus is on it.
    useEffect(() => { if (message.stay || held)
        return; const timer = setTimeout(() => gone.current(), message.action ? 10_000 : 5_000); return () => clearTimeout(timer); }, [message, held]);
    // Closed from the keyboard, the focus goes back to where it came from instead of to the top of the page.
    const end = () => { if (own.current?.contains(document.activeElement) && from.current?.isConnected)
        from.current.focus(); onGone(); };
    return (_jsxs("div", { ref: own, className: "ui-toast", onPointerEnter: () => setPointed(true), onPointerLeave: () => setPointed(false), onFocus: (e) => { setReached(true); if (!e.currentTarget.contains(e.relatedTarget))
            from.current = e.relatedTarget; }, onBlur: (e) => setReached(e.currentTarget.contains(e.relatedTarget)), children: [showIcon(message.icon), _jsx("span", { className: "ui-toast-text", children: message.text }), message.action && _jsx("button", { type: "button", className: "ui-toast-action", onClick: () => { end(); message.action.onPress(); }, children: message.action.label }), _jsx("button", { type: "button", className: "ui-toast-action", "aria-label": closeLabel, onClick: end, children: _jsx(Icon, { name: "x" }) })] }));
}
/** The last three, and every one that was asked to stay. */
const lastOnes = (list) => list.filter((t, i) => t.message.stay || i >= list.length - 3);
/** Put this once around the app. It shows the last three messages, on top of an open dialog too. */
export function Toasts({ children, closeLabel = 'Close' }) {
    const [list, setList] = useState([]), next = useRef(0), [box, setBox] = useState(), spot = useRef(null), top = useRef(undefined);
    const end = useCallback((id) => setList((old) => old.filter((t) => t.id !== id)), []);
    const toast = useCallback((message) => { const id = next.current++; setList((old) => lastOnes([...old, { id, message: typeof message === 'string' ? { text: message } : message }])); return () => end(id); }, [end]);
    // One element for as long as the app runs, there before the first message, so a screen reader hears that one too. React draws into it wherever it is moved.
    useEffect(() => {
        const el = document.createElement('div');
        Object.assign(el, { className: 'ui-toasts', popover: 'manual', role: 'status' });
        top.current = onTop(el, spot.current);
        setBox(el);
        return () => { top.current.stop(); el.remove(); };
    }, []);
    // Shown again for each message, so it also lies on top of a popover that was opened later.
    const last = list.at(-1)?.id;
    useEffect(() => { if (!box)
        return; top.current.place(); if (box.matches(':popover-open'))
        box.hidePopover(); box.showPopover(); }, [box, last]);
    return _jsxs(ToastContext, { value: toast, children: [children, _jsx("div", { ref: spot, style: { display: 'contents' } }), box && createPortal(list.map(({ id, message }) => _jsx(Toast, { message: message, closeLabel: closeLabel, onGone: () => end(id) }, id)), box)] });
}
