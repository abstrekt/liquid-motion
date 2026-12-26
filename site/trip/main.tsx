// A sample app: a trip planner with made-up trips. Everything works, nothing is sent or kept. To remove it, delete this
// folder, its line in ../vite.config.ts and the links to it in ../main.tsx.
import '../../dist/base.css';
import '../../dist/styles.css';
import './trip.css';
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactElement, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  applyMoves, Avatar, Button, Card, Checkbox, Chip, Choices, CopyButton, CountUp, Dialog, Dropdown, EmptyView, Field, Icon, IconButton, KeyValueList, List, ListRow, Menu, Motion, MOTIONS, MotionSettings, movesOf,
  Popover, Progress, Segmented, SideSheet, SkeletonFor, Slider, Tabs, TextBox, Toasts, Tooltip, TopBar, useGlide, useToast, type Moves, type Tone,
} from '../../src/react/index.ts';
// @ts-expect-error plain JavaScript, no types
import { palettes } from '../../tokens/palettes.mjs';
// @ts-expect-error plain JavaScript, no types
import { accents } from '../../tokens/tokens.mjs';
import { Scene } from './Scene.tsx';
import { ME, newId, settle, TRIPS, type Cost, type Kind, type Sky, type Stop, type Trip } from './trips.ts';

const CUP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3v2M12 3v2"/></svg>';
const lines = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const CLOUD = '<path d="M7 16a4 4 0 0 1 .4-8A5.5 5.5 0 0 1 18 9.5a3.3 3.3 0 0 1-.5 6.5z"/>', SHUFFLE = lines('<path d="M3 7h3.5c5 0 6 10 11 10H21"/><path d="M3 17h3.5c1.6 0 2.8-1 3.8-2.5M13.5 9.5c1-1.5 2.3-2.5 4-2.5H21"/><path d="m18 4 3 3-3 3M18 14l3 3-3 3"/>');
const SKY: Record<Sky, { label: string; icon: ReactElement }> = { sun: { label: 'Sunny', icon: <Icon name="sun" /> }, cloud: { label: 'Cloudy', icon: <Icon name="cloud" svg={lines(CLOUD)} /> }, rain: { label: 'Rain', icon: <Icon name="rain" svg={lines(`${CLOUD}<path d="M9 19v2M13 19v2"/>`)} /> }, snow: { label: 'Snow', icon: <Icon name="snow" svg={lines(`${CLOUD}<path d="M9 20h.01M13 20h.01M11 22h.01"/>`)} /> } };
const KINDS: Record<Kind, { label: string; icon: ReactElement; tone?: Tone }> = {
  see: { label: 'See', icon: <Icon name="eye" />, tone: 'accent' }, eat: { label: 'Eat', icon: <Icon name="cup" svg={CUP} />, tone: 'yellow' }, go: { label: 'Travel', icon: <Icon name="globe" />, tone: 'green' }, stay: { label: 'Stay', icon: <Icon name="house" /> }, out: { label: 'Night out', icon: <Icon name="moon" />, tone: 'purple' },
};
const euros = (n: number) => `€${n.toLocaleString('en', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const byTime = (a: Stop, b: Stop) => a.time.localeCompare(b.time);
type Change = (change: (t: Trip) => Partial<Trip>) => void;

// ---- the plan ----
type Draft = { id?: string; title: string; time: string; detail: string; kind: Kind; day: string };
const EMPTY: Draft = { title: '', time: '12:00', detail: '', kind: 'see', day: '0' };
function StopForm({ open, trip, draft, setDraft, save, close }: { open: boolean; trip: Trip; draft: Draft; setDraft: (d: Draft) => void; save: () => void; close: () => void }) {
  const [missing, setMissing] = useState(false), set = (change: Partial<Draft>) => setDraft({ ...draft, ...change });
  const send = (e: FormEvent) => { e.preventDefault(); if (draft.title.trim()) save(); else setMissing(true); };
  return (
    <Dialog open={open} onClose={close} title={draft.id ? 'Change this stop' : 'Add a stop'} onSubmit={send} actions={<><Button onClick={close}>Cancel</Button><Button kind="primary" type="submit">{draft.id ? 'Save' : 'Add'}</Button></>}>
      <div className="t-form">
        <Field label="What" error={missing && !draft.title.trim() ? 'Give it a name' : undefined}><TextBox value={draft.title} placeholder="Lunch by the sea" autoFocus onValue={(title) => set({ title })} /></Field>
        <Field label="Kind"><Choices options={Object.entries(KINDS).map(([value, k]) => ({ value, label: k.label }))} value={draft.kind} onValue={(kind) => set({ kind: kind as Kind })} /></Field>
        <div className="t-two">
          <Field label="Day"><Dropdown options={trip.days.map((d, i) => ({ value: `${i}`, label: d.long }))} value={draft.day} onValue={(day) => set({ day })} /></Field>
          <Field label="Time"><TextBox type="time" value={draft.time} onValue={(time) => set({ time })} /></Field>
        </div>
        <Field label="Note" optional><TextBox value={draft.detail} onValue={(detail) => set({ detail })} /></Field>
      </div>
    </Dialog>
  );
}
function Plan({ trip, day, setDay, change }: { trip: Trip; day: number; setDay: (day: number) => void; change: Change }) {
  const toast = useToast(), [draft, setDraft] = useState<Draft>(EMPTY), [asking, setAsking] = useState(false), ask = (d: Draft) => { setDraft(d); setAsking(true); }, rows = useRef<HTMLDivElement>(null), stops = trip.stops.filter((s) => s.day === day).sort(byTime);
  useGlide(rows, stops.map((s) => s.id).join());
  const stay = (s: Stop) => change((t) => ({ stops: t.stops.map((x) => (x.id === s.id ? s : x)) }));
  const like = (s: Stop) => stay({ ...s, likes: s.likes.includes(ME) ? s.likes.filter((x) => x !== ME) : [...s.likes, ME] });
  const move = (s: Stop, to: number) => { stay({ ...s, day: to }); toast({ text: `Moved to ${trip.days[to]!.long.split(' ')[0]}`, icon: 'check', action: { label: 'Undo', onPress: () => stay(s) } }); };
  const remove = (s: Stop) => { change((t) => ({ stops: t.stops.filter((x) => x.id !== s.id) })); toast({ text: `“${s.title}” removed`, icon: 'trash-2', action: { label: 'Undo', onPress: () => change((t) => ({ stops: [...t.stops, s] })) } }); };
  const save = () => {
    const d = draft, to = +d.day, s = { id: d.id ?? newId(), day: to, time: d.time || '12:00', kind: d.kind, title: d.title.trim(), detail: d.detail.trim() }, old = trip.stops.find((x) => x.id === d.id);
    if (old) stay({ ...old, ...s }); else change((t) => ({ stops: [...t.stops, { ...s, likes: [ME] }] }));
    setAsking(false); setDay(to); toast({ text: old ? 'Stop changed' : 'Stop added', icon: 'check' });
  };
  return (
    <div className="t-plan">
      <div className="t-main">
        <div className="t-bar">
          <Segmented aria-label="Day" options={trip.days.map((d, i) => ({ value: `${i}`, label: d.short }))} value={`${day}`} onValue={(v) => setDay(+v)} />
          <Button icon="plus" kind="primary" onClick={() => ask({ ...EMPTY, day: `${day}` })}>Add a stop</Button>
        </div>
        <h2 className="ui-text-heading-2">{trip.days[day]!.long}</h2>
        <div ref={rows}>
          {stops.length === 0 ? <EmptyView icon="sun" title="A free day" actions={<Button onClick={() => ask({ ...EMPTY, day: `${day}` })}>Add a stop</Button>}>Nothing planned yet.</EmptyView> : (
            <List className="ui-arrive t-stops" key={`${trip.id}${day}`}>
              {stops.map((s) => {
                const k = KINDS[s.kind], mine = s.likes.includes(ME);
                return (
                  <li key={s.id} data-glide={s.id} className="t-stop">
                    <time className="ui-text-small-strong">{s.time}</time>
                    <span className="t-kind" data-tone={k.tone}>{k.icon}</span>
                    <span className="t-words"><b className="ui-text-body-strong">{s.title}</b>{s.detail && <span className="ui-text-small ui-muted">{s.detail}</span>}</span>
                    <span className="t-does">
                      <Tooltip text={s.likes.length ? s.likes.map((x) => (x === ME ? 'You' : x)).join(', ') : 'Nobody yet'}><Button kind="quiet" icon="heart" aria-label={`Want to go: ${s.title}`} aria-pressed={mine} onClick={() => like(s)}>{s.likes.length}</Button></Tooltip>
                      <Menu side="end" aria-label={`More for ${s.title}`} trigger={<IconButton icon="ellipsis" label={`More for ${s.title}`} />} items={[
                        { label: 'Change', icon: 'pencil-line', onPick: () => ask({ ...s, day: `${s.day}` }) },
                        { label: 'Move a day later', icon: 'arrow-right', disabled: day === trip.days.length - 1, onPick: () => move(s, day + 1) },
                        { label: 'Move a day earlier', icon: 'arrow-left', disabled: day === 0, onPick: () => move(s, day - 1) },
                        'line', { label: 'Remove', icon: 'trash-2', danger: true, onPick: () => remove(s) },
                      ]} />
                    </span>
                  </li>
                );
              })}
            </List>
          )}
        </div>
      </div>
      <aside className="t-side">
        <Card title="Ideas">
          {trip.ideas.length === 0 ? <p className="ui-muted">All in the plan.</p> : (
            <ul className="t-ideas">{trip.ideas.map((i) => (
              <li key={i.id}><span className="t-words"><b className="ui-text-body-strong">{i.title}</b><span className="ui-text-small ui-muted">{i.detail}</span></span>
                <Button size="small" onClick={() => { change((t) => ({ ideas: t.ideas.filter((x) => x.id !== i.id), stops: [...t.stops, { ...i, day, likes: [ME] }] })); toast({ text: `Added to ${trip.days[day]!.long.split(' ')[0]}`, icon: 'check' }); }}>Add</Button></li>
            ))}</ul>
          )}
        </Card>
        <CopyButton label="Copy the plan" text={trip.days.map((d, i) => [d.long, ...trip.stops.filter((s) => s.day === i).sort(byTime).map((s) => `${s.time}  ${s.title}`)].join('\n')).join('\n\n')} />
      </aside>
      <StopForm open={asking} trip={trip} draft={draft} setDraft={setDraft} save={save} close={() => setAsking(false)} />
    </div>
  );
}

// ---- packing ----
function Packing({ trip, change }: { trip: Trip; change: Change }) {
  const [text, setText] = useState(''), done = trip.pack.filter((i) => i.packed).length, groups = [...new Set(trip.pack.map((i) => i.group))];
  const add = (e: FormEvent) => { e.preventDefault(); if (!text.trim()) return; change((t) => ({ pack: [...t.pack, { id: newId(), group: 'Bits', text: text.trim(), packed: false }] })); setText(''); };
  return (
    <div className="t-main">
      <Progress label={done === trip.pack.length ? 'All packed' : 'Packed'} value={done} max={trip.pack.length} valueText={`${done} of ${trip.pack.length}`} />
      <div className="t-groups">{groups.map((g) => (
        <Card key={g} title={g}><div className="t-checks">{trip.pack.filter((i) => i.group === g).map((i) => <Checkbox key={i.id} label={i.text} checked={i.packed} onValue={(packed) => change((t) => ({ pack: t.pack.map((x) => (x.id === i.id ? { ...x, packed } : x)) }))} />)}</div></Card>
      ))}</div>
      <form className="t-add" onSubmit={add}><Field label="Add to the bag"><TextBox value={text} placeholder="Book for the plane" onValue={setText} /></Field><Button type="submit" icon="plus">Add</Button></form>
    </div>
  );
}

// ---- costs ----
function Costs({ trip, change }: { trip: Trip; change: Change }) {
  const toast = useToast(), [open, setOpen] = useState(false), [what, setWhat] = useState(''), [amount, setAmount] = useState(''), [by, setBy] = useState(ME), [tried, setTried] = useState(false);
  const spent = trip.costs.reduce((sum, c) => sum + c.amount, 0), owed = settle(trip.people, trip.costs), over = spent > trip.budget, value = Number(amount.replace(',', '.')), good = value > 0 && Number.isFinite(value);
  const add = (e: FormEvent) => {
    e.preventDefault(); setTried(true); if (!what.trim() || !good) return;
    change((t) => ({ costs: [{ id: newId(), what: what.trim(), amount: Math.round(value * 100) / 100, by }, ...t.costs] }));
    setOpen(false); setWhat(''); setAmount(''); setTried(false); toast({ text: 'Cost added', icon: 'check' });
  };
  const remove = (c: Cost, at: number) => { change((t) => ({ costs: t.costs.filter((x) => x.id !== c.id) })); toast({ text: `“${c.what}” removed`, icon: 'trash-2', action: { label: 'Undo', onPress: () => change((t) => ({ costs: t.costs.toSpliced(at, 0, c) })) } }); };
  return (
    <div className="t-plan">
      <div className="t-main">
        <Card>
          <div className="t-money"><div><p className="ui-muted">Spent so far</p><p className="t-sum" key={spent}><CountUp>{euros(spent)}</CountUp></p></div><Chip tone={over ? 'red' : 'green'}>{over ? `${euros(spent - trip.budget)} over` : `${euros(trip.budget - spent)} left`}</Chip></div>
          <Progress label="Spent" hideLabel value={Math.min(spent, trip.budget)} max={trip.budget} />
          <Field label="Budget"><Slider min={500} max={4000} step={50} value={trip.budget} valueText={euros} onValue={(budget) => change(() => ({ budget }))} /></Field>
        </Card>
        <div className="t-bar"><h2 className="ui-text-heading-2">Costs</h2><Button icon="plus" kind="primary" onClick={() => setOpen(true)}>Add a cost</Button></div>
        {trip.costs.length === 0 ? <EmptyView icon="tag" title="No costs yet">Add the first one to see who owes what.</EmptyView> : (
          <List className="ui-arrive">{trip.costs.map((c, i) => <ListRow key={c.id} start={<Avatar name={c.by} />} title={c.what} detail={c.by === ME ? 'You paid' : `${c.by} paid`} end={<><span className="ui-text-body-strong">{euros(c.amount)}</span><IconButton icon="x" label={`Remove ${c.what}`} onClick={() => remove(c, i)} /></>} />)}</List>
        )}
      </div>
      <aside className="t-side">
        <Card title="To be even">
          {owed.length === 0 ? <p className="ui-muted">Nobody owes anything.</p> : <ul className="t-owed">{owed.map((o) => <li key={o.from + o.to}><Avatar name={o.from} size="small" /><Icon name="arrow-right" size="small" /><Avatar name={o.to} size="small" /><span className="t-words"><span className="ui-text-small">{o.from === ME ? 'You' : o.from} to {o.to === ME ? 'you' : o.to}</span></span><b className="ui-text-body-strong">{euros(o.amount)}</b></li>)}</ul>}
        </Card>
      </aside>
      <SideSheet open={open} onClose={() => setOpen(false)} title="Add a cost" onSubmit={add} actions={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button kind="primary" type="submit">Add</Button></>}>
        <div className="t-form">
          <Field label="What" error={tried && !what.trim() ? 'Say what it was for' : undefined}><TextBox value={what} placeholder="Ferry tickets" onValue={setWhat} /></Field>
          <Field label="Amount in euros" error={tried && !good ? 'Use a number above 0' : undefined}><TextBox inputMode="decimal" value={amount} placeholder="24.50" onValue={setAmount} /></Field>
          <Field label="Who paid"><Choices options={trip.people.map((p) => ({ value: p, label: p === ME ? 'You' : p }))} value={by} onValue={setBy} /></Field>
        </div>
      </SideSheet>
    </div>
  );
}

// ---- further down the page ----
const Part = ({ title, end, children }: { title: string; end?: ReactNode; children: ReactNode }) => <section className="t-part"><div className="t-bar"><h2 className="ui-text-heading-1">{title}</h2>{end}</div>{children}</section>;

function Votes({ trip, change }: { trip: Trip; change: Change }) {
  const { options } = trip.vote, all = Math.max(1, options.reduce((n, o) => n + o.by.length, 0));
  const pick = (id: string) => change((t) => ({ vote: { ...t.vote, options: t.vote.options.map((o) => ({ ...o, by: o.id === id ? [...o.by.filter((x) => x !== ME), ME] : o.by.filter((x) => x !== ME) })) } }));
  return (
    <Part title={trip.vote.question} end={<span className="ui-text-small ui-muted">{trip.vote.until}</span>}>
      <ul className="t-votes">{options.map((o) => { const mine = o.by.includes(ME); return (
        <li key={o.id}>
          <span className="t-words"><b className="ui-text-body-strong">{o.text}</b><span className="ui-text-small ui-muted">{o.detail}</span></span>
          <Button size="small" kind={mine ? 'primary' : undefined} icon={mine ? 'check' : undefined} aria-pressed={mine} aria-label={`Vote for ${o.text}`} onClick={() => pick(o.id)}>{mine ? 'Your vote' : 'Vote'}</Button>
          <Progress label={`Votes for ${o.text}`} hideLabel value={o.by.length} max={all} valueText={`${o.by.length} of ${all}`} />
        </li>); })}</ul>
    </Part>
  );
}
function Notes({ trip, change }: { trip: Trip; change: Change }) {
  const [text, setText] = useState('');
  const send = (e: FormEvent) => { e.preventDefault(); if (!text.trim()) return; change((t) => ({ notes: [...t.notes, { id: newId(), by: ME, when: 'Now', text: text.trim() }] })); setText(''); };
  return (
    <Part title="From the group">
      <ul className="t-notes">{trip.notes.map((n) => <li key={n.id} className={n.when === 'Now' ? 'ui-arrive' : undefined}><Avatar name={n.by} /><span className="t-words"><span className="ui-text-small ui-muted"><b className="t-by">{n.by === ME ? 'You' : n.by}</b> {n.when}</span><span>{n.text}</span></span></li>)}</ul>
      <form className="t-add" onSubmit={send}><Field label="Write to the group"><TextBox value={text} placeholder="Who brings the cards?" onValue={setText} /></Field><Button type="submit" icon="arrow-up">Send</Button></form>
    </Part>
  );
}
const Tickets = ({ trip }: { trip: Trip }) => (
  <Part title="Getting there and back">
    <div className="t-tickets">{trip.tickets.map((t) => (
      <Card key={t.way}>
        <div className="t-bar"><span className="ui-text-small ui-muted">{t.way}, {t.day}</span><span className="ui-text-small-strong">{t.code}</span></div>
        <div className="t-way"><div><p className="t-code">{t.from}</p><p className="ui-text-small ui-muted">{t.fromName}</p><p className="ui-text-body-strong">{t.leave}</p></div><Icon name="arrow-right" /><div><p className="t-code">{t.to}</p><p className="ui-text-small ui-muted">{t.toName}</p><p className="ui-text-body-strong">{t.arrive}</p></div></div>
        <div className="t-bar"><span className="ui-text-small"><span className="ui-muted">Seats</span> {t.seat}</span><span className="ui-text-small"><span className="ui-muted">Leaves from</span> {t.gate}</span></div>
      </Card>
    ))}</div>
  </Part>
);

// ---- the page ----
type Theme = 'light' | 'dark' | 'auto';
/** `accent` is empty for the theme's own. */
type Look = { theme: Theme; palette: string; accent: string; moves: Moves };
const THEMES: Record<string, string> = { default: 'Default', ...Object.fromEntries(Object.entries(palettes as Record<string, { name: string }>).map(([id, p]) => [id, p.name])) };
const ACCENTS: Record<string, string> = { '': 'The theme’s own', ...Object.fromEntries(Object.keys(accents as object).map((id) => [id, id[0]!.toUpperCase() + id.slice(1)])) };
const START: Look = { theme: 'light', palette: 'glass', accent: 'violet', moves: movesOf({ motion: 'splash' }) };
/** Any but the one that is on now. */
const other = <T,>(all: readonly T[], now: T) => { const rest = all.filter((x) => x !== now); return rest[Math.floor(Math.random() * rest.length)]!; };
/** Some themes have one ground and bring the only accent that reads on it. */
const alone = (palette: string) => !!(palettes as Record<string, { only?: string }>)[palette]?.only;
const shuffled = (now: Look): Look => { const palette = other(Object.keys(THEMES), now.palette); return {
  theme: Math.random() < .5 ? 'light' : 'dark', palette, accent: alone(palette) ? '' : other(Object.keys(ACCENTS), now.accent),
  moves: movesOf({ motion: other(MOTIONS.map((m) => m.value as string).filter((m) => m !== 'still'), now.moves.motion) }),
}; };

/** Round colours to pick from. `on` puts the theme or the accent on the circle itself, so it shows its own colours. */
function Swatches({ name, names, value, onValue, on }: { name: string; names: Record<string, string>; value: string; onValue: (v: string) => void; on: (id: string) => object }) {
  return <Field label={`${name}: ${names[value]}`}><div className="t-swatches" role="radiogroup" aria-label={name}>{Object.entries(names).map(([id, label]) => <Tooltip key={id} text={label}><label className="t-swatch" {...on(id)}><input type="radio" name={name} aria-label={label} checked={value === id} onChange={() => onValue(id)} /><Icon name="check" size="small" /></label></Tooltip>)}</div></Field>;
}

function App() {
  const [trips, setTrips] = useState(TRIPS), [id, setId] = useState(TRIPS[0]!.id), [day, setDay] = useState(0), [tab, setTab] = useState('plan'), [loading, setLoading] = useState(true), [look, setLook] = useState<Look>(START), wait = useRef(0);
  const trip = trips.find((t) => t.id === id)!, change: Change = (f) => setTrips((old) => old.map((t) => (t.id === id ? { ...t, ...f(t) } : t)));
  useLayoutEffect(() => {
    const { dataset: d } = document.documentElement, accent = look.accent || (look.palette === 'default' ? 'electric' : '');
    if (look.theme === 'auto') delete d.theme; else d.theme = look.theme;
    if (look.palette === 'default') delete d.palette; else d.palette = look.palette;
    if (accent) d.accent = accent; else delete d.accent;
    applyMoves(look.moves);
  }, [look]);
  // There is nothing to fetch. The short wait is here so the loading shapes can be seen.
  const load = () => { setLoading(true); clearTimeout(wait.current); wait.current = window.setTimeout(() => setLoading(false), 1700); };
  useEffect(() => { load(); return () => clearTimeout(wait.current); }, []);
  const open = (next: string) => { if (next !== id) { setId(next); setDay(0); load(); } }, shuffle = () => { setLook(shuffled(look)); load(); };
  const motion = MOTIONS.find((m) => m.value === look.moves.motion)!.label;
  return (
    <>
      <TopBar start={<a className="t-logo" href="../">Away together</a>} end={<>
        <Button kind="primary" icon={<Icon name="shuffle" svg={SHUFFLE} />} onClick={shuffle}>Shuffle</Button>
        <Popover className="t-panel" side="end" title="Look and motion" width={360} trigger={<Button icon="settings" className="t-look"><span>Look</span></Button>}>
          <div className="t-form">
            <Field label="Light or dark"><Segmented options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'auto', label: 'Auto' }]} value={look.theme} onValue={(theme) => setLook({ ...look, theme: theme as Theme })} /></Field>
            <Swatches name="Theme" names={THEMES} value={look.palette} onValue={(palette) => setLook({ ...look, palette, accent: '' })} on={(p) => ({ 'data-palette': p })} />
            {!alone(look.palette) && <Swatches name="Accent" names={ACCENTS} value={look.accent} onValue={(accent) => setLook({ ...look, accent })} on={(a) => (a ? { 'data-accent': a } : { 'data-palette': look.palette })} />}
            <MotionSettings value={look.moves} onValue={(moves) => setLook({ ...look, moves })} />
          </div>
        </Popover>
      </>} />
      <main>
        <div className="t-bar t-pick">
          <Dropdown aria-label={`Trip: ${trip.name}`} options={trips.map((t) => ({ value: t.id, label: t.name, hint: t.when }))} value={id} onValue={open} />
          <p className="ui-text-small ui-muted" role="status">{THEMES[look.palette]} · {look.accent ? ACCENTS[look.accent] : 'Own accent'} · {motion}</p>
        </div>
        <SkeletonFor loading={loading} label={`Opening ${trip.name}`}>
          <header className="t-hero">
            <Scene name={trip.scene} day={day} days={trip.days.length} />
            <div className="t-title"><div><h1>{trip.name}</h1><p>{trip.when} · {trip.soon}</p></div><span className="t-people">{trip.people.map((p) => <Tooltip key={p} text={p === ME ? 'You' : p}><button type="button" className="t-person" aria-label={p === ME ? 'You' : p}><Avatar name={p} /></button></Tooltip>)}</span></div>
          </header>
          <Tabs key={id} aria-label={trip.name} value={tab} onValue={setTab} tabs={[
            { value: 'plan', label: 'Plan', icon: 'calendar', content: <Plan trip={trip} day={day} setDay={setDay} change={change} /> },
            { value: 'pack', label: 'Packing', icon: 'archive', count: trip.pack.filter((i) => !i.packed).length, content: <Packing trip={trip} change={change} /> },
            { value: 'costs', label: 'Costs', icon: 'chart-column', content: <Costs trip={trip} change={change} /> },
          ]} />
          <div className="t-parts" key={`${id}-more`}>
            <Part title="The weather"><ul className="t-sky">{trip.sky.map(([sky, warm], i) => <li key={i}><span className="ui-text-small ui-muted">{trip.days[i]!.long.split(' ')[0]}</span>{SKY[sky].icon}<b className="t-warm">{warm}°</b><span className="ui-text-small">{SKY[sky].label}</span></li>)}</ul></Part>
            <div className="t-halves"><Votes trip={trip} change={change} /><Notes trip={trip} change={change} /></div>
            <Tickets trip={trip} />
            <Part title="Good to know"><KeyValueList items={trip.know} /></Part>
          </div>
        </SkeletonFor>
      </main>
      <footer className="t-foot"><p>Built with <span role="img" aria-label="love">❤️</span> using <a className="ui-link" href="../">Liquid Motion</a></p></footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<Toasts><Motion /><App /></Toasts>);
