import type { ReactNode } from 'react';
import { type IconName } from './icons.generated.ts';
import { type Props } from './shared.ts';
export type { IconName };
/** An icon's name, or an element of your own (another icon library, a picture). */
export type IconLike = IconName | Exclude<ReactNode, string>;
/**
 * Hidden from screen readers unless it has a `label`. For an icon the package doesn't draw, give the whole `<svg>…</svg>`
 * as `svg` (a 24 by 24 line drawing) and any `name`: it then looks and moves like the others. Only give drawings you trust.
 */
export declare function Icon({ name, svg, size, label, className, ...rest }: Props<'svg', ({
    name: IconName;
    svg?: undefined;
} | {
    name: string;
    svg: string;
}) & {
    size?: 'small' | 'large';
    label?: string;
}>): import("react").JSX.Element;
export declare const showIcon: (icon: IconLike | undefined, size?: 'small' | 'large') => number | bigint | boolean | import("react").JSX.Element | Iterable<ReactNode> | Promise<string | number | bigint | boolean | Iterable<ReactNode> | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | import("react").ReactPortal | null | undefined> | null | undefined;
/** A word that turns bold when picked, with room kept for it. */
export declare const Steady: ({ text }: {
    text: string;
}) => import("react").JSX.Element;
