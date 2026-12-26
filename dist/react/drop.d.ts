/** Reads one colour ahead of time, because the first one is slow and the first press must not wait for it. */
export declare const warm: () => void;
/** Answers a press on the control `target` is in, at that point of the window, or in its middle when it was pressed from the keyboard. A second press adds to the first. */
export declare function fall(target: Element, point?: {
    x: number;
    y: number;
}): void;
/** A checkbox or radio just answered: it gives like jelly, and with some kinds something runs out from under it into the page. */
export declare function splash(mark: HTMLElement): void;
/** Takes all the liquid away. */
export declare function dry(): void;
