'use client';
import { useState, type ReactNode } from 'react';
import { Button } from './Button.tsx';
import { Icon, showIcon, type IconLike } from './Icon.tsx';
import { IconButton } from './IconButton.tsx';
import { cx, type Props } from './shared.ts';

export function Card({ title, actions, className, children, ...rest }: Props<'section', { title?: ReactNode; actions?: ReactNode }>) {
  return <section {...rest} className={cx('ui-card', className)}>{(title || actions) && <div className="ui-card-head"><h3 className="ui-card-title">{title}</h3>{actions}</div>}{children}</section>;
}
/** A card that is one big link. Put no other link or button inside. */
export const CardLink = ({ title, className, children, ...rest }: Props<'a', { title?: ReactNode }>) => <a {...rest} className={cx('ui-card ui-card-link', className)}>{title && <span className="ui-card-title">{title}</span>}{children}</a>;

export const List = ({ className, ...rest }: Props<'ul'>) => <ul {...rest} className={cx('ui-list', className)} />;
type RowParts = { start?: ReactNode; title: ReactNode; detail?: ReactNode; end?: ReactNode };
const rowParts = ({ start, title, detail, end }: RowParts) => <>{start}<span className="ui-row-text"><span className="ui-row-title">{title}</span>{detail && <span className="ui-row-detail">{detail}</span>}</span>{end && <span className="ui-row-end">{end}</span>}</>;
/** One row of a List. With `href` or `onClick` the whole row is a link or a button, so `end` can't hold another. */
export function ListRow({ start, title, detail, end, href, onClick, picked, disabled, className }: RowParts & { href?: string; onClick?: () => void; picked?: boolean; disabled?: boolean; className?: string }) {
  const name = cx('ui-row', className), inside = rowParts({ start, title, detail, end: picked ? <>{end}<Icon name="check" /></> : end });
  if (href) return <li><a href={disabled ? undefined : href} role={disabled ? 'link' : undefined} aria-disabled={disabled || undefined} aria-current={picked || undefined} className={name}>{inside}</a></li>;
  if (onClick) return <li><button type="button" onClick={onClick} disabled={disabled} aria-pressed={picked} className={name}>{inside}</button></li>;
  return <li><div className={name}>{inside}</div></li>;
}

export type Tone = 'accent' | 'green' | 'yellow' | 'red' | 'purple';
/** A small label. With `onRemove` it has a cross. */
export function Chip({ tone, icon, onRemove, removeLabel = 'Remove', className, children, ...rest }: Props<'span', { tone?: Tone; icon?: IconLike; onRemove?: () => void; removeLabel?: string }>) {
  return <span {...rest} className={cx('ui-chip', tone && `ui-chip-${tone}`, className)}>{showIcon(icon)}<span className="ui-chip-label">{children}</span>{onRemove && <button type="button" className="ui-chip-remove" aria-label={typeof children === 'string' ? `${removeLabel} ${children}` : removeLabel} onClick={onRemove}><Icon name="x" /></button>}</span>;
}

const letters = (name: string) => { const words = name.trim().split(/\s+/); return [words[0], words.length > 1 ? words.at(-1) : ''].map((w) => [...(w ?? '')][0] ?? '').join('').toUpperCase(); };
/** A picture, or the first letters of the name when there is none or it doesn't load. */
export function Avatar({ name, src, size, className, ...rest }: Props<'span', { name: string; src?: string; size?: 'small' | 'large' }>) {
  const [failed, setFailed] = useState<string>(), look = cx('ui-avatar', size && `ui-avatar-${size}`, className);
  return src && failed !== src ? <img alt={name} {...(rest as Props<'img'>)} src={src} className={look} onError={() => setFailed(src)} /> : <span role="img" aria-label={name} {...rest} className={look}>{letters(name)}</span>;
}

/** Leave `value` out when the end isn't known. */
export function Progress({ label, value, max = 100, valueText, hideLabel, className, ...rest }: Props<'progress', { label: string; value?: number; valueText?: string; hideLabel?: boolean }>) {
  return <div>{!hideLabel && <div className="ui-progress-head" aria-hidden><span>{label}</span>{valueText && <span>{valueText}</span>}</div>}<progress aria-label={label} aria-valuetext={valueText} {...rest} value={value} max={max} className={cx('ui-progress', className)} /></div>;
}
/** The shape of what is coming. Put `aria-busy` on the part of the page that is loading. */
export const Skeleton = ({ width, height, radius, style, className, ...rest }: Props<'span', { width?: number | string; height?: number | string; radius?: number | string }>) => <span aria-hidden {...rest} style={{ width, height, borderRadius: radius, ...style }} className={cx('ui-skeleton', className)} />;

