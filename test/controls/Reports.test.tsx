import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Button, Choices, Dialog, ListRow, MultiChoices, Popover, Segmented, Select, SideItem, SideMenu, Steps, Tabs, Toasts, useToast } from '../../src/react/index.ts';
import { focused, keys, show } from './setup.tsx';

const color = (el: Element, pseudo?: string) => getComputedStyle(el, pseudo).backgroundColor;

it('slim menu: the count on the open page can be read', async () => {
  await show(<SideMenu slim aria-label="Main"><SideItem href="#a" current count={3}>Home</SideItem></SideMenu>);
  const count = document.querySelector('.ui-count')!, look = getComputedStyle(count);
  expect([look.color, look.backgroundColor]).toEqual(['rgb(255, 255, 255)', 'rgb(36, 87, 255)']);
});
it('aria-current="false" looks like no aria-current at all', async () => {
  const kinds: [string, string][] = [['ui-side-item', 'a'], ['ui-tab', 'a'], ['ui-page', 'a'], ['ui-row', 'a']];
  await show(<>{kinds.map(([c]) => <p key={c}><a className={c} href="#x">x</a><a className={c} href="#x" aria-current={false}>x</a><a className={c} href="#x" aria-current="page">x</a></p>)}</>);
  for (const p of document.querySelectorAll('p')) { const [none, off, on] = [...p.children].map((e) => [color(e), getComputedStyle(e).fontWeight, getComputedStyle(e, '::after').content].join()); expect([p.firstElementChild!.className, off]).toEqual([p.firstElementChild!.className, none]); expect(on).not.toBe(none); }
});
it('segmented: its words stay inside a narrow box', async () => {
  await show(<div style={{ width: 300 }}><Segmented aria-label="Effort" options={['Low', 'Medium', 'High'].map((l) => ({ value: l, label: l }))} defaultValue="Medium" /></div>);
  const box = page.getByRole('radiogroup').element();
  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  expect(box.getBoundingClientRect().width).toBeLessThanOrEqual(300);
  for (const w of box.querySelectorAll<HTMLElement>('.ui-steady')) expect([w.firstChild!.textContent, w.scrollWidth <= w.clientWidth]).toEqual([w.firstChild!.textContent, true]);
});
it('dialog: gives the focus back when it is taken off the page while open', async () => {
  function Page() { const [on, setOn] = useState(false); return <><Button onClick={() => setOn(true)}>Open</Button>{on && <Dialog open onClose={() => {}} title="Pick"><Button onClick={() => setOn(false)}>Gone</Button></Dialog>}</>; }
  await show(<Page />);
  await page.getByRole('button', { name: 'Open' }).click();
  await page.getByRole('button', { name: 'Gone' }).click();
  await expect.poll(() => focused().textContent).toBe('Open');
});
it('select: long words stop before the arrow', async () => {
  await show(<Select aria-label="A" wide style={{ maxWidth: 160 }} options={[{ value: 'a', label: 'A very long name that does not fit in this box' }]} />);
  const look = getComputedStyle(document.querySelector('select')!);
  expect([look.overflowX, look.getPropertyValue('overflow-clip-margin')]).toEqual(['clip', 'content-box']);
});
it('Return on a choice picks it and does not send the form', async () => {
  const send = vi.fn((e: { preventDefault: () => void }) => e.preventDefault()), one = vi.fn(), many = vi.fn();
  await show(<form onSubmit={send}><button type="button">Before</button><Choices aria-label="One" options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} onValue={one} /><MultiChoices aria-label="Many" options={[{ value: 'c', label: 'C' }]} onValue={many} /><button type="submit">Send</button></form>);
  await page.getByRole('button', { name: 'Before' }).click();
  await keys('{Tab}{Enter}');
  expect(one).toHaveBeenCalledExactlyOnceWith('a');
  await keys('{Tab}{Enter}');
  expect(many).toHaveBeenLastCalledWith(['c']);
  await keys('{Enter}');
  expect(many).toHaveBeenLastCalledWith([]);
  expect(send).not.toHaveBeenCalled();
});
it('popover: takes a width and a class, and grows as high as it needs', async () => {
  await show(<Popover trigger={<Button>Filters</Button>} title="Filters" width={480} className="mine"><div style={{ height: 520 }}>Four groups</div></Popover>);
  await page.getByRole('button').click();
  const at = document.querySelector('.ui-popover.mine')!;
  expect(at.getBoundingClientRect().width).toBe(480);
  expect(at.scrollHeight).toBeLessThanOrEqual(at.clientHeight);
});
it('toast: can be ended from code, and only that one', async () => {
  let end = () => {};
  function Send() { const toast = useToast(); return <Button onClick={() => { end = toast({ text: 'First', stay: true }); toast('Second'); }}>Send</Button>; }
  await show(<Toasts><Send /></Toasts>);
  await page.getByRole('button', { name: 'Send' }).click();
  await expect.poll(() => document.querySelectorAll('.ui-toast').length).toBe(2);
  end();
  await expect.poll(() => [...document.querySelectorAll('.ui-toast-text')].map((t) => t.textContent)).toEqual(['Second']);
  end();
});
it('steps: one to do again, and the open one apart from how far the work is', async () => {
  await show(<Steps current={2} open={0} steps={[{ label: 'Topic', href: '#a' }, { label: 'Script', state: 'again' }, { label: 'Make' }, { label: 'Post' }]} />);
  const all = [...document.querySelectorAll('.ui-step')];
  expect(all.map((s) => s.getAttribute('data-state'))).toEqual(['done', 'again', 'now', null]);
  expect(all.map((s) => s.getAttribute('aria-current'))).toEqual(['step', null, null, null]);
  expect(all.map((s) => s.textContent)).toEqual(['Topic, Done', 'Script, Do again', 'Make', 'Post']);
  expect(getComputedStyle(all[0]!).fontWeight).toBe('600');
  expect(getComputedStyle(all[2]!).fontWeight).toBe('400');
});
it('tabs and rows still show what is picked', async () => {
  await show(<><Tabs aria-label="T" tabs={[{ value: 'a', label: 'A' }]} /><ul><ListRow title="Row" href="#x" picked /></ul></>);
  expect(getComputedStyle(page.getByRole('tab').element()).fontWeight).toBe('600');
  expect(color(document.querySelector('.ui-row')!)).not.toBe('rgba(0, 0, 0, 0)');
  await userEvent.hover(document.querySelector('.ui-row')!);
});
