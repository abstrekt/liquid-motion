// Colour sums shared by the build and the checks.
import { palettes } from '../tokens/palettes.mjs';
import { accents, accentSoft, colors, focusMix } from '../tokens/tokens.mjs';

/** '#rrggbb' or '#rrggbb/9' → { rgb: [r, g, b], a } */
export function parse(value) {
  const [hex, strength] = value.split('/');
  return { rgb: [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), a: strength === undefined ? 1 : Number(strength) / 100 };
}
export const over = (top, under) => ({ rgb: top.rgb.map((v, i) => v * top.a + under.rgb[i] * (1 - top.a)), a: 1 });
const hex = ({ rgb }) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
/**
 * What the keyboard's tint is mixed from: away from the page, darker in light and lighter in dark. An accent that is nearly
 * black or white already can't go further that way, so it goes towards the page, or a filled button would look the same with the keyboard on it.
 */
export function focusOf(accent, dark) {
  const from = parse(accent), mixed = (top, a) => over({ ...parse(top), a }, from), [away, back] = dark ? ['#ffffff', '#11111b'] : ['#11111b', '#ffffff'];
  if (contrast(mixed(away, focusMix), from) >= 1.5) return { color: hex(mixed(away, focusMix)), usual: true };
  for (let a = .05; a < 1; a += .05) if (contrast(mixed(back, a), from) >= 1.5) return { color: hex(mixed(back, a)), usual: false };
}
/** Every colour of one accent, with the soft ones worked out. 'own' is the palette's accent, or the default one. */
export function accentColors(name, palette) {
  const own = name === 'own' ? palettes[palette]?.accent ?? Object.values(accents)[0] : accents[name];
  return { ...own, ...Object.fromEntries(Object.entries(accentSoft).map(([key, [from, strength]]) => [key, `${(name === 'own' && palettes[palette]?.soft) || own[from]}/${strength}`])), focus: focusOf(own.main, false).color, 'dark-focus': focusOf(own.dark, true).color };
}
/** The value of a named colour in a theme ('light' or 'dark'), an accent and a palette (none is the default look). */
export function resolve(name, theme, accent = 'own', palette) {
  if (!colors[name]) throw new Error(`There is no colour called ${name}`);
  const value = (palettes[palette]?.colors[name] ?? colors[name])[(palettes[palette]?.only ?? theme) === 'light' ? 0 : 1];
  return value.startsWith('{') ? accentColors(accent, palette)[value.slice(1, -1)] : value;
}

const luminance = ({ rgb }) => rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
