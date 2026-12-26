'use client';
import { useEffect, useId, useLayoutEffect, useRef, type FormEvent, type MouseEvent, type PointerEvent, type ReactNode, type Ref } from 'react';
import { useKept } from './kept.ts';
import { useBothRefs } from './refs.ts';
import { cx, type Props } from './shared.ts';

type Open = {
  open: boolean;
  /** Called when the reader closes it: Escape, or a press outside when `closeOutside` is set. Set `open` to false here. */
  onClose: () => void;
};
/** Opens and closes a <dialog> with `open`, and keeps `inside` until it has left. The browser keeps the focus inside, and gives it back afterwards. */
export function useDialog({ open, onClose, closeOutside, inside, onPointerDown, onClick }: Open & { closeOutside?: boolean; inside: ReactNode } & Pick<Props<'dialog'>, 'onPointerDown' | 'onClick'>, given?: Ref<HTMLDialogElement>) {
  const ref = useRef<HTMLDialogElement>(null), both = useBothRefs(ref, given), down = useRef(false);
  useEffect(() => {
    const dialog = ref.current!;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  // Taken off the page while it is open, it must also give the focus back. A plain effect would be too late: the element is gone by then.
  useLayoutEffect(() => { const dialog = ref.current!; return () => dialog.close(); }, []);
  return {
    ref: both, children: useKept(open, inside, ref),
    // Only a press that starts and ends outside closes it. Whoever slides back in, or drags a selection out, meant something else.
    onPointerDown: (e: PointerEvent<HTMLDialogElement>) => { onPointerDown?.(e); down.current = pressedOutside(e); },
    onClick: (e: MouseEvent<HTMLDialogElement>) => { onClick?.(e); const was = down.current; down.current = false; if (closeOutside && was && pressedOutside(e)) onClose(); },
    onCancel: (e: { preventDefault: () => void; target: unknown; currentTarget: unknown }) => { if (e.target !== e.currentTarget) return; e.preventDefault(); onClose(); },
  };
}
function pressedOutside(e: { target: EventTarget; currentTarget: HTMLElement; clientX: number; clientY: number }) {
  if (e.target !== e.currentTarget) return false;
  const box = e.currentTarget.getBoundingClientRect();
  return e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom;
}

/** A question over the page. With `onSubmit` it is a form, so Enter sends it. */
export function Dialog({ ref, open, onClose, closeOutside, title, actions, wide, onSubmit, className, children, ...rest }: Props<'dialog', Open & { title: ReactNode; actions?: ReactNode; wide?: boolean; closeOutside?: boolean; onSubmit?: (e: FormEvent<HTMLFormElement>) => void }>) {
  const id = useId();
  const inside = (
    <>
      <h2 className="ui-dialog-title" id={id}>{title}</h2>
      {children && <div className="ui-dialog-body">{children}</div>}
      {actions && <div className="ui-dialog-actions">{actions}</div>}
    </>
  );
  const dialog = useDialog({ ...rest, open, onClose, closeOutside, inside: onSubmit ? <form onSubmit={(e) => { e.preventDefault(); onSubmit(e); }}>{inside}</form> : inside }, ref);
  return <dialog aria-labelledby={id} {...rest} {...dialog} className={cx('ui-dialog', wide && 'ui-dialog-wide', className)} />;
}
