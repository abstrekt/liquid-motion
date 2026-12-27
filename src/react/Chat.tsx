'use client';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon, showIcon, type IconLike } from './Icon.tsx';
import { IconButton } from './IconButton.tsx';
import { Tabs, type Tab } from './Moving.tsx';
import { useBothRefs } from './refs.ts';
import { cx, type Props } from './shared.ts';

/** Scrolls inside its panel. With more below, its lower edge fades, so what waits there isn't missed. */
export function Scroller({ className, children, ref, onScroll, ...rest }: Props<'div', { 'aria-label': string }>) {
  const box = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null), both = useBothRefs(box, ref), [more, setMore] = useState(false);
  const look = () => { const b = box.current; setMore(!!b && b.scrollHeight - b.scrollTop - b.clientHeight > 8); };
  useEffect(() => { const o = new ResizeObserver(look); o.observe(box.current!); o.observe(inner.current!); return () => o.disconnect(); }, []);
  return <div role="region" tabIndex={0} {...rest} ref={both} onScroll={(e) => { look(); onScroll?.(e); }} className={cx('ui-scroller', more && 'ui-scroller-more', className)}><div ref={inner} className="ui-scroller-inner">{children}</div></div>;
}

export type ChatMessage = { id: string | number; /** written or said by the person using it */ mine?: boolean; text: ReactNode; /** a small line above it */ over?: ReactNode; /** what stands under it: buttons, a card */ under?: ReactNode; /** still being written or said */ soft?: boolean };
/** What was said, the newest in view. Only this part scrolls: the page never moves. `waiting` is how the answer stands while there is none. */
export function Messages({ messages, mineLabel, theirsLabel, empty, waiting, children, ...rest }: Omit<Props<typeof Scroller, { messages: ChatMessage[]; /** who speaks, read out before each message */ mineLabel: string; theirsLabel: string; /** stands there before the first message */ empty?: ReactNode; waiting?: ReactNode; children?: ReactNode }>, 'ref'>) {
  const box = useRef<HTMLDivElement>(null), stays = useRef(true), last = messages.at(-1), waits = !!waiting;
  // A new message, the person's own or one to come, brings the end into view. A new answer taller than the box starts at its top.
  useEffect(() => {
    const b = box.current, m = b && [...b.querySelectorAll<HTMLElement>('.ui-message')].at(-1);
    if (b && m) b.scrollTop = last?.mine || waits ? b.scrollHeight : b.scrollTop + m.getBoundingClientRect().top - b.getBoundingClientRect().top;
    stays.current = true;
  }, [last?.id, waits]);
  // While one is being written the end stays in view, unless the reader scrolled up.
  useEffect(() => { const b = box.current; if (b && last?.soft && stays.current) b.scrollTop = b.scrollHeight; }, [last?.text, last?.soft]);
  return (
    <Scroller {...rest} ref={box} onScroll={() => { const b = box.current!; stays.current = b.scrollHeight - b.scrollTop - b.clientHeight < 40; }}>
      {messages.length > 0 && <div className="ui-messages" role="log">
        {messages.map((m) => (
          <div key={m.id} className={cx('ui-message', m.mine && 'ui-message-mine')} aria-busy={m.soft || undefined}>
            {m.over && <span className="ui-message-over">{m.over}</span>}
            <div className="ui-message-text"><span className="ui-hidden">{m.mine ? mineLabel : theirsLabel}: </span>{m.text}</div>
            {m.under}
          </div>
        ))}
      </div>}
      {!messages.length && !waiting && empty}
      {waiting && <div role="status">{waiting}</div>}
      {children}
    </Scroller>
  );
}

export type Suggestion = { value: string; label: ReactNode; icon?: IconLike; /** a small line under it: what it costs, or why it is off */ note?: ReactNode; disabled?: boolean };
/** Things the person may want next, ready to press. */
export function Suggestions({ items, onPick, disabled, className, ...rest }: Props<'div', { items: Suggestion[]; onPick: (value: string) => void; disabled?: boolean; 'aria-label': string }>) {
  if (!items.length) return null;
  return <div role="group" {...rest} className={cx('ui-suggestions', className)}>{items.map((s) => <button key={s.value} type="button" className="ui-suggestion" disabled={disabled || s.disabled} onClick={() => onPick(s.value)}>{s.icon && showIcon(s.icon, 'small')}<span>{s.label}{s.note && <> <small>{s.note}</small></>}</span></button>)}</div>;
}

export type MessageBoxProps = Omit<Props<'textarea', {
  value: string; onValue: (value: string) => void; onSend: () => void; 'aria-label': string; sendLabel: string;
  /** Shown once something is typed: what sending does or costs. */
  foot?: ReactNode;
  /** What goes along with the message. A press leaves it out. */
  about?: { text: ReactNode; removeLabel: string; onRemove: () => void };
  /** Buttons before Send, like a microphone. */
  tools?: ReactNode;
  busy?: boolean; error?: ReactNode;
}>, 'defaultValue'>;
/** The box a message is typed in: one line at rest. Enter sends, Shift and Enter makes a new line. */
export function MessageBox({ value, onValue, onSend, sendLabel, foot, about, tools, busy, error, disabled, className, ref, onKeyDown, onChange, ...rest }: MessageBoxProps) {
  const area = useRef<HTMLTextAreaElement>(null), both = useBothRefs(area, ref), ready = !disabled && !busy && !!value.trim(), send = () => { if (ready) onSend(); };
  const key = (e: KeyboardEvent<HTMLTextAreaElement>) => { onKeyDown?.(e); if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && !e.defaultPrevented) { e.preventDefault(); send(); } };
  return (
    <form className={cx('ui-message-form', className)} onSubmit={(e) => { e.preventDefault(); send(); }}>
      <div className={cx('ui-message-box', !!value && 'ui-message-box-on')}>
        <textarea rows={1} {...rest} ref={both} value={value} disabled={disabled} onChange={(e) => { onChange?.(e); onValue(e.currentTarget.value); }} onKeyDown={key} />
        {value && (about || foot) && <div className="ui-message-foot">{about && <button type="button" className="ui-message-about" aria-label={about.removeLabel} onClick={() => { about.onRemove(); area.current?.focus(); }}>{about.text}<Icon name="x" size="small" /></button>}{foot && <span>{foot}</span>}</div>}
        <div className="ui-message-tools">{tools}<IconButton kind="primary" icon="arrow-up" type="submit" label={sendLabel} busy={busy} disabled={!ready && !busy} /></div>
      </div>
      {error && <p className="ui-error" role="alert"><Icon name="circle-alert" size="small" /><span>{error}</span></p>}
    </form>
  );
}

/** Tabs in a panel that is as tall as its place, with something at its foot that stays whichever is open. `whole`: drawn as it is; everything else scrolls inside. */
export function TabPanel({ tabs, foot, className, 'aria-label': label, value, onValue, ...rest }: Props<'section', { tabs: (Tab & { label: string; whole?: boolean })[]; value?: string; onValue?: (value: string) => void; foot?: ReactNode; 'aria-label': string }>) {
  return (
    <section {...rest} aria-label={label} className={cx('ui-card', 'ui-tab-card', className)}>
      <Tabs aria-label={label} value={value} onValue={onValue} tabs={tabs.map(({ whole, content, ...t }) => ({ ...t, content: whole ? content : <Scroller key={t.value} aria-label={t.label}>{content}</Scroller> }))} />
      {foot && <div className="ui-tab-card-foot">{foot}</div>}
    </section>
  );
}
