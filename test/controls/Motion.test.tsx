import { useRef, useState, type ReactElement } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Button, Checkbox, CountUp, Dialog, Icon, Menu, Popover, SideSheet, Toasts, useToast, Motion, PageOutline, Segmented, SideEnd, SideItem, SideMenu, Slider, startMotion, Switch, Tabs, TextArea, TextBox, NumberBox, Search, useGlide } from '../../src/react/index.ts';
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
  const news = page.getByRole('button', { name: 'News' }).element(), at = () => { const e = news as HTMLElement; return [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight]; }, before = at();
  await userEvent.hover(news);
  await expect.poll(() => moving(news.querySelector('svg')!).length).toBeGreaterThan(0);
  // The layout place: the hover swell changes what is drawn, not where the control sits.
  expect(at()).toEqual(before);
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

const gel = (el: Element) => (el as HTMLElement).style.getPropertyValue('--ui-gel');
const Sliding = () => <><Motion /><Switch label="Email me" /><Segmented aria-label="Span" options={['Day', 'Week', 'Month'].map((l) => ({ value: l, label: l }))} defaultValue="Day" /><div style={{ width: 300 }}><Slider aria-label="Volume" defaultValue={20} /></div></>;
it('a switch, a segmented choice and a slider move as one outline, and leave nothing behind at rest', async () => {
  await show(<Sliding />);
  const toggle = page.getByRole('switch').element(), group = document.querySelector('.ui-segmented')!, slider = page.getByRole('slider').element() as HTMLElement;
  await userEvent.click(toggle);
  await userEvent.click(document.querySelectorAll('.ui-segmented label')[2]!);
  expect(gel(group)).toMatch(/^path\("M [^M]+Z"\)$/);
  slider.focus(); await keys('{End}');
  expect(gel(slider)).toMatch(/^path\("M [^M]+Z"\)$/);
  await vi.waitFor(() => { for (const el of [toggle, group, slider]) expect(gel(el)).toBe(''); }, 4000);
  expect(slider.style.getPropertyValue('--ui-gel-at')).toBe('');
});
it.each([['quick and thin', 3, .25], ['slow and thick', .25, 4]])('%s liquid still arrives', async (_, speed, viscosity) => {
  await show(<div style={{ '--ui-speed': speed, '--ui-viscosity': viscosity, '--ui-liquid': 2 } as React.CSSProperties}><Sliding /></div>);
  const toggle = page.getByRole('switch').element(), group = document.querySelector('.ui-segmented')!, slider = page.getByRole('slider').element() as HTMLInputElement, all = [toggle, group, slider];
  await userEvent.click(toggle); await userEvent.click(document.querySelectorAll('.ui-segmented label')[2]!); slider.focus(); await keys('{End}');
  let seen = 0;
  await vi.waitFor(() => { for (const el of all) if (gel(el)) { seen++; expect(gel(el)).not.toMatch(/NaN|Infinity/); } for (const el of all) expect(gel(el)).toBe(''); }, { interval: 16, timeout: 12000 });
  expect(seen).toBeGreaterThan(5);
}, 20000);
it('they go straight there for a reader who asked for less movement', async () => {
  askForLess();
  await show(<Sliding />);
  await userEvent.click(page.getByRole('switch').element());
  await userEvent.click(document.querySelectorAll('.ui-segmented label')[2]!);
  const slider = page.getByRole('slider').element() as HTMLElement;
  slider.focus(); await keys('{End}');
  expect(gel(page.getByRole('switch').element()) + gel(document.querySelector('.ui-segmented')!) + gel(slider)).toBe('');
});
const jelly = (el: Element) => el.getAnimations().filter((a) => a.id === 'ui-drop');
const pools = (el: Element) => el.querySelectorAll<HTMLCanvasElement>('canvas.ui-drops');
/** Where the waves are, in pixels of the control, and how strong the strongest is. */
const waves = (pool: HTMLCanvasElement) => {
  const { width: w, height: h } = pool, { data } = pool.getContext('2d')!.getImageData(0, 0, w, h), at = { x: 0, y: 0, all: 0, most: 0 };
  for (let i = 0; i < w * h; i++) { const n = data[i * 4 + 3]!; at.x += n * (i % w + .5) / w * pool.clientWidth; at.y += n * (Math.floor(i / w) + .5) / h * pool.clientHeight; at.all += n; at.most = Math.max(at.most, n); }
  return { x: at.x / at.all, y: at.y / at.all, most: at.most };
};
it('a press lets a drop fall where it was pressed, into one pool, and leaves nothing behind', async () => {
  await show(<><Motion /><Button>Save my changes</Button><Button disabled>Gone</Button></>);
  const [save, gone] = [...document.querySelectorAll<HTMLElement>('.ui-button')], at = save!.getBoundingClientRect(), before = save!.style.cssText;
  const press = (el: Element, x: number) => el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse', clientX: x, clientY: at.top + at.height / 2 }));
  press(save!, at.left + 24); press(save!, at.left + 24); press(gone!, at.left);
  expect(pools(save!)).toHaveLength(1); expect(pools(gone!)).toHaveLength(0);
  const pool = pools(save!)[0]!;
  await vi.waitFor(() => expect(waves(pool).most).toBeGreaterThan(8), { interval: 10 });
  expect(Math.abs(waves(pool).x - 24)).toBeLessThan(8); expect(Math.abs(waves(pool).y - at.height / 2)).toBeLessThan(4);
  await vi.waitFor(() => expect(pools(save!)).toHaveLength(0), { timeout: 4000 });
  expect(save!.style.cssText).toBe(before);
  save!.focus(); await userEvent.keyboard('{Enter}'); expect(pools(save!)).toHaveLength(1);
});
it('the waves around a mark make nothing scroll, and stay with the mark just picked', async () => {
  await show(<><Motion /><div id="box" style={{ overflow: 'auto', width: 120, height: 44 }}><div id="both" style={{ display: 'flex', justifyContent: 'space-between' }}><input type="checkbox" className="ui-checkbox" /><input type="checkbox" className="ui-checkbox" /></div></div></>);
  const box = document.querySelector('#box')!, [one, two] = [...box.querySelectorAll('input')], size = [box.scrollWidth, box.scrollHeight];
  const middle = (el: Element) => { const r = el.getBoundingClientRect(); return r.left + r.width / 2; };
  one!.click(); two!.click();
  expect(pools(box)).toHaveLength(1); expect([box.scrollWidth, box.scrollHeight]).toEqual(size);
  expect(Math.abs(middle(pools(box)[0]!) - middle(two!))).toBeLessThan(1);
  await vi.waitFor(() => expect(pools(box)).toHaveLength(0), { timeout: 4000 });
  expect(document.querySelector<HTMLElement>('#both')!.style.isolation).toBe('');
});
it('the thickest water calms down like any other', async () => {
  await show(<div style={{ '--ui-viscosity': 4, '--ui-liquid': 2 } as React.CSSProperties}><Motion /><Button>Save</Button></div>);
  const save = document.querySelector<HTMLElement>('.ui-button')!; save.focus(); await userEvent.keyboard('{Enter}');
  const pool = pools(save)[0]!, seen: number[] = [];
  await vi.waitFor(() => { seen.push(waves(pool).most); expect(pools(save)).toHaveLength(0); }, { interval: 16, timeout: 6000 });
  expect(Math.max(...seen)).toBeGreaterThan(8); expect(seen.at(-1)!).toBeLessThan(8);
});
it('the two dials set how much it gives and how long it takes, for the page or one part of it', async () => {
  await show(<><Motion /><div id="thick" style={{ '--ui-viscosity': 4 } as React.CSSProperties}><Checkbox label="Thick" /></div><Checkbox label="Plain" /><div style={{ '--ui-liquid': 0 } as React.CSSProperties}><Checkbox label="Stiff" /></div></>);
  const [thick, plain, stiff] = [...document.querySelectorAll<HTMLInputElement>('input')];
  for (const input of [thick!, plain!, stiff!]) input.click();
  const long = (el: Element) => Math.max(...jelly(el).map((a) => Number(a.effect!.getTiming().duration)));
  expect(long(thick!) / long(plain!)).toBeCloseTo((4 / 2.6) ** .4, 3);
  expect(jelly(stiff!)).toHaveLength(0); expect(pools(document.body)).toHaveLength(2);
});
it('the speed dial makes the same movement quicker or slower', async () => {
  const at = (speed: number) => ({ '--ui-speed': speed }) as React.CSSProperties;
  await show(<><Motion /><div style={at(2)}><Checkbox label="Quick" /></div><Checkbox label="Plain" /><div style={at(.5)}><Checkbox label="Slow" /></div></>);
  const [quick, plain, slow] = [...document.querySelectorAll('input')].map((input) => { input.click(); return Number(jelly(input)[0]!.effect!.getTiming().duration); });
  expect(plain! / quick!).toBeCloseTo(2, 3); expect(slow! / plain!).toBeCloseTo(2, 3);
});
/** The layers of liquid in it; one with a moving edge holds its canvas inside. */
const layers = (el: Element) => el.querySelectorAll<HTMLElement>('.ui-drops-body, .ui-drops:not(.ui-drops-body *)');
const pressAt = (el: Element, part = .3) => { const r = el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse', clientX: r.left + r.width * part, clientY: r.top + r.height / 2 })); };
it.each(['gel', 'bend', 'splash', 'spread'])('a press of the kind %s moves the edge, keeps the words, makes nothing scroll and leaves nothing behind', async (kind) => {
  await show(<div style={{ '--ui-press': kind, '--ui-speed': 3, overflow: 'auto', width: 260, height: 60 } as React.CSSProperties} id="box"><Motion /><Button>Save my changes</Button><Button aria-label="Close" style={{ width: 9, height: 9, minWidth: 0, minHeight: 0, padding: 0 }} /></div>);
  const box = document.querySelector('#box')!, [save, tiny] = [...box.querySelectorAll<HTMLElement>('.ui-button')], before = [save!, tiny!].map((el) => el.style.cssText), size = [box.scrollWidth, box.scrollHeight], shapes = new Set<string>();
  pressAt(save!); pressAt(save!, .8); pressAt(tiny!);
  expect(layers(save!)).toHaveLength(1); expect(save!.textContent).toBe('Save my changes');
  await vi.waitFor(() => {
    for (const el of layers(box)) { expect(el.style.clipPath).not.toMatch(/NaN|Infinity/); if (el.parentElement === save) shapes.add(el.style.clipPath); }
    expect([box.scrollWidth, box.scrollHeight]).toEqual(size); expect(layers(box)).toHaveLength(0);
  }, { interval: 16, timeout: 6000 });
  expect(shapes.size).toBeGreaterThan(5);
  expect([save!, tiny!].map((el) => el.style.cssText)).toEqual(before);
});
it.each(['gel', 'bend', 'splash', 'spread'])('a control without a fill shows its liquid for a press of the kind %s', async (kind) => {
  await show(<div style={{ '--ui-press': kind } as React.CSSProperties}><Motion /><Button style={{ background: 'none' }}>Save</Button></div>);
  const save = document.querySelector('.ui-button')!; pressAt(save);
  await vi.waitFor(() => expect(getComputedStyle(layers(save)[0]!).boxShadow).toMatch(/0\.0[3-9]/), { interval: 16 });
});
it('the words are sharp again as soon as the wave that bent them is gone', async () => {
  await show(<div style={{ '--ui-press': 'bend' } as React.CSSProperties}><Motion /><Button>Save</Button></div>);
  const save = document.querySelector<HTMLElement>('.ui-button')!; pressAt(save);
  await vi.waitFor(() => expect(save.style.filter).toContain('ui-lens'), { interval: 16 });
  await vi.waitFor(() => expect(save.style.filter).toBe(''), { interval: 16, timeout: 4000 });
  expect(layers(save)).toHaveLength(1);
  pressAt(save); await vi.waitFor(() => expect(save.style.filter).toContain('ui-lens'), { interval: 16 });
});
it('a splash rises where the dip was, also from a press on a rounded end, and stays inside its layer at the strongest setting', async () => {
  await show(<div style={{ '--ui-press': 'splash', '--ui-liquid': 2 } as React.CSSProperties}><Motion /><Button>Save the changes</Button></div>);
  const save = document.querySelector<HTMLElement>('.ui-button')!, box = save.getBoundingClientRect();
  const points = () => [...(save.querySelector<HTMLElement>('.ui-drops-body')?.style.clipPath ?? '').matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [+m[1]!, +m[2]!] as const);
  save.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse', clientX: box.left + 2, clientY: box.top + box.height / 2 }));
  let dip = 0, tip = 0, highest = Infinity;
  const rest = Math.min(...points().map((p) => p[1])), left = Math.min(...points().map((p) => p[0]));
  await vi.waitFor(() => {
    const now = points(), end = left + box.height / 2, near = now.filter((p) => Math.abs(p[0] - end) < 9 && p[1] < rest + 14);
    if (!tip && near.length) { const low = near.reduce((a, b) => (b[1] > a[1] ? b : a)); if (low[1] > rest + 3) dip = low[0]; }
    for (const p of now) if (p[1] < highest) { highest = p[1]; if (p[1] < rest - 12) tip = p[0]; }
    expect(tip && !now.length).toBe(true);
  }, { interval: 16, timeout: 5000 });
  expect(dip).toBeGreaterThan(0);
  expect(Math.abs(tip - dip)).toBeLessThan(9);
  expect(highest).toBeGreaterThan(0);
});
it('a splash is taller the higher it is pressed, and always inside its layer', async () => {
  const tallest = async (part: number) => {
    const el = document.querySelector<HTMLElement>('.ui-button')!, r = el.getBoundingClientRect();
    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse', clientX: r.left + r.width / 2, clientY: r.top + r.height * part }));
    let top = Infinity;
    await vi.waitFor(() => { const path = el.querySelector<HTMLElement>('.ui-drops-body')?.style.clipPath; for (const m of (path ?? '').matchAll(/-?[\d.]+ (-?[\d.]+)/g)) top = Math.min(top, +m[1]!); expect(path).toBeUndefined(); }, { interval: 16, timeout: 5000 });
    return top;
  };
  await show(<div style={{ '--ui-press': 'splash' } as React.CSSProperties}><Motion /><Button>Save the changes</Button></div>);
  const high = await tallest(.05), middle = await tallest(.5), low = await tallest(.95);
  expect(high).toBeGreaterThan(0); expect(middle - high).toBeGreaterThan(3); expect(low - middle).toBeGreaterThan(2);
});
it('a press can do nothing, and a kind nobody knows is the usual one', async () => {
  await show(<><Motion /><div style={{ '--ui-press': 'none' } as React.CSSProperties}><Button>Calm</Button><Checkbox label="Mail" /></div><div style={{ '--ui-press': 'lava' } as React.CSSProperties}><Button>Odd</Button></div></>);
  const [calm, odd] = [...document.querySelectorAll('.ui-button')], mail = document.querySelector('input')!;
  pressAt(calm!); mail.click(); pressAt(odd!);
  expect(layers(calm!)).toHaveLength(0); expect(jelly(mail)).toHaveLength(0); expect(pools(odd!)).toHaveLength(1);
});
it.each(['gel', 'bend', 'splash', 'spread'])('a press of the kind %s does not move for a reader who asked for less movement', async (kind) => {
  askForLess();
  await show(<div style={{ '--ui-press': kind } as React.CSSProperties}><Motion /><Button>Save</Button></div>);
  pressAt(document.querySelector('.ui-button')!); expect(layers(document.body)).toHaveLength(0);
});
it('the page can choose another kind while the liquid is still moving', async () => {
  await show(<div id="part" style={{ '--ui-press': 'gel' } as React.CSSProperties}><Motion /><Button>Save</Button></div>);
  const save = document.querySelector<HTMLElement>('.ui-button')!, before = save.style.cssText;
  pressAt(save); document.querySelector<HTMLElement>('#part')!.style.setProperty('--ui-press', 'rings'); pressAt(save);
  expect(layers(save)).toHaveLength(1); expect(save.querySelector('.ui-drops-body')).toBeNull();
  startMotion()(); await vi.waitFor(() => expect(layers(save)).toHaveLength(0), { timeout: 4000 }); expect(save.style.cssText).toBe(before);
});
it('a press makes no drop for a reader who asked for less movement', async () => {
  askForLess();
  await show(<><Motion /><Button>Save</Button><Checkbox label="Mail" /></>);
  await userEvent.click(page.getByRole('button')); document.querySelector('input')!.click();
  expect(pools(document.body)).toHaveLength(0); expect(jelly(document.querySelector('input')!)).toHaveLength(0);
});
it('a tap counts once it has ended, and a mark picked with a key starts at its own size', async () => {
  await show(<><Motion /><Button>Save</Button><Checkbox label="Mail" /></>);
  const save = document.querySelector('.ui-button')!, mail = document.querySelector('input')!;
  save.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
  expect(pools(save)).toHaveLength(0);
  save.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1, clientX: 5, clientY: 5 }));
  expect(pools(save)).toHaveLength(1);
  mail.focus(); await userEvent.keyboard(' ');
  expect(jelly(mail).flatMap((a) => (a.effect as KeyframeEffect).getKeyframes()).find((k) => k.scale)!.scale).toBe('1');
});
it('a tick is drawn as a tick from the start, never as another shape first', async () => {
  await show(<><Motion /><Checkbox label="Mail" /></>);
  const mail = document.querySelector('input')!; mail.click();
  const steps = mail.getAnimations({ subtree: true }).filter((a) => a.id.startsWith('ui-liquid')).flatMap((a) => (a.effect as KeyframeEffect).getKeyframes());
  expect(steps.length).toBeGreaterThan(0);
  expect(steps.filter((k) => 'mask' in k || 'maskImage' in k || String(k.clipPath ?? '').startsWith('path'))).toEqual([]);
});

