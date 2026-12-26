'use client';
import { useEffect, useId, useState } from 'react';
import { Button } from './Button.tsx';
import { Choices } from './Choices.tsx';
import { Field } from './Field.tsx';
import { Select, Slider } from './Fields.tsx';
import { applyMoves, changed, DIALS, LOADINGS, keepMoves, keptMoves, MOTIONS, movesOf, PRESSES, TYPINGS, type Moves } from './moves.ts';

/** The choice of a motion, for an app's own settings page, beside the choice of a theme. One pick changes the press, the typing, the loading shapes and how thick it all is; each can be changed on its own under "Fine-tune". By itself it sets the page and keeps the choice in this browser; with `value` and `onValue` you do both. */
export function MotionSettings({ value, onValue }: { value?: Partial<Moves>; onValue?: (value: Moves) => void }) {
  const [own, setOwn] = useState<Partial<Moves>>({}), [open, setOpen] = useState(false), more = useId();
  const now = movesOf(value ?? own), { motion, ...parts } = changed(now), mine = Object.keys(parts).length > 0, picked = MOTIONS.find((m) => m.value === now.motion)!;
  useEffect(() => setOwn(keptMoves()), []); // After the first draw, so that a page drawn on the server matches.
  const set = (next: Moves) => { if (!value) { setOwn(next); keepMoves(next); applyMoves(next); } onValue?.(next); };
  return (
    <div className="ui-motion-settings">
      <Field label="Motion" hint={mine ? `${picked.label}, with your changes.` : picked.hint}><Choices options={MOTIONS.map((m) => ({ value: m.value, label: m.label }))} value={now.motion} onValue={(v) => set(movesOf({ motion: v }))} /></Field>
      <div className="ui-motion-more"><Button size="small" kind="quiet" icon={open ? 'chevron-up' : 'chevron-down'} aria-expanded={open} aria-controls={more} onClick={() => setOpen(!open)}>Fine-tune</Button>
        {mine && <Button size="small" kind="quiet" icon="rotate-ccw" onClick={() => set(movesOf({ motion: now.motion }))}>Undo my changes</Button>}</div>
      <div id={more} className="ui-motion-settings" hidden={!open}>
        <Field label="When pressed" hint="Also how things open and slide."><Select options={PRESSES} value={now.press} onValue={(press) => set({ ...now, press })} /></Field>
        <Field label="While typing"><Select options={TYPINGS} value={now.typing} onValue={(typing) => set({ ...now, typing })} /></Field>
        <Field label="While loading"><Select options={LOADINGS} value={now.loading} onValue={(loading) => set({ ...now, loading })} /></Field>
        {DIALS.map(({ name, label, hint, min, max }) => <Field key={name} label={`${label}: ${now[name]}`} hint={hint}><Slider min={min} max={max} step={.05} value={now[name]} onValue={(v) => set({ ...now, [name]: v })} /></Field>)}
      </div>
    </div>
  );
}
