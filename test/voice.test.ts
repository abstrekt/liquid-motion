// Speaking and listening, on a clock the test turns: no microphone, no speaker, no browser.
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { createEar, createListener, createTape, createVoiceLoop, liveWords, microphoneProblem, type Clip, type Recording, type StopReason, type VoiceLoopOptions } from '../src/react/voice/index.ts';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });
const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const LOUD = 0.2, ROOM = 0.004;

/** A microphone whose loudness the test sets. Its sound is a list of the loudnesses, one a tick. */
function fakeMic() {
  const m = { level: ROOM, dropped: 0, cuts: [] as number[], unplug: () => {} };
  const rec: Recording = { level: () => m.level, peek: () => new Int16Array(8), cut: (ms) => { m.cuts.push(ms); }, take: () => new Int16Array(8), drop: () => { m.dropped++; }, onEnded: (f) => { m.unplug = f; } };
  return { m, rec, open: async () => rec };
}
const speak = async (m: { level: number }, ms: number) => { m.level = LOUD; await pass(ms); m.level = ROOM; };

function talk(over: Partial<VoiceLoopOptions> = {}, says: string[] = ['One.', 'Two.']) {
  const mic = fakeMic(), heard: { final: boolean; signal: AbortSignal }[] = [], asked: string[] = [], stops: StopReason[] = [], said: string[] = [], made: string[] = [];
  const t = { words: 'show me the map', hearMs: 100, clipMs: 2000, stopped: 0 };
  const loop = createVoiceLoop({
    open: mic.open,
    hear: async (_s, how) => { heard.push(how); const w = t.words; await new Promise((r) => setTimeout(r, t.hearMs)); return w; },
    answer: async (text, { signal, say }) => {
      asked.push(text); signal.addEventListener('abort', () => stops.push(signal.reason));
      await new Promise((r) => setTimeout(r, 500));
      for (const s of says) say(s);
    },
    make: async (sentence) => {
      made.push(sentence);
      let done = () => {};
      return { play: () => { said.push(sentence); return new Promise<void>((r) => { done = r; setTimeout(r, t.clipMs); }); }, stop: () => { t.stopped++; done(); }, level: () => 0.3 } satisfies Clip;
    },
    now: () => Date.now(), ...over,
  });
  return { loop, mic: mic.m, t, heard, asked, stops, said, made, phase: () => loop.get().phase };
}

test('a turn: speech, a silence, the answer read sentence by sentence, and it listens again', async () => {
  const s = talk();
  await s.loop.start(); await pass(500);
  expect(s.phase()).toBe('listening');
  await speak(s.mic, 1500); await pass(1200);
  expect(s.asked).toEqual(['show me the map']);
  expect(s.phase()).toBe('thinking');
  await pass(600);
  expect(s.phase()).toBe('speaking'); expect(s.loop.get().saying).toBe('One.');
  expect(s.made).toEqual(['One.', 'Two.']); // the second is made while the first plays
  await pass(4100);
  expect(s.said).toEqual(['One.', 'Two.']); expect(s.phase()).toBe('listening'); expect(s.stops).toEqual([]);
});

test('0.8 seconds of silence sends nothing, 1 second does; words made early only show when the person goes on', async () => {
  const s = talk();
  await s.loop.start(); await pass(300);
  await speak(s.mic, 1000); await pass(800);
  expect(s.asked).toEqual([]);
  expect(s.heard.filter((h) => h.final)).toHaveLength(1);
  s.t.hearMs = 400;
  await speak(s.mic, 500); await pass(400); // this pause is short too, and its hearing still runs when speech goes on
  await speak(s.mic, 500);
  expect(s.asked).toEqual([]); expect(s.loop.get().live).toEqual({ sure: 'show me the map', guess: '' });
  await pass(1500);
  expect(s.asked).toHaveLength(1);
});

