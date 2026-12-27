'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from './Button.js';
import { showIcon } from './Icon.js';
import { cx } from './shared.js';
const BARS = [0.5, 0.8, 1, 0.75, 0.45];
/** How loud it is now, 0 to 1, as five bars. A picture only: words next to it say what is happening. */
export function SoundBars({ level, className, style, ...rest }) {
    // Speech is mostly below a third of the loudest, so the quiet part gets most of the height.
    return _jsx("span", { "aria-hidden": "true", ...rest, className: cx('ui-sound-bars', className), style: { ...style, '--ui-level': Math.min(1, Math.sqrt(Math.max(0, level)) * 1.4).toFixed(2) }, children: BARS.map((b, n) => _jsx("i", { style: { '--ui-bar': b } }, n)) });
}
/** Starts and stops listening: the microphone for one message, or a conversation with `icon="audio-lines"`. While it is on, it shows how loud it hears. */
export function VoiceButton({ on = false, level = 0, label, icon = 'mic', kind = 'quiet', className, ...rest }) {
    return _jsx(Button, { "aria-label": label, title: label, "aria-pressed": on, ...rest, kind: on ? 'primary' : kind, className: cx('ui-button-icon', className), children: on ? _jsx(SoundBars, { level: level }) : showIcon(icon) });
}
/** Words as they are heard. The newest ones are paler, because they may still change. */
export function LiveWords({ sure, guess, empty, className, ...rest }) {
    return _jsx("p", { ...rest, className: cx('ui-live-words', className), children: sure || guess ? _jsxs(_Fragment, { children: [sure, sure && guess && ' ', guess && _jsx("span", { children: guess })] }) : _jsx("span", { children: empty }) });
}
/** The line of a spoken conversation: what is happening now, how loud, and the buttons that end it. `children` is the state in words. */
export function VoiceBar({ level, icon, actions, className, children, ...rest }) {
    return _jsxs("div", { ...rest, className: cx('ui-voice-bar', className), children: [_jsx("span", { className: "ui-voice-bar-mark", children: level === undefined ? showIcon(icon ?? 'audio-lines') : _jsx(SoundBars, { level: level }) }), _jsx("span", { className: "ui-voice-bar-text", role: "status", children: children }), actions && _jsx("span", { className: "ui-voice-bar-actions", children: actions })] });
}
