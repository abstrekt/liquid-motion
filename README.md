<p align="center">
  <img src="docs/brand/social.png" width="720" alt="Liquid Motion, a borderless liquid design system" />
</p>

<h3 align="center">“Apple gave you Liquid Glass.<br />I give you Liquid Motion.”</h3>

<p align="center">
  <a href="https://www.npmjs.com/package/@abstrekt/liquid-motion"><img src="https://img.shields.io/npm/v/@abstrekt/liquid-motion?color=5b46c9&label=npm" alt="npm version" /></a>
  <a href="docs/controls.md"><img src="https://img.shields.io/badge/works_with-any_framework-5b46c9" alt="Works with any framework" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-5b46c9" alt="MIT licence" /></a>
</p>

<p align="center">
  <a href="https://abstrekt.github.io/liquid-motion/"><b>Try every control</b></a>
  &nbsp;·&nbsp;
  <a href="https://abstrekt.github.io/liquid-motion/home/"><b>Play with the sample app</b></a>
  &nbsp;·&nbsp;
  <a href="#quick-start"><b>Quick start</b></a>
</p>

Controls have a soft background instead of an outline, and move like drops of liquid. You get 49 of them as plain CSS classes, for any framework, with ready-made React components if you want them.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/abstrekt/liquid-motion/main/docs/images/motions.png" />
    <img src="docs/images/motions.gif" width="900" alt="Five controls in motion: a button splashes, a text box bulges as you type, a menu marker pours to the next page, a button ripples like water, and checkboxes wobble as they fill" />
  </picture>
</p>

<table>
  <tr>
    <td width="50%" valign="top"><b>💧 Moves like liquid</b><br />Knobs stretch, markers pour across, chips take a drop. Readers who ask for less movement get none.</td>
    <td width="50%" valign="top"><b>🎚️ Pick a motion like a theme</b><br />Water, Gel, Stream, Splash, Ink or Still. One choice sets how things press, type, load, open and slide.</td>
  </tr>
  <tr>
    <td valign="top"><b>🎨 22 themes, 6 accents</b><br />Light and dark, Liquid Glass included. Corners and font are CSS variables.</td>
    <td valign="top"><b>💀 Loading shapes that match</b><br />Wrap your content in <code>&lt;SkeletonFor&gt;</code> and the shapes stand where it will.</td>
  </tr>
  <tr>
    <td valign="top"><b>🧩 Any framework</b><br />One CSS file and no build step: plain HTML, Vue, React, anything. <code>startMotion()</code> adds the full movement.</td>
    <td valign="top"><b>✅ Checked by tests</b><br />Contrast in every theme and accent, keyboard use, target sizes and axe rules.</td>
  </tr>
</table>

<p align="center">
  <a href="https://abstrekt.github.io/liquid-motion/home/">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/abstrekt/liquid-motion/main/docs/images/home.png" />
      <img src="docs/images/home.gif" width="900" alt="The sample app, a home in four rooms: the sun is dragged down to night, the lamps go off, and Good night closes the windows and empties the bath" />
    </picture>
  </a>
  <br /><b><a href="https://abstrekt.github.io/liquid-motion/home/">Open it and drag the sun</a></b>, with the sound on.
</p>

## Quick start

```bash
npm install @abstrekt/liquid-motion
```

**HTML and CSS**, in any framework:

```html
<link rel="stylesheet" href="node_modules/@abstrekt/liquid-motion/dist/base.css" />
<link rel="stylesheet" href="node_modules/@abstrekt/liquid-motion/dist/styles.css" />

<div class="ui-field">
  <label class="ui-label" for="email">Email</label>
  <input class="ui-input" id="email" type="email" />
</div>
<button class="ui-button ui-button-primary">Save changes</button>
```

To add the full movement:

```js
import { startMotion } from '@abstrekt/liquid-motion/motion';

startMotion();
```

**With React** (19 or later), ready-made components:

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

[examples/plain.html](examples/plain.html) is a whole page without any framework.

## Make it yours

One line on the page sets the theme, accent and motion:

```html
<html data-theme="dark" data-palette="glass" data-accent="rose" data-moves="gel">
```

Two variables set corners and font:

```css
:root {
  --ui-radius-control: 8px;
  --ui-font: "Inter", system-ui, sans-serif;
}
```

![One page in four themes, side by side: Liquid Glass, Pine, Lantern and Midnight, with a side menu, a search box, a table with a picked row, and page numbers](docs/images/hero.png)

<details>
<summary><b>Everything you can import</b></summary>

| Import | What you get |
|---|---|
| `@abstrekt/liquid-motion` | The React controls |
| `@abstrekt/liquid-motion/styles.css` | Colours, font, icons and every control |
| `@abstrekt/liquid-motion/base.css` | Page background, text and box sizes |
| `@abstrekt/liquid-motion/motion` | `startMotion()`, for pages without React |
| `@abstrekt/liquid-motion/voice` | The microphone, dictation and a spoken conversation, for pages with or without React |
| `@abstrekt/liquid-motion/voice-recorder.js` | The file the microphone needs, to serve from your own address |
| `@abstrekt/liquid-motion/tokens.css`, `icons.css`, `fonts.css` | Parts of `styles.css`, one by one |
| `@abstrekt/liquid-motion/tokens.json` | The colours, sizes and text styles as data |

</details>

## Docs

| Page | What is in it |
|---|---|
| [Getting started](docs/getting-started.md) | Vite, Next.js, Vue, plain HTML, and use beside Tailwind or Bootstrap |
| [Controls](docs/controls.md) | Every control, in React and in HTML |
| [Theming](docs/theming.md) | Light and dark, accents, your own colours, corners and font |
| [Movement](docs/movement.md) | The six motions, their settings, icons that play, and how to turn it on |
| [Accessibility and browsers](docs/accessibility.md) | What is tested, what is not, and what is left to you |
| [Changelog](CHANGELOG.md) | What changed, including the rename from `unlined` |
| [Contributing](CONTRIBUTING.md) | Run the gallery, the tests and the build |

## Licence

[MIT](LICENSE). The font, the icons and the dark colours come from other open projects: see [THIRD-PARTY.md](THIRD-PARTY.md).
