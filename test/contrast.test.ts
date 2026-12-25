import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript, no types
import { accents, pairs, surfaces } from '../tokens/tokens.mjs';
// @ts-expect-error plain JavaScript, no types
import { contrast, over, parse, resolve } from '../scripts/color.mjs';

describe('contrast', () => {
  it('works out known values', () => {
    expect(contrast(parse('#000000'), parse('#ffffff'))).toBeCloseTo(21);
    expect(contrast(parse('#777777'), parse('#ffffff'))).toBeCloseTo(4.48, 1);
    expect(over(parse('#000000/50'), parse('#ffffff')).rgb).toEqual([127.5, 127.5, 127.5]);
  });
  for (const theme of ['light', 'dark']) for (const accent of Object.keys(accents)) it(`${theme}, ${accent}: every pair is clear enough`, () => {
    const low: string[] = [];
    for (const [text, grounds, least] of pairs) for (const ground of grounds) {
      // 'control+accent-soft' is one see-through colour on top of another.
      const layers = ground.split('+').map((name: string) => parse(resolve(name, theme, accent)));
      const seeThrough = layers.every((l: { a: number }) => l.a < 1);
      for (const surface of seeThrough ? surfaces : [ground]) {
        const back = seeThrough ? layers.reduce((under: unknown, l: unknown) => over(l, under), parse(resolve(surface, theme, accent))) : layers.at(-1);
        const ratio = contrast(parse(resolve(text, theme, accent)), back);
        if (ratio < least) low.push(`${text} on ${ground}${seeThrough ? ` over ${surface}` : ''}: ${ratio.toFixed(2)}, needs ${least}`);
      }
    }
    expect(low).toEqual([]);
  });
});
