// Every sound is made here from tones and noise, so there are no files to load. A browser stays silent until the first click or key.
let ctx: AudioContext | undefined, out: GainNode, room: ConvolverNode, noise: AudioBuffer, on = true;
export const setSound = (to: boolean) => { on = to; if (ctx) out.gain.setTargetAtTime(to ? .8 : 0, ctx.currentTime, .05); };
function start() {
  if (ctx) { void ctx.resume(); return; }
  ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = on ? .8 : 0;
  const limit = ctx.createDynamicsCompressor(); out.connect(limit).connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); noise.getChannelData(0).forEach((_, i, a) => { a[i] = Math.random() * 2 - 1; });
  const tail = ctx.createBuffer(2, ctx.sampleRate * 1.4, ctx.sampleRate); for (const c of [0, 1]) tail.getChannelData(c).forEach((_, i, a) => { a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 3; });
  room = ctx.createConvolver(); room.buffer = tail; const wet = ctx.createGain(); wet.gain.value = .22; room.connect(wet).connect(out);
}
export const wakeSound = () => { addEventListener('pointerdown', start, true); addEventListener('keydown', start, true); return () => { removeEventListener('pointerdown', start, true); removeEventListener('keydown', start, true); }; };

type Tone = { to?: number; at?: number; for?: number; vol?: number; type?: OscillatorType; soft?: number };
function tone(hz: number, { to = hz, at = 0, for: long = .2, vol = .2, type = 'sine', soft = .005 }: Tone = {}) {
  if (!ctx || ctx.state !== 'running') return; const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(to, t + long);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + soft); g.gain.exponentialRampToValueAtTime(.0001, t + soft + long);
  o.connect(g); g.connect(out); g.connect(room); o.start(t); o.stop(t + soft + long + .05);
}
function hiss(hz: number, { to = hz, at = 0, for: long = .2, vol = .2, soft = .01 }: Tone = {}, narrow = 1) {
  if (!ctx || ctx.state !== 'running') return; const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = narrow; f.frequency.setValueAtTime(hz, t); f.frequency.exponentialRampToValueAtTime(to, t + long);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + soft); g.gain.exponentialRampToValueAtTime(.0001, t + soft + long);
  s.connect(f).connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + soft + long + .05);
}
const any = (a: number, b: number) => a + Math.random() * (b - a);
export const play = {
  lamp: (to: boolean) => { hiss(2600, { for: .03, vol: .5 }, 3); tone(to ? 900 : 620, { for: .04, vol: .12, type: 'triangle' }); if (to) [523, 659, 784].forEach((hz, i) => tone(hz, { at: .06 + i * .07, for: .5, vol: .06 })); },
  screen: (to: boolean) => { hiss(to ? 420 : 900, { to: to ? 900 : 380, for: .5, vol: .4, soft: .08 }, 1.4); tone(170, { to: 90, at: .52, for: .09, vol: .4, type: 'triangle' }); hiss(700, { at: .52, for: .05, vol: .3 }, 2); },
  tick: () => { tone(620, { to: 1240, for: .09, vol: .2 }); tone(1560, { at: .08, for: .16, vol: .08 }); },
  untick: () => tone(700, { to: 340, for: .11, vol: .16 }),
  key: () => tone(any(480, 620), { to: 900, for: .035, vol: .07 }),
  add: () => { hiss(1800, { to: 3000, for: .08, vol: .16 }, 1); [440, 660].forEach((hz, i) => tone(hz, { at: i * .07, to: hz * 1.4, for: .1, vol: .15 })); },
  fill: () => { hiss(380, { to: 1500, for: 1.3, vol: .45, soft: .12 }, .9); for (let i = 0; i < 9; i++) tone(any(260, 420) + i * 45, { to: 700 + i * 70, at: .1 + i * .13, for: .07, vol: .12 }); },
  empty: () => { for (let i = 0; i < 8; i++) tone(520 - i * 45, { to: 220 - i * 14, at: i * .11, for: .1, vol: .15 }); hiss(1100, { to: 240, for: 1, vol: .25 }, 2); },
  drop: () => { const hz = any(420, 620); tone(hz, { to: hz * 2.3, for: .09, vol: .3 }); tone(hz * 1.5, { to: hz * 2.8, at: .11, for: .06, vol: .12 }); },
  heat: (i: number) => { tone([392, 523, 659][i] ?? 523, { for: .3, vol: .15, type: 'triangle' }); hiss(3200, { to: 5200, for: .25 + i * .2, vol: .05 + i * .06 }, .7); },
  duck: () => { for (const at of [0, .17]) { tone(520, { to: 330, at, for: .11, vol: .12, type: 'sawtooth' }); hiss(1300, { to: 900, at, for: .1, vol: .3 }, 5); } },
  cat: () => { tone(520, { to: 860, for: .16, vol: .1, type: 'triangle', soft: .05 }); tone(860, { to: 430, at: .2, for: .36, vol: .11, type: 'triangle', soft: .03 }); },
  ask: () => [523, 784].forEach((hz, i) => tone(hz, { at: i * .1, for: .5, vol: .1 })),
  night: () => [659, 523, 440, 330].forEach((hz, i) => tone(hz, { at: i * .2, for: .9, vol: .11 })),
  morning: () => [330, 440, 523, 659, 880].forEach((hz, i) => tone(hz, { at: i * .12, for: .7, vol: .1 })),
  sky: (h: number) => tone([262, 294, 330, 392, 440, 523, 587, 659][Math.round(h * 7)]!, { for: .5, vol: .07 }),
  bird: () => { const hz = any(2300, 3300); for (let i = 0; i < 2 + Math.random() * 3; i++) tone(hz * any(.95, 1.1), { to: hz * 1.35, at: i * .12, for: .06, vol: .035 }); },
  cricket: () => { for (let i = 0; i < 6; i++) tone(4300, { at: i * .045, for: .02, vol: .02 }); },
};

