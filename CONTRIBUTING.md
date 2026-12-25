# Contributing

```bash
npm install
```

| Command | What it does |
|---|---|
| `npm run gallery` | Opens every control in every state, with a switch for theme and accent |
| `npm run site` | Opens the public page, where every control can be tried. A push to `main` puts it online |
| `npm run site:check` | Type checks every code example of that page |
| `npm test` | Types, contrast, the rules below, keyboard use and accessibility |
| `npm run dist` | Rebuilds `dist/`. Run it after every change: a test fails when `dist/` is out of date |

The browser tests use a small Chromium that Playwright has already downloaded, if there is one on a Mac, and otherwise the installed Google Chrome.

## Where things are

| Folder | Holds |
|---|---|
| `tokens/` | Every colour, size and text style, and the list of icons. The one place to change them |
| `src/css/` | The controls. They work on plain HTML |
| `src/react/` | The React components: behaviour and class names, no looks |
| `gallery/` | The page with every control in every state |
| `test/` | Checks on values and CSS, and in `test/controls/` on real controls in a browser |

## The rules

1. A control has a background, not an outline. It gets stronger under the pointer and when pressed.
2. Hover and press only change a control's colours. The control itself never moves or changes size, also with movement turned on: then only the icon inside may play.
3. Picked means tinted, ticked and bold, never a colour alone.
4. A line is for keyboard focus, checkboxes, radios, step circles, and thin lines between rows.
5. Text has a contrast of at least 4.5 to 1. Add a new pair of colours to `pairs` in `tokens/tokens.mjs`, so the test covers it.
6. Prefer what the browser already does over a library.
