// Cooked backgrounds — shared contract.
//
// Every background file calls registerBg({...}) once per background it defines.
//
//   id       unique kebab-case string, e.g. 'kitchen-eggs'
//   name     short human name, e.g. 'Egg Rain'
//   palette  one of the keys of COOKED_FL below (cream, cobalt, charcoal) — sets --bg / --ink / --acc on the slide
//   render(root, c)
//            root: an empty <div> that fills the slide (position:absolute; inset:0; overflow:hidden;
//                  container-type:size). Size everything relative to it: SVG with a viewBox +
//                  preserveAspectRatio="xMidYMid slice", or cqw / cqh / cqmin units. Never vw/vh/px
//                  layout, the same background is shown full-screen AND as a small gallery tile.
//            c:    { bg, ink, acc, P } — the slide's three colours, and P = the whole palette
//                  (P.orange, P.butter, P.cream, P.charcoal, P.cobalt, P.mint) for extra object colours.
//
// Rules: deterministic (seeded, no Math.random), no external assets, no emoji or unicode glyphs
// as objects (authored SVG only), and keep the centre text zone (roughly x 22–78%, y 32–68%)
// readable — only big quiet shapes may pass behind it. Scope any CSS with the bg's id class.
// Motion is welcome but slow, and must stop under prefers-reduced-motion.
// Kitchen Heat · Receipt Paper. Cream paper, cast-iron print, one spot of sizzle orange.
window.COOKED_PALETTE = {
  orange:   '#FF4D00',   // Sizzle Orange
  butter:   '#FFE047',   // Melted Butter
  cream:    '#FAF5E8',   // Receipt Cream
  charcoal: '#141210',   // Cast-Iron Charcoal
  cobalt:   '#1E3AFF',   // Gas-Burner Cobalt
  mint:     '#A7F3B5',   // Herb Mint
};
// [background, text, accent] per palette key — every pair is high contrast
// (charcoal on cream 17:1, cream on charcoal 17:1, orange/cobalt accents are display-size only)
window.COOKED_FL = {
  cream:    ['#FAF5E8', '#141210', '#FF4D00'],
  cobalt:   ['#FAF5E8', '#141210', '#1E3AFF'],
  charcoal: ['#141210', '#FAF5E8', '#FFE047'],
};
window.COOKED_BG = [];
window.registerBg = def => { window.COOKED_BG.push(def); };
// Small seeded RNG backgrounds can share: const r = cookedRng(42); r() -> 0..1
window.cookedRng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// Mount helper used by the deck and the gallery
window.mountBg = (slide, def) => {
  const [bg, ink, acc] = COOKED_FL[def.palette];
  slide.style.setProperty('--bg', bg); slide.style.setProperty('--ink', ink); slide.style.setProperty('--acc', acc);
  const root = document.createElement('div');
  root.className = 'bg-root bg-' + def.id;
  root.style.cssText = 'position:absolute;inset:0;overflow:hidden;container-type:size;pointer-events:none';
  slide.prepend(root);
  def.render(root, { bg, ink, acc, P: COOKED_PALETTE });
  addMotion(root, def.id);
  return root;
};

// ---------- Shared motion layer ("Float") ----------
// Every background gets: the whole scene slowly breathing/drifting, small objects floating
// and tilting on their own timing, big hero objects swaying gently. Objects are the <g>
// groups each background draws; they get wrapped in a new <g> so the motion never fights
// a transform the background already set. Bare shapes (clock ticks, pixel grids) stay put
// so shapes built from many pieces don't fall apart.
(() => {
  const css = document.createElement('style');
  css.textContent = `
    .bg-root > svg { transform-origin: 50% 50%; animation: cm-breathe 18s ease-in-out infinite alternate; }
    .cm-obj { transform-box: fill-box; transform-origin: 50% 50%; }
    @keyframes cm-breathe { from { transform: scale(1.02); } to { transform: scale(1.07) translate(-1.2%, -1.4%); } }
    @keyframes cm-float {
      from { transform: translate(calc(var(--ax) * -1), var(--ay)) rotate(calc(var(--r) * -1)); }
      to   { transform: translate(var(--ax), calc(var(--ay) * -1)) rotate(var(--r)); }
    }
    @media (prefers-reduced-motion: reduce) { .bg-root > svg, .cm-obj { animation: none !important; } }`;
  document.head.appendChild(css);
})();
window.addMotion = (root, id) => {
  const svg = root.querySelector('svg');
  if (!svg) return;
  let seed = 7; for (const ch of id) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647;
  const r = cookedRng(seed || 1), lerp = (a, b) => a + r() * (b - a);
  const vb = svg.viewBox.baseVal, area = (vb && vb.width * vb.height) || 1600 * 1000;
  const objects = [];
  for (const el of [...svg.children]) {
    if (el.tagName !== 'g') continue;
    const kids = [...el.children].filter(k => k.tagName === 'g');
    // A big container of many groups (wallpaper tiles, coin piles): move its groups instead
    if (el.children.length > 8 && kids.length > 4) objects.push(...kids); else objects.push(el);
  }
  objects.forEach(el => {
    let b; try { b = el.getBBox(); } catch (e) { return; }
    if (!b.width || !b.height) return;
    const share = (b.width * b.height) / area;
    if (share > .6) return;                        // full-bleed layers: only the scene moves
    const big = share > .12, k = big ? .6 : 1;      // hero objects move less, and slower
    const w = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    w.setAttribute('class', 'cm-obj');
    w.style.setProperty('--ax', ((r() * 8 - 4) * k).toFixed(1) + 'px');
    w.style.setProperty('--ay', (lerp(10, 24) * k).toFixed(1) + 'px');
    w.style.setProperty('--r', (lerp(3, 7) * k * (r() < .5 ? -1 : 1)).toFixed(1) + 'deg');
    const dur = lerp(3.2, 6.6) / k;
    w.style.animation = `cm-float ${dur.toFixed(2)}s ease-in-out ${(-r() * dur * 2).toFixed(2)}s infinite alternate`;
    el.replaceWith(w); w.appendChild(el);
  });
};