/** Four short loops. A number is a step in the scale, null is a rest; eight steps make a bar. */
const _ = null;
const SONGS = [
  { bpm: 76, wave: 'sine', root: 262, tune: [0, _, 2, _, 4, _, 3, 2, _, 1, _, 2, 0, _, _, _, 2, _, 4, _, 5, _, 4, 3, _, 2, _, 1, 0, _, _, _], bass: [0, 3, 1, 0], beat: 0 },
  { bpm: 118, wave: 'square', root: 220, tune: [0, _, 0, 2, _, 3, _, 2, 4, _, 4, 3, _, 2, _, _, 0, _, 0, 2, _, 3, _, 5, 6, _, 5, 4, _, 3, 2, _], bass: [0, 0, 3, 1], beat: 1 },
  { bpm: 64, wave: 'triangle', root: 330, tune: [4, _, _, 2, _, _, 3, _, _, _, 1, _, _, 0, _, _, 5, _, _, 4, _, _, 2, _, _, _, 3, _, _, 1, _, _], bass: [0, 2, 3, 1], beat: 0 },
  { bpm: 96, wave: 'triangle', root: 196, tune: [0, 2, 4, 5, 4, 2, 4, _, 0, 2, 4, 5, 7, 5, 4, _, 1, 3, 4, 5, 4, 3, 4, _, 0, 2, 3, 4, 3, 2, 0, _], bass: [0, 0, 1, 3], beat: .5 },
] as const;
const step = (n: number) => 2 ** ((Math.floor(n / 5) * 12 + [0, 2, 4, 7, 9][n % 5]!) / 12);
/** Plays song `n` round and round. Call the result to stop. */
export function music(n: number) {
  const s = SONGS[n]!, beat = 30 / s.bpm; let i = 0, next = 0;
  const id = setInterval(() => {
    if (!ctx || ctx.state !== 'running') return; if (next < ctx.currentTime) next = ctx.currentTime + .05;
    while (next < ctx.currentTime + .15) {
      const at = next - ctx.currentTime, note = s.tune[i % s.tune.length], bass = s.bass[Math.floor(i / 8) % s.bass.length]!;
      if (note !== null && note !== undefined) tone(s.root * step(note), { at, for: beat * 1.8, vol: s.wave === 'square' ? .035 : .1, type: s.wave });
      if (i % 4 === 0) tone(s.root / 2 * step(bass), { at, for: beat * 3, vol: .12, type: 'triangle' });
      if (s.beat) { if (i % 4 === 0) tone(130, { to: 45, at, for: .11, vol: .3 * s.beat }); if (i % 2) hiss(7000, { at, for: .03, vol: .1 * s.beat }, 1); }
      if (n === 2 && Math.random() < .5) tone(any(900, 1700), { to: 2400, at, for: .03, vol: .02 });
      next += beat; i++;
    }
  }, 40);
  return () => clearInterval(id);
}
