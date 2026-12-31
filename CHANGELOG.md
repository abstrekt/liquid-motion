# Changes

## 0.7.0
- **Six dark themes:** `data-palette` is also `onyx` (true black and lime), `slate` (a softer dark grey with pale violet), `plum` (deep plum and pink), `lagoon` (petrol and aqua), `ember` (dark rust and orange) or `cobalt` (strong blue and yellow). Each has one look and keeps its own accent.

## 0.6.0
- **Chat:** `Messages`, `Suggestions` (buttons for what to do next), `MessageBox`, `TabPanel` (tabs in a panel with a foot that stays) and `Scroller` (fades while there is more below).
- **Voice controls:** `VoiceButton`, `SoundBars`, `LiveWords` (words as they are heard, the newest paler) and `VoiceBar`.
- **Listening and speaking:** `@abstrekt/liquid-motion/voice` has the microphone, dictation with words while you speak, and a spoken conversation you can interrupt. It sends nothing anywhere; your app brings the speech programs. See [voice](docs/voice.md).
- Six icons: `audio-lines`, `message-circle`, `mic`, `play`, `square`, `volume-2`.

## 0.5.2
- **A press on a tab moves like liquid too**, in the motion you picked. Before, only the line under the tabs moved.
- **No second shape behind a switch's thumb.** In Liquid Glass, a paler copy showed under the thumb while it slid.
- The theming guide says which Vite setting a part with its own light or dark theme needs.
- **The sample app is new:** a home in four rooms, with lamps, windows, a sun to drag and sounds: https://abstrekt.github.io/liquid-motion/home/

## 0.5.1
- **Liquid Glass is glass from the first moment.** A panel that grew while it opened, such as a long menu, was nearly white until it had settled.

## 0.5.0
- **Motions, picked like a theme:** `data-moves` is `water`, `gel`, `stream`, `splash`, `ink` or `still`. Each is a template: one motion for the press (which also says how things open and slide), the typing and the loading shapes, with its own thickness and speed. Each of the six settings can still be set on its own.
- **Loading shapes that match what comes:** put the real thing in `<SkeletonFor loading>`, and its shapes are taken from it.
- **Renamed to Liquid Motion**, a borderless liquid design system. The package is now `@abstrekt/liquid-motion` (was `unlined`): change the name in your imports. Class names and variables are the same. It has a new icon.
- **Liquid motion.** With `<Motion />` or `startMotion()`, a slider's ball, a switch's thumb and the segmented pill are each one body of gel: its back lags behind its front, so it draws out with speed, bends the other way in reverse and flattens a little when it stops. Toasts, the side sheet and arriving rows stretch and squash as they land. Controls swell gently on hover, squash on press and spring back on release with the stylesheet alone; the switch thumb and segmented pill glide. With the script, side menu pills and the tab line travel as a drop, and a radio's dot forms from two drops, and a checkbox or chip draws its tick. The wide side menu draws its current page as a layer of its own. Not played for a reader who asked for less movement.
- **Three dials for the movement:** `--ui-liquid` (0 to 2, how much things bend), `--ui-viscosity` (.25 water to 4 honey) and `--ui-speed` (.25 to 3), on the page or on any part of it. They start at 1.25, 2.6 and 1.
- **A ready settings part for the movement:** `<MotionSettings />` is a motion choice for a settings page, beside the theme. The six settings are folded away under "Fine-tune", and it remembers the choice in the browser. `applyMoves(keptMoves())` sets it where the app starts.
- **Five kinds of press, or none:** `--ui-press` is `rings`, `gel`, `bend`, `splash`, `spread` or `none`, on the page or on any part of it. It starts as `rings`. The pill of a side menu and of a segmented choice moves in the same kind. A `splash` heaps up, stretches into a drop on a thinning neck and sinks back in, taller the nearer to the top edge it was pressed.
- **Typing can move too:** `--ui-typing` is `swell`, `ripple`, `follow` or `none`. The box answers every key at the text cursor. It starts as `ripple`: a soft ring per key.
- **Faster markers:** the highlight of a side menu and the line under tabs glide to the next item in about 410 ms, not 700. The farther it is, the faster they go: a jump over a whole menu is over sooner than one to the next item, by up to a third. The marker no longer stretches over all the items in between.
- **A Liquid Glass theme:** `data-palette="glass"`, light and dark. Panels and the top bar blur what is behind them, their rim bends it like a lens in Chrome and Edge, and a soft wallpaper lies behind the page. It turns solid for readers who ask for less transparency or more contrast. New: `--ui-wallpaper` and the class `ui-wallpaper`.
- **A clearer place for the keyboard:** the control that has it is filled with a stronger tint, at least 3 to 1 against its resting look, and its words follow (`--ui-focus`, `--ui-on-focus`).
- **Closing moves too:** dialogs, side sheets, popovers and menus leave the way they came, in about half the time.
- **Safer closing:** a dialog or side sheet with `closeOutside` closes only when the press begins and ends outside it. Dragging out of a text box no longer closes it.
- **Messages stay in reach:** a toast shows above an open dialog, waits while the pointer or the keyboard is on it, and one with `stay` is never pushed out.
- **More for screen readers and keyboards:** a checkbox in a `Field` is linked to its error, a menu opens on Arrow Down, page buttons keep the keyboard on the first and last page.
- **The live page has everything:** all settings of the movement, and examples of the button link, page outline and long wait.
- **Loading shapes follow `--ui-loading`:** `Skeleton` and `PageOutline` move as rings, gel, bending water, a splash or a slow spread, and follow the three dials.
- **A switch's thumb** takes the shape of the chosen `--ui-press` as it crosses.
- **A segmented pill** goes a few pixels past its new place and comes back.
- **Everything that opens follows `--ui-press`:** side sheets, dialogs, menus, popovers, option lists, tooltips, toasts and `.ui-arrive` rows each come in as the chosen liquid. This needs `<Motion />` or `startMotion()`; without it they open with one plain movement.
- **A calmer side sheet:** it comes in over its own time (`--ui-duration-far`, 420 ms, and `--ui-ease-far`), as it has a longer way to go than the rest. This is the plain CSS motion; with `<Motion />` it follows `--ui-press`.
- **Lighter presses:** the first press on a page does much less work.
- **A press is a drop falling in** (`rings`): two soft rings run out from where a button, choice, option or row was pressed, and the water under them faintly bounces off its edge and dies down; a radio or checkbox sends them out from under itself. With the script only.
- **No lines left:** table and list rows are separated by a small gap, `.ui-divider` is a space without a rule.
- **More room** between segments, menu options and select options, so two fills never touch.
- New tokens: `--ui-duration-press`, `--ui-duration-liquid`, `--ui-ease-liquid`, `--ui-duration-far`, `--ui-ease-far`.
- **Fixed:** a panel that was stopped on its way in and then changed size left an error in the console.
- **The page to try it all** has a sample app now, a trip planner: https://abstrekt.github.io/liquid-motion/trip/

