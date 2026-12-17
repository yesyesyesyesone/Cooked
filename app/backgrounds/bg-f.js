// Cooked backgrounds — set F: portrait story-card set (viewBox 900x1600, 9:16 card).
// Four backgrounds, each a different layout logic. The content zone (x 63–837, y 288–1280)
// stays clear; objects live in the top band, the bottom band and the thin side gutters.
//   words-letter-tiles  alphabet tiles + toy blocks tumbling down the top band, a tile rack
//                       spelling WORDS on the floor, a giant quiet tile behind the number
//   grind-all-nighter   a desk lamp clamped to the top-left corner whose light cone washes
//                       diagonally across the card; alarm clock + Zzz staircase up top;
//                       pizza box, cans and a 4AM mug heaped along the bottom
//   web-browser-tabs    browser windows fanned like cards in the top band and stacked up
//                       from the bottom edge, with a clicking cursor; globe + link icons
//   git-branch-lines    one continuous git graph that frames the content: lanes run down
//                       both gutters and branch/merge through the top and bottom bands
(function () {
  const W = 900, H = 1600;
  const INK = '#141210';
  const WHITE = '#FAF5E8';
  const SW = 10;   // ink outline, ~4px on a 360px card
  const SH = 11;   // hard offset shadow
  const FONT = 'Bricolage Grotesque, sans-serif';
  const f = n => Math.round(n * 10) / 10;
  const at = (x, y, rot, s) =>
    `translate(${f(x)} ${f(y)})` + (rot ? ` rotate(${f(rot)})` : '') + (s && s !== 1 ? ` scale(${s})` : '');
  const svgOpen = () =>
    `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" ` +
    `style="position:absolute;inset:0;width:100%;height:100%;display:block" aria-hidden="true">`;
  const style = (id, css) =>
    `<style>${css || ''}@media (prefers-reduced-motion: reduce){.bg-${id} *{animation:none!important}}</style>`;
  const txt = (x, y, size, fill, s, extra) =>
    `<text x="${f(x)}" y="${f(y)}" font-family="${FONT}" font-weight="900" font-size="${f(size)}" ` +
    `fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;
  // One sticker = one top-level <g>: the ink silhouette dropped down-right as a hard shadow,
  // then the body. `pre` is drawn first in screen space (speed lines etc.).
  const sticker = (x, y, rot, s, sil, body, pre) =>
    `<g>${pre || ''}<g transform="${at(x + SH, y + SH, rot, s)}" fill="${INK}" stroke="${INK}" ` +
    `stroke-width="${f(SW / s)}" stroke-linejoin="round">${sil}</g>` +
    `<g transform="${at(x, y, rot, s)}">${body}</g></g>`;

  // ======================================================================
  // 1. LETTER TILES — tiles tumble in the top band, a rack spells WORDS below
  // ======================================================================
  const TILE_SIL = '<rect x="-50" y="-50" width="100" height="100" rx="16"/>';
  const tile = (x, y, rot, s, o, pre) => sticker(x, y, rot, s, TILE_SIL,
    `<rect x="-50" y="-50" width="100" height="100" rx="16" fill="${o.face}" stroke="${INK}" stroke-width="${f(SW / s)}"/>` +
    `<path d="M-33,-35 H20" stroke="${WHITE}" stroke-width="7" stroke-linecap="round" opacity=".55"/>` +
    txt(-5, 23, 64, o.col, o.ch) +
    (o.pts ? txt(31, 39, 20, o.col, o.pts) : ''), pre);
  const D = 26; // toy-block depth
  const CUBE_SIL = `<path d="M-50,-50 L${-50 + D},${-50 - D} L${50 + D},${-50 - D} L${50 + D},${50 - D} L50,50 L-50,50 Z"/>`;
  const cube = (x, y, rot, s, o, pre) => sticker(x, y, rot, s, CUBE_SIL,
    `<g stroke="${INK}" stroke-width="${f(SW / s)}" stroke-linejoin="round">` +
      `<path d="M-50,-50 L${-50 + D},${-50 - D} L${50 + D},${-50 - D} L50,-50 Z" fill="${o.top}"/>` +
      `<path d="M50,-50 L${50 + D},${-50 - D} L${50 + D},${50 - D} L50,50 Z" fill="${o.side}"/>` +
      `<rect x="-50" y="-50" width="100" height="100" fill="${o.front}"/>` +
    `</g>` +
    `<rect x="-38" y="-38" width="76" height="76" rx="10" fill="none" stroke="${o.col}" stroke-width="5"/>` +
    txt(0, 23, 60, o.col, o.ch), pre);
  const streaks = (x, y, col) =>
    `<path d="M${f(x - 20)},${f(y - 84)} v-44 M${f(x + 14)},${f(y - 98)} v-28" stroke="${col}" ` +
    `stroke-width="8" stroke-linecap="round" opacity=".7"/>`;

  registerBg({
    id: 'words-letter-tiles',
    name: 'Letter Tiles',
    palette: 'cream',
    render(root, c) {
      const P = c.P, r = cookedRng(2604);
      const top = [
        ['cube', 106, 132, -14, 1.15, { front: P.butter, top: WHITE, side: P.cream, col: P.charcoal, ch: 'A' }],
        ['tile', 278, 196, 16, 0.98, { face: WHITE, col: INK, ch: 'Q', pts: 10 }, 1],
        ['tile', 352, 76, -24, 1.08, { face: P.cream, col: P.charcoal, ch: 'W', pts: 4 }],
        ['cube', 512, 162, 9, 1.05, { front: WHITE, top: P.butter, side: P.charcoal, col: P.orange, ch: 'B' }],
        ['tile', 672, 78, 28, 0.9, { face: P.butter, col: INK, ch: 'K', pts: 5 }],
        ['tile', 722, 196, -12, 0.95, { face: WHITE, col: P.orange, ch: 'Z', pts: 10 }, 1],
        ['cube', 846, 124, 20, 1.1, { front: P.charcoal, top: P.cream, side: WHITE, col: P.butter, ch: 'C' }],
      ];
      const gutters = [
        ['tile', 24, 640, 18, 0.66, { face: P.butter, col: INK, ch: 'E', pts: 1 }],
        ['tile', 874, 930, -20, 0.66, { face: P.cream, col: P.charcoal, ch: 'R', pts: 1 }],
        ['tile', 22, 1170, -12, 0.6, { face: WHITE, col: P.orange, ch: 'O', pts: 1 }],
      ];
      const floor = [
        ['cube', 62, 1488, -12, 1.0, { front: WHITE, top: P.cream, side: P.charcoal, col: P.charcoal, ch: 'Y' }],
        ['cube', 808, 1500, 8, 1.1, { front: P.cream, top: WHITE, side: P.butter, col: P.orange, ch: 'E' }],
        ['cube', 772, 1388, -16, 0.84, { front: P.butter, top: WHITE, side: P.charcoal, col: P.charcoal, ch: 'X' }],
      ];
      const draw = list => list.map(([k, x, y, rot, s, o, fall]) =>
        (k === 'tile' ? tile : cube)(x, y, rot, s, o, fall ? streaks(x, y, WHITE) : '')).join('');

      // the rack: five upright tiles sunk into a wedge-shaped holder
      const word = 'WORDS', pts = [4, 1, 1, 2, 1];
      let rackTiles = '';
      for (let i = 0; i < 5; i++) {
        rackTiles += tile(226 + i * 112, 1410 + (r() - 0.5) * 8, (r() - 0.5) * 10, 1,
          { face: WHITE, col: INK, ch: word[i], pts: pts[i] });
      }
      const RACK = 'M128,1462 L772,1462 L796,1556 L104,1556 Z';
      const rack =
        `<g><g>${rackTiles}</g>` +
          `<path d="${RACK}" fill="${INK}" transform="translate(${SH} ${SH})"/>` +
          `<path d="${RACK}" fill="${P.charcoal}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>` +
          `<path d="M146,1486 H754" stroke="${P.cream}" stroke-width="8" stroke-linecap="round" opacity=".85"/>` +
        `</g>`;
      // one giant quiet tile behind the big number
      const ghost =
        `<g><rect x="130" y="470" width="640" height="640" rx="64" fill="${WHITE}" fill-opacity=".07" ` +
          `stroke="${INK}" stroke-opacity=".13" stroke-width="14" transform="rotate(-6 450 790)"/>` +
          `<path d="M210,560 H560" stroke="${WHITE}" stroke-opacity=".12" stroke-width="22" stroke-linecap="round" transform="rotate(-6 450 790)"/></g>`;
      root.innerHTML = style('words-letter-tiles') + svgOpen() +
        `<rect width="${W}" height="${H}" fill="${c.bg}"/>` +
        ghost + draw(top) + draw(gutters) + rack + draw(floor) +
        `</svg>`;
    },
  });

  // ======================================================================
  // 2. ALL-NIGHTER — lamp + light cone from the corner, heap of fuel below
  // ======================================================================
  const CAN = 'M-48,-76 V72 Q-48,90 -28,90 H28 Q48,90 48,72 V-76 Z';
  const can = (x, y, rot, s, o) => sticker(x, y, rot, s,
    `<path d="${CAN}"/><ellipse cx="0" cy="-76" rx="48" ry="15"/>`,
    `<g stroke="${INK}" stroke-width="${f(SW / s)}" stroke-linejoin="round">` +
      `<path d="${CAN}" fill="${o.body}"/>` +
      `<rect x="-48" y="-36" width="96" height="26" fill="${o.band}"/>` +
      `<ellipse cx="0" cy="-76" rx="48" ry="15" fill="${WHITE}"/>` +
    `</g>` +
    `<ellipse cx="0" cy="-76" rx="31" ry="8" fill="none" stroke="${INK}" stroke-width="4"/>` +
    `<rect x="-8" y="-87" width="28" height="11" rx="5.5" fill="${INK}"/>` +
    `<path d="M8,6 L-20,46 H-2 L-12,78 L22,32 H4 L14,6 Z" fill="${o.bolt}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    `<rect x="-37" y="2" width="9" height="66" rx="4.5" fill="${WHITE}" opacity=".45"/>`);

  const MUG = 'M-58,-58 H58 V30 Q58,64 24,64 H-24 Q-58,64 -58,30 Z';
  const HANDLE = 'M50,-30 C102,-32 102,40 50,38';
  const mug = (x, y, rot, s, o) => sticker(x, y, rot, s,
    `<path d="${MUG}"/><path d="${HANDLE}" fill="none" stroke-width="30"/>`,
    `<path d="M-20,-86 c-18,-20 18,-34 0,-56 c-18,-20 18,-34 0,-52 M18,-90 c-16,-18 16,-30 0,-48" fill="none" ` +
      `stroke="${o.steam}" stroke-width="9" stroke-linecap="round"/>` +
    `<path d="${HANDLE}" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/>` +
    `<path d="${HANDLE}" fill="none" stroke="${o.body}" stroke-width="12" stroke-linecap="round"/>` +
    `<path d="${MUG}" fill="${o.body}" stroke="${INK}" stroke-width="${f(SW / s)}" stroke-linejoin="round"/>` +
    `<ellipse cx="0" cy="-58" rx="58" ry="14" fill="${o.body}" stroke="${INK}" stroke-width="${f(SW / s)}"/>` +
    `<ellipse cx="0" cy="-56" rx="44" ry="8" fill="${INK}"/>` +
    txt(0, 26, 38, o.text, '4AM', 'letter-spacing="-2"'));

  const pizzaBox = (x, y, rot, s, P) => {
    const sw = f(SW / s), R1 = 122, R2 = 100, a1 = -100, a2 = -40;
    const pt = (a, rr) => `${f(Math.cos(a * Math.PI / 180) * rr)},${f(Math.sin(a * Math.PI / 180) * rr)}`;
    const pie = rr => `M0,0 L${pt(a2, rr)} A${rr},${rr} 0 1 1 ${pt(a1, rr)} Z`;
    let cuts = '';
    for (let a = a2 + 60; a < a1 + 360; a += 60) cuts += `M0,0 L${pt(a, R2)} `;
    let pep = '';
    [[-10, 64], [50, 70], [110, 62], [170, 68], [230, 60], [20, 26], [140, 30], [250, 30]].forEach(([a, rr], i) => {
      const [px, py] = pt(a, rr).split(',');
      pep += `<circle cx="${px}" cy="${py}" r="${i > 4 ? 11 : 16}" fill="${P.orange}" stroke="${INK}" stroke-width="4"/>`;
    });
    return sticker(x, y, rot, s, '<rect x="-160" y="-160" width="320" height="320" rx="14"/>',
      `<rect x="-160" y="-160" width="320" height="320" rx="14" fill="${P.charcoal}" stroke="${INK}" stroke-width="${sw}"/>` +
      `<rect x="-134" y="-134" width="268" height="268" rx="6" fill="${WHITE}" stroke="${INK}" stroke-width="5"/>` +
      `<path d="M-156,-156 L-134,-134 M156,-156 L134,-134 M-156,156 L-134,134 M156,156 L134,134" stroke="${INK}" stroke-width="5"/>` +
      `<path d="${pie(R1)}" fill="${WHITE}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>` +
      `<path d="${pie(R2)}" fill="${P.butter}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
      `<path d="${cuts}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` + pep +
      `<circle cx="${pt(-70, 70).split(',')[0]}" cy="${pt(-70, 70).split(',')[1]}" r="9" fill="${P.butter}" opacity=".7"/>`);
  };

  const SLICE = 'M0,-84 L-58,56 Q0,86 58,56 Z';
  const slice = (x, y, rot, s, P) => sticker(x, y, rot, s, `<path d="${SLICE}"/>`,
    `<path d="${SLICE}" fill="${P.butter}" stroke="${INK}" stroke-width="${f(SW / s)}" stroke-linejoin="round"/>` +
    `<path d="M-62,52 Q0,84 62,52" fill="none" stroke="${INK}" stroke-width="34" stroke-linecap="round"/>` +
    `<path d="M-62,52 Q0,84 62,52" fill="none" stroke="${WHITE}" stroke-width="16" stroke-linecap="round"/>` +
    `<circle cx="-12" cy="14" r="13" fill="${P.orange}" stroke="${INK}" stroke-width="4"/>` +
    `<circle cx="16" cy="38" r="11" fill="${P.orange}" stroke="${INK}" stroke-width="4"/>` +
    `<circle cx="4" cy="-30" r="9" fill="${P.orange}" stroke="${INK}" stroke-width="4"/>`);

  const clock = (x, y, rot, s, P) => sticker(x, y, rot, s,
    `<circle r="70"/><circle cx="-50" cy="-58" r="26"/><circle cx="50" cy="-58" r="26"/>`,
    `<path d="M-44,52 L-62,86 M44,52 L62,86" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>` +
    `<path d="M-96,-82 l-16,-12 M-102,-56 l-20,0 M96,-82 l16,-12 M102,-56 l20,0" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` +
    `<circle cx="-50" cy="-58" r="26" fill="${P.butter}" stroke="${INK}" stroke-width="${SW}"/>` +
    `<circle cx="50" cy="-58" r="26" fill="${P.butter}" stroke="${INK}" stroke-width="${SW}"/>` +
    `<circle r="70" fill="${P.charcoal}" stroke="${INK}" stroke-width="${SW}"/>` +
    `<circle r="52" fill="${WHITE}" stroke="${INK}" stroke-width="5"/>` +
    `<path d="M0,-44 V-34 M44,0 H34 M0,44 V34 M-44,0 H-34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M0,-38 V0 L23,13" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle r="6" fill="${P.orange}"/>`);

  const zed = (x, y, rot, size, fill) => sticker(x, y, rot, 1,
    txt(0, size * 0.36, size, INK, 'Z', `stroke-width="${SW * 1.4}"`),
    txt(0, size * 0.36, size, fill, 'Z', `stroke="${INK}" stroke-width="${SW * 1.4}" stroke-linejoin="round" paint-order="stroke"`));

  const SPARK = 'M0,-24 Q4,-4 24,0 Q4,4 0,24 Q-4,4 -24,0 Q-4,-4 0,-24 Z';
  const MOON = 'M20,-52.3 A56,56 0 1 0 20,52.3 A60,60 0 0 1 20,-52.3 Z';

  registerBg({
    id: 'grind-all-nighter',
    name: 'All-Nighter',
    palette: 'cobalt',
    render(root, c) {
      const P = c.P;
      // lamp: clamp off the left edge, two arms, shade aimed down-right. The cone is the one
      // quiet shape allowed across the content zone; the whole lamp sways from its clamp.
      const px = 272, py = 158, ang = -38;
      const ARM = `M-10,112 L134,62 L${px},${py}`;
      const SHADE = 'M-26,-30 H26 L66,52 H-66 Z';
      const lamp =
        `<g><g class="sway">` +
          `<g transform="${at(px, py, ang)}"><path d="M-60,56 L60,56 L560,1750 L-560,1750 Z" fill="${WHITE}" opacity=".34"/></g>` +
          `<path d="${ARM}" fill="none" stroke="${INK}" stroke-width="30" stroke-linejoin="round" stroke-linecap="round" transform="translate(${SH} ${SH})"/>` +
          `<path d="${ARM}" fill="none" stroke="${INK}" stroke-width="30" stroke-linejoin="round" stroke-linecap="round"/>` +
          `<path d="${ARM}" fill="none" stroke="${P.charcoal}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>` +
          `<rect x="-44" y="78" width="74" height="70" rx="10" fill="${P.orange}" stroke="${INK}" stroke-width="${SW}"/>` +
          `<circle cx="134" cy="62" r="17" fill="${P.butter}" stroke="${INK}" stroke-width="7"/>` +
          `<g transform="${at(px + SH, py + SH, ang)}"><path d="${SHADE}" fill="${INK}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/></g>` +
          `<g transform="${at(px, py, ang)}">` +
            `<path d="${SHADE}" fill="${P.orange}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>` +
            `<ellipse cx="0" cy="52" rx="66" ry="16" fill="${P.butter}" stroke="${INK}" stroke-width="${SW}"/>` +
            `<circle cx="0" cy="62" r="22" fill="${WHITE}" stroke="${INK}" stroke-width="7"/>` +
            `<circle cx="0" cy="-30" r="15" fill="${P.butter}" stroke="${INK}" stroke-width="7"/>` +
          `</g>` +
        `</g></g>`;
      const moon = `<g>` +
        `<path d="${MOON}" fill="${INK}" transform="${at(842 + SH, 80 + SH, -18)}"/>` +
        `<path d="${MOON}" fill="${P.butter}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round" transform="${at(842, 80, -18)}"/>` +
        `<path d="${SPARK}" fill="${WHITE}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" transform="${at(736, 236, 0, 0.8)}"/>` +
        `</g>`;
      const spark = `<g><path d="${SPARK}" fill="${WHITE}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" transform="${at(372, 34, 0, 0.9)}"/></g>`;
      const topBand =
        clock(462, 136, 8, 0.95, P) +
        zed(594, 226, -10, 64, WHITE) +
        zed(670, 172, -4, 86, P.butter) +
        zed(760, 104, 8, 112, WHITE) +
        moon + spark;
      const gutters =
        slice(892, 760, 68, 0.78, P) +
        zed(28, 1000, -14, 62, P.butter);
      const heap =
        pizzaBox(468, 1505, -6, 1.0, P) +
        can(104, 1440, -10, 1.0, { body: P.charcoal, band: P.butter, bolt: P.butter }) +
        mug(250, 1524, 5, 0.95, { body: WHITE, text: P.orange, steam: P.charcoal }) +
        can(792, 1426, 14, 1.0, { body: P.butter, band: P.orange, bolt: P.charcoal }) +
        can(730, 1572, 98, 0.9, { body: P.orange, band: WHITE, bolt: P.butter });
      root.innerHTML = style('grind-all-nighter',
        `.bg-grind-all-nighter .sway{transform-box:view-box;transform-origin:0px 112px;animation:gan-sway 7s ease-in-out infinite alternate}` +
        `@keyframes gan-sway{from{transform:rotate(-1.4deg)}to{transform:rotate(1.4deg)}}`) +
        svgOpen() +
        `<rect width="${W}" height="${H}" fill="${c.bg}"/>` +
        lamp + topBand + gutters + heap +
        `</svg>`;
    },
  });

  // ======================================================================
  // 3. BROWSER TABS — windows fanned in the top band, stacked up from the bottom
  // ======================================================================
  // A browser window drawn from its top-left corner: tab strip, address bar, page.
  function browser(w, h, o, P, r) {
    const n = o.tabs, tw = Math.min(150, (w - 120) / n);
    let s =
      `<rect width="${w}" height="${h}" rx="20" fill="${WHITE}" stroke="${INK}" stroke-width="${SW}"/>` +
      `<path d="M0,58 V20 Q0,0 20,0 H${w - 20} Q${w},0 ${w},20 V58 Z" fill="${o.bar}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    [P.orange, P.butter, WHITE].forEach((col, i) => {
      s += `<circle cx="${24 + i * 22}" cy="30" r="7.5" fill="${col}" stroke="${INK}" stroke-width="4"/>`;
    });
    for (let i = 0; i < n; i++) {
      const x = 96 + i * tw, on = i === o.active;
      if (on) {
        s += `<path d="M${f(x)},58 V24 Q${f(x)},12 ${f(x + 12)},12 H${f(x + tw - 12)} Q${f(x + tw)},12 ${f(x + tw)},24 V58" ` +
          `fill="${WHITE}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` +
          `<rect x="${f(x + 4)}" y="51" width="${f(tw - 8)}" height="14" fill="${WHITE}"/>`;
      } else if (i + 1 !== o.active && i < n - 1) {
        s += `<path d="M${f(x + tw)},22 V48" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".5"/>`;
      }
      s += `<circle cx="${f(x + 20)}" cy="36" r="8" fill="${o.fav[i % o.fav.length]}" stroke="${INK}" stroke-width="3.5"/>` +
        `<rect x="${f(x + 34)}" y="32" width="${f(tw - 64)}" height="8" rx="4" fill="${INK}" opacity="${on ? 0.8 : 0.4}"/>` +
        `<path d="M${f(x + tw - 20)},31 l9,9 M${f(x + tw - 11)},31 l-9,9" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
    }
    s += `<rect x="16" y="72" width="${w - 32}" height="36" rx="18" fill="${o.addr}" stroke="${INK}" stroke-width="5"/>` +
      `<rect x="32" y="87" width="15" height="12" rx="2" fill="${INK}"/>` +
      `<path d="M35,87 v-4 a4.5,4.5 0 0 1 9,0 v4" fill="none" stroke="${INK}" stroke-width="3"/>` +
      `<rect x="58" y="86" width="${f((w - 32) * 0.46)}" height="9" rx="4.5" fill="${INK}" opacity=".55"/>`;
    if (o.hero) {
      const iw = Math.min(200, w * 0.42), ih = Math.min(130, h - 150);
      s += `<rect x="22" y="126" width="${f(iw)}" height="${f(ih)}" rx="12" fill="${o.hero}" stroke="${INK}" stroke-width="5"/>` +
        `<path d="M30,${f(126 + ih - 8)} L${f(22 + iw * 0.36)},${f(126 + ih * 0.42)} L${f(22 + iw * 0.6)},${f(126 + ih * 0.72)} ` +
        `L${f(22 + iw * 0.76)},${f(126 + ih * 0.55)} L${f(14 + iw)},${f(126 + ih - 8)} Z" fill="${WHITE}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
        `<circle cx="${f(22 + iw * 0.78)}" cy="${f(126 + ih * 0.28)}" r="${f(ih * 0.11)}" fill="${P.butter}" stroke="${INK}" stroke-width="4"/>`;
      for (let y = 132, i = 0; y < Math.min(h - 18, 126 + ih + 4); y += 24, i++) {
        s += `<rect x="${f(42 + iw)}" y="${y}" width="${f((w - iw - 66) * (i ? 0.45 + r() * 0.5 : 0.9))}" height="${i ? 9 : 14}" rx="5" ` +
          `fill="${i ? INK : o.bar}" opacity="${i ? 0.25 : 1}"${i ? '' : ` stroke="${INK}" stroke-width="3"`}/>`;
      }
    } else {
      for (let y = 128, i = 0; y < h - 16; y += 24, i++) {
        s += `<rect x="22" y="${y}" width="${f((w - 44) * (i ? 0.4 + r() * 0.55 : 0.62))}" height="${i ? 9 : 14}" rx="5" ` +
          `fill="${i ? INK : o.bar}" opacity="${i ? 0.25 : 1}"${i ? '' : ` stroke="${INK}" stroke-width="3"`}/>`;
      }
    }
    return s;
  }
  // window as one sticker, rotated about its centre
  const win = (cx, cy, w, h, rot, o, P, r) =>
    `<g><g transform="${at(cx + SH, cy + SH, rot)} translate(${-w / 2} ${-h / 2})">` +
      `<rect width="${w}" height="${h}" rx="20" fill="${INK}"/></g>` +
    `<g transform="${at(cx, cy, rot)} translate(${-w / 2} ${-h / 2})">${browser(w, h, o, P, r)}</g></g>`;

  const CURSOR = 'M0,0 L0,92 L22,72 L38,104 L56,96 L40,64 L70,64 Z';
  const cursor = (x, y, rot, s, P) => sticker(x, y, rot, s, `<path d="${CURSOR}"/>`,
    `<path d="M-16,-30 L-10,-14 M-34,-12 L-18,-6 M6,-34 L4,-18" stroke="${P.charcoal}" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="${CURSOR}" fill="${WHITE}" stroke="${INK}" stroke-width="${f(SW / s)}" stroke-linejoin="round"/>`);

  const globe = (x, y, rot, R, fill) => sticker(x, y, rot, 1, `<circle r="${R}"/>`,
    `<circle r="${R}" fill="${fill}" stroke="${INK}" stroke-width="${SW}"/>` +
    `<g fill="none" stroke="${INK}" stroke-width="6">` +
      `<ellipse rx="${f(R * 0.45)}" ry="${R}"/>` +
      `<path d="M0,${-R} V${R} M${-R},0 H${R} M${f(-R * 0.86)},${f(-R * 0.5)} Q0,${f(-R * 0.36)} ${f(R * 0.86)},${f(-R * 0.5)} ` +
      `M${f(-R * 0.86)},${f(R * 0.5)} Q0,${f(R * 0.64)} ${f(R * 0.86)},${f(R * 0.5)}"/>` +
    `</g>`);

  const LINK_A = '<rect x="-74" y="-21" width="84" height="42" rx="21"/>';
  const LINK_B = '<rect x="-10" y="-21" width="84" height="42" rx="21"/>';
  const link = (x, y, rot, s, col) => `<g transform="${at(x, y, rot, s)}" fill="none" stroke-linejoin="round">` +
    `<g stroke="${INK}" stroke-width="24" transform="translate(${SH / s} ${SH / s})">${LINK_A}${LINK_B}</g>` +
    `<g stroke="${INK}" stroke-width="24">${LINK_A}</g><g stroke="${col}" stroke-width="10">${LINK_A}</g>` +
    `<g stroke="${INK}" stroke-width="24">${LINK_B}</g><g stroke="${col}" stroke-width="10">${LINK_B}</g></g>`;

  registerBg({
    id: 'web-browser-tabs',
    name: 'Browser Tabs',
    palette: 'cream',
    render(root, c) {
      const P = c.P, r = cookedRng(8080);
      // giant quiet globe lines behind the chart panel
      const ghost = `<g fill="none" stroke="${P.orange}" stroke-opacity=".06" stroke-width="16">` +
        `<circle cx="450" cy="790" r="400"/><ellipse cx="450" cy="790" rx="180" ry="400"/>` +
        `<path d="M50,790 H850 M450,390 V1190 M104,590 Q450,640 796,590 M104,990 Q450,940 796,990"/></g>`;
      const topBand =
        win(170, 150, 380, 170, -6, { bar: P.orange, addr: P.cream, tabs: 3, active: 0, fav: [P.charcoal, P.butter, P.cream] }, P, r) +
        win(442, 164, 330, 158, 5, { bar: P.charcoal, addr: P.butter, tabs: 2, active: 1, fav: [P.orange, P.butter] }, P, r) +
        globe(744, 130, -12, 80, P.cream) +
        `<g>${link(864, 212, -62, 0.74, P.charcoal)}</g>`;
      // a scrollbar down the right gutter: bare shapes, so the motion layer leaves it still
      const gutters =
        `<rect x="866" y="380" width="34" height="830" rx="17" fill="${INK}"/>` +
        `<rect x="858" y="372" width="34" height="830" rx="17" fill="${WHITE}" stroke="${INK}" stroke-width="7"/>` +
        `<path d="M864,404 L875,390 L886,404 Z M864,1170 L875,1184 L886,1170 Z" fill="${INK}"/>` +
        `<rect x="863" y="560" width="24" height="220" rx="12" fill="${P.charcoal}" stroke="${INK}" stroke-width="6"/>` +
        `<path d="M869,656 H881 M869,670 H881 M869,684 H881" stroke="${WHITE}" stroke-width="4" stroke-linecap="round"/>` +
        globe(18, 930, 18, 44, P.butter);
      const bottom =
        win(240, 1532, 560, 380, -5, { bar: P.butter, addr: WHITE, tabs: 3, active: 1, fav: [P.orange, P.charcoal, P.cream], hero: P.orange }, P, r) +
        win(660, 1566, 540, 360, 4, { bar: P.cream, addr: WHITE, tabs: 2, active: 0, fav: [P.butter, P.orange] }, P, r) +
        cursor(560, 1404, -8, 1.0, P);
      root.innerHTML = style('web-browser-tabs') + svgOpen() +
        `<rect width="${W}" height="${H}" fill="${c.bg}"/>` +
        ghost + topBand + gutters + bottom +
        `</svg>`;
    },
  });

  // ======================================================================
  // 4. GIT GRAPH — one continuous graph framing the content zone
  // ======================================================================
  const TAG = 'M-24,0 L0,-28 H96 Q108,-28 108,-16 V16 Q108,28 96,28 H0 Z';
  const tag = (x, y, rot, label, fill, col) => sticker(x, y, rot, 1, `<path d="${TAG}"/>`,
    `<path d="${TAG}" fill="${fill}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>` +
    `<circle cx="-2" cy="0" r="7" fill="${INK}"/>` +
    txt(56, 12, 34, col, label, 'letter-spacing="-1"'));
  const pill = (x, y, rot, label, fill, col, w, pointer) => sticker(x, y, rot, 1,
    `<rect x="${-w / 2}" y="-28" width="${w}" height="56" rx="28"/>` + (pointer ? '<path d="M-14,26 L0,50 L14,26 Z"/>' : ''),
    (pointer ? `<path d="M-14,24 L0,50 L14,24 Z" fill="${fill}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>` : '') +
    `<rect x="${-w / 2}" y="-28" width="${w}" height="56" rx="28" fill="${fill}" stroke="${INK}" stroke-width="${SW}"/>` +
    txt(0, 12, 34, col, label, 'letter-spacing="-1"'));
  const CLOUD = 'M-70,34 C-108,34 -108,-14 -70,-16 C-68,-56 -14,-66 2,-32 C18,-66 76,-56 70,-14 C106,-12 106,34 70,34 Z';
  const cloud = (x, y, rot, s, P) => sticker(x, y, rot, s, `<path d="${CLOUD}"/>`,
    `<path d="${CLOUD}" fill="${WHITE}" stroke="${INK}" stroke-width="${f(SW / s)}" stroke-linejoin="round"/>` +
    `<path d="M0,-34 L30,0 H12 V26 H-12 V0 H-30 Z" fill="${P.butter}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`);
  const prBadge = (x, y, rot, P) => sticker(x, y, rot, 1, '<circle r="58"/>',
    `<circle r="58" fill="${P.orange}" stroke="${INK}" stroke-width="${SW}"/>` +
    `<g fill="none" stroke="${WHITE}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">` +
      `<path d="M-20,-18 V18 M22,18 V-8 Q22,-22 8,-22 H-2 M6,-32 L-4,-22 L6,-12"/></g>` +
    `<g fill="${P.orange}" stroke="${WHITE}" stroke-width="7"><circle cx="-20" cy="-26" r="9"/><circle cx="-20" cy="26" r="9"/><circle cx="22" cy="26" r="9"/></g>`);

  registerBg({
    id: 'git-branch-lines',
    name: 'Git Graph',
    palette: 'charcoal',
    render(root, c) {
      const P = c.P;
      const lanes = [
        // main: in from the right edge, down the left gutter, out along the bottom
        ['M940,180 H114 Q34,180 34,260 V1380 Q34,1460 114,1460 H940', P.butter],
        // a long-lived branch forks off main at the top, runs down the right gutter, merges at the bottom
        ['M680,180 C790,180 866,210 866,310 V1330 C866,1420 830,1460 740,1460', P.cream],
        // short feature branches that fork and merge back inside the bands
        ['M190,180 C190,120 220,92 280,92 H400 C460,92 480,120 480,180', P.orange],
        ['M380,1460 C380,1400 410,1372 470,1372 H540 C600,1372 620,1400 620,1460', P.orange],
        // an open release branch still being pushed
        ['M200,1460 C200,1520 230,1548 290,1548 H556', WHITE],
      ];
      const sh = lanes.map(([d]) => `<path d="${d}"/>`).join('');
      const graphLines =
        `<g fill="none" stroke="${INK}" stroke-width="44" stroke-linecap="round" stroke-linejoin="round" transform="translate(8 8)">${sh}</g>` +
        `<g fill="none" stroke="${INK}" stroke-width="44" stroke-linecap="round" stroke-linejoin="round">${sh}` +
          `<path d="M552,1514 L604,1548 L552,1582 Z" fill="${INK}" stroke-width="20"/></g>` +
        `<g fill="none" stroke-width="26" stroke-linecap="round" stroke-linejoin="round">` +
          lanes.map(([d, col]) => `<path d="${d}" stroke="${col}"/>`).join('') +
          `<path d="M552,1514 L604,1548 L552,1582 Z" fill="${WHITE}" stroke="${WHITE}" stroke-width="6"/></g>`;
      // commits (white dots) and merge commits (ringed)
      const commits = [[330, 180], [600, 180], [300, 92], [400, 92], [34, 400], [34, 660], [34, 940], [34, 1200],
        [866, 440], [866, 770], [866, 1100], [290, 1460], [505, 1372], [320, 1548], [450, 1548]];
      const merges = [[480, 180], [620, 1460], [740, 1460]];
      let dots = '';
      commits.forEach(([x, y]) => {
        dots += `<circle cx="${x}" cy="${y}" r="17" fill="${WHITE}" stroke="${INK}" stroke-width="9"/>`;
      });
      merges.forEach(([x, y]) => {
        dots += `<circle cx="${x}" cy="${y}" r="26" fill="${WHITE}" stroke="${INK}" stroke-width="9"/>` +
          `<circle cx="${x}" cy="${y}" r="10" fill="${INK}"/>`;
      });
      // direction chevrons along the gutter lanes
      dots += `<path d="M22,524 L34,538 L46,524 M22,808 L34,822 L46,808 M22,1068 L34,1082 L46,1068 ` +
        `M854,614 L866,600 L878,614 M854,946 L866,932 L878,946" fill="none" stroke="${INK}" stroke-width="7" ` +
        `stroke-linecap="round" stroke-linejoin="round"/>` +
        `<circle class="pulse" cx="600" cy="180" r="30" fill="none" stroke="${P.butter}" stroke-width="6"/>`;
      // the whole graph is one full-card group, so the motion layer leaves it in place (only the
      // scene breathes) and the lanes never tear apart; the stickers on top float.
      const graph = `<g>${graphLines}<g>${dots}</g></g>`;
      // big quiet ghost branch behind the content
      const ghost = `<path d="M250,300 V560 C250,760 650,700 650,900 V1290" fill="none" stroke="${INK}" stroke-opacity=".08" ` +
        `stroke-width="70" stroke-linecap="round"/>` +
        `<circle cx="250" cy="560" r="54" fill="${INK}" fill-opacity=".08"/><circle cx="650" cy="900" r="54" fill="${INK}" fill-opacity=".08"/>`;
      const stickers =
        tag(74, 96, -10, 'v2.0', P.butter, INK) +
        pill(600, 92, 4, 'HEAD', INK, P.butter, 136, true) +
        cloud(786, 92, 6, 0.95, P) +
        prBadge(126, 1362, -10, P) +
        tag(668, 1544, 6, 'v1.0', WHITE, P.charcoal) +
        pill(742, 1384, -5, 'main', P.butter, INK, 120, false);
      root.innerHTML = style('git-branch-lines',
        `.bg-git-branch-lines .pulse{transform-box:fill-box;transform-origin:center;animation:gbl-p 2.6s ease-out infinite}` +
        `@keyframes gbl-p{from{transform:scale(.7);opacity:.95}to{transform:scale(1.9);opacity:0}}`) +
        svgOpen() +
        `<rect width="${W}" height="${H}" fill="${c.bg}"/>` +
        ghost + graph + stickers +
        `</svg>`;
    },
  });
})();
