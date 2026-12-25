import { type ReactNode } from 'react';
import { type IconLike } from './Icon.tsx';
import { type Props } from './shared.ts';
/** `slim` is 96 wide, with the icon above its word. */
export declare const SideMenu: ({ slim, className, ...rest }: Props<'nav', {
    'aria-label': string;
    slim?: boolean;
}>) => import("react").JSX.Element;
/** Items at the foot of the menu. */
export declare const SideEnd: ({ className, ...rest }: Props<'div'>) => import("react").JSX.Element;
export declare const SideHeading: ({ className, ...rest }: Props<'div'>) => import("react").JSX.Element;
/** With a router's own link, put the class `ui-side-item` on that link instead. */
export declare function SideItem({ icon, current, count, className, children, ...rest }: Props<'a', {
    icon?: IconLike;
    current?: boolean;
    count?: number;
}>): import("react").JSX.Element;
export declare function TopBar({ start, title, end, className, children, ...rest }: Props<'header', {
    start?: ReactNode;
    title?: ReactNode;
    end?: ReactNode;
}>): import("react").JSX.Element;
export type Tab = {
    value: string;
    label: ReactNode;
    icon?: IconLike;
    count?: number;
    disabled?: boolean;
    content?: ReactNode;
};
/** Tabs inside a page. The arrow keys, Home and End move between them. For tabs that are pages, use links with the class `ui-tab`. */
export declare function Tabs({ tabs, value, defaultValue, onValue, className, 'aria-label': label, ...rest }: Props<'div', {
    tabs: Tab[];
    value?: string;
    defaultValue?: string;
    onValue?: (value: string) => void;
    'aria-label': string;
}>): import("react").JSX.Element;
export type Step = {
    label: ReactNode;
    href?: string;
    state?: 'done' | 'now' | 'again' | 'wrong';
};
/**
 * `current` is how far the work is: without a `state` of its own, a step is done before it and still to come after it.
 * `open` is the step the reader looks at, when that can be another one.
 */
export declare function Steps({ steps, current, open, words, className, ...rest }: Omit<Props<'ol'>, 'children'> & {
    steps: Step[];
    current?: number;
    open?: number;
    words?: {
        done?: string;
        again?: string;
        wrong?: string;
    };
}): import("react").JSX.Element;
/** Which page numbers to show: the ends, and one on either side of the open page. null is a gap. */
export declare function pageNumbers(page: number, pages: number): (number | null)[];
export declare function Pagination({ page, pages, onPage, words, className, ...rest }: Props<'nav', {
    page: number;
    pages: number;
    onPage: (page: number) => void;
    words?: {
        back: string;
        next: string;
        page: string;
    };
}>): import("react").JSX.Element;
/** The last one is the open page, so it isn't a link. */
export declare function Breadcrumbs({ items, className, ...rest }: Props<'nav', {
    items: {
        label: ReactNode;
        href?: string;
    }[];
}>): import("react").JSX.Element;
