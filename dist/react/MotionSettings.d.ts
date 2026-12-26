import { type Moves } from './moves.ts';
/** The choice of a motion, for an app's own settings page, beside the choice of a theme. One pick changes the press, the typing, the loading shapes and how thick it all is; each can be changed on its own under "Fine-tune". By itself it sets the page and keeps the choice in this browser; with `value` and `onValue` you do both. */
export declare function MotionSettings({ value, onValue }: {
    value?: Partial<Moves>;
    onValue?: (value: Moves) => void;
}): import("react").JSX.Element;
