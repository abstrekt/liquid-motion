/** Lets a panel that has just opened come in. One that gets its content a moment later, or grows on its way, goes on from where it was in its new size. */
export declare function arrive(el: HTMLElement): void;
/** How long a panel that has just been closed takes to leave, in milliseconds. 0: it is gone already. */
export declare const leaves: (el: HTMLElement | null) => number;
/** Lets a panel that is being closed go back the way it came, bent the other way. It is closed at once for the keyboard and the pointer; only its picture stays, by the `display` transition in 60-motion.css. */
export declare function leave(el: HTMLElement): void;
/** The first ten rows of a list that has just come, one after another. */
export declare function arriveRows(list: Element): void;
/** Whatever has just been added or opened. */
export declare function opened(records: MutationRecord[]): void;
/** A popover tells just before it opens or closes. Opened, it is there right after, and always before the next picture. */
export declare function opening(e: Event): void;
