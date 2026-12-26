// Checks the code the page shows: every example, for every value of every option, must pass the type checker,
// and its HTML may only use classes and icons that the package has. Run: npm run site:check
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const out = 'site/.examples', css = readFileSync('dist/styles.css', 'utf8'), wrong = [];
const vite = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const { demos, wholeCode, wholeHtml } = await vite.ssrLoadModule('/site/demos.tsx');
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
let n = 0;
for (const demo of demos) {
  const values = (knob) => (knob === 'switch' ? [true, false] : knob === 'text' ? ['', '“Q” "q" & <b>', "it's {here}\\"] : knob);
  const states = [demo.start, ...Object.entries(demo.knobs).flatMap(([k, knob]) => values(knob).map((v) => ({ ...demo.start, [k]: v })))];
  states.forEach((s, i) => {
    const code = wholeCode(demo, s), { setup = '', jsx } = demo.code(s);
    writeFileSync(`${out}/${demo.id}-${i}.tsx`, `${code.slice(0, code.indexOf('\n\n')).replace("'@abstrekt/liquid-motion'", "'../../src/react/index.ts'")}\nexport function Example() {\n${setup}\nreturn <>${jsx}</>;\n}\n`); n++;
    for (const [, all] of (wholeHtml(demo, s) ?? '').matchAll(/class="([^"]*)"/g)) for (const c of all.split(' ')) if (!new RegExp(`\\.${c}(?![\\w-])`).test(css)) wrong.push(`${demo.id}: no class ${c}`);
  });
}
// The page promises every control, so one that is missing here is a fault. Motion draws nothing (the page starts the same script itself), and Icon has a part of the page to itself.
const names = Object.entries(await vite.ssrLoadModule('/src/react/index.ts')).filter(([k, v]) => /^[A-Z][a-z]/.test(k) && typeof v === 'function' && !['Motion', 'Icon'].includes(k)).map(([k]) => k);
const shown = demos.flatMap((d) => Object.entries(d.knobs).flatMap(([k, knob]) => (Array.isArray(knob) ? knob : knob === 'switch' ? [true, false] : [d.start[k]]).map((v) => wholeCode(d, { ...d.start, [k]: v }))).concat(wholeCode(d, d.start))).join('\n');
for (const name of names) if (!new RegExp(`<${name}\\b`).test(shown)) wrong.push(`${name}: no example on the page`);
await vite.close();
// By name, because the type checker skips folders that start with a dot.
writeFileSync(`${out}/tsconfig.json`, JSON.stringify({ extends: '../../tsconfig.json', include: ['./*.tsx', '../env.d.ts'] }));
try { execFileSync('npx', ['tsc', '--noEmit', '-p', out], { encoding: 'utf8' }); } catch (e) { wrong.push(e.stdout); }
const read = execFileSync('npx', ['tsc', '-p', out, '--listFilesOnly'], { encoding: 'utf8' }).split('\n').filter((l) => l.includes('/.examples/')).length;
if (read !== n) wrong.push(`only ${read} of ${n} examples were read`);
if (wrong.length) { console.error([...new Set(wrong)].join('\n')); process.exit(1); }
rmSync(out, { recursive: true });
console.log(`${demos.length} controls, ${n} examples: all fine`);
process.exit(0);
