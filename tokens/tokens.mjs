// The one source of every value. The CSS is built from it.
// Colours are '#rrggbb', or '#rrggbb/9' for 9% strength. '{name}' points at one of the accent's own colours.

/** The first accent is the default. In CSS these are --ui-brand-main and so on: the nine colours a project can also set itself. */
export const accents = {
  electric: { main: '#2457ff', hover: '#1a45db', pressed: '#1436ad', tint: '#e3eaff', dark: '#5f8bff', 'dark-text': '#779cff', 'dark-tint': '#262b47', 'dark-hover': '#779cff', 'dark-pressed': '#94b1ff' },
  azure: { main: '#0b6be6', hover: '#0957bd', pressed: '#074493', tint: '#e0eeff', dark: '#4f9dff', 'dark-text': '#69acff', 'dark-tint': '#242d47', 'dark-hover': '#69acff', 'dark-pressed': '#8bbfff' },
  ocean: { main: '#0a6a9c', hover: '#08557d', pressed: '#064160', tint: '#ddf0f8', dark: '#45b0e6', 'dark-text': '#61bcea', 'dark-tint': '#233044', 'dark-hover': '#61bcea', 'dark-pressed': '#85cbef' },
  violet: { main: '#6b3fe0', hover: '#5730bd', pressed: '#432495', tint: '#ece6fc', dark: '#a288ff', 'dark-text': '#b09aff', 'dark-tint': '#2e2b47', 'dark-hover': '#b09aff', 'dark-pressed': '#c2b1ff' },
  rose: { main: '#c2185b', hover: '#a0134b', pressed: '#7e0e3a', tint: '#fce4ed', dark: '#f2699c', 'dark-text': '#f480ab', 'dark-tint': '#37273b', 'dark-hover': '#f480ab', 'dark-pressed': '#f79cbe' },
  // White on dark can't get lighter, so it goes to grey instead.
  black: { main: '#0a0a0c', hover: '#2a2b31', pressed: '#44464f', tint: '#e6e7eb', dark: '#ffffff', 'dark-text': '#ffffff', 'dark-tint': '#393947', 'dark-hover': '#dcdde3', 'dark-pressed': '#c3c5ce' },
};
/** Worked out from the accent: [which colour, how strong]. The dark pressed one gets weaker, because a stronger one would leave the text too faint. */
/** The tint where the keyboard is: how much of it is black (white in dark). The rest is the accent. */
export const focusMix = .55;
export const accentSoft = {
  soft: ['main', 18], 'soft-hover': ['main', 24], 'soft-pressed': ['main', 30],
  'dark-soft': ['dark', 20], 'dark-soft-hover': ['dark', 25], 'dark-soft-pressed': ['dark', 15],
};

