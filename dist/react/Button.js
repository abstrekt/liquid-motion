'use client';
import { jsxs as _jsxs } from "react/jsx-runtime";
import { showIcon } from './Icon.js';
import { cx } from './shared.js';
const look = ({ kind = 'secondary', size, wide }) => cx('ui-button', kind !== 'secondary' && `ui-button-${kind}`, size && `ui-button-${size}`, wide && 'ui-button-wide');
/** `busy` shows a turning ring and ignores presses, and keeps the focus where it is. */
export function Button({ kind, size, wide, icon, busy, className, children, onClick, ...rest }) {
    const press = (e) => { if (busy)
        e.preventDefault();
    else
        onClick?.(e); };
    return (_jsxs("button", { type: "button", ...rest, onClick: press, "aria-busy": busy || undefined, "aria-disabled": busy || rest['aria-disabled'], className: cx(look({ kind, size, wide }), className), children: [showIcon(icon), children] }));
}
/** A link that looks like a button, for going somewhere. */
export function ButtonLink({ kind, size, wide, icon, className, children, ...rest }) {
    return _jsxs("a", { ...rest, className: cx(look({ kind, size, wide }), className), children: [showIcon(icon), children] });
}
