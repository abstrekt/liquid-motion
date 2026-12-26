import { afterEach, expect, it } from 'vitest';
import '../../dist/base.css';
import '../../dist/styles.css';
// @ts-expect-error plain JavaScript, no types
import { palettes } from '../../tokens/palettes.mjs';
// @ts-expect-error plain JavaScript, no types
import { accents, colors, sizes, text } from '../../tokens/tokens.mjs';
// @ts-expect-error plain JavaScript, no types
import { parse, resolve } from '../../scripts/color.mjs';

afterEach(() => { document.body.innerHTML = ''; });

/** What the browser really paints, as [r, g, b, strength in %]. */
function painted(css: string, box: HTMLElement) {
  box.style.backgroundColor = '';
  box.style.backgroundColor = css;
  const canvas = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })!;
  const shown = getComputedStyle(box).backgroundColor, srgb = shown.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)$/), rgb = shown.match(/^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/);
  if (srgb) return [...srgb.slice(1, 4).map((v) => Math.round(Number(v) * 255)), Math.round(Number(srgb[4] ?? 1) * 100)];
  if (rgb) return [...rgb.slice(1, 4).map(Number), Math.round(Number(rgb[4] ?? 1) * 100)];
  canvas.fillStyle = shown;
  return [shown];
}
for (const theme of ['light', 'dark']) it(`${theme}: the browser shows every colour of every accent and palette as it is written in the values`, () => {
  const wrong: string[] = [];
  for (const palette of [undefined, 'default', ...Object.keys(palettes)]) for (const accent of palettes[palette!]?.only ? ['own'] : ['own', ...Object.keys(accents)]) {
    // On a part of the page, so this also proves that a part can have its own theme, accent and palette.
    const part = document.createElement('div'), box = document.createElement('i');
    part.dataset.theme = theme; if (palette) part.dataset.palette = palette; if (accent !== 'own') part.dataset.accent = accent; part.append(box); document.body.append(part);
    for (const name of Object.keys(colors)) {
      const { rgb, a } = parse(resolve(name, theme, accent, palette)), want = [...rgb, Math.round(a * 100)], got = painted(`var(--ui-${name})`, box);
      // The focus tint is mixed by the browser, which may round a half the other way.
      if (want.some((n, i) => Math.abs(Number(n) - Number(got[i])) > (name === 'focus' ? 1 : 0))) wrong.push(`${palette} ${accent} ${name}: ${got}, should be ${want}`);
    }
  }
  expect(wrong).toEqual([]);
});

it('a dark part inside a page with a palette keeps the palette, and an accent wins over the palette’s own', () => {
  document.body.innerHTML = '<div data-palette="lantern" data-theme="light"><div data-theme="dark"><button class="ui-button ui-button-primary">Save</button><span class="ui-chip ui-chip-green">Done</span></div><div data-accent="rose"><i></i></div></div>';
  const box = document.querySelector('i')!, hex = (value: string) => [...parse(value).rgb, 100];
  expect(painted(getComputedStyle(document.querySelector('button')!).backgroundColor, box)).toEqual(hex(resolve('accent-fill', 'dark', 'own', 'lantern')));
  expect(painted(getComputedStyle(document.querySelector('.ui-chip')!).backgroundColor, box)).toEqual(hex(resolve('green-tint', 'dark', 'own', 'lantern')));
  expect(painted('var(--ui-accent-fill)', box)).toEqual(hex(resolve('accent-fill', 'light', 'rose', 'lantern')));
});

it('a project changes the accent, the corners and the font in one place', () => {
  const style = document.createElement('style');
  style.textContent = ':root { --ui-brand-main: #0f766e; --ui-radius-control: 8px; --ui-font: Georgia; }';
  document.head.append(style);
  document.body.innerHTML = '<div data-theme="light"><button class="ui-button ui-button-primary">Save</button></div>';
  const look = getComputedStyle(document.querySelector('button')!);
  expect([look.backgroundColor, look.borderRadius, look.fontFamily]).toEqual(['rgb(15, 118, 110)', '8px', 'Georgia']);
  style.remove();
});
it('sizes and text styles are as written', () => {
  const root = getComputedStyle(document.documentElement);
  for (const [name, [px]] of Object.entries(sizes as Record<string, [number]>)) expect(root.getPropertyValue(`--ui-${name}`)).toBe(`${px}px`);
  for (const [name, [, weight, size, line]] of Object.entries(text as Record<string, [string, number, number, number]>)) {
    document.body.innerHTML = `<p class="ui-text-${name}">x</p>`;
    const p = getComputedStyle(document.querySelector('p')!);
    expect([name, p.fontWeight, p.fontSize, p.lineHeight]).toEqual([name, String(weight), `${size}px`, `${line}px`]);
  }
});
