import { type ReactNode } from 'react';
import { type Props } from './shared.ts';
import type { Option } from './Fields.tsx';
type Group<Value> = {
    options: Option[];
    value?: Value;
    defaultValue?: Value;
    onValue?: (value: Value) => void;
    disabled?: boolean; /** Needed when it isn't in a form row. */
    'aria-label'?: string; /** Sends the value with a form. */
    name?: string;
};
type GroupProps<Value> = Props<'div', Group<Value>>;
/** One of a few, all in view. The arrow keys move the pick. */
export declare const Choices: ({ className, ...rest }: GroupProps<string>) => import("react").JSX.Element;
/** The same, joined. For two to five short words. */
export declare const Segmented: ({ className, ...rest }: GroupProps<string>) => import("react").JSX.Element;
/** Any number of a few. */
export declare function MultiChoices({ options, value, defaultValue, onValue, disabled, name, className, ...rest }: GroupProps<string[]>): import("react").JSX.Element;
type CheckProps = Props<'input', {
    label: ReactNode;
    hint?: ReactNode;
    onValue?: (on: boolean) => void;
}>;
/** `partly` is the third state, for "some of these". */
export declare function Checkbox({ ref: given, className, partly, ...rest }: CheckProps & {
    partly?: boolean;
}): import("react").JSX.Element;
/** For something that takes effect at once. In a form that is sent, use a Checkbox. */
export declare const Switch: ({ className, ...rest }: CheckProps) => import("react").JSX.Element;
/** One of a few, one under the other, with room for a hint each. */
export declare function RadioGroup({ options, className, ...rest }: GroupProps<string> & {
    options: (Option & {
        hint?: ReactNode;
    })[];
}): import("react").JSX.Element;
export {};