const answer = (el: HTMLElement) => el.style.clipPath + el.style.backgroundImage;
it.each(['swell', 'ripple', 'follow'])('typing with %s answers at the text cursor, then leaves the box as it was', async (kind) => {
  await show(<div style={{ '--ui-typing': kind, '--ui-speed': 3, width: 300 } as React.CSSProperties}><Motion /><TextBox aria-label="Name" /><TextArea aria-label="Note" /></div>);
  for (const name of ['Name', 'Note']) {
    const box = page.getByLabelText(name).element() as HTMLInputElement;
    await userEvent.type(box, 'Hi you');
    await vi.waitFor(() => expect(answer(box)).not.toBe(''), { interval: 8 });
    expect(box.value).toBe('Hi you');
    await vi.waitFor(() => expect([answer(box), box.style.boxShadow]).toEqual(['', '']), { interval: 16, timeout: 5000 });
  }
  // What the words were measured with is gone too.
  expect(document.querySelectorAll('body > [aria-hidden=true]')).toHaveLength(0);
});
it.each(['ripple', 'follow'])('typing with %s shows in a box that has the keyboard, on top of its tint', async (kind) => {
  await show(<div style={{ '--ui-typing': kind, width: 300 } as React.CSSProperties}><Motion /><TextBox aria-label="Name" /><Search aria-label="Find" /><NumberBox aria-label="Count" /></div>);
  for (const name of ['Name', 'Find', 'Count']) {
    const input = page.getByLabelText(name).element() as HTMLInputElement, host = input.closest<HTMLElement>('.ui-search, .ui-number') ?? input;
    const rest = getComputedStyle(host).backgroundColor;
    await userEvent.click(input); await userEvent.keyboard('12');
    expect(input.matches(':focus-visible')).toBe(true);
    await vi.waitFor(() => expect(getComputedStyle(host).backgroundImage).toMatch(/^radial-gradient/), { interval: 8 });
    await vi.waitFor(() => expect(host.style.backgroundImage).toBe(''), { interval: 16, timeout: 5000 });
    expect(getComputedStyle(host).backgroundImage).toBe('none');
    expect(getComputedStyle(host).backgroundColor).not.toBe(rest);
  }
});
it('typing does nothing when it is set to none, nor for a reader who wants less movement', async () => {
  await show(<><Motion /><div style={{ '--ui-typing': 'none' } as React.CSSProperties}><TextBox aria-label="Plain" /></div><div style={{ '--ui-typing': 'swell' } as React.CSSProperties}><TextBox aria-label="Calm" /></div></>);
  const plain = page.getByLabelText('Plain').element() as HTMLElement, calm = page.getByLabelText('Calm').element() as HTMLElement;
  await userEvent.type(plain, 'a'); expect(answer(plain)).toBe('');
  askForLess(); await userEvent.type(calm, 'a'); expect(answer(calm)).toBe('');
});
it('a password is never written out to find the text cursor', async () => {
  await show(<div style={{ '--ui-typing': 'follow' } as React.CSSProperties}><Motion /><TextBox aria-label="Secret" type="password" /></div>);
  const box = page.getByLabelText('Secret').element() as HTMLInputElement, added: Node[] = [];
  const watch = new MutationObserver((list) => { for (const r of list) added.push(...r.addedNodes); }); watch.observe(document.body, { subtree: true, childList: true });
  await userEvent.type(box, 'abc'); await vi.waitFor(() => expect(answer(box)).not.toBe(''), { interval: 8 }); watch.disconnect();
  expect(added.some((n) => n.textContent?.includes('a'))).toBe(false);
});
it('a marker goes faster to a far item, so it takes hardly longer, and stays about its own size', async () => {
  const all = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  function Menu() { const [at, setAt] = useState('a'); return <SideMenu aria-label="Main">{all.map((k) => <SideItem key={k} href="#x" icon="house" current={at === k} onClick={(e) => { e.preventDefault(); setAt(k); }}>{k}</SideItem>)}</SideMenu>; }
  await show(<div style={{ width: 240 }}><Motion /><Menu /></div>);
  const items = [...document.querySelectorAll<HTMLElement>('.ui-side-item')], glide = async (i: number) => {
    items[i]!.click();
    const a = await vi.waitFor(() => { const found = moving(items[i]!).find((x) => x.id === 'ui-liquid'); expect(found).toBeDefined(); return found!; }, { interval: 8 });
    const tall = (a.effect as KeyframeEffect).getKeyframes().map((k) => parseFloat(String(k.height)));
    a.finish(); return { ms: Number(a.effect!.getTiming().duration), most: Math.max(...tall) / tall.at(-1)! };
  };
  const near = await glide(1), far = await glide(7);
  expect(far.ms).toBeLessThan(near.ms); expect(far.ms).toBeGreaterThanOrEqual(near.ms * .6); expect(far.most).toBeLessThan(2.3);
});
const kinds = ['none', 'rings', 'gel', 'bend', 'splash', 'spread'];
it.each([['ordinary', false], ['slim', true]])('the marker of an %s menu moves in its own way for every kind', async (_, slim) => {
  function Menu() { const [at, setAt] = useState('a'); return <SideMenu aria-label="Main" slim={slim}>{['a', 'b', 'c'].map((k) => <SideItem key={k} href="#x" icon="house" current={at === k} onClick={(e) => { e.preventDefault(); setAt(k); }}>{k}</SideItem>)}</SideMenu>; }
  await show(<div style={{ width: 240 }}><Motion />{kinds.map((k) => <div key={k} style={{ '--ui-press': k } as React.CSSProperties}><Menu /></div>)}</div>);
  const seen = new Set<string>();
  for (const menu of document.querySelectorAll('.ui-side-menu')) {
    const item = menu.querySelectorAll<HTMLElement>('.ui-side-item')[2]!; item.click();
    const a = await vi.waitFor(() => { const found = moving(item).find((x) => x.id === 'ui-liquid'); expect(found).toBeDefined(); return found!; }, { interval: 8 });
    const steps = (a.effect as KeyframeEffect).getKeyframes().map((k) => String(k.clipPath)), shape = steps.map((c) => c.replace(/[-\d.]+/g, ''));
    // Every step has the same commands, or the browser would jump between them instead of blending.
    expect(new Set(shape).size).toBe(1);
    seen.add(JSON.stringify((a.effect as KeyframeEffect).getKeyframes().map((k) => [k.clipPath, k.borderImageSource]))); a.finish();
  }
  expect(seen.size).toBe(kinds.length);
});
it('a segmented pill goes a little past its place and comes back, inside its track, for every kind', async () => {
  const Choice = ({ kind }: { kind: string }) => <Segmented aria-label={kind} defaultValue="a" options={['a', 'b', 'c'].map((k) => ({ value: k, label: `Part ${k}` }))} />;
  await show(<div><Motion />{kinds.map((k) => <div key={k} style={{ '--ui-press': k } as React.CSSProperties}><Choice kind={k} /></div>)}</div>);
  for (const group of document.querySelectorAll<HTMLElement>('.ui-segmented')) {
    const parts = [...group.querySelectorAll<HTMLElement>(':scope > .ui-choice')], kind = getComputedStyle(group).getPropertyValue('--ui-press').trim();
    for (const to of [1, 2]) {
      const reach: number[] = [], note = () => {
        const path = group.style.getPropertyValue('--ui-gel');
        if (path) reach.push(Math.max(...path.match(/-?[\d.]+/g)!.map(Number).filter((_, i) => i % 2 === 0)) + parts[to]!.offsetLeft);
      };
      // From here on every drawing is noted: a click may return only once the pill is on its way.
      const watch = new MutationObserver(note); watch.observe(group, { attributeFilter: ['style'] });
      await userEvent.click(parts[to]!);
      await vi.waitFor(() => { expect(reach.length).toBeGreaterThan(5); expect(group.style.getPropertyValue('--ui-gel')).toBe(''); }, { interval: 16, timeout: 5000 });
      watch.disconnect();
      const rest = parts[to]!.offsetLeft + parts[to]!.offsetWidth, most = Math.max(...reach);
      expect(most).toBeLessThanOrEqual(group.clientWidth + .5);
      if (to === 1) { if (kind !== 'spread') expect([kind, most - rest > 2]).toEqual([kind, true]); expect(most - rest).toBeLessThan(14); }
      expect(group.style.getPropertyValue('--ui-gel-fill')).toBe('');
    }
  }
});

