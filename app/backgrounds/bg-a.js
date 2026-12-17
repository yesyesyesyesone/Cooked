// Cooked backgrounds — set A: "Kitchen chaos".
// Four flat, sticker-style kitchen compositions. See registry.js for the contract.
(function () {
  // ---- frame + helpers -----------------------------------------------------
  const W = 1600, H = 1000;
  // centre text zone in viewBox units (x 22–78%, y 32–68%)
  const Z = { x0: 352, x1: 1248, y0: 320, y1: 680 };
  const hitsZone = (x, y, r) => x + r > Z.x0 && x - r < Z.x1 && y + r > Z.y0 && y - r < Z.y1;
  const f = n => Math.round(n * 10) / 10;
  const svgOpen = extra =>
    `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" ` +
    `style="position:absolute;inset:0;width:100%;height:100%;display:block" ${extra || ''}>`;
  const at = (x, y, rot, s) => `translate(${f(x)} ${f(y)}) rotate(${f(rot || 0)}) scale(${s || 1})`;

  // ---- authored objects (each drawn around 0,0) ----------------------------
  const EGG = 'M-50,-6 C-55,-38 -22,-58 6,-52 C24,-48 30,-58 46,-46 C62,-32 56,-12 54,4 ' +
              'C52,30 34,52 4,50 C-14,49 -22,56 -36,46 C-50,36 -48,14 -50,-6Z';
  const egg = (x, y, rot, s, white, yolk, ink, sw) =>
    `<g transform="${at(x, y, rot, s)}">` +
      `<path d="${EGG}" fill="${white}" stroke="${ink}" stroke-width="${f(sw / s)}" stroke-linejoin="round"/>` +
      `<circle cx="4" cy="-2" r="21" fill="${yolk}" stroke="${ink}" stroke-width="${f(sw / s)}"/>` +
      `<ellipse cx="-3" cy="-9" rx="6" ry="4" fill="${white}" transform="rotate(-30 -3 -9)"/>` +
    `</g>`;
  const eggOutline = (x, y, rot, s, col, sw) =>
    `<g transform="${at(x, y, rot, s)}" fill="none" stroke="${col}" stroke-width="${f(sw / s)}" stroke-linejoin="round">` +
      `<path d="${EGG}"/><circle cx="4" cy="-2" r="21"/>` +
    `</g>`;

  const TOAST = 'M-80,78 L-80,-18 C-104,-30 -108,-82 -66,-94 C-40,-101 -20,-88 0,-88 ' +
                'C20,-88 40,-101 66,-94 C108,-82 104,-30 80,-18 L80,78 Q80,90 68,90 L-68,90 Q-80,90 -80,78Z';
  const toast = (x, y, rot, s, crust, crumb, ink, sw, burnt) =>
    `<g transform="${at(x, y, rot, s)}">` +
      `<path d="${TOAST}" fill="${crust}" stroke="${ink}" stroke-width="${f(sw / s)}" stroke-linejoin="round"/>` +
      `<path d="${TOAST}" fill="${crumb}" transform="scale(0.78) translate(0 4)"/>` +
      (burnt
        ? `<path d="M-46,-34 L34,-54 M-50,8 L44,-16 M-46,50 L40,28" fill="none" stroke="${burnt}" stroke-width="${f(16 / s)}" stroke-linecap="round"/>`
        : `<path d="M-30,-20 l12,8 M10,30 l12,8 M20,-40 l10,10" stroke="${ink}" stroke-width="${f(sw / s)}" stroke-linecap="round" opacity="0.5"/>`) +
    `</g>`;

  const spatula = (x, y, rot, s, head, handle, ink, sw) =>
    `<g transform="${at(x, y, rot, s)}" stroke="${ink}" stroke-width="${f(sw / s)}" stroke-linejoin="round" stroke-linecap="round">` +
      `<rect x="-11" y="20" width="22" height="150" rx="11" fill="${handle}"/>` +
      `<path d="M-46,-70 Q-48,-92 -26,-92 L26,-92 Q48,-92 46,-70 L36,10 Q34,26 18,26 L-18,26 Q-34,26 -36,10Z" fill="${head}"/>` +
      `<path d="M-18,-66 L-16,0 M0,-66 L0,0 M18,-66 L16,0" fill="none"/>` +
    `</g>`;

  const FLAME = 'M0,0 C-46,0 -60,-40 -40,-80 C-30,-100 -34,-124 -22,-150 C-6,-120 4,-110 10,-130 ' +
                'C30,-100 56,-70 46,-34 C40,-10 24,0 0,0Z';
  const FLAME_IN = 'M0,0 C-22,0 -30,-22 -20,-44 C-14,-56 -12,-66 -6,-78 C4,-62 20,-50 22,-28 C24,-10 14,0 0,0Z';
  const flame = (x, y, s, outer, inner, ink, sw) =>
    `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><g class="fl">` +
      `<path d="${FLAME}" fill="${outer}" stroke="${ink}" stroke-width="${f(sw / s)}" stroke-linejoin="round"/>` +
      `<path d="${FLAME_IN}" fill="${inner}"/>` +
    `</g></g>`;

  const chefHat = (x, y, rot, s, fill, band, ink, sw) =>
    `<g transform="${at(x, y, rot, s)}" stroke="${ink}" stroke-width="${f(sw / s)}" stroke-linejoin="round">` +
      `<path d="M-56,20 C-96,14 -100,-46 -60,-56 C-58,-96 -10,-110 4,-80 C20,-112 76,-100 66,-52 ` +
        `C104,-42 96,16 56,20Z" fill="${fill}"/>` +
      `<rect x="-56" y="16" width="112" height="44" rx="6" fill="${band}"/>` +
      `<path d="M-20,22 L-20,54 M20,22 L20,54" fill="none"/>` +
    `</g>`;

  const STEAM = 'M0,0 C-34,-30 34,-56 0,-88 C-34,-120 34,-146 0,-178';
  const steam = (x, y, rot, s, col, sw, delay) =>
    `<g transform="${at(x, y, rot, s)}"><g class="st"${delay ? ` style="animation-delay:${delay}s"` : ''}>` +
      `<path d="${STEAM}" fill="none" stroke="${col}" stroke-width="${f(sw / s)}" stroke-linecap="round"/>` +
    `</g></g>`;

  const style = (id, css) => `<style>${css}
@media (prefers-reduced-motion: reduce){.bg-${id} *{animation:none!important}}</style>`;

  // ======================================================================
  // 1. EGG RAIN — dozens of fried eggs scattered at random sizes/rotations
  // ======================================================================
  registerBg({
    id: 'kitchen-egg-rain',
    name: 'Egg Rain',
    palette: 'cream',
    render(root, c) {
      const r = cookedRng(7311);
      const P = c.P;
      const placed = [];
      let out = '';
      let tries = 0;
      while (placed.length < 46 && tries < 4000) {
        tries++;
        const s = 0.45 + Math.pow(r(), 2.2) * 1.35;           // mostly small, a few big
        const rad = 56 * s;
        const x = -40 + r() * (W + 80);
        const y = -40 + r() * (H + 80);
        if (hitsZone(x, y, rad + 14)) continue;
        if (placed.some(p => Math.hypot(p.x - x, p.y - y) < (p.rad + rad) * 0.82)) continue;
        placed.push({ x, y, rad, s, rot: r() * 360, kind: r() });
      }
      // fewer in the tiny portrait-visible column is bad: placement is uniform so it gets its share
      placed.sort((a, b) => a.s - b.s).forEach((p, i) => {
        const delay = -(i * 0.37 % 9).toFixed(2);
        const dur = (7 + (i % 5)).toFixed(1);
        let inner;
        if (p.kind < 0.16) inner = eggOutline(0, 0, p.rot, p.s, P.cream, 5);
        else if (p.kind < 0.26) inner = egg(0, 0, p.rot, p.s, P.cream, P.charcoal, P.charcoal, 5); // weird yolk
        else inner = egg(0, 0, p.rot, p.s, P.cream, P.butter, P.charcoal, 5);
        out += `<g transform="translate(${f(p.x)} ${f(p.y)})"><g class="bob" style="animation-delay:${delay}s;animation-duration:${dur}s">${inner}</g></g>`;
      });
      // one huge, quiet outlined egg behind the title
      const hero = eggOutline(800, 500, -8, 8.2, P.cream, 7);
      root.innerHTML =
        style('kitchen-egg-rain',
          `.bg-kitchen-egg-rain .bob{transform-box:fill-box;transform-origin:center;animation:ker-bob 8s ease-in-out infinite alternate}
@keyframes ker-bob{from{transform:translateY(-8px) rotate(-4deg)}to{transform:translateY(10px) rotate(5deg)}}`) +
        svgOpen() +
          `<rect width="${W}" height="${H}" fill="${c.bg}"/>` +
          `<g opacity="0.22">${hero}</g>` +
          out +
        `</svg>`;
    },
  });

  // ======================================================================
  // 2. HOT PAN — one giant frying pan rising from the bottom, flame row behind
  // ======================================================================
  registerBg({
    id: 'kitchen-hot-pan',
    name: 'Hot Pan',
    palette: 'cream',
    render(root, c) {
      const r = cookedRng(4242);
      const P = c.P;
      const SW = 7;
      // flame row along the bottom edge (behind pan)
      let flames = '';
      for (let i = 0, x = -60; x < W + 80; i++) {
        const s = 0.9 + r() * 0.9;
        const outer = i % 3 === 1 ? P.charcoal : P.orange;
        flames += `<g style="--d:${(-r() * 2).toFixed(2)}s">` +
          flame(x, H + 20, s, outer, P.cream, P.charcoal, SW) + `</g>`;
        x += 70 + r() * 50;
      }
      // the pan: centre bottom, top edge sits just under the text zone
      const cx = 800, cy = 1205, R = 500;
      const ha = -22 * Math.PI / 180;
      const hx = cx + Math.cos(ha) * (R - 20), hy = cy + Math.sin(ha) * (R - 20);
      const pan =
        `<g transform="translate(${f(hx)} ${f(hy)}) rotate(-22)">` +
          `<rect x="0" y="-40" width="560" height="80" rx="40" fill="${P.charcoal}"/>` +
          `<rect x="40" y="-26" width="480" height="52" rx="26" fill="${P.charcoal}"/>` +
          `<circle cx="470" cy="0" r="12" fill="${P.charcoal}"/>` +
        `</g>` +
        `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${P.charcoal}"/>` +
        `<circle cx="${cx}" cy="${cy}" r="${R - 46}" fill="${P.charcoal}"/>` +
        `<circle cx="${cx}" cy="${cy}" r="${R - 86}" fill="none" stroke="${P.charcoal}" stroke-width="4" opacity="0.35"/>` +
        egg(650, 872, -12, 1.55, P.cream, P.butter, P.charcoal, SW) +
        egg(935, 885, 24, 1.35, P.cream, P.butter, P.charcoal, SW) +
        `<path d="M700,975 q40,-20 80,0 t80,0 t80,0" fill="none" stroke="${P.orange}" stroke-width="26" stroke-linecap="round"/>`;

      // top band: steam rising off the pan, a flying spatula, a chef hat knocked off
      const top =
        steam(700, 290, -6, 1.15, P.charcoal, 12) +
        steam(800, 260, 4, 1.35, P.charcoal, 12) +
        steam(900, 290, 10, 1.1, P.charcoal, 12) +
        spatula(230, 150, 128, 1.25, P.orange, P.charcoal, P.charcoal, SW) +
        chefHat(1390, 150, 16, 1.25, P.cream, P.cream, P.charcoal, SW) +
        eggOutline(1080, 120, 30, 0.85, P.charcoal, 6) +
        eggOutline(520, 90, -40, 0.7, P.charcoal, 6);
      // side props, cropped off the edges
      const sides =
        toast(70, 560, -18, 1.3, P.charcoal, P.cream, P.charcoal, SW, false) +
        spatula(1560, 520, -150, 1.2, P.charcoal, P.orange, P.charcoal, SW);
      root.innerHTML =
        style('kitchen-hot-pan',
          `.bg-kitchen-hot-pan .fl{transform-box:fill-box;transform-origin:50% 100%;animation:khp-fl 1.8s ease-in-out infinite alternate;animation-delay:var(--d,0s)}
.bg-kitchen-hot-pan .st{transform-box:fill-box;transform-origin:50% 100%;animation:khp-st 5s ease-in-out infinite alternate}
@keyframes khp-fl{from{transform:scale(1,0.9) skewX(-3deg)}to{transform:scale(1.04,1.08) skewX(3deg)}}
@keyframes khp-st{from{transform:translateY(6px);opacity:.75}to{transform:translateY(-10px);opacity:1}}`) +
        svgOpen() +
          `<rect width="${W}" height="${H}" fill="${c.bg}"/>` +
          flames + top + sides + pan +
        `</svg>`;
    },
  });

  // ======================================================================
  // 3. KITCHEN WALLPAPER — tiled grid of tiny icons drifting, recipe card on top
  // ======================================================================
  registerBg({
    id: 'kitchen-wallpaper',
    name: 'Kitchen Wallpaper',
    palette: 'cream',
    render(root, c) {
      const P = c.P;
      const T = 130;                 // tile size
      const SW = 5;
      let tiles = '';
      for (let j = -1; j <= Math.ceil(H / T) + 1; j++) {
        for (let i = -4; i <= Math.ceil(W / T) + 1; i++) {
          const x = i * T + (j % 2 ? T / 2 : 0) + T / 2;
          const y = j * T + T / 2;
          const m = ((i % 3) + 3) % 3;          // column phase: the drift moves exactly 3 tiles
          const jj = ((j % 4) + 4) % 4;
          const k = (m + jj * 2) % 3;
          const rot = ((m * 37 + jj * 53) % 4) * 90 + ((m + jj) % 2 ? 18 : -18);
          let ic;
          if (k === 0) ic = egg(0, 0, rot, 0.62, P.cream, P.butter, P.charcoal, SW);
          else if (k === 1) ic = toast(0, 0, rot, 0.38, P.orange, P.cream, P.orange, SW, false);
          else ic = spatula(0, 0, rot + 30, 0.36, P.charcoal, P.charcoal, P.charcoal, SW);
          const spin = (m * 2 + jj) % 4 === 0 ? ` class="sp" style="animation-delay:${-((m * 3 + jj * 5) % 12)}s"` : '';
          tiles += `<g transform="translate(${x} ${y})"><g${spin}>${ic}</g></g>`;
        }
      }
      // pattern repeats every 3 columns (k depends on i mod 3) -> drift by 3 tiles for a seamless loop
      const card =
        `<g transform="rotate(-2.5 800 500)">` +
          // tall recipe card: its edges sit well above and below the slide's words and the book stack
          `<rect x="318" y="146" width="980" height="760" rx="34" fill="${P.charcoal}"/>` +
          `<rect x="302" y="130" width="980" height="760" rx="34" fill="${P.cream}" stroke="${P.charcoal}" stroke-width="8"/>` +
          `<rect x="330" y="158" width="924" height="704" rx="20" fill="none" stroke="${P.charcoal}" stroke-width="3" stroke-dasharray="14 12" opacity="0.35"/>` +
          `<rect x="722" y="100" width="160" height="58" rx="6" fill="${P.cream}" stroke="${P.charcoal}" stroke-width="5" transform="rotate(4 802 129)"/>` +
        `</g>`;
      root.innerHTML =
        style('kitchen-wallpaper',
          `.bg-kitchen-wallpaper .drift{animation:kwp-drift 48s linear infinite}
.bg-kitchen-wallpaper .sp{transform-box:fill-box;transform-origin:center;animation:kwp-spin 12s linear infinite}
@keyframes kwp-drift{from{transform:translateX(0)}to{transform:translateX(${3 * T}px)}}
@keyframes kwp-spin{to{transform:rotate(360deg)}}`) +
        svgOpen() +
          `<rect width="${W}" height="${H}" fill="${c.bg}"/>` +
          `<g class="drift">${tiles}</g>` +
          card +
        `</svg>`;
    },
  });

  // ======================================================================
  // 4. BURNT STACK — leaning tower of toast on the left, steam ribbons across the top
  // ======================================================================
  registerBg({
    id: 'kitchen-burnt-stack',
    name: 'Burnt Stack',
    palette: 'charcoal',
    render(root, c) {
      const r = cookedRng(9001);
      const P = c.P;
      const SW = 7;
      // the tower: slices stacked bottom -> top, each overlapping the one below
      let tower = '';
      const n = 10;
      const slices = [];
      for (let i = 0; i < n; i++) slices.push({ i, y: H + 20 - i * 112, x: 160 + i * 6 + (r() - 0.5) * 32, rot: (r() - 0.5) * 12 });
      for (let q = n - 1; q >= 0; q--) {
        const { i, x, y, rot } = slices[q];
        const burnt = i % 3 === 2 || i >= n - 2;
        tower += burnt
          ? toast(x, y, rot, 1.05, P.orange, P.charcoal, P.charcoal, SW, P.butter)
          : toast(x, y, rot, 1.05, P.charcoal, P.butter, P.charcoal, SW, i === 4 ? P.charcoal : false);
      }
      // steam ribbons pouring off the top of the tower, drifting right across the top band
      let steamTop = '';
      for (let i = 0; i < 9; i++) {
        const x = 300 + i * 150 + (r() - 0.5) * 40;
        const y = 250 - (i % 2) * 40 + (r() - 0.5) * 30;
        steamTop += steam(x, y, 70 + (r() - 0.5) * 24, 1 + r() * 0.5, i % 3 === 0 ? P.butter : (i % 3 === 1 ? P.cream : P.cream), 14, (-i * 0.7).toFixed(1));
      }
      // fallen slices + crumbs on the floor, bottom-centre and right
      let floor =
        toast(690, 905, 72, 0.95, P.charcoal, P.butter, P.charcoal, SW, false) +
        toast(1010, 930, -98, 1.05, P.orange, P.charcoal, P.charcoal, SW, P.butter) +
        spatula(1400, 860, -62, 1.3, P.butter, P.orange, P.charcoal, SW) +
        chefHat(1460, 150, -14, 1.2, P.cream, P.orange, P.charcoal, SW);
      for (let i = 0; i < 26; i++) {
        const x = 560 + r() * 1000, y = 760 + r() * 240;
        if (hitsZone(x, y, 10)) continue;
        const s = 5 + r() * 9;
        floor += `<rect x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s * 0.8)}" rx="2" fill="${i % 2 ? P.butter : P.charcoal}" transform="rotate(${f(r() * 90)} ${f(x)} ${f(y)})"/>`;
      }
      root.innerHTML =
        style('kitchen-burnt-stack',
          `.bg-kitchen-burnt-stack .st{transform-box:fill-box;transform-origin:50% 100%;animation:kbs-st 6s ease-in-out infinite alternate}
.bg-kitchen-burnt-stack .tw{transform-box:fill-box;transform-origin:50% 100%;animation:kbs-tw 9s ease-in-out infinite alternate}
@keyframes kbs-st{from{transform:translateY(8px) scaleY(.94);opacity:.7}to{transform:translateY(-12px) scaleY(1.04);opacity:1}}
@keyframes kbs-tw{from{transform:rotate(-1.2deg)}to{transform:rotate(1.2deg)}}`) +
        svgOpen() +
          `<rect width="${W}" height="${H}" fill="${c.bg}"/>` +
          `<text x="800" y="640" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="900" font-size="440" ` +
            `fill="${P.charcoal}" opacity="0.14" letter-spacing="-12">BURNT</text>` +
          steamTop +
          `<g class="tw">${tower}</g>` +
          floor +
        `</svg>`;
    },
  });
})();
