'use client';
import { cloneElement, createContext, use, useCallback, useEffect, useId, useRef, useState, type CSSProperties, type FocusEvent, type FormEvent, type KeyboardEvent, type PointerEvent, type ReactElement, type ReactNode, type Ref } from 'react';
import { pressedOutside, useDialog } from './Dialog.tsx';
import { Icon, showIcon, type IconLike } from './Icon.tsx';
import { IconButton } from './IconButton.tsx';
import { useBothRefs } from './refs.ts';
import { cx, type Props } from './shared.ts';

/** A panel at the right edge, for details or a long form. A press outside closes it unless `closeOutside` is false. */
export function SideSheet({ ref, open, onClose, closeOutside = true, title, actions, onSubmit, closeLabel = 'Close', className, children, ...rest }: Props<'dialog', { open: boolean; onClose: () => void; closeOutside?: boolean; title: ReactNode; actions?: ReactNode; onSubmit?: (e: FormEvent<HTMLFormElement>) => void; closeLabel?: string }>) {
  const id = useId(), dialog = useDialog({ open, onClose }, ref);
  const inside = <><div className="ui-sheet-head"><h2 className="ui-dialog-title" id={id}>{title}</h2><IconButton icon="x" label={closeLabel} onClick={onClose} /></div><div className="ui-dialog-body">{children}</div>{actions && <div className="ui-dialog-actions">{actions}</div>}</>;
  return <dialog aria-labelledby={id} {...rest} {...dialog} onPointerDown={(e) => { if (closeOutside && pressedOutside(e)) onClose(); }} className={cx('ui-dialog ui-sheet', className)}>{open && (onSubmit ? <form onSubmit={(e) => { e.preventDefault(); onSubmit(e); }}>{inside}</form> : inside)}</dialog>;
}

type Trigger = ReactElement<{ style?: CSSProperties; popoverTarget?: string; 'aria-haspopup'?: 'menu' | 'dialog'; 'aria-expanded'?: boolean; 'aria-describedby'?: string }>;
/** Ties a button to what it opens. The browser opens it, closes it on Escape or a press outside, and gives the focus back. */
function useOpener(trigger: Trigger, kind: 'menu' | 'dialog', given?: Ref<HTMLDivElement>) {
  const id = useId(), ref = useRef<HTMLDivElement>(null), both = useBothRefs(ref, given), [open, setOpen] = useState(false), anchor = `--ui-anchor-${id.replace(/[^\w-]/g, '')}`;
  return {
    id, ref, open, close: () => ref.current?.hidePopover(),
    button: cloneElement(trigger, { popoverTarget: id, 'aria-haspopup': kind, 'aria-expanded': open, style: { ...trigger.props.style, anchorName: anchor } }),
    panel: { ref: both, id, popover: 'auto' as const, style: { positionAnchor: anchor }, onToggle: (e: { newState: string; target: unknown; currentTarget: unknown }) => { if (e.target === e.currentTarget) setOpen(e.newState === 'open'); } },
  };
}

export type MenuItem = { label: ReactNode; icon?: IconLike; onPick?: () => void; href?: string; danger?: boolean; disabled?: boolean } | 'line';
/** `trigger` is the button that opens it. The arrow keys, Home, End and a first letter move between the items. */
export function Menu({ trigger, items, side, 'aria-label': label }: { trigger: Trigger; items: MenuItem[]; side?: 'end'; 'aria-label': string }) {
  const { button, panel, open, close, ref } = useOpener(trigger, 'menu');
  const all = () => [...(ref.current?.querySelectorAll<HTMLElement>('[role=menuitem]:not([aria-disabled=true])') ?? [])];
  useEffect(() => { if (open) all()[0]?.focus(); }, [open]);
  const key = (e: KeyboardEvent) => {
    const list = all(), at = list.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: list[(at + 1) % list.length], ArrowUp: list.at(at - 1), Home: list[0], End: list.at(-1) }[e.key]
      ?? (/^\S$/.test(e.key) && !e.metaKey && !e.ctrlKey ? [...list.slice(at + 1), ...list].find((el) => el.textContent?.toLowerCase().startsWith(e.key.toLowerCase())) : undefined);
    if (to) { e.preventDefault(); to.focus(); } else if (e.key === 'Tab') close();
  };
  return (
    <>
      {button}
      <div {...panel} role="menu" aria-label={label} data-side={side} className="ui-menu" onKeyDown={key}>
        {items.map((it, i) => {
          if (it === 'line') return <div key={i} role="separator" className="ui-divider" />;
          const props = { role: 'menuitem', tabIndex: -1, 'aria-disabled': it.disabled || undefined, className: cx('ui-option', it.danger && 'ui-option-danger'), children: <>{showIcon(it.icon)}<span className="ui-option-text">{it.label}</span></> };
          const pick = () => { if (it.disabled) return; close(); it.onPick?.(); };
          return it.href && !it.disabled ? <a key={i} {...props} href={it.href} onClick={pick} /> : <button key={i} type="button" {...props} onClick={pick} />;
        })}
      </div>
    </>
  );
}
/** Anything that opens next to a button. `children` can be a function that gets `close`. */
export function Popover({ ref, trigger, title, side, width, className, style, 'aria-label': label, children, ...rest }: Props<'div', { trigger: Trigger; title?: ReactNode; side?: 'end'; /** 340 pixels unless you say so. It never gets wider than the window. */ width?: number | string; children: ReactNode | ((close: () => void) => ReactNode) }>) {
  const { button, panel, id, open, close } = useOpener(trigger, 'dialog', ref);
  return <>{button}<div {...rest} {...panel} role="dialog" aria-label={label} aria-labelledby={title && !label ? `${id}-title` : undefined} data-side={side} className={cx('ui-popover', className)} style={{ width, ...style, ...panel.style }}>{title && <div className="ui-popover-title" id={`${id}-title`}>{title}</div>}{open && (typeof children === 'function' ? children(close) : children)}</div></>;
}

