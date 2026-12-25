import { type RefObject } from 'react';
/** Put this once in the app to turn movement on: icons that play when their control is reached, markers that slide, panels that grow open. */
export declare function Motion(): null;
/** The text of a number on its way up: `share` 0 to 1 of "1,204" or "92%". */
export declare function countText(text: string, share: number): string;
/** Counts up once, when it first shows. The page holds the final number from the start, and so does a screen reader. */
export declare function CountUp({ children: text }: {
    children: string;
}): import("react").JSX.Element;
/** Rows marked data-glide="<id>" inside `ref` glide to their new places when `change` changes, for example after sorting. New ones fade in. */
export declare function useGlide(ref: RefObject<HTMLElement | null>, change: string): void;
