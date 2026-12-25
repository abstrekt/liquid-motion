import { type ReactNode } from 'react';
import { type Props } from './shared.ts';
/** A form row. The control inside it gets the label, the hint and the mistake by itself. */
export declare function Field({ label, hint, error, optional, required, className, children, ...rest }: Props<'div', {
    label: ReactNode;
    hint?: ReactNode;
    error?: ReactNode;
    optional?: boolean;
    required?: boolean;
}>): import("react").JSX.Element;
/** The names and ids a control takes from the row it sits in. Its own props win. */
export declare function useRow(own: {
    id?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: ComponentInvalid;
    required?: boolean;
}): {
    id: string | undefined;
    'aria-describedby': string | undefined;
    'aria-invalid': "false" | "grammar" | "spelling" | "true" | boolean | undefined;
    required: boolean | undefined;
};
type ComponentInvalid = Props<'input'>['aria-invalid'];
/** For a control made of several parts, which a <label> can't point at. */
export declare const useRowLabel: () => string | undefined;
export {};
