// Cooked backgrounds, set D: "Time, nights & the grind".
// Moons, clocks, calendar pages, coffee mugs. Flat Wrapped style, authored SVG only.
(function () {
  // Centre text zone in viewBox units (x 22-78%, y 32-68%).
  const Z = { x0: 352, x1: 1248, y0: 320, y1: 680 };
  const inZone = (x, y, pad = 0) => x > Z.x0 - pad && x < Z.x1 + pad && y > Z.y0 - pad && y < Z.y1 + pad;
  const f = n => Math.round(n * 10) / 10;
  const D2R = Math.PI / 180;
  const at = (x, y, rot = 0, s = 1) => `transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s * 100) / 100})"`;
  const ANIM = 'transform-box:fill-box;transform-origin:center;';
  const FONT = 'font-family="Bricolage Grotesque, sans-serif" font-weight="900"';
  const svg = (id, css, body) =>
    `<style>${css}\n@media (prefers-reduced-motion: reduce){.bg-${id} *{animation:none!important}}</style>` +
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" ` +
    `style="position:absolute;inset:0;width:100%;height:100%;display:block" aria-hidden="true">${body}</svg>`;
  const paint = (col, sw) => sw ? `fill="none" stroke="${col}" stroke-width="${f(sw)}" stroke-linejoin="round"` : `fill="${col}"`;
  const pickFrom = r => a => a[Math.floor(r() * a.length)];

  // ---------- objects (all drawn around their own origin) ----------
  const moon = (R, col, sw) =>
    `<path d="M0 ${f(-R)}A${f(R)} ${f(R)} 0 0 0 0 ${f(R)}A${f(R * 0.62)} ${f(R)} 0 0 1 0 ${f(-R)}Z" ${paint(col, sw)}/>`;
  const star5 = (R, col, sw) => {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? R * 0.45 : R, a = (-90 + i * 36) * D2R;
      p.push(`${f(Math.cos(a) * rr)},${f(Math.sin(a) * rr)}`);
    }
    return `<polygon points="${p.join(' ')}" ${paint(col, sw)}/>`;
  };
  const sparkle = (R, col) => {
    const k = f(R * 0.14), r = f(R);
    return `<path d="M0 ${-r}Q${k} ${-k} ${r} 0Q${k} ${k} 0 ${r}Q${-k} ${k} ${-r} 0Q${-k} ${-k} 0 ${-r}Z" fill="${col}"/>`;
  };
  const bolt = (s, col, sw) => {
    const pts = [[0.2, -1], [-0.5, 0.12], [-0.04, 0.12], [-0.22, 1], [0.52, -0.22], [0.06, -0.22]];
    return `<polygon points="${pts.map(([x, y]) => `${f(x * s)},${f(y * s)}`).join(' ')}" ${paint(col, sw)}/>`;
  };
  const hand = (a, L, w, col) =>
    `<line x1="0" y1="0" x2="${f(Math.sin(a * D2R) * L)}" y2="${f(-Math.cos(a * D2R) * L)}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round"/>`;
  const ticks = (R, col, only) => {
    let s = '';
    for (let i = 0; i < 12; i++) {
      if (only && !only.includes(i)) continue;
      const a = i * 30 * D2R, big = i % 3 === 0, r0 = R * (big ? 0.6 : 0.68), r1 = R * 0.8;
      s += `<line x1="${f(Math.sin(a) * r0)}" y1="${f(-Math.cos(a) * r0)}" x2="${f(Math.sin(a) * r1)}" y2="${f(-Math.cos(a) * r1)}" stroke="${col}" stroke-width="${f(R * (big ? 0.09 : 0.055))}" stroke-linecap="round"/>`;
    }
    return s;
  };
  const clock = (R, face, rim, hands, hA = 300, mA = 60) =>
    `<circle r="${f(R)}" fill="${face}" stroke="${rim}" stroke-width="${f(R * 0.13)}"/>` + ticks(R, hands) +
    hand(hA, R * 0.42, R * 0.12, hands) + hand(mA, R * 0.64, R * 0.08, hands) + `<circle r="${f(R * 0.1)}" fill="${rim}"/>`;
  const alarm = (R, body, face, hands, ink) => {
    let s = '';
    for (const sgn of [-1, 1]) {
      const a = sgn * 40 * D2R, bx = Math.sin(a) * R * 0.98, by = -Math.cos(a) * R * 0.98;
      s += `<line x1="${f(Math.sin(sgn * 145 * D2R) * R * 0.8)}" y1="${f(-Math.cos(sgn * 145 * D2R) * R * 0.8)}" x2="${f(Math.sin(sgn * 145 * D2R) * R * 1.2)}" y2="${f(-Math.cos(sgn * 145 * D2R) * R * 1.2)}" stroke="${ink}" stroke-width="${f(R * 0.13)}" stroke-linecap="round"/>`;
      s += `<circle cx="${f(bx)}" cy="${f(by)}" r="${f(R * 0.36)}" fill="${body}" stroke="${ink}" stroke-width="${f(R * 0.08)}"/>`;
    }
    s += `<rect x="${f(-R * 0.08)}" y="${f(-R * 1.32)}" width="${f(R * 0.16)}" height="${f(R * 0.32)}" rx="${f(R * 0.06)}" fill="${ink}"/>`;
    return s + clock(R, face, body, hands, 320, 15);
  };
  const melt = (R, face, rim, hands) => {
    const r = n => f(n * R);
    const d = `M${r(-1)} 0A${r(1)} ${r(1)} 0 0 1 ${r(1)} 0C${r(1)} ${r(.5)} ${r(.7)} ${r(.55)} ${r(.55)} ${r(.9)}` +
      `C${r(.45)} ${r(1.25)} ${r(.25)} ${r(1.3)} ${r(.2)} ${r(.9)}C${r(.15)} ${r(.6)} ${r(-.1)} ${r(.55)} ${r(-.2)} ${r(1.5)}` +
      `C${r(-.25)} ${r(1.8)} ${r(-.45)} ${r(1.8)} ${r(-.48)} ${r(1.45)}C${r(-.52)} ${r(.9)} ${r(-1)} ${r(.7)} ${r(-1)} 0Z`;
    return `<path d="${d}" fill="${face}" stroke="${rim}" stroke-width="${r(.12)}" stroke-linejoin="round"/>` +
      ticks(R, hands, [9, 10, 11, 0, 1, 2, 3]) + hand(305, R * 0.42, R * 0.12, hands) + hand(70, R * 0.62, R * 0.08, hands) +
      `<circle r="${r(.1)}" fill="${rim}"/><circle cx="${r(-.36)}" cy="${r(2.08)}" r="${r(.11)}" fill="${rim}"/>`;
  };
  const hourglass = (w, h, frame, glass, sand) =>
    `<path d="M${f(-w * .38)} ${f(-h * .4)}L${f(w * .38)} ${f(-h * .4)}L${f(w * .07)} 0L${f(w * .38)} ${f(h * .4)}L${f(-w * .38)} ${f(h * .4)}L${f(-w * .07)} 0Z" fill="${glass}" stroke="${frame}" stroke-width="${f(w * .07)}" stroke-linejoin="round"/>` +
    `<path d="M${f(-w * .22)} ${f(-h * .2)}L${f(w * .22)} ${f(-h * .2)}L0 ${f(-h * .03)}Z" fill="${sand}"/>` +
    `<path d="M${f(-w * .3)} ${f(h * .38)}Q0 ${f(h * .08)} ${f(w * .3)} ${f(h * .38)}Z" fill="${sand}"/>` +
    `<line x1="0" y1="${f(-h * .03)}" x2="0" y2="${f(h * .3)}" stroke="${sand}" stroke-width="${f(w * .045)}"/>` +
    `<rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h * .1)}" rx="${f(h * .03)}" fill="${frame}"/>` +
    `<rect x="${f(-w / 2)}" y="${f(h * .4)}" width="${f(w)}" height="${f(h * .1)}" rx="${f(h * .03)}" fill="${frame}"/>`;

  // =====================================================================
  // 1. Moonfall: a diagonal stream of moons, stars and shooting stars
  // =====================================================================
  registerBg({
    id: 'time-moonfall', name: 'Moonfall', palette: 'charcoal',
    render(root, c) {
      const id = 'time-moonfall', P = c.P, r = cookedRng(7301), pick = pickFrom(r);
      const cols = [P.butter, P.cream, P.orange, P.cream, P.butter];
      const A = [1260, -100], B = [330, 1100];
      const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
      const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      const trailAng = Math.atan2(-dy, -dx) / D2R;
      let back = `<g opacity=".12" ${at(800, 500, -22)}>${moon(440, P.cream)}</g>`;
      for (const k of [-1, 1]) {
        back += `<line x1="${f(A[0] + nx * 360 * k)}" y1="${f(A[1] + ny * 360 * k)}" x2="${f(B[0] + nx * 360 * k)}" y2="${f(B[1] + ny * 360 * k)}" stroke="${P.cream}" stroke-width="4" stroke-dasharray="1 28" stroke-linecap="round" opacity=".35"/>`;
      }
      // background specks across the whole sky
      let specks = '';
      for (let i = 0; i < 60; i++) {
        const x = r() * 1600, y = r() * 1000;
        if (inZone(x, y, 30)) continue;
        const s = 6 + r() * 12, col = pick(cols);
        specks += r() < 0.5
          ? `<g class="tw" style="animation-delay:-${f(r() * 4)}s"><g ${at(x, y, r() * 40)}>${sparkle(s, col)}</g></g>`
          : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + r() * 3)}" fill="${P.cream}" opacity=".7"/>`;
      }
      // the stream: wide, dense along its spine and thinning toward the edges so it reads as one
      // diagonal river rather than two corner clumps
      const items = [], occ = [];
      for (let i = 0; i < 2000 && items.length < 92; i++) {
        const t = -0.04 + r() * 1.08, u = r() * 2 - 1;
        if (r() > 1 - 0.75 * u * u) continue;
        const off = u * 560, shrink = 1 - 0.3 * Math.abs(u);
        const x = A[0] + dx * t + nx * off, y = A[1] + dy * t + ny * off;
        const k = r(), col = pick(cols);
        let size, body, len = 0, foot;
        if (k < 0.3) {
          size = (36 + r() * 60) * shrink;
          const rot = -40 + r() * 80, ca = Math.cos(rot * D2R), sa = Math.sin(rot * D2R);
          body = `<g ${at(x, y, rot)}>${moon(size, col, r() < 0.25 ? size * 0.14 : 0)}</g>`;
          // a crescent lives in the left half of its box (x -R..0, y -R..R): cover it with two discs
          foot = [-0.5, 0.5].map(v => [x + (-0.5 * ca - v * sa) * size, y + (-0.5 * sa + v * ca) * size, size * 0.62]);
        } else if (k < 0.55) {
          size = (22 + r() * 32) * shrink;
          body = `<g ${at(x, y, r() * 72)}>${star5(size, col, r() < 0.3 ? size * 0.16 : 0)}</g>`;
        } else if (k < 0.8) {
          size = (16 + r() * 16) * shrink;
          len = 110 + r() * 140;
          let tr = '';
          [-0.38, 0, 0.38].forEach((o, j) => {
            const l = len * (j === 1 ? 1 : 0.55 + r() * 0.3);
            tr += `<line x1="${f(size * 1.3)}" y1="${f(o * size)}" x2="${f(size * 1.3 + l)}" y2="${f(o * size)}" stroke="${col}" stroke-width="${f(size * 0.2)}" stroke-linecap="round"/>`;
          });
          body = `<g ${at(x, y, trailAng)}>${tr}<g transform="rotate(${f(r() * 72)})">${star5(size, col)}</g></g>`;
        } else {
          size = (12 + r() * 22) * shrink;
          body = `<g class="tw" style="animation-delay:-${f(r() * 4)}s"><g ${at(x, y, r() * 30)}>${sparkle(size, col)}</g></g>`;
        }
        // footprint: the head, plus discs along a shooting star's trail so trails don't pile onto things
        foot = foot || [[x, y, size * 0.72]];
        for (let d = size * 1.6; len && d < size * 1.3 + len; d += size * 1.1) foot.push([x - ux * d, y - uy * d, size * 0.5]);
        if (foot.some(([px, py, pr]) => inZone(px, py, pr + 30))) continue;
        if (foot.some(([px, py, pr]) => occ.some(([qx, qy, qr]) => Math.hypot(qx - px, qy - py) < qr + pr))) continue;
        occ.push(...foot);
        items.push({ x, y, size, body });
      }
      items.sort((a, b) => b.size - a.size);
      const fall = items.map(o =>
        `<g class="fl" style="animation-delay:-${f(r() * 9)}s;animation-duration:${f(7 + r() * 5)}s">${o.body}</g>`).join('');
      const css =
        `.bg-${id} .fl{animation:${id}-fall 9s ease-in-out infinite alternate}` +
        `@keyframes ${id}-fall{to{transform:translate(${f(ux * 26)}px,${f(uy * 26)}px)}}` +
        `.bg-${id} .tw{${ANIM}animation:${id}-tw 3.2s ease-in-out infinite alternate}` +
        `@keyframes ${id}-tw{to{transform:scale(.55)}}`;
      root.innerHTML = svg(id, css, back + specks + fall);
    },
  });

  // =====================================================================
  // 2. Clockwork: one huge clock cropped off the left edge, small clocks orbiting
  // =====================================================================
  registerBg({
    id: 'time-clockwork', name: 'Clockwork', palette: 'cobalt',
    render(root, c) {
      const id = 'time-clockwork', P = c.P, r = cookedRng(4417);
      const C = [-130, 500], R = 600;   // rim sits just past the card's left edge, clear of the title
      let s = '';
      // orbit paths (quiet dotted outlines)
      for (const rr of [790, 1010]) {
        s += `<circle cx="${C[0]}" cy="${C[1]}" r="${rr}" fill="none" stroke="${P.charcoal}" stroke-width="5" stroke-dasharray="1 26" stroke-linecap="round" opacity=".4"/>`;
      }
      // the giant face
      s += `<circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="${P.cream}" stroke="${P.charcoal}" stroke-width="46"/>`;
      s += `<circle cx="${C[0]}" cy="${C[1]}" r="${R * 0.9}" fill="none" stroke="${P.cream}" stroke-width="8"/>`;
      for (let i = 0; i < 60; i++) {
        const a = i * 6 * D2R, big = i % 5 === 0, r0 = R * (big ? 0.76 : 0.83), r1 = R * 0.87;
        const x1 = C[0] + Math.sin(a) * r1, y1 = C[1] - Math.cos(a) * r1;
        const quiet = inZone(x1, y1, 20);
        s += `<line x1="${f(C[0] + Math.sin(a) * r0)}" y1="${f(C[1] - Math.cos(a) * r0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="${quiet ? P.cream : P.charcoal}" stroke-width="${big ? 16 : 6}" stroke-linecap="round"/>`;
      }
      for (let h = 1; h <= 12; h++) {
        const a = h * 30 * D2R, x = C[0] + Math.sin(a) * R * 0.64, y = C[1] - Math.cos(a) * R * 0.64;
        if (x < -40 || inZone(x, y, 50)) continue;
        s += `<text x="${f(x)}" y="${f(y)}" ${FONT} font-size="96" fill="${P.orange}" text-anchor="middle" dominant-baseline="central">${h}</text>`;
      }
      s += `<g transform="translate(${C[0]} ${C[1]})">` +
        hand(118, 330, 50, P.charcoal) + hand(45, 500, 30, P.orange) + `</g>`;
      // sweeping second hand: invisible full-size circle keeps the fill-box centred on the hub
      s += `<g class="sec"><circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="none"/>` +
        `<line x1="${C[0]}" y1="${C[1] + 90}" x2="${C[0]}" y2="${C[1] - 370}" stroke="${P.charcoal}" stroke-width="9" stroke-linecap="round"/></g>`;
      s += `<circle cx="${C[0]}" cy="${C[1]}" r="44" fill="${P.charcoal}"/><circle cx="${C[0]}" cy="${C[1]}" r="15" fill="${P.butter}"/>`;

      // orbiting small objects (top and bottom bands, right side)
      const W = P.cream, I = P.charcoal;
      const objs = [
        [650, 150, -12, alarm(78, P.orange, W, I, I)],
        [915, 105, 8, clock(58, P.charcoal, I, P.butter, 40, 200)],
        [1175, 150, 6, melt(100, P.butter, I, I)],
        [1445, 150, 10, clock(92, P.orange, I, W, 250, 130)],
        [1462, 555, -9, hourglass(165, 270, I, W, P.orange)],
        [1330, 390, 14, bolt(48, P.charcoal)],
        [790, 255, -14, bolt(36, P.orange)],
        [600, 300, -15, hourglass(110, 180, I, P.butter, P.charcoal)],   // up top, off the podium labels
        [840, 880, 4, clock(92, P.charcoal, I, W, 150, 320)],
        [1100, 850, 10, alarm(80, P.butter, W, P.orange, I)],
        [1365, 885, -8, clock(66, W, I, P.orange, 100, 0)],
        [1560, 860, 20, melt(70, P.charcoal, I, W)],
      ];
      let small = '';
      objs.forEach(([x, y, rot, body]) => {
        small += `<g class="wb" style="animation-delay:-${f(r() * 6)}s;animation-duration:${f(4.5 + r() * 3)}s"><g ${at(x, y, rot)}>${body}</g></g>`;
      });
      [[1010, 250, 16], [720, 740, 12], [1500, 330, 20], [985, 975, 14]].forEach(([x, y, k]) => {
        small += `<g ${at(x, y, 15)}>${sparkle(k, P.charcoal)}</g>`;
      });
      const css =
        `.bg-${id} .sec{${ANIM}animation:${id}-sec 60s linear infinite}` +
        `@keyframes ${id}-sec{to{transform:rotate(360deg)}}` +
        `.bg-${id} .wb{${ANIM}animation:${id}-wb 5s ease-in-out infinite alternate}` +
        `@keyframes ${id}-wb{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}`;
      root.innerHTML = svg(id, css, s + small);
    },
  });

  // =====================================================================
  // 3. Tear-Off Days: a wall of calendar pages, a hole in the middle, pages flying loose
  // =====================================================================
  registerBg({
    id: 'time-tear-off', name: 'Tear-Off Days', palette: 'cream',
    render(root, c) {
      const id = 'time-tear-off', P = c.P, r = cookedRng(9127), pick = pickFrom(r);
      const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
      const w = 172, h = 196;
      const jag = (y0, amp, n) => {
        let d = '';
        for (let i = 0; i <= n; i++) d += `L${f(-w / 2 + (w * i) / n)} ${f(y0 + (i % 2 ? amp : 0) + (r() - 0.5) * amp * 0.6)}`;
        return d;
      };
      const head = (hc, rc, day) =>
        `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${f(h * 0.24)}" rx="12" fill="${hc}"/>` +
        `<rect x="${-w / 2}" y="${f(-h / 2 + h * 0.12)}" width="${w}" height="${f(h * 0.12)}" fill="${hc}"/>` +
        `<text x="0" y="${f(-h / 2 + h * 0.135)}" ${FONT} font-size="24" letter-spacing="2" fill="${P.cream}" text-anchor="middle" dominant-baseline="central">${day}</text>` +
        `<circle cx="${-w * 0.27}" cy="${-h / 2}" r="9" fill="${rc}"/><circle cx="${w * 0.27}" cy="${-h / 2}" r="9" fill="${rc}"/>`;
      const num = (n, col) =>
        `<text x="0" y="${f(h * 0.15)}" ${FONT} font-size="${f(h * 0.5)}" letter-spacing="${n === 11 ? 6 : -4}" fill="${col}" text-anchor="middle" dominant-baseline="central">${n}</text>`;
      const cross = col =>
        `<path d="M${-w * 0.3} ${f(-h * 0.08)}L${w * 0.3} ${f(h * 0.4)}M${w * 0.3} ${f(-h * 0.08)}L${-w * 0.3} ${f(h * 0.4)}" stroke="${col}" stroke-width="15" stroke-linecap="round"/>`;
      // [paper, number, header] — headers stay ink/violet so they never vanish into the pink slide
      const PAPERS = [[P.cream, P.charcoal, P.charcoal], [P.cream, P.orange, P.charcoal], [P.cream, P.orange, P.charcoal], [P.butter, P.charcoal, P.charcoal], [P.cream, P.charcoal, P.charcoal], [P.cream, P.charcoal, P.charcoal]];

      let wall = '';
      const tiles = [];
      const xs = [40, 255, 470, 685, 900, 1115, 1330, 1545], ys = [5, 240, 500, 765, 1000];
      ys.forEach((y0, row) => xs.forEach((x0, col) => {
        const x = x0 + (row % 2 ? 50 : 0) + (r() - 0.5) * 20, y = y0 + (r() - 0.5) * 20;
        if (x > 150 && x < 1450 && y > 290 && y < 710) return; // the clearing for the title
        const [paper, numCol, hc] = pick(PAPERS);
        const day = DAYS[(row * 8 + col) % 7], n = 1 + Math.floor(r() * 31), k = r();
        let body;
        if (k < 0.16) { // stub: page already torn off
          body = head(hc, P.orange, day) + `<path d="M${-w / 2} ${f(-h / 2 + h * 0.24)}${jag(-h / 2 + h * 0.3, 14, 9).replace(/^L/, 'L')}L${w / 2} ${f(-h / 2 + h * 0.24)}Z" fill="${paper}"/>`;
        } else {
          body = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="12" fill="${paper}"/>` + head(hc, P.orange, day) + num(n, numCol) + (k > 0.72 ? cross(P.orange === paper ? P.charcoal : P.orange) : '');
        }
        tiles.push([x, y]);
        wall += `<g ${at(x, y, (r() - 0.5) * 9)}>${body}</g>`;
      }));

      // loose pages, torn along the top, drifting around the hole
      const loose = [[222, 515, -24, 1.1], [1382, 532, 17, 1.05], [548, 250, -36, 0.68], [1062, 778, 28, 0.72]];
      const looseN = [4, 17, 18, 25];
      let fly = '';
      loose.forEach(([x, y, rot, sc], i) => {
        const [paper, numCol] = pick(PAPERS);
        const d = `M${-w / 2} ${h / 2}${jag(-h / 2, 16, 10)}L${w / 2} ${h / 2}Z`;
        fly += `<g class="fly" style="animation-delay:-${f(r() * 7)}s;animation-duration:${f(6 + r() * 4)}s"><g ${at(x, y, rot, sc)}>` +
          `<path d="${d}" fill="${paper}" stroke="${P.charcoal}" stroke-width="6" stroke-linejoin="round"/>${num(looseN[i], numCol)}${i % 2 ? cross(P.orange) : ''}</g></g>`;
      });
      // scraps of torn paper, only on open pink: off the title zone, the wall and the loose pages
      for (let i = 0, n = 0; i < 400 && n < 6; i++) {
        const x = 60 + r() * 1480, y = 330 + r() * 340, s = 14 + r() * 14;
        if (inZone(x, y, 24 + s) || loose.some(([lx, ly, , ls]) => Math.hypot(lx - x, ly - y) < 120 * ls + s)) continue;
        if (tiles.some(([tx, ty]) => Math.abs(tx - x) < w / 2 + s && Math.abs(ty - y) < h / 2 + s)) continue;
        n++;
        fly += `<g ${at(x, y, r() * 360)}><path d="M${-s} ${-s * .5}L${-s * .3} ${-s * .8}L${s * .2} ${-s * .4}L${s} ${-s * .7}L${s * .8} ${s * .6}L${-s * .9} ${s * .4}Z" fill="${pick([P.cream, P.cream, P.butter])}"/></g>`;
      }
      const css =
        `.bg-${id} .fly{${ANIM}animation:${id}-fly 8s ease-in-out infinite alternate}` +
        `@keyframes ${id}-fly{from{transform:translate(0,-10px) rotate(-4deg)}to{transform:translate(8px,12px) rotate(5deg)}}`;
      root.innerHTML = svg(id, css, wall + fly);
    },
  });

  // =====================================================================
  // 4. Night Shift: a shelf of coffee mugs, steam ribbons climbing the sides
  // =====================================================================
  registerBg({
    id: 'time-night-shift', name: 'Night Shift', palette: 'charcoal',
    render(root, c) {
      const id = 'time-night-shift', P = c.P, r = cookedRng(2663);
      const SHELF = 972;
      const mug = (w, h, body, alt, deco, outline) => {
        let s = `<path d="M${f(w / 2 - 6)} ${f(h * 0.22)}C${f(w * 0.98)} ${f(h * 0.14)} ${f(w * 0.98)} ${f(h * 0.8)} ${f(w / 2 - 6)} ${f(h * 0.7)}" fill="none" stroke="${body}" stroke-width="${f(w * 0.13)}" stroke-linecap="round"/>`;
        if (outline) return s + `<rect x="${f(-w / 2)}" y="0" width="${f(w)}" height="${f(h)}" rx="${f(w * 0.14)}" fill="${c.bg}" stroke="${body}" stroke-width="${f(w * 0.075)}"/>` +
          `<g ${at(0, h * 0.52)}>${bolt(h * 0.26, body)}</g>`;
        s += `<rect x="${f(-w / 2)}" y="0" width="${f(w)}" height="${f(h)}" rx="${f(w * 0.14)}" fill="${body}"/>`;
        s += `<rect x="${f(-w * 0.53)}" y="${f(-h * 0.03)}" width="${f(w * 1.06)}" height="${f(h * 0.08)}" rx="${f(h * 0.04)}" fill="${alt}"/>`;
        if (deco === 'stripe') s += `<rect x="${f(-w / 2)}" y="${f(h * 0.34)}" width="${f(w)}" height="${f(h * 0.15)}" fill="${alt}"/><rect x="${f(-w / 2)}" y="${f(h * 0.56)}" width="${f(w)}" height="${f(h * 0.06)}" fill="${alt}"/>`;
        if (deco === 'dots') [[-.25, .3], [.15, .25], [-.05, .52], [.28, .6], [-.28, .72], [.08, .8]].forEach(([x, y]) => { s += `<circle cx="${f(x * w)}" cy="${f(y * h)}" r="${f(w * 0.07)}" fill="${alt}"/>`; });
        if (deco === 'bolt') s += `<g ${at(0, h * 0.52, 8)}>${bolt(h * 0.28, alt)}</g>`;
        if (deco === 'moon') s += `<g ${at(-w * 0.04, h * 0.5, 20)}>${moon(h * 0.2, alt)}</g>`;
        if (deco === 'clock') s += `<g ${at(0, h * 0.52)}>${clock(w * 0.24, alt, alt, body, 300, 30)}</g>`;
        return s;
      };
      // steam ribbon: a sine climbing from (x, y0) to y1, drifting dx
      const steam = (x, y0, y1, amp, dx, col, sw) => {
        const n = Math.max(2, Math.round((y0 - y1) / 120)), seg = (y0 - y1) / n;
        let d = `M${f(x)} ${f(y0)}Q${f(x + amp)} ${f(y0 - seg / 2)} ${f(x + dx / n)} ${f(y0 - seg)}`;
        for (let i = 2; i <= n; i++) d += `T${f(x + (dx * i) / n)} ${f(y0 - seg * i)}`;
        return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
      };
      const M = [
        { x: 95, w: 170, h: 230, body: P.orange, alt: P.butter, deco: 'stripe', tall: 1 },
        { x: 300, w: 150, h: 190, body: P.cream, alt: P.charcoal, deco: 'dots', tall: 1 },
        { x: 505, w: 176, h: 184, body: P.butter, alt: P.charcoal, deco: 'clock' },
        { x: 705, w: 150, h: 175, body: P.cream, outline: 1 },
        { x: 905, w: 176, h: 186, body: P.cream, alt: P.orange, deco: 'moon' },
        { x: 1110, w: 156, h: 185, body: P.charcoal, alt: P.butter, deco: 'bolt' },
        { x: 1315, w: 168, h: 225, body: P.butter, alt: P.orange, deco: 'stripe', tall: 1 },
        { x: 1520, w: 160, h: 200, body: P.orange, alt: P.cream, deco: 'dots', tall: 1 },
      ];
      let back = '', mugs = '', steamS = '';
      const sCols = [P.cream, P.cream, P.butter, P.orange];
      M.forEach((m, i) => {
        const top = SHELF - m.h, x = m.x - m.w * 0.05;
        // short S-shaped puff; under the title it always stops below the zone
        const puff = (px, col) => {
          const under = px > Z.x0 - 30 && px < Z.x1 + 30;
          return `<g class="st" style="animation-delay:-${f(r() * 6)}s">${steam(px, top - 24, under ? Math.max(Z.y1 + 14, top - 96) : top - 96, 20, 0, col, 14)}</g>`;
        };
        if (m.tall) {
          const left = m.x < 800, outward = left ? -1 : 1;
          const edge = m.x < 200 || m.x > 1400; // outermost mugs: two full ribbons
          const drift = outward * (40 + r() * 60);
          // [inner side, outer side]; the outer side gets the tallest ribbon
          (left ? [0.18, -0.2] : [-0.2, 0.18]).forEach((o, j) => {
            const col = sCols[(i + j) % 4];
            if (!j && !edge) { steamS += puff(x + o * m.w, col); return; }
            // ribbons hug the side bands and never reach the title zone
            const sx = left ? Math.min(x + o * m.w, 250) : Math.max(x + o * m.w, 1350);
            const yTop = j ? -40 - r() * 60 : 120 + r() * 120;
            steamS += `<g class="st" style="animation-delay:-${f(r() * 6)}s;animation-duration:${f(5 + r() * 3)}s">${steam(sx, top - 30, yTop, 38 + r() * 18, drift * (j ? 1 : 0.6), col, j ? 24 : 16)}</g>`;
          });
        } else {
          [-0.18, 0.16].forEach((o, j) => { steamS += puff(x + o * m.w, sCols[(i + j + 1) % 4]); });
        }
        mugs += `<g ${at(m.x, top, (r() - 0.5) * 4)}>${mug(m.w, m.h, m.body, m.alt, m.deco, m.outline)}</g>`;
      });
      // shelf
      back += `<rect x="-20" y="${SHELF}" width="1640" height="60" fill="${P.charcoal}"/>`;
      // night sky in the top band
      let sky = `<g ${at(810, 135, -25)}>${moon(92, P.butter)}</g>`;
      sky += `<g ${at(590, 200, 14)}>${bolt(62, P.cream)}</g><g ${at(1030, 225, -12)}>${bolt(50, P.orange)}</g>`;
      for (let i = 0; i < 64; i++) {
        const x = r() * 1600, y = r() * 700;
        if (inZone(x, y, 40) || Math.hypot(x - 810, y - 135) < 140) continue;
        const k = r();
        sky += k < 0.45
          ? `<g class="tw" style="animation-delay:-${f(r() * 4)}s"><g ${at(x, y, r() * 40)}>${sparkle(8 + r() * 16, k < 0.2 ? P.cream : P.cream)}</g></g>`
          : k < 0.6 ? `<g ${at(x, y, r() * 70)}>${star5(10 + r() * 10, P.butter)}</g>`
            : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + r() * 3)}" fill="${P.cream}" opacity=".6"/>`;
      }
      const css =
        `.bg-${id} .st{animation:${id}-st 6s ease-in-out infinite alternate}` +
        `@keyframes ${id}-st{from{transform:translate(-8px,4px)}to{transform:translate(8px,-6px)}}` +
        `.bg-${id} .tw{${ANIM}animation:${id}-tw 3s ease-in-out infinite alternate}` +
        `@keyframes ${id}-tw{to{transform:scale(.5)}}`;
      root.innerHTML = svg(id, css, sky + back + steamS + mugs);
    },
  });
})();
