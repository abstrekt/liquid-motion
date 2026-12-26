import { type CSSProperties, type FormEvent, type ReactElement, type ReactNode } from 'react';
import { type IconLike } from './Icon.tsx';
import { type Props } from './shared.ts';
/** A panel at the right edge, for details or a long form. A press outside closes it unless `closeOutside` is false. */
export declare function SideSheet({ ref, open, onClose, closeOutside, title, actions, onSubmit, closeLabel, className, children, ...rest }: Props<'dialog', {
    open: boolean;
    onClose: () => void;
    closeOutside?: boolean;
    title: ReactNode;
    actions?: ReactNode;
    onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
    closeLabel?: string;
}>): import("react").JSX.Element;
type Trigger = ReactElement<{
    style?: CSSProperties;
    popoverTarget?: string;
    'aria-haspopup'?: 'menu' | 'dialog';
    'aria-expanded'?: boolean;
    'aria-describedby'?: string;
}>;
export type MenuItem = {
    label: ReactNode;
    icon?: IconLike;
    onPick?: () => void;
    href?: string;
    danger?: boolean;
    disabled?: boolean;
} | 'line';
/** `trigger` is the button that opens it. The arrow keys, Home, End and a first letter move between the items. */
export declare function Menu({ trigger, items, side, 'aria-label': label }: {
    trigger: Trigger;
    items: MenuItem[];
    side?: 'end';
    'aria-label': string;
}): import("react").JSX.Element;
/** Anything that opens next to a button. `children` can be a function that gets `close`. */
export declare function Popover({ ref, trigger, title, side, width, className, style, 'aria-label': label, children, ...rest }: Props<'div', {
    trigger: Trigger;
    title?: ReactNode;
    side?: 'end'; /** 340 pixels unless you say so. It never gets wider than the window. */
    width?: number | string;
    children: ReactNode | ((close: () => void) => ReactNode);
}>): import("react").JSX.Element;
/** A few words about the one control inside it, shown on hover and keyboard focus. Never the only place for something the reader needs. */
export declare function Tooltip({ text, delay, children }: {
    text: ReactNode;
    delay?: number;
    children: Trigger;
}): import("react").JSX.Element;
export type ToastMessage = {
    text: ReactNode;
    icon?: IconLike;
    action?: {
        label: string;
        onPress: () => void;
    }; /** Stays until it is closed. */
    stay?: boolean;
};
type ShowToast = (message: ToastMessage | string) => () => void;
/** Gives a function that shows a short message at the bottom right: `toast('Saved')`. What it gives back ends that message early. */
export declare function useToast(): ShowToast;
/** Put this once around the app. It shows the last three messages, on top of an open dialog too. */
export declare function Toasts({ children, closeLabel }: {
    children: ReactNode;
    closeLabel?: string;
}): import("react").JSX.Element;
export {};
