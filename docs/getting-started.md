# Getting started

```bash
npm install --allow-git=root git+https://github.com/abstrekt/unlined.git
```

The new name, `@abstrekt/liquid-motion`, is not on npm yet, so this takes it from GitHub.

Load the CSS once, where your app starts. There are two files:

| File | What it does | Leave it out when |
|---|---|---|
| `base.css` | Page background, text colour, font and box sizes for the whole page | your page has its own page styles |
| `styles.css` | Colours, the Geist font, icons and every control | never |

`tokens.css`, `icons.css` and `fonts.css` are the parts of `styles.css`, for when you want only one of them.

## Vite and React

```tsx
// src/main.tsx
import '@abstrekt/liquid-motion/base.css';
import '@abstrekt/liquid-motion/styles.css';
```

A new Vite project has styles of its own in `src/index.css`. Empty that file: it centres the whole page.

Vite rewrites `light-dark()` for older browsers. A theme on only a part of the page then gets the wrong words on its buttons. Keep the CSS as it is:

```ts
// vite.config.ts
export default defineConfig({ build: { cssTarget: ['chrome123', 'firefox120', 'safari17.5'] } });
```

## Next.js

```tsx
// app/layout.tsx
import '@abstrekt/liquid-motion/base.css';
import '@abstrekt/liquid-motion/styles.css';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
```

Controls can be used in server components. A page that passes a function to one, such as `onClick` or `onValue`, needs `'use client'` at its top, as always in Next.js.

## Vue and other frameworks

Import the same two CSS files, and use the class names:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import '@abstrekt/liquid-motion/base.css'
import '@abstrekt/liquid-motion/styles.css'
const plan = ref('team')
</script>

<template>
  <div class="ui-choices" role="radiogroup" aria-label="Plan">
    <label class="ui-choice"><input v-model="plan" type="radio" value="one" />One person</label>
    <label class="ui-choice"><input v-model="plan" type="radio" value="team" />Team</label>
  </div>
</template>
```

React is not installed along with the package, so nothing extra comes in.

## Plain HTML

Link the two files. [examples/plain.html](../examples/plain.html) shows a form, a table and a dialog without a line of script.

## Beside Tailwind, Bootstrap or your own CSS

Every class starts with `ui-` and every variable with `--ui-`, so names don't clash. The controls keep their size, spacing and colours whether your page's reset loads before or after. That was checked with Tailwind 3 and 4, Bootstrap 5 and modern-normalize.

**Order matters for your own changes.** Load `styles.css` first and your CSS after it. Then a single class of yours, such as `.wide-on-phone`, wins over the package. The other way round, the package wins. If you use `@layer`, put the package in a layer below yours:

```css
@layer package, app;
@import '@abstrekt/liquid-motion/styles.css' layer(package);
```

Then put all your own CSS in layers too. A rule outside every layer, even a plain `button { … }`, wins over the whole package.

To change one control, add your own class:

```tsx
<Button className="wide-on-phone">Save</Button>
```

## With a router

Put the class on the router's own link:

```tsx
<NavLink to="/people" className="ui-side-item">People</NavLink>
```

Links that are the open page need `aria-current="page"`. React Router's `NavLink` sets it by itself.
