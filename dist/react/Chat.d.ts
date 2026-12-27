import { type ReactNode } from 'react';
import { type IconLike } from './Icon.tsx';
import { type Tab } from './Moving.tsx';
import { type Props } from './shared.ts';
/** Scrolls inside its panel. With more below, its lower edge fades, so what waits there isn't missed. */
export declare function Scroller({ className, children, ref, onScroll, ...rest }: Props<'div', {
    'aria-label': string;
}>): import("react").JSX.Element;
export type ChatMessage = {
    id: string | number; /** written or said by the person using it */
    mine?: boolean;
    text: ReactNode; /** a small line above it */
    over?: ReactNode; /** what stands under it: buttons, a card */
    under?: ReactNode; /** still being written or said */
    soft?: boolean;
};
/** What was said, the newest in view. Only this part scrolls: the page never moves. `waiting` is how the answer stands while there is none. */
export declare function Messages({ messages, mineLabel, theirsLabel, empty, waiting, children, ...rest }: Omit<Props<typeof Scroller, {
    messages: ChatMessage[]; /** who speaks, read out before each message */
    mineLabel: string;
    theirsLabel: string; /** stands there before the first message */
    empty?: ReactNode;
    waiting?: ReactNode;
    children?: ReactNode;
}>, 'ref'>): import("react").JSX.Element;
export type Suggestion = {
    value: string;
    label: ReactNode;
    icon?: IconLike; /** a small line under it: what it costs, or why it is off */
    note?: ReactNode;
    disabled?: boolean;
};
/** Things the person may want next, ready to press. */
export declare function Suggestions({ items, onPick, disabled, className, ...rest }: Props<'div', {
    items: Suggestion[];
    onPick: (value: string) => void;
    disabled?: boolean;
    'aria-label': string;
}>): import("react").JSX.Element | null;
export type MessageBoxProps = Omit<Props<'textarea', {
    value: string;
    onValue: (value: string) => void;
    onSend: () => void;
    'aria-label': string;
    sendLabel: string;
    /** Shown once something is typed: what sending does or costs. */
    foot?: ReactNode;
    /** What goes along with the message. A press leaves it out. */
    about?: {
        text: ReactNode;
        removeLabel: string;
        onRemove: () => void;
    };
    /** Buttons before Send, like a microphone. */
    tools?: ReactNode;
    busy?: boolean;
    error?: ReactNode;
}>, 'defaultValue'>;
/** The box a message is typed in: one line at rest. Enter sends, Shift and Enter makes a new line. */
export declare function MessageBox({ value, onValue, onSend, sendLabel, foot, about, tools, busy, error, disabled, className, ref, onKeyDown, onChange, ...rest }: MessageBoxProps): import("react").JSX.Element;
/** Tabs in a panel that is as tall as its place, with something at its foot that stays whichever is open. `whole`: drawn as it is; everything else scrolls inside. */
export declare function TabPanel({ tabs, foot, className, 'aria-label': label, value, onValue, ...rest }: Props<'section', {
    tabs: (Tab & {
        label: string;
        whole?: boolean;
    })[];
    value?: string;
    onValue?: (value: string) => void;
    foot?: ReactNode;
    'aria-label': string;
}>): import("react").JSX.Element;
