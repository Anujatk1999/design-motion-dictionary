/* Design Vocabulary page. Data: vocabulary.json (open file, same schema the agent/MCP will read). */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const R = '#E8261C', K = '#0a0a0a';
let DATA, terms = [], disc = 'All', cat = 'All', letter = 'All', sort = 'az', curId = '', picked = JSON.parse(localStorage.getItem('pgVocabPrompt') || '[]');

/* ---------- live demos: one tiny CSS/SVG scene per demo key ---------- */
const svg = (b, vb = '0 0 200 120') => `<svg viewBox="${vb}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">${b}</svg>`;
const rr = (x, y, w, h, f = K, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const page = b => svg(rr(50, 8, 100, 104, '#fff', 'stroke="#d6d6d3"') + b);
const LAYOUT = {
  whitespace: page(rr(88, 50, 24, 20, R)),
  focal: page(rr(62, 22, 18, 18, '#ccc') + rr(118, 74, 14, 14, '#ccc') + rr(64, 76, 12, 12, '#ccc') + `<circle cx="104" cy="44" r="16" fill="${R}"/>`),
  asym: page(rr(58, 18, 58, 58, K) + rr(124, 86, 18, 18, R)),
  sym: page(rr(80, 20, 40, 40, R) + rr(70, 70, 60, 6, K) + rr(82, 82, 36, 4, '#999') + rr(82, 90, 36, 4, '#999')),
  golden: page(rr(50, 8, 64, 104, '#f3d1ce') + rr(114, 8, 36, 64, '#fbe7e5') + rr(114, 72, 36, 40, '#fff', 'stroke="#ddd"') + `<path d="M150 112A40 40 0 0 0 114 72A64 64 0 0 0 50 8" fill="none" stroke="${R}" stroke-width="2"/>`),
  modular: page([0, 1, 2].map(i => [0, 1, 2].map(j => rr(58 + i * 30, 16 + j * 32, 26, 28, (i + j) % 4 ? '#e4e4e1' : R)).join('')).join('')),
  columns: page([0, 1, 2, 3].map(i => rr(58 + i * 22, 16, 18, 88, '#fbe7e5')).join('') + rr(58, 22, 62, 12, K) + rr(58, 40, 40, 4, '#999') + rr(58, 48, 40, 4, '#999') + rr(102, 40, 40, 40, R)),
  baseline: page(Array.from({ length: 12 }, (_, i) => `<line x1="56" x2="144" y1="${18 + i * 8}" y2="${18 + i * 8}" stroke="#f3a19c" stroke-width=".6"/>`).join('') + [0, 1, 2, 3, 4, 5].map(i => rr(58, 13 + i * 16, 70 + (i % 3) * 6, 5, K)).join('')),
  zpattern: page(`<path d="M62 22H138L62 98H138" fill="none" stroke="${R}" stroke-width="3" stroke-linejoin="round"/>` + [[62, 22], [138, 22], [62, 98], [138, 98]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${K}"/>`).join('')),
  fpattern: page(`<path d="M62 20H140M62 20V100M62 50H118" fill="none" stroke="${R}" stroke-width="5" stroke-linecap="round" opacity=".85"/>`),
  scale: page(`<text x="58" y="68" font-size="54" font-weight="800" fill="${K}">Big</text><text x="60" y="92" font-size="7" fill="#666">and very small text</text>`),
  bleed: svg(rr(50, 8, 100, 104, R) + `<circle cx="120" cy="40" r="14" fill="#ffd2a6"/><path d="M50 112L90 60L120 112Z" fill="#8a120c"/>` + rr(46, 4, 108, 112, 'none', 'stroke="#111" stroke-dasharray="3 3"')),
  split: page(rr(50, 8, 50, 104, R) + rr(108, 36, 34, 8, K) + rr(108, 50, 30, 4, '#999') + rr(108, 58, 26, 4, '#999')),
  frame: svg(rr(30, 10, 140, 100, '#333') + rr(50, 24, 100, 72, '#fff') + `<circle cx="100" cy="60" r="20" fill="${R}"/>`),
  layer: page(rr(60, 20, 50, 50, '#ccc') + rr(80, 38, 50, 50, K, 'opacity=".85"') + rr(100, 56, 40, 40, R, 'opacity=".9"')),
  leading: page(`<path d="M50 112L100 50M150 112L100 50M50 60L100 50" stroke="#bbb" stroke-width="2"/><circle cx="100" cy="50" r="9" fill="${R}"/>`),
  diagonal: page(`<path d="M50 112L150 8" stroke="#eee" stroke-width="30"/>` + rr(60, 82, 30, 8, K, 'transform="rotate(-46 75 86)"') + `<circle cx="124" cy="36" r="12" fill="${R}"/>`),
  radial: page(Array.from({ length: 12 }, (_, i) => `<line x1="100" y1="60" x2="${100 + 46 * Math.cos(i * Math.PI / 6)}" y2="${60 + 46 * Math.sin(i * Math.PI / 6)}" stroke="${i % 3 ? '#ccc' : K}" stroke-width="3"/>`).join('') + `<circle cx="100" cy="60" r="12" fill="${R}"/>`),
  rhythm: page([0, 1, 2, 3, 4, 5].map(i => rr(58 + i * 14, 40 + (i % 2) * 14, 10, 40 - (i % 2) * 14, i === 3 ? R : K)).join('')),
  safe: svg(rr(64, 4, 72, 112, '#f3f3f1', 'stroke="#ccc"') + rr(72, 18, 56, 76, 'none', `stroke="${R}" stroke-dasharray="4 3"`) + rr(78, 40, 44, 8, K) + rr(84, 52, 32, 4, '#999') + rr(64, 100, 72, 16, '#ddd')),
  thirds: page(`<path d="M83 8V112M117 8V112M50 43H150M50 77H150" stroke="${R}" stroke-width="1" stroke-dasharray="3 2"/><circle cx="117" cy="43" r="10" fill="${K}"/>`),
  proximity: page([[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => rr(60 + i * 14, 30 + j * 14, 11, 11, K)).join('') + [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => rr(110 + i * 14, 60 + j * 14, 11, 11, R)).join('')),
  closure: page(`<circle cx="100" cy="60" r="30" fill="none" stroke="${K}" stroke-width="6" stroke-dasharray="30 17"/>`),
  figure: svg(rr(40, 8, 120, 104, K) + `<path d="M100 8C80 30 120 40 96 60C76 78 116 90 100 112H160V8Z" fill="#fff"/>`),
};
const TYPE = {
  liga: `<span style="font:600 46px Georgia,serif;font-variant-ligatures:common-ligatures discretionary-ligatures">ffi fl</span>`,
  slab: `<span style="font:800 40px Rockwell,'Roboto Slab','Courier New',serif">SLAB</span>`,
  display: `<span style="font:900 44px/1 Outfit;letter-spacing:-.05em">DISPLAY</span>`,
  mono: `<span style="font:500 26px ui-monospace,Consolas,monospace">mono_space</span>`,
  script: `<span style="font:italic 400 44px 'Brush Script MT','Segoe Script',cursive">Script</span>`,
  geo: `<span style="font:700 38px Futura,'Century Gothic',Outfit,sans-serif">Geometric</span>`,
  grot: `<span style="font:700 38px 'Helvetica Neue',Arial,sans-serif;letter-spacing:-.03em">Grotesk</span>`,
  human: `<span style="font:500 36px 'Gill Sans','Segoe UI',Calibri,sans-serif">Humanist</span>`,
  weight: [100, 300, 500, 700, 900].map(w => `<span style="font:${w} 34px Outfit">A</span>`).join(' '),
  dropcap: `<p style="margin:0 18px;font-size:10px;line-height:1.35;color:#444"><b style="float:left;font:700 44px/.8 Georgia,serif;color:${R};margin:2px 6px 0 0">O</b>nce upon a time the first letter dropped down three lines into the paragraph and everyone noticed it straight away.</p>`,
  pull: `<blockquote style="margin:0 20px;border-left:4px solid ${R};padding-left:10px;font:600 18px/1.2 Georgia,serif">“Design is how it works.”</blockquote>`,
  hier: `<div style="text-align:left"><b style="font:800 30px/1 Outfit;display:block">Headline</b><span style="font:600 15px Outfit;color:${R}">Subhead here</span><br><span style="font-size:10px;color:#666">Body text is smaller and quiet.</span></div>`,
  pair: `<div><b style="font:700 32px Georgia,serif">Serif</b> <span style="font:400 20px Outfit">+ sans</span></div>`,
  caps: `<span style="font:800 32px Outfit;text-transform:uppercase;letter-spacing:.04em">All caps</span>`,
  spaced: `<span style="font:600 22px Outfit;letter-spacing:.4em">SPACED</span>`,
  path: svg(`<path id="tp" d="M30 90Q100 10 170 90" fill="none"/><text font-size="17" font-weight="700" fill="${K}"><textPath href="#tp">text that follows a curve</textPath></text>`),
  outline: `<span style="font:900 50px Outfit;color:transparent;-webkit-text-stroke:2px ${K}">HOLLOW</span>`,
  stack: `<div style="font:900 30px/.86 Outfit;text-transform:uppercase;letter-spacing:-.03em;text-align:center">Stack<br><span style="color:${R}">the</span><br>words</div>`,
  huge: `<span style="font:900 120px/1 Outfit;letter-spacing:-.06em;color:${K}">Aa</span>`,
  black: `<span style="font:400 44px 'Old English Text MT','UnifrakturMaguntia',serif">Gothic</span>`,
  didone: `<span style="font:400 46px Didot,'Bodoni MT','Bodoni 72',serif">Didone</span>`,
  serif: `<span style="font:400 44px Georgia,serif">Serif</span>`,
  sans: `<span style="font:400 44px Outfit">Sans xh</span>`,
  italic: `<span style="font:italic 400 44px Georgia,serif">Italic</span>`,
  smallcaps: `<span style="font:400 36px Georgia,serif;font-variant:small-caps">Small Caps</span>`,
  condensed: `<span style="font:700 44px 'Arial Narrow',Outfit;font-stretch:condensed;letter-spacing:-.04em">CONDENSED</span>`,
  leading: `<p style="margin:0 24px;font-size:11px;line-height:2.1;color:#333">Leading is the space between lines. More leading opens up a paragraph and lets it breathe.</p>`,
  justify: `<p style="margin:0 24px;font-size:10.5px;text-align:justify;hyphens:auto;color:#333">Justified text has straight edges on both the left and the right because the spaces between words stretch to fill each line exactly.</p>`,
  left: `<p style="margin:0 24px;font-size:11px;text-align:left;color:#333">Flush left text has a straight left edge and a natural ragged right edge that is easy to read.</p>`,
  right: `<p style="margin:0 24px;font-size:11px;text-align:right;color:#333">Flush right text has a straight right edge and a ragged left edge, used for short notes.</p>`,
  center: `<p style="margin:0 24px;font-size:11px;text-align:center;color:#333">Centred text lines up on the middle axis. Good for short titles and invitations.</p>`,
};
const B = (bg, inner, extra = "") => `<div class="d" style="background:${bg.replace(/"/g, "&quot;")};${extra}">${inner}</div>`;
const T = (txt, s) => `<span style="${s}">${txt}</span>`;
const STYLE = {
  swiss: B('#fff', svg(rr(20, 10, 60, 60, R) + `<text x="20" y="100" font-size="22" font-weight="800" font-family="Helvetica,Arial" fill="${K}">Kunst</text><text x="130" y="30" font-size="7" font-family="Helvetica,Arial">Zürich 1959</text><line x1="130" y1="36" x2="180" y2="36" stroke="${K}"/>`)),
  bauhaus: B('#f1e9d6', svg(`<circle cx="70" cy="50" r="30" fill="${R}"/>` + rr(100, 20, 50, 50, '#1d3f9a') + `<path d="M40 110L80 60L120 110Z" fill="#f2c12e"/>` + rr(130, 80, 50, 8, K))),
  brutal: B('#fff', T('WELCOME TO MY WEBSITE', 'font:700 15px Times,serif;text-decoration:underline;color:#00e;background:#ff0;padding:4px 6px;border:3px solid #000')),
  neobrutal: B('#ffe066', `<div style="background:#fff;border:3px solid #000;box-shadow:6px 6px 0 #000;border-radius:10px;padding:10px 16px;font:800 16px Outfit">Use in your agent →</div>`),
  minimal: B('#fafaf8', `<div style="text-align:center"><div style="width:30px;height:30px;border-radius:50%;background:${R};margin:0 auto 10px"></div><span style="font:300 12px Outfit;letter-spacing:.3em">LESS</span></div>`),
  maximal: B(`repeating-linear-gradient(45deg,#ff3d7f 0 10px,#ffd23f 10px 20px)`, `<div style="background:#1b1bff;color:#ff0;font:900 26px/1 Georgia;padding:8px 12px;transform:rotate(-6deg);border:4px dotted #0f0">MORE!!</div>`),
  memphis: B('#fff7e8', svg(`<path d="M20 30q10-15 20 0t20 0 20 0" stroke="#1d3f9a" stroke-width="4" fill="none"/><circle cx="150" cy="30" r="14" fill="#ff5fa2"/>` + rr(90, 70, 26, 26, '#2ad4c1', 'transform="rotate(20 103 83)"') + `<path d="M30 100l16-28 16 28z" fill="#ffd23f" stroke="#000" stroke-width="2"/>` + Array.from({ length: 8 }, (_, i) => `<circle cx="${130 + (i % 4) * 10}" cy="${86 + Math.floor(i / 4) * 10}" r="2.5" fill="#000"/>`).join(''))),
  deco: B('#0f1d24', svg(Array.from({ length: 9 }, (_, i) => `<line x1="100" y1="110" x2="${100 + 80 * Math.cos(Math.PI + i * Math.PI / 8)}" y2="${110 + 80 * Math.sin(Math.PI + i * Math.PI / 8)}" stroke="#d4af37" stroke-width="1.4"/>`).join('') + `<text x="100" y="104" text-anchor="middle" font-size="16" letter-spacing="4" fill="#d4af37" font-family="Georgia">DECO</text>`)),
  nouveau: B('#efe4c8', svg(`<path d="M30 110C30 40 80 70 70 20M170 110C170 40 120 70 130 20" stroke="#4e6b3a" stroke-width="3" fill="none"/><circle cx="70" cy="20" r="7" fill="#c9746b"/><circle cx="130" cy="20" r="7" fill="#c9746b"/><text x="100" y="74" text-anchor="middle" font-family="Georgia" font-style="italic" font-size="20" fill="#5a3b26">Nouveau</text>`)),
  midcentury: B('#f3e7d3', svg(`<path d="M30 100Q60 20 100 60T170 40" stroke="#d1603d" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="140" cy="86" r="16" fill="#3a7d7c"/>` + rr(40, 30, 30, 18, '#e1a948', 'rx="9"'))),
  psych: B('radial-gradient(circle,#ff00a8,#ffb800,#00d4ff,#7a00ff)', T('far out', 'font:900 italic 38px Georgia;color:#fff;text-shadow:3px 3px 0 #7a00ff,6px 6px 0 #ff00a8;transform:skew(-10deg)')),
  pop: B(`radial-gradient(${R} 30%,transparent 32%) 0 0/10px 10px,#ffe100`, `<div style="background:#fff;border:3px solid #000;border-radius:50% 50% 50% 8px;padding:10px 16px;font:900 22px Outfit">POW!</div>`),
  construct: B('#efe7d6', svg(`<path d="M0 120L200 0V40L40 120Z" fill="${R}"/><circle cx="60" cy="40" r="22" fill="${K}"/><text x="110" y="100" font-size="24" font-weight="900" fill="${K}" transform="rotate(-30 110 100)">ВПЕРЁД</text>`)),
  punk: B('#e9e7e0', ['C', 'U', 'T', ' ', 'U', 'P'].map((c, i) => `<span style="display:inline-block;font:900 26px ${i % 2 ? 'Georgia' : 'Impact,Arial'};background:${['#fff', K, '#ff0', '#fff', R, '#fff'][i]};color:${i === 1 || i === 4 ? '#fff' : '#000'};padding:2px 5px;transform:rotate(${(i % 3 - 1) * 6}deg)">${c}</span>`).join(''), 'display:flex;filter:contrast(1.2) grayscale(.3)'),
  grunge: B(`repeating-linear-gradient(93deg,#2b2620 0 2px,#3a342c 2px 5px)`, T('GRUNGE', 'font:900 38px Impact,Arial;color:#d8cfc0;opacity:.85;filter:blur(.4px);letter-spacing:.06em')),
  flat: B('#7dd3c0', svg(`<circle cx="100" cy="62" r="34" fill="#ffd23f"/>` + rr(70, 76, 60, 30, '#ff6b6b', 'rx="6"') + `<circle cx="88" cy="58" r="4" fill="${K}"/><circle cx="112" cy="58" r="4" fill="${K}"/>`)),
  skeuo: B('linear-gradient(#8b5a2b,#5a3a1a)', `<div style="width:74px;height:74px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#c7c7c7 40%,#7a7a7a);box-shadow:0 6px 12px rgba(0,0,0,.5),inset 0 -4px 6px rgba(0,0,0,.3);display:grid;place-items:center;font:700 11px Outfit;color:#333">VOLUME</div>`),
  glass: B(`radial-gradient(circle at 25% 30%,#ff6a5c,transparent 45%),radial-gradient(circle at 75% 70%,#5c7cff,transparent 45%),#f3e8ff`, `<div style="background:rgba(255,255,255,.28);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.6);border-radius:16px;padding:14px 22px;font:600 14px Outfit">Frosted glass</div>`),
  neu: B('#e6e7ee', `<div style="width:120px;height:56px;border-radius:16px;background:#e6e7ee;box-shadow:8px 8px 16px #c3c4ca,-8px -8px 16px #fff;display:grid;place-items:center;font:600 13px Outfit;color:#777">Soft UI</div>`),
  clay: B('#cfe8ff', `<div style="width:76px;height:76px;border-radius:26px;background:#ff9fb4;box-shadow:inset -8px -8px 14px rgba(0,0,0,.12),inset 8px 8px 14px rgba(255,255,255,.6),0 12px 20px rgba(0,0,0,.12)"></div>`),
  y2k: B('linear-gradient(135deg,#c9d6ff,#fbc2eb,#a6c1ee)', T('Y2K', 'font:900 italic 52px Outfit;background:linear-gradient(#fff,#8a8fa3 50%,#fff 52%,#c8ccd8);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:1px #6d7182')),
  vapor: B('linear-gradient(#ff71ce,#01cdfe)', svg(Array.from({ length: 6 }, (_, i) => `<line x1="0" y1="${80 + i * 8}" x2="200" y2="${80 + i * 8}" stroke="#fff" stroke-width=".7" opacity=".8"/>`).join('') + Array.from({ length: 9 }, (_, i) => `<line x1="${100 + (i - 4) * 10}" y1="80" x2="${100 + (i - 4) * 50}" y2="120" stroke="#fff" stroke-width=".7" opacity=".8"/>`).join('') + `<text x="100" y="56" text-anchor="middle" font-size="18" fill="#fff" letter-spacing="6">ＡＥＳＴＨＥＴＩＣ</text>`)),
  synth: B('linear-gradient(#1a0033 55%,#3d0066)', svg(`<circle cx="100" cy="70" r="34" fill="url(#sg)"/><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd319"/><stop offset="1" stop-color="#ff2975"/></linearGradient></defs>` + rr(0, 70, 200, 50, '#1a0033') + Array.from({ length: 5 }, (_, i) => `<line x1="0" y1="${76 + i * 10}" x2="200" y2="${76 + i * 10}" stroke="#f222ff" stroke-width="1"/>`).join(''))),
  cyber: B('#07070d', T('CYBER//2099', `font:700 22px ui-monospace,Consolas;color:#00f0ff;text-shadow:0 0 8px #00f0ff,2px 0 0 #ff2a6d;letter-spacing:.06em`)),
  retro: B('#f4e3c3', `<div style="font:900 30px/1 Georgia;color:#c8462b;text-shadow:3px 3px 0 #e9a23b,6px 6px 0 #2e6f6a">Retro</div>`),
  editorial: B('#fff', `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;width:78%"><div style="font:400 26px/0.95 Didot,Georgia,serif">The<br><i>Issue</i></div><div style="font-size:7px;color:#555;column-count:2;column-gap:4px">Lorem ipsum dolor sit amet consectetur editorial copy flows in narrow columns with generous margins.</div></div>`),
  colorblock: B('#fff', `<div class="sw" style="position:absolute;inset:0"><i style="background:${R}"></i><i style="background:#1d3f9a;flex:1.6"></i><i style="background:#f2c12e;flex:.6"></i></div>`),
  bento: B('#f3f3f1', `<div style="display:grid;grid-template-columns:2fr 1fr 1fr;grid-template-rows:1fr 1fr;gap:6px;width:80%;height:76%">${['grid-row:span 2;background:' + K, 'background:' + R, 'background:#fff', 'grid-column:span 2;background:#fff'].map(s => `<i style="border-radius:10px;${s}"></i>`).join('')}</div>`),
  riso: B('#f6f1e7', `<div style="position:relative;font:900 50px Outfit"><span style="color:#ff48b0;mix-blend-mode:multiply;position:absolute;left:3px;top:2px">RISO</span><span style="color:#0078bf;mix-blend-mode:multiply">RISO</span></div>`, 'filter:contrast(1.05)'),
  duotone: B(`linear-gradient(135deg,${R},#1a0a3a)`, svg(`<circle cx="100" cy="46" r="20" fill="#ffd9d6" opacity=".9"/><path d="M60 120Q100 50 140 120Z" fill="#ffd9d6" opacity=".9"/>`), 'mix-blend-mode:normal'),
  mesh: B('radial-gradient(at 20% 20%,#ff8a7a,transparent 50%),radial-gradient(at 80% 30%,#8a7aff,transparent 50%),radial-gradient(at 50% 90%,#7affd4,transparent 55%),#fff', ''),
  iso: B('#eef1f6', svg(`<path d="M100 20L150 45L100 70L50 45Z" fill="${R}"/><path d="M50 45L100 70V110L50 85Z" fill="#a51a13"/><path d="M150 45L100 70V110L150 85Z" fill="#cc2219"/>`)),
  lineart: B('#fff', svg(`<path d="M60 90C60 50 80 30 100 30S140 50 140 90M80 90V70M120 90V70M70 60Q100 75 130 60" fill="none" stroke="${K}" stroke-width="2" stroke-linecap="round"/><circle cx="88" cy="48" r="3" fill="none" stroke="${K}" stroke-width="2"/><circle cx="112" cy="48" r="3" fill="none" stroke="${K}" stroke-width="2"/>`)),
  collage: B('#e9e4da', `<div style="position:relative;width:150px;height:96px"><i style="position:absolute;left:0;top:10px;width:70px;height:80px;background:#9fb7c7;transform:rotate(-6deg)"></i><i style="position:absolute;left:52px;top:0;width:60px;height:60px;background:${R};border-radius:50%"></i><b style="position:absolute;left:60px;top:56px;background:#fff;font:900 18px Georgia;padding:2px 8px;transform:rotate(4deg)">cut & paste</b></div>`),
  academia: B('#3b2a20', T('Ex Libris', 'font:italic 400 36px Georgia;color:#e8d8b8;border-top:1px solid #a68a64;border-bottom:1px solid #a68a64;padding:4px 14px')),
};
const IMAGE = {
  flatlay: B('#efe9df', svg(rr(30, 20, 60, 40, '#fff', 'transform="rotate(-8 60 40)"') + `<circle cx="140" cy="40" r="18" fill="${R}"/><circle cx="60" cy="90" r="12" fill="#3a7d7c"/>` + rr(110, 74, 60, 26, K, 'rx="4" transform="rotate(10 140 87)"'))),
  cutout: B('repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/16px 16px', `<div style="width:56px;height:76px;border-radius:40% 40% 20% 20%;background:${R};box-shadow:0 10px 14px rgba(0,0,0,.15)"></div>`),
  bokeh: B('#1a1424', Array.from({ length: 14 }, (_, i) => `<i style="position:absolute;left:${(i * 37) % 100}%;top:${(i * 53) % 100}%;width:${18 + (i % 4) * 10}px;height:${18 + (i % 4) * 10}px;border-radius:50%;background:${['#ffcf70', '#ff8a7a', '#fff2c4'][i % 3]};opacity:.45;filter:blur(2px)"></i>`).join('') + `<i style="width:40px;height:40px;border-radius:50%;background:${R};position:relative"></i>`),
  dof: B('linear-gradient(#cfd8dc,#90a4ae)', `<i style="position:absolute;left:10%;top:30%;width:40px;height:60px;background:#607d8b;filter:blur(5px)"></i><i style="position:absolute;right:12%;top:20%;width:50px;height:70px;background:#546e7a;filter:blur(6px)"></i><i style="width:44px;height:64px;border-radius:8px;background:${R};position:relative"></i>`),
  macro: B(`radial-gradient(circle at 50% 50%,#ffb3ac 0 3px,transparent 4px) 0 0/14px 14px,${R}`, ''),
  lowangle: B('linear-gradient(#bfe3ff,#fff)', svg(`<path d="M70 120L90 10H110L130 120Z" fill="${K}"/><path d="M0 120L200 120" stroke="#999"/>`)),
  silhouette: B('linear-gradient(#ff9a5a,#ffd36e)', svg(`<circle cx="100" cy="44" r="14" fill="${K}"/><path d="M76 120Q78 66 100 62Q122 66 124 120Z" fill="${K}"/>`)),
  hard: B('#f2efe8', `<div style="width:50px;height:50px;background:${R};box-shadow:30px 22px 0 rgba(0,0,0,.35)"></div>`),
  soft: B('#f2efe8', `<div style="width:50px;height:50px;background:${R};border-radius:6px;box-shadow:12px 16px 30px rgba(0,0,0,.25)"></div>`),
  double: B('#fff', `<div style="position:relative;width:80px;height:90px"><i style="position:absolute;inset:0;border-radius:50% 50% 40% 40%;background:${K}"></i><i style="position:absolute;inset:0;border-radius:50% 50% 40% 40%;background:linear-gradient(#9ad,#2a6) ;mix-blend-mode:screen;clip-path:polygon(0 40%,30% 20%,60% 45%,100% 25%,100% 100%,0 100%)"></i></div>`),
};
const BRAND = {
  logo: B('#fff', `<div style="width:56px;height:56px;border-radius:14px;background:${K};position:relative"><i style="position:absolute;right:10px;bottom:10px;width:12px;height:12px;border-radius:50%;background:${R}"></i></div>`),
  wordmark: B('#fff', T('lumen', `font:800 40px Outfit;letter-spacing:-.05em`)),
  monogram: B('#fff', `<div style="width:64px;height:64px;border:2px solid ${K};border-radius:50%;display:grid;place-items:center;font:400 28px Georgia">AK</div>`),
  combo: B('#fff', `<div style="display:flex;gap:10px;align-items:center"><i style="width:36px;height:36px;border-radius:50%;background:${R}"></i><b style="font:800 26px Outfit;letter-spacing:-.03em">orbit</b></div>`),
  emblem: B('#fff', `<div style="width:84px;height:84px;border-radius:50%;border:3px double ${K};display:grid;place-items:center;text-align:center;font:700 10px/1.2 Georgia">EST. 1998<br><b style="font-size:16px">MILL</b><br>CO.</div>`),
  clear: B('#fff', `<div style="border:1px dashed ${R};padding:18px"><b style="font:800 22px Outfit">brand</b></div>`),
};
const FX = {
  shadow: B('#f3f3f1', `<div class="uiw" style="box-shadow:0 12px 24px rgba(0,0,0,.18)">Lifted card</div>`),
  hardshadow: B('#fff', `<div style="background:#fff;border:2px solid #000;padding:10px 16px;box-shadow:8px 8px 0 ${R};font-weight:700">Hard shadow</div>`),
  inner: B('#e9e9ec', `<div style="width:130px;height:44px;border-radius:12px;background:#e9e9ec;box-shadow:inset 4px 4px 8px #c4c4c8,inset -4px -4px 8px #fff"></div>`),
  glow: B('#0b0b12', T('GLOW', `font:800 40px Outfit;color:#fff;text-shadow:0 0 6px ${R},0 0 18px ${R},0 0 36px ${R}`)),
  blur: B('#fff', `<div style="display:flex;gap:12px"><b style="font:800 24px Outfit">Sharp</b><b style="font:800 24px Outfit;filter:blur(3px)">Blur</b></div>`),
  noise: B(`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='.35'/%3E%3C/svg%3E"),#e8261c`, ''),
  pattern: B(`radial-gradient(${K} 22%,transparent 24%) 0 0/20px 20px,radial-gradient(${R} 22%,transparent 24%) 10px 10px/20px 20px,#fff`, ''),
  overlay: B(`linear-gradient(rgba(232,38,28,.7),rgba(10,10,10,.7)),linear-gradient(135deg,#9ad 30%,#fc9)`, T('Overlay', 'font:800 28px Outfit;color:#fff')),
  blend: B('#fff', `<div style="position:relative;width:110px;height:70px"><i style="position:absolute;left:0;top:0;width:70px;height:70px;border-radius:50%;background:#00aeef"></i><i style="position:absolute;right:0;top:0;width:70px;height:70px;border-radius:50%;background:#ec008c;mix-blend-mode:multiply"></i></div>`),
  clip: B('#fff', T('CLIP', `font:900 64px/1 Outfit;background:linear-gradient(135deg,${R},#ffb36b 50%,#1d3f9a);-webkit-background-clip:text;background-clip:text;color:transparent`)),
  chroma: B('#fff', T('Aberration', `font:800 30px Outfit;color:${K};text-shadow:-3px 0 rgba(255,0,0,.7),3px 0 rgba(0,160,255,.7)`)),
  glitch: B('#0a0a0a', T('GLITCH', `font:900 40px Outfit;color:#fff;text-shadow:-3px 0 #ff004c,3px 0 #00f0ff;animation:glitch 1.4s infinite;display:inline-block`)),
  leak: B('linear-gradient(110deg,rgba(255,120,40,.85),transparent 40%),linear-gradient(290deg,rgba(255,40,80,.6),transparent 40%),#2a2622', ''),
  vignette: B('radial-gradient(circle,#ffe2c2 30%,#3a1d10 100%)', ''),
  iri: B('linear-gradient(120deg,#ffd6f5,#c2f0ff,#e3ffc2,#ffd9b3,#e0c2ff)', `<div style="width:80px;height:80px;border-radius:50%;background:conic-gradient(#ff9de2,#9de7ff,#c6ff9d,#ffd29d,#ff9de2);filter:saturate(1.2)"></div>`),
  chrome: B('#111', T('CHROME', 'font:900 38px Outfit;background:linear-gradient(#fff,#9aa 45%,#222 50%,#cde 75%,#fff);-webkit-background-clip:text;background-clip:text;color:transparent')),
  long: B(R, T('A', `font:900 56px Outfit;color:#fff;text-shadow:${Array.from({ length: 40 }, (_, i) => `${i + 1}px ${i + 1}px 0 #a51a13`).join(',')}`)),
  halftone: B(`radial-gradient(circle,${K} 40%,transparent 42%) 0 0/9px 9px`, '', `-webkit-mask:linear-gradient(90deg,#000,transparent);mask:linear-gradient(90deg,#000,transparent)`),
  mblur: B('#fff', `<div style="display:flex;align-items:center"><i style="width:80px;height:22px;background:linear-gradient(90deg,transparent,${R});border-radius:11px;filter:blur(2px)"></i><i class="ball"></i></div>`),
  heat: B('radial-gradient(circle at 30% 30%,rgba(255,0,0,.8),rgba(255,200,0,.5) 18%,transparent 30%),radial-gradient(circle at 70% 60%,rgba(255,120,0,.7),rgba(0,200,255,.3) 20%,transparent 32%),#eef', ''),
  gradient: B(`linear-gradient(90deg,${R},#ffb36b)`, ''),
  pixel: B('#fff', `<div style="width:60px;height:60px;image-rendering:pixelated;background:conic-gradient(${R} 25%,#ffb3ac 0 50%,${K} 0 75%,#fff 0) 0 0/20px 20px"></div>`),
};
const ease = v => `<i class="track"></i><i class="mover ball" style="animation-timing-function:${v}"></i>`;
const A = (inner, bg = '#f5f5f3') => `<div class="d" style="background:${bg}">${inner}</div>`;
const ANIM = {
  squash: A(`<i class="ball" style="width:34px;height:34px;animation:squash 1.1s infinite"></i>`),
  anticip: A(`<i class="ball" style="width:28px;height:28px;animation:antic 1.8s infinite cubic-bezier(.5,0,.3,1)"></i>`),
  fade: A(`<b style="font:800 28px Outfit;animation:fadein 2.4s infinite">Fade</b>`),
  keys: A(svg(`<line x1="20" y1="60" x2="180" y2="60" stroke="#ccc"/>` + [20, 70, 130, 180].map((x, i) => `<path d="M${x} 52l8 8-8 8-8-8z" fill="${i % 3 ? '#bbb' : R}"/>`).join(''))),
  follow: A(`<div style="display:flex;gap:4px;animation:antic 1.8s infinite ease-in-out"><i class="ball"></i><i class="ball" style="opacity:.6;animation:antic 1.8s .08s infinite ease-in-out"></i><i class="ball" style="opacity:.3;animation:antic 1.8s .16s infinite ease-in-out"></i></div>`),
  arc: A(`<i class="ball" style="position:absolute;left:0;top:0;offset-path:path('M30 110Q130 -20 230 110');animation:arc 1.8s infinite alternate ease-in-out"></i>`),
  timing: A(`<div style="display:grid;gap:12px;width:70%"><div style="position:relative;height:16px"><i class="ball" style="width:16px;height:16px;position:absolute;animation:mv .5s infinite alternate"></i></div><div style="position:relative;height:16px"><i class="ball" style="width:16px;height:16px;position:absolute;background:${K};animation:mv 2s infinite alternate"></i></div></div>`),
  bounce: A(`<i class="ball" style="width:30px;height:30px;animation:bounce 1.6s infinite"></i>`),
  elastic: A(`<i class="ball" style="width:28px;height:28px;animation:elastic 1.4s infinite alternate"></i>`),
  hold: A(`<i class="ball" style="animation:antic 3s infinite steps(1,end)"></i>`),
  loop: A(`<i style="width:44px;height:44px;border:4px solid #ddd;border-top-color:${R};border-radius:50%;animation:spin 1s linear infinite"></i>`),
  ping: A(ease('ease-in-out')),
  wipe: A(`<div style="position:absolute;inset:0;background:${R};animation:wipe 2s infinite"></div><b style="position:relative;font:800 22px Outfit;color:#fff;mix-blend-mode:difference">Wipe</b>`),
  push: `<div style="display:flex;width:200%;height:100%;animation:push 2.4s infinite alternate ease-in-out"><i style="flex:1;background:#f5f5f3"></i><i style="flex:1;background:${R}"></i></div>`,
  zoom: A(`<i style="width:70px;height:50px;border-radius:10px;background:${R};animation:zoom 2s infinite alternate ease-in-out"></i>`),
  morph: A(`<i style="width:56px;height:56px;background:${R};animation:morph 2s infinite ease-in-out"></i>`),
  reveal: A(`<b style="font:900 36px Outfit;animation:wipe 2s infinite">REVEAL</b>`),
  iris: A(`<div style="position:absolute;inset:0;background:${K};animation:iris 2s infinite alternate"></div>`),
  whip: A(`<div style="width:100%;height:40px;background:linear-gradient(90deg,transparent,${R},transparent);filter:blur(6px);animation:mv .5s infinite alternate linear"></div>`),
  kinetic: A(`<div style="display:flex;gap:6px;overflow:hidden;font:900 26px Outfit">${['Words', 'that', 'move'].map((w, i) => `<span style="display:inline-block;animation:rise 2s ${i * .18}s infinite alternate both cubic-bezier(.2,.8,.2,1)">${w}</span>`).join('')}</div>`),
  stagger: A(`<div style="display:flex;gap:8px">${[0, 1, 2, 3, 4].map(i => `<i class="ball" style="width:16px;height:16px;animation:bounce 1.6s ${i * .1}s infinite"></i>`).join('')}</div>`),
  wiggle: A(`<b style="font:900 34px Outfit;display:inline-block;animation:wiggle .3s infinite steps(2)">wiggle</b>`),
  particles: A(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283; return `<i class="ball" style="position:absolute;width:8px;height:8px;--x:${Math.cos(a) * 80}px;--y:${Math.sin(a) * 50}px;animation:particle 1.4s ${(i % 3) * .1}s infinite ease-out"></i>`; }).join('')),
  parallax: `<div class="d" style="background:linear-gradient(#cfe8ff,#fff)"><svg viewBox="0 0 400 120" style="position:absolute;left:0;width:200%;height:100%;animation:par1 3s infinite alternate ease-in-out"><path d="M0 120L60 50L120 120L200 40L280 120L360 60L400 120Z" fill="#c7d2dd"/></svg><svg viewBox="0 0 400 120" style="position:absolute;left:0;width:200%;height:100%;animation:par2 3s infinite alternate ease-in-out"><path d="M0 120L40 80L90 120L150 70L220 120L300 85L400 120Z" fill="${K}"/></svg></div>`,
  stop: A(`<i style="width:30px;height:30px;background:${R};animation:stopm 1.2s infinite"></i>`),
  onion: A(`<div style="display:flex;gap:2px">${[.15, .3, .5, 1, .5, .3].map((o, i) => `<i class="ball" style="opacity:${o};background:${i < 3 ? '#1d6fe8' : i === 3 ? K : R}"></i>`).join('')}</div>`),
  draw: A(svg(`<path d="M40 80C40 20 100 20 100 60S160 100 160 40" fill="none" stroke="${R}" stroke-width="6" stroke-linecap="round" stroke-dasharray="400" style="animation:draw 2s infinite alternate ease-in-out"/>`)),
  orbit: A(`<i style="width:30px;height:30px;border-radius:6px;background:${K}"></i><i class="ball" style="position:absolute;animation:orbit 2.4s linear infinite"></i>`),
  slow: A(`<i class="track"></i><i class="mover ball" style="animation-duration:5s;animation-timing-function:linear"></i>`),
  pulse: A(`<i class="ball" style="width:36px;height:36px;animation:pulse .6s infinite"></i>`),
  bars: A(`<div style="display:flex;gap:8px;align-items:flex-end;height:70px">${[40, 70, 30, 60].map((h, i) => `<i style="width:20px;height:${h}px;background:${i === 1 ? R : K};transform-origin:bottom;animation:grow 2s ${i * .1}s infinite alternate"></i>`).join('')}</div>`),
};
const MOTION = { lowerthird: A(`<div style="position:absolute;left:12px;bottom:14px;display:grid;overflow:hidden"><b style="background:${R};color:#fff;padding:3px 10px;font-size:14px;animation:wipe 2.4s infinite">Alex Kim</b><span style="background:#fff;padding:2px 10px;font-size:11px;animation:wipe 2.4s .15s infinite">Creative director</span></div>`, 'linear-gradient(#9ab,#678)') };
const UI = {
  button: `<span style="display:block;width:82%;box-sizing:border-box;background:${K};color:#fff;border-radius:10px;padding:14px 0;text-align:center;font:600 15px Outfit">Use this in your agent →</span>`,
  button2: `<span style="display:block;width:82%;box-sizing:border-box;border:1.5px solid ${K};border-radius:10px;padding:13px 0;text-align:center;font:600 15px Outfit">Learn more</span>`,
  modal: `<div style="position:absolute;inset:0;background:rgba(0,0,0,.35);display:grid;place-items:center"><div class="uiw" style="width:62%"><b>Delete file?</b><div style="display:flex;gap:6px;justify-content:flex-end;margin-top:8px"><span style="font-size:11px">Cancel</span><span style="font-size:11px;color:#fff;background:${R};border-radius:6px;padding:1px 8px">Delete</span></div></div></div>`,
  toast: `<div class="uiw" style="position:absolute;bottom:12px;background:${K};color:#fff;border-radius:999px;animation:fadein 2.6s infinite">✓ Saved to library</div>`,
  tooltip: `<div style="display:grid;justify-items:center;gap:6px"><span style="background:${K};color:#fff;font-size:11px;padding:3px 8px;border-radius:6px">Copy link</span><span style="width:34px;height:34px;border-radius:10px;border:1px solid #ccc;background:#fff;display:grid;place-items:center">🔗</span></div>`,
  sheet: `<div style="position:absolute;left:30%;right:30%;top:6px;bottom:0;background:#ddd;border-radius:14px 14px 0 0"><div style="position:absolute;inset:auto 0 0;height:56%;background:#fff;border-radius:14px 14px 0 0;box-shadow:0 -4px 12px rgba(0,0,0,.1)"><i style="display:block;width:24px;height:3px;background:#ccc;border-radius:2px;margin:6px auto"></i></div></div>`,
  drawer: `<div style="position:absolute;inset:0;background:#eee"><div style="position:absolute;left:0;top:0;bottom:0;width:38%;background:#fff;box-shadow:4px 0 12px rgba(0,0,0,.1);padding:10px;display:grid;gap:6px;align-content:start">${'<i style="height:6px;background:#ddd;border-radius:3px"></i>'.repeat(4)}</div></div>`,
  banner: `<div style="position:absolute;top:0;left:0;right:0;background:#fff4d6;border-bottom:1px solid #f0d58c;padding:8px 12px;font-size:12px">⚠ Your trial ends in 3 days.</div>`,
  progress: `<div style="width:70%;height:8px;background:#e4e4e1;border-radius:4px;overflow:hidden"><i style="display:block;height:100%;width:100%;background:${R};transform-origin:left;animation:grow 2s infinite alternate;transform:scaleX(.6)"></i></div>`,
  spinner: `<i style="width:36px;height:36px;border:4px solid #e4e4e1;border-top-color:${R};border-radius:50%;animation:spin .8s linear infinite"></i>`,
  tabs: `<div style="display:flex;gap:2px;background:#e9e9e6;border-radius:999px;padding:3px;font-size:12px"><span style="background:#fff;border-radius:999px;padding:5px 12px;font-weight:600">Week</span><span style="padding:5px 12px">Month</span><span style="padding:5px 12px">Year</span></div>`,
  search: `<div style="width:76%;display:flex;gap:6px;align-items:center;background:#fff;border:1px solid #ccc;border-radius:999px;padding:8px 12px;font-size:12px;color:#888">🔍 Search…</div>`,
  field: `<div style="width:70%;display:grid;gap:4px;font-size:11px"><span>Email</span><span style="background:#fff;border:1.5px solid ${K};border-radius:8px;padding:7px 9px;color:#999">you@example.com</span></div>`,
  pricing: `<div style="display:flex;gap:6px;align-items:end">${['$0', '$12', '$29'].map((p, i) => `<div class="uiw" style="padding:8px;${i === 1 ? `border:2px solid ${R};padding-bottom:16px` : ''}"><b>${p}</b><div style="font-size:9px;color:#888">/month</div></div>`).join('')}</div>`,
  stat: `<div style="display:flex;gap:6px">${[['Visits', '12.4k'], ['Sales', '+18%']].map(([l, v], i) => `<div class="uiw"><div style="font-size:10px;color:#888">${l}</div><b style="font-size:20px;color:${i ? R : K}">${v}</b></div>`).join('')}</div>`,
  empty: `<div style="text-align:center;font-size:12px;color:#888"><div style="font-size:30px">📭</div>Nothing here yet</div>`,
  divider: `<div style="width:70%;display:grid;gap:10px;font-size:12px"><span>Section one</span><hr style="border:0;border-top:1px solid #ccc;margin:0"><span>Section two</span></div>`,
  chip: `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font-size:12px">${['Design', 'Motion', 'UI'].map((t, i) => `<span style="padding:4px 10px;border-radius:999px;${i ? 'background:#fff;border:1px solid #ccc' : `background:${K};color:#fff`}">${t}</span>`).join('')}</div>`,
  badge: `<div style="position:relative"><span style="font-size:30px">🔔</span><b style="position:absolute;right:-6px;top:-2px;background:${R};color:#fff;font-size:10px;border-radius:999px;padding:1px 6px">3</b></div>`,
  stars: `<span style="font-size:26px;color:${R};letter-spacing:2px">★★★★<span style="color:#ccc">★</span></span>`,
  pagination: `<div style="display:flex;gap:4px;font-size:12px">${['‹', '1', '2', '3', '…', '9', '›'].map(t => `<span style="min-width:24px;height:24px;display:grid;place-items:center;border-radius:6px;${t === '2' ? `background:${K};color:#fff` : 'background:#fff;border:1px solid #ddd'}">${t}</span>`).join('')}</div>`,
  steps: `<div style="display:flex;align-items:center;gap:0;font-size:11px">${[1, 2, 3, 4].map(n => `<span style="width:24px;height:24px;border-radius:50%;display:grid;place-items:center;${n < 3 ? `background:${R};color:#fff` : 'background:#fff;border:1.5px solid #ccc'}">${n}</span>${n < 4 ? `<i style="width:22px;height:2px;background:${n < 2 ? R : '#ccc'}"></i>` : ''}`).join('')}</div>`,
  hero: `<div style="position:absolute;inset:10px;background:#fff;border-radius:8px;display:grid;grid-template-columns:1.2fr 1fr;gap:8px;padding:12px;align-items:center"><div><b style="font:800 15px/1.05 Outfit;display:block">Design faster.</b><span style="font-size:8px;color:#888">Short supporting line</span><br><span style="display:inline-block;margin-top:5px;font-size:8px;background:${R};color:#fff;border-radius:999px;padding:2px 8px">Start free</span></div><i style="height:60px;border-radius:6px;background:linear-gradient(135deg,#ffd2ce,${R})"></i></div>`,
  navbar: `<div style="position:absolute;top:10px;left:10px;right:10px;background:#fff;border-radius:8px;padding:8px 10px;display:flex;gap:10px;align-items:center;font-size:10px"><b style="font-size:12px">logo</b><span style="flex:1"></span><span>Product</span><span>Pricing</span><span style="background:${K};color:#fff;border-radius:999px;padding:2px 8px">Sign up</span></div>`,
  testimonial: `<div class="uiw" style="width:72%;font-size:11px">“Saved us hours every week.”<div style="display:flex;gap:6px;align-items:center;margin-top:6px"><i style="width:18px;height:18px;border-radius:50%;background:#f4b9b4"></i><b style="font-size:10px">Sam, Founder</b></div></div>`,
  features: `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:86%">${[0, 1, 2].map(i => `<div class="uiw" style="padding:8px"><i style="display:block;width:14px;height:14px;border-radius:4px;background:${i === 1 ? R : K};margin-bottom:6px"></i><i style="display:block;height:4px;background:#ddd;margin-bottom:3px"></i><i style="display:block;height:4px;width:60%;background:#eee"></i></div>`).join('')}</div>`,
  logos: `<div style="display:flex;gap:14px;font:800 14px Outfit;color:#999">${['acme', 'nova', 'flux', 'kite'].map(t => `<span>${t}</span>`).join('')}</div>`,
  toggle: `<label style="display:flex;gap:8px;align-items:center;font-size:13px"><i style="width:40px;height:22px;border-radius:999px;background:${R};position:relative"><i style="position:absolute;right:2px;top:2px;width:18px;height:18px;border-radius:50%;background:#fff"></i></i>Notifications</label>`,
  check: `<div style="display:grid;gap:6px;font-size:13px"><span>☑ Newsletter</span><span>◉ Monthly ○ Yearly</span></div>`,
  slider: `<input type="range" value="60" style="width:70%;accent-color:${R}" aria-label="Example slider">`,
  avatar: `<div style="display:flex">${['#f4b9b4', '#b4d8f4', '#c9f4b4', '#f4e3b4'].map((c, i) => `<i style="width:36px;height:36px;border-radius:50%;background:${c};border:3px solid #fff;margin-left:${i ? -10 : 0}px"></i>`).join('')}</div>`,
  accordion: `<div style="width:76%;font-size:12px;display:grid;gap:4px">${['What is it?', 'How much?'].map((q, i) => `<div class="uiw" style="padding:7px 10px"><b>${q}</b> <span style="float:right">${i ? '+' : '−'}</span>${i ? '' : '<div style="color:#888;font-size:10px">An answer revealed on demand.</div>'}</div>`).join('')}</div>`,
  skeleton: `<div style="width:76%;display:grid;gap:6px">${[100, 80, 60].map(w => `<i style="height:10px;width:${w}%;border-radius:5px;background:linear-gradient(90deg,#e6e6e3,#f5f5f3,#e6e6e3) 0 0/200px 100%;animation:skel 1.2s infinite linear"></i>`).join('')}</div>`,
  icons: `<div style="display:flex;gap:12px">${['M4 12h16M12 4v16', 'M5 5l14 14M19 5L5 19', 'M4 10l8-6 8 6v10H4z'].map(d => `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="${K}" stroke-width="2"><path d="${d}"/></svg>`).join('')}</div>`,
  dark: `<div style="display:flex;gap:6px"><div class="uiw">Light</div><div class="uiw" style="background:#111;color:#fff">Dark</div></div>`,
  radius: `<div style="display:flex;gap:8px">${[0, 6, 14, 999].map(r => `<i style="width:34px;height:34px;background:${K};border-radius:${r}px"></i>`).join('')}</div>`,
  fab: `<div style="position:absolute;inset:10px 30%;background:#fff;border-radius:10px"><b style="position:absolute;right:8px;bottom:8px;width:34px;height:34px;border-radius:50%;background:${R};color:#fff;display:grid;place-items:center;font-size:20px;box-shadow:0 4px 10px rgba(0,0,0,.2)">+</b></div>`,
  carousel: `<div style="display:flex;gap:6px;align-items:center"><span>‹</span>${[.5, 1, .5].map(o => `<i style="width:${o === 1 ? 70 : 40}px;height:${o === 1 ? 60 : 44}px;border-radius:8px;background:${R};opacity:${o}"></i>`).join('')}<span>›</span></div>`,
  breadcrumb: `<span style="font-size:13px;color:#888">Home › Tools › <b style="color:${K}">Vocabulary</b></span>`,
  focus: `<span style="display:inline-block;border:1px solid #ccc;border-radius:8px;padding:8px 14px;outline:3px solid ${R};outline-offset:3px">Focused</span>`,
};
const swatch = v => {
  if (v === 'wheel') return `<div class="d"><i style="width:84px;height:84px;border-radius:50%;background:conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red)"></i></div>`;
  if (v === '6030') return `<div class="sw"><i style="flex:6;background:#f3efe6"></i><i style="flex:3;background:${K}"></i><i style="flex:1;background:${R}"></i></div>`;
  return `<div class="sw">${v.split(',').map(c => `<i style="background:${c}" title="${c}"></i>`).join('')}</div>`;
};
/* ---------- topic scenes: code-drawn art for words with no exact demo (owner 2026-12-18: no photos) ---------- */
const an = (a, v, d = 2.4, x = '') => `<animate attributeName="${a}" values="${v}" dur="${d}s" repeatCount="indefinite" ${x}/>`;
const tx = (s, x = 100, y = 112, z = 11, f = K, w = 700) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Outfit" font-size="${z}" font-weight="${w}" fill="${f}">${esc(s.length > 24 ? s.slice(0, 23) + '…' : s)}</text>`;
const lines = (x, y, n, w, gap = 7, c = '#cfcfcb') => Array.from({ length: n }, (_, i) => rr(x, y + i * gap, i === n - 1 ? w * .6 : w, 3, c, 'rx="1.5"')).join('');
const phone = b => svg(rr(74, 4, 52, 98, '#fff', `rx="9" stroke="${K}" stroke-width="2"`) + b);
const win = b => svg(rr(30, 10, 140, 88, '#fff', 'rx="6" stroke="#d6d6d3"') + rr(30, 10, 140, 12, '#f1f1ef', 'rx="6"') + [38, 45, 52].map(x => `<circle cx="${x}" cy="16" r="2" fill="#ccc"/>`).join('') + b);
const SCENE = {
  'Printing & presses': t => svg(`<circle cx="70" cy="44" r="22" fill="#e4e4e1" stroke="${K}" stroke-width="2"><animateTransform attributeName="transform" type="rotate" from="0 70 44" to="360 70 44" dur="3s" repeatCount="indefinite"/></circle><line x1="70" y1="22" x2="70" y2="66" stroke="${K}" stroke-width="2"><animateTransform attributeName="transform" type="rotate" from="0 70 44" to="360 70 44" dur="3s" repeatCount="indefinite"/></line><circle cx="130" cy="44" r="22" fill="${R}"><animateTransform attributeName="transform" type="rotate" from="0 130 44" to="-360 130 44" dur="3s" repeatCount="indefinite"/></circle>` + `<g>${rr(20, 64, 50, 26, '#fff', 'stroke="#ccc"')}${rr(26, 70, 20, 4, R)}${lines(26, 78, 2, 36)}${an('transform', '0;130', 3, 'attributeType="XML" type="translate"').replace('animate ', 'animateTransform ')}</g>` + tx(t, 100, 110)),
  'Books & binding': t => svg(`<path d="M100 26C80 18 52 18 36 24V94C52 88 80 88 100 96Z" fill="#fff" stroke="${K}" stroke-width="2"/><path d="M100 26C120 18 148 18 164 24V94C148 88 120 88 100 96Z" fill="#fff" stroke="${K}" stroke-width="2"/>` + lines(46, 36, 6, 42, 8) + lines(110, 36, 6, 42, 8) + `<path d="M100 26C120 18 148 18 164 24V94C148 88 120 88 100 96Z" fill="${R}" opacity=".9">${an('d', 'M100 26C120 18 148 18 164 24V94C148 88 120 88 100 96Z;M100 26C100 18 100 18 100 24V94C100 88 100 88 100 96Z;M100 26C80 18 52 18 36 24V94C52 88 80 88 100 96Z', 3, 'keyTimes="0;.5;1"')}</path>` + tx(t, 100, 114)),
  'Paper & finishes': t => svg(`<defs><linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><g transform="skewX(-12)">${rr(70, 14, 80, 76, '#f1ece2', 'stroke="#d8d0bf"')}${rr(64, 20, 80, 76, '#fbfaf6', 'stroke="#d6d6d3"')}${rr(40, 20, 30, 76, 'url(#sh)')}<animateTransform attributeName="transform" type="skewX" values="-12;-12" dur="1s"/></g><rect x="40" y="20" width="26" height="76" fill="url(#sh)" transform="skewX(-12)">${an('x', '40;150', 2.6)}</rect>` + tx(t, 100, 114)),
  'Publishing & editorial': t => svg(rr(36, 10, 64, 88, '#fff', 'stroke="#d6d6d3"') + rr(100, 10, 64, 88, '#fff', 'stroke="#d6d6d3"') + `<text x="42" y="32" font-family="Outfit" font-size="15" font-weight="800" fill="${K}" ${t.length > 6 ? 'textLength="52" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(t.slice(0, 12))}</text>` + lines(42, 40, 7, 52, 7) + rr(106, 16, 52, 40, R) + lines(106, 62, 4, 52, 7) + `<line x1="100" y1="10" x2="100" y2="98" stroke="#bbb"/>` + tx(t, 100, 114)),
  'Print colour & ink': t => svg([['#00a8e8', 70], ['#e6007e', 90], ['#ffe600', 110], [K, 130]].map(([c, x], i) => `<circle cx="${x}" cy="50" r="22" fill="${c}" style="mix-blend-mode:multiply">${an('cy', '50;44;50', 2, `begin="${i * .2}s"`)}</circle>`).join('') + tx(t, 100, 106)),
  'Prepress & files': t => svg(rr(62, 18, 76, 70, '#fff', 'stroke="#d6d6d3"') + rr(70, 26, 60, 54, R, 'opacity=".9"') + [[62, 18, -1, -1], [138, 18, 1, -1], [62, 88, -1, 1], [138, 88, 1, 1]].map(([x, y, a, b]) => `<path d="M${x + a * 4} ${y}h${a * 14}M${x} ${y + b * 4}v${b * 14}" stroke="${K}" stroke-width="1"/>`).join('') + `<circle cx="100" cy="53" r="12" fill="none" stroke="#fff" stroke-width="1"/><path d="M84 53h32M100 37v32" stroke="#fff"/>` + tx(t, 100, 112)),
  'Folds & cutting': t => svg(`<path d="M50 20H100V90H50Z" fill="#f3f3f1" stroke="#999"/><path d="M100 20H150V90H100Z" fill="#fff" stroke="${K}" stroke-width="1.5">${an('d', 'M100 20H150V90H100Z;M100 20H100V90H100Z;M100 20H150V90H100Z', 2.6)}</path><line x1="100" y1="16" x2="100" y2="94" stroke="${R}" stroke-dasharray="3 3"/>` + tx(t, 100, 110)),
  'UX research': t => svg([[40, 18, '#ffe066', -4], [84, 24, '#ffb3ac', 3], [128, 16, '#b8e0ff', -2], [58, 58, '#c9f2c7', 2], [106, 60, '#ffe066', -3]].map(([x, y, c, r], i) => `<g transform="rotate(${r} ${x + 16} ${y + 16})"><rect x="${x}" y="${y}" width="32" height="32" fill="${c}">${an('y', `${y};${y - 3};${y}`, 2, `begin="${i * .3}s"`)}</rect></g>`).join('') + tx(t, 100, 112)),
  'Typography': t => svg(`<line x1="20" y1="70" x2="180" y2="70" stroke="${R}" stroke-width=".8"/><line x1="20" y1="46" x2="180" y2="46" stroke="#bbb" stroke-dasharray="2 2"/><line x1="20" y1="34" x2="180" y2="34" stroke="#bbb" stroke-dasharray="2 2"/><text x="100" y="70" text-anchor="middle" font-family="Outfit" font-size="44" font-weight="800" fill="${K}">${esc(t.slice(0, 2))}<tspan fill="${R}">${esc(t.slice(2, 3))}</tspan></text>` + tx(t, 100, 104, 11, '#555', 500)),
  'Information architecture': t => svg(`<path d="M100 26V40M50 40H150M50 40V56M100 40V56M150 40V56M50 70V82M30 82H70M30 82V90M70 82V90" stroke="#999" fill="none"/>` + rr(84, 12, 32, 14, R, 'rx="3"') + [50, 100, 150].map((x, i) => rr(x - 16, 56, 32, 14, i ? '#e4e4e1' : K, 'rx="3"')).join('') + [30, 70].map(x => rr(x - 12, 90, 24, 10, '#e4e4e1', 'rx="3"')).join('') + `<circle r="3" fill="${R}"><animateMotion path="M100 19V48H50V63V86H30V95" dur="3s" repeatCount="indefinite"/></circle>` + tx(t, 140, 100, 10)),
  'Accessibility': t => svg(`<circle cx="100" cy="46" r="34" fill="#fff" stroke="${K}" stroke-width="3"/><circle cx="100" cy="28" r="5" fill="${K}"/><path d="M78 38H122M100 38V58L88 74M100 58L112 74" stroke="${K}" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="100" cy="46" r="40" fill="none" stroke="${R}" stroke-width="3">${an('r', '38;44;38', 1.6)}${an('opacity', '1;.2;1', 1.6)}</circle>` + tx(t, 100, 108)),
  'Forms & input': t => svg(`<text x="40" y="34" font-family="Outfit" font-size="10" font-weight="600" fill="${K}">${esc(t.slice(0, 26))}</text>` + rr(40, 40, 120, 24, '#fff', `rx="5" stroke="${K}" stroke-width="1.5"`) + `<rect x="48" y="46" width="1.5" height="12" fill="${R}">${an('opacity', '1;0;1', 1)}</rect>` + rr(40, 74, 54, 20, K, 'rx="5"') + `<text x="67" y="88" text-anchor="middle" font-family="Outfit" font-size="9" fill="#fff" font-weight="600">Submit</text>`),
  'UX writing': t => svg(rr(30, 16, 110, 34, '#f1f1ef', 'rx="12"') + `<text x="40" y="37" font-family="Outfit" font-size="10" fill="${K}">${esc(t.slice(0, 22))}</text>` + `<g>${rr(70, 58, 100, 30, R, 'rx="12"')}<text x="82" y="77" font-family="Outfit" font-size="10" fill="#fff" font-weight="600">Got it, thanks!</text>${an('opacity', '0;0;1;1', 3, 'keyTimes="0;.3;.45;1"')}</g>`),
  'Responsive layout': t => svg(`<rect x="20" y="14" width="160" height="80" fill="#fff" stroke="${K}" stroke-width="2" rx="5">${an('width', '160;46;160', 4)}${an('x', '20;77;20', 4)}</rect><rect x="28" y="24" width="68" height="60" fill="${R}" rx="2">${an('width', '68;30;68', 4)}${an('x', '28;85;28', 4)}${an('height', '60;28;60', 4)}</rect><rect x="104" y="24" width="68" height="60" fill="#e4e4e1" rx="2">${an('width', '68;30;68', 4)}${an('x', '104;85;104', 4)}${an('y', '24;56;24', 4)}${an('height', '60;28;60', 4)}</rect>` + tx(t, 100, 112)),
  'Design systems': t => svg([[30, R, 'rx="12"'], [76, K, 'rx="4"'], [122, '#fff', 'rx="4" stroke="#0a0a0a" stroke-width="1.5"']].map(([x, c, o], i) => `<rect x="${x}" y="20" width="40" height="22" fill="${c}" ${o}>${an('y', '20;16;20', 2, `begin="${i * .25}s"`)}</rect>`).join('') + [30, 56, 82, 108, 134].map((x, i) => `<circle cx="${x + 12}" cy="66" r="9" fill="${['#E8261C', '#ff8a80', '#0a0a0a', '#888', '#e4e4e1'][i]}"/>`).join('') + tx(t, 100, 106)),
  'Design psychology': t => svg(`<path d="M100 18C74 18 58 36 60 58C62 78 80 90 100 90C120 90 138 78 140 58C142 36 126 18 100 18Z" fill="#fbe7e5" stroke="${K}" stroke-width="2"/><path d="M100 22V88M80 36C90 42 90 52 80 58M120 36C110 42 110 52 120 58M74 70C84 66 92 72 96 78M126 70C116 66 108 72 104 78" fill="none" stroke="${K}" stroke-width="1.5"/><circle cx="100" cy="54" r="5" fill="${R}">${an('r', '4;8;4', 1.4)}</circle>` + tx(t, 100, 110)),
  'Layout & composition': t => page([0, 1, 2, 3].map(i => rr(58 + i * 22, 14, 18, 92, '#fbe7e5')).join('') + `<rect x="58" y="20" width="62" height="30" fill="${R}">${an('width', '62;84;62', 3)}</rect>` + lines(58, 58, 4, 84, 8)),
  'Navigation': t => win(rr(30, 22, 140, 14, K) + ['Home', 'Work', 'About'].map((s, i) => `<text x="${46 + i * 32}" y="32" font-family="Outfit" font-size="7" fill="#fff">${s}</text>`).join('') + `<rect x="44" y="34" width="22" height="2" fill="${R}">${an('x', '44;76;108;44', 3)}</rect>` + `<text x="100" y="66" text-anchor="middle" font-family="Outfit" font-size="11" font-weight="700" fill="${K}">${esc(t.slice(0, 22))}</text>` + lines(56, 76, 2, 88)),
  'States & feedback': t => svg(rr(46, 26, 108, 56, '#fff', `rx="8" stroke="#d6d6d3"`) + `<circle cx="66" cy="54" r="10" fill="${R}">${an('r', '9;11;9', 1.2)}</circle><path d="M61 54l4 4 7-8" stroke="#fff" stroke-width="2" fill="none"/>` + `<text x="84" y="52" font-family="Outfit" font-size="9" font-weight="700" fill="${K}">${esc(t.slice(0, 13))}</text>` + lines(84, 58, 2, 56, 6)),
  'Imagery & photography': t => svg(rr(40, 12, 120, 82, '#cfe3f5', 'rx="4"') + `<circle cx="132" cy="34" r="10" fill="${R}">${an('cy', '40;30;40', 4)}</circle><path d="M40 94L80 48L108 78L124 62L160 94Z" fill="${K}"/>` + tx(t, 100, 112)),
  'Patterns & interaction': t => phone(lines(84, 18, 8, 32, 9) + `<circle cx="100" cy="70" r="7" fill="${R}" opacity=".7">${an('cy', '80;30;80', 2)}${an('r', '6;9;6', 2)}</circle>` + tx(t, 100, 116, 10)),
  'Components': t => svg(rr(40, 24, 120, 60, '#fff', 'rx="8" stroke="#d6d6d3"') + `<path d="M50 30l6-6 6 6-6 6z" fill="${R}"/>` + `<text x="100" y="58" text-anchor="middle" font-family="Outfit" font-size="12" font-weight="700" fill="${K}">${esc(t.slice(0, 18))}</text>` + `<rect x="40" y="24" width="120" height="60" fill="none" rx="8" stroke="${R}" stroke-dasharray="4 3">${an('stroke-dashoffset', '0;14', 1)}</rect>`),
  'Colour': t => svg(Array.from({ length: 7 }, (_, i) => rr(30 + i * 20, 24, 20, 56, `hsl(4 ${80 - i * 6}% ${20 + i * 11}%)`)).join('') + tx(t, 100, 104)),
};
/* exact drawings for words whose meaning is one clear picture */
const KW = [
  [/cmyk|cmy\b|four.colour|process colou?r/i, t => SCENE['Print colour & ink'](t)],
  [/crop mark|trim mark|registration/i, t => SCENE['Prepress & files'](t)],
  [/accordion|concertina|z.fold|zig/i, () => svg([0, 1, 2, 3].map(i => `<path d="M${40 + i * 30} 30L${70 + i * 30} ${i % 2 ? 30 : 40}V${i % 2 ? 90 : 100}L${40 + i * 30} 90Z" fill="${i % 2 ? '#fff' : '#f1f1ef'}" stroke="${K}">${an('transform', '', 1)}</path>`).join('').replace(/<animate[^>]*\/>/g, '') + `<animateTransform attributeName="transform" type="scale" values="1 1;.4 1;1 1" dur="3s" repeatCount="indefinite" additive="sum"/>`)],
  [/\bcut\b|cutting|shears|guillotine|trim\b/i, () => svg(rr(40, 30, 120, 50, '#fff', 'stroke="#ccc"') + `<line x1="100" y1="20" x2="100" y2="90" stroke="${R}" stroke-dasharray="4 3"/><path d="M92 20l8 10 8-10" fill="${K}">${an('transform', '', 1)}</path><g><path d="M94 8l6 10 6-10M100 18v4" stroke="${K}" stroke-width="2" fill="none"/><animateTransform attributeName="transform" type="translate" values="0 0;0 66;0 0" dur="2.4s" repeatCount="indefinite"/></g>`.replace(/<animate attributeName="transform"[^>]*\/>/g, ''))],
  [/swipe/i, () => phone(`<rect x="80" y="30" width="40" height="44" fill="${R}" rx="4"><animate attributeName="x" values="80;150;80" dur="2s" repeatCount="indefinite"/></rect>`)],
  [/pull to refresh/i, () => phone(`<circle cx="100" cy="24" r="6" fill="none" stroke="${R}" stroke-width="2" stroke-dasharray="20 10"><animateTransform attributeName="transform" type="rotate" from="0 100 24" to="360 100 24" dur="1s" repeatCount="indefinite"/></circle>` + lines(84, 40, 6, 32, 9))],
  [/pinch|zoom/i, () => phone(`<rect x="90" y="44" width="20" height="20" fill="${R}"><animate attributeName="width" values="20;40;20" dur="2s" repeatCount="indefinite"/><animate attributeName="x" values="90;80;90" dur="2s" repeatCount="indefinite"/><animate attributeName="height" values="20;40;20" dur="2s" repeatCount="indefinite"/><animate attributeName="y" values="44;34;44" dur="2s" repeatCount="indefinite"/></rect>`)],
  [/drag and drop|drop zone|file upload/i, () => svg(rr(110, 30, 60, 50, '#fff', `rx="6" stroke="${R}" stroke-dasharray="4 3"`) + `<rect x="30" y="40" width="30" height="30" fill="${K}" rx="4"><animate attributeName="x" values="30;125;125;30" keyTimes="0;.5;.8;1" dur="3s" repeatCount="indefinite"/></rect>`)],
  [/breadcrumb/i, () => svg(`<text x="100" y="64" text-anchor="middle" font-family="Outfit" font-size="12" fill="#888">Home › Shop › <tspan fill="${K}" font-weight="700">Shoes</tspan></text>`)],
  [/spinner|loading/i, () => svg(`<circle cx="100" cy="56" r="18" fill="none" stroke="#e4e4e1" stroke-width="5"/><circle cx="100" cy="56" r="18" fill="none" stroke="${R}" stroke-width="5" stroke-dasharray="30 90"><animateTransform attributeName="transform" type="rotate" from="0 100 56" to="360 100 56" dur=".9s" repeatCount="indefinite"/></circle>`)],
  [/braille/i, () => svg([0, 1, 2, 3].map(c => [0, 1, 2].map(r => [0, 1].map(k => ((c * 7 + r * 3 + k) % 3) ? `<circle cx="${60 + c * 24 + k * 9}" cy="${40 + r * 12}" r="3.5" fill="${K}"/>` : '').join('')).join('')).join(''))],
  [/envelope/i, () => svg(rr(50, 30, 100, 60, '#fff', `stroke="${K}" stroke-width="2"`) + `<path d="M50 30L100 66L150 30" fill="none" stroke="${R}" stroke-width="2"/>`)],
  [/die cut|die-cut|\bdie\b|cut out/i, () => svg(rr(40, 20, 120, 76, '#fff', 'stroke="#ccc"') + `<path d="M100 32C120 32 130 48 120 62L100 84L80 62C70 48 80 32 100 32Z" fill="none" stroke="${R}" stroke-width="2" stroke-dasharray="5 3">${an('stroke-dashoffset', '0;16', 1)}</path>`)],
];
/* ---------- word motifs: picked from the word and its definition, so neighbours never share one picture ---------- */
const g = (b, a = '') => `<g>${b}${a}</g>`;
const rot = (cx, cy, d = 3) => `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="${d}s" repeatCount="indefinite"/>`;
const bob = (d = 2, y = 4) => `<animateTransform attributeName="transform" type="translate" values="0 0;0 -${y};0 0" dur="${d}s" repeatCount="indefinite"/>`;
const sheet = (x, y, w, h, f = '#fff') => rr(x, y, w, h, f, 'stroke="#cfcfcb"');
const MOTIF = [
  // books & binding
  [/glue|adhesive|pva|pur|eva|gum|pasting|ethylene|polyvinyl|polyurethane|cold glue|hot glue|white glue/i, () => rr(70, 30, 60, 50, '#fff', 'stroke="#ccc"') + rr(70, 30, 8, 50, '#f5d36b') + `<path d="M120 10q6 10 0 16q-6-6 0-16z" fill="#f5d36b">${an('transform', '', 1)}</path><circle cx="120" cy="30" r="3" fill="#f5d36b">${an('cy', '24;40;24', 1.6)}</circle>`.replace(/<animate attributeName="transform"[^>]*\/>/, '')],
  [/thread|sew|smyth|singer|stitch and knot|lace/i, () => [0, 1, 2, 3].map(i => sheet(70 + i * 3, 20 + i * 3, 50, 60)).join('') + `<path d="M84 24V86" stroke="${R}" stroke-width="2" stroke-dasharray="6 5">${an('stroke-dashoffset', '0;22', 1)}</path><path d="M84 86c20 10 40-6 56 4" stroke="${R}" fill="none" stroke-width="1.5"/>`],
  [/staple|stapler|wire stitch|saddle|side stitch/i, () => `<path d="M60 70L100 50L140 70L100 90Z" fill="#fff" stroke="#999"/><path d="M100 50V90" stroke="#ccc"/><path d="M94 62h12v4M94 76h12v4" stroke="${K}" stroke-width="2.5" fill="none"><animate attributeName="opacity" values="0;1;1" dur="2s" repeatCount="indefinite"/></path>`],
  [/spiral|wire-o|rings|binder/i, () => rr(66, 24, 70, 64, '#fff', 'stroke="#ccc"') + Array.from({ length: 7 }, (_, i) => `<ellipse cx="66" cy="${30 + i * 9}" rx="6" ry="3.5" fill="none" stroke="${K}" stroke-width="2"/>`).join('')],
  [/spine|flat spine|rounded spine|hollow|backlining|spine piece|\bback\b/i, () => `<path d="M80 20h40v80h-40z" fill="${K}"/><path d="M80 20q-10 40 0 80" fill="none" stroke="${R}" stroke-width="3"/><text x="100" y="60" text-anchor="middle" font-family="Outfit" font-size="8" fill="#fff" transform="rotate(90 100 60)">TITLE</text>`],
  [/dust jacket|wrapper|belly band|cover|flap|turn-in|covering|front\b|front page|back cover/i, () => rr(76, 16, 52, 76, R) + rr(76, 60, 52, 10, '#fff') + `<rect x="128" y="16" width="16" height="76" fill="#b81d15">${an('width', '16;4;16', 3)}</rect>` + `<text x="102" y="40" text-anchor="middle" font-family="Outfit" font-size="9" font-weight="800" fill="#fff">BOOK</text>`],
  [/hardcover|bound in boards|board\b|boards/i, () => rr(66, 18, 70, 78, '#3a3a3a', 'rx="3"') + rr(62, 22, 70, 78, K, 'rx="3"') + rr(72, 40, 50, 4, '#d4af37')],
  [/paperback|pocket book|flexibound|otabind|lay-flat|swiss/i, () => `<path d="M60 30q40-10 80 0v60q-40-10-80 0z" fill="#fff" stroke="${K}" stroke-width="1.5"><animate attributeName="d" values="M60 30q40-10 80 0v60q-40-10-80 0z;M60 34q40 6 80 0v60q-40 6-80 0z;M60 30q40-10 80 0v60q-40-10-80 0z" dur="2.4s" repeatCount="indefinite"/></path>`],
  [/gild|gilt|gold|foil|stamping/i, () => rr(66, 22, 68, 72, K, 'rx="3"') + `<defs><linearGradient id="gd"><stop offset="0" stop-color="#b8860b"/><stop offset=".5" stop-color="#ffe9a0"/><stop offset="1" stop-color="#b8860b"/></linearGradient></defs><rect x="76" y="44" width="48" height="10" fill="url(#gd)"><animate attributeName="opacity" values=".6;1;.6" dur="1.6s" repeatCount="indefinite"/></rect>`],
  [/marbl/i, () => `<defs><pattern id="mb" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 12q6-10 12 0t12 0" stroke="${R}" fill="none" stroke-width="3"/><path d="M0 20q6-6 12 0t12 0" stroke="#1d3d6e" fill="none" stroke-width="2"/></pattern></defs><rect x="60" y="20" width="80" height="70" fill="#f3ead8"/><rect x="60" y="20" width="80" height="70" fill="url(#mb)"><animate attributeName="x" values="60;54;60" dur="3s" repeatCount="indefinite"/></rect>`],
  [/edge|fore-edge|top-edge|bottom-edge|head\b|tail\b|headband|tailband/i, () => Array.from({ length: 8 }, (_, i) => rr(70, 30 + i * 6, 64, 4, i % 2 ? '#eee' : '#fff', 'stroke="#ddd"')).join('') + `<rect x="130" y="30" width="5" height="46" fill="${R}">${an('opacity', '.3;1;.3', 1.6)}</rect>`],
  [/endpaper|tip-in|tip-on|insert|free-standing|inserted|inserting/i, () => sheet(60, 24, 50, 66) + sheet(110, 24, 50, 66) + `<rect x="96" y="30" width="30" height="54" fill="${R}" opacity=".85">${an('y', '10;30;30', 2.4)}</rect>`],
  [/ribbon/i, () => `<path d="M60 30q40-10 80 0v60q-40-10-80 0z" fill="#fff" stroke="${K}"/><path d="M104 22V100l-5-6-5 6V22" fill="${R}"/>`],
  [/slipcase/i, () => `<path d="M70 30h60v64H70z" fill="none" stroke="${K}" stroke-width="3"/><rect x="74" y="34" width="52" height="60" fill="${R}">${an('y', '34;14;34', 2.6)}</rect>`],
  [/rivet|eyelet|fasten|magnet|bolt|screw|joint|hinge|notch|omega|mobcap/i, () => rr(60, 30, 80, 56, '#fff', 'stroke="#ccc"') + [80, 120].map(x => `<circle cx="${x}" cy="58" r="7" fill="#999" stroke="${K}" stroke-width="2"/><circle cx="${x}" cy="58" r="2.5" fill="#fff"/>`).join('')],
  [/recto|right page|odd page/i, () => sheet(50, 20, 50, 74, '#f5f5f3') + sheet(100, 20, 50, 74) + `<text x="140" y="88" font-family="Outfit" font-size="10" font-weight="700" fill="${R}">1</text>`],
  [/verso|left page|even page/i, () => sheet(50, 20, 50, 74) + sheet(100, 20, 50, 74, '#f5f5f3') + `<text x="56" y="88" font-family="Outfit" font-size="10" font-weight="700" fill="${R}">2</text>`],
  [/pagin|page count|\bpage\b|spread/i, () => [0, 1, 2].map(i => `<g>${sheet(56 + i * 32, 24, 28, 40)}<text x="${70 + i * 32}" y="76" text-anchor="middle" font-family="Outfit" font-size="9" fill="${K}">${i * 2 + 1}</text></g>`).join('') + `<rect x="56" y="24" width="28" height="40" fill="${R}" opacity=".25">${an('x', '56;88;120;56', 3)}</rect>`],
  [/dummy|model\b|publication|book\b/i, () => [0, 1, 2].map(i => rr(66 + i * 4, 70 - i * 18, 70, 16, [R, K, '#999'][i], 'rx="2"')).join('')],
  [/index thumb|cut-in index|overhang/i, () => rr(60, 20, 76, 76, '#fff', 'stroke="#ccc"') + [0, 1, 2, 3].map(i => rr(134, 24 + i * 18, 8, 14, i === 1 ? R : '#ddd', 'rx="2"')).join('')],
  [/exposed binding|thread sealing|milled|stitch/i, () => [0, 1, 2, 3, 4].map(i => rr(64, 30 + i * 10, 72, 8, '#fff', 'stroke="#ccc"')).join('') + `<path d="M64 30V80" stroke="${R}" stroke-width="3" stroke-dasharray="3 3"/>`],
  // printing
  [/offset|blanket|roller|rotary|web-fed|press\b|printing unit|station|on press|calender/i, () => [60, 100, 140].map((x, i) => `<circle cx="${x}" cy="${i === 1 ? 36 : 56}" r="16" fill="${i === 1 ? R : '#e4e4e1'}" stroke="${K}" stroke-width="1.5"/><line x1="${x}" y1="${i === 1 ? 20 : 40}" x2="${x}" y2="${i === 1 ? 52 : 72}" stroke="${K}">${rot(x, i === 1 ? 36 : 56, 2)}</line>`).join('') + `<rect x="20" y="74" width="40" height="3" fill="${K}">${an('x', '20;160', 2.4)}</rect>`],
  [/letterpress|movable type|sort\b|type case|type cabinet|type metal|compositor|manual typesetting|chase|line of type|unlead/i, () => [...'TYPE'].map((c, i) => `<g>${rr(62 + i * 20, 34, 18, 28, '#bbb', 'stroke="#888"')}<text x="${71 + i * 20}" y="54" text-anchor="middle" font-family="Outfit" font-size="16" font-weight="800" fill="${K}" transform="scale(-1 1) translate(${-2 * (71 + i * 20)} 0)">${c}</text>${bob(2, i % 2 ? 3 : 0)}</g>`).join('')],
  [/linotype|intertype|monotype|mechanical typesetting|typesetting|photocomposition|phototypesetting|photosetter|digital composition|italtype|mecanorma/i, () => rr(62, 20, 76, 56, '#e4e4e1', 'rx="4"') + Array.from({ length: 12 }, (_, i) => rr(68 + (i % 6) * 11, 52 + Math.floor(i / 6) * 9, 8, 6, '#fff', 'rx="1"')).join('') + `<rect x="68" y="28" width="0" height="12" fill="${K}">${an('width', '0;62;62', 3)}</rect>`],
  [/screen print|mesh|flood/i, () => rr(56, 26, 88, 50, 'none', `stroke="${K}" stroke-width="4"`) + `<rect x="60" y="30" width="80" height="42" fill="url(#mh)"/><defs><pattern id="mh" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0L4 4" stroke="#bbb" stroke-width=".6"/></pattern></defs><rect x="60" y="20" width="4" height="62" fill="${R}">${an('x', '60;136;60', 2.4)}</rect>`],
  [/inkjet|plotter|digital print|printer\b/i, () => rr(56, 30, 88, 28, K, 'rx="5"') + sheet(66, 58, 68, 40) + `<rect x="70" y="62" width="0" height="4" fill="${R}">${an('width', '0;60;60', 2)}</rect>` + `<rect x="70" y="70" width="0" height="4" fill="#999">${an('width', '0;0;44;44', 2, 'keyTimes="0;.4;.8;1"')}</rect>`],
  [/flexo|anilox|cliché|clich/i, () => `<circle cx="100" cy="52" r="26" fill="none" stroke="${K}" stroke-width="2"/><circle cx="100" cy="52" r="26" fill="url(#cl)"/><defs><pattern id="cl" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.4" fill="${R}"/></pattern></defs><line x1="100" y1="26" x2="100" y2="78" stroke="${K}">${rot(100, 52, 3)}</line>`],
  [/intaglio|engrav|gravure|xylograph|zincograph|matrix|plate|computer to plate|computer to film|ozalid/i, () => rr(60, 26, 80, 54, '#c9a27a', 'rx="2"') + Array.from({ length: 6 }, (_, i) => `<path d="M68 ${34 + i * 7}q32 ${i % 2 ? 6 : -6} 64 0" stroke="#6b4423" fill="none"/>`).join('') + `<path d="M140 22l-30 30" stroke="${K}" stroke-width="3">${an('stroke-dasharray', '0 60;42 60', 2)}</path>`],
  [/lithograph|planographic|waterless|indirect|direct printing|countergraphism|graphism/i, () => rr(60, 26, 80, 54, '#d6e8f5') + `<circle cx="90" cy="52" r="14" fill="${K}"/>` + Array.from({ length: 5 }, (_, i) => `<circle cx="${115 + (i % 2) * 10}" cy="${34 + i * 9}" r="3" fill="#6aaee0">${an('r', '2;3.5;2', 1.4, `begin="${i * .2}s"`)}</circle>`).join('')],
  [/proof|preflight|counterproof|pdf/i, () => sheet(64, 16, 64, 80) + lines(72, 26, 5, 46, 9) + `<circle cx="128" cy="78" r="14" fill="${R}"/><path d="M121 78l5 5 9-10" stroke="#fff" stroke-width="2.5" fill="none"><animate attributeName="stroke-dasharray" values="0 30;30 0" dur="1.6s" repeatCount="indefinite"/></path>`],
  [/impos|in-octavo|in-quarto|in-sixteen|printer's spread|work and|gang run/i, () => rr(50, 16, 100, 80, '#fff', 'stroke="#999"') + Array.from({ length: 8 }, (_, i) => `<g>${rr(52 + (i % 4) * 24.5, 18 + Math.floor(i / 4) * 39, 23, 37, i === 3 ? '#fbe7e5' : '#f5f5f3')}<text x="${63 + (i % 4) * 24.5}" y="${40 + Math.floor(i / 4) * 39}" text-anchor="middle" font-family="Outfit" font-size="9" fill="${K}" ${i < 4 ? `transform="rotate(180 ${63 + (i % 4) * 24.5} 37)"` : ''}>${[5, 4, 1, 8, 6, 3, 2, 7][i]}</text></g>`).join('')],
  [/gather|collat|jog|dry rack|finishing|post-press|gluing machine/i, () => [0, 1, 2, 3, 4].map(i => `<rect x="70" y="${74 - i * 8}" width="60" height="7" fill="${i === 4 ? R : '#fff'}" stroke="#bbb">${i === 4 ? an('y', '20;42;42', 2) : ''}</rect>`).join('')],
  [/print run|split run|under-run|spoilage|leftover|run\b/i, () => `<text x="100" y="58" text-anchor="middle" font-family="Outfit" font-size="30" font-weight="800" fill="${K}">×<tspan fill="${R}">5,000</tspan></text>`],
  [/ink fountain|ink\b/i, () => `<path d="M80 30h40l-6 40h-28z" fill="#e4e4e1" stroke="${K}"/><path d="M86 52h28l-2 18h-24z" fill="${R}"><animate attributeName="d" values="M86 52h28l-2 18h-24z;M85 44h30l-3 26h-24z;M86 52h28l-2 18h-24z" dur="2s" repeatCount="indefinite"/></path>`],
  [/pad print|grippers|platen|ruling pen|type ruler|cicero/i, () => `<path d="M56 60h88" stroke="${K}" stroke-width="2"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${56 + i * 8} 60v${i % 4 ? -5 : -10}" stroke="${K}"/>`).join('') + `<path d="M100 20v30" stroke="${R}" stroke-width="3">${an('transform', '', 1)}</path>`.replace(/<animate[^>]*\/>/, '')],
  [/publisher|publishing house|printing house|printing industry|legal deposit/i, () => `<path d="M60 50l40-24 40 24" fill="none" stroke="${K}" stroke-width="3"/>` + rr(66, 50, 68, 40, '#fff', `stroke="${K}" stroke-width="2"`) + [76, 94, 112].map(x => rr(x, 58, 10, 32, '#e4e4e1')).join('') + rr(94, 58, 10, 32, R)],
  [/file|postscript|prepress|print production|print\b|type\b|versal|translineation|casting|color art|colour proof/i, () => rr(70, 16, 56, 76, '#fff', `stroke="${K}" stroke-width="1.5"`) + `<path d="M112 16v14h14" fill="#eee" stroke="${K}"/>` + rr(78, 58, 40, 16, R, 'rx="3"') + `<text x="98" y="70" text-anchor="middle" font-family="Outfit" font-size="9" fill="#fff" font-weight="700">PDF</text>`],
  // paper
  [/corrugat|fluting|cardboard/i, () => `<path d="M50 40h100M50 70h100" stroke="#a0784a" stroke-width="3"/><path d="M50 55q6.25-15 12.5 0t12.5 0t12.5 0t12.5 0t12.5 0t12.5 0t12.5 0t12.5 0" fill="none" stroke="#c49a6c" stroke-width="3"><animate attributeName="stroke-dashoffset" values="0;25" dur="1s" repeatCount="indefinite"/></path>`],
  [/kraft|pulp|fibre|tree-free|chemical|mechanical/i, () => rr(60, 24, 80, 60, '#c8a77a') + Array.from({ length: 14 }, (_, i) => `<path d="M${64 + (i * 37) % 72} ${28 + (i * 23) % 52}l${6 + i % 5} ${i % 3 - 1}" stroke="#8b6a3f"/>`).join('')],
  [/tracing|acetate|transparen|plastic|parchment paper/i, () => sheet(60, 24, 60, 64) + `<rect x="80" y="34" width="60" height="64" fill="#cfe3f5" opacity=".55" stroke="#9bc">${an('x', '80;72;80', 3)}</rect>`],
  [/watermark|filigran/i, () => sheet(62, 18, 76, 78, '#fbfaf6') + `<circle cx="100" cy="56" r="18" fill="none" stroke="#000" stroke-width="3"><animate attributeName="stroke-opacity" values=".04;.25;.04" dur="2.4s" repeatCount="indefinite"/></circle>`],
  [/grain|inverted grain/i, () => sheet(60, 20, 80, 70) + Array.from({ length: 9 }, (_, i) => `<path d="M64 ${26 + i * 7}h72" stroke="#ddd"/>`).join('') + `<path d="M100 98V8" stroke="${R}" stroke-width="2" marker-end="url(#ar)"/><defs><marker id="ar" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0 0L6 3L0 6z" fill="${R}"/></marker></defs>`],
  [/ream|paper bulk|house sheet|gram\b|millimetre|bible|blotting|cardstock|paperboard|\bpaper\b|reel|pad\b/i, () => Array.from({ length: 9 }, (_, i) => rr(64, 80 - i * 6, 72, 5, i % 2 ? '#f2f2ef' : '#fff', 'stroke="#ccc"')).join('') + `<rect x="64" y="20" width="72" height="5" fill="${R}">${an('y', '20;30;20', 2)}</rect>`],
  [/varnish|coat|gloss|satin|lamination|ultraviolet|cure|uv/i, () => rr(60, 24, 80, 60, K, 'rx="3"') + `<defs><linearGradient id="vs" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect x="40" y="24" width="24" height="60" fill="url(#vs)">${an('x', '50;140', 1.8)}</rect>`],
  [/emboss|deboss|counter-die|textured|fabric|snap|glitter|particle|self adhesive|sensitised|couch|papyrus|parchment|covering/i, () => rr(60, 24, 80, 60, '#f1ede4', 'rx="3"') + `<text x="100" y="66" text-anchor="middle" font-family="Outfit" font-size="30" font-weight="800" fill="#f1ede4" stroke="#cfc6b2" stroke-width="1.2">Aa</text>`],
  // print colour
  [/densitomet|colour bar|control strip/i, () => [R, '#00a8e8', '#e6007e', '#ffe600', K, '#888', '#ccc'].map((c, i) => rr(46 + i * 16, 40, 14, 20, c)).join('') + `<rect x="46" y="36" width="14" height="28" fill="none" stroke="${K}" stroke-width="2">${an('x', '46;142;46', 3)}</rect>`],
  [/gamut|profile|colour management|icc/i, () => `<path d="M70 90L100 20L140 80Z" fill="none" stroke="#bbb" stroke-width="2"/><path d="M80 84L100 36L128 76Z" fill="${R}" opacity=".35"><animate attributeName="opacity" values=".2;.5;.2" dur="2s" repeatCount="indefinite"/></path>`],
  [/spot|pantone|overprint|knockout|trap/i, () => `<circle cx="88" cy="52" r="24" fill="${R}"/><circle cx="112" cy="52" r="24" fill="#1d6fe8" style="mix-blend-mode:multiply"><animate attributeName="cx" values="112;104;112" dur="2s" repeatCount="indefinite"/></circle>`],
  // UI / UX
  [/screen reader|aria live|transcript|audio description|assistive/i, () => `<path d="M76 46h10l14-12v36l-14-12H76z" fill="${K}"/>` + [0, 1, 2].map(i => `<path d="M${108 + i * 8} ${40 - i * 4}q${6 + i * 2} ${12 + i * 4} 0 ${24 + i * 8}" fill="none" stroke="${R}" stroke-width="2"><animate attributeName="opacity" values="0;1;0" dur="1.5s" begin="${i * .2}s" repeatCount="indefinite"/></path>`).join('')],
  [/caption|closed captions/i, () => rr(44, 16, 112, 70, K, 'rx="6"') + rr(64, 66, 72, 12, 'rgba(255,255,255,.9)', 'rx="2"') + `<text x="100" y="75" text-anchor="middle" font-family="Outfit" font-size="7" fill="${K}">[music playing]</text>`],
  [/keyboard|shortcut|focus order|focus trap|focus restoration/i, () => [...'⇥ ⌘K'].filter(c => c !== ' ').map((c, i) => `<g>${rr(52 + i * 34, 38, 30, 30, '#fff', `rx="6" stroke="${K}" stroke-width="2"`)}<text x="${67 + i * 34}" y="58" text-anchor="middle" font-family="Outfit" font-size="12" font-weight="700">${c}</text><rect x="${52 + i * 34}" y="38" width="30" height="30" rx="6" fill="${R}" opacity="0">${an('opacity', '0;.35;0', 1.8, `begin="${i * .4}s"`)}</rect></g>`).join('')],
  [/alt|alternative text|decorative image|accessible name|accessible description|aria role|landmark|semantic|heading hierarchy/i, () => rr(54, 18, 62, 50, '#cfe3f5', 'rx="3"') + `<path d="M54 68l20-22 14 14 8-8 20 16z" fill="${K}"/>` + rr(96, 62, 66, 22, '#fff', `rx="4" stroke="${R}" stroke-width="1.5"`) + `<text x="129" y="76" text-anchor="middle" font-family="Outfit" font-size="7" fill="${K}">&lt;${'tag'}&gt;</text>`],
  [/contrast|high contrast|colour independence/i, () => rr(50, 26, 50, 60, K) + rr(100, 26, 50, 60, '#fff', 'stroke="#ccc"') + `<text x="75" y="64" text-anchor="middle" font-family="Outfit" font-size="22" font-weight="800" fill="#fff">A</text><text x="125" y="64" text-anchor="middle" font-family="Outfit" font-size="22" font-weight="800" fill="${K}">A</text>`],
  [/reduced motion|reflow|text resizing|dyslexia|inclusive|touch target/i, () => `<text x="100" y="64" text-anchor="middle" font-family="Outfit" font-weight="800" fill="${K}" font-size="20">Aa<animate attributeName="font-size" values="16;30;16" dur="3s" repeatCount="indefinite"/></text>`],
];
/* each word gets the best-matching picture; words that share one get a different colour, flip and size so no two cards look the same */
const PAL = ['#E8261C', '#1d6fe8', '#0a8f5a', '#f29d0b', '#7b3fe4', '#e6007e', '#0a0a0a', '#00a3b4'];
function pick(r) {
  for (const [re, f] of KW) if (re.test(r.term)) return ['k' + re, f(r.term), 0];
  for (let i = 0; i < MOTIF.length; i++) if (MOTIF[i][0].test(r.term)) return ['m' + i, svg(MOTIF[i][1]() + tx(r.term, 100, 114)), 1];
  const s = SCENE[r.category]; if (s) return ['s' + r.category, s(r.term), 1];
  for (let i = 0; i < MOTIF.length; i++) if (MOTIF[i][0].test(r.definition)) return ['m' + i, svg(MOTIF[i][1]() + tx(r.term, 100, 114)), 1];
  return ['', '', 0];
}
function scene(r) { return pick(r)[1]; }
/* ---------- word art: one hand-written drawing per word, in a tiny drawing language (art.js) ----------
   ops: pg page | rc rect | bx outline | ci circle | oc ring | ln line | pa path | tl text lines | t text | bk open book | cb closed book
        rl roller | st sheet stack | ph phone | wn window | bt button | in input | tg toggle | ck checkbox | ar arrow | gr grid
   append @spin @bob @pulse @blink @grow or @slide dx dy to animate one op. Colours: one letter (see CC) or a hex. Text: _ = space. */
const CC = { r: R, k: K, g: '#e4e4e1', l: '#f3f3f1', w: '#fff', b: '#1d6fe8', y: '#ffd60a', m: '#e6007e', c: '#00a8e8', v: '#7b3fe4', o: '#f29d0b', n: '#0a8f5a', s: '#999', p: '#fbe7e5', t: '#c8a77a', d: '#555', z: 'none', u: '#cfe3f5' };
const col = c => CC[c] ?? c;
const ws = s => esc(String(s ?? '').replace(/_/g, ' '));
const OPS = {
  pg: (x, y, w, h, f = 'w') => rr(x, y, w, h, col(f), 'stroke="#cfcfcb"'),
  rc: (x, y, w, h, f = 'k', rx = 0) => rr(x, y, w, h, col(f), `rx="${rx}"`),
  bx: (x, y, w, h, s = 'k', rx = 0, d = 0) => rr(x, y, w, h, 'none', `rx="${rx}" stroke="${col(s)}" stroke-width="2" ${+d ? 'stroke-dasharray="4 3"' : ''}`),
  ci: (x, y, r, f = 'r') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col(f)}"/>`,
  oc: (x, y, r, s = 'k', w = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col(s)}" stroke-width="${w}"/>`,
  ln: (a, b, c, d, s = 'k', w = 2, da = 0) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${col(s)}" stroke-width="${w}" stroke-linecap="round" ${+da ? 'stroke-dasharray="4 3"' : ''}/>`,
  pa: (d, s = 'k', f = 'z', w = 2) => `<path d="${String(d).replace(/_/g, ' ')}" stroke="${col(s)}" fill="${col(f)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,
  tl: (x, y, n, w, gap = 7, c = '#cfcfcb') => lines(+x, +y, +n, +w, +gap, col(c)),
  t: (x, y, z, c, s, wt = 700, a = 'm') => `<text x="${x}" y="${y}" font-family="Outfit" font-size="${z}" font-weight="${wt}" fill="${col(c)}" text-anchor="${{ s: 'start', m: 'middle', e: 'end' }[a]}">${ws(s)}</text>`,
  bk: (f = 'r') => `<path d="M100 22C80 14 52 14 36 20V90C52 84 80 84 100 92Z" fill="#fff" stroke="${K}" stroke-width="2"/><path d="M100 22C120 14 148 14 164 20V90C148 84 120 84 100 92Z" fill="#fff" stroke="${K}" stroke-width="2"/>` + lines(46, 32, 6, 42, 8) + lines(110, 32, 6, 42, 8),
  cb: (x, y, w, h, f = 'k') => rr(x, y, w, h, col(f), 'rx="3"') + rr(x, y, 6, h, 'rgba(0,0,0,.25)'),
  rl: (x, y, r, f = 'g') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col(f)}" stroke="${K}" stroke-width="1.5"/><line x1="${x}" y1="${y - r}" x2="${x}" y2="${+y + +r}" stroke="${K}" stroke-width="1.5">${rot(x, y, 2.4)}</line>`,
  st: (x, y, n = 5, w = 60, f = 'w') => Array.from({ length: +n }, (_, i) => rr(+x + i * 2, +y - i * 5, +w, 30, i === n - 1 ? col(f) : '#fff', 'stroke="#ccc"')).join(''),
  ph: () => rr(74, 4, 52, 98, '#fff', `rx="9" stroke="${K}" stroke-width="2"`),
  wn: () => rr(30, 8, 140, 92, '#fff', 'rx="6" stroke="#d6d6d3"') + rr(30, 8, 140, 12, '#f1f1ef', 'rx="6"') + [38, 45, 52].map(x => `<circle cx="${x}" cy="14" r="2" fill="#ccc"/>`).join(''),
  bt: (x, y, w, f = 'k', s = 'OK') => rr(x, y, w, 18, col(f), 'rx="5"') + `<text x="${+x + w / 2}" y="${+y + 12.5}" text-anchor="middle" font-family="Outfit" font-size="8" font-weight="600" fill="${['w', 'l', 'g', 'y', 'p', 'u'].includes(f) ? K : '#fff'}">${ws(s)}</text>`,
  in: (x, y, w, s = '', v = '') => (s ? `<text x="${x}" y="${y - 4}" font-family="Outfit" font-size="7" font-weight="600" fill="${K}">${ws(s)}</text>` : '') + rr(x, y, w, 16, '#fff', `rx="4" stroke="${K}" stroke-width="1.2"`) + `<text x="${+x + 5}" y="${+y + 11}" font-family="Outfit" font-size="7" fill="#777">${ws(v)}</text>`,
  tg: (x, y, on = 1) => rr(x, y, 28, 16, +on ? R : '#ccc', 'rx="8"') + `<circle cx="${+on ? +x + 20 : +x + 8}" cy="${+y + 8}" r="6" fill="#fff"/>`,
  ck: (x, y, on = 1) => rr(x, y, 14, 14, +on ? R : '#fff', `rx="3" stroke="${+on ? R : '#999'}" stroke-width="1.5"`) + (+on ? `<path d="M${+x + 3} ${+y + 7}l3 3 5-6" stroke="#fff" stroke-width="2" fill="none"/>` : ''),
  ar: (a, b, c, d, s = 'r', w = 2) => { const an_ = Math.atan2(d - b, c - a), h = 6; return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${col(s)}" stroke-width="${w}"/><path d="M${c} ${d}L${c - h * Math.cos(an_ - .5)} ${d - h * Math.sin(an_ - .5)}L${c - h * Math.cos(an_ + .5)} ${d - h * Math.sin(an_ + .5)}Z" fill="${col(s)}"/>`; },
  gr: (x, y, cn, rn, w, h, f = 'g', hi = -1) => { let o = ''; for (let i = 0; i < cn * rn; i++) o += rr(+x + (i % cn) * (w + 3), +y + Math.floor(i / cn) * (h + 3), w, h, i === +hi ? R : col(f), 'rx="2"'); return o; },
};
const ANIM2 = { spin: 'pgv-spin 3s linear infinite', bob: 'pgv-bob 2s ease-in-out infinite', pulse: 'pgv-pulse 1.6s ease-in-out infinite', blink: 'pgv-blink 1.4s steps(2) infinite', grow: 'pgv-grow 2.4s ease-in-out infinite alternate', slide: 'pgv-slide 2.6s ease-in-out infinite alternate' };
function art(spec, term) {
  let body = '';
  for (const part of spec.split(';')) {
    const [cmd, ...an_] = part.trim().split('@'); if (!cmd) continue;
    const [op, ...a0] = cmd.trim().split(/\s+/), a = a0.map(v => v !== "" && !isNaN(v) ? +v : v); const f = OPS[op]; if (!f) continue;
    let h = f(...a);
    if (an_.length) { const [k, dx = 0, dy = 0] = an_[0].trim().split(/\s+/); if (ANIM2[k]) h = `<g style="transform-box:fill-box;transform-origin:center;animation:${ANIM2[k]};--dx:${dx}px;--dy:${dy}px">${h}</g>`; }
    body += h;
  }
  return `<div class="d" style="background:#fafaf8">${svg(body + tx(term, 100, 114))}</div>`;
}
const seen = {};
function demo(r) {
  const W = window.PG_ART && window.PG_ART[r.id]; if (W) return art(W, r.term);
  const [k, v] = (r.demo || '').split(/:(.*)/s);
  const T2 = s => `<div class="d" style="background:#fff">${s}</div>`;
  const h = k === 'layout' ? LAYOUT[v] : k === 'type' ? (TYPE[v] && T2(TYPE[v])) : k === 'style' ? STYLE[v] : k === 'image' ? IMAGE[v]
    : k === 'brand' ? BRAND[v] : k === 'fx' ? FX[v] : k === 'anim' ? ANIM[v] : k === 'motion' ? MOTION[v] : k === 'ui' ? (UI[v] && `<div class="d">${UI[v]}</div>`)
    : k === 'swatch' ? swatch(v) : k === 'ease' ? A(ease(v)) : '';
  const out = h || (scene(r) && `<div class="d" style="background:#fafaf8">${scene(r)}</div>`);
  if (!out) return '';
  // cards that would look the same get a different accent hue and size, so no two words share a picture
  const key = out.replace(/>[^<]*</g, '><'), n = seen[key] = (seen[key] ?? -1) + 1;
  if (!n) return out;
  const hue = [0, 210, 140, 40, 270, 320, 180, 90][n % 8], sc = [1, .82, 1.12, .92][Math.floor(n / 8) % 4];
  return `<div class="d" style="filter:hue-rotate(${hue}deg)${n % 2 ? ' saturate(1.2)' : ''}"><div style="position:absolute;inset:0;display:grid;place-items:center;transform:scale(${sc})">${out}</div></div>`;
}

/* ---------- search ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function score(r, q) {
  if (!q) return 1;
  const t = norm(r.term), al = r._al, d = norm(r.definition + ' ' + r.prompt + ' ' + r.example);
  let s = 0;
  for (const w of q.split(/\s+/)) {
    if (t === w) s += 100; else if (t.startsWith(w)) s += 40; else if (t.includes(w)) s += 25;
    else if (al.includes(w)) s += 20; else if (d.includes(w)) s += 6; else return 0;
  }
  return s + (t === q ? 200 : t.startsWith(q) ? 60 : 0);
}
const hl = (s, q) => { s = esc(s); if (!q) return s; for (const w of q.split(/\s+/).filter(w => w.length > 1)) s = s.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); return s; };
const phrase = r => r.prompt || r.term.toLowerCase();

/* ---------- dictionary: A–Z bar, word list grouped by letter, entry window ---------- */
const LET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '#'];
const first = r => { const c = norm(r.term)[0].toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
function base() {
  const q = norm($('q').value.trim());
  return terms.map(r => [r, score(r, q)]).filter(([r, s]) => s && (disc === 'All' || r.discipline === disc) && (cat === 'All' || r.category === cat) && (!$('demoOnly').checked || r._demo || r.image));
}
function list() {
  const q = $('q').value.trim(), L = base().filter(([r]) => q || letter === 'All' || first(r) === letter);
  const az = (a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' });
  L.sort((a, b) => q && sort === 'az' ? b[1] - a[1] || az(a[0], b[0]) : sort === 'za' ? az(b[0], a[0]) : sort === 'disc' ? a[0].discipline.localeCompare(b[0].discipline) || az(a[0], b[0]) : az(a[0], b[0]));
  return L.map(x => x[0]);
}
function navs() {
  const ds = Object.keys(DATA.disciplines);
  $('disc').innerHTML = ['All', ...ds].map(d => `<option value="${esc(d)}"${d === disc ? ' selected' : ''}>${d === 'All' ? 'All disciplines' : esc(d)}</option>`).join('');
  const cs = disc === 'All' ? [] : DATA.disciplines[disc];
  $('cats').innerHTML = ['All', ...cs].map(x => `<option value="${esc(x)}"${x === cat ? ' selected' : ''}>${x === 'All' ? 'All topics' : esc(x)}</option>`).join('');
  $('cats').disabled = !cs.length;
  const have = new Set(base().map(([r]) => first(r)));
  $('az').innerHTML = `<button class="${letter === 'All' ? 'on' : ''}" data-l="All">All</button>` + LET.map(l => `<button class="${l === letter ? 'on' : ''}" data-l="${l}" ${have.has(l) ? '' : 'disabled'}>${l}</button>`).join('');
}
function render() {
  navs();
  const L = list(), q = $('q').value.trim(), byDisc = sort === 'disc';
  $('count').textContent = `${L.length.toLocaleString()} ${L.length === 1 ? 'entry' : 'entries'}`;
  let h = '', g = '';
  for (const r of L) {
    const k = q && !byDisc ? '' : byDisc ? r.discipline : first(r);
    if (k !== g) { g = k; h += `<h3 class="lh">${esc(k)}</h3>`; }
    h += `<button class="w${r.id === curId ? ' on' : ''}" data-id="${r.id}">${r.image ? `<span class="th ph"><img src="${r.image.src}" alt="" loading="lazy" decoding="async"></span>` : `<span class="th${r._demo ? '' : ' none'}"><span class="thin">${r._demo || `<b>${esc(r.term)}</b>`}</span></span>`}<span class="tx"><b>${hl(r.term, q)}</b><i>${esc(r.category)}</i><span>${hl(r.definition, q)}</span></span></button>`;
  }
  $('words').innerHTML = h; $('empty').hidden = !!L.length;
  if (!curId && L.length && matchMedia('(min-width: 901px)').matches && !document.documentElement.classList.contains('pgv-cards')) open(L[0], true);
}
const byId = id => terms.find(r => r.id === id);
function open(r, quiet) {
  curId = r.id;
  document.querySelectorAll('.w.on').forEach(b => b.classList.remove('on'));
  const b = document.querySelector(`.w[data-id="${r.id}"]`); if (b) b.classList.add('on');
  $('dHead').innerHTML = `<p class="crumb">${esc(r.discipline)} · ${esc(r.category)}</p><h2>${esc(r.term)}</h2>${r.aliases.length ? `<p class="aka">also <i>${r.aliases.map(esc).join(', ')}</i></p>` : ''}`;
  $('dDef').textContent = r.definition;
  $('dEx').textContent = r.example || ''; $('dEx').hidden = !r.example;
  $('dDemo').innerHTML = r._demo || ''; $('dDemo').hidden = !r._demo;
  const im = r.image;
  $('dPhoto').hidden = !im;
  if (im) $('dPhoto').innerHTML = im.kind === 'explore' ? `<img src="${im.src}" alt="${esc(r.term)} example: ${esc(im.title)}"><figcaption>Example from the Poster Grammar Explore library</figcaption>` : `<img src="${im.src}" alt="${esc(r.term)}: ${esc(im.title)}"><figcaption>Photo: <a href="${esc(im.source)}" target="_blank" rel="noopener">${esc(im.creator)}</a>, ${im.license_url ? `<a href="${esc(im.license_url)}" target="_blank" rel="noopener">${esc(im.license)}</a>` : esc(im.license)}, via Wikimedia Commons</figcaption>`;
  $('dPrompt').textContent = phrase(r);
  const rel = terms.filter(x => x.category === r.category && x !== r).sort((a, b) => (b._demo ? 1 : 0) - (a._demo ? 1 : 0)).slice(0, 10);
  $('dRel').innerHTML = rel.map(x => `<button data-id="${x.id}">${esc(x.term)}</button>`).join('');
  if (!quiet) { $('entry').classList.add('open'); $('entry').scrollTop = 0; history.replaceState(null, '', '#' + r.id); }
}
let tt; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 1400); };
const copy = (s, m) => (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(() => toast(m), () => { prompt('Copy:', s); });
function tray() { $('tray').hidden = !picked.length; $('trayText').textContent = picked.join(', '); localStorage.setItem('pgVocabPrompt', JSON.stringify(picked)); }
const cur = () => byId(curId);

/* ---------- events ---------- */
$('disc').onchange = e => { disc = e.target.value; cat = 'All'; render(); };
$('cats').onchange = e => { cat = e.target.value; render(); };
$('sort').onchange = e => { sort = e.target.value; render(); };
$('az').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; letter = b.dataset.l; $('q').value = ''; render(); $('words').scrollTop = 0; };
$('q').oninput = () => render();
$('words').onclick = e => { const b = e.target.closest('.w'); if (b) open(byId(b.dataset.id)); };
$('dRel').onclick = e => { const b = e.target.closest('button'); if (b) open(byId(b.dataset.id)); };
$('dClose').onclick = () => { $('entry').classList.remove('open'); history.replaceState(null, '', location.pathname + location.search); };
$('dCopyP').onclick = () => copy(phrase(cur()), 'Phrase copied');
$('dCopyT').onclick = () => copy(cur().term, 'Word copied');
$('dAgent').onclick = () => { const g = $('dAgentGo'); g.hidden = !g.hidden; $('dAgent').setAttribute('aria-expanded', !g.hidden); };
$('dAdd').onclick = () => { const p = phrase(cur()); if (!picked.includes(p)) picked.push(p); tray(); toast('Added to your prompt'); };
$('trayCopy').onclick = () => copy(picked.join(', '), 'Prompt copied'); $('trayClear').onclick = () => { picked = []; tray(); };
addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement !== $('q')) { e.preventDefault(); $('q').focus(); }
  if (e.key === 'Escape') $('dClose').click();
});

