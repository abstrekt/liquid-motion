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
});
