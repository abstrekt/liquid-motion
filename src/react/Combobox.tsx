'use client';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useRow, useRowLabel } from './Field.tsx';
import type { Option } from './Fields.tsx';
import { cx, type Props } from './shared.ts';

type ComboOption = Option & { hint?: ReactNode };
/** A text box that narrows a long list. The text goes back to the picked one when nothing was picked. */
export function Combobox({ options, value, defaultValue = '', onValue, noMatch = 'No matches', name, className, onKeyDown, onBlur, ...rest }: Props<'input', { options: ComboOption[]; value?: string; defaultValue?: string; onValue?: (value: string) => void; noMatch?: ReactNode }>) {
  const id = useId(), box = useRef<HTMLInputElement>(null), list = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue), now = value ?? own, picked = options.find((o) => o.value === now);
  // null: not typing, so the box shows the picked one.
  const [text, setText] = useState<string | null>(null), [open, setOpen] = useState(false), [at, setAt] = useState(0);
  const shown = text ? options.filter((o) => o.label.toLowerCase().includes(text.trim().toLowerCase())) : options;
  const label = useRowLabel(), row = useRow(rest), anchor = `--ui-anchor-${id.replace(/[^\w-]/g, '')}`;

  useEffect(() => { const el = list.current; if (el && el.matches(':popover-open') !== open) el.togglePopover(open); }, [open]);
  useEffect(() => { if (open) list.current?.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' }); }, [open, at]);

  const show = () => { if (open || rest.disabled || rest.readOnly) return; setAt(Math.max(0, options.findIndex((o) => o.value === now))); setOpen(true); };
  const close = () => { setOpen(false); setText(null); };
  const pick = (o: ComboOption | undefined) => { if (!o || o.disabled) return; setOwn(o.value); onValue?.(o.value); close(); };
  const move = (way: 1 | -1) => { for (let n = 1, i = at; n <= shown.length; n++) { i = (i + way + shown.length) % shown.length; if (!shown[i]!.disabled) return setAt(i); } };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (open) move(e.key === 'ArrowDown' ? 1 : -1); else show(); }
    else if (e.key === 'Enter' && open) { e.preventDefault(); pick(shown[at]); }
    // Only the list closes, not the dialog around it.
    else if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(); }
  };
  return (
    <span className={cx('ui-combobox', className)}>
      <input type="text" autoComplete="off" {...rest} {...row} ref={box} role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={open && shown[at] ? `${id}-${at}` : undefined}
        className="ui-input" style={{ anchorName: anchor }} value={text ?? picked?.label ?? ''}
        onClick={show} onKeyDown={key} onBlur={(e) => { close(); onBlur?.(e); }} onChange={(e) => { setText(e.currentTarget.value); setAt(0); setOpen(true); }} />
      {name && <input type="hidden" name={name} value={now} />}
      <div ref={list} popover="manual" id={`${id}-list`} role="listbox" aria-labelledby={label} aria-label={label ? undefined : rest['aria-label']} className="ui-options" style={{ positionAnchor: anchor }} onPointerDown={(e) => e.preventDefault()}>
        {shown.map((o, i) => (
          <div key={o.value} id={`${id}-${i}`} role="option" aria-selected={o.value === now} aria-disabled={o.disabled} data-active={i === at || undefined} className="ui-option" onClick={() => pick(o)}>
            <span className="ui-option-text">{o.label}{o.hint && <span className="ui-hint">{o.hint}</span>}</span>
          </div>
        ))}
        {!shown.length && <div className="ui-options-none">{noMatch}</div>}
      </div>
      <span className="ui-hidden" role="status">{open && !shown.length ? noMatch : ''}</span>
    </span>
  );
}
