// Runs on the browser's audio thread for microphone.ts: passes each block of samples to the page. A file of its own, because
// a page's security policy often allows scripts only from its own address.
registerProcessor('voice-recorder', class extends AudioWorkletProcessor {
  process([input]) { if (input[0]) this.port.postMessage(input[0].slice()); return true; }
});
