'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from 'react';
import { useRow, useRowLabel } from './Field.js';
import { Steady } from './Icon.js';
import { useBothRefs } from './refs.js';
import { cx } from './shared.js';
function usePick(value, first, onValue) {
    const [own, setOwn] = useState(first);
    return [value === undefined ? own : value, (next) => { setOwn(next); onValue?.(next); }];
}
/** The label, hint and mistake of the row, for a group. */
function useGroup(rest) {
    const { required, ...row } = useRow({ ...rest, required: undefined }), label = useRowLabel();
    return { row: { ...row, 'aria-labelledby': rest['aria-labelledby'] ?? (rest['aria-label'] ? undefined : label) }, required };
}
function Radios({ options, value, defaultValue = '', onValue, disabled, name, className, draw, ...rest }) {
    const own = useId(), [now, pick] = usePick(value, defaultValue, onValue), { row, required } = useGroup(rest);
    return (_jsx("div", { role: "radiogroup", "aria-required": required, ...rest, ...row, className: className, children: options.map((o, i) => draw(o, _jsx("input", { type: "radio", "aria-labelledby": o.hint ? `${own}-${i}` : undefined, "aria-describedby": o.hint ? `${own}-${i}-hint` : undefined, name: name ?? own, value: o.value, checked: o.value === now, disabled: disabled || o.disabled, onChange: () => pick(o.value), className: "ui-radio", "aria-invalid": row['aria-invalid'] }), `${own}-${i}`)) }));
}
/** These look like buttons, so Return presses the one that has the focus. Left alone, the browser would send the form. */
const press = (e) => { if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
    e.preventDefault();
    e.target.click();
} };
const choice = (o, input) => _jsxs("label", { className: "ui-choice", children: [input, o.label] }, o.value);
/** One of a few, all in view. The arrow keys move the pick. */
export const Choices = ({ className, ...rest }) => _jsx(Radios, { onKeyDown: press, ...rest, className: cx('ui-choices', className), draw: choice });
/** The same, joined. For two to five short words. */
export const Segmented = ({ className, ...rest }) => _jsx(Radios, { onKeyDown: press, ...rest, className: cx('ui-segmented', className), draw: (o, input) => _jsxs("label", { className: "ui-choice", children: [input, _jsx(Steady, { text: o.label })] }, o.value) });
/** Any number of a few. */
export function MultiChoices({ options, value, defaultValue = [], onValue, disabled, name, className, ...rest }) {
    const [now, pick] = usePick(value, defaultValue, onValue), { row: { 'aria-invalid': _, ...row } } = useGroup(rest);
    return (_jsx("div", { role: "group", onKeyDown: press, ...rest, ...row, className: cx('ui-choices', className), children: options.map((o) => choice(o, _jsx("input", { type: "checkbox", name: name, value: o.value, checked: now.includes(o.value), disabled: disabled || o.disabled, onChange: (e) => pick(e.currentTarget.checked ? [...now, o.value] : now.filter((v) => v !== o.value)) }))) }));
}
function Check({ label, hint, onValue, onChange, className, ...rest }) {
    // Not the id of the row: a row may hold several of these. Its label comes before their own instead.
    const id = useId(), { id: _, ...row } = useRow(rest), rowLabel = useRowLabel(), named = !rest['aria-label'] && (hint || rowLabel);
    return (_jsxs("label", { className: "ui-check", children: [_jsx("input", { type: "checkbox", "aria-labelledby": named ? cx(rowLabel, `${id}-name`) : undefined, ...rest, ...row, "aria-describedby": cx(!!hint && id, row['aria-describedby']) || undefined, onChange: (e) => { onChange?.(e); onValue?.(e.currentTarget.checked); }, className: className }), _jsxs("span", { className: "ui-check-text", children: [_jsx("span", { id: `${id}-name`, children: label }), hint && _jsx("span", { className: "ui-hint", id: id, children: hint })] })] }));
}
/** `partly` is the third state, for "some of these". */
export function Checkbox({ ref: given, className, partly = false, ...rest }) {
    const ref = useRef(null);
    // The browser drops this mark whenever the box is pressed, so it is set after every change.
    useEffect(() => { ref.current.indeterminate = partly; });
    return _jsx(Check, { ...rest, ref: useBothRefs(ref, given), className: cx('ui-checkbox', className) });
}
/** For something that takes effect at once. In a form that is sent, use a Checkbox. */
export const Switch = ({ className, ...rest }) => _jsx(Check, { ...rest, role: "switch", className: cx('ui-switch', className) });
/** One of a few, one under the other, with room for a hint each. */
export function RadioGroup({ options, className, ...rest }) {
    return _jsx(Radios, { ...rest, options: options, className: cx('ui-checks', className), draw: (o, input, id) => _jsxs("label", { className: "ui-check", children: [input, _jsxs("span", { className: "ui-check-text", children: [_jsx("span", { id: id, children: o.label }), o.hint && _jsx("span", { className: "ui-hint", id: `${id}-hint`, children: o.hint })] })] }, o.value) });
}
