<img src="docs/brand/icon.svg" width="72" alt="" />

# Liquid Motion

[![npm](https://img.shields.io/npm/v/@abstrekt/liquid-motion?color=5b46c9&label=npm)](https://www.npmjs.com/package/@abstrekt/liquid-motion) [![React 19](https://img.shields.io/badge/React-19-5b46c9)](#your-first-control) [![Plain CSS too](https://img.shields.io/badge/plain_CSS-works_too-5b46c9)](docs/controls.md) [![MIT](https://img.shields.io/badge/licence-MIT-5b46c9)](LICENSE)

**A borderless liquid design system.**

Controls have a soft background instead of an outline, and move like liquid. 49 controls, as plain CSS classes and as React components, in light and dark, with 16 themes, six accent colours and six motions.

**[Try every control](https://abstrekt.github.io/liquid-motion/)**: change its options, colours and corners, and copy the code.

**[See it in an app](https://abstrekt.github.io/liquid-motion/trip/)**: a trip planner with made-up trips, built with these controls.

[![The sample app, a trip planner for Lisbon, in the Liquid Glass theme](docs/images/app.png)](https://abstrekt.github.io/liquid-motion/trip/)

- **Works anywhere.** One CSS file, no build step needed. Use it from plain HTML, Vue or anything else that makes HTML.
- **React when you want it.** Typed components with keyboard support, no dependencies besides React.
- **Yours in a few lines.** Accent, corners and font are CSS variables.
- **Moves like liquid.** Controls spring on hover and press with the stylesheet alone; one line turns on the full movement. Still for readers who ask for less movement.
- **Pick a motion like a theme.** Water, gel, stream, splash, ink or still: one choice sets how things press, type, load, open and slide.
- **Loading shapes that match.** Wrap the real content in `<SkeletonFor>`, and its shapes stand where the content will.
- **Checked by tests.** Contrast in every theme and accent, keyboard use, target sizes, and accessibility rules (axe).

This package was called **Unlined** before: versions 0.3.2 and 0.4.0 are on npm as [`unlined`](https://www.npmjs.com/package/unlined). To move, install it as below and change the package name in your imports. Class names (`ui-`) and CSS variables (`--ui-`) are the same.

## Install

```bash
npm install @abstrekt/liquid-motion
```

## The package

| | |
|---|---|
| npm | [`@abstrekt/liquid-motion`](https://www.npmjs.com/package/@abstrekt/liquid-motion) |
| Version | 0.5.0, see [what changed](CHANGELOG.md) |
| Needs | Nothing for the CSS. React 19 for the React controls |
| Types | Included |
| Download | About 220 kB, fonts and icons included |
| Licence | MIT |

| Import | What you get |
|---|---|
| `@abstrekt/liquid-motion` | The React controls |
| `@abstrekt/liquid-motion/styles.css` | Colours, font, icons and every control |
| `@abstrekt/liquid-motion/base.css` | Page background, text and box sizes |
| `@abstrekt/liquid-motion/motion` | `startMotion()`, for pages without React |
| `@abstrekt/liquid-motion/tokens.css`, `icons.css`, `fonts.css` | Parts of `styles.css`, one by one |
| `@abstrekt/liquid-motion/tokens.json` | The colours, sizes and text styles as data |

## Your first control

**React** (19 or later):

```tsx
import '@abstrekt/liquid-motion/base.css';   // page background and text. Leave it out if your page has its own
import '@abstrekt/liquid-motion/styles.css'; // colours, font, icons and controls
import { Button, Field, TextBox } from '@abstrekt/liquid-motion';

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
<link rel="stylesheet" href="node_modules/@abstrekt/liquid-motion/dist/base.css" />
<link rel="stylesheet" href="node_modules/@abstrekt/liquid-motion/dist/styles.css" />

<div class="ui-field">
  <label class="ui-label" for="email">Email</label>
  <input class="ui-input" id="email" type="email" />
</div>
<button class="ui-button ui-button-primary">Save changes</button>
```

## Make it yours

![The same page in light and dark: a side menu, a search box, a table with a picked row, and page numbers](docs/images/hero.png)

```html
<html data-theme="dark" data-palette="glass" data-accent="rose" data-moves="gel">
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
| [Movement](docs/movement.md) | The six motions, their settings, icons that play, and how to turn it on |
| [Accessibility and browsers](docs/accessibility.md) | What is tested, what is not, and what is left to you |
| [Contributing](CONTRIBUTING.md) | Run the gallery, the tests and the build |

[examples/plain.html](examples/plain.html) is a whole page without any framework.

## Licence

[MIT](LICENSE). The font, the icons and the dark colours come from other open projects: see [THIRD-PARTY.md](THIRD-PARTY.md).
