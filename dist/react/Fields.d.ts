import { type ReactNode } from 'react';
import { type Props } from './shared.ts';
import { type OnValue } from './TextBox.tsx';
/** Escape or the cross empties it. */
export declare function Search({ ref: given, label, clearLabel, className, onChange, onValue, onKeyDown, ...rest }: Props<'input', OnValue & {
    label?: string;
    clearLabel?: string;
}>): import("react").JSX.Element;
export declare function NumberBox({ ref: given, className, onChange, onValue, lessLabel, moreLabel, ...rest }: Props<'input', {
    onValue?: (value: number | null) => void;
    lessLabel?: string;
    moreLabel?: string;
}>): import("react").JSX.Element;
/** The browser's own date box. The value is always 'YYYY-MM-DD'; what it shows follows the reader's language. */
export declare function DateBox({ className, onChange, onValue, ...rest }: Props<'input', OnValue & {
    type?: 'date' | 'time' | 'datetime-local' | 'month';
}>): import("react").JSX.Element;
export type Option = {
    value: string;
    label: string;
    disabled?: boolean;
};
/** The browser's own select. In a form row it is as wide as the row. Use `options`, or write <option>s inside. */
export declare function Select({ options, placeholder, wide, className, onChange, onValue, children, ...rest }: Props<'select', OnValue & {
    options?: Option[]; /** Shown until something is picked. */
    placeholder?: string;
    wide?: boolean;
}>): import("react").JSX.Element;
/** `valueText` turns the number into what is shown beside the slider and read out, such as "40%". */
export declare function Slider({ value, defaultValue, min, max, valueText, className, style, onChange, onValue, ...rest }: Props<'input', {
    value?: number;
    defaultValue?: number;
    min?: number;
    max?: number;
    onValue?: (value: number) => void;
    valueText?: (value: number) => string;
}>): import("react").JSX.Element;
/** Files can be dropped on it or picked. It shows the names, and gives the files to `onFiles`. */
export declare function FileDrop({ title, hint, className, onFiles, onChange, ...rest }: Props<'input', {
    title?: ReactNode;
    hint?: ReactNode;
    onFiles?: (files: File[]) => void;
}>): import("react").JSX.Element;
