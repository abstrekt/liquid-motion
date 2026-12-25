'use client';
import { useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { Icon } from './Icon.tsx';
import { IconButton } from './IconButton.tsx';
import { useRow, useRowLabel } from './Field.tsx';
import { useBothRefs } from './refs.ts';
import { cx, type Props } from './shared.ts';
import { changed, type OnValue } from './TextBox.tsx';

/** Sets a box the way typing does, so React and the form both notice. */
function type(input: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

/** Escape or the cross empties it. */
export function Search({ ref: given, label = 'Search', clearLabel = 'Clear', className, onChange, onValue, onKeyDown, ...rest }: Props<'input', OnValue & { label?: string; clearLabel?: string }>) {
  const ref = useRef<HTMLInputElement>(null), both = useBothRefs(ref, given), [own, setOwn] = useState(String(rest.defaultValue ?? ''));
  const full = rest.value === undefined ? own !== '' : rest.value !== '';
  const clear = () => { type(ref.current!, ''); ref.current!.focus(); };
  return (
    <span className={cx('ui-search', className)}>
      <input type="search" placeholder={label} aria-label={label} {...rest} ref={both} onChange={changed(onChange, (v) => { setOwn(v); onValue?.(v); })}
        onKeyDown={(e) => { onKeyDown?.(e); if (e.key === 'Escape' && full) { e.preventDefault(); clear(); } }} />
      {full && !rest.disabled && <IconButton icon="x" label={clearLabel} size="small" onClick={clear} />}
    </span>
  );
}

export function NumberBox({ ref: given, className, onChange, onValue, lessLabel = 'Less', moreLabel = 'More', ...rest }: Props<'input', { /** Gets the number, or null when the box is empty. */ onValue?: (value: number | null) => void; lessLabel?: string; moreLabel?: string }>) {
  const ref = useRef<HTMLInputElement>(null), both = useBothRefs(ref, given), row = useRow(rest);
  const step = (way: 'stepUp' | 'stepDown') => { ref.current![way](); ref.current!.dispatchEvent(new Event('input', { bubbles: true })); };
  // The arrow keys do the same as these buttons, so Tab goes past them.
  return (
    <span className={cx('ui-number', className)}>
      <input type="number" {...rest} {...row} ref={both} onChange={(e) => { onChange?.(e); onValue?.(e.currentTarget.value === '' ? null : e.currentTarget.valueAsNumber); }} />
      <IconButton icon="minus" label={lessLabel} size="small" tabIndex={-1} disabled={rest.disabled} onClick={() => step('stepDown')} />
      <IconButton icon="plus" label={moreLabel} size="small" tabIndex={-1} disabled={rest.disabled} onClick={() => step('stepUp')} />
    </span>
  );
}
/** The browser's own date box. The value is always 'YYYY-MM-DD'; what it shows follows the reader's language. */
export function DateBox({ className, onChange, onValue, ...rest }: Props<'input', OnValue & { type?: 'date' | 'time' | 'datetime-local' | 'month' }>) {
  return <input type="date" {...rest} {...useRow(rest)} onChange={changed(onChange, onValue)} className={cx('ui-input', className)} />;
}

export type Option = { value: string; label: string; disabled?: boolean };
/** The browser's own select. In a form row it is as wide as the row. Use `options`, or write <option>s inside. */
export function Select({ options, placeholder, wide, className, onChange, onValue, children, ...rest }: Props<'select', OnValue & { options?: Option[]; /** Shown until something is picked. */ placeholder?: string; wide?: boolean }>) {
  const row = useRow(rest), inRow = !!useRowLabel();
  const start = placeholder !== undefined && rest.value === undefined && rest.defaultValue === undefined ? { defaultValue: '' } : {};
  return (
    <span className={cx('ui-select', (wide ?? inRow) && 'ui-select-wide', className)}>
      <select {...start} {...rest} {...row} onChange={changed(onChange, onValue)}>
        {placeholder !== undefined && <option value="" disabled hidden>{placeholder}</option>}
        {options?.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}
        {children}
      </select>
    </span>
  );
}

/** `valueText` turns the number into what is shown beside the slider and read out, such as "40%". */
export function Slider({ value, defaultValue, min = 0, max = 100, valueText, className, style, onChange, onValue, ...rest }: Props<'input', { value?: number; defaultValue?: number; min?: number; max?: number; onValue?: (value: number) => void; valueText?: (value: number) => string }>) {
  const [own, setOwn] = useState(defaultValue ?? (min + max) / 2), now = value ?? own;
  const slider = (
    <input type="range" {...rest} {...useRow(rest)} min={min} max={max} value={now} aria-valuetext={valueText?.(now)} className={cx('ui-slider', className)}
      // The ball's middle runs from 10 to 10 before the end, so the filled part must stop under it.
      style={{ ...style, ['--ui-value' as string]: `calc(10px + (100% - 20px) * ${max > min ? (now - min) / (max - min) : 0})` }}
      onChange={(e) => { setOwn(e.currentTarget.valueAsNumber); onChange?.(e); onValue?.(e.currentTarget.valueAsNumber); }} />
  );
  return valueText ? <span className="ui-slider-row">{slider}<output aria-hidden>{valueText(now)}</output></span> : slider;
}

/** Files can be dropped on it or picked. It shows the names, and gives the files to `onFiles`. */
export function FileDrop({ title = 'Choose a file or drop it here', hint, className, onFiles, onChange, ...rest }: Props<'input', { title?: ReactNode; hint?: ReactNode; onFiles?: (files: File[]) => void }>) {
  const [over, setOver] = useState(false), [names, setNames] = useState<string[]>([]);
  const change = (e: ChangeEvent<HTMLInputElement>) => { const files = [...(e.currentTarget.files ?? [])]; setNames(files.map((f) => f.name)); onChange?.(e); onFiles?.(files); };
  return (
    <label className={cx('ui-drop', className)} data-over={over || undefined} onDragEnter={() => setOver(!rest.disabled)} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false); }} onDrop={() => setOver(false)}>
      <Icon name={names.length ? 'file-text' : 'upload'} />
      <span className="ui-drop-title">{names.length ? names.join(', ') : title}</span>
      {hint && <span className="ui-hint">{hint}</span>}
      <input type="file" {...rest} {...useRow(rest)} onChange={change} />
    </label>
  );
}
