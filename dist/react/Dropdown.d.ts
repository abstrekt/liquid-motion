import { type ReactNode } from 'react';
import type { Option } from './Fields.tsx';
import { type Props } from './shared.ts';
export type DropdownOption = Option & {
    hint?: string; /** A cover, a logo, an avatar. The name says the same, so it needs no text of its own. */
    picture?: ReactNode;
};
/** Every word typed must be in the name or the hint. */
export declare function filterOptions<O extends DropdownOption>(options: O[], text: string): O[];
/** Where a key moves the marked row: past the ones that are off, stopping at the ends as a select does. null: not a key that moves. */
export declare function stepTo(options: {
    disabled?: boolean;
}[], at: number, key: string): number | null;
/** The row that typed letters mean. The same letter again goes on to the next name that starts with it. */
export declare function typeTo(options: DropdownOption[], typed: string, at: number): number;
/** A select whose rows have a picture and a hint. With more than `searchFrom` options it gets a search box. For plain words, Select is lighter. */
export declare function Dropdown({ options, value, defaultValue, onValue, placeholder, wide, name, searchFrom, searchLabel, noMatch, side, className, ...rest }: Props<'button', {
    options: DropdownOption[];
    value?: string;
    defaultValue?: string;
    onValue?: (value: string) => void;
    placeholder?: string;
    wide?: boolean; /** Sends the value with a form. */
    name?: string;
    searchFrom?: number;
    searchLabel?: string;
    noMatch?: string;
    side?: 'end';
}>): import("react").JSX.Element;
