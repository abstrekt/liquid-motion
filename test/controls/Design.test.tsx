import { afterEach, expect, it } from 'vitest';
import '../../dist/base.css';
import '../../dist/styles.css';
import css from '../../dist/styles.css?raw';
import snapshot from '../design.json';

// Every drawn variant against the same control in plain HTML with only the CSS: height, corner, background, strength.
const force = { Hover: 'hover', Pressed: 'press', Focus: 'focus' } as Record<string, string>;
/** Rest, Hover …, or "Picked hover": which state is forced, and whether it is the picked or current one. */
const read = (state: string) => { const [a, b] = state.split(/ (?=\w+$)/); const on = /^(Picked|Current|Delete)/.test(state); const s = on ? (b ? b[0]!.toUpperCase() + b.slice(1) : 'Rest') : a!; return { on, off: s === 'Off' ? 'disabled' : '', wrong: s === 'Wrong' ? 'aria-invalid="true"' : '', f: force[s] ? `data-force="${force[s]}"` : '' }; };
type S = ReturnType<typeof read>;
const button = (extra: string) => (state: string) => { const [kind, s] = state.split(', ') as [string, string]; const r = read(s); return `<button class="ui-button ui-button-${kind.toLowerCase()} ${extra}" ${r.off} ${r.f} ${s === 'Busy' ? 'aria-busy="true" aria-disabled="true"' : ''}>Button</button>`; };
const box = (tag: (r: S) => string) => (state: string) => tag(read(state));
const draw: Record<string, (state: string) => string> = {
  Button: button(''), 'Button small': button('ui-button-small'), 'Icon button': button('ui-button-icon'),
  'Text box': box((r) => `<input class="ui-input" value="Ada" ${r.off} ${r.wrong} ${r.f}>`),
  'Date box': box((r) => `<input class="ui-input" type="date" ${r.off} ${r.wrong} ${r.f}>`),
  'Long text box': box((r) => `<textarea class="ui-input" ${r.off} ${r.wrong} ${r.f}>Bring the map.</textarea>`),
  'Number box': box((r) => `<span class="ui-number" ${r.f.replace(/.*focus.*/, '')}><input type="number" ${r.off} ${r.wrong} ${r.f}></span>`),
  Search: box((r) => `<span class="ui-search" ${r.f.replace(/.*focus.*/, '')}><input type="search" ${r.off} ${r.f}></span>`),
  Select: box((r) => `<span class="ui-select"><select data-look ${r.off} ${r.f}><option>Pear</select></span>`),
  'Select wide': box((r) => `<span class="ui-select ui-select-wide"><select data-look ${r.off} ${r.wrong} ${r.f}><option>Pear</select></span>`),
  Choice: box((r) => `<label class="ui-choice" ${r.f}><input type="radio" ${r.on ? 'checked' : ''} ${r.off}>Choice</label>`),
  Segment: box((r) => `<div class="ui-segmented"><label data-look class="ui-choice" ${r.f}><input type="radio" ${r.on ? 'checked' : ''}>Week</label></div>`),
  'Segmented choice': () => '<div class="ui-segmented"><label class="ui-choice"><input type="radio">Day</label></div>',
  'File drop': (s) => box((r) => `<label class="ui-drop" ${r.f} ${s === 'File over it' ? 'data-over' : ''}><input type="file" ${r.off} ${r.wrong}><span class="ui-icon ui-icon-upload"></span><span class="ui-drop-title">Choose a file</span><span class="ui-hint">PNG</span></label>`)(s),
  'Side menu item': box((r) => `<a class="ui-side-item" ${r.on ? 'aria-current="page"' : ''} ${r.off && 'aria-disabled="true"'} ${r.f}>Inbox</a>`),
  Tab: box((r) => `<button class="ui-tab" ${r.on ? 'aria-selected="true"' : ''} ${r.off} ${r.f}>Details</button>`),
  'Page number': box((r) => `<button class="ui-page" ${r.on ? 'aria-current="page"' : ''} ${r.off} ${r.f}>5</button>`),
  Breadcrumb: box((r) => `<ol class="ui-crumbs"><li><a data-look href="#" ${r.f}>Files</a></li></ol>`),
  Avatar: (s) => `<span class="ui-avatar ${s === 'Normal' ? '' : `ui-avatar-${s.toLowerCase()}`}">AL</span>`,
  Chip: (s) => `<span class="ui-chip ${s === 'Grey' ? '' : `ui-chip-${s.toLowerCase()}`}">Label</span>`,
  'Card link': box((r) => `<a class="ui-card ui-card-link" ${r.f}><span class="ui-card-title">Invoices</span>12 are open.</a>`),
  'List row': box((r) => `<button class="ui-row" ${r.on ? 'aria-pressed="true"' : ''} ${r.off} ${r.f}><span class="ui-row-text"><span class="ui-row-title">Ada</span><span class="ui-row-detail">Owner</span></span></button>`),
  'Table row': box((r) => `<table class="ui-table"><tbody><tr data-look data-picks aria-selected="${r.on}" ${r.f}><td class="ui-table-pick"><label class="ui-check"><input type="checkbox" class="ui-checkbox"></label></td><td>Ada</td></tr></tbody></table>`),
  Notice: (s) => `<div class="ui-notice ${s === 'Accent' ? '' : `ui-notice-${s.toLowerCase()}`}"><div class="ui-notice-text"><div class="ui-notice-title">Title</div>Words</div></div>`,
  'Menu item': (s) => box((r) => `<button class="ui-option ${s.startsWith('Delete') ? 'ui-option-danger' : ''}" ${s === 'Picked' ? 'aria-selected="true"' : ''} ${r.off} ${r.f}>Rename</button>`)(s),
  Dropdown: box((r) => `<span class="ui-dropdown"><button data-look class="ui-dropdown-button" ${r.off} ${r.f}><span class="ui-picture"><span class="ui-avatar ui-avatar-small">OM</span></span><span class="ui-dropdown-value">Old maps</span><span class="ui-icon ui-icon-chevron-down"></span></button></span>`),
  'Dropdown wide': box((r) => `<span class="ui-dropdown ui-dropdown-wide"><button data-look class="ui-dropdown-button" ${r.off} ${r.wrong} ${r.f}><span class="ui-dropdown-value">Old maps</span></button></span>`),
  'Dropdown row': (s) => box((r) => `<div class="ui-dropdown-panel"><div data-look class="ui-option" ${s === 'Picked' ? 'aria-selected="true"' : ''} ${s === 'Marked' ? 'data-active' : ''} ${r.off && 'aria-disabled="true"'} ${r.f}><span class="ui-option-text"><span class="ui-dropdown-value">Old maps</span><span class="ui-hint">12 lessons</span></span></div></div>`)(s),
  'Slim menu item': box((r) => `<nav class="ui-side-menu ui-side-menu-slim"><a data-look class="ui-side-item" ${r.on ? 'aria-current="page"' : ''} ${r.off && 'aria-disabled="true"'} ${r.f}><span class="ui-icon ui-icon-inbox"></span><span class="ui-side-label">Inbox</span></a></nav>`),
  Dialog: () => '<dialog open class="ui-dialog" style="position:static;transition:none"><h2 class="ui-dialog-title">Delete invoice?</h2><div class="ui-dialog-body">Invoice 2026-012 and its files are deleted. This can\'t be undone.</div><div class="ui-dialog-actions"><button class="ui-button">Cancel</button></div></dialog>',
  'Top bar': () => '<header class="ui-top-bar"></header>',
  Tooltip: () => '<span class="ui-tooltip" style="display:inline-block">Only you can see this file</span>',
  Toast: () => '<div class="ui-toast" style="animation:none">Invoice sent<button class="ui-toast-action">Undo</button></div>',
};
/** Drawn with the same words as here, so the width must agree too. That also proves the font is the same. */
const sameWords = new Set(['Button', 'Button small', 'Icon button', 'Choice', 'Chip', 'Avatar', 'Tab', 'Page number', 'Breadcrumb', 'Tooltip', 'Dropdown', 'Slim menu item']);
afterEach(() => { document.body.innerHTML = ''; document.head.querySelector('#forced')?.remove(); });

