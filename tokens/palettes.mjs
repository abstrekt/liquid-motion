// Whole looks on top of the default: the page, cards, text, lines and accent, each in light and dark.
// Picked with data-palette; light or dark stays with data-theme. Add an entry here and the CSS, the try-out
// page, the gallery and the tests all pick it up. A colour left out stays as in tokens.mjs.
// `colors` are [light, dark]. `accent` is the palette's own accent, in the same nine colours as `accents`.
// `only` marks a look with one set of colours: a mid tone that is neither light nor dark, or a very light or very
// dark one. It keeps its own accent (the others are too faint on a mid page) and does not follow data-theme.
// `glass` and `wallpaper` make its surfaces see-through: see the glass entry at the end and src/css/65-glass.css.
// `soft` is the colour a picked choice is tinted with, where the accent itself would turn grey on the page (yellow on blue).
// `inkContrast` asks more of the ink and muted text than the usual 4.5.

const accent = (main, hover, pressed, tint, dark, darkText, darkTint, darkPressed) =>
  ({ main, hover, pressed, tint, dark, 'dark-text': darkText, 'dark-tint': darkTint, 'dark-hover': darkText, 'dark-pressed': darkPressed });

const one = (name, only, own, colors) => ({ name, only, accent: own, colors: Object.fromEntries(Object.entries(colors).map(([k, v]) => [k, [v, v]])) });
// The order of a mid look's colours, so each one below is a list to compare side by side.
const ORDER = ['page', 'card', 'raised', 'float', 'inverse', 'on-inverse', 'shadow-far', 'shadow-near', 'ink', 'muted', 'control', 'control-hover', 'control-pressed', 'line', 'line-strong', 'line-control',
  'green', 'green-tint', 'yellow', 'yellow-tint', 'red', 'red-tint', 'red-hover', 'red-pressed', 'purple', 'purple-tint'];
const named = (values) => Object.fromEntries(ORDER.map((name, i) => [name, values[i]]));

