'use client';
import { useCallback, type Ref, type RefObject } from 'react';

/** For a control that needs its element itself: fills its own ref and the one the project gave. */
export function useBothRefs<T>(own: RefObject<T | null>, given: Ref<T> | undefined) {
  return useCallback((el: T | null) => {
    own.current = el;
    if (typeof given === 'function') { const tidy = given(el); return () => { own.current = null; if (typeof tidy === 'function') tidy(); else given(null); }; }
    if (given) given.current = el;
    return () => { own.current = null; if (given) given.current = null; };
  }, [own, given]);
}
