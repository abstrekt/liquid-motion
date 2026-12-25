import type { ComponentProps, ElementType } from 'react';

/** The element's own props, with a few replaced. */
export type Props<Tag extends ElementType, Own = object> = Omit<ComponentProps<Tag>, keyof Own> & Own;

export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');
