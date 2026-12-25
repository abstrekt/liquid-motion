import '../dist/base.css';
import '../dist/styles.css?force';
import './gallery.css';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Motion, Segmented, Select, SideItem, SideMenu, Toasts, TopBar } from '../src/react/index.ts';
// @ts-expect-error plain JavaScript, no types
import { accents } from '../tokens/tokens.mjs';
import { groups, icon } from './Controls.tsx';

const asked = new URLSearchParams(location.search), only = asked.get('only');
function Gallery() {
  const [theme, setTheme] = useState(asked.get('theme') ?? 'auto'), [accent, setAccent] = useState(asked.get('accent') ?? 'electric'), [at, setAt] = useState(location.hash.slice(1) || only || 'basics');
  useEffect(() => { const root = document.documentElement; if (theme === 'auto') delete root.dataset.theme; else root.dataset.theme = theme; root.dataset.accent = accent; }, [theme, accent]);
  return (
    <div className="g-shell">
      <SideMenu aria-label="Gallery">{groups.map(([id, name]) => <SideItem key={id} href={`#${id}`} icon={icon[id]} current={at === id} onClick={() => setAt(id)}>{name}</SideItem>)}</SideMenu>
      <main className="g-main">
        <TopBar title="Unlined" end={<><Segmented aria-label="Theme" options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'auto', label: 'Auto' }]} value={theme} onValue={setTheme} /><Select aria-label="Accent" options={Object.keys(accents).map((a) => ({ value: a, label: a[0]!.toUpperCase() + a.slice(1) }))} value={accent} onValue={setAccent} /></>} />
        {groups.filter(([id]) => !only || id === only).map(([id, name, Group]) => <section key={id} id={id} className="g-group"><h2 className="ui-text-heading-1" style={{ paddingBottom: 20 }}>{name}</h2><Group /></section>)}
      </main>
    </div>
  );
}
createRoot(document.getElementById('root')!).render(<Toasts>{asked.get('still') === null && <Motion />}<Gallery /></Toasts>);
