import { afterEach, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import '../../dist/base.css';
import '../../dist/styles.css';
import { Card, Checkbox, Chip, Dialog, EmptyView, Field, KeyValueList, List, ListRow, Notice, Steps, Table, TextBox } from '../../src/react/index.ts';

afterEach(() => { document.getElementById('host')?.remove(); });

it('Geist is loaded for the letters it holds', async () => {
  for (const letters of ['Hello', 'łódź']) {
    const faces = await document.fonts.load('15px Geist', letters);
    expect([letters, faces.length > 0, faces.every((f) => f.status === 'loaded')]).toEqual([letters, true, true]);
  }
  expect((await document.fonts.load('13px "Geist Mono"', 'npm')).length).toBe(1);
});

it('what a project sets for its own page does not reach inside a control', async () => {
  await render(
    <div id="spot" style={{ width: 600 }}>
      <Field label="Name" hint="Hint" error="Wrong"><TextBox /></Field><Checkbox label="Yes" hint="Hint" /><Card title="Card">Words</Card><Notice title="Title">Words</Notice><EmptyView title="Empty">Words</EmptyView><Chip>Label</Chip>
      <List><ListRow title="One" detail="Two" /></List><Steps steps={[{ label: 'One' }]} current={0} /><KeyValueList items={[{ name: 'A', value: 'B' }]} /><Table caption="T" showCaption columns={[{ key: 'a', label: 'A' }]} rows={[{ a: '1' }]} rowKey={(r) => r.a} />
      <Dialog open onClose={() => {}} title="Dialog">Words</Dialog><p className="ui-text-body">Text</p><h1 className="ui-text-title">Title</h1>
    </div>,
  );
  // Every piece of text: its size, letters, colour and side. Where a text style or a chip itself stands is up to the project.
  const look = () => [...document.querySelectorAll('#spot *')].filter((el) => [...el.childNodes].some((n) => n.nodeType === 3)).map((el) => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return `${el.tagName}.${el.getAttribute('class')} ${Math.round(r.width)}x${Math.round(r.height)} ${s.letterSpacing} ${el.matches('[class^=ui-text]') ? '' : s.textAlign} ${s.margin} ${s.fontSize}/${s.lineHeight} ${s.color}`; });
  const before = look();
  // Like the starter page of a new Vite project, and a few resets that are common.
  const host = document.createElement('style');
  host.id = 'host';
  host.textContent = 'body { text-align: center; letter-spacing: .18px; line-height: 145%; } h1, h2, h3 { margin: 32px 0; font-size: 56px; letter-spacing: -1.68px; color: red; } p, ul, ol, dl, dd { margin: 16px; } li { margin: 4px; } label { font-weight: 900; }';
  document.head.append(host);
  expect(look().filter((l, i) => l !== before[i]).map((l) => `${l}   was   ${before[look().indexOf(l)]}`)).toEqual([]);
});