const times = (n: number) => [...Array(n).keys()];
const OUTLINES = {
  page: () => <><Skeleton width="40%" height={32} /><Skeleton width="70%" />{times(2).map((i) => <Skeleton key={i} height={120} radius="var(--ui-radius-panel)" />)}</>,
  list: () => times(5).map((i) => <div key={i} className="ui-outline-row"><Skeleton width={32} height={32} radius="50%" /><div className="ui-outline-lines"><Skeleton width={`${60 - i * 6}%`} height={14} /><Skeleton width={`${34 + i * 4}%`} height={12} /></div></div>),
  cards: () => <><Skeleton width="30%" height={28} /><div className="ui-outline-grid">{times(6).map((i) => <Skeleton key={i} height={140} radius="var(--ui-radius-panel)" />)}</div></>,
  table: () => times(6).map((row) => <div key={row} className="ui-outline-columns">{times(4).map((i) => <Skeleton key={i} width={row ? '80%' : '50%'} height={row ? 16 : 12} />)}</div>),
  form: () => <>{times(3).map((i) => <div key={i} className="ui-outline-lines"><Skeleton width="22%" height={12} /><Skeleton height={44} radius="var(--ui-radius-field)" /></div>)}<Skeleton width={120} height={40} radius="var(--ui-radius-control)" /></>,
};
export type OutlineShape = keyof typeof OUTLINES;
export const outlineShapes = Object.keys(OUTLINES) as OutlineShape[];
/** A page that is still loading, in the shape of what will come. `label` is for screen readers. */
export function PageOutline({ shape = 'page', label = 'Loading', className, ...rest }: Props<'div', { shape?: OutlineShape; label?: string }>) {
  return <div role="status" {...rest} className={cx('ui-outline', className)}><span className="ui-hidden">{label}</span>{OUTLINES[shape]()}</div>;
}
const EIGHT = 'M32 16C26 7 21 4 15 4a12 12 0 1 0 0 24c6 0 11-3 17-12S43 4 49 4a12 12 0 1 1 0 24c-6 0-11-3-17-12Z';
/** A small loop that keeps being drawn. It says nothing to a screen reader: put words beside it, or use `LongWait`. */
export const Loop = ({ className, ...rest }: Props<'svg'>) => <svg viewBox="0 0 64 32" aria-hidden {...rest} className={cx('ui-loop', className)}><path className="ui-loop-track" d={EIGHT} /><path className="ui-loop-line" d={EIGHT} pathLength={100} /></svg>;
/** For a wait of more than a few seconds: the loop, what is going on, and anything else to say about it. */
export function LongWait({ title, className, children, ...rest }: Props<'div', { title: ReactNode }>) {
  return <div role="status" {...rest} className={cx('ui-wait', className)}><Loop /><p className="ui-wait-title">{title}</p>{children && <div>{children}</div>}</div>;
}

export function EmptyView({ icon = 'inbox', title, actions, className, children, ...rest }: Props<'section', { icon?: IconLike; title: ReactNode; actions?: ReactNode }>) {
  return <section {...rest} className={cx('ui-view', className)}>{showIcon(icon)}<h2 className="ui-view-title">{title}</h2>{children && <div className="ui-view-text">{children}</div>}{actions && <div className="ui-view-actions">{actions}</div>}</section>;
}
export function ErrorView({ title, onRetry, retryLabel = 'Try again', actions, className, children, ...rest }: Props<'section', { title: ReactNode; onRetry?: () => void; retryLabel?: string; actions?: ReactNode }>) {
  return <EmptyView role="alert" {...rest} icon="triangle-alert" title={title} className={cx('ui-view-error', className)} actions={(onRetry || actions) && <>{onRetry && <Button kind="primary" onClick={onRetry}>{retryLabel}</Button>}{actions}</>}>{children}</EmptyView>;
}

const noticeIcon = { accent: 'info', green: 'circle-check', yellow: 'circle-alert', red: 'triangle-alert' } as const;
/** `red` is read out at once, the others when the reader is free. */
export function Notice({ tone = 'accent', icon, title, actions, onClose, closeLabel = 'Close', className, children, ...rest }: Props<'div', { tone?: keyof typeof noticeIcon; icon?: IconLike; title?: ReactNode; actions?: ReactNode; onClose?: () => void; closeLabel?: string }>) {
  return (
    <div role={tone === 'red' ? 'alert' : 'status'} {...rest} className={cx('ui-notice', tone !== 'accent' && `ui-notice-${tone}`, className)}>
      {showIcon(icon ?? noticeIcon[tone])}
      <div className="ui-notice-text">{title && <div className="ui-notice-title">{title}</div>}{children}</div>
      {(actions || onClose) && <div className="ui-notice-actions">{actions}{onClose && <IconButton icon="x" label={closeLabel} onClick={onClose} />}</div>}
    </div>
  );
}
export const KeyValueList = ({ items, className, ...rest }: Props<'dl', { items: { name: ReactNode; value: ReactNode }[] }>) => <dl {...rest} className={cx('ui-keyvalue', className)}>{items.map((it, i) => <div key={i}><dt>{it.name}</dt><dd>{it.value}</dd></div>)}</dl>;
