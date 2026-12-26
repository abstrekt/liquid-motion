# Accessibility and browsers

## What the tests check

| Check | How |
|---|---|
| Text has a contrast of at least 4.5 to 1 | Worked out for every text and background the controls use, in 2 themes and 6 accents, with see-through colours on every surface |
| An empty checkbox, radio or switch has at least 3 to 1 | The same way |
| Everything works with the keyboard | Real key presses in a browser: Tab, arrows, Home, End, Enter, Space, Escape |
| Everything to press is at least 24 by 24 pixels | Measured in a browser. Links in running text are the exception |
| Names, roles and states | [axe](https://github.com/dequelabs/axe-core) on every control in every state, light and dark |
| No control draws a ring | No outline or border in any state, checked in the CSS |
| Hover and press never move a control | Those rules may only change colours |
| Less movement | Icon movements, sliding markers, growing panels and counting numbers don't play when the reader asks the computer for less. The loading bar and shape stand still |

## What is not tested

- A real screen reader. Names and descriptions are checked by tools only.
- Safari and Firefox. Everything above runs in Chromium.
- Languages written from right to left.

## Browsers

The CSS uses `light-dark()`, `:has()`, `popover` and CSS anchor positioning, so it is made for browsers of 2026. In a browser without anchor positioning, menus and tooltips may open in another place than next to their button. The list of a select looks like the menus where the browser allows it, and is the computer's own list elsewhere.

## Where the keyboard is

The control that has the keyboard is filled with a strong tint, and its words change colour with it, in place of a ring. The tint differs from the resting control by at least 3 to 1, what WCAG 2.4.13 (level AAA) asks; tests measure this on buttons in several themes, light and dark. A box you type in and a whole panel keep a light tint, which is fainter than that: a box also shows the text cursor. To change it, set `--ui-focus` (the fill) and `--ui-on-focus` (the words on it) together. Where the computer forces its own colours, controls get edges and the ring comes back.

## What is left to you

- **A label for every box.** An empty box has no outline and stands out only faintly from the page, so its label has to show where it is. `Field` does this for you.
- **A name for icon buttons.** `IconButton` asks for `label`; in HTML, write `aria-label`.
- **Words beside colours.** A red chip should also say what is wrong.
- **Chart colours with names.** Four of the eight are under 3 to 1 on white. Give every series its name or value in words.
