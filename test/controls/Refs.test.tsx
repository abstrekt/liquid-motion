import { createRef, useState, type ReactNode } from 'react';
import { expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { Button, ButtonLink, Card, Checkbox, Combobox, DateBox, Dialog, Dropdown, Field, FileDrop, IconButton, ListRow, NumberBox, Popover, Search, Select, SideSheet, Slider, Switch, Table, TextArea, TextBox } from '../../src/react/index.ts';
import { focused, keys, show } from './setup.tsx';

const o = [{ value: 'a', label: 'A' }];
const all: [string, string, (ref: never) => ReactNode][] = [
  ['Button', 'BUTTON', (ref) => <Button ref={ref}>x</Button>], ['ButtonLink', 'A', (ref) => <ButtonLink ref={ref} href="#x">x</ButtonLink>], ['IconButton', 'BUTTON', (ref) => <IconButton ref={ref} icon="x" label="x" />],
  ['TextBox', 'INPUT', (ref) => <TextBox ref={ref} />], ['TextArea', 'TEXTAREA', (ref) => <TextArea ref={ref} />], ['NumberBox', 'INPUT', (ref) => <NumberBox ref={ref} />], ['Search', 'INPUT', (ref) => <Search ref={ref} />], ['DateBox', 'INPUT', (ref) => <DateBox ref={ref} />],
  ['Select', 'SELECT', (ref) => <Select ref={ref} options={o} />], ['Combobox', 'INPUT', (ref) => <Combobox ref={ref} options={o} />], ['Dropdown', 'BUTTON', (ref) => <Dropdown ref={ref} options={o} />], ['Slider', 'INPUT', (ref) => <Slider ref={ref} />],
  ['Checkbox', 'INPUT', (ref) => <Checkbox ref={ref} label="x" />], ['Switch', 'INPUT', (ref) => <Switch ref={ref} label="x" />], ['FileDrop', 'INPUT', (ref) => <FileDrop ref={ref} />], ['Card', 'SECTION', (ref) => <Card ref={ref}>x</Card>], ['Field', 'DIV', (ref) => <Field ref={ref} label="x"><TextBox /></Field>],
  ['Table', 'TABLE', (ref) => <Table ref={ref} caption="x" columns={[]} rows={[]} rowKey={() => ''} />], ['Dialog', 'DIALOG', (ref) => <Dialog ref={ref} open={false} onClose={() => {}} title="x" />], ['SideSheet', 'DIALOG', (ref) => <SideSheet ref={ref} open={false} onClose={() => {}} title="x" />],
  ['Popover', 'DIV', (ref) => <Popover ref={ref} trigger={<Button>x</Button>}>x</Popover>],
];
it('every control that promises a ref gives its element, and takes it back', async () => {
  const got: string[] = [];
  for (const [name, , draw] of all) { const ref = createRef<HTMLElement>(), view = await show(draw(ref as never)); got.push(`${name} ${ref.current?.tagName}`); await view.unmount(); if (ref.current) got.push(`${name} kept it`); }
  expect(got).toEqual(all.map(([name, tag]) => `${name} ${tag}`));
});
it('a ref can be a function, and is not called again on every change', async () => {
  const calls: (string | undefined)[] = [], ref = (el: HTMLElement | null) => { calls.push(el?.tagName); };
  function Page() { const [n, setN] = useState(0); return <><Button onClick={() => setN(n + 1)}>More {n}</Button><Search ref={ref} /><Checkbox ref={ref} label="x" partly={n % 2 === 1} /></>; }
  await show(<Page />);
  await page.getByRole('button').click();
  await expect.element(page.getByRole('button')).toHaveTextContent('More 1');
  expect(calls).toEqual(['INPUT', 'INPUT']);
  expect((page.getByRole('checkbox').element() as HTMLInputElement).indeterminate).toBe(true);
});
for (const [name, Box] of [['dialog', Dialog], ['side sheet', SideSheet]] as const) it(`${name}: opened with Return, removed by Escape, the focus is back on the button`, async () => {
  function Page() { const [open, setOpen] = useState(false); return <><Button onClick={() => setOpen(true)}>Open</Button>{open ? <Box open onClose={() => setOpen(false)} title="A"><TextBox aria-label="Name" /></Box> : null}</>; }
  await show(<Page />);
  (page.getByRole('button').element() as HTMLElement).focus();
  await keys('{Enter}');
  await expect.element(page.getByRole('dialog', { name: 'A' })).toBeVisible();
  await keys('{Escape}');
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  expect(focused().textContent).toBe('Open');
});
