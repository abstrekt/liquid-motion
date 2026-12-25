import '../dist/base.css';
import '../dist/styles.css';
import './site.css';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Avatar, Button, ButtonLink, Checkbox, Chip, Choices, CopyButton, Dropdown, Field, Icon, List, ListRow, Notice, Popover, Progress, Search, Segmented, Select, SideHeading, SideItem, SideMenu, startMotion, Switch, Tabs, TextBox, Toasts, TopBar, useToast,
  type IconName,
} from '../src/react/index.ts';
import { icons } from '../src/react/icons.generated.ts';
// @ts-expect-error plain JavaScript, no types
import { accents, colors } from '../tokens/tokens.mjs';
import { demos, wholeCode, wholeHtml, type Demo, type Knob, type Values } from './demos.tsx';

const REPO = 'https://github.com/abstrekt/unlined';
const INSTALL = __ON_NPM__ ? 'npm install unlined' : 'npm install --allow-git=root git+https://github.com/abstrekt/unlined.git';
const groups = [...new Set(demos.map((d) => d.group))];

// ---- the look of the whole page ----
type Look = { theme: 'light' | 'dark' | 'auto'; accent: string; corners: string; motion: boolean };
const CORNERS: Record<string, [number, number, number]> = { Round: [99, 12, 20], Soft: [12, 10, 14], Square: [2, 2, 2] };
const lookCode = ({ theme, accent, corners }: Look) => {
  const attrs = [theme !== 'auto' && `data-theme="${theme}"`, accent !== 'electric' && `data-accent="${accent}"`].filter(Boolean).join(' '), [c, f, p] = CORNERS[corners]!;
  return [`<html${attrs && ` ${attrs}`}>`, corners !== 'Round' && `:root {\n  --ui-radius-control: ${c}px;\n  --ui-radius-field: ${f}px;\n  --ui-radius-panel: ${p}px;\n}`].filter(Boolean).join('\n\n');
};
function LookKnobs({ look, set }: { look: Look; set: (change: Partial<Look>) => void }) {
  return (
    <div className="s-look">
      <Field label="Accent"><Choices options={Object.keys(accents).map((a) => ({ value: a, label: a[0]!.toUpperCase() + a.slice(1) }))} value={look.accent} onValue={(accent) => set({ accent })} className="s-accents" /></Field>
      <Field label="Theme"><Segmented options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'auto', label: 'Auto' }]} value={look.theme} onValue={(theme) => set({ theme: theme as Look['theme'] })} /></Field>
      <Field label="Corners"><Segmented options={Object.keys(CORNERS).map((c) => ({ value: c, label: c }))} value={look.corners} onValue={(corners) => set({ corners })} /></Field>
      <Switch label="Movement" hint="Icons play when you point at them." checked={look.motion} onValue={(motion) => set({ motion })} />
    </div>
  );
}

