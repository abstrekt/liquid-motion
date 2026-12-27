# Movement

Nothing here plays for a reader who asked the computer for less movement.

## Always on, with the stylesheet alone

Controls spring like liquid. No script is needed.

| What | How it moves |
|---|---|
| Buttons, chips you press, page numbers | Swell gently under the pointer, squash while held, spring back on release |
| Tabs, menu options, side menu items, rows | Fade under the pointer, squash while held, without growing past their own size, so a scrolling list never clips them |
| Switch | The thumb glides to its new side; it widens while held |
| Segmented choice | The pill glides to the new choice (browsers with CSS anchor positioning; elsewhere the fill changes in place). Its words, not the part, squash while held |
| Hover and selected backgrounds | Fade in as the control settles |
| Sliders, progress | Spring to their value |
| Toasts, tooltips | Flow out of a rounded drop into their shape |

## The moments

Every movement belongs to one of these, so it always says the same thing.

| Moment | What it says | How it moves |
|---|---|---|
| Hover | You can press this | Swells a little. It never squashes |
| Press | I feel you | Gives where it is touched, in the kind `--ui-press` names |
| Release | Done | Goes back to its own shape and settles |
| Select | This one now | One marker glides from the old choice to the new one |
| Drag | I follow you | Stays under the finger; its back lags behind |
| Type | I hear every key | The box answers at the text cursor, key by key |
| Arrive | I am new here | Flows out of a drop, or in from the side |

## Switched on by you

With the script, whatever slides bends like gel by the way it is going. A slider's ball, a switch's thumb and a segmented pill share one model ([`gel.ts`](../src/react/gel.ts)): a single outline whose front goes where the control says and whose back chases it on a spring. So the faster it goes the longer and thinner it is, the other way round it bends the other way, a change of mind half way keeps its speed, and a stop flattens it a little. A segmented pill goes a few pixels past its place and comes back; at the end of its track it is pressed against it instead.

| Part | How it bends |
|---|---|
| Slider ball | Stays under the finger; its back lags, by about its own width at most. A click on the line, or a key, makes it glide there, and the filled part goes with it |
| Progress bar | The fill springs to its value. It does not bend |
| Switch thumb, segmented pill | The same body, gliding to its new place. The switch thumb leans towards the other side while held |
| Tab line, side menu pill | The tab line is a teardrop on the way and wobbles on arrival. The pill bends in the way `--ui-press` names |
| Toasts, side sheet, rows that arrive | Round leading edge; toasts and rows also stretch and squash at the stop |
| Arrow and other nudged icons | Stretch along the way they are nudged |

All of it needs the script:

