// Builds dist/ from the values, the CSS, the icons and the React controls. `node scripts/build.mjs <folder>` builds elsewhere.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve as path } from 'node:path';
import { iconNames } from '../tokens/icons.mjs';
import { palettes } from '../tokens/palettes.mjs';
import * as t from '../tokens/tokens.mjs';
import { focusOf, parse } from './color.mjs';

const root = path(import.meta.dirname, '..');
const modules = join(root, 'node_modules');
const say = '/* Built from tokens/ and src/ by scripts/build.mjs. Change those, not this file. */\n';

const color = (value) => { const { rgb, a } = parse(value); return a === 1 ? value : `rgb(${rgb.join(' ')} / ${Math.round(a * 100)}%)`; };
const themed = (light, dark) => (light === dark ? light : `light-dark(${light}, ${dark})`);
const block = (selector, lines) => `${selector} {\n${lines.map((l) => `  ${l};\n`).join('')}}\n`;

/** An accent the usual mix doesn't suit brings its own tint for the keyboard, and a palette can name what its picked tint is mixed from. `initial` leaves it to the mix, also inside a part that has its own. */
const ownFocus = (a, soft) => [`--ui-own-soft: ${soft ?? 'initial'}`, ...[['focus', a.main, false], ['dark-focus', a.dark, true]].map(([name, from, dark]) => { const f = focusOf(from, dark); return `--ui-own-${name}: ${f.usual ? 'initial' : f.color}`; })];
const workedOutSoft = () => [
  ...Object.entries(t.accentSoft).map(([k, [from, strength]]) => `--ui-brand-${k}: color-mix(in srgb, var(--ui-own-soft, var(--ui-brand-${from})) ${strength}%, transparent)`),
  ...[['focus', 'main', '#11111b'], ['dark-focus', 'dark', '#ffffff']].map(([k, from, away]) => `--ui-brand-${k}: var(--ui-own-${k}, color-mix(in srgb, var(--ui-brand-${from}) ${Math.round(100 - t.focusMix * 100)}%, ${away}))`),
];
/** What a see-through look sets. `initial` leaves them empty again, so another look on a part of its page is solid. */
const GLASS = ['wallpaper', 'glass-panel', 'glass-bar', 'glass-card', 'glass-dark', 'glass-blur', 'glass-drop', 'glass-bead', 'glass-scrim'];
function glassOf({ glass, wallpaper }) {
  if (!glass) return [];
  const spots = ['70% 60% at 8% 4%', '75% 70% at 96% 22%', '80% 70% at 30% 78%', '60% 55% at 92% 100%'];
  // How much is left differs in light and dark, so each side is worked out here.
  const left = (name, from) => `--ui-glass-${name}: light-dark(${[0, 1].map((i) => `color-mix(in srgb, var(--ui-${from}) ${glass[name][i]}%, transparent)`).join(', ')})`;
  return [
    `--ui-wallpaper: ${spots.map((at, i) => `radial-gradient(${at}, ${themed(wallpaper[0][i], wallpaper[1][i])}, transparent)`).join(', ')}, var(--ui-page)`,
    left('panel', 'float'), left('bar', 'page'), left('card', 'raised'), left('dark', 'inverse'),
    '--ui-glass-blur: blur(20px) saturate(1.7)',
    '--ui-glass-drop: linear-gradient(172deg, light-dark(rgb(255 255 255 / 92%), rgb(255 255 255 / 30%)) calc(50% - 16px), light-dark(rgb(255 255 255 / 55%), rgb(255 255 255 / 12%)) calc(50% + 16px))',
    '--ui-glass-bead: color-mix(in srgb, currentColor 78%, transparent)',
    // The light that runs along the edge of the glass: brightest at the top left, fainter across from it.
    `--ui-shadow-float: inset 1px 1px 1px -.5px light-dark(#fff, rgb(255 255 255 / 45%)), inset -1px -1px 1px -.5px light-dark(rgb(255 255 255 / 70%), rgb(255 255 255 / 18%)), ${t.shadows.float.map(([x, y, blur, name]) => `${x} ${y}px ${blur}px var(--ui-${name})`).join(', ')}`,
    '--ui-glass-scrim: light-dark(rgb(15 23 41 / 22%), rgb(0 0 0 / 45%))',
  ];
}

/**
 * A palette changes colours on the page or on a part of it. Its accent steps back where data-accent is set,
 * and what is worked out from the accent and the shadow colours is worked out again on that part.
 */
