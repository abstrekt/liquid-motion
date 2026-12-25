'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { useBothRefs } from './refs.js';
import { cx } from './shared.js';
/** Opens and closes a <dialog> with `open`. The browser keeps the focus inside, and gives it back afterwards. */
export function useDialog({ open, onClose }, given) {
    const ref = useRef(null), both = useBothRefs(ref, given);
    useEffect(() => {
        const dialog = ref.current;
        if (open && !dialog.open)
            dialog.showModal();
        if (!open && dialog.open)
            dialog.close();
    }, [open]);
    // Taken off the page while it is open, it must also give the focus back. A plain effect would be too late: the element is gone by then.
    useLayoutEffect(() => { const dialog = ref.current; return () => dialog.close(); }, []);
    return { ref: both, onCancel: (e) => { if (e.target !== e.currentTarget)
            return; e.preventDefault(); onClose(); } };
}
export function pressedOutside(e) {
    if (e.target !== e.currentTarget)
        return false;
    const box = e.currentTarget.getBoundingClientRect();
    return e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom;
}
/** A question over the page. With `onSubmit` it is a form, so Enter sends it. */
export function Dialog({ ref, open, onClose, closeOutside, title, actions, wide, onSubmit, className, children, ...rest }) {
    const id = useId();
    const dialog = useDialog({ open, onClose }, ref);
    const inside = (_jsxs(_Fragment, { children: [_jsx("h2", { className: "ui-dialog-title", id: id, children: title }), children && _jsx("div", { className: "ui-dialog-body", children: children }), actions && _jsx("div", { className: "ui-dialog-actions", children: actions })] }));
    return (_jsx("dialog", { "aria-labelledby": id, ...rest, ...dialog, onPointerDown: (e) => { if (closeOutside && pressedOutside(e))
            onClose(); }, className: cx('ui-dialog', wide && 'ui-dialog-wide', className), children: open && (onSubmit ? _jsx("form", { onSubmit: (e) => { e.preventDefault(); onSubmit(e); }, children: inside }) : inside) }));
}
