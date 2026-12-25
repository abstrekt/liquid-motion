'use client';
import { createContext, use, useId, type ReactNode } from 'react';
import { Icon } from './Icon.tsx';
import { cx, type Props } from './shared.ts';

type Row = { id: string; labelId: string; describedBy?: string; invalid: boolean; required?: boolean };
const RowContext = createContext<Row | null>(null);

/** A form row. The control inside it gets the label, the hint and the mistake by itself. */
export function Field({ label, hint, error, optional, required, className, children, ...rest }: Props<'div', { label: ReactNode; hint?: ReactNode; error?: ReactNode; optional?: boolean; required?: boolean }>) {
  const id = useId();
  const row: Row = { id, labelId: `${id}-label`, describedBy: cx(!!error && `${id}-error`, !!hint && `${id}-hint`) || undefined, invalid: !!error, required };
  return (
    <div {...rest} className={cx('ui-field', className)}>
      <label className="ui-label" id={row.labelId} htmlFor={id}>{label}{optional && <span className="ui-optional"> (optional)</span>}</label>
      <RowContext value={row}>{children}</RowContext>
      {hint && <p className="ui-hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="ui-error" id={`${id}-error`}><Icon name="circle-alert" />{error}</p>}
    </div>
  );
}

/** The names and ids a control takes from the row it sits in. Its own props win. */
export function useRow(own: { id?: string; 'aria-describedby'?: string; 'aria-invalid'?: ComponentInvalid; required?: boolean }) {
  const row = use(RowContext);
  return { id: own.id ?? row?.id, 'aria-describedby': own['aria-describedby'] ?? row?.describedBy, 'aria-invalid': own['aria-invalid'] ?? (row?.invalid || undefined), required: own.required ?? row?.required };
}
type ComponentInvalid = Props<'input'>['aria-invalid'];
/** For a control made of several parts, which a <label> can't point at. */
export const useRowLabel = () => use(RowContext)?.labelId;
