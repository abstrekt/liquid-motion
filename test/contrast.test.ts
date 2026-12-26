import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript, no types
import { palettes } from '../tokens/palettes.mjs';
// @ts-expect-error plain JavaScript, no types
import { accents, colors, pairs, surfaces } from '../tokens/tokens.mjs';
// @ts-expect-error plain JavaScript, no types
import { contrast, over, parse, resolve } from '../scripts/color.mjs';

describe('contrast', () => {
  it('works out known values', () => {
    expect(contrast(parse('#000000'), parse('#ffffff'))).toBeCloseTo(21);
    expect(contrast(parse('#777777'), parse('#ffffff'))).toBeCloseTo(4.48, 1);
    expect(over(parse('#000000/50'), parse('#ffffff')).rgb).toEqual([127.5, 127.5, 127.5]);
  });
  const looks: [string | undefined, { colors: object; inkContrast?: number; only?: string }][] = [[undefined, { colors: {} }], ...Object.entries(palettes as Record<string, { colors: object; inkContrast?: number; only?: string }>)];
  it('every palette sets the same colours, and only ones there are', () => {
    const sets = looks.slice(1).map(([, p]) => Object.keys(p.colors).sort().join());
    expect(new Set(sets).size).toBe(1);
    expect(sets[0]!.split(',').filter((c) => !(c in colors))).toEqual([]);
  });
  for (const [palette, look] of looks) for (const theme of ['light', 'dark']) for (const accent of look.only ? ['own'] : ['own', ...Object.keys(accents)]) it(`${palette ?? 'default'}, ${theme}, ${accent} accent: every pair is clear enough`, () => {
    const low: string[] = [];
    for (const [text, grounds, asked] of pairs) for (const ground of grounds) {
      const least = (text === 'ink' || text === 'muted') && asked === 4.5 ? look.inkContrast ?? asked : asked;
      // 'control+accent-soft' is one see-through colour on top of another.
      const layers = ground.split('+').map((name: string) => parse(resolve(name, theme, accent, palette)));
      const seeThrough = layers.every((l: { a: number }) => l.a < 1);
      for (const surface of seeThrough ? surfaces : [ground]) {
        const back = seeThrough ? layers.reduce((under: unknown, l: unknown) => over(l, under), parse(resolve(surface, theme, accent, palette))) : layers.at(-1);
        const ratio = contrast(parse(resolve(text, theme, accent, palette)), back);
        if (ratio < least) low.push(`${text} on ${ground}${seeThrough ? ` over ${surface}` : ''}: ${ratio.toFixed(2)}, needs ${least}`);
      }
    }
    expect(low).toEqual([]);
  });

  // A see-through surface is as clear as what is behind it allows. Cards and the page lie on the wallpaper, so on any mix of
  // its colours. A panel or the top bar can lie on anything, so on black and white too; there the ink must hold.
  type Glass = { glass?: Record<string, [number, number]>; wallpaper?: [string[], string[]] };
  for (const [palette, { glass, wallpaper }] of Object.entries(palettes as Record<string, Glass>)) if (glass && wallpaper) for (const [i, theme] of ['light', 'dark'].entries()) it(`${palette}, ${theme}: text is clear on see-through surfaces`, () => {
    const at = (name: string) => parse(resolve(name, theme, 'own', palette));
    const left = (name: string, from: string, under: unknown) => over({ ...at(from), a: glass[name]![i]! / 100 }, under);
    const spots = [at('page'), ...wallpaper[i]!.map((c) => parse(c))], paper = spots.flatMap((a) => spots.map((b) => over({ ...a, a: .5 }, b)));
    const cards = paper.map((p) => left('card', 'raised', p)), blocks = [parse('#000000'), parse('#ffffff')];
    const low = new Map<string, number>();
    const see = (where: string, texts: string[], grounds: unknown[], least: number) => { for (const t of texts) for (const g of grounds) { const r = contrast(at(t), g); if (r < least) low.set(`${t} on ${where}, needs ${least}`, Math.min(r, low.get(`${t} on ${where}, needs ${least}`) ?? 99)); } };
    const words = ['ink', 'muted', 'accent-text', 'green', 'yellow', 'red', 'purple'];
    see('wallpaper', words, paper, 4.5); see('card', words, cards, 4.5);
    see('control on a card', ['ink', 'muted'], cards.map((c) => over(at('control'), c)), 4.5);
    see('panel over a page', words, [...paper, ...cards].map((p) => left('panel', 'float', p)), 4.5);
    see('bar over a page', words, [...paper, ...cards].map((p) => left('bar', 'page', p)), 4.5);
    see('panel over black or white', ['ink', 'muted'], blocks.map((b) => left('panel', 'float', b)), 4.5);
    see('bar over black or white', ['ink'], blocks.map((b) => left('bar', 'page', b)), 4.5);
    see('toast over black or white', ['on-inverse', 'inverse-accent'], blocks.map((b) => left('dark', 'inverse', b)), 4.5);
    see('wallpaper', ['line-control', 'accent-fill'], paper, 3);
    expect([...low]).toEqual([]);
  });
});
