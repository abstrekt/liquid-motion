import type { ChangeEvent } from 'react';
import { type Props } from './shared.ts';
export type OnValue = {
    onValue?: (value: string) => void;
};
export declare const changed: <E extends HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(onChange: ((e: ChangeEvent<E>) => void) | undefined, onValue: ((value: string) => void) | undefined) => (e: ChangeEvent<E>) => void;
export declare function TextBox({ className, onChange, onValue, ...rest }: Props<'input', OnValue>): import("react").JSX.Element;
/** Grows with its text where the browser can do that. */
export declare function TextArea({ className, onChange, onValue, ...rest }: Props<'textarea', OnValue>): import("react").JSX.Element;
