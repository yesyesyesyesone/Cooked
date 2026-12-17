// Cooked backgrounds — set E: "Awards, money & receipts".
// Four loot-* backgrounds, each a different layout logic:
//   loot-receipt  one long twisting receipt ribbon unspooling down the left and out the bottom-right
//   loot-coins    a diagonal coin shower with foreshortened tumbling coins over coin stacks
//   loot-trophy   giant trophy cropped bottom-left, medals dangling from the top edge, podium below
//   loot-tags     a pin-board of price tags, ticket stubs, rosettes and crowns pinned at random angles
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const FONT = 'Bricolage Grotesque, sans-serif';

  function el(p, tag, a) {
    const e = document.createElementNS(NS, tag);
    if (a) for (const k in a) e.setAttribute(k, a[k]);
    if (p) p.appendChild(e);
    return e;
  }
  function stage(root, id, css) {
    const s = document.createElement('style');
    s.textContent = (css || '') +
      '@media (prefers-reduced-motion: reduce){.bg-' + id + ' *{animation:none!important}}';
    root.appendChild(s);
    const svg = el(null, 'svg', { viewBox: '0 0 1600 1000', preserveAspectRatio: 'xMidYMid slice' });
    svg.setAttribute('style', 'position:absolute;inset:0;width:100%;height:100%;display:block');
    root.appendChild(svg);
    return svg;
  }
  function f(n) { return Math.round(n * 10) / 10; }
  function star(cx, cy, R, r, n, ky) {
    ky = ky == null ? 1 : ky;
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? r : R;
      pts.push(f(cx + Math.cos(a) * rr) + ',' + f(cy + Math.sin(a) * rr * ky));
    }
    return pts.join(' ');
  }
  function txt(p, s, a) {
    const t = el(p, 'text', Object.assign({ 'font-family': FONT, 'font-weight': 900 }, a));
    t.textContent = s;
    return t;
  }

  // Coin with a visible rim when tilted (k = ry/rx foreshortening), embossed ring and star emblem.
  function coin(p, o) {
    const r = o.r, k = o.k, ry = r * k, line = o.line, face = o.face;
    const sw = Math.max(4, r * 0.085);
    const g = el(p, 'g', { transform: 'translate(' + f(o.x) + ' ' + f(o.y) + ') rotate(' + f(o.rot || 0) + ')' });
    const t = r * 0.22 * Math.sqrt(Math.max(0, 1 - k * k));
    if (t > 2) {
      el(g, 'ellipse', { cx: 0, cy: f(t), rx: r, ry: f(ry), fill: face, stroke: line, 'stroke-width': sw });
      el(g, 'rect', { x: -r, y: 0, width: 2 * r, height: f(t), fill: face });
      el(g, 'line', { x1: -r, y1: 0, x2: -r, y2: f(t), stroke: line, 'stroke-width': sw, 'stroke-linecap': 'round' });
      el(g, 'line', { x1: r, y1: 0, x2: r, y2: f(t), stroke: line, 'stroke-width': sw, 'stroke-linecap': 'round' });
      for (let i = 1; i < 12; i++) {
        const a = (Math.PI * i) / 12, x = r * Math.cos(a), yb = ry * Math.sin(a);
        el(g, 'line', { x1: f(x), y1: f(yb), x2: f(x), y2: f(yb + t), stroke: line, 'stroke-width': f(sw * 0.45) });
      }
    }
    el(g, 'ellipse', { rx: r, ry: f(ry), fill: face, stroke: line, 'stroke-width': sw });
    el(g, 'ellipse', { rx: f(r * 0.72), ry: f(ry * 0.72), fill: 'none', stroke: line, 'stroke-width': f(sw * 0.7) });
    if (k > 0.2) el(g, 'polygon', { points: star(0, 0, r * 0.36, r * 0.15, 5, k), fill: line });
    return g;
  }

  // Price tag; hole at local (0,0), body extends right. Returns {g, w, h}.
  function priceTag(p, o) {
    const h = o.h, fs = h * 0.34, label = o.label;
    const w = Math.max(h * 1.5, label.length * fs * 0.7 + h * 0.6);
    const g = el(p, 'g');
    el(g, 'path', {
      d: 'M' + f(-h * 0.48) + ' 0L0 ' + f(-h / 2) + 'H' + f(w) + 'V' + f(h / 2) + 'H0Z',
      fill: o.fill, stroke: o.line, 'stroke-width': 7, 'stroke-linejoin': 'round',
    });
    el(g, 'circle', { cx: f(-h * 0.08), cy: 0, r: f(h * 0.11), fill: o.hole, stroke: o.line, 'stroke-width': 5 });
    if (o.string) el(g, 'path', {
      d: 'M' + f(-h * 0.08) + ' 0C' + f(-h * 0.6) + ' ' + f(-h * 0.2) + ' ' + f(-h * 0.7) + ' ' + f(-h * 0.9) + ' ' + f(-h * 1.3) + ' ' + f(-h * 0.8),
      fill: 'none', stroke: o.line, 'stroke-width': 5, 'stroke-linecap': 'round',
    });
    txt(g, label, { x: f(h * 0.3), y: f(fs * 0.36 - h * 0.06), 'font-size': f(fs), fill: o.text, 'letter-spacing': '-1' });
    el(g, 'rect', { x: f(h * 0.3), y: f(h * 0.24), width: f((w - h * 0.6) * 0.55), height: 6, rx: 3, fill: o.text });
    return { g: g, w: w, h: h };
  }

  // Ticket stub with side notches and a perforated stub. Local origin top-left.
  function ticket(p, o) {
    const h = o.h, fs = h * 0.27, label = o.label;
    const w = Math.max(h * 2.1, label.length * fs * 0.7 + h * 1.2);
    const nr = h * 0.17, m = h / 2;
    const g = el(p, 'g');
    el(g, 'path', {
      d: 'M0 0H' + f(w) + 'V' + f(m - nr) + 'A' + f(nr) + ' ' + f(nr) + ' 0 0 0 ' + f(w) + ' ' + f(m + nr) +
        'V' + f(h) + 'H0V' + f(m + nr) + 'A' + f(nr) + ' ' + f(nr) + ' 0 0 0 0 ' + f(m - nr) + 'Z',
      fill: o.fill, stroke: o.line, 'stroke-width': 7, 'stroke-linejoin': 'round',
    });
    const sx = w * 0.76;
    el(g, 'line', { x1: f(sx), y1: 10, x2: f(sx), y2: f(h - 10), stroke: o.line, 'stroke-width': 5, 'stroke-dasharray': '2 11', 'stroke-linecap': 'round' });
    el(g, 'rect', { x: 14, y: 14, width: f(sx - 28), height: f(h - 28), fill: 'none', stroke: o.text, 'stroke-width': 3, rx: 6 });
    txt(g, label, { x: f(sx / 2), y: f(m + fs * 0.36), 'font-size': f(fs), fill: o.text, 'text-anchor': 'middle' });
    const sc = sx + (w - sx) / 2;
    txt(g, o.num, {
      x: f(sc), y: f(m + h * 0.07), 'font-size': f(h * 0.2), fill: o.text, 'text-anchor': 'middle',
      transform: 'rotate(-90 ' + f(sc) + ' ' + f(m) + ')',
    });
    return { g: g, w: w, h: h };
  }

  function pin(p, x, y, col, line) {
    el(p, 'circle', { cx: f(x), cy: f(y), r: 17, fill: col, stroke: line, 'stroke-width': 5 });
    el(p, 'circle', { cx: f(x - 5), cy: f(y - 5), r: 5, fill: '#FAF5E8' });
  }

  function rosette(p, o) {
    const R = o.R, g = el(p, 'g', { transform: 'translate(' + f(o.x) + ' ' + f(o.y) + ') rotate(' + f(o.rot) + ')' });
    const tail = function (s) {
      const P = [[-0.6, 0.2], [-0.05, 0.2], [-0.15, 1.95], [-0.4, 1.7], [-0.72, 1.9]];
      el(g, 'polygon', {
        points: P.map(function (q) { return f(q[0] * R * s) + ',' + f(q[1] * R); }).join(' '),
        fill: o.c2, stroke: o.line, 'stroke-width': 6, 'stroke-linejoin': 'round',
      });
    };
    tail(1); tail(-1);
    el(g, 'polygon', { points: star(0, 0, R, R * 0.84, 18), fill: o.c1, stroke: o.line, 'stroke-width': 6, 'stroke-linejoin': 'round' });
    el(g, 'circle', { r: f(R * 0.64), fill: o.c2, stroke: o.line, 'stroke-width': 6 });
    el(g, 'polygon', { points: star(0, 0, R * 0.4, R * 0.17, 5), fill: o.c1, stroke: o.line, 'stroke-width': 4, 'stroke-linejoin': 'round' });
    return g;
  }

  function crown(p, o) {
    const s = o.s, g = el(p, 'g', { transform: 'translate(' + f(o.x) + ' ' + f(o.y) + ') rotate(' + f(o.rot) + ') scale(' + s + ')' });
    el(g, 'polygon', {
      points: '-100,40 -112,-52 -52,-4 0,-74 52,-4 112,-52 100,40',
      fill: o.fill, stroke: o.line, 'stroke-width': 8, 'stroke-linejoin': 'round',
    });
    el(g, 'rect', { x: -104, y: 34, width: 208, height: 36, rx: 6, fill: o.fill, stroke: o.line, 'stroke-width': 8 });
    [[-112, -52], [0, -74], [112, -52]].forEach(function (q) {
      el(g, 'circle', { cx: q[0], cy: q[1], r: 13, fill: o.jewel, stroke: o.line, 'stroke-width': 6 });
    });
    [-60, 0, 60].forEach(function (x) {
      el(g, 'circle', { cx: x, cy: 52, r: 9, fill: o.jewel, stroke: o.line, 'stroke-width': 4 });
    });
    return g;
  }

  // ---------------------------------------------------------------- 1. receipt ribbon
  registerBg({
    id: 'loot-receipt',
    name: 'The Itemised Bill',
    palette: 'cobalt',
    render: function (root, c) {
      const P = c.P, rng = cookedRng(7311);
      const svg = stage(root, 'loot-receipt',
        '.bg-loot-receipt .bob{transform-box:fill-box;transform-origin:center;animation:lr-bob 7s ease-in-out infinite alternate}' +
        '.bg-loot-receipt .bob.b2{animation-duration:9s;animation-delay:-3s}' +
        '.bg-loot-receipt .stamp{transform-box:fill-box;transform-origin:center;animation:lr-st 11s ease-in-out infinite alternate}' +
        '@keyframes lr-bob{from{transform:translateY(-8px) rotate(-6deg)}to{transform:translateY(8px) rotate(6deg)}}' +
        '@keyframes lr-st{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}');
      el(svg, 'rect', { width: 1600, height: 1000, fill: c.bg });

      // centreline: drops from the top, down the left margin, sweeps along the bottom, exits right
      const C = [[720, -120], [640, 150], [380, 230], [200, 330], [170, 560], [300, 790], [640, 880], [1000, 850], [1300, 880], [1560, 960], [1760, 940]];
      const dense = [];
      for (let i = 0; i < C.length - 1; i++) {
        const p0 = C[Math.max(i - 1, 0)], p1 = C[i], p2 = C[i + 1], p3 = C[Math.min(i + 2, C.length - 1)];
        for (let j = 0; j < 24; j++) {
          const t = j / 24, t2 = t * t, t3 = t2 * t;
          const q = [0, 1].map(function (d) {
            return 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3);
          });
          dense.push(q);
        }
      }
      dense.push(C[C.length - 1]);
      // resample by arc length
      const STEP = 7, S = [];
      let acc = 0, want = 0;
      S.push({ x: dense[0][0], y: dense[0][1], s: 0 });
      for (let i = 1; i < dense.length; i++) {
        const a = dense[i - 1], b = dense[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        while (want + STEP <= acc + d) {
          want += STEP;
          const u = (want - acc) / d;
          S.push({ x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, s: want });
        }
        acc += d;
      }
      const L = acc, HW = 74;
      const sm = function (e0, e1, u) { const t = Math.min(1, Math.max(0, (u - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
      S.forEach(function (q, i) {
        const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        q.nx = -dy / d; q.ny = dx / d;
        const u = q.s / L;
        q.c = Math.cos(Math.PI * (sm(0.25, 0.34, u) + sm(0.5, 0.6, u)));
        q.w = HW * Math.max(0.05, Math.abs(q.c));
      });
      const quad = function (a, b, wa, wb) {
        return [
          [a.x + a.nx * wa, a.y + a.ny * wa], [b.x + b.nx * wb, b.y + b.ny * wb],
          [b.x - b.nx * wb, b.y - b.ny * wb], [a.x - a.nx * wa, a.y - a.ny * wa],
        ].map(function (q) { return f(q[0]) + ',' + f(q[1]); }).join(' ');
      };
      const rib = el(svg, 'g');
      const under = el(rib, 'g', { fill: P.charcoal, stroke: P.charcoal, 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
      const top = el(rib, 'g', { 'stroke-width': 1.5 });
      for (let i = 0; i < S.length - 1; i++) {
        const a = S[i], b = S[i + 1];
        el(under, 'polygon', { points: quad(a, b, a.w + 7, b.w + 7) });
        const col = (a.c + b.c) / 2 >= 0 ? P.cream : c.acc;
        el(top, 'polygon', { points: quad(a, b, a.w, b.w), fill: col, stroke: col });
      }
      // printed rows: item name (1-3 words) on the left, price on the right, dashed rules, TOTAL bars.
      // Rows are dense and broken into words so the strip reads as printed text, not ruler ticks.
      const rows = el(rib, 'g', { stroke: P.charcoal, 'stroke-linecap': 'round', fill: 'none' });
      let n = 0;
      for (let s = 24; s < L - 10; s += 19) {
        const q = S[Math.round(s / STEP)];
        if (!q || Math.abs(q.c) < 0.45) continue;
        const w = q.w;
        if (q.c < 0) { // back of the paper: faint mirrored print showing through
          if (rng() < 0.4) continue;
          const A = [q.x + q.nx * 0.7 * w, q.y + q.ny * 0.7 * w], o2 = 0.7 - 0.3 - rng() * 0.6;
          el(rows, 'line', { x1: f(A[0]), y1: f(A[1]), x2: f(q.x + q.nx * o2 * w), y2: f(q.y + q.ny * o2 * w), 'stroke-width': 5, stroke: c.bg, 'stroke-dasharray': '1 9' });
          continue;
        }
        const at = function (o) { return [q.x + q.nx * o * w, q.y + q.ny * o * w]; };
        const seg = function (o1, o2, sw, dash) {
          const A = at(o1), B = at(o2);
          const e = el(rows, 'line', { x1: f(A[0]), y1: f(A[1]), x2: f(B[0]), y2: f(B[1]), 'stroke-width': sw });
          if (dash) e.setAttribute('stroke-dasharray', dash);
        };
        n++;
        if (n % 13 === 0) { seg(-0.78, -0.2, 12); seg(0.4, 0.78, 12); s += 10; continue; } // TOTAL
        if (n % 13 === 12 || rng() < 0.06) { seg(-0.8, 0.8, 4, '3 10'); continue; }
        if (rng() < 0.12) continue; // blank line
        const end = -0.76 + 0.4 + rng() * 0.62;
        for (let x = -0.76; x < end - 0.06;) {
          const wl = 0.1 + rng() * 0.28;
          seg(x, Math.min(end, x + wl), 6);
          x += wl + 0.1;
        }
        seg(0.56 + rng() * 0.08, 0.76, 6);
      }

      // PAID stamp, top band (visible in portrait crops too)
      const st = el(el(svg, 'g', { transform: 'translate(985 175) rotate(-14)' }), 'g', { class: 'stamp' });
      el(st, 'circle', { r: 112, fill: 'none', stroke: c.acc, 'stroke-width': 11 });
      el(st, 'circle', { r: 92, fill: 'none', stroke: c.acc, 'stroke-width': 4, 'stroke-dasharray': '3 10', 'stroke-linecap': 'round' });
      el(st, 'rect', { x: -128, y: -36, width: 256, height: 72, fill: c.bg, stroke: c.acc, 'stroke-width': 8, rx: 6 });
      txt(st, 'PAID', { x: 0, y: 22, 'font-size': 62, fill: c.acc, 'text-anchor': 'middle', 'letter-spacing': '6' });

      // loose change tumbling at the right
      [[1270, 120, 62, 0.45, 20, P.butter, ''], [1470, 300, 46, 0.85, -12, P.cream, ' b2'], [1345, 610, 54, 0.3, 38, c.ink, '']]
        .forEach(function (k) {
          const g = el(el(svg, 'g'), 'g', { class: 'bob' + k[6] });
          coin(g, { x: k[0], y: k[1], r: k[2], k: k[3], rot: k[4], face: k[5], line: P.charcoal });
        });
      const tg = el(svg, 'g', { transform: 'translate(1330 420) rotate(24)' });
      priceTag(tg, { h: 96, label: 'NO REFUND', fill: P.butter, line: P.charcoal, hole: c.bg, text: P.charcoal, string: true });
    },
  });

  // ---------------------------------------------------------------- 2. coin shower
  registerBg({
    id: 'loot-coins',
    name: 'Make It Rain',
    palette: 'charcoal',
    render: function (root, c) {
      const P = c.P, rng = cookedRng(90210);
      const svg = stage(root, 'loot-coins',
        '.bg-loot-coins .tb{transform-box:fill-box;transform-origin:center;animation:lc-tb 6s ease-in-out infinite alternate}' +
        '@keyframes lc-tb{from{transform:translateY(-10px) rotate(-9deg)}to{transform:translateY(10px) rotate(9deg)}}');
      el(svg, 'rect', { width: 1600, height: 1000, fill: c.bg });
      const faces = [P.butter, P.butter, P.butter, P.cream, P.cream, P.orange];
      const FALL = 14; // degrees off vertical
      const fx = Math.sin((FALL * Math.PI) / 180), fy = Math.cos((FALL * Math.PI) / 180);

      // stacks along the bottom (drawn first, coins fall in front)
      const stacks = el(svg, 'g');
      [[150, 1010, 9], [330, 1030, 6], [640, 1010, 4], [800, 1040, 7], [960, 1000, 3], [1290, 1030, 8], [1480, 1010, 11]]
        .forEach(function (s) {
          const face = rng() < 0.75 ? P.butter : P.cream;
          for (let i = 0; i < s[2]; i++) {
            coin(stacks, { x: s[0] + (rng() - 0.5) * 16, y: s[1] - i * 27, r: 72, k: 0.3, rot: (rng() - 0.5) * 4, face: face, line: P.charcoal });
          }
        });

      // falling coins: rejection-sampled, keep the title zone clear
      const placed = [];
      const zone = function (x, y, r) { return x + r > 330 && x - r < 1270 && y + r > 170 && y - r < 720; };   // clear of the kicker too
      const seeds = [[620, 90, 70], [880, 200, 56], [1040, 70, 44], [560, 250, 38], [760, 40, 34]];
      let tries = 0;
      while (placed.length < 30 && tries++ < 4000) {
        let x, y, r;
        if (seeds.length) { const s = seeds.shift(); x = s[0]; y = s[1]; r = s[2]; } else {
          r = 26 + Math.pow(rng(), 1.6) * 70; x = rng() * 1700 - 50; y = rng() * 820 - 60;
        }
        if (zone(x, y, r)) continue;
        if (y > 700 && x > 520 && x < 1080) continue;
        let ok = true;
        for (const q of placed) if (Math.hypot(q.x - x, q.y - y) < (q.r + r) * 0.95) { ok = false; break; }
        if (ok) placed.push({ x: x, y: y, r: r });
      }
      const lines = el(svg, 'g', { 'stroke-linecap': 'round', fill: 'none' });
      const coinsG = el(svg, 'g');
      placed.forEach(function (q, i) {
        const face = faces[Math.floor(rng() * faces.length)];
        const k = 0.18 + rng() * 0.82;
        // speed streaks trailing up-against the fall direction
        const nStreak = q.r > 40 ? 3 : 2;
        for (let j = 0; j < nStreak; j++) {
          const off = (j - (nStreak - 1) / 2) * q.r * 0.6, len = q.r * (0.8 + rng() * 1.1), gap = q.r * (k * 0.9 + 0.35);
          const bx = q.x + off * fy - fx * gap, by = q.y - off * fx - fy * gap;
          el(lines, 'line', {
            x1: f(bx), y1: f(by), x2: f(bx - fx * len), y2: f(by - fy * len),
            stroke: face, 'stroke-width': f(Math.max(4, q.r * 0.11)),
          });
        }
        const g = el(coinsG, 'g', { class: 'tb' });
        g.style.animationDuration = (5 + rng() * 5).toFixed(1) + 's';
        g.style.animationDelay = (-rng() * 8).toFixed(1) + 's';
        coin(g, { x: q.x, y: q.y, r: q.r, k: k, rot: FALL + (rng() - 0.5) * 70, face: face, line: P.charcoal });
      });
    },
  });

  // ---------------------------------------------------------------- 3. trophy + medals + podium
  registerBg({
    id: 'loot-trophy',
    name: 'Hall of Fame',
    palette: 'cream',
    render: function (root, c) {
      const P = c.P, rng = cookedRng(4242), INK = P.charcoal;
      const svg = stage(root, 'loot-trophy',
        '.bg-loot-trophy .sw{transform-box:view-box;transform-origin:0 0;animation:lt-sw 5s ease-in-out infinite alternate}' +
        '@keyframes lt-sw{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}' +
        '.bg-loot-trophy .cf{transform-box:fill-box;transform-origin:center;animation:lt-cf 9s linear infinite}' +
        '@keyframes lt-cf{to{transform:rotate(360deg)}}' +
        '.bg-loot-trophy .wf{transform-box:view-box;transform-origin:0 0;animation:lt-wf 13s ease-in-out infinite alternate}' +
        '@keyframes lt-wf{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}');
      el(svg, 'rect', { width: 1600, height: 1000, fill: c.bg });

      // walk-of-fame star plaque, cropped off the right edge (balances the trophy, stays out of the title zone)
      const wf = el(el(svg, 'g', { transform: 'translate(1560 590) rotate(-14)' }), 'g', { class: 'wf' });
      el(wf, 'polygon', { points: star(0, 0, 300, 128, 5), fill: P.orange, stroke: INK, 'stroke-width': 11, 'stroke-linejoin': 'round' });
      el(wf, 'polygon', { points: star(0, 0, 232, 99, 5), fill: 'none', stroke: P.cream, 'stroke-width': 7, 'stroke-linejoin': 'round' });
      el(wf, 'circle', { r: 62, fill: c.bg, stroke: INK, 'stroke-width': 9 });
      el(wf, 'polygon', { points: star(0, 0, 34, 14, 5), fill: INK });

      // confetti, kept off the title zone and out of the medal ribbons' way
      const cf = el(svg, 'g');
      const cc = [P.orange, c.acc, P.cream, INK];
      for (let i = 0, n = 0; n < 34 && i < 600; i++) {
        const x = rng() * 1600, y = 280 + rng() * 520;
        if (x > 300 && x < 1300 && y < 730) continue;
        n++;
        const g = el(el(cf, 'g', { transform: 'translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(rng() * 180) + ')' }), 'g', { class: 'cf' });
        g.style.animationDuration = (7 + rng() * 9).toFixed(1) + 's';
        g.style.animationDirection = rng() < 0.5 ? 'reverse' : 'normal';
        if (rng() < 0.6) el(g, 'rect', { x: -14, y: -6, width: 28, height: 12, rx: 2, fill: cc[n % 4] });
        else el(g, 'polygon', { points: star(0, 0, 14, 6, 4), fill: cc[n % 4] });
      }

      // giant trophy, cropped off the bottom-left
      const T = el(svg, 'g', { transform: 'translate(40 470) rotate(-8) scale(0.92)' });
      const body = 'M-260 0H260C260 260 160 380 60 420L40 520C40 560 120 580 120 620H-120C-120 580 -40 560 -40 520L-60 420C-160 380 -260 260 -260 0Z';
      ['M-245 70C-430 60 -430 330 -150 340', 'M245 70C430 60 430 330 150 340'].forEach(function (d) {
        el(T, 'path', { d: d, fill: 'none', stroke: INK, 'stroke-width': 62, 'stroke-linecap': 'round' });
        el(T, 'path', { d: d, fill: 'none', stroke: c.acc, 'stroke-width': 44, 'stroke-linecap': 'round' });
      });
      el(T, 'path', { d: body, fill: c.acc, stroke: INK, 'stroke-width': 10, 'stroke-linejoin': 'round' });
      el(T, 'rect', { x: -292, y: -56, width: 584, height: 62, rx: 18, fill: c.acc, stroke: INK, 'stroke-width': 10 });
      el(T, 'rect', { x: -205, y: 40, width: 34, height: 230, rx: 17, fill: P.cream, transform: 'rotate(-12 -188 155)' });
      el(T, 'polygon', { points: star(30, 170, 120, 52, 5), fill: c.bg, stroke: INK, 'stroke-width': 9, 'stroke-linejoin': 'round' });
      el(T, 'rect', { x: -230, y: 620, width: 460, height: 90, rx: 10, fill: c.acc, stroke: INK, 'stroke-width': 10 });
      el(T, 'rect', { x: -300, y: 704, width: 600, height: 160, rx: 10, fill: INK });
      el(T, 'rect', { x: -170, y: 734, width: 340, height: 70, rx: 8, fill: c.bg });

      // podium, bottom centre (visible in portrait)
      const pod = el(svg, 'g');
      // block tops are high enough that all three numerals survive a 16:9 crop (visible y ~50-950)
      [[555, 818, P.orange, '2', P.cream], [760, 768, P.charcoal, '1', P.butter], [965, 846, P.cream, '3', INK]].forEach(function (b) {
        el(pod, 'rect', { x: b[0], y: b[1], width: 205, height: 1100 - b[1], fill: b[2], stroke: INK, 'stroke-width': 9 });
        el(pod, 'rect', { x: b[0], y: b[1], width: 205, height: 22, fill: INK });
        txt(pod, b[3], { x: b[0] + 102, y: b[1] + 100, 'font-size': 92, fill: b[4], 'text-anchor': 'middle' });
      });
      crown(pod, { x: 862, y: 718, s: 0.62, rot: -6, fill: P.cream, line: INK, jewel: P.orange });

      // medals dangling on V ribbons from the top edge
      const ribbonPairs = [[P.orange, c.acc], [P.cream, P.orange], [c.acc, P.cream], [P.cream, c.acc]];
      [[140, 120, 62], [355, 70, 48], [575, 150, 58], [790, 95, 50], [1010, 140, 60], [1230, 80, 46], [1450, 130, 66]]
        .forEach(function (m, i) {
          const x = m[0], Lr = m[1], R = m[2], pr = ribbonPairs[i % 4];
          const host = el(svg, 'g', { transform: 'translate(' + x + ' -10)' });
          const g = el(host, 'g', { class: 'sw' });
          g.style.animationDuration = (4.5 + rng() * 3).toFixed(1) + 's';
          g.style.animationDelay = (-rng() * 6).toFixed(1) + 's';
          el(g, 'polygon', { points: '-58,-30 -12,-30 14,' + Lr + ' -26,' + Lr, fill: pr[0], stroke: INK, 'stroke-width': 7, 'stroke-linejoin': 'round' });
          el(g, 'polygon', { points: '12,-30 58,-30 26,' + Lr + ' -14,' + Lr, fill: pr[1], stroke: INK, 'stroke-width': 7, 'stroke-linejoin': 'round' });
          el(g, 'rect', { x: -20, y: Lr - 8, width: 40, height: 22, rx: 5, fill: INK });
          const cy = Lr + 12 + R;
          const face = i % 3 === 1 ? P.cream : i % 3 === 2 ? P.cream : P.cream;
          el(g, 'circle', { cx: 0, cy: cy, r: R, fill: face, stroke: INK, 'stroke-width': 8 });
          el(g, 'circle', { cx: 0, cy: cy, r: f(R * 0.72), fill: 'none', stroke: INK, 'stroke-width': 4 });
          if (i % 2) txt(g, String((i % 3) + 1), { x: 0, y: f(cy + R * 0.33), 'font-size': f(R * 0.95), fill: INK, 'text-anchor': 'middle' });
          else el(g, 'polygon', { points: star(0, cy, R * 0.42, R * 0.18, 5), fill: INK });
        });
    },
  });

  // ---------------------------------------------------------------- 4. pin-board of tags & tickets
  registerBg({
    id: 'loot-tags',
    name: 'Price Check',
    palette: 'cream',
    render: function (root, c) {
      const P = c.P, rng = cookedRng(1337), INK = P.charcoal;
      const svg = stage(root, 'loot-tags',
        // each object swings about its own push-pin (transform-origin is set per object in user units)
        '.bg-loot-tags .sw{transform-box:view-box;animation:lg-sw 6s ease-in-out infinite alternate}' +
        '@keyframes lg-sw{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}');
      el(svg, 'rect', { width: 1600, height: 1000, fill: c.bg });

      const fills = [[P.cream, INK], [P.cream, INK], [P.butter, INK], [P.charcoal, P.cream], [INK, P.butter], [P.cream, P.orange]];
      const pins = [P.butter, P.cream, P.charcoal, P.cream];
      // [x, y, type, label] — top band, the two side margins (landscape), bottom band (portrait).
      // Short labels sit in the side margins and the crowded bottom band so no word is cropped or covered.
      const layout = [
        [110, 120, 'tag', 'SALE'], [345, 192, 'ticket', 'ADMIT ONE'], [570, 95, 'tag', 'PRICELESS'],
        [800, 60, 'rosette'], [1030, 90, 'ticket', 'RE-RUN'], [1255, 200, 'tag', 'FREE*'], [1480, 110, 'ticket', 'ROUND 2'],
        [150, 430, 'ticket', 'GOLD'], [150, 655, 'tag', 'PAID'], [1480, 420, 'tag', 'SOLD OUT'], [1500, 665, 'crown'],
        [105, 880, 'tag', 'MAXED OUT'], [345, 845, 'rosette'], [590, 905, 'ticket', 'LAST CALL'], [850, 835, 'tag', '50% OFF'],
        [1085, 905, 'ticket', 'ENCORE'], [1290, 835, 'tag', 'OVERDUE'], [1515, 895, 'ticket', 'VIP'],
      ];
      layout.forEach(function (s, i) {
        const type = s[2];
        const rot = (rng() - 0.5) * 50;
        const fc = fills[(i * 5 + 1) % fills.length];
        rng();
        const outer = el(svg, 'g', { transform: 'translate(' + s[0] + ' ' + s[1] + ') rotate(' + f(rot) + ')' });
        const g = el(outer, 'g', { class: 'sw' });
        g.style.animationDuration = (5 + rng() * 4).toFixed(1) + 's';
        g.style.animationDelay = (-rng() * 6).toFixed(1) + 's';
        const pc = pins[Math.floor(rng() * pins.length)];
        let px = 0, py = 0;
        if (type === 'tag') {
          const h = 92 + rng() * 34;
          const inner = el(g, 'g');
          const t = priceTag(inner, { h: h, label: s[3], fill: fc[0], line: INK, hole: c.bg, text: fc[1] });
          const dx = -(t.w - h * 0.48) / 2;
          inner.setAttribute('transform', 'translate(' + f(dx) + ' 0)');
          pin(inner, -h * 0.08, 0, pc, INK);
          px = dx - h * 0.08;
        } else if (type === 'ticket') {
          const h = 108 + rng() * 30;
          const inner = el(g, 'g');
          const t = ticket(inner, { h: h, label: s[3], fill: fc[0], line: INK, text: fc[1], num: 'No.' + String(100 + Math.floor(rng() * 899)) });
          inner.setAttribute('transform', 'translate(' + f(-t.w / 2) + ' ' + f(-t.h / 2) + ')');
          pin(inner, t.w * 0.38, 20, pc, INK);
          px = -t.w / 2 + t.w * 0.38; py = -t.h / 2 + 20;
        } else if (type === 'rosette') {
          rosette(g, { x: 0, y: -20, R: 70, rot: 0, c1: fc[0] === INK || fc[0] === P.charcoal ? P.butter : fc[0], c2: P.charcoal, line: INK });
          py = -20 - 70 * 0.86;
          pin(g, 0, py, pc, INK);
        } else {
          crown(g, { x: 0, y: 0, s: 0.9, rot: 0, fill: P.butter, line: INK, jewel: P.cream });
          py = 47;
          pin(g, 0, py, P.cream, INK);
        }
        g.style.transformOrigin = f(px) + 'px ' + f(py) + 'px';
      });
    },
  });
})();
