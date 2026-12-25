'use client';
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { reducedMotion, startMotion } from './movement.ts';

/** Put this once in the app to turn movement on: icons that play when their control is reached, markers that slide, panels that grow open. */
export function Motion() {
  useEffect(() => startMotion(), []);
  return null;
}

const useBrowserLayout = typeof document === 'undefined' ? useEffect : useLayoutEffect;
const NUMBER = /\d[\d,]*(?:\.\d+)?/;
/** The text of a number on its way up: `share` 0 to 1 of "1,204" or "92%". */
export function countText(text: string, share: number): string {
  const m = NUMBER.exec(text);
  if (!m || share >= 1) return text;
  const n = Number(m[0].replace(/,/g, '')) * Math.max(0, share);
  return text.slice(0, m.index) + (m[0].includes(',') ? Math.round(n).toLocaleString('en-GB') : n.toFixed(m[0].split('.')[1]?.length ?? 0)) + text.slice(m.index + m[0].length);
}
/** Counts up once, when it first shows. The page holds the final number from the start, and so does a screen reader. */
export function CountUp({ children: text }: { children: string }) {
  const shown = useRef<HTMLSpanElement>(null);
  useBrowserLayout(() => {
    const el = shown.current!;
    if (reducedMotion() || !NUMBER.test(text)) return;
    let frame = 0, start = 0;
    const step = (t: number) => { start ||= t; const x = Math.min(1, (t - start) / 600); el.textContent = countText(text, 1 - (1 - x) ** 3); if (x < 1) frame = requestAnimationFrame(step); };
    el.textContent = countText(text, 0);
    frame = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(frame); el.textContent = text; };
  }, []); // Once: a new number shows at once.
  return <><span className="ui-hidden">{text}</span><span aria-hidden ref={shown} style={{ fontVariantNumeric: 'tabular-nums' }}>{text}</span></>;
}

/** Rows marked data-glide="<id>" inside `ref` glide to their new places when `change` changes, for example after sorting. New ones fade in. */
export function useGlide(ref: RefObject<HTMLElement | null>, change: string) {
  const last = useRef<{ change: string; at: Map<string, DOMRect> }>(undefined);
  const rows = () => new Map([...(ref.current?.querySelectorAll<HTMLElement>('[data-glide]') ?? [])].map((e) => [e.dataset.glide!, e]));
  const places = () => new Map([...rows()].map(([id, e]) => [id, e.getBoundingClientRect()]));
  // Read during the render that changes the list, while the old rows are still on the page.
  if (typeof document !== 'undefined' && ref.current && last.current?.change !== change) last.current = { change, at: places() };
  useBrowserLayout(() => {
    const before = last.current?.at;
    if (!before?.size || reducedMotion()) return;
    for (const [id, e] of rows()) {
      const a = before.get(id), b = e.getBoundingClientRect();
      if (!a) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
      else if (Math.abs(a.left - b.left) >= 1 || Math.abs(a.top - b.top) >= 1) e.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    }
  }, [change]);
}
