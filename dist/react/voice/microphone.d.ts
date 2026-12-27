export type Sound = Int16Array<ArrayBuffer>;
export type Recording = {
    /** How loud it is now, 0 to 1. */
    level: () => number;
    /** The sound so far; the recording goes on. */
    peek: () => Sound;
    /** Forgets all but the last `ms`. */
    cut: (keepMs: number) => void;
    /** Ends the recording and gives its sound. */
    take: () => Sound;
    /** Ends the recording and forgets it. */
    drop: () => void;
    /** Unplugged, or the permission taken back. */
    onEnded: (f: () => void) => void;
};
export type MicrophoneOptions = {
    /** Samples a second: what the program that makes words of it wants. */
    rate?: number;
    /** The address of this package's `voice-recorder.js`, served by your own app. */
    recorder: string | URL;
};
/** Blocks of samples as they come in, with the oldest ones easy to forget. */
export declare function createTape(rate: number): {
    add: (b: Float32Array) => void;
    clear: () => void;
    cut(keepMs: number): void;
    sound(): Sound;
};
export declare function openMicrophone({ rate, recorder }: MicrophoneOptions): Promise<Recording>;
