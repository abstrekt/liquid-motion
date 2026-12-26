import '../dist/base.css';
import '../dist/styles.css';
import './site.css';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Avatar, Button, ButtonLink, Checkbox, Chip, Choices, CopyButton, Dialog, Dropdown, Field, Icon, IconButton, List, ListRow, Menu, Notice, Popover, Progress, Search, Segmented, Select, SideHeading, SideItem, SideMenu, SideSheet, Slider, startMotion, Switch, Tabs, TextBox, Toasts, TopBar, useToast,
  type IconName,
} from '../src/react/index.ts';
import { icons } from '../src/react/icons.generated.ts';
// @ts-expect-error plain JavaScript, no types
import { accents, colors } from '../tokens/tokens.mjs';
// @ts-expect-error plain JavaScript, no types
import { palettes } from '../tokens/palettes.mjs';
import { DIALS, MOVES, PRESSES, redrawLoading, TYPINGS, type Moves } from './dials.ts';
import { demos, wholeCode, wholeHtml, type Demo, type Knob, type Values } from './demos.tsx';

/** Two drops that are still joined. They pull apart and come back when the pointer is on the name. */
const Mark = () => <svg className="s-mark" viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#4f5d95" /><path fill="#eef0f7" d="M15.5 11.5q2.2 2.2 4.2 1.2a5 5 0 1 1 0 6.6q-2-1-4.2 1.2a6.6 6.6 0 1 1 0-9Z" /></svg>;
const REPO = 'https://github.com/abstrekt/unlined';
const INSTALL = __ON_NPM__ ? 'npm install @abstrekt/liquid-motion' : 'npm install --allow-git=root git+https://github.com/abstrekt/unlined.git';
const groups = [...new Set(demos.map((d) => d.group))];
const PALETTES: [string, string][] = [['default', 'Default'], ...Object.entries(palettes as Record<string, { name: string }>).map(([id, p]) => [id, p.name] as [string, string])];

// ---- the look of the whole page ----
// An accent of '' is the palette's own.
type Look = { theme: 'light' | 'dark' | 'auto'; palette: string; accent: string; corners: string; motion: boolean } & Moves;
const CORNERS: Record<string, [number, number, number]> = { Round: [99, 12, 20], Soft: [12, 10, 14], Square: [2, 2, 2] };
const lookCode = ({ theme, palette, accent, corners, ...rest }: Look) => {
  const attrs = [theme !== 'auto' && `data-theme="${theme}"`, palette !== 'default' && `data-palette="${palette}"`, accent && `data-accent="${accent}"`].filter(Boolean).join(' '), [c, f, p] = CORNERS[corners]!;
  const lines = [
    ...(corners === 'Round' ? [] : [`--ui-radius-control: ${c}px`, `--ui-radius-field: ${f}px`, `--ui-radius-panel: ${p}px`]),
    ...(Object.keys(MOVES) as (keyof Moves)[]).filter((k) => rest[k] !== MOVES[k]).map((k) => `--ui-${k}: ${rest[k]}`),
  ];
  return [`<html${attrs && ` ${attrs}`}>`, lines.length > 0 && `:root {\n${lines.map((l) => `  ${l};`).join('\n')}\n}`].filter(Boolean).join('\n\n');
};
function LookKnobs({ look, set }: { look: Look; set: (change: Partial<Look>) => void }) {
  return (
    <div className="s-look">
      <Field label="Palette"><Choices options={PALETTES.map(([value, label]) => ({ value, label }))} value={look.palette} onValue={(palette) => set({ palette, accent: '' })} /></Field>
      <Field label="Accent"><Choices options={[...(look.palette === 'default' ? [] : [{ value: '', label: 'Its own' }]), ...((palettes as Record<string, { only?: string }>)[look.palette]?.only ? [] : Object.keys(accents).map((a) => ({ value: a, label: a[0]!.toUpperCase() + a.slice(1) })))]} value={look.accent || (look.palette === 'default' ? 'electric' : '')} onValue={(a) => set({ accent: look.palette === 'default' && a === 'electric' ? '' : a })} className="s-accents" /></Field>
      <Field label="Theme"><Segmented options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'auto', label: 'Auto' }]} value={look.theme} onValue={(theme) => set({ theme: theme as Look['theme'] })} /></Field>
      <Field label="Corners"><Segmented options={Object.keys(CORNERS).map((c) => ({ value: c, label: c }))} value={look.corners} onValue={(corners) => set({ corners })} /></Field>
      <Switch label="Movement" hint="Icons play when you point at them." checked={look.motion} onValue={(motion) => set({ motion })} />
    </div>
  );
}

