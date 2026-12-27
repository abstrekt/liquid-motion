import { useState } from 'react';
import {
  Avatar, Breadcrumbs, CountUp, Dropdown, SideEnd, Button, ButtonLink, Card, CardLink, Checkbox, Chip, Choices, Combobox, CopyButton, DateBox, Dialog, EmptyView, ErrorView, Field, FileDrop, Icon, IconButton, KeyValueList, Link, List, ListRow,
  Menu, MultiChoices, Notice, NumberBox, Pagination, Popover, Progress, RadioGroup, LiveWords, LongWait, MessageBox, Messages, outlineShapes, PageOutline, Search, Segmented, Select, SideHeading, SideItem, SideMenu, SideSheet, Skeleton, Slider, SoundBars, Suggestions, TabPanel, VoiceBar, VoiceButton, Steps, Switch, Table, Tabs, TextArea, TextBox, Tooltip, TopBar, useToast,
} from '../src/react/index.ts';
import { icons, type IconName } from '../src/react/icons.generated.ts';
// @ts-expect-error plain JavaScript, no types
import { colors, text } from '../tokens/tokens.mjs';
import { As, Control, State, type Force } from './parts.tsx';

const long = 'A very long text that has to fit in a small place without breaking the page';
const fruit = [{ value: 'apple', label: 'Apple' }, { value: 'pear', label: 'Pear' }, { value: 'plum', label: 'Plum' }, { value: 'quince', label: 'Quince', disabled: true }];
const span = ['Day', 'Week', 'Month'].map((l) => ({ value: l.toLowerCase(), label: l }));
const nothing = () => {};
const courses = [{ value: 'maps', label: 'Old maps', hint: '12 lessons' }, { value: 'birds', label: 'Birds of the coast', hint: '8 lessons' }, { value: 'clay', label: 'Clay and glaze', hint: 'Starts in May', disabled: true }].map((c) => ({ ...c, picture: <Avatar name={c.label} size="small" /> }));
const lessons = Array.from({ length: 24 }, (_, i) => ({ value: `${i + 1}`, label: `Lesson ${i + 1}`, hint: i % 3 ? 'Reading' : 'Practice' }));

export function Basics() {
  const names = Object.keys(colors);
  return (
    <>
      <section className="g-control" id="colours"><h3 className="ui-text-heading-2">Colours</h3><div className="g-states">{names.map((n) => <div key={n} className="g-swatch"><i style={{ background: `var(--ui-${n})` }} />{n}</div>)}</div></section>
      <section className="g-control" id="surfaces"><h3 className="ui-text-heading-2">Controls on every surface</h3><div className="g-surfaces">{['page', 'card', 'raised', 'float'].map((s) => <div key={s} style={{ background: `var(--ui-${s})` }}><span className="ui-text-small">{s}</span><Button>Button</Button><Choices aria-label={s} options={fruit.slice(0, 2)} defaultValue="apple" /><TextBox aria-label={s} placeholder="Placeholder" /></div>)}</div></section>
      <section className="g-control" id="text"><h3 className="ui-text-heading-2">Text</h3>{Object.entries(text as Record<string, [string, number, number, number]>).map(([k, [name, , size, line]]) => <div key={k} className={`ui-text-${k}`}>{name} {size}/{line}</div>)}</section>
      <section className="g-control" id="icons"><h3 className="ui-text-heading-2">Icons</h3><div className="g-icons">{(Object.keys(icons) as IconName[]).map((n) => <div key={n}><Icon name={n} />{n}</div>)}</div></section>
    </>
  );
}

