import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import '../../dist/base.css';
import '../../dist/styles.css';
import '../../gallery/gallery.css';
import { groups } from '../../gallery/Controls.tsx';
import { Toasts } from '../../src/react/index.ts';

const pressable = 'button, a[href], input:not([type=hidden]), select, textarea, [role=option]';
/** What the reader can really press: a small box inside a label counts as the whole label. */
const target = (el: Element) => (el.closest('label') ?? el).getBoundingClientRect();

for (const [id, name, Group] of groups) describe(name, () => {
  it('has no accessibility faults in light or dark', async () => {
    await render(<Toasts><main style={{ width: 1000 }}><h1>{name}</h1><h2>{id}</h2><Group /></main></Toasts>);
    for (const theme of ['light', 'dark']) {
      document.documentElement.dataset.theme = theme;
      // Colours fade from one theme to the other: measure when that is over.
      await Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => {})));
      // Every open example is a landmark or a dialog of its own here, which a real page wouldn't have at once.
      const { violations } = await axe.run(document.querySelector('main')!, { rules: { 'landmark-unique': { enabled: false }, region: { enabled: false } } });
      expect(violations.map((v) => `${theme} ${v.id}: ${v.nodes.slice(0, 4).map((n) => `${n.html.slice(0, 140)} | ${n.any[0]?.message ?? ''}`).join('\n   ')}`)).toEqual([]);
    }
    delete document.documentElement.dataset.theme;
  });
  it('everything to press is at least 24 by 24, and nothing sticks out', async () => {
    await render(<Toasts><main style={{ width: 1000 }}><Group /></main></Toasts>);
    const small = [...document.querySelectorAll(pressable)].filter((el) => el.checkVisibility()).filter((el) => { const { width, height } = target(el); return width < 23.9 || height < 23.9; }).filter((el) => !el.matches('.ui-link'));
    expect(small.map((el) => `${el.outerHTML.slice(0, 120)} ${Math.round(target(el).width)}x${Math.round(target(el).height)}`)).toEqual([]);
    const wide = [...document.querySelectorAll('.g-state')].filter((el) => el.scrollWidth > el.clientWidth + 1);
    expect(wide.map((el) => `${el.closest('section')?.id}: ${el.querySelector('.g-name')?.textContent} ${el.scrollWidth} > ${el.clientWidth}`)).toEqual([]);
  });
});
