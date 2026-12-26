import { type ReactNode, type RefObject } from 'react';
/** What a panel holds: nothing while it is closed, and what it last held while it is on its way out. */
export declare function useKept(open: boolean, inside: ReactNode, panel: RefObject<HTMLElement | null>): ReactNode;
