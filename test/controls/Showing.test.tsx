import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { Avatar, Chip, CopyButton, ErrorView, ListRow, Notice, Progress, Table, type Sort } from '../../src/react/index.ts';
import { show } from './setup.tsx';

const rows = [{ id: '1', name: 'Ada', files: 3 }, { id: '2', name: 'Grace', files: 1 }];
const columns = [{ key: 'name', label: 'Name', sortable: true }, { key: 'files', label: 'Files', align: 'end' as const }];

it('table: asks for the other way round when the same heading is pressed again', async () => {
  const ask = vi.fn();
  function People() { const [sort, setSort] = useState<Sort>(); return <Table caption="People" columns={columns} rows={rows} rowKey={(r) => r.id} sort={sort} onSort={(s) => { ask(s); setSort(s); }} />; }
  await show(<People />);
  await page.getByRole('button', { name: 'Name' }).click();
  await expect.element(page.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'ascending');
  await page.getByRole('button', { name: 'Name' }).click();
  expect(ask.mock.calls.map(([s]) => s.way)).toEqual(['ascending', 'descending']);
});
it('table: picks a row, some and all', async () => {
  function People() { const [picked, setPicked] = useState<string[]>([]); return <><Table caption="People" columns={columns} rows={rows} rowKey={(r) => r.id} rowName={(r) => r.name} picked={picked} onPicked={setPicked} /><output>{picked.join()}</output></>; }
  await show(<People />);
  await page.getByRole('checkbox', { name: 'Pick Grace' }).click();
  await expect.element(page.getByRole('status')).toHaveTextContent('2');
  const all = page.getByRole('checkbox', { name: 'Pick every row' });
  expect((all.element() as HTMLInputElement).indeterminate).toBe(true);
  await all.click();
  await expect.element(page.getByRole('status')).toHaveTextContent('2,1');
  await expect.element(page.getByRole('row', { name: /Ada/ })).toHaveAttribute('aria-selected', 'true');
});
it('table: says when it is loading and when it is empty', async () => {
  await show(<><Table caption="A" columns={columns} rows={[]} rowKey={() => ''} loading={2} /><Table caption="B" columns={columns} rows={[]} rowKey={() => ''} empty="No people yet." /></>);
  await expect.element(page.getByRole('table', { name: 'A' })).toHaveAttribute('aria-busy', 'true');
  await expect.element(page.getByText('No people yet.')).toBeVisible();
});
it('copy button copies, says so, and keeps its size', async () => {
  const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
  await show(<CopyButton text="npm test" />);
  // Layout size, which the swell of a hover doesn't change.
  const size = (el: Element) => [(el as HTMLElement).offsetWidth, (el as HTMLElement).offsetHeight];
  const button = page.getByRole('button'), before = size(button.element());
  await button.click();
  expect(write).toHaveBeenCalledWith('npm test');
  await expect.element(page.getByRole('status')).toHaveTextContent('Copied');
  expect(size(button.element())).toEqual(before);
  write.mockRejectedValue(new Error('refused'));
});
it('copy button does not claim a copy that was refused', async () => {
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('refused'));
  await show(<CopyButton text="x" />);
  await page.getByRole('button').click();
  await expect.element(page.getByRole('status')).toHaveTextContent('');
});
it('avatar: letters when there is no picture or it fails', async () => {
  await show(<><Avatar name="Ada King Lovelace" /><Avatar name="Grace" src="data:image/png;base64,broken" /></>);
  await expect.element(page.getByRole('img', { name: 'Ada King Lovelace' })).toHaveTextContent('AL');
  await expect.element(page.getByText('G', { exact: true })).toBeVisible();
});
it('chip, list row, notice, error view and progress do what they say', async () => {
  const remove = vi.fn(), open = vi.fn(), retry = vi.fn(), close = vi.fn();
  await show(<><Chip onRemove={remove}>Fruit</Chip><ul><ListRow title="Invoice" picked onClick={open} /></ul><Notice tone="red" title="Refused" onClose={close} /><ErrorView title="Didn't load" onRetry={retry} /><Progress label="Uploading" value={4} max={10} valueText="4 of 10" /></>);
  await page.getByRole('button', { name: 'Remove Fruit' }).click();
  await page.getByRole('button', { name: 'Invoice' }).click();
  await page.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Try again' }).click();
  for (const f of [remove, open, retry, close]) expect(f).toHaveBeenCalledOnce();
  await expect.element(page.getByRole('button', { name: 'Invoice' })).toHaveAttribute('aria-pressed', 'true');
  await expect.element(page.getByRole('progressbar', { name: 'Uploading' })).toHaveAttribute('aria-valuetext', '4 of 10');
  expect(page.getByRole('alert').elements()).toHaveLength(2);
});