| What | How it moves with the script |
|---|---|
| Slider ball, switch thumb, segmented pill, side menu pill, the line under a tab | The front leaves first and the back follows |
| Radio dot | Two drops run together into it; one that loses its place splits and drains |
| Checkbox and chip ticks | The tick runs in along its own line, short end first |
| Buttons, choices, page numbers, menu options, rows and cards you press | Liquid answers where it was pressed, in the kind `--ui-press` names (see [Six settings](#six-settings)). By default a drop falls in: two soft rings run out, and the water under them moves faintly, bounces off the edge and dies down. Pressed again, the next drop falls into the same water. From the keyboard it falls in the middle. Not where a marker already moves to what was pressed: tabs, side menus, segmented choices, switches, sliders |
| Radio, checkbox | One soft wave runs out of it, and it gives like jelly |
| Menus, dialogs, popovers | Flow out of a rounded drop into their shape |
| Icons | Play their own move |

**React:** put this once in your app.

```tsx
import { Motion } from '@abstrekt/liquid-motion';

<Motion />
```

**Without React:**

```js
import { startMotion } from '@abstrekt/liquid-motion/motion';

startMotion();
```

`startMotion()` gives back a function that turns it off again.

## What then moves

| What | When |
|---|---|
| Icons | Each of the 67 has a movement of its own. It plays once when the pointer or the keyboard reaches the control the icon is in. Ticks and warnings also play when they appear, and when another icon turns into one. An icon the package does not draw moves too: give `<Icon svg>` its drawing, or put `data-icon="name"` on your own `<svg>` |
| Your own icons | `ownMoves` has moves for common extra names; add yours there. Any other name beats as a whole |
| Markers | The line under a tab, and the pill behind the open page of a slim side menu, slide to the new place |
| Panels | Menus, dropdowns, popovers and dialogs grow open a little |

The control itself never moves or changes size, so nothing slips away from under the pointer. An icon's movement lasts less than three quarters of a second and ends at its resting shape.

In plain HTML an icon made with a CSS class has no separate lines, so it moves as a whole.

## Motions

Pick a motion the way you pick a theme. Each is a template: the same motion for the press, the typing, the loading shapes and everything that opens or slides, and one name sets them all:

```html
<html data-palette="glass" data-moves="gel">
```

| `data-moves` | What it is like | Press and loading | Typing | Liquid | Viscosity | Speed |
|---|---|---|---|---|---|---|
| `water` (what it starts with) | Rings run out from where you press | `rings` | `ripple` | 1.25 | 2.6 | 1 |
| `gel` | Soft and thick. It gives, then settles | `gel` | `swell` | 1.4 | 3.6 | .9 |
| `stream` | Water that bends as it runs | `bend` | `follow` | 1.5 | 1.4 | 1.1 |
| `splash` | A drop falls and the water jumps | `splash` | `ripple` | 1.6 | 1 | 1.2 |
| `ink` | Spreads slowly and calmly | `spread` | `follow` | .8 | 3.6 | .8 |
| `still` | Hardly moves, with no effects | `none` | `none` | .3 | 2.6 | 1.2 |

It works on the page, on a part of it or on one control.

## Six settings

A motion is made of six settings, and each can be changed on its own. Set them on the page, on a part of it or on one control. The gallery has them at the top, with a button to press and a box to type in, so you can try values first. Yours win over the motion's.

```css
:root { --ui-press: gel; --ui-speed: 1.3; }
.toolbar { --ui-press: none; }
```

To let people pick for themselves, put `<MotionSettings />` on your settings page, beside the theme. It shows the motions, with the six settings folded away under "Fine-tune". It sets the page and remembers the choice in the browser. Where the app starts, before the first draw, bring the choice back:

```ts
import { applyMoves, keptMoves } from '@abstrekt/liquid-motion';
applyMoves(keptMoves());
```

The motion is kept, and only the settings that differ from it. `movesOf({ motion: 'gel', speed: 2 })` gives all six, and `MOTIONS` is the list, for a picker of your own. `applyMoves(moves, element)` sets a part of the page, or the page of another window. With `value` and `onValue`, `MotionSettings` keeps nothing and you store the choice yourself.

| Setting | From | To | Default |
|---|---|---|---|
| `--ui-liquid` | `0`: what moves keeps its shape, and a press does nothing | `2`: draws out much further, with a stronger wobble | `1.25` |
| `--ui-viscosity` | `.25`, water: quick, and it wobbles | `4`, honey: slow, a long tail, no wobble | `2.6` |
| `--ui-speed` | `.25`: four times slower | `3`: three times faster | `1` |
| `--ui-press` | One of the names below | | `rings` |
| `--ui-typing` | One of the names below | | `ripple` |
| `--ui-loading` | The names of `--ui-press` | | `rings` |

Speed changes how long everything takes, and viscosity also how much it wobbles. A slider's ball you drag stays under your finger at any speed; only its tail gets shorter or longer.

| `--ui-press` | What a press does |
|---|---|
| `rings` | Two soft rings run out over faintly moving water. The edge stays still |
| `gel` | The control sinks in where it is pressed, bulges at its edge and springs back. It stays in while it is held |
| `bend` | A wave runs through and bends the words and the edge. No light or shade |
| `splash` | The top edge dips and heaps up, the heap stretches into a drop on a thin neck, then sinks back in and ripples. Pressed near the top it is tallest, near the bottom about half as tall |
| `spread` | A darker or lighter tone flows through from where it was pressed, and the edge swells as it passes |
| `none` | Nothing. The control still gets a little smaller |

A radio or checkbox gives like jelly with every kind but `none`. Only `rings` and `spread` also run out around it.

The kind also gives the side menu pill and the segmented pill their way of moving:

| `--ui-press` | How the pill gets to its new place |
|---|---|
| `rings` | As one drop. Having landed, a soft ring runs out inside it |
| `gel` | Fat in the middle in a menu, pulled thin there in a segmented choice; it lands, is squeezed and wobbles |
| `bend` | Bent like a bow, its middle in front, with a hollow behind; it lands and bends back the other way a little |
| `splash` | It heaps up in front, and landing sends ripples along its edge. In a segmented choice they run on the way already |
| `spread` | A narrow tongue goes first and opens out. It does not go past its place |
| `none` | As one drop, with nothing after |

What is still loading (`Skeleton`, `PageOutline`) moves in the kind `--ui-loading` names. This is CSS alone, so it needs no `<Motion />`. In a page outline every row starts a little after the one above it.

| `--ui-loading` | How a loading shape moves |
|---|---|
| `rings` | Two soft rings run out from its middle |
| `gel` | It is squeezed flat and wobbles back |
| `bend` | It leans slowly to one side, then to the other |
| `splash` | A drop falls in, the water heaps up and sinks back |
| `spread` | A tone flows out from the middle and fades |
| `none` | A light sweeps over it, as in a browser without `style()` queries |

`--ui-press` also says how things open, when `<Motion />` or `startMotion()` runs. A side sheet slides in from its edge, a dialog rises, a toast comes from the right, and a menu, popover, option list or tooltip pours out of its button. The words inside hold still; only the outline moves:

| `--ui-press` | How a panel comes in |
|---|---|
| `rings` | With the round nose of a drop. Once there, a soft ring runs out behind its content |
| `gel` | Its front bulges, sloshes back and wobbles to rest |
| `bend` | Bent like a bow, its middle in front, then it swings back a little |
| `splash` | With a straight front; waves stand along its edge where it lands |
| `spread` | A narrower tongue goes first and opens to the sides |
| `none` | It just slides or grows, with nothing after |

The rows of `.ui-arrive` follow it too: they stretch, lean or bob a little on their way up. Closing goes back the same way in about half the time. The panel itself is closed at once, so the keyboard and the page behind are free; only its picture is still leaving. With less motion set on the computer, or in a browser without `overlay` in transitions, it is gone at once.

A switch's thumb bends the same way as the pill of a segmented choice, at less than half the strength, as it is so small. A slider's ball moves alike for every kind: it follows the finger. The line under a tab is too thin to bend: only the length of its tail differs, and a soft ring runs along it with `rings`.

| `--ui-typing` | What typing in a box does |
|---|---|
| `swell` | The edge swells above and below the text cursor, and the wave runs along it |
| `ripple` | A soft ring runs out from the cursor behind the words |
| `follow` | A soft pool of the accent colour glides along under the cursor, longer the faster you type |
| `none` | Nothing |

Taking letters away goes the other way round: the edge dips, a ring runs in. The words and the cursor never move. In a password box the answer is always in the middle, and the password is never read.

The farther something slides, the faster it goes. In a segmented choice a long way takes at most about an eighth longer than a short one; in a menu and under tabs it is over sooner, by up to a third. Its tail stays about as long as itself.

These settings steer the movement that needs the script. The hover and press sizes of the stylesheet, and the icons keep their own timing. Without the script, panels open with one plain movement. While a panel comes in, its shadow moves and bends with it.

## Pieces to use yourself

```tsx
<List className="ui-arrive">…</List>       // the first ten rows rise one after another
<CountUp>1,204</CountUp>                   // counts up once; a screen reader gets the final number
```

These two work without `<Motion />`; with it, the rows move in the chosen kind.

Rows that glide to their new places, for example after sorting:

```tsx
const list = useRef<HTMLUListElement>(null);
useGlide(list, order);

<ul ref={list}>{rows.map((r) => <li key={r.id} data-glide={r.id}>{r.name}</li>)}</ul>
```
