// Cooked backgrounds, set I: "Awards night" (drawn for the 9:16 portrait card).
// Three different layout logics:
//   idea-lightbulbs      thought clouds pinned to three corners, bulbs bursting out of them,
//                        a pencil doodling along the bottom, one giant quiet bulb behind the panel
//   coder-keycaps        keycaps raining down a top band, braces + cursor in the gutters,
//                        only a few tiny caps at the edges low down (a podium fills the bottom 45%)
//   gameshow-spotlights  a fixed stage frame (marquee bulbs top and bottom, curtains in the gutters)
//                        with two spotlights sweeping from the top corners, stars on the stage
// Objects are top-level <g> groups so the shared float layer moves them; stage pieces that must stay
// put live in one full-bleed layer (it carries an invisible full-size rect, so the float skips it).
// All authored SVG, deterministic via cookedRng, motion stops under prefers-reduced-motion.
(function () {
  const OPEN = '<svg viewBox="0 0 900 1600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0;width:100%;height:100%;display:block">';
  const FONT = 'Bricolage Grotesque, sans-serif';
  const INK = '#141210', YEL = '#FFE047', WHITE = '#FAF5E8';
  const STILL = '<rect width="900" height="1600" fill="none"/>';
  const f = n => Math.round(n * 10) / 10;
  const reduce = id => `@media (prefers-reduced-motion: reduce){.bg-${id} *{animation:none!important}}`;
  const at = (x, y, rot, s) => `transform="translate(${f(x)} ${f(y)})${rot ? ` rotate(${f(rot)})` : ''}${s && s !== 1 ? ` scale(${s})` : ''}"`;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const txt = (x, y, size, fill, s, extra) =>
    `<text x="${f(x)}" y="${f(y)}" font-family="${FONT}" font-weight="900" font-size="${f(size)}" fill="${fill}" text-anchor="middle"${extra || ''}>${esc(s)}</text>`;
  const starPts = (cx, cy, R, r, n) => {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r : R;
      p.push(f(cx + Math.cos(a) * q) + ',' + f(cy + Math.sin(a) * q));
    }
    return p.join(' ');
  };
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i =>
    Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  // 4-point sparkle
  const sparkle = (x, y, R, fill, rot, cls, delay) =>
    `<g ${at(x, y, rot)}><polygon${cls ? ` class="${cls}" style="animation-delay:${delay || 0}s"` : ''} points="${starPts(0, 0, R, R * 0.36, 4)}" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`;

  // ================= 1. Lightbulb Storm (violet) =================
  // light bulb, glass centre at (0,-12) r 50, screw base below, tip at y 86
  const BULB = 'M-24 42C-24 26 -50 14 -50 -12A50 50 0 1 1 50 -12C50 14 24 26 24 42Z';
  const BULB_SIL = BULB + 'M-26 38H26V76L13 88H-13L-26 76Z';
  function bulb(o) {
    let s = `<g ${at(o.x, o.y, o.rot, o.s)}>`;
    if (o.glow) {
      let d = '';
      for (let i = 0; i < 9; i++) {
        const a = ((-205 + i * 28.75) * Math.PI) / 180;
        d += `M${f(Math.cos(a) * 70)} ${f(-12 + Math.sin(a) * 70)}L${f(Math.cos(a) * 96)} ${f(-12 + Math.sin(a) * 96)}`;
      }
      s += `<path class="ray" style="animation-delay:${o.delay || 0}s" d="${d}" stroke="${o.glow}" stroke-width="10" stroke-linecap="round"/>`;
    }
    s += `<path d="${BULB_SIL}" transform="translate(8 10)" fill="${INK}"/>`;
    s += `<path d="${BULB}" fill="${o.fill}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
    s += `<path d="M-33 -20A37 37 0 0 1 -12 -47" fill="none" stroke="${o.fill === WHITE ? YEL : WHITE}" stroke-width="9" stroke-linecap="round"/>`;
    s += `<path d="M-12 40V18L-6 4L0 18L6 4L12 18V40" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += `<rect x="-26" y="38" width="52" height="38" rx="7" fill="${o.base}" stroke="${INK}" stroke-width="7"/>`;
    s += `<path d="M-26 51H26M-26 63H26" stroke="${INK}" stroke-width="5"/>`;
    s += `<path d="M-13 76H13L7 88H-7Z" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
    return s + '</g>';
  }
  // scalloped thought cloud around an ellipse
  function cloudPath(cx, cy, rx, ry, n, rng) {
    const pts = [], ph = rng() * Math.PI;
    for (let i = 0; i < n; i++) {
      const a = ph + (i * 2 * Math.PI) / n, j = 0.93 + rng() * 0.14;
      pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
    }
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 1; i <= n; i++) {
      const p = pts[i % n], q = pts[i - 1], r = Math.hypot(p[0] - q[0], p[1] - q[1]) * (0.56 + rng() * 0.12);
      d += `A${f(r)} ${f(r)} 0 0 1 ${f(p[0])} ${f(p[1])}`;
    }
    return d + 'Z';
  }
  const BOLT = 'M0 0L-34 66H-8L-28 132L40 48H12L30 0Z';

  registerBg({
    id: 'idea-lightbulbs',
    name: 'Lightbulb Storm',
    palette: 'charcoal',
    render(root, c) {
      const P = c.P, id = 'idea-lightbulbs', rng = cookedRng(2718);
      const cloud = (cx, cy, rx, ry, n, fill) => {
        const d = cloudPath(cx, cy, rx, ry, n, rng);
        return `<g><path d="${d}" transform="translate(10 12)" fill="${INK}"/><path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/></g>`;
      };
      const bolt = (x, y, rot, s, fill) =>
        `<g ${at(x, y, rot, s)}><path d="${BOLT}" transform="translate(7 9)" fill="${INK}"/><path d="${BOLT}" fill="${fill}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/></g>`;
      const doodle = (d, col, w) => `<g><path d="${d}" fill="none" stroke="${col}" stroke-width="${w || 7}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      let s = '';

      // quiet giant bulb behind the award panel (same hue, barely lighter)
      s += `<g ${at(450, 790, 0, 4.4)}><path d="${BULB}" fill="${WHITE}" opacity=".06"/>` +
        `<path d="${BULB}M-26 38H26V76L13 88H-13L-26 76Z" fill="none" stroke="${WHITE}" stroke-width="2.2" stroke-linejoin="round" opacity=".13"/>` +
        `<path d="M-26 51H26M-26 63H26" stroke="${WHITE}" stroke-width="2" opacity=".13"/></g>`;

      // ---- top band: two clouds hanging off the top corners, bulbs bursting out of them
      s += cloud(190, 40, 235, 112, 9, WHITE);
      s += cloud(770, 22, 190, 96, 8, P.cream);
      s += bolt(130, 128, 8, 0.8, YEL);
      s += bulb({ x: 395, y: 150, s: 0.92, rot: 14, fill: c.acc, base: WHITE, glow: YEL, delay: -0.6 });
      s += bulb({ x: 640, y: 168, s: 1.02, rot: -10, fill: YEL, base: P.cream, glow: WHITE, delay: -1.7 });
      s += bulb({ x: 840, y: 205, s: 0.46, rot: 22, fill: P.orange, base: WHITE });
      s += sparkle(522, 44, 24, c.acc, 8, 'tw', -0.4);
      s += sparkle(258, 238, 15, WHITE, 0, 'tw', -1.9);
      s += sparkle(860, 122, 13, YEL, 12, 'tw', -2.6);
      // thought-bubble trail dropping from the left cloud into the gutter
      s += `<g><ellipse cx="62" cy="200" rx="20" ry="17" fill="${WHITE}" stroke="${INK}" stroke-width="6"/>` +
        `<ellipse cx="40" cy="250" rx="14" ry="12" fill="${WHITE}" stroke="${INK}" stroke-width="5"/>` +
        `<ellipse cx="30" cy="292" rx="9" ry="8" fill="${WHITE}" stroke="${INK}" stroke-width="4"/></g>`;

      // ---- side gutters: doodles and sparks only
      let sp = '';
      for (let i = 0; i <= 30; i++) {
        const t = i / 30, a = t * 2.6 * 2 * Math.PI, r = 3 + t * 22;
        sp += (i ? 'L' : 'M') + f(38 + Math.cos(a) * r) + ' ' + f(640 + Math.sin(a) * r);
      }
      s += doodle(sp, WHITE, 6);
      s += sparkle(40, 470, 16, YEL, 0, 'tw', -1.1);
      s += sparkle(40, 1040, 18, c.acc, 10, 'tw', -2.2);
      s += doodle('M864 560C846 590 882 610 864 640C846 670 882 690 864 720C846 750 882 770 864 800', c.acc, 7);
      s += sparkle(866, 410, 15, WHITE, 0, 'tw', -0.3);
      s += sparkle(864, 1000, 17, YEL, -8, 'tw', -3.1);
      s += `<g ${at(40, 880, -10)}>${txt(0, 0, 64, c.acc, '?', ` stroke="${INK}" stroke-width="5" paint-order="stroke"`)}</g>`;
      s += `<g ${at(868, 1180, 12)}>${txt(0, 0, 60, P.orange, '!', ` stroke="${INK}" stroke-width="5" paint-order="stroke"`)}</g>`;

      // ---- bottom band: a pencil doodling, a cloud rising off the bottom-right corner
      s += cloud(735, 1585, 245, 125, 9, WHITE);
      s += bulb({ x: 690, y: 1415, s: 0.98, rot: 8, fill: c.acc, base: WHITE, glow: YEL, delay: -2.3 });
      s += bolt(865, 1312, 20, 0.55, YEL);
      s += bulb({ x: 96, y: 1360, s: 0.56, rot: -18, fill: YEL, base: WHITE });
      // the pencil and the loop it is drawing
      s += doodle('M372 1432C420 1404 440 1352 408 1340C374 1328 380 1392 436 1382C490 1372 480 1318 534 1306', WHITE, 7);
      s += `<g ${at(118, 1522, -20, 0.9)}>` +
        `<path d="M-84 -26H220L292 0L220 26H-84Z" transform="translate(9 11)" fill="${INK}"/>` +
        `<rect x="-84" y="-24" width="46" height="48" rx="14" fill="${P.orange}" stroke="${INK}" stroke-width="7"/>` +
        `<rect x="-44" y="-26" width="44" height="52" fill="${P.cream}" stroke="${INK}" stroke-width="7"/>` +
        `<path d="M-30 -26V26M-14 -26V26" stroke="${INK}" stroke-width="5"/>` +
        `<rect x="0" y="-26" width="220" height="52" fill="${YEL}" stroke="${INK}" stroke-width="7"/>` +
        `<path d="M4 -8H216M4 9H216" stroke="${INK}" stroke-width="4" opacity=".35"/>` +
        `<path d="M220 -26L292 0L220 26Z" fill="${WHITE}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` +
        `<path d="M268 -9L292 0L268 9Z" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`;
      s += `<g ${at(250, 1345, -12)}><polygon points="${starPts(0, 0, 40, 17, 5)}" fill="none" stroke="${c.acc}" stroke-width="7" stroke-linejoin="round"/></g>`;
      s += `<g ${at(520, 1478, 12)}>${txt(0, 0, 92, YEL, '?', ` stroke="${INK}" stroke-width="7" paint-order="stroke"`)}</g>`;
      s += sparkle(598, 1322, 14, WHITE, 0, 'tw', -0.9);
      s += sparkle(412, 1575, 16, c.acc, 0, 'tw', -1.6);

      const css = `.bg-${id} .ray{animation:il-glow 2.6s ease-in-out infinite alternate}
.bg-${id} .tw{transform-box:fill-box;transform-origin:center;animation:il-tw 3.4s ease-in-out infinite}
@keyframes il-glow{to{opacity:.35}}
@keyframes il-tw{50%{transform:scale(.62) rotate(20deg)}}${reduce(id)}`;
      root.innerHTML = `<style>${css}</style>${OPEN}${s}</svg>`;
    },
  });

  // ================= 2. Keycap Rain (pink) =================
  // chunky keycap centred at 0,0: dark skirt, lighter top face, label; falling streaks stay vertical
  function keycap(o) {
    const w = o.w, h = o.h, sk = o.skirt || mix(o.face, INK, 0.3), fs = o.fs || h * 0.42;
    let s = `<g ${at(o.x, o.y)}>`;
    if (o.streak) {
      s += `<path d="M${f(-w * 0.22)} ${f(-h / 2 - 22)}v${-o.streak}M${f(w * 0.2)} ${f(-h / 2 - 36)}v${f(-o.streak * 0.65)}" stroke="${o.sc}" stroke-width="8" stroke-linecap="round" opacity=".75"/>`;
    }
    s += `<g transform="rotate(${f(o.rot)})">`;
    s += `<rect x="${f(-w / 2 + 9)}" y="${f(-h / 2 + 11)}" width="${w}" height="${h}" rx="16" fill="${INK}"/>`;
    s += `<rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${w}" height="${h}" rx="16" fill="${sk}" stroke="${INK}" stroke-width="7"/>`;
    s += `<rect x="${f(-w / 2 + 10)}" y="${f(-h / 2 + 6)}" width="${w - 20}" height="${h - 26}" rx="12" fill="${o.face}" stroke="${INK}" stroke-width="5"/>`;
    s += txt(0, -7 + fs * 0.36, fs, o.ink, o.label, o.ls ? ` letter-spacing="${o.ls}"` : '');
    return s + '</g></g>';
  }
  // curly brace '{', 48 wide x 300 tall, drawn as an outlined stroke
  const BRACE = 'M40 0C16 0 20 26 20 56V112C20 136 12 150 -2 150C12 150 20 164 20 188V244C20 274 16 300 40 300';

  registerBg({
    id: 'coder-keycaps',
    name: 'Keycap Rain',
    palette: 'cream',
    render(root, c) {
      const P = c.P, id = 'coder-keycaps';
      const K = { // face, skirt, label colour
        w: [WHITE, '#f6bfe0', c.bg], m: [P.cream, '#6fd8cb', INK], l: [P.butter, '#a6cf3a', INK],
        v: [P.charcoal, '#3300a6', P.butter], y: [YEL, '#e9a800', INK], k: [INK, '#000000', P.cream],
      };
      const SZ = { U: [112, 106], W: [168, 106], M: [132, 82], S: [84, 80] };
      const cap = (x, y, u, rot, k, label, extra) => keycap(Object.assign({
        x, y, w: SZ[u][0], h: SZ[u][1], rot, face: K[k][0], skirt: K[k][1], ink: K[k][2], label, sc: WHITE,
      }, extra || {}));
      let s = '';

      // ---- top band: keycaps raining in two staggered rows; the lower row falls through the gaps
      s += cap(88, 106, 'U', -12, 'w', '{', { fs: 50 });
      s += cap(272, 98, 'W', 6, 'v', '</>', { fs: 42 });
      s += cap(470, 114, 'U', 10, 'l', ';', { fs: 54 });
      s += cap(655, 94, 'U', -8, 'k', 'esc', { fs: 34 });
      s += cap(834, 112, 'U', 12, 'y', '}', { fs: 50 });
      s += cap(166, 222, 'S', 16, 'm', 'A', { streak: 46 });
      s += cap(385, 228, 'S', -12, 'y', '=', { streak: 54, fs: 40 });
      s += cap(562, 220, 'S', 8, 'w', '#', { streak: 48 });
      s += cap(745, 226, 'M', -6, 'm', 'tab', { fs: 34, streak: 50 });
      // cursor bar blinking at the start of the line
      s += `<g ${at(40, 232, -6)}><g class="blink"><rect x="-6" y="-44" width="30" height="88" fill="${INK}"/>` +
        `<rect x="-15" y="-55" width="30" height="88" rx="4" fill="${P.cream}" stroke="${INK}" stroke-width="6"/></g></g>`;

      // ---- side gutters: braces and a couple of small caps
      const brace = (tr, col) => `<g transform="${tr}"><path d="${BRACE}" transform="translate(6 8)" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${BRACE}" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${BRACE}" fill="none" stroke="${col}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      s += brace('translate(14 380)', c.acc);
      s += brace('translate(886 430) scale(-1 1)', P.butter);
      s += cap(38, 790, 'S', -10, 'l', '(', { w: 58, h: 60, fs: 30 });
      s += cap(864, 830, 'S', 12, 'v', ')', { w: 58, h: 60, fs: 30 });
      s += sparkle(38, 320, 14, YEL, 0, 'tw', -0.8);
      s += sparkle(866, 360, 16, WHITE, 0, 'tw', -2.1);

      // ---- low down: only a few small caps hugging the far edges (the podium lives here)
      s += cap(36, 1120, 'S', 22, 'y', '$', { w: 62, h: 60, fs: 28 });
      s += cap(866, 1290, 'S', -18, 'w', ']', { w: 62, h: 60, fs: 28 });
      s += cap(36, 1460, 'S', -12, 'm', 'fn', { w: 64, h: 62, fs: 24 });
      s += cap(864, 1520, 'S', 16, 'l', '/', { w: 62, h: 60, fs: 28 });

      const css = `.bg-${id} .blink{animation:ck-blink 1.1s steps(1) infinite}
.bg-${id} .tw{transform-box:fill-box;transform-origin:center;animation:ck-tw 3.2s ease-in-out infinite}
@keyframes ck-blink{50%{opacity:0}}
@keyframes ck-tw{50%{transform:scale(.6) rotate(25deg)}}${reduce(id)}`;
      root.innerHTML = `<style>${css}</style>${OPEN}${s}</svg>`;
    },
  });

  // ================= 3. Game Show (ink) =================
  registerBg({
    id: 'gameshow-spotlights',
    name: 'Game Show',
    palette: 'charcoal',
    render(root, c) {
      const P = c.P, id = 'gameshow-spotlights';
      const pleat = mix(P.orange, INK, 0.38);

      // ---- fixed stage frame (one full-bleed layer, the float leaves it alone)
      let st = STILL;
      // curtains: pulled into the gutters, tied low, flaring out over the stage floor
      const CURT = 'M-40 60H196C184 176 126 244 58 292C52 600 52 1000 46 1316C70 1380 126 1440 162 1490V1640H-40Z';
      const PLEATS = 'M128 60C118 178 76 250 34 300C30 600 30 1000 26 1316C44 1390 90 1450 108 1640M62 60C60 180 40 256 12 304V1316C20 1400 46 1470 50 1640';
      const half = `<path d="${CURT}" fill="${P.orange}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` +
        `<path d="${PLEATS}" fill="none" stroke="${pleat}" stroke-width="7" stroke-linecap="round"/>` +
        `<rect x="-10" y="1300" width="88" height="30" rx="15" fill="${YEL}" stroke="${INK}" stroke-width="6" transform="rotate(-12 34 1315)"/>` +
        `<circle cx="76" cy="1326" r="11" fill="${YEL}" stroke="${INK}" stroke-width="5"/>` +
        `<path d="M66 1336H86L96 1392H56Z" fill="${YEL}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
      st += `<g><g>${half}</g><g transform="matrix(-1 0 0 1 900 0)">${half}</g></g>`;
      // spotlights: can + yoke + translucent beam, sweeping slowly about the lens
      const spot = (x, y, aim, delay) => {
        let g = `<g ${at(x, y, aim)}><g class="sw" style="animation-delay:${delay}s">`;
        g += `<polygon points="-40,16 40,16 290,1500 -290,1500" fill="${WHITE}" opacity=".06"/>`;
        g += `<polygon points="-22,16 22,16 125,1500 -125,1500" fill="${YEL}" opacity=".08"/>`;
        g += `<path d="M0 -84V-190" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M0 -84V-190" stroke="${WHITE}" stroke-width="10" stroke-linecap="round"/>`;
        g += `<path d="M-62 -34V-84H62V-34" fill="none" stroke="${INK}" stroke-width="20" stroke-linejoin="round"/>`;
        g += `<path d="M-62 -34V-84H62V-34" fill="none" stroke="${WHITE}" stroke-width="9" stroke-linejoin="round"/>`;
        g += `<rect x="-46" y="-100" width="92" height="104" rx="16" fill="${P.charcoal}" stroke="${INK}" stroke-width="7"/>`;
        g += `<path d="M-24 -84V-30M-8 -84V-30M8 -84V-30M24 -84V-30" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
        g += `<circle cx="-60" cy="-40" r="10" fill="${YEL}" stroke="${INK}" stroke-width="5"/><circle cx="60" cy="-40" r="10" fill="${YEL}" stroke="${INK}" stroke-width="5"/>`;
        g += `<rect x="-56" y="-6" width="112" height="26" rx="10" fill="${P.orange}" stroke="${INK}" stroke-width="7"/>`;
        g += `<ellipse cx="0" cy="20" rx="40" ry="9" fill="${YEL}" stroke="${INK}" stroke-width="5"/>`;
        return g + '</g></g>';
      };
      st += spot(122, 236, -22, 0);
      st += spot(778, 236, 22, -5);
      // marquee bands with chasing bulbs, top and bottom
      let mq = '';
      let val = 'M-30 128';
      for (let i = 0; i < 16; i++) val += 'a30 28 0 0 0 60 0';
      mq += `<path d="${val}V100H-30Z" fill="${P.orange}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
      mq += `<rect x="-30" y="-70" width="960" height="204" fill="${P.charcoal}" stroke="${INK}" stroke-width="8"/>`;
      mq += `<rect x="-30" y="1478" width="960" height="200" fill="${P.charcoal}" stroke="${INK}" stroke-width="8"/>`;
      mq += `<path d="M-30 1494H930M-30 122H930" stroke="${P.orange}" stroke-width="6"/>`;
      for (let i = 0; i < 18; i++) {
        const x = 25 + i * 50, cls = i % 2 ? 'bb' : 'ba', fill = i % 2 ? WHITE : YEL;
        mq += `<circle class="${cls}" cx="${x}" cy="88" r="15" fill="${fill}" stroke="${INK}" stroke-width="5"/>`;
        mq += `<circle class="${i % 2 ? 'ba' : 'bb'}" cx="${x}" cy="1536" r="15" fill="${i % 2 ? YEL : WHITE}" stroke="${INK}" stroke-width="5"/>`;
      }
      st += `<g>${mq}</g>`;
      let s = `<g>${st}</g>`;

      // ---- floating pieces: the APPLAUSE light-box and stars on the stage
      s += `<g ${at(450, 214, -3)}><rect x="-162" y="-40" width="340" height="88" rx="14" fill="${P.charcoal}"/>` +
        `<rect x="-170" y="-48" width="340" height="88" rx="14" fill="${P.orange}" stroke="${INK}" stroke-width="8"/>` +
        `<rect x="-156" y="-34" width="312" height="60" rx="8" fill="none" stroke="${WHITE}" stroke-width="4" opacity=".55"/>` +
        `<g class="blink">${txt(0, 12, 44, WHITE, 'APPLAUSE', ' letter-spacing="2"')}</g></g>`;
      const star = (x, y, R, fill, rot) => `<g ${at(x, y, rot)}><polygon points="${starPts(0, 0, R, R * 0.46, 5)}" transform="translate(7 9)" fill="${P.charcoal}"/>` +
        `<polygon points="${starPts(0, 0, R, R * 0.46, 5)}" fill="${fill}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/></g>`;
      s += star(238, 244, 20, YEL, -8);
      s += star(664, 246, 18, P.cream, 10);
      s += star(150, 1372, 32, WHITE, -10);
      s += star(296, 1420, 44, YEL, 8);
      s += star(458, 1334, 24, P.cream, 0);
      s += star(614, 1416, 40, P.orange, -6);
      s += star(766, 1366, 30, YEL, 12);
      s += sparkle(214, 1300, 14, YEL, 0, 'tw', -0.5);
      s += sparkle(538, 1446, 15, WHITE, 0, 'tw', -1.4);
      s += sparkle(700, 1298, 12, P.cream, 0, 'tw', -2.3);
      s += sparkle(380, 1466, 11, WHITE, 0, 'tw', -3);

      const css = `.bg-${id} .sw{transform-box:view-box;transform-origin:0 0;animation:gs-sw 9s ease-in-out infinite alternate}
.bg-${id} .ba{animation:gs-ch 1.4s steps(1) infinite}
.bg-${id} .bb{animation:gs-ch 1.4s steps(1) -.7s infinite}
.bg-${id} .blink{animation:gs-bl 2.8s steps(1) infinite}
.bg-${id} .tw{transform-box:fill-box;transform-origin:center;animation:gs-tw 3s ease-in-out infinite}
@keyframes gs-sw{from{transform:rotate(-6deg)}to{transform:rotate(7deg)}}
@keyframes gs-ch{50%{opacity:.4}}
@keyframes gs-bl{80%{opacity:.35}}
@keyframes gs-tw{50%{transform:scale(.6) rotate(25deg)}}${reduce(id)}`;
      root.innerHTML = `<style>${css}</style>${OPEN}${s}</svg>`;
    },
  });
})();
