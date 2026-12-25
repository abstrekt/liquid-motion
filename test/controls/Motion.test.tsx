import { useRef, useState } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Button, CountUp, Icon, Motion, SideEnd, SideItem, SideMenu, startMotion, Tabs, useGlide } from '../../src/react/index.ts';
import { icons, type IconName } from '../../src/react/icons.generated.ts';
import { iconMoves, LONGEST, ownMoves, playIcon } from '../../src/react/movement.ts';
import { countText } from '../../src/react/Motion.tsx';
import { box, keys, show } from './setup.tsx';

const names = Object.keys(icons) as IconName[];
const moving = (el: Element) => el.getAnimations({ subtree: true });
afterEach(() => { startMotion()(); vi.restoreAllMocks(); });
const askForLess = () => { const real = matchMedia.bind(window); vi.spyOn(window, 'matchMedia').mockImplementation((q) => (q.includes('reduced-motion: reduce') ? { ...real(q), matches: true } : real(q)) as MediaQueryList); };

it('every icon has a movement of its own lines, short, that ends at rest', async () => {
  await show(<div>{names.map((n) => <Icon key={n} name={n} />)}</div>);
  for (const name of names) {
    const icon = document.querySelector(`[data-icon="${name}"]`)!, lines = icon.querySelector('g')!.children.length;
    for (const [parts, , ms, wait = 0] of iconMoves[name]) { if (parts !== '*') expect([name, parts.every((p) => p < lines)]).toEqual([name, true]); expect(ms + wait).toBeLessThanOrEqual(LONGEST); }
    playIcon(icon);
    const all = moving(icon);
    expect([name, all.length > 0]).toEqual([name, true]);
    for (const a of all) { const last = (a.effect as KeyframeEffect).getKeyframes().at(-1)!; expect([name, last.transform === undefined || /^(none|rotate\((0|45|60|72|90|360|-360)deg\))$/.test(String(last.transform)), parseFloat(String(last.strokeDashoffset ?? 0))]).toEqual([name, true, 0]); a.cancel(); }
  }
});
it('is off until it is turned on', async () => {
  await show(<Button icon="bell">News</Button>);
  await userEvent.hover(page.getByRole('button'));
  expect(moving(page.getByRole('button').element().querySelector('svg')!)).toHaveLength(0);
});
it('once on, an icon plays when its control is reached, and the control itself stays where it is', async () => {
  await show(<><Motion /><button type="button">Before</button><Button icon="bell">News</Button><Button icon="bell" disabled>Off</Button></>);
  const news = page.getByRole('button', { name: 'News' }).element(), before = box(news);
  await userEvent.hover(news);
  await expect.poll(() => moving(news.querySelector('svg')!).length).toBeGreaterThan(0);
  expect(box(news)).toEqual(before);
  for (const a of moving(news)) a.finish();
  await userEvent.unhover(news);
  await page.getByRole('button', { name: 'Before' }).click();
  await keys('{Tab}');
  await expect.poll(() => moving(news.querySelector('svg')!).length).toBeGreaterThan(0);
  await userEvent.hover(page.getByRole('button', { name: 'Off' }), { force: true });
  expect(moving(page.getByRole('button', { name: 'Off' }).element().querySelector('svg')!)).toHaveLength(0);
});
it('nothing plays for a reader who asked for less movement', async () => {
  askForLess();
  await show(<><Motion /><Button icon="bell">News</Button><CountUp>1,204</CountUp></>);
  const news = page.getByRole('button').element();
  await userEvent.hover(news);
  expect(moving(news.querySelector('svg')!)).toHaveLength(0);
  expect(document.querySelector('[aria-hidden]:not(svg)')!.textContent).toBe('1,204');
});
it('the line under a tab and the pill of the slim menu slide to the new one', async () => {
  function Menu() { const [at, setAt] = useState('a'); return <SideMenu slim aria-label="Main">{['a', 'b'].map((k) => <SideItem key={k} href="#x" icon="house" current={at === k} onClick={(e) => { e.preventDefault(); setAt(k); }}>{k}</SideItem>)}<SideEnd><SideItem href="#x" icon="user">Me</SideItem></SideEnd></SideMenu>; }
  await show(<><Motion /><Tabs aria-label="T" tabs={[{ value: '1', label: 'One' }, { value: '2', label: 'Two' }]} /><Menu /></>);
  const slides = () => document.getAnimations().filter((a) => !(a instanceof CSSTransition) && !(a instanceof CSSAnimation)).map((a) => (a.effect as KeyframeEffect).pseudoElement).filter(Boolean);
  await page.getByRole('tab', { name: 'Two' }).click();
  await expect.poll(slides).toEqual(['::after']);
  for (const a of document.getAnimations()) a.finish();
  await page.getByRole('link', { name: 'b' }).click();
  await expect.poll(slides).toEqual(['::before']);
});
it('slim menu: 96 wide, the icon above its word, and a high count is cut short', async () => {
  await show(<SideMenu slim aria-label="Main"><SideItem href="#a" icon="inbox" count={140} current>Inbox</SideItem></SideMenu>);
  const item = page.getByRole('link').element(), icon = item.querySelector('svg')!.getBoundingClientRect(), word = item.querySelector('.ui-side-label')!.getBoundingClientRect();
  expect(page.getByRole('navigation').element().getBoundingClientRect().width).toBe(96);
  expect(icon.bottom).toBeLessThan(word.top);
  expect(item.textContent).toBe('Inbox99+');
});
it('a number counts up once, and is read out as the final number', async () => {
  expect([0, 0.5, 1].map((s) => countText('1,204 files', s))).toEqual(['0 files', '602 files', '1,204 files']);
  await show(<p><CountUp>92%</CountUp></p>);
  expect(document.querySelector('p .ui-hidden')!.textContent).toBe('92%');
  await expect.poll(() => document.querySelector('p [aria-hidden]')!.textContent).toBe('92%');
});
it('rows glide to their new places', async () => {
  function Rows() { const [up, setUp] = useState(true), ref = useRef<HTMLUListElement>(null); useGlide(ref, String(up)); return <><button type="button" onClick={() => setUp(!up)}>Turn</button><ul ref={ref}>{(up ? ['a', 'b'] : ['b', 'a']).map((k) => <li key={k} data-glide={k}>{k}</li>)}</ul></>; }
  await show(<Rows />);
  await page.getByRole('button').click();
  expect(document.querySelector('ul')!.getAnimations({ subtree: true }).length).toBe(2);
});

it('a drawing of your own moves too, by its name’s own move or as a whole', async () => {
  const svg = '<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
  await show(<div><Icon name="pause" svg={svg} /><Icon name="something-else" svg={svg} /><svg data-icon="music"><path d="M1 1h2" /></svg></div>);
  for (const icon of document.querySelectorAll('[data-icon]')) { playIcon(icon); expect([icon.getAttribute('data-icon'), moving(icon).length > 0]).toEqual([icon.getAttribute('data-icon'), true]); }
});
it('every move for an own drawing is short', () => {
  for (const [name, moves] of Object.entries(ownMoves)) for (const [, , ms, wait = 0] of moves) expect([name, ms + wait <= LONGEST]).toEqual([name, true]);
});
it('an icon that turns into news plays', async () => {
  startMotion();
  function Job() { const [done, setDone] = useState(false); return <><Icon name={done ? 'check' : 'clock'} /><Button onClick={() => setDone(true)}>Finish</Button></>; }
  await show(<Job />);
  await userEvent.click(page.getByRole('button'));
  await expect.poll(() => moving(document.querySelector('[data-icon="check"]')!).length).toBeGreaterThan(0);
});