it("a switch's thumb is painted once while its gel is drawn, so see-through paint shows nothing behind it", async () => {
  await show(<div><Motion /><Switch label="Email me" /></div>);
  const toggle = document.querySelector<HTMLInputElement>('.ui-switch')!, ground = () => getComputedStyle(toggle, '::before').backgroundColor;
  const seen: string[] = [], watch = new MutationObserver(() => { if (toggle.style.getPropertyValue('--ui-gel')) seen.push(ground()); });
  watch.observe(toggle, { attributeFilter: ['style'] });
  await userEvent.click(toggle);
  await vi.waitFor(() => { expect(seen.length).toBeGreaterThan(5); expect(toggle.style.getPropertyValue('--ui-gel')).toBe(''); }, { interval: 16, timeout: 5000 });
  watch.disconnect();
  expect(new Set(seen)).toEqual(new Set(['rgba(0, 0, 0, 0)']));
  // Landed, its own fill is back at once: fading in, the thumb would blink.
  expect(ground()).toBe(getComputedStyle(toggle, '::before').color);
});

it("a switch's thumb has a shape of its own for every kind, inside its track, both ways", async () => {
  await show(<div><Motion />{kinds.map((k) => <div key={k} style={{ '--ui-press': k } as React.CSSProperties}><Switch label={`Turn ${k}`} /></div>)}</div>);
  const seen = new Set<string>();
  for (const toggle of document.querySelectorAll<HTMLInputElement>('.ui-switch')) for (const on of [true, false]) {
    const drawn: [number, string][] = [], watch = new MutationObserver(() => { const path = toggle.style.getPropertyValue('--ui-gel'); if (path) drawn.push([toggle.checked ? 19 : 3, path + toggle.style.getPropertyValue('--ui-gel-fill')]); });
    watch.observe(toggle, { attributeFilter: ['style'] });
    await userEvent.click(toggle);
    await vi.waitFor(() => { expect(drawn.length).toBeGreaterThan(5); expect(toggle.style.getPropertyValue('--ui-gel')).toBe(''); }, { interval: 16, timeout: 5000 });
    watch.disconnect();
    // The outline is counted from where the thumb rests, which changes once it is switched.
    for (const [from, d] of drawn) {
      const n = d.match(/path\("([^"]+)/)![1]!.match(/-?[\d.]+/g)!.map(Number), x = n.filter((_, i) => i % 2 === 0), y = n.filter((_, i) => i % 2);
      expect(from + Math.min(...x)).toBeGreaterThanOrEqual(1); expect(from + Math.max(...x)).toBeLessThanOrEqual(toggle.offsetWidth - 1);
      expect(Math.min(...y)).toBeGreaterThanOrEqual(-3); expect(Math.max(...y)).toBeLessThanOrEqual(21);
    }
    if (on) { const paths = drawn.map(([, d]) => d), all = paths.join(''); seen.add(/radial/.test(all) ? 'ring' : paths.sort((a, b) => b.length - a.length)[0]!); }
    expect(toggle.style.getPropertyValue('--ui-gel-fill')).toBe('');
  }
  expect(seen.size).toBe(kinds.length);
});

