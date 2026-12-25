// Colour sums shared by the build and the checks.
import { accents, accentSoft, colors } from '../tokens/tokens.mjs';

/** '#rrggbb' or '#rrggbb/9' → { rgb: [r, g, b], a } */
export function parse(value) {
  const [hex, strength] = value.split('/');
  return { rgb: [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), a: strength === undefined ? 1 : Number(strength) / 100 };
}
/** Every colour of one accent, with the soft ones worked out. */
export function accentColors(name) {
  const own = accents[name];
  return { ...own, ...Object.fromEntries(Object.entries(accentSoft).map(([key, [from, strength]]) => [key, `${own[from]}/${strength}`])) };
}
/** The value of a named colour in a theme ('light' or 'dark') and an accent. */
export function resolve(name, theme, accent) {
  if (!colors[name]) throw new Error(`There is no colour called ${name}`);
  const value = colors[name][theme === 'light' ? 0 : 1];
  return value.startsWith('{') ? accentColors(accent)[value.slice(1, -1)] : value;
}
export const over = (top, under) => ({ rgb: top.rgb.map((v, i) => v * top.a + under.rgb[i] * (1 - top.a)), a: 1 });

const luminance = ({ rgb }) => rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
