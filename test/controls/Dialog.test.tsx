import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Button, Dialog, Field, TextBox } from '../../src/react/index.ts';
import { focused, keys, show } from './setup.tsx';

function Rename({ onSave = () => {}, closeOutside }: { onSave?: () => void; closeOutside?: boolean }) {
  const [open, setOpen] = useState(false), close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Rename</Button>
      <Dialog open={open} onClose={close} closeOutside={closeOutside} title="Rename file?" onSubmit={() => { onSave(); close(); }} actions={<><Button onClick={close}>Cancel</Button><Button type="submit" kind="primary">Rename file</Button></>}>
        <Field label="Name"><TextBox autoFocus defaultValue="notes.txt" /></Field>
      </Dialog>
    </>
  );
}
const open = async () => { await page.getByRole('button', { name: 'Rename' }).click(); await expect.element(page.getByRole('dialog', { name: 'Rename file?' })).toBeVisible(); };

it('opens with the focus inside, closes on Escape and gives the focus back', async () => {
  await show(<Rename />);
  await open();
  expect(focused().tagName).toBe('INPUT');
  await keys('{Escape}');
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  expect(focused().textContent).toBe('Rename');
});
it('keeps the focus inside', async () => {
  await show(<Rename />);
  await open();
  for (let i = 0; i < 6; i++) { await userEvent.tab(); expect(focused() === document.body || !!focused().closest('dialog')).toBe(true); }
});
it('Enter in a text box sends the form', async () => {
  const save = vi.fn();
  await show(<Rename onSave={save} />);
  await open();
  await keys('{Enter}');
  expect(save).toHaveBeenCalledOnce();
});
it('a press outside closes it only when asked for', async () => {
  const { rerender } = await show(<Rename />);
  await open();
  await userEvent.click(page.getByRole('dialog'), { position: { x: -30, y: -30 }, force: true });
  await expect.element(page.getByRole('dialog')).toBeVisible();
  await rerender(<div style={{ padding: 40, width: 600 }}><Rename closeOutside /></div>);
  await userEvent.click(page.getByRole('dialog'), { position: { x: -30, y: -30 }, force: true });
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
});