function paletteRules(line, workedOut) {
  return [
    '/* Palettes: data-palette picks a whole look, data-theme still picks light or dark, data-accent still picks another accent. */',
    // 'default' puts a part of a palette's page back to the look without one.
    ...Object.entries({ default: { colors: Object.fromEntries(Object.keys(Object.values(palettes)[0].colors).map((c) => [c, t.colors[c]])), accent: Object.values(t.accents)[0] }, ...palettes }).flatMap(([name, p]) => {
      const wrong = Object.keys(p.colors).filter((c) => !t.colors[c] || t.colors[c][0].startsWith('{'));
      if (wrong.length) throw new Error(`Palette ${name} can't set ${wrong.join(', ')}`);
      return [
        block(`[data-palette=${name}]`, [...(p.only ? [`color-scheme: ${p.only}`] : []), ...Object.entries(p.colors).map(line), ...glassOf(p)]),
        block(`[data-palette=${name}]${p.only ? '' : ':where(:not([data-accent]))'}`, [...Object.entries(p.accent).map(([k, v]) => `--ui-brand-${k}: ${v}`), ...ownFocus(p.accent, p.soft)]),
      ];
    }),
    block(':where([data-palette])', [...GLASS.map((name) => `--ui-${name}: initial`), ...workedOutSoft(), ...workedOut]),
  ];
}

export function tokensCss() {
  const [first] = Object.keys(t.accents);
  const own = (name) => [...Object.entries(t.accents[name]).map(([k, v]) => `--ui-brand-${k}: ${v}`), ...ownFocus(t.accents[name])];
  const value = (v) => (v.startsWith('{') ? `var(--ui-brand-${v.slice(1, -1)})` : color(v));
  const line = ([name, [light, dark]]) => `--ui-${name}: ${themed(value(light), value(dark))}`;
  const usesAccent = ([, [light]]) => light.startsWith('{');
  const all = Object.entries(t.colors);
  const shadows = Object.entries(t.shadows).map(([k, s]) => `--ui-shadow-${k}: ${s.map(([x, y, blur, name]) => `${x} ${y}px ${blur}px var(--ui-${name})`).join(', ')}`);
  return [
    '/* Light or dark follows the computer, unless data-theme="light" or data-theme="dark" is set on the page or on a part of it. */',
    ':root { color-scheme: light dark; }\n[data-theme=light] { color-scheme: light; }\n[data-theme=dark] { color-scheme: dark; }\n',
    block(':root', [
      ...Object.entries(t.fonts).map(([k, [name, rest]]) => `--ui-${k}: "${name}", ${rest}`),
      ...Object.entries(t.sizes).map(([k, [v]]) => `--ui-${k}: ${v}px`),
      ...all.filter((c) => !usesAccent(c)).map(line),
      ...shadows,
      ...Object.entries(t.layers).map(([k, v]) => `--ui-layer-${k}: ${v}`),
      ...Object.entries(t.movement).map(([k, v]) => `--ui-${k}: ${v}`),
      ...Object.entries(t.text).map(([k, [, weight, size, height, , font]]) => `--ui-text-${k}: ${weight} ${size}px/${height}px var(--ui-${font})`),
    ]),
    `@media (prefers-reduced-motion: reduce) { :root { --ui-duration-fast: 0ms; --ui-duration-slow: 0ms; } }\n`,
    ...Object.keys(t.accents).map((name) => block(name === first ? `:root, [data-accent=${name}]` : `[data-accent=${name}]`, own(name))),
    '/* --ui-brand-… are the accent itself; --ui-accent-… say what it is used for. Worked out from the accent above, so a project only sets the --ui-brand-… colours it wants to change. */',
    block(':root, [data-accent]', [
      ...workedOutSoft(),
      ...all.filter(usesAccent).map(line),
    ]),
    ...paletteRules(line, [...all.filter(usesAccent).map(line), ...shadows]),
    ...Object.entries(t.text).map(([k, [, , , , spacing]]) => `.ui-text-${k} { margin: 0; color: var(--ui-ink); font: var(--ui-text-${k}); letter-spacing: ${spacing ? `${spacing / 100}em` : 'normal'}; }`),
    '.ui-muted { color: var(--ui-muted); }\n',
  ].join('\n');
}

