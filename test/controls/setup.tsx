import '../../dist/base.css';
import '../../dist/styles.css';
import type { ReactNode } from 'react';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';

export const show = (ui: ReactNode) => render(<div style={{ padding: 40, width: 600 }}>{ui}</div>);
export const keys = (text: string) => userEvent.keyboard(text);
export const box = (el: Element) => { const { x, y, width, height } = el.getBoundingClientRect(); return { x, y, width, height }; };
export const focused = () => document.activeElement as HTMLElement;