/* Whatever opens comes in as the chosen liquid (arrive.ts) */
const KINDS = ['none', 'rings', 'gel', 'bend', 'splash', 'spread'];
function Opens({ what }: { what: 'sheet' | 'dialog' }) {
  const [open, setOpen] = useState(false), Panel = what === 'sheet' ? SideSheet : Dialog;
  return <><Button onClick={() => setOpen(true)}>Open it</Button><Panel open={open} onClose={() => setOpen(false)} title="Filters">Text</Panel></>;
}
function Tell() { const toast = useToast(); return <Button onClick={() => toast('Sent')}>Open it</Button>; }
const opening: Record<string, [ReactElement, string]> = {
  sheet: [<Opens what="sheet" />, '.ui-sheet'], dialog: [<Opens what="dialog" />, '.ui-dialog'],
  menu: [<Menu aria-label="File" items={[{ label: 'Rename' }, { label: 'Copy' }]} trigger={<Button>Open it</Button>} />, '.ui-menu'],
  popover: [<Popover title="Share" trigger={<Button>Open it</Button>}><p style={{ height: 80 }}>Text</p></Popover>, '.ui-popover'],
  toast: [<Toasts><Tell /></Toasts>, '.ui-toast'],
};
const comesIn = (el: Element) => el.getAnimations({ subtree: true }).filter((a) => a.id === 'ui-arrive' && (a.effect as KeyframeEffect).target === el);
async function openIt(ui: ReactElement, sel: string, kind: string) {
  const view = await show(<div style={{ '--ui-press': kind } as React.CSSProperties}><Motion />{ui}</div>);
  await page.getByRole('button', { name: 'Open it' }).click();
  await vi.waitFor(() => expect(comesIn(document.querySelector(sel)!).length).toBe(2));
  return { view, el: document.querySelector<HTMLElement>(sel)! };
}
it('on the glass look a panel gets a rim that bends once it has settled, which goes with it, and other looks get none', async () => {
  const [ui, sel] = opening.popover!, { palette } = document.documentElement.dataset;
  try {
    for (const look of ['glass', 'monsoon']) {
      document.documentElement.dataset.palette = look;
      const { view, el } = await openIt(ui, sel, 'bend');
      // On the way its colour is painted once, by the moving shape.
      if (look === 'glass') expect(getComputedStyle(el).backgroundColor).toBe('rgba(0, 0, 0, 0)');
      comesIn(el).forEach((a) => a.finish());
      if (look === 'glass') await vi.waitFor(() => expect(el.style.backdropFilter).toMatch(/ui-glass-/));
      else { await new Promise((r) => setTimeout(r, 120)); expect(el.style.backdropFilter).toBe(''); expect(getComputedStyle(el).backdropFilter).toBe('none'); }
      el.hidePopover();
      await vi.waitFor(() => { expect(document.querySelector('filter[id^=ui-glass-]')).toBeNull(); expect(el.style.backdropFilter + el.style.background).toBe(''); });
      await view.unmount();
    }
  } finally { if (palette) document.documentElement.dataset.palette = palette; else delete document.documentElement.dataset.palette; }
});
it('a glass panel that grows on its way in gets its glass only at the end, so it is never tinted twice', async () => {
  const [ui, sel] = opening.popover!, { palette } = document.documentElement.dataset;
  try {
    document.documentElement.dataset.palette = 'glass';
    const { view, el } = await openIt(ui, sel, 'gel'), first = comesIn(el)[0]!;
    el.append(Object.assign(document.createElement('div'), { style: 'height: 90px' }));
    await vi.waitFor(() => expect(comesIn(el)[0]).not.toBe(first));
    await new Promise((r) => setTimeout(r, 120));
    expect(comesIn(el)[0]!.playState).toBe('running'); expect(el.style.backdropFilter).toBe('');
    comesIn(el).forEach((a) => a.finish());
    await vi.waitFor(() => expect(el.style.backdropFilter).toMatch(/ui-glass-/));
    await view.unmount();
  } finally { if (palette) document.documentElement.dataset.palette = palette; else delete document.documentElement.dataset.palette; }
});
it.each(Object.keys(opening))('%s comes in differently for every kind, in one outline that never changes its number of points, and leaves nothing behind', async (what) => {
  const [ui, sel] = opening[what]!, ways = new Set<string>();
  for (const kind of KINDS) {
    const { view, el } = await openIt(ui, sel, kind);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const body = comesIn(el).find((a) => !(a.effect as KeyframeEffect).pseudoElement), steps = (body!.effect as KeyframeEffect).getKeyframes().map((k) => String(k.clipPath));
    expect(new Set(steps.map((s) => s.replace(/-?[\d.]+/g, '')).map((s) => s.replace(/\s+/g, ' '))).size, kind).toBe(1);
    // The last step is the panel as it lies there: up to its own bottom edge, also when its content came a moment later.
    const numbers = steps.at(-1)!.match(/-?[\d.]+/g)!.map(Number), downs = numbers.filter((_, i) => i % 2);
    expect(Math.abs(Math.max(...downs) - el.offsetHeight), kind).toBeLessThan(1.5);
    ways.add(steps.join() + (body!.effect as KeyframeEffect).getKeyframes().map((k) => k.borderImageSource).join());
    comesIn(el).forEach((a) => a.finish());
    await vi.waitFor(() => expect(comesIn(el).length).toBe(0));
    expect(el.style.clipPath + el.style.borderImage).toBe('');
    await view.unmount();
  }
  expect(ways.size).toBe(KINDS.length);
});
it('a panel that is stopped on its way and then grows makes no mistake', async () => {
  const wrong: string[] = [], hear = (e: ErrorEvent) => { wrong.push(e.message); e.preventDefault(); };
  window.addEventListener('error', hear);
  await show(<><Motion /><Dialog open onClose={() => undefined} title="Rename"><p id="more">Hi</p></Dialog></>);
  const el = document.querySelector('dialog')!;
  await vi.waitFor(() => el.getAnimations().find((a) => a.id === 'ui-arrive')!.cancel());
  document.querySelector<HTMLElement>('#more')!.style.height = '200px';
  await new Promise((r) => setTimeout(r, 300));
  window.removeEventListener('error', hear);
  expect(wrong).toEqual([]);
});

