import { type FormEvent, type MouseEvent, type PointerEvent, type ReactNode, type Ref } from 'react';
import { type Props } from './shared.ts';
type Open = {
    open: boolean;
    /** Called when the reader closes it: Escape, or a press outside when `closeOutside` is set. Set `open` to false here. */
    onClose: () => void;
};
/** Opens and closes a <dialog> with `open`, and keeps `inside` until it has left. The browser keeps the focus inside, and gives it back afterwards. */
export declare function useDialog({ open, onClose, closeOutside, inside, onPointerDown, onClick }: Open & {
    closeOutside?: boolean;
    inside: ReactNode;
} & Pick<Props<'dialog'>, 'onPointerDown' | 'onClick'>, given?: Ref<HTMLDialogElement>): {
    ref: (el: HTMLDialogElement | null) => () => void;
    children: ReactNode;
    onPointerDown: (e: PointerEvent<HTMLDialogElement>) => void;
    onClick: (e: MouseEvent<HTMLDialogElement>) => void;
    onCancel: (e: {
        preventDefault: () => void;
        target: unknown;
        currentTarget: unknown;
    }) => void;
};
/** A question over the page. With `onSubmit` it is a form, so Enter sends it. */
export declare function Dialog({ ref, open, onClose, closeOutside, title, actions, wide, onSubmit, className, children, ...rest }: Props<'dialog', Open & {
    title: ReactNode;
    actions?: ReactNode;
    wide?: boolean;
    closeOutside?: boolean;
    onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
}>): import("react").JSX.Element;
export {};