test('words show while the person speaks, one hearing at a time', async () => {
  const s = talk({}, []); s.t.hearMs = 1500;
  await s.loop.start(); await pass(200);
  s.mic.level = LOUD; await pass(800);
  expect(s.heard).toHaveLength(0); // the first half word alone is no use
  await pass(1200); expect(s.heard).toHaveLength(1);
  await pass(1000); expect(s.loop.get().live).toEqual({ sure: '', guess: 'show me the map' });
  s.t.words = 'show me the map again'; await pass(4000);
  expect(s.loop.get().live).toEqual({ sure: 'show me the map', guess: 'again' });
  expect(s.heard.every((h) => !h.final)).toBe(true);
});

test('speaking over the answer stops the sound at once, and the answer once words are heard', async () => {
  const s = talk();
  await s.loop.start(); await pass(200); await speak(s.mic, 800); await pass(1800);
  expect(s.phase()).toBe('speaking');
  s.mic.level = 0.5; await pass(400);
  expect(s.phase()).toBe('listening'); expect(s.t.stopped).toBe(1);
  s.t.words = 'wait, the other one'; await pass(2000);
  expect(s.stops).toEqual(['cut']);
  s.mic.level = ROOM; await pass(1300);
  expect(s.asked).toEqual(['show me the map', 'wait, the other one']);
});

test('its own voice coming back does not stop it, nor does a short knock', async () => {
  const s = talk();
  await s.loop.start(); await pass(200); await speak(s.mic, 800); await pass(1800);
  s.mic.level = 0.12; await pass(1000); // what the microphone gets of its own sound, below half of it
  expect(s.phase()).toBe('speaking');
  s.mic.level = 0.9; await pass(100); s.mic.level = ROOM; await pass(500);
  expect(s.phase()).toBe('speaking'); expect(s.t.stopped).toBe(0);
});

test('a cough over the answer: it falls silent, then reads that sentence again without a new question', async () => {
  const nothing = vi.fn(), s = talk({ onNothing: nothing });
  await s.loop.start(); await pass(200); await speak(s.mic, 800); await pass(1800);
  s.t.words = ''; s.mic.level = 0.8; await pass(400); s.mic.level = ROOM; await pass(1500);
  expect(nothing).toHaveBeenCalledOnce(); expect(s.asked).toHaveLength(1); expect(s.stops).toEqual([]);
  expect(s.said).toEqual(['One.', 'One.']);
  await pass(4000); expect(s.said).toEqual(['One.', 'One.', 'Two.']);
});

test('going on before the answer began makes one question of both parts', async () => {
  const s = talk();
  await s.loop.start(); await pass(200); await speak(s.mic, 800); await pass(1050);
  expect(s.phase()).toBe('thinking');
  s.t.words = 'and the names'; await speak(s.mic, 700); await pass(1300);
  expect(s.stops).toEqual(['more']); expect(s.asked).toEqual(['show me the map', 'show me the map and the names']); expect(s.said).toEqual([]);
});

test('it ends by itself when nobody speaks, and closes the microphone', async () => {
  const s = talk({ nobodyMs: 5000 });
  await s.loop.start(); await pass(5200);
  expect(s.loop.get()).toMatchObject({ phase: 'off', nobody: true }); expect(s.mic.dropped).toBe(1);
});

test('End stops the sound, the answer and the microphone', async () => {
  const s = talk();
  await s.loop.start(); await pass(200); await speak(s.mic, 800); await pass(1800);
  s.loop.end(); await pass(3000);
  expect(s.phase()).toBe('off'); expect(s.stops).toEqual(['end']); expect(s.t.stopped).toBe(1); expect(s.mic.dropped).toBe(1); expect(s.said).toEqual(['One.']);
});

