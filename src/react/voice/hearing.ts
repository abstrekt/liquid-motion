// What dictation and a spoken conversation share: when somebody speaks, words while they speak, and what went wrong.
import type { Sound } from './microphone.ts';

export const TICK_MS = 100;
const QUIET = 0.012;

/** Why it stopped. The app says it in its own words. `error`: what was thrown, for `failed`, `hearing`, `answer` and `voice`. */
export type VoiceProblem = { why: 'blocked' | 'none' | 'busy' | 'unsupported' | 'failed' | 'unplugged' | 'silent' | 'hearing' | 'answer' | 'voice'; error?: unknown };
/** What each refusal of the browser means. */
export function microphoneProblem(error: unknown): VoiceProblem {
  switch ((error as { name?: string } | null)?.name) {
    case 'NotAllowedError': case 'SecurityError': return { why: 'blocked' };
    case 'NotFoundError': case 'OverconstrainedError': return { why: 'none' };
    case 'NotReadableError': case 'AbortError': return { why: 'busy' };
    case 'NotSupportedError': return { why: 'unsupported' };
    default: return { why: 'failed', error };
  }
}

/** Tells speech from the room, one look every TICK_MS. A noisy room sets its own floor, and speech has to rise above it. */
export function createEar() {
  let floor = 1;
  return {
    /** `aloud`: the loudness of what the page itself is playing, when it is: the person must be louder than what comes back of it. */
    speaks(level: number, aloud?: number): boolean {
      // Down at once, up slowly: a fan that starts is taken for the room after some seconds, a long sentence is not.
      floor = level < floor ? Math.max(level, 0.001) : floor * 1.005;
      return level > (aloud === undefined ? Math.max(QUIET, floor * 3) : Math.max(QUIET * 2, floor * 4, aloud * 0.5));
    },
  };
}

/** `sure`: the words that came out the same twice. `guess`: the newest ones, which may still change. */
export type LiveWords = { sure: string; guess: string };
export const NO_WORDS: LiveWords = { sure: '', guess: '' };
const split = (text: string) => text.split(/\s+/).filter(Boolean), same = (a?: string, b?: string) => a !== undefined && b !== undefined && bare(a) === bare(b);
const bare = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
export function liveWords(before: string, now: string): LiveWords {
  const a = split(before), b = split(now); let n = 0;
  while (n < b.length && same(a[n], b[n])) n++;
  return { sure: b.slice(0, n).join(' '), guess: b.slice(n).join(' ') };
}

/** `final`: the whole of what was said, after a silence. Otherwise it is the sound so far, and a miss is no harm. */
export type Hear = (sound: Sound, how: { signal: AbortSignal; final: boolean }) => Promise<string>;
/** Words while somebody is still speaking: the sound so far, heard again and again, never two at once. */
export function createLive({ hear, everyMs, onWords }: { hear: Hear; everyMs: number; onWords: (w: LiveWords) => void }) {
  let call: AbortController | null = null, at: number | null = null, before = '';
  function follow(mine: AbortController, text: Promise<string>) {
    call = mine;
    text.then((now) => {
      if (call !== mine) return;
      call = null;
      if (now) { onWords(liveWords(before, now)); before = now; }
    }, () => { if (call === mine) call = null; }); // the final hearing says what is wrong
  }
  return {
    look(t: number, sound: () => Sound) {
      at ??= t; // the first half word alone comes out as nonsense
      if (call || t - at < everyMs) return;
      at = t; const mine = new AbortController();
      follow(mine, hear(sound(), { signal: mine.signal, final: false }));
    },
    /** A hearing that was meant to be the last one, and isn't: its words still show. */
    follow,
    /** `forget`: the next words belong to something new. */
    stop(forget = true) { call?.abort(); call = null; if (forget) { before = ''; at = null; } },
  };
}

/** A value with listeners, in the shape React's useSyncExternalStore takes. */
export function createStore<T extends object>(start: T) {
  let state = start; const seen = new Set<() => void>();
  return { get: () => state, set: (s: Partial<T>) => { state = { ...state, ...s }; seen.forEach((f) => f()); }, subscribe: (f: () => void) => { seen.add(f); return () => { seen.delete(f); }; } };
}
