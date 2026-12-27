// The microphone, as samples kept in the page's memory until they are taken or dropped. It is asked for only when
// openMicrophone() is called, and nothing here sends the sound anywhere.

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
export function createTape(rate: number) {
  let blocks: Float32Array[] = [];
  const count = () => blocks.reduce((n, b) => n + b.length, 0);
  return {
    add: (b: Float32Array) => { blocks.push(b); },
    clear: () => { blocks = []; },
    cut(keepMs: number) {
      const keep = Math.round(keepMs / 1000 * rate);
      let extra = count() - keep, first = 0;
      while (first < blocks.length && extra >= blocks[first]!.length) extra -= blocks[first++]!.length;
      if (first) blocks = blocks.slice(first);
      if (extra > 0 && blocks[0]) blocks[0] = blocks[0].slice(extra);
    },
    sound(): Sound {
      const out = new Int16Array(count()); let at = 0;
      for (const b of blocks) for (const x of b) out[at++] = Math.max(-1, Math.min(1, x)) * 32767;
      return out;
    },
  };
}

export async function openMicrophone({ rate = 16_000, recorder }: MicrophoneOptions): Promise<Recording> {
  if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('no microphone here', 'NotSupportedError');
  // The browser takes away what its own speakers play, so an answer being read aloud isn't heard as the person speaking.
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  const off = () => stream.getTracks().forEach((t) => t.stop());
  let ctx: AudioContext | undefined;
  try {
    ctx = new AudioContext({ sampleRate: rate });
    await ctx.audioWorklet.addModule(recorder);
    const node = new AudioWorkletNode(ctx, 'voice-recorder', { numberOfOutputs: 0 }), tape = createTape(rate), open = ctx;
    let level = 0;
    node.port.onmessage = (e: MessageEvent<Float32Array>) => {
      tape.add(e.data);
      const now = Math.sqrt(e.data.reduce((s, x) => s + x * x, 0) / e.data.length);
      level = now > level ? now : level * 0.9 + now * 0.1; // up at once, down slowly, so the bars don't flicker
    };
    ctx.createMediaStreamSource(stream).connect(node);
    const end = () => { node.port.onmessage = null; off(); if (open.state !== 'closed') void open.close(); };
    return {
      level: () => level, peek: tape.sound, cut: tape.cut,
      take() { end(); const out = tape.sound(); tape.clear(); return out; },
      drop() { end(); tape.clear(); },
      onEnded(f) { stream.getAudioTracks()[0]?.addEventListener('ended', f); },
    };
  } catch (e) { off(); void ctx?.close(); throw e; }
}
