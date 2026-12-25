import type { ReactNode } from 'react';
import { icons, type IconName } from './icons.generated.ts';
import { cx, type Props } from './shared.ts';

export type { IconName };
/** An icon's name, or an element of your own (another icon library, a picture). */
export type IconLike = IconName | Exclude<ReactNode, string>;

/** Hidden from screen readers unless it has a `label`. */
export function Icon({ name, size, label, className, ...rest }: Props<'svg', { name: IconName; size?: 'small' | 'large'; label?: string }>) {
  return (
    <svg
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      {...rest} data-icon={name} className={cx('ui-icon', size && `ui-icon-${size}`, className)}
    >
      <g dangerouslySetInnerHTML={{ __html: icons[name] }} />
    </svg>
  );
}
export const showIcon = (icon: IconLike | undefined, size?: 'small' | 'large') => (typeof icon === 'string' ? <Icon name={icon as IconName} size={size} /> : icon);
/** A word that turns bold when picked, with room kept for it. */
export const Steady = ({ text }: { text: string }) => <span className="ui-steady">{text}<span aria-hidden>{text}</span></span>;
