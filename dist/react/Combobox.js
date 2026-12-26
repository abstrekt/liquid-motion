'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from 'react';
import { useRow, useRowLabel } from './Field.js';
import { cx } from './shared.js';
/** A text box that narrows a long list. The text goes back to the picked one when nothing was picked. */
export function Combobox({ options, value, defaultValue = '', onValue, noMatch = 'No matches', name, className, onKeyDown, onBlur, ...rest }) {
    const id = useId(), list = useRef(null);
    const [own, setOwn] = useState(defaultValue), now = value ?? own, picked = options.find((o) => o.value === now);
    // null: not typing, so the box shows the picked one.
    const [text, setText] = useState(null), [open, setOpen] = useState(false), [at, setAt] = useState(0);
    const shown = text ? options.filter((o) => o.label.toLowerCase().includes(text.trim().toLowerCase())) : options;
    const label = useRowLabel(), row = useRow(rest), anchor = `--ui-anchor-${id.replace(/[^\w-]/g, '')}`;
    useEffect(() => { const el = list.current; if (el && el.matches(':popover-open') !== open)
        el.togglePopover(open); }, [open]);
    useEffect(() => { if (open)
        list.current?.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' }); }, [open, at]);
    const show = () => { if (open || rest.disabled || rest.readOnly)
        return; setAt(Math.max(0, options.findIndex((o) => o.value === now))); setOpen(true); };
    const close = () => { setOpen(false); setText(null); };
    const pick = (o) => { if (!o || o.disabled)
        return; setOwn(o.value); onValue?.(o.value); close(); };
    const move = (way) => { for (let n = 1, i = at; n <= shown.length; n++) {
        i = (i + way + shown.length) % shown.length;
        if (!shown[i].disabled)
            return setAt(i);
    } };
    const key = (e) => {
        onKeyDown?.(e);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (open)
                move(e.key === 'ArrowDown' ? 1 : -1);
            else
                show();
        }
        else if (e.key === 'Enter' && open) {
            e.preventDefault();
            pick(shown[at]);
        }
        // Only the list closes, not the dialog around it.
        else if (e.key === 'Escape' && open) {
            e.preventDefault();
            e.stopPropagation();
            close();
        }
    };
    return (_jsxs("span", { className: cx('ui-combobox', className), children: [_jsx("input", { type: "text", autoComplete: "off", ...rest, ...row, role: "combobox", "aria-expanded": open, "aria-controls": `${id}-list`, "aria-autocomplete": "list", "aria-activedescendant": open && shown[at] ? `${id}-${at}` : undefined, className: "ui-input", style: { anchorName: anchor }, value: text ?? picked?.label ?? '', onClick: show, onKeyDown: key, onBlur: (e) => { close(); onBlur?.(e); }, onChange: (e) => { setText(e.currentTarget.value); setAt(0); setOpen(true); } }), name && _jsx("input", { type: "hidden", name: name, value: now }), _jsxs("div", { ref: list, popover: "manual", id: `${id}-list`, ...(shown.length > 0 && { role: 'listbox', 'aria-labelledby': label, 'aria-label': label ? undefined : rest['aria-label'] }), className: "ui-options", style: { positionAnchor: anchor }, onPointerDown: (e) => e.preventDefault(), children: [shown.map((o, i) => (_jsx("div", { id: `${id}-${i}`, role: "option", "aria-selected": o.value === now, "aria-disabled": o.disabled, "data-active": i === at || undefined, className: "ui-option", onClick: () => pick(o), children: _jsxs("span", { className: "ui-option-text", children: [o.label, o.hint && _jsx("span", { className: "ui-hint", children: o.hint })] }) }, o.value))), !shown.length && _jsx("div", { className: "ui-options-none", "aria-hidden": true, children: noMatch })] }), _jsx("span", { className: "ui-hidden", role: "status", children: open && !shown.length ? noMatch : '' })] }));
}