/** Every setting of the movement, and one of each kind of thing that moves. */
function Movement({ look, set }: { look: Look; set: (change: Partial<Look>) => void }) {
  const [open, setOpen] = useState<'dialog' | 'sheet'>(), toast = useToast();
  return (
    <section className="s-yours" aria-labelledby="motion">
      <div>
        <h2 className="ui-text-heading-1" id="motion">Set how it moves</h2>
        <p className="ui-muted">Press, type, slide and open things here. The whole page follows what you set.</p>
        <div className="s-play">
          <div className="s-row"><Button kind="primary">Press me</Button><Button>Or me</Button><IconButton icon="bell" label="Ring" /></div>
          <TextBox aria-label="Type here" placeholder="Type here" />
          <Segmented aria-label="Slide" options={['Day', 'Week', 'Year'].map((v) => ({ value: v, label: v }))} defaultValue="Day" />
          <Slider aria-label="Drag" defaultValue={40} />
          <Switch label="Switch" defaultChecked />
          <div className="s-row">
            <Button onClick={() => setOpen('dialog')}>Dialog</Button><Button onClick={() => setOpen('sheet')}>Side sheet</Button>
            <Menu aria-label="Example menu" trigger={<Button>Menu</Button>} items={[{ label: 'Rename', icon: 'pencil' }, { label: 'Copy', icon: 'copy' }, 'line', { label: 'Delete', icon: 'trash-2', danger: true }]} />
            <Button onClick={() => toast('Saved')}>Message</Button>
          </div>
        </div>
        <Dialog open={open === 'dialog'} onClose={() => setOpen(undefined)} closeOutside title="It comes in as you set it" actions={<Button kind="primary" onClick={() => setOpen(undefined)}>Close</Button>}>And it leaves the same way, in about half the time.</Dialog>
        <SideSheet open={open === 'sheet'} onClose={() => setOpen(undefined)} closeOutside title="A side sheet" actions={<Button kind="primary" onClick={() => setOpen(undefined)}>Close</Button>}>It slides in from the side.</SideSheet>
      </div>
      <div className="s-look">
        {DIALS.map(({ name, label, hint, min, max }) => <Field key={name} label={`${label}: ${look[name]}`} hint={hint}><Slider min={min} max={max} step={.05} value={look[name]} onValue={(v) => set({ [name]: v })} /></Field>)}
        <Field label="When pressed"><Select options={PRESSES} value={look.press} onValue={(press) => set({ press })} /></Field>
        <Field label="While typing"><Select options={TYPINGS} value={look.typing} onValue={(typing) => set({ typing })} /></Field>
        <div><Button size="small" icon="rotate-ccw" onClick={() => set(MOVES)}>Back to the usual</Button></div>
      </div>
    </section>
  );
}

// ---- every palette side by side ----
const SWATCHES = ['page', 'raised', 'ink', 'accent-fill', 'line-strong', 'green-tint', 'yellow-tint', 'red-tint', 'purple-tint'];
function Palettes({ look, set }: { look: Look; set: (change: Partial<Look>) => void }) {
  return (
    <section className="s-palettes" aria-labelledby="palettes">
      <h2 className="ui-text-heading-1" id="palettes">Palettes</h2>
      <p className="ui-muted">A whole look: page, cards, text, fills and accent. Some have a light and a dark side. The others, from Clay to Espresso, have one look each. Liquid Glass is see-through, over a wallpaper.</p>
      <div className="s-palette-list">{PALETTES.map(([id, name]) => (
        <article key={id} className="s-palette" data-palette={id} data-theme={look.theme === 'auto' ? undefined : look.theme} aria-label={name}>
          <h3 className="ui-text-heading-2">{name}</h3>
          <ul className="s-swatches">{SWATCHES.map((c) => <li key={c} title={c} style={{ background: `var(--ui-${c})` }}><span className="s-hidden">{c}</span></li>)}</ul>
          <div className="s-palette-card">
            <p>Text on a card. <span className="ui-muted">Second text.</span></p>
            <div className="s-chips"><Chip tone="accent">Accent</Chip><Chip tone="green">Done</Chip><Chip tone="yellow">Waiting</Chip><Chip tone="red">Failed</Chip><Chip tone="purple">Draft</Chip><Chip>Plain</Chip></div>
          </div>
          <Button kind="primary" onClick={() => set({ palette: id, accent: '' })}>{look.palette === id ? 'In use' : 'Use this one'}<span className="s-hidden">: {name}</span></Button>
        </article>
      ))}</div>
    </section>
  );
}

