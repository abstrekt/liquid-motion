import { type Hear, type LiveWords, type VoiceProblem } from './hearing.ts';
import type { Recording } from './microphone.ts';
export type Listening = {
    phase: 'idle' | 'asking' | 'listening' | 'words';
    level: number;
    secs: number;
    live: LiveWords;
    problem: VoiceProblem | null;
};
/** `paused`: a silence ended it, not a press. `full`: it reached the longest length. */
export type Heard = {
    text: string;
    paused: boolean;
    full: boolean;
};
export type ListenerOptions = {
    open: () => Promise<Recording>;
    hear: Hear;
    onWords: (h: Heard) => void;
    /** This much silence after speech ends it; a pause to think is shorter. */
    pauseMs?: number;
    /** Nobody spoke: the microphone isn't left open. */
    nobodyMs?: number;
    maxSecs?: number;
    /** Words while speaking, this often. Left out: none until the end. */
    liveMs?: number;
    now?: () => number;
};
export declare function createListener({ open, hear, onWords, pauseMs, nobodyMs, maxSecs, liveMs, now }: ListenerOptions): {
    get: () => Listening;
    subscribe: (f: () => void) => () => void;
    start: () => Promise<void>;
    stop: () => Promise<void>;
    cancel: () => void;
    problem: (p: VoiceProblem | null) => void;
};
export type Listener = ReturnType<typeof createListener>;
