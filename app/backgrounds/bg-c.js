// Cooked backgrounds, set C: "Memphis / sticker graphic".
// Four layouts, four layout logics: confetti field, diagonal ribbon, sticker frame, checker floor.
(function () {
  var VB = 'viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;display:block"';
  // Text zone in viewBox units (x 22-78%, y 32-68%), padded a little.
  var TZ = { x0: 330, x1: 1270, y0: 290, y1: 710 };
  function inZone(x, y, pad) {
    pad = pad || 0;
    return x > TZ.x0 - pad && x < TZ.x1 + pad && y > TZ.y0 - pad && y < TZ.y1 + pad;
  }
  function f1(n) { return Math.round(n * 10) / 10; }

  // ---------- shape library: every shape is drawn centred on 0,0 ----------
  function strokeAttr(st, sw) { return st ? ' stroke="' + st + '" stroke-width="' + (sw || 6) + '" stroke-linejoin="round"' : ''; }
  var S = {
    sparkle: function (s, f, st) {
      var h = s / 2, k = s * 0.07;
      return '<path d="M0 ' + -h + ' Q' + k + ' ' + -k + ' ' + h + ' 0 Q' + k + ' ' + k + ' 0 ' + h + ' Q' + -k + ' ' + k + ' ' + -h + ' 0 Q' + -k + ' ' + -k + ' 0 ' + -h + 'Z" fill="' + f + '"' + strokeAttr(st) + '/>';
    },
    squiggle: function (s, col, sw, humps) {
      humps = humps || 4;
      var w = s / humps, a = s * 0.14, d = 'M' + f1(-s / 2) + ' 0';
      for (var i = 0; i < humps; i++) d += ' q' + f1(w / 2) + ' ' + f1(i % 2 ? a * 2 : -a * 2) + ' ' + f1(w) + ' 0';
      return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>';
    },
    zigzag: function (s, col, sw, teeth, amp) {
      teeth = teeth || 5;
      var w = s / teeth, a = amp || Math.min(w * 0.45, s * 0.09), p = [];
      for (var i = 0; i <= teeth; i++) p.push(f1(-s / 2 + i * w) + ',' + (i % 2 ? -a : a));
      return '<polyline points="' + p.join(' ') + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>';
    },
    tri: function (s, f, st, sw) {
      var h = s * 0.866;
      return '<polygon points="0,' + f1(-h * 0.6) + ' ' + f1(s / 2) + ',' + f1(h * 0.4) + ' ' + f1(-s / 2) + ',' + f1(h * 0.4) + '" fill="' + f + '"' + strokeAttr(st, sw) + '/>';
    },
    triOutline: function (s, col, sw) { return S.tri(s, 'none', col, sw); },
    moon: function (s, f, st) {
      var r = s / 2;
      return '<path d="M' + -r + ' ' + f1(r * 0.3) + ' A' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + f1(r * 0.3) + 'Z" fill="' + f + '"' + strokeAttr(st) + '/>';
    },
    pill: function (w, h, f, st) {
      return '<rect x="' + f1(-w / 2) + '" y="' + f1(-h / 2) + '" width="' + w + '" height="' + h + '" rx="' + f1(h / 2) + '" fill="' + f + '"' + strokeAttr(st) + '/>';
    },
    pillSplit: function (w, h, a, b, st) { // two-tone capsule
      var r = h / 2;
      return '<path d="M0 ' + -r + ' H' + f1(-w / 2 + r) + ' A' + r + ' ' + r + ' 0 0 0 ' + f1(-w / 2 + r) + ' ' + r + ' H0Z" fill="' + a + '"/>' +
        '<path d="M0 ' + -r + ' H' + f1(w / 2 - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + f1(w / 2 - r) + ' ' + r + ' H0Z" fill="' + b + '"/>' +
        (st ? '<rect x="' + f1(-w / 2) + '" y="' + -r + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="none" stroke="' + st + '" stroke-width="6"/>' : '');
    },
    dots: function (cols, rows, gap, r, f) {
      var o = '', ox = -(cols - 1) * gap / 2, oy = -(rows - 1) * gap / 2;
      for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++)
        o += '<circle cx="' + f1(ox + i * gap) + '" cy="' + f1(oy + j * gap) + '" r="' + r + '"/>';
      return '<g fill="' + f + '">' + o + '</g>';
    },
    burst: function (s, col, sw) {
      var o = '', h = s / 2;
      for (var i = 0; i < 3; i++) {
        var a = i * Math.PI / 3, x = f1(Math.cos(a) * h), y = f1(Math.sin(a) * h);
        o += '<line x1="' + -x + '" y1="' + -y + '" x2="' + x + '" y2="' + y + '"/>';
      }
      return '<g stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round">' + o + '</g>';
    },
    strip: function (w, h, f) { return '<rect x="' + f1(-w / 2) + '" y="' + f1(-h / 2) + '" width="' + w + '" height="' + h + '" fill="' + f + '"/>'; },
    ring: function (s, col, sw) { return '<circle r="' + f1(s / 2) + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '"/>'; },
    plus: function (s, col, sw) {
      var h = s / 2;
      return '<path d="M0 ' + -h + 'V' + h + 'M' + -h + ' 0H' + h + '" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round" fill="none"/>';
    },
    checker: function (n, cell, f, g2) {
      var o = '', off = -n * cell / 2;
      if (g2) o += '<rect x="' + off + '" y="' + off + '" width="' + n * cell + '" height="' + n * cell + '" fill="' + g2 + '"/>';
      for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if ((i + j) % 2 === 0)
        o += '<rect x="' + (off + i * cell) + '" y="' + (off + j * cell) + '" width="' + cell + '" height="' + cell + '" fill="' + f + '"/>';
      return o;
    },
    semiRings: function (s, col, sw) { // rainbow arch of 3 outlines
      var o = '';
      for (var i = 0; i < 3; i++) {
        var r = f1(s / 2 - i * sw * 1.8);
        o += '<path d="M' + -r + ' 0 A' + r + ' ' + r + ' 0 0 1 ' + r + ' 0" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round"/>';
      }
      return o;
    },
  };

  // Place a shape: outer <g> holds the static transform, inner <g> may carry a CSS animation.
  function place(x, y, rot, inner, cls, delay) {
    return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + f1(rot) + ')">' +
      '<g' + (cls ? ' class="' + cls + '"' : '') + (delay != null ? ' style="animation-delay:' + f1(delay) + 's"' : '') + '>' +
      inner + '</g></g>';
  }
  function motionCss(id, rules) {
    return '<style>' +
      '.bg-' + id + ' .m{transform-box:fill-box;transform-origin:center}' + rules +
      '@media (prefers-reduced-motion: reduce){.bg-' + id + ' .m{animation:none!important}}</style>';
  }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length) % arr.length]; }

  // ===================================================================
  // 1. LIME: confetti explosion — a dense scattered field of mixed stickers,
  //    rejection-sampled out of the text zone, everything tumbling at a different angle.
  // ===================================================================
  registerBg({
    id: 'memphis-confetti',
    name: 'Confetti Bomb',
    palette: 'cream',
    render: function (root, c) {
      var P = c.P, r = cookedRng(4471);
      var cols = [P.orange, P.charcoal, P.charcoal, P.cream];
      var out = [], pts = [];
      // Quiet hero behind the title: one giant white half-moon rising from the bottom edge.
      out.push('<path d="M300 1000 A500 500 0 0 1 1300 1000Z" fill="' + P.cream + '" opacity=".38"/>');
      out.push('<g opacity=".55">' + place(800, 470, -6, S.squiggle(1300, P.cream, 22, 6)) + '</g>');
      var tries = 0;
      while (pts.length < 66 && tries < 6000) {
        tries++;
        var x = -40 + r() * 1680, y = -40 + r() * 1080;
        // keep stickers (up to ~130 units wide) clear of the title, wider margin left/right
        if (x > TZ.x0 - 100 && x < TZ.x1 + 100 && y > TZ.y0 - 60 && y < TZ.y1 + 60) continue;
        var ok = true;
        for (var i = 0; i < pts.length; i++) {
          var dx = pts[i][0] - x, dy = pts[i][1] - y;
          if (dx * dx + dy * dy < 100 * 100) { ok = false; break; }
        }
        if (!ok) continue;
        pts.push([x, y]);
        var col = pick(r, cols), s = 44 + r() * 80, rot = r() * 360, kind = Math.floor(r() * 11), sh;
        switch (kind) {
          case 0: sh = S.strip(s * 0.9, 18, col); break;
          case 1: sh = S.strip(s * 0.7, 16, col); break;
          case 2: sh = S.sparkle(s * 1.1, col, r() < 0.4 ? P.charcoal : null); break;
          case 3: sh = S.squiggle(s * 1.3, col, 11, 3); break;
          case 4: sh = S.zigzag(s * 1.2, col, 10, 4); break;
          case 5: sh = S.tri(s, col, r() < 0.5 ? P.charcoal : null, 5); break;
          case 6: sh = S.moon(s, col); break;
          case 7: sh = S.pill(s * 1.1, s * 0.38, col); break;
          case 8: sh = S.burst(s * 0.9, col, 10); break;
          case 9: sh = S.ring(s * 0.7, col, 9); break;
          default: sh = S.pillSplit(s * 1.1, s * 0.42, P.cream, col === P.cream ? P.orange : col, P.charcoal);
        }
        var anim = r() < 0.45 ? 'm c' + (1 + Math.floor(r() * 3)) : '';
        out.push(place(x, y, rot, sh, anim, anim ? -r() * 12 : null));
      }
      var id = 'memphis-confetti';
      root.innerHTML = motionCss(id,
        '.bg-' + id + ' .c1{animation:mc-a 9s ease-in-out infinite alternate}' +
        '.bg-' + id + ' .c2{animation:mc-b 12s ease-in-out infinite alternate}' +
        '.bg-' + id + ' .c3{animation:mc-c 15s ease-in-out infinite alternate}' +
        '@keyframes mc-a{to{transform:translateY(14px) rotate(18deg)}}' +
        '@keyframes mc-b{to{transform:translate(-10px,-12px) rotate(-24deg)}}' +
        '@keyframes mc-c{to{transform:translateX(12px) rotate(40deg)}}') +
        '<svg ' + VB + '>' + out.join('') + '</svg>';
    },
  });

  // ===================================================================
  // 2. PINK: thick violet ribbon snaking diagonally across the whole frame,
  //    mint-edged, with stickers riding on it (outside the text zone).
  // ===================================================================
  registerBg({
    id: 'memphis-ribbon',
    name: 'Ribbon Ride',
    palette: 'cream',
    render: function (root, c) {
      var P = c.P, r = cookedRng(918);
      // The ribbon rides low (OY) so it passes under the slide's text, not through it
      var OY = 300;
      var segs = [
        [[-200, 980], [200, 1160], [440, 560], [800, 540]],
        [[800, 540], [1160, 520], [1360, -80], [1800, 120]],
      ].map(function (sg) { return sg.map(function (pt) { return [pt[0], pt[1] + OY]; }); });
      function bez(sg, t) {
        var u = 1 - t, a = u * u * u, b = 3 * u * u * t, cc = 3 * u * t * t, d = t * t * t;
        return [a * sg[0][0] + b * sg[1][0] + cc * sg[2][0] + d * sg[3][0], a * sg[0][1] + b * sg[1][1] + cc * sg[2][1] + d * sg[3][1]];
      }
      var d = 'M' + segs[0][0] + ' C' + segs[0][1] + ' ' + segs[0][2] + ' ' + segs[0][3] + ' C' + segs[1][1] + ' ' + segs[1][2] + ' ' + segs[1][3];
      var out = [];
      // Background texture: a field of tiny white dots on the upper-left side, zigzags lower-right.
      out.push('<g opacity=".5">' + place(330, 170, 0, S.dots(7, 4, 34, 5, P.cream)) + '</g>');
      out.push(place(1290, 860, -8, S.zigzag(380, P.cream, 16, 8)));
      out.push(place(1340, 930, -8, S.zigzag(380, P.charcoal, 16, 8)));
      // The ribbon: offset mint shadow, ink edge, violet body, dashed mint stitch.
      out.push('<path d="' + d + '" transform="translate(16 18)" fill="none" stroke="' + P.cream + '" stroke-width="210" stroke-linecap="round"/>');
      out.push('<path d="' + d + '" fill="none" stroke="' + P.charcoal + '" stroke-width="210" stroke-linecap="round"/>');
      out.push('<path d="' + d + '" fill="none" stroke="' + P.butter + '" stroke-width="170" stroke-linecap="round"/>');
      out.push('<path d="' + d + '" fill="none" stroke="' + P.charcoal + '" stroke-width="6" stroke-dasharray="26 22" opacity=".45"/>');
      // Stickers riding the ribbon.
      var riders = [
        [0, 0.34, S.sparkle(120, P.butter, P.charcoal)],
        [0, 0.5, S.moon(120, P.orange, P.charcoal)],
        [0, 0.62, S.burst(100, P.butter, 14)],
        [1, 0.56, S.pillSplit(150, 60, P.butter, P.cream, P.charcoal)],
        [1, 0.68, S.tri(118, P.cream, P.charcoal, 6)],
        [1, 0.8, S.sparkle(130, P.cream, P.charcoal)],
      ];
      riders.forEach(function (rd, i) {
        var p = bez(segs[rd[0]], rd[1]);
        if (inZone(p[0], p[1], 40)) return;
        out.push(place(p[0], p[1], -30 + r() * 60, rd[2], 'm rr' + (i % 2), -i * 2.3));
      });
      // Free-floating stickers off the ribbon.
      out.push(place(150, 330, 12, S.squiggle(190, P.butter, 14, 4)));
      out.push(place(640, 120, -18, S.pill(170, 54, P.cream, P.charcoal), 'm rf', -3));
      out.push(place(980, 90, 22, S.triOutline(110, P.cream, 10)));
      out.push(place(1480, 400, -30, S.semiRings(170, P.butter, 14)));
      out.push(place(560, 860, 0, S.plus(70, P.cream, 14), 'm rr0', -5));
      out.push(place(1480, 650, 0, S.dots(3, 3, 30, 7, P.charcoal)));
      out.push(place(90, 120, 30, S.moon(110, P.butter, P.charcoal), 'm rf', -7));
      var id = 'memphis-ribbon';
      root.innerHTML = motionCss(id,
        '.bg-' + id + ' .rr0{animation:mr-spin 40s linear infinite}' +
        '.bg-' + id + ' .rr1{animation:mr-spin 52s linear infinite reverse}' +
        '.bg-' + id + ' .rf{animation:mr-bob 8s ease-in-out infinite alternate}' +
        '@keyframes mr-spin{to{transform:rotate(360deg)}}' +
        '@keyframes mr-bob{to{transform:translateY(-16px) rotate(8deg)}}') +
        '<svg ' + VB + '>' + out.join('') + '</svg>';
    },
  });

  // ===================================================================
  // 3. MINT: sticker-sheet border frame — a packed band of shapes around all
  //    four edges, an empty middle with one thin dashed "cut line".
  // ===================================================================
  registerBg({
    id: 'memphis-frame',
    name: 'Sticker Sheet',
    palette: 'cobalt',
    render: function (root, c) {
      var P = c.P, r = cookedRng(2207);
      var cols = [P.orange, P.charcoal, P.charcoal];
      var out = [];
      // Cut line around the empty middle.
      out.push('<rect x="250" y="215" width="1100" height="570" rx="46" fill="none" stroke="' + P.charcoal + '" stroke-width="5" stroke-dasharray="18 16" opacity=".35"/>');
      var kinds = ['sparkle', 'tri', 'squiggle', 'moon', 'pill', 'dots', 'burst', 'zig', 'checker', 'ring', 'split', 'plus', 'semi'];
      var k = 0;
      function sticker(x, y, s) {
        var col = cols[k % 3], kind = kinds[(k * 5 + 3) % kinds.length], sh;
        k++;
        switch (kind) {
          case 'sparkle': sh = S.sparkle(s * 1.15, col === P.charcoal ? P.butter : col, P.charcoal); break;
          case 'tri': sh = S.tri(s, P.butter, P.charcoal, 6); break;
          case 'squiggle': sh = S.squiggle(s * 1.3, col, 13, 3); break;
          case 'moon': sh = S.moon(s, col); break;
          case 'pill': sh = S.pill(s * 1.25, s * 0.44, col); break;
          case 'dots': sh = S.dots(3, 3, s * 0.32, s * 0.08, col); break;
          case 'burst': sh = S.burst(s, col, 12); break;
          case 'zig': sh = S.zigzag(s * 1.3, col, 12, 4); break;
          case 'checker': sh = S.checker(4, s * 0.22, P.charcoal, P.cream); break;
          case 'ring': sh = S.ring(s * 0.78, col, 12); break;
          case 'split': sh = S.pillSplit(s * 1.25, s * 0.46, P.orange, P.butter, P.charcoal); break;
          case 'plus': sh = S.plus(s * 0.8, col, 16); break;
          default: sh = S.semiRings(s * 1.1, col, 10);
        }
        var w = r() < 0.3 ? 'm fw' + (k % 2) : '';
        out.push(place(x + (r() - 0.5) * 22, y + (r() - 0.5) * 18, (r() - 0.5) * 70, sh, w, w ? -r() * 10 : null));
      }
      // Top & bottom bands span the full width (these carry the portrait crop).
      var n = 13, step = 1480 / (n - 1);
      for (var i = 0; i < n; i++) {
        var s = 74 + r() * 34;
        sticker(60 + i * step, 88 + (i % 2) * 26, s);
        sticker(60 + (i + 0.5) * (1480 / n), 900 - (i % 2) * 26, s);
      }
      // Left & right columns.
      for (var j = 0; j < 4; j++) {
        var yy = 300 + j * 135;
        sticker(80 + (j % 2) * 40, yy, 80 + r() * 26);
        sticker(1520 - (j % 2) * 40, yy + 60, 80 + r() * 26);
      }
      // A few small stickers pinned over the cut line, above and below the title.
      [[640, 215, 78], [960, 215, 72], [780, 785, 78], [1080, 785, 70]].forEach(function (q) { sticker(q[0], q[1], q[2]); });
      var id = 'memphis-frame';
      root.innerHTML = motionCss(id,
        '.bg-' + id + ' .fw0{animation:mf-w 6s ease-in-out infinite alternate}' +
        '.bg-' + id + ' .fw1{animation:mf-w 8s ease-in-out infinite alternate-reverse}' +
        '@keyframes mf-w{from{transform:rotate(-9deg)}to{transform:rotate(9deg) scale(1.06)}}') +
        '<svg ' + VB + '>' + out.join('') + '</svg>';
    },
  });

  // ===================================================================
  // 4. WHITE: a tilted pink/white checkerboard floor across the bottom third,
  //    with big geometric shapes tumbling through the air above it.
  // ===================================================================
  registerBg({
    id: 'memphis-checker',
    name: 'Checker Drop',
    palette: 'cream',
    render: function (root, c) {
      var P = c.P;
      var out = [];
      // Quiet giant behind the title: a huge pale mint half-moon.
      out.push('<g opacity=".55">' + place(800, 560, 0, S.moon(900, P.cream)) + '</g>');
      // Checker floor: drawn flat, then tilted; top edge stays below the text zone.
      var cell = 90, rows = '', y0 = 800;   // floor starts low enough that the last pill clears the zigzag
      for (var i = -4; i < 24; i++) for (var j = 0; j < 5; j++) if ((i + j) % 2 === 0)
        rows += '<rect x="' + (i * cell) + '" y="' + (y0 + j * cell) + '" width="' + cell + '" height="' + cell + '"/>';
      out.push('<g transform="rotate(-3 800 880)">' +
        '<rect x="-400" y="' + y0 + '" width="2400" height="600" fill="' + P.cream + '"/>' +
        '<g fill="' + P.orange + '">' + rows + '</g>' +
        '<rect x="-400" y="' + (y0 - 26) + '" width="2400" height="26" fill="' + P.charcoal + '"/>' +
        place(800, y0 - 52, 0, S.zigzag(2000, P.charcoal, 12, 50, 18)) +
        '</g>');
      // Tumbling shapes (sky above the floor and the gaps beside the title).
      var T = [
        [210, 150, 14, S.tri(190, P.charcoal, P.charcoal, 8), 't1'],
        [560, 110, -20, S.pillSplit(220, 80, P.butter, P.orange, P.charcoal), 't2'],
        [880, 150, 30, S.sparkle(170, P.butter, P.charcoal), 't3'],
        [1190, 90, 0, S.semiRings(200, P.orange, 16), 't1'],
        [1450, 230, -12, S.moon(170, P.charcoal, P.charcoal), 't2'],
        [110, 500, 40, S.burst(130, P.charcoal, 18), 't3'],
        [1500, 540, 8, S.checker(4, 28, P.charcoal, P.cream), 't1'],
        [1250, 300, 0, S.squiggle(210, P.charcoal, 14, 4), 't2'],   // out of the title's way
        [1020, 240, 0, S.triOutline(110, P.orange, 12), 't3'],
        [380, 270, 0, S.ring(70, P.orange, 12), 't1'],
        [1320, 390, -30, S.pill(140, 48, P.orange, P.charcoal), 't2'],
        [300, 640, 18, S.sparkle(90, P.orange), 't3'],
        [40, 330, 0, S.dots(3, 4, 30, 7, P.charcoal), ''],
      ];
      T.forEach(function (o, i) { out.push(place(o[0], o[1], o[2], o[3], o[4] ? 'm ' + o[4] : '', -i * 1.7)); });
      var id = 'memphis-checker';
      root.innerHTML = motionCss(id,
        '.bg-' + id + ' .t1{animation:mk-a 14s ease-in-out infinite alternate}' +
        '.bg-' + id + ' .t2{animation:mk-b 18s ease-in-out infinite alternate}' +
        '.bg-' + id + ' .t3{animation:mk-c 22s linear infinite}' +
        '@keyframes mk-a{to{transform:translateY(18px) rotate(25deg)}}' +
        '@keyframes mk-b{to{transform:translate(10px,-14px) rotate(-30deg)}}' +
        '@keyframes mk-c{to{transform:rotate(360deg)}}') +
        '<svg ' + VB + '>' + out.join('') + '</svg>';
    },
  });
})();
