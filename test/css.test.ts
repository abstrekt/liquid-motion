import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import postcss, { type Container, type Rule } from 'postcss';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript, no types
import { build } from '../scripts/build.mjs';

const root = join(import.meta.dirname, '..');
const read = (file: string) => readFileSync(join(root, file), 'utf8');
const sources = readdirSync(join(root, 'src/css')).filter((f) => f.endsWith('.css'));
const controls = sources.filter((f) => f !== 'base.css').map((f) => postcss.parse(read(`src/css/${f}`), { from: f }));
/** A rule's selector with the ones around it, so nested rules are read whole. */
const whole = (rule: Rule): string => { let out = rule.selector; for (let up = rule.parent as Container | undefined; up; up = up.parent as Container | undefined) if (up.type === 'rule') out = `${(up as Rule).selector} >> ${out}`; return out; };
const rules = () => { const all: { rule: Rule; selector: string }[] = []; for (const sheet of controls) sheet.walkRules((rule) => { all.push({ rule, selector: whole(rule) }); }); return all; };

describe('the CSS keeps the rules', () => {
  // A tooltip on plain HTML shows itself on hover, which is its whole job.
  it('hover and press only change colours, and shape only for a reader who did not ask for less movement', () => {
    const allowed = /^(background(-color)?|color|border-color|outline-color|text-decoration-color|opacity|--ui-[a-z-]*(ink|fill))$/;
    const shape = /^(scale|animation|transition-duration|inset-inline-(start|end))$/;
    const calm = (rule: Rule) => { for (let up = rule.parent as Container | undefined; up; up = up.parent as Container | undefined) if ('params' in up && String(up.params).includes('prefers-reduced-motion: no-preference')) return true; return false; };
    const bad = rules().filter(({ selector }) => /:(hover|active)/.test(selector) && !/ui-tooltip-spot/.test(selector)).flatMap(({ rule, selector }) => rule.nodes.filter((n) => n.type === 'decl' && !allowed.test(n.prop) && !(shape.test(n.prop) && calm(rule))).map((n) => `${selector}: ${n}`));
    expect(bad).toEqual([]);
  });
  it('a line is drawn only where the rules allow one', () => {
    const allowed = /ui-(busy|spinner|button\[aria-busy=true\]::after)/;
    const bad = rules().flatMap(({ rule, selector }) => rule.nodes.filter((n) => n.type === 'decl' && /^border(-(top|bottom|left|right|block|inline)(-(start|end))?)?$/.test(n.prop) && n.value !== '0' && !allowed.test(selector) && !(rule.parent && 'params' in rule.parent && String(rule.parent.params).includes('forced-colors'))).map((n) => `${selector}: ${n}`));
    expect(bad).toEqual([]);
  });
  it('no shadow is used as a line', () => {
    const bad = rules().flatMap(({ rule, selector }) => rule.nodes.filter((n) => n.type === 'decl' && n.prop === 'box-shadow' && /inset|\b0 0 0 1px/.test(n.value)).map((n) => `${selector}: ${n}`));
    expect(bad).toEqual([]);
  });
  // The transparent one is kept: it shows where the computer forces its own colours.
  it('no rule draws a ring round a control', () => {
    const bad = [...rules()].flatMap(({ rule, selector }) => rule.nodes.filter((n) => n.type === 'decl' && /^outline(-color)?$/.test(n.prop) && !/^(0|none)$|transparent/.test(n.value)).map((n) => `${selector}: ${n}`));
    expect(bad).toEqual([]);
  });
  it('every class and variable starts with ui-, and every variable exists', () => {
    const css = [...sources.map((f) => read(`src/css/${f}`)), read('dist/tokens.css'), read('dist/icons.css')].join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
    const set = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]!));
    const used = new Set([...css.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]!));
    expect([...used].filter((v) => !set.has(v))).toEqual([]);
    expect([...set].filter((v) => !v.startsWith('--ui-'))).toEqual([]);
    const classes = new Set<string>();
    for (const sheet of controls) sheet.walkRules((r) => { for (const m of r.selector.replace(/\[[^\]]*\]/g, '').matchAll(/\.([a-zA-Z][\w-]*)/g)) classes.add(m[1]!); });
    expect([...classes].filter((c) => !c.startsWith('ui-'))).toEqual([]);
  });
  it('colours come from the values, never written in place', () => {
    const bad = rules().flatMap(({ rule, selector }) => rule.nodes.filter((n) => n.type === 'decl' && /#[0-9a-f]{3,8}\b|rgba?\(|hsl|oklch/i.test(n.value)).map((n) => `${selector}: ${n}`));
    expect(bad).toEqual([]);
  });
});

describe('dist', () => {
  it('is up to date with the sources', () => {
    const fresh = mkdtempSync(join(tmpdir(), 'ui-build-'));
    try {
      build(fresh);
      const list = (dir: string) => (readdirSync(dir, { recursive: true }) as string[]).filter((f) => statSync(join(dir, f)).isFile()).sort();
      expect(list(join(root, 'dist'))).toEqual(list(fresh));
      expect(list(fresh).filter((f) => !readFileSync(join(fresh, f)).equals(readFileSync(join(root, 'dist', f))))).toEqual([]);
    } finally { rmSync(fresh, { recursive: true, force: true }); }
  });
});
