'use client';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useRow, useRowLabel } from './Field.tsx';
import type { Option } from './Fields.tsx';
import { Icon } from './Icon.tsx';
import { cx, type Props } from './shared.ts';

export type DropdownOption = Option & { hint?: string; /** A cover, a logo, an avatar. The name says the same, so it needs no text of its own. */ picture?: ReactNode };

/** Every word typed must be in the name or the hint. */
export function filterOptions<O extends DropdownOption>(options: O[], text: string): O[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return options.filter((o) => { const all = `${o.label} ${o.hint ?? ''}`.toLowerCase(); return words.every((w) => all.includes(w)); });
}
/** Where a key moves the marked row: past the ones that are off, stopping at the ends as a select does. null: not a key that moves. */
export function stepTo(options: { disabled?: boolean }[], at: number, key: string): number | null {
  const can = options.flatMap((o, i) => (o.disabled ? [] : [i])), here = can.findIndex((i) => i >= at), n = here < 0 ? can.length : here, on = can[n] === at;
  const to = { ArrowDown: on ? n + 1 : n, ArrowUp: n - 1, Home: 0, End: can.length - 1, PageDown: n + 7, PageUp: n - 7 }[key];
  return to === undefined ? null : can[Math.max(0, Math.min(can.length - 1, to))] ?? -1;
}
/** The row that typed letters mean. The same letter again goes on to the next name that starts with it. */
export function typeTo(options: DropdownOption[], typed: string, at: number): number {
  const t = typed.toLowerCase(), again = [...t].every((c) => c === t[0]), start = again ? at + 1 : Math.max(0, at);
  for (let k = 0; k < options.length; k++) { const i = (start + k) % options.length; if (!options[i]!.disabled && options[i]!.label.toLowerCase().startsWith(again ? t[0]! : t)) return i; }
  return -1;
}

/** A select whose rows have a picture and a hint. With more than `searchFrom` options it gets a search box. For plain words, Select is lighter. */
export function Dropdown({ options, value, defaultValue = '', onValue, placeholder = 'Pick one', wide, name, searchFrom = 8, searchLabel = 'Search', noMatch = 'No matches', side, className, ...rest }: Props<'button', {
  options: DropdownOption[]; value?: string; defaultValue?: string; onValue?: (value: string) => void; placeholder?: string; wide?: boolean; /** Sends the value with a form. */ name?: string; searchFrom?: number; searchLabel?: string; noMatch?: string; side?: 'end';
}>) {
  const id = useId(), label = useRowLabel(), { required, ...row } = useRow({ ...rest, required: undefined }), anchor = `--ui-anchor-${id.replace(/[^\w-]/g, '')}`;
  const panel = useRef<HTMLDivElement>(null), search = useRef<HTMLInputElement>(null), typed = useRef({ text: '', time: 0 });
  const [own, setOwn] = useState(defaultValue), now = value ?? own, picked = options.find((o) => o.value === now);
  const [open, setOpen] = useState(false), [text, setText] = useState(''), [at, setAt] = useState(-1);
  const searches = options.length > searchFrom, shown = text ? filterOptions(options, text) : options, active = open && shown[at] ? `${id}-${at}` : undefined;

  useEffect(() => { if (open) panel.current?.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' }); }, [open, at]);
  // Before the browser opens it, not after: a key pressed at once must already find it open.
  const toggled = (on: boolean) => { setOpen(on); setText(''); if (on) { const i = options.findIndex((o) => o.value === now); setAt(i >= 0 ? i : stepTo(options, -1, 'ArrowDown')!); } };
  const button = () => document.getElementById(row.id ?? id)!;
  const close = () => { panel.current?.hidePopover(); button().focus({ preventScroll: true }); };
  const pick = (o: DropdownOption | undefined) => { if (!o || o.disabled) return; close(); setOwn(o.value); if (o.value !== now) onValue?.(o.value); };
  const key = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const inSearch = e.target === search.current;
    if (!open) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); panel.current?.showPopover({ source: button() }); } return; }
    if (e.key === 'Tab') return close(); // Goes on from the button.
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return close(); } // Only the list closes, not the dialog around it.
    if (e.key === 'Enter' || (e.key === ' ' && !inSearch)) { e.preventDefault(); return pick(shown[at]); }
    const to = inSearch && (e.key === 'Home' || e.key === 'End') ? null : stepTo(shown, at, e.key);
    if (to !== null) { e.preventDefault(); return setAt(to); }
    if (inSearch || e.key.length !== 1) return;
    e.preventDefault();
    const t = Date.now(), all = t - typed.current.time < 700 ? typed.current.text + e.key : e.key, found = typeTo(shown, all, at);
    typed.current = { text: all, time: t };
    if (found >= 0) setAt(found);
  };
  const owns = { 'aria-controls': `${id}-list`, 'aria-activedescendant': active };
  return (
    <span className={cx('ui-dropdown', (wide ?? !!label) && 'ui-dropdown-wide', className)} onKeyDown={key}>
      <button type="button" {...rest} {...row} id={row.id ?? id} role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-required={required} {...owns} aria-labelledby={rest['aria-label'] ? undefined : label} popoverTarget={`${id}-panel`} className="ui-dropdown-button" style={{ anchorName: anchor }}>
        {picked?.picture && <span className="ui-picture" aria-hidden>{picked.picture}</span>}<span className="ui-dropdown-value">{picked?.label ?? placeholder}</span><Icon name="chevron-down" />
      </button>
      {name && <input type="hidden" name={name} value={now} />}
      <div ref={panel} popover="auto" id={`${id}-panel`} data-side={side} className="ui-options ui-dropdown-panel" style={{ positionAnchor: anchor }} onBeforeToggle={(e) => { if (e.target === e.currentTarget) toggled(e.newState === 'open'); }} onToggle={(e) => { if (e.newState === 'open') search.current?.focus({ preventScroll: true }); }}>
        {searches && <div className="ui-dropdown-search"><span className="ui-search"><input ref={search} type="search" role="combobox" aria-expanded aria-autocomplete="list" {...owns} aria-label={searchLabel} placeholder={searchLabel} autoComplete="off" spellCheck={false} value={text} onChange={(e) => { setText(e.currentTarget.value); setAt(stepTo(filterOptions(options, e.currentTarget.value), -1, 'ArrowDown')!); }} /></span></div>}
        <div role="listbox" id={`${id}-list`} aria-labelledby={rest['aria-label'] ? undefined : label} aria-label={rest['aria-label']}>
          {shown.map((o, i) => (
            <div key={o.value} id={`${id}-${i}`} role="option" aria-selected={o.value === now} aria-disabled={o.disabled} data-active={i === at || undefined} className="ui-option" onPointerMove={() => { if (!o.disabled && i !== at) setAt(i); }} onPointerDown={(e) => e.preventDefault()} onClick={() => pick(o)}>
              {o.picture && <span className="ui-picture" aria-hidden>{o.picture}</span>}<span className="ui-option-text"><span className="ui-dropdown-value">{o.label}</span>{o.hint && <span className="ui-hint">{o.hint}</span>}</span>
            </div>
          ))}
        </div>
        {!shown.length && <div className="ui-options-none" role="status">{noMatch}</div>}
      </div>
    </span>
  );
}
