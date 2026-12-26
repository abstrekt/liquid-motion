import { write } from './glides.ts';
import type { IconName } from './icons.generated.ts';
import { reducedMotion } from './reduced.ts';
export { reducedMotion };
/** The longest an icon moves, waits included. */
export declare const LONGEST = 720;
/** What moves (lines by their place in the drawing, or '*' for the whole icon), how, for how long, after what wait, round which point. */
export type Move = [parts: number[] | '*', frames: Keyframe[] | 'draw', ms: number, wait?: number, pivot?: string];
export declare const iconMoves: Record<IconName, Move[]>;
/**
 * Moves for icons the package doesn't draw, under the names projects give them. Add your own here at run time
 * (`ownMoves.mine = […]`). A drawing with no entry still moves: it beats as a whole.
 */
export declare const ownMoves: Record<string, Move[]>;
/** Plays an icon once. While it moves, another call changes nothing. A CSS icon (a <span>) has no lines, so it moves as a whole. */
export declare function playIcon(icon: Element): void;
/** A box inside whatever holds the shape: where it starts and how big it is. */
export type Box = {
    x: number;
    y: number;
    w: number;
    h: number;
};
/**
 * The mark's own shape, as a path: a drop at each end and a waist between them. `head` and `tail` are how thick the two
 * ends are and `waist` the middle, each from 0 to 1. With all three at 1 it is the plain rounded box it rests as.
 */
export declare function drops(w: number, h: number, round: number, head?: number, tail?: number, waist?: number, upright?: boolean, back?: boolean, bend?: Parameters<typeof write>[1], straight?: number, curved?: number): string;
/** How a marker gets from one place to another, as gel would: the front rounds and leaves first, the back is dragged into a tail, and it wobbles to rest. However far it goes, the tail is no longer than the marker: it is one drop on its way, never a band over all that lies between. */
export declare function travel(el: Element, pseudoElement: string, from: Box, to: Box): void;
/** A tick just set runs in along its own line, short end first, and gives a little as it arrives. */
export declare function tick(el: Element): void;
/** A radio's dot just picked: two drops, one larger, run together into it, the way the package's own sign is drawn. */
export declare function merge(el: Element, undo?: boolean): void;
/**
 * Turns movement on for the whole page, and gives back what turns it off. An icon plays once when the pointer or the keyboard
 * reaches the control it is in, and grows under the pointer. Whatever slides bends like gel, by the way it is going. The controls' own springy hover and press are plain CSS, and are there without this.
 */
export declare function startMotion(): () => void;
