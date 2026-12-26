import { useState } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Button, Menu, Popover, SideSheet, Toasts, Tooltip, useToast } from '../../src/react/index.ts';
import { focused, keys, show } from './setup.tsx';

afterEach(() => { vi.useRealTimers(); });

const file = (rename = () => {}, remove = () => {}) => <Menu aria-label="File" trigger={<Button>File</Button>} items={[{ label: 'Rename', onPick: rename }, { label: 'Move', disabled: true }, 'line', { label: 'Delete', danger: true, onPick: remove }]} />;
it('menu: opens on its first item, arrows skip what is off, Escape gives the focus back', async () => {
  await show(file());
  await page.getByRole('button', { name: 'File' }).click();
  await expect.poll(() => focused().textContent).toBe('Rename');
  await keys('{ArrowDown}');
  expect(focused().textContent).toBe('Delete');
  await keys('{ArrowDown}');
  expect(focused().textContent).toBe('Rename');
  await keys('d');
  expect(focused().textContent).toBe('Delete');
  await keys('{Escape}');
  await expect.element(page.getByRole('button', { name: 'File' })).toHaveAttribute('aria-expanded', 'false');
  expect(focused().textContent).toBe('File');
});
it('menu: picking closes it, and it lies under its button', async () => {
  const rename = vi.fn();
  await show(file(rename));
  const button = page.getByRole('button', { name: 'File' });
  await button.click();
  const a = button.element().getBoundingClientRect(), b = page.getByRole('menu').element().getBoundingClientRect();
  // + 0 turns -0 into 0: the swollen button's edge sits a fraction of a pixel outside the menu's.
  expect([Math.round(b.left - a.left) + 0, Math.round(b.top - a.bottom)]).toEqual([0, 6]);
  await keys('{Enter}');
  expect(rename).toHaveBeenCalledOnce();
  await expect.element(button).toHaveAttribute('aria-expanded', 'false');
});
it('popover: closes from inside and on a press outside', async () => {
  await show(<><Popover title="Share" trigger={<Button>Share</Button>}>{(close) => <Button onClick={close}>Done</Button>}</Popover><div style={{ height: 300 }} /><p>Elsewhere</p></>);
  const button = page.getByRole('button', { name: 'Share' });
  await button.click();
  await expect.element(page.getByRole('dialog', { name: 'Share' })).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect.element(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await page.getByText('Elsewhere').click();
  await expect.element(button).toHaveAttribute('aria-expanded', 'false');
});
it('tooltip: shows on keyboard focus, describes the button, and Escape hides it', async () => {
  await show(<Tooltip text="Only you can see this"><Button>Private</Button></Tooltip>);
  await userEvent.tab();
  await expect.element(page.getByRole('button')).toHaveAccessibleDescription('Only you can see this');
  await expect.element(page.getByRole('tooltip')).toBeVisible();
  await keys('{Escape}');
  await expect.poll(() => document.querySelector('[role=tooltip]')!.matches(':popover-open')).toBe(false);
});
it('side sheet: lies at the right edge, and closes with its cross', async () => {
  function Filters() { const [open, setOpen] = useState(true); return <SideSheet open={open} onClose={() => setOpen(false)} title="Filters">Words</SideSheet>; }
  await show(<Filters />);
  const at = page.getByRole('dialog', { name: 'Filters' }).element().getBoundingClientRect();
  expect([Math.round(at.right), Math.round(at.height)]).toEqual([innerWidth, innerHeight]);
  await page.getByRole('button', { name: 'Close' }).click();
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
});

function Send({ undo }: { undo?: () => void }) { const toast = useToast(); return <Button onClick={() => toast(undo ? { text: 'Sent', action: { label: 'Undo', onPress: undo } } : 'Saved')}>Send</Button>; }
it('toast: sits 24 from the bottom right, and its action works once', async () => {
  const undo = vi.fn();
  await show(<Toasts><Send undo={undo} /></Toasts>);
  await page.getByRole('button', { name: 'Send' }).click();
  await expect.poll(() => document.querySelector('.ui-toasts')!.textContent).toContain('Sent');
  await Promise.all(document.querySelector('.ui-toast')!.getAnimations().map((a) => a.finished));
  const at = document.querySelector('.ui-toast')!.getBoundingClientRect();
  expect([Math.round(innerWidth - at.right), Math.round(innerHeight - at.bottom)]).toEqual([24, 24]);
  await page.getByRole('button', { name: 'Undo' }).click();
  expect(undo).toHaveBeenCalledOnce();
  await expect.poll(() => document.querySelector('.ui-toast')).toBeNull();
});
it('toast: goes by itself after 5 seconds, but not while the pointer is on it', async () => {
  await show(<Toasts><Send /></Toasts>);
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  (page.getByRole('button', { name: 'Send' }).element() as HTMLElement).click();
  await vi.waitFor(() => expect(document.querySelector('.ui-toast')).not.toBeNull());
  await userEvent.hover(document.querySelector('.ui-toast')!);
  await vi.advanceTimersByTimeAsync(20_000);
  expect(document.querySelector('.ui-toast')).not.toBeNull();
  await userEvent.unhover(document.querySelector('.ui-toast')!);
  await vi.waitFor(async () => { await vi.advanceTimersByTimeAsync(5_100); expect(document.querySelector('.ui-toast')).toBeNull(); });
});
