import { beforeEach, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { applyMoves, keepMoves, keptMoves, MOTIONS, movesOf, MotionSettings, MOVES, Skeleton } from '../../src/react/index.ts';
import { show } from './setup.tsx';

const root = document.documentElement, set = (n: string) => root.style.getPropertyValue(`--ui-${n}`);
beforeEach(() => { localStorage.clear(); applyMoves({}); });

const read = (el: Element, n: string) => getComputedStyle(el).getPropertyValue(`--ui-${n}`).trim().replace(/^\./, '0.');
const tune = () => page.getByRole('button', { name: 'Fine-tune' }).click();

it('starts as water, and each motion is the same in the stylesheet', async () => {
  expect(MOVES.motion).toBe('water');
  await show(<>{MOTIONS.map((m) => <i key={m.value} data-moves={m.value} />)}</>);
  for (const m of MOTIONS) for (const [name, value] of Object.entries(m.set)) {
    expect(read(document.querySelector(`[data-moves=${m.value}]`)!, name), `${m.value} ${name}`).toBe(String(value));
    if (m.value === 'water') expect(read(root, name)).toBe(String(value));
  }
});
it('one pick changes the press, the typing and the feel together, and is kept', async () => {
  await show(<MotionSettings />);
  await page.getByText('Splash', { exact: true }).first().click();
  expect(['press', 'typing', 'loading', 'viscosity'].map((n) => read(root, n))).toEqual(['splash', 'ripple', 'splash', '1']);
  expect([keptMoves(), root.getAttribute('style') ?? '']).toEqual([{ motion: 'splash' }, '']);
});
it('a part changed on its own stays on top of its motion until it is undone', async () => {
  await show(<MotionSettings />);
  await expect.element(page.getByLabelText('While typing')).not.toBeVisible();
  await page.getByText('Gel', { exact: true }).click();
  await tune();
  await page.getByLabelText('While typing').selectOptions('none');
  expect([read(root, 'press'), read(root, 'typing'), keptMoves()]).toEqual(['gel', 'none', { motion: 'gel', typing: 'none' }]);
  await expect.element(page.getByText('Gel, with your changes.')).toBeVisible();
  await page.getByRole('button', { name: 'Undo my changes' }).click();
  expect([read(root, 'typing'), keptMoves()]).toEqual(['swell', { motion: 'gel' }]);
});
it('shows what was kept', async () => {
  keepMoves({ ...movesOf({ motion: 'ink' }), typing: 'swell', speed: 2 });
  await show(<MotionSettings />);
  await expect.element(page.getByRole('radio', { name: 'Ink' })).toBeChecked();
  await tune();
  await expect.element(page.getByLabelText('While typing')).toHaveValue('swell');
  await expect.element(page.getByRole('slider', { name: 'Speed: 2' })).toBeVisible();
});
it('leaves out what it does not know', () => {
  for (const kept of ['{"press":"url(x)","speed":99,"liquid":"1","motion":"fog","other":1}', 'null', '[', '5']) { localStorage.setItem('ui-moves', kept); expect(keptMoves()).toEqual({}); }
});
it('sets one part only, keeps loading shapes as they were, and stores nothing when you do', async () => {
  await show(<div data-testid="part"><Skeleton style={{ display: 'inline-block' }} /><MotionSettings value={{ press: 'gel' }} onValue={() => {}} /></div>);
  const part = page.getByTestId('part').element() as HTMLElement;
  applyMoves({ press: 'bend' }, part);
  expect([part.style.getPropertyValue('--ui-press'), set('press'), part.querySelector<HTMLElement>('.ui-skeleton')!.style.display]).toEqual(['bend', '', 'inline-block']);
  await tune();
  await page.getByLabelText('While typing').selectOptions('swell');
  expect([set('typing'), localStorage.length]).toEqual(['', 0]);
});
