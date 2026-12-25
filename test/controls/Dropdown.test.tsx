import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Avatar, Dialog, Dropdown, Field } from '../../src/react/index.ts';
import { filterOptions, stepTo, typeTo } from '../../src/react/Dropdown.tsx';
import { focused, keys, show } from './setup.tsx';

const books = [{ value: 'a', label: 'Atlas', hint: 'Maps' }, { value: 'b', label: 'Birds', disabled: true }, { value: 'c', label: 'Cooking', hint: 'For two' }, { value: 'd', label: 'Clay' }].map((b) => ({ ...b, picture: <Avatar name={b.label} size="small" /> }));
const many = Array.from({ length: 20 }, (_, i) => ({ value: `${i}`, label: `Course ${i + 1}`, hint: i % 2 ? 'Short' : 'Long' }));
const shown = () => document.querySelector('.ui-dropdown-button .ui-dropdown-value')!.textContent;
const active = () => { const id = focused().getAttribute('aria-activedescendant'); return id ? document.getElementById(id)?.querySelector('.ui-dropdown-value')?.textContent : undefined; };

describe('which row is meant', () => {
  it('arrows go past what is off and stop at the ends', () => {
    expect(['ArrowDown', 'ArrowUp', 'Home', 'End', 'x'].map((k) => stepTo(books, 0, k))).toEqual([2, 0, 0, 3, null]);
    expect(stepTo(books, -1, 'ArrowDown')).toBe(0);
    expect(stepTo(books, 3, 'ArrowDown')).toBe(3);
    expect(stepTo(many as { disabled?: boolean }[], 2, 'PageDown')).toBe(9);
    expect(stepTo([], -1, 'ArrowDown')).toBe(-1);
  });
  it('letters find a name, and the same letter goes on to the next', () => {
    expect(typeTo(books, 'c', 0)).toBe(2);
    expect(typeTo(books, 'cc', 2)).toBe(3);
    expect(typeTo(books, 'cl', 2)).toBe(3);
    expect(typeTo(books, 'b', 0)).toBe(-1);
  });
  it('a search looks at the name and the hint, word by word', () => { expect(filterOptions(books, 'two cook').map((o) => o.label)).toEqual(['Cooking']); });
});

function Book({ onValue, options = books, start = 'a' }: { onValue?: (v: string) => void; options?: typeof books | typeof many; start?: string }) { return <Field label="Book" error="Pick one."><Dropdown options={options} defaultValue={start} onValue={onValue} name="book" /></Field>; }
it('has the row\'s name and its value, opens with an arrow and picks with Enter', async () => {
  const value = vi.fn();
  await show(<Book onValue={value} />);
  const box = page.getByRole('combobox', { name: 'Book' });
  await expect.element(box).toHaveAccessibleName('Book');
  expect(shown()).toBe('Atlas');
  await expect.element(box).toHaveAccessibleDescription('Pick one.');
  (box.element() as HTMLElement).focus();
  await keys('{ArrowDown}');
  await expect.element(box).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(active).toBe('Atlas');
  await keys('{ArrowDown}');
  await expect.poll(active).toBe('Cooking');
  await keys('{Enter}');
  expect(value).toHaveBeenCalledExactlyOnceWith('c');
  await expect.element(box).toHaveAttribute('aria-expanded', 'false');
  expect(shown()).toBe('Cooking');
  expect(focused()).toBe(box.element());
  expect((document.querySelector('input[name=book]') as HTMLInputElement).value).toBe('c');
});
it('keys pressed right after opening are not lost', async () => {
  await show(<Book />);
  const box = page.getByRole('combobox', { name: 'Book' }).element() as HTMLElement;
  box.focus();
  box.click();
  // The shortest gap there is between two keys. The browser says "open" only later than that.
  for (const k of ['ArrowDown', 'Enter']) { await Promise.resolve(); box.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); }
  await expect.poll(shown).toBe('Cooking');
  await expect.element(page.getByRole('combobox', { name: 'Book' })).toHaveAttribute('aria-expanded', 'false');
});
it('opens and closes with a press, and Space picks without opening it again', async () => {
  await show(<Book />);
  const box = page.getByRole('combobox', { name: 'Book' });
  await box.click();
  await expect.element(page.getByRole('listbox')).toBeVisible();
  await box.click();
  await expect.element(box).toHaveAttribute('aria-expanded', 'false');
  await box.click();
  await keys('d');
  await keys('{End} ');
  await expect.element(box).toHaveAttribute('aria-expanded', 'false');
  expect(shown()).toBe('Clay');
});
it('a long list can be searched, and says when nothing matches', async () => {
  await show(<Book options={many} start="4" />);
  const box = page.getByRole('combobox', { name: 'Book' });
  await box.click();
  const search = page.getByRole('combobox', { name: 'Search' });
  await expect.element(search).toHaveFocus();
  await userEvent.fill(search, 'short 12');
  await expect.poll(() => page.getByRole('option').elements().length).toBe(1);
  await userEvent.fill(search, 'zzz');
  await expect.element(page.getByText('No matches')).toBeVisible();
  await userEvent.fill(search, '20');
  await keys('{Enter}');
  await expect.poll(shown).toBe('Course 20');
  expect(focused()).toBe(box.element());
});
it('Escape closes the list but not the dialog around it, and it lies under its button', async () => {
  const close = vi.fn();
  function Pick() { const [v, setV] = useState('a'); return <Dialog open onClose={close} title="Pick"><Field label="Book"><Dropdown options={books} value={v} onValue={setV} /></Field></Dialog>; }
  await show(<Pick />);
  const box = page.getByRole('combobox', { name: 'Book' });
  await box.click();
  const a = box.element().getBoundingClientRect(), b = page.getByRole('listbox').element().closest('[popover]')!.getBoundingClientRect();
  expect([Math.round(b.left - a.left), Math.round(b.top - a.bottom)]).toEqual([0, 6]);
  await keys('{Escape}');
  await expect.element(box).toHaveAttribute('aria-expanded', 'false');
  expect(close).not.toHaveBeenCalled();
});
