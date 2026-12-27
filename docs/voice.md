# Voice

`@abstrekt/liquid-motion/voice` listens and speaks, without React and without a drawing. It sends nothing anywhere: your app
gives it the program that turns sound into words, and the one that turns words into sound.

## The microphone

```ts
import { openMicrophone } from '@abstrekt/liquid-motion/voice';
import recorder from '@abstrekt/liquid-motion/voice-recorder.js?url&no-inline'; // Vite; or copy the file to your own server

const open = () => openMicrophone({ recorder, rate: 16_000 });
```

TypeScript without Vite's own types needs one line for that import:
`declare module '*?url&no-inline' { const url: string; export default url; }`.

`voice-recorder.js` runs on the browser's audio thread, so it must be a file with an address. The sound is 16-bit samples, one
channel, kept in the page's memory until `take()` or `drop()`.

## Dictation

```ts
const listener = createListener({
  open,
  hear: (sound, { signal, final }) => words(sound, signal), // your own server
  onWords: ({ text }) => addToBox(text),
  liveMs: 1000, // words while speaking; leave it out for none
});
```

`listener.get()` is `{ phase, level, secs, live, problem }`, and `subscribe` fits React's `useSyncExternalStore`. Show it with
`VoiceButton` and `LiveWords`. A problem is a reason, such as `blocked` or `silent`: the app says it in its own words.

## A spoken conversation

```ts
const loop = createVoiceLoop({
  open, hear,
  answer: async (text, { signal, say }) => { for await (const sentence of ask(text, signal)) say(sentence); },
  make: async (sentence, signal) => clipOf(await speech(sentence, signal)), // { play, stop, level }
  onSpeech: () => getReady(),
});
```

| What happens | After |
|---|---|
| The words so far show | Every second of speech (`liveMs`) |
| The words are made in full; if the person goes on, they only show | 0.3 s of silence (`earlyMs`) |
| They are sent | 1 s of silence (`pauseMs`) |
| The answer falls silent because the person speaks | 0.3 s of speech (`cutMs`) |
| The answer is stopped | The first words heard over it |
| The conversation ends and the microphone closes | 60 s without speech (`nobodyMs`) |

A cough over an answer only pauses it: the sentence is read again. When the person goes on before the answer began, both parts
become one question, and `signal.reason` is `more`; after that it is `cut`, and `end` when the conversation was ended.

`level` of a clip is how loud it is now. The person must be louder than half of it, so the page doesn't answer its own voice.
Whether that is enough with your speakers is something to try by ear.
