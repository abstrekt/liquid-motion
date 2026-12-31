import axe from 'axe-core';
import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import css from '../../dist/styles.css?raw';
import { Button, Checkbox, Combobox, Dialog, Field, ListRow, Menu, Pagination, SideSheet, Switch, Toasts, startMotion, useToast } from '../../src/react/index.ts';
import { focused, keys, show } from './setup.tsx';

/* What the WCAG check of December 2026 found, each fault with its own test. */
let stop: (() => void) | undefined;
beforeEach(() => { stop = undefined; });
afterEach(() => { stop?.(); document.getElementById('forced')?.remove(); });

/** A press outside a dialog lands on its backdrop, which belongs to the dialog itself. */
const pointer = (el: Element, type: string, x: number, y: number) => el.dispatchEvent(new (type === 'click' ? MouseEvent : PointerEvent)(type, { bubbles: true, clientX: x, clientY: y, detail: 1 }));
for (const [name, Panel] of [['dialog', Dialog], ['side sheet', SideSheet]] as const) it(`${name}: a press outside closes it on release, and only when it began outside too`, async () => {
  const onClose = vi.fn();
  await render(<Panel open onClose={onClose} title="Rename" closeOutside>Words</Panel>);
  const el = document.querySelector('dialog')!, r = el.getBoundingClientRect(), inside = [r.left + r.width / 2, r.top + r.height / 2] as const, outside = [Math.max(1, r.left - 20), Math.max(1, r.top - 20)] as const;
  pointer(el, 'pointerdown', ...outside);
  expect(onClose).not.toHaveBeenCalled();
  pointer(el, 'click', ...inside);
  expect(onClose).not.toHaveBeenCalled();
  pointer(el, 'pointerdown', ...inside); pointer(el, 'click', ...outside);
  expect(onClose).not.toHaveBeenCalled();
  // The keyboard clicks at 0, 0.
  pointer(el, 'click', 0, 0);
  expect(onClose).not.toHaveBeenCalled();
  pointer(el, 'pointerdown', ...outside); pointer(el, 'click', ...outside);
  expect(onClose).toHaveBeenCalledOnce();
});

function App({ undo }: { undo: () => void }) {
  const [open, setOpen] = useState(false), toast = useToast();
  return <><Button onClick={() => setOpen(true)}>Open</Button><Dialog open={open} onClose={() => setOpen(false)} title="Edit" actions={<><Button onClick={() => toast({ text: 'Removed', stay: true, action: { label: 'Undo', onPress: undo } })}>Remove</Button><Button onClick={() => setOpen(false)}>Done</Button></>}>Words</Dialog></>;
}
it('toast: over an open dialog it can be pressed and reached, and it stays when the dialog goes', async () => {
  const undo = vi.fn();
  await render(<Toasts><App undo={undo} /></Toasts>);
  await page.getByRole('button', { name: 'Open' }).click();
  await page.getByRole('button', { name: 'Remove' }).click();
  const act = page.getByRole('button', { name: 'Undo' });
  await act.click();
  expect(undo).toHaveBeenCalledOnce();
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect.element(act).toBeVisible();
  (act.element() as HTMLElement).focus();
  expect(focused().textContent).toBe('Undo');
  await page.getByRole('button', { name: 'Done' }).click();
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  await act.click();
  expect(undo).toHaveBeenCalledTimes(2);
  expect(document.querySelector('.ui-toasts')!.closest('dialog')).toBeNull();
});
it('toast: one that should stay is not pushed out by three newer ones, and closing it gives the focus back', async () => {
  function Many() { const toast = useToast(); return <Button onClick={() => { toast({ text: 'Kept', stay: true }); for (const t of ['a', 'b', 'c', 'd']) toast(t); }}>Send</Button>; }
  await render(<Toasts><Many /></Toasts>);
  await page.getByRole('button', { name: 'Send' }).click();
  await expect.poll(() => [...document.querySelectorAll('.ui-toast-text')].map((t) => t.textContent)).toEqual(['Kept', 'b', 'c', 'd']);
  await userEvent.tab();
  expect(focused().closest('.ui-toast')!.textContent).toContain('Kept');
  await keys('{Enter}');
  expect(focused().textContent).toBe('Send');
});

