import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { DateBox, Dialog, Combobox, Field, FileDrop, NumberBox, Search, Select, Slider } from '../../src/react/index.ts';
import { focused, keys, show } from './setup.tsx';

const fruit = [{ value: 'a', label: 'Apple' }, { value: 'x', label: 'Apricot', disabled: true }, { value: 'p', label: 'Pear' }, { value: 'm', label: 'Plum' }];

it('search: Escape and the cross empty it, and the focus stays in the box', async () => {
  const value = vi.fn();
  await show(<Search label="Search files" onValue={value} />);
  const box = page.getByRole('searchbox', { name: 'Search files' });
  await userEvent.type(box, 'ab');
  await keys('{Escape}');
  await expect.element(box).toHaveValue('');
  await userEvent.type(box, 'c');
  await page.getByRole('button', { name: 'Clear' }).click();
  expect(value.mock.calls.map(([v]) => v)).toEqual(['a', 'ab', '', 'c', '']);
  expect(focused()).toBe(box.element());
});
it('number box: buttons and arrow keys step inside the limits, and empty is null', async () => {
  const value = vi.fn();
  function Guests() { const [n, setN] = useState<number | null>(2); return <Field label="Guests"><NumberBox min={1} max={3} value={n ?? ''} onValue={(v) => { value(v); setN(v); }} /></Field>; }
  await show(<Guests />);
  const box = page.getByRole('spinbutton', { name: 'Guests' });
  await page.getByRole('button', { name: 'More' }).click();
  await page.getByRole('button', { name: 'More' }).click();
  await expect.element(box).toHaveValue(3);
  await userEvent.click(box);
  await keys('{ArrowDown}');
  await expect.element(box).toHaveValue(2);
  await userEvent.clear(box);
  expect(value).toHaveBeenLastCalledWith(null);
});
it('select: has the row\'s name, shows the placeholder, and gives the value', async () => {
  const value = vi.fn();
  await show(<Field label="Fruit" error="Pick one."><Select options={fruit} placeholder="Pick a fruit" onValue={value} /></Field>);
  const box = page.getByRole('combobox', { name: 'Fruit' });
  await expect.element(box).toHaveValue('');
  await expect.element(box).toHaveAccessibleDescription('Pick one.');
  await userEvent.selectOptions(box, 'Pear');
  expect(value).toHaveBeenCalledWith('p');
});
it('select: is not faded when only one of its options is off', async () => {
  await show(<Select aria-label="Fruit" options={fruit} />);
  expect(getComputedStyle(document.querySelector('.ui-select')!).opacity).toBe('1');
});
it('date box gives YYYY-MM-DD', async () => {
  const value = vi.fn();
  await show(<Field label="Day"><DateBox onValue={value} /></Field>);
  await userEvent.fill(page.getByLabelText('Day'), '2027-03-14');
  expect(value).toHaveBeenLastCalledWith('2027-03-14');
});
it('slider: arrow keys move it, and the value is read out in words', async () => {
  await show(<Field label="Volume"><Slider defaultValue={40} valueText={(v) => `${v} percent`} /></Field>);
  const box = page.getByRole('slider', { name: 'Volume' });
  (box.element() as HTMLElement).focus();
  await keys('{ArrowRight}{ArrowRight}');
  await expect.element(box).toHaveAttribute('aria-valuetext', '42 percent');
});
it('file drop gives the files and shows their names', async () => {
  const files = vi.fn();
  await show(<FileDrop onFiles={files} />);
  await userEvent.upload(page.getByLabelText(/Choose a file/), new File(['x'], 'photo.png', { type: 'image/png' }));
  await expect.element(page.getByText('photo.png')).toBeVisible();
  expect(files.mock.calls[0]![0][0].name).toBe('photo.png');
});

function Fruit({ onValue }: { onValue?: (v: string) => void }) { return <Field label="Fruit"><Combobox options={fruit} defaultValue="m" onValue={onValue} name="fruit" /></Field>; }
it('combobox: typing narrows, arrows skip what is off, Enter picks', async () => {
  const value = vi.fn();
  await show(<Fruit onValue={value} />);
  const box = page.getByRole('combobox', { name: 'Fruit' });
  await expect.element(box).toHaveValue('Plum');
  await userEvent.fill(box, 'ap');
  await expect.poll(() => page.getByRole('option').elements().length).toBe(2);
  await userEvent.fill(box, '');
  await keys('{ArrowDown}');
  expect(document.getElementById(box.element().getAttribute('aria-activedescendant')!)?.textContent).toBe('Pear');
  await keys('{Enter}');
  expect(value).toHaveBeenCalledWith('p');
  await expect.element(box).toHaveValue('Pear');
  await expect.element(box).toHaveAttribute('aria-expanded', 'false');
  expect(new FormData((() => { const f = document.createElement('form'); f.append(...[...document.querySelectorAll('input[type=hidden]')].map((n) => n.cloneNode() as Node)); return f; })()).get('fruit')).toBe('p');
});
it('combobox: leaving it without a pick puts the old text back, and says when nothing matches', async () => {
  await show(<><Fruit /><button type="button">Next</button></>);
  const box = page.getByRole('combobox', { name: 'Fruit' });
  await userEvent.fill(box, 'zzz');
  await expect.element(page.getByRole('status')).toHaveTextContent('No matches');
  await userEvent.tab();
  expect(focused().textContent).toBe('Next');
  await expect.element(box).toHaveValue('Plum');
});
it('combobox: its list lies on its box, and Escape closes the list but not the dialog', async () => {
  const close = vi.fn();
  await show(<Dialog open onClose={close} title="Pick"><Fruit /></Dialog>);
  const box = page.getByRole('combobox', { name: 'Fruit' });
  await userEvent.click(box);
  const list = page.getByRole('listbox');
  await expect.element(list).toBeVisible();
  const a = box.element().getBoundingClientRect(), b = list.element().getBoundingClientRect();
  expect(Math.round(b.left)).toBe(Math.round(a.left));
  expect(Math.round(b.top - a.bottom)).toBe(6);
  expect(Math.round(b.width)).toBeGreaterThanOrEqual(Math.round(a.width));
  await keys('{Escape}');
  await expect.element(box).toHaveAttribute('aria-expanded', 'false');
  expect(close).not.toHaveBeenCalled();
  await keys('{Escape}');
  expect(close).toHaveBeenCalledOnce();
});
