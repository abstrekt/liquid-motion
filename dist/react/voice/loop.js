// A spoken conversation: it listens, a silence sends what was said, the answer is read aloud as it is written, and it listens again.
// Speaking while it talks stops it. No React, no browser and no server in here: the app hands over the microphone, the ears, the
// answer and the voice.
import { createEar, createLive, createStore, microphoneProblem, NO_WORDS, TICK_MS } from './hearing.js';
/** Kept from before somebody was heard, so the first sound of a word isn't lost. */
const BEFORE_MS = 500;
export function createVoiceLoop({ open, hear, answer, make, onSpeech, onNothing, pauseMs = 1000, earlyMs = 300, liveMs = 1000, cutMs = 300, nobodyMs = 60_000, maxSecs = 120, now = () => performance.now() }) {
    const OFF = { phase: 'off', level: 0, live: NO_WORDS, saying: '', problem: null, nobody: false }, { get, set, subscribe } = createStore(OFF);
    let mic = null, ear = createEar(), tick, run = 0;
    let since = 0, from = null, spokeAt = 0, loudMs = 0, earlier = '';
    let final = null, turn = null;
    const live = createLive({ hear, everyMs: liveMs, onWords: (w) => { giveWay(); set({ live: { sure: join(earlier, w.sure), guess: w.guess } }); } });
    const join = (a, b) => [a, b].filter(Boolean).join(' ');
    async function start() {
        if (get().phase !== 'off')
            return;
        const mine = ++run;
        set({ ...OFF, phase: 'asking' });
        let r;
        try {
            r = await open();
        }
        catch (e) {
            if (mine === run)
                set({ ...OFF, problem: microphoneProblem(e) });
            return;
        }
        if (mine !== run) {
            r.drop();
            return;
        }
        mic = r;
        ear = createEar();
        loudMs = 0;
        r.onEnded(() => { if (mic === r)
            end({ problem: { why: 'unplugged' } }); });
        listen();
        tick = setInterval(look, TICK_MS);
    }
    function end(how = {}) {
        run++;
        clearInterval(tick);
        hush();
        dropTurn('end');
        mic?.drop();
        mic = null;
        earlier = '';
        set({ ...OFF, ...how });
    }
    const hush = () => { live.stop(); final?.call.abort(); final = null; };
    function dropTurn(why) {
        const t = turn;
        turn = null;
        if (!t)
            return;
        t.call.abort(why);
        t.clip?.stop();
    }
    /** Waits for somebody to speak. */
    function listen() { hush(); since = now(); from = null; mic.cut(BEFORE_MS); set({ phase: 'listening', saying: '', live: NO_WORDS }); }
    /** Somebody speaks. The answer falls silent at once, and is dropped only when words were heard: a cough costs nothing. */
    function speech(t) {
        from = spokeAt = t;
        onSpeech?.();
        if (turn) {
            turn.held = true;
            turn.clip?.stop();
        }
        set({ phase: 'listening', saying: '', live: NO_WORDS });
    }
    function look() {
        const t = now(), { phase } = get(), level = mic.level(), loud = ear.speaks(level, turn?.clip ? turn.clip.level?.() ?? 0 : undefined);
        loudMs = loud ? loudMs + TICK_MS : 0;
        set({ level });
        if (phase === 'words') {
            if (loudMs >= cutMs) {
                hush();
                spokeAt = t;
                set({ phase: 'listening' });
            }
            return;
        } // went on after all
        if (from === null || phase !== 'listening') {
            if (loudMs >= (phase === 'listening' ? 2 * TICK_MS : cutMs))
                speech(t);
            else if (!loud) {
                mic.cut(BEFORE_MS);
                if (phase === 'listening' && t - since >= nobodyMs)
                    end({ nobody: true });
            }
            return;
        }
        if (loud) {
            spokeAt = t;
            if (final) {
                live.follow(final.call, final.text);
                final = null;
            }
        }
        const quiet = t - spokeAt;
        if (quiet >= pauseMs || t - from >= maxSecs * 1000)
            void send();
        else if (quiet >= earlyMs)
            hearAll();
        else
            live.look(t, mic.peek);
    }
    const hearAll = () => { if (!final) {
        live.stop(false);
        const call = new AbortController(), text = hear(mic.peek(), { signal: call.signal, final: true });
        text.catch(() => { });
        final = { call, text };
    } return final; };
    async function send() {
        const mine = hearAll();
        set({ phase: 'words' });
        let text;
        try {
            text = (await mine.text).trim();
        }
        catch (error) {
            if (final === mine)
                end({ problem: { why: 'hearing', error } });
            return;
        }
        if (final !== mine)
            return;
        final = null;
        live.stop();
        mic.cut(BEFORE_MS);
        from = null;
        if (text) {
            giveWay();
            const whole = join(earlier, text);
            earlier = '';
            ask(whole);
            return;
        }
        onNothing?.();
        if (turn) {
            turn.held = false;
            set({ phase: 'thinking', live: NO_WORDS });
            void speak(turn);
        }
        else if (earlier) {
            const again = earlier;
            earlier = '';
            ask(again);
        }
        else
            listen();
    }
    /** Words were heard over an answer. Before any of it was read, they belong to the question. */
    function giveWay() { if (turn) {
        earlier = turn.spoke ? '' : turn.text;
        dropTurn(turn.spoke ? 'cut' : 'more');
    } }
    function ask(text) {
        const mine = turn = { text, call: new AbortController(), queue: [], clip: null, whole: false, spoke: false, held: false, busy: false };
        set({ phase: 'thinking', saying: '', live: { sure: text, guess: '' } });
        const say = (sentence) => { if (turn !== mine || !sentence.trim())
            return; mine.queue.push({ text: sentence }); if (mine.clip && mine.queue.length === 2)
            void clipOf(mine, mine.queue[1]); void speak(mine); };
        answer(text, { signal: mine.call.signal, say }).then(() => { mine.whole = true; void speak(mine); }, (error) => { if (turn === mine)
            end({ problem: { why: 'answer', error } }); });
    }
    function clipOf(mine, s) { if (!s.clip) {
        s.clip = make(s.text, mine.call.signal);
        s.clip.catch(() => { });
    } return s.clip; }
    /** Reads the sentences in order; the next one is made while one plays, so there is no gap. */
    async function speak(mine) {
        if (mine.busy)
            return;
        mine.busy = true;
        const on = () => turn === mine && !mine.held;
        try {
            while (on() && mine.queue.length) {
                const s = mine.queue[0], clip = await clipOf(mine, s);
                if (!on())
                    break;
                mine.clip = clip;
                mine.spoke = true;
                set({ phase: 'speaking', saying: s.text });
                if (mine.queue[1])
                    void clipOf(mine, mine.queue[1]);
                await clip.play();
                mine.clip = null;
                if (!on()) {
                    s.clip = undefined;
                    break;
                } // read again from its start if that was only a noise
                mine.queue.shift();
            }
        }
        catch (error) {
            if (turn === mine)
                end({ problem: { why: 'voice', error } });
            return;
        }
        finally {
            mine.busy = false;
        }
        if (!on())
            return;
        if (mine.queue.length)
            void speak(mine);
        else if (mine.whole) {
            turn = null;
            listen();
        }
        else if (get().phase === 'speaking')
            set({ phase: 'thinking', saying: '' });
    }
    return {
        get, subscribe, start, end: () => end(),
        /** Not waiting for the silence: sends what was said, or stops the answer and listens. */
        next() {
            const { phase } = get();
            if (phase === 'listening' && from !== null)
                void send();
            else if (phase === 'thinking' || phase === 'speaking') {
                dropTurn('cut');
                listen();
            }
        },
    };
}
