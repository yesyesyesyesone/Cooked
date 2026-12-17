// Cooked year recap poster. One renderer feeds the last slide, the PNG, the video and the HTML download,
// so all four look the same. draw(ctx, R, t, img) paints the 1080x1920 poster at animation time t (seconds);
// at t >= END everything has landed. R is the plain data object the deck builds (see recapData in index.html).
(function factory(root) {
  const W = 1080, H = 1920, M = 60, IW = W - 2 * M, END = 4.6;
  const C = { ink: '#141210', pink: '#FF4D00', mint: '#FAF5E8', lime: '#FFE047', violet: '#141210', white: '#FAF5E8', yellow: '#FFE047', orange: '#ff7a00' };
  const LANG_COL = [C.lime, C.pink, C.mint, C.yellow, C.orange, C.white];
  const F = (w, px) => `${w} ${px}px Bricolage Grotesque, system-ui, sans-serif`;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const prog = (t, start, dur) => clamp((t - start) / dur);
  const easeOut = p => 1 - Math.pow(1 - p, 3);
  const back = p => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  const big = n => n >= 1e9 ? (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + 'K' : String(Math.round(n));
  const int = n => Math.round(n).toLocaleString('en-US');

  // Shrink a font until the text fits maxW; returns the font string
  const fit = (x, text, w, px, maxW) => { let s = px; x.font = F(w, s); while (s > 12 && x.measureText(text).width > maxW) { s -= 2; x.font = F(w, s); } return x.font; };
  const label = (x, text, X, Y, col, maxW = 9999) => {
    let px = 25; x.letterSpacing = '5px'; x.font = F(800, px);
    while (px > 14 && x.measureText(text).width > maxW) { px -= 1; x.letterSpacing = px / 5 + 'px'; x.font = F(800, px); }
    x.fillStyle = col; x.fillText(text, X, Y); x.letterSpacing = '0px';
  };
  // A sticker: ink offset shadow, colour fill, ink border. Pops in (scale + fade) as p goes 0 -> 1.
  const sticker = (x, X, Y, w, h, r, fill, p, body, rot = 0) => {
    if (p <= 0) return;
    const s = .82 + .18 * back(p), cx = X + w / 2, cy = Y + h / 2;
    x.save(); x.globalAlpha = easeOut(Math.min(1, p * 1.6));
    x.translate(cx, cy); x.rotate(rot); x.scale(s, s); x.translate(-cx, -cy);
    x.fillStyle = C.ink; x.beginPath(); x.roundRect(X + 10, Y + 12, w, h, r); x.fill();
    x.fillStyle = fill; x.beginPath(); x.roundRect(X, Y, w, h, r); x.fill();
    x.lineWidth = 6; x.strokeStyle = C.ink; x.stroke();
    body && body();
    x.restore();
  };

  const backdrop = (x, col) => {
    x.fillStyle = col; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.09)';
    for (let yy = 24; yy < H; yy += 40) for (let xx = 24 + (yy / 40 % 2) * 20; xx < W; xx += 40) { x.beginPath(); x.arc(xx, yy, 3, 0, 7); x.fill(); }
  };
  // Break text into at most maxLines lines that fit maxW (the last line gets an ellipsis if it runs over)
  const wrap = (x, text, maxW, maxLines) => {
    const words = String(text).split(/\s+/), lines = [];
    let line = '';
    for (const w of words) { const tryL = line ? line + ' ' + w : w; if (x.measureText(tryL).width <= maxW || !line) line = tryL; else { lines.push(line); line = w; } }
    if (line) lines.push(line);
    if (lines.length > maxLines) { const keep = lines.slice(0, maxLines); let l = keep[maxLines - 1] + '…'; while (x.measureText(l).width > maxW && l.length > 2) l = l.slice(0, -2) + '…'; keep[maxLines - 1] = l; return keep; }
    return lines;
  };
  const footer = (x, t, start) => {
    const fp = easeOut(prog(t, start, .5));
    if (fp <= 0) return;
    x.save(); x.globalAlpha = fp;
    x.fillStyle = C.lime; x.beginPath(); x.roundRect(M, H - 104, 34, 34, 9); x.fill(); x.lineWidth = 4; x.strokeStyle = C.ink; x.stroke();
    x.fillStyle = C.white; x.font = F(900, 40); x.fillText('cooked', M + 50, H - 74);
    x.textAlign = 'right'; x.font = F(700, 24); x.fillStyle = 'rgba(255,255,255,.75)'; x.fillText('scanned 100% locally', W - M, H - 78);
    x.restore();
  };

  // side 'a' = the numbers, side 'b' = the unhinged stats
  function draw(x, R, t = END, img = {}, side = 'a') {
    if (side === 'b') return drawB(x, R, t, img);
    x.save();
    x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    backdrop(x, C.violet);

    // ---- Header: best model as the profile picture, title, cooked stamp
    sticker(x, M, 72, 210, 210, 48, C.pink, prog(t, .05, .5), () => {
      x.fillStyle = C.white; x.beginPath(); x.roundRect(M + 26, 98, 158, 158, 34); x.fill(); x.lineWidth = 5; x.stroke();
      if (img.model?.complete && img.model.naturalWidth) x.drawImage(img.model, M + 40, 112, 130, 130);
    });
    sticker(x, M + 18, 252, 174, 48, 24, C.yellow, prog(t, .35, .45), () => {
      x.fillStyle = C.ink; x.textAlign = 'center'; x.font = fit(x, R.model.short, 900, 26, 150); x.fillText(R.model.short, M + 105, 285); x.textAlign = 'left';
    }, -.06);
    const pt = easeOut(prog(t, .2, .55));
    x.save(); x.globalAlpha = pt; x.translate(0, (1 - pt) * 30);
    x.fillStyle = C.white; x.font = F(900, 128); x.fillText(`My ${R.year}`, 304, 196);
    x.fillStyle = C.mint; x.font = F(700, 40); x.fillText('with coding agents', 310, 258);
    x.restore();

    // ---- Row A: agent hours with a bar per month, longest streak as a chain of days
    const yA = 350, hA = 370, wH = 570;
    sticker(x, M, yA, wH, hA, 40, C.lime, prog(t, .55, .5), () => {
      label(x, 'AGENT HOURS', M + 34, yA + 62, C.ink);
      const n = R.hours * easeOut(prog(t, .7, 1.1));
      x.fillStyle = C.ink; x.font = F(900, 140); x.fillText(int(n), M + 28, yA + 196);
      const nw = x.measureText(int(R.hours)).width; x.font = F(800, 40); x.fillText('h', M + 36 + nw, yA + 196);
      const max = Math.max(...R.months, .01), bw = (wH - 68 - 11 * 9) / 12, best = R.months.indexOf(Math.max(...R.months));
      R.months.forEach((v, i) => {
        const g = easeOut(prog(t, .85 + i * .05, .6)), bh = Math.max(6, v / max * 110) * g, bx = M + 34 + i * (bw + 9), by = yA + hA - 58;
        x.fillStyle = i === best ? C.ink : v ? 'rgba(30,20,22,.3)' : 'rgba(30,20,22,.1)'; x.beginPath(); x.roundRect(bx, by - bh, bw, bh, 6); x.fill();
        x.font = F(800, 19); x.textAlign = 'center'; x.fillStyle = i === best ? C.ink : 'rgba(30,20,22,.55)'; x.fillText('JFMAMJJASOND'[i], bx + bw / 2, yA + hA - 26); x.textAlign = 'left';
      });
    });
    const xS = M + wH + 30, wS = IW - wH - 30;
    sticker(x, xS, yA, wS, hA, 40, C.pink, prog(t, .7, .5), () => {
      label(x, 'LONGEST STREAK', xS + 30, yA + 62, C.white);
      x.fillStyle = C.white; x.font = F(900, 128); x.fillText(int(R.streak * easeOut(prog(t, .85, 1))), xS + 26, yA + 186);
      x.font = F(800, 34); x.fillText('days in a row', xS + 30, yA + 236);
      const shown = Math.min(R.streak, 33), cols = 11, sz = 19, gap = (wS - 60 - cols * sz) / (cols - 1);
      for (let i = 0; i < shown; i++) {
        const on = prog(t, 1 + i * .03, .2) > 0, cx = xS + 30 + (i % cols) * (sz + gap), cy = yA + 266 + Math.floor(i / cols) * (sz + 8);
        x.fillStyle = on ? C.yellow : 'rgba(255,255,255,.25)'; x.beginPath(); x.roundRect(cx, cy, sz, sz, 5); x.fill();
        if (on) { x.lineWidth = 3; x.strokeStyle = C.ink; x.stroke(); }
      }
    });

    // ---- Row B: best month, best day, tokens
    const yB = 754, hB = 262, wB = (IW - 60) / 3;
    const third = (i, fill, ink, start, title, bigText, sub, bigPx) => {
      const X = M + i * (wB + 30);
      sticker(x, X, yB, wB, hB, 40, fill, prog(t, start, .5), () => {
        label(x, title, X + 28, yB + 58, ink);
        x.fillStyle = ink; x.font = fit(x, bigText, 900, bigPx, wB - 50); x.fillText(bigText, X + 26, yB + 168);
        x.font = fit(x, sub, 700, 26, wB - 54); x.globalAlpha *= .85; x.fillText(sub, X + 28, yB + 218);
      });
    };
    third(0, C.mint, C.ink, 1.0, 'BEST MONTH', R.bestMonth.name, `${int(R.bestMonth.hours)} hours`, 64);
    third(1, C.yellow, C.ink, 1.15, 'BEST DAY', R.bestDay.label, R.bestDay.sub, 76);
    third(2, C.ink, C.white, 1.3, 'TOKENS', big(R.tokens * easeOut(prog(t, 1.4, 1))), R.tokensSub, 92);

    // ---- Languages: stacked bar and legend, top language called out
    const yL = 1058, lp = prog(t, 1.6, .5);
    if (lp > 0) {
      x.save(); x.globalAlpha = easeOut(lp);
      label(x, 'LANGUAGES', M, yL + 40, 'rgba(255,255,255,.8)');
      if (R.langs.length) {
        x.fillStyle = C.white; x.textAlign = 'right'; x.font = fit(x, R.langs[0].lang, 900, 58, 560); x.fillText(R.langs[0].lang, W - M, yL + 46); x.textAlign = 'left';
        const total = R.langs.reduce((a, l) => a + l.pct, 0) || 1, g = easeOut(prog(t, 1.7, .9)), by = yL + 76, bh = 50;
        x.save(); x.beginPath(); x.roundRect(M, by, IW, bh, 25); x.clip();
        x.fillStyle = 'rgba(255,255,255,.15)'; x.fillRect(M, by, IW, bh);
        let cx = M; R.langs.forEach((l, i) => { const w = IW * l.pct / total * g; x.fillStyle = LANG_COL[i % 6]; x.fillRect(cx, by, w, bh); cx += w; if (i < R.langs.length - 1 && w > 1) { x.fillStyle = C.ink; x.fillRect(cx - 2, by, 4, bh); } });
        x.restore();
        x.beginPath(); x.roundRect(M, by, IW, bh, 25); x.lineWidth = 6; x.strokeStyle = C.ink; x.stroke();
        let lx = M, ly = yL + 166; x.font = F(700, 26);
        R.langs.forEach((l, i) => {
          const txt = `${l.lang} ${Math.round(l.pct)}%`, w = 34 + x.measureText(txt).width + 34;
          if (lx + w > W - M + 30) { lx = M; ly += 42; }
          x.fillStyle = LANG_COL[i % 6]; x.beginPath(); x.roundRect(lx, ly - 22, 24, 24, 6); x.fill(); x.lineWidth = 3; x.strokeStyle = C.ink; x.stroke();
          x.fillStyle = C.white; x.fillText(txt, lx + 34, ly); lx += w;
        });
      } else { x.fillStyle = C.white; x.font = F(700, 30); x.fillText('No file edits found yet', M, yL + 120); }
      x.restore();
    }

    // ---- Row D: top agent and persona
    const yD = 1318, hD = 160, wA = 410, xP = M + wA + 30, wP = IW - wA - 30;
    sticker(x, M, yD, wA, hD, 36, C.white, prog(t, 2.0, .5), () => {
      label(x, 'TOP AGENT', M + 28, yD + 52, C.ink);
      if (img.agent?.complete && img.agent.naturalWidth) x.drawImage(img.agent, M + 24, yD + 70, 64, 64);
      x.fillStyle = C.ink; x.font = fit(x, R.agent, 900, 44, wA - 130); x.fillText(R.agent, M + 102, yD + 118);
    });
    sticker(x, xP, yD, wP, hD, 36, C.orange, prog(t, 2.15, .5), () => {
      label(x, 'PERSONA', xP + 28, yD + 52, C.ink);
      x.fillStyle = C.ink; x.font = fit(x, R.persona.name, 900, 50, wP - 56); x.fillText(R.persona.name, xP + 26, yD + 108);
      x.font = F(700, 24); x.globalAlpha *= .8; x.fillText(R.persona.sub, xP + 28, yD + 140);
    });

    // ---- Days with agents: the whole year, one square per day
    const yE = 1530, hp = prog(t, 2.45, .4);
    if (hp > 0) {
      x.save(); x.globalAlpha = easeOut(hp);
      label(x, 'DAYS WITH AGENTS', M, yE + 34, 'rgba(255,255,255,.8)');
      x.fillStyle = C.white; x.textAlign = 'right'; x.font = F(900, 54); x.fillText(int(R.activeDays * easeOut(prog(t, 2.5, .9))), W - M, yE + 42); x.textAlign = 'left';
      const byDate = new Map(R.days), hrsSorted = R.days.map(d => d[1]).filter(h => h > 0).sort((a, b) => a - b);
      const q = f => hrsSorted[Math.min(hrsSorted.length - 1, Math.floor(f * hrsSorted.length))] || 0, Q = [q(.25), q(.5), q(.75)];
      const lvl = h => !h ? 0 : h <= Q[0] ? 1 : h <= Q[1] ? 2 : h <= Q[2] ? 3 : 4;
      const SH = ['rgba(255,255,255,.13)', 'rgba(213,247,114,.38)', 'rgba(213,247,114,.6)', 'rgba(213,247,114,.82)', C.lime];
      const jan1 = new Date(R.year, 0, 1), off = (jan1.getDay() + 6) % 7, gx = M + 46, pitch = (W - M - gx) / 53, cs = pitch - 4, gy = yE + 92;
      x.font = F(700, 19); x.fillStyle = 'rgba(255,255,255,.6)';
      ['M', '', 'W', '', 'F', '', ''].forEach((d, r) => d && x.fillText(d, M + 4, gy + r * pitch + cs - 2));
      for (let m = 0; m < 12; m++) { const d = new Date(R.year, m, 1), di = Math.round((d - jan1) / 864e5); x.fillText('JFMAMJJASOND'[m], gx + Math.floor((di + off) / 7) * pitch, gy - 12); }
      const days = Math.round((new Date(R.year + 1, 0, 1) - jan1) / 864e5);
      for (let i = 0; i < days; i++) {
        const col = Math.floor((i + off) / 7), row = (i + off) % 7;
        if (prog(t, 2.5 + col * .022, .15) <= 0) continue;
        const d = new Date(R.year, 0, 1 + i), key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const h = byDate.get(key) || 0;
        x.fillStyle = key === R.bestDay.date ? C.yellow : SH[lvl(h)];
        x.beginPath(); x.roundRect(gx + col * pitch, gy + row * pitch, cs, cs, 4); x.fill();
      }
      x.restore();
    }

    footer(x, t, 3.7);

    // ---- The cooked stamp slams down last
    const sp = prog(t, 3.9, .45);
    if (sp > 0) {
      const s = 2.2 - 1.2 * back(sp), cx = 958, cy = 234;   // drops in big, overshoots a touch, settles
      x.save(); x.globalAlpha = easeOut(Math.min(1, sp * 2)); x.translate(cx, cy); x.rotate(.2); x.scale(s, s);
      x.fillStyle = C.ink; x.beginPath(); x.arc(7, 9, 80, 0, 7); x.fill();
      x.fillStyle = C.yellow; x.beginPath(); x.arc(0, 0, 80, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = C.ink; x.stroke();
      x.setLineDash([8, 8]); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 64, 0, 7); x.stroke(); x.setLineDash([]);
      x.fillStyle = C.ink; x.textAlign = 'center'; x.font = F(900, 50); x.fillText(`${R.cooked.score}%`, 0, 10);
      x.font = F(900, 19); x.letterSpacing = '3px'; x.fillText('COOKED', 2, 38); x.letterSpacing = '0px';
      x.restore();
    }
    x.restore();
  }

  // ---------- Side B: the unhinged stats ----------
  function drawB(x, R, t = END, img = {}) {
    const B = R.b;
    x.save();
    x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    backdrop(x, C.pink);

    // Header: a spinning record (side B, get it), title, a "not for LinkedIn" sticker
    const rp = prog(t, .05, .5);
    if (rp > 0) {
      const cx = M + 105, cy = 177, s = .82 + .18 * back(rp);
      x.save(); x.globalAlpha = easeOut(Math.min(1, rp * 1.6)); x.translate(cx, cy); x.scale(s, s);
      x.fillStyle = C.ink; x.beginPath(); x.arc(8, 10, 105, 0, 7); x.fill();
      x.fillStyle = '#0B0A09'; x.beginPath(); x.arc(0, 0, 105, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = C.ink; x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 2;
      for (let r = 52; r < 100; r += 9) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
      x.rotate(t * 1.4);
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 80, -.5, .3); x.stroke();
      x.fillStyle = C.lime; x.beginPath(); x.arc(0, 0, 44, 0, 7); x.fill(); x.lineWidth = 4; x.strokeStyle = C.ink; x.stroke();
      x.fillStyle = C.ink; x.font = F(900, 46); x.textAlign = 'center'; x.fillText('B', 0, 16);
      x.fillStyle = '#0B0A09'; x.beginPath(); x.arc(0, -30, 4, 0, 7); x.fill();
      x.restore();
    }
    const pt = easeOut(prog(t, .2, .55));
    x.save(); x.globalAlpha = pt; x.translate(0, (1 - pt) * 30);
    x.fillStyle = C.white; x.font = F(900, 128); x.fillText('Side B', 304, 196);
    x.fillStyle = C.yellow; x.font = F(700, 40); x.fillText('the unhinged stats', 310, 258);
    x.restore();

    // Row 1: your catchphrase + crash-outs vs pleases
    const y1 = 350, h1 = 340, w1 = 570, xc = M + w1 + 30, wc = IW - w1 - 30;
    sticker(x, M, y1, w1, h1, 40, C.yellow, prog(t, .5, .5), () => {
      label(x, 'YOUR CATCHPHRASE', M + 34, y1 + 62, C.ink);
      const q = `“${B.word.w}”`;
      x.fillStyle = C.ink; x.font = fit(x, q, 900, 150, w1 - 70); x.fillText(q, M + 28, y1 + 220);
      x.font = F(800, 34); x.fillText(`typed ${int(B.word.count * easeOut(prog(t, .65, 1)))} times`, M + 34, y1 + 286);
    });
    sticker(x, xc, y1, wc, h1, 40, C.violet, prog(t, .65, .5), () => {
      label(x, 'CRASH-OUTS', xc + 30, y1 + 62, C.white);
      x.fillStyle = C.white; x.font = fit(x, int(B.crash), 900, 128, wc - 56); x.fillText(int(B.crash * easeOut(prog(t, .8, 1.1))), xc + 26, y1 + 186);
      x.font = F(800, 30); x.fillText(`vs ${int(B.please)} pleases`, xc + 30, y1 + 234);
      const bx = xc + 30, by = y1 + 262, bw = wc - 60, share = B.please / Math.max(1, B.please + B.crash), g = easeOut(prog(t, 1, .8));
      x.save(); x.beginPath(); x.roundRect(bx, by, bw, 34, 17); x.clip();
      x.fillStyle = C.orange; x.fillRect(bx, by, bw, 34); x.fillStyle = C.mint; x.fillRect(bx, by, Math.max(8, bw * share) * g, 34);
      x.restore(); x.beginPath(); x.roundRect(bx, by, bw, 34, 17); x.lineWidth = 4; x.strokeStyle = C.ink; x.stroke();
      x.font = F(800, 18); x.fillStyle = C.white; x.fillText('NICE', bx, by + 58); x.textAlign = 'right'; x.fillText('FERAL', bx + bw, by + 58); x.textAlign = 'left';
    });

    // Row 2: spinner time, value for money, helpers hired
    const y2 = 720, h2 = 250, w3 = (IW - 60) / 3;
    const third = (i, fill, ink, start, title, bigText, sub) => {
      const X = M + i * (w3 + 30);
      sticker(x, X, y2, w3, h2, 40, fill, prog(t, start, .5), () => {
        label(x, title, X + 28, y2 + 56, ink, w3 - 50);
        x.fillStyle = ink; x.font = fit(x, bigText, 900, 92, w3 - 50); x.fillText(bigText, X + 26, y2 + 160);
        x.font = fit(x, sub, 700, 25, w3 - 54); x.globalAlpha *= .85; x.fillText(sub, X + 28, y2 + 206);
      });
    };
    third(0, C.mint, C.ink, .95, 'SPINNER TIME', B.spinner, 'watching it think');
    third(1, C.lime, C.ink, 1.1, B.roi ? 'MONEY’S WORTH' : 'API VALUE', B.roi || B.api, B.roi ? `${B.api} of API for ${B.paid}` : 'if you paid per token');
    third(2, C.white, C.ink, 1.25, 'HELPERS HIRED', int(B.helpers * easeOut(prog(t, 1.35, 1))), 'sub-agents spawned');

    // Your agent's favourite line, as a chat bubble
    const yb = 1004, hb = 168, bp = prog(t, 1.55, .5);
    if (B.line) sticker(x, M, yb, IW, hb, 44, C.white, bp, () => {
      x.fillStyle = C.white; x.beginPath(); x.moveTo(M + 70, yb + hb - 3); x.lineTo(M + 60, yb + hb + 34); x.lineTo(M + 120, yb + hb - 3); x.closePath(); x.fill();
      x.lineWidth = 6; x.strokeStyle = C.ink; x.beginPath(); x.moveTo(M + 70, yb + hb + 1); x.lineTo(M + 60, yb + hb + 34); x.lineTo(M + 120, yb + hb + 1); x.stroke();
      label(x, 'YOUR AGENT’S FAVOURITE LINE', M + 36, yb + 52, C.ink);
      const ct = `×${int(B.line.count)}`; x.font = F(900, 44); const cw = x.measureText(ct).width + 44;
      x.fillStyle = C.yellow; x.beginPath(); x.roundRect(W - M - 30 - cw, yb + 74, cw, 66, 33); x.fill(); x.lineWidth = 4; x.strokeStyle = C.ink; x.stroke();
      x.fillStyle = C.ink; x.textAlign = 'center'; x.fillText(ct, W - M - 30 - cw / 2, yb + 123); x.textAlign = 'left';
      x.font = fit(x, `“${B.line.phrase}”`, 900, 48, IW - cw - 100); x.fillText(`“${B.line.phrase}”`, M + 34, yb + 124);
    });
    const ap = easeOut(prog(t, 1.9, .4));
    if (ap > 0 && B.right != null) { x.save(); x.globalAlpha = ap; x.fillStyle = C.white; x.font = F(700, 27); x.fillText(`…and “You're absolutely right!” just ${int(B.right)}×`, M + 150, yb + hb + 34); x.restore(); }

    // Row 4: relationship status + most edited file
    const y4 = 1262, h4 = 168, wr = 530, xf = M + wr + 30, wf = IW - wr - 30;
    sticker(x, M, y4, wr, h4, 36, C.ink, prog(t, 2.1, .5), () => {
      label(x, 'RELATIONSHIP STATUS', M + 28, y4 + 50, 'rgba(255,255,255,.7)');
      x.fillStyle = C.white; x.font = fit(x, B.status, 900, 50, wr - 56); x.fillText(B.status, M + 26, y4 + 108);
      x.fillStyle = C.mint; x.font = fit(x, B.statusSub, 700, 23, wr - 56); x.fillText(B.statusSub, M + 28, y4 + 144);
    });
    if (B.file) sticker(x, xf, y4, wf, h4, 36, C.yellow, prog(t, 2.25, .5), () => {
      label(x, 'MOST EDITED FILE', xf + 28, y4 + 50, C.ink);
      x.fillStyle = C.ink; x.font = fit(x, B.file.name, 900, 46, wf - 56); x.fillText(B.file.name, xf + 26, y4 + 108);
      x.font = F(700, 24); x.globalAlpha *= .85; x.fillText(`edited ${int(B.file.count)} times`, xf + 28, y4 + 144);
    });

    // Row 5: your year as a book + prompt aura
    const y5 = 1478, kp = prog(t, 2.5, .5);
    if (kp > 0 && B.book) {
      const bx = M + 6, by = y5, bw = 430, bh = 206, s = .82 + .18 * back(kp);
      x.save(); x.globalAlpha = easeOut(Math.min(1, kp * 1.6)); x.translate(bx + bw / 2, by + bh / 2); x.rotate(-.04); x.scale(s, s); x.translate(-bx - bw / 2, -by - bh / 2);
      x.fillStyle = C.ink; x.beginPath(); x.roundRect(bx + 10, by + 12, bw, bh, [8, 26, 26, 8]); x.fill();
      x.fillStyle = C.violet; x.beginPath(); x.roundRect(bx, by, bw, bh, [8, 26, 26, 8]); x.fill(); x.lineWidth = 6; x.strokeStyle = C.ink; x.stroke();
      x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(bx + 3, by + 3, 30, bh - 6); x.fillStyle = C.ink; x.fillRect(bx + 33, by, 5, bh);
      x.font = F(800, 18); x.letterSpacing = '4px'; x.fillStyle = C.lime; x.fillText('YOUR YEAR AS A BOOK', bx + 56, by + 44); x.letterSpacing = '0px';
      x.fillStyle = C.white; x.font = F(900, 30); wrap(x, B.book, bw - 84, 3).forEach((l, i) => x.fillText(l, bx + 56, by + 90 + i * 36));
      x.restore();
    }
    const auP = prog(t, 2.7, .5);
    if (auP > 0 && B.aura) {
      const cx = M + 470 + 82, cy = y5 + 100, r = 78, s = .82 + .18 * back(auP);
      x.save(); x.globalAlpha = easeOut(Math.min(1, auP * 1.6));
      x.translate(cx, cy); x.scale(s, s);
      x.fillStyle = C.ink; x.beginPath(); x.arc(8, 10, r, 0, 7); x.fill();
      const g = x.createConicGradient(t * 1.2, 0, 0); g.addColorStop(0, B.aura.c1); g.addColorStop(.5, B.aura.c2); g.addColorStop(1, B.aura.c1);
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = C.ink; x.stroke();
      x.restore();
      x.save(); x.globalAlpha = easeOut(auP);
      const lx = cx + r + 30, lw = W - M - lx; label(x, 'PROMPT AURA', lx, cy - 52, C.yellow, lw);
      x.fillStyle = C.white; x.font = F(900, 30); const ls = wrap(x, B.aura.label, lw, 3);
      ls.forEach((l, i) => x.fillText(l, lx, cy - 8 + i * 36));
      x.restore();
    }

    // Terminal strip: your most-run commands, typed out
    const yt = 1716, tp = prog(t, 3.0, .2);
    if (tp > 0 && B.cmds.length) {
      x.save(); x.globalAlpha = easeOut(tp);
      x.fillStyle = C.ink; x.beginPath(); x.roundRect(M, yt, IW, 64, 18); x.fill();
      x.font = '700 28px ui-monospace, Menlo, Consolas, monospace';
      const full = B.cmds.map(([c, n]) => `${c} ×${int(n)}`).join('   '), n = Math.floor(full.length * clamp((t - 3.05) / .7));
      x.fillStyle = C.lime; x.fillText('$', M + 26, yt + 42); x.fillStyle = C.white; x.fillText(full.slice(0, n) + (t < END && Math.floor(t * 3) % 2 ? '▌' : ''), M + 58, yt + 42);
      x.restore();
    }
    footer(x, t, 3.5);

    // "Not for LinkedIn" sticker slaps on last
    const sp = prog(t, 3.9, .45);
    if (sp > 0) {
      const s = 2.2 - 1.2 * back(sp), cx = 930, cy = 120;
      x.save(); x.globalAlpha = easeOut(Math.min(1, sp * 2)); x.translate(cx, cy); x.rotate(.16); x.scale(s, s);
      x.font = F(900, 22); x.letterSpacing = '3px'; const tw = x.measureText('NOT FOR LINKEDIN').width + 40;
      x.fillStyle = C.ink; x.beginPath(); x.roundRect(-tw / 2 + 6, -26 + 7, tw, 52, 26); x.fill();
      x.fillStyle = C.lime; x.beginPath(); x.roundRect(-tw / 2, -26, tw, 52, 26); x.fill(); x.lineWidth = 5; x.strokeStyle = C.ink; x.stroke();
      x.fillStyle = C.ink; x.textAlign = 'center'; x.fillText('NOT FOR LINKEDIN', 2, 8); x.letterSpacing = '0px';
      x.restore();
    }
    x.restore();
  }

  // The video: side A builds, holds, flips like a card, side B builds, holds
  const FLIP_AT = END + 1.1, FLIP_LEN = .6, B_AT = FLIP_AT + FLIP_LEN, SEQ_END = B_AT + END + 2;
  function sequence(x, R, T, img) {
    if (T < FLIP_AT) return draw(x, R, Math.min(T, END), img, 'a');
    if (T >= B_AT) return draw(x, R, Math.min(T - B_AT, END), img, 'b');
    const p = (T - FLIP_AT) / FLIP_LEN, sx = Math.max(.002, Math.abs(Math.cos(p * Math.PI)));
    x.fillStyle = '#0B0A09'; x.fillRect(0, 0, W, H);
    x.save(); x.translate(W / 2, 0); x.scale(sx, 1); x.translate(-W / 2, 0);
    p < .5 ? draw(x, R, END, img, 'a') : draw(x, R, 0, img, 'b');
    x.restore();
  }

  // Logos come in as SVG strings; turn them into images the canvas can draw
  const loadImages = R => Promise.all(Object.entries(R.logos || {}).map(([k, svg]) => new Promise(res => {
    const im = new Image(), src = svg.includes('xmlns=') ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    im.onload = () => res([k, im]); im.onerror = () => res([k, null]);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  }))).then(Object.fromEntries);

  // Play on a canvas; resolves when it finishes. side 'a' / 'b' plays that side's build-up (plus hold seconds),
  // side 'seq' plays A -> flip -> B. Returns { done, stop }.
  const play = (canvas, R, img, hold = 0, side = 'a') => {
    const x = canvas.getContext('2d'), end = side === 'seq' ? SEQ_END : END + hold; let raf = 0, stopped = false, t0 = 0;
    const done = new Promise(res => {
      const tick = now => {
        if (stopped) return res();
        t0 = t0 || now; const t = (now - t0) / 1000;
        side === 'seq' ? sequence(x, R, t, img) : draw(x, R, Math.min(t, END), img, side);
        if (t >= end) return res();
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    return { done, stop: () => { stopped = true; cancelAnimationFrame(raf); } };
  };

  root.CookedRecap = { W, H, END, SEQ_END, draw, sequence, play, loadImages, factory };
})(window);
