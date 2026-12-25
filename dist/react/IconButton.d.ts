import { Button } from './Button.tsx';
import { type IconLike } from './Icon.tsx';
import { type Props } from './shared.ts';
type IconButtonProps = Omit<Props<typeof Button, {
    icon: IconLike; /** What it does. Read out, and shown when the pointer rests on it. */
    label: string;
}>, 'children' | 'wide'>;
export declare function IconButton({ icon, label, kind, className, ...rest }: IconButtonProps): import("react").JSX.Element;
/** Copies `text`, and says so for two seconds. */
export declare function CopyButton({ text, label, copiedLabel, kind, size, ...rest }: Omit<Props<typeof Button, {
    text: string;
    label?: string;
    copiedLabel?: string;
}>, 'children' | 'icon' | 'onClick'>): import("react").JSX.Element;
/** `external` opens a new tab, and says so. */
export declare function Link({ external, className, children, ...rest }: Props<'a', {
    external?: boolean;
}>): import("react").JSX.Element;
export {};
