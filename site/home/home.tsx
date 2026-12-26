// A sample of a one-screen app: one home, four rooms, one sky. Drag the sun and the light changes in every room. Each room has its own theme, controls and motion.
// Every control is the real component; only the pictures around them are drawn (sky.tsx, things.tsx) and the sounds made (sound.ts).
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Button, Checkbox, Dialog, Segmented, SideItem, SideMenu, Switch, TextBox } from '../../src/react/index.ts';
import { clock, isNight, Sky } from './sky.tsx';
import { Bed, Duck, Goods, Lamps, Record, Steam, Tap } from './things.tsx';
import { music, play, setSound, wakeSound } from './sound.ts';

/** A room's motion fits what happens in it. `bright` and `dark` are its themes: palette, then light or dark. */
const ROOMS = {
  kitchen: { name: 'Kitchen', moves: 'gel', bright: ['lantern', 'light'], dark: ['lantern', 'dark'] },
  living: { name: 'Living room', moves: 'stream', bright: ['pine', 'light'], dark: ['monsoon', 'dark'] },
  bath: { name: 'Bathroom', moves: 'water', bright: ['fog', 'light'], dark: ['midnight', 'dark'] },
  bed: { name: 'Bedroom', moves: 'ink', bright: ['dusk', 'dark'], dark: ['dusk', 'dark'] },
} as const;
type Id = keyof typeof ROOMS;
const MUSIC = ['Slow Sunday', 'Kitchen disco', 'Rain on glass', 'Long drive'], HEAT = [{ value: '34', label: 'Cool' }, { value: '38', label: 'Warm' }, { value: '41', label: 'Hot' }];
const START = ['Flour', 'Eggs', 'Basil', 'Lemons'].map((name, i) => ({ id: i, name, got: i === 0 }));

