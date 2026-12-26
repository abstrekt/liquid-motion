/** One spot on the edge: where it is, measured from the middle, and which way is out. */
type Spot = {
    x: number;
    y: number;
    outX: number;
    outY: number;
};
export type Skin = {
    w: number;
    h: number;
    r: number;
    spots: Spot[];
    apart: number;
    /** How far out each spot is, how fast it moves, and where it is being pushed to. */
    out: Float32Array;
    speed: Float32Array;
    goal: Float32Array;
    pull: Float32Array;
    /** The outline is drawn finer than it is worked out: each of these lies `at` between two spots. */
    drawn: (Spot & {
        at: number;
    })[];
};
export declare function stretch(w: number, h: number, corner: number): Skin;
/** Lays the skin round another size, with the waves it has. A chip grows while its tick comes in. */
export declare function fit(skin: Skin, w: number, h: number, corner: number): Skin;
/** `run`: how fast a wave goes along the edge, in pixels a second. `beat`: how often it swings back a second. `calm` and `thick` are what stops it. */
export type Give = {
    run: number;
    beat: number;
    calm: number;
    thick: number;
};
/** One step towards `goal`. What goes out in one place comes in elsewhere, so there is never more or less gel than before. */
export declare function wobble({ out, speed, goal, pull, apart }: Skin, { run, beat, calm, thick }: Give): void;
/** The outline as an SVG path. `x`, `y` is where the control's middle is in it. */
export declare function outline({ drawn, out }: Skin, x: number, y: number): string;
export {};
