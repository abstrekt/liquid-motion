'use client';
import type { ChangeEvent } from 'react';
import { useRow } from './Field.tsx';
import { cx, type Props } from './shared.ts';

export type OnValue = { /** Gets the new value itself, not the event. */ onValue?: (value: string) => void };
export const changed = <E extends HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(onChange: ((e: ChangeEvent<E>) => void) | undefined, onValue: ((value: string) => void) | undefined) =>
  (e: ChangeEvent<E>) => { onChange?.(e); onValue?.(e.currentTarget.value); };

export function TextBox({ className, onChange, onValue, ...rest }: Props<'input', OnValue>) {
  return <input type="text" {...rest} {...useRow(rest)} onChange={changed(onChange, onValue)} className={cx('ui-input', className)} />;
}
/** Grows with its text where the browser can do that. */
export function TextArea({ className, onChange, onValue, ...rest }: Props<'textarea', OnValue>) {
  return <textarea {...rest} {...useRow(rest)} onChange={changed(onChange, onValue)} className={cx('ui-input', className)} />;
}