## 0.4.0

The default look changes: keyboard focus is a tint in place of a ring, an empty checkbox, radio, switch or step is a solid shape, and the loading shape has a sweep of light.

New:

- **15 themes**, set with `data-palette` on the page or a part of it. See [theming](docs/theming.md). Their names and colours are also in `unlined/tokens.json`.
- **Icon motion** for icons you draw yourself (`data-icon`, or `<Icon svg>`), and `ownMoves` for their movements.
- **Loading:** `PageOutline`, `Loop` and `LongWait`.

Changed:

- No control has a border or a focus ring. Where the computer forces its own colours, they come back.

## 0.3.2

New: a page to try every control, change its options and copy the code: https://abstrekt.github.io/liquid-motion/

Fixed:

- On a phone, a search in a `TopBar` shrank to a few pixels. It now gets a line of its own.

## 0.3.1

Fixed:

- A `ref` given to `Search`, `NumberBox`, `Combobox`, `Checkbox`, `Dialog`, `SideSheet` or `Popover` was dropped.

The guide now says in which order to load your own CSS.

## 0.3.0

New:

- **Steps:** the state `again`, and `open` for the step the reader looks at when that is not the one the work is at.
- **Popover** takes `width`, `className` and any other property of a `div`, and grows as high as the window.
- **Toasts** can be ended from code: `const end = toast('Saved'); end()`.

Fixed:

- The count on the open page of a slim side menu could not be read.
- `aria-current="false"` looked like the open page.
- A segmented choice stuck out of a narrow box.
- A dialog taken off the page while open didn't give the focus back.
- Long words in a select ran under its arrow.
- Return on a choice sent the form. It now presses the choice.

## 0.2.0

- **Dropdown:** a select whose rows have a picture and a second line, with a search in a long list.
- **Slim side menu:** 96 pixels wide, with icons above their words. `SideEnd` holds items at its foot.
- **Movement,** off until you turn it on: 61 icon movements, sliding markers, panels that grow open, `CountUp` and `useGlide`.

## 0.1.0

First public version: 42 controls in CSS and React, light and dark, six accents, 61 icons.
