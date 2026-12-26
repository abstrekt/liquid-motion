export declare const DIALS: readonly [{
    readonly name: 'liquid';
    readonly label: 'Liquid';
    readonly hint: 'How far things bend and swell.';
    readonly min: 0;
    readonly max: 2;
}, {
    readonly name: 'viscosity';
    readonly label: 'Viscosity';
    readonly hint: 'Thin like water, or thick like honey.';
    readonly min: 0.25;
    readonly max: 4;
}, {
    readonly name: 'speed';
    readonly label: 'Speed';
    readonly hint: 'Of everything that moves.';
    readonly min: 0.25;
    readonly max: 3;
}];
export declare const PRESSES: {
    value: string;
    label: string;
}[];
export declare const TYPINGS: {
    value: string;
    label: string;
}[];
export declare const LOADINGS: {
    value: string;
    label: string;
}[];
/** Templates: one motion for every element at once. One pick for everything: how far and how thick, the press, the typing and the loading shapes. The numbers are in the stylesheet too, under `data-moves` (60-motion.css). */
export declare const MOTIONS: {
    value: string;
    label: string;
    hint: string;
    set: Parts;
}[];
type Parts = Record<(typeof DIALS)[number]['name'], number> & {
    press: string;
    typing: string;
    loading: string;
};
export type Moves = Parts & {
    motion: string;
};
/** Every part of a motion, with your own changes to it on top: `movesOf({ motion: 'gel', speed: 2 })`. */
export declare function movesOf(moves?: Partial<Moves>): Moves;
/** What the stylesheet starts with. */
export declare const MOVES: Moves;
/** The motion when it isn't the usual one, and only the parts that differ from it, so a later change of a motion still reaches everyone who left it alone. */
export declare function changed(moves: Partial<Moves>): Partial<Moves>;
/** What was picked in this browser; empty when nothing was, or when the browser keeps nothing. */
export declare function keptMoves(): Partial<Moves>;
export declare function keepMoves(moves: Partial<Moves>): void;
/** Sets the movement of a page, or of one part of it. What is left out goes back to the usual. */
export declare function applyMoves(moves: Partial<Moves>, root?: HTMLElement): void;
export {};
