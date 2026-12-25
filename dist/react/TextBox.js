'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { useRow } from './Field.js';
import { cx } from './shared.js';
export const changed = (onChange, onValue) => (e) => { onChange?.(e); onValue?.(e.currentTarget.value); };
export function TextBox({ className, onChange, onValue, ...rest }) {
    return _jsx("input", { type: "text", ...rest, ...useRow(rest), onChange: changed(onChange, onValue), className: cx('ui-input', className) });
}
/** Grows with its text where the browser can do that. */
export function TextArea({ className, onChange, onValue, ...rest }) {
    return _jsx("textarea", { ...rest, ...useRow(rest), onChange: changed(onChange, onValue), className: cx('ui-input', className) });
}
