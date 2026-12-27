// Speaking and listening without a drawing: `@abstrekt/liquid-motion/voice`. The buttons, bars and words that show it are in Voice.tsx.
export { createTape, openMicrophone } from './microphone.js';
export { createEar, liveWords, microphoneProblem, NO_WORDS } from './hearing.js';
export { createListener } from './listener.js';
export { createVoiceLoop } from './loop.js';
