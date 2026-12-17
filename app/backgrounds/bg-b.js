// Cooked backgrounds, set B: "Code & agents".
// Four distinct compositions: a cascading terminal pile, a field of drifting chat bubbles,
// a giant brace frame with scattered cursors, and a pixel-mosaic mouse pointer.
// All objects are authored SVG. Deterministic via cookedRng. Motion stops under reduced motion.
(function () {
  const SVG_OPEN = '<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0;width:100%;height:100%;display:block">';
  const f = n => Math.round(n * 10) / 10;
  const reduce = id => `@media (prefers-reduced-motion: reduce){.bg-${id} *{animation:none!important}}`;
  const fb = 'transform-box:fill-box;transform-origin:center';

  // ---------- shared objects ----------
  // terminal window with traffic-light dots, code bars and a block cursor
  function terminal(r, o) {
    const { x, y, w, h, fill, line, edge, rot, dots, cursor } = o;
    const bar = 58;
    let s = `<g transform="rotate(${f(rot)} ${f(x + w / 2)} ${f(y + h / 2)})">`;
    s += `<rect x="${f(x)}" y="${f(y)}" width="${w}" height="${h}" rx="24" fill="${fill}" stroke="${edge}" stroke-width="10"/>`;
    s += `<rect x="${f(x)}" y="${f(y + bar)}" width="${w}" height="6" fill="${line}" opacity=".9"/>`;
    dots.forEach((d, i) => { s += `<circle cx="${f(x + 34 + i * 34)}" cy="${f(y + bar / 2 + 2)}" r="11" fill="${d}"/>`; });
    let ly = y + bar + 34, n = 0;
    while (ly < y + h - 34 && n < 7) {
      const ind = [0, 0, 1, 2, 1, 0][Math.floor(r() * 6)] * 30;
      const lw = 60 + r() * (w - 140 - ind);
      s += `<rect x="${f(x + 30 + ind)}" y="${f(ly)}" width="${f(lw)}" height="16" rx="8" fill="${line}"/>`;
      if (r() < .45) s += `<rect x="${f(x + 30 + ind + lw + 14)}" y="${f(ly)}" width="${f(30 + r() * 50)}" height="16" rx="8" fill="${line}" opacity=".45"/>`;
      ly += 36; n++;
    }
    if (cursor) s += `<g class="blink"><rect x="${f(x + 30)}" y="${f(ly - 4)}" width="22" height="26" fill="${line}"/></g>`;
    return s + '</g>';
  }
  // chat bubble path with a tail at the bottom-left or bottom-right
  function bubblePath(x, y, w, h, rad, right) {
    const b = y + h;
    const top = `M${f(x + rad)} ${f(y)}H${f(x + w - rad)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + rad)}V${f(b - rad)}Q${f(x + w)} ${f(b)} ${f(x + w - rad)} ${f(b)}`;
    const tail = right
      ? `H${f(x + w - 40)}L${f(x + w - 20)} ${f(b + 40)}L${f(x + w - 78)} ${f(b)}`
      : `H${f(x + 78)}L${f(x + 20)} ${f(b + 40)}L${f(x + 40)} ${f(b)}`;
    return `${top}${tail}H${f(x + rad)}Q${f(x)} ${f(b)} ${f(x)} ${f(b - rad)}V${f(y + rad)}Q${f(x)} ${f(y)} ${f(x + rad)} ${f(y)}Z`;
  }
  // classic mouse pointer (arrow) as a path, tip at 0,0, ~ 64 x 100 units before scale
  const POINTER = 'M0 0V78L20 60L34 92L50 85L36 54H62Z';
  // I-beam text cursor centred at 0,0
  const IBEAM = 'M-16 -40H16M0 -40V40M-16 40H16';

  // ================= 1. Terminal Pile (ink) =================
  registerBg({
    id: 'code-terminal-pile',
    name: 'Terminal Pile',
    palette: 'charcoal',
    render(root, c) {
      const P = c.P, r = cookedRng(1307);
      const id = 'code-terminal-pile';
      const fills = [P.orange, P.cream, P.butter, P.cream, P.charcoal, P.orange, P.butter, P.cream];
      const lineFor = fl => (fl === P.charcoal || fl === P.orange) ? P.cream : P.charcoal;
      const dotSets = { [P.orange]: [P.butter, P.cream, P.cream], [P.charcoal]: [P.orange, P.butter, P.cream], default: [P.orange, P.charcoal, P.charcoal] };
      let s = '';
      // quiet giant outline window hanging off the top edge (visible in portrait too)
      s += `<g opacity=".38"><rect x="430" y="-210" width="740" height="420" rx="34" fill="none" stroke="${c.acc}" stroke-width="7"/>`;
      s += `<line x1="430" y1="150" x2="1170" y2="150" stroke="${c.acc}" stroke-width="7"/>`;
      [0, 1, 2].forEach(i => { s += `<circle cx="${480 + i * 50}" cy="182" r="14" fill="none" stroke="${c.acc}" stroke-width="6"/>`; });
      s += '</g>';
      // prompt chevron + blinking cursor sitting in the top band
      s += `<path d="M660 236L700 262L660 288" fill="none" stroke="${P.butter}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<rect x="726" y="270" width="170" height="18" rx="9" fill="${P.cream}" opacity=".85"/>`;
      s += `<g class="blink"><rect x="912" y="236" width="30" height="52" fill="${P.cream}"/></g>`;
      // token chips scattered in the top band
      [[180, 70, -8, P.butter], [1300, 120, 6, P.orange], [1080, 40, -4, P.cream]].forEach(([x, y, rot, col]) => {
        s += `<g transform="rotate(${rot} ${x + 80} ${y + 26})"><rect x="${x}" y="${y}" width="160" height="52" rx="26" fill="${col}"/>`;
        s += `<circle cx="${x + 28}" cy="${y + 26}" r="11" fill="${P.charcoal}"/><rect x="${x + 52}" y="${y + 18}" width="${80}" height="16" rx="8" fill="${P.charcoal}"/></g>`;
      });
      // the pile: windows cascading diagonally, rising left to right, cropped bottom + right
      let pile = '';
      for (let i = 0; i < 8; i++) {
        const fill = fills[i];
        const x = -170 + i * 225 + (r() - .5) * 30;
        const y = 860 - i * 30 - (i > 5 ? (i - 5) * 70 : 0) + (r() - .5) * 20;
        pile += `<g class="pop" style="animation-delay:${(i * .7).toFixed(1)}s">` + terminal(r, {
          x, y, w: 430, h: 300, fill, line: lineFor(fill), edge: c.bg, rot: (r() - .5) * 8,
          dots: dotSets[fill] || dotSets.default, cursor: i === 4 || i === 7,
        }) + '</g>';
      }
      s += pile;
      const css = `.bg-${id} .blink{animation:cb-blink 1.1s steps(1) infinite}
.bg-${id} .pop{${fb};animation:cb-bob 7s ease-in-out infinite alternate}
@keyframes cb-blink{50%{opacity:0}}
@keyframes cb-bob{to{transform:translateY(-10px)}}${reduce(id)}`;
      root.innerHTML = `<style>${css}</style>${SVG_OPEN}${s}</svg>`;
    },
  });

  // ================= 2. Chat Drift (mint) =================
  registerBg({
    id: 'code-chat-drift',
    name: 'Chat Drift',
    palette: 'cobalt',
    render(root, c) {
      const P = c.P, r = cookedRng(4242);
      const id = 'code-chat-drift';
      const styles = [
        { fill: P.orange, ink: P.cream },
        { fill: P.charcoal, ink: P.butter },
        { fill: P.cream, ink: P.charcoal },
        { fill: P.charcoal, ink: P.cream },
        { fill: 'none', ink: P.charcoal, stroke: P.charcoal },
        { fill: P.butter, ink: P.charcoal, stroke: P.charcoal },
      ];
      let s = '';
      // one huge quiet outline bubble behind the title
      s += `<path d="${bubblePath(250, 190, 1100, 560, 90, false)}" fill="none" stroke="${P.cream}" stroke-width="10" opacity=".9"/>`;
      // jittered grid of bubbles, skipping the text zone
      let k = 0;
      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 9; col++) {
          const cx = col * 185 + 40 + (row % 2) * 90 + (r() - .5) * 70;
          const cy = row * 180 + 30 + (r() - .5) * 60;
          const w = 120 + r() * 85, h = 78 + r() * 40;
          const x = cx - w / 2, y = cy - h / 2;
          const inZone = x + w > 330 && x < 1270 && y + h > 270 && y < 735;
          if (inZone || r() < .18) { r(); r(); continue; }
          const st = styles[Math.floor(r() * styles.length)];
          const right = r() < .5, rot = (r() - .5) * 14;
          let b = `<path d="${bubblePath(x, y, w, h, Math.min(34, h / 2), right)}" fill="${st.fill}"${st.stroke ? ` stroke="${st.stroke}" stroke-width="7" stroke-linejoin="round"` : ''}/>`;
          if (r() < .45) { // typing dots
            for (let d = 0; d < 3; d++) b += `<circle class="td" style="animation-delay:${(d * .25).toFixed(2)}s" cx="${f(x + w / 2 + (d - 1) * 30)}" cy="${f(y + h / 2)}" r="10" fill="${st.ink}"/>`;
          } else { // message bars
            const lines = h > 105 ? 3 : 2;
            for (let l = 0; l < lines; l++) {
              const bw = (w - 56) * (l === lines - 1 ? .45 + r() * .3 : .8 + r() * .2);
              b += `<rect x="${f(x + 28)}" y="${f(y + 22 + l * 26)}" width="${f(bw)}" height="14" rx="7" fill="${st.ink}"/>`;
            }
          }
          const dur = (9 + r() * 6).toFixed(1), del = (-r() * 8).toFixed(1);
          s += `<g class="drift" style="animation-duration:${dur}s;animation-delay:${del}s"><g transform="rotate(${f(rot)} ${f(cx)} ${f(cy)})">${b}</g></g>`;
          k++;
        }
      }
      const css = `.bg-${id} .drift{${fb};animation:cd-up 11s ease-in-out infinite alternate}
.bg-${id} .td{animation:cd-dot 1.4s ease-in-out infinite}
@keyframes cd-up{to{transform:translateY(-22px)}}
@keyframes cd-dot{50%{opacity:.25}}${reduce(id)}`;
      root.innerHTML = `<style>${css}</style>${SVG_OPEN}${s}</svg>`;
    },
  });

  // ================= 3. Brace Frame (violet) =================
  registerBg({
    id: 'code-brace-frame',
    name: 'Brace Frame',
    palette: 'charcoal',
    render(root, c) {
      const P = c.P, r = cookedRng(777);
      const id = 'code-brace-frame';
      const brace = (dx, mirror) => {
        const X = v => mirror ? 1600 - v : v;
        return `M${X(300 + dx)} -80C${X(150 + dx)} -80 ${X(160 + dx)} 40 ${X(160 + dx)} 170L${X(160 + dx)} 370C${X(160 + dx)} 455 ${X(130 + dx)} 500 ${X(40 + dx)} 500C${X(130 + dx)} 500 ${X(160 + dx)} 545 ${X(160 + dx)} 630L${X(160 + dx)} 830C${X(160 + dx)} 960 ${X(150 + dx)} 1080 ${X(300 + dx)} 1080`;
      };
      let s = '';
      // braces: flat offset shadow (pink) + lime face, cropped at the edges
      [false, true].forEach(m => {
        s += `<path d="${brace(m ? -24 : 24, m)}" fill="none" stroke="${P.orange}" stroke-width="78" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 18)"/>`;
        s += `<path d="${brace(0, m)}" fill="none" stroke="${c.acc}" stroke-width="78" stroke-linecap="round" stroke-linejoin="round"/>`;
      });
      // scattered cursors and brackets in the top + bottom bands
      const kinds = ['ibeam', 'block', 'pointer', 'angleL', 'angleR', 'slash', 'block', 'pointer'];
      const placed = [];
      const tryPlace = (y0, y1) => {
        for (let t = 0; t < 40; t++) {
          const x = 300 + r() * 1000, y = y0 + r() * (y1 - y0);
          if (placed.every(([px, py]) => Math.hypot(px - x, py - y) > 120)) { placed.push([x, y]); return [x, y]; }
        }
        return null;
      };
      const objs = [];
      for (let i = 0; i < 11; i++) { const p = tryPlace(50, 250); if (p) objs.push(p); }
      for (let i = 0; i < 11; i++) { const p = tryPlace(760, 950); if (p) objs.push(p); }
      objs.forEach(([x, y], i) => {
        const kind = kinds[Math.floor(r() * kinds.length)];
        const rot = f((r() - .5) * 40), sc = f(.8 + r() * .7);
        const col = [P.cream, c.acc, P.cream, P.orange][Math.floor(r() * 4)];
        let o = '';
        if (kind === 'ibeam') o = `<path d="${IBEAM}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round"/>`;
        else if (kind === 'block') o = `<g class="blink" style="animation-delay:${f(r() * 1.2)}s"><rect x="-16" y="-28" width="32" height="56" fill="${col}"/></g>`;
        else if (kind === 'pointer') o = `<path d="${POINTER}" transform="translate(-28 -44)" fill="${P.cream}" stroke="${P.charcoal}" stroke-width="7" stroke-linejoin="round"/>`;
        else if (kind === 'angleL') o = `<path d="M18 -32L-18 0L18 32" fill="none" stroke="${col}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`;
        else if (kind === 'angleR') o = `<path d="M-18 -32L18 0L-18 32" fill="none" stroke="${col}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`;
        else o = `<path d="M14 -34L-14 34" fill="none" stroke="${col}" stroke-width="13" stroke-linecap="round"/>`;
        s += `<g class="float" style="animation-delay:${f(-r() * 6)}s"><g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${sc})">${o}</g></g>`;
      });
      const css = `.bg-${id} .blink{animation:bf-blink 1.2s steps(1) infinite}
.bg-${id} .float{${fb};animation:bf-float 8s ease-in-out infinite alternate}
@keyframes bf-blink{50%{opacity:0}}
@keyframes bf-float{to{transform:translate(6px,-12px) rotate(4deg)}}${reduce(id)}`;
      root.innerHTML = `<style>${css}</style>${SVG_OPEN}${s}</svg>`;
    },
  });

  // ================= 4. Pixel Pointer (lime) =================
  registerBg({
    id: 'code-pixel-pointer',
    name: 'Pixel Pointer',
    palette: 'cream',
    render(root, c) {
      const P = c.P, r = cookedRng(9001);
      const id = 'code-pixel-pointer';
      // 1 = outline, 2 = fill
      const MAP = [
        '1', '11', '121', '1221', '12221', '122221', '1222221', '12222221', '122222221',
        '1222222221', '12222211111', '1221221', '121 1221', '11  1221', '1    1221', '     1221', '      11',
      ];
      const CELL = 32, SQ = 40, TX = 840, TY = 590;
      let s = '';
      // faint pixel grid dots in the outer bands only (quiet texture)
      for (let gy = 23; gy < 1000; gy += 92) {
        for (let gx = 23; gx < 1600; gx += 92) {
          const inZone = gx > 330 && gx < 1270 && gy > 290 && gy < 710;
          if (!inZone) s += `<rect x="${gx - 4}" y="${gy - 4}" width="8" height="8" fill="${P.charcoal}" opacity=".14"/>`;
        }
      }
      // loading bar of pixels in the top band
      const LB = 12;
      for (let i = 0; i < LB; i++) {
        const x = 524 + i * 46;
        s += `<rect x="${x}" y="140" width="${SQ}" height="${SQ}" fill="none" stroke="${P.charcoal}" stroke-width="5"/>`;
        s += `<rect class="load" style="animation-delay:${f(i * .35)}s" x="${x + 8}" y="148" width="${SQ - 16}" height="${SQ - 16}" fill="${c.acc}"/>`;
      }
      // pixel sparkles (plus shapes)
      const plus = (x, y, col, cs) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]
        .map(([a, b]) => `<rect x="${x + a * cs}" y="${y + b * cs}" width="${cs - 4}" height="${cs - 4}" fill="${col}"/>`).join('');
      [[180, 160, P.orange, 30], [1380, 230, c.acc, 24], [260, 820, c.acc, 26], [1090, 70, P.orange, 20], [120, 520, P.orange, 22], [610, 880, P.orange, 24]]
        .forEach(([x, y, col, cs], i) => { s += `<g class="tw" style="animation-delay:${f(i * .9)}s">${plus(x, y, col, cs)}</g>`; });
      // stray pixels breaking off the pointer
      for (let i = 0; i < 26; i++) {
        const x = TX - 140 + r() * 640, y = 640 + r() * 360;
        if (x < 1270 && y < 700) continue;
        const sz = [14, 20, 28][Math.floor(r() * 3)];
        s += `<rect x="${f(x)}" y="${f(y)}" width="${sz}" height="${sz}" fill="${[c.acc, P.orange, P.charcoal][Math.floor(r() * 3)]}"/>`;
      }
      // the giant pointer mosaic, tip pointing at the title, cropped bottom
      let pt = '';
      MAP.forEach((row, ry) => {
        [...row].forEach((ch, rx) => {
          if (ch === ' ') return;
          const col = ch === '1' ? P.charcoal : P.cream;
          pt += `<rect x="${TX + rx * CELL}" y="${TY + ry * CELL}" width="${CELL + 1}" height="${CELL + 1}" fill="${col}"/>`;
        });
      });
      // flat offset shadow of the mosaic in violet
      s += `<g transform="translate(${CELL / 2} ${CELL / 2})" fill="${c.acc}">${pt.replace(/fill="[^"]+"/g, '')}</g>`;
      s += `<g class="bob">${pt}</g>`;
      const css = `.bg-${id} .bob{${fb};animation:pp-bob 6s ease-in-out infinite alternate}
.bg-${id} .load{animation:pp-load 4.2s steps(1) infinite}
.bg-${id} .tw{${fb};animation:pp-tw 3.6s ease-in-out infinite}
@keyframes pp-bob{to{transform:translate(-10px,-10px)}}
@keyframes pp-load{0%{opacity:0}30%{opacity:1}92%{opacity:1}}
@keyframes pp-tw{50%{transform:scale(.6);opacity:.5}}${reduce(id)}`;
      root.innerHTML = `<style>${css}</style>${SVG_OPEN}${s}</svg>`;
    },
  });
})();
