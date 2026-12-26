'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useState } from 'react';
import { Button } from './Button.js';
import { Choices } from './Choices.js';
import { Field } from './Field.js';
import { Select, Slider } from './Fields.js';
import { applyMoves, changed, DIALS, LOADINGS, keepMoves, keptMoves, MOTIONS, movesOf, PRESSES, TYPINGS } from './moves.js';
/** The choice of a motion, for an app's own settings page, beside the choice of a theme. One pick changes the press, the typing, the loading shapes and how thick it all is; each can be changed on its own under "Fine-tune". By itself it sets the page and keeps the choice in this browser; with `value` and `onValue` you do both. */
export function MotionSettings({ value, onValue }) {
    const [own, setOwn] = useState({}), [open, setOpen] = useState(false), more = useId();
    const now = movesOf(value ?? own), { motion, ...parts } = changed(now), mine = Object.keys(parts).length > 0, picked = MOTIONS.find((m) => m.value === now.motion);
    useEffect(() => setOwn(keptMoves()), []); // After the first draw, so that a page drawn on the server matches.
    const set = (next) => { if (!value) {
        setOwn(next);
        keepMoves(next);
        applyMoves(next);
    } onValue?.(next); };
    return (_jsxs("div", { className: "ui-motion-settings", children: [_jsx(Field, { label: "Motion", hint: mine ? `${picked.label}, with your changes.` : picked.hint, children: _jsx(Choices, { options: MOTIONS.map((m) => ({ value: m.value, label: m.label })), value: now.motion, onValue: (v) => set(movesOf({ motion: v })) }) }), _jsxs("div", { className: "ui-motion-more", children: [_jsx(Button, { size: "small", kind: "quiet", icon: open ? 'chevron-up' : 'chevron-down', "aria-expanded": open, "aria-controls": more, onClick: () => setOpen(!open), children: "Fine-tune" }), mine && _jsx(Button, { size: "small", kind: "quiet", icon: "rotate-ccw", onClick: () => set(movesOf({ motion: now.motion })), children: "Undo my changes" })] }), _jsxs("div", { id: more, className: "ui-motion-settings", hidden: !open, children: [_jsx(Field, { label: "When pressed", hint: "Also how things open and slide.", children: _jsx(Select, { options: PRESSES, value: now.press, onValue: (press) => set({ ...now, press }) }) }), _jsx(Field, { label: "While typing", children: _jsx(Select, { options: TYPINGS, value: now.typing, onValue: (typing) => set({ ...now, typing }) }) }), _jsx(Field, { label: "While loading", children: _jsx(Select, { options: LOADINGS, value: now.loading, onValue: (loading) => set({ ...now, loading }) }) }), DIALS.map(({ name, label, hint, min, max }) => _jsx(Field, { label: `${label}: ${now[name]}`, hint: hint, children: _jsx(Slider, { min: min, max: max, step: .05, value: now[name], onValue: (v) => set({ ...now, [name]: v }) }) }, name))] })] }));
}
