import { type Dials } from './gel.ts';
import { type Skin } from './skin.ts';
/** One key: where, how long ago in seconds, and whether it added (1) or took away (-1). */
type Key = {
    x: number;
    y: number;
    age: number;
    way: number;
};
type Typed = {
    name: TypingName;
    host: HTMLElement;
    before: string[][];
    w: number;
    h: number;
    dials: Dials;
    keys: Key[];
    at: number;
    owed: number;
    skin: Skin;
    /** For what follows the cursor: where it is, how fast it goes, how far its back is behind, and how much of it is there. */
    x: number;
    y: number;
    speed: number;
    tail: number;
    there: number;
};
export declare const ways: {
    /** The edge swells above and below the cursor, and the wave runs along it to both ends. */
    swell: {
        lasts: number;
        step(t: Typed): void;
        draw({ host, skin, w, h }: Typed): boolean;
    };
    /** A soft ring runs out from the cursor behind the words; taking a letter away draws one in. */
    ripple: {
        lasts: number;
        step: () => void;
        draw(t: Typed): boolean;
    };
    /** A soft pool of the accent colour glides along under the cursor, longer the faster you type, and dries up in a pause. */
    follow: {
        lasts: number;
        step(t: Typed): void;
        draw(t: Typed): boolean;
    };
};
export type TypingName = keyof typeof ways;
/** Answers what was just typed into `target`, or taken out of it. */
export declare function type(e: Event): void;
/** Takes all of it away. */
export declare function still(): void;
export {};
