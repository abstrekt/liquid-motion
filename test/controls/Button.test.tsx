import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Button, ButtonLink } from '../../src/react/index.ts';
import { box, focused, keys, show } from './setup.tsx';

it('is pressed with the pointer, Enter and Space', async () => {
  const press = vi.fn();
  await show(<Button onClick={press}>Save</Button>);
  await page.getByRole('button', { name: 'Save' }).click();
  await keys('{Enter}');
  await keys(' ');
  expect(press).toHaveBeenCalledTimes(3);
});
it('does not send a form unless told to', async () => {
  const send = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
  await show(<form onSubmit={send}><Button>Preview</Button><Button type="submit">Send</Button></form>);
  await page.getByRole('button', { name: 'Preview' }).click();
  expect(send).not.toHaveBeenCalled();
  await page.getByRole('button', { name: 'Send' }).click();
  expect(send).toHaveBeenCalledOnce();
});
it('busy keeps its size and its focus, and ignores presses', async () => {
  const press = vi.fn();
  function Save() { const [busy, setBusy] = useState(false); return <Button busy={busy} onClick={() => { press(); setBusy(true); }}>Save changes</Button>; }
  await show(<Save />);
  const button = page.getByRole('button', { name: 'Save changes' });
  const before = box(button.element());
  await button.click();
  await expect.element(button).toHaveAttribute('aria-busy', 'true');
  expect(box(button.element())).toEqual(before);
  expect(focused()).toBe(button.element());
  await keys('{Enter}');
  expect(press).toHaveBeenCalledOnce();
});
it('hover changes the background and nothing else', async () => {
  await show(<Button>Save</Button>);
  const button = page.getByRole('button').element();
  const before = { ...box(button), color: getComputedStyle(button).backgroundColor };
  await userEvent.hover(button);
  await expect.poll(() => getComputedStyle(button).backgroundColor).not.toBe(before.color);
  expect(box(button)).toEqual(box(button));
  expect(box(button)).toEqual({ x: before.x, y: before.y, width: before.width, height: before.height });
});
it('long text wraps inside its container', async () => {
  await show(<div style={{ width: 200 }}><Button>Save this very long name and go on to the next one</Button></div>);
  expect(box(page.getByRole('button').element()).width).toBeLessThanOrEqual(200);
});
it('a link that looks like a button is a link', async () => {
  await show(<ButtonLink href="#next" kind="primary">Go on</ButtonLink>);
  await expect.element(page.getByRole('link', { name: 'Go on' })).toHaveAttribute('href', '#next');
});