function Room({ id, bright, note, children }: { id: Id; bright: boolean; note: string; children: ReactNode }) {
  const room = ROOMS[id], [palette, theme] = room[bright ? 'bright' : 'dark'];
  return <section className={`r r-${id}`} aria-label={room.name} data-palette={palette} data-theme={theme} data-moves={room.moves}><header><h2>{room.name}</h2><p>{note}</p></header>{children}</section>;
}
export function Home() {
  const [at, setAt] = useState(.9), [lamps, setLamps] = useState(false), [screens, setScreens] = useState(false), [blind, setBlind] = useState(false), [sound, setOn] = useState(true);
  const [playing, setPlaying] = useState(false), [song, setSong] = useState(0), [bath, setBath] = useState(false), [heat, setHeat] = useState('38'), [asking, setAsking] = useState(false);
  const [list, setList] = useState(START), [text, setText] = useState(''), timers = useRef<number[]>([]), now = useRef(at), note = useRef(-1), walking = useRef(0);
  now.current = at;
  const night = isNight(at), awake = lamps || screens || blind || playing || bath, left = list.filter((x) => !x.got).length;

  /** Each change has its sound, whether a control or the picture itself was pressed. */
  const lamp = (to: boolean) => { setLamps(to); play.lamp(to); }, screen = (to: boolean) => { setScreens(to); play.screen(to); }, window2 = (to: boolean) => { setBlind(to); play.screen(to); };
  const later = (steps: (() => void)[], gap: number) => { timers.current.forEach(clearTimeout); timers.current = steps.map((f, i) => window.setTimeout(f, i * gap)); };
  /** The sun or the moon walks to its new place. */
  const walk = (to: number) => { const from = now.current, began = performance.now(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setAt(to); return; } const go = (t: number) => { const k = Math.min(1, (t - began) / 1800); setAt(from + (to - from) * (k * k * (3 - 2 * k))); if (k < 1) walking.current = requestAnimationFrame(go); }; cancelAnimationFrame(walking.current); walking.current = requestAnimationFrame(go); };
  const morning = () => { play.morning(); walk(.34); later([() => screen(true), () => window2(true), () => lamp(true), () => { setBath(true); play.fill(); }], 320); };
  const goodNight = () => { play.night(); walk(.92); later([() => setPlaying(false), () => lamp(false), () => { if (bath) play.empty(); setBath(false); }, () => window2(false), () => screen(false)], 320); };
  const drag = (to: number) => { cancelAnimationFrame(walking.current); setAt(to); const n = Math.round(to * 7); if (n !== note.current) { note.current = n; play.sky(to); } };

  useEffect(() => { const stop = wakeSound(), t = setTimeout(morning, 600); return () => { stop(); clearTimeout(t); timers.current.forEach(clearTimeout); }; }, []);
  useEffect(() => (playing ? music(song) : undefined), [playing, song]);
  useEffect(() => { if (!screens) return; const t = setInterval(() => { if (Math.random() < .6) play[night ? 'cricket' : 'bird'](); }, 2600); return () => clearInterval(t); }, [screens, night]);

  const windows = +screens + +blind, on = [lamps && 'kitchen lights', windows && `${windows} window${windows > 1 ? 's' : ''}`, playing && 'music', bath && 'the bath'].filter(Boolean).join(', ');
  const tick = (id: number, got: boolean) => { setList(list.map((x) => x.id === id ? { ...x, got } : x)); play[got ? 'tick' : 'untick'](); };
  const add = (e: FormEvent) => { e.preventDefault(); const name = text.trim(); if (!name) return; setList([{ id: Date.now(), name, got: false }, ...list].slice(0, 6)); setText(''); play.add(); };
  /** The ink runs through the button first, then the question comes up over it. */
  const middle = () => { if (!awake) return morning(); play.ask(); later([() => {}, () => setAsking(true)], 600); };
  const switches: [string, boolean, (to: boolean) => void][] = [['Kitchen lights', lamps, lamp], ['Living room window', screens, screen], ['Bathroom window', blind, window2], ['Sound', sound, (to) => { setOn(to); setSound(to); if (to) play.tick(); }]];

  return <main>
    <Room id="kitchen" bright={lamps} note={left ? `${left} to buy` : 'Got everything'}>
      <Lamps on={lamps} onPress={() => lamp(!lamps)} />
      <Goods list={list.filter((x) => x.got)} />
      <div className="counter">
        <form onSubmit={add}><TextBox aria-label="Add to the list" placeholder="Add to the list" value={text} onValue={(v) => { setText(v); play.key(); }} maxLength={14} /></form>
        <div className="list">{list.map((x) => <Checkbox key={x.id} label={x.name} checked={x.got} onValue={(got) => tick(x.id, got)} />)}</div>
      </div>
    </Room>
    <Room id="living" bright={screens && !night} note={playing ? `Playing ${MUSIC[song]}` : clock(at)}>
      <div className="window" data-open={screens}><Sky at={at} onAt={screens ? drag : undefined} /><i /><i />{!screens && <button className="over" aria-hidden tabIndex={-1} onClick={() => screen(true)} />}</div>
      <SideMenu aria-label="Music">{MUSIC.map((m, i) => <SideItem key={m} href="#" current={i === song} onClick={(e) => { e.preventDefault(); setSong(i); setPlaying(true); }}>{m}</SideItem>)}</SideMenu>
      <div className="player"><Button kind="primary" data-moves="splash" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</Button><Record on={playing} /></div>
    </Room>
    <Room id="bath" bright={blind && !night} note={bath ? `Full, ${heat}\u00b0` : 'Empty'}>
      <div className="window round" data-open={blind}><Sky at={at} view="90 40 200 200" /><i /><button className="over" aria-hidden tabIndex={-1} onClick={() => window2(!blind)} /></div>
      <Segmented aria-label="Heat" data-moves="splash" value={heat} onValue={(v) => { setHeat(v); play.heat(HEAT.findIndex((x) => x.value === v)); }} options={HEAT} />
      <div className="tub" data-full={bath || undefined}>
        <Steam level={bath ? HEAT.findIndex((x) => x.value === heat) : 0} out={blind} /><Tap on={bath} />
        <div className="basin"><Button kind="primary" onClick={() => { if (bath) play.drop(); else { setBath(true); play.fill(); } }}>{bath ? 'Tap the water' : 'Run the bath'}</Button><Duck onPress={play.duck} /></div>
      </div>
    </Room>
    <Room id="bed" bright note={awake ? `Still on: ${on}` : 'All off. Sleep well.'}>
      <div className="switches">{switches.map(([name, value, set]) => <label key={name}><span>{name}</span><Switch label={null} aria-label={name} checked={value} onValue={set} /></label>)}</div>
      <Bed asleep={!awake} onPress={play.cat} />
    </Room>
    <div className="middle" data-palette="dusk" data-theme="dark" data-moves="ink"><Button kind="primary" onClick={middle}>{awake ? 'Good night' : 'Good morning'}</Button></div>
    <div style={{ display: 'contents' }} data-palette="dusk" data-theme="dark" data-moves="gel"><Dialog open={asking} onClose={() => setAsking(false)} closeOutside title="Turn everything off?" actions={<><Button onClick={() => setAsking(false)}>Cancel</Button><Button kind="primary" data-moves="splash" onClick={() => { setAsking(false); goodNight(); }}>Turn everything off</Button></>}>Still on: {on}.</Dialog></div>
  </main>;
}
