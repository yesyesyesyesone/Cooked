// Previous 30 looks (originals + unseenai recreations), kept for reference.
// Not loaded by the app. To use again, paste into CARDS in gradients.js.
const CARDS_V1 = [
  { // O2 — blue-white swirl that sways, with a glint running along it
    bg: 'linear-gradient(180deg,#131417 0%,#15171c 50%,#121316 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const k = Math.sin(t * .45), k2 = Math.sin(t * .33 + 1);
      const top = [-.15, .1, .75 + .04 * k, .18, .95 + .03 * k2, .48, .25, .52 + .02 * k];
      const low = [.25, .54 + .02 * k, .55, .57, .95 + .03 * k, .64, 1.15, .95];
      glow(c, w, h, .15, .15, .5, .15, 'rgba(120,150,220,.35)');
      curve(c, w, h, top, .24, 'rgba(150,180,240,.65)');
      curve(c, w, h, [top[0] + .05, top[1] + .02, top[2] - .05, top[3] + .02, top[4] - .07, top[5] - .01, top[6] + .03, top[7] - .02], .07, 'rgba(235,242,255,.9)');
      curve(c, w, h, low, .26, 'rgba(70,110,215,.7)');
      curve(c, w, h, [low[0] + .05, low[1] + .01, low[2] + .05, low[3] + .01, low[4] - .03, low[5] + .02, low[6] - .05, low[7] - .05], .05, 'rgba(225,235,255,.8)');
      curve(c, w, h, [.6, .32, .78 + .03 * k2, .4, .7, .5, .45, .52], .025, 'rgba(255,150,70,.85)');
      curve(c, w, h, [.42, .55, .6, .6, .8 + .03 * k, .62, .95, .7], .022, 'rgba(120,220,140,.6)');
      const [gx, gy] = bez(top, (t / 6) % 1);
      glow(c, w, h, gx, gy, .07, .035, 'rgba(245,248,255,.9)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 900, 0, 1, .35, COOL);
      twinkle(c, w, h, [[.7, .22, .007], [.85, .35, .006], [.15, .75, .006]], '220,230,255', t);
    }
  },
  { // O3 — glass sphere bobbing over a blue glow, its highlight turning
    bg: 'linear-gradient(180deg,#1c1d1a 0%,#1b1c1c 30%,#26345a 44%,#3c64d0 56%,#6f8fe0 66%,#3a58b0 80%,#3a2e24 94%,#2a221c 100%)',
    blur: .03,
    soft(c, w, h, t) {
      glow(c, w, h, .5, .5, .9, .05 + .01 * Math.sin(t * .8), 'rgba(120,150,240,.6)');
      glow(c, w, h, .45 + .03 * Math.sin(t * .3), .62, .6, .12, 'rgba(170,190,250,.55)');
      curve(c, w, h, [-.1, .5, .5, .5 + .005 * Math.sin(t * 1.3), 1.1, .5], .012, `rgba(255,170,110,${.6 + .25 * Math.sin(t * 1.7)})`);
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 900, 0, 1, .25, COOL);
      const X = .5 * w, Y = (.47 + .015 * Math.sin(t * .6)) * h, R = .16 * w;
      c.save(); c.beginPath(); c.arc(X, Y, R, 0, Math.PI * 2); c.clip();
      const g = c.createLinearGradient(X, Y - R, X, Y + R);
      g.addColorStop(0, '#d8e2ff'); g.addColorStop(.35, '#2a3c80'); g.addColorStop(.55, '#0e1430'); g.addColorStop(.8, '#3a5ad0'); g.addColorStop(1, '#ff9a50');
      c.fillStyle = g; c.fillRect(X - R, Y - R, R * 2, R * 2);
      const a = -2.3 + .35 * Math.sin(t * .5);
      const hx = X + Math.cos(a) * R * .55, hy = Y + Math.sin(a) * R * .55;
      const hl = c.createRadialGradient(hx, hy, 0, hx, hy, R * .55);
      hl.addColorStop(0, 'rgba(255,255,255,.95)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = hl; c.fillRect(X - R, Y - R, R * 2, R * 2);
      c.restore();
      c.strokeStyle = 'rgba(220,230,255,.7)'; c.lineWidth = Math.max(1, .006 * w);
      c.beginPath(); c.arc(X, Y, R, 0, Math.PI * 2); c.stroke();
    }
  },
  { // O4 — orange arc lifting out of the dark, a blue glint travelling along it
    bg: 'linear-gradient(180deg,#141414 0%,#151413 60%,#121110 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const lift = .025 * Math.sin(t * .45);
      const p = [-.05, .98, .2, .45 + lift, 1.15, .26 - lift];
      const pc = [p[0], p[1], p[2], p[3], p[2], p[3], p[4], p[5]];
      curve(c, w, h, p, .3, 'rgba(190,75,30,.4)');
      curve(c, w, h, p, .1, 'rgba(240,120,50,.85)');
      curve(c, w, h, [.05, .85, .25, .46 + lift, 1.1, .27 - lift], .025, 'rgba(255,190,140,.8)');
      const [gx, gy] = bez(pc, .15 + ((t / 8) % 1) * .8);
      glow(c, w, h, gx, gy, .1, .035, 'rgba(110,160,250,.95)');
    },
    sharp(c, w, h) { dots(c, w, h, 900, 0, 1, .25, ['255,200,160', '255,255,255']); }
  },
  { // O5 — blue planet; the moon bobs above it and its reflection follows
    bg: 'linear-gradient(180deg,#0e1220 0%,#121a30 30%,#1c2c58 42%,#0c1430 100%)',
    blur: .015,
    soft(c, w, h, t) {
      const cx = .5 * w, cy = 2.9 * w, r = 2.0 * w;
      const breathe = 1 + .25 * Math.sin(t * .8);
      for (const [off, a] of [[.12, .15], [.06, .3], [.025, .5]]) {
        c.strokeStyle = `rgba(110,160,245,${a * breathe})`; c.lineWidth = off * 1.4 * w;
        c.beginPath(); c.arc(cx, cy, r + off * w * .6, 0, Math.PI * 2); c.stroke();
      }
      const g = c.createRadialGradient(.3 * w, .95 * w, 0, .3 * w, .95 * w, 1.6 * w);
      g.addColorStop(0, '#5b8cf0'); g.addColorStop(.35, '#2f5cc8'); g.addColorStop(.75, '#142a6a'); g.addColorStop(1, '#0a1228');
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(235,242,255,.95)'; c.lineWidth = .012 * w;
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
      const mx = .52 + .03 * Math.sin(t * .3);
      const s = c.createLinearGradient(0, .46 * h, 0, .64 * h);
      s.addColorStop(0, `rgba(230,240,255,${.6 + .25 * Math.sin(t * .7)})`); s.addColorStop(1, 'rgba(230,240,255,0)');
      c.fillStyle = s; c.fillRect((mx - .03) * w, .46 * h, .06 * w, .18 * h);
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 600, 0, 1, .3, COOL);
      const X = (.52 + .03 * Math.sin(t * .3)) * w, Y = (.415 + .012 * Math.sin(t * .7)) * h, R = .045 * w;
      const g = c.createRadialGradient(X - R * .3, Y - R * .3, 0, X, Y, R);
      g.addColorStop(0, '#ffffff'); g.addColorStop(.8, '#cfe0ff'); g.addColorStop(1, 'rgba(170,200,255,.6)');
      c.fillStyle = g; c.beginPath(); c.arc(X, Y, R, 0, Math.PI * 2); c.fill();
      twinkle(c, w, h, [[.2, .15, .006], [.8, .22, .007], [.65, .08, .005]], '220,232,255', t);
    }
  },
  { // O6 — glowing blue ring slowly turning, peach edge riding around it
    bg: 'linear-gradient(180deg,#141414 0%,#15161a 40%,#161a26 70%,#141414 100%)',
    blur: .055,
    soft(c, w, h, t) {
      const X = .52 * w, Y = (.42 + .012 * Math.sin(t * .5)) * h, R = .3 * w;
      const a = t * .25;
      glow(c, w, h, .5, .7, .7, .14, 'rgba(60,90,190,.45)');
      glow(c, w, h, .52, Y / h, .32, .16, 'rgba(70,110,210,.55)');
      c.strokeStyle = 'rgba(80,130,235,.75)'; c.lineWidth = .2 * w;
      c.beginPath(); c.arc(X, Y, R, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = 'rgba(235,242,255,.9)'; c.lineWidth = .05 * w;
      c.beginPath(); c.arc(X, Y, R + .04 * w, -1.1 + a, .5 + a); c.stroke();
      c.strokeStyle = 'rgba(245,150,95,.85)'; c.lineWidth = .07 * w;
      c.beginPath(); c.arc(X, Y, R, .5 + a, 1.8 + a); c.stroke();
      curve(c, w, h, [.12, .44 + .02 * Math.sin(t * .7), .35, .4, .55, .47], .07, 'rgba(230,238,255,.85)');
      glow(c, w, h, .45, Y / h + .04, .15, .06, 'rgba(20,24,40,.8)');
    },
    sharp(c, w, h) { dots(c, w, h, 800, 0, 1, .25, COOL); }
  },
  { // P1 — glowing loop ring above a dark dome, orange/rainbow edges at both sides, blue haze below
    bg: 'linear-gradient(180deg,#1c3a86 0%,#18306e 30%,#12204a 55%,#0c1430 80%,#1a3472 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const k = Math.sin(t * .5), k2 = Math.sin(t * .37 + 1);
      glow(c, w, h, .5, .1, .9, .25, 'rgba(70,120,230,.5)');
      // loop ring
      const cx = .5 + .02 * k, cy = .4 + .015 * k2;
      c.save(); c.translate(cx * w, cy * h); c.scale(1, .55);
      c.strokeStyle = 'rgba(70,110,230,.5)'; c.lineWidth = .16 * w; c.beginPath(); c.arc(0, 0, .22 * w, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = 'rgba(190,210,255,.85)'; c.lineWidth = .05 * w; c.beginPath(); c.arc(0, 0, .22 * w, 0, Math.PI * 2); c.stroke();
      c.restore();
      glow(c, w, h, cx, cy + .01, .12, .03, 'rgba(255,255,255,.7)');
      // dark dome
      glow(c, w, h, .5, .86, .6, .28, 'rgba(8,12,30,.95)');
      // dome rim
      const rim = [-.05, .8, .2 + .02 * k, .5, .8 - .02 * k, .5, 1.05, .78];
      curve(c, w, h, rim, .14, 'rgba(70,110,230,.45)');
      curve(c, w, h, rim, .05, 'rgba(170,195,255,.8)');
      // orange / rainbow at edges
      glow(c, w, h, .05, .56 + .01 * k, .22, .06, 'rgba(255,150,80,.75)');
      glow(c, w, h, .96, .52 + .01 * k2, .26, .08, 'rgba(255,140,70,.85)');
      glow(c, w, h, .9, .57, .16, .04, 'rgba(255,215,140,.6)');
      glow(c, w, h, .88, .6, .14, .03, 'rgba(255,120,170,.45)');
      glow(c, w, h, .5, 1.02, .8, .2, 'rgba(120,160,250,.55)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 700, 0, 1, .28, COOL);
      twinkle(c, w, h, [[.2, .15, .004], [.8, .12, .004]], '210,225,255', t);
    }
  },
  { // P2 — glowing orb that floats, with a swirl turning inside
    bg: 'linear-gradient(180deg,#0a0d1c 0%,#0b0f22 50%,#090b18 100%)',
    blur: .02,
    soft(c, w, h, t) {
      const X = .5 * w, Y = (.55 + .02 * Math.sin(t * .6)) * h, R = .32 * w;
      glow(c, w, h, .5, Y / h, .55 + .04 * Math.sin(t * .9), .2, 'rgba(60,90,200,.35)');
      const f = c.createRadialGradient(X, Y, R * .2, X, Y, R);
      f.addColorStop(0, '#1a2a6a'); f.addColorStop(.75, '#2c4cb8'); f.addColorStop(1, '#8aa8ff');
      c.fillStyle = f; c.beginPath(); c.arc(X, Y, R, 0, Math.PI * 2); c.fill();
      // swirl: two light lobes and two dark lobes spinning around the centre
      c.save(); c.beginPath(); c.arc(X, Y, R, 0, Math.PI * 2); c.clip();
      const a = t * .35;
      for (const [ang, col, d] of [[0, 'rgba(200,215,255,.85)', .45], [Math.PI, 'rgba(200,215,255,.8)', .45], [Math.PI * .5, 'rgba(8,12,30,.9)', .3], [Math.PI * 1.5, 'rgba(8,12,30,.9)', .3]]) {
        const px = (X + Math.cos(a + ang) * R * d) / w, py = (Y + Math.sin(a + ang) * R * d) / h;
        glow(c, w, h, px, py, ang % Math.PI === 0 ? .2 : .12, .06, col);
      }
      c.restore();
      c.strokeStyle = `rgba(190,210,255,${.7 + .2 * Math.sin(t * 1.1)})`; c.lineWidth = .025 * w;
      c.beginPath(); c.arc(X, Y, R, 0, Math.PI * 2); c.stroke();
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 600, 0, 1, .25, COOL);
      twinkle(c, w, h, [[.18, .3, .008], [.85, .26, .006], [.8, .82, .007]], '200,220,255', t);
    }
  },
  { // P3 — dark arc sweeping from orange upper-left edge down to blue lower-right, sparkle on the arc
    bg: 'linear-gradient(180deg,#14151a 0%,#15171e 45%,#17203c 80%,#1d3374 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const k = Math.sin(t * .45), k2 = Math.sin(t * .33 + 1);
      const p = [-.08, .36 + .015 * k, .35, .46 + .02 * k2, .75 + .02 * k, .52, 1.05, .82 - .02 * k];
      glow(c, w, h, .6, 1.0, .9, .25, 'rgba(60,105,235,.6)');
      glow(c, w, h, .35, .72, .4, .18, 'rgba(8,10,20,.9)');
      curve(c, w, h, p, .22, 'rgba(60,100,230,.4)');
      curve(c, w, h, p, .07, 'rgba(120,160,250,.85)');
      curve(c, w, h, [p[0], p[1] - .01, p[2], p[3] - .02, p[4], p[5] - .02, p[6], p[7] - .03], .018, 'rgba(235,242,255,.9)');
      // orange / rainbow at the upper-left end
      glow(c, w, h, .02, .37 + .01 * k, .2, .045, 'rgba(255,140,60,.9)');
      glow(c, w, h, .1, .4, .12, .03, 'rgba(255,90,140,.55)');
      glow(c, w, h, .0, .34, .1, .03, 'rgba(255,215,120,.6)');
      const [gx, gy] = bez(p, .35 + .1 * Math.sin(t * .3));
      glow(c, w, h, gx, gy, .08, .03, 'rgba(240,246,255,.8)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 700, 0, 1, .3, COOL);
      twinkle(c, w, h, [[.5, .51, .012], [.64, .56, .005], [.2, .2, .004], [.82, .3, .004]], '235,242,255', t);
    }
  },
  { // P4 — a comet travelling along a thin line
    bg: 'linear-gradient(180deg,#07080e 0%,#080a12 50%,#06070c 100%)',
    blur: .006,
    path: [.22, .74, .42, .66, .55, .48, .74, .38],
    soft(c, w, h, t) {
      const p = this.path;
      curve(c, w, h, p, .02, 'rgba(70,110,230,.25)');
      curve(c, w, h, p, .003, 'rgba(200,215,255,.35)');
      // head moves along the path every 5s; the tail fades behind it
      const head = (t / 5) % 1.25;           // pause a moment off the end before looping
      for (let i = 0; i < 40; i++) {
        const u = head - i * .006;
        if (u < 0 || u > 1) continue;
        const [x, y] = bez(p, u);
        const a = (1 - i / 40);
        glow(c, w, h, x, y, .03 * a + .006, (.03 * a + .006) / 2, `rgba(${i < 3 ? '240,245,255' : '130,165,255'},${.9 * a})`);
      }
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 500, 0, 1, .3, COOL);
      twinkle(c, w, h, [[.74, .38, .014], [.6, .44, .006], [.66, .41, .005], [.56, .5, .005], [.3, .22, .005]], '190,215,255', t);
    }
  },
  { // P5 — hourglass X of light: orange-edged blue band top-left to a bright star, widening to rainbow lower-right
    bg: 'linear-gradient(180deg,#15161b 0%,#14161c 50%,#16203e 100%)',
    blur: .035,
    soft(c, w, h, t) {
      const k = Math.sin(t * .45), k2 = Math.sin(t * .35 + 1);
      glow(c, w, h, .05, .15, .6, .28, 'rgba(50,95,225,.6)');
      glow(c, w, h, .95, .88, .6, .26, 'rgba(60,105,235,.6)');
      const a = [-.1, .08, .25, .25 + .02 * k, .38, .42, .5, .5];
      const b = [.5, .5, .62, .58, .75 + .02 * k2, .75, 1.1, .92];
      for (const p of [a, b]) {
        curve(c, w, h, p, .3, 'rgba(60,100,230,.4)');
        curve(c, w, h, p, .12, 'rgba(130,170,250,.7)');
        curve(c, w, h, p, .03, 'rgba(235,242,255,.85)');
      }
      glow(c, w, h, .04, .18 + .015 * k, .16, .08, 'rgba(255,140,60,.9)');
      glow(c, w, h, .1, .1, .12, .05, 'rgba(255,100,150,.5)');
      glow(c, w, h, .98, .72 + .015 * k2, .2, .09, 'rgba(255,190,110,.8)');
      glow(c, w, h, .92, .78, .16, .05, 'rgba(120,230,200,.5)');
      glow(c, w, h, .5, .5, .2, .06, 'rgba(255,255,255,.7)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 700, 0, 1, .3, COOL);
      twinkle(c, w, h, [[.5, .5, .024], [.82, .3, .004], [.2, .72, .004], [.7, .9, .004]], '240,245,255', t);
    }
  },
  { // P6 — blue haze above, ribbon swooshes looping across the lower third with orange left edge and glinting strand
    bg: 'linear-gradient(180deg,#14161c 0%,#16203c 35%,#1b2f6a 60%,#101a3c 80%,#1c3068 100%)',
    blur: .025,
    soft(c, w, h, t) {
      const k = Math.sin(t * .5), k2 = Math.sin(t * .4 + 1);
      glow(c, w, h, .3, .4, .7, .25, 'rgba(50,90,210,.5)');
      glow(c, w, h, .6, .95, .9, .18, 'rgba(150,180,250,.6)');
      glow(c, w, h, .2, .92, .6, .14, 'rgba(130,165,245,.55)');
      glow(c, w, h, .55, .88, .35, .06, 'rgba(8,12,30,.85)');
      const r1 = [-.05, .8, .25, .74 + .01 * k, .55, .72, .72, .8 + .01 * k2];
      const r2 = [.72, .8 + .01 * k2, .85, .86, .6, .9, .45 + .02 * k, .96];
      const r3 = [-.05, .72, .2, .78, .5 + .02 * k2, .8, .8, .74];
      for (const [p, wd] of [[r1, .1], [r2, .07], [r3, .06]]) {
        curve(c, w, h, p, wd * 2.2, 'rgba(60,100,230,.35)');
        curve(c, w, h, p, wd, 'rgba(130,170,250,.7)');
      }
      curve(c, w, h, r1, .012, 'rgba(240,246,255,.95)');
      curve(c, w, h, r2, .01, 'rgba(240,246,255,.85)');
      glow(c, w, h, .02, .84 + .01 * k, .18, .045, 'rgba(255,140,70,.85)');
      glow(c, w, h, .06, .88, .12, .03, 'rgba(255,215,130,.55)');
      glow(c, w, h, .3, .79, .12, .025, 'rgba(255,120,170,.4)');
      const [gx, gy] = bez(r1, (t / 8) % 1);
      glow(c, w, h, gx, gy, .08, .02, 'rgba(245,248,255,.9)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 700, 0, 1, .3, COOL);
      twinkle(c, w, h, [[.62, .2, .004], [.5, .45, .004], [.25, .1, .003]], '225,235,255', t);
    }
  },
  { // P7 — dark sphere with a sweeping crescent rim from upper-left over to a rainbow/orange edge at right, bright glint
    bg: 'linear-gradient(180deg,#14161b 0%,#12151c 50%,#141c38 80%,#1b2f6a 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const k = Math.sin(t * .45), k2 = Math.sin(t * .33 + 1);
      const p = [-.05, .32 + .01 * k, .3, .38, .72 + .02 * k2, .38, .88, .78 - .02 * k];
      glow(c, w, h, .8, .98, .6, .22, 'rgba(70,115,235,.6)');
      glow(c, w, h, .35, .6, .38, .2, 'rgba(6,8,18,.95)');
      curve(c, w, h, p, .26, 'rgba(60,100,230,.4)');
      curve(c, w, h, p, .08, 'rgba(120,165,250,.85)');
      curve(c, w, h, [p[0], p[1] - .01, p[2], p[3] - .02, p[4] - .01, p[5] - .02, p[6] - .02, p[7] - .02], .018, 'rgba(235,242,255,.95)');
      glow(c, w, h, .75, .55 + .01 * k, .14, .07, 'rgba(255,170,90,.75)');
      glow(c, w, h, .78, .5, .1, .04, 'rgba(255,215,140,.55)');
      glow(c, w, h, .82, .62, .1, .04, 'rgba(255,110,160,.45)');
      glow(c, w, h, .84, .7, .08, .04, 'rgba(110,220,230,.4)');
      glow(c, w, h, .02, .33, .15, .06, 'rgba(200,220,255,.6)');
      const [gx, gy] = bez(p, .45 + .1 * Math.sin(t * .3));
      glow(c, w, h, gx, gy, .08, .03, 'rgba(240,246,255,.85)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 700, 0, 1, .3, COOL);
      twinkle(c, w, h, [[.46, .5, .01], [.28, .45, .004], [.56, .45, .004], [.62, .62, .004]], '235,242,255', t);
    }
  },
  { // P8 — blue arc that slowly rises and falls, with a glint gliding along it
    bg: 'linear-gradient(180deg,#121318 0%,#13151c 45%,#141826 75%,#16203c 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const lift = .03 * Math.sin(t * .5);
      const p = [.02, .82 + lift, .2, .42 + lift, 1.15, .4 - lift];
      const pc = [p[0], p[1], p[2], p[3], p[2], p[3], p[4], p[5]];   // quadratic as cubic for bez()
      glow(c, w, h, .2, .85, .6, .2, 'rgba(60,100,220,.45)');
      curve(c, w, h, p, .26, 'rgba(60,100,230,.4)');
      curve(c, w, h, p, .08, 'rgba(110,150,250,.85)');
      curve(c, w, h, [p[0] + .04, p[1] - .04, p[2] + .04, p[3] + .01, p[4] - .05, p[5] + .01], .02, 'rgba(235,242,255,.95)');
      const [gx, gy] = bez(pc, (t / 7) % 1);
      glow(c, w, h, gx, gy, .09, .04, 'rgba(240,246,255,.9)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 600, 0, 1, .25, COOL);
      twinkle(c, w, h, [[.7, .2, .007], [.25, .3, .005]], '210,225,255', t);
    }
  },
  { // P9 — blue sky with scattered stars, pale haze band, peach glow and rainbow edge at the bottom
    bg: 'linear-gradient(180deg,#2c52b8 0%,#3a66d2 35%,#4a78dc 62%,#6d94e6 80%,#c9d8f6 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const k = Math.sin(t * .4), k2 = Math.sin(t * .31 + 1);
      glow(c, w, h, .5, .1, .9, .2, 'rgba(30,60,170,.5)');
      glow(c, w, h, .7 + .04 * k, .6, .7, .08, 'rgba(210,225,255,.5)');
      glow(c, w, h, .4 - .04 * k, .68, .6, .06, 'rgba(235,240,255,.45)');
      glow(c, w, h, .5, .96, .8, .14, 'rgba(225,235,255,.9)');
      glow(c, w, h, .45 + .05 * k2, 1.0, .55, .1, 'rgba(255,150,90,.95)');
      glow(c, w, h, .8, .985 - .01 * k, .35, .05, 'rgba(255,190,140,.85)');
      curve(c, w, h, [-.1, .94, .3, .9 + .01 * k, .6, .92, 1.1, .955], .035, 'rgba(255,215,90,.55)');
      curve(c, w, h, [-.1, .915, .3, .875 + .01 * k, .6, .895, 1.1, .93], .03, 'rgba(120,235,170,.45)');
      curve(c, w, h, [-.1, .895, .3, .855 + .01 * k, .6, .875, 1.1, .91], .03, 'rgba(110,190,255,.5)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 500, 0, 1, .22, COOL);
      twinkle(c, w, h, [[.36, .06, .006], [.78, .04, .004], [.12, .1, .003], [.25, .27, .005], [.82, .24, .004], [.6, .33, .004], [.7, .4, .003], [.35, .48, .004], [.5, .52, .003], [.12, .6, .004], [.62, .61, .005], [.3, .66, .003], [.85, .5, .003], [.2, .45, .003]], '235,242,255', t);
    }
  },
  { // P10 — two bands pinching toward the middle: upper one sweeps down-right from the top-left, lower one sweeps down-right to a rainbow corner
    bg: 'linear-gradient(180deg,#14161c 0%,#161b2c 30%,#10131c 50%,#12172a 75%,#171c34 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const k = Math.sin(t * .45), k2 = Math.sin(t * .36 + 1.5);
      const u = [-.1, .17 + .01 * k, .3, .32, .55, .4 + .01 * k2, 1.1, .5];
      const l = [-.1, .52 + .01 * k2, .3, .56, .6, .58 - .01 * k, 1.1, .82];
      glow(c, w, h, .2, .12, .5, .18, 'rgba(60,100,230,.55)');
      glow(c, w, h, .5, .85, .8, .2, 'rgba(50,90,220,.5)');
      curve(c, w, h, u, .22, 'rgba(60,100,225,.4)');
      curve(c, w, h, u, .08, 'rgba(150,185,250,.8)');
      curve(c, w, h, [-.1, .21, .3, .35, .55, .43, 1.1, .52], .03, 'rgba(255,200,150,.8)');
      curve(c, w, h, [-.1, .235, .3, .37, .55, .45, 1.1, .54], .018, 'rgba(255,225,110,.6)');
      curve(c, w, h, l, .2, 'rgba(60,100,225,.4)');
      curve(c, w, h, l, .07, 'rgba(150,185,250,.8)');
      curve(c, w, h, [.3, .6, .6, .62, .9, .75, 1.1, .86], .035, 'rgba(255,150,90,.85)');
      curve(c, w, h, [.3, .625, .6, .645, .9, .79, 1.1, .9], .03, 'rgba(255,225,110,.65)');
      curve(c, w, h, [.3, .65, .6, .67, .9, .82, 1.1, .93], .03, 'rgba(120,235,170,.55)');
      curve(c, w, h, [.3, .675, .6, .695, .9, .855, 1.1, .96], .03, 'rgba(100,170,255,.6)');
      const [gx, gy] = bez(u, (t / 8) % 1);
      glow(c, w, h, gx, gy, .08, .03, 'rgba(245,248,255,.8)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 500, 0, 1, .25, COOL);
      twinkle(c, w, h, [[.68, .24, .005], [.78, .28, .004], [.92, .41, .006], [.75, .5, .005], [.82, .64, .004]], '255,235,210', t);
    }
  },
  { // P11 — soft blue haze above, a long wavy band rolling across the lower third with an orange tint on the left and a lone star
    bg: 'linear-gradient(180deg,#171a22 0%,#1a2444 25%,#1b2c5c 50%,#10162c 72%,#0c0e18 100%)',
    blur: .035,
    soft(c, w, h, t) {
      const k = Math.sin(t * .45), k2 = Math.sin(t * .33 + 1);
      const p = [-.1, .66 + .015 * k, .25, .7, .55 + .03 * k2, .82, 1.1, .78 - .015 * k];
      glow(c, w, h, .5, .3, .9, .22, 'rgba(50,90,210,.5)');
      glow(c, w, h, .7, .75, .6, .1, 'rgba(60,100,230,.45)');
      curve(c, w, h, p, .24, 'rgba(60,100,225,.4)');
      curve(c, w, h, p, .08, 'rgba(150,185,250,.85)');
      curve(c, w, h, [-.1, .68 + .015 * k, .25, .72, .55 + .03 * k2, .84, 1.1, .8 - .015 * k], .025, 'rgba(235,242,255,.9)');
      glow(c, w, h, .02, .66 + .015 * k, .22, .04, 'rgba(255,150,90,.8)');
      glow(c, w, h, .1, .68, .18, .03, 'rgba(255,215,120,.55)');
      glow(c, w, h, .92, .78, .15, .03, 'rgba(120,230,200,.4)');
      const [gx, gy] = bez(p, (t / 8) % 1);
      glow(c, w, h, gx, gy + .01, .09, .03, 'rgba(240,246,255,.8)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 500, 0, 1, .22, COOL);
      twinkle(c, w, h, [[.65, .15, .006], [.4, .32, .003], [.22, .05, .003]], '235,242,255', t);
    }
  },
  { // P12 — S-curve of blue light: swooping from the upper left, across to an orange right edge, then a bright white-blue mass at lower left
    bg: 'linear-gradient(180deg,#1a1c26 0%,#1d2a58 30%,#2a48a8 60%,#3d6ad2 85%,#6a92e4 100%)',
    blur: .035,
    soft(c, w, h, t) {
      const k = Math.sin(t * .45), k2 = Math.sin(t * .33 + 2);
      const p = [.3 + .02 * k, .22, .55, .3, .1 + .03 * k2, .5, .5, .66 + .01 * k];
      const p2 = [.5, .66 + .01 * k, .8, .78, .95, .66, 1.1, .64];
      glow(c, w, h, .3, .3, .5, .16, 'rgba(70,120,255,.55)');
      glow(c, w, h, .1, .86, .6, .14, 'rgba(235,242,255,.95)');
      glow(c, w, h, .55, .95, .7, .1, 'rgba(110,150,245,.7)');
      curve(c, w, h, p, .22, 'rgba(60,100,230,.45)');
      curve(c, w, h, p, .09, 'rgba(160,195,255,.85)');
      curve(c, w, h, p2, .2, 'rgba(60,100,230,.45)');
      curve(c, w, h, p2, .07, 'rgba(190,215,255,.85)');
      glow(c, w, h, .98, .67, .22, .05, 'rgba(255,150,90,.9)');
      glow(c, w, h, .94, .70, .2, .03, 'rgba(255,215,110,.6)');
      glow(c, w, h, .92, .72, .15, .025, 'rgba(120,230,200,.4)');
      const [gx, gy] = bez([p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7]], (t / 7) % 1);
      glow(c, w, h, gx, gy, .08, .03, 'rgba(245,248,255,.85)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 500, 0, 1, .22, COOL);
      twinkle(c, w, h, [[.84, .02, .004], [.55, .12, .003], [.15, .6, .003], [.12, .02, .003], [.3, .05, .003]], '230,238,255', t);
    }
  },
  { // A1 — blue wave rolling under a bright star
    bg: 'linear-gradient(180deg,#15171c 0%,#18203a 35%,#21408e 70%,#2a52b8 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const k = Math.sin(t * .5), k2 = Math.sin(t * .37 + 1);
      const p = [-.1, .66 + .02 * k2, .3, .62 - .02 * k, .55 + .04 * k, .38 + .02 * k2, 1.1, .5 - .02 * k];
      glow(c, w, h, .5, .95, 1, .4, 'rgba(45,85,210,.6)');
      glow(c, w, h, .72 + .03 * k, .62, .5, .14, 'rgba(10,14,32,.9)');
      curve(c, w, h, p, .2, 'rgba(70,110,230,.45)');
      curve(c, w, h, p, .07, 'rgba(120,160,250,.8)');
      curve(c, w, h, p, .02, 'rgba(225,235,255,.9)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 600, 0, 1, .25, COOL);
      twinkle(c, w, h, [[.5, .3, .022], [.8, .18, .006], [.2, .22, .005]], '235,242,255', t);
    }
  },
  { // A2 — pale-blue haze above, a bright band curving across the middle to an orange tip on the right, with a lower green-blue arc hooking down to the bottom left
    bg: 'linear-gradient(180deg,#1a1c28 0%,#243c82 25%,#2f55b0 45%,#1a2858 62%,#2a4cae 85%,#4a74d8 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const k = Math.sin(t * .45), k2 = Math.sin(t * .35 + 1);
      const p = [-.1, .48 + .01 * k, .3, .52, .6, .5 + .01 * k2, 1.1, .56];
      const q = [1.05, .6, .4 + .03 * k2, .58, .05, .72 + .01 * k, .25, 1.05];
      glow(c, w, h, .5, .2, .8, .2, 'rgba(70,115,235,.5)');
      glow(c, w, h, .4, .45, .6, .08, 'rgba(210,225,255,.5)');
      glow(c, w, h, .2, .98, .6, .12, 'rgba(110,150,245,.7)');
      curve(c, w, h, p, .2, 'rgba(60,100,230,.4)');
      curve(c, w, h, p, .07, 'rgba(180,205,255,.9)');
      curve(c, w, h, [.3, .535, .6, .52 + .01 * k2, .85, .53, 1.1, .6], .02, 'rgba(255,225,200,.85)');
      glow(c, w, h, .85, .56, .22, .035, 'rgba(255,150,90,.85)');
      glow(c, w, h, .72, .54, .15, .025, 'rgba(255,215,110,.6)');
      curve(c, w, h, q, .14, 'rgba(60,110,230,.45)');
      curve(c, w, h, q, .05, 'rgba(130,190,235,.8)');
      curve(c, w, h, [.9, .62, .4, .62, .08, .78, .25, 1.05], .018, 'rgba(120,235,190,.55)');
      const [gx, gy] = bez(p, (t / 7) % 1);
      glow(c, w, h, gx, gy, .08, .03, 'rgba(245,248,255,.85)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 500, 0, 1, .22, COOL);
      twinkle(c, w, h, [[.7, .15, .003], [.3, .25, .003]], '225,235,255', t);
    }
  },
  { // A3 — pale blue plume falling from top, curving into a rainbow-edged sweep with a dotted star trail
    bg: 'linear-gradient(180deg,#14161c 0%,#10131c 50%,#141c3a 80%,#2a4a9a 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const k = Math.sin(t * .5), k2 = Math.sin(t * .4 + 1);
      // plume from the top, bending left at the bottom
      const pl = [.62 + .02 * k, -.05, .6, .3, .8, .4 + .02 * k2, .98, .62];
      curve(c, w, h, pl, .34, 'rgba(70,115,235,.4)');
      curve(c, w, h, pl, .16, 'rgba(150,185,255,.7)');
      curve(c, w, h, pl, .05, 'rgba(235,242,255,.8)');
      // main sweep: left to lower right
      const p = [-.1, .66 + .02 * k2, .3, .62 - .02 * k, .6, .66 + .02 * k, 1.1, .92];
      glow(c, w, h, .8, .95, .6, .15, 'rgba(60,110,240,.7)');
      curve(c, w, h, p, .22, 'rgba(70,110,235,.45)');
      curve(c, w, h, p, .09, 'rgba(130,170,255,.85)');
      curve(c, w, h, [p[0], p[1] + .02, p[2], p[3] + .03, p[4], p[5] + .03, p[6], p[7] + .03], .035, 'rgba(60,220,170,.8)');
      curve(c, w, h, [p[0] + .3, p[1] + .02, p[2] + .25, p[3] + .04, p[4] + .1, p[5] + .04, p[6], p[7] + .04], .025, 'rgba(255,140,70,.85)');
      curve(c, w, h, p, .025, 'rgba(240,246,255,.9)');
      const [gx, gy] = bez(p, (t / 8) % 1);
      glow(c, w, h, gx, gy, .08, .03, 'rgba(255,245,235,.85)');
      glow(c, w, h, .7, .72, .1, .04, 'rgba(255,170,90,.6)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 600, 0, 1, .25, COOL);
      const trail = [.08, .15, .2, .3, .4, .5, .6, .75].map((x, i) => []);
      const tr = [.1, .2, .38, .62, .75, .7];
      const L = [[.1, .22, .003], [.14, .3, .003], [.18, .36, .004], [.24, .42, .004], [.3, .5, .004], [.36, .56, .005], [.4, .6, .004], [.46, .64, .005], [.52, .68, .004], [.58, .72, .004], [.68, .72, .004]];
      twinkle(c, w, h, L, '255,235,205', t);
      twinkle(c, w, h, [[.33, .45, .009]], '255,245,230', t);
    }
  },
  { // A4 — dark night top, blue haze, a peach-white band rising from lower left to the right, one bright star
    bg: 'linear-gradient(180deg,#191816 0%,#141826 30%,#1c3270 70%,#2a52b8 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const k = Math.sin(t * .5), k2 = Math.sin(t * .35 + 1);
      const p = [-.05, .88 + .02 * k, .3, .82 - .02 * k2, .6, .62 + .02 * k, 1.1, .66 - .02 * k2];
      glow(c, w, h, .5, .72, .8, .18, 'rgba(60,110,240,.5)');
      glow(c, w, h, .35, .45, .45, .15, 'rgba(70,100,200,.3)');
      curve(c, w, h, p, .26, 'rgba(70,115,240,.45)');
      curve(c, w, h, p, .1, 'rgba(150,185,255,.85)');
      curve(c, w, h, [p[0] + .1, p[1] + .01, p[2] + .1, p[3] - .01, p[4], p[5] - .01, p[6], p[7] - .01], .04, 'rgba(255,225,200,.9)');
      curve(c, w, h, [p[0] + .35, p[1] - .05, p[2] + .25, p[3] - .06, p[4] + .15, p[5] - .02, p[6], p[7] - .01], .018, 'rgba(255,255,255,.95)');
      const [gx, gy] = bez(p, .3 + .6 * ((t / 9) % 1));
      glow(c, w, h, gx, gy, .08, .025, 'rgba(255,240,230,.7)');
      glow(c, w, h, .9, .66, .15, .04, 'rgba(255,170,110,.5)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 600, 0, 1, .25, COOL);
      twinkle(c, w, h, [[.43, .37, .016], [.62, .45, .005], [.78, .55, .004], [.25, .2, .004]], '240,245,255', t);
    }
  },
  { // A5 — bright blue field with a big swoosh bending into a dark void, rainbow trail fading to orange at the bottom
    bg: 'linear-gradient(180deg,#14161a 0%,#16203c 18%,#2a52b8 50%,#3a68d0 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const k = Math.sin(t * .5), k2 = Math.sin(t * .37 + 1);
      glow(c, w, h, .55, .3, .9, .2, 'rgba(100,150,255,.45)');
      glow(c, w, h, .82 + .02 * k, .58, .3, .13, 'rgba(8,12,34,.95)');
      const p = [1.05, .36 + .01 * k2, .3, .3 - .02 * k, .35 + .03 * k, .6, .78, 1.0];
      curve(c, w, h, p, .3, 'rgba(90,140,250,.5)');
      curve(c, w, h, p, .14, 'rgba(180,205,255,.8)');
      curve(c, w, h, [p[0], p[1] + .03, p[2] + .03, p[3] + .04, p[4] + .06, p[5], p[6] + .06, p[7]], .1, 'rgba(70,225,170,.55)');
      curve(c, w, h, [.5, .55, .5 + .03 * k, .72, .62, .85, .88, 1.02], .12, 'rgba(255,140,70,.7)');
      curve(c, w, h, p, .035, 'rgba(250,252,255,.95)');
      const [gx, gy] = bez(p, (t / 9) % 1);
      glow(c, w, h, gx, gy, .08, .03, 'rgba(255,255,255,.85)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 500, 0, 1, .22, COOL);
      const S = []; for (let i = 0; i < 22; i++) S.push([.05 + rnd() * .9, .02 + rnd() * .28, .002 + rnd() * .002]);
      twinkle(c, w, h, S, '230,240,255', t);
    }
  },
  { // A6 — blue field with a low glowing band: white-peach cloud, rainbow edge at right, scattered stars
    bg: 'linear-gradient(180deg,#14161c 0%,#16244c 25%,#2a52b4 55%,#3a66cc 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const k = Math.sin(t * .5), k2 = Math.sin(t * .4 + 1);
      glow(c, w, h, .5, .72, .8, .22, 'rgba(90,140,250,.5)');
      const p = [-.05, .66 + .015 * k, .3, .72 - .02 * k2, .6, .6 + .02 * k, 1.1, .7 - .015 * k2];
      curve(c, w, h, p, .16, 'rgba(110,155,250,.6)');
      curve(c, w, h, [.0, .72, .3, .76 + .01 * k, .6, .72, 1.05, .78], .12, 'rgba(255,245,235,.8)');
      glow(c, w, h, .3, .75, .35, .05, 'rgba(255,225,200,.85)');
      curve(c, w, h, [.5, .64, .6, .64, .7, .66, .95, .72], .04, 'rgba(80,230,150,.8)');
      curve(c, w, h, [.6, .66, .7, .67 + .01 * k, .8, .68, 1.0, .74], .035, 'rgba(255,150,70,.85)');
      curve(c, w, h, [.0, .66, .3, .7, .6, .6, 1.05, .67], .015, 'rgba(240,246,255,.9)');
      const [gx, gy] = bez(p, (t / 8) % 1);
      glow(c, w, h, gx, gy, .08, .02, 'rgba(255,250,240,.8)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 600, 0, 1, .25, COOL);
      twinkle(c, w, h, [[.7, .12, .005], [.9, .15, .005], [.82, .34, .01], [.27, .33, .005], [.5, .18, .004], [.15, .46, .004], [.6, .55, .004]], '235,242,255', t);
    }
  },
  { // A7 — deep blue sky over a glowing horizon of white and peach light, shimmering reflections and sparkles below
    bg: 'linear-gradient(180deg,#14182c 0%,#1c2c64 35%,#2a4ca8 62%,#2a52b8 100%)',
    blur: .02,
    soft(c, w, h, t) {
      const k = Math.sin(t * .5), k2 = Math.sin(t * .4 + 2);
      glow(c, w, h, .5, .78, .9, .1, 'rgba(110,150,250,.5)');
      glow(c, w, h, .5, .8 + .005 * k, .7, .02, 'rgba(255,250,240,.95)');
      glow(c, w, h, .3, .83, .5, .025, 'rgba(255,215,180,.7)');
      glow(c, w, h, .75 + .02 * k2, .79, .4, .02, 'rgba(255,200,160,.6)');
      curve(c, w, h, [-.05, .81, .3, .8, .7, .815 + .004 * k, 1.05, .8], .02, 'rgba(255,255,255,.9)');
      curve(c, w, h, [-.05, .86, .3, .85 + .004 * k2, .7, .87, 1.05, .86], .018, 'rgba(255,230,205,.7)');
      curve(c, w, h, [.2, .94, .4, .9, .6, .92 - .005 * k, 1.05, .93], .03, 'rgba(120,160,250,.6)');
      curve(c, w, h, [.5, .9 + .005 * k, .6, .92, .8, .94, 1.0, .96], .03, 'rgba(255,180,120,.5)');
      glow(c, w, h, .8, .95, .25, .06, 'rgba(255,160,90,.55)');
      glow(c, w, h, .6, .93, .2, .05, 'rgba(80,215,150,.35)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 700, 0, 1, .25, COOL);
      dots(c, w, h, 120, .8, 1, .7, GLITTER);
      twinkle(c, w, h, [[.04, .81, .006], [.2, .8, .005], [.44, .805, .004], [.62, .8, .005], [.78, .81, .006], [.42, .9, .004], [.6, .93, .004], [.72, .96, .005], [.5, .95, .004]], '255,238,210', t);
    }
  },
  { // A8 — crescent swoosh with a glint gliding down it
    bg: 'linear-gradient(180deg,#14161b 0%,#151a26 45%,#16213e 100%)',
    blur: .03,
    soft(c, w, h, t) {
      const sway = .03 * Math.sin(t * .45);
      const p = [.45 + sway, .02, .1 + sway, .45, .4, .8, 1.08, .97];
      glow(c, w, h, .15, .55, .35, .3, 'rgba(50,90,210,.5)');
      curve(c, w, h, p, .22, 'rgba(60,100,225,.45)');
      curve(c, w, h, p, .06, 'rgba(130,165,250,.85)');
      curve(c, w, h, [p[0] + .02, p[1], p[2] + .03, p[3], p[4] + .02, p[5] - .02, p[6], p[7] - .02], .015, 'rgba(235,242,255,.9)');
      const [gx, gy] = bez(p, (t / 6) % 1);
      glow(c, w, h, gx + .01, gy, .07, .035, 'rgba(240,246,255,.95)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 600, 0, 1, .25, COOL);
      twinkle(c, w, h, [[.45, .42, .007], [.5, .47, .006], [.78, .2, .005]], '225,235,255', t);
    }
  },
  { // B1 — dark planet with a blue rim, an arching white-blue band above it, orange ember at the left tip
    bg: 'linear-gradient(180deg,#0b0c10 0%,#0c0e16 50%,#08090e 100%)',
    blur: .025,
    soft(c, w, h, t) {
      const k = Math.sin(t * .4), k2 = Math.sin(t * .31 + 1);
      // upper arching band
      const band = [.0, .37 + .01 * k, .35, .2 + .02 * k, .8, .24 - .01 * k2, 1.05, .42];
      glow(c, w, h, .45, .3, .6, .22, 'rgba(70,100,230,.4)');
      curve(c, w, h, band, .2, 'rgba(70,110,235,.4)');
      curve(c, w, h, band, .08, 'rgba(150,180,255,.8)');
      curve(c, w, h, [band[0] + .02, band[1] + .02, band[2], band[3] + .03, band[4], band[5] + .03, band[6], band[7] + .02], .025, 'rgba(235,242,255,.9)');
      // planet: dark body, blue rim lit along its upper-left edge
      const cx = .95 * w, cy = (.98 + .01 * k2) * h, r = .95 * w;
      const g = c.createRadialGradient(cx - r * .55, cy - r * .55, r * .3, cx, cy, r * 1.05);
      g.addColorStop(0, 'rgba(120,155,245,.9)'); g.addColorStop(.12, 'rgba(60,95,215,.7)'); g.addColorStop(.45, 'rgba(14,22,60,.95)'); g.addColorStop(1, 'rgba(6,8,16,1)');
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(170,195,255,.85)'; c.lineWidth = .02 * w; c.beginPath(); c.arc(cx, cy, r, Math.PI * 1.02, Math.PI * 1.48); c.stroke();
      // orange ember where the band meets the planet at left
      glow(c, w, h, .08, .4 + .005 * k, .12, .05, 'rgba(255,140,70,.9)');
      curve(c, w, h, [.03, .39, .1, .42, .2, .47, .3, .53], .02, 'rgba(255,170,100,.75)');
      glow(c, w, h, .5, .84, .35, .15, 'rgba(70,110,235,.35)');
      // glint travelling along the band
      const [gx, gy] = bez(band, (t / 8) % 1);
      glow(c, w, h, gx, gy, .08, .035, 'rgba(240,246,255,.85)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 600, 0, 1, .25, COOL);
      twinkle(c, w, h, [[.75, .12, .005], [.2, .15, .004]], '210,225,255', t);
    }
  },
  { // B2 — tilted hourglass: white-blue cone above, cone below with rainbow edge, orange pinch
    bg: 'linear-gradient(180deg,#0a0b0f 0%,#0b0c12 50%,#0a0b10 100%)',
    blur: .022,
    soft(c, w, h, t) {
      const k = Math.sin(t * .4), pulse = .85 + .15 * Math.sin(t * .9);
      c.save(); c.translate(.5 * w, .5 * h); c.rotate(.025 * k); c.translate(-.5 * w, -.5 * h);
      // upper cone
      glow(c, w, h, .4, .33, .45, .2, 'rgba(70,100,225,.4)');
      const u = c.createLinearGradient(.5 * w, .5 * h, .3 * w, .26 * h);
      u.addColorStop(0, 'rgba(255,170,110,.9)'); u.addColorStop(.2, 'rgba(160,185,255,.9)'); u.addColorStop(.7, 'rgba(235,240,255,.95)'); u.addColorStop(1, 'rgba(90,120,230,.5)');
      c.fillStyle = u; c.beginPath(); c.moveTo(.47 * w, .49 * h);
      c.quadraticCurveTo(.2 * w, .42 * h, .06 * w, .32 * h); c.quadraticCurveTo(.4 * w, .2 * h, .85 * w, .3 * h);
      c.quadraticCurveTo(.64 * w, .42 * h, .53 * w, .49 * h); c.fill();
      // lower cone
      glow(c, w, h, .62, .76, .5, .22, 'rgba(70,100,225,.4)');
      const d = c.createLinearGradient(.5 * w, .51 * h, .6 * w, .9 * h);
      d.addColorStop(0, 'rgba(255,160,100,.9)'); d.addColorStop(.25, 'rgba(180,200,255,.9)'); d.addColorStop(.7, 'rgba(210,222,255,.95)'); d.addColorStop(1, 'rgba(90,120,230,.5)');
      c.fillStyle = d; c.beginPath(); c.moveTo(.5 * w, .51 * h);
      c.quadraticCurveTo(.85 * w, .56 * h, .98 * w, .86 * h); c.quadraticCurveTo(.6 * w, .97 * h, .22 * w, .84 * h);
      c.quadraticCurveTo(.4 * w, .6 * h, .5 * w, .51 * h); c.fill();
      // rainbow edge on the lower right
      const re = [.58, .54, .86, .6, .96, .8, .98, .88];
      curve(c, w, h, re, .05, 'rgba(120,255,170,.45)');
      curve(c, w, h, re.map((v, i) => i % 2 ? v : v - .02), .03, 'rgba(255,225,110,.6)');
      curve(c, w, h, re.map((v, i) => i % 2 ? v : v - .04), .02, 'rgba(255,130,70,.55)');
      c.restore();
      glow(c, w, h, .5, .5, .13, .06, `rgba(255,150,90,${.8 * pulse})`);
      glow(c, w, h, .5, .5, .05, .02, 'rgba(255,240,225,.95)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 600, 0, 1, .25, COOL);
      twinkle(c, w, h, [[.5, .5, .006]], '255,235,215', t);
    }
  },
  { // B3 — tilted hourglass: big white-blue lobe above, dark blue sphere arc at lower right, orange/peach glow lower left
    bg: 'linear-gradient(180deg,#0a0b0f 0%,#0b0c12 55%,#09090d 100%)',
    blur: .025,
    soft(c, w, h, t) {
      const k = Math.sin(t * .4), k2 = Math.sin(t * .33 + 1), pulse = .85 + .15 * Math.sin(t * .8);
      // upper lobe
      glow(c, w, h, .35, .25, .6, .3, 'rgba(70,100,225,.4)');
      const u = c.createLinearGradient(.6 * w, .48 * h, .25 * w, .08 * h);
      u.addColorStop(0, 'rgba(255,175,120,.85)'); u.addColorStop(.2, 'rgba(170,195,255,.9)'); u.addColorStop(.65, 'rgba(225,235,255,.95)'); u.addColorStop(1, 'rgba(80,110,230,.45)');
      c.fillStyle = u; c.beginPath(); c.moveTo(.55 * w, .47 * h);
      c.bezierCurveTo(.4 * w, .4 * h, .35 * w, .25 * h, .05 * w, .12 * h);
      c.quadraticCurveTo(.4 * w, .0, .78 * w, .1 * h);
      c.bezierCurveTo(.62 * w, .22 * h, .62 * w, .36 * h, .6 * w, .46 * h); c.fill();
      // sphere at lower right with bright blue rim
      const cx = (1.05 + .01 * k) * w, cy = 1.05 * h, r = .75 * w;
      const g = c.createRadialGradient(cx - r * .5, cy - r * .6, r * .2, cx, cy, r);
      g.addColorStop(0, 'rgba(150,180,255,.95)'); g.addColorStop(.1, 'rgba(70,105,225,.8)'); g.addColorStop(.5, 'rgba(15,22,60,.95)'); g.addColorStop(1, 'rgba(8,10,20,1)');
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(190,210,255,.8)'; c.lineWidth = .02 * w; c.beginPath(); c.arc(cx, cy, r, Math.PI * 1.0, Math.PI * 1.35); c.stroke();
      // warm orange / peach glow lower-left of the pinch
      glow(c, w, h, .42 + .02 * k2, .6, .22, .1, `rgba(255,130,70,${.8 * pulse})`);
      glow(c, w, h, .5, .56, .2, .06, 'rgba(255,190,140,.6)');
      glow(c, w, h, .56, .5, .06, .03, 'rgba(255,235,215,.9)');
      glow(c, w, h, .15, .9, .4, .12, 'rgba(70,100,230,.35)');
      curve(c, w, h, [.56, .52, .66, .58, .74, .64, .8, .72], .02, 'rgba(255,170,110,.6)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 600, 0, 1, .25, COOL);
      twinkle(c, w, h, [[.62, .45, .005], [.2, .5, .004]], '255,230,210', t);
    }
  },
  { // B4 — S-shaped crossing beams: blue ribbon pinched at centre, pink/orange edge upper right, rainbow glow bottom right
    bg: 'linear-gradient(180deg,#0b0c10 0%,#0a0b10 50%,#0b0c12 100%)',
    blur: .022,
    soft(c, w, h, t) {
      const k = Math.sin(t * .4), k2 = Math.sin(t * .3 + 2);
      // beam from upper right sweeping to the lower left
      const a = [.98, .3 + .01 * k, .8, .36, .65, .44, .53, .49];
      const b = [.53, .49, .35, .54 + .01 * k2, .15, .56, .08, .62];
      glow(c, w, h, .9, .28, .22, .12, 'rgba(70,100,225,.45)');
      glow(c, w, h, .12, .62, .3, .14, 'rgba(70,110,235,.5)');
      curve(c, w, h, a, .12, 'rgba(70,110,235,.45)');
      curve(c, w, h, a, .045, 'rgba(160,185,255,.85)');
      curve(c, w, h, a.map((v, i) => i % 2 ? v + .012 : v), .014, 'rgba(255,150,170,.8)');
      curve(c, w, h, a.map((v, i) => i % 2 ? v - .012 : v), .012, 'rgba(255,175,110,.85)');
      curve(c, w, h, b, .12, 'rgba(70,110,235,.45)');
      curve(c, w, h, b, .05, 'rgba(180,200,255,.85)');
      // upper-left soft haze and a blue lobe at the left
      glow(c, w, h, .3, .25, .4, .22, 'rgba(60,90,220,.18)');
      c.save(); c.translate(.12 * w, .6 * h); c.rotate(-.9); glow(c, w, h, 0, 0, .2, .07, 'rgba(210,225,255,.85)'); c.restore();
      // lower beam crossing to the bottom right with rainbow edge
      const e = [.6, .5, .5, .7 + .01 * k, .75, .84, 1.02, .96];
      curve(c, w, h, e, .16, 'rgba(70,110,235,.35)');
      curve(c, w, h, e, .06, 'rgba(120,255,170,.5)');
      curve(c, w, h, e.map((v, i) => i % 2 ? v : v + .03), .04, 'rgba(255,225,110,.65)');
      curve(c, w, h, e.map((v, i) => i % 2 ? v : v + .06), .03, 'rgba(255,130,70,.65)');
      glow(c, w, h, .85, .93, .2, .06, 'rgba(255,200,130,.6)');
      glow(c, w, h, .53, .49, .09, .035, 'rgba(255,240,230,.9)');
      const [gx, gy] = bez(a, (t / 7) % 1);
      glow(c, w, h, gx, gy, .06, .03, 'rgba(255,245,235,.8)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 600, 0, 1, .25, COOL);
      twinkle(c, w, h, [[.53, .49, .006], [.9, .2, .004]], '255,240,230', t);
    }
  },
  { // B5 — full hourglass: white-blue cone from upper left, blue lobe below right, orange pinch and rainbow arc
    bg: 'linear-gradient(180deg,#0a0b10 0%,#0b0c12 50%,#09090e 100%)',
    blur: .022,
    soft(c, w, h, t) {
      const k = Math.sin(t * .4), pulse = .85 + .15 * Math.sin(t * .9);
      c.save(); c.translate(.5 * w, .5 * h); c.rotate(.02 * k); c.translate(-.5 * w, -.5 * h);
      // upper cone, wide at the top left
      glow(c, w, h, .3, .25, .6, .3, 'rgba(70,100,225,.4)');
      const u = c.createLinearGradient(.55 * w, .5 * h, .2 * w, .12 * h);
      u.addColorStop(0, 'rgba(255,170,110,.85)'); u.addColorStop(.2, 'rgba(170,195,255,.9)'); u.addColorStop(.7, 'rgba(235,240,255,.95)'); u.addColorStop(1, 'rgba(90,120,230,.45)');
      c.fillStyle = u; c.beginPath(); c.moveTo(.5 * w, .49 * h);
      c.bezierCurveTo(.3 * w, .45 * h, .1 * w, .3 * h, .0, .22 * h);
      c.quadraticCurveTo(.3 * w, .0, .72 * w, .1 * h);
      c.bezierCurveTo(.58 * w, .25 * h, .6 * w, .4 * h, .56 * w, .48 * h); c.fill();
      // lower lobe, rounded, blue
      glow(c, w, h, .7, .72, .55, .3, 'rgba(70,100,225,.4)');
      const d = c.createRadialGradient(.7 * w, .75 * h, 0, .7 * w, .75 * h, .55 * w);
      d.addColorStop(0, 'rgba(120,150,245,.9)'); d.addColorStop(.6, 'rgba(100,130,240,.8)'); d.addColorStop(1, 'rgba(60,90,220,0)');
      c.fillStyle = d; c.beginPath(); c.moveTo(.45 * w, .52 * h);
      c.bezierCurveTo(.7 * w, .52 * h, .95 * w, .55 * h, 1.02 * w, .62 * h);
      c.lineTo(1.02 * w, .9 * h); c.bezierCurveTo(.7 * w, .95 * h, .35 * w, .85 * h, .4 * w, .68 * h);
      c.bezierCurveTo(.4 * w, .6 * h, .42 * w, .56 * h, .45 * w, .52 * h); c.fill();
      // rainbow arc along the top edge of the lower lobe
      const re = [.5, .54, .72, .5, .9, .55, 1.02, .66];
      curve(c, w, h, re, .06, 'rgba(120,255,170,.5)');
      curve(c, w, h, re.map((v, i) => i % 2 ? v + .015 : v), .04, 'rgba(255,225,110,.65)');
      curve(c, w, h, re.map((v, i) => i % 2 ? v + .03 : v), .03, 'rgba(255,130,70,.65)');
      // white-blue crescent highlight on the lower lobe's left side
      curve(c, w, h, [.42, .62, .38, .72, .5, .82, .6, .85], .03, 'rgba(215,228,255,.7)');
      c.restore();
      glow(c, w, h, .45, .5, .16, .07, `rgba(255,150,90,${.8 * pulse})`);
      glow(c, w, h, .5, .5, .05, .025, 'rgba(255,240,225,.95)');
      const [gx, gy] = bez(re, (t / 7) % 1);
      glow(c, w, h, gx, gy, .06, .03, 'rgba(255,245,230,.7)');
    },
    sharp(c, w, h, t) {
      dots(c, w, h, 600, 0, 1, .25, COOL);
      twinkle(c, w, h, [[.5, .5, .005]], '255,235,215', t);
    }
  },
];