export function Actions() {
  return (
    <>
      {([['primary', 'Main button'], ['secondary', 'Button'], ['quiet', 'Quiet button'], ['danger', 'Delete button']] as const).map(([kind, name]) => (
        <Control key={kind} id={`button-${kind}`} name={name} on=".ui-button" draw={() => <Button kind={kind}>Button</Button>} more={<>
          <State name="Off"><Button kind={kind} disabled>Button</Button></State>
          <State name="Busy"><Button kind={kind} busy>Button</Button></State>
          <State name="With an icon"><Button kind={kind} icon={kind === 'danger' ? 'trash-2' : 'plus'}>Button</Button></State>
          <State name="Small"><Button kind={kind} size="small">Button</Button></State>
          <State name="Long text" width={200}><Button kind={kind}>{long}</Button></State>
        </>} />
      ))}
      <Control id="icon-button" name="Icon button" on=".ui-button" draw={() => <IconButton icon="settings" label="Settings" />} more={<><State name="Off"><IconButton icon="settings" label="Settings" disabled /></State><State name="Small"><IconButton icon="x" label="Close" size="small" /></State><State name="With a background"><IconButton icon="settings" label="Settings" kind="secondary" /></State><State name="Main"><IconButton icon="arrow-up" label="Send" kind="primary" /></State></>} />
      <Control id="copy-button" name="Copy button" on=".ui-button" draw={() => <CopyButton text="npm test" />} />
      <Control id="link" name="Link" on=".ui-link" draw={() => <Link href="#link">Read the guide</Link>} more={<State name="Opens a new tab"><Link href="#link" external>Read the guide</Link></State>} />
      <Control id="text-box" name="Text box" on=".ui-input" width={220} draw={() => <Field label="Name"><TextBox defaultValue="Ada Lovelace" /></Field>} more={<>
        <State name="Empty, with a hint" width={220}><Field label="Name" hint="Shown on your invoices."><TextBox placeholder="Your full name" /></Field></State>
        <State name="Wrong" width={220}><Field label="Email" error="Enter an address with an @."><TextBox defaultValue="ada" /></Field></State>
        <State name="Off" width={220}><Field label="Name"><TextBox defaultValue="Ada Lovelace" disabled /></Field></State>
        <State name="Long text" width={220}><Field label="Name" optional><TextBox defaultValue={long} /></Field></State>
      </>} />
      <Control id="text-area" name="Long text box" on=".ui-input" width={220} draw={() => <Field label="Notes"><TextArea defaultValue="Bring the map." /></Field>} more={<><State name="Wrong" width={220}><Field label="Notes" error="Write at least one line."><TextArea /></Field></State><State name="Off" width={220}><Field label="Notes"><TextArea defaultValue="Bring the map." disabled /></Field></State></>} />
      <Control id="number-box" name="Number box" on=".ui-number" focusOn="input" width={180} draw={() => <Field label="Guests"><NumberBox defaultValue={4} min={0} /></Field>} more={<><State name="Wrong" width={180}><Field label="Guests" error="At most 12."><NumberBox defaultValue={40} /></Field></State><State name="Off" width={180}><Field label="Guests"><NumberBox defaultValue={4} disabled /></Field></State></>} />
      <Control id="search" name="Search" on=".ui-search" focusOn="input" width={220} draw={() => <Search label="Search files" />} more={<><State name="With text" width={220}><Search label="Search files" defaultValue="Invoice" /></State><State name="Off" width={220}><Search label="Search files" disabled /></State></>} />
      <Control id="date-box" name="Date box" on=".ui-input" width={180} draw={() => <Field label="Starts on"><DateBox defaultValue="2027-03-14" /></Field>} more={<><State name="Wrong" width={180}><Field label="Starts on" error="Pick a day in the future."><DateBox defaultValue="2020-03-14" /></Field></State><State name="Off" width={180}><Field label="Starts on"><DateBox defaultValue="2027-03-14" disabled /></Field></State></>} />
      <Control id="select" name="Select" on="select" draw={() => <Select aria-label="Fruit" options={fruit} defaultValue="pear" />} more={<><State name="Off"><Select aria-label="Fruit" options={fruit} disabled /></State><State name="In a form row" width={220}><Field label="Fruit"><Select options={fruit} placeholder="Pick one" /></Field></State><State name="Wrong" width={220}><Field label="Fruit" error="Pick a fruit."><Select options={fruit} placeholder="Pick one" /></Field></State></>} />
      <Control id="dropdown" name="Dropdown" on=".ui-dropdown-button" draw={(k) => <Dropdown aria-label={`Course, ${k}`} options={courses} defaultValue="maps" />} more={<><State name="Off"><Dropdown aria-label="Course, off" options={courses} defaultValue="maps" disabled /></State><State name="In a form row" width={260}><Field label="Course"><Dropdown options={courses} placeholder="Pick a course" /></Field></State><State name="Wrong" width={260}><Field label="Course" error="Pick a course."><Dropdown options={courses} /></Field></State><State name="A long list, with a search" width={260}><Field label="Lesson"><Dropdown options={lessons} defaultValue="3" /></Field></State>
        <State name="The open list" width={320}><div className="ui-options ui-dropdown-panel" style={{ width: 320 }}><div role="listbox" aria-label="Course, open">{courses.map((c, i) => <div key={c.value} className="ui-option" role="option" aria-selected={i === 0} aria-disabled={c.disabled} data-active={i === 1 || undefined}><span className="ui-picture" aria-hidden>{c.picture}</span><span className="ui-option-text"><span className="ui-dropdown-value">{c.label}</span><span className="ui-hint">{c.hint}</span></span></div>)}</div></div></State></>} />
      <Control id="combobox" name="Combobox" on=".ui-input" width={220} draw={() => <Field label="Fruit"><Combobox options={fruit} defaultValue="plum" /></Field>} more={<><State name="Wrong" width={220}><Field label="Fruit" error="Pick a fruit from the list."><Combobox options={fruit} /></Field></State><State name="Off" width={220}><Field label="Fruit"><Combobox options={fruit} defaultValue="plum" disabled /></Field></State>
        <State name="The open list" width={220}><div className="ui-options" role="listbox" aria-label="Fruit"><div className="ui-option" role="option" aria-selected="false" data-active>Apple</div><div className="ui-option" role="option" aria-selected="true">Pear</div><div className="ui-option" role="option" aria-selected="false">Plum</div><div className="ui-option" role="option" aria-selected="false" aria-disabled="true">Quince</div></div></State></>} />
      <Control id="choice" name="Choice" on=".ui-choice" focusOn="input" draw={(k) => <Choices aria-label={`Choice, ${k}`} options={[{ value: 'a', label: 'Choice' }]} />} more={<>
        {(['rest', 'hover', 'press', 'focus'] as const).map((s) => <State key={s} name={`Picked${{ rest: '', hover: ', hover', press: ', pressed', focus: ', focus' }[s]}`}>{s === 'rest' ? <Choices aria-label="Picked" options={[{ value: 'a', label: 'Choice' }]} defaultValue="a" /> : <As state={s as Force} on={s === 'focus' ? 'input' : '.ui-choice'}><Choices aria-label={`Picked, ${s}`} options={[{ value: 'a', label: 'Choice' }]} defaultValue="a" /></As>}</State>)}
        <State name="Off"><Choices aria-label="Off" options={fruit.slice(0, 2)} defaultValue="apple" disabled /></State>
        <State name="More than one"><MultiChoices aria-label="Fruit" options={fruit} defaultValue={['apple', 'plum']} /></State>
      </>} />
      <Control id="segmented" name="Segmented choice" on=".ui-choice:last-child" focusOn="input" draw={(k) => <Segmented aria-label={`Segmented, ${k}`} options={span} defaultValue="week" />} more={<State name="Off"><Segmented aria-label="Segmented, off" options={span} defaultValue="day" disabled /></State>} />
      <Control id="slider" name="Slider" on=".ui-slider" width={180} draw={() => <Slider aria-label="Volume" defaultValue={40} />} more={<><State name="With its value" width={220}><Field label="Volume"><Slider defaultValue={70} valueText={(v) => `${v}%`} /></Field></State><State name="Off" width={180}><Slider aria-label="Volume" defaultValue={40} disabled /></State></>} />
      <Control id="switch" name="Switch" on=".ui-check" focusOn="input" draw={() => <Switch label="Email me" />} more={<><State name="On"><Switch label="Email me" defaultChecked /></State><State name="On, hover"><As state="hover" on=".ui-check"><Switch label="Email me" defaultChecked /></As></State><State name="Off, can't change"><Switch label="Email me" disabled /></State><State name="With a hint"><Switch label="Email me" hint="At most once a day." defaultChecked /></State></>} />
      <Control id="checkbox" name="Checkbox" on=".ui-check" focusOn="input" draw={() => <Checkbox label="Remember me" />} more={<><State name="Ticked"><Checkbox label="Remember me" defaultChecked /></State><State name="Ticked, hover"><As state="hover" on=".ui-check"><Checkbox label="Remember me" defaultChecked /></As></State><State name="Some of them"><Checkbox label="All files" partly /></State><State name="Wrong"><Checkbox label="I agree" aria-invalid /></State><State name="Off"><Checkbox label="Remember me" disabled defaultChecked /></State><State name="Long text" width={200}><Checkbox label={long} hint="With a hint." /></State></>} />
      <Control id="radio" name="Radio" on=".ui-check" focusOn="input" draw={(k) => <RadioGroup aria-label={`Radio, ${k}`} options={[{ value: 'a', label: 'By post' }]} />} more={<><State name="A group" width={260}><Field label="Delivery"><RadioGroup defaultValue="post" options={[{ value: 'post', label: 'By post', hint: 'Two to four days.' }, { value: 'pick', label: 'Pick it up' }, { value: 'bike', label: 'By bike', disabled: true }]} /></Field></State><State name="Wrong" width={200}><Field label="Delivery" error="Pick one."><RadioGroup options={[{ value: 'post', label: 'By post' }, { value: 'pick', label: 'Pick it up' }]} /></Field></State></>} />
      <Control id="file-drop" name="File drop" on=".ui-drop" focusOn="input" width={260} draw={() => <FileDrop hint="PNG or JPG, up to 5 MB" />} more={<><State name="A file over it" width={260}><div ref={(el) => { el?.querySelector('.ui-drop')?.setAttribute('data-over', 'true'); }}><FileDrop hint="PNG or JPG, up to 5 MB" /></div></State><State name="Wrong" width={260}><Field label="Photo" error="This file is larger than 5 MB."><FileDrop /></Field></State><State name="Off" width={260}><FileDrop hint="PNG or JPG, up to 5 MB" disabled /></State></>} />
    </>
  );
}

