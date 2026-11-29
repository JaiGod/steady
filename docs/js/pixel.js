/* Steady pixel sky: an original, code-drawn pixel-art scene (royal dusk, floating islands, pagodas,
   drifting clouds, falling blossoms, birds, sparkles). No images, works offline. Static when the
   user prefers reduced motion; paused when the tab is hidden. */
(function () {
  'use strict';
  var LITE = document.documentElement.classList.contains('lite'), FRAME = LITE ? 125 : 83;
  var PX = LITE ? 5 : 4, W = 0, H = 0, bg, g, fx, fg, t = 0, last = 0, raf = 0, parts = [], fxRaf = 0;
  var reduce = false; try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var seed = 7; function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  var BANDS = ['#1B1A4A', '#26225E', '#322B73', '#443685', '#5C4799', '#7C5BA6', '#A06FAE', '#C68AB4', '#E3A6B8', '#F2C3AE', '#FADDB0'];
  var WALL = ['#0F0F32', '#14143C', '#191848', '#201E57', '#282564', '#302C70', '#383379'];
  var GOLD = '#D9A93E', GOLD2 = '#FFE08A', GOLD3 = '#8F6A22';
  var stars = [], petals = [], motes = [], sparks = [], cam = 0, camT = 0, FY = 0, VX = 0;

  function mk(style, z) {
    var c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;image-rendering:pixelated;image-rendering:crisp-edges;pointer-events:none;z-index:' + z + ';' + style;
    document.body.appendChild(c); return c;
  }
  function rect(c, x, y, w, h) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
  function disc(cx, cy, r, c) { g.fillStyle = c; for (var dy = -r; dy <= r; dy++) { var dx = Math.floor(Math.sqrt(r * r - dy * dy)); g.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1); } }
  function glow(cx, cy, r, c, a) { g.globalAlpha = a; disc(cx, cy, r, c); g.globalAlpha = a * 1.2; disc(cx, cy, Math.round(r * 0.6), c); g.globalAlpha = 1; }
  function shade(x, y, w, h, a, c) { g.globalAlpha = a; rect(c || '#0A0824', x, y, w, h); g.globalAlpha = 1; }

  function setup() {
    W = Math.ceil(window.innerWidth / PX); H = Math.ceil(window.innerHeight / PX);
    bg.width = W; bg.height = H; fx.width = W; fx.height = H; seed = 7; FY = Math.floor(H * 0.6); VX = W / 2;
    stars = []; for (var i = 0; i < 16; i++) stars.push({ x: rnd(), y: rnd() * 0.7, ph: rnd() * 4 });
    petals = []; for (i = 0; i < Math.max(10, Math.round(W / 6)); i++) petals.push({ x: rnd() * W, y: rnd() * H, vy: 0.2 + rnd() * 0.35, vx: -0.1 + rnd() * 0.2, ph: rnd() * 6, big: rnd() < 0.3, c: rnd() < 0.5 ? '#F6A9C6' : rnd() < 0.5 ? '#FFD0E2' : '#E98BB5' });
    motes = []; for (i = 0; i < Math.max(24, Math.round(W * H / 500)); i++) motes.push({ x: rnd() * W, y: rnd() * H, vx: -0.05 + rnd() * 0.1, vy: -0.03 - rnd() * 0.08, ph: rnd() * 8 });
    sparks = []; for (i = 0; i < 10; i++) sparks.push({ x: Math.floor(rnd() * W), y: Math.floor(H * (0.1 + rnd() * 0.6)), ph: rnd() * 8 });
    if (reduce) draw(2);
  }

  /* ---------- pieces ---------- */
  function archRows(cx, top, w, h, fn) {
    var r = Math.floor(w / 2);
    for (var dy = 0; dy < h; dy++) {
      var dx = r; if (dy < r) { var d = r - dy; dx = Math.floor(Math.sqrt(Math.max(0, r * r - d * d))); }
      fn(cx - dx, top + dy, dx * 2 + 1, dy);
    }
  }
  function wallBG() {
    var bh = Math.ceil(FY / WALL.length);
    for (var i = 0; i < WALL.length; i++) { rect(WALL[i], 0, i * bh, W, bh + 1); if (i) for (var x = 0; x < W; x += 2) rect(WALL[i - 1], x, i * bh, 1, 1); }
    // cornice and wainscot
    var cy = Math.floor(FY * 0.14); rect(GOLD3, 0, cy, W, 1); rect(GOLD, 0, cy + 1, W, 1); rect('#1B1A4A', 0, cy + 2, W, 1);
    rect(GOLD, 0, FY - 10, W, 1); rect(GOLD3, 0, FY - 9, W, 1); rect('#2A1F5E', 0, FY - 8, W, 8);
    for (var x2 = 0; x2 < W; x2 += 8) rect('#3A2D7C', x2 + Math.round(cam * -1.5) % 8, FY - 7, 4, 5);
    // vertical panel lines
    for (var px = -8; px < W + 8; px += 20) rect('#13123A', px + Math.round(cam * -1.5), cy + 3, 1, FY - cy - 13);
  }
  function windowAt(cx, top, w, h, ph) {
    var ox = Math.round(cam * -1.5); cx += ox;
    archRows(cx, top - 1, w + 4, h + 2, function (x, y, ww) { rect(GOLD, x, y, ww, 1); });
    archRows(cx, top, w, h, function (x, y, ww, dy) { rect(BANDS[Math.min(BANDS.length - 1, Math.floor(dy / h * BANDS.length))], x, y, ww, 1); });
    stars.forEach(function (s) { var sx = cx - Math.floor(w / 2) + 2 + Math.floor(s.x * (w - 4)), sy = top + 3 + Math.floor(s.y * h * 0.5); if (Math.floor(t * 2 + s.ph) % 4) rect('#FFFFFF', sx, sy, 1, 1); });
    glow(cx + Math.floor(w * 0.2), top + Math.floor(h * 0.3), 7, '#FFF3C4', 0.18); disc(cx + Math.floor(w * 0.2), top + Math.floor(h * 0.3), 3, '#FFF6D6');
    rect(GOLD, cx, top, 1, h); rect(GOLD, cx - Math.floor(w / 2), top + Math.floor(h * 0.42), w, 1);
    rect(GOLD2, cx - Math.floor(w / 2) - 2, top + h, w + 5, 1); rect(GOLD3, cx - Math.floor(w / 2) - 2, top + h + 1, w + 5, 2);
  }
  function banner(cx, top, h, w) {
    cx += Math.round(cam * -1.5); rect(GOLD, cx - Math.floor(w / 2) - 1, top, w + 2, 1);
    for (var i = 0; i < h; i++) { var wave = Math.round(Math.sin(t * 1.3 + i * 0.25) * (i / h) * 1.5), tail = i > h - 4 ? (i - (h - 4)) : 0; rect(i % 6 < 1 ? '#C23A57' : '#8A1F3F', cx - Math.floor(w / 2) + wave + tail, top + 1 + i, w - tail * 2, 1); if (i % 5 === 2) rect(GOLD, cx + wave, top + 1 + i, 1, 1); }
  }
  function throne() {
    var vx = Math.round(VX + cam * -2), y = FY;
    rect('#3B2A78', vx - 16, y - 1, 32, 2); rect(GOLD, vx - 16, y - 2, 32, 1); rect('#4B2F8A', vx - 13, y - 4, 26, 2); rect(GOLD, vx - 13, y - 5, 26, 1); rect('#5B3A9A', vx - 10, y - 7, 20, 2); rect(GOLD2, vx - 10, y - 8, 20, 1);
    rect(GOLD, vx - 6, y - 26, 12, 18); rect('#8A1F3F', vx - 4, y - 24, 8, 12); rect(GOLD, vx - 7, y - 28, 14, 2); rect(GOLD2, vx - 2, y - 31, 5, 3); rect(GOLD2, vx, y - 33, 1, 2);
    rect(GOLD, vx - 8, y - 15, 3, 7); rect(GOLD, vx + 6, y - 15, 3, 7); rect('#C23A57', vx - 5, y - 12, 10, 4); rect(GOLD2, vx - 5, y - 13, 10, 1);
    glow(vx, y - 18, 16, '#FFE08A', 0.07 + 0.02 * Math.sin(t * 1.2));
  }
  function floor() {
    var ox = cam * 3, rows = H - FY;
    for (var y = FY; y < H; y++) {
      var tt = (y - FY + 0.5) / rows, z = 1 / (tt + 0.06), dt = Math.floor(z * 1.5), cw = W * (0.06 + 0.2 * tt), run = null, rs = 0;
      for (var x = 0; x <= W; x++) {
        var c;
        if (x === W) c = null; else {
          var dxp = x - VX - ox, ad = Math.abs(dxp);
          if (ad < cw) { c = ad > cw - 1.2 ? GOLD : ((Math.floor(dxp * z / W * 7) + dt) & 1) ? '#7B2F86' : '#6A2878'; }
          else c = ((Math.floor(dxp * z / W * 3.4) + dt) & 1) ? '#3C3578' : '#2B2562';
        }
        if (c !== run) { if (run) rect(run, rs, y, x - rs, 1); run = c; rs = x; }
      }
    }
    // soft polish: lighten near the camera, fog toward the throne
    shade(0, FY, W, Math.floor(rows * 0.18), 0.28, '#2E2A6B');
    // window light pools on the marble
    var gl = 0.1 + 0.05 * Math.sin(t * 0.9); g.globalAlpha = gl; for (var k = 0; k < 3; k++) { var py = FY + Math.floor(rows * (0.12 + k * 0.2)), pw = Math.floor(W * (0.1 + k * 0.1)); rect('#FFE9A8', VX + ox - pw / 2 + k * 3, py, pw, 2 + k); } g.globalAlpha = 1;
  }
  function rays() {
    var ox = Math.round(cam * -1.5), wcx = VX + ox, top = Math.floor(FY * 0.1), ww = Math.min(34, Math.round(W * 0.3));
    for (var r = 0; r < 4; r++) {
      var a = 0.05 + 0.04 * Math.sin(t * 0.7 + r * 1.3);
      for (var y = top + 8; y < H; y += 1) { var q = y - top, x0 = wcx - ww * 0.35 + r * (ww * 0.24) + q * 0.42 + cam * -3, wv = 3 + q * 0.055; g.globalAlpha = a * Math.max(0.2, 1 - q / (H * 1.1)); rect('#FFF1B8', x0, y, Math.round(wv), 1); }
    }
    g.globalAlpha = 1;
  }
  function column(side, p) {
    var base = Math.round(FY + (H - FY) * p * 0.85), top = Math.round(FY * (1 - p) * 0.35 - (p > 0.9 ? 12 : 0)), wd = 4 + Math.round(p * 9), cx = Math.round(VX + side * (W * 0.5) * (0.22 + 0.62 * p) + cam * -(2 + p * 9)), x = cx - Math.floor(wd / 2), h = base - top;
    rect('#7C72A6', x, top + 4, wd, h - 8); rect('#A79DCB', x, top + 4, Math.max(1, Math.round(wd * 0.5)), h - 8); rect('#E3DCF5', x, top + 4, Math.max(1, Math.round(wd * 0.22)), h - 8);
    for (var f = x + 2; f < x + wd - 1; f += 3) rect('#6A6196', f, top + 4, 1, h - 8);
    rect(GOLD, x - 2, top, wd + 4, 4); rect(GOLD2, x - 2, top, wd + 4, 1); rect(GOLD3, x - 1, top + 3, wd + 2, 1);
    rect(GOLD, x - 2, base - 4, wd + 4, 4); rect(GOLD2, x - 2, base - 4, wd + 4, 1); rect(GOLD3, x - 3, base - 1, wd + 6, 1);
    shade(x - 3, top, wd + 6, h + 1, (1 - p) * 0.42, '#2E2A6B');
    if (p > 0.3 && p < 0.9) { var fl = Math.floor(t * 9 + side * 3 + p * 7) % 3, sy = top + Math.round(h * 0.38), sx = side < 0 ? x + wd + 2 : x - 3; rect(GOLD, sx, sy + 3, 1, 2); rect(fl === 0 ? '#FFE9A8' : '#FFB44F', sx, sy + 1, 1, 2); if (fl === 1) rect('#FFF6D6', sx, sy, 1, 1); glow(sx, sy + 1, 6, '#FFC966', 0.1 + 0.03 * fl); }
  }
  function chandelier(cx, cy, size, ph) {
    var sw = Math.round(Math.sin(t * 0.6 + ph) * 1.4), x = Math.round(cx + cam * -4) + sw;
    rect(GOLD3, x, 0, 1, cy); glow(x, cy + 1, size * 2 + 2, '#FFC966', 0.1 + 0.02 * Math.sin(t * 3 + ph));
    rect(GOLD, x - size, cy, size * 2 + 1, 1); rect(GOLD2, x - size, cy, size * 2 + 1, 0); rect(GOLD3, x - size + 1, cy + 1, size * 2 - 1, 1); rect(GOLD, x - 1, cy + 2, 3, 2); rect(GOLD, x, cy + 4, 1, 2);
    for (var k = -2; k <= 2; k++) { var fx0 = x + Math.round(k * size / 2.2), fl = Math.floor(t * 8 + k * 2 + ph) % 3; rect('#F4EBD0', fx0, cy - 3, 1, 3); rect(fl === 0 ? '#FFF6D6' : '#FFB44F', fx0, cy - 5, 1, 2); if (fl === 1) rect('#FFE08A', fx0, cy - 6, 1, 1); }
    for (var d = -1; d <= 1; d++) { var tw = Math.floor(t * 2 + d + ph) % 3; rect(tw === 0 ? '#FFFFFF' : '#BFE6FF', x + d * Math.max(2, Math.round(size / 2)), cy + 2 + (d === 0 ? 4 : 2), 1, 1); }
  }
  function draw(tt) {
    t = tt; cam += ((camT + (reduce ? 0 : Math.sin(t * 0.22) * 0.45)) - cam) * 0.2;
    wallBG();
    var top = Math.floor(FY * 0.1), ww = Math.min(34, Math.round(W * 0.3)), wh = Math.floor(FY * 0.64), vx = Math.round(VX);
    windowAt(vx, top, ww, wh, 0);
    if (W > 150) { windowAt(Math.round(W * 0.2), top + 6, Math.round(ww * 0.8), Math.round(wh * 0.8), 2); windowAt(Math.round(W * 0.8), top + 6, Math.round(ww * 0.8), Math.round(wh * 0.8), 4); }
    banner(vx - Math.floor(ww / 2) - 10, top + 4, Math.floor(FY * 0.46), 7); banner(vx + Math.floor(ww / 2) + 10, top + 4, Math.floor(FY * 0.46), 7);
    floor(); throne(); rays();
    [0.15, 0.32, 0.58, 1].forEach(function (p) { column(-1, p); column(1, p); });
    chandelier(VX, Math.floor(FY * 0.3), 9, 0);
    if (W > 110) { chandelier(W * 0.2, Math.floor(FY * 0.22), 6, 2); chandelier(W * 0.8, Math.floor(FY * 0.22), 6, 4); }
    motes.forEach(function (m) { m.x += m.vx + Math.sin(t * 0.5 + m.ph) * 0.05; m.y += m.vy; if (m.y < -2) { m.y = H + 1; m.x = rnd() * W; } var f = Math.floor(t * 1.5 + m.ph) % 4; g.globalAlpha = f === 0 ? 0.3 : 0.7; rect(f === 2 ? '#FFFFFF' : '#FFE9A8', m.x, m.y, 1, 1); g.globalAlpha = 1; });
    petals.forEach(function (q) { q.y += q.vy; q.x += q.vx + Math.sin(t * 1.4 + q.ph) * 0.25; if (q.y > H + 2) { q.y = -2; q.x = rnd() * W; } if (q.x < -2) q.x = W + 1; if (q.x > W + 2) q.x = -1; rect(q.c, q.x, q.y, q.big ? 2 : 1, 1); if (q.big) rect(q.c, q.x + 1, q.y + 1, 1, 1); });
    sparks.forEach(function (s) { var f = Math.floor(t * 3 + s.ph) % 8; if (f > 3) return; var c = '#FFE9A8'; rect(c, s.x, s.y, 1, 1); if (f > 0) { rect(c, s.x - 1, s.y, 1, 1); rect(c, s.x + 1, s.y, 1, 1); rect(c, s.x, s.y - 1, 1, 1); rect(c, s.x, s.y + 1, 1, 1); } if (f > 1) { rect('#FFF6D6', s.x - 2, s.y, 1, 1); rect('#FFF6D6', s.x + 2, s.y, 1, 1); rect('#FFF6D6', s.x, s.y - 2, 1, 1); rect('#FFF6D6', s.x, s.y + 2, 1, 1); } });
    // vignette
    for (var v = 0; v < 6; v++) { var a = 0.2 - v * 0.03; shade(0, 0, 2 + v * 2 > 0 ? 3 : 0, H, a); shade(W - 3, 0, 3, H, a); }
    shade(0, 0, W, 3, 0.3); shade(0, 0, W, 8, 0.15); shade(0, H - 4, W, 4, 0.3);
  }
  function tick(ts) { raf = requestAnimationFrame(tick); if (ts - last < FRAME) return; last = ts; draw(ts / 1000); }
  function start() { if (reduce || raf) return; raf = requestAnimationFrame(tick); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  window.addEventListener('pointermove', function (e) { camT = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2)); }, { passive: true });
  window.addEventListener('deviceorientation', function (e) { if (e.gamma != null) camT = Math.max(-1, Math.min(1, e.gamma / 25)); }, { passive: true });

  /* ---- burst of blossoms and gold pixels (task done, level up, focus complete) ---- */
  function fxTick() {
    fg.clearRect(0, 0, W, H);
    parts = parts.filter(function (p) { p.life--; p.vy += 0.06; p.x += p.vx; p.y += p.vy; if (p.life <= 0) return false; fg.globalAlpha = Math.min(1, p.life / 10); fg.fillStyle = p.c; fg.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); return true; });
    fg.globalAlpha = 1; if (parts.length) fxRaf = setTimeout(fxTick, 55); else { fxRaf = 0; fg.clearRect(0, 0, W, H); }
  }
  window.PixelFX = { burst: function (n, ox, oy) {
    if (reduce || !fg) return; n = n || 40; var cx = (ox == null ? 0.5 : ox) * W, cy = (oy == null ? 0.55 : oy) * H, cols = ['#F6A9C6', '#FFD0E2', '#FFE9A8', '#FFD27A', '#FFFFFF', '#C8A9DD'];
    for (var i = 0; i < n; i++) { var a = Math.random() * Math.PI * 2, v = 0.6 + Math.random() * 1.6; parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2, life: 22 + Math.floor(Math.random() * 16), c: cols[i % cols.length], s: Math.random() < 0.3 ? 2 : 1 }); }
    if (!fxRaf) fxRaf = setTimeout(fxTick, 55);
  } };

  function init() {
    bg = mk('', -1); fx = mk('', 60); g = bg.getContext('2d'); fg = fx.getContext('2d'); g.imageSmoothingEnabled = false; fg.imageSmoothingEnabled = false;
    setup(); window.addEventListener('resize', function () { setup(); draw(t || 2); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    draw(2); if (!reduce) start();
  }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
