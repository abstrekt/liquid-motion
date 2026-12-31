# Theming

## Light and dark

The page follows the computer's setting. To set it yourself:

```html
<html data-theme="dark">
```

`data-theme` also works on a part of a page, such as a dark panel on a light page.

If you build with Vite, set `build.cssTarget` as in [Getting started](getting-started.md#vite-and-react). Without it, the built app gives that part the page's colours: a dark part stays light, or gets white words on pale buttons. The dev server doesn't show this.

## Palettes

A palette changes the whole look: page, cards, text, lines and accent. Each one has a light and a dark side.

```html
<html data-palette="monsoon">
```

| Name | Look |
|---|---|
| `ink-paper` | Cream and vermilion |
| `graphite` | Neutral charcoal and amber |
| `monsoon` | Sage, forest green and marigold |
| `lantern` | Sand, plum and orange |
| `signal` | White and true black, high contrast |
| `cozy` | Soft browns and terracotta |
| `clean` | Near-white, cool greys and teal |
| `clay` | Mid-tone tan with dark text |
| `fog` | Mid-tone blue grey with dark text |
| `dusk` | Mid-tone mauve with light text |
| `pine` | Mid-tone green with light text |
| `porcelain` | Very light, cool white and cobalt |
| `blossom` | Very light, pale pink and berry |
| `midnight` | Very dark navy and sky blue |
| `espresso` | Very dark brown and caramel |
| `onyx` | True black and lime, for OLED screens |
| `slate` | A softer dark: mid grey and pale violet |
| `plum` | Deep plum and pink |
| `lagoon` | Deep petrol and aqua |
| `ember` | Dark rust and orange |
| `cobalt` | Strong dark blue and yellow |
| `glass` | Liquid Glass: see-through panels over a coloured wallpaper, light and dark. See below |

From `clay` to `cobalt`, each has one look only: they look the same whatever `data-theme` says, and keep their own accent.

- Light or dark is still `data-theme`, on the page or on a part of it.
- A palette brings its own accent. Add `data-accent` to use one of the six instead.
- `data-palette` also works on a part of a page. `data-palette="default"` puts that part back to the look without a palette.

### Liquid Glass

```html
<html data-palette="glass">
```

- **What is glass:** menus, popovers, dialogs, side sheets, option lists, toasts, tooltips and the top bar blur what is behind them. Cards and the side menu are see-through without a blur. Fields and buttons are as in the other palettes.
- **The rim** of a panel bends what is behind it, once the panel has settled. This needs `<Motion />` or `startMotion()`, and Chrome or Edge. Other browsers show the blur alone.
- **The wallpaper** lies behind the whole page, and `<body>` turns clear to show it. Set your own with `--ui-wallpaper`, a CSS background: `:root[data-palette=glass] { --ui-wallpaper: url(hills.jpg) center / cover; }`. Text that lies straight on it has only been checked on the colours that come with it.
- **On a part of a page,** add `ui-wallpaper` to the part: `<section class="ui-wallpaper" data-palette="glass">`.
- **It turns solid by itself** when the reader asks the computer for less transparency or more contrast.

### Light and dark together

Give one part the other theme, and set its text colour:

```html
<html data-palette="monsoon" data-theme="light">
  <nav class="ui-side-menu" data-theme="dark" style="color: var(--ui-ink)">…</nav>
```

## Six accents

```html
<html data-accent="rose">
```

![A main button, a quiet button and a picked choice in six accents, in light and dark](images/accents.png)

`electric` (the default), `azure`, `ocean`, `violet`, `rose` and `black`.

## Your own accent, corners and font

Set these after the two CSS files. Leave out what you don't want to change.

```css
:root {
  --ui-radius-control: 8px;   /* buttons, choices, selects, search */
  --ui-radius-field: 8px;     /* boxes you type in, rows */
  --ui-radius-panel: 12px;    /* cards, dialogs, menus */
  --ui-font: "Inter", system-ui, sans-serif;

  /* Light */
  --ui-brand-main: #0f766e;         /* main button */
  --ui-brand-hover: #0d5f59;        /* the same under the pointer, links */
  --ui-brand-pressed: #0a4a45;
  --ui-brand-tint: #ddf3f0;         /* messages, avatars */
  /* Dark */
  --ui-brand-dark: #3cc4b6;
  --ui-brand-dark-text: #5fd3c7;
  --ui-brand-dark-hover: #5fd3c7;
  --ui-brand-dark-pressed: #86dfd6;
  --ui-brand-dark-tint: #1f3338;
}
```

Keep the words readable: white on `main`, `hover` and `pressed`, and near-black (`#11111b`) on `dark`, `dark-hover` and `dark-pressed`, should have a contrast of at least 4.5 to 1. The six built-in accents are tested; your own is not.

## Colours and sizes in your own CSS

```css
.panel {
  padding: var(--ui-space-24);
  border-radius: var(--ui-radius-panel);
  background: var(--ui-raised);
  color: var(--ui-ink);
  font: var(--ui-text-body);
}
```

| Colour | What it is for |
|---|---|
| `--ui-page` | The page |
| `--ui-card` | A card on a raised area |
| `--ui-raised` | A card or side menu on the page |
| `--ui-float` | Dialogs, menus and popovers, with a shadow |
| `--ui-inverse` | Toasts and tooltips |
| `--ui-scrim` | Behind a dialog |
| `--ui-shadow-far` | The soft part of a shadow |
| `--ui-shadow-near` | The sharp part of a shadow |
| `--ui-ink` | Text |
| `--ui-muted` | Second text, hints, placeholders |
| `--ui-on-accent` | Text and icons on the accent |
| `--ui-on-inverse` | Text on a toast or tooltip |
| `--ui-accent-text` | Links and quiet buttons |
| `--ui-inverse-accent` | An action in a toast |
| `--ui-control` | A control at rest |
| `--ui-control-hover` | A control under the pointer |
| `--ui-control-pressed` | A control while it is pressed |
| `--ui-accent-fill` | The main button, anything switched on |
| `--ui-accent-hover` | The same, under the pointer |
| `--ui-accent-pressed` | The same, while it is pressed |
| `--ui-accent-tint` | The background of a message or chip |
| `--ui-focus`, `--ui-on-focus` | The fill of the control that has the keyboard, and the words on it |
| `--ui-accent-soft` | A picked choice |
| `--ui-accent-soft-hover` | A picked choice under the pointer |
| `--ui-accent-soft-pressed` | A picked choice while it is pressed |
| `--ui-line` | A quiet fill for your own shapes; no control draws a line with it |
| `--ui-line-strong` | A stronger quiet fill, a scroll bar |
| `--ui-line-control` | An empty checkbox, radio or switch |
| `--ui-green` | Good, in words or an icon |
| `--ui-green-tint` | Its background |
| `--ui-yellow` | Careful, in words or an icon |
| `--ui-yellow-tint` | Its background |
| `--ui-red` | Wrong or deleting, in words or an icon |
| `--ui-red-tint` | Its background, and a delete button at rest |
| `--ui-red-hover` | A delete button under the pointer |
| `--ui-red-pressed` | A delete button while it is pressed |
| `--ui-purple` | A fifth tone, for a label |
| `--ui-purple-tint` | Its background |
| `--ui-chart-1` | First series |
| `--ui-chart-2` | Second series |
| `--ui-chart-3` | Third series |
| `--ui-chart-4` | Fourth series |
| `--ui-chart-5` | Fifth series |
| `--ui-chart-6` | Sixth series |
| `--ui-chart-7` | Seventh series |
| `--ui-chart-8` | Eighth series |

| Size | Pixels |
|---|---|
| `--ui-radius-control` | 99 |
| `--ui-radius-field` | 12 |
| `--ui-radius-panel` | 20 |
| `--ui-radius-check` | 6 |
| `--ui-space-2` | 2 |
| `--ui-space-4` | 4 |
| `--ui-space-6` | 6 |
| `--ui-space-8` | 8 |
| `--ui-space-10` | 10 |
| `--ui-space-12` | 12 |
| `--ui-space-16` | 16 |
| `--ui-space-20` | 20 |
| `--ui-space-24` | 24 |
| `--ui-space-32` | 32 |
| `--ui-space-40` | 40 |
| `--ui-space-48` | 48 |
| `--ui-height-small` | 32 |
| `--ui-height-choice` | 36 |
| `--ui-height-control` | 40 |
| `--ui-height-field` | 44 |

Text styles are classes too: `ui-text-display`, `ui-text-title`, `ui-text-heading-1`, `ui-text-heading-2`, `ui-text-lead`, `ui-text-lead-strong`, `ui-text-body`, `ui-text-body-strong`, `ui-text-meta`, `ui-text-meta-strong`, `ui-text-small`, `ui-text-small-strong`, `ui-text-caption`, `ui-text-code`.

The values are also in `@abstrekt/liquid-motion/tokens.json`, for tools that read them.
