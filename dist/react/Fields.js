'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from 'react';
import { Icon } from './Icon.js';
import { IconButton } from './IconButton.js';
import { useRow, useRowLabel } from './Field.js';
import { useBothRefs } from './refs.js';
import { cx } from './shared.js';
import { changed } from './TextBox.js';
/** Sets a box the way typing does, so React and the form both notice. */
function type(input, value) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
}
/** Escape or the cross empties it. */
export function Search({ ref: given, label = 'Search', clearLabel = 'Clear', className, onChange, onValue, onKeyDown, ...rest }) {
    const ref = useRef(null), both = useBothRefs(ref, given), [own, setOwn] = useState(String(rest.defaultValue ?? ''));
    const full = rest.value === undefined ? own !== '' : rest.value !== '';
    const clear = () => { type(ref.current, ''); ref.current.focus(); };
    return (_jsxs("span", { className: cx('ui-search', className), children: [_jsx("input", { type: "search", placeholder: label, "aria-label": label, ...rest, ref: both, onChange: changed(onChange, (v) => { setOwn(v); onValue?.(v); }), onKeyDown: (e) => { onKeyDown?.(e); if (e.key === 'Escape' && full) {
                    e.preventDefault();
                    clear();
                } } }), full && !rest.disabled && _jsx(IconButton, { icon: "x", label: clearLabel, size: "small", onClick: clear })] }));
}
export function NumberBox({ ref: given, className, onChange, onValue, lessLabel = 'Less', moreLabel = 'More', ...rest }) {
    const ref = useRef(null), both = useBothRefs(ref, given), row = useRow(rest);
    const step = (way) => { ref.current[way](); ref.current.dispatchEvent(new Event('input', { bubbles: true })); };
    // The arrow keys do the same as these buttons, so Tab goes past them.
    return (_jsxs("span", { className: cx('ui-number', className), children: [_jsx("input", { type: "number", ...rest, ...row, ref: both, onChange: (e) => { onChange?.(e); onValue?.(e.currentTarget.value === '' ? null : e.currentTarget.valueAsNumber); } }), _jsx(IconButton, { icon: "minus", label: lessLabel, size: "small", tabIndex: -1, disabled: rest.disabled, onClick: () => step('stepDown') }), _jsx(IconButton, { icon: "plus", label: moreLabel, size: "small", tabIndex: -1, disabled: rest.disabled, onClick: () => step('stepUp') })] }));
}
/** The browser's own date box. The value is always 'YYYY-MM-DD'; what it shows follows the reader's language. */
export function DateBox({ className, onChange, onValue, ...rest }) {
    return _jsx("input", { type: "date", ...rest, ...useRow(rest), onChange: changed(onChange, onValue), className: cx('ui-input', className) });
}
/** The browser's own select. In a form row it is as wide as the row. Use `options`, or write <option>s inside. */
export function Select({ options, placeholder, wide, className, onChange, onValue, children, ...rest }) {
    const row = useRow(rest), inRow = !!useRowLabel();
    const start = placeholder !== undefined && rest.value === undefined && rest.defaultValue === undefined ? { defaultValue: '' } : {};
    return (_jsx("span", { className: cx('ui-select', (wide ?? inRow) && 'ui-select-wide', className), children: _jsxs("select", { ...start, ...rest, ...row, onChange: changed(onChange, onValue), children: [placeholder !== undefined && _jsx("option", { value: "", disabled: true, hidden: true, children: placeholder }), options?.map((o) => _jsx("option", { value: o.value, disabled: o.disabled, children: o.label }, o.value)), children] }) }));
}
/** `valueText` turns the number into what is shown beside the slider and read out, such as "40%". */
export function Slider({ value, defaultValue, min = 0, max = 100, valueText, className, style, onChange, onValue, ...rest }) {
    const [own, setOwn] = useState(defaultValue ?? (min + max) / 2), now = value ?? own;
    const slider = (_jsx("input", { type: "range", ...rest, ...useRow(rest), min: min, max: max, value: now, "aria-valuetext": valueText?.(now), className: cx('ui-slider', className), 
        // The ball's middle runs from 10 to 10 before the end, so the filled part must stop under it.
        style: { ...style, ['--ui-value']: `calc(10px + (100% - 20px) * ${max > min ? (now - min) / (max - min) : 0})` }, onChange: (e) => { setOwn(e.currentTarget.valueAsNumber); onChange?.(e); onValue?.(e.currentTarget.valueAsNumber); } }));
    return valueText ? _jsxs("span", { className: "ui-slider-row", children: [slider, _jsx("output", { "aria-hidden": true, children: valueText(now) })] }) : slider;
}
/** Files can be dropped on it or picked. It shows the names, and gives the files to `onFiles`. */
export function FileDrop({ title = 'Choose a file or drop it here', hint, className, onFiles, onChange, ...rest }) {
    const [over, setOver] = useState(false), [names, setNames] = useState([]);
    const change = (e) => { const files = [...(e.currentTarget.files ?? [])]; setNames(files.map((f) => f.name)); onChange?.(e); onFiles?.(files); };
    return (_jsxs("label", { className: cx('ui-drop', className), "data-over": over || undefined, onDragEnter: () => setOver(!rest.disabled), onDragLeave: (e) => { if (!e.currentTarget.contains(e.relatedTarget))
            setOver(false); }, onDrop: () => setOver(false), children: [_jsx(Icon, { name: names.length ? 'file-text' : 'upload' }), _jsx("span", { className: "ui-drop-title", children: names.length ? names.join(', ') : title }), hint && _jsx("span", { className: "ui-hint", children: hint }), _jsx("input", { type: "file", ...rest, ...useRow(rest), onChange: change })] }));
}
