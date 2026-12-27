# Controls

Each one in React and in plain HTML. `npm run gallery` in this repository shows them in every state.

## How the React controls work

- They take everything the HTML element takes: `disabled`, `name`, `ref`, `className`, `aria-label`.
- `onValue` gives the new value itself. `onChange` still gives the event.
- With `value` the project holds the value; with `defaultValue`, or neither, the control does.
- `icon` takes one of the [67 names](../tokens/icons.mjs), or an element of your own.
- With a router, put the class on its link: `<NavLink className="ui-side-item">`.

## Actions and input

![Actions and input: one of each control](images/actions.png)

| Control | React | Plain HTML |
|---|---|---|
| Button | `<Button kind="primary" size="small" icon="plus" wide busy>`. Kinds: `primary`, `secondary` (the default), `quiet`, `danger`. `busy` shows a ring and ignores presses | `<button class="ui-button ui-button-primary ui-button-small">` |
| Button that goes somewhere | `<ButtonLink href="/new">` | `<a class="ui-button" href="/new">` |
| Icon button | `<IconButton icon="settings" label="Settings">` | `<button class="ui-button ui-button-quiet ui-button-icon" aria-label="Settings"><span class="ui-icon ui-icon-settings"></span></button>` |
| Copy button | `<CopyButton text="npm test">` | needs a script |
| Link | `<Link href external>` | `<a class="ui-link">` |
| Form row | `<Field label hint error optional required>` around any control. It ties the label, hint and mistake to it | `<div class="ui-field"><label class="ui-label" for="a">…</label>…<p class="ui-hint">…</p><p class="ui-error">…</p></div>` |
| Text box | `<TextBox>` | `<input class="ui-input">`. Wrong: `aria-invalid="true"` |
| Long text box | `<TextArea>` | `<textarea class="ui-input">` |
| Number box | `<NumberBox min={1} max={9}>`. An empty box gives `null` | `<span class="ui-number"><input type="number"></span>` |
| Search | `<Search label="Search files">` | `<span class="ui-search"><input type="search" aria-label="Search files"></span>` |
| Date box | `<DateBox>`, also `type="time"` | `<input type="date" class="ui-input">` |
| Select | `<Select options={[{ value, label }]} placeholder>`. As wide as its form row; a pill outside one | `<span class="ui-select ui-select-wide"><select>…</select></span>` |
| Dropdown | `<Dropdown options={[{ value, label, hint, picture }]}>`: a select with a picture and a second line per row. More than 8 options bring a search box | needs a script |
| Combobox | `<Combobox options>`: type to narrow a long list | needs a script; `<input class="ui-input" list="…">` is close |
| Choice | `<Choices options>` for one, `<MultiChoices options>` for any number. Return presses a choice and doesn't send the form | `<div class="ui-choices" role="radiogroup"><label class="ui-choice"><input type="radio" name="a">Day</label></div>` |
| Segmented choice | `<Segmented options>` | the same, with `ui-segmented` |
| Motion settings | `<MotionSettings />`, see [movement](movement.md#motions) | None: it needs the script |
| Slider | `<Slider min max valueText={(v) => v + '%'}>` | `<input type="range" class="ui-slider" oninput="this.style.setProperty('--ui-value', this.value + '%')">` |
| Checkbox | `<Checkbox label hint partly>` | `<label class="ui-check"><input type="checkbox" class="ui-checkbox">Remember me</label>` |
| Radio | `<RadioGroup options>`, each with a `hint` if needed | `<label class="ui-check"><input type="radio" class="ui-radio" name="a">By post</label>` |
| Switch | `<Switch label hint>`, for what takes effect at once | `<label class="ui-check"><input type="checkbox" role="switch" class="ui-switch">Email me</label>` |
| File drop | `<FileDrop title hint onFiles accept multiple>` | `<label class="ui-drop"><input type="file">…</label>` |

## Moving around

![Moving around: one of each control](images/moving.png)

| Control | React | Plain HTML |
|---|---|---|
| Side menu | `<SideMenu aria-label="Main"><SideItem href icon current count>`, `<SideHeading>`, `<SideEnd>` for items at its foot. `slim` makes it 96 wide, with icons above their words | `<nav class="ui-side-menu ui-side-menu-slim"><a class="ui-side-item" aria-current="page">` |
| Top bar | `<TopBar start title end>` | `<header class="ui-top-bar">` |
| Tabs | `<Tabs aria-label tabs={[{ value, label, content }]}>` | for pages: `<nav class="ui-tabs"><a class="ui-tab" aria-current="page">` |
| Steps | `<Steps steps={[{ label, href, state }]} current={1}>`. `state` can be `again` or `wrong`. `open` is the step the reader looks at, when that is not the one the work is at | `<ol class="ui-steps"><li class="ui-step" data-state="done">`. States: `done`, `now`, `again`, `wrong`. `data-open="true"` for the open one |
| Page numbers | `<Pagination page pages onPage>` | `<ul class="ui-pages"><li><a class="ui-page" aria-current="page">` |
| Breadcrumbs | `<Breadcrumbs items={[{ label, href }]}>` | `<ol class="ui-crumbs"><li><a>` |

## Showing things

![Showing things: one of each control](images/showing.png)

| Control | React | Plain HTML |
|---|---|---|
| Card | `<Card title actions>`, or `<CardLink href title>` when the whole card is a link | `<section class="ui-card">`, `<a class="ui-card ui-card-link">` |
| Table | `<Table caption columns rows rowKey sort onSort picked onPicked loading empty>`. It says which order was asked for; the project sorts | `<div class="ui-table-box"><table class="ui-table">`. Numbers: `data-align="end"` |
| List | `<List><ListRow title detail start end href picked>` | `<ul class="ui-list"><li><a class="ui-row">` |
| Chip | `<Chip tone="green" icon="check" onRemove>` | `<span class="ui-chip ui-chip-green">` |
| Avatar | `<Avatar name src size="large">` | `<span class="ui-avatar">AL</span>` |
| Progress | `<Progress label value max valueText>`. Without `value` the bar keeps moving | `<progress class="ui-progress" value="4" max="10" aria-label="…">` |
| Loading shape | `<Skeleton width height>` | `<span class="ui-skeleton">` |
| Matching outline | `<SkeletonFor loading={!data}>…</SkeletonFor>` around the real thing, drawn with sample values while it loads. The shapes are taken from it, so nothing jumps | None: it needs the script |
| Page outline | `<PageOutline shape label>`, shaped `page`, `list`, `cards`, `table` or `form` | `<div class="ui-outline" role="status">` of `ui-skeleton` shapes |
| Long wait | `<LongWait title>`, or `<Loop />` for the loop alone | `<div class="ui-wait">` with an `<svg class="ui-loop">` |
| Empty view | `<EmptyView title actions icon>` | `<section class="ui-view">` |
| Error view | `<ErrorView title onRetry>` | `<section class="ui-view ui-view-error" role="alert">` |
| Notice | `<Notice tone="yellow" title actions onClose>` | `<div class="ui-notice ui-notice-yellow" role="status">` |
| Names and values | `<KeyValueList items={[{ name, value }]}>` | `<dl class="ui-keyvalue"><div><dt>…</dt><dd>…</dd></div></dl>` |
| Chart colours | `var(--ui-chart-1)` to `var(--ui-chart-8)` | the same |

Use the chart colours in their order. Every series also needs its name or value in words: four of them are too light on white to stand alone.

## Chat and voice

The app gives every text. A question with choices is a `Notice` with `actions`, put `under` a message.

| Control | React | Plain HTML |
|---|---|---|
| Messages | `<Messages messages mineLabel theirsLabel waiting />` | `<div class="ui-messages"><div class="ui-message ui-message-mine"><div class="ui-message-text">` |
| Suggestions | `<Suggestions items onPick />` | `<div class="ui-suggestions"><button class="ui-suggestion">` |
| Message box | `<MessageBox value onValue onSend sendLabel foot about tools />` | `<div class="ui-message-box"><textarea>`, `-on` once something is typed |
| Tabs in a panel | `<TabPanel tabs foot />` | None: it needs the script |
| Scrolls in its panel | `<Scroller aria-label>` | `<div class="ui-scroller"><div class="ui-scroller-inner">` |
| Voice button | `<VoiceButton label on level />` | None: it needs the script |
| How loud | `<SoundBars level />` | None: it needs the script |
| Words as they are heard | `<LiveWords sure guess empty />` | `<p class="ui-live-words">sure <span>guess</span></p>` |
| Spoken conversation | `<VoiceBar level actions>Listening</VoiceBar>` | `<div class="ui-voice-bar">` |

Listening and speaking themselves are in `@abstrekt/liquid-motion/voice`: see [voice](voice.md).

## Over the page

![Over the page: one of each control](images/over.png)

| Control | React | Plain HTML |
|---|---|---|
| Dialog | `<Dialog open onClose title actions>`. With `onSubmit` it is a form | `<dialog class="ui-dialog" id="a">`, opened by `<button command="show-modal" commandfor="a">` |
| Side sheet | `<SideSheet open onClose title actions>` | `<dialog class="ui-dialog ui-sheet">` |
| Menu | `<Menu aria-label="File" trigger={<Button>File</Button>} items={[{ label, icon, onPick, danger }, 'line']}>` | `<div popover class="ui-menu" id="b">` and `<button popovertarget="b">` |
| Popover | `<Popover trigger title width={480} className>` | the same, with `ui-popover` |
| Tooltip | `<Tooltip text>` around one control | `<span class="ui-tooltip-spot"><button aria-describedby="t">…</button><span class="ui-tooltip" role="tooltip" id="t">…</span></span>` |
| Toast | `<Toasts>` once around the app, then `const toast = useToast(); toast('Saved')` or `toast({ text, action: { label: 'Undo', onPress } })`. It gives back a function that ends that message early | needs a script; the box is `<div class="ui-toasts"><div class="ui-toast">` |
