import { useLayoutEffect, useRef, type ReactNode } from 'react';

export type Force = 'hover' | 'press' | 'focus';
/** Shows what is inside as if it were hovered, pressed or focused. `on` says which element inside it is. */
export function As({ state, on, children }: { state: Force; on: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { ref.current!.querySelector(on)?.setAttribute('data-force', state); });
  return <div ref={ref} style={{ display: 'contents' }}>{children}</div>;
}
export const State = ({ name, width, children }: { name: string; width?: number | string; children: ReactNode }) => <div className="g-state" style={{ width }}><span className="g-name">{name}</span><div className="g-what">{children}</div></div>;
/** Rest, hover, pressed and keyboard focus of one control, then whatever else it has. */
export function Control({ id, name, on, focusOn = on, width, draw, more }: { id: string; name: string; on?: string; focusOn?: string; width?: number | string; draw?: (key: string) => ReactNode; more?: ReactNode }) {
  return (
    <section className="g-control" id={id} aria-label={name}>
      <h3 className="ui-text-heading-2">{name}</h3>
      <div className="g-states">
        {draw && <State name="Rest" width={width}>{draw('rest')}</State>}
        {draw && on && <State name="Hover" width={width}><As state="hover" on={on}>{draw('hover')}</As></State>}
        {draw && on && <State name="Pressed" width={width}><As state="press" on={on}>{draw('pressed')}</As></State>}
        {draw && focusOn && <State name="Keyboard focus" width={width}><As state="focus" on={focusOn}>{draw('focus')}</As></State>}
        {more}
      </div>
    </section>
  );
}
