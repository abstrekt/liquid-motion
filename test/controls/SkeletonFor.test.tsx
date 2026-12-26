import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { Avatar, Button, Card, List, SkeletonFor } from '../../src/react/index.ts';
import { show } from './setup.tsx';

const shapes = () => [...document.querySelectorAll<HTMLElement>('.ui-skeleton-shapes > .ui-skeleton')];
const near = (a: DOMRect, b: DOMRect) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.width - b.width), Math.abs(a.height - b.height)) < 1.5;
const has = (el: Element) => shapes().some((s) => near(s.getBoundingClientRect(), el.getBoundingClientRect()));
let done: () => void;
function Guests() {
  const [loading, setLoading] = useState(true);
  done = () => setLoading(false);
  return <SkeletonFor loading={loading} label="Loading the guests"><Card title="Guests"><p style={{ width: 160 }}>Two nights by the sea, then the train</p><Avatar name="Maya Lind" /><Button>Invite</Button><div style={{ width: 120, height: 90, borderRadius: 18, overflow: 'hidden' }}><svg width="400" height="90" /></div></Card></SkeletonFor>;
}

it('has a shape where each picture, button and line of words will be', async () => {
  await show(<Guests />);
  const button = document.querySelector('.ui-button')!, avatar = document.querySelector('.ui-avatar')!, frame = document.querySelector('.ui-card svg')!.parentElement!;
  expect([has(button), has(avatar), has(frame)]).toEqual([true, true, true]);
  expect(shapes().find((s) => near(s.getBoundingClientRect(), frame.getBoundingClientRect()))!.style.borderRadius).toBe('18px');
  const text = document.querySelector('.ui-card p')!.getBoundingClientRect(), lines = shapes().map((s) => s.getBoundingClientRect()).filter((r) => r.top >= text.top && r.bottom <= text.bottom);
  expect(lines.length).toBeGreaterThan(1);
  for (const l of lines) expect(l.right).toBeLessThanOrEqual(text.right + 1);
  // The card keeps its own ground.
  expect(document.querySelectorAll('.ui-skeleton-shapes > :not(.ui-skeleton)').length).toBe(1);
});
it('nobody reaches what is not there yet, and nothing moves when it shows', async () => {
  await show(<Guests />);
  await expect.element(page.getByRole('status')).toHaveTextContent('Loading the guests');
  const invite = document.querySelector<HTMLElement>('.ui-button')!;
  invite.focus();
  expect(document.activeElement).not.toBe(invite);
  const at = document.querySelector('.ui-button')!.getBoundingClientRect();
  done();
  await vi.waitFor(() => expect(shapes().length).toBe(0));
  await expect.element(page.getByRole('button', { name: 'Invite' })).toBeVisible();
  expect([near(at, document.querySelector('.ui-button')!.getBoundingClientRect()), shapes().length, document.querySelector('.ui-skeleton-for')!.getAttribute('aria-busy')]).toEqual([true, 0, 'false']);
});
it('follows a change of size, and a list that was there does not arrive again', async () => {
  let ready: () => void;
  function Rows() { const [loading, setLoading] = useState(true); ready = () => setLoading(false); return <div data-testid="box" style={{ width: 500 }}><SkeletonFor loading={loading}><List className="ui-arrive"><li>One</li><li>Two</li></List><Button style={{ width: '100%' }}>Go</Button></SkeletonFor></div>; }
  await show(<Rows />);
  (page.getByTestId('box').element() as HTMLElement).style.width = '300px';
  await vi.waitFor(() => expect(has(document.querySelector('.ui-button')!)).toBe(true));
  ready!();
  await vi.waitFor(() => expect(shapes().length).toBe(0));
  expect(getComputedStyle(document.querySelector('.ui-arrive li')!).opacity).toBe('1');
});