/** A few words about the one control inside it, shown on hover and keyboard focus. Never the only place for something the reader needs. */
export function Tooltip({ text, delay = 400, children }: { text: ReactNode; delay?: number; children: Trigger }) {
  const id = useId(), ref = useRef<HTMLSpanElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined), anchor = `--ui-anchor-${id.replace(/[^\w-]/g, '')}`;
  const [open, setOpen] = useState(false);
  const turn = useCallback((on: boolean, after = 0) => { clearTimeout(timer.current); timer.current = setTimeout(() => { const el = ref.current; if (el && el.matches(':popover-open') !== on) el.togglePopover(on); setOpen(on); }, after); }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Escape puts it away, and nothing else.
  useEffect(() => { if (!open) return; const key = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); turn(false); } }; document.addEventListener('keydown', key, true); return () => document.removeEventListener('keydown', key, true); }, [open, turn]);
  return (
    <span
      style={{ display: 'contents' }}
      onPointerEnter={(e: PointerEvent) => { if (e.pointerType !== 'touch') turn(true, delay); }} onPointerLeave={() => turn(false, 100)}
      onFocus={(e: FocusEvent) => { if (e.target.matches(':focus-visible')) turn(true); }} onBlur={() => turn(false)} onPointerDown={() => turn(false)}
    >
      {cloneElement(children, { 'aria-describedby': cx(children.props['aria-describedby'], id), style: { ...children.props.style, anchorName: anchor } })}
      <span ref={ref} popover="manual" role="tooltip" id={id} className="ui-tooltip" style={{ positionAnchor: anchor }}>{text}</span>
    </span>
  );
}

export type ToastMessage = { text: ReactNode; icon?: IconLike; action?: { label: string; onPress: () => void }; /** Stays until it is closed. */ stay?: boolean };
type ShowToast = (message: ToastMessage | string) => () => void;
const ToastContext = createContext<ShowToast | null>(null);
/** Gives a function that shows a short message at the bottom right: `toast('Saved')`. What it gives back ends that message early. */
export function useToast() {
  const toast = use(ToastContext);
  if (!toast) throw new Error('useToast needs <Toasts> around the app.');
  return toast;
}
function Toast({ message, onGone, closeLabel }: { message: ToastMessage; onGone: () => void; closeLabel: string }) {
  const [held, setHeld] = useState(false), gone = useRef(onGone);
  gone.current = onGone;
  // Goes by itself after 5 seconds, or 10 when there is something to press, but not while the pointer or the focus is on it.
  useEffect(() => { if (message.stay || held) return; const timer = setTimeout(() => gone.current(), message.action ? 10_000 : 5_000); return () => clearTimeout(timer); }, [message, held]);
  return (
    <div className="ui-toast" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      {showIcon(message.icon)}<span className="ui-toast-text">{message.text}</span>
      {message.action && <button type="button" className="ui-toast-action" onClick={() => { onGone(); message.action!.onPress(); }}>{message.action.label}</button>}
      <button type="button" className="ui-toast-action" aria-label={closeLabel} onClick={onGone}><Icon name="x" /></button>
    </div>
  );
}
/** Put this once around the app. It shows the last three messages. */
export function Toasts({ children, closeLabel = 'Close' }: { children: ReactNode; closeLabel?: string }) {
  const [list, setList] = useState<{ id: number; message: ToastMessage }[]>([]), next = useRef(0), box = useRef<HTMLDivElement>(null);
  const end = useCallback((id: number) => setList((old) => old.filter((t) => t.id !== id)), []);
  const toast = useCallback<ShowToast>((message) => { const id = next.current++; setList((old) => [...old, { id, message: typeof message === 'string' ? { text: message } : message }].slice(-3)); return () => end(id); }, [end]);
  // Shown again for each message, so it also lies on top of a dialog that was opened later.
  const last = list.at(-1)?.id;
  useEffect(() => { const el = box.current!; if (el.matches(':popover-open')) el.hidePopover(); el.showPopover(); }, [last]);
  return <ToastContext value={toast}>{children}<div ref={box} popover="manual" role="status" className="ui-toasts">{list.map(({ id, message }) => <Toast key={id} message={message} closeLabel={closeLabel} onGone={() => end(id)} />)}</div></ToastContext>;
}
