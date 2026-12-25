import type { IconName } from './icons.generated.ts';
/** The longest an icon moves, waits included. */
export declare const LONGEST = 720;
export declare const reducedMotion: () => boolean;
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
/**
 * Turns movement on for the whole page, and gives back what turns it off. An icon plays once when the pointer or the keyboard
 * reaches the control it is in; the control itself stays where it is. Markers slide, and panels open with a short growth.
 */
export declare function startMotion(): () => void;