const svg = (name) => readFileSync(join(modules, 'lucide-static/icons', `${name}.svg`), 'utf8');
const inside = (name) => svg(name).replace(/<!--.*?-->/s, '').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s*\n\s*/g, '').replaceAll(' />', '/>');
export function iconsCss() {
  const image = (name) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inside(name)}</svg>`).replaceAll('%20', ' ').replaceAll('%22', "'").replaceAll('%3D', '=').replaceAll('%2F', '/')}")`;
  const inControls = ['check', 'chevron-down', 'chevron-right', 'chevrons-up-down', 'circle-alert', 'circle-check', 'minus', 'rotate-ccw', 'search'];
  return [
    '/* The shapes the controls draw themselves */',
    block(':root', inControls.map((name) => `--ui-icon-shape-${name}: ${image(name)}`)),
    '/* Icons for plain HTML: <span class="ui-icon ui-icon-check"></span>. They take the colour of the text. */',
    ".ui-icon { display: inline-block; flex: none; width: 20px; height: 20px; vertical-align: middle; }\nspan.ui-icon { background: currentColor; mask: var(--ui-icon) center / contain no-repeat; }\n.ui-icon-small { width: 16px; height: 16px; }\n.ui-icon-large { width: 24px; height: 24px; }",
    ...iconNames.map((name) => `.ui-icon-${name} { --ui-icon: ${image(name)}; }`), '',
  ].join('\n');
}
const iconsTs = () => `// Built from Lucide (ISC) by scripts/build.mjs. Add a name to tokens/icons.mjs, then build.\nexport const icons = {\n${iconNames.map((n) => `  '${n}': '${inside(n)}',\n`).join('')}};\nexport type IconName = keyof typeof icons;\n`;

const families = [['geist', 'Geist'], ['geist-mono', 'Geist Mono']];
const parts = ['latin', 'latin-ext'];
function fontsCss() {
  return families.flatMap(([pkg, family]) => {
    const css = readFileSync(join(modules, `@fontsource-variable/${pkg}/index.css`), 'utf8');
    return parts.map((part) => {
      const range = css.split('@font-face').find((b) => b.includes(`${pkg}-${part}-wght-normal.woff2`))?.match(/unicode-range:\s*([^;}]+)/)?.[1].trim();
      if (!range) throw new Error(`No unicode-range for ${pkg} ${part}`);
      return `@font-face { font-family: "${family}"; font-style: normal; font-weight: 100 900; font-display: swap; src: url("./fonts/${pkg}-${part}.woff2") format("woff2"); unicode-range: ${range}; }`;
    });
  }).join('\n') + '\n';
}

export function build(out) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, 'fonts'), { recursive: true });
  for (const [pkg] of families) {
    for (const part of parts) cpSync(join(modules, `@fontsource-variable/${pkg}/files/${pkg}-${part}-wght-normal.woff2`), join(out, 'fonts', `${pkg}-${part}.woff2`));
    cpSync(join(modules, `@fontsource-variable/${pkg}/LICENSE`), join(out, 'fonts', `${pkg}-LICENSE.txt`));
  }
  cpSync(join(modules, 'lucide-static/LICENSE'), join(out, 'lucide-LICENSE.txt'));
  // Most dark colours are Catppuccin's Mocha palette.
  cpSync(join(modules, '@catppuccin/palette/LICENSE'), join(out, 'catppuccin-LICENSE.txt'));

  const controls = readdirSync(join(root, 'src/css')).filter((f) => f.endsWith('.css') && f !== 'base.css').sort().map((f) => readFileSync(join(root, 'src/css', f), 'utf8'));
  const tokens = tokensCss(), icons = iconsCss(), fonts = fontsCss();
  const files = { 'tokens.css': tokens, 'icons.css': icons, 'fonts.css': fonts, 'base.css': readFileSync(join(root, 'src/css/base.css'), 'utf8'), 'styles.css': [fonts, tokens, icons, ...controls].join('\n') };
  for (const [name, css] of Object.entries(files)) writeFileSync(join(out, name), say + css);
  writeFileSync(join(out, 'tokens.json'), JSON.stringify({ accents: t.accents, palettes, colors: t.colors, sizes: t.sizes, text: t.text }, null, 2) + '\n');

  writeFileSync(join(root, 'src/react/icons.generated.ts'), iconsTs());
  cpSync(join(root, 'src/react/voice/recorder.js'), join(out, 'voice-recorder.js'));
  execFileSync(process.execPath, [join(modules, 'typescript/bin/tsc'), '-p', join(root, 'tsconfig.build.json'), '--outDir', join(out, 'react')], { stdio: 'inherit' });
}

if (process.argv[1] === import.meta.filename) build(path(process.argv[2] ?? join(root, 'dist')));
