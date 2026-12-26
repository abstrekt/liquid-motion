import { type Props } from './shared.ts';
/**
 * Loading shapes that match what will come, because they are taken from it. Draw the real thing inside, with a few sample
 * values while its data is on the way: nobody sees or reaches it until `loading` is false, and nothing jumps when it shows.
 * `label` is for screen readers.
 */
export declare function SkeletonFor({ loading, label, className, children, ...rest }: Props<'div', {
    loading: boolean;
    label?: string;
}>): import("react").JSX.Element;
