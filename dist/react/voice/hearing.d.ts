import type { Sound } from './microphone.ts';
export declare const TICK_MS = 100;
/** Why it stopped. The app says it in its own words. `error`: what was thrown, for `failed`, `hearing`, `answer` and `voice`. */
export type VoiceProblem = {
    why: 'blocked' | 'none' | 'busy' | 'unsupported' | 'failed' | 'unplugged' | 'silent' | 'hearing' | 'answer' | 'voice';
    error?: unknown;
};
/** What each refusal of the browser means. */
export declare function microphoneProblem(error: unknown): VoiceProblem;
/** Tells speech from the room, one look every TICK_MS. A noisy room sets its own floor, and speech has to rise above it. */
export declare function createEar(): {
    /** `aloud`: the loudness of what the page itself is playing, when it is: the person must be louder than what comes back of it. */
    speaks(level: number, aloud?: number): boolean;
};
/** `sure`: the words that came out the same twice. `guess`: the newest ones, which may still change. */
export type LiveWords = {
    sure: string;
    guess: string;
};
export declare const NO_WORDS: LiveWords;
export declare function liveWords(before: string, now: string): LiveWords;
/** `final`: the whole of what was said, after a silence. Otherwise it is the sound so far, and a miss is no harm. */
export type Hear = (sound: Sound, how: {
    signal: AbortSignal;
    final: boolean;
}) => Promise<string>;
/** Words while somebody is still speaking: the sound so far, heard again and again, never two at once. */
export declare function createLive({ hear, everyMs, onWords }: {
    hear: Hear;
    everyMs: number;
    onWords: (w: LiveWords) => void;
}): {
    look(t: number, sound: () => Sound): void;
    /** A hearing that was meant to be the last one, and isn't: its words still show. */
    follow: (mine: AbortController, text: Promise<string>) => void;
    /** `forget`: the next words belong to something new. */
    stop(forget?: boolean): void;
};
/** A value with listeners, in the shape React's useSyncExternalStore takes. */
export declare function createStore<T extends object>(start: T): {
    get: () => T;
    set: (s: Partial<T>) => void;
    subscribe: (f: () => void) => () => void;
};
