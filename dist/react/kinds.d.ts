import { type Dials } from './gel.ts';
import { type Skin } from './skin.ts';
import { type Grid, type Water } from './water.ts';
/** `wide`: how wide it is in pixels, when it isn't the usual size. */
export type Drop = {
    x: number;
    y: number;
    age: number;
    wide?: number;
};
/** One press, while it is seen. Places are in pixels from the control's top left corner. */
export type Press = {
    w: number;
    h: number;
    drops: Drop[];
    dials: Dials;
    grid: Grid;
    water: Water;
    skin: Skin;
    /** Whether the words are light, so what is under them is dark. */
    light: boolean;
    /** How far it is pushed in, 0 to 1, with its speed, and the point it is pushed in around. */
    give: number;
    giveSpeed: number;
    hub: {
        x: number;
        y: number;
    };
};
export type Kind = {
    /** Seconds after which a drop does nothing new. */
    lasts: number;
    step: (press: Press) => void;
    /** Light (above 0) or shade (below) on one cell, of 255. `k` is its place in `grid.wet`; `x`, `y` its middle. */
    tone?: (press: Press, k: number, x: number, y: number) => number;
    /** Works with the sheet of water in `water`. */
    water?: boolean;
    /** Its edge moves, so the control's fill is drawn by a layer that can leave the control's box. */
    shape?: boolean;
    /** More fill beside the skin's outline, as an SVG path that runs clockwise. */
    more?: (press: Press, x: number, y: number) => string;
    /** How the words move, all as one: how much smaller they get, and how far down. */
    words?: (press: Press) => {
        small: number;
        down: number;
    };
    /** Stays pushed in for as long as it is held. */
    waits?: boolean;
    /** Bends the words too, as waves pass under them. */
    bends?: boolean;
    /** What a radio or checkbox sends out into the page around it. Without it, only the mark itself gives. */
    page?: boolean;
};
/** A quick press: in, and out again at HELD. */
export declare const HELD = 0.09;
export declare const kinds: {
    /** Two soft rings on faint water. The control keeps its shape. */
    rings: {
        lasts: number;
        page: true;
        water: true;
        step: (p: Press) => void;
        tone(p: Press, k: number, x: number, y: number): number;
    };
    /** The whole control swells where it is pressed, and the bulge runs along its edge. */
    gel: {
        lasts: number;
        shape: true;
        waits: true;
        step(p: Press): void;
        tone: (p: Press, _: number, x: number, y: number) => number;
        words: (p: Press) => {
            small: number;
            down: number;
        };
    };
    /** A wave bends the words and the edge. Nothing gets lighter or darker. */
    bend: {
        lasts: number;
        shape: true;
        bends: true;
        water: true;
        step(p: Press): void;
    };
    /** The top edge dips and pushes liquid aside, which heaps up, stretches into a drop on a thinning neck and sinks back. */
    splash: {
        lasts: number;
        shape: true;
        waits: true;
        step(p: Press): void;
        more: (p: Press, left: number, top: number) => string;
        words: (p: Press) => {
            small: number;
            down: number;
        };
    };
    /** A soft tone runs out like honey, and the edge swells as it passes. */
    spread: {
        lasts: number;
        shape: true;
        page: true;
        step: (p: Press) => void;
        tone(p: Press, _: number, x: number, y: number): number;
    };
};
export type KindName = keyof typeof kinds;
