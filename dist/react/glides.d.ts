import { type Dials } from './gel.ts';
import { type KindName } from './kinds.ts';
/** How a press on `el` is answered, and how what glides in it moves. A name nobody knows means the usual one. */
export declare function chosen(el: Element): KindName | undefined;
/** What a body on its way feels. `go`: how hard it is being drawn out, 0 to 1. `sway` follows that on a spring of its own, so it can swing past. `since`: seconds since it arrived, below 0 before that. */
export type Feel = {
    go: number;
    sway: number;
    swaySpeed: number;
    since: number;
};
export declare const calm: () => Feel;
/** One spot of the outline: `u` along the way it goes and `v` across, both -1 to 1 from the middle (the front is `u` = 1), and half its length and thickness in pixels. `wide`: see `isWide`. */
type Spot = {
    u: number;
    v: number;
    long: number;
    thick: number;
    wide: boolean;
};
export type Glide = {
    /** How damped the pill of a segmented choice arrives at the usual viscosity: 1 stops dead, less goes past and comes back. */
    swing: number;
    /** The spring `sway` is on: how quick (per second) and how damped. */
    sway: [number, number];
    /** How long a tail it draws, against the usual one. */
    tail?: number;
    /** The same for a body wider than it is long, which stretches instead. */
    stretch?: number;
    /** How much a body wider than it is long narrows behind, against the usual. A drop's tail across it would have corners. */
    taper?: number;
    /** Seconds it goes on moving after it arrived. */
    after: number;
    /** How far a spot of the outline moves, in pixels, along and across. `size` is what the body has to give. */
    bend?: (spot: Spot, feel: Feel, size: number) => [number, number];
    /** What the fill shows once it arrived, laid over its own `color`: a border image, whose middle is the middle of the body. */
    fill?: (color: string, feel: Feel, reach: number, liquid: number) => string;
};
export declare const plain: (color: string) => string;
export declare const glides: Record<KindName | 'none', Glide>;
/** Lets a body feel `seconds` more of its way. */
export declare function live(feel: Feel, go: number, arrived: boolean, [quick, damped]: [number, number], seconds: number, { pace }: Dials): void;
type Point = readonly [number, number];
/** An outline as straight lines (one point each) and curves (three). */
export type Line = {
    from: Point;
    to: (readonly Point[])[];
};
/** Writes an outline as CSS. With `bend` every part of it is cut into short lines, always as many, and each point goes where `bend` puts it. */
export declare function write({ from, to }: Line, bend?: (x: number, y: number) => Point, straight?: number, curved?: number): string;
/** About as wide as it is long the way it goes, or wider, such as the pill of a menu, a slim one too. */
export declare const isWide: ({ w, h }: {
    w: number;
    h: number;
}, upright: boolean) => boolean;
/** How a body with its middle at `x`, `y` bends. `way` is 1 or -1: which way it goes, along `x` or, `upright`, along `y`. `wide` is `isWide` of the body at rest: the same for a whole trip, or its shape would jump when it is stretched. `most`: the most it has to give, in pixels. */
export declare function bent(glide: Glide | undefined, feel: Feel, liquid: number, box: {
    x: number;
    y: number;
    w: number;
    h: number;
}, way: number, upright?: boolean, wide?: boolean, most?: number): ((x: number, y: number) => Point) | undefined;
export {};
