# Changes

## 0.4.0

The default look changes: keyboard focus is a tint in place of a ring, an empty checkbox, radio, switch or step is a solid shape, and the loading shape has a sweep of light.

New:

- **15 themes**, set with `data-palette` on the page or a part of it. See [theming](docs/theming.md). Their names and colours are also in `unlined/tokens.json`.
- **Icon motion** for icons you draw yourself (`data-icon`, or `<Icon svg>`), and `ownMoves` for their movements.
- **Loading:** `PageOutline`, `Loop` and `LongWait`.

Changed:

- No control has a border or a focus ring. Where the computer forces its own colours, they come back.

## 0.3.2

New: a page to try every control, change its options and copy the code: https://abstrekt.github.io/unlined/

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