export function Moving() {
  const [page, setPage] = useState(5);
  const tabs = [{ value: 'all', label: 'All', count: 12 }, { value: 'open', label: 'Open' }, { value: 'closed', label: 'Closed' }, { value: 'later', label: 'Later', disabled: true }];
  return (
    <>
      <Control id="side-menu" name="Side menu" on=".ui-side-item:nth-child(2)" width={240} draw={(k) => <SideMenu aria-label={`Side menu, ${k}`}><SideItem href="#side-menu" icon="house" current>Home</SideItem><SideItem href="#side-menu" icon="inbox" count={3}>Inbox</SideItem><SideHeading>Team</SideHeading><SideItem href="#side-menu" icon="users">People</SideItem></SideMenu>} />
      <Control id="slim-menu" name="Slim side menu" on=".ui-side-item:nth-child(2)" width={96} draw={(k) => <SideMenu slim aria-label={`Slim side menu, ${k}`} style={{ height: 340 }}><SideItem href="#slim-menu" icon="house" current>Home</SideItem><SideItem href="#slim-menu" icon="inbox" count={3}>Inbox</SideItem><SideItem href="#slim-menu" icon="image">Pictures</SideItem><SideEnd><SideItem href="#slim-menu" icon="user">Me</SideItem></SideEnd></SideMenu>} />
      <Control id="top-bar" name="Top bar" more={<State name="Rest" width="100%"><TopBar style={{ position: 'static' }} start={<IconButton icon="menu" label="Open the menu" />} title="Invoices" end={<><IconButton icon="bell" label="News" /><Avatar name="Ada Lovelace" /></>}><Search label="Search invoices" /></TopBar></State>} />
      <Control id="tabs" name="Tabs" on=".ui-tab:nth-child(2)" draw={(k) => <Tabs aria-label={`Tabs, ${k}`} tabs={tabs} />} more={<State name="With content" width={360}><Tabs aria-label="Tabs with content" tabs={[{ value: 'a', label: 'Details', content: 'The details.' }, { value: 'b', label: 'History', content: 'The history.' }]} /></State>} />
      <Control id="steps" name="Steps" on="a" draw={() => <Steps current={1} steps={[{ label: 'Address', href: '#steps' }, { label: 'Payment' }, { label: 'Check' }]} />} more={<State name="Something is wrong"><Steps current={2} steps={[{ label: 'Address' }, { label: 'Payment', state: 'wrong' }, { label: 'Check' }]} /></State>} />
      <Control id="steps-open" name="Steps, with the open one apart from the work" more={<State name="The work is at Make, the reader looks at Topic, and Script has to be done again"><Steps current={2} open={0} steps={[{ label: 'Topic', href: '#steps-open' }, { label: 'Script', href: '#steps-open', state: 'again' }, { label: 'Make', href: '#steps-open' }, { label: 'Post' }]} /></State>} />
      <Control id="pagination" name="Page numbers" on="li:nth-child(5) button" draw={(k) => <Pagination aria-label={`Pages, ${k}`} page={page} pages={20} onPage={setPage} />} more={<State name="First page"><Pagination aria-label="Pages, first" page={1} pages={3} onPage={nothing} /></State>} />
      <Control id="breadcrumbs" name="Breadcrumbs" on="a" draw={(k) => <Breadcrumbs aria-label={`Breadcrumbs, ${k}`} items={[{ label: 'Files', href: '#breadcrumbs' }, { label: '2026', href: '#breadcrumbs' }, { label: 'Invoice 12' }]} />} />
    </>
  );
}