// ---- light and dark in one screen ----
// The side menu takes one theme and the rest the other: data-theme on a part is all it needs.
const MIXES: { palette: string; side: 'light' | 'dark' }[] = [
  { palette: 'ink-paper', side: 'dark' }, { palette: 'monsoon', side: 'dark' }, { palette: 'lantern', side: 'dark' },
  { palette: 'graphite', side: 'light' }, { palette: 'signal', side: 'dark' },
  { palette: 'cozy', side: 'dark' }, { palette: 'clean', side: 'dark' },
];
function Mixes() {
  return (
    <section className="s-palettes" aria-labelledby="mixes">
      <h2 className="ui-text-heading-1" id="mixes">Light and dark together</h2>
      <p className="ui-muted">A side menu in one, the page in the other. Put <code>data-theme</code> on the menu and set its text colour.</p>
      <div className="s-palette-list">{MIXES.map(({ palette, side }) => {
        const main = side === 'dark' ? 'light' : 'dark', name = PALETTES.find(([id]) => id === palette)![1], label = `${name}, ${side} menu`;
        return (
          <article key={palette} className="s-mix" data-palette={palette} data-theme={main} data-mix={palette} aria-label={label}>
            <SideMenu aria-label={label} data-theme={side}><SideHeading>{name}</SideHeading><SideItem href="#mixes" current>Home</SideItem><SideItem href="#mixes">Files</SideItem><SideItem href="#mixes">Team</SideItem></SideMenu>
            <div className="s-mix-page">
              <h3 className="ui-text-heading-2">Invoices</h3>
              <div className="s-palette-card"><p>Text on a card. <span className="ui-muted">Second text.</span></p><div className="s-chips"><Chip tone="green">Done</Chip><Chip tone="yellow">Waiting</Chip><Chip tone="red">Failed</Chip></div></div>
              <Button kind="primary">New invoice</Button>
            </div>
          </article>
        );
      })}</div>
    </section>
  );
}

// ---- code ----
const PARTS = /(\/\/[^\n]*|'[^'\n]*'|"[^"\n]*"|`[^`]*`|<\/?[A-Za-z][\w.]*|\/?>)/;
function Code({ text }: { text: string }) {
  return <pre className="s-code" tabIndex={0}><code>{text.split(PARTS).map((x, i) => (i % 2 ? <span key={i} className={x.startsWith('//') ? 's-note' : /^['"`]/.test(x) ? 's-word' : 's-tag'}>{x}</span> : x))}</code></pre>;
}

// ---- one control to try ----
const said: Record<string, string> = { off: 'Disabled', small: 'Small', busy: 'Busy', words: 'Words', kind: 'Kind', icon: 'Icon', hint: 'Hint', error: 'Error', closeOutside: 'A press outside closes it', loopOnly: 'Only the loop', showCaption: 'Show its name', many: 'More than one', long: 'A long list', slim: 'Slim', at: 'The work is at step', second: 'Payment is', partly: 'Some of them', pick: 'Rows can be picked', press: 'Rows can be pressed', remove: 'Can be removed', multiple: 'More than one file', value: 'Show the number', stay: 'It stays', external: 'Opens a new tab', done: 'Done, of 10', close: 'Can be closed', action: 'Button', wide: 'Wide' };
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
        <h1 className="s-title">Liquid Motion</h1>
        <p className="ui-text-lead ui-muted">A borderless liquid design system, for any web page. Soft backgrounds do the work of lines. Use it as plain CSS or as React components, in light and dark.</p>
        <div className="s-install"><code>{INSTALL}</code><CopyButton text={INSTALL} /></div>
        <div className="s-go"><ButtonLink href="#button" kind="primary" icon="arrow-down">Try the controls</ButtonLink><ButtonLink href={`${REPO}#readme`}>Read the docs</ButtonLink></div>
      </div>
      {children}
    </section>
  );
}

function Page() {
  const [look, setLook] = useState<Look>({ theme: 'auto', palette: 'default', accent: '', corners: 'Round', motion: true, ...MOVES }), set = (change: Partial<Look>) => setLook((old) => ({ ...old, ...change }));
  const [at, setAt] = useState('');
  useEffect(() => {
    const root = document.documentElement, [c, f, p] = CORNERS[look.corners]!;
    if (look.theme === 'auto') delete root.dataset.theme; else root.dataset.theme = look.theme;
    if (look.accent) root.dataset.accent = look.accent; else delete root.dataset.accent;
    if (look.palette === 'default') delete root.dataset.palette; else root.dataset.palette = look.palette;
    for (const [k, v] of [['control', c], ['field', f], ['panel', p]] as const) root.style.setProperty(`--ui-radius-${k}`, `${v}px`);
    for (const k of Object.keys(MOVES) as (keyof Moves)[]) root.style.setProperty(`--ui-${k}`, String(look[k]));
  }, [look]);
  useEffect(redrawLoading, [look.press]);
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
      <TopBar start={<a className="s-logo" href="#top" aria-label="Liquid Motion, to the top"><Mark /><span>Liquid Motion</span></a>} end={<><Popover side="end" title="Make it yours" width={360} trigger={<Button icon="settings">Look</Button>}><LookKnobs look={look} set={set} /></Popover><ButtonLink href={REPO} kind="quiet">GitHub</ButtonLink></>} />
      <main id="top">
        <Head><Sample /></Head>
        <Movement look={look} set={set} />
        <Palettes look={look} set={set} />
        <Mixes />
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