test('next sends at once, and stops an answer that is being read', async () => {
  const s = talk();
  await s.loop.start(); await pass(200); s.mic.level = LOUD; await pass(600); s.loop.next(); s.mic.level = ROOM; await pass(200);
  expect(s.asked).toHaveLength(1);
  await pass(700); s.loop.next(); await pass(100);
  expect(s.phase()).toBe('listening'); expect(s.stops).toEqual(['cut']);
});

test('it says why it stopped: a refused microphone, a pulled plug, no words made, no answer, no voice', async () => {
  const no = Object.assign(new Error('no'), { name: 'NotAllowedError' }), blocked = talk({ open: () => Promise.reject(no) });
  await blocked.loop.start(); expect(blocked.loop.get()).toMatchObject({ phase: 'off', problem: { why: 'blocked' } });
  const plug = talk(); await plug.loop.start(); plug.mic.unplug(); expect(plug.loop.get().problem).toEqual({ why: 'unplugged' });
  for (const [why, over] of [['hearing', { hear: () => Promise.reject(no) }], ['answer', { answer: () => Promise.reject(no) }], ['voice', { make: () => Promise.reject(no) }]] as const) {
    const s = talk(over); await s.loop.start(); await pass(200); await speak(s.mic, 800); await pass(2500);
    expect(s.loop.get()).toMatchObject({ phase: 'off', problem: { why, error: no } }); expect(s.mic.dropped).toBe(1);
  }
});

test('dictation: words while speaking, a silence ends it, a second press cancels nothing that is already heard', async () => {
  const { m, open } = fakeMic(), words = vi.fn(), l = createListener({ open, hear: async () => 'hello there', onWords: words, liveMs: 1000, now: () => Date.now() });
  await l.start(); await pass(300); m.level = LOUD; await pass(1500);
  expect(l.get().live.sure + l.get().live.guess).toContain('hello');
  m.level = ROOM; await pass(2100);
  expect(words).toHaveBeenCalledWith({ text: 'hello there', paused: true, full: false }); expect(l.get().phase).toBe('idle');
  await l.start(); l.cancel(); await pass(5000); expect(words).toHaveBeenCalledOnce(); expect(m.dropped).toBe(1);
});

test('dictation without live words hears once; a room with nobody in it is let go', async () => {
  const { m, open } = fakeMic(), hear = vi.fn(async () => ''), l = createListener({ open, hear, onWords: () => {}, now: () => Date.now() });
  await l.start(); await pass(200); m.level = LOUD; await pass(3000); await l.stop();
  expect(hear).toHaveBeenCalledOnce(); expect(l.get().problem).toEqual({ why: 'silent' });
  m.level = ROOM; await l.start(); await pass(10_200); expect(l.get().phase).toBe('idle');
});

test('a fan that starts is taken for the room after a while; speech over it still counts', () => {
  const ear = createEar();
  for (let i = 0; i < 20; i++) ear.speaks(0.003);
  expect(ear.speaks(0.02)).toBe(true);
  for (let i = 0; i < 200; i++) ear.speaks(0.02);
  expect(ear.speaks(0.02)).toBe(false); expect(ear.speaks(0.15)).toBe(true);
});

test('the tape forgets its oldest sound and keeps the rest in order', () => {
  const tape = createTape(1000);
  for (const x of [0.1, 0.2, 0.3]) tape.add(new Float32Array(100).fill(x));
  tape.cut(150);
  const s = tape.sound();
  expect(s).toHaveLength(150); expect(s[0]).toBe(Math.trunc(0.2 * 32767)); expect(s[149]).toBe(Math.trunc(0.3 * 32767));
  tape.cut(5000); expect(tape.sound()).toHaveLength(150);
});

test('words that came out the same twice are sure; case and stops do not matter', () => {
  expect(liveWords('Show me the mat', 'show me, the map now')).toEqual({ sure: 'show me, the', guess: 'map now' });
  expect(liveWords('', 'one')).toEqual({ sure: '', guess: 'one' });
  expect(microphoneProblem({ name: 'NotFoundError' })).toEqual({ why: 'none' });
});