for (const theme of ['light', 'dark']) it(`${theme}: size, corner, background and strength of every drawn variant`, async () => {
  await Promise.all(['400', '500', '600'].map((w) => document.fonts.load(`${w} 15px Geist`, 'Button')));
  const style = document.createElement('style');
  style.id = 'forced';
  style.textContent = `${css.replace(/:(hover|active|focus-visible)\b/g, (all, s: string) => `:is(${all}, [data-force~=${{ hover: 'hover', active: 'press', 'focus-visible': 'focus' }[s]}])`)}\n* { transition: none !important; animation: none !important; scale: none !important; }`;
  document.head.append(style);
  document.body.innerHTML = `<div data-theme="${theme}" style="width:320px"><i id="want"></i><div id="here"></div></div>`;
  const here = document.getElementById('here')!, want = document.getElementById('want')!, wrong: string[] = [];
  let seen = 0;
  for (const c of snapshot.controls) {
    if (!draw[c.name]) continue;
    seen++;
    here.innerHTML = draw[c.name]!(c.state);
    const el = here.querySelector('[data-look]') ?? here.firstElementChild!, look = getComputedStyle(el), pill = ['Slim menu item', 'Side menu item'].includes(c.name) && el.matches('[aria-current]') ? getComputedStyle(el, '::before') : c.name === 'Segment' && el.querySelector(':checked') && CSS.supports('anchor-scope: all') ? getComputedStyle(el.parentElement!, '::after') : look, at = `${c.name}, ${c.state}`;
    const say = (what: string, code: unknown, design: unknown) => { if (code !== design) wrong.push(`${at}: ${what} is ${code} in the CSS, ${design} in the design`); };
    if (Math.abs(el.getBoundingClientRect().height - c.height) > 1) say('height', el.getBoundingClientRect().height, c.height);
    if (sameWords.has(c.name) && Math.abs(el.getBoundingClientRect().width - c.width) > 1.5) say('width', el.getBoundingClientRect().width, c.width);
    // A card under the pointer is one colour over another: the lower one is the background colour.
    want.style.backgroundColor = c.fill === 'none' ? 'transparent' : `var(--ui-${c.fill.split('+')[0]})`;
    say('background', pill.backgroundColor, getComputedStyle(want).backgroundColor);
    if (c.radius !== '0') say('corner', look.borderTopLeftRadius, c.radius.startsWith('radius') ? getComputedStyle(document.documentElement).getPropertyValue(`--ui-${c.radius}`).trim() : `${c.radius}px`);
    const faded = [...here.querySelectorAll('*')].map((e) => Number(getComputedStyle(e).opacity)).filter((o) => o > 0 && o < 1);
    say('strength', faded[0] ?? 1, c.opacity);
  }
  expect(seen).toBeGreaterThan(150);
  expect(wrong).toEqual([]);
});
