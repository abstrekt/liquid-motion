import { bent } from './glides.ts';
/** Where the body rests, in pixels inside its control: the middle along the way, its length, its thickness and its corners. */
export type Rest = {
    x: number;
    w: number;
    h: number;
    round: number;
};
/** How a control holds a body: where it rests now, where the element drawing it sits, whether a finger
 * is on it, and whether it then follows that finger, as a slider's ball does. One that follows also says where it is drawn, in `--ui-gel-at`. */
export type Holder = {
    rest: () => Rest;
    origin: () => number;
    held?: () => boolean;
    follows?: boolean;
    /** What it is painted with, for a kind that shows something in its fill. */ color?: string;
    /** How strongly its character bends it, against the usual. A small round body would soon lose its shape. */ gives?: number;
    /** Has a character (glides.ts): it goes a little past its place and comes back. Gives how far it may go, left and right, in the same pixels as `rest`. */ room?: () => [number, number];
};
/**
 * The dials, read from the control itself, so a page, a part of it or one control can have its own.
 * `--ui-liquid`: how much things give, 0 (not at all) to 2. `--ui-viscosity`: how thick the liquid is, .25 (water: quick, and it wobbles) to 4 (honey: slow, and it doesn't).
 * `--ui-speed`: how fast all of it goes, .25 to 3, without getting any thicker or thinner.
 */
export type Dials = {
    liquid: number;
    viscosity: number;
    pace: number;
};
export declare function dials(el: Element): Dials;
/** How many times longer a far way takes than one to the next place, `size` being about one place. Hardly any: a longer way is a faster one, so near and far are over in one and the same beat. */
export declare const farther: (way: number, size: number) => number;
/**
 * The outline, always one closed curve that never turns inwards: two ends and two straight sides. `drawn` is how far the back
 * is behind the front, in pixels, below zero when the front is on the left. With no `drawn` and no `squash` it is the resting box.
 */
export declare function gelPath(middle: number, centre: number, { w, h, round }: Omit<Rest, 'x'>, drawn?: number, squash?: number, bend?: (box: {
    x: number;
    y: number;
    w: number;
    h: number;
}) => ReturnType<typeof bent>): string;
/** Sets a control's body moving from where it was (`from`, its middle) to where it rests now. One already moving carries on from there. */
export declare function pour(el: HTMLElement, holder: Holder, from?: number): void;
/** Puts every body where it rests. */
export declare function settle(): void;