it('a checkbox and a switch in a field tell its error and its name', async () => {
  await show(<Field label="Terms" error="Say yes first."><Checkbox label="I agree" hint="Read them." /></Field>);
  const box = page.getByRole('checkbox').element();
  await expect.element(page.getByRole('checkbox')).toHaveAccessibleName('Terms I agree');
  await expect.element(page.getByRole('checkbox')).toHaveAccessibleDescription('Read them. Say yes first.');
  expect(box.getAttribute('aria-invalid')).toBe('true');
});
it('on its own a switch keeps only its own name', async () => {
  await show(<Switch label="Mail" hint="Once a day." />);
  await expect.element(page.getByRole('switch')).toHaveAccessibleName('Mail');
  await expect.element(page.getByRole('switch')).toHaveAccessibleDescription('Once a day.');
});
it('combobox: “no matches” is not in a list, which may hold options only', async () => {
  await show(<Combobox aria-label="Fruit" options={[{ value: 'a', label: 'Apple' }]} />);
  await page.getByRole('combobox').fill('zz');
  await expect.poll(() => document.querySelector('.ui-options-none')).not.toBeNull();
  expect(document.querySelector('[role=listbox]')).toBeNull();
  expect((await axe.run(document.body, { rules: { region: { enabled: false }, 'landmark-one-main': { enabled: false }, 'page-has-heading-one': { enabled: false } } })).violations.map((v) => v.id)).toEqual([]);
});
it('list row: a link that is off leads nowhere and says so', async () => {
  await show(<ul className="ui-list"><ListRow title="Ada" href="#ada" disabled /></ul>);
  const row = document.querySelector('.ui-row')!;
  expect([row.hasAttribute('href'), row.getAttribute('aria-disabled')]).toEqual([false, 'true']);
});
it('menu: the arrow down opens it from its button', async () => {
  await show(<Menu aria-label="More" trigger={<Button>More</Button>} items={[{ label: 'Copy' }, { label: 'Move' }]} />);
  (page.getByRole('button', { name: 'More' }).element() as HTMLElement).focus();
  await keys('{ArrowDown}');
  await expect.poll(() => focused().textContent).toBe('Copy');
});
it('pagination: on the last page the focus stays on Next', async () => {
  function Pages() { const [at, setAt] = useState(2); return <Pagination page={at} pages={3} onPage={setAt} />; }
  await show(<Pages />);
  await page.getByRole('button', { name: 'Next page' }).click();
  expect(focused().getAttribute('aria-label')).toBe('Next page');
  await keys('{Enter}');
  expect(document.querySelector('[aria-current]')!.textContent).toBe('3');
});

const lum = (c: number[]) => { const [r, g, b] = c.map((v) => { const s = v / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; }); return .2126 * r! + .7152 * g! + .0722 * b!; };
const ratio = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x! + .05) / (y! + .05); };
const paint = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
const rgb = (color: string) => { paint.clearRect(0, 0, 1, 1); paint.fillStyle = color; paint.fillRect(0, 0, 1, 1); return [...paint.getImageData(0, 0, 1, 1).data].slice(0, 3); };
const reached = {
  'primary button': '<button class="ui-button ui-button-primary">Save</button>', 'quiet button': '<button class="ui-button ui-button-quiet">Save</button>', 'red button': '<button class="ui-button ui-button-danger">Delete</button>',
  tab: '<button class="ui-tab" aria-selected="true">Details</button>', 'side item': '<a class="ui-side-item" href="#" aria-current="page">Inbox</a>', 'red menu item': '<button class="ui-option ui-option-danger">Delete</button>',
  row: '<button class="ui-row">Ada</button>', link: '<a class="ui-link" href="#">Read</a>', 'page number': '<button class="ui-page" aria-current="page">3</button>',
};
it.each(['default', 'signal', 'pine', 'slate', 'cobalt', 'glass'].flatMap((p) => ['light', 'dark'].map((t) => [p, t] as const)))('%s, %s: a control the keyboard is on stands out 3 to 1, and its words 4.5 to 1', async (palette, theme) => {
  document.body.innerHTML = `<main data-palette="${palette}" data-theme="${theme}" style="padding:40px;background:var(--ui-page)">${Object.values(reached).join('<br>')}</main>`;
  const low: string[] = [], under = rgb(getComputedStyle(document.querySelector('main')!).backgroundColor);
  for (const [i, name] of Object.keys(reached).entries()) {
    const el = document.querySelectorAll<HTMLElement>('main > :not(br)')[i]!;
    el.style.transition = 'none';
    el.focus({ focusVisible: true } as FocusOptions);
    const look = getComputedStyle(el), fill = rgb(look.backgroundColor), words = rgb(look.color);
    if (ratio(fill, under) < 3) low.push(`${name}: ${ratio(fill, under).toFixed(2)} on the page`);
    if (ratio(words, fill) < 4.5) low.push(`${name}: words ${ratio(words, fill).toFixed(2)}`);
  }
  expect(low).toEqual([]);
});
it('where the computer forces its colours, ticked and empty look different', () => {
  // The browser under test cannot force them, so the rules of that query are read as if it did.
  const rules = css.slice(css.lastIndexOf('@media (forced-colors: active)'));
  document.head.append(Object.assign(document.createElement('style'), { id: 'forced', textContent: rules.replace('(forced-colors: active)', 'all') }));
  document.body.innerHTML = ['checkbox', 'radio', 'checkbox" role="switch'].map((t, i) => `<input type="${t}" class="ui-${['checkbox', 'radio', 'switch'][i]}"><input type="${t}" checked class="ui-${['checkbox', 'radio', 'switch'][i]}">`).join('');
  const fills = [...document.querySelectorAll('input')].map((el) => getComputedStyle(el).backgroundColor);
  for (const i of [0, 2, 4]) expect(fills[i]).not.toBe(fills[i + 1]);
});

