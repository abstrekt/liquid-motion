import type { ComponentProps, ElementType } from 'react';
/** The element's own props, with a few replaced. */
export type Props<Tag extends ElementType, Own = object> = Omit<ComponentProps<Tag>, keyof Own> & Own;
export declare const cx: (...names: (string | false | null | undefined)[]) => string;