export const palettes = {
  'ink-paper': {
    name: 'Ink & Paper',
    accent: accent('#ab3620', '#932d1a', '#762313', '#f0c9bb', '#ee8469', '#f29a83', '#4a2a24', '#f6b1a0'),
    colors: {
      page: ['#f6f0e1', '#1d1a16'], card: ['#fbf7ec', '#171511'], raised: ['#ede4d0', '#27231d'], float: ['#fbf7ec', '#29241e'],
      inverse: ['#1f1b16', '#ede5d3'], 'on-inverse': ['#f6f0e1', '#1d1a16'],
      'shadow-far': ['#3a2c14/16', '#000000/45'], 'shadow-near': ['#3a2c14/8', '#000000/30'],
      ink: ['#1f1b16', '#ede5d3'], muted: ['#564d3e', '#bdb29c'],
      control: ['#6b5532/10', '#e8d9b8/9'], 'control-hover': ['#6b5532/16', '#e8d9b8/14'], 'control-pressed': ['#6b5532/22', '#e8d9b8/19'],
      line: ['#e0d5bd', '#38322a'], 'line-strong': ['#c6b79a', '#4d453a'], 'line-control': ['#80735a', '#958a74'],
      green: ['#2c5431', '#b5d39f'], 'green-tint': ['#c4d9b6', '#2e3b27'],
      yellow: ['#684208', '#ecc870'], 'yellow-tint': ['#efd695', '#45371a'],
      red: ['#8a2119', '#f2a092'], 'red-tint': ['#efc7bd', '#48271f'], 'red-hover': ['#e9b9ad', '#532d24'], 'red-pressed': ['#e5b0a2', '#5c3329'],
      purple: ['#523774', '#c9b4e6'], 'purple-tint': ['#d9cbe6', '#372c48'],
    },
  },
  graphite: {
    name: 'Graphite',
    accent: accent('#9d6900', '#724700', '#5b3900', '#f2d9a0', '#f0b44c', '#f4c270', '#453619', '#f7d196'),
    colors: {
      page: ['#f4f4f3', '#212224'], card: ['#fbfbfa', '#1a1b1d'], raised: ['#e9e9e7', '#27282b'], float: ['#fbfbfa', '#28292c'],
      inverse: ['#27282b', '#e6e6e4'], 'on-inverse': ['#f4f4f3', '#1a1b1d'],
      'shadow-far': ['#18191b/16', '#000000/45'], 'shadow-near': ['#18191b/8', '#000000/30'],
      ink: ['#222325', '#e6e6e4'], muted: ['#4e5055', '#b4b5b2'],
      control: ['#3a3c42/9', '#e6e6e4/7'], 'control-hover': ['#3a3c42/15', '#e6e6e4/11'], 'control-pressed': ['#3a3c42/21', '#e6e6e4/18'],
      line: ['#e0e0dd', '#37383c'], 'line-strong': ['#c2c3c0', '#4b4d52'], 'line-control': ['#777a80', '#94969b'],
      green: ['#27563a', '#a9d3ae'], 'green-tint': ['#c3dbc8', '#283a2e'],
      yellow: ['#684208', '#ebcb7a'], 'yellow-tint': ['#eed99c', '#43381b'],
      red: ['#8c2222', '#f0a49c'], 'red-tint': ['#efc9c5', '#452829'], 'red-hover': ['#e9bcb7', '#502e2f'], 'red-pressed': ['#e5b3ae', '#593334'],
      purple: ['#4d3a80', '#c3b6ea'], 'purple-tint': ['#d5cdea', '#332f49'],
    },
  },
  monsoon: {
    name: 'Monsoon',
    accent: accent('#a06600', '#6d4600', '#573800', '#f5d488', '#f0b232', '#f5c157', '#453813', '#f8d284'),
    colors: {
      page: ['#eaf0e4', '#14221a'], card: ['#f5f8f1', '#101c15'], raised: ['#dde7d4', '#192920'], float: ['#f5f8f1', '#1c2c21'],
      inverse: ['#163826', '#dfe9da'], 'on-inverse': ['#f5f8f1', '#101c15'],
      'shadow-far': ['#14301f/16', '#000000/45'], 'shadow-near': ['#14301f/8', '#000000/30'],
      ink: ['#17301f', '#dfe9da'], muted: ['#3d5443', '#a9bda9'],
      control: ['#23523a/10', '#c8e6c4/8'], 'control-hover': ['#23523a/16', '#c8e6c4/12'], 'control-pressed': ['#23523a/22', '#c8e6c4/19'],
      line: ['#cfdcc5', '#2a3f31'], 'line-strong': ['#a9bfa0', '#3d5744'], 'line-control': ['#5b755e', '#86a28a'],
      green: ['#1d5232', '#a5d8a0'], 'green-tint': ['#b7d6ac', '#244030'],
      yellow: ['#654000', '#f2c65c'], 'yellow-tint': ['#f2d27c', '#43391a'],
      red: ['#892420', '#f2a495'], 'red-tint': ['#eec6b8', '#452a22'], 'red-hover': ['#e8b9aa', '#503027'], 'red-pressed': ['#e4b0a0', '#59362c'],
      purple: ['#4d3d70', '#c6b9e4'], 'purple-tint': ['#d4cbe2', '#2f3044'],
    },
  },
  lantern: {
    name: 'Lantern',
    accent: accent('#b9500f', '#87380a', '#6c2c07', '#f6cba4', '#f59a56', '#f8ac72', '#4c2f1e', '#fac096'),
    colors: {
      page: ['#f3e9da', '#241828'], card: ['#faf3e8', '#1d1321'], raised: ['#ede1cd', '#2e1f33'], float: ['#faf3e8', '#302136'],
      inverse: ['#43213f', '#f0e4d6'], 'on-inverse': ['#faf3e8', '#1d1321'],
      'shadow-far': ['#3a1f3d/16', '#000000/45'], 'shadow-near': ['#3a1f3d/8', '#000000/30'],
      ink: ['#361c39', '#f0e4d6'], muted: ['#5a4159', '#c6b3c0'],
      control: ['#5b2a5e/9', '#f0d9f0/9'], 'control-hover': ['#5b2a5e/15', '#f0d9f0/14'], 'control-pressed': ['#5b2a5e/21', '#f0d9f0/19'],
      line: ['#ddcbb3', '#432f4a'], 'line-strong': ['#c2ab92', '#5a4263'], 'line-control': ['#80677c', '#a38ca6'],
      green: ['#31542e', '#b4d3a0'], 'green-tint': ['#c5d8b0', '#323a30'],
      yellow: ['#683f06', '#efc773'], 'yellow-tint': ['#efd391', '#4a3724'],
      red: ['#8b1f2a', '#f5a0a2'], 'red-tint': ['#efc3bd', '#4d2632'], 'red-hover': ['#e9b6b0', '#572b38'], 'red-pressed': ['#e5ada6', '#60303e'],
      purple: ['#5d2f70', '#d6b3e8'], 'purple-tint': ['#dcc5e0', '#43294f'],
    },
  },
  signal: {
    name: 'Signal',
    inkContrast: 7,
    accent: accent('#000000', '#262626', '#404040', '#e4e4e4', '#ffffff', '#ffffff', '#303030', '#c4c4c4'),
    colors: {
      page: ['#ffffff', '#000000'], card: ['#ffffff', '#000000'], raised: ['#f0f0f0', '#141414'], float: ['#ffffff', '#1a1a1a'],
      inverse: ['#000000', '#ffffff'], 'on-inverse': ['#ffffff', '#000000'],
      'shadow-far': ['#000000/22', '#000000/60'], 'shadow-near': ['#000000/14', '#000000/45'],
      ink: ['#000000', '#ffffff'], muted: ['#2e2e2e', '#d4d4d4'],
      control: ['#000000/8', '#ffffff/9'], 'control-hover': ['#000000/14', '#ffffff/14'], 'control-pressed': ['#000000/20', '#ffffff/19'],
      line: ['#b8b8b8', '#4d4d4d'], 'line-strong': ['#6e6e6e', '#737373'], 'line-control': ['#1a1a1a', '#bfbfbf'],
      green: ['#0b3d1c', '#9fdfae'], 'green-tint': ['#bfe0c5', '#10351d'],
      yellow: ['#462c00', '#f5d170'], 'yellow-tint': ['#f7d879', '#3a2c00'],
      red: ['#6e0a0a', '#ffaaa2'], 'red-tint': ['#f3c4c0', '#45100e'], 'red-hover': ['#edb5b0', '#521512'], 'red-pressed': ['#e9aba5', '#5c1a16'],
      purple: ['#34146b', '#cdb8ff'], 'purple-tint': ['#d9cbf2', '#281a4d'],
    },
  },
  cozy: {
    name: 'Cozy',
    accent: accent('#9a4f3a', '#84422f', '#6b3426', '#e8c6b6', '#dd9a7e', '#e7ab92', '#4d3128', '#eebca8'),
    colors: {
      page: ['#eee3d8', '#2b211c'], card: ['#f5ece3', '#241b17'], raised: ['#ece0d4', '#312620'], float: ['#f5ece3', '#31261f'],
      inverse: ['#43302a', '#eaddd0'], 'on-inverse': ['#f5ece3', '#241b17'],
      'shadow-far': ['#43302a/14', '#000000/40'], 'shadow-near': ['#43302a/8', '#000000/26'],
      ink: ['#3d2c23', '#eaddd0'], muted: ['#5d4a3f', '#c2afa0'],
      control: ['#7a4f36/10', '#f0d8c4/8'], 'control-hover': ['#7a4f36/15', '#f0d8c4/12'], 'control-pressed': ['#7a4f36/21', '#f0d8c4/17'],
      line: ['#dccbbb', '#43352d'], 'line-strong': ['#c0a996', '#5a473c'], 'line-control': ['#80695a', '#a18b7b'],
      green: ['#3f4f2b', '#bfcb9c'], 'green-tint': ['#cfd2b0', '#3a3b28'],
      yellow: ['#65420f', '#e6c083'], 'yellow-tint': ['#e9cf9f', '#4a3822'],
      red: ['#802820', '#eea595'], 'red-tint': ['#e8c3b8', '#4d2c25'], 'red-hover': ['#e2b6a9', '#57332b'], 'red-pressed': ['#e0b2a5', '#603a31'],
      purple: ['#5a3d5c', '#d0b5d0'], 'purple-tint': ['#d9c6d5', '#41303f'],
    },
  },
  clean: {
    name: 'Clean',
    accent: accent('#0f6e70', '#0b5c5e', '#08494b', '#d9ecec', '#63c3c2', '#7ecfce', '#1b3638', '#9edbda'),
    colors: {
      page: ['#fbfcfc', '#121516'], card: ['#ffffff', '#0e1011'], raised: ['#f1f4f5', '#1a1e20'], float: ['#ffffff', '#1e2325'],
      inverse: ['#1d262a', '#e4e9eb'], 'on-inverse': ['#ffffff', '#0e1011'],
      'shadow-far': ['#1d262a/12', '#000000/45'], 'shadow-near': ['#1d262a/6', '#000000/30'],
      ink: ['#1b2326', '#e4e9eb'], muted: ['#4d595f', '#a9b4b9'],
      control: ['#4a626c/8', '#cfdde2/8'], 'control-hover': ['#4a626c/13', '#cfdde2/12'], 'control-pressed': ['#4a626c/19', '#cfdde2/17'],
      line: ['#e5e9eb', '#282e31'], 'line-strong': ['#c6ced2', '#3c4448'], 'line-control': ['#76848b', '#8b989e'],
      green: ['#245c43', '#9fd3b9'], 'green-tint': ['#dcece4', '#1c3229'],
      yellow: ['#6d4a10', '#e4c98c'], 'yellow-tint': ['#f1e8d1', '#35301f'],
      red: ['#94282f', '#efa3a8'], 'red-tint': ['#f3e0e1', '#3a2427'], 'red-hover': ['#eed3d5', '#44292d'], 'red-pressed': ['#eac9cc', '#4d2e32'],
      purple: ['#4b4680', '#bdb8ea'], 'purple-tint': ['#e6e5f3', '#2a2942'],
    },
  },
  clay: one('Clay', 'light', accent('#6b2410', '#4d1808', '#391105', '#e6c0ae', '#ffd2c2', '#ffe0d5', '#5a3024', '#ffece5'), named([
    '#bfab98', '#c8b7a6', '#b7a390', '#cbbbab', '#2b1e17', '#f5ece3', '#2b1e17/20', '#2b1e17/12', '#1c130e', '#35271e',
    '#ffffff/22', '#ffffff/32', '#ffffff/42', '#a58f7b', '#8a7462', '#4f3d30',
    '#17300f', '#cbd3ac', '#3d2600', '#e8c985', '#540f08', '#e6b8aa', '#e1ad9e', '#dca493', '#301a45', '#d6c2d6'])),
  fog: one('Fog', 'light', accent('#1f3a7a', '#152b60', '#0e1f49', '#c3d0ee', '#c5d5ff', '#dae4ff', '#2a3c66', '#e8eeff'), named([
    '#a9b7c0', '#b5c1c9', '#9fadb7', '#bac6cd', '#16222a', '#eef3f6', '#0f1c24/20', '#0f1c24/12', '#0d151a', '#24323b',
    '#ffffff/22', '#ffffff/32', '#ffffff/42', '#8d9ca6', '#70818c', '#34444f',
    '#0c3020', '#b6d6c4', '#3a2800', '#dccf9c', '#560c14', '#dfbcc0', '#dab2b7', '#d5a8ae', '#23195a', '#c6c4e6'])),
  dusk: one('Dusk', 'dark', accent('#8a4f00', '#6f3f00', '#573100', '#f5dcb0', '#ffd08a', '#ffdda8', '#5d492f', '#ffe8c4'), named([
    '#4f475c', '#474053', '#554d63', '#574f65', '#efe9f7', '#2a2433', '#000000/34', '#000000/22', '#fdfaff', '#e6deef',
    '#000000/14', '#000000/21', '#000000/28', '#6f677e', '#8a8299', '#c9c0d8',
    '#d0f2bd', '#3d5243', '#ffe3a0', '#5c4a28', '#ffd0c8', '#6c363d', '#733a42', '#7a3f47', '#e8d8ff', '#4c3d72'])),
  pine: one('Pine', 'dark', accent('#8f3d1f', '#75311a', '#5c2613', '#f7cfbf', '#ffc2a6', '#ffd1bb', '#66453a', '#ffdfd0'), named([
    '#37524d', '#304944', '#3c5853', '#3e5a55', '#e8f2ee', '#17302b', '#000000/32', '#000000/20', '#fbfffd', '#dcece6',
    '#000000/14', '#000000/21', '#000000/28', '#56736d', '#749089', '#bcd4cd',
    '#d2f5b8', '#3a5a3a', '#ffe29c', '#5a4d24', '#ffd2ca', '#6b3b39', '#73403e', '#7a4543', '#e6dbff', '#464574'])),
  porcelain: one('Porcelain', 'light', accent('#2b4fb3', '#22408f', '#1a316e', '#dde5fb', '#8fa8ff', '#a9bcff', '#232c4d', '#c3d1ff'), named([
    '#fdfdfe', '#ffffff', '#f3f4f8', '#ffffff', '#20232e', '#fdfdfe', '#20232e/12', '#20232e/6', '#1d202b', '#50556a',
    '#343c66/6', '#343c66/11', '#343c66/17', '#e7e9f0', '#c9cdda', '#737a93',
    '#1f5c3d', '#dff1e6', '#6e4a08', '#f8eccd', '#99242c', '#fae3e4', '#f4d5d7', '#efcacd', '#53399a', '#ece6fa'])),
  blossom: one('Blossom', 'light', accent('#a12c66', '#862353', '#6a1a41', '#f8d9e8', '#f59ac4', '#f8b1d1', '#4a2338', '#fbc8de'), named([
    '#fdf4f7', '#fffafc', '#f8e8ee', '#fffafc', '#3a1f2c', '#fdf4f7', '#3a1f2c/13', '#3a1f2c/7', '#331a27', '#654757',
    '#8a2f5c/7', '#8a2f5c/12', '#8a2f5c/18', '#efdbe3', '#d9bac8', '#85606f',
    '#2b5a36', '#dcefd9', '#6e470a', '#f8e8c4', '#98242a', '#f8dcda', '#f2cecb', '#edc3c0', '#5b3791', '#ecdff6'])),
  midnight: one('Midnight', 'dark', accent('#2a5d8f', '#224c76', '#1a3b5c', '#d6e8f8', '#7cc4f0', '#99d1f4', '#16314a', '#b6def7'), named([
    '#0b1020', '#070b17', '#131a2e', '#182038', '#dfe6fa', '#0b1020', '#000000/55', '#000000/40', '#dfe6fa', '#a3aecb',
    '#b9c6ff/8', '#b9c6ff/12', '#b9c6ff/17', '#222b44', '#36415f', '#7d89ab',
    '#9fd8b0', '#12291f', '#eccf85', '#2c2614', '#f3a3ab', '#321a24', '#3c1f2b', '#452331', '#c3b4f3', '#221d42'])),
  espresso: one('Espresso', 'dark', accent('#8a5a2b', '#734a22', '#5c3a1a', '#f3dfc8', '#d9a066', '#e5b381', '#35240f', '#efc99f'), named([
    '#15100d', '#0f0b09', '#1f1814', '#261e19', '#ece2d8', '#15100d', '#000000/55', '#000000/40', '#ece2d8', '#b7a697',
    '#f0d6bd/8', '#f0d6bd/12', '#f0d6bd/17', '#30261f', '#473930', '#8f7d6f',
    '#bccf98', '#222817', '#e8c27c', '#312410', '#efa192', '#351b15', '#40211a', '#49261e', '#d4b6da', '#2b1e31'])),
  onyx: one('Onyx', 'dark', accent('#475f02', '#394d00', '#293900', '#e7f6c9', '#c2f433', '#cdf857', '#24300b', '#e1fd8e'), named([
    '#000000', '#000000', '#1c1d1b', '#222320', '#eeefe9', '#000000', '#000000/60', '#000000/45', '#f3f4f0', '#b6b9b0',
    '#ffffff/9', '#ffffff/14', '#ffffff/20', '#2d2f2a', '#4c4e48', '#8a8d86',
    '#5de5a5', '#073120', '#fcbe54', '#3e2909', '#ff8386', '#441318', '#571c21', '#672329', '#cdabfd', '#311f4f'])),
  slate: one('Slate', 'dark', accent('#6949ba', '#5839a1', '#42277f', '#e9e4fe', '#c9b7fe', '#d2c3ff', '#4e476b', '#ded3fe'), named([
    '#353941', '#282b32', '#3f444c', '#42474f', '#e5e8ed', '#23272d', '#000000/40', '#000000/26', '#f5f7f9', '#ccd1da',
    '#dbe4ff/8', '#dbe4ff/12', '#dbe4ff/17', '#50555e', '#696f79', '#a4abb8',
    '#9ceead', '#31503c', '#f6d480', '#5a4b2c', '#ffbebd', '#693437', '#72393c', '#7b3d40', '#f0bdf2', '#5c3d61'])),
  plum: one('Plum', 'dark', accent('#9d1869', '#830f56', '#660741', '#fedeec', '#ff98ca', '#fea9d1', '#6a1f46', '#fec4de'), named([
    '#38102d', '#2b0c22', '#47183a', '#4a1a3d', '#f5e2ec', '#340f29', '#000000/50', '#000000/32', '#f8eaf1', '#d7b6c9',
    '#ffd6f0/9', '#ffd6f0/13', '#ffd6f0/18', '#5c2c4e', '#774467', '#b087a0',
    '#94e997', '#27452d', '#fbcd68', '#563d16', '#ffa697', '#651d17', '#72241e', '#7e2a23', '#ccb1fe', '#482971'])),
  lagoon: one('Lagoon', 'dark', accent('#026565', '#015353', '#003e41', '#cef4f1', '#50ecdf', '#71f0e4', '#025351', '#a6f6ed'), named([
    '#003038', '#00262c', '#013d46', '#00404a', '#d9eced', '#002a31', '#000000/45', '#000000/30', '#ebf6f7', '#aeced2',
    '#c8f4ff/9', '#c8f4ff/13', '#c8f4ff/18', '#13505b', '#336a74', '#7ba3ab',
    '#94ef80', '#264d28', '#fbcd68', '#57451e', '#ffaaa7', '#652a2d', '#713033', '#793437', '#d1b9fe', '#46376d'])),
  ember: one('Ember', 'dark', accent('#a0340b', '#852b09', '#671e04', '#fee1d4', '#fe8f58', '#fe9f6d', '#67311b', '#febd97'), named([
    '#391510', '#2b0e0a', '#481e18', '#4c201a', '#f4e4da', '#31120e', '#000000/50', '#000000/32', '#f8ece3', '#d8b9ac',
    '#ffdccb/9', '#ffdccb/13', '#ffdccb/18', '#5f3129', '#7a493f', '#b48a7d',
    '#ace48c', '#283f23', '#fed25f', '#573d0f', '#fea8ba', '#681731', '#751e3a', '#7f2340', '#d8b2f5', '#482c5e'])),
  cobalt: { ...one('Cobalt', 'dark', accent('#775801', '#614500', '#4b3301', '#fbf0ba', '#fbda37', '#fce260', '#234485', '#fded95'), named([
    '#0a2466', '#061b53', '#13317a', '#15337e', '#e4ebf9', '#071d58', '#000000/50', '#000000/32', '#f2f5fc', '#c1cdec',
    '#d6e2ff/9', '#d6e2ff/13', '#d6e2ff/18', '#254590', '#3e60aa', '#8aa1d4',
    '#86f09f', '#1c503c', '#ffbf81', '#624227', '#feaeb4', '#701a33', '#7c213b', '#852641', '#ebb9f7', '#5e2b7f'])), soft: '#9cc0ff' },
  // Glass: every colour here is solid and is what shows where see-through surfaces are off or can't be drawn. `glass` says
  // how much of each surface is left (in percent, light and dark) over the `wallpaper`, whose colours lie on the page colour.
  glass: {
    name: 'Liquid Glass',
    accent: accent('#2456d6', '#1d47b4', '#173a93', '#d5e1fd', '#9dbcff', '#b5ccff', '#22335f', '#cbdbff'),
    colors: {
      page: ['#eef2fb', '#0c1120'], card: ['#ffffff', '#10172a'], raised: ['#f8faff', '#1b2338'], float: ['#fbfcff', '#1a2235'],
      inverse: ['#131a2c', '#e6ecfb'], 'on-inverse': ['#ffffff', '#10172a'],
      'shadow-far': ['#1b2a55/18', '#000000/45'], 'shadow-near': ['#1b2a55/8', '#000000/30'],
      ink: ['#0f1729', '#edf1fd'], muted: ['#3d4761', '#c3cbe0'],
      control: ['#2c3f78/9', '#dfe8ff/10'], 'control-hover': ['#2c3f78/14', '#dfe8ff/15'], 'control-pressed': ['#2c3f78/19', '#dfe8ff/20'],
      line: ['#d8dfef', '#2c3650'], 'line-strong': ['#b6c1da', '#43506f'], 'line-control': ['#616c87', '#939fbc'],
      green: ['#17563a', '#a9e0b8'], 'green-tint': ['#cdeeda', '#1d3a30'],
      yellow: ['#654406', '#f0d48c'], 'yellow-tint': ['#f7e6b8', '#3d3420'],
      red: ['#8f1d2b', '#ffb3b8'], 'red-tint': ['#fbd9dc', '#452530'], 'red-hover': ['#f6cbcf', '#512b38'], 'red-pressed': ['#f1bfc4', '#5c313f'],
      purple: ['#4d3392', '#cdbcf8'], 'purple-tint': ['#e5dcfb', '#342c54'],
    },
    wallpaper: [['#ffd9b0', '#aecbff', '#d3c4ff', '#b5ecd6'], ['#4a2c3a', '#173a78', '#3b2a72', '#0f4a48']],
    glass: { panel: [77, 78], bar: [62, 62], card: [58, 58], dark: [84, 88] },
  },
};