/** name: [light, dark, what it is for] */
export const colors = {
  page: ['#ffffff', '#1e1e2e', 'The page'],
  card: ['#ffffff', '#181825', 'A card on a raised area'],
  raised: ['#f1f4fb', '#252536', 'A card or side menu on the page'],
  float: ['#ffffff', '#252536', 'Dialogs, menus and popovers, with a shadow'],
  inverse: ['#0e1526', '#cdd6f4', 'Toasts and tooltips'],
  scrim: ['#000000/40', '#000000/60', 'Behind a dialog'],

  'shadow-far': ['#0e1526/16', '#000000/45', 'The soft part of a shadow'],
  'shadow-near': ['#0e1526/8', '#000000/30', 'The sharp part of a shadow'],

  ink: ['#0e1526', '#cdd6f4', 'Text'],
  muted: ['#56607a', '#a6adc8', 'Second text, hints, placeholders'],
  'on-accent': ['#ffffff', '#11111b', 'Text and icons on the accent'],
  focus: ['{focus}', '{dark-focus}', 'The control that has the keyboard'],
  'on-focus': ['#ffffff', '#11111b', 'Text and icons on that control'],
  'on-inverse': ['#ffffff', '#11111b', 'Text on a toast or tooltip'],
  'accent-text': ['{hover}', '{dark-text}', 'Links and quiet buttons'],
  'inverse-accent': ['{dark-text}', '{hover}', 'An action in a toast'],

  control: ['#3b4a75/9', '#cdd6f4/8', 'A control at rest'],
  'control-hover': ['#3b4a75/15', '#cdd6f4/13', 'A control under the pointer'],
  'control-pressed': ['#3b4a75/21', '#cdd6f4/18', 'A control while it is pressed'],

  'accent-fill': ['{main}', '{dark}', 'The main button, anything switched on'],
  'accent-hover': ['{hover}', '{dark-hover}', 'The same, under the pointer'],
  'accent-pressed': ['{pressed}', '{dark-pressed}', 'The same, while it is pressed'],
  'accent-tint': ['{tint}', '{dark-tint}', 'The background of a message or chip'],
  'accent-soft': ['{soft}', '{dark-soft}', 'A picked choice'],
  'accent-soft-hover': ['{soft-hover}', '{dark-soft-hover}', 'A picked choice under the pointer'],
  'accent-soft-pressed': ['{soft-pressed}', '{dark-soft-pressed}', 'A picked choice while it is pressed'],

  line: ['#e3e7f0', '#313244', 'A quiet fill for your own shapes'],
  'line-strong': ['#c3c9d2', '#45475a', 'A stronger quiet fill, a scroll bar'],
  'line-control': ['#7b86a0', '#9399b2', 'An empty checkbox, radio or switch'],

  green: ['#166534', '#a6e3a1', 'Good, in words or an icon'],
  'green-tint': ['#ecf8f1', '#293034', 'Its background'],
  yellow: ['#92400e', '#f9e2af', 'Careful, in words or an icon'],
  'yellow-tint': ['#fef5e7', '#333036', 'Its background'],
  red: ['#b91c1c', '#f38ba8', 'Wrong or deleting, in words or an icon'],
  'red-tint': ['#fbf1f1', '#35283a', 'Its background, and a delete button at rest'],
  'red-hover': ['#f6dfdf', '#453145', 'A delete button under the pointer'],
  'red-pressed': ['#f1d3d3', '#4d364b', 'A delete button while it is pressed'],
  purple: ['#7c3aed', '#cba6f7', 'A fifth tone, for a label'],
  'purple-tint': ['#f5effe', '#2e2a45', 'Its background'],

  'chart-1': ['#257de0', '#338ced', 'First series'],
  'chart-2': ['#f47230', '#e76624', 'Second series'],
  'chart-3': ['#00b894', '#00a888', 'Third series'],
  'chart-4': ['#f2a600', '#d28e05', 'Fourth series'],
  'chart-5': ['#ee7fac', '#e24d8b', 'Fifth series'],
  'chart-6': ['#008a17', '#0aac23', 'Sixth series'],
  'chart-7': ['#6a4ce2', '#9887ef', 'Seventh series'],
  'chart-8': ['#ec4647', '#eb6263', 'Eighth series'],
};

/** Numbers are pixels. */
export const sizes = {
  'radius-control': [99, 'Buttons, choices, selects, search'],
  'radius-field': [12, 'Boxes you type in, rows, small panels'],
  'radius-panel': [20, 'Cards, dialogs, menus'],
  'radius-check': [6, 'Checkbox'],
  'space-2': [2], 'space-4': [4], 'space-6': [6], 'space-8': [8], 'space-10': [10], 'space-12': [12], 'space-16': [16], 'space-20': [20], 'space-24': [24], 'space-32': [32], 'space-40': [40], 'space-48': [48],
  'height-small': [32, 'A small button, a page number'],
  'height-choice': [36, 'A choice'],
  'height-control': [40, 'Buttons and selects'],
  'height-field': [44, 'Boxes you type in'],
};

/** name: a list of [x, y, blur, colour] */
export const shadows = { float: [[0, 12, 32, 'shadow-far'], [0, 2, 6, 'shadow-near']] };
export const layers = { sticky: 10, menu: 20, dialog: 30, toast: 40 };
export const movement = { 'duration-fast': '120ms', 'duration-slow': '240ms', ease: 'cubic-bezier(.2, 0, 0, 1)',
  // Liquid: a short press, then a spring that runs a little past its place and settles.
  'duration-press': '90ms', 'duration-liquid': '520ms', 'duration-lead': '260ms', 'ease-lead': 'cubic-bezier(.4, 0, .2, 1)', 'duration-far': '420ms', 'ease-far': 'cubic-bezier(.3, .6, .1, 1)', 'ease-liquid': 'linear(0, .12 3%, .39 8%, .72 15%, .95 22%, 1.07 29%, 1.11 36%, 1.08 44%, 1.02 53%, .985 62%, .98 70%, .995 82%, 1.004 90%, 1)' };

