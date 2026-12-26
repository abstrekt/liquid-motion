import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { leaves } from './arrive.ts';

/** What a panel holds: nothing while it is closed, and what it last held while it is on its way out. */
export function useKept(open: boolean, inside: ReactNode, panel: RefObject<HTMLElement | null>): ReactNode {
  const last = useRef(inside), [there, setThere] = useState(open);
  if (open) last.current = inside;
  useLayoutEffect(() => {
    if (open) return setThere(true);
    const ms = leaves(panel.current);
    if (!ms) return setThere(false);
    const timer = setTimeout(() => setThere(false), ms);
    return () => clearTimeout(timer);
  }, [open, panel]);
  return open ? inside : there ? last.current : null;
}
