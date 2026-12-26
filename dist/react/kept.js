import { useLayoutEffect, useRef, useState } from 'react';
import { leaves } from './arrive.js';
/** What a panel holds: nothing while it is closed, and what it last held while it is on its way out. */
export function useKept(open, inside, panel) {
    const last = useRef(inside), [there, setThere] = useState(open);
    if (open)
        last.current = inside;
    useLayoutEffect(() => {
        if (open)
            return setThere(true);
        const ms = leaves(panel.current);
        if (!ms)
            return setThere(false);
        const timer = setTimeout(() => setThere(false), ms);
        return () => clearTimeout(timer);
    }, [open, panel]);
    return open ? inside : there ? last.current : null;
}
