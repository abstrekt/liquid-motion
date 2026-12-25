import { type IconLike } from './Icon.tsx';
import { type Props } from './shared.ts';
export type ButtonLook = {
    /** Use one `primary` button in a group. `danger` is for deleting. */
    kind?: 'primary' | 'secondary' | 'quiet' | 'danger';
    size?: 'small';
    /** As wide as its container. */
    wide?: boolean;
    icon?: IconLike;
};
/** `busy` shows a turning ring and ignores presses, and keeps the focus where it is. */
export declare function Button({ kind, size, wide, icon, busy, className, children, onClick, ...rest }: Props<'button', ButtonLook & {
    busy?: boolean;
}>): import("react").JSX.Element;
/** A link that looks like a button, for going somewhere. */
export declare function ButtonLink({ kind, size, wide, icon, className, children, ...rest }: Props<'a', ButtonLook>): import("react").JSX.Element;