(window.PG_VOCAB ? Promise.resolve(window.PG_VOCAB) : fetch('../data/vocabulary.json', { cache: 'no-cache' }).then(r => r.json())).then(j => {
  DATA = j; terms = j.terms;
  for (const r of terms) { r._al = norm(r.aliases.join(' ')); r._demo = demo(r); }
  $('total').textContent = terms.length.toLocaleString();
  const h = location.hash.slice(1); if (h && byId(h)) { letter = first(byId(h)); render(); open(byId(h)); } else render();
  tray();
});
/* view: Visual (live example cards, entry opens as a sheet) or List (dictionary columns) */
function setView(v) {
  document.documentElement.classList.toggle('pgv-cards', v === 'cards');
  $('vCards').classList.toggle('on', v === 'cards'); $('vList').classList.toggle('on', v !== 'cards');
  localStorage.setItem('pgVocabView', v);
  if (v === 'cards') $('entry').classList.remove('open');
}
$('vCards').onclick = () => setView('cards'); $('vList').onclick = () => setView('list');
$('demoOnly').onchange = () => render();
setView(localStorage.getItem('pgVocabView') || 'cards');
/* Swipe mode: one word per card over the current filtered list; drag, arrows, keys */
let deck = [], di = 0;
function card(r, cls) {
  return `<article class="dk-card ${cls}" data-id="${r.id}"><div class="dk-demo demo">${r._demo || `<b class="dk-big">${esc(r.term)}</b>`}</div><div class="dk-body"><p class="crumb">${esc(r.discipline)} · ${esc(r.category)}</p><h2>${esc(r.term)}</h2><p class="dk-def">${esc(r.definition)}</p><p class="dk-say"><span>Say it in a prompt</span>${esc(phrase(r))}</p><div class="dk-act"><button class="btn sm dark" data-a="copy">Copy phrase</button><button class="btn sm" data-a="open">Full entry</button></div></div></article>`;
}
function dkShow(dir) {
  di = (di + deck.length) % deck.length;
  const r = deck[di];
  $('dkStage').innerHTML = (deck.length > 1 ? card(deck[(di + 1) % deck.length], 'under') : '') + card(r, 'top' + (dir ? ' in-' + dir : ''));
  $('dkN').textContent = `${(di + 1).toLocaleString()} / ${deck.length.toLocaleString()}`;
  curId = r.id; history.replaceState(null, '', '#' + r.id);
}
function openDeck() {
  deck = list(); if (!deck.length) return;
  di = Math.max(0, deck.findIndex(r => r.id === curId));
  $('deck').hidden = false; document.body.style.overflow = 'hidden'; dkShow(); $('dkNext').focus();
}
function closeDeck() { $('deck').hidden = true; document.body.style.overflow = ''; }
const dkGo = d => { di += d; dkShow(d > 0 ? 'r' : 'l'); };
$('vSwipe').onclick = openDeck;
$('dkX').onclick = closeDeck;
$('dkPrev').onclick = () => dkGo(-1); $('dkNext').onclick = () => dkGo(1);
$('dkStage').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const r = deck[di];
  if (b.dataset.a === 'copy') copy(phrase(r), 'Phrase copied'); else { closeDeck(); open(r); } };
addEventListener('keydown', e => { if ($('deck').hidden) return;
  if (e.key === 'ArrowRight') dkGo(1); else if (e.key === 'ArrowLeft') dkGo(-1); else if (e.key === 'Escape') { e.stopImmediatePropagation(); closeDeck(); } }, true);
{ let x0 = null, el = null;
  $('dkStage').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; el = $('dkStage').querySelector('.top'); x0 = e.clientX; el.setPointerCapture(e.pointerId); el.style.transition = 'none'; });
  $('dkStage').addEventListener('pointermove', e => { if (x0 === null) return; const dx = e.clientX - x0; el.style.transform = `translateX(${dx}px) rotate(${dx / 25}deg)`; });
  const end = e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; el.style.transition = '';
    if (Math.abs(dx) > 80) { el.style.transform = `translateX(${dx > 0 ? 120 : -120}vw) rotate(${dx / 10}deg)`; setTimeout(() => dkGo(dx > 0 ? -1 : 1), 160); } else el.style.transform = ''; };
  $('dkStage').addEventListener('pointerup', end); $('dkStage').addEventListener('pointercancel', end); }
