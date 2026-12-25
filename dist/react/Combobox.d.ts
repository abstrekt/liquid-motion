import { type ReactNode } from 'react';
import type { Option } from './Fields.tsx';
import { type Props } from './shared.ts';
type ComboOption = Option & {
    hint?: ReactNode;
};
/** A text box that narrows a long list. The text goes back to the picked one when nothing was picked. */
export declare function Combobox({ options, value, defaultValue, onValue, noMatch, name, className, onKeyDown, onBlur, ...rest }: Props<'input', {
    options: ComboOption[];
    value?: string;
    defaultValue?: string;
    onValue?: (value: string) => void;
    noMatch?: ReactNode;
}>): import("react").JSX.Element;
export {};
