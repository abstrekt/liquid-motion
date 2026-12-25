'use client';
import { useCallback } from 'react';
/** For a control that needs its element itself: fills its own ref and the one the project gave. */
export function useBothRefs(own, given) {
    return useCallback((el) => {
        own.current = el;
        if (typeof given === 'function') {
            const tidy = given(el);
            return () => { own.current = null; if (typeof tidy === 'function')
                tidy();
            else
                given(null); };
        }
        if (given)
            given.current = el;
        return () => { own.current = null; if (given)
            given.current = null; };
    }, [own, given]);
}
