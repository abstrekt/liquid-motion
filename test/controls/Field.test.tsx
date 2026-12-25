import { useState } from 'react';
import { expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Field, TextArea, TextBox } from '../../src/react/index.ts';
import { box, show } from './setup.tsx';

it('gives the control its label, hint and mistake', async () => {
  await show(<Field label="Email" hint="Used for receipts." error="Enter an email address."><TextBox /></Field>);
  const input = page.getByRole('textbox', { name: 'Email' });
  await expect.element(input).toHaveAccessibleDescription('Enter an email address. Used for receipts.');
  await expect.element(input).toHaveAttribute('aria-invalid', 'true');
});
it('gives the new value', async () => {
  function Name() { const [name, setName] = useState(''); return <><Field label="Name"><TextBox value={name} onValue={setName} /></Field><output>{name}</output></>; }
  await show(<Name />);
  await userEvent.fill(page.getByRole('textbox', { name: 'Name' }), 'Ada');
  await expect.element(page.getByRole('status')).toHaveTextContent('Ada');
});
it('the control keeps its own id and description when it has them', async () => {
  await show(<Field label="Name" hint="Hint"><TextBox id="mine" aria-describedby="elsewhere" /></Field>);
  expect(document.getElementById('mine')?.getAttribute('aria-describedby')).toBe('elsewhere');
});
it('a long text box has a name too, and a mistake does not change its size', async () => {
  const { rerender } = await show(<Field label="Notes"><TextArea /></Field>);
  const area = page.getByRole('textbox', { name: 'Notes' });
  const before = box(area.element());
  await rerender(<div style={{ padding: 40, width: 600 }}><Field label="Notes" error="Write something."><TextArea /></Field></div>);
  expect(box(area.element())).toEqual(before);
});
