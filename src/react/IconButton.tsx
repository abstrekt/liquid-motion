'use client';
import { useEffect, useRef, useState } from 'react';
import { Button } from './Button.tsx';
import { Icon, showIcon, type IconLike } from './Icon.tsx';
import { cx, type Props } from './shared.ts';

type IconButtonProps = Omit<Props<typeof Button, { icon: IconLike; /** What it does. Read out, and shown when the pointer rests on it. */ label: string }>, 'children' | 'wide'>;
export function IconButton({ icon, label, kind = 'quiet', className, ...rest }: IconButtonProps) {
  return <Button aria-label={label} title={label} {...rest} kind={kind} className={cx('ui-button-icon', className)}>{showIcon(icon)}</Button>;
}

/** Copies `text`, and says so for two seconds. */
export function CopyButton({ text, label = 'Copy', copiedLabel = 'Copied', kind = 'quiet', size = 'small', ...rest }: Omit<Props<typeof Button, { text: string; label?: string; copiedLabel?: string }>, 'children' | 'icon' | 'onClick'>) {
  const [copied, setCopied] = useState(false), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    // Refused by the browser, or not a safe page: nothing was copied, so the label stays.
    try { await navigator.clipboard.writeText(text); } catch { return; }
    clearTimeout(timer.current); setCopied(true); timer.current = setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Button {...rest} kind={kind} size={size} onClick={copy}>
      <span className="ui-swap">
        <span aria-hidden={copied}><Icon name="copy" size="small" />{label}</span>
        <span aria-hidden={!copied}><Icon name="check" size="small" />{copiedLabel}</span>
      </span>
      <span className="ui-hidden" role="status">{copied ? copiedLabel : ''}</span>
    </Button>
  );
}
/** `external` opens a new tab, and says so. */
export function Link({ external, className, children, ...rest }: Props<'a', { external?: boolean }>) {
  return <a {...(external && { target: '_blank', rel: 'noreferrer' })} {...rest} className={cx('ui-link', className)}>{children}{external && <Icon name="external-link" label="(opens in a new tab)" />}</a>;
}
