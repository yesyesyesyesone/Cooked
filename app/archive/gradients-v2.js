// ---------- tiny helpers (all coordinates are fractions of the card: x of width, y of height) ----------
let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function glow(ctx, w, h, x, y, rx, ry, color) {
  ctx.save();
  ctx.translate(x * w, y * h);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx * w);
  g.addColorStop(0, color);
  g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, rx * w, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function curve(ctx, w, h, pts, width, color) {
  // pts: [x0,y0, cx1,cy1, cx2,cy2, x1,y1] cubic, or 6 numbers = quadratic
  ctx.strokeStyle = color; ctx.lineWidth = width * w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0] * w, pts[1] * h);
  if (pts.length === 6) ctx.quadraticCurveTo(pts[2] * w, pts[3] * h, pts[4] * w, pts[5] * h);
  else ctx.bezierCurveTo(pts[2] * w, pts[3] * h, pts[4] * w, pts[5] * h, pts[6] * w, pts[7] * h);
  ctx.stroke();
}
function star(ctx, w, h, x, y, s, tint = '255,250,240') {
  const X = x * w, Y = y * h, S = s * w;
  const g = ctx.createRadialGradient(X, Y, 0, X, Y, S * 1.6);
  g.addColorStop(0, `rgba(${tint},1)`); g.addColorStop(.25, `rgba(${tint},.45)`); g.addColorStop(1, `rgba(${tint},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, S * 1.6, 0, Math.PI * 2); ctx.fill();
  for (const [dx, dy, len] of [[1, 0, S * 3], [0, 1, S * 4]]) {
    const lg = ctx.createLinearGradient(X - dx * len, Y - dy * len, X + dx * len, Y + dy * len);
    lg.addColorStop(0, `rgba(${tint},0)`); lg.addColorStop(.5, `rgba(${tint},1)`); lg.addColorStop(1, `rgba(${tint},0)`);
    ctx.strokeStyle = lg; ctx.lineWidth = Math.max(1, S * .14);
    ctx.beginPath(); ctx.moveTo(X - dx * len, Y - dy * len); ctx.lineTo(X + dx * len, Y + dy * len); ctx.stroke();
  }
}
function dots(ctx, w, h, n, yMin, yMax, maxA, colors) {
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = (yMin + rnd() * (yMax - yMin)) * h;
    ctx.fillStyle = `rgba(${colors[Math.floor(rnd() * colors.length)]},${rnd() * maxA})`;
    const s = rnd() < .9 ? .8 : 1.6; ctx.fillRect(x, y, s, s);
  }
}
function starfield(ctx, w, h, list, tint) { for (const [x, y, s] of list) star(ctx, w, h, x, y, s, tint); }
const GLITTER = ['180,255,140', '255,220,120', '255,160,100', '210,255,210', '255,255,255'];
const COOL = ['200,220,255', '255,255,255', '170,195,255'];

// point on a cubic bezier (fractions), t in 0..1
function bez(p, t) {
  const u = 1 - t;
  return [
    u*u*u*p[0] + 3*u*u*t*p[2] + 3*u*t*t*p[4] + t*t*t*p[6],
    u*u*u*p[1] + 3*u*u*t*p[3] + 3*u*t*t*p[5] + t*t*t*p[7],
  ];
}
// stars that slowly pulse: each [x, y, size] gets its own phase
function twinkle(ctx, w, h, list, tint, t) {
  list.forEach(([x, y, s], i) => {
    const k = .65 + .35 * Math.sin(t * 1.3 + i * 2.1);
    star(ctx, w, h, x, y, s * k, tint);
  });
}

// ---------- the 25 looks: soft() draws light shapes, the renderer below turns them into glow ----------
// bg   = CSS base gradient (static)
// blur = how soft the shape layer is (fraction of card width)
// soft(c, w, h, t)  = glowing shapes, redrawn every frame on the blurred layer (t = seconds)
// sharp(c, w, h, t) = crisp sparkles/specks on top, redrawn every frame
const CARDS = [
  { // D01 — luminous orb with a slowly rotating inner swirl
    bg: 'radial-gradient(ellipse 70% 50% at 50% 64%, #16213a 0%, #0c1220 45%, #07090f 100%)',
    blur: .014,
    disp: 0.4,
    soft(c, w, h, t) {
      const cx = .5 * w, cy = .64 * h, R = .19 * w, a0 = t * Math.PI * 2 / 16;
      glow(c, w, h, .5, .64, .17, .17, 'rgba(120,160,255,.55)');
      glow(c, w, h, .5, .64, .09, .09, 'rgba(235,242,255,.9)');
      c.lineCap = 'round';
      for (let k = 0; k < 2; k++) {
        const s = a0 + k * Math.PI;
        c.strokeStyle = k ? 'rgba(180,205,255,.8)' : 'rgba(255,240,225,.95)';
        c.lineWidth = .02 * w;
        c.beginPath(); c.arc(cx, cy, R * .55, s, s + Math.PI * .75); c.stroke();
        c.lineWidth = .014 * w;
        c.beginPath(); c.arc(cx, cy, R * .3, -s * 1.3, -s * 1.3 + Math.PI * .6); c.stroke();
      }
    },
    sharp(c, w, h, t) { star(c, w, h, .8, .3, .004, '200,220,255'); }
  },
  { // D02 — eclipse: dark disc, blue-white corona, thin orange rim travelling around
    bg: 'radial-gradient(ellipse 60% 45% at 50% 62%, #101a30 0%, #0a0f1c 50%, #06080e 100%)',
    blur: .01,
    disp: 1.5,
    soft(c, w, h, t) {
      const cx = .5 * w, cy = .62 * h, R = .18 * w, a = t * Math.PI * 2 / 18;
      c.strokeStyle = 'rgba(190,215,255,.95)'; c.lineWidth = .03 * w;
      c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
      glow(c, w, h, .5, .62, .26, .26, 'rgba(90,130,230,.25)');
      const g = c.createLinearGradient(cx - R, 0, cx + R, 0);
      c.lineWidth = .016 * w; c.lineCap = 'round';
      c.strokeStyle = 'rgba(255,150,70,.95)';
      c.beginPath(); c.arc(cx, cy, R * 1.0, a, a + .9); c.stroke();
      c.globalCompositeOperation = 'destination-out';
      c.beginPath(); c.arc(cx, cy, R * .93, 0, Math.PI * 2); c.fill();
      c.globalCompositeOperation = 'source-over';
    },
    sharp(c, w, h, t) {
      c.fillStyle = '#04060b'; c.beginPath(); c.arc(.5 * w, .62 * h, .165 * w, 0, Math.PI * 2); c.fill();
      star(c, w, h, .18, .72, .003, '200,220,255');
    }
  },
  { // D03 — glass sphere resting on a horizon of light, glint drifts along the horizon
    bg: 'linear-gradient(180deg,#07090f 0%,#0b1120 55%,#101a30 72%,#080b14 100%)',
    blur: .012,
    disp: 1,
    soft(c, w, h, t) {
      const y = .72, gx = .5 + .28 * Math.sin(t * Math.PI * 2 / 14);
      curve(c, w, h, [-.05, y, .3, y - .005, .7, y - .005, 1.05, y], .018, 'rgba(150,185,255,.85)');
      glow(c, w, h, gx, y, .14, .02, 'rgba(255,245,235,.95)');
      glow(c, w, h, .5, y - .02, .16, .05, 'rgba(120,160,255,.35)');
    },
    sharp(c, w, h, t) {
      const x = .5 * w, r = .12 * w, y = .72 * h - r;
      const g = c.createRadialGradient(x - r * .3, y - r * .4, r * .05, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.5, 'rgba(120,160,230,.12)');
      g.addColorStop(.88, 'rgba(160,200,255,.2)'); g.addColorStop(1, 'rgba(220,235,255,.65)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      const gx = .5 + .28 * Math.sin(t * Math.PI * 2 / 14);
      const lg = c.createRadialGradient(x + (gx - .5) * r * 1.2, y + r * .75, 0, x + (gx - .5) * r * 1.2, y + r * .75, r * .5);
      lg.addColorStop(0, 'rgba(255,220,180,.5)'); lg.addColorStop(1, 'rgba(255,220,180,0)');
      c.save(); c.beginPath(); c.arc(x, y, r * .97, 0, Math.PI * 2); c.clip();
      c.fillStyle = lg; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
    }
  },
  { // D04 — moon rising very slowly behind a soft haze band
    bg: 'linear-gradient(180deg,#06080d 0%,#0a1020 50%,#0f1830 72%,#07090f 100%)',
    blur: .016,
    disp: .6,
    soft(c, w, h, t) {
      const my = .6 - .05 * Math.sin(t * Math.PI * 2 / 20);
      c.fillStyle = 'rgba(235,240,255,.95)';
      c.beginPath(); c.arc(.5 * w, my * h, .075 * w, 0, Math.PI * 2); c.fill();
      glow(c, w, h, .5, my, .2, .2, 'rgba(120,160,255,.28)');
      curve(c, w, h, [-.1, .7, .3, .69, .7, .71, 1.1, .7], .07, 'rgba(120,150,220,.45)');
      glow(c, w, h, .5, .7, .45, .05, 'rgba(190,210,255,.35)');
    },
    sharp(c, w, h, t) { star(c, w, h, .82, .26, .004, '200,220,255'); star(c, w, h, .7, .42, .003, '255,245,230'); }
  },
  { // D05 — halo ring that slowly breathes
    bg: 'radial-gradient(ellipse 65% 50% at 50% 62%, #121d36 0%, #0a0f1d 55%, #06080e 100%)',
    blur: .012,
    disp: 2,
    soft(c, w, h, t) {
      const r = (.2 + .018 * Math.sin(t * Math.PI * 2 / 10)) * w;
      c.strokeStyle = 'rgba(235,242,255,.95)'; c.lineWidth = .025 * w;
      c.beginPath(); c.arc(.5 * w, .62 * h, r, 0, Math.PI * 2); c.stroke();
      glow(c, w, h, .5, .62, .12, .12, 'rgba(100,140,240,.2)');
    },
    sharp(c, w, h, t) { star(c, w, h, .78, .34, .0035, '210,225,255'); star(c, w, h, .22, .86, .003, '255,245,230'); }
  },
  { // D06 — one wide light ribbon gently undulating across the lower half
    bg: 'linear-gradient(180deg,#0e1118 0%,#10141d 55%,#0b0e15 100%)',
    blur: .016,
    disp: .6,
    soft(c, w, h, t) {
      const a = t * Math.PI * 2 / 14;
      const s1 = Math.sin(a), s2 = Math.sin(a + 2.1);
      curve(c, w, h, [-.1, .74 + .03 * s2, .25, .6 + .09 * s1, .65, .86 - .09 * s1, 1.1, .7 + .03 * s2], .075, 'rgba(150,190,255,.85)');
      glow(c, w, h, .62, .78 - .03 * s1, .3, .12, 'rgba(120,160,255,.12)');
    },
    sharp(c, w, h, t) {
      twinkle(c, w, h, [[.82, .32, .003], [.9, .5, .002]], '220,230,255', t);
    }
  },
  { // D07 — two ribbons drifting toward each other and apart
    bg: 'linear-gradient(180deg,#0c0f16 0%,#111623 60%,#0a0c12 100%)',
    blur: .014,
    disp: 1,
    soft(c, w, h, t) {
      const a = t * Math.PI * 2 / 16;
      const d = .09 + .08 * Math.sin(a);
      curve(c, w, h, [-.1, .62 - d, .35, .5 - d, .7, .74 - d, 1.1, .6 - d], .05, 'rgba(160,200,255,.8)');
      curve(c, w, h, [-.1, .62 + d, .35, .74 + d, .7, .5 + d, 1.1, .64 + d], .05, 'rgba(255,200,170,.55)');
    },
    sharp(c, w, h, t) {
      twinkle(c, w, h, [[.85, .22, .003]], '255,245,235', t);
    }
  },
  { // D08 — S-curve of blue light with a rainbow rim
    bg: 'linear-gradient(160deg,#0d1018 0%,#0f1422 55%,#090b11 100%)',
    blur: .012,
    disp: 2,
    soft(c, w, h, t) {
      const a = t * Math.PI * 2 / 18;
      const k = Math.sin(a) * .04;
      curve(c, w, h, [.3 + k, .3, .95, .38 - k, .05, .72 + k, .72 - k, .98], .06, 'rgba(110,160,255,.9)');
    },
    sharp(c, w, h, t) {
      twinkle(c, w, h, [[.88, .15, .0025], [.1, .88, .002]], '210,225,255', t);
    }
  },
  { // D09 — single wave crest with a glint sliding along it
    bg: 'linear-gradient(180deg,#0b0e14 0%,#0e1320 60%,#080a10 100%)',
    blur: .01,
    disp: 1.2,
    soft(c, w, h, t) {
      const P = [-.1, .85, .25, .5, .6, .45, 1.1, .8];
      curve(c, w, h, P, .045, 'rgba(140,185,255,.8)');
      const u = (t / 12) % 1, [x, y] = bez(P, u);
      const f = Math.sin(Math.PI * u);
      glow(c, w, h, x, y, .09, .09, `rgba(235,245,255,${.8 * f})`);
    },
    sharp(c, w, h, t) {
      const P = [-.1, .85, .25, .5, .6, .45, 1.1, .8];
      const u = (t / 12) % 1, [x, y] = bez(P, u);
      const f = Math.sin(Math.PI * u);
      if (f > .05) star(c, w, h, x, y, .004 * f, '255,255,255');
    }
  },
  { // D10 — soft vertical aurora curtain that sways
    bg: 'linear-gradient(180deg,#080b12 0%,#0d1320 55%,#090c14 100%)',
    blur: .028,
    disp: .8,
    soft(c, w, h, t) {
      const a = t * Math.PI * 2 / 12;
      const s = Math.sin(a) * .08, s2 = Math.sin(a + 1.6) * .06;
      curve(c, w, h, [.66 + s2, -.05, .55 + s, .35, .78 - s, .65, .64 + s2, 1.05], .09, 'rgba(120,200,230,.55)');
      glow(c, w, h, .68 + s * .5, .8, .3, .15, 'rgba(110,150,255,.18)');
    },
    sharp(c, w, h, t) {
      twinkle(c, w, h, [[.9, .12, .0025], [.4, .9, .002], [.12, .62, .002]], '220,235,255', t);
    }
  },
  { // D11 — planet limb: huge dark circle, only its glowing edge, light sweeping slowly along it
    bg: 'radial-gradient(120% 80% at 70% 100%, #12203a 0%, #0b1220 45%, #07090f 100%)',
    blur: .016,
    disp: 1.4,
    soft(c, w, h, t) {
      const p = .55 + .28 * Math.sin(t * 2 * Math.PI / 16);
      const cx = .62 * w, cy = 1.9 * w + .05 * h, R = 1.5 * w;
      const g = c.createLinearGradient(0, 0, w, 0);
      const a = (d) => Math.max(0, 1 - Math.abs(d) / .5);
      for (let i = 0; i <= 10; i++) {
        const x = i / 10, k = a(x - p);
        g.addColorStop(x, `rgba(${170 + 60 * k | 0},${200 + 40 * k | 0},255,${.18 + .82 * k * k})`);
      }
      c.strokeStyle = g; c.lineWidth = .035 * w; c.lineCap = 'round';
      c.beginPath(); c.arc(cx, cy - 0, R, 0, Math.PI * 2); c.stroke();
    },
    sharp(c, w, h, t) { dots(c, w, h, 120, 0, .6, .12, COOL); }
  },
  { // D12 — sunrise line: thin horizon, small white sun easing up
    bg: 'linear-gradient(180deg,#07090f 0%,#0c1424 55%,#17202f 72%,#0a0d14 72.2%,#06070b 100%)',
    blur: .012,
    disp: 1,
    soft(c, w, h, t) {
      const e = .5 - .5 * Math.cos(t * 2 * Math.PI / 18);
      const hy = .72 * h, r = .05 * w, sy = hy + r * .6 - e * .16 * h;
      c.save(); c.beginPath(); c.rect(0, 0, w, hy); c.clip();
      c.fillStyle = 'rgba(255,245,235,1)'; c.beginPath(); c.arc(.5 * w, sy, r, 0, Math.PI * 2); c.fill();
      c.restore();
      curve(c, w, h, [.08, .72, .5, .72, .92, .72], .012, `rgba(190,215,255,${.55 + .3 * e})`);
      glow(c, w, h, .5, .72, .3, .05, `rgba(255,170,110,${.12 + .2 * (1 - e)})`);
    },
    sharp(c, w, h, t) { dots(c, w, h, 150, 0, .6, .12, COOL); }
  },
  { // D13 — one bright arc rising from the lower-left corner, gently lifting and brightening
    bg: 'radial-gradient(90% 90% at 0% 100%, #101b33 0%, #0a101d 50%, #06080d 100%)',
    blur: .014,
    disp: 1.8,
    soft(c, w, h, t) {
      const s = .5 + .5 * Math.sin(t * 2 * Math.PI / 14);
      const d = .05 * s;
      curve(c, w, h, [-.05, 1.05 - d, .3, .95 - d, .7, .72 - d, 1.08, .42 - d], .045, `rgba(215,230,255,${.7 + .3 * s})`);
    },
    sharp(c, w, h, t) { twinkle(c, w, h, [[.82, .24, .004], [.9, .62, .003]], '230,240,255', t); }
  },
  { // D14 — thin crescent with an orange rim whose brightness slowly shifts
    bg: 'radial-gradient(70% 70% at 55% 62%, #101827 0%, #090d16 60%, #05070b 100%)',
    blur: .012,
    disp: 1.2,
    soft(c, w, h, t) {
      const k = .5 + .5 * Math.sin(t * 2 * Math.PI / 12);
      const cx = .55 * w, cy = .62 * h, R = .26 * w;
      c.fillStyle = `rgba(${255},${190 + 40 * k | 0},${150 + 60 * k | 0},${.55 + .45 * k})`;
      c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = '#000';
      c.beginPath(); c.arc(cx + .06 * w, cy - .02 * w, R * .97, 0, Math.PI * 2); c.fill();
      c.globalCompositeOperation = 'source-over';
    },
    sharp(c, w, h, t) { dots(c, w, h, 100, 0, 1, .1, COOL); }
  },
  { // D15 — flat horizon glow that breathes, with a faint reflection below
    bg: 'linear-gradient(180deg,#06080e 0%,#0b1220 60%,#101a2c 68%,#0a0f19 68.2%,#080b12 100%)',
    blur: .02,
    disp: .6,
    soft(c, w, h, t) {
      const b = .5 + .5 * Math.sin(t * 2 * Math.PI / 10);
      const hy = .68;
      glow(c, w, h, .5, hy, .55, .07 + .02 * b, `rgba(150,190,255,${.35 + .35 * b})`);
      curve(c, w, h, [.05, hy, .5, hy, .95, hy], .01, `rgba(225,238,255,${.6 + .35 * b})`);
      glow(c, w, h, .5, hy + .09, .4, .05, `rgba(120,160,230,${.08 + .1 * b})`);
    },
    sharp(c, w, h, t) { dots(c, w, h, 120, 0, .55, .1, COOL); }
  },
  { // D16 — hourglass of two soft light cones meeting at a slowly pulsing pinch
    bg: 'radial-gradient(70% 50% at 55% 62%,#16213a 0%,#0e1424 55%,#090c15 100%)',
    blur: .016,
    disp: .5,
    soft(c, w, h, t) {
      const k = .5 + .5 * Math.sin(t * Math.PI * 2 / 10);
      const px = .56, py = .62;
      const taper = (x0, y0, x1, y1, w0, w1, a0, a1) => {
        const n = 26;
        for (let i = 0; i < n; i++) {
          const s = i / n, s2 = (i + 1) / n;
          const wd = w0 + (w1 - w0) * s, a = a0 + (a1 - a0) * s;
          curve(c, w, h, [x0 + (x1 - x0) * s, y0 + (y1 - y0) * s, x0 + (x1 - x0) * s2, y0 + (y1 - y0) * s2, x0 + (x1 - x0) * s2, y0 + (y1 - y0) * s2], wd, `rgba(150,190,255,${a})`);
        }
      };
      taper(px, .34, px, py, .13, .02, .03, .32 + .08 * k);
      taper(px, .93, px, py, .17, .02, .03, .36 + .08 * k);
      glow(c, w, h, px, py, .05 + .03 * k, (.05 + .03 * k) * w / h, `rgba(235,244,255,${.55 + .35 * k})`);
    },
    sharp(c, w, h, t) {
      twinkle(c, w, h, [[.84, .5, .004], [.2, .8, .003]], '230,240,255', t);
    }
  },
  { // D17 — two beams crossing in an X that slowly scissor
    bg: 'linear-gradient(200deg,#0b0f1a 0%,#10172a 45%,#0a0d17 100%)',
    blur: .012,
    disp: 1.2,
    soft(c, w, h, t) {
      const a = .05 * Math.sin(t * Math.PI * 2 / 14);
      const cx = .58, cy = .64;
      const beam = (ang, col) => {
        const L = .55, dx = Math.cos(ang) * L, dy = Math.sin(ang) * L * w / h;
        curve(c, w, h, [cx - dx, cy - dy, cx, cy, cx + dx, cy + dy], .035, col);
      };
      beam(-Math.PI / 5 + a, 'rgba(160,200,255,.55)');
      beam(Math.PI / 5 - a, 'rgba(255,200,170,.4)');
      glow(c, w, h, cx, cy, .07, .07 * w / h, 'rgba(235,242,255,.6)');
    },
    sharp(c, w, h, t) {
      twinkle(c, w, h, [[.86, .3, .004]], '255,240,230', t);
    }
  },
  { // D18 — single diagonal shaft with a glint travelling up it
    bg: 'linear-gradient(160deg,#0a0d16 0%,#0f1526 55%,#080a12 100%)',
    blur: .014,
    disp: .8,
    soft(c, w, h, t) {
      const p = [.22, 1.0, .42, .78, .62, .45, .9, .2];
      curve(c, w, h, p, .06, 'rgba(120,165,255,.3)');
      curve(c, w, h, p, .025, 'rgba(190,220,255,.5)');
      const u = (t / 12) % 1;
      const env = Math.sin(u * Math.PI);
      const g = bez(p, .08 + u * .84);
      glow(c, w, h, g[0], g[1], .06, .06 * w / h, `rgba(240,248,255,${.85 * env})`);
    },
    sharp(c, w, h, t) {
      const u = (t / 12) % 1, g = bez([.22, 1.0, .42, .78, .62, .45, .9, .2], .08 + u * .84);
      star(c, w, h, g[0], g[1], .004 * Math.sin(u * Math.PI), '240,248,255');
    }
  },
  { // D19 — prism: white beam splits into a soft rainbow fan
    bg: 'linear-gradient(180deg,#0a0c14 0%,#0e1220 60%,#090b12 100%)',
    blur: .01,
    disp: 2,
    soft(c, w, h, t) {
      const sw = .03 * Math.sin(t * Math.PI * 2 / 16);
      const px = .5, py = .6;
      curve(c, w, h, [.0, .74, .25, .68, px, py], .028, 'rgba(235,242,255,.8)');
      const cols = ['255,120,110', '255,200,120', '150,255,190', '130,190,255', '190,150,255'];
      cols.forEach((col, i) => {
        const y1 = .42 + i * .1 + sw * (i - 2) * 1.5;
        curve(c, w, h, [px, py, .75, py - .02 + (y1 - py) * .4, 1.05, y1], .02, `rgba(${col},.5)`);
      });
      glow(c, w, h, px, py, .05, .05 * w / h, 'rgba(240,246,255,.7)');
    },
    sharp(c, w, h, t) {
      star(c, w, h, .5, .6, .004 + .001 * Math.sin(t * .6), '255,255,255');
    }
  },
  { // D20 — vertical pillar of light with a slow shimmer
    bg: 'radial-gradient(60% 70% at 62% 60%,#15203a 0%,#0c1222 60%,#080a12 100%)',
    blur: .018,
    disp: 1,
    soft(c, w, h, t) {
      const s = Math.sin(t * Math.PI * 2 / 9);
      const x = .62 + .004 * Math.sin(t * Math.PI * 2 / 18);
      curve(c, w, h, [x, .22, x, .5, x, 1.0], .07 + .01 * s, `rgba(120,165,255,${.2 + .05 * s})`);
      curve(c, w, h, [x, .3, x, .55, x, 1.0], .03 + .006 * s, `rgba(215,232,255,${.55 + .15 * s})`);
      glow(c, w, h, x, .86, .14, .05 * w / h, `rgba(255,205,170,${.25 + .08 * s})`);
    },
    sharp(c, w, h, t) {
      twinkle(c, w, h, [[.3, .75, .003], [.88, .4, .004]], '230,240,255', t);
    }
  },
  { // D21 — a single comet glides along a long gentle curve, fading tail, 8 s loop
    bg: 'radial-gradient(90% 70% at 60% 75%, #0f1c33 0%, #0a0f1d 55%, #07090f 100%)',
    blur: .012,
    disp: 1,
    soft(c, w, h, t) {
      const P = [.04, .9, .3, .5, .62, .98, .98, .5];
      const u = (t / 8) % 1;
      const env = Math.pow(Math.sin(Math.PI * u), .7);
      const N = 16;
      for (let i = 0; i < N; i++) {
        const a = Math.max(0, u - .2 * (i + 1) / N), b = Math.max(0, u - .2 * i / N);
        const [x0, y0] = bez(P, a), [x1, y1] = bez(P, b);
        const k = 1 - i / N;
        c.strokeStyle = `rgba(190,215,255,${.75 * k * k * env})`;
        c.lineWidth = (.004 + .016 * k) * w; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x0 * w, y0 * h); c.lineTo(x1 * w, y1 * h); c.stroke();
      }
      const [hx, hy] = bez(P, u);
      glow(c, w, h, hx, hy, .03, .03, `rgba(255,255,255,${env})`);
    },
    sharp(c, w, h, t) {
      const P = [.04, .9, .3, .5, .62, .98, .98, .5];
      const u = (t / 8) % 1, env = Math.pow(Math.sin(Math.PI * u), .7);
      const [hx, hy] = bez(P, u);
      c.fillStyle = `rgba(255,255,255,${env})`;
      c.beginPath(); c.arc(hx * w, hy * h, .004 * w, 0, 7); c.fill();
    }
  },
  { // D22 — one bright star with a soft halo that slowly breathes
    bg: 'radial-gradient(70% 60% at 62% 66%, #101d38 0%, #0a1020 55%, #06080e 100%)',
    blur: .014,
    disp: 0,
    soft(c, w, h, t) {
      const k = .5 + .5 * Math.sin(t * Math.PI * 2 / 10);
      glow(c, w, h, .62, .66, .1 + .05 * k, .1 + .05 * k, `rgba(140,180,255,${.45 + .3 * k})`);
      glow(c, w, h, .62, .66, .035, .035, `rgba(255,255,255,${.7 + .3 * k})`);
    },
    sharp(c, w, h, t) {
      const k = .5 + .5 * Math.sin(t * Math.PI * 2 / 10);
      star(c, w, h, .62, .66, .018 + .008 * k, '235,242,255');
    }
  },
  { // D23 — soft nebula: two overlapping blue and violet glows slowly drifting
    bg: 'linear-gradient(180deg,#07090f 0%,#0a0d1a 50%,#0b0b18 100%)',
    blur: .03,
    disp: .6,
    soft(c, w, h, t) {
      const a = t * Math.PI * 2 / 16;
      glow(c, w, h, .5 + .1 * Math.sin(a), .66 + .05 * Math.cos(a), .3, .22, 'rgba(70,120,255,.5)');
      glow(c, w, h, .64 - .1 * Math.sin(a), .72 - .05 * Math.cos(a), .27, .2, 'rgba(150,90,255,.45)');
    },
    sharp(c, w, h, t) {}
  },
  { // D24 — a streak of light eases down, fades, then repeats
    bg: 'linear-gradient(180deg,#07090f 0%,#0b1426 65%,#101a30 100%)',
    blur: .01,
    disp: 1.2,
    soft(c, w, h, t) {
      const u = (t / 9) % 1;
      const e = u * u * (3 - 2 * u);
      const env = Math.sin(Math.PI * Math.min(1, u * 1.1)) ;
      const pos = s => [.78 - .12 * s, .1 + .8 * s];
      const N = 14;
      for (let i = 0; i < N; i++) {
        const k = 1 - i / N;
        const [x0, y0] = pos(Math.max(0, e - .22 * (i + 1) / N)), [x1, y1] = pos(Math.max(0, e - .22 * i / N));
        c.strokeStyle = `rgba(200,225,255,${.8 * k * k * env})`;
        c.lineWidth = (.003 + .012 * k) * w; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x0 * w, y0 * h); c.lineTo(x1 * w, y1 * h); c.stroke();
      }
    },
    sharp(c, w, h, t) {}
  },
  { // D25 — small constellation joined by a faint path that brightens point by point
    bg: 'radial-gradient(80% 60% at 60% 68%, #0e1930 0%, #090e1c 60%, #06080e 100%)',
    blur: .008,
    disp: .6,
    soft(c, w, h, t) {
      const pts = [[.3, .78], [.46, .6], [.6, .7], [.74, .52], [.86, .64]];
      const T = (t % 14) / 14;
      const fade = T > .88 ? 1 - (T - .88) / .12 : 1;
      const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
      for (let i = 0; i < 4; i++) {
        const l = sm((T - .08 - i * .17) / .15) * fade;
        c.strokeStyle = `rgba(160,195,255,${.55 * l + .06})`;
        c.lineWidth = .004 * w; c.lineCap = 'round';
        c.beginPath(); c.moveTo(pts[i][0] * w, pts[i][1] * h); c.lineTo(pts[i + 1][0] * w, pts[i + 1][1] * h); c.stroke();
      }
    },
    sharp(c, w, h, t) {
      const pts = [[.3, .78], [.46, .6], [.6, .7], [.74, .52], [.86, .64]];
      const T = (t % 14) / 14;
      const fade = T > .88 ? 1 - (T - .88) / .12 : 1;
      const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
      pts.forEach(([x, y], i) => {
        const l = sm((T - .02 - i * .17) / .1) * fade;
        star(c, w, h, x, y, .004 + .008 * (.25 + .75 * l), '225,235,255');
      });
    }
  },
];

// ---------- shared film-grain tile ----------
const tile = document.createElement('canvas'); tile.width = tile.height = 256;
{ const t = tile.getContext('2d'), img = t.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i+1] = img.data[i+2] = v; img.data[i+3] = 255; }
  t.putImageData(img, 0, 0); }
const GRAIN = `url(${tile.toDataURL()})`;

// ---------- grain flicker (off for people who ask for reduced motion) ----------
{
  const st = document.createElement('style');
  st.textContent = `
    @keyframes cooked-grain {
      0% { background-position: 0 0; } 33% { background-position: -41px 23px; } 66% { background-position: 37px -29px; } 100% { background-position: 0 0; }
    }
    @media (prefers-reduced-motion: reduce) { .cooked-grain { animation: none !important; } }
  `;
  document.head.appendChild(st);
}
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- light renderer ----------
// soft() is drawn small onto a scene canvas, sent to the GPU, and turned into light:
// a core plus five halos that each double in width (read from the texture's mip chain),
// colours split slightly along edges (the rainbow rims), and film-style roll-off so
// overlaps burn toward white. Where there is no light the output is black, and it is
// screen-blended over the CSS background, so light adds on top of the dark field.
const SCENE_SCALE = .5;
const LIGHT = (() => {
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const vs = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;
  const fs = `#version 300 es
precision highp float;
uniform sampler2D T; uniform vec2 R; uniform float B, M, D, G; uniform float W[6];
in vec2 uv; out vec4 o;
float lum(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
vec3 at(vec2 q, float l) { return textureLod(T, q, l).rgb; }
// four rotated taps per level hide the blockiness of the small mip levels
vec3 soft4(vec2 q, float l, vec2 px) {
  vec2 d = px * exp2(l) * .5;
  return .25 * (at(q + vec2(d.x, d.y * .4), l) + at(q - vec2(d.x, d.y * .4), l)
              + at(q + vec2(-d.x * .4, d.y), l) + at(q - vec2(-d.x * .4, d.y), l));
}
void main() {
  vec2 px = 1. / R;
  // which way is "outward" (toward darker) at this pixel, from a soft luminance gradient
  float gl = min(B + 2., M);
  vec2 e = px * exp2(gl);
  vec2 g = vec2(lum(at(uv + vec2(e.x, 0.), gl)) - lum(at(uv - vec2(e.x, 0.), gl)),
                lum(at(uv + vec2(0., e.y), gl)) - lum(at(uv - vec2(0., e.y), gl)));
  float gn = length(g);
  vec2 outward = gn > 1e-4 ? -g / gn : vec2(0.);
  vec3 c = vec3(0.);
  for (int i = 0; i < 6; i++) {
    float l = min(B + float(i), M);
    vec2 off = outward * px * exp2(l) * D * .35 * float(i);
    if (i < 2) {
      c.r += W[i] * at(uv + off, l).r;
      c.g += W[i] * at(uv, l).g;
      c.b += W[i] * at(uv - off, l).b;
    } else {
      c.r += W[i] * soft4(uv + off, l, px).r;
      c.g += W[i] * soft4(uv, l, px).g;
      c.b += W[i] * soft4(uv - off, l, px).b;
    }
  }
  c = 1. - exp(-c * G);
  o = vec4(c, 1.);
}`;
  const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const U = n => gl.getUniformLocation(prog, n);
  const uR = U('R'), uB = U('B'), uM = U('M'), uD = U('D'), uG = U('G'), uW = U('W');
  // how much each halo adds: wider halos are dimmer per pixel, so they get similar weight
  // to keep a long, soft falloff instead of a thin line with a faint fuzz
  const HALO = [1, .8, .85, .9, .9, .85];
  return {
    // scene: canvas with soft() drawn on it; returns the shared GL canvas holding the light
    render(scene, outW, outH, blurPx, disp, gain) {
      if (cv.width !== outW || cv.height !== outH) { cv.width = outW; cv.height = outH; }
      gl.viewport(0, 0, outW, outH);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform2f(uR, scene.width, scene.height);
      gl.uniform1f(uB, Math.log2(Math.max(1, blurPx)));
      gl.uniform1f(uM, Math.floor(Math.log2(Math.max(scene.width, scene.height))));
      gl.uniform1f(uD, disp);
      gl.uniform1f(uG, gain);
      gl.uniform1fv(uW, window.COOKED_HALO || HALO);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return cv;
    }
  };
})();

// ---------- one animation loop for every mounted gradient ----------
// Only gradients that are on screen get redrawn: every frame when one or two are
// showing (the slides), every other frame when a whole grid of them is visible.
const MOUNTS = new Set();
const seen = new IntersectionObserver(es => es.forEach(e => { e.target._cookedVisible = e.isIntersecting; }));
let frame = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const vis = [...MOUNTS].filter(m => m.el._cookedVisible);
  if (vis.length > 2 && (frame++ & 1)) return;
  const t = now / 1000;
  for (const m of vis) m.draw(t);
}
if (!REDUCED) requestAnimationFrame(loop);

// ---------- paint one gradient into an element ----------
// el gets the base gradient, a light layer (soft shapes turned into glow), a crisp
// sparkle layer and grain. Returns a render() to call again after resizing.
function mountGradient(el, def, seedBase) {
  el.style.background = def.bg;
  const scene = document.createElement('canvas');           // offscreen: soft() draws here
  const light = document.createElement('canvas'), sharp = document.createElement('canvas'), grain = document.createElement('div');
  for (const cv of [light, sharp]) Object.assign(cv.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none' });
  light.style.mixBlendMode = 'screen';
  grain.className = 'cooked-grain';
  Object.assign(grain.style, { position: 'absolute', inset: '0', pointerEvents: 'none', mixBlendMode: 'soft-light', opacity: '.5', backgroundImage: GRAIN, backgroundSize: '128px 128px', animation: 'cooked-grain .9s steps(3) infinite' });
  el.prepend(light, sharp, grain);

  let w = 0, h = 0, dpr = 1;
  const sc = scene.getContext('2d'), lc = light.getContext('2d'), kc = sharp.getContext('2d');
  function draw(t) {
    sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(0, 0, scene.width, scene.height);
    sc.setTransform(SCENE_SCALE, 0, 0, SCENE_SCALE, 0, 0);
    seed = seedBase; def.soft(sc, w, h, t);
    lc.setTransform(1, 0, 0, 1, 0, 0);
    if (LIGHT) {
      const out = LIGHT.render(scene, light.width, light.height, def.blur * w * SCENE_SCALE, def.disp ?? 1, def.gain ?? 1.15);
      lc.drawImage(out, 0, 0);
    } else {
      lc.clearRect(0, 0, light.width, light.height);
      lc.drawImage(scene, 0, 0, light.width, light.height);
    }
    kc.setTransform(1, 0, 0, 1, 0, 0); kc.clearRect(0, 0, sharp.width, sharp.height);
    kc.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed = seedBase; def.sharp(kc, w, h, t);
  }
  const m = { el, draw };
  el._cookedVisible = true;
  seen.observe(el);
  MOUNTS.add(m);

  return function render() {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = el.clientWidth; h = el.clientHeight;
    scene.width = Math.max(1, Math.round(w * SCENE_SCALE)); scene.height = Math.max(1, Math.round(h * SCENE_SCALE));
    light.width = Math.max(1, w); light.height = Math.max(1, h);      // soft light needs no retina pixels
    light.style.filter = LIGHT ? '' : `blur(${def.blur * w}px)`;     // fallback without WebGL2
    sharp.width = w * dpr; sharp.height = h * dpr;
    draw(performance.now() / 1000);
  };
}
