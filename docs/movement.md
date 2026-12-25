# Movement

Movement is off until you turn it on, and never plays for a reader who asked the computer for less.

**React:** put this once in your app.

```tsx
import { Motion } from 'unlined';

<Motion />
```

**Without React:**

```js
import { startMotion } from 'unlined/motion';

startMotion();
```

`startMotion()` gives back a function that turns it off again.

## What then moves

| What | When |
|---|---|
| Icons | Each of the 61 has a movement of its own. It plays once when the pointer or the keyboard reaches the control the icon is in. Ticks and warnings also play when they appear, and when another icon turns into one. An icon the package does not draw moves too: give `<Icon svg>` its drawing, or put `data-icon="name"` on your own `<svg>` |
| Your own icons | `ownMoves` has moves for common extra names; add yours there. Any other name beats as a whole |
| Markers | The line under a tab, and the pill behind the open page of a slim side menu, slide to the new place |
| Panels | Menus, dropdowns, popovers and dialogs grow open a little |

The control itself never moves or changes size, so nothing slips away from under the pointer. An icon's movement lasts less than three quarters of a second and ends at its resting shape.

In plain HTML an icon made with a CSS class has no separate lines, so it moves as a whole.

## Pieces to use yourself

```tsx
<List className="ui-arrive">…</List>       // the first ten rows rise one after another
<CountUp>1,204</CountUp>                   // counts up once; a screen reader gets the final number
```

These two work without `<Motion />`.

Rows that glide to their new places, for example after sorting:

```tsx
const list = useRef<HTMLUListElement>(null);
useGlide(list, order);

<ul ref={list}>{rows.map((r) => <li key={r.id} data-glide={r.id}>{r.name}</li>)}</ul>
```
