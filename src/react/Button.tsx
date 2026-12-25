'use client';
import type { MouseEvent } from 'react';
import { showIcon, type IconLike } from './Icon.tsx';
import { cx, type Props } from './shared.ts';

export type ButtonLook = {
  /** Use one `primary` button in a group. `danger` is for deleting. */
  kind?: 'primary' | 'secondary' | 'quiet' | 'danger';
  size?: 'small';
  /** As wide as its container. */
  wide?: boolean;
  icon?: IconLike;
};
const look = ({ kind = 'secondary', size, wide }: ButtonLook) => cx('ui-button', kind !== 'secondary' && `ui-button-${kind}`, size && `ui-button-${size}`, wide && 'ui-button-wide');

/** `busy` shows a turning ring and ignores presses, and keeps the focus where it is. */
export function Button({ kind, size, wide, icon, busy, className, children, onClick, ...rest }: Props<'button', ButtonLook & { busy?: boolean }>) {
  const press = (e: MouseEvent<HTMLButtonElement>) => { if (busy) e.preventDefault(); else onClick?.(e); };
  return (
    <button type="button" {...rest} onClick={press} aria-busy={busy || undefined} aria-disabled={busy || rest['aria-disabled']} className={cx(look({ kind, size, wide }), className)}>
      {showIcon(icon)}{children}
    </button>
  );
}
/** A link that looks like a button, for going somewhere. */
export function ButtonLink({ kind, size, wide, icon, className, children, ...rest }: Props<'a', ButtonLook>) {
  return <a {...rest} className={cx(look({ kind, size, wide }), className)}>{showIcon(icon)}{children}</a>;
}
