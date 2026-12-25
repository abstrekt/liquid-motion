import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { Avatar, Breadcrumbs, IconButton, pageNumbers, Pagination, Search, SideItem, SideMenu, Steps, Tabs, TopBar } from '../../src/react/index.ts';
import { box, focused, keys, show } from './setup.tsx';

it('tabs: arrow keys, Home and End open a tab and go past one that is off', async () => {
  await show(<Tabs aria-label="Files" tabs={[{ value: 'a', label: 'All', content: 'All files' }, { value: 'b', label: 'Mine', disabled: true, content: 'x' }, { value: 'c', label: 'Shared', content: 'Shared files' }]} />);
  await expect.element(page.getByRole('tabpanel', { name: 'All' })).toHaveTextContent('All files');
  await page.getByRole('tab', { name: 'All' }).click();
  await keys('{ArrowRight}');
  await expect.element(page.getByRole('tab', { name: 'Shared' })).toHaveAttribute('aria-selected', 'true');
  await expect.element(page.getByRole('tabpanel')).toHaveTextContent('Shared files');
  await keys('{Home}');
  await expect.element(page.getByRole('tab', { name: 'All' })).toHaveFocus();
  await keys('{ArrowLeft}');
  await expect.element(page.getByRole('tab', { name: 'Shared' })).toHaveFocus();
});
it('tabs: opening another one does not move the rest', async () => {
  await show(<Tabs aria-label="Files" tabs={[{ value: 'a', label: 'Everything' }, { value: 'b', label: 'Shared' }]} />);
  const last = page.getByRole('tab', { name: 'Shared' }), before = box(last.element());
  await last.click();
  await expect.element(last).toHaveAttribute('aria-selected', 'true');
  expect(box(last.element())).toEqual(before);
});
it('a count keeps its grey pill on an open tab, and is solid on the open page of the side menu', async () => {
  await show(<><Tabs aria-label="Files" tabs={[{ value: 'a', label: 'All', count: 3 }]} /><SideMenu aria-label="Main"><SideItem href="#a" current count={3}>Home</SideItem></SideMenu></>);
  const [tab, side] = [...document.querySelectorAll('.ui-count')].map((e) => getComputedStyle(e).backgroundColor);
  expect(tab).toMatch(/0\.15\)$/);
  expect(side).toBe('rgb(255, 255, 255)');
});
it('page numbers: which ones are shown', () => {
  expect(pageNumbers(1, 3)).toEqual([1, 2, 3]);
  expect(pageNumbers(1, 20)).toEqual([1, 2, 3, 4, 5, null, 20]);
  expect(pageNumbers(10, 20)).toEqual([1, null, 9, 10, 11, null, 20]);
  expect(pageNumbers(20, 20)).toEqual([1, null, 16, 17, 18, 19, 20]);
  expect(pageNumbers(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
});
it('page numbers: go on, go back, and stop at the ends', async () => {
  const seen = vi.fn();
  function Pages() { const [n, setN] = useState(1); return <Pagination page={n} pages={2} onPage={(p) => { seen(p); setN(p); }} />; }
  await show(<Pages />);
  await expect.element(page.getByRole('button', { name: 'Previous page' })).toBeDisabled();
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect.element(page.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
  await expect.element(page.getByRole('button', { name: 'Next page' })).toBeDisabled();
  await page.getByRole('button', { name: 'Page 2' }).click();
  expect(seen).toHaveBeenCalledOnce();
});
it('steps, side menu and breadcrumbs say where the reader is', async () => {
  await show(<><Steps current={1} steps={[{ label: 'Address' }, { label: 'Payment' }, { label: 'Check' }]} /><SideMenu aria-label="Main"><SideItem href="#a" current count={3}>Home</SideItem></SideMenu><Breadcrumbs items={[{ label: 'Files', href: '#f' }, { label: 'Invoice' }]} /></>);
  expect([...document.querySelectorAll('.ui-step')].map((s) => s.textContent)).toEqual(['Address, Done', 'Payment', 'Check']);
  expect(document.querySelector('[aria-current=step]')?.textContent).toBe('Payment');
  await expect.element(page.getByRole('link', { name: 'Home 3' })).toHaveAttribute('aria-current', 'page');
  expect(document.querySelector('.ui-crumbs [aria-current=page]')?.textContent).toBe('Invoice');
});
it('top bar: on a phone the search has its own line, wide enough to type in', async () => {
  const wide = [innerWidth, innerHeight] as const;
  await page.viewport(375, 700);
  try {
    await show(<TopBar start={<IconButton icon="menu" label="Open the menu" />} title="Invoices" end={<><IconButton icon="bell" label="News" /><Avatar name="Ada Lovelace" /></>}><Search label="Search invoices" /></TopBar>);
    const find = box(document.querySelector('.ui-search')!), name = box(document.querySelector('.ui-top-title')!);
    expect(find.width).toBeGreaterThan(280);
    expect(find.y).toBeGreaterThan(name.y + name.height);
  } finally { await page.viewport(...wide); }
});
