// bands.js — soft light renderer for the Cooked slides.
//
// A look is a small description, not an image:
//   bg      vertical colour stops behind everything
//   layers  light painted along curves ("band": a colour profile swept across a curve)
//           or around a centre ("glow"). Each has a few profile rows; the renderer blends
//           between rows along the curve, so a band can change colour from one end to the other.
//   stars   four-point sparkles with soft halos
//   dots    tiny crisp specks drawn on top
//   grain   chromatic film grain, stronger in bright areas
//   motion  one slow warp that sways the whole look (see field below)
//
// Coordinates are fractions of a 1:2 portrait frame: x 0..1 across, y 0..1 down.
// Band widths and glow radii are fractions of the frame width.
// Profiles read from 0% (left-hand side of the curve's direction of travel) to 100%
// (right-hand side); 50% is the curve itself.
//
// One shared WebGL2 context draws every mounted look and copies the result into the
// look's own canvas, so any number of slides can use it.

const Bands = (() => {
  const AR = 2, MAXL = 10, MAXP = 48, MAXS = 48, RW = 512;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- colours and profile ramps ----------
  const cc = document.createElement('canvas').getContext('2d');
  function rgba(c) {
    cc.fillStyle = '#000'; cc.fillStyle = c;
    const s = cc.fillStyle;
    if (s[0] === '#') return [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255).concat(1);
    const m = s.match(/[\d.]+/g).map(Number);
    return [m[0] / 255, m[1] / 255, m[2] / 255, m[3] ?? 1];
  }
  function splitTop(s) {
    const out = []; let d = 0, cur = '';
    for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += ch; }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function stops(str) {
    const it = splitTop(str).map(s => { const m = s.match(/^(.*?)(?:\s+(-?[\d.]+)%)?$/); return { c: rgba(m[1].trim()), p: m[2] != null ? +m[2] / 100 : null }; });
    if (it[0].p == null) it[0].p = 0;
    if (it[it.length - 1].p == null) it[it.length - 1].p = 1;
    for (let i = 1; i < it.length; i++) if (it[i].p == null) {
      let j = i; while (it[j].p == null) j++;
      for (let k = i; k < j; k++) it[k].p = it[i - 1].p + (it[j].p - it[i - 1].p) * (k - i + 1) / (j - i + 1);
    }
    return it;
  }
  function compact(str) {
    const h = str.trim().split(/\s+/);
    return h.map((x, i) => ({ p: i / (h.length - 1), c: [0, 2, 4, 6].map(k => k < x.length ? parseInt(x.slice(k, k + 2), 16) / 255 : 1) }));
  }
  function ramp(str, soft) { return rampFromStops(/[(%#,]/.test(str) ? stops(str) : compact(str), soft); }
  function rampFromStops(st, soft) {
    const out = new Float32Array(RW * 4);
    for (let x = 0; x < RW; x++) {
      const p = x / (RW - 1); let i = 0;
      while (i < st.length - 2 && p > st[i + 1].p) i++;
      const a = st[i], b = st[i + 1] || a;
      const f = b.p > a.p ? Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p))) : (p >= b.p ? 1 : 0);
      for (let k = 0; k < 4; k++) out[x * 4 + k] = a.c[k] + (b.c[k] - a.c[k]) * f;
    }
    // round off the corners between stops so nothing reads as a hard line
    const r = soft ?? 5;
    for (let pass = 0; pass < 3 && r > 0; pass++) {
      const src = out.slice();
      for (let x = 0; x < RW; x++) for (let k = 0; k < 4; k++) {
        let s = 0; for (let d = -r; d <= r; d++) s += src[Math.min(RW - 1, Math.max(0, x + d)) * 4 + k];
        out[x * 4 + k] = s / (2 * r + 1);
      }
    }
    return out;
  }

  // ---------- curves ----------
  // centripetal Catmull-Rom (no overshoot or kinks with uneven spacing), then n points spread
  // by arc length plus turning, so bends get more points than straight runs
  function spline(pts, n) {
    const m = pts.length;
    if (m < 2) return [pts[0], pts[0]];
    const P = [[2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]], ...pts, [2 * pts[m - 1][0] - pts[m - 2][0], 2 * pts[m - 1][1] - pts[m - 2][1]]];
    const dense = [], lerp = (a, b, ta, tb, t) => { const w = (t - ta) / (tb - ta || 1e-9); return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]; };
    for (let i = 1; i < m; i++) {
      const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2];
      const d = (a, b) => Math.max(1e-6, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])));
      const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
      for (let k = 0; k < 24; k++) {
        const t = t1 + (t2 - t1) * k / 24;
        const a1 = lerp(p0, p1, t0, t1, t), a2 = lerp(p1, p2, t1, t2, t), a3 = lerp(p2, p3, t2, t3, t);
        const b1 = lerp(a1, a2, t0, t2, t), b2 = lerp(a2, a3, t1, t3, t);
        dense.push(lerp(b1, b2, t1, t2, t));
      }
    }
    dense.push(pts[m - 1]);
    const cost = [0];
    for (let i = 1; i < dense.length; i++) {
      const a = dense[i - 1], b = dense[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let turn = 0;
      if (i > 1) { const z = dense[i - 2], h0 = Math.atan2(a[1] - z[1], a[0] - z[0]), h1 = Math.atan2(b[1] - a[1], b[0] - a[0]); turn = Math.abs(Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0))); }
      cost.push(cost[i - 1] + len + .12 * turn);
    }
    const out = [], C = cost[cost.length - 1];
    for (let i = 0, j = 1; i < n; i++) {
      const c = C * i / (n - 1);
      while (j < cost.length - 1 && cost[j] < c) j++;
      const w = (c - cost[j - 1]) / (cost[j] - cost[j - 1] || 1e-9), a = dense[j - 1], b = dense[j];
      out.push([a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]);
    }
    return out;
  }
  // control points in frame fractions -> resampled points in width units with arc length
  function curve(pts, n = 44) {
    const s = spline(pts.map(([x, y]) => [x, y * AR]), Math.min(MAXP, n));
    let L = 0; return s.map((p, i) => { if (i) L += Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]); return [p[0], p[1], L]; });
  }
  // Motion. All of it is smooth and slow enough to read as moving light, never a wobble:
  //   sway   one warp shared by everything in a look, so its layers stay in register: a large
  //          drift of the whole light, plus a smaller bend. Bending much more than this moves
  //          the lines where two parts of a curve meet, and those would show as seams
  //   zoom   a slow push in and back out; always in, so the sway never shows past the frame
  //   pulse  the light brightens and dims a little, like breathing
  //   stars  twinkle, and drift less than the light, as if further back
  // At t = 0 everything sits exactly where it was measured.
  //   motion: { amp, bend, period, zoom, pulse, twinkle } to change any of MO, or false to hold still
  const MO = { amp: .06, bend: .03, period: 6.5, zoom: .1, pulse: .09, twinkle: 3.5, edge: 1 };
  const motion = (def, t) => def.motion === false || !t ? null : { ...MO, ...def.motion };
  function field(mo, x, y, t) {
    if (!mo) return [0, 0];
    const A = mo.amp, B = mo.bend, w = 6.2832 * t / mo.period;
    return [A * (Math.sin(w) + .5 * Math.sin(.61 * w + 1.3)) + B * Math.sin(.9 * w + 2.1 * y + 1),
            A * .5 * (Math.sin(.83 * w + 1.3) + .5 * Math.sin(.47 * w + 2.2)) + B * .5 * Math.sin(.7 * w + 1.7 * x + 2)];   // y: frame heights
  }
  const zoomAt = (mo, t) => !mo ? 1 : 1 + mo.edge * (mo.amp + mo.bend) + mo.zoom * (1 - Math.cos(6.2832 * t / (mo.period * 1.43))) / 2;

  // ---------- GPU ----------
  const glc = document.createElement('canvas');
  const gl = glc.getContext('webgl2', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true });
  if (!gl) { console.warn('Cooked: WebGL2 unavailable, showing flat backgrounds'); }

  const VS = `#version 300 es
  in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float;
  uniform vec2 R; uniform vec3 FIT; uniform float AR;
  uniform int NB; uniform vec4 BG[10];
  uniform int NL; uniform ivec4 LI[${MAXL}]; uniform vec4 LF[${MAXL}]; uniform float LK[${MAXL}];
  uniform int NS; uniform vec4 ST[${MAXS}]; uniform vec4 SC[${MAXS}]; uniform vec4 SK[${MAXS}];
  uniform vec3 GN; uniform float EX;
  uniform sampler2D A; uniform highp sampler2D PT;
  out vec4 o;

  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }

  vec3 bg(float y){
    vec3 c = BG[0].yzw;
    for (int i = 1; i < 10; i++) { if (i >= NB) break;
      float t = smoothstep(BG[i-1].x, BG[i].x, y);
      c = mix(c, BG[i].yzw, t);
    }
    return c;
  }

  void main(){
    vec2 px = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y);
    vec2 p = (px - FIT.yz) / FIT.x;                 // width units; y runs 0..AR
    vec3 col = bg(p.y / AR);
    float AH = float(textureSize(A, 0).y);

    for (int i = 0; i < ${MAXL}; i++) { if (i >= NL) break;
      ivec4 li = LI[i]; vec4 lf = LF[i];
      float x, u;
      if (li.x == 0) {                               // band: signed distance to the curve
        int np = li.y;
        vec4 a = texelFetch(PT, ivec2(0, i), 0);
        float best = 1e9, sg = 1., uu = 0.;
        for (int j = 1; j < ${MAXP}; j++) { if (j >= np) break;
          vec4 b = texelFetch(PT, ivec2(j, i), 0);
          vec2 ab = b.xy - a.xy;
          float t = dot(p - a.xy, ab) / max(dot(ab, ab), 1e-9);
          float lo = (j == 1 && lf.y > .5) ? -1e4 : 0.;
          float hi = (j == np - 1 && lf.y > .5) ? 1e4 : 1.;
          t = clamp(t, lo, hi);
          vec2 d = p - (a.xy + ab * t); float dl = length(d);
          if (dl < best) { best = dl; sg = (ab.x * d.y - ab.y * d.x) >= 0. ? 1. : -1.; uu = mix(a.z, b.z, clamp(t, 0., 1.)); }
          a = b;
        }
        // u blends the projections onto nearby segments, more widely the further out a pixel
        // is, so the far side of a bend fans out smoothly instead of in wedges, one per corner
        float tau = .5 * best + .003, du = 1.5 * best + .03, sw = 0., su = 0.;
        a = texelFetch(PT, ivec2(0, i), 0);
        for (int j = 1; j < ${MAXP}; j++) { if (j >= np) break;
          vec4 b = texelFetch(PT, ivec2(j, i), 0);
          vec2 ab = b.xy - a.xy;
          float tr = dot(p - a.xy, ab) / max(dot(ab, ab), 1e-9);
          float lo = (j == 1 && lf.y > .5) ? -1e4 : 0.;
          float hi = (j == np - 1 && lf.y > .5) ? 1e4 : 1.;
          float tc = clamp(tr, lo, hi);
          float e1 = (length(p - (a.xy + ab * tc)) - best) / tau, e2 = (mix(a.z, b.z, clamp(tc, 0., 1.)) - uu) / du;
          float w = exp(-e1 * e1 - e2 * e2);
          sw += w; su += w * mix(a.z, b.z, clamp(tr, -2., 3.));
          a = b;
        }
        float tot = max(texelFetch(PT, ivec2(np - 1, i), 0).z, 1e-6);
        u = clamp(su / sw, 0., tot) / tot;
        x = .5 + .5 * sg * best / lf.x;
      } else {                                       // glow: elliptical distance from a centre
        vec2 d = p - texelFetch(PT, ivec2(0, i), 0).xy;
        float cs = cos(lf.z), sn = sin(lf.z);
        d = vec2(cs * d.x + sn * d.y, -sn * d.x + cs * d.y) / lf.xy;
        x = length(d); u = atan(d.y, d.x) / 6.2831853 + .5;
      }
      float rows = lf.w;
      float v = (float(li.w) + clamp(u * (rows - 1.), 0., rows - 1.) + .5) / AH;
      float tx = clamp(x, 0., 1.) * (1. - 1. / ${RW}.) + .5 / ${RW}.;
      vec4 c = texture(A, vec2(tx, v));
      if (li.x != 0) {                               // a glow's first and last rows meet where the
        vec4 c0 = texture(A, vec2(tx, (float(li.w) + .5) / AH));          // angle wraps: ease both
        vec4 c1 = texture(A, vec2(tx, (float(li.w) + rows - .5) / AH));   // to their average there
        vec4 cm = (c0 + c1) * .5; float d = 3. / rows;
        c += (cm - c0) * (1. - smoothstep(0., d, u)) + (cm - c1) * (1. - smoothstep(0., d, 1. - u));
      }
      float k = clamp(c.a * LK[i], 0., 1.);
      if (li.z == 0) col = mix(col, c.rgb, k);
      else if (li.z == 1) col += c.rgb * k;
      else if (li.z == 2) col = 1. - (1. - col) * (1. - c.rgb * k);
      else col = mix(col, col * c.rgb, k);
    }

    col *= EX;                                       // the light's slow pulse

    // four-point stars. Sizes are set in the original's pixels (1552 px wide frame) and
    // scaled, so a star keeps its look at any size; sub-pixel parts fade instead of bloating.
    float sc = FIT.x / 1552.;
    for (int i = 0; i < ${MAXS}; i++) { if (i >= NS) break;
      vec4 s = ST[i]; vec4 sc4 = SC[i]; float bq = floor(SK[i].w / 4.), bs = bq / 100.;
      vec3 sk = SK[i].rgb * (SK[i].w - 4. * bq);   // spike tint and gain; bs scales the bloom
      vec2 d = (p - s.xy) * FIT.x;
      float L = max(s.z * FIT.x, .5), r = length(d);
      // spikes: thick and bright near the centre, thinning to a point, with a prism fringe
      // that grows toward their tips; a round bloom sits over the crossing
      float fx = max(0., 1. - abs(d.x) / L), fy = max(0., 1. - abs(d.y) / L);
      float twh = (2. + 4. * fx) * sc, twv = (2. + 4. * fy) * sc;
      float kh = min(1., twh / .5), kv = min(1., twv / .5);
      twh = max(twh, .5); twv = max(twv, .5);
      float sh = 2. * kh * exp(-d.y * d.y / (twh * twh)) * (.3 + .7 * fx) * smoothstep(0., .3, fx);
      float sv = 2. * kv * exp(-d.x * d.x / (twv * twv)) * (.3 + .7 * fy) * smoothstep(0., .3, fy);
      float cr = max(2.5, s.z * 1552. * .2 * bs) * sc, kc = 1.;
      if (cr < .6) { kc = (cr / .6) * (cr / .6); cr = .6; }
      float hr = max(1., max(8., s.z * 1552. * .3) * sc);
      float core = kc * 3.2 * exp(-r * r / (cr * cr));
      float hs = floor(sc4.w) < 1. ? 1. : (floor(sc4.w) - 1.) / 20.;   // halo strength, packed with the fringe
      float hk = min(1., hr / 2.); float halo = exp(-r / hr) * .5 * hk * hk * hs;
      float fw = fract(sc4.w);
      vec3 fh = mix(vec3(1.), d.x < 0. ? vec3(.25, 1., .8) : vec3(1., .35, .5), fw * (1. - smoothstep(.35, 1., fx)));
      vec3 fv = mix(vec3(1.), d.y < 0. ? vec3(1., .45, .3) : vec3(.45, .75, 1.), fw * (1. - smoothstep(.35, 1., fy)));
      vec3 v = s.w * (sc4.rgb * (core + .3 * halo) + sk * (fh * sh + fv * sv));
      col = 1. - (1. - col) * (1. - min(v, vec3(1.)));   // light screens over what is behind it
    }

    // chromatic film grain, measured on the originals: strongest in the mid-tones
    float l = clamp(dot(col, vec3(.3, .59, .11)), 0., 1.);
    vec2 g = floor(px / GN.z);
    vec3 n = vec3(hash(g + 1.7), hash(g + 9.2), hash(g + 23.1)) - .5;
    float m = hash(g + 51.3) - .5;
    col += (m * .6 + n * .55) * GN.x * (.1 + l) * (1.1 - l);
    float sp = hash(g * 1.31 + 77.);
    col += step(1. - GN.y * l * l, sp) * .45 * vec3(1., .95, .9);
    o = vec4(col, 1.);
  }`;

  let prog, U = {}, ptTex;
  if (gl) {
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['R', 'FIT', 'AR', 'NB', 'BG', 'NL', 'LI', 'LF', 'LK', 'NS', 'ST', 'SC', 'SK', 'GN', 'EX', 'A', 'PT']) U[n] = gl.getUniformLocation(prog, n);
    gl.uniform1i(U.A, 0); gl.uniform1i(U.PT, 1);
    ptTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ptTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, MAXP, MAXL, 0, gl.RGBA, gl.FLOAT, null);
  }

  // measured profiles: K rows of M evenly spaced samples, packed as base64 bytes
  function measured(P, soft) {
    const bin = atob(P.data), out = [];
    for (let k = 0; k < P.K; k++) {
      const st = [];
      for (let m = 0; m < P.M; m++) {
        const o = (k * P.M + m) * P.ch;
        st.push({ p: m / (P.M - 1), c: [0, 1, 2, 3].map(c => c < P.ch ? bin.charCodeAt(o + c) / 255 : 1) });
      }
      out.push(rampFromStops(st, soft));
    }
    return out;
  }
  function atlasFor(def) {
    const rows = [], meta = [];
    for (const L of def.layers || []) {
      const rs = L.profile ? measured(L.profile, L.soft) : (Array.isArray(L.rows) ? L.rows : [L.rows]).map(r => ramp(r, L.soft));
      meta.push({ row0: rows.length, n: rs.length });
      rows.push(...rs);
    }
    if (!rows.length) rows.push(new Float32Array(RW * 4));
    const data = new Float32Array(RW * 4 * rows.length);
    rows.forEach((r, i) => data.set(r, i * RW * 4));
    const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, RW, rows.length, 0, gl.RGBA, gl.FLOAT, data);
    return { tex, meta };
  }

  // Where the 1:2 frame sits inside an element: fit its height and centre it, so the whole
  // composition is always visible; bands that leave the frame keep going past its sides.
  function fit(w, h, def, z = 1) {
    const unit = z * (def.fit === 'width' ? w : Math.max(h / AR, def.fit === 'cover' ? w : 0));
    const fx = def.focus ? def.focus[0] : .5, fy = def.focus ? def.focus[1] : .5;
    return [unit, w * .5 - unit * fx, Math.min(0, Math.max(h - unit * AR, h * .5 - unit * AR * fy))];
  }

  function draw(m, t) {
    const { def, cv } = m, W = cv.width, H = cv.height;
    if (!gl) return;
    if (glc.width !== W || glc.height !== H) { glc.width = W; glc.height = H; }
    gl.viewport(0, 0, W, H);
    gl.uniform2f(U.R, W, H);
    const mo = motion(def, t), F = fit(W, H, def, zoomAt(mo, t)), G = fit(W, H, def)[0];
    gl.uniform3f(U.FIT, F[0], F[1], F[2]);
    gl.uniform1f(U.AR, AR);
    const bgs = def.bg; gl.uniform1i(U.NB, bgs.length);
    gl.uniform4fv(U.BG, new Float32Array(bgs.flatMap(([y, c]) => [y, ...rgba(c).slice(0, 3)])));

    const L = def.layers || [], li = [], lf = [], lk = [], pts = new Float32Array(MAXP * MAXL * 4);
    L.forEach((ly, i) => {
      const meta = m.atlas.meta[i];
      if (ly.band) {
        const c = curve(ly.band.map(p => { const o = field(mo, p[0], p[1], t); return [p[0] + o[0], p[1] + o[1]]; }), ly.n);
        c.forEach((p, j) => pts.set([p[0], p[1], p[2], 0], (i * MAXP + j) * 4));
        li.push(0, c.length, BL[ly.blend || 'over'], meta.row0);
        lf.push(ly.w, ly.ext === false ? 0 : 1, 0, meta.n);
      } else {
        const o = field(mo, ly.glow[0], ly.glow[1], t);
        pts.set([ly.glow[0] + o[0], (ly.glow[1] + o[1]) * AR, 0, 0], i * MAXP * 4);
        li.push(1, 1, BL[ly.blend || 'add'], meta.row0);
        const spin = ly.spin ? ly.spin[0] * (Math.sin(6.2832 * t / ly.spin[1])) : 0;
        const br = mo ? 1 + .03 * Math.sin(.61 * 6.2832 * t / mo.period + 1) : 1;   // glows breathe a little
        const turn = mo && L.length === 1 ? 6.2832 * t / (mo.period * 5) : 0;   // a lone glow slowly turns
        lf.push(ly.r[0] * br, ly.r[1] * br, (ly.rot || 0) + spin + turn, meta.n);
      }
      lk.push(ly.pulse ? 1 + ly.pulse[0] * Math.sin(6.2832 * t / ly.pulse[1] + (ly.pulse[2] || 0)) : 1);
    });
    gl.uniform1f(U.EX, mo ? 1 + mo.pulse * Math.sin(6.2832 * t / (mo.period * .77)) : 1);
    gl.uniform1i(U.NL, L.length);
    if (L.length) { gl.uniform4iv(U.LI, new Int32Array(li)); gl.uniform4fv(U.LF, new Float32Array(lf)); gl.uniform1fv(U.LK, new Float32Array(lk)); }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ptTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, MAXP, MAXL, gl.RGBA, gl.FLOAT, pts);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.atlas.tex);

    const S = (def.stars || []).slice(0, MAXS);
    gl.uniform1i(U.NS, S.length);
    if (S.length) {
      // each star shimmers at its own rate; at t = 0 every star is at its set brightness
      // and they sit further back than the light, so they move less with it
      gl.uniform4fv(U.ST, new Float32Array(S.flatMap(([x, y, size, b, tw], i) => { const o = field(mo, x, y, t);
        return [x + .4 * o[0], (y + .4 * o[1]) * AR, size, b * (1 + Math.min(.6, (tw ?? .12) * (mo ? mo.twinkle : 1)) * Math.sin(t * (.9 + .9 * ((i * .618) % 1))))]; })));
      gl.uniform4fv(U.SC, new Float32Array(S.flatMap(s => [...rgba(s[5] || '#fff').slice(0, 3), Math.min(.99, s[6] ?? .6) + (s[7] == null ? 0 : 1 + Math.round(Math.min(10, s[7]) * 20))])));
      // spike gain and bloom radius share a slot: 4 * round(radius * 100) + gain
      gl.uniform4fv(U.SK, new Float32Array(S.flatMap(s => [...rgba(s[8] || s[5] || '#fff').slice(0, 3), 4 * Math.round((s[10] ?? 1) * 100) + Math.min(3.99, s[9] ?? 1)])));
    }
    const gr = def.grain || {};
    // grain is sized to the frame, not the canvas, and thins out when the frame is drawn small
    gl.uniform3f(U.GN, (gr.amount ?? .77) * Math.min(1, G / 900), gr.specks ?? 0, Math.max(1, Math.round(G / 900)));   // unzoomed, so it never pops
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    m.ctx.drawImage(glc, 0, 0);
    if (def.dots) {                              // [x, y, radius (width units), colour, alpha]
      const c = m.ctx;
      def.dots.forEach(([x, y, r, col, a], i) => {
        c.globalAlpha = (a ?? 1) * (1 + .18 * Math.sin(t * .9 + i * 1.7));
        c.fillStyle = col;
        c.beginPath(); c.arc(F[1] + x * F[0], F[2] + y * AR * F[0], Math.max(.5, r * F[0]), 0, 6.2832); c.fill();
      });
      c.globalAlpha = 1;
    }
  }
  const BL = { over: 0, add: 1, screen: 2, multiply: 3 };

  // ---------- mounting + one animation loop ----------
  const MOUNTS = new Set();
  const seen = new IntersectionObserver(es => es.forEach(e => { e.target._bandsVisible = e.isIntersecting; }));
  let frame = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    const vis = [...MOUNTS].filter(m => m.el._bandsVisible && m.cv.width);
    if (vis.length > 2 && (frame++ & 1)) return;
    for (const m of vis) draw(m, now / 1000);
  }

  function mount(el, def, opts = {}) {
    el.style.background = def.bg[0][1];
    const cv = document.createElement('canvas');
    Object.assign(cv.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none' });
    el.prepend(cv);
    const m = { el, def, cv, ctx: cv.getContext('2d'), atlas: gl ? atlasFor(def) : null };
    el._bandsVisible = true; seen.observe(el); MOUNTS.add(m);
    const res = opts.scale ?? 1;
    function resize() {
      const w = el.clientWidth, h = el.clientHeight;
      cv.width = Math.max(1, Math.round(w * res)); cv.height = Math.max(1, Math.round(h * res));
      draw(m, REDUCED ? 0 : performance.now() / 1000);
    }
    resize();
    function destroy() { MOUNTS.delete(m); seen.unobserve(el); cv.remove(); if (gl) gl.deleteTexture(m.atlas.tex); }
    return { resize, destroy, redraw: (t) => draw(m, t ?? performance.now() / 1000), m };
  }

  if (!REDUCED && gl) requestAnimationFrame(loop);
  return { mount, curve, ramp, AR };
})();
