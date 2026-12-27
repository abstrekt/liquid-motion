// Dictation: one thing said, from pressing the microphone to its words. No React and no browser in here, so every state can be tested.
import { createEar, createLive, createStore, microphoneProblem, NO_WORDS, TICK_MS, type Hear, type LiveWords, type VoiceProblem } from './hearing.ts';
import type { Recording } from './microphone.ts';

export type Listening = { phase: 'idle' | 'asking' | 'listening' | 'words'; level: number; secs: number; live: LiveWords; problem: VoiceProblem | null };
/** `paused`: a silence ended it, not a press. `full`: it reached the longest length. */
export type Heard = { text: string; paused: boolean; full: boolean };
export type ListenerOptions = {
  open: () => Promise<Recording>; hear: Hear; onWords: (h: Heard) => void;
  /** This much silence after speech ends it; a pause to think is shorter. */
  pauseMs?: number;
  /** Nobody spoke: the microphone isn't left open. */
  nobodyMs?: number;
  maxSecs?: number;
  /** Words while speaking, this often. Left out: none until the end. */
  liveMs?: number;
  now?: () => number;
};

export function createListener({ open, hear, onWords, pauseMs = 2000, nobodyMs = 10_000, maxSecs = 120, liveMs, now = () => performance.now() }: ListenerOptions) {
  const IDLE: Listening = { phase: 'idle', level: 0, secs: 0, live: NO_WORDS, problem: null }, { get, set, subscribe } = createStore(IDLE);
  const live = liveMs === undefined ? null : createLive({ hear, everyMs: liveMs, onWords: (w) => set({ live: w }) });
  let rec: Recording | null = null, ear = createEar(), tick: ReturnType<typeof setInterval> | undefined, call: AbortController | null = null, began = 0, spokeAt: number | null = null;
  /** Each press is a run; what comes back for an older one is dropped. */
  let run = 0;

  async function start() {
    if (get().phase !== 'idle') return;
    const mine = ++run;
    set({ ...IDLE, phase: 'asking' });
    let r: Recording;
    try { r = await open(); } catch (e) { if (mine === run) set({ ...IDLE, problem: microphoneProblem(e) }); return; }
    if (mine !== run) { r.drop(); return; } // cancelled while the browser asked
    rec = r; began = now(); spokeAt = null; ear = createEar();
    r.onEnded(() => { if (rec === r) { cancel(); set({ problem: { why: 'unplugged' } }); } });
    set({ phase: 'listening' });
    tick = setInterval(look, TICK_MS);
  }
  function look() {
    const t = now(), level = rec!.level(), secs = (t - began) / 1000;
    if (ear.speaks(level)) spokeAt = t;
    set({ level, secs });
    if (secs >= maxSecs) void stop({ full: true });
    else if (spokeAt !== null ? t - spokeAt >= pauseMs : t - began >= nobodyMs) void stop({ paused: true });
    else if (spokeAt !== null) live?.look(t, () => rec!.peek());
  }
  async function stop(why: { paused?: boolean; full?: boolean } = {}) {
    if (get().phase === 'asking') { cancel(); return; }
    if (get().phase !== 'listening') return;
    clearInterval(tick); live?.stop();
    const mine = run, sound = rec!.take(); rec = null;
    if (!sound.length) { set({ ...IDLE, problem: { why: 'silent' } }); return; }
    call = new AbortController();
    set({ phase: 'words', level: 0 });
    try {
      const text = await hear(sound, { signal: call.signal, final: true });
      if (mine !== run) return;
      set({ ...IDLE, problem: text ? null : { why: 'silent' } });
      if (text) onWords({ text, paused: !!why.paused, full: !!why.full });
    } catch (error) { if (mine === run) set({ ...IDLE, problem: { why: 'hearing', error } }); }
  }
  /** Forgets the sound and whatever words were on their way. */
  function cancel() {
    run++; clearInterval(tick); live?.stop(); rec?.drop(); rec = null; call?.abort(); call = null;
    set(IDLE);
  }
  return { get, subscribe, start, stop: () => stop(), cancel, problem: (p: VoiceProblem | null) => set({ ...IDLE, problem: p }) };
}
export type Listener = ReturnType<typeof createListener>;
