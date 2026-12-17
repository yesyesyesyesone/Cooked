// Cooked backgrounds, set H: "Manners, drama, ghosts & laps".
// Portrait 9:16 card compositions (viewBox 900 x 1600). Flat sticker style: thick ink outlines,
// hard offset shadows, authored SVG only. See registry.js for the contract.
// Content zone (x 7–93%, y 18–80%) = viewBox x 63–837, y 288–1280: objects live in the top band,
// the bottom band and the thin side gutters; only big quiet shapes pass behind the zone.
(function () {
  const f = n => Math.round(n * 10) / 10;
  const D2R = Math.PI / 180;
  const at = (x, y, rot = 0, s = 1) => `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${Math.round(s * 1000) / 1000})`;
  const FONT = 'font-family="Bricolage Grotesque, sans-serif" font-weight="900"';
  const INK = '#141210', YEL = '#FFE047';
  const SW = 10, SHX = 9, SHY = 11;                    // ink outline, hard shadow offset (viewBox units)
  const ln = (sw, col = INK) => `stroke="${col}" stroke-width="${f(sw)}" stroke-linejoin="round" stroke-linecap="round"`;
  const svg = (id, css, body) =>
    `<style>${css}\n@media (prefers-reduced-motion: reduce){.bg-${id} *{animation:none!important}}</style>` +
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1600" preserveAspectRatio="xMidYMid slice" ` +
    `style="position:absolute;inset:0;width:100%;height:100%;display:block" aria-hidden="true">${body}</svg>`;
  // A sticker: hard offset shadow + the object. obj(sw) -> { sil, body }, drawn around 0,0 at scale 1.
  // The shadow is offset in card space so it always falls down-right, whatever the rotation.
  const stick = (x, y, rot, s, obj, shade = INK, k = 1) => {
    const sw = SW * k / s, o = obj(sw);
    const sh = shade ? `<g transform="${at(x + SHX, y + SHY, rot, s)}" fill="${shade}" ${ln(sw, shade)}>${o.sil}</g>` : '';
    return `<g>${sh}<g transform="${at(x, y, rot, s)}">${o.body}</g></g>`;
  };
  const sparkle = (R, col) => {
    const k = f(R * 0.16), r = f(R);
    return `<path d="M0 ${-r}Q${k} ${-k} ${r} 0Q${k} ${k} 0 ${r}Q${-k} ${k} ${-r} 0Q${-k} ${-k} 0 ${-r}Z" fill="${col}"/>`;
  };

  // ---------- shared objects ----------
  const HEART = 'M0 48C-30 28-56 8-56-16C-56-36-40-48-24-48C-12-48-4-40 0-32C4-40 12-48 24-48C40-48 56-36 56-16C56 8 30 28 0 48Z';
  const heart = (fill, shine = '#FAF5E8') => sw => ({
    sil: `<path d="${HEART}"/>`,
    body: `<path d="${HEART}" fill="${fill}" ${ln(sw)}/>` +
      (shine ? `<path d="M-36-12Q-37-30-20-33" fill="none" ${ln(sw * 0.9, shine)} opacity=".9"/>` : ''),
  });
  // broken heart: two halves split along a zigzag crack, pulled apart
  const HL = 'M0 48C-30 28-56 8-56-16C-56-36-40-48-24-48C-12-48-4-40 0-32L-10-14L8 2L-6 20L4 34Z';
  const HR = 'M0-32C4-40 12-48 24-48C40-48 56-36 56-16C56 8 30 28 0 48L4 34L-6 20L8 2L-10-14Z';
  const LT = 'translate(-9 4) rotate(-10)', RT = 'translate(9 -3) rotate(9)';
  const broken = fill => sw => ({
    sil: `<path d="${HL}" transform="${LT}"/><path d="${HR}" transform="${RT}"/>`,
    body: `<path d="${HL}" transform="${LT}" fill="${fill}" ${ln(sw)}/><path d="${HR}" transform="${RT}" fill="${fill}" ${ln(sw)}/>`,
  });

  // =====================================================================
  // 1. Pretty Please: a garland swag pinned across the top with a bow in the middle,
  //    a mirrored swag across the bottom, daisies pinning the corners, "pls"/"ty" bubbles
  // =====================================================================
  const petals = (n, R, r) => {
    const step = 2 * Math.PI / n, P = (a, rr) => `${f(Math.cos(a) * rr)} ${f(Math.sin(a) * rr)}`;
    let d = '';
    for (let i = 0; i < n; i++) {
      const a0 = i * step - Math.PI / 2, a1 = a0 + step, am = a0 + step / 2, sp = step * 0.62;
      d += (i ? '' : `M${P(a0, r)}`) + `C${P(am - sp, R * 1.2)} ${P(am + sp, R * 1.2)} ${P(a1, r)}`;
    }
    return d + 'Z';
  };
  const PET = petals(10, 60, 22);
  const daisy = (petal, mid) => sw => ({
    sil: `<path d="${PET}"/>`,
    body: `<path d="${PET}" fill="${petal}" ${ln(sw)}/>` +
      `<circle r="21" fill="${mid}" ${ln(sw)}/><circle cx="-6" cy="-7" r="5.5" fill="#FAF5E8" opacity=".9"/>`,
  });
  const bow = (col, knot) => sw => {
    const loop = 'M-6-4C-40-66-124-74-128-22C-131 18-70 36-6 6Z';
    const tail = 'M-12 10L-60 116L-38 102L-26 126L10 18Z';
    const crease = 'M-24-8C-52-34-92-42-106-20';
    const both = (d, attrs) => `<path d="${d}" ${attrs}/><path d="${d}" transform="scale(-1 1)" ${attrs}/>`;
    return {
      sil: both(tail, '') + both(loop, '') + `<rect x="-26" y="-30" width="52" height="58" rx="18"/>`,
      body: both(tail, `fill="${col}" ${ln(sw)}`) + both(loop, `fill="${col}" ${ln(sw)}`) +
        both(crease, `fill="none" ${ln(sw * 0.6)}`) +
        `<rect x="-26" y="-30" width="52" height="58" rx="18" fill="${knot}" ${ln(sw)}/>` +
        `<path d="M-12-14Q-10-20-2-20" fill="none" ${ln(sw * 0.7, '#FAF5E8')}/>`,
    };
  };
  const bubble = (w, h, fill, text, tcol, tail, fs) => sw => {
    const r = h * 0.44, x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2, tx = tail * w * 0.2;
    const tip = tail > 0 ? `H${f(tx + 20)}L${f(tx + 34)} ${f(y1 + 36)}L${f(tx - 14)} ${f(y1)}` : `H${f(tx + 14)}L${f(tx - 34)} ${f(y1 + 36)}L${f(tx - 20)} ${f(y1)}`;
    const d = `M${f(x0 + r)} ${f(y0)}H${f(x1 - r)}Q${f(x1)} ${f(y0)} ${f(x1)} ${f(y0 + r)}V${f(y1 - r)}Q${f(x1)} ${f(y1)} ${f(x1 - r)} ${f(y1)}` +
      tip + `H${f(x0 + r)}Q${f(x0)} ${f(y1)} ${f(x0)} ${f(y1 - r)}V${f(y0 + r)}Q${f(x0)} ${f(y0)} ${f(x0 + r)} ${f(y0)}Z`;
    return {
      sil: `<path d="${d}"/>`,
      body: `<path d="${d}" fill="${fill}" ${ln(sw)}/>` +
        `<text x="0" y="2" ${FONT} font-size="${fs || f(h * 0.6)}" letter-spacing="-2" fill="${tcol}" text-anchor="middle" dominant-baseline="central">${text}</text>`,
    };
  };

  registerBg({
    id: 'polite-hearts-flowers', name: 'Pretty Please', palette: 'cream',
    render(root, c) {
      const id = 'polite-hearts-flowers', P = c.P, W = P.cream;
      const qb = (p0, p1, p2, t) => [0, 1].map(k => (1 - t) * (1 - t) * p0[k] + 2 * t * (1 - t) * p1[k] + t * t * p2[k]);
      const rope = d => `<path d="${d}" fill="none" ${ln(16)}/><path d="${d}" fill="none" ${ln(6, W)} stroke-dasharray="2 14"/>`;
      // big quiet heart behind the meter
      let s = `<path d="${HEART}" transform="translate(450 800) scale(6.3)" fill="${W}" opacity=".07"/>` +
        `<path d="${HEART}" transform="translate(450 800) scale(5.6)" fill="none" stroke="${W}" stroke-width="1.1" stroke-dasharray="4 5" opacity=".22"/>`;

      // top swag: anchored under the corner daisies, sagging to the bow
      const T0 = [-40, 34], T1 = [450, 300], T2 = [940, 34];
      const tp = t => qb(T0, T1, T2, t);
      let items = '';
      const dangle = (t, len, body, s0, rot) => {
        const [x, y] = tp(t);
        return `<path d="M${f(x)} ${f(y)}L${f(x)} ${f(y + len - 20)}" ${ln(6)}/>` + stick(x, y + len, rot, s0, body);
      };
      { const [x, y] = tp(0.2); items += stick(x, y, 12, 0.6, daisy(P.butter, YEL), INK, 0.7); }
      items += dangle(0.34, 56, heart(P.cream), 0.6, -8);
      { const [x, y] = tp(0.8); items += stick(x, y, -14, 0.6, daisy(P.cream, YEL), INK, 0.7); }
      items += dangle(0.66, 52, heart(W, P.orange), 0.58, 9);
      items += stick(450, 162, -3, 0.8, bow(P.cream, P.butter));
      s += `<g>${rope(`M${T0}Q${T1} ${T2}`)}<g>${items}</g></g>`;

      // bottom swag: mirrored, a big heart where the bow is
      const B0 = [-40, 1592], B1 = [450, 1300], B2 = [940, 1592];
      const bp = t => qb(B0, B1, B2, t);
      items = '';
      { const [x, y] = bp(0.24); items += stick(x, y, -10, 0.74, daisy(W, YEL), INK, 0.75); }
      { const [x, y] = bp(0.76); items += stick(x, y, 14, 0.74, daisy(W, YEL), INK, 0.75); }
      { const [x, y] = bp(0.37); items += stick(x, y - 4, -14, 0.42, heart(P.charcoal)); }
      { const [x, y] = bp(0.63); items += stick(x, y - 4, 16, 0.42, heart(YEL)); }
      items += stick(450, 1452, 4, 1.05, heart(W, P.cream));
      s += `<g>${rope(`M${B0}Q${B1} ${B2}`)}<g>${items}</g></g>`;

      // corner daisies pinning the swags
      s += stick(50, 46, 8, 1.35, daisy(W, YEL));
      s += stick(860, 42, -6, 1.15, daisy(W, YEL));
      s += stick(36, 1566, 20, 1.3, daisy(P.butter, YEL));
      s += stick(872, 1560, -12, 1.15, daisy(P.cream, YEL));

      // "pls" / "ty" bubbles
      s += stick(128, 208, -6, 1, bubble(168, 92, W, 'pls', P.charcoal, -1));
      s += stick(778, 206, 7, 1, bubble(128, 92, P.butter, 'ty', P.orange, 1));
      s += stick(172, 1352, 5, 1, bubble(150, 84, P.cream, 'ty!', P.orange, -1, 50));
      s += stick(736, 1346, -6, 1, bubble(156, 84, W, 'pls', P.orange, 1, 50));

      // little hearts drifting up the side gutters
      [[34, 520, -14, 0.42, P.cream], [866, 650, 12, 0.4, P.butter], [32, 900, 10, 0.36, W], [866, 1020, -10, 0.42, P.charcoal], [34, 1190, -6, 0.34, YEL]]
        .forEach(([x, y, r, k, col]) => { s += stick(x, y, r, k, heart(col)); });
      // a few sparkles in the top and bottom bands
      [[300, 40, 16, W], [600, 52, 14, P.butter], [330, 1290, 12, W], [580, 1296, 14, P.butter], [452, 34, 10, W]]
        .forEach(([x, y, k, col]) => { s += `<g transform="${at(x, y, 10)}">${sparkle(k, col)}</g>`; });
      root.innerHTML = svg(id, '', s);
    },
  });

  // =====================================================================
  // 2. Two-Timer: two phones in opposite corners (top-left / bottom-right) buzzing at each other,
  //    side-eye in the free top corner, love letters and broken hearts in the free bottom corner
  // =====================================================================
  const phone = (screen, out, num) => sw => {
    const t = sw * 0.6;
    return {
      sil: `<rect x="-90" y="-160" width="180" height="320" rx="34"/><path d="${HEART}" transform="translate(88 -70) scale(.62)"/>`,
      body: `<rect x="-90" y="-160" width="180" height="320" rx="34" fill="${INK}" ${ln(sw)}/>` +
        `<rect x="-76" y="-146" width="152" height="292" rx="22" fill="${screen}"/>` +
        `<rect x="-26" y="-140" width="52" height="15" rx="7.5" fill="${INK}"/>` +
        `<rect x="-62" y="-104" width="94" height="44" rx="20" fill="#FAF5E8" ${ln(t)}/>` +
        `<circle cx="-38" cy="-82" r="5.5" fill="${INK}"/><circle cx="-22" cy="-82" r="5.5" fill="${INK}"/><circle cx="-6" cy="-82" r="5.5" fill="${INK}"/>` +
        `<rect x="-14" y="-42" width="78" height="58" rx="20" fill="${out}" ${ln(t)}/>` +
        `<path d="${HEART}" transform="translate(25 -13) scale(.3)" fill="#FAF5E8"/>` +
        `<rect x="-62" y="34" width="106" height="40" rx="18" fill="#FAF5E8" ${ln(t)}/>` +
        `<rect x="-46" y="49" width="60" height="10" rx="5" fill="${INK}" opacity=".3"/>` +
        `<rect x="4" y="90" width="60" height="36" rx="16" fill="${out}" ${ln(t)}/>` +
        `<rect x="-32" y="133" width="64" height="7" rx="3.5" fill="${INK}" opacity=".55"/>` +
        `<path d="${HEART}" transform="translate(88 -70) scale(.62)" fill="#FF4D00" ${ln(sw / 0.62)}/>` +
        `<text x="88" y="-74" ${FONT} font-size="46" fill="#FAF5E8" text-anchor="middle" dominant-baseline="central">${num}</text>`,
    };
  };
  const EYE = 'M-48-8Q0-20 48-8Q46 40 0 40Q-46 40-48-8Z';
  const sideEyes = look => sw => {
    let sil = '', body = '';
    [[-62, 'M-108-52L-30-40'], [62, 'M30-46L108-64']].forEach(([cx, brow]) => {
      sil += `<path d="${EYE}" transform="translate(${cx} 0)"/>`;
      body += `<g transform="translate(${cx} 0)"><path d="${EYE}" fill="#FAF5E8" ${ln(sw)}/>` +
        `<circle cx="${look * 24}" cy="16" r="17" fill="${INK}"/><circle cx="${look * 24 - 6}" cy="10" r="5" fill="#FAF5E8"/>` +
        `<path d="M-58-12Q0-26 58-12" fill="none" ${ln(sw * 1.5)}/></g>` +
        `<path d="${brow}" fill="none" ${ln(sw * 1.4)}/>`;
    });
    return { sil, body };
  };
  const envelope = (paper, flap, seal) => sw => ({
    sil: `<rect x="-80" y="-54" width="160" height="108" rx="10"/>`,
    body: `<rect x="-80" y="-54" width="160" height="108" rx="10" fill="${paper}" ${ln(sw)}/>` +
      `<path d="M-76 50L-16 8M76 50L16 8" fill="none" ${ln(sw * 0.7)}/>` +
      `<path d="M-78-50L0 18L78-50" fill="${flap}" ${ln(sw)}/>` +
      `<path d="${HEART}" transform="translate(0 16) scale(.36)" fill="${seal}" ${ln(sw * 0.7 / 0.36)}/>`,
  });
  const badge = (fill, txt, tcol) => sw => ({
    sil: `<circle r="34"/>`,
    body: `<circle r="34" fill="${fill}" ${ln(sw)}/><text x="0" y="2" ${FONT} font-size="40" fill="${tcol}" text-anchor="middle" dominant-baseline="central">${txt}</text>`,
  });

  registerBg({
    id: 'drama-two-phones', name: 'Two-Timer', palette: 'charcoal',
    render(root, c) {
      const id = 'drama-two-phones', P = c.P, W = P.cream;
      // big quiet broken heart behind the copy
      let s = `<g transform="translate(450 800) scale(5.6)" fill="${W}" opacity=".07"><path d="${HL}" transform="${LT}"/><path d="${HR}" transform="${RT}"/></g>`;
      // buzz marks around each phone
      const buzz = (x, y, rot, col) =>
        `<g><path transform="${at(x, y, rot)}" d="M0-34Q14-17 0 0Q-14 17 0 34M24-26Q36-13 24 0Q12 13 24 26" fill="none" ${ln(9, col)}/></g>`;
      // phone one: top-left, phone two: bottom-right (badges 1 and 2)
      s += stick(150, 142, -12, 0.74, phone(P.cream, P.orange, '1'));
      s += buzz(292, 100, 18, P.butter);
      s += stick(724, 1458, 12, 0.92, phone(P.butter, P.charcoal, '2'));
      s += buzz(560, 1430, 190, P.cream);
      // side-eye at the top right, looking back at phone one
      s += stick(668, 128, 4, 0.92, sideEyes(-1));
      // between them: a broken heart, a love letter, a "2" badge
      s += stick(452, 214, -10, 0.62, broken(P.orange));
      s += stick(828, 246, 12, 0.62, envelope(W, P.cream, P.orange));
      // bottom-left: love letters and a broken heart, a little side-eye
      s += stick(168, 1396, -12, 1.05, envelope(W, P.butter, P.orange));
      s += stick(108, 1534, 10, 0.72, envelope(P.cream, W, P.charcoal));
      s += stick(390, 1520, 14, 0.82, broken(P.butter));
      s += stick(330, 1356, -8, 0.42, heart(P.orange));
      // gutters: small hearts + notification badges floating up
      s += stick(34, 560, -12, 0.42, heart(P.orange));
      s += stick(862, 700, 12, 0.78, badge(P.orange, '2', W));
      s += stick(34, 930, 8, 0.42, broken(P.cream));
      s += stick(866, 1100, -10, 0.42, heart(P.butter));
      s += stick(36, 1200, 0, 0.7, badge(P.butter, '!', P.charcoal));
      // sparkles
      [[560, 52, 16, P.butter], [400, 70, 11, W], [850, 1300, 12, W], [470, 1590, 12, P.butter], [600, 1310, 10, P.butter]]
        .forEach(([x, y, k, col]) => { s += `<g transform="${at(x, y, 12)}">${sparkle(k, col)}</g>`; });
      root.innerHTML = svg(id, '', s);
    },
  });

  // =====================================================================
  // 3. Spooky Night: a landscape. Moon and a bat flock in the sky band, a grassy hill
  //    across the very bottom with ghosts peeking over it, fog wisps drifting in front
  // =====================================================================
  const BAT = 'M0-16L9-30L13-12C32-20 62-42 104-32C92-16 88 0 90 16Q76 4 62 16Q50 2 36 18Q24 8 13 20C9 32-9 32-13 20Q-24 8-36 18Q-50 2-62 16Q-76 4-90 16C-88 0-92-16-104-32C-62-42-32-20-13-12L-9-30Z';
  const bat = (col, eye) => sw => ({
    sil: `<path d="${BAT}"/>`,
    body: `<path d="${BAT}" fill="${col}" ${ln(sw)}/>` +
      `<path d="M16-8L64-30M16-4L56 8M-16-8L-64-30M-16-4L-56 8" fill="none" ${ln(sw * 0.5)} opacity=".4"/>` +
      `<circle cx="-5" cy="-8" r="4.5" fill="${eye}"/><circle cx="5" cy="-8" r="4.5" fill="${eye}"/>`,
  });
  const GHOST = 'M-50 44V-14C-50-74 50-74 50-14V44Q38 30 25 44Q12 58 0 44Q-12 30-25 44Q-38 58-50 44Z';
  const ARM = 'M-46 6C-68 8-82-6-76-24C-66-28-56-20-46-12Z';
  const ghost = (col, blush, wave) => sw => ({
    sil: `<path d="${GHOST}"/>`,
    body: `<path d="${ARM}" fill="${col}" ${ln(sw)}/><path d="${ARM}" transform="scale(-1 ${wave ? -1 : 1}) ${wave ? 'translate(0 -6)' : ''}" fill="${col}" ${ln(sw)}/>` +
      `<path d="${GHOST}" fill="${col}" ${ln(sw)}/>` +
      `<ellipse cx="-17" cy="-14" rx="8" ry="11" fill="${INK}"/><ellipse cx="17" cy="-14" rx="8" ry="11" fill="${INK}"/>` +
      `<ellipse cx="0" cy="12" rx="7" ry="9" fill="${INK}"/>` +
      `<circle cx="-31" cy="4" r="7" fill="${blush}"/><circle cx="31" cy="4" r="7" fill="${blush}"/>`,
  });
  const MOON = R => `M0 ${-R}A${R} ${R} 0 0 0 0 ${R}A${f(R * 0.6)} ${R} 0 0 1 0 ${-R}Z`;
  const moon = (col) => sw => ({
    sil: `<path d="${MOON(120)}"/>`,
    body: `<path d="${MOON(120)}" fill="${col}" ${ln(sw)}/>` +
      `<circle cx="-98" cy="4" r="11" fill="none" ${ln(sw * 0.55)} opacity=".35"/>` +
      `<circle cx="-86" cy="-56" r="7" fill="none" ${ln(sw * 0.55)} opacity=".35"/>` +
      `<circle cx="-84" cy="58" r="8" fill="none" ${ln(sw * 0.55)} opacity=".35"/>`,
  });
  const wisp = (x, y, w, col, op) =>
    `<g opacity="${op}"><path transform="translate(${f(x)} ${f(y)})" d="M${f(-w / 2)} 0C${f(-w / 4)} -20 ${f(-w / 10)} 16 ${f(w / 8)} 0S${f(w * 0.36)} -14 ${f(w / 2)} -2M${f(-w / 4)} 30C${f(-w / 10)} 18 ${f(w / 10)} 40 ${f(w * 0.3)} 28" fill="none" ${ln(20, col)}/></g>`;

  registerBg({
    id: 'spooky-bats', name: 'Spooky Night', palette: 'charcoal',
    render(root, c) {
      const id = 'spooky-bats', P = c.P, W = P.cream, r = cookedRng(1031);
      // quiet: faint fog banks behind the graveyard, faint halo rings round the moon
      let s = `<path d="M-40 560C160 520 300 600 520 560S820 520 960 560" fill="none" stroke="${W}" stroke-width="70" stroke-linecap="round" opacity=".035"/>` +
        `<path d="M-40 980C140 1020 360 940 560 990S820 1010 960 970" fill="none" stroke="${W}" stroke-width="90" stroke-linecap="round" opacity=".035"/>` +
        `<circle cx="772" cy="148" r="170" fill="none" stroke="${P.butter}" stroke-width="16" opacity=".08"/>` +
        `<circle cx="772" cy="148" r="216" fill="none" stroke="${P.butter}" stroke-width="12" opacity=".045"/>`;
      // stars (static) in the sky band and gutters
      const spots = [[60, 50], [250, 30], [380, 140], [560, 40], [600, 250], [880, 300], [30, 300], [24, 780], [878, 560], [870, 1210], [520, 120], [180, 160]];
      spots.forEach(([x, y], i) => {
        s += i % 3 === 2 ? `<circle cx="${x}" cy="${y}" r="${f(3 + r() * 3)}" fill="${W}" opacity=".7"/>`
          : `<g transform="${at(x, y, r() * 40)}">${sparkle(8 + r() * 10, i % 2 ? P.cream : W)}</g>`;
      });
      // the moon, top right, with one bat crossing it in silhouette
      s += stick(772, 148, -22, 1.05, moon(P.butter), P.charcoal);
      s += stick(690, 196, -14, 0.6, bat(P.orange, YEL), INK);
      // the flock, sweeping up from the left
      [[128, 86, -14, 0.86, P.charcoal], [336, 196, 10, 0.62, P.cream], [480, 72, -8, 0.7, P.charcoal], [560, 238, 14, 0.42, P.charcoal], [214, 236, -6, 0.46, P.orange]]
        .forEach(([x, y, rot, k, col]) => { s += stick(x, y, rot, k, bat(col, YEL), INK); });
      // gutter bats + a tiny ghost
      s += stick(14, 640, 16, 0.44, bat(P.orange, YEL), null);
      s += stick(888, 880, -18, 0.44, bat(P.charcoal, YEL), null);
      s += stick(34, 1130, 6, 0.4, ghost(W, P.orange), null);
      // little ghost hovering in the sky band
      s += stick(72, 236, -10, 0.56, ghost(W, P.orange, 1), null);
      // back hill, ghosts rising from behind the front hill, front hill with grass
      const yB = x => 1452 - 74 * Math.exp(-(((x - 470) / 250) ** 2));
      const yF = x => 1512 - 80 * Math.exp(-(((x - 150) / 230) ** 2)) - 58 * Math.exp(-(((x - 770) / 190) ** 2));
      let back = 'M-20 1620', front = 'M-20 1620';
      for (let x = -20; x <= 920; x += 20) back += `L${x} ${f(yB(x))}`;
      for (let x = -20, i = 0; x <= 920; x += 16, i++) front += `L${x} ${f(yF(x))}L${x + 8} ${f(yF(x + 8) - 16 - (i % 3 === 0 ? 10 : 0))}`;
      s += `<path d="${back}L920 1620Z" fill="${P.charcoal}" opacity=".45"/>`;
      s += stick(176, 1380, -6, 1, ghost(W, P.orange), INK);
      s += stick(724, 1404, 8, 0.82, ghost(P.cream, P.orange, 1), INK);
      s += `<path d="${front}L920 1620Z" fill="${P.charcoal}"/>`;
      // a third ghost out on the hill, fog wisps in front
      s += stick(462, 1548, 4, 0.5, ghost(W, P.orange), INK);
      s += wisp(300, 1566, 320, W, 0.22);
      s += wisp(720, 1580, 280, P.cream, 0.2);
      s += wisp(450, 1336, 300, W, 0.1);
      root.innerHTML = svg(id, '', s);
    },
  });

  // =====================================================================
  // 4. Race Day: corner logic. Curved track lanes sweep through the top-left and bottom-right
  //    corners, a checkered finish strip runs along the bottom edge (crossing the lanes),
  //    crossed flags top right, traffic cones bottom left, speed lines everywhere
  // =====================================================================
  const cone = (h, body, stripe, base) => sw => {
    const hw = y => 46 - 34 * (-y / h);
    const band = (t0, t1) => {
      const y0 = -h * t0, y1 = -h * t1;
      return `<path d="M${f(-hw(y0))} ${f(y0)}L${f(-hw(y1))} ${f(y1)}L${f(hw(y1))} ${f(y1)}L${f(hw(y0))} ${f(y0)}Z" fill="${stripe}"/>`;
    };
    const shape = `M-46 0L-12 ${-h}Q0 ${-h - 10} 12 ${-h}L46 0Z`;
    return {
      sil: `<path d="${shape}"/><rect x="-66" y="-8" width="132" height="22" rx="8"/>`,
      body: `<path d="${shape}" fill="${body}"/>` + band(0.26, 0.42) + band(0.58, 0.7) +
        `<path d="${shape}" fill="none" ${ln(sw)}/>` +
        `<rect x="-66" y="-8" width="132" height="22" rx="8" fill="${base}" ${ln(sw)}/>`,
    };
  };
  // a checkered flag on a pole; the cloth waves (cells follow the wave)
  const flag = (cloth) => sw => {
    const fw = 200, fh = 140, top = -300, cols = 5, rows = 4;
    const Pt = (u, v) => [8 + u * fw, top + v * fh + 14 * Math.sin(u * 5.4) + 10 * u];
    const pt = (u, v) => Pt(u, v).map(f).join(' ');
    let edge = '';
    for (let i = 0; i <= 10; i++) edge += (i ? 'L' : 'M') + pt(i / 10, 0);
    for (let i = 10; i >= 0; i--) edge += 'L' + pt(i / 10, 1);
    edge += 'Z';
    let cells = '';
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if ((i + j) % 2) continue;
      const u0 = i / cols, u1 = (i + 1) / cols, um = (u0 + u1) / 2, v0 = j / rows, v1 = (j + 1) / rows;
      cells += `M${pt(u0, v0)}L${pt(um, v0)}L${pt(u1, v0)}L${pt(u1, v1)}L${pt(um, v1)}L${pt(u0, v1)}Z`;
    }
    return {
      sil: `<path d="${edge}"/><rect x="-8" y="${top - 6}" width="16" height="${-top + 6}" rx="8"/>`,
      body: `<rect x="-8" y="${top - 6}" width="16" height="${-top + 6}" rx="8" fill="${INK}" ${ln(sw)}/>` +
        `<path d="${edge}" fill="${cloth}"/><path d="${cells}" fill="${INK}"/><path d="${edge}" fill="none" ${ln(sw)}/>` +
        `<circle cx="0" cy="${top - 10}" r="16" fill="${YEL}" ${ln(sw)}/>`,
    };
  };
  const crossedFlags = sw => {
    const a = flag('#FAF5E8')(sw), b = flag('#FAF5E8')(sw);
    const L = 'translate(70 0) rotate(-24) scale(-1 1)', R = 'translate(-70 0) rotate(24)';
    return {
      sil: `<g transform="${L}">${a.sil}</g><g transform="${R}">${b.sil}</g>`,
      body: `<g transform="${L}">${a.body}</g><g transform="${R}">${b.body}</g>`,
    };
  };
  const speed = (x, y, len, col, rot = 0) =>
    `<g><path transform="${at(x, y, rot)}" d="M0-22H${len}M${f(len * 0.3)} 0H${f(len * 1.15)}M${f(-len * 0.1)} 22H${f(len * 0.55)}" fill="none" ${ln(10, col)}/></g>`;

  registerBg({
    id: 'race-track-flags', name: 'Race Day', palette: 'cobalt',
    render(root, c) {
      const id = 'race-track-flags', P = c.P, W = P.cream;
      // quiet: the racing line, a big dashed stadium loop behind the chart
      let s = `<rect x="70" y="250" width="760" height="1110" rx="380" fill="none" stroke="${W}" stroke-width="22" stroke-dasharray="70 46" opacity=".6"/>`;
      // track lanes through a corner (static ground: bare shapes)
      const track = (cx, cy, r0, r1, a0, a1, lanes) => {
        const arc = rr => {
          const p = a => `${f(cx + Math.cos(a * D2R) * rr)} ${f(cy + Math.sin(a * D2R) * rr)}`;
          return `M${p(a0)}A${rr} ${rr} 0 0 1 ${p(a1)}`;
        };
        const rc = r0 - 14, inner = rc - 13, outR = (r1 + inner) / 2, outW = r1 - inner + SW;
        let t = `<path d="${arc(outR)}" transform="translate(${SHX} ${SHY})" fill="none" stroke="${INK}" stroke-width="${f(outW)}"/>` +
          `<path d="${arc(outR)}" fill="none" stroke="${INK}" stroke-width="${f(outW)}"/>` +
          `<path d="${arc((r0 + r1) / 2)}" fill="none" stroke="${P.charcoal}" stroke-width="${r1 - r0}"/>`;
        for (let k = 1; k < lanes; k++) t += `<path d="${arc(r0 + (r1 - r0) * k / lanes)}" fill="none" stroke="${W}" stroke-width="7" stroke-dasharray="34 26" stroke-linecap="round"/>`;
        t += `<path d="${arc(rc)}" fill="none" stroke="${W}" stroke-width="22"/>` +
          `<path d="${arc(rc)}" fill="none" stroke="${P.orange}" stroke-width="22" stroke-dasharray="30 30"/>`;
        return t;
      };
      s += track(-24, -24, 156, 292, -14, 104, 2);
      s += track(924, 1624, 156, 292, 166, 284, 2);
      // finish strip along the bottom edge, crossing the bottom-right lanes
      const SQ = 30, y0 = 1540;
      let sq = '';
      for (let i = 0; i < 31; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) sq += `M${i * SQ} ${y0 + j * SQ}h${SQ}v${SQ}h${-SQ}Z`;
      s += `<rect x="-20" y="${y0}" width="940" height="80" fill="${W}"/><path d="${sq}" fill="${INK}"/>` +
        `<path d="M-20 ${y0}H920" ${ln(SW)}/>`;
      // crossed flags, top right
      s += stick(668, 262, 0, 0.6, crossedFlags);
      // cones on the finish strip, bottom left
      s += stick(96, 1540, -4, 1.0, cone(150, P.orange, W, P.charcoal));
      s += stick(214, 1540, 5, 0.72, cone(150, YEL, W, P.charcoal));
      s += stick(345, 1516, -78, 0.6, cone(150, P.orange, W, P.charcoal));
      // speed lines
      s += speed(346, 156, 70, P.orange);
      s += speed(380, 232, 46, P.charcoal);
      s += speed(450, 1452, 80, P.charcoal);
      s += speed(520, 1360, 50, P.orange);
      s += speed(14, 520, 36, P.charcoal);
      s += speed(852, 700, 34, P.orange);
      s += speed(10, 960, 40, P.orange);
      s += speed(850, 1160, 36, P.charcoal);
      root.innerHTML = svg(id, '', s);
    },
  });
})();
