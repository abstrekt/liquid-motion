import { type Hear, type LiveWords, type VoiceProblem } from './hearing.ts';
import type { Recording } from './microphone.ts';
export type VoicePhase = 'off' | 'asking' | 'listening' | 'words' | 'thinking' | 'speaking';
export type VoiceState = {
    phase: VoicePhase;
    level: number;
    live: LiveWords; /** the sentence being read aloud */
    saying: string;
    problem: VoiceProblem | null; /** it ended by itself, because nobody spoke */
    nobody: boolean;
};
/** One sentence as sound. `play` ends when it was said or stopped; `level`: how loud it is now, 0 to 1, so its own sound isn't taken for a person. */
export type Clip = {
    play: () => Promise<void>;
    stop: () => void;
    level?: () => number;
};
/** Why an answer was stopped (`signal.reason`). `more`: the person went on before a word of it was read, and the next text holds both. */
export type StopReason = 'more' | 'cut' | 'end';
export type VoiceLoopOptions = {
    open: () => Promise<Recording>;
    hear: Hear;
    /** Answers `text`. Call `say` with each sentence as it is written; the promise ends when the answer is whole. */
    answer: (text: string, how: {
        signal: AbortSignal;
        say: (sentence: string) => void;
    }) => Promise<void>;
    make: (sentence: string, signal: AbortSignal) => Promise<Clip>;
    /** Somebody starts speaking: the time to get an answer ready to go. */
    onSpeech?: () => void;
    /** It was a noise, not words. */
    onNothing?: () => void;
    /** A silence this long sends what was said. */
    pauseMs?: number;
    /** After this much of it the words are already being made; when the person goes on they only show. */
    earlyMs?: number;
    liveMs?: number;
    /** Speaking this long over the answer stops it. */
    cutMs?: number;
    /** Nobody spoke for this long: the conversation ends and the microphone closes. */
    nobodyMs?: number;
    maxSecs?: number;
    now?: () => number;
};
export declare function createVoiceLoop({ open, hear, answer, make, onSpeech, onNothing, pauseMs, earlyMs, liveMs, cutMs, nobodyMs, maxSecs, now }: VoiceLoopOptions): {
    get: () => VoiceState;
    subscribe: (f: () => void) => () => void;
    start: () => Promise<void>;
    end: () => void;
    /** Not waiting for the silence: sends what was said, or stops the answer and listens. */
    next(): void;
};
export type VoiceLoop = ReturnType<typeof createVoiceLoop>;
