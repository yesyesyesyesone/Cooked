// Dev-only (blue.html?dev). For each spec it loads the original image, measures colour
// profiles across every band (or along rays of every glow), finds the stars, renders the
// result next to the original with a difference map (grey = identical, warm = mine too
// bright, cool = mine too dark), and saves the measured look through the local receiver.
(() => {
  const AR = 2, W = 776, H = 1552;
  const cache = {};
  function load(src) {
    return cache[src] || (cache[src] = new Promise((res, rej) => {
      const im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = () => {
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, W, H);
        res({ canvas: c, data: x.getImageData(0, 0, W, H).data });
      };
      im.onerror = rej;
      im.src = `https://pbs.twimg.com/media/${src}?format=jpg&name=orig`;
    }));
  }

  // ---------- stars: points much brighter than their surroundings ----------
  // Two passes: big stars (found on a blurred copy, so a flat white core peaks in its middle),
  // then small ones. A small find inside a big star's spikes is dropped.
  function findStars(D, opt = {}) {
    const T = opt.threshold ?? 70, max = opt.max ?? 40;
    const L = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) L[i] = .3 * D[i * 4] + .59 * D[i * 4 + 1] + .11 * D[i * 4 + 2];
    const I = new Float64Array((W + 1) * (H + 1));
    for (let y = 0; y < H; y++) { let row = 0; for (let x = 0; x < W; x++) { row += L[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + row; } }
    const box = (x, y, r) => { const x0 = Math.max(0, x - r), y0 = Math.max(0, y - r), x1 = Math.min(W, x + r + 1), y1 = Math.min(H, y + r + 1); return (I[y1 * (W + 1) + x1] - I[y0 * (W + 1) + x1] - I[y1 * (W + 1) + x0] + I[y0 * (W + 1) + x0]) / ((x1 - x0) * (y1 - y0)); };
    const Rz = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) Rz[y * W + x] = L[y * W + x] - box(x, y, 24);
    const S = (x, y) => { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += Rz[Math.min(H - 1, Math.max(0, y + j)) * W + Math.min(W - 1, Math.max(0, x + i))]; return s / 9; };
    // how far a spike visibly runs
    const Lat = (x, y) => L[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))];
    const ridge = (x, y, dx, dy) => { let b = 0; for (let o = -3; o <= 3; o++) b = Math.max(b, ridge1(x - dy * o, y + dx * o, dx, dy)); return b; };
    const ridge1 = (x, y, dx, dy) => {
      let n = 0, miss = 0, last = 0;
      while (n < 220) {
        n++; const xx = x + dx * n, yy = y + dy * n; if (xx < 1 || yy < 1 || xx >= W - 1 || yy >= H - 1) break;
        const px = -dy, py = dx;
        const on = (Lat(xx, yy) + Lat(xx + px, yy + py) + Lat(xx - px, yy - py)) / 3;
        // compared with the same distance from the centre but 45 degrees off the arm, so a
        // round bloom cancels out and only the spike is left
        const q = n / Math.SQRT2, off = (Lat(Math.round(x + q * (dx - dy)), Math.round(y + q * (dy + dx))) + Lat(Math.round(x + q * (dx + dy)), Math.round(y + q * (dy - dx)))) / 2;
        if (on > 240 || on - off >= 9) { miss = 0; last = n; } else if (++miss >= 4) break;   // a clipped core counts as spike
      }
      return last;
    };
    const out = (opt.seed || []).map(([x, y, size, b]) => ({ x: x * W, y: y * H, v: (b ?? 1) * 140, len: size * W / 2, tint: '#ffffff', seed: true }));
    const near = (x, y) => out.some(s => { const dx = Math.abs(s.x - x), dy = Math.abs(s.y - y); return Math.hypot(dx, dy) < Math.max(20, s.len * .55) || (dy < 10 && dx < s.len * 1.3) || (dx < 10 && dy < s.len * 1.3); });
    // a star's centre is the middle of its brightest spot (a clipped core is flat, so take
    // the centroid of everything within a few levels of the peak)
    const centre = (x, y, span) => {
      let bx = x, by = y, bv = -1;
      for (let j = -span; j <= span; j++) for (let i = -span; i <= span; i++) { const v = box(x + i, y + j, 1); if (v > bv) { bv = v; bx = x + i; by = y + j; } }
      let sx = 0, sy = 0, n = 0;
      for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) if (i * i + j * j <= 64 && Lat(bx + i, by + j) >= bv - 10) { sx += bx + i; sy += by + j; n++; }
      return n ? [Math.round(sx / n), Math.round(sy / n)] : [bx, by];
    };
    // a big star's centre is where its spikes cross: the row and the column that carry the
    // most light out past the bloom
    const cross = (x, y, r0, r1, span) => {
      let by = y, bv = -1, bx = x, bw = -1;
      for (let j = -span; j <= span; j++) { let v = 0; for (let i = r0; i <= r1; i++) v += Lat(x + i, y + j) + Lat(x - i, y + j); if (v > bv) { bv = v; by = y + j; } }
      for (let i = -span; i <= span; i++) { let v = 0; for (let j = r0; j <= r1; j++) v += Lat(x + i, by + j) + Lat(x + i, by - j); if (v > bw) { bw = v; bx = x + i; } }
      bv = -1; for (let j = -span; j <= span; j++) { let v = 0; for (let i = r0; i <= r1; i++) v += Lat(bx + i, y + j) + Lat(bx - i, y + j); if (v > bv) { bv = v; by = y + j; } }
      return [bx, by];
    };
    const add = (x, y, v, big) => {
      [x, y] = big ? cross(...centre(x, y, 8), 18, 70, 9) : centre(x, y, 2);
      const ah = Math.max(ridge(x, y, 1, 0), ridge(x, y, -1, 0)), av = Math.max(ridge(x, y, 0, 1), ridge(x, y, 0, -1));
      const len = Math.min(ah, av) >= Math.max(ah, av) * .35 ? Math.max(ah, av) : Math.min(ah, av);   // a line has one long arm, a star has two
      const c = [0, 0, 0]; let n = 0, pk = 0;
      for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
        const rr = Math.hypot(i, j), xx = x + i, yy = y + j; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        if (rr <= 1.5) pk = Math.max(pk, Rz[yy * W + xx]);
        if (rr < 2 || rr > 5) continue;
        const k = (yy * W + xx) * 4; c[0] += D[k]; c[1] += D[k + 1]; c[2] += D[k + 2]; n++;
      }
      const m = Math.max(...c, 1);
      out.push({ x, y, v: Math.max(v, pk), len, tint: '#' + c.map(q => Math.round(q / m * 255).toString(16).padStart(2, '0')).join('') });
    };
    // pass 1: big stars, on the blurred copy against a wide surround
    const big = [];
    for (let y = 8; y < H - 8; y += 2) for (let x = 8; x < W - 8; x += 2) {
      const v = box(x, y, 4) - box(x, y, 40); if (v < (opt.bigThreshold ?? 30)) continue;
      big.push([v, x, y]);
    }
    big.sort((a, b) => b[0] - a[0]);
    for (const [v, x0, y0] of big) {
      let bx = x0, by = y0, bv = -1;   // settle on the local peak of the blurred copy
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const t = box(x0 + i, y0 + j, 4) - box(x0 + i, y0 + j, 40); if (t > bv) { bv = t; bx = x0 + i; by = y0 + j; } }
      if (out.some(s => Math.hypot(s.x - bx, s.y - by) < 30) || near(bx, by)) continue;
      const c0 = box(bx, by, 4);   // a star stands out in every direction; a bright line does not
      const iso = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].map(([dx, dy]) => c0 - box(bx + dx * 16, by + dy * 16, 4) > bv * .4);
      const axes = iso.slice(0, 4).filter(Boolean).length;
      if (!iso.slice(4).every(Boolean) || (axes !== 0 && axes !== 4)) continue;   // spikes may light all four axes
      add(bx, by, Math.max(bv * 2, S(bx, by)), true);
      if (out.length >= max) break;
    }
    // pass 2: small stars
    const cand = [];
    for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) {
      if (Rz[y * W + x] < T) continue;
      const sv = S(x, y); if (sv < T * (opt.smooth ?? .75)) continue;
      cand.push([sv, x, y]);
    }
    cand.sort((a, b) => b[0] - a[0]);
    for (const [v, x, y] of cand) {
      if (out.length >= max) break;
      if (near(x, y)) continue;
      // a star is bright on its own or along all four spikes; a bright line is bright along one axis
      const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].map(([dx, dy]) => Rz[(y + dy * 7) * W + x + dx * 7] > v * .45);
      const n = dirs.filter(Boolean).length, cross = dirs[0] && dirs[1] && dirs[2] && dirs[3];
      if (!(n <= 1 || (cross && n <= 5))) continue;
      add(x, y, v);
      const s = out[out.length - 1];
      if (s.len < (opt.minLen ?? 6) && v < (opt.minPeak ?? 110)) out.pop();   // grain speck, not a star
    }
    return out.filter(s => !s.seed || true).map(s => [+(s.x / W).toFixed(4), +(s.y / H).toFixed(4), +Math.max(.008, (s.seed ? s.len * 2 : s.len * 1.15) / W).toFixed(4), +Math.min(1.6, s.v / 140).toFixed(2), .12, s.tint, .5]);
  }

  function med(D, fx, fy, r, mask) {
    const cx = Math.round(fx * (W - 1)), cy = Math.round(fy * (H - 1)), R = [], G = [], B = [];
    if (mask.some(([mx, my, mr, ml]) => { const dx = Math.abs(cx - mx), dy = Math.abs(cy - my); return dx * dx + dy * dy < mr * mr || (dy < 9 && dx < ml) || (dx < 9 && dy < ml); })) return null;
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const k = (y * W + x) * 4; R.push(D[k]); G.push(D[k + 1]); B.push(D[k + 2]);
    }
    if (!R.length) return null;
    const m = a => { a.sort((p, q) => p - q); return a[a.length >> 1]; };
    return [m(R), m(G), m(B)];
  }
  const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

  // The renderer's own mapping from a point (width units) to [u along the layer, x across it].
  // Measuring through the same mapping means every original pixel is averaged into exactly
  // the profile cell that will later draw that spot, even where a band bends tightly.
  function mapper(L) {
    if (L.band) {
      const c = Bands.curve(L.band, L.n), np = c.length, total = c[np - 1][2], ext = L.ext !== false;
      return (px, py) => {
        let best = 1e9, sg = 1, uu = 0;
        for (let j = 1; j < np; j++) {
          const a = c[j - 1], b = c[j], abx = b[0] - a[0], aby = b[1] - a[1];
          let t = ((px - a[0]) * abx + (py - a[1]) * aby) / Math.max(abx * abx + aby * aby, 1e-9);
          t = Math.min((j === np - 1 && ext) ? 1e4 : 1, Math.max((j === 1 && ext) ? -1e4 : 0, t));
          const dx = px - (a[0] + abx * t), dy = py - (a[1] + aby * t), dl = Math.hypot(dx, dy);
          if (dl < best) { best = dl; sg = (abx * dy - aby * dx) >= 0 ? 1 : -1; uu = a[2] + (b[2] - a[2]) * Math.min(1, Math.max(0, t)); }
        }
        const tau = .5 * best + .003, du = 1.5 * best + .03; let sw = 0, su = 0;
        for (let j = 1; j < np; j++) {
          const a = c[j - 1], b = c[j], abx = b[0] - a[0], aby = b[1] - a[1];
          const tr = ((px - a[0]) * abx + (py - a[1]) * aby) / Math.max(abx * abx + aby * aby, 1e-9);
          const tc = Math.min((j === np - 1 && ext) ? 1e4 : 1, Math.max((j === 1 && ext) ? -1e4 : 0, tr));
          const e1 = (Math.hypot(px - (a[0] + abx * tc), py - (a[1] + aby * tc)) - best) / tau, e2 = (a[2] + (b[2] - a[2]) * Math.min(1, Math.max(0, tc)) - uu) / du;
          const w = Math.exp(-e1 * e1 - e2 * e2);
          sw += w; su += w * (a[2] + (b[2] - a[2]) * Math.min(3, Math.max(-2, tr)));
        }
        return [Math.min(total, Math.max(0, su / sw)) / total, .5 + .5 * sg * best / L.w];
      };
    }
    const cs = Math.cos(L.rot || 0), sn = Math.sin(L.rot || 0), cx = L.glow[0], cy = L.glow[1] * AR;
    return (px, py) => {
      const dx = px - cx, dy = py - cy, a = (cs * dx + sn * dy) / L.r[0], b = (-sn * dx + cs * dy) / L.r[1];
      return [Math.atan2(b, a) / (2 * Math.PI) + .5, Math.hypot(a, b)];
    };
  }

  function fitCurve(D, L) {
    const { fit, range = .05 } = L.sample; if (!fit) return;
    const sm = (fx, fy) => { const cx = Math.round(fx * (W - 1)), cy = Math.round(fy * (H - 1)); let r = 0, g = 0, b = 0, n = 0;
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const x = cx + i, y = cy + j; if (x < 0 || y < 0 || x >= W || y >= H) continue; const k = (y * W + x) * 4; r += D[k]; g += D[k + 1]; b += D[k + 2]; n++; }
      return n ? [r / n, g / n, b / n] : null; };
    const score = c => !c ? -1 : fit === 'chroma' ? Math.max(...c) - Math.min(...c) : fit === 'dark' ? -(c[0] + c[1] + c[2]) : c[0] * .3 + c[1] * .59 + c[2] * .11;
    const P = L.band.map(p => [p[0], p[1] * AR]);
    const out = P.map((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      if (p[0] < 0 || p[0] > 1 || p[1] < 0 || p[1] > AR) return p;
      let best = -1e9, bs = 0;
      const lum = q => { const c = sm(q[0], q[1] / AR); return c ? c[0] * .3 + c[1] * .59 + c[2] * .11 : 0; };
      for (let k = -30; k <= 30; k++) {
        const s = k / 30 * range, q = [p[0] - ty * s, p[1] + tx * s];
        const v = fit === 'edge' ? Math.abs(lum([q[0] - ty * .012, q[1] + tx * .012]) - lum([q[0] + ty * .012, q[1] - tx * .012])) : score(sm(q[0], q[1] / AR));
        if (v > best) { best = v; bs = s; }
      }
      return [p[0] - ty * bs, p[1] + tx * bs];
    });
    L.band = out.map(p => [+p[0].toFixed(4), +(p[1] / AR).toFixed(4)]);
  }

  function sample(D, L, maskBits) {
    if (L.band && !L.fitted) { fitCurve(D, L); L.fitted = true; }
    const { K, win, M = 241 } = L.sample;
    const map = mapper(win != null && L.band ? { ...L, ext: false } : L), acc = new Float64Array(K * M * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (maskBits[i]) continue;
      const [u, xx] = map((x + .5) / W, (y + .5) / H * AR);
      const ru = Math.min(K - 1, Math.max(0, u * (K - 1))), rm = Math.min(1, Math.max(0, xx)) * (M - 1);
      const k0 = Math.floor(ru), m0 = Math.floor(rm), fk = ru - k0, fm = rm - m0;
      const k1 = Math.min(K - 1, k0 + 1), m1 = Math.min(M - 1, m0 + 1);
      for (const [kk, wk] of [[k0, 1 - fk], [k1, fk]]) for (const [mm, wm] of [[m0, 1 - fm], [m1, fm]]) {
        const w = wk * wm; if (w <= 0) continue;
        const o = (kk * M + mm) * 4; acc[o] += D[i * 4] * w; acc[o + 1] += D[i * 4 + 1] * w; acc[o + 2] += D[i * 4 + 2] * w; acc[o + 3] += w;
      }
    }
    // cells with few pixels lean on their neighbours; empty cells borrow along the row, then across rows
    const val = new Float64Array(K * M * 3), has = new Uint8Array(K * M), lam = .15;
    for (let k = 0; k < K; k++) for (let m = 0; m < M; m++) {
      let sr = 0, sg = 0, sb = 0, sw = 0;
      for (let dk = -1; dk <= 1; dk++) for (let dm = -1; dm <= 1; dm++) {
        const kk = k + dk, mm = m + dm; if (kk < 0 || mm < 0 || kk >= K || mm >= M) continue;
        const o = (kk * M + mm) * 4, f = (dk || dm) ? lam : 1;
        sr += acc[o] * f; sg += acc[o + 1] * f; sb += acc[o + 2] * f; sw += acc[o + 3] * f;
      }
      if (sw > .05) { const o = (k * M + m) * 3; val[o] = sr / sw; val[o + 1] = sg / sw; val[o + 2] = sb / sw; has[k * M + m] = 1; }
    }
    // empty cells (places another part of the curve claims) are filled layer by layer from
    // their filled neighbours, so they continue the colours around them instead of copying
    // a far-away cell along the row
    let front = [];
    for (let k = 0; k < K; k++) for (let m = 0; m < M; m++) if (!has[k * M + m]) front.push(k * M + m);
    while (front.length) {
      const next = [], put = [];
      for (const i of front) {
        const k = (i / M) | 0, m = i % M; let r = 0, g = 0, b = 0, n = 0;
        for (const [dk, dm] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const kk = k + dk, mm = m + dm; if (kk < 0 || mm < 0 || kk >= K || mm >= M || !has[kk * M + mm]) continue;
          const o = (kk * M + mm) * 3; r += val[o]; g += val[o + 1]; b += val[o + 2]; n++;
        }
        if (n) put.push([i, r / n, g / n, b / n]); else next.push(i);
      }
      if (!put.length) break;
      for (const [i, r, g, b] of put) { val[i * 3] = r; val[i * 3 + 1] = g; val[i * 3 + 2] = b; has[i] = 1; }
      front = next;
    }
    const ch = win == null ? 3 : 4, bytes = new Uint8Array(K * M * ch);
    for (let k = 0; k < K; k++) for (let m = 0; m < M; m++) {
      const o = (k * M + m) * ch, x = m / (M - 1), d = L.band ? Math.abs(2 * x - 1) : x;
      for (let c = 0; c < 3; c++) bytes[o + c] = Math.round(val[(k * M + m) * 3 + c]);
      if (ch === 4) { const u = k / (K - 1), end = L.band ? smooth(0, .12, u) * smooth(0, .12, 1 - u) : 1; bytes[o + 3] = Math.round(255 * (1 - smooth(win, 1, d)) * end); }
    }
    let bin = ''; for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return { K, M, ch, data: btoa(bin) };
  }

  function diff(p) {
    // mine is rendered at the original's size, so both go through the same downscale
    const w = 150, h = 300;
    const host = document.createElement('div'); Object.assign(host.style, { position: 'fixed', left: '-9000px', top: '0', width: W + 'px', height: H + 'px' }); document.body.appendChild(host);
    const v = Bands.mount(host, p.look || look(p.def)); v.redraw(0);
    const cv = host.querySelector('canvas');
    const grab = src => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.filter = 'blur(1.5px)'; x.drawImage(src, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
    const A = grab(p.orig.canvas), B = grab(cv);
    v.destroy(); host.remove();
    const out = p.diffCanvas || (p.diffCanvas = document.createElement('canvas'));
    out.width = w; out.height = h;
    const ox = out.getContext('2d'), img = ox.createImageData(w, h);
    let sum = 0; const cells = [];
    for (let k = 0; k < A.length; k += 4) {
      for (let c = 0; c < 3; c++) { const d = B[k + c] - A[k + c]; sum += Math.abs(d); img.data[k + c] = 128 + d * 3; }
      img.data[k + 3] = 255;
    }
    ox.putImageData(img, 0, 0);
    for (let gy = 0; gy < 10; gy++) { const row = []; for (let gx = 0; gx < 5; gx++) {
      let e = 0, n = 0;
      for (let y = gy * 30; y < gy * 30 + 30; y++) for (let x = gx * 30; x < gx * 30 + 30; x++) { const k = (y * w + x) * 4; e += Math.abs(B[k] - A[k]) + Math.abs(B[k + 1] - A[k + 1]) + Math.abs(B[k + 2] - A[k + 2]); n += 3; }
      row.push(Math.round(e / n)); } cells.push(row.join(' ')); }
    return { err: +(sum / (w * h * 3)).toFixed(2), cells };
  }

  function look(spec) {
    const { sample: _s, starOpts, stars0, extraStars, autoStars, ...d } = spec;
    d.layers = spec.layers.map(({ sample, rows, extended, fitted, ...L }) => ({ ...L, soft: L.soft ?? 0, ...(sample && sample.win != null && L.band ? { ext: false } : {}) }));
    return d;
  }

  // ---------- star fitting: brightness, colour and size measured against the original ----------
  const FW = 388, FH = 776;
  const off = document.createElement('div');
  Object.assign(off.style, { position: 'fixed', left: '-9999px', top: '0', width: FW + 'px', height: FH + 'px' });
  document.body.appendChild(off);
  function renderOff(def) {
    const v = Bands.mount(off, def); v.redraw(0);
    const data = off.querySelector('canvas').getContext('2d').getImageData(0, 0, FW, FH).data;
    v.destroy(); return data;
  }
  // Each star is fitted against the original in "screen" space (stars screen over what is
  // behind them): o ~ a * (core + spikes) + c * halo, least squares over the star's
  // surroundings, skipping clipped pixels; the spike length is picked from three sizes.
  function fitStars(d, origCanvas) {
    if (!d.stars || !d.stars.length) return;
    const oc = document.createElement('canvas'); oc.width = FW; oc.height = FH;
    const ox = oc.getContext('2d', { willReadFrequently: true }); ox.drawImage(origCanvas, 0, 0, FW, FH);
    const O = ox.getImageData(0, 0, FW, FH).data;
    const flat = { ...d, grain: { amount: 0 } };
    const A = renderOff({ ...flat, stars: [] });
    // the bloom and the spikes are fitted apart: spike-only renders at a few lengths,
    // bloom-only renders at a few radii, and a halo render, then a small least-squares
    // per star over every pairing
    const B0 = .3, MS = [.45, .55, .7, .85, 1, 1.15], QS = [.4, .5, .65, .8, 1, 1.25];
    const st = (m, bs, halo, gain, tint) => d.stars.map(s => [s[0], s[1], s[2] * m, B0, 0, tint, 0, halo, '#ffffff', gain, bs]);
    const RS = MS.map(m => renderOff({ ...flat, stars: st(m, 1, 0, 1, '#000000') }));
    const RB = QS.map(q => renderOff({ ...flat, stars: st(1, q, 0, 0, '#ffffff') }));
    const RH = renderOff({ ...flat, stars: st(1, 1, 2, 0, '#ffffff') }), RH0 = RB[QS.indexOf(1)];
    const scr = (o, a) => 1 - (255 - o) / Math.max(4, 255 - a);
    const out = [];
    for (const s of d.stars) {
      const cx = s[0] * FW, cy = s[1] * FH, R = Math.min(40, Math.max(5, s[2] * FW * .7));
      const pix = [];
      for (let y = Math.max(0, Math.floor(cy - R)); y < Math.min(FH, cy + R); y++) for (let x = Math.max(0, Math.floor(cx - R)); x < Math.min(FW, cx + R); x++) {
        const k = (y * FW + x) * 4; for (let c = 0; c < 3; c++) pix.push(k + c);
      }
      const o = pix.map(k => scr(O[k], A[k])), oc = pix.map(k => O[k] >= 250);
      const sp = RS.map(r => pix.map(k => scr(r[k], A[k]))), bl = RB.map(r => pix.map(k => scr(r[k], A[k])));
      const hd = pix.map(k => scr(RH[k], A[k]) - scr(RH0[k], A[k]));
      let best = null;
      MS.forEach((m, mi) => QS.forEach((q, qi) => { for (const hsel of [.5, 1, 2, 3.5]) {
        const c2r = hsel / 2; let s11 = 0, s12 = 0, s22 = 0, b1 = 0, b2 = 0;
        const use = [];
        for (let n = 0; n < pix.length; n++) {
          const u = bl[qi][n] + c2r * hd[n], us = sp[mi][n];
          if (oc[n] && u + us >= .98) continue;                  // both clipped: says nothing
          use.push(n); s11 += u * u; s12 += u * us; s22 += us * us; b1 += o[n] * u; b2 += o[n] * us;
        }
        const det = s11 * s22 - s12 * s12; if (s11 <= 0) continue;
        let a = det > 1e-9 ? (b1 * s22 - b2 * s12) / det : b1 / s11, g = det > 1e-9 ? (b2 * s11 - b1 * s12) / det : 0;
        if (g < 0) { g = 0; a = b1 / s11; }
        if (a <= 0) continue;
        let err = 0; for (const n of use) err += (o[n] - a * (bl[qi][n] + c2r * hd[n]) - g * sp[mi][n]) ** 2;
        if (!best || err < best.err) best = { err, a, g: Math.min(3, g / a), halo: hsel, m, bs: +(q / m).toFixed(3) };
      } }));
      if (!best || best.a * B0 < .03) continue;                 // nothing star-like there after all
      // colours: the bloom from the middle, the spikes from their arms (less what lies at
      // the same distance off the arms), in screen space so the background drops out
      const Lp = s[2] * best.m * FW, cr = Math.max(1.5, .12 * Lp);
      const at = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= FW || y >= FH) return 0; const k = (y * FW + x) * 4 + c; return scr(O[k], A[k]); };
      const core = [0, 0, 0], arms = [[1, 0], [-1, 0], [0, -1], [0, 1]].map(() => [0, 0, 0]);
      for (let c = 0; c < 3; c++) {
        let n = 0; for (let j = -cr; j <= cr; j++) for (let i = -cr; i <= cr; i++) if (i * i + j * j <= cr * cr) { core[c] += at(cx + i, cy + j, c); n++; }
        core[c] /= Math.max(1, n);
        [[1, 0], [-1, 0], [0, -1], [0, 1]].forEach(([dx, dy], ai) => { for (let t = .15; t <= .8; t += .05) { const r = t * Lp, q = r / Math.SQRT2;
          arms[ai][c] += Math.max(0, at(cx + dx * r, cy + dy * r, c) - (at(cx + q * (dx - dy), cy + q * (dy + dx), c) + at(cx + q * (dx + dy), cy + q * (dy - dx), c)) / 2); } });
      }
      const arm = [0, 1, 2].map(c => arms.reduce((t, a) => t + a[c], 0));
      // prism fringe: the right arm runs red and the left green, the top warm and the bottom
      // blue; how far apart they are says how strong it is
      const lr = (v, a, b) => Math.log((v[a] + 1e-3) / (v[b] + 1e-3));
      const dh = lr(arms[1], 1, 0) - lr(arms[0], 1, 0), dv = lr(arms[3], 2, 0) - lr(arms[2], 2, 0);
      const fr = x => Math.max(0, (1 - Math.exp(-Math.max(0, x) / 2)) / .385);   // .7 x the mean ramp over the arm
      const fringe = +Math.min(.95, Math.max(.05, (fr(dh) + fr(dv)) / 2)).toFixed(2);
      const hex = v => { const mx = Math.max(...v); return mx < .01 ? '#ffffff' : '#' + v.map(q => Math.round(Math.max(0, q) / mx * 255).toString(16).padStart(2, '0')).join(''); };
      out.push([s[0], s[1], +(s[2] * best.m).toFixed(4), +Math.min(4, best.a * B0).toFixed(2), .12, hex(core), fringe, +best.halo.toFixed(2), hex(arm), +best.g.toFixed(2), best.bs]);
    }
    d.stars = out;
  }

  function paintMask(maskBits, stars) {
    for (const [x, y, size] of stars) {
      const cx = x * W, cy = y * H, mr = Math.min(45, Math.max(6, size * W * .3)), ml = size * W * 1.05;
      for (let yy = Math.max(0, Math.floor(cy - ml)); yy < Math.min(H, cy + ml); yy++) for (let xx = Math.max(0, Math.floor(cx - ml)); xx < Math.min(W, cx + ml); xx++) {
        const dx = Math.abs(xx - cx), dy = Math.abs(yy - cy);
        if (dx * dx + dy * dy < mr * mr || (dy < 6 && dx < ml) || (dx < 6 && dy < ml)) maskBits[yy * W + xx] = 1;
      }
    }
  }

  async function build(p) {
    const spec = p.def;
    p.orig = await load(spec.src);
    if (spec.stars0 === undefined) spec.stars0 = spec.stars || null;   // hand-placed stars, kept as given
    if (spec.autoStars === false) spec.stars = spec.stars0 || undefined;
    if (spec.autoStars !== false) spec.stars = findStars(p.orig.data, { ...spec.starOpts, seed: spec.extraStars });
    const maskBits = new Uint8Array(W * H);
    paintMask(maskBits, spec.stars || []);
    // a main band runs well past the frame at both ends, so no part of the frame lies in the
    // zone beyond an end, where every pixel would share one profile row
    for (const L of spec.layers) if (L.band && L.sample && L.sample.win == null && !L.extended) {
      const P = L.band, e = (a, b) => { const dx = a[0] - b[0], dy = (a[1] - b[1]) * AR, l = Math.hypot(dx, dy) || 1; return [+(a[0] + dx / l * .5).toFixed(3), +(a[1] + dy / l * .5 / AR).toFixed(3)]; };
      L.band = [e(P[0], P[1]), ...P, e(P[P.length - 1], P[P.length - 2])]; L.extended = true;
    }
    // and is wide enough that every pixel of the frame lies inside it
    for (const L of spec.layers) if (L.band && L.sample && L.sample.win == null) {
      const mp = mapper({ ...L, w: 1 }); let far = 0;
      for (let y = 0; y <= 80; y++) for (let x = 0; x <= 40; x++) far = Math.max(far, Math.abs(2 * mp(x / 40, y / 80 * AR)[1] - 1));
      L.w = +Math.max(.3, far * 1.03).toFixed(3);
    }
    for (const L of spec.layers) if (L.sample) L.profile = sample(p.orig.data, L, maskBits);
    let d = look(spec);
    fitStars(d, p.orig.canvas);
    if (spec.autoStars !== false || spec.stars) {          // measure again, masking only the stars that held up
      spec.stars = d.stars;
      maskBits.fill(0); paintMask(maskBits, spec.stars);
      for (const L of spec.layers) if (L.sample) L.profile = sample(p.orig.data, L, maskBits);
      const kept = d.stars; d = look(spec); d.stars = kept; fitStars(d, p.orig.canvas);
    }
    if (p.view) p.view.destroy();
    p.view = Bands.mount(p.pane, d);
    p.view.redraw(0);
    p.look = d;
    const res = diff(p);
    if (!p.diffPane) {
      p.diffPane = document.createElement('div'); p.diffPane.className = 'pane';
      p.diffPane.appendChild(p.diffCanvas);
      p.pane.parentNode.appendChild(p.diffPane);
    }
    p.look = d;
    return res;
  }
  async function save(p) {
    const r = await fetch(`http://127.0.0.1:4388/${String(p.i).padStart(2, '0')}.json`, { method: 'POST', body: JSON.stringify(p.look) });
    return r.ok;
  }

  window.DEV = {
    async run(i) { const p = PANES.find(p => p.i === i); const r = await build(p); r.saved = await save(p); r.stars = (p.look.stars || []).length; return r; },
    async all() { const out = []; for (const p of PANES) { const r = await build(p); out.push([p.i, r.err, await save(p)]); } return out; },
    redo(i) { return this.run(i); },
    // film grain at display scale: high-pass std per brightness quarter, original vs mine
    async grain(i) {
      const p = PANES.find(q => q.i === i), w = 900, h = 1800;
      const host = document.createElement('div'); Object.assign(host.style, { position: 'fixed', left: '-5000px', top: '0', width: w + 'px', height: h + 'px' }); document.body.appendChild(host);
      const v = Bands.mount(host, p.look); v.redraw(0);
      const cv = host.querySelector('canvas'), mw = cv.width, mh = cv.height, mine = cv.getContext('2d').getImageData(0, 0, mw, mh).data;
      v.destroy(); host.remove();
      const im = new Image(); im.crossOrigin = 'anonymous'; im.src = `https://pbs.twimg.com/media/${p.def.src}?format=jpg&name=orig`; await im.decode();
      const c = document.createElement('canvas'); c.width = mw; c.height = mh; const x = c.getContext('2d'); x.drawImage(im, 0, 0, mw, mh);
      const orig = x.getImageData(0, 0, mw, mh).data;
      const stat = D => { const L = new Float32Array(mw * mh); for (let k = 0; k < mw * mh; k++) L[k] = .3 * D[k * 4] + .59 * D[k * 4 + 1] + .11 * D[k * 4 + 2];
        const b = [[0, 0], [0, 0], [0, 0], [0, 0]];
        for (let y = 3; y < mh - 3; y += 2) for (let xx = 3; xx < mw - 3; xx += 2) { let s = 0; for (let j = -2; j <= 2; j++) for (let q = -2; q <= 2; q++) s += L[(y + j) * mw + xx + q]; const m = s / 25, r = L[y * mw + xx] - m, k = Math.min(3, Math.floor(m / 64)); b[k][0] += r * r; b[k][1]++; }
        return b.map(([a, n]) => n ? +Math.sqrt(a / n).toFixed(1) : null); };
      return { orig: stat(orig), mine: stat(mine) };
    },
    still(i) { const p = PANES.find(p => p.i === i); p.view.redraw(0); return diff(p); },
  };
})();