// ---- code ----
const PARTS = /(\/\/[^\n]*|'[^'\n]*'|"[^"\n]*"|`[^`]*`|<\/?[A-Za-z][\w.]*|\/?>)/;
function Code({ text }: { text: string }) {
  return <pre className="s-code" tabIndex={0}><code>{text.split(PARTS).map((x, i) => (i % 2 ? <span key={i} className={x.startsWith('//') ? 's-note' : /^['"`]/.test(x) ? 's-word' : 's-tag'}>{x}</span> : x))}</code></pre>;
}

// ---- one control to try ----
const said: Record<string, string> = { off: 'Disabled', small: 'Small', busy: 'Busy', words: 'Words', kind: 'Kind', icon: 'Icon', hint: 'Hint', error: 'Error', closeOutside: 'A press outside closes it', showCaption: 'Show its name', many: 'More than one', long: 'A long list', slim: 'Slim', at: 'The work is at step', second: 'Payment is', partly: 'Some of them', pick: 'Rows can be picked', press: 'Rows can be pressed', remove: 'Can be removed', multiple: 'More than one file', value: 'Show the number', stay: 'It stays', external: 'Opens a new tab', done: 'Done, of 10', close: 'Can be closed', action: 'Button', wide: 'Wide' };
const nameOf = (k: string) => said[k] ?? k[0]!.toUpperCase() + k.slice(1);
function KnobField({ name, knob, value, onValue }: { name: string; knob: Knob; value: string | boolean; onValue: (v: string | boolean) => void }) {
  if (knob === 'switch') return <Switch label={nameOf(name)} checked={!!value} onValue={onValue} />;
  if (knob === 'text') return <Field label={nameOf(name)}><TextBox value={String(value)} onValue={onValue} /></Field>;
  return <Field label={nameOf(name)}><Select options={knob.map((k) => ({ value: k, label: k }))} value={String(value)} onValue={onValue} /></Field>;
}
function Try({ demo }: { demo: Demo }) {
  const [s, setS] = useState<Values>(demo.start), knobs = Object.entries(demo.knobs), [lang, setLang] = useState('react');
  const react = wholeCode(demo, s), html = wholeHtml(demo, s), text = lang === 'html' && html ? html : react;
  return (
    <section className="s-try" id={demo.id} aria-labelledby={`${demo.id}-name`}>
      <h3 className="ui-text-heading-1" id={`${demo.id}-name`}>{demo.name}</h3>
      <p className="ui-text-lead ui-muted">{demo.line}</p>
      <div className="s-box" data-knobs={knobs.length > 0}>
        <div className="s-stage" data-wide={demo.wide}>{demo.draw(s)}</div>
        {knobs.length > 0 && <div className="s-knobs" role="group" aria-label={`Options of ${demo.name}`}>{knobs.map(([k, knob]) => <KnobField key={k} name={k} knob={knob} value={s[k]!} onValue={(v) => setS((old) => ({ ...old, [k]: v }))} />)}</div>}
        <div className="s-codes">
          <div className="s-code-head">{html ? <Segmented aria-label={`Code for ${demo.name}`} options={[{ value: 'react', label: 'React' }, { value: 'html', label: 'HTML' }]} value={lang} onValue={setLang} /> : <span className="ui-text-small ui-muted">React. In plain HTML this one needs a script of your own.</span>}<CopyButton text={text} /></div>
          <Code text={text} />
        </div>
      </div>
    </section>
  );
}

// ---- icons and colours ----
function Icons() {
  const [find, setFind] = useState(''), toast = useToast(), all = Object.keys(icons) as IconName[], shown = all.filter((n) => n.includes(find.trim().toLowerCase()));
  return (
    <section className="s-try" id="icons" aria-labelledby="icons-name">
      <h3 className="ui-text-heading-1" id="icons-name">Icons</h3>
      <p className="ui-text-lead ui-muted">{all.length} from Lucide. Press one to copy its name.</p>
      <div style={{ maxWidth: 320 }}><Search label="Search icons" value={find} onValue={setFind} /></div>
      <div className="s-icons">{shown.map((n) => <button key={n} type="button" className="ui-option s-icon" onClick={() => { navigator.clipboard.writeText(n).then(() => toast({ text: `Copied ${n}`, icon: 'check' }), () => toast('Copying is blocked in this browser')); }}><Icon name={n} size="large" /><span>{n}</span></button>)}</div>
      <p role="status" className="ui-muted">{shown.length ? '' : 'No icon has that name.'}</p>
    </section>
  );
}
function Colours() {
  const toast = useToast();
  return (
    <section className="s-try" id="colours" aria-labelledby="colours-name">
      <h3 className="ui-text-heading-1" id="colours-name">Colours</h3>
      <p className="ui-text-lead ui-muted">Every one is a CSS variable, and follows the theme and the accent. Press one to copy it.</p>
      <div className="s-colours">{Object.entries(colors as Record<string, [string, string, string]>).map(([n, [, , what]]) => <button key={n} type="button" className="ui-option s-colour" title={what} onClick={() => { navigator.clipboard.writeText(`var(--ui-${n})`).then(() => toast({ text: `Copied var(--ui-${n})`, icon: 'check' }), () => toast('Copying is blocked in this browser')); }}><i style={{ background: `var(--ui-${n})` }} /><span>{n}</span></button>)}</div>
    </section>
  );
}

// ---- the top ----
function Sample() {
  const [sent, setSent] = useState(false);
  return (
    <div className="s-sample" role="group" aria-label="An example made of these controls">
      <Tabs aria-label="Example" tabs={[
        { value: 'team', label: 'Team', count: 2, content: <div className="s-stack"><List><ListRow start={<Avatar name="Ada Lovelace" />} title="Ada Lovelace" detail="ada@example.com" end={<Chip tone="accent">Owner</Chip>} /><ListRow start={<Avatar name="Grace Hopper" />} title="Grace Hopper" detail="grace@example.com" end={<Chip>Editor</Chip>} /></List>
          <form className="s-invite" onSubmit={(e) => { e.preventDefault(); setSent(true); }}><Field label="Invite someone"><TextBox type="email" placeholder="name@example.com" required onValue={() => setSent(false)} /></Field><Button kind="primary" type="submit" icon="mail">Send</Button></form>{sent && <Notice tone="green">Sent. Only in this example, of course.</Notice>}</div> },
        { value: 'plan', label: 'Plan', content: <div className="s-stack"><Field label="Billed"><Choices options={[{ value: 'm', label: 'Each month' }, { value: 'y', label: 'Each year' }]} defaultValue="y" /></Field><Progress label="Storage" value={62} valueText="62%" /><Checkbox label="Tell me at 80%" defaultChecked /></div> },
      ]} />
    </div>
  );
}
function Head({ children }: { children: ReactNode }) {
  return (
    <section className="s-hero">
      <div className="s-words">
        <h1 className="s-title">Controls without outlines</h1>
        <p className="ui-text-lead ui-muted">A design system for any web page. Soft backgrounds do the work of lines. Use it as plain CSS or as React components, in light and dark.</p>
        <div className="s-install"><code>{INSTALL}</code><CopyButton text={INSTALL} /></div>
        <div className="s-go"><ButtonLink href="#button" kind="primary" icon="arrow-down">Try the controls</ButtonLink><ButtonLink href={`${REPO}#readme`}>Read the docs</ButtonLink></div>
      </div>
      {children}
    </section>
  );
}

function Page() {
  const [look, setLook] = useState<Look>({ theme: 'auto', accent: 'electric', corners: 'Round', motion: true }), set = (change: Partial<Look>) => setLook((old) => ({ ...old, ...change }));
  const [at, setAt] = useState('');
  useEffect(() => {
    const root = document.documentElement, [c, f, p] = CORNERS[look.corners]!;
    if (look.theme === 'auto') delete root.dataset.theme; else root.dataset.theme = look.theme;
    root.dataset.accent = look.accent;
    for (const [k, v] of [['control', c], ['field', f], ['panel', p]] as const) root.style.setProperty(`--ui-radius-${k}`, `${v}px`);
  }, [look]);
  useEffect(() => (look.motion ? startMotion() : undefined), [look.motion]);
  useEffect(() => {
    // The one nearest the top of the window is the open one.
    const all = [...document.querySelectorAll('.s-try')], seen = new Set<Element>();
    const watch = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); setAt(all.find((x) => seen.has(x))?.id ?? ''); }, { rootMargin: `-${parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 24}px 0px -50% 0px` });
    for (const x of all) watch.observe(x);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    // The side menu keeps the open one in view, without moving the page.
    const menu = document.querySelector<HTMLElement>('.s-side .ui-side-menu'), item = menu?.querySelector<HTMLElement>('[aria-current]');
    if (!menu || !item) return;
    const m = menu.getBoundingClientRect(), i = item.getBoundingClientRect();
    if (i.top < m.top + 40) menu.scrollTop += i.top - m.top - 40; else if (i.bottom > m.bottom - 80) menu.scrollTop += i.bottom - m.bottom + 80;
  }, [at]);
  const places = useMemo(() => [...demos.map((d) => ({ value: d.id, label: d.name, hint: d.group })), { value: 'icons', label: 'Icons', hint: 'Basics' }, { value: 'colours', label: 'Colours', hint: 'Basics' }], []);
  const to = (id: string) => { location.hash = id; };
  return (
    <>
      <a className="s-skip ui-button" href="#button">Go to the controls</a>
      <TopBar start={<a className="s-logo" href="#top" aria-label="Unlined, to the top"><svg viewBox="0 0 32 16" width="36" height="18" aria-hidden><rect width="32" height="16" rx="8" fill="var(--ui-accent-fill)" /><circle cx="24" cy="8" r="5" fill="var(--ui-on-accent)" /></svg><span>Unlined</span></a>} end={<><Popover side="end" title="Make it yours" width={360} trigger={<Button icon="settings">Look</Button>}><LookKnobs look={look} set={set} /></Popover><ButtonLink href={REPO} kind="quiet">GitHub</ButtonLink></>} />
      <main id="top">
        <Head><Sample /></Head>
        <section className="s-yours" aria-labelledby="yours">
          <div><h2 className="ui-text-heading-1" id="yours">Make it yours</h2><p className="ui-muted">Change something: this whole page follows. These lines do the same in your project.</p><Code text={lookCode(look)} /><CopyButton text={lookCode(look)} /></div>
          <LookKnobs look={look} set={set} />
        </section>
        <div className="s-all">
          <div className="s-side">
            <SideMenu aria-label="Controls">{groups.map((g) => <div key={g} className="s-side-group"><SideHeading>{g}</SideHeading>{demos.filter((d) => d.group === g).map((d) => <SideItem key={d.id} href={`#${d.id}`} current={at === d.id}>{d.name}</SideItem>)}</div>)}<SideHeading>Basics</SideHeading><SideItem href="#icons" current={at === 'icons'}>Icons</SideItem><SideItem href="#colours" current={at === 'colours'}>Colours</SideItem></SideMenu>
          </div>
          <div className="s-jump"><Dropdown aria-label="Go to a control" placeholder="Go to a control" wide options={places} value={at} onValue={to} searchLabel="Search controls" /></div>
          <div className="s-list">{groups.map((g) => <div key={g}><h2 className="s-group">{g}</h2>{demos.filter((d) => d.group === g).map((d) => <Try key={d.id} demo={d} />)}</div>)}<h2 className="s-group">Basics</h2><Icons /><Colours /></div>
        </div>
      </main>
      <footer className="s-foot"><p>MIT licence. The font is Geist, the icons are Lucide’s, and most dark colours come from Catppuccin.</p><p><a className="ui-link" href={REPO}>Code and docs</a></p></footer>
    </>
  );
}
createRoot(document.getElementById('root')!).render(<Toasts><Page /></Toasts>);
