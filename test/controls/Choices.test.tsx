import { expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { Checkbox, Choices, Field, MultiChoices, RadioGroup, Segmented, Switch } from '../../src/react/index.ts';
import { box, focused, keys, show } from './setup.tsx';

const days = [{ value: 'd', label: 'Day' }, { value: 'w', label: 'Week' }, { value: 'm', label: 'Month' }];

for (const [name, Group] of [['choices', Choices], ['segmented', Segmented], ['radio group', RadioGroup]] as const) it(`${name}: one tab stop, and the arrow keys move the pick`, async () => {
  const value = vi.fn();
  await show(<><button type="button">Before</button><Field label="Span" error="Pick one."><Group options={days} defaultValue="w" onValue={value} /></Field><button type="button">After</button></>);
  await expect.element(page.getByRole('radiogroup', { name: 'Span' })).toHaveAccessibleDescription('Pick one.');
  await page.getByRole('button', { name: 'Before' }).click();
  await keys('{Tab}');
  expect((focused() as HTMLInputElement).value).toBe('w');
  await keys('{ArrowRight}');
  expect(value).toHaveBeenLastCalledWith('m');
  await expect.element(page.getByRole('radio', { name: 'Month' })).toBeChecked();
  await keys('{Tab}');
  expect(focused().textContent).toBe('After');
});
it('segmented: picking another part does not change the size of the whole', async () => {
  await show(<Segmented aria-label="Span" options={days} defaultValue="d" />);
  const group = page.getByRole('radiogroup').element(), before = box(group);
  await page.getByRole('radio', { name: 'Month' }).click({ force: true });
  await expect.element(page.getByRole('radio', { name: 'Month' })).toBeChecked();
  expect(box(group)).toEqual(before);
});
it('more than one can be picked', async () => {
  const value = vi.fn();
  await show(<MultiChoices aria-label="Days" options={days} defaultValue={['d']} onValue={value} />);
  await page.getByText('Month').click();
  expect(value).toHaveBeenLastCalledWith(['d', 'm']);
  await page.getByText('Day').click();
  expect(value).toHaveBeenLastCalledWith(['m']);
});
it('checkbox and switch: pressed by their words and by Space', async () => {
  const value = vi.fn();
  await show(<><Checkbox label="Remember me" hint="On this computer." onValue={value} /><Switch label="Email me" onValue={value} /></>);
  await page.getByText('Remember me').click();
  await expect.element(page.getByRole('checkbox', { name: 'Remember me', exact: true })).toHaveAccessibleDescription('On this computer.');
  await keys('{Tab} ');
  await expect.element(page.getByRole('switch', { name: 'Email me' })).toBeChecked();
  expect(value.mock.calls).toEqual([[true], [true]]);
});
it('a hint of one radio describes it and is not part of its name', async () => {
  await show(<RadioGroup aria-label="Delivery" options={[{ value: 'p', label: 'By post', hint: 'Two days.' }]} />);
  await expect.element(page.getByRole('radio', { name: 'By post', exact: true })).toHaveAccessibleDescription('Two days.');
});
it('a checkbox can show "some of them"', async () => {
  await show(<Checkbox label="All" partly />);
  expect((page.getByRole('checkbox').element() as HTMLInputElement).indeterminate).toBe(true);
});
