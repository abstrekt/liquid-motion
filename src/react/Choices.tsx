'use client';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useRow, useRowLabel } from './Field.tsx';
import { Steady } from './Icon.tsx';
import { useBothRefs } from './refs.ts';
import { cx, type Props } from './shared.ts';
import type { Option } from './Fields.tsx';

type Group<Value> = { options: Option[]; value?: Value; defaultValue?: Value; onValue?: (value: Value) => void; disabled?: boolean; /** Needed when it isn't in a form row. */ 'aria-label'?: string; /** Sends the value with a form. */ name?: string };
type GroupProps<Value> = Props<'div', Group<Value>>;

function usePick<Value>(value: Value | undefined, first: Value, onValue?: (value: Value) => void) {
  const [own, setOwn] = useState(first);
  return [value === undefined ? own : value, (next: Value) => { setOwn(next); onValue?.(next); }] as const;
}
/** The label, hint and mistake of the row, for a group. */
function useGroup(rest: { 'aria-label'?: string; 'aria-labelledby'?: string; id?: string }) {
  const { required, ...row } = useRow({ ...rest, required: undefined }), label = useRowLabel();
  return { row: { ...row, 'aria-labelledby': rest['aria-labelledby'] ?? (rest['aria-label'] ? undefined : label) }, required };
}
function Radios<O extends Option & { hint?: ReactNode }>({ options, value, defaultValue = '', onValue, disabled, name, className, draw, ...rest }: Omit<GroupProps<string>, 'options'> & { options: O[]; draw: (o: O, input: ReactNode, id: string) => ReactNode }) {
  const own = useId(), [now, pick] = usePick(value, defaultValue, onValue), { row, required } = useGroup(rest);
  return (
    <div role="radiogroup" aria-required={required} {...rest} {...row} className={className}>
      {options.map((o, i) => draw(o, <input type="radio" aria-labelledby={o.hint ? `${own}-${i}` : undefined} aria-describedby={o.hint ? `${own}-${i}-hint` : undefined} name={name ?? own} value={o.value} checked={o.value === now} disabled={disabled || o.disabled} onChange={() => pick(o.value)} className="ui-radio" aria-invalid={row['aria-invalid']} />, `${own}-${i}`))}
    </div>
  );
}
/** These look like buttons, so Return presses the one that has the focus. Left alone, the browser would send the form. */
const press = (e: KeyboardEvent<HTMLElement>) => { if (e.key === 'Enter' && e.target instanceof HTMLInputElement) { e.preventDefault(); e.target.click(); } };
const choice = (o: Option, input: ReactNode) => <label key={o.value} className="ui-choice">{input}{o.label}</label>;

/** One of a few, all in view. The arrow keys move the pick. */
export const Choices = ({ className, ...rest }: GroupProps<string>) => <Radios onKeyDown={press} {...rest} className={cx('ui-choices', className)} draw={choice} />;
/** The same, joined. For two to five short words. */
export const Segmented = ({ className, ...rest }: GroupProps<string>) => <Radios onKeyDown={press} {...rest} className={cx('ui-segmented', className)} draw={(o, input) => <label key={o.value} className="ui-choice">{input}<Steady text={o.label} /></label>} />;
/** Any number of a few. */
export function MultiChoices({ options, value, defaultValue = [], onValue, disabled, name, className, ...rest }: GroupProps<string[]>) {
  const [now, pick] = usePick(value, defaultValue, onValue), { row: { 'aria-invalid': _, ...row } } = useGroup(rest);
  return (
    <div role="group" onKeyDown={press} {...rest} {...row} className={cx('ui-choices', className)}>
      {options.map((o) => choice(o, <input type="checkbox" name={name} value={o.value} checked={now.includes(o.value)} disabled={disabled || o.disabled} onChange={(e) => pick(e.currentTarget.checked ? [...now, o.value] : now.filter((v) => v !== o.value))} />))}
    </div>
  );
}

type CheckProps = Props<'input', { label: ReactNode; hint?: ReactNode; onValue?: (on: boolean) => void }>;
function Check({ label, hint, onValue, onChange, className, ...rest }: CheckProps) {
  // Not the id of the row: a row may hold several of these. Its label comes before their own instead.
  const id = useId(), { id: _, ...row } = useRow(rest), rowLabel = useRowLabel(), named = !rest['aria-label'] && (hint || rowLabel);
  return (
    <label className="ui-check">
      <input type="checkbox" aria-labelledby={named ? cx(rowLabel, `${id}-name`) : undefined} {...rest} {...row} aria-describedby={cx(!!hint && id, row['aria-describedby']) || undefined} onChange={(e) => { onChange?.(e); onValue?.(e.currentTarget.checked); }} className={className} />
      <span className="ui-check-text"><span id={`${id}-name`}>{label}</span>{hint && <span className="ui-hint" id={id}>{hint}</span>}</span>
    </label>
  );
}
/** `partly` is the third state, for "some of these". */
export function Checkbox({ ref: given, className, partly = false, ...rest }: CheckProps & { partly?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  // The browser drops this mark whenever the box is pressed, so it is set after every change.
  useEffect(() => { ref.current!.indeterminate = partly; });
  return <Check {...rest} ref={useBothRefs(ref, given)} className={cx('ui-checkbox', className)} />;
}
/** For something that takes effect at once. In a form that is sent, use a Checkbox. */
export const Switch = ({ className, ...rest }: CheckProps) => <Check {...rest} role="switch" className={cx('ui-switch', className)} />;

/** One of a few, one under the other, with room for a hint each. */
export function RadioGroup({ options, className, ...rest }: GroupProps<string> & { options: (Option & { hint?: ReactNode })[] }) {
  return <Radios {...rest} options={options} className={cx('ui-checks', className)} draw={(o, input, id) => <label key={o.value} className="ui-check">{input}<span className="ui-check-text"><span id={id}>{o.label}</span>{o.hint && <span className="ui-hint" id={`${id}-hint`}>{o.hint}</span>}</span></label>} />;
}
