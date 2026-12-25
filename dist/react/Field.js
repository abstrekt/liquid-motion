'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, use, useId } from 'react';
import { Icon } from './Icon.js';
import { cx } from './shared.js';
const RowContext = createContext(null);
/** A form row. The control inside it gets the label, the hint and the mistake by itself. */
export function Field({ label, hint, error, optional, required, className, children, ...rest }) {
    const id = useId();
    const row = { id, labelId: `${id}-label`, describedBy: cx(!!error && `${id}-error`, !!hint && `${id}-hint`) || undefined, invalid: !!error, required };
    return (_jsxs("div", { ...rest, className: cx('ui-field', className), children: [_jsxs("label", { className: "ui-label", id: row.labelId, htmlFor: id, children: [label, optional && _jsx("span", { className: "ui-optional", children: " (optional)" })] }), _jsx(RowContext, { value: row, children: children }), hint && _jsx("p", { className: "ui-hint", id: `${id}-hint`, children: hint }), error && _jsxs("p", { className: "ui-error", id: `${id}-error`, children: [_jsx(Icon, { name: "circle-alert" }), error] })] }));
}
/** The names and ids a control takes from the row it sits in. Its own props win. */
export function useRow(own) {
    const row = use(RowContext);
    return { id: own.id ?? row?.id, 'aria-describedby': own['aria-describedby'] ?? row?.describedBy, 'aria-invalid': own['aria-invalid'] ?? (row?.invalid || undefined), required: own.required ?? row?.required };
}
/** For a control made of several parts, which a <label> can't point at. */
export const useRowLabel = () => use(RowContext)?.labelId;
