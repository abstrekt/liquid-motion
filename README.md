# Unlined

A design system whose controls have a soft background instead of an outline. 45 controls, as plain CSS classes and as React components, in light and dark, with 15 themes and six accent colours.

**[Try every control](https://abstrekt.github.io/unlined/)**: change its options, colours and corners, and copy the code.

![The same page in light and dark: a side menu, a search box, a table with a picked row, and page numbers](docs/images/hero.png)

- **Works anywhere.** One CSS file, no build step needed. Use it from plain HTML, Vue or anything else that makes HTML.
- **React when you want it.** Typed components with keyboard support, no dependencies besides React.
- **Yours in a few lines.** Accent, corners and font are CSS variables.
- **Alive if you want it.** Every icon has its own small movement, off until you turn it on.
- **Checked by tests.** Contrast in every theme and accent, keyboard use, target sizes, and accessibility rules (axe).

## Install

```bash
npm install unlined
```

Or straight from GitHub. npm 12 asks for `--allow-git=root` for any package that doesn't come from npm:

```bash
npm install --allow-git=root git+https://github.com/abstrekt/unlined.git
```

## The package

| | |
|---|---|
| npm | [unlined](https://www.npmjs.com/package/unlined) |
| Version | 0.4.0, see [what changed](CHANGELOG.md) |
| Needs | Nothing for the CSS. React 19 for the React controls |
| Types | Included |
| Download | About 140 kB, fonts and icons included |
| Licence | MIT |

| Import | What you get |
|---|---|
| `unlined` | The React controls |
| `unlined/styles.css` | Colours, font, icons and every control |
| `unlined/base.css` | Page background, text and box sizes |
| `unlined/motion` | `startMotion()`, for pages without React |
| `unlined/tokens.css`, `icons.css`, `fonts.css` | Parts of `styles.css`, one by one |
| `unlined/tokens.json` | The colours, sizes and text styles as data |

## Your first control

**React** (19 or later):

```tsx
import 'unlined/base.css';   // page background and text. Leave it out if your page has its own
import 'unlined/styles.css'; // colours, font, icons and controls
import { Button, Field, TextBox } from 'unlined';

export default function App() {
  return (
    <form>
      <Field label="Email" hint="Used for receipts."><TextBox type="email" /></Field>
      <Button kind="primary" type="submit">Save changes</Button>
    </form>
  );
}
```

**Plain HTML**, or any other framework:

```html
<link rel="stylesheet" href="node_modules/unlined/dist/base.css" />
<link rel="stylesheet" href="node_modules/unlined/dist/styles.css" />

<div class="ui-field">
  <label class="ui-label" for="email">Email</label>
  <input class="ui-input" id="email" type="email" />
</div>
<button class="ui-button ui-button-primary">Save changes</button>
```

## Make it yours

```html
<html data-theme="dark" data-accent="rose">
```

```css
:root {
  --ui-radius-control: 8px;
  --ui-font: "Inter", system-ui, sans-serif;
}
```

## Docs

| Page | What is in it |
|---|---|
| [Getting started](docs/getting-started.md) | Vite, Next.js, Vue, plain HTML, and use beside Tailwind or Bootstrap |
| [Controls](docs/controls.md) | Every control, in React and in HTML |
| [Theming](docs/theming.md) | Light and dark, accents, your own colours, corners and font |
| [Movement](docs/movement.md) | Icons that play, markers that slide, and how to turn it on |
| [Accessibility and browsers](docs/accessibility.md) | What is tested, what is not, and what is left to you |
| [Contributing](CONTRIBUTING.md) | Run the gallery, the tests and the build |

[examples/plain.html](examples/plain.html) is a whole page without any framework.

## Licence

[MIT](LICENSE). The font, the icons and the dark colours come from other open projects: see [THIRD-PARTY.md](THIRD-PARTY.md).