export const fonts = {
  font: ['Geist', 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'],
  'font-code': ['Geist Mono', 'ui-monospace, "SF Mono", Menlo, monospace'],
};
/** name: [shown name, weight, size, line height, letter spacing in %, font] */
export const text = {
  display: ['Display', 500, 56, 73, -3, 'font'],
  title: ['Title', 500, 40, 48, 0, 'font'],
  'heading-1': ['Heading 1', 500, 24, 32, 0, 'font'],
  'heading-2': ['Heading 2', 600, 18, 26, 0, 'font'],
  lead: ['Lead', 400, 16, 24, 0, 'font'],
  'lead-strong': ['Lead strong', 600, 16, 24, 0, 'font'],
  body: ['Body', 400, 15, 24, 0, 'font'],
  'body-strong': ['Body strong', 600, 15, 24, 0, 'font'],
  meta: ['Meta', 400, 14, 20, 0, 'font'],
  'meta-strong': ['Meta strong', 600, 14, 20, 0, 'font'],
  small: ['Small', 400, 13, 20, 0, 'font'],
  'small-strong': ['Small strong', 600, 13, 20, 0, 'font'],
  caption: ['Caption', 500, 12, 16, 0, 'font'],
  code: ['Code', 400, 13, 20, 0, 'font-code'],
};

/**
 * Every pair of text and background the controls use, for the contrast check: [text, backgrounds, least contrast].
 * A see-through background is checked over every surface. Text on `control-pressed` is always `ink`: `muted` and
 * `accent-text` are too faint there.
 */
export const surfaces = ['page', 'card', 'raised', 'float'];
export const pairs = [
  ['ink', ['page', 'card', 'raised', 'float', 'control', 'control-hover', 'control-pressed', 'accent-soft', 'accent-soft-hover', 'accent-soft-pressed', 'accent-tint', 'red-tint', 'green-tint', 'yellow-tint', 'purple-tint'], 4.5],
  ['muted', ['page', 'card', 'raised', 'float', 'control', 'control-hover', 'accent-tint', 'red-tint', 'green-tint', 'yellow-tint', 'purple-tint'], 4.5],
  ['accent-text', ['page', 'card', 'raised', 'float', 'control', 'accent-tint'], 4.5],
  // A picked part of a segmented choice lies on the track, which is `control`.
  ['ink', ['control+accent-soft'], 4.5],
  // A grey chip or count in a row or menu under the pointer. In a picked one it lies on the solid page colour: see 40-showing.css.
  ['ink', ['control+control', 'control-hover+control', 'control+control-hover', 'control-hover+control-hover'], 4.5],
  ['on-accent', ['accent-fill', 'accent-hover', 'accent-pressed'], 4.5],
  ['on-inverse', ['inverse'], 4.5],
  ['on-focus', ['focus'], 4.5],
  ['inverse-accent', ['inverse'], 4.5],
  ['green', ['page', 'card', 'raised', 'float', 'green-tint'], 4.5],
  ['yellow', ['page', 'card', 'raised', 'float', 'yellow-tint'], 4.5],
  ['red', ['page', 'card', 'raised', 'float', 'red-tint', 'red-hover', 'red-pressed'], 4.5],
  ['purple', ['page', 'card', 'raised', 'float', 'purple-tint'], 4.5],
  // Not text: an empty checkbox, the tick on a picked choice, a switch that is on.
  ['line-control', ['page', 'card', 'raised', 'float'], 3],
  ['accent-text', ['control+accent-soft', 'accent-soft', 'accent-soft-hover', 'accent-soft-pressed'], 3],
  ['accent-fill', ['page', 'card', 'raised', 'float'], 3],
  // Where the keyboard is shows against whatever the control lies on, and on a filled button too.
  ['focus', ['page', 'card', 'raised', 'float'], 3],
  ['focus', ['accent-fill'], 1.5],
];
