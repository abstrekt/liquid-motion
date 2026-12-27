import type { ReactNode } from 'react';
import { Button } from './Button.tsx';
import type { IconLike } from './Icon.tsx';
import { type Props } from './shared.ts';
/** How loud it is now, 0 to 1, as five bars. A picture only: words next to it say what is happening. */
export declare function SoundBars({ level, className, style, ...rest }: Omit<Props<'span', {
    level: number;
}>, 'children'>): import("react").JSX.Element;
/** Starts and stops listening: the microphone for one message, or a conversation with `icon="audio-lines"`. While it is on, it shows how loud it hears. */
export declare function VoiceButton({ on, level, label, icon, kind, className, ...rest }: Omit<Props<typeof Button, {
    on?: boolean;
    level?: number; /** What a press does now. */
    label: string;
    icon?: IconLike;
}>, 'children' | 'wide'>): import("react").JSX.Element;
/** Words as they are heard. The newest ones are paler, because they may still change. */
export declare function LiveWords({ sure, guess, empty, className, ...rest }: Omit<Props<'p', {
    sure: string;
    guess: string; /** Before the first word. */
    empty?: ReactNode;
}>, 'children'>): import("react").JSX.Element;
/** The line of a spoken conversation: what is happening now, how loud, and the buttons that end it. `children` is the state in words. */
export declare function VoiceBar({ level, icon, actions, className, children, ...rest }: Props<'div', {
    level?: number;
    icon?: IconLike;
    actions?: ReactNode;
}>): import("react").JSX.Element;