it('a panel just opens for whoever wants less movement', async () => {
  askForLess();
  await show(<><Motion /><Opens what="sheet" /></>);
  await page.getByRole('button', { name: 'Open it' }).click();
  const el = document.querySelector('.ui-sheet')!;
  await vi.waitFor(() => expect(el.matches(':modal')).toBe(true));
  await new Promise((r) => requestAnimationFrame(r));
  expect(comesIn(el).length).toBe(0);
});
it('the rows of a list that has just come rise in their own way for every kind', async () => {
  const ways = new Set<string>();
  function Late() { const [on, setOn] = useState(false); return <><Button onClick={() => setOn(true)}>Open it</Button>{on && <ul className="ui-arrive">{Array.from({ length: 12 }, (_, i) => <li key={i}>Row</li>)}</ul>}</>; }
  for (const kind of KINDS) {
    const view = await show(<div style={{ '--ui-press': kind } as React.CSSProperties}><Motion /><Late /></div>);
    await page.getByRole('button', { name: 'Open it' }).click();
    await vi.waitFor(() => expect(document.querySelectorAll('.ui-arrive > li').length).toBe(12));
    const rows = [...document.querySelectorAll('.ui-arrive > li')];
    await vi.waitFor(() => expect(comesIn(rows[0]!).length).toBe(1));
    expect(comesIn(rows[10]!).length).toBe(0);
    ways.add((comesIn(rows[0]!)[0]!.effect as KeyframeEffect).getKeyframes().map((k) => k.transform).join());
    await view.unmount();
  }
  expect(ways.size).toBe(KINDS.length);
});

it.each([['rings', 'ui-loading-rings'], ['gel', 'ui-loading-gel'], ['bend', 'ui-loading-bend'], ['splash', 'ui-loading-splash'], ['spread', 'ui-loading-spread'], ['none', 'ui-sweep']])('what is loading moves as %s, and follows the speed', async (press, name) => {
  await show(<div style={{ '--ui-loading': press, '--ui-speed': 2 } as React.CSSProperties}><PageOutline label="Loading" shape="list" /></div>);
  const outline = document.querySelector('.ui-outline')!, all = moving(outline) as CSSAnimation[];
  expect(all.map((a) => a.animationName)).toContain(name);
  expect(all.filter((a) => !a.animationName.startsWith(name === 'ui-sweep' ? 'ui-sweep' : 'ui-loading-'))).toEqual([]);
  expect(all[0]!.effect!.getComputedTiming().duration).toBeCloseTo((press === 'bend' ? 1.3 : 1) * (1300 + 200 * 2.6) / 2, 0);
});
