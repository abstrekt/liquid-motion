/** Steps this short keep the sums steady: a wave must not cross a cell in one step, least of all in thick water. */
export declare const STEP: number;
/** The cells of one control or patch. `cell` is the size of one in pixels. */
export type Grid = {
    w: number;
    h: number;
    cell: number;
    /** The cells inside the edge, and for each its four neighbours; at the edge a cell is its own neighbour, which is what throws a wave back. */
    wet: Int32Array;
    near: Int32Array;
    /** How much of each is seen: all of it, or less and less towards the rim of a patch on the page. */
    seen: Float32Array;
};
/** No cells at all, for what is drawn by its edge alone. */
export declare const DRY: Grid;
/** The cells of a box of this size. They never change, so the next control of the same size gets the same ones. */
export declare function grid(width: number, height: number, round: number, fade?: {
    from: number;
    to: number;
}): Grid;
/** How a drop hits: how wide it is in pixels, how hard, and how long it takes to swing once, in seconds. `thick` takes the short waves first, `calm` takes all alike. */
export type Splash = {
    wide: number;
    push: number;
    swing: number;
    thick: number;
    calm: number;
};
/** How fast a wave runs, in pixels a second. */
export declare const RUN = 230;
export type Water = {
    high: Float32Array;
    speed: Float32Array;
    bend: Float32Array;
};
export declare const still: ({ w, h }: Grid) => Water;
export declare function flow({ w, h, cell, wet, near }: Grid, { high, speed, bend }: Water, drops: {
    x: number;
    y: number;
    age: number;
    wide?: number;
}[], how: Splash, viscosity: number): void;
