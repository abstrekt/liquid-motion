'use client';
import type { CSSProperties, ReactNode } from 'react';
import { Button } from './Button.tsx';
import type { IconLike } from './Icon.tsx';
import { showIcon } from './Icon.tsx';
import { cx, type Props } from './shared.ts';

const BARS = [0.5, 0.8, 1, 0.75, 0.45];
/** How loud it is now, 0 to 1, as five bars. A picture only: words next to it say what is happening. */
export function SoundBars({ level, className, style, ...rest }: Omit<Props<'span', { level: number }>, 'children'>) {
  // Speech is mostly below a third of the loudest, so the quiet part gets most of the height.
  return <span aria-hidden="true" {...rest} className={cx('ui-sound-bars', className)} style={{ ...style, '--ui-level': Math.min(1, Math.sqrt(Math.max(0, level)) * 1.4).toFixed(2) } as CSSProperties}>{BARS.map((b, n) => <i key={n} style={{ '--ui-bar': b } as CSSProperties} />)}</span>;
}

/** Starts and stops listening: the microphone for one message, or a conversation with `icon="audio-lines"`. While it is on, it shows how loud it hears. */
export function VoiceButton({ on = false, level = 0, label, icon = 'mic', kind = 'quiet', className, ...rest }: Omit<Props<typeof Button, { on?: boolean; level?: number; /** What a press does now. */ label: string; icon?: IconLike }>, 'children' | 'wide'>) {
  return <Button aria-label={label} title={label} aria-pressed={on} {...rest} kind={on ? 'primary' : kind} className={cx('ui-button-icon', className)}>{on ? <SoundBars level={level} /> : showIcon(icon)}</Button>;
}

/** Words as they are heard. The newest ones are paler, because they may still change. */
export function LiveWords({ sure, guess, empty, className, ...rest }: Omit<Props<'p', { sure: string; guess: string; /** Before the first word. */ empty?: ReactNode }>, 'children'>) {
  return <p {...rest} className={cx('ui-live-words', className)}>{sure || guess ? <>{sure}{sure && guess && ' '}{guess && <span>{guess}</span>}</> : <span>{empty}</span>}</p>;
}

/** The line of a spoken conversation: what is happening now, how loud, and the buttons that end it. `children` is the state in words. */
export function VoiceBar({ level, icon, actions, className, children, ...rest }: Props<'div', { /** Shows the bars; leave it out for a state without sound. */ level?: number; icon?: IconLike; actions?: ReactNode }>) {
  return <div {...rest} className={cx('ui-voice-bar', className)}><span className="ui-voice-bar-mark">{level === undefined ? showIcon(icon ?? 'audio-lines') : <SoundBars level={level} />}</span><span className="ui-voice-bar-text" role="status">{children}</span>{actions && <span className="ui-voice-bar-actions">{actions}</span>}</div>;
}
