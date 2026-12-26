/** Keeps `el` inside the dialog on top, or in `spot` when none is open. Under an open dialog nothing can be pressed or
 *  reached by keyboard, so what must stay usable, such as a toast, has to live inside it. Returns `place`, which puts it right at
 *  once, and `stop`. */
export declare function onTop(el: HTMLElement, spot: HTMLElement): {
    place: () => void;
    stop: () => void;
};
