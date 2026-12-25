import { type ReactNode } from 'react';
import { type IconLike } from './Icon.tsx';
import { type Props } from './shared.ts';
export declare function Card({ title, actions, className, children, ...rest }: Props<'section', {
    title?: ReactNode;
    actions?: ReactNode;
}>): import("react").JSX.Element;
/** A card that is one big link. Put no other link or button inside. */
export declare const CardLink: ({ title, className, children, ...rest }: Props<'a', {
    title?: ReactNode;
}>) => import("react").JSX.Element;
export declare const List: ({ className, ...rest }: Props<'ul'>) => import("react").JSX.Element;
type RowParts = {
    start?: ReactNode;
    title: ReactNode;
    detail?: ReactNode;
    end?: ReactNode;
};
/** One row of a List. With `href` or `onClick` the whole row is a link or a button, so `end` can't hold another. */
export declare function ListRow({ start, title, detail, end, href, onClick, picked, disabled, className }: RowParts & {
    href?: string;
    onClick?: () => void;
    picked?: boolean;
    disabled?: boolean;
    className?: string;
}): import("react").JSX.Element;
export type Tone = 'accent' | 'green' | 'yellow' | 'red' | 'purple';
/** A small label. With `onRemove` it has a cross. */
export declare function Chip({ tone, icon, onRemove, removeLabel, className, children, ...rest }: Props<'span', {
    tone?: Tone;
    icon?: IconLike;
    onRemove?: () => void;
    removeLabel?: string;
}>): import("react").JSX.Element;
/** A picture, or the first letters of the name when there is none or it doesn't load. */
export declare function Avatar({ name, src, size, className, ...rest }: Props<'span', {
    name: string;
    src?: string;
    size?: 'small' | 'large';
}>): import("react").JSX.Element;
/** Leave `value` out when the end isn't known. */
export declare function Progress({ label, value, max, valueText, hideLabel, className, ...rest }: Props<'progress', {
    label: string;
    value?: number;
    valueText?: string;
    hideLabel?: boolean;
}>): import("react").JSX.Element;
/** The shape of what is coming. Put `aria-busy` on the part of the page that is loading. */
export declare const Skeleton: ({ width, height, radius, style, className, ...rest }: Props<'span', {
    width?: number | string;
    height?: number | string;
    radius?: number | string;
}>) => import("react").JSX.Element;
declare const OUTLINES: {
    page: () => import("react").JSX.Element;
    list: () => import("react").JSX.Element[];
    cards: () => import("react").JSX.Element;
    table: () => import("react").JSX.Element[];
    form: () => import("react").JSX.Element;
};
export type OutlineShape = keyof typeof OUTLINES;
export declare const outlineShapes: OutlineShape[];
/** A page that is still loading, in the shape of what will come. `label` is for screen readers. */
export declare function PageOutline({ shape, label, className, ...rest }: Props<'div', {
    shape?: OutlineShape;
    label?: string;
}>): import("react").JSX.Element;
/** A small loop that keeps being drawn. It says nothing to a screen reader: put words beside it, or use `LongWait`. */
export declare const Loop: ({ className, ...rest }: Props<'svg'>) => import("react").JSX.Element;
/** For a wait of more than a few seconds: the loop, what is going on, and anything else to say about it. */
export declare function LongWait({ title, className, children, ...rest }: Props<'div', {
    title: ReactNode;
}>): import("react").JSX.Element;
export declare function EmptyView({ icon, title, actions, className, children, ...rest }: Props<'section', {
    icon?: IconLike;
    title: ReactNode;
    actions?: ReactNode;
}>): import("react").JSX.Element;
export declare function ErrorView({ title, onRetry, retryLabel, actions, className, children, ...rest }: Props<'section', {
    title: ReactNode;
    onRetry?: () => void;
    retryLabel?: string;
    actions?: ReactNode;
}>): import("react").JSX.Element;
declare const noticeIcon: {
    readonly accent: 'info';
    readonly green: 'circle-check';
    readonly yellow: 'circle-alert';
    readonly red: 'triangle-alert';
};
/** `red` is read out at once, the others when the reader is free. */
export declare function Notice({ tone, icon, title, actions, onClose, closeLabel, className, children, ...rest }: Props<'div', {
    tone?: keyof typeof noticeIcon;
    icon?: IconLike;
    title?: ReactNode;
    actions?: ReactNode;
    onClose?: () => void;
    closeLabel?: string;
}>): import("react").JSX.Element;
export declare const KeyValueList: ({ items, className, ...rest }: Props<'dl', {
    items: {
        name: ReactNode;
        value: ReactNode;
    }[];
}>) => import("react").JSX.Element;
export {};
