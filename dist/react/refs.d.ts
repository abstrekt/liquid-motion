import { type Ref, type RefObject } from 'react';
/** For a control that needs its element itself: fills its own ref and the one the project gave. */
export declare function useBothRefs<T>(own: RefObject<T | null>, given: Ref<T> | undefined): (el: T | null) => () => void;
