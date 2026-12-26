import '../dist/base.css';
import '../dist/styles.css?force';
import './gallery.css';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Motion, Segmented, Select, Slider, SideItem, SideMenu, TextBox, Toasts, TopBar } from '../src/react/index.ts';
// @ts-expect-error plain JavaScript, no types
import { palettes } from '../tokens/palettes.mjs';
import { applyMoves, LOADINGS, MOTIONS, movesOf, PRESSES, TYPINGS } from '../src/react/moves.ts';
// @ts-expect-error plain JavaScript, no types
import { accents } from '../tokens/tokens.mjs';
import { groups, icon } from './Controls.tsx';

const asked = new URLSearchParams(location.search), only = asked.get('only');
/** A dial starts where the address says, else at the stylesheet's own value. */
const dial = (name: string) => Number(asked.get(name) ?? getComputedStyle(document.documentElement).getPropertyValue(`--ui-${name}`));
function Gallery() {
  const [theme, setTheme] = useState(asked.get('theme') ?? 'auto'), [accent, setAccent] = useState(asked.get('accent') ?? 'own'), [palette, setPalette] = useState(asked.get('palette') ?? 'default'), [at, setAt] = useState(location.hash.slice(1) || only || 'basics');
  useEffect(() => { const root = document.documentElement; if (theme === 'auto') delete root.dataset.theme; else root.dataset.theme = theme; if (accent === 'own') delete root.dataset.accent; else root.dataset.accent = accent; if (palette === 'default') delete root.dataset.palette; else root.dataset.palette = palette; }, [theme, accent, palette]);
  const [liquid, setLiquid] = useState(dial('liquid')), [viscosity, setViscosity] = useState(dial('viscosity')), [speed, setSpeed] = useState(dial('speed')), [press, setPress] = useState(asked.get('press') ?? 'rings'), [typing, setTyping] = useState(asked.get('typing') ?? 'ripple'), [loading, setLoading] = useState(asked.get('loading') ?? 'rings'), [motion, setMotion] = useState('water');
  /** A motion sets all six. Each can then be changed on its own. */
  const pick = (name: string) => { const set = movesOf({ motion: name }); setMotion(name); setLiquid(set.liquid); setViscosity(set.viscosity); setSpeed(set.speed); setPress(set.press); setTyping(set.typing); setLoading(set.loading); };
  useEffect(() => applyMoves({ motion, liquid, viscosity, speed, press, typing, loading }), [motion, liquid, viscosity, speed, press, typing, loading]);
  // What moves for ever (spinners, skeletons) rests while it is out of sight, or it would cost every frame of whatever is being tried.
  useEffect(() => {
    const seen = new IntersectionObserver((list) => { for (const { target, isIntersecting } of list) target.classList.toggle('g-away', !isIntersecting); }, { rootMargin: '80px' });
    for (const el of document.querySelectorAll('.g-control')) seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div className="g-shell">
      <SideMenu aria-label="Gallery">{groups.map(([id, name]) => <SideItem key={id} href={`#${id}`} icon={icon[id]} current={at === id} onClick={() => setAt(id)}>{name}</SideItem>)}</SideMenu>
      <main className="g-main">
        <div className="g-top"><TopBar title="Liquid Motion" end={<><Segmented aria-label="Theme" options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'auto', label: 'Auto' }]} value={theme} onValue={setTheme} /><Select aria-label="Palette" options={[{ value: 'default', label: 'Default' }, ...Object.entries(palettes as Record<string, { name: string }>).map(([value, p]) => ({ value, label: p.name }))]} value={palette} onValue={setPalette} /><Select aria-label="Accent" options={[{ value: 'own', label: 'Own accent' }, ...Object.keys(accents).map((a) => ({ value: a, label: a[0]!.toUpperCase() + a.slice(1) }))]} value={accent} onValue={setAccent} /></>} />
        {/* The dials stay in reach, so any control below can be tried while they are turned, and the button shows a press at once */}
        <div className="g-dials">
          <div className="g-press"><Select aria-label="Motion" options={MOTIONS} value={motion} onValue={pick} /><code>data-moves={motion}</code></div>
          <label>Liquid<Slider min={0} max={2} step={.05} value={liquid} onValue={setLiquid} /><code>--ui-liquid: {liquid}</code></label>
          <label>Viscosity<Slider min={.25} max={4} step={.05} value={viscosity} onValue={setViscosity} /><code>--ui-viscosity: {viscosity}</code></label>
          <label>Speed<Slider min={.25} max={3} step={.05} value={speed} onValue={setSpeed} /><code>--ui-speed: {speed}</code></label>
          <div className="g-press"><Select aria-label="Press" options={PRESSES} value={press} onValue={setPress} /><Button kind="primary">Press me</Button><code>--ui-press: {press}</code></div>
          <div className="g-press"><Select aria-label="Typing" options={TYPINGS} value={typing} onValue={setTyping} /><TextBox aria-label="Type here" placeholder="Type here" style={{ width: 240 }} /><code>--ui-typing: {typing}</code></div>
          <div className="g-press"><Select aria-label="Loading" options={LOADINGS} value={loading} onValue={setLoading} /><code>--ui-loading: {loading}</code></div>
        </div></div>
        {groups.filter(([id]) => !only || id === only).map(([id, name, Group]) => <section key={id} id={id} className="g-group"><h2 className="ui-text-heading-1" style={{ paddingBottom: 20 }}>{name}</h2><Group /></section>)}
      </main>
    </div>
  );
}
createRoot(document.getElementById('root')!).render(<Toasts>{asked.get('still') === null && <Motion />}<Gallery /></Toasts>);