/* Leaving: arrive.ts, kept.ts */
function Panel({ which: Which }: { which: typeof Dialog | typeof SideSheet }) { const [open, setOpen] = useState(false); return <><Button onClick={() => setOpen(true)}>Open</Button><Which open={open} onClose={() => setOpen(false)} title="Edit" actions={<Button onClick={() => setOpen(false)}>Done</Button>}>Words</Which></>; }
const way = (el: Element) => el.getAnimations().find((a) => a.id === 'ui-arrive');
for (const [name, Which] of [['dialog', Dialog], ['side sheet', SideSheet]] as const) it(`${name}: closed, it is out of use at once and its picture leaves in about half the time`, async () => {
  stop = startMotion();
  await render(<Panel which={Which} />);
  await page.getByRole('button', { name: 'Open' }).click();
  const el = document.querySelector('dialog')!;
  await expect.poll(() => way(el)).toBeTruthy();
  const inTime = Number(way(el)!.effect!.getTiming().duration);
  await way(el)!.finished;
  (el.querySelector('.ui-button:not(.ui-button-icon)') as HTMLElement).click();
  await expect.poll(() => el.open).toBe(false);
  await expect.poll(() => way(el)).toBeTruthy();
  const out = Number(way(el)!.effect!.getTiming().duration);
  expect(out).toBeGreaterThan(60); expect(out).toBeLessThan(inTime * .7);
  expect([getComputedStyle(el).pointerEvents, getComputedStyle(el).display, focused().textContent]).toEqual(['none', name === 'dialog' ? 'block' : 'flex', 'Open']);
  expect(el.textContent).toContain('Words');
  await expect.poll(() => [getComputedStyle(el).display, el.textContent]).toEqual(['none', '']);
});
it('opened again on its way out, it turns round with what it should show now', async () => {
  stop = startMotion();
  await render(<Panel which={SideSheet} />);
  const open = page.getByRole('button', { name: 'Open' });
  await open.click();
  const el = document.querySelector('dialog')!;
  await expect.poll(() => way(el)).toBeTruthy();
  await way(el)!.finished;
  (el.querySelector('.ui-button:not(.ui-button-icon)') as HTMLElement).click();
  await expect.poll(() => el.open).toBe(false);
  (open.element() as HTMLElement).click();
  await expect.poll(() => el.open).toBe(true);
  await new Promise((r) => setTimeout(r, 900));
  expect([getComputedStyle(el).display, el.textContent!.includes('Words')]).toEqual(['flex', true]);
});
it('without the motion script a dialog is gone at once', async () => {
  await render(<Panel which={Dialog} />);
  await page.getByRole('button', { name: 'Open' }).click();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect.poll(() => document.querySelector('dialog')!.textContent).toBe('');
  expect(getComputedStyle(document.querySelector('dialog')!).display).toBe('none');
});
