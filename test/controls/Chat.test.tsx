import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { LiveWords, MessageBox, Messages, Suggestions, TabPanel, VoiceBar, VoiceButton } from '../../src/react/index.ts';
import { keys, show } from './setup.tsx';

const long = 'A line of an answer. '.repeat(60);
const talk = (n: number, soft = false) => [{ id: 1, mine: true, text: 'Why?' }, { id: 2, text: long.slice(0, n), soft }];

it('messages: a new answer starts at its top, one being written keeps its end in view until the reader scrolls up', async () => {
  const draw = (messages: Parameters<typeof Messages>[0]['messages']) => <div style={{ padding: 40, width: 600 }}><div style={{ height: 160, display: 'grid' }}><Messages aria-label="Talk" mineLabel="You" theirsLabel="Answer" messages={messages} /></div></div>;
  const s = await show(<div style={{ height: 160, display: 'grid' }}><Messages aria-label="Talk" mineLabel="You" theirsLabel="Answer" messages={talk(1200)} /></div>);
  const box = () => s.container.querySelector<HTMLElement>('.ui-scroller')!, end = () => box().scrollHeight - box().scrollTop - box().clientHeight;
  const text = [...s.container.querySelectorAll<HTMLElement>('.ui-message')].at(-1)!;
  expect(Math.abs(text.getBoundingClientRect().top - box().getBoundingClientRect().top)).toBeLessThan(2);
  await expect.poll(() => box().classList.contains('ui-scroller-more')).toBe(true);
  await s.rerender(draw([...talk(1200), { id: 3, mine: true, text: 'And then?' }, { id: 4, text: 'One', soft: true }]));
  box().scrollTop = box().scrollHeight;
  await new Promise((r) => requestAnimationFrame(r));
  await s.rerender(draw([...talk(1200), { id: 3, mine: true, text: 'And then?' }, { id: 4, text: long.slice(0, 700), soft: true }]));
  expect(end()).toBeLessThan(2);
  box().scrollTop = 0;
  await new Promise((r) => setTimeout(r, 50));
  await s.rerender(draw([...talk(1200), { id: 3, mine: true, text: 'And then?' }, { id: 4, text: long, soft: true }]));
  expect(box().scrollTop).toBe(0);
});

it('message box: Enter sends, Shift and Enter does not, and an empty or busy one sends nothing', async () => {
  const send = vi.fn();
  function Box({ busy }: { busy?: boolean }) { const [v, set] = useState(''); return <MessageBox aria-label="Message" sendLabel="Send" value={v} onValue={set} onSend={() => send(v)} busy={busy} foot="Enter sends" />; }
  const s = await show(<><Box /></>), area = s.getByRole('textbox');
  await area.click(); await keys('{Enter}'); expect(send).not.toHaveBeenCalled();
  expect(s.container.textContent).not.toContain('Enter sends');
  await keys('one{Shift>}{Enter}{/Shift}two'); expect(send).not.toHaveBeenCalled();
  await keys('{Enter}'); expect(send).toHaveBeenCalledWith('one\ntwo');
  expect(s.container.textContent).toContain('Enter sends');
  const b = await show(<Box busy />); await b.getByRole('textbox').last().click(); await keys('hi{Enter}'); expect(send).toHaveBeenCalledOnce();
});

it('message box: leaving out what goes along gives the cursor back', async () => {
  const drop = vi.fn(), s = await show(<MessageBox aria-label="Message" sendLabel="Send" value="hi" onValue={() => {}} onSend={() => {}} about={{ text: '0:12', removeLabel: 'Leave out 0:12', onRemove: drop }} />);
  await s.getByRole('button', { name: 'Leave out 0:12' }).click();
  expect(drop).toHaveBeenCalledOnce(); expect(document.activeElement?.tagName).toBe('TEXTAREA');
});

it('suggestions: a press gives the value, one that is off does nothing, none draws nothing', async () => {
  const pick = vi.fn(), s = await show(<Suggestions aria-label="Next" onPick={pick} items={[{ value: 'a', label: 'Do it', note: 'Costs one call' }, { value: 'b', label: 'Not now', disabled: true }]} />);
  await s.getByRole('button', { name: 'Do it Costs one call' }).click();
  expect(pick.mock.calls).toEqual([['a']]); await expect.element(s.getByRole('button', { name: 'Not now' })).toBeDisabled();
  const none = await show(<Suggestions aria-label="None" onPick={pick} items={[]} />); expect(none.container.querySelector('[aria-label=None]')).toBeNull();
});

it('panel: the foot stays in view under a long tab, and stays when another tab opens', async () => {
  const s = await show(<div style={{ height: 300, display: 'grid' }}><TabPanel aria-label="Side" tabs={[{ value: 'a', label: 'Talk', content: long + long }, { value: 'b', label: 'Notes', content: 'Short' }]} foot={<button>Foot</button>} /></div>);
  const panel = s.container.querySelector<HTMLElement>('.ui-tab-card')!, foot = s.getByRole('button', { name: 'Foot' });
  const inside = () => foot.element().getBoundingClientRect().bottom <= panel.getBoundingClientRect().bottom && panel.getBoundingClientRect().height <= 300;
  expect(inside()).toBe(true);
  await s.getByRole('tab', { name: 'Notes' }).click(); expect(inside()).toBe(true); await expect.element(s.getByText('Short')).toBeVisible();
});

it('voice: a button that is on says so, the state is read out, the words are one line of text', async () => {
  const s = await show(<><VoiceButton label="Stop" on level={0.3} /><VoiceBar level={0.1}>Listening</VoiceBar><LiveWords sure="show me" guess="the map" /></>);
  await expect.element(s.getByRole('button', { name: 'Stop' })).toHaveAttribute('aria-pressed', 'true');
  await expect.element(s.getByRole('status')).toHaveTextContent('Listening');
  expect(s.container.querySelector('.ui-live-words')!.textContent).toBe('show me the map');
});
