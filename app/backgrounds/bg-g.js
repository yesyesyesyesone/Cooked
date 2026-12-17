// Cooked backgrounds — set G: "Agent ops", drawn for the 9:16 story card (viewBox 900 x 1600).
// Four backgrounds, each a different layout logic:
//   crew-robot-helpers     team photo: two rows of hard-hat robots on a girder under bunting, a crane bot up top
//   files-folder-avalanche folders and sheets slide down-right across the top band and pile into a heap at the bottom
//   doom-error-popups      two stepped cascades of retro error dialogs (top-left, bottom-right) + spinning loop spirals
//   danger-caution-tape    a shallow tape X across the top and the bottom bands, siren and padlock on the crossings
// Content zone kept clear: x 63–837, y 288–1280 (robot crew uses the free bottom 42% under the HELLO tag).
(function () {
  const FONT = 'Bricolage Grotesque, sans-serif';
  const YEL = '#FFE047', RED = '#ff3b5c';
  const f = n => Math.round(n * 10) / 10;
  const tf = (x, y, rot, s) => 'translate(' + f(x) + ' ' + f(y) + ')' + (rot ? ' rotate(' + f(rot) + ')' : '') + (s && s !== 1 ? ' scale(' + s + ')' : '');
  const SVG = '<svg viewBox="0 0 900 1600" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;display:block">';
  const css = (id, s) => '<style>' + s + '@media (prefers-reduced-motion: reduce){.bg-' + id + ' *{animation:none!important}}</style>';
  const txt = (s, a) => '<text font-family="' + FONT + '" font-weight="900" ' + a + '>' + s + '</text>';
  const circ = (cx, cy, r) => 'M' + f(cx - r) + ',' + f(cy) + 'a' + r + ',' + r + ' 0 1 0 ' + 2 * r + ',0a' + r + ',' + r + ' 0 1 0 ' + -2 * r + ',0Z';
  // A layer the shared motion leaves alone (its box covers the card): for things fixed in place.
  const still = inner => '<g><rect width="900" height="1600" fill="none"/>' + inner + '</g>';
  const pts = a => a.map(p => f(p[0]) + ',' + f(p[1])).join(' ');

  function gearD(R, r, n, hole) {
    let d = '';
    const st = 2 * Math.PI / n;
    for (let i = 0; i < n; i++) {
      const a = i * st;
      [[r, a], [R, a + st * 0.14], [R, a + st * 0.44], [r, a + st * 0.58]].forEach((q, j) => {
        d += (i || j ? 'L' : 'M') + f(Math.cos(q[1]) * q[0]) + ',' + f(Math.sin(q[1]) * q[0]);
      });
    }
    return d + 'Z' + (hole ? circ(0, 0, hole) : '');
  }
  const hex = r => pts([0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3) * r, Math.sin(i * Math.PI / 3) * r]));
  function nut(x, y, rot, s, col, I, bg) {
    return '<g transform="' + tf(x, y, rot, s) + '">' +
      '<polygon points="' + hex(30) + '" fill="' + col + '" stroke="' + I + '" stroke-width="' + f(6 / s) + '" stroke-linejoin="round"/>' +
      '<circle r="12" fill="' + bg + '" stroke="' + I + '" stroke-width="' + f(5 / s) + '"/></g>';
  }
  function bolt(x, y, rot, s, col, I) {
    const w = f(6 / s);
    return '<g transform="' + tf(x, y, rot, s) + '" stroke="' + I + '" stroke-width="' + w + '" stroke-linejoin="round">' +
      '<rect x="-12" y="-6" width="24" height="70" rx="4" fill="' + col + '"/>' +
      '<path d="M-12,12L12,6M-12,28L12,22M-12,44L12,38" fill="none" stroke-width="' + f(4 / s) + '"/>' +
      '<rect x="-30" y="-28" width="60" height="26" rx="7" fill="' + col + '"/></g>';
  }

  // ======================================================================
  // 1. ROBOT CREW — team photo of hard-hat helper bots filling the bottom
  // ======================================================================
  // arms: [shoulderX, shoulderY, ctrlX, ctrlY, handX, handY] for [left, right]
  const ARMS = {
    down: [[-44, -128, -74, -112, -76, -80], [44, -128, 74, -112, 76, -80]],
    wave: [[-44, -128, -74, -112, -76, -80], [44, -128, 90, -138, 84, -188]],
    hold: [[-44, -128, -84, -104, -54, -84], [44, -128, 84, -104, 54, -84]],
    up:   [[-44, -132, -88, -158, -74, -206], [44, -132, 88, -158, 74, -206]],
  };
  const LEGS = 'M-32,-62H-14V-16H-6V0H-44Q-46,-16 -32,-16ZM14,-62H32V-16Q46,-16 44,0H6V-16H14Z';
  const WRENCH = 'M-7,34V-30C-22,-34 -27,-58 -16,-72L-8,-56H8L16,-72C27,-58 22,-34 7,-30V34A7,7 0 0 1 -7,34Z';
  // feet on (0,0), ~300 tall at s=1
  function robot(o) {
    const P = o.P, I = P.charcoal, s = o.s, w = f((4 + 3 * s) / s), eye = o.eye || P.cream, A = ARMS[o.pose || 'down'];
    const aD = a => 'M' + a[0] + ',' + a[1] + 'Q' + a[2] + ',' + a[3] + ' ' + a[4] + ',' + a[5];
    const arm = a => '<path d="' + aD(a) + '" fill="none" stroke="' + I + '" stroke-width="' + f(13 + 2 * w) + '" stroke-linecap="round"/>' +
      '<path d="' + aD(a) + '" fill="none" stroke="' + o.body + '" stroke-width="13" stroke-linecap="round"/>';
    const hand = a => '<circle cx="' + a[4] + '" cy="' + a[5] + '" r="13" fill="' + o.body + '" stroke="' + I + '" stroke-width="' + w + '"/>';
    let prop = '';
    if (o.prop) {
      const h = A[o.side || 0], tr = 'translate(' + h[4] + ' ' + h[5] + ')';
      if (o.prop === 'wrench') {
        prop = '<path transform="' + tr + ' rotate(' + (o.side ? 24 : -24) + ')" d="' + WRENCH + '" fill="' + (o.propCol || P.cream) + '" stroke="' + I + '" stroke-width="' + w + '" stroke-linejoin="round"/>';
      } else if (o.prop === 'clip') {
        prop = '<g transform="' + tr + (o.side ? ' rotate(8)' : ' scale(-1 1) rotate(8)') + '" stroke="' + I + '">' +
          '<rect x="2" y="-42" width="62" height="80" rx="7" fill="' + (o.propCol || P.charcoal) + '" stroke-width="' + w + '"/>' +
          '<rect x="10" y="-32" width="46" height="60" rx="3" fill="' + P.cream + '" stroke="none"/>' +
          '<path d="M18,-14H48M18,0H48M18,14H38" stroke-width="5" stroke-linecap="round" opacity=".5"/>' +
          '<rect x="20" y="-50" width="26" height="14" rx="4" fill="' + I + '" stroke="none"/></g>';
      } else if (o.prop === 'box') {
        prop = '<rect x="-58" y="-124" width="116" height="78" rx="6" fill="' + (o.propCol || P.cream) + '" stroke="' + I + '" stroke-width="' + w + '"/>' +
          txt('TODO', 'x="0" y="-75" font-size="27" fill="' + I + '" text-anchor="middle"');
      }
    }
    let g = '<path d="' + LEGS + '" fill="' + I + '"/>' +
      '<rect x="-12" y="-176" width="24" height="26" fill="' + I + '"/>' +
      '<rect x="-42" y="-148" width="100" height="104" rx="20" fill="' + I + '"/>' +
      '<rect x="-50" y="-156" width="100" height="104" rx="20" fill="' + o.body + '" stroke="' + I + '" stroke-width="' + w + '"/>' +
      '<rect x="-28" y="-140" width="56" height="32" rx="8" fill="' + I + '"/>' +
      '<circle cx="-12" cy="-124" r="7" fill="' + (o.light || P.butter) + '"/>' +
      '<path d="M3,-129H16M3,-119H11" stroke="' + eye + '" stroke-width="5" stroke-linecap="round"/>' +
      arm(A[0]);
    g += o.waveAnim
      ? '<g class="wv" style="transform-origin:44px -128px">' + arm(A[1]) + hand(A[1]) + '</g>'
      : arm(A[1]);
    g += prop + hand(A[0]) + (o.waveAnim ? '' : hand(A[1]));
    g += '<rect x="-38" y="-234" width="92" height="72" rx="20" fill="' + I + '"/>' +
      '<path d="M-57,-228h13v30h-13zM44,-228h13v30h-13z" fill="' + (o.ear || P.charcoal) + '" stroke="' + I + '" stroke-width="' + f(w * 0.8) + '" stroke-linejoin="round"/>' +
      '<rect x="-46" y="-242" width="92" height="72" rx="20" fill="' + (o.head || P.cream) + '" stroke="' + I + '" stroke-width="' + w + '"/>' +
      '<rect x="-34" y="-230" width="68" height="46" rx="13" fill="' + I + '"/>' +
      (o.face === 'happy'
        ? '<path d="M-23,-204q8,-13 16,0M7,-204q8,-13 16,0" fill="none" stroke="' + eye + '" stroke-width="5.5" stroke-linecap="round"/>'
        : '<path class="ey" style="animation-delay:' + (o.blink || 0) + 's" d="' + circ(-14, -210, 7) + circ(14, -210, 7) + '" fill="' + eye + '"/>') +
      '<path d="M-10,-196Q0,-188 10,-196" fill="none" stroke="' + eye + '" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M-50,-236C-50,-282 -28,-300 0,-300C28,-300 50,-282 50,-236Z" fill="' + (o.hat || YEL) + '" stroke="' + I + '" stroke-width="' + w + '" stroke-linejoin="round"/>' +
      '<path d="M-9,-298C-12,-280 -12,-258 -10,-242H10C12,-258 12,-280 9,-298Z" fill="' + (o.hat || YEL) + '" stroke="' + I + '" stroke-width="' + f(w * 0.7) + '" stroke-linejoin="round"/>' +
      '<rect x="-64" y="-249" width="128" height="17" rx="8.5" fill="' + (o.hat || YEL) + '" stroke="' + I + '" stroke-width="' + w + '"/>';
    return '<g transform="' + (o.tr || tf(o.x, o.y, o.rot, s)) + '">' + (o.pre || '') + g + '</g>';
  }

  registerBg({
    id: 'crew-robot-helpers',
    name: 'Robot Crew',
    palette: 'cobalt',
    render(root, c) {
      const P = c.P, I = P.charcoal;
      const R = o => robot(Object.assign({ P: P }, o));

      // static layer: bunting over the crew + the girder the back row stands on
      const B = t => { const u = 1 - t; return [u * u * -30 + 2 * u * t * 450 + t * t * 930, u * u * 952 + 2 * u * t * 1030 + t * t * 952]; };
      let fixed = '<path d="M-30,952Q450,1030 930,952" fill="none" stroke="' + I + '" stroke-width="5"/>';
      const fc = [P.orange, YEL, P.charcoal, P.cream, P.butter];
      for (let i = 0; i < 10; i++) {
        const a = B((i + 0.12) / 10), b = B((i + 0.88) / 10), m = B((i + 0.5) / 10);
        fixed += '<polygon class="fg" style="animation-delay:' + (-i * 0.7).toFixed(1) + 's" points="' + pts([a, b, [m[0], m[1] + 60]]) +
          '" fill="' + fc[i % 5] + '" stroke="' + I + '" stroke-width="5" stroke-linejoin="round"/>';
      }
      let holes = '';
      for (let x = 22; x < 900; x += 64) holes += circ(x, 1375, 7);
      fixed += '<rect x="-20" y="1364" width="940" height="46" fill="' + I + '"/>' +
        '<rect x="-20" y="1352" width="940" height="46" fill="' + P.charcoal + '" stroke="' + I + '" stroke-width="6"/>' +
        '<path d="M-20,1363H920M-20,1387H920" stroke="' + I + '" stroke-width="4"/>' +
        '<path d="' + holes + '" fill="' + c.bg + '" stroke="' + I + '" stroke-width="3"/>';

      // top band: a bot dangling from a crane hook, a jetpack bot shouting, a spinning gear
      const hook = '<g>' +
        '<path d="M150,-90V30" stroke="' + I + '" stroke-width="6"/>' +
        '<rect x="128" y="22" width="44" height="34" rx="8" fill="' + YEL + '" stroke="' + I + '" stroke-width="6"/>' +
        '<path d="M150,56V76C150,104 120,104 120,84" fill="none" stroke="' + I + '" stroke-width="10" stroke-linecap="round"/>' +
        R({ tr: 'translate(150 97) rotate(8) translate(0 150) scale(0.5)', s: 0.5, body: P.orange, pose: 'up', face: 'happy', ear: YEL }) +
        '</g>';
      const jw = f((4 + 3 * 0.55) / 0.55);
      const jet = R({
        tr: 'translate(748 236) rotate(-10) scale(0.55)', s: 0.55, body: P.charcoal, pose: 'wave', ear: P.orange, light: P.orange, blink: -2,
        pre: '<rect x="-80" y="-152" width="28" height="76" rx="13" fill="' + P.cream + '" stroke="' + I + '" stroke-width="' + jw + '"/>' +
          '<rect x="52" y="-152" width="28" height="76" rx="13" fill="' + P.cream + '" stroke="' + I + '" stroke-width="' + jw + '"/>' +
          '<g class="fl"><path d="M-78,-78Q-76,-36 -66,-18Q-56,-36 -54,-78ZM54,-78Q56,-36 66,-18Q76,-36 78,-78Z" fill="' + YEL + '" stroke="' + I + '" stroke-width="' + jw + '" stroke-linejoin="round"/>' +
          '<path d="M-72,-78Q-70,-54 -66,-42Q-62,-54 -60,-78ZM60,-78Q62,-54 66,-42Q70,-54 72,-78Z" fill="' + RED + '"/></g>',
      });
      const BUB = 'M390,92H594Q612,92 612,110V118L666,148L612,142V154Q612,172 594,172H390Q372,172 372,154V110Q372,92 390,92Z';
      const bubble = '<g><path d="' + BUB + '" transform="translate(9 9)" fill="' + I + '"/>' +
        '<path d="' + BUB + '" fill="' + P.cream + '" stroke="' + I + '" stroke-width="6" stroke-linejoin="round"/>' +
        txt('ON IT!', 'x="492" y="149" font-size="46" fill="' + c.ink + '" text-anchor="middle" letter-spacing="1"') + '</g>';
      const gear = '<g transform="translate(296 206)"><g class="sp"><path d="' + gearD(46, 35, 9, 13) +
        '" fill="' + YEL + '" fill-rule="evenodd" stroke="' + I + '" stroke-width="6" stroke-linejoin="round"/></g></g>';

      // the crew: back row on the girder, front row on the floor
      const crew =
        R({ x: 80, y: 1352, s: 0.8, body: P.charcoal, pose: 'wave', face: 'happy', ear: P.orange }) +
        R({ x: 310, y: 1352, s: 0.8, body: P.butter, pose: 'hold', prop: 'box', blink: -1.5 }) +
        R({ x: 590, y: 1352, s: 0.8, body: P.cream, head: P.butter, pose: 'down', prop: 'wrench', side: 1, propCol: YEL, blink: -3.1, light: P.orange }) +
        R({ x: 820, y: 1352, s: 0.8, body: P.orange, pose: 'down', face: 'happy', ear: YEL }) +
        R({ x: 172, y: 1590, s: 1.05, body: P.cream, pose: 'down', prop: 'wrench', side: 0, propCol: P.orange, blink: -0.6, ear: P.orange }) +
        R({ x: 450, y: 1590, s: 1.05, body: P.orange, pose: 'wave', waveAnim: true, face: 'happy', ear: P.charcoal }) +
        R({ x: 728, y: 1590, s: 1.05, body: P.charcoal, pose: 'down', prop: 'clip', side: 1, propCol: YEL, blink: -2.4, light: P.orange, ear: P.butter });

      const gutters =
        nut(34, 430, 10, 0.85, P.cream, I, c.bg) +
        bolt(874, 372, 28, 0.8, YEL, I) +
        nut(866, 770, 0, 0.75, P.orange, I, c.bg) +
        bolt(26, 800, -24, 0.8, P.cream, I) +
        nut(566, 236, 18, 0.7, P.charcoal, I, c.bg);

      root.innerHTML =
        css('crew-robot-helpers',
          '.bg-crew-robot-helpers .fg{transform-box:fill-box;transform-origin:50% 0;animation:crh-fg 2.8s ease-in-out infinite alternate}' +
          '.bg-crew-robot-helpers .wv{transform-box:view-box;animation:crh-wv 1.5s ease-in-out infinite alternate}' +
          '.bg-crew-robot-helpers .ey{transform-box:fill-box;transform-origin:center;animation:crh-bl 4.6s infinite}' +
          '.bg-crew-robot-helpers .fl{transform-box:fill-box;transform-origin:50% 0;animation:crh-fl .5s ease-in-out infinite alternate}' +
          '.bg-crew-robot-helpers .sp{transform-box:view-box;transform-origin:0 0;animation:crh-sp 14s linear infinite}' +
          '@keyframes crh-fg{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}' +
          '@keyframes crh-wv{from{transform:rotate(-16deg)}to{transform:rotate(12deg)}}' +
          '@keyframes crh-bl{0%,90%,100%{transform:scaleY(1)}94%{transform:scaleY(.12)}}' +
          '@keyframes crh-fl{from{transform:scaleY(.8)}to{transform:scaleY(1.12)}}' +
          '@keyframes crh-sp{to{transform:rotate(360deg)}}') +
        SVG +
          '<rect width="900" height="1600" fill="' + c.bg + '"/>' +
          // big quiet gear behind the name tag
          '<g transform="translate(450 610)"><g class="sp" style="animation-duration:90s"><path d="' + gearD(330, 288, 14, 120) +
            '" fill="' + I + '" fill-rule="evenodd" opacity=".05"/></g></g>' +
          still(fixed) +
          hook + gear + bubble + jet + gutters + crew +
        '</svg>';
    },
  });

  // ======================================================================
  // 2. FOLDER AVALANCHE — files slide down-right across the top, heap up at the bottom
  // ======================================================================
  const FOLD_BACK = 'M-110,-60V74Q-110,80 -104,80H104Q110,80 110,74V-50Q110,-56 104,-56H-8L-22,-72H-102Q-110,-72 -110,-64Z';
  const FOLD_FRONT = 'M-110,-34L110,-44V74Q110,80 104,80H-104Q-110,80 -110,74Z';
  const SHEET = 'M-75,-95H41L75,-61V95H-75Z';
  const CLIP = 'M6,-26V34A9,9 0 0 1 -12,34V-44A15,15 0 0 1 18,-44V48A21,21 0 0 1 -24,48V-10';
  function folder(o, s, I) {
    const w = f(6.5 / s);
    return '<path d="' + FOLD_BACK + '" transform="translate(12 12)" fill="' + I + '"/>' +
      '<path d="' + FOLD_BACK + '" fill="' + o.col + '" stroke="' + I + '" stroke-width="' + w + '" stroke-linejoin="round"/>' +
      '<rect x="-92" y="-72" width="176" height="110" rx="4" transform="rotate(-4)" fill="' + o.paper + '" stroke="' + I + '" stroke-width="' + w + '"/>' +
      '<path d="M-74,-56H34M-74,-44H54" transform="rotate(-4)" stroke="' + I + '" stroke-width="' + f(4 / s) + '" stroke-linecap="round" opacity=".45"/>' +
      '<path d="' + FOLD_FRONT + '" fill="' + o.col + '" stroke="' + I + '" stroke-width="' + w + '" stroke-linejoin="round"/>' +
      (o.label
        ? '<rect x="-92" y="-10" width="156" height="42" rx="6" fill="' + o.paper + '" stroke="' + I + '" stroke-width="' + f(w * 0.8) + '"/>' +
          txt(o.label, 'x="-14" y="20" font-size="26" fill="' + I + '" text-anchor="middle"')
        : '<rect x="-84" y="-12" width="76" height="24" rx="5" fill="' + o.paper + '" stroke="' + I + '" stroke-width="' + f(w * 0.7) + '"/>');
  }
  function clip(col, I, s) {
    return '<path d="' + CLIP + '" fill="none" stroke="' + I + '" stroke-width="' + f(6 + 8 / s) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + CLIP + '" fill="none" stroke="' + col + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function sheet(o, s, I, P) {
    const w = f(6.5 / s);
    return '<path d="' + SHEET + '" transform="translate(10 10)" fill="' + I + '"/>' +
      '<path d="' + SHEET + '" fill="' + P.cream + '" stroke="' + I + '" stroke-width="' + w + '" stroke-linejoin="round"/>' +
      '<path d="M41,-95V-61H75Z" fill="' + o.fold + '" stroke="' + I + '" stroke-width="' + w + '" stroke-linejoin="round"/>' +
      '<path d="M-54,-60H18M-54,-34H50M-54,-8H50M-54,18H32M-54,44H50M-54,70H8" stroke="' + (o.line || P.charcoal) + '" stroke-width="9" stroke-linecap="round" opacity=".55"/>' +
      (o.clip ? '<g transform="' + o.clip + '">' + clip(o.clipCol, I, s * 0.85) + '</g>' : '');
  }
  // speed streaks trailing an item moving at angle th (degrees)
  function streaks(th, rad, I) {
    const a = th * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx;
    let d = '';
    for (let i = 0; i < 3; i++) {
      const off = (i - 1) * 36, back = rad + 8 + (i % 2) * 20, len = 44 + (i % 2) * 34;
      const x0 = -dx * back + px * off, y0 = -dy * back + py * off;
      d += 'M' + f(x0) + ',' + f(y0) + 'L' + f(x0 - dx * len) + ',' + f(y0 - dy * len);
    }
    return '<path d="' + d + '" stroke="' + I + '" stroke-width="7" stroke-linecap="round" fill="none"/>';
  }

  registerBg({
    id: 'files-folder-avalanche',
    name: 'Folder Avalanche',
    palette: 'cream',
    render(root, c) {
      const P = c.P, I = P.charcoal;
      // [kind, x, y, rot, s, opts, slideAngle]
      const item = (k, x, y, rot, s, o, th) => {
        const inner = k === 'folder' ? folder(o, s, I) : k === 'sheet' ? sheet(o, s, I, P) : clip(o.col, I, s);
        const rad = (k === 'clip' ? 60 : 100) * s;
        return '<g transform="translate(' + x + ' ' + y + ')">' + (th != null ? streaks(th, rad, I) : '') +
          '<g transform="rotate(' + rot + ') scale(' + s + ')">' + inner + '</g></g>';
      };
      const top =
        item('folder', 92, 124, -14, 0.78, { col: YEL, paper: P.cream }, 26) +
        item('clip', 338, 84, -40, 0.85, { col: P.charcoal }) +
        item('sheet', 262, 170, 18, 0.58, { fold: P.charcoal, clip: 'translate(-46 -86) rotate(6)', clipCol: P.orange }, 26) +
        item('folder', 450, 126, 9, 0.72, { col: P.orange, paper: P.cream }, 26) +
        item('sheet', 622, 120, -20, 0.56, { fold: P.cream }, 26) +
        item('clip', 548, 210, 64, 0.72, { col: P.cream }) +
        item('folder', 792, 164, 22, 0.7, { col: P.cream, paper: P.cream }, 26);
      const heap =
        item('sheet', 118, 1394, -22, 0.66, { fold: P.cream }, 152) +
        item('folder', 330, 1394, 12, 0.8, { col: P.charcoal, paper: P.cream }) +
        item('sheet', 552, 1390, 24, 0.6, { fold: P.orange, clip: 'translate(78 -20) rotate(90)', clipCol: P.charcoal }) +
        item('folder', 766, 1398, -14, 0.8, { col: YEL, paper: P.cream }, 26) +
        item('clip', 434, 1368, 35, 0.85, { col: P.orange }) +
        item('folder', 70, 1512, 14, 1, { col: P.cream, paper: P.cream }) +
        item('folder', 306, 1534, -6, 1.05, { col: YEL, paper: P.cream, label: 'FINAL v9' }) +
        item('sheet', 506, 1492, -10, 0.78, { fold: YEL }) +
        item('folder', 668, 1536, 16, 0.98, { col: P.orange, paper: P.cream }) +
        item('folder', 872, 1500, -24, 0.9, { col: P.cream, paper: P.cream });
      const gutters =
        item('clip', 22, 560, 80, 0.8, { col: P.charcoal }) +
        item('sheet', 884, 440, -14, 0.46, { fold: P.orange }) +
        item('clip', 884, 980, -64, 0.8, { col: P.orange }) +
        item('sheet', 20, 1150, 12, 0.44, { fold: YEL });
      root.innerHTML =
        css('files-folder-avalanche', '') +
        SVG +
          '<rect width="900" height="1600" fill="' + c.bg + '"/>' +
          // giant quiet folder behind the chart
          '<g><path d="' + FOLD_BACK + '" transform="translate(450 800) rotate(-5) scale(3.6)" fill="' + I + '" opacity=".055"/></g>' +
          top + heap + gutters +
        '</svg>';
    },
  });

  // ======================================================================
  // 3. DOOM LOOP — stepped cascades of retro error dialogs + spinning loop spirals
  // ======================================================================
  const P0 = window.COOKED_PALETTE;
  function win(o) {
    const I = o.I, w = o.w, h = o.h, tb = 38, by = h - 44, bw = 92;
    let g = '<rect x="12" y="12" width="' + w + '" height="' + h + '" rx="10" fill="' + o.shadow + '"/>' +
      '<rect width="' + w + '" height="' + h + '" rx="10" fill="' + o.body + '" stroke="' + I + '" stroke-width="7"/>' +
      '<path d="M0,' + tb + 'V10Q0,0 10,0H' + (w - 10) + 'Q' + w + ',0 ' + w + ',10V' + tb + 'Z" fill="' + o.bar + '" stroke="' + I + '" stroke-width="7" stroke-linejoin="round"/>' +
      txt(o.title, 'x="16" y="27" font-size="21" fill="#FAF5E8" letter-spacing="1"') +
      '<rect x="' + (w - 38) + '" y="7" width="27" height="24" rx="5" fill="' + (o.xcol || RED) + '" stroke="' + I + '" stroke-width="4"/>' +
      '<path d="M' + (w - 30) + ',13l12,12m0,-12l-12,12" stroke="#FAF5E8" stroke-width="4.5" stroke-linecap="round"/>' +
      '<polygon points="46,54 78,106 14,106" fill="' + YEL + '" stroke="' + I + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M46,70V86M46,95V96" stroke="' + I + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M100,62H' + (w - 28) + 'M100,80H' + (w - 62) + 'M100,98H' + (w - 110) + '" stroke="' + I + '" stroke-width="9" stroke-linecap="round" opacity=".22"/>';
    o.btns.forEach((b, i) => {
      const bx = w - 18 - bw - i * (bw + 12);
      g += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="30" rx="6" fill="' + (i ? o.body : o.btn || P0.mint) + '" stroke="' + I + '" stroke-width="5"/>' +
        txt(b, 'x="' + (bx + bw / 2) + '" y="' + (by + 21) + '" font-size="16" fill="' + I + '" text-anchor="middle" letter-spacing="1"');
    });
    return '<g transform="translate(' + o.x + ' ' + o.y + ')">' + g + '</g>';
  }
  function spiral(R, turns, col, under) {
    const N = Math.round(turns * 28), p = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, a = t * turns * 2 * Math.PI - Math.PI / 2, r = R * (0.16 + 0.84 * t);
      p.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const d = 'M' + p.map(q => f(q[0]) + ',' + f(q[1])).join('L');
    const e = p[N], q = p[N - 1], L = Math.hypot(e[0] - q[0], e[1] - q[1]), tx = (e[0] - q[0]) / L, ty = (e[1] - q[1]) / L;
    const head = pts([[e[0] + tx * 32, e[1] + ty * 32], [e[0] - ty * 28 - tx * 6, e[1] + tx * 28 - ty * 6], [e[0] + ty * 28 - tx * 6, e[1] - tx * 28 - ty * 6]]);
    return '<path d="' + d + '" fill="none" stroke="' + under + '" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<polygon points="' + head + '" fill="' + under + '" stroke="' + under + '" stroke-width="14" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<polygon points="' + head + '" fill="' + col + '"/>';
  }

  registerBg({
    id: 'doom-error-popups',
    name: 'Doom Loop',
    palette: 'charcoal',
    render(root, c) {
      const P = c.P, I = P.charcoal, SH = P.charcoal;
      const W = (x, y, title, bar, btns, body) => win({ x: x, y: y, w: 300, h: 160, title: title, bar: bar, btns: btns, body: body || P.cream, shadow: SH, I: I });

      // big quiet loop arrows behind the stats (two arcs chasing each other)
      const RR = 300, QC = '#2e2226';
      const arcHead = (a0, a1) => {
        const p = a => [Math.cos(a * Math.PI / 180) * RR, Math.sin(a * Math.PI / 180) * RR];
        const s = p(a0), e = p(a1), ar = a1 * Math.PI / 180, tx = -Math.sin(ar), ty = Math.cos(ar), nx = Math.cos(ar), ny = Math.sin(ar);
        return '<path d="M' + f(s[0]) + ',' + f(s[1]) + 'A' + RR + ',' + RR + ' 0 0 1 ' + f(e[0]) + ',' + f(e[1]) + '" fill="none" stroke="' + QC + '" stroke-width="62"/>' +
          '<polygon points="' + pts([[e[0] + tx * 70, e[1] + ty * 70], [e[0] + nx * 72, e[1] + ny * 72], [e[0] - nx * 72, e[1] - ny * 72]]) + '" fill="' + QC + '"/>';
      };
      const ring = '<g transform="translate(450 784)"><g class="rg">' + arcHead(14, 150) + arcHead(194, 330) + '</g></g>';

      const topCascade =
        W(-24, 56, 'ERROR', P.orange, ['OK']) +
        W(92, 67, 'ERROR AGAIN', P.charcoal, ['OK']) +
        W(208, 78, 'RETRY #47', RED, ['RETRY', 'RETRY']);
      const bigWarn = '<g transform="translate(598 156) rotate(6) scale(0.86)">' +
        '<polygon points="10,-50 78,62 -58,62" fill="' + SH + '" stroke="' + SH + '" stroke-width="12" stroke-linejoin="round"/>' +
        '<polygon points="0,-60 68,52 -68,52" fill="' + YEL + '" stroke="' + I + '" stroke-width="8" stroke-linejoin="round"/>' +
        '<path d="M0,-22V14M0,32V33" stroke="' + I + '" stroke-width="15" stroke-linecap="round"/></g>';
      const spinA = '<g transform="translate(772 150)"><g class="spn">' + spiral(80, 2, P.orange, P.cream) + '</g></g>';

      const botCascade =
        W(590, 1424, 'TIMEOUT', P.orange, ['OK']) +
        W(490, 1402, 'STUCK', P.charcoal, ['OK']) +
        W(390, 1380, 'ERROR', P.orange, ['OK']) +
        W(290, 1358, 'SAME ERROR', P.charcoal, ['OK']) +
        W(190, 1336, 'DOOM LOOP', RED, ['RETRY', 'RETRY'], P.cream);
      const spinB = '<g transform="translate(100 1478)"><g class="spn" style="animation-direction:reverse">' + spiral(78, 2, RED, P.cream) + '</g></g>';
      const PTR = 'M0,0V50L12,38L21,58L31,53L22,34H38Z';
      const pointer = '<g transform="translate(424 1468) rotate(-8) scale(1.25)">' +
        '<path d="' + PTR + '" transform="translate(5 5)" fill="' + SH + '"/>' +
        '<path d="' + PTR + '" fill="' + P.cream + '" stroke="' + I + '" stroke-width="4" stroke-linejoin="round"/></g>';

      const spinner = (x, y) => '<g transform="translate(' + x + ' ' + y + ')"><g class="spn" style="animation-duration:3s">' +
        '<circle r="22" fill="none" stroke="' + P.cream + '" stroke-width="8" stroke-dasharray="4 13.3" stroke-linecap="round"/></g></g>';
      const xBtn = (x, y, rot) => '<g transform="' + tf(x, y, rot) + '">' +
        '<rect x="-15" y="-13" width="42" height="38" rx="8" fill="' + SH + '"/>' +
        '<rect x="-21" y="-19" width="42" height="38" rx="8" fill="' + RED + '"/>' +
        '<path d="M-9,-8l18,16m0,-16l-18,16" stroke="#FAF5E8" stroke-width="6" stroke-linecap="round"/></g>';
      const miniWarn = (x, y, rot) => '<g transform="' + tf(x, y, rot) + '">' +
        '<polygon points="6,-24 40,32 -28,32" fill="' + SH + '"/>' +
        '<polygon points="0,-30 34,26 -34,26" fill="' + YEL + '" stroke="' + I + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M0,-10V8M0,17V18" stroke="' + I + '" stroke-width="7" stroke-linecap="round"/></g>';
      const gutters =
        spinner(36, 470) + xBtn(866, 410, 8) + miniWarn(24, 880, -10) +
        spinner(864, 820) + xBtn(28, 1180, -10) + miniWarn(876, 1214, 12);

      root.innerHTML =
        css('doom-error-popups',
          '.bg-doom-error-popups .spn{transform-box:view-box;transform-origin:0 0;animation:dep-spin 7s linear infinite}' +
          '.bg-doom-error-popups .rg{transform-box:view-box;transform-origin:0 0;animation:dep-spin 50s linear infinite}' +
          '@keyframes dep-spin{to{transform:rotate(360deg)}}') +
        SVG +
          '<rect width="900" height="1600" fill="' + c.bg + '"/>' +
          ring + topCascade + bigWarn + spinA + spinB + botCascade + pointer + gutters +
        '</svg>';
    },
  });

  // ======================================================================
  // 4. CAUTION TAPE — tape X across top and bottom, siren + padlock on the crossings
  // ======================================================================
  function tape(x0, y0, x1, y1, label, I) {
    const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, h = 76, hl = f(L / 2);
    let g = '<rect x="' + -hl + '" y="' + (-h / 2 + 12) + '" width="' + f(L) + '" height="' + h + '" fill="' + I + '"/>' +
      '<rect x="' + -hl + '" y="' + -h / 2 + '" width="' + f(L) + '" height="' + h + '" fill="' + YEL + '" stroke="' + I + '" stroke-width="6"/>';
    if (!label) {
      let d = '';
      for (let x = -hl - 40; x < hl + 40; x += 60) d += 'M' + f(x) + ',' + -h / 2 + 'h30l-38,' + h + 'h-30z';
      g += '<path d="' + d + '" fill="' + I + '"/>';
    } else {
      g += '<path d="M' + -hl + ',' + (-h / 2 + 11) + 'H' + hl + 'M' + -hl + ',' + (h / 2 - 11) + 'H' + hl + '" stroke="' + I + '" stroke-width="7"/>' +
        txt((label + '      ').repeat(5), 'x="0" y="12" font-size="32" letter-spacing="3" fill="' + I + '" text-anchor="middle" style="white-space:pre"');
    }
    return '<g transform="' + tf((x0 + x1) / 2, (y0 + y1) / 2, a) + '">' + g + '</g>';
  }
  const SHACKLE = 'M-40,-50V-92A40,40 0 0 1 40,-92V-50';
  function padlock(x, y, rot, s, col, P, bg) {
    const I = P.charcoal, w = f(7 / s);
    return '<g transform="' + tf(x, y, rot, s) + '">' +
      '<path d="' + SHACKLE + '" fill="none" stroke="' + I + '" stroke-width="' + f(18 + 2 * w) + '"/>' +
      '<path d="' + SHACKLE + '" fill="none" stroke="' + P.cream + '" stroke-width="18"/>' +
      '<rect x="-60" y="-50" width="140" height="118" rx="18" fill="' + I + '"/>' +
      '<rect x="-70" y="-60" width="140" height="118" rx="18" fill="' + col + '" stroke="' + I + '" stroke-width="' + w + '"/>' +
      '<rect x="-54" y="-44" width="13" height="58" rx="6.5" fill="' + P.cream + '" opacity=".55"/>' +
      '<path d="M-14,-10A15,15 0 1 1 8,3L13,30H-13L-8,3A15,15 0 0 1 -14,-10Z" fill="' + I + '"/></g>';
  }
  const KEY = 'M33,-9H196V34H178V18H162V30H144V9H33A34,34 0 1 1 33,-9Z';
  function key(tr, s, col, P, bg) {
    const I = P.charcoal, w = f(6.5 / s);
    return '<g transform="' + tr + '">' +
      '<path d="' + KEY + '" transform="translate(8 8)" fill="' + I + '"/>' +
      '<path d="' + KEY + '" fill="' + col + '" stroke="' + I + '" stroke-width="' + w + '" stroke-linejoin="round"/>' +
      '<rect x="46" y="-16" width="14" height="32" rx="4" fill="' + col + '" stroke="' + I + '" stroke-width="' + f(w * 0.8) + '"/>' +
      '<circle cx="-2" r="14" fill="' + bg + '" stroke="' + I + '" stroke-width="' + w + '"/></g>';
  }

  registerBg({
    id: 'danger-caution-tape',
    name: 'Caution Tape',
    palette: 'cream',
    render(root, c) {
      const P = c.P, I = P.charcoal;
      const tapes = still(
        tape(-80, 66, 980, 236, 'CAUTION', I) + tape(-80, 236, 980, 66, '', I) +
        tape(-80, 1410, 980, 1586, 'DO NOT PASTE', I) + tape(-80, 1594, 980, 1404, '', I));

      // big quiet keyhole behind the slide
      const keyhole = '<g><path d="' + circ(450, 640, 170) + 'M384,730L300,1150H600L516,730Z" fill="' + I + '" opacity=".04"/></g>';

      // siren on the top crossing
      const rays = [155, 180, 205, -25, 0, 25].map(a => {
        const r = a * Math.PI / 180, cx = Math.cos(r), sy = Math.sin(r);
        return 'M' + f(cx * 80) + ',' + f(-40 + sy * 80) + 'L' + f(cx * 116) + ',' + f(-40 + sy * 116);
      }).join('');
      const siren = '<g transform="translate(450 152) scale(0.92)">' +
        '<g class="ry"><path d="' + rays + '" stroke="' + RED + '" stroke-width="13" stroke-linecap="round" fill="none"/></g>' +
        '<path d="M-54,10V-40A54,54 0 0 1 54,-40V10Z" transform="translate(9 9)" fill="' + I + '"/>' +
        '<path d="M-54,10V-40A54,54 0 0 1 54,-40V10Z" fill="' + RED + '" stroke="' + I + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<path d="M-32,-4V-40A32,32 0 0 1 -14,-69" stroke="' + P.cream + '" stroke-width="10" stroke-linecap="round" fill="none" opacity=".85"/>' +
        '<rect x="-12" y="-110" width="24" height="18" rx="5" fill="' + I + '"/>' +
        '<rect x="-76" y="4" width="152" height="36" rx="10" fill="' + I + '"/>' +
        '<rect x="-52" y="16" width="104" height="9" rx="4.5" fill="' + YEL + '"/></g>';

      // the API key with its paper tag, upper-right of the bottom X
      const tagT = 'translate(628 1398) rotate(-12)';
      const apiKey = '<g transform="translate(0 14)">' +
        '<path d="M712,1332Q700,1378 678,1388" fill="none" stroke="' + I + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M-80,-26H44L68,-8V8L44,26H-80Z" transform="translate(8 8) ' + tagT + '" fill="' + I + '"/>' +
        '<g transform="' + tagT + '"><path d="M-80,-26H44L68,-8V8L44,26H-80Z" fill="' + P.cream + '" stroke="' + I + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<circle cx="52" r="7" fill="' + c.bg + '" stroke="' + I + '" stroke-width="4"/>' +
        txt('API KEY', 'x="-16" y="9" font-size="24" fill="' + c.ink + '" text-anchor="middle" letter-spacing="1"') + '</g>' +
        key('translate(714 1332) rotate(-10) scale(0.78)', 0.78, YEL, P, c.bg) +
        '</g>';

      root.innerHTML =
        css('danger-caution-tape',
          '.bg-danger-caution-tape .ry{animation:dct-ry 1.3s ease-in-out infinite alternate}' +
          '@keyframes dct-ry{from{opacity:.15}to{opacity:1}}') +
        SVG +
          '<rect width="900" height="1600" fill="' + c.bg + '"/>' +
          keyhole + tapes +
          siren +
          key('translate(128 148) rotate(24) scale(0.56)', 0.56, P.cream, P, c.bg) +
          padlock(770, 160, -8, 0.5, P.charcoal, P, c.bg) +
          padlock(452, 1500, 4, 1, c.ink, P, c.bg) +
          key('translate(120 1340) rotate(12) scale(0.8)', 0.8, P.charcoal, P, c.bg) +
          apiKey +
          key('translate(40 640) rotate(90) scale(0.62)', 0.62, YEL, P, c.bg) +
          padlock(868, 520, 10, 0.42, P.cream, P, c.bg) +
          key('translate(872 1090) rotate(-96) scale(0.6)', 0.6, P.cream, P, c.bg) +
          padlock(34, 1110, -8, 0.42, YEL, P, c.bg) +
        '</svg>';
    },
  });
})();
