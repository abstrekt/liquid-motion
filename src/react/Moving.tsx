'use client';
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon, showIcon, Steady, type IconLike } from './Icon.tsx';
import { cx, type Props } from './shared.ts';

/** `slim` is 96 wide, with the icon above its word. */
export const SideMenu = ({ slim, className, ...rest }: Props<'nav', { 'aria-label': string; slim?: boolean }>) => <nav {...rest} className={cx('ui-side-menu', slim && 'ui-side-menu-slim', className)} />;
/** Items at the foot of the menu. */
export const SideEnd = ({ className, ...rest }: Props<'div'>) => <div {...rest} className={cx('ui-side-end', className)} />;
export const SideHeading = ({ className, ...rest }: Props<'div'>) => <div {...rest} className={cx('ui-side-heading', className)} />;
/** With a router's own link, put the class `ui-side-item` on that link instead. */
export function SideItem({ icon, current, count, className, children, ...rest }: Props<'a', { icon?: IconLike; current?: boolean; count?: number }>) {
  return <a {...rest} aria-current={current ? 'page' : undefined} className={cx('ui-side-item', className)}>{showIcon(icon)}<span className="ui-side-label">{children}</span>{count !== undefined && <span className="ui-count">{count > 99 ? '99+' : count}</span>}</a>;
}

export function TopBar({ start, title, end, className, children, ...rest }: Props<'header', { start?: ReactNode; title?: ReactNode; end?: ReactNode }>) {
  return <header {...rest} className={cx('ui-top-bar', className)}>{start}{title && <div className="ui-top-title">{title}</div>}{children && <div className="ui-top-middle">{children}</div>}{end && <div className="ui-top-end">{end}</div>}</header>;
}

export type Tab = { value: string; label: ReactNode; icon?: IconLike; count?: number; disabled?: boolean; content?: ReactNode };
/** Tabs inside a page. The arrow keys, Home and End move between them. For tabs that are pages, use links with the class `ui-tab`. */
export function Tabs({ tabs, value, defaultValue, onValue, className, 'aria-label': label, ...rest }: Props<'div', { tabs: Tab[]; value?: string; defaultValue?: string; onValue?: (value: string) => void; 'aria-label': string }>) {
  const id = useId(), [own, setOwn] = useState(defaultValue ?? tabs.find((t) => !t.disabled)?.value), now = value ?? own, open = tabs.find((t) => t.value === now);
  const pick = (v: string) => { setOwn(v); if (v !== now) onValue?.(v); };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const all = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role=tab]:not(:disabled)')], at = all.indexOf(document.activeElement as HTMLButtonElement);
    const to = { ArrowRight: all[(at + 1) % all.length], ArrowLeft: all.at(at - 1), Home: all[0], End: all.at(-1) }[e.key];
    if (to) { e.preventDefault(); to.focus(); to.click(); }
  };
  return (
    <div {...rest} className={className}>
      <div className="ui-tabs" role="tablist" aria-label={label} onKeyDown={key}>
        {tabs.map((t) => <button key={t.value} type="button" role="tab" id={`${id}-${t.value}`} aria-selected={t.value === now} aria-controls={t.value === now && t.content !== undefined ? `${id}-panel` : undefined} tabIndex={t.value === now ? 0 : -1} disabled={t.disabled} className="ui-tab" onClick={() => pick(t.value)}>{showIcon(t.icon)}{typeof t.label === 'string' ? <Steady text={t.label} /> : t.label}{t.count !== undefined && <span className="ui-count">{t.count}</span>}</button>)}
      </div>
      {open?.content !== undefined && <div className="ui-tab-panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${now}`} tabIndex={0}>{open.content}</div>}
    </div>
  );
}

export type Step = { label: ReactNode; href?: string; state?: 'done' | 'now' | 'again' | 'wrong' };
/**
 * `current` is how far the work is: without a `state` of its own, a step is done before it and still to come after it.
 * `open` is the step the reader looks at, when that can be another one.
 */
export function Steps({ steps, current, open, words, className, ...rest }: Omit<Props<'ol'>, 'children'> & { steps: Step[]; current?: number; open?: number; words?: { done?: string; again?: string; wrong?: string } }) {
  const say = { done: 'Done', again: 'Do again', wrong: 'Needs attention', ...words };
  return (
    <ol {...rest} className={cx('ui-steps', className)}>
      {steps.map((s, i) => {
        const state = s.state ?? (current === undefined || i > current ? undefined : i === current ? 'now' : 'done');
        const said = state && state !== 'now' ? <span className="ui-hidden">, {say[state]}</span> : null;
        return <li key={i} className="ui-step" data-state={state} data-open={open === undefined ? undefined : i === open} aria-current={i === (open ?? current) ? 'step' : undefined}>{s.href ? <a href={s.href}>{s.label}{said}</a> : <span>{s.label}{said}</span>}</li>;
      })}
    </ol>
  );
}

/** Which page numbers to show: the ends, and one on either side of the open page. null is a gap. */
export function pageNumbers(page: number, pages: number): (number | null)[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const from = Math.max(2, Math.min(page - 1, pages - 4)), to = Math.min(pages - 1, Math.max(page + 1, 5));
  return [1, ...(from > 2 ? [null] : []), ...Array.from({ length: to - from + 1 }, (_, i) => from + i), ...(to < pages - 1 ? [null] : []), pages];
}
export function Pagination({ page, pages, onPage, words = { back: 'Previous page', next: 'Next page', page: 'Page' }, className, ...rest }: Props<'nav', { page: number; pages: number; onPage: (page: number) => void; words?: { back: string; next: string; page: string } }>) {
  return (
    <nav aria-label="Pages" {...rest} className={className}>
      <ul className="ui-pages">
        <li><button type="button" className="ui-page" aria-label={words.back} aria-disabled={page <= 1 || undefined} onClick={() => { if (page > 1) onPage(page - 1); }}><Icon name="chevron-left" /></button></li>
        {pageNumbers(page, pages).map((n, i) => <li key={n ?? `gap-${i}`}>{n === null ? <span className="ui-page-gap" aria-hidden style={{ display: 'block' }}>…</span> : <button type="button" className="ui-page" aria-label={`${words.page} ${n}`} aria-current={n === page ? 'page' : undefined} onClick={() => { if (n !== page) onPage(n); }}>{n}</button>}</li>)}
        <li><button type="button" className="ui-page" aria-label={words.next} aria-disabled={page >= pages || undefined} onClick={() => { if (page < pages) onPage(page + 1); }}><Icon name="chevron-right" /></button></li>
      </ul>
    </nav>
  );
}

/** The last one is the open page, so it isn't a link. */
export function Breadcrumbs({ items, className, ...rest }: Props<'nav', { items: { label: ReactNode; href?: string }[] }>) {
  return <nav aria-label="Breadcrumbs" {...rest} className={className}><ol className="ui-crumbs">{items.map((it, i) => <li key={i}>{i === items.length - 1 ? <span aria-current="page">{it.label}</span> : <a href={it.href}>{it.label}</a>}</li>)}</ol></nav>;
}
