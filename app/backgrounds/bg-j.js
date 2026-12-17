// Cooked backgrounds, set J: "Party, library & card packs" — drawn for the 9:16 portrait card (900x1600).
// Three layouts, three layout logics:
//   party-balloons   a balloon bunch rising out of the bottom band, hats + cake slice + curly streamers along the top
//   library-shelves  two static bookshelf rows (very top, very bottom) with leaning books, stacks and ribbon bookmarks
//   holo-card-packs  torn foil packs lying in the bottom corners, face-down cards + a foil strip scattered up top
// Content zone kept clear: x 63-837, y 288-1280 (viewBox units). Every floating object is a top-level <g>;
// rows that must not drift (shelves, stripe bands, confetti) sit in one full-height <g>, which the motion layer leaves still.
(function () {
  var VB = 'viewBox="0 0 900 1600" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;display:block"';
  var INK = '#141210', YEL = '#FFE047', FONT = 'Bricolage Grotesque, sans-serif';

  function f1(n) { return Math.round(n * 10) / 10; }
  function pts(a) { return a.map(function (p) { return f1(p[0]) + ',' + f1(p[1]); }).join(' '); }
  function T(x, y, rot, s) {
    return 'translate(' + f1(x) + ' ' + f1(y) + ')' + (rot ? ' rotate(' + f1(rot) + ')' : '') + (s && s !== 1 ? ' scale(' + s + ')' : '');
  }
  function G(x, y, rot, inner, s) { return '<g transform="' + T(x, y, rot, s) + '">' + inner + '</g>'; }
  function S(sw) { return ' stroke="' + INK + '" stroke-width="' + sw + '" stroke-linejoin="round"'; }
  function poly(p, fill, sw, extra) { return '<polygon points="' + pts(p) + '" fill="' + fill + '"' + (sw ? S(sw) : '') + (extra || '') + '/>'; }
  function rct(x, y, w, h, fill, sw, rx, extra) {
    return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '"' + (rx ? ' rx="' + rx + '"' : '') +
      ' fill="' + fill + '"' + (sw ? S(sw) : '') + (extra || '') + '/>';
  }
  function circ(x, y, r, fill, sw, extra) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + fill + '"' + (sw ? S(sw) : '') + (extra || '') + '/>'; }
  function path(d, fill, sw, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (sw ? S(sw) : '') + (extra || '') + '/>'; }
  function line(d, col, sw) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function word(x, y, s, size, fill, extra) {
    return '<text x="' + f1(x) + '" y="' + f1(y) + '" font-family="' + FONT + '" font-weight="900" font-size="' + f1(size) +
      '" fill="' + fill + '" text-anchor="middle"' + (extra || '') + '>' + s + '</text>';
  }
  // 4-point sparkle star centred on 0,0
  function sparkleD(s) {
    var h = s / 2, k = s * 0.08;
    return 'M0 ' + f1(-h) + 'Q' + f1(k) + ' ' + f1(-k) + ' ' + f1(h) + ' 0Q' + f1(k) + ' ' + f1(k) + ' 0 ' + f1(h) +
      'Q' + f1(-k) + ' ' + f1(k) + ' ' + f1(-h) + ' 0Q' + f1(-k) + ' ' + f1(-k) + ' 0 ' + f1(-h) + 'Z';
  }
  function sparkle(s, fill, sw) { return path(sparkleD(s), fill, sw); }
  // Curly line hanging down from (x0, y0): a trochoid, R > c gives real loops.
  function curl(x0, y0, R, c, turns, dir) {
    var d = 'M' + f1(x0) + ' ' + f1(y0), n = Math.ceil(turns * 2 * Math.PI / 0.26);
    for (var i = 1; i <= n; i++) {
      var t = i * 0.26;
      d += 'L' + f1(x0 + dir * R * Math.sin(t)) + ' ' + f1(y0 + c * t - R * (1 - Math.cos(t)));
    }
    return d;
  }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function shift(p, dx, dy) { return p.map(function (q) { return [q[0] + dx, q[1] + dy]; }); }
  // keep the part of a convex polygon where a*x + b*y <= c
  function clipHalf(p, a, b, c) {
    var out = [];
    for (var i = 0; i < p.length; i++) {
      var A = p[i], B = p[(i + 1) % p.length], da = a * A[0] + b * A[1] - c, db = a * B[0] + b * B[1] - c;
      if (da <= 0) out.push(A);
      if ((da < 0 && db > 0) || (da > 0 && db < 0)) { var t = da / (da - db); out.push(lerp(A, B, t)); }
    }
    return out;
  }
  function clipBox(p, x0, y0, x1, y1) {
    p = clipHalf(p, -1, 0, -x0); p = clipHalf(p, 1, 0, x1); p = clipHalf(p, 0, -1, -y0); return clipHalf(p, 0, 1, y1);
  }
  // A straight band of flat stripes: centre line from p0 to p1, stripes stacked along the normal.
  function stripeBand(p0, p1, cols, sw) {
    var dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, o = '';
    var half = cols.length * sw / 2;
    cols.forEach(function (col, i) {
      var a = -half + i * sw, b = a + sw + 0.6;
      o += poly([[p0[0] + nx * a, p0[1] + ny * a], [p1[0] + nx * a, p1[1] + ny * a], [p1[0] + nx * b, p1[1] + ny * b], [p0[0] + nx * b, p0[1] + ny * b]], col);
    });
    [-half, half].forEach(function (a) {
      o += line('M' + f1(p0[0] + nx * a) + ' ' + f1(p0[1] + ny * a) + 'L' + f1(p1[0] + nx * a) + ' ' + f1(p1[1] + ny * a), INK, 6);
    });
    return o;
  }

  // ===================================================================
  // 1. MINT: Birthday Bash — balloon bunch rising out of the bottom band,
  //    curly streamers, two party hats and a cake slice along the top.
  // ===================================================================
  function balloonD(rx, ry) {
    return 'M0 ' + -ry + 'C' + f1(rx * 0.58) + ' ' + -ry + ' ' + rx + ' ' + f1(-ry * 0.55) + ' ' + rx + ' ' + f1(-ry * 0.08) +
      'C' + rx + ' ' + f1(ry * 0.45) + ' ' + f1(rx * 0.4) + ' ' + f1(ry * 0.9) + ' 0 ' + ry +
      'C' + f1(-rx * 0.4) + ' ' + f1(ry * 0.9) + ' ' + -rx + ' ' + f1(ry * 0.45) + ' ' + -rx + ' ' + f1(-ry * 0.08) +
      'C' + -rx + ' ' + f1(-ry * 0.55) + ' ' + f1(-rx * 0.58) + ' ' + -ry + ' 0 ' + -ry + 'Z';
  }
  function balloon(x, y, rx, ry, rot, col, hl, turns, dir) {
    var d = balloonD(rx, ry), o = '';
    o += line(curl(0, ry + 14, 11, 8, turns, dir), INK, 5);
    o += path(d, INK, 0, ' transform="translate(9 11)"');
    o += path(d, col, 7);
    o += line('M' + f1(-rx * 0.62) + ' ' + f1(-ry * 0.12) + 'Q' + f1(-rx * 0.62) + ' ' + f1(-ry * 0.68) + ' ' + f1(-rx * 0.1) + ' ' + f1(-ry * 0.78), hl, f1(rx * 0.16));
    o += poly([[0, ry - 4], [15, ry + 17], [-15, ry + 17]], col, 5);
    return G(x, y, rot, o);
  }
  function partyHat(x, y, rot, s, cone, deco, pom, brim, style) {
    var H = 150, W = 62, o = '';
    function hw(yy) { return W * (yy + H) / H; }
    function band(t0, t1) { var a = -H + H * t0, b = -H + H * t1; return [[-hw(a), a], [hw(a), a], [hw(b), b], [-hw(b), b]]; }
    o += poly([[0, -H], [W + 14, 4], [W + 14, 18], [-W - 14, 18], [-W - 14, 4]], INK, 0, ' transform="translate(9 11)"');
    o += poly([[0, -H], [W, 0], [-W, 0]], cone);
    if (style === 'dots') {
      [[-6, -96, 9], [18, -58, 11], [-26, -30, 11], [12, -18, 8]].forEach(function (q) { o += circ(q[0], q[1], q[2], deco); });
    } else {
      o += poly(band(0.3, 0.44), deco) + poly(band(0.62, 0.76), deco);
    }
    o += poly([[0, -H], [W, 0], [-W, 0]], 'none', 7);
    o += rct(-W - 14, -10, 2 * W + 28, 26, brim, 6, 13);
    o += circ(0, -H, 21, pom, 6);
    return G(x, y, rot, o, s);
  }
  function cakeSlice(x, y, rot, s, P) {
    var Tp = [-125, 18], B = [92, -12], A = [118, -78], h = 86, o = '';
    var Tb = [Tp[0], Tp[1] + h], Bb = [B[0], B[1] + h], Ab = [A[0], A[1] + h];
    function layer(t0, t1) { return [[Tp[0], Tp[1] + h * t0], [B[0], B[1] + h * t0], [B[0], B[1] + h * t1], [Tp[0], Tp[1] + h * t1]]; }
    o += poly(shift([Tp, A, Ab, Bb, Tb], 9, 11), INK);
    o += poly([B, A, Ab, Bb], P.orange, 6);                       // frosted outer crust
    o += poly([Tp, B, Bb, Tb], YEL, 6);                         // sponge cut face
    o += poly(layer(0.34, 0.47), P.cream) + poly(layer(0.64, 0.75), P.orange);
    o += poly([Tp, B, Bb, Tb], 'none', 6);
    o += poly([Tp, B, A], P.cream, 6);                          // frosting top
    var d = 'M' + f1(Tp[0]) + ' ' + f1(Tp[1]) + 'L' + f1(B[0]) + ' ' + f1(B[1]), dep = [12, 22, 10, 24, 14, 20];
    for (var i = 6; i > 0; i--) {
      var p1 = lerp(Tp, B, (i - 1) / 6), m = lerp(Tp, B, (i - 0.5) / 6);
      d += 'Q' + f1(m[0]) + ' ' + f1(m[1] + dep[i - 1] * 2) + ' ' + f1(p1[0]) + ' ' + f1(p1[1]);
    }
    o += path(d + 'Z', P.cream, 5);                             // drips over the cut face
    [[-62, 3, 20, P.charcoal], [-22, -10, -30, P.orange], [62, -32, 50, P.butter], [96, -52, -12, P.charcoal]].forEach(function (q) {
      o += rct(q[0] - 8, q[1] - 3, 16, 6, q[3], 0, 3, ' transform="rotate(' + q[2] + ' ' + q[0] + ' ' + q[1] + ')"');
    });
    o += rct(18, -98, 22, 78, P.charcoal, 5, 4);                  // candle
    o += poly([[18, -80], [40, -90], [40, -78], [18, -68]], P.cream) + poly([[18, -54], [40, -64], [40, -52], [18, -42]], P.cream);
    o += line('M29 -98V-108', INK, 4);
    o += path('M29 -150Q50 -118 29 -106Q8 -118 29 -150Z', YEL, 5);
    o += path('M29 -130Q38 -116 29 -112Q20 -116 29 -130Z', P.orange);
    return G(x, y, rot, o, s);
  }
  function streamer(x, y0, turns, col, dir) {
    var d = curl(x, y0, 24, 14, turns, dir);
    return '<g>' + line(d, INK, 24) + line(d, col, 13) + '</g>';
  }

  registerBg({
    id: 'party-balloons',
    name: 'Birthday Bash',
    palette: 'cobalt',
    render: function (root, c) {
      var P = c.P, r = cookedRng(3303), out = [];
      // Quiet hero behind the age number: one giant pale balloon + its string.
      out.push('<g opacity=".34">' + path(balloonD(300, 360), P.cream, 0, ' transform="translate(470 760)"') + '</g>');
      // Confetti: one full-height layer of bare bits (the motion layer leaves it still), top band, gutters, bottom.
      var cf = [], placed = [], cols = [P.orange, P.charcoal, YEL, P.cream, P.butter], tries = 0;
      while (placed.length < 40 && tries++ < 4000) {
        var x = r() * 900, y = r() * 1600;
        if (!(y < 262 || y > 1310 || x < 44 || x > 856)) continue;
        var ok = true;
        for (var i = 0; i < placed.length; i++) if (Math.hypot(placed[i][0] - x, placed[i][1] - y) < 62) { ok = false; break; }
        if (!ok) continue;
        placed.push([x, y]);
        var col = cols[placed.length % cols.length], k = r(), rot = Math.round(r() * 180);
        if (k < 0.5) cf.push(rct(x - 15, y - 6, 30, 12, col, 0, 2, ' transform="rotate(' + rot + ' ' + f1(x) + ' ' + f1(y) + ')"'));
        else if (k < 0.78) cf.push(circ(x, y, 8, col));
        else cf.push(poly([[x, y - 11], [x + 10, y + 7], [x - 10, y + 7]], col, 0, ' transform="rotate(' + rot + ' ' + f1(x) + ' ' + f1(y) + ')"'));
      }
      out.push('<g>' + cf.join('') + rct(0, 0, 900, 1600, 'none') + '</g>');
      // Curly streamers hanging from the top edge.
      out.push(streamer(38, -40, 3.1, P.orange, 1));
      out.push(streamer(300, -40, 2.1, YEL, -1));
      out.push(streamer(612, -40, 2.4, P.charcoal, 1));
      out.push(streamer(866, -40, 3.3, P.butter, -1));
      // Party hats + cake slice in the top band.
      out.push(partyHat(158, 236, -14, 0.92, P.orange, P.cream, YEL, P.butter, 'stripes'));
      out.push(cakeSlice(458, 166, -4, 0.84, P));
      out.push(partyHat(760, 238, 15, 0.86, P.charcoal, YEL, P.orange, P.cream, 'dots'));
      // Two small balloons peeking in from the side gutters.
      out.push(balloon(-4, 640, 50, 60, 12, P.butter, P.cream, 2, 1));
      out.push(balloon(906, 960, 50, 60, -12, P.orange, P.cream, 2, -1));
      // The bunch, rising out of the bottom band (back row first).
      [
        [182, 1402, 62, 76, -6, YEL, P.cream, -1],
        [560, 1394, 62, 76, 8, P.butter, P.cream, 1],
        [44, 1468, 70, 84, -10, P.charcoal, P.cream, 1],
        [356, 1460, 72, 86, -2, P.orange, P.cream, -1],
        [720, 1448, 70, 84, 6, P.cream, P.cream, 1],
        [880, 1408, 62, 76, 12, P.charcoal, P.cream, -1],
      ].forEach(function (b) { out.push(balloon(b[0], b[1], b[2], b[3], b[4], b[5], b[6], 3, b[7])); });
      root.innerHTML = '<svg ' + VB + '>' + out.join('') + '</svg>';
    },
  });

  // ===================================================================
  // 2. PINK: Library — a bookshelf row across the very top and the very bottom
  //    (static), leaning books, lying stacks with tucked ribbon bookmarks; sparkles float in the gutters.
  // ===================================================================
  registerBg({
    id: 'library-shelves',
    name: 'Library',
    palette: 'cream',
    render: function (root, c) {
      var P = c.P, r = cookedRng(5150), out = [];
      var bodies = [P.cream, P.butter, P.cream, P.charcoal, YEL, INK, P.cream, P.cream, P.charcoal, P.butter, YEL];
      var words = ['LORE', 'BUGS', 'VOL 1', 'DIFF', 'VOL 2', 'NOTES'];
      var k = 0, wi = 0, ri = 0;
      function deco(col) { return col === INK || col === P.charcoal ? P.cream : INK; }
      function accent(col) { return col === P.butter || col === YEL ? P.charcoal : col === P.cream || col === P.cream ? P.orange : P.butter; }
      // one spine, drawn at x0..x0+w, y -h..0
      function spine(x0, w, h, col, kind, ribbon) {
        var o = '', dc = deco(col), ac = accent(col);
        if (ribbon) o += poly([[x0 + w * 0.62, -h + 10], [x0 + w * 0.62, -h - 36], [x0 + w * 0.62 + 8, -h - 27], [x0 + w * 0.62 + 16, -h - 36], [x0 + w * 0.62 + 16, -h + 10]], ribbon, 4);
        o += rct(x0, -h, w, h, col, 6, 5);
        if (kind === 0) o += rct(x0, -h + 16, w, 13, ac, 4) + rct(x0, -32, w, 13, ac, 4);
        else if (kind === 1) o += rct(x0 + w * 0.2, -h * 0.68, w * 0.6, h * 0.3, P.cream, 4, 4) + rct(x0 + w * 0.32, -h * 0.58, w * 0.36, 6, INK, 0, 3);
        else if (kind === 2) {
          var fs = Math.min(w * 0.44, 30);
          o += '<text transform="translate(' + f1(x0 + w / 2 + fs * 0.36) + ' ' + f1(-h * 0.52) + ') rotate(-90)" font-family="' + FONT +
            '" font-weight="900" font-size="' + f1(fs) + '" fill="' + dc + '" text-anchor="middle">' + words[wi++ % words.length] + '</text>';
          o += rct(x0, -22, w, 9, dc, 0);
        } else if (kind === 3) o += G(x0 + w / 2, -h * 0.56, 0, sparkle(w * 0.62, ac, 4)) + rct(x0, -h + 12, w, 8, dc, 0) + rct(x0, -20, w, 8, dc, 0);
        else o += circ(x0 + w / 2, -h * 0.7, w * 0.2, ac, 4) + rct(x0, -h * 0.42, w, 22, ac, 4);
        return o;
      }
      // a row of books standing on `base`, laid out from a plan string
      // b upright, m upright with a ribbon, L leans right on the next book, R leans left on the previous, s lying stack, g gap
      function row(base, hMin, hMax, plan) {
        var o = '', over = '', x = -34;
        plan.split('').forEach(function (it) {
          if (x > 940) return;
          var w = 52 + r() * 34, h = hMin + r() * (hMax - hMin), col = bodies[k % bodies.length], kind = (k * 3 + 1) % 5;
          k++;
          if (it === 'g') { x += 22 + r() * 26; return; }
          if (it === 'b' || it === 'm') {
            o += G(x, base, 0, spine(0, w, h, col, kind, it === 'm' ? [P.cream, YEL, P.butter][k % 3] : null));
            x += w;
          } else if (it === 'L') {
            var th = 15 + r() * 6, h2 = h * 0.9;
            o += G(x + w, base, th, spine(-w, w, h2, col, kind));
            x += w + h2 * Math.sin(th * Math.PI / 180);
          } else if (it === 'R') {
            var th2 = 14 + r() * 6, h3 = h * 0.9, px = x + h3 * Math.sin(th2 * Math.PI / 180);
            o += G(px, base, -th2, spine(0, w, h3, col, kind));
            x = px + w;
          } else if (it === 's') {
            var yb = 0, maxL = 0, n = 2 + Math.floor(r() * 2);
            for (var j = 0; j < n; j++) {
              var L = 142 + r() * 40, t = 30 + r() * 8, jx = (r() - 0.5) * 18, bc = bodies[(k + j * 2) % bodies.length];
              o += G(x + 8 + jx, base - yb, 0, rct(0, -t, L, t, bc, 6, 4) + rct(14, -t, 11, t, accent(bc), 4) + rct(L - 25, -t, 11, t, accent(bc), 4));
              // a ribbon bookmark tucked under the top book, poking out of its page edge
              if (j === n - 1) over += G(x + 8 + jx + L - 16, base - yb - t * 0.5, -22,
                poly([[0, -11], [78, -11], [66, 0], [78, 11], [0, 11]], [YEL, P.cream][ri++ % 2], 5) + rct(10, -11, 9, 22, INK));
              yb += t; maxL = Math.max(maxL, L);
            }
            x += maxL + 22;
          }
        });
        return o + over;
      }
      // Quiet "aura" rings behind the book in the middle.
      out.push('<g fill="none" stroke="' + P.cream + '" opacity=".07">' +
        circ(450, 790, 230, 'none', 0, ' stroke-width="46"') + circ(450, 790, 350, 'none', 0, ' stroke-width="40"') +
        circ(450, 790, 470, 'none', 0, ' stroke-width="34"') + '</g>');
      // Both shelves in one full-height group, so the motion layer leaves them standing still.
      var top = '<g>' + rct(-20, -20, 940, 252, INK, 0, 0, ' opacity=".16"') + row(232, 150, 214, 'bmbLbbgsgbmbRbbb') +
        rct(-20, 232, 940, 30, YEL, 7) + rct(-20, 262, 940, 14, INK) + '</g>';
      var bot = '<g>' + rct(-20, 1302, 940, 320, INK, 0, 0, ' opacity=".16"') + row(1556, 170, 236, 'bbRbgsbmbLbbbb') +
        rct(-20, 1556, 940, 30, YEL, 7) + rct(-20, 1586, 940, 30, INK) + '</g>';
      out.push('<g>' + top + bot + '</g>');
      // Sparkles: gutters, over the top row, just above the bottom row.
      [[30, 372, 46, P.butter], [870, 430, 42, P.cream], [872, 760, 52, P.cream], [28, 905, 38, YEL], [30, 1200, 44, P.cream],
        [30, 640, 34, P.cream], [868, 1010, 36, YEL],
        [870, 1250, 40, P.butter], [318, 40, 50, P.cream], [742, 58, 44, P.butter], [470, 1332, 38, P.cream]]
        .forEach(function (q) { out.push(G(q[0], q[1], 0, sparkle(q[2], q[3], 5))); });
      root.innerHTML = '<svg ' + VB + '>' + out.join('') + '</svg>';
    },
  });

  // ===================================================================
  // 3. VIOLET: Holo Packs — two torn-open foil packs lying in the bottom corners with
  //    cards poking out, face-down cards + a torn foil strip up top, flat holo stripe bands.
  // ===================================================================
  function cardBack(w, h, inner, gem, P) {
    var d = Math.min(w, h) * 0.3, o = '';
    o += rct(-w / 2 + 8, -h / 2 + 10, w, h, INK, 0, 14);
    o += rct(-w / 2, -h / 2, w, h, P.cream, 6, 14);
    o += rct(-w / 2 + 13, -h / 2 + 13, w - 26, h - 26, inner, 4, 8);
    o += poly([[0, -d], [d * 0.78, 0], [0, d], [-d * 0.78, 0]], gem, 5);
    o += sparkle(d * 0.95, P.cream, 3);
    return o;
  }
  function foilPack(x, y, rot, body, stripes, cards, P, r, s) {
    var W = 115, top = -140, o = '';
    // cards poking out of the torn top (drawn first, the foil front covers their lower half)
    o += G(-26, -128, -11, cardBack(132, 184, cards[0], P.butter, P));
    o += G(30, -140, 8, cardBack(132, 184, cards[1], YEL, P));
    var edge = [];
    for (var i = 0; i <= 10; i++) edge.push([-W + i * 23, top + (i % 2 ? -11 : 7) + (r() - 0.5) * 8]);
    var shape = edge.concat([[W, 190], [-W, 190]]);
    o += poly(shift(shape, 9, 11), INK);
    o += poly(shape, body);
    // flat holo stripes across the front, clipped to the pack
    stripes.forEach(function (col, j) {
      var a = -40 + j * 34;
      o += poly(clipBox([[-200, a + 60], [200, a - 60], [200, a - 26], [-200, a + 94]], -W, -86, W, 190), col);
    });
    o += rct(-W, -116, 2 * W, 44, INK);
    o += word(0, -82, 'HOLO', 36, P.butter, ' letter-spacing="3"');
    o += circ(0, 62, 46, P.charcoal, 6) + sparkle(62, P.butter, 4);
    o += poly(shape, 'none', 7);
    return G(x, y, rot, o, s);
  }
  function tornStrip(x, y, rot, P, r) {
    var top = [], bot = [], o = '';
    for (var i = 0; i <= 12; i++) top.push([-110 + i * 18.3, i % 2 ? -26 : -16]);
    for (var j = 10; j >= 0; j--) bot.push([-110 + j * 22, 20 + (j % 2 ? 8 : -6) + (r() - 0.5) * 6]);
    var shape = top.concat(bot);
    o += poly(shift(shape, 8, 9), INK);
    o += poly(shape, P.cream, 6);
    o += rct(-104, -6, 208, 9, P.orange) + rct(-104, 3, 208, 9, YEL);
    o += poly(shape, 'none', 6);
    return G(x, y, rot, o);
  }

  registerBg({
    id: 'holo-card-packs',
    name: 'Holo Packs',
    palette: 'charcoal',
    render: function (root, c) {
      var P = c.P, r = cookedRng(8808), out = [];
      var holo = [P.orange, YEL, P.butter, P.cream, P.cream];
      // Quiet hero: one giant faint 4-point sparkle behind the cards.
      out.push('<g opacity=".08">' + G(450, 830, 0, sparkle(1180, P.cream)) + '</g>');
      // Flat holo stripe bands across the top-left and bottom corners — one full-height group, stays still.
      out.push('<g>' + stripeBand([-80, 272], [520, -90], holo, 19) + stripeBand([200, 1690], [1000, 1440], holo.slice().reverse(), 19) + '</g>');
      // Face-down cards + torn foil strip scattered in the top band.
      out.push(G(118, 146, -15, cardBack(132, 184, P.orange, P.butter, P)));
      out.push(tornStrip(300, 204, -10, P, r));
      out.push(G(498, 150, 9, cardBack(132, 184, P.cream, P.charcoal, P)));
      out.push(G(812, 118, 21, cardBack(132, 184, YEL, P.orange, P)));
      // Torn-open packs lying in the bottom corners, openings toward the middle.
      out.push(foilPack(150, 1612, 22, P.orange, [P.cream, YEL, P.cream, P.butter], [P.cream, P.butter], P, r, 0.92));
      out.push(foilPack(762, 1618, -18, P.butter, [P.orange, P.cream, YEL, P.cream], [P.orange, YEL], P, r, 0.92));
      // A spilled face-down card between them.
      out.push(G(456, 1548, 84, cardBack(132, 184, P.cream, P.orange, P)));
      // Sparkles: top band gaps, gutters, bottom band.
      [[660, 236, 50, P.butter], [395, 36, 34, P.cream], [662, 52, 38, YEL], [30, 380, 40, P.cream], [870, 330, 44, P.butter],
        [872, 700, 36, YEL], [28, 960, 44, P.cream], [870, 1110, 40, P.cream], [30, 1250, 36, P.butter], [338, 1420, 36, P.cream],
        [586, 1424, 42, YEL]]
        .forEach(function (q) { out.push(G(q[0], q[1], 0, sparkle(q[2], q[3], 5))); });
      root.innerHTML = '<svg ' + VB + '>' + out.join('') + '</svg>';
    },
  });
})();