const people = [{ id: '1', name: 'Ada Lovelace', role: 'Owner', files: 128 }, { id: '2', name: 'Grace Hopper', role: 'Editor', files: 64 }, { id: '3', name: 'Alan Turing', role: 'Viewer', files: 9 }];
const columns = [{ key: 'name', label: 'Name', sortable: true }, { key: 'role', label: 'Role', cell: (p: (typeof people)[0]) => <Chip tone={p.role === 'Owner' ? 'accent' : undefined}>{p.role}</Chip> }, { key: 'files', label: 'Files', align: 'end' as const, sortable: true }];
export function PeopleTable({ picks = true, caption = 'People' }: { picks?: boolean; caption?: string }) {
  const [picked, setPicked] = useState(['2']), [sort, setSort] = useState<{ key: string; way: 'ascending' | 'descending' }>({ key: 'name', way: 'ascending' });
  const rows = people.toSorted((a, b) => (sort.key === 'files' ? a.files - b.files : a.name.localeCompare(b.name)) * (sort.way === 'ascending' ? 1 : -1));
  return <Table caption={caption} columns={columns} rows={rows} rowKey={(p) => p.id} rowName={(p) => p.name} sort={sort} onSort={setSort} picked={picks ? picked : undefined} onPicked={picks ? setPicked : undefined} />;
}
export function Showing() {
  return (
    <>
      <Control id="card" name="Card" on=".ui-card-link" width={240} draw={() => <CardLink href="#card" title="Invoices">12 are open.</CardLink>} more={<State name="With a button" width={280}><Card title="Plan" actions={<Button size="small">Change</Button>}>Two people, billed each month.</Card></State>} />
      <Control id="table" name="Table" more={<><State name="Rest, with one row picked" width="100%"><PeopleTable /></State><State name="A row under the pointer" width="100%"><As state="hover" on="tbody tr"><PeopleTable caption="People, hover" /></As></State><State name="Loading" width="calc(50% - 12px)"><Table caption="Loading" columns={columns} rows={[]} rowKey={(p) => p.id} loading={3} /></State><State name="Empty" width="calc(50% - 12px)"><Table caption="Empty" columns={columns} rows={[]} rowKey={(p) => p.id} empty="No people yet." /></State></>} />
      <Control id="list-row" name="List row" on="button.ui-row" width={320} draw={() => <List><ListRow onClick={nothing} start={<Avatar name="Ada Lovelace" />} title="Ada Lovelace" detail="Owner" end={<Icon name="chevron-right" />} /><ListRow onClick={nothing} start={<Avatar name="Grace Hopper" />} title="Grace Hopper" detail="Editor" end={<Icon name="chevron-right" />} /></List>} more={<><State name="Picked" width={320}><List><ListRow onClick={nothing} picked start={<Avatar name="Ada Lovelace" />} title="Ada Lovelace" detail="Owner" /></List></State><State name="Off" width={320}><List><ListRow onClick={nothing} disabled start={<Avatar name="Ada Lovelace" />} title="Ada Lovelace" detail="Owner" /></List></State><State name="Not a button, long text" width={320}><List><ListRow title={long} detail={long} end={<Button size="small">Open</Button>} /></List></State></>} />
      <Control id="chip" name="Chip" more={<>{([undefined, 'accent', 'green', 'yellow', 'red', 'purple'] as const).map((tone) => <State key={tone ?? 'grey'} name={tone ?? 'Grey'}><Chip tone={tone} icon={tone === 'green' ? 'check' : tone === 'red' ? 'circle-alert' : undefined}>{tone === 'green' ? 'Paid' : tone === 'red' ? 'Late' : 'Label'}</Chip></State>)}<State name="Can be removed"><Chip onRemove={nothing}>Fruit</Chip></State><State name="Cross, hover"><As state="hover" on=".ui-chip-remove"><Chip onRemove={nothing}>Fruit</Chip></As></State><State name="Long text" width={160}><Chip>{long}</Chip></State></>} />
      <Control id="avatar" name="Avatar" more={<><State name="Small"><Avatar name="Ada Lovelace" size="small" /></State><State name="Rest"><Avatar name="Ada Lovelace" /></State><State name="Large"><Avatar name="Ada Lovelace" size="large" /></State></>} />
      <Control id="progress" name="Progress" more={<><State name="Known" width={240}><Progress label="Uploading" value={40} valueText="4 of 10" /></State><State name="Not known" width={240}><Progress label="Getting ready" /></State></>} />
      <Control id="skeleton" name="Loading shape" more={<State name="Loading" width={240}><div style={{ display: 'grid', gap: 10 }}><Skeleton width="70%" /><Skeleton /><Skeleton width="40%" /></div></State>} />
      <Control id="page-outline" name="Page outline" more={outlineShapes.map((shape) => <State key={shape} name={shape} width={480}><PageOutline shape={shape} label={`Loading a ${shape}`} /></State>)} />
      <Control id="long-wait" name="Long wait" more={<State name="Loading" width={480}><LongWait title="Making your video">This usually takes about two minutes.</LongWait></State>} />
      <Control id="empty-view" name="Empty view" more={<State name="Rest" width={480}><EmptyView title="No invoices yet" actions={<Button kind="primary" icon="plus">New invoice</Button>}>Invoices you send show up here.</EmptyView></State>} />
      <Control id="error-view" name="Error view" more={<State name="Rest" width={480}><ErrorView title="Invoices didn't load" onRetry={nothing}>The server didn't answer. Check your connection.</ErrorView></State>} />
      <Control id="notice" name="Notice" more={([['accent', 'A new version is ready', 'Reload the page to use it.'], ['green', 'Payment received', 'The invoice is closed.'], ['yellow', 'The trial ends in 3 days', 'Pick a plan to keep your files.'], ['red', 'The card was refused', 'Try another card.']] as const).map(([tone, title, body]) => <State key={tone} name={tone} width={480}><Notice tone={tone} title={title} onClose={tone === 'accent' ? nothing : undefined} actions={tone === 'red' ? <Button size="small">Change card</Button> : undefined}>{body}</Notice></State>)} />
      <Control id="key-value" name="Names and values" more={<State name="Rest" width={480}><KeyValueList items={[{ name: 'Number', value: '2026-012' }, { name: 'Sent to', value: 'ada@example.com' }, { name: 'Status', value: <Chip tone="green" icon="check">Paid</Chip> }]} /></State>} />
      <Control id="chart" name="Chart colours" more={<State name="In this order, always with a name or a number"><div className="g-bars">{[90, 120, 70, 100, 55, 84, 112, 64].map((h, i) => <div key={i}>{h}<i style={{ height: h, background: `var(--ui-chart-${i + 1})` }} />{i + 1}</div>)}</div></State>} />
    </>
  );
}

const items = [{ label: 'Rename', icon: 'pencil-line' as const }, { label: 'Copy', icon: 'copy' as const }, { label: 'Move', icon: 'folder' as const, disabled: true }, 'line' as const, { label: 'Delete', icon: 'trash-2' as const, danger: true }];
export function Over() {
  const [open, setOpen] = useState<'dialog' | 'sheet'>(), toast = useToast(), close = () => setOpen(undefined);
  return (
    <>
      <Control id="dialog" name="Dialog" more={<>
        <State name="Try it"><Button onClick={() => setOpen('dialog')}>Open a dialog</Button></State>
        <State name="Open"><div className="g-still"><dialog open className="ui-dialog" aria-label="Delete invoice?"><h2 className="ui-dialog-title">Delete invoice?</h2><div className="ui-dialog-body">Invoice 2026-012 and its files are deleted. This can't be undone.</div><div className="ui-dialog-actions"><Button>Cancel</Button><Button kind="danger">Delete invoice</Button></div></dialog></div></State>
        <Dialog open={open === 'dialog'} onClose={close} closeOutside title="Rename file?" onSubmit={() => { close(); toast({ text: 'File renamed', icon: 'check', action: { label: 'Undo', onPress: () => toast('Name put back') } }); }} actions={<><Button onClick={close}>Cancel</Button><Button kind="primary" type="submit">Rename file</Button></>}><Field label="Name"><TextBox defaultValue="notes.txt" autoFocus /></Field></Dialog>
      </>} />
      <Control id="side-sheet" name="Side sheet" more={<>
        <State name="Try it"><Button onClick={() => setOpen('sheet')}>Open a side sheet</Button></State>
        <State name="Open"><div className="g-still"><dialog open className="ui-dialog ui-sheet" aria-label="Filters"><div className="ui-sheet-head"><h2 className="ui-dialog-title">Filters</h2><IconButton icon="x" label="Close" /></div><div className="ui-dialog-body"><Field label="Status"><Choices options={[{ value: 'open', label: 'Open' }, { value: 'paid', label: 'Paid' }]} defaultValue="open" /></Field><Field label="From"><DateBox /></Field></div><div className="ui-dialog-actions"><Button>Clear</Button><Button kind="primary">Show 12</Button></div></dialog></div></State>
        <SideSheet open={open === 'sheet'} onClose={close} title="Filters" actions={<><Button onClick={close}>Clear</Button><Button kind="primary" onClick={close}>Show 12</Button></>}><Field label="Status"><Choices options={[{ value: 'open', label: 'Open' }, { value: 'paid', label: 'Paid' }]} defaultValue="open" /></Field><Field label="Fruit"><Combobox options={fruit} /></Field></SideSheet>
      </>} />
      <Control id="menu" name="Menu" more={<>
        <State name="Try it"><Menu aria-label="File" items={items} trigger={<Button>File</Button>} /></State>
        <State name="Open"><div className="ui-menu" role="menu" aria-label="File, open"><button type="button" role="menuitem" className="ui-option" data-force="hover"><Icon name="pencil-line" />Rename</button><button type="button" role="menuitem" className="ui-option"><Icon name="copy" />Copy</button><button type="button" role="menuitem" className="ui-option" aria-disabled><Icon name="folder" />Move</button><div role="separator" className="ui-divider" /><button type="button" role="menuitem" className="ui-option ui-option-danger"><Icon name="trash-2" />Delete</button></div></State>
      </>} />
      <Control id="popover" name="Popover" more={<>
        <State name="Try it"><Popover title="Share this file" trigger={<Button icon="share-2">Share</Button>}><Field label="Link"><TextBox readOnly value="https://example.com/f/12" /></Field></Popover></State>
        <State name="Open"><div className="ui-popover"><div className="ui-popover-title">Share this file</div><Field label="Link"><TextBox readOnly value="https://example.com/f/12" /></Field></div></State>
      </>} />
      <Control id="tooltip" name="Tooltip" more={<>
        <State name="Try it"><Tooltip text="Only you can see this file"><Button icon="lock">Private</Button></Tooltip></State>
        <State name="Open"><span className="ui-tooltip" style={{ display: 'inline-block' }}>Only you can see this file</span></State>
      </>} />
      <Control id="toast" name="Toast" more={<>
        <State name="Try it"><Button onClick={() => toast({ text: 'Invoice sent', icon: 'check', action: { label: 'Undo', onPress: () => toast('Invoice taken back') } })}>Show a toast</Button></State>
        <State name="Open"><div className="ui-toast"><Icon name="check" /><span className="ui-toast-text">Invoice sent</span><button type="button" className="ui-toast-action">Undo</button><button type="button" className="ui-toast-action" aria-label="Close"><Icon name="x" /></button></div></State>
      </>} />
    </>
  );
}

export function Patterns() {
  const [query, setQuery] = useState('');
  return (
    <>
      <section className="g-control" id="pattern-form"><h3 className="ui-text-heading-2">A form</h3>
        <form className="g-form" onSubmit={(e) => e.preventDefault()}>
          <Field label="Name" required><TextBox autoComplete="name" /></Field>
          <Field label="Email" error="Enter an address with an @."><TextBox type="email" defaultValue="ada.example.com" /></Field>
          <Field label="Country"><Combobox options={['Belgium', 'Brazil', 'India', 'Japan'].map((c) => ({ value: c, label: c }))} /></Field>
          <Field label="Plan"><Choices options={[{ value: 'one', label: 'One person' }, { value: 'team', label: 'Team' }]} defaultValue="one" /></Field>
          <Field label="Anything else" optional><TextArea /></Field>
          <Checkbox label="Send me news" hint="At most once a month." />
          <div style={{ display: 'flex', gap: 8 }}><Button kind="primary" type="submit">Create account</Button><Button kind="quiet">Cancel</Button></div>
        </form>
      </section>
      <section className="g-control" id="pattern-table"><h3 className="ui-text-heading-2">A table page</h3>
        <div className="g-app">
          <SideMenu aria-label="Example"><SideItem href="#pattern-table" icon="house">Home</SideItem><SideItem href="#pattern-table" icon="users" current>People</SideItem><SideItem href="#pattern-table" icon="settings">Settings</SideItem></SideMenu>
          <div>
            <Breadcrumbs items={[{ label: 'Home', href: '#pattern-table' }, { label: 'People' }]} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}><h4 className="ui-text-heading-1">People</h4><Button kind="primary" icon="plus">Invite</Button></div>
            <div style={{ display: 'flex', gap: 8 }}><div style={{ width: 280 }}><Search label="Search people" value={query} onValue={setQuery} /></div><Select aria-label="Role" options={['Every role', 'Owner', 'Editor'].map((r) => ({ value: r, label: r }))} /></div>
            <PeopleTable caption="Everyone with access" />
            <Pagination aria-label="Pages of people" page={1} pages={4} onPage={nothing} />
          </div>
        </div>
      </section>
      <section className="g-control" id="pattern-settings"><h3 className="ui-text-heading-2">A settings page</h3>
        <div className="g-settings">
          <Notice tone="yellow" title="Your email isn't confirmed" actions={<Button size="small">Send again</Button>}>Open the link in the message we sent.</Notice>
          <Card title="Profile"><Field label="Name"><TextBox defaultValue="Ada Lovelace" /></Field><Field label="Language"><Select options={[{ value: 'en', label: 'English' }, { value: 'nl', label: 'Dutch' }]} /></Field></Card>
          <Card title="Messages"><Switch label="New comments" hint="By email, at most once an hour." defaultChecked /><Switch label="Weekly summary" /></Card>
          <Card title="Look"><Field label="Theme"><Segmented options={['Light', 'Dark', 'Auto'].map((l) => ({ value: l, label: l }))} defaultValue="Auto" /></Field></Card>
        </div>
      </section>
      <section className="g-control" id="pattern-dialog"><h3 className="ui-text-heading-2">A dialog</h3>
        <div className="g-still"><dialog open className="ui-dialog" aria-label="Invite someone"><h2 className="ui-dialog-title">Invite someone</h2><div className="ui-dialog-body"><Field label="Email"><TextBox placeholder="name@example.com" /></Field><Field label="Role"><Segmented options={['Viewer', 'Editor'].map((l) => ({ value: l, label: l }))} defaultValue="Viewer" /></Field></div><div className="ui-dialog-actions"><Button>Cancel</Button><Button kind="primary">Send invite</Button></div></dialog></div>
      </section>
    </>
  );
}
const said = [{ id: 1, mine: true, text: 'Which map is the oldest?', over: 'Page 3' }, { id: 2, text: 'The one from 1513. It was drawn on gazelle skin.\nOnly a part of it was kept.' }];
const next = [{ value: 'open', label: 'Open that map', icon: 'image' as const }, { value: 'print', label: 'Print all the maps', icon: 'layers' as const, note: 'Takes a few minutes' }, { value: 'off', label: 'Compare two maps', disabled: true }];
export function Chat() {
  const [text, setText] = useState('And who drew it?');
  return (
    <>
      <Control id="messages" name="Messages" more={<><State name="Rest" width={360}><Messages aria-label="What was said" mineLabel="You" theirsLabel="Answer" messages={said} /></State><State name="Waiting" width={360}><Messages aria-label="What was said, waiting" mineLabel="You" theirsLabel="Answer" messages={said.slice(0, 1)} waiting="Looking it up…" /></State><State name="More below" width={360}><div style={{ height: 120, display: 'grid' }}><Messages aria-label="What was said, long" mineLabel="You" theirsLabel="Answer" messages={[{ id: 1, text: `${long}. ${long}. ${long}. ${long}.` }]} /></div></State></>} />
      <Control id="suggestions" name="Suggestions" on="button" draw={(k) => <Suggestions key={k} aria-label="What to do next" items={next.slice(0, 1)} onPick={nothing} />} more={<State name="Several" width={420}><Suggestions aria-label="More to do next" items={next} onPick={nothing} /></State>} />
      <Control id="message-box" name="Message box" more={<><State name="Empty" width={380}><MessageBox aria-label="Message" placeholder="Ask about this page" sendLabel="Send" value="" onValue={nothing} onSend={nothing} tools={<VoiceButton label="Speak" />} /></State><State name="Typed" width={380}><MessageBox aria-label="Message, typed" sendLabel="Send" value={text} onValue={setText} onSend={nothing} foot="Enter sends" about={{ text: 'Page 3', removeLabel: 'Leave out page 3', onRemove: nothing }} tools={<VoiceButton label="Speak" />} /></State><State name="Busy" width={380}><MessageBox aria-label="Message, on its way" sendLabel="Send" value="And who drew it?" onValue={nothing} onSend={nothing} busy /></State><State name="Error" width={380}><MessageBox aria-label="Message, not sent" sendLabel="Send" value="And who drew it?" onValue={nothing} onSend={nothing} error="The message wasn't sent. Send it again." /></State></>} />
      <Control id="tab-panel" name="Tabs in a panel" more={<State name="Rest" width={400}><div style={{ height: 340, display: 'grid' }}><TabPanel aria-label="About this page" tabs={[{ value: 'talk', label: 'Talk', content: <Messages aria-label="Talk so far" mineLabel="You" theirsLabel="Answer" messages={said} />, whole: true }, { value: 'notes', label: 'Notes', content: long }]} foot={<MessageBox aria-label="Message in the panel" placeholder="Ask about this page" sendLabel="Send" value="" onValue={nothing} onSend={nothing} />} /></div></State>} />
      <Control id="voice-button" name="Voice button" on="button" draw={(k) => <VoiceButton key={k} label="Speak" />} more={<><State name="Listening"><VoiceButton label="Stop" on level={0.2} /></State><State name="Conversation"><VoiceButton label="Talk out loud" icon="audio-lines" /></State></>} />
      <Control id="sound-bars" name="Sound bars" more={[0, 0.05, 0.2, 0.6].map((l) => <State key={l} name={`${l}`}><SoundBars level={l} /></State>)} />
      <Control id="live-words" name="Words as they are heard" more={<><State name="Heard" width={360}><LiveWords sure="Which map is the" guess="oldest one" /></State><State name="Before" width={360}><LiveWords sure="" guess="" empty="Speak now." /></State></>} />
      <Control id="voice-bar" name="Spoken conversation" more={<><State name="Listening" width={380}><VoiceBar level={0.2} actions={<Button size="small">End</Button>}>Listening</VoiceBar></State><State name="Thinking" width={380}><VoiceBar icon="sparkles" actions={<Button size="small">End</Button>}>Thinking</VoiceBar></State></>} />
    </>
  );
}
export function Movement() {
  const [again, setAgain] = useState(0);
  return (
    <>
      <Control id="icon-movement" name="Icons, when their control is reached" more={<State name="Point at one, or use Tab"><div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxWidth: 900 }}>{(Object.keys(icons) as IconName[]).map((n) => <IconButton key={n} icon={n} label={n} />)}</div></State>} />
      <Control id="arrive" name="A list that has just come, and a number that counts up" more={<State name="Try it" width={320}><Button onClick={() => setAgain(again + 1)}>Show it again</Button><div key={again} style={{ paddingTop: 12 }}><p className="ui-text-title"><CountUp>1,204</CountUp></p><List className="ui-arrive"><ListRow title="Ada Lovelace" detail="Owner" /><ListRow title="Grace Hopper" detail="Editor" /><ListRow title="Alan Turing" detail="Viewer" /></List></div></State>} />
    </>
  );
}
export const groups = [['basics', 'Basics', Basics], ['actions', 'Actions and input', Actions], ['moving', 'Moving around', Moving], ['showing', 'Showing things', Showing], ['chat', 'Chat and voice', Chat], ['over', 'Over the page', Over], ['movement', 'Movement', Movement], ['patterns', 'Patterns', Patterns]] as const;
export const icon = { basics: 'layers', actions: 'pencil-line', moving: 'menu', showing: 'chart-column', chat: 'message-circle', over: 'copy', movement: 'sparkles', patterns: 'file-text' } as const;
