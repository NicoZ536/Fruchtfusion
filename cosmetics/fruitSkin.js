/* Cosmetics Welle 1 – Frucht-Skins (Slot fruitSkin).
   Skin-Engine: Jede Stufe wird einmal als Sprite vorgerendert (Offscreen-Canvas, Weltmaß k) und im Spiel nur noch gezeichnet.
   Die Standardzeichnung (paintFruit) wird dafür in Ebenen zerlegt – Muster im Körper (Samen, Streifen, Netz …) und Merkmale
   (Stiel, Blätter, Krone) – und je Thema als eigenes Material neu aufgebaut: Körper, Musterfarbe, Kontur, Deko, Schein.
   So bleiben Form und typische Merkmale jeder Fruchtart (Lesbarkeit der Merge-Reihe), aber dunkle Themen leuchten in der
   Stufenfarbe, statt die Standardfrucht nur abzudunkeln.
   Animierte Skins (ab Selten) zeichnen je Frucht ein bis drei vorgerenderte Overlays, nur gedreht/überblendet – keine
   Neuberechnung und keine Allokation pro Bild. Das Spiel legt über jede Frucht noch Gesicht und Licht (Glanz oben links). */
CosMods.def('fruitSkin', function (X) {
  'use strict';
  const { paintFruit, makeCanvas, FRUITS, RADII_BASE, TAU, rng, leaf, drawFace, CosFx } = X;
  const PI = Math.PI, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null, reduced = () => !!(mq && mq.matches);

  /* ---------- Farben ---------- */
  const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
  const rgba = (h, a) => { const x = hex(h); return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + a + ')'; };
  function toHsl(h) {
    const a = hex(h), r = a[0] / 255, g = a[1] / 255, b = a[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    let hh = 0, s = 0;
    if (d) { s = d / (1 - Math.abs(2 * l - 1)); hh = (mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; if (hh < 0) hh += 360; }
    return [hh, s, l];
  }
  function hsl(h, s, l) {
    h = ((h % 360) + 360) % 360; s = cl(s, 0, 1); l = cl(l, 0, 1);
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
    const v = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return toHex([(v[0] + m) * 255, (v[1] + m) * 255, (v[2] + m) * 255]);
  }
  /* Sättigung/Helligkeit strecken, Farbton verschieben */
  const tune = (col, ks, kl, dh) => { const a = toHsl(col); return hsl(a[0] + (dh || 0), a[1] * ks, a[2] * kl); };
  /* Leuchtfarbe je Stufe: kräftig und untereinander gut unterscheidbar (für dunkle Körper, Glut, Röhren, Emaille) */
  const GLOW = ['#ff3048', '#ff5fa8', '#a678ff', '#ff961f', '#86e83a', '#ffe14a', '#ffad88', '#ffc02e', '#c6f58c', '#2fe07c'];
  const RAINBOW = ['#ff4d6d', '#ffb347', '#ffe66d', '#6bff95', '#4dd2ff', '#9b6bff', '#ff4d6d'];

  /* ---------- Canvas-Werkzeug (alles nur beim Aufbau der Sprites) ----------
     Jede Ebene kennt ihren Ausschnitt in Weltmaß (cv.r = [x, y, Breite, Höhe], Ursprung = Fruchtmitte). So dürfen Ebenen kleiner sein
     als das Sprite – Körper-Ebenen reichen nur bis knapp über den Körper, Merkmale belegen nur den oberen Teil, weicher Schein wird in
     geringerer Auflösung gerechnet – und liegen trotzdem passgenau übereinander. Das spart den größten Teil der Pixelarbeit. */
  const EB = 1.3, TOPF = 0.56;   // halbe Kantenlänge der Körper-Ebenen in R; Anteil der Sprite-Höhe für Stiel/Blätter/Krone
  let pool = null;   // Hilfsebenen des laufenden Aufbaus: werden danach sofort freigegeben (iOS gibt Canvas-Speicher sonst erst spät zurück)
  function mk(pw, ph, r) { const cv = makeCanvas(pw, ph); cv.r = r; if (pool) pool.push(cv); return cv; }
  function ctx(cv) { const c = cv.getContext('2d'), r = cv.r, sx = cv.width / r[2], sy = cv.height / r[3]; c.setTransform(sx, 0, 0, sy, -r[0] * sx, -r[1] * sy); return c; }
  function copy(src) { const cv = mk(src.width, src.height, src.r); cv.getContext('2d').drawImage(src, 0, 0); return cv; }
  /* Silhouette einer Ebene in einer Farbe (Deckkraft bleibt erhalten) */
  function sil(src, col) { const cv = copy(src), g = cv.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, cv.width, cv.height); return cv; }
  /* halbtransparente Ebene kräftigen (mehrfach übereinander) */
  function harden(src, n) { const cv = copy(src), g = cv.getContext('2d'); for (let i = 1; i < n; i++) g.drawImage(src, 0, 0); return cv; }
  /* nur der weichgezeichnete Schein einer Ebene (Schatten-Trick: das Bild selbst liegt außerhalb), verkleinert gerechnet */
  function blur(src, col, px, times) {
    const f = cl(Math.round(px / 2.5), 1, 10), w = Math.ceil(src.width / f), h = Math.ceil(src.height / f), cv = mk(w, h, src.r), g = cv.getContext('2d');
    g.shadowColor = col; g.shadowBlur = Math.max(0.5, px / f); g.shadowOffsetX = w * 2;
    for (let i = 0; i < (times || 1); i++) g.drawImage(src, -w * 2, 0, w, h);
    return cv;
  }
  /* Umriss einer Ebene: aufgeweitet minus Original */
  function edge(src, px, col) {
    const cv = mk(src.width, src.height, src.r), g = cv.getContext('2d');
    for (let i = 0; i < 4; i++) g.drawImage(src, Math.cos(i * TAU / 4 + 0.6) * px, Math.sin(i * TAU / 4 + 0.6) * px);
    g.globalCompositeOperation = 'destination-out'; g.drawImage(src, 0, 0);
    if (col) { g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, cv.width, cv.height); }
    return cv;
  }
  /* Ebene umfärben (op = Mischmodus, z. B. 'color' = Farbton/Sättigung tauschen, Helligkeit bleibt); col2/amount2 = zweiter Auftrag */
  function recolor(src, col, amount, op, col2, amount2, op2) {
    const cv = copy(src), g = cv.getContext('2d');
    g.globalCompositeOperation = op || 'color'; g.globalAlpha = amount == null ? 1 : amount; g.fillStyle = col; g.fillRect(0, 0, cv.width, cv.height);
    if (col2) { g.globalCompositeOperation = op2 || 'source-over'; g.globalAlpha = amount2; g.fillStyle = col2; g.fillRect(0, 0, cv.width, cv.height); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(src, 0, 0);
    return cv;
  }
  function radial(c, x, y, r, stops, r0) { const g = c.createRadialGradient(x, y, r0 || 0, x, y, r); for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]); return g; }
  function linear(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]); return g; }
  function conic(c, a0, cols) { if (!c.createConicGradient) return null; const g = c.createConicGradient(a0, 0, 0); cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col)); return g; }
  function inBody(c, R, fn, f) { c.save(); c.beginPath(); c.arc(0, 0, R * (f || 0.995), 0, TAU); c.clip(); fn(); c.restore(); }
  function fillAll(c, R, style) { c.fillStyle = style; c.fillRect(-R * 1.01, -R * 1.01, R * 2.02, R * 2.02); }
  function ring(c, R, r, w, style) { c.beginPath(); c.arc(0, 0, R * r, 0, TAU); c.strokeStyle = style; c.lineWidth = R * w; c.stroke(); }
  function disc(c, x, y, r, style) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = style; c.fill(); }
  function strokeLines(c, lines) { c.beginPath(); for (const l of lines) { c.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) c.lineTo(l[i], l[i + 1]); } c.stroke(); }
  /* vierzackiges Funkeln */
  function sparkle(c, x, y, z, col) {
    c.fillStyle = col || '#fff'; c.beginPath();
    c.moveTo(x, y - z); c.quadraticCurveTo(x, y, x + z, y); c.quadraticCurveTo(x, y, x, y + z); c.quadraticCurveTo(x, y, x - z, y); c.quadraticCurveTo(x, y, x, y - z); c.fill();
    disc(c, x, y, z * 0.22, col || '#fff');
  }

  /* Palette einer Stufe für die Zeichnung tauschen (Formen bleiben) */
  function withPalette(t, pal, fn) {
    const f = FRUITS[t], old = { base: f.base, light: f.light, dark: f.dark };
    if (pal) Object.assign(f, pal);
    try { fn(); } finally { Object.assign(f, old); }
  }
  const CLEAR = { base: 'rgba(0,0,0,0)', light: 'rgba(0,0,0,0)', dark: 'rgba(0,0,0,0)' };
  /* Leuchtzeichnung (S.lines): je Stufe die prägenden Striche des Musters – meist die dunklen (Naht, Beerenränder, Poren, Rauten, Streifen),
     bei Erdbeere und Melone die hellen (Samen, Netz). DENS dämpft dichte Muster, SOFT ihren Schein, damit der Körper nicht zuläuft. */
  const MARK_LIGHT = [0, 1, 0, 0, 0, 0, 0, 0, 1, 0], DENS = [1, 1, 1, 0.6, 1, 0.75, 1, 0.6, 0.6, 0.9], SOFT = [1, 1, 1, 0.7, 1, 0.8, 1, 0.4, 0.4, 0.5];
  /* Standardzeichnung in Ebenen zerlegen: P = Körper mit Muster (bei CLEAR nur das Muster: Linien, Punkte, Streifen),
     F = weiche Farbzonen (Wange, Röte – im Spiel als Rechteck mit Verlauf gefüllt), T = Merkmale außen (Stiel, Blätter, Krone).
     paintFruit räumt nach dem Körper mit restore() auf – genau dort wird getrennt. Klappt das einmal nicht, landet alles in T.
     flat = Kantenlänge eines kleinen Rasters (Retro): dann haben alle drei Ebenen dieselbe, volle Größe. */
  function layers(t, R, k, pal, flat) {
    const w = flat || 2 * Math.ceil(R * 1.8 * k), wb = flat || Math.min(w, 2 * Math.ceil(R * EB * k)), ht = flat || Math.ceil(w * TOPF), o = (wb - w) / 2;
    const cv = mk(w, w, null), c = cv.getContext('2d'), body = [-wb / 2 / k, -wb / 2 / k, wb / k, wb / k], proto = CanvasRenderingContext2D.prototype;
    const P = mk(wb, wb, body), F = mk(wb, wb, body), fc = ctx(F), T = mk(w, ht, [-w / 2 / k, -w / 2 / k, w / k, ht / k]);
    let depth = 0, split = false, first = true;
    fc.beginPath(); fc.arc(0, 0, R, 0, TAU); fc.clip();
    c.fillRect = function (x, y, a, b) { if (split) proto.fillRect.call(c, x, y, a, b); else { fc.fillStyle = c.fillStyle; fc.fillRect(x, y, a, b); } };
    // erster Strich nach dem Körper = feine schwarze Kontur der Standardfrucht: gehört nicht zu den Merkmalen
    c.stroke = function (p) { if (split && first) { first = false; if (depth === 0 && /^rgba\(0, ?0, ?0/.test(String(c.strokeStyle))) return; } if (p) proto.stroke.call(c, p); else proto.stroke.call(c); };
    c.save = function () { depth++; proto.save.call(c); };
    c.restore = function () {
      proto.restore.call(c);
      if (--depth === 0 && !split) { split = true; P.getContext('2d').drawImage(cv, o, o); proto.save.call(c); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, w); proto.restore.call(c); }
    };
    c.setTransform(k, 0, 0, k, w / 2, w / 2);
    try { withPalette(t, pal, () => paintFruit(c, t, R)); } finally { delete c.save; delete c.restore; delete c.fillRect; delete c.stroke; }
    T.getContext('2d').drawImage(cv, 0, 0);
    return { P, F, T, ok: split };
  }

  /* ---------- Bauzustand eines Sprites ---------- */
  function Build(t, R, k, key, T) {
    const w = 2 * Math.ceil(R * 1.8 * k), wb = Math.min(w, 2 * Math.ceil(R * EB * k));
    const S = { t, R, k, w, f: FRUITS[t], glow: GLOW[t], du: Math.sqrt(R * 17), rnd: rng(t * 4111 + key.length * 97 + 3), pal: T.pal ? T.pal(t) : FRUITS[t], aux: null, out: null };
    S.cv = mk(w, w, [-w / 2 / k, -w / 2 / k, w / k, w / k]); S.c = ctx(S.cv);
    /* leere Körper-Ebene mit Zeichenkontext in Weltmaß */
    S.layer = () => { const cv = mk(wb, wb, [-wb / 2 / k, -wb / 2 / k, wb / k, wb / k]); return { cv, c: ctx(cv) }; };
    let parts = null;
    S.parts = () => parts || (parts = layers(t, R, k, CLEAR));
    /* Ebene passgenau auflegen (Ziel muss in Weltmaß stehen); dx/dy = Versatz in Pixeln */
    S.put = (cv, a, op, g, dx, dy) => { g = g || S.c; const r = cv.r; g.save(); if (a != null) g.globalAlpha = a; if (op) g.globalCompositeOperation = op; g.drawImage(cv, r[0] + (dx || 0) / k, r[1] + (dy || 0) / k, r[2], r[3]); g.restore(); };
    /* Muster als Leuchtzeichnung (weiß): die prägenden Striche, schwache Sprenkel fallen weg */
    let lines = null, outl = null;
    S.lines = () => {
      if (lines) return lines;
      const P = S.parts().P, n = Math.min(P.width, Math.ceil(R * k * 2) + 2), o = (P.width - n) >> 1, id = P.getContext('2d').getImageData(o, o, n, n), d = id.data, light = MARK_LIGHT[t];
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3]; if (!a) continue;
        const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, v = (light ? l > 140 : l <= 140) ? (a / 255 - 0.15) / 0.3 : 0;
        d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = v <= 0 ? 0 : v >= 1 ? 255 : v * 255;
      }
      lines = mk(P.width, P.height, P.r); lines.getContext('2d').putImageData(id, o, o);
      return lines;
    };
    /* dasselbe, aber große Flächen (Streifen der Wassermelone) nur als Kante */
    S.outl = () => outl || (outl = t === 9 ? edge(S.lines(), Math.max(1.1, R * k * 0.016)) : S.lines());
    /* Muster und Farbzonen der Standardfrucht in Originalfarben auflegen */
    S.pattern = (a, fa) => { S.put(S.parts().F, fa == null ? a : fa); S.put(S.parts().P, a); };
    /* Körper in einer Palette: Kugelverlauf wie die Standardfrucht; die Traube besteht aus Beeren in derselben Palette */
    S.body = (pal, c) => {
      c = c || S.c;
      if (t === 2) { const L = layers(2, R, k, pal); if (L.ok) { S.put(L.P, 1, null, c); return; } }
      const g = c.createRadialGradient(-R * 0.22, -R * 0.28, R * 0.08, 0, 0, R * 1.02); g.addColorStop(0, pal.light); g.addColorStop(pal.mid || 0.58, pal.base); g.addColorStop(1, pal.dark);
      c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = g; c.fill();
    };
    /* Schein um die ganze Figur, hinter allem */
    S.halo = (col, size, a, times) => { S.put(blur(S.cv, col, R * k * size, times || 1), a, 'destination-over'); };
    /* Overlay für die Animation: leere Fläche (Radius R·ext, Auflösung res·k) bzw. Ausschnitt einer Ebene darauf */
    S.ov = (ext, res) => { const s = Math.max(0.5, k * (res || 0.75)), n = Math.ceil(R * 2 * ext * s), cv = mk(n, n, [-n / 2 / s, -n / 2 / s, n / s, n / s]); return { cv, c: ctx(cv) }; };
    S.crop = (src, ext, res, round) => {
      const o = S.ov(ext, res);
      if (round) { o.c.beginPath(); o.c.arc(0, 0, R, 0, TAU); o.c.clip(); }
      S.put(src, 1, null, o.c);
      return o.cv;
    };
    return S;
  }
  /* helles Feld hinter dem Gesicht (dunkle Körper): weiches Licht und ein Hof um Augen und Mund, damit die dunklen Augen lesbar bleiben */
  function faceLight(c, R, t, col, a, rim, ra) {
    c.save(); c.translate(0, R * 0.1); c.scale(1, 0.66);
    c.fillStyle = radial(c, 0, 0, R * 0.7, [0, rgba(col, a), 0.5, rgba(col, a * 0.6), 1, rgba(col, 0)]); c.beginPath(); c.arc(0, 0, R * 0.7, 0, TAU); c.fill(); c.restore();
    if (!rim) return;
    const er = R * (t >= 8 ? 0.095 : 0.11), ex = R * 0.3, ey = R * 0.04;
    for (const sx of [-1, 1]) {
      c.fillStyle = radial(c, sx * ex, ey, er * 2.5, [0, rgba(rim, ra), 0.5, rgba(rim, ra * 0.9), 0.72, rgba(rim, ra * 0.35), 1, rgba(rim, 0)]);
      c.beginPath(); c.arc(sx * ex, ey, er * 2.5, 0, TAU); c.fill();
    }
    c.strokeStyle = rgba(rim, ra * 0.8); c.lineWidth = R * 0.13; c.lineCap = 'round';
    c.beginPath(); c.arc(0, R * 0.14, R * 0.1, PI * 0.2, PI * 0.8); c.stroke();
  }
  /* Rissnetz: verzogenes Wabengitter, zufällig ausgedünnt (Lava-Adern, Eisrisse) */
  function cracks(R, rnd, cell, keep, jit) {
    const n = Math.ceil(R / cell) + 1, pts = [], lines = [], w = 2 * n + 1;
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) pts.push([(i + (j & 1 ? 0.5 : 0) + (rnd() - 0.5) * 0.6) * cell, (j * 0.87 + (rnd() - 0.5) * 0.6) * cell]);
    const P = (i, j) => (i < -n || i > n || j < -n || j > n) ? null : pts[(j + n) * w + i + n];
    const seg = (a, b) => {
      if (!a || !b || rnd() > keep) return;
      if (a[0] * a[0] + a[1] * a[1] > R * R * 1.1 && b[0] * b[0] + b[1] * b[1] > R * R * 1.1) return;
      const l = [a[0], a[1]];
      for (let s = 1; s < 3; s++) l.push(a[0] + (b[0] - a[0]) * s / 3 + (rnd() - 0.5) * cell * jit, a[1] + (b[1] - a[1]) * s / 3 + (rnd() - 0.5) * cell * jit);
      l.push(b[0], b[1]); lines.push(l);
    };
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const a = P(i, j); seg(a, P(i + 1, j)); seg(a, P(i + (j & 1 ? 1 : 0), j + 1)); seg(a, P(i - (j & 1 ? 0 : 1), j + 1)); }
    return lines;
  }
  /* Tautropfen / Wasserperle mit Schatten, Lichtbrechung und Glanzpunkt */
  function drop(c, x, y, r) {
    c.fillStyle = 'rgba(20,40,10,.28)'; c.beginPath(); c.ellipse(x + r * 0.18, y + r * 0.28, r, r * 0.92, 0, 0, TAU); c.fill();
    c.fillStyle = radial(c, x - r * 0.2, y - r * 0.25, r * 1.2, [0, 'rgba(255,255,255,.12)', 0.6, 'rgba(255,255,255,.22)', 1, 'rgba(255,255,255,.5)']); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x + r * 0.3, y + r * 0.38, r * 0.42, r * 0.22, -0.7, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = r * 0.14; c.beginPath(); c.arc(x, y, r * 0.93, 0, TAU); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x - r * 0.36, y - r * 0.4, r * 0.26, r * 0.17, -0.7, 0, TAU); c.fill();
  }
  /* Blüte mit fünf gekerbten Blättern (Kirschblüte, Tropenblüte) */
  function blossom(c, x, y, r, c1, c2, mid, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    for (let i = 0; i < 5; i++) {
      c.rotate(TAU / 5);
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(r * 0.62, -r * 0.22, r * 0.66, -r * 0.86, r * 0.16, -r);
      c.lineTo(0, -r * 0.82); c.lineTo(-r * 0.16, -r); c.bezierCurveTo(-r * 0.66, -r * 0.86, -r * 0.62, -r * 0.22, 0, 0);
      c.fillStyle = linear(c, 0, 0, 0, -r, [0, c2, 0.45, c1, 1, c1]); c.fill();
      c.strokeStyle = rgba(c2, 0.75); c.lineWidth = r * 0.05; c.stroke();
    }
    disc(c, 0, 0, r * 0.2, mid);
    c.fillStyle = '#fff6c9'; for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.beginPath(); c.arc(0, -r * 0.36, r * 0.055, 0, TAU); c.fill(); }
    c.restore();
  }

  /* ---------- Themen ---------- */
  const THEMES = {};

  /* Zuckerwatte (Gewöhnlich): Bonbon-Körper in kräftigem Pastell, Zuckerguss läuft in Tropfen herunter, bunte Streusel */
  const ICING = { creme: ['#ffffff', '#fff0e2', '#f2c3ad'], rosa: ['#fff3f9', '#ffc6e0', '#ee8fbb'], mint: ['#f4fffb', '#bff4e2', '#72d3b6'] };
  const ICING_OF = ['creme', 'mint', 'rosa', 'creme', 'rosa', 'rosa', 'mint', 'creme', 'rosa', 'creme'];
  THEMES.zucker = {
    pal: t => { const f = FRUITS[t]; return { light: mix(f.light, '#ffffff', 0.42), base: tune(mix(f.base, f.light, 0.24), 1.2, 1), dark: mix(tune(f.dark, 1.1, 1.15), '#e2559b', 0.35) }; },
    paint(S) {
      const { c, R, t, du, rnd } = S, P = S.pal, ic = ICING[ICING_OF[t]];
      S.body(P);
      inBody(c, R, () => {
        S.pattern(0.6, 0.55);
        // Bonbon: durchscheinender heller Saum innen
        fillAll(c, R, radial(c, 0, 0, R, [0, 'rgba(255,255,255,0)', 0.7, 'rgba(255,255,255,0)', 0.89, 'rgba(255,255,255,.2)', 1, 'rgba(255,255,255,.04)']));
        // Zuckerguss: Haube mit Tropfen – in der Mitte kurz (Gesicht bleibt frei), außen lang
        const y0 = -R * 0.3, n = 6, step = 2.04 * R / n, drips = [];
        for (let i = 0; i < n; i++) {
          const cx = -R * 1.02 + step * (i + 0.5) + (rnd() - 0.5) * step * 0.12, far = Math.abs(cx) / R;
          drips.push([cx, step * (0.27 + rnd() * 0.07), R * (far > 0.7 ? 0.3 + rnd() * 0.2 : far > 0.4 ? 0.13 + rnd() * 0.13 : 0.02 + rnd() * 0.06), y0 + (rnd() - 0.5) * R * 0.04]);
        }
        const path = () => {
          c.beginPath(); c.moveTo(-R * 1.1, -R * 1.2); c.lineTo(-R * 1.1, y0);
          let px = -R * 1.1, py = y0;
          for (const [cx, hw, len, yb] of drips) {
            c.quadraticCurveTo((px + cx - hw) / 2, Math.min(py, yb) - R * 0.07, cx - hw, yb);
            c.lineTo(cx - hw, yb + len); c.arc(cx, yb + len, hw, PI, 0, true); c.lineTo(cx + hw, yb);
            px = cx + hw; py = yb;
          }
          c.quadraticCurveTo((px + R * 1.1) / 2, y0 - R * 0.07, R * 1.1, y0); c.lineTo(R * 1.1, -R * 1.2); c.closePath();
        };
        c.save(); c.translate(R * 0.015, R * 0.05); path(); c.fillStyle = rgba(P.dark, 0.4); c.fill(); c.restore();   // Schatten = Dicke
        path(); c.fillStyle = linear(c, 0, -R, 0, R * 0.3, [0, ic[0], 0.55, ic[0], 1, ic[1]]); c.fill();
        c.save(); path(); c.clip();
        path(); c.strokeStyle = rgba(ic[2], 0.6); c.lineWidth = R * 0.1; c.stroke();   // dunkler Rand innen
        c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.95)';
        for (const [cx, hw, len, yb] of drips) { if (len < R * 0.1) continue; c.lineWidth = hw * 0.34; c.beginPath(); c.moveTo(cx - hw * 0.38, yb - R * 0.02); c.lineTo(cx - hw * 0.38, yb + len * 0.82); c.stroke(); }
        // Streusel auf der Haube
        const cols = ['#ff4f9a', '#2fc9a6', '#ffbf2e', '#5b9cff', '#a36bff', '#ff7a45'].filter((_, i) => !(ICING_OF[t] === 'rosa' && i === 0) && !(ICING_OF[t] === 'mint' && i === 1));
        const sl = du * 0.21, cnt = Math.round(7 + (R / du) * (R / du) * 3.2);
        for (let i = 0, made = 0; i < cnt * 4 && made < cnt; i++) {
          const x = (rnd() - 0.5) * R * 1.8, y = -R + rnd() * R * 0.66; if (x * x + y * y > R * R * 0.8) continue;
          made++; c.save(); c.translate(x, y); c.rotate(rnd() * PI); c.lineWidth = sl * 0.36;
          c.strokeStyle = 'rgba(150,60,100,.28)'; c.beginPath(); c.moveTo(-sl / 2 + sl * 0.08, sl * 0.12); c.lineTo(sl / 2 + sl * 0.08, sl * 0.12); c.stroke();
          c.strokeStyle = cols[i % cols.length]; c.beginPath(); c.moveTo(-sl / 2, 0); c.lineTo(sl / 2, 0); c.stroke();
          c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = sl * 0.1; c.beginPath(); c.moveTo(-sl * 0.3, -sl * 0.08); c.lineTo(sl * 0.15, -sl * 0.08); c.stroke();
          c.restore();
        }
        c.restore();
        path(); c.strokeStyle = rgba(ic[2], 0.9); c.lineWidth = R * 0.022; c.stroke();
      });
      ring(c, R, 0.985, 0.04, rgba(P.dark, 0.75));
      S.put(recolor(S.parts().T, '#fff0f6', 0.2, 'source-atop'));
    }
  };

  /* Retro-Arcade (Gewöhnlich): echte Pixel-Grafik – feste Rasterzahl je Stufe, vier Farbtöne je Frucht, Dithering als Schattierung,
     dunkle Pixelkontur, harter Glanzpunkt. Gerechnet wird auf dem kleinen Raster, danach ohne Glättung vergrößert. */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RETRO_N = [12, 12, 14, 16, 18, 20, 22, 24, 26, 28];
  const RETRO_TOP = ['#0f5a26', '#1f8a36', '#4fc246', '#9be26f', '#4a2f17', '#7a5230', '#d7f7a0'].map(hex);
  THEMES.retro = {
    pal: t => { const f = FRUITS[t]; return { ramp: [mix(tune(f.dark, 1.1, 0.8), '#1a0b3a', 0.3), tune(mix(f.dark, f.base, 0.45), 1.15, 1), tune(f.base, 1.15, 1), mix(f.light, '#ffffff', 0.12)], light: f.light, base: tune(f.base, 1.15, 1) }; },
    paint(S) {
      const { t, R, k } = S, n = RETRO_N[t], ks = n / (2 * R), sw = 2 * Math.ceil(0.9 * n), L = layers(t, R, ks, CLEAR, sw);
      const px = cv => cv.getContext('2d').getImageData(0, 0, sw, sw).data, pd = px(L.P), fd = px(L.F), td = px(L.T);
      const small = makeCanvas(sw, sw), sg = small.getContext('2d'), id = sg.createImageData(sw, sw), d = id.data, ramp = S.pal.ramp.map(hex);
      const lum = (r, g, b) => r * 0.3 + g * 0.59 + b * 0.11, baseLum = lum(ramp[2][0], ramp[2][1], ramp[2][2]), snap = v => Math.round(v / 63.75) * 63.75;
      const set = (i, col) => { d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; };
      for (let y = 0; y < sw; y++) for (let x = 0; x < sw; x++) {
        const i = (y * sw + x) * 4, wx = (x + 0.5 - sw / 2) / ks / R, wy = (y + 0.5 - sw / 2) / ks / R, dd = wx * wx + wy * wy, b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
        if (dd <= 1) {
          // Kugellicht von oben links, zwischen den Farbtönen gerastert
          const v = -wx * 0.48 - wy * 0.6 + Math.sqrt(1 - dd) * 0.64;
          let idx = cl(Math.floor((v + 0.42) * 2.25 + b * 0.95), 0, 3), col = null;
          const mark = (q, on) => {   // Muster der Frucht: Unbuntes verschiebt nur den Farbton der Rampe, Buntes bringt seine Farbe mit
            if (!on) return;
            const r = q[i], g = q[i + 1], bl = q[i + 2], mx = Math.max(r, g, bl), sat = mx ? (mx - Math.min(r, g, bl)) / mx : 0;
            if (sat < 0.3) idx = cl(idx + (lum(r, g, bl) > baseLum ? 1 : -1), 0, 3);
            else { const a = ramp[idx]; col = [snap(a[0] * 0.2 + r * 0.8), snap(a[1] * 0.2 + g * 0.8), snap(a[2] * 0.2 + bl * 0.8)]; }
          };
          mark(fd, fd[i + 3] / 255 + b * 0.55 > 0.42);   // weiche Farbzonen gerastert
          mark(pd, pd[i + 3] / 255 > 0.2 + (b + 0.5) * 0.22);   // Linien und Punkte (dünne Striche decken ein Rasterfeld nur zum Teil)
          set(i, col || ramp[idx]);
        }
        if (td[i + 3] > 120) {   // Stiel, Blätter, Krone: nächste Farbe der festen Blatt-Palette
          let best = 0, bd = 1e9;
          for (let q = 0; q < RETRO_TOP.length; q++) { const p = RETRO_TOP[q], e = (p[0] - td[i]) ** 2 + (p[1] - td[i + 1]) ** 2 + (p[2] - td[i + 2]) ** 2; if (e < bd) { bd = e; best = q; } }
          set(i, RETRO_TOP[best]);
        }
      }
      // harter Glanzpunkt (L-Form) oben links
      const hx = Math.round(sw / 2 - n * 0.27), hy = Math.round(sw / 2 - n * 0.3), big = n >= 20;
      for (const [dx, dy] of big ? [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2], [1, 1]] : [[0, 0], [1, 0], [0, 1]]) set(((hy + dy) * sw + hx + dx) * 4, dx + dy > 1 && big && dx && dy ? ramp[3] : [255, 255, 255]);
      // dunkle Pixelkontur um alles
      const ink = [27, 13, 58], op = new Uint8Array(sw * sw);
      for (let i = 0; i < sw * sw; i++) op[i] = d[i * 4 + 3] ? 1 : 0;
      for (let y = 0; y < sw; y++) for (let x = 0; x < sw; x++) {
        const j = y * sw + x; if (op[j]) continue;
        if ((x > 0 && op[j - 1]) || (x < sw - 1 && op[j + 1]) || (y > 0 && op[j - sw]) || (y < sw - 1 && op[j + sw])) set(j * 4, ink);
      }
      sg.putImageData(id, 0, 0);
      const w = Math.round(sw * 2 * R * k / n), out = makeCanvas(w, w), o = out.getContext('2d');
      o.imageSmoothingEnabled = false; o.drawImage(small, 0, 0, sw, sw, 0, 0, w, w);
      S.out = out;
    }
  };

  /* Eiskristall (Gewöhnlich): gefrorene Frucht – kühl getönte Eigenfarbe unter einer Eisschicht, Reif und Frostfarne am Rand,
     harte weiße Glanzkanten, Kristallspitzen */
  function frond(c, x, y, ang, len, w) {
    c.save(); c.translate(x, y); c.rotate(ang); c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.lineTo(len, 0);
    for (let i = 1; i <= 3; i++) { const p = len * i / 4, s = len * 0.34 * (1 - i / 5); c.moveTo(p, 0); c.lineTo(p + s * 0.75, -s); c.moveTo(p, 0); c.lineTo(p + s * 0.75, s); }
    c.stroke(); c.restore();
  }
  function snowflake(c, x, y, r, w, col) {
    c.save(); c.translate(x, y); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6, ca = Math.cos(a), sa = Math.sin(a);
      c.moveTo(0, 0); c.lineTo(ca * r, sa * r);
      for (const p of [0.48, 0.74]) { const bx = ca * r * p, by = sa * r * p, s = r * (p < 0.6 ? 0.3 : 0.2); for (const q of [-1, 1]) { c.moveTo(bx, by); c.lineTo(bx + Math.cos(a + q * 1.0) * s, by + Math.sin(a + q * 1.0) * s); } }
    }
    c.stroke(); c.restore();
  }
  THEMES.eis = {
    pal: t => { const f = FRUITS[t]; return { light: mix(f.light, '#f2fbff', 0.4), base: mix(tune(f.base, 1.12, 0.98), '#8fcaff', 0.13), dark: mix(tune(f.dark, 1.1, 1.05), '#1f5fb8', 0.42) }; },
    fx: t => ['#eaf8ff', mix(FRUITS[t].base, '#8fd0ff', 0.45)],
    paint(S) {
      const { c, R, t, k, du, rnd } = S, P = S.pal;
      // Kristalle am Rand (liegen hinter dem Körper, nur die Spitzen schauen heraus) – unten und seitlich, oben sitzen Stiel und Blätter
      const groups = 3 + (t > 3 ? 1 : 0);
      for (let i = 0; i < groups; i++) {
        const a0 = PI * (0.1 + 0.8 * (i + 0.25 + rnd() * 0.5) / groups);
        for (let j = 0; j < 2; j++) {
          const a = a0 + (j ? 0.2 + rnd() * 0.06 : 0), len = (R * 0.06 + du * 0.13) * (j ? 0.6 : 1.1), wd = (R * 0.05 + du * 0.05) * (j ? 0.75 : 1), tip = R * 0.1 + len;
          c.save(); c.rotate(a); c.translate(R * 0.9, 0);
          c.beginPath(); c.moveTo(0, -wd); c.lineTo(tip * 0.62, -wd * 0.7); c.lineTo(tip, 0); c.lineTo(tip * 0.62, wd * 0.7); c.lineTo(0, wd); c.closePath();
          c.fillStyle = linear(c, 0, 0, tip, 0, [0, '#7fc6ff', 0.6, '#c9ecff', 1, '#ffffff']); c.fill();
          c.beginPath(); c.moveTo(0, -wd); c.lineTo(tip * 0.62, -wd * 0.7); c.lineTo(tip, 0); c.lineTo(0, 0); c.closePath(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
          c.beginPath(); c.moveTo(0, -wd); c.lineTo(tip * 0.62, -wd * 0.7); c.lineTo(tip, 0); c.lineTo(tip * 0.62, wd * 0.7); c.lineTo(0, wd); c.strokeStyle = 'rgba(46,112,190,.9)'; c.lineWidth = Math.max(R * 0.016, 0.9 / k); c.lineJoin = 'round'; c.stroke();
          c.restore();
        }
      }
      S.body(P);
      inBody(c, R, () => {
        S.pattern(0.75, 0.7);
        // die Frucht steckt in einer Eiskugel: außen ein klarer, bläulicher Eisring, zur Kante hin weiß
        ring(c, R, 0.85, 0.03, rgba(P.dark, 0.5));
        fillAll(c, R, radial(c, 0, 0, R, [0, 'rgba(200,235,255,.04)', 0.6, 'rgba(200,235,255,.1)', 0.8, 'rgba(190,230,255,.2)', 0.86, 'rgba(176,222,255,.7)', 0.94, 'rgba(214,240,255,.84)', 1, 'rgba(255,255,255,.96)']));
        // Lichtbrechung im Eis: scharfkantige helle Flächen
        const poly = (pts, a) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0] * R, p[1] * R) : c.moveTo(p[0] * R, p[1] * R)); c.closePath(); c.fillStyle = 'rgba(255,255,255,' + a + ')'; c.fill(); };
        const j = () => (rnd() - 0.5) * 0.08;
        poly([[-0.98, -0.12 + j()], [-0.3 + j(), -0.98], [-0.04 + j(), -0.94], [-0.86, 0.1 + j()]], 0.17);
        poly([[0.12 + j(), 0.98], [0.46, 0.88 + j()], [0.98, 0.2 + j()], [0.95, 0]], 0.13);
        poly([[-0.66, 0.74], [-0.56, 0.8], [0.8, -0.5 + j()], [0.73, -0.6 + j()]], 0.11);
        // feine Risse im Eis
        c.lineCap = 'round'; c.lineJoin = 'round';
        const lines = cracks(R, rnd, du * 1.2, 0.2, 0.35).slice(0, 2 + (t >> 1));
        c.strokeStyle = 'rgba(30,90,170,.25)'; c.lineWidth = R * 0.028; strokeLines(c, lines);
        c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = Math.max(R * 0.013, 0.8 / k); strokeLines(c, lines);
        // Reif: feine weiße Körnung im Eisring
        c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath();
        for (let i = 0, m = Math.round(30 + R * 1.6); i < m; i++) { const a = rnd() * TAU, d = R * (1 - Math.pow(rnd(), 1.8) * 0.3), r = du * (0.012 + rnd() * 0.02); c.moveTo(Math.cos(a) * d + r, Math.sin(a) * d); c.arc(Math.cos(a) * d, Math.sin(a) * d, r, 0, TAU); }
        c.fill();
        // Frostfarne wachsen vom Rand nach innen
        c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineCap = 'round';
        for (let i = 0, m = Math.round(6 + R / du * 2.6); i < m; i++) { const a = (i + rnd() * 0.7) / m * TAU; frond(c, Math.cos(a) * R * 0.99, Math.sin(a) * R * 0.99, a + PI + (rnd() - 0.5) * 0.5, du * (0.2 + rnd() * 0.16) + R * 0.03, Math.max(du * 0.024, 0.9 / k)); }
        // harte Glanzkanten im Eis
        c.strokeStyle = 'rgba(255,255,255,.98)'; c.lineWidth = R * 0.05; c.beginPath(); c.arc(0, 0, R * 0.915, PI * 1.06, PI * 1.38); c.stroke();
        c.lineWidth = R * 0.034; c.beginPath(); c.arc(0, 0, R * 0.915, PI * 1.43, PI * 1.49); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = R * 0.03; c.beginPath(); c.arc(0, 0, R * 0.925, PI * 0.12, PI * 0.38); c.stroke();
      });
      snowflake(c, R * 0.47, -R * 0.49, du * 0.2 + R * 0.02, Math.max(du * 0.045, 1.2 / k), 'rgba(30,96,180,.4)');
      snowflake(c, R * 0.46, -R * 0.5, du * 0.2 + R * 0.02, Math.max(du * 0.03, 0.9 / k), '#ffffff');
      ring(c, R, 0.985, 0.036, 'rgba(46,112,190,.92)');
      S.put(recolor(S.parts().T, '#bfe2ff', 0.45, 'source-atop')); S.put(edge(S.parts().T, Math.max(1, R * k * 0.012), 'rgba(255,255,255,.9)'), 0.85);
    }
  };

  /* Dschungel (Gewöhnlich): satte Tropenfarben, Blattadern als Relief, Ranke mit Blättern, Tropenblüte, Tautropfen */
  THEMES.dschungel = {
    pal: t => { const f = FRUITS[t]; return { light: tune(f.light, 1.1, 0.98), base: tune(f.base, 1.25, 0.9), dark: mix(tune(f.dark, 1.2, 0.8), '#12300f', 0.4) }; },
    paint(S) {
      const { c, R, t, k, du, rnd } = S, P = S.pal;
      S.body(P);
      inBody(c, R, () => {
        S.pattern(0.9);
        // Blattadern: Mittelrippe und Seitenadern, als feines Relief (dunkle Linie mit hellem Begleiter)
        c.lineCap = 'round';
        const veins = off => {
          c.beginPath(); c.moveTo(-R * 0.75 + off, R * 0.75 + off); c.quadraticCurveTo(-R * 0.1 + off, R * 0.2 + off, R * 0.72 + off, -R * 0.7 + off);
          for (let i = 0; i < 6; i++) {
            const u = 0.12 + i * 0.15, bx = -R * 0.75 + R * 1.47 * u + off, by = R * 0.75 - R * 1.45 * u + off + Math.sin(u * PI) * R * 0.12;
            c.moveTo(bx, by); c.quadraticCurveTo(bx - R * 0.1, by - R * 0.32, bx + R * 0.12, by - R * 0.6);
            c.moveTo(bx, by); c.quadraticCurveTo(bx + R * 0.34, by + R * 0.08, bx + R * 0.62, by - R * 0.1);
          }
          c.stroke();
        };
        c.strokeStyle = rgba(P.dark, 0.28); c.lineWidth = R * 0.03; veins(0);
        c.strokeStyle = 'rgba(255,255,220,.2)'; c.lineWidth = R * 0.016; veins(R * 0.022);
        // Ranke unter dem Gesicht entlang, mit Schatten und Lichtkante
        const vine = (dy, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-R * 1.05, R * 0.28 + dy); c.bezierCurveTo(-R * 0.55, R * 0.86 + dy, R * 0.25, R * 0.36 + dy, R * 1.05, R * 0.56 + dy); c.stroke(); };
        vine(R * 0.035, R * 0.085, 'rgba(10,40,10,.35)'); vine(0, R * 0.075, '#1f6d22'); vine(-R * 0.012, R * 0.04, '#58b83c'); vine(-R * 0.024, R * 0.012, 'rgba(220,255,170,.7)');
      });
      // Blätter an der Ranke (über den Rand hinaus dürfen sie nicht: innen bleiben)
      inBody(c, R, () => {
        const L = (x, y, len, a) => { c.save(); c.translate(R * 0.02, R * 0.03); c.globalAlpha = 0.3; leaf(c, x * R, y * R, len * R, a, '#0a300a', '#0a300a'); c.restore(); leaf(c, x * R, y * R, len * R, a, '#8fe85a', '#1d7a26'); };
        L(-0.62, 0.6, 0.3, -1.05); L(-0.2, 0.67, 0.27, 0.75); L(0.22, 0.52, 0.28, -0.95); L(0.62, 0.48, 0.25, 0.85);
      });
      ring(c, R, 0.985, 0.042, rgba(mix(P.dark, '#1c2a08', 0.5), 0.85));
      // Merkmale satter und ein zusätzliches großes Blatt
      S.put(recolor(S.parts().T, '#2fae2a', 0.25, 'source-atop'));
      leaf(c, -R * 0.1, -R * 0.9, R * 0.5 + du * 0.12, -2.55, '#7fe052', '#156a22');
      // Tropenblüte neben dem Stiel
      const warm = t === 0 || t === 1 || t === 3 || t === 6;
      blossom(c, R * 0.5, -R * 0.66, du * 0.3 + R * 0.06, warm ? '#fff06a' : '#ff5fa0', warm ? '#ff9a1f' : '#d81b72', warm ? '#d8431f' : '#ffe04a', 0.3 + t);
      // Tautropfen
      const dr = du * 0.085 + R * 0.025;
      inBody(c, R, () => { drop(c, -R * 0.62, -R * 0.2, dr * 1.15); drop(c, -R * 0.42, -R * 0.62, dr * 0.7); if (t > 2) drop(c, R * 0.72, R * 0.02, dr * 0.85); if (t > 5) drop(c, R * 0.1, -R * 0.74, dr * 0.6); });
    }
  };

  /* Tiefsee (Selten): dunkler Körper in tiefem Blau, Eigenfarbe als Biolumineszenz – leuchtendes Muster, Leuchtpunkt-Ketten,
     türkiser Schein am Rand. Ruhiges Pulsieren der Leuchtpunkte. */
  THEMES.tiefsee = {
    pal: () => ({ light: '#11507a', base: '#082c49', dark: '#020d1b', mid: 0.52 }),
    fx: t => [mix(GLOW[t], '#ffffff', 0.45), mix(GLOW[t], '#22d8e8', 0.25)],
    paint(S) {
      const { c, R, t, k, du, rnd } = S, col = tune(GLOW[t], 1.25, 0.9), lite = mix(col, '#ffffff', 0.32);
      S.body(S.pal);
      const G = S.layer(), g = G.c;   // alles, was leuchtet (für Schein und Puls)
      inBody(g, R, () => {
        S.put(S.outl(), DENS[t], null, g); S.put(S.lines(), 0.12, null, g);
        // Leuchtpunkt-Ketten: ein Bogen über der Stirn, einer unter dem Gesicht
        const chain = (r, a0, a1, n, size) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5, a = a0 + (a1 - a0) * u, z = size * (0.5 + 0.5 * Math.sin(u * PI)); disc(g, Math.cos(a) * r, Math.sin(a) * r, z, '#fff'); } };
        const n1 = Math.round(5 + R / du * 2.2), ds = du * 0.06 + R * 0.016;
        chain(R * 0.75, PI * 1.13, PI * 1.87, n1, ds); chain(R * 0.77, PI * 0.2, PI * 0.8, n1 - 1, ds * 0.9);
      }, 0.9);
      inBody(c, R, () => {
        // Eigenfarbe glüht aus dem Inneren (als Licht gemischt – so bleibt sie auf dem Blau rein statt schmutzig)
        c.save(); c.globalCompositeOperation = 'screen';
        fillAll(c, R, radial(c, 0, R * 0.06, R * 0.88, [0, rgba(col, 0.82), 0.4, rgba(col, 0.5), 0.75, rgba(col, 0.16), 1, rgba(col, 0)]));
        c.restore();
        faceLight(c, R, t, lite, 0.2, '#e6fdff', 0.75);
        S.put(blur(G.cv, col, R * k * 0.06, 2), SOFT[t], 'lighter'); S.put(sil(G.cv, lite), 1);
        // Planktonfunken
        for (let i = 0, m = 5 + t; i < m; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * R * 0.9; disc(c, Math.cos(a) * d, Math.sin(a) * d, du * (0.014 + rnd() * 0.02), 'rgba(200,255,255,.8)'); }
        // türkiser Saum innen
        fillAll(c, R, radial(c, 0, 0, R, [0, 'rgba(60,240,255,0)', 0.76, 'rgba(60,240,255,0)', 0.93, 'rgba(60,240,255,.34)', 1, 'rgba(150,255,255,.75)']));
        // Blasen
        for (let i = 0; i < 2 + (t > 4 ? 1 : 0); i++) { const a = PI * (1.62 + i * 0.2), d = R * (0.48 + i * 0.13), r = du * (0.05 + i * 0.012); c.strokeStyle = 'rgba(190,250,255,.75)'; c.lineWidth = Math.max(r * 0.28, 0.8 / k); c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, r, 0, TAU); c.stroke(); disc(c, Math.cos(a) * d - r * 0.3, Math.sin(a) * d - r * 0.3, r * 0.25, 'rgba(255,255,255,.9)'); }
      });
      ring(c, R, 0.975, 0.03, 'rgba(120,250,255,.95)');
      // Merkmale: dunkles Seegras mit Leuchtkante
      const T = S.parts().T, te = edge(T, Math.max(1, R * k * 0.014), '#7dfbff');
      S.put(recolor(T, '#0f7f8c', 1, 'color', '#031a2c', 0.45, 'source-atop')); S.put(blur(te, '#3cf0ff', R * k * 0.04), 0.9); S.put(te, 0.9);
      S.halo('#2fe6f5', 0.1, 0.6);
      if (!reduced()) S.aux = { a: S.crop(blur(G.cv, lite, R * k * 0.035, 2), 1, 0.75, true), ext: 1 };
    },
    tick(c, A, tier, R, time) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = (0.06 + 0.6 * (0.5 + 0.5 * Math.sin(time * 1.25 + tier * 1.7))) * SOFT[tier]; c.drawImage(A.a, -R, -R, R * 2, R * 2); },
    stillT: 1.2
  };

  /* Sakura-Garten (Selten): Tuschemalerei auf Papier – Lavierung in der Stufenfarbe in sichtbaren Pinselzügen, Tuschkontur mit
     Pinselcharakter, Muster als Tuschzeichnung, Kirschblüten, rotes Siegel */
  THEMES.sakura = {
    pal: t => { const f = FRUITS[t]; return { light: mix(f.light, '#fff7ea', 0.5), base: tune(f.base, 1.05, 0.98), dark: mix(f.dark, '#2b1c30', 0.4) }; },
    paint(S) {
      const { c, R, t, k, du, rnd } = S, P = S.pal, ink = '#241829';
      // Papier
      disc(c, 0, 0, R, radial(c, -R * 0.2, -R * 0.25, R * 1.1, [0, '#fffaf0', 0.7, '#f8eddb', 1, '#ecdcc4']));
      inBody(c, R, () => {
        c.strokeStyle = 'rgba(150,110,70,.18)'; c.lineWidth = Math.max(R * 0.008, 0.6 / k); c.beginPath();
        for (let i = 0, m = Math.round(30 + R); i < m; i++) { const x = (rnd() - 0.5) * 2 * R, y = (rnd() - 0.5) * 2 * R, a = rnd() * PI, l = du * (0.08 + rnd() * 0.12); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); }
        c.stroke();
        // Lavierung: dünner Grundton, darüber breite nasse Pinselzüge – wo sie sich überlagern, wird die Farbe satter;
        // oben links bleibt das Papier frei (Licht), am unteren Rand sammelt sich das Pigment
        const Wl = S.layer(), w = Wl.c;
        if (t === 2) S.body({ light: mix(P.base, '#fff7ea', 0.5), base: P.base, dark: mix(P.base, P.dark, 0.4) }, w);
        else {
          w.fillStyle = rgba(P.base, 0.5); w.beginPath(); w.arc(R * 0.01, R * 0.015, R * 0.945, 0, TAU); w.fill();
          w.lineCap = 'round';
          for (let i = 0; i < 7; i++) {
            const rr = R * (0.16 + i * 0.118), a = PI * (0.05 + rnd() * 0.3) + i * 0.9, len = PI * (0.9 + rnd() * 0.5);
            w.strokeStyle = rgba(i > 4 ? mix(P.base, P.dark, 0.25) : P.base, 0.34 + rnd() * 0.14); w.lineWidth = R * (0.2 + rnd() * 0.08);
            w.beginPath(); w.arc(R * 0.03, R * 0.04, rr, a, a + len); w.stroke();
          }
          w.strokeStyle = rgba(mix(P.base, P.dark, 0.5), 0.55); w.lineWidth = R * 0.1; w.beginPath(); w.arc(0, 0, R * 0.88, PI * 0.02, PI * 0.72); w.stroke();
        }
        w.globalCompositeOperation = 'destination-out';
        w.fillStyle = radial(w, -R * 0.36, -R * 0.42, R * 0.6, [0, 'rgba(0,0,0,.85)', 0.45, 'rgba(0,0,0,.5)', 1, 'rgba(0,0,0,0)']); w.fillRect(-R, -R, 2 * R, 2 * R);
        w.fillStyle = radial(w, 0, 0, R, [0, 'rgba(0,0,0,0)', 0.9, 'rgba(0,0,0,0)', 0.96, 'rgba(0,0,0,.7)', 1, 'rgba(0,0,0,1)']); w.fillRect(-R, -R, 2 * R, 2 * R);   // schmaler Papierrand
        for (let i = 0; i < 6; i++) { const a = rnd() * TAU, d = rnd() * R * 0.75, r = R * (0.14 + rnd() * 0.2), x = Math.cos(a) * d, y = Math.sin(a) * d; w.fillStyle = radial(w, x, y, r, [0, 'rgba(0,0,0,' + (0.1 + rnd() * 0.18) + ')', 1, 'rgba(0,0,0,0)']); w.fillRect(x - r, y - r, 2 * r, 2 * r); }
        S.put(Wl.cv, 1);
        // Farbzonen als zweite Lasur, das Muster als Tuschzeichnung
        S.put(S.parts().F, 0.55);
        S.put(harden(sil(S.parts().P, mix(P.dark, ink, 0.35)), 2), 0.72);
      });
      // Tuschkontur: ein Pinselzug, unten links mit Druck angesetzt, läuft im Uhrzeigersinn dünn und trocken aus
      c.strokeStyle = ink; c.lineCap = 'round';
      const a0 = PI * 0.78, segs = 72, span = TAU * 0.95;
      for (let i = 0; i < segs; i++) {
        const u = i / segs, press = Math.pow(1 - u, 1.3) * (0.78 + 0.22 * Math.sin(u * 23 + t)) + 0.08, a = a0 + u * span;
        c.globalAlpha = 0.94 - u * 0.22; c.lineWidth = R * (0.018 + 0.085 * press);
        c.beginPath(); c.arc(0, 0, R * 0.985 - c.lineWidth * 0.5, a, a + span / segs + 0.012); c.stroke();
      }
      c.globalAlpha = 0.5; c.lineWidth = Math.max(R * 0.012, 0.7 / k);   // trockener Pinsel: feine Begleitstriche am Auslauf
      for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(0, 0, R * (0.94 - j * 0.024), a0 + span * (0.56 + j * 0.05), a0 + span * (0.88 - j * 0.07)); c.stroke(); }
      c.globalAlpha = 1; disc(c, Math.cos(a0 - 0.05) * R * 0.93, Math.sin(a0 - 0.05) * R * 0.93, R * 0.07, ink);   // Ansatzpunkt
      // Merkmale wie getuscht: entsättigt, dunkler, mit Tuschlinie
      const T = S.parts().T;
      S.put(recolor(T, '#4f6e55', 0.75, 'color', ink, 0.25, 'source-atop')); S.put(edge(T, Math.max(1, R * k * 0.014), ink), 0.8);
      // Kirschblüten und lose Blütenblätter
      const br = du * 0.2 + R * 0.08;
      blossom(c, R * 0.52, -R * 0.56, br, '#ffe3ee', '#ff8fb6', '#c9245e', 0.4 + t);
      if (t > 1) blossom(c, -R * 0.66, R * 0.46, br * 0.72, '#fff0f5', '#ff9ec0', '#c9245e', 1.1 + t);
      const petal = (x, y, s, a) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * 0.5, -s * 0.55, s, -s * 0.2, s, 0); c.bezierCurveTo(s, s * 0.3, s * 0.5, s * 0.5, 0, 0); c.fillStyle = linear(c, 0, 0, s, 0, [0, '#ff9ec0', 1, '#ffe3ee']); c.fill(); c.strokeStyle = 'rgba(200,70,120,.6)'; c.lineWidth = s * 0.07; c.stroke(); c.restore(); };
      petal(R * 0.16, R * 0.62, br * 0.62, 0.5); if (t > 3) petal(R * 0.74, -R * 0.1, br * 0.5, 2.2);
      // rotes Siegel (ab Apfel, sonst zu klein)
      if (t >= 4) { const s = du * 0.2 + R * 0.03; c.save(); c.translate(R * 0.56, R * 0.56); c.rotate(-0.12); c.fillStyle = '#d2283a'; X.rrPath(c, -s / 2, -s / 2, s, s, s * 0.18); c.fill(); c.strokeStyle = '#fff4e6'; c.lineWidth = s * 0.1; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, s * 0.2, 0, TAU); c.moveTo(-s * 0.3, -s * 0.3); c.lineTo(-s * 0.3, s * 0.3); c.moveTo(s * 0.3, -s * 0.3); c.lineTo(s * 0.3, s * 0.3); c.stroke(); c.restore(); }
    }
  };

  /* Geisterstunde (Selten): durchscheinende Geisterfrucht – Stufenfarbe glüht im Inneren, Nebelrand, violetter Schein,
     Kürbislicht in den Augen und kürbisfarbene Blätter. Das innere Glühen atmet langsam. */
  THEMES.geister = {
    pal: t => ({ light: mix(GLOW[t], '#ffffff', 0.5), base: mix(GLOW[t], '#b9a0ff', 0.3), dark: '#8a6de0' }),
    fx: t => [mix(GLOW[t], '#ffffff', 0.5), mix(GLOW[t], '#b48cff', 0.4)],
    paint(S) {
      const { c, R, t, k, du, rnd } = S, col = GLOW[t];
      if (t === 2) S.body(S.pal);
      else disc(c, 0, 0, R, radial(c, 0, R * 0.04, R, [0, mix(col, '#ffffff', 0.3), 0.3, col, 0.62, mix(col, '#9c80f0', 0.45), 0.86, '#ab94f8', 1, '#efe6ff']));
      inBody(c, R, () => {
        if (t === 2) fillAll(c, R, radial(c, 0, 0, R, [0, 'rgba(255,255,255,.2)', 0.7, 'rgba(255,255,255,0)', 0.92, 'rgba(220,205,255,.5)', 1, 'rgba(240,230,255,.9)']));
        S.put(harden(sil(S.parts().P, mix(tune(col, 1, 0.62), '#5a3bb8', 0.5)), 2), 0.36);
        // Nebelschwaden ziehen durch den Körper
        c.lineCap = 'round';
        for (let i = 0; i < 4; i++) { const y = R * (-0.66 + i * 0.44) + (rnd() - 0.5) * R * 0.1; c.strokeStyle = 'rgba(255,255,255,' + (0.26 - i * 0.03) + ')'; c.lineWidth = R * (0.06 + rnd() * 0.05); c.beginPath(); c.moveTo(-R, y); c.bezierCurveTo(-R * 0.4, y - R * 0.22, R * 0.3, y + R * 0.2, R, y - R * 0.06); c.stroke(); }
        // Kürbislicht: warmes Glimmen direkt um Augen und Mund (die Stufenfarbe bleibt im Kern)
        const er = R * (t >= 8 ? 0.095 : 0.11);
        for (const sx of [-1, 1]) { c.fillStyle = radial(c, sx * R * 0.3, R * 0.04, er * 2.1, [0, 'rgba(255,214,120,1)', 0.55, 'rgba(255,150,40,.8)', 1, 'rgba(255,120,20,0)']); c.beginPath(); c.arc(sx * R * 0.3, R * 0.04, er * 2.1, 0, TAU); c.fill(); }
        c.strokeStyle = 'rgba(255,170,60,.7)'; c.lineWidth = R * 0.12; c.beginPath(); c.arc(0, R * 0.14, R * 0.1, PI * 0.2, PI * 0.8); c.stroke();
      });
      // durchscheinend: im mittleren Ring am stärksten, Kern und Rand bleiben dicht
      c.save(); c.globalCompositeOperation = 'destination-out';
      fillAll(c, R, radial(c, 0, 0, R, [0, 'rgba(0,0,0,.04)', 0.4, 'rgba(0,0,0,.14)', 0.7, 'rgba(0,0,0,.4)', 0.88, 'rgba(0,0,0,.24)', 0.97, 'rgba(0,0,0,0)']));
      c.restore();
      ring(c, R, 0.975, 0.035, 'rgba(250,244,255,.95)'); ring(c, R, 1.0, 0.018, 'rgba(120,80,220,.7)');
      // Nebelrand: weiche Schwaden lösen sich außen ab
      for (let i = 0; i < 6; i++) { const a = (i + rnd() * 0.8) / 6 * TAU, r = R * 0.16 + du * (0.05 + rnd() * 0.08); c.save(); c.rotate(a); c.translate(R * (0.99 + rnd() * 0.04), 0); c.scale(0.55, 1.9 + rnd() * 0.8); c.fillStyle = radial(c, 0, 0, r, [0, 'rgba(228,214,255,.42)', 1, 'rgba(200,180,255,0)']); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore(); }
      // Merkmale in Kürbisfarben
      const T = S.parts().T;
      S.put(recolor(T, '#ff8a1f', 1, 'color', '#ffd27a', 0.18, 'source-atop')); S.put(edge(T, Math.max(1, R * k * 0.012), 'rgba(92,40,150,.9)'), 0.9);
      // Irrlichter
      for (let i = 0; i < 2 + (t > 4 ? 1 : 0); i++) { const a = PI * (1.2 + i * 0.5) + t, d = R * 0.74, x = Math.cos(a) * d, y = Math.sin(a) * d, r = du * 0.12; c.fillStyle = radial(c, x, y, r, [0, '#fff6d0', 0.3, 'rgba(255,170,50,.85)', 1, 'rgba(255,140,30,0)']); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
      S.halo('#b48cff', 0.12, 0.8);
      if (!reduced()) { const o = S.ov(1, 0.5); o.c.fillStyle = radial(o.c, 0, R * 0.04, R * 0.8, [0, rgba(mix(col, '#ffffff', 0.3), 0.9), 0.5, rgba(col, 0.45), 1, rgba(col, 0)]); o.c.beginPath(); o.c.arc(0, 0, R * 0.8, 0, TAU); o.c.fill(); S.aux = { a: o.cv, ext: 1 }; }
    },
    tick(c, A, tier, R, time) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.04 + 0.3 * (0.5 + 0.5 * Math.sin(time * 1.05 + tier * 2.1)); c.drawImage(A.a, -R, -R, R * 2, R * 2); },
    stillT: 1
  };

  /* Neon-Nacht (Episch): schwarzer Körper, Leuchtröhre als Kontur und Leuchtmuster in der Stufenfarbe, Schein nach außen.
     Animation: die Röhren atmen und flackern gelegentlich auf. */
  THEMES.neon = {
    pal: t => ({ light: mix(GLOW[t], '#120826', 0.86), base: '#0b061c', dark: '#04020b' }),
    fx: t => [mix(GLOW[t], '#ffffff', 0.5), GLOW[t]],
    paint(S) {
      const { c, R, t, k, du } = S, col = GLOW[t], hot = mix(col, '#ffffff', 0.78), acc = t % 2 ? '#35f0ff' : '#ff4fd8';
      S.body(S.pal);
      const Tb = S.layer(), g = Tb.c;   // Röhre am Rand in Weiß, mit zwei Lücken wie bei einer echten Leuchtröhre
      const g0 = PI * 0.62 + t * 0.4, gap = 0.2, tube = (q, w) => { q.lineCap = 'round'; q.lineWidth = R * w; q.beginPath(); q.arc(0, 0, R * 0.93, g0 + gap / 2, g0 + PI * 1.15 - gap / 2); q.stroke(); q.beginPath(); q.arc(0, 0, R * 0.93, g0 + PI * 1.15 + gap / 2, g0 + TAU - gap / 2); q.stroke(); };
      g.strokeStyle = '#fff'; tube(g, 0.07);
      const Pn = S.layer(); inBody(Pn.c, R, () => { S.put(S.outl(), DENS[t], null, Pn.c); if (t !== 9) S.put(S.lines(), 0.1, null, Pn.c); }, 0.84);   // Leuchtmuster
      // zweite, dünne Röhre in Magenta/Cyan: zwei Bögen innen
      const A2 = S.layer(); A2.c.lineCap = 'round'; A2.c.strokeStyle = '#fff'; A2.c.lineWidth = R * 0.028;
      A2.c.beginPath(); A2.c.arc(0, 0, R * 0.82, PI * 0.56, PI * 0.96); A2.c.stroke(); A2.c.beginPath(); A2.c.arc(0, 0, R * 0.82, PI * 1.56, PI * 1.96); A2.c.stroke();
      const pGlow = blur(Pn.cv, col, R * k * 0.028, 1), pLine = sil(Pn.cv, mix(col, '#ffffff', 0.3));
      inBody(c, R, () => {
        fillAll(c, R, radial(c, 0, 0, R, [0, rgba(col, 0.1), 0.5, rgba(col, 0.03), 0.8, rgba(col, 0.14), 1, rgba(col, 0.45)]));   // Licht der Röhre auf dem Körper
        faceLight(c, R, t, col, 0.3, hot, 0.92);
        S.put(pGlow, SOFT[t], 'lighter'); S.put(pLine, 1);
        S.put(blur(A2.cv, acc, R * k * 0.05, 2), 0.9); S.put(sil(A2.cv, mix(acc, '#ffffff', 0.45)), 0.95);
      });
      const wide = blur(Tb.cv, col, R * k * 0.15, 2), near = blur(Tb.cv, col, R * k * 0.045, 2), line = sil(Tb.cv, mix(col, '#ffffff', 0.25));
      S.put(wide, 0.9); S.put(near, 1); S.put(line, 1);
      c.strokeStyle = hot; tube(c, 0.026);   // weißglühender Kern der Röhre
      // Merkmale: schwarz mit Leuchtkante
      const T = S.parts().T, te = edge(T, Math.max(1.1, R * k * 0.016), mix(acc, '#ffffff', 0.35));
      S.put(sil(T, '#0a0518')); S.put(blur(te, acc, R * k * 0.05, 2), 1); S.put(te, 1);
      if (!reduced()) { const o = S.ov(1.12, 0.75); S.put(near, 1, null, o.c); S.put(line, 0.8, null, o.c); S.put(pGlow, 0.8 * SOFT[t], null, o.c); S.put(pLine, 0.5 * SOFT[t], null, o.c); S.aux = { a: o.cv, ext: o.cv.r[2] / (2 * R) }; }
    },
    tick(c, A, tier, R, time) {
      const f = Math.sin(time * 13.1 + tier * 2.3) * Math.sin(time * 7.3 + tier * 5.1), e = R * A.ext;
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.22 + 0.2 * Math.sin(time * 2.1 + tier * 1.3) + (f > 0.82 ? 0.45 : 0);
      c.drawImage(A.a, -e, -e, e * 2, e * 2);
    },
    stillT: 0.3
  };

  /* Vulkanglut (Episch): Obsidian mit glühenden Lava-Adern in der Stufenfarbe – breite, weiche Glut mit hellem Kern, Glutschein am Rand.
     Animation: die Glut pulsiert. */
  THEMES.vulkan = {
    pal: () => ({ light: '#6a5964', base: '#30252c', dark: '#0e0a0c' }),
    fx: t => [mix(GLOW[t], '#fff4c2', 0.55), mix(GLOW[t], '#ff7a1a', 0.2)],
    paint(S) {
      const { c, R, t, k, du, rnd } = S, hot = mix(tune(GLOW[t], 1.3, 0.9), '#ff7a1a', 0.16), core = mix(hot, '#fff6cc', 0.8), ember = mix(hot, '#ff5a14', 0.4);
      S.body(S.pal);
      inBody(c, R, () => {
        // Gestein: Körnung und kantige Glanzflächen (Obsidian)
        for (let i = 0, m = Math.round(60 + R * 2); i < m; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * R, r = du * (0.015 + rnd() * 0.03); disc(c, Math.cos(a) * d, Math.sin(a) * d, r, rnd() < 0.5 ? 'rgba(255,235,240,.09)' : 'rgba(0,0,0,.28)'); }
        const poly = (pts, col) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0] * R, p[1] * R) : c.moveTo(p[0] * R, p[1] * R)); c.closePath(); c.fillStyle = col; c.fill(); };
        poly([[-0.95, -0.25], [-0.45, -0.9], [-0.1, -0.7], [-0.6, -0.1]], 'rgba(190,180,235,.18)'); poly([[0.2, 0.92], [0.7, 0.66], [0.5, 0.36], [0.05, 0.6]], 'rgba(190,180,235,.1)'); poly([[0.55, -0.8], [0.9, -0.35], [0.6, -0.25]], 'rgba(190,180,235,.13)');
        // Muster der Frucht als Relief im Stein: dunkle Rille mit heller Kante, darin glimmt die Stufenfarbe
        const ln = S.lines(), o = Math.max(0.7, R * k * 0.009);
        S.put(sil(ln, '#ffe9df'), 0.2, null, null, o, o); S.put(sil(ln, '#070304'), 0.8 * DENS[t]); S.put(sil(ln, hot), (t === 9 ? 0.26 : 0.42) * DENS[t]);
        // Hitze aus dem Inneren (hält das Gesicht lesbar)
        c.save(); c.globalCompositeOperation = 'screen';
        fillAll(c, R, radial(c, 0, R * 0.08, R * 0.64, [0, rgba(hot, 0.72), 0.45, rgba(hot, 0.36), 1, rgba(hot, 0)]));
        c.restore();
        faceLight(c, R, t, hot, 0.16, core, 0.85);
      });
      // Lava-Adern: breites, geschwungenes Rissnetz – dunkler Bruchrand, weiche Glut, heller Kern
      const Lv = S.layer(), g = Lv.c, lines = cracks(R, rnd, du * 0.78 + R * 0.2, 0.5, 0.34), lw = du * 0.1 + R * 0.028;
      const wide = lines.map(() => 0.55 + rnd() * 0.9);   // jede Ader hat ihre eigene Breite
      const veins = (q, f) => { lines.forEach((l, i) => { q.lineWidth = lw * f * wide[i]; q.beginPath(); q.moveTo(l[0], l[1]); q.quadraticCurveTo(l[2], l[3], (l[2] + l[4]) / 2, (l[3] + l[5]) / 2); q.quadraticCurveTo(l[4], l[5], l[6], l[7]); q.stroke(); }); };
      g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#fff';
      inBody(g, R, () => veins(g, 1));
      inBody(c, R, () => {
        c.lineCap = 'round'; c.lineJoin = 'round';
        c.strokeStyle = 'rgba(6,2,3,.85)'; veins(c, 1.7);
        S.put(blur(Lv.cv, hot, R * k * 0.075, 2), 1, 'lighter'); S.put(sil(Lv.cv, hot), 1);
        c.strokeStyle = rgba(mix(hot, core, 0.5), 0.9); veins(c, 0.62);
        c.strokeStyle = core; veins(c, 0.3);
        // Glutschein am Rand
        fillAll(c, R, radial(c, 0, 0, R, [0, rgba(ember, 0), 0.76, rgba(ember, 0), 0.93, rgba(ember, 0.42), 1, rgba(core, 0.75)]));
        // Funken
        for (let i = 0, m = 5 + t; i < m; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * R * 0.92, x = Math.cos(a) * d, y = Math.sin(a) * d, r = du * (0.02 + rnd() * 0.025); c.fillStyle = radial(c, x, y, r * 3, [0, rgba(core, 0.95), 0.3, rgba(ember, 0.6), 1, rgba(ember, 0)]); c.beginPath(); c.arc(x, y, r * 3, 0, TAU); c.fill(); }
      });
      ring(c, R, 0.985, 0.03, 'rgba(30,10,6,.9)'); ring(c, R, 0.955, 0.018, rgba(core, 0.55));
      // Merkmale: verkohlt, mit Glutkante
      const T = S.parts().T, te = edge(T, Math.max(1, R * k * 0.014), core);
      S.put(recolor(T, '#1c100d', 0.86, 'source-atop')); S.put(blur(te, '#ff7a1a', R * k * 0.05, 2), 1); S.put(te, 0.85);
      S.halo(ember, 0.13, 0.75);
      if (!reduced()) S.aux = { a: S.crop(blur(Lv.cv, mix(hot, '#ffffff', 0.3), R * k * 0.05, 2), 1, 0.75, true), ext: 1 };
    },
    tick(c, A, tier, R, time) { const s = 0.5 + 0.5 * Math.sin(time * 1.9 + tier * 1.9); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.05 + 0.6 * s * s; c.drawImage(A.a, -R, -R, R * 2, R * 2); },
    stillT: 0.5
  };

  /* Weltall (Legendär): jede Stufe ein eigener Planet in ihrer Farbe – Felsplanet, Gasriesen mit Bändern und Sturm, Wasserwelt,
     Eismond … – mit Sternen im dunklen Rand und leuchtender Atmosphäre. Animation: Wolken ziehen langsam, Sterne funkeln. */
  const PLANET = ['fels', 'lichter', 'monde', 'wueste', 'wasser', 'gas', 'sturm', 'gitter', 'eis', 'riese'];
  function bands(c, R, rnd, n, cols, alpha, tilt) {
    c.save(); c.rotate(tilt); c.globalAlpha = alpha;
    let y = -R * 1.05;
    for (let i = 0; i < n + 1; i++) {
      const h = 2.1 * R / n * (0.65 + rnd() * 0.7), ph = rnd() * TAU, amp = R * 0.025 * (1 + rnd()), fr = (2 + rnd() * 2.5) / R, bow = R * 0.1;
      c.beginPath(); c.moveTo(-R, y);
      for (let x = -R; x <= R + 1e-6; x += R / 8) c.lineTo(x, y + Math.sin(x * fr + ph) * amp + bow * (1 - (x / R) * (x / R)));
      for (let x = R; x >= -R - 1e-6; x -= R / 8) c.lineTo(x, y + h + Math.sin(x * fr + ph + 1.3) * amp + bow * (1 - (x / R) * (x / R)));
      c.closePath(); c.fillStyle = cols[i % cols.length]; c.fill(); y += h;
    }
    c.restore();
  }
  function craters(c, R, rnd, n, size, dark, lite) {
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * R * 0.78, x = Math.cos(a) * d, y = Math.sin(a) * d, r = size * (0.55 + rnd() * 0.9);
      if (Math.abs(x) < R * 0.5 && Math.abs(y - R * 0.1) < R * 0.24) continue;   // Gesicht frei lassen
      disc(c, x, y, r, rgba(dark, 0.34));
      c.lineWidth = r * 0.3; c.strokeStyle = rgba(dark, 0.55); c.beginPath(); c.arc(x, y, r * 0.86, PI * 0.9, PI * 1.75); c.stroke();
      c.strokeStyle = rgba(lite, 0.6); c.beginPath(); c.arc(x, y, r * 0.95, -PI * 0.1, PI * 0.72); c.stroke();
    }
  }
  THEMES.weltall = {
    pal: t => { const f = FRUITS[t], g = GLOW[t]; return { light: mix(g, '#ffffff', 0.42), base: tune(mix(f.base, g, 0.5), 1.1, 0.98), dark: mix(tune(f.dark, 1.2, 0.8), '#1a0b5c', 0.4), mid: 0.5 }; },
    fx: t => [mix(GLOW[t], '#ffffff', 0.55), mix(GLOW[t], '#7aa2ff', 0.3)],
    paint(S) {
      const { c, R, t, k, du, rnd } = S, P = S.pal, col = GLOW[t], kind = PLANET[t], lite = mix(col, '#ffffff', 0.6), deep = mix(P.dark, '#0c0540', 0.5);
      // Planetenring (Birne und Wassermelone): hinten vom Körper verdeckt, vorn läuft er unter dem Gesicht vorbei
      const ringed = t === 5 || t === 9, rings = (a0, a1) => {
        c.save(); c.rotate(-0.3); c.lineCap = 'butt';
        for (const [rx, w, a, cc] of [[1.2, 0.05, 0.9, lite], [1.11, 0.07, 0.75, mix(col, '#ffffff', 0.3)], [1.03, 0.035, 0.55, '#ffffff']]) { c.strokeStyle = rgba(cc, a); c.lineWidth = R * w; c.beginPath(); c.ellipse(0, R * 0.06, R * rx, R * rx * 0.27, 0, a0, a1); c.stroke(); }
        c.restore();
      };
      if (ringed) rings(0, TAU);
      S.body(P);
      const pat = S.parts().P;
      inBody(c, R, () => {
        if (kind === 'gas' || kind === 'sturm' || kind === 'riese' || kind === 'wueste') {
          bands(c, R, rnd, kind === 'wueste' ? 9 : 7, [rgba(lite, 0.5), rgba(deep, 0.32), rgba(P.light, 0.26), rgba(deep, 0.16)], kind === 'riese' ? 0.5 : 0.85, -0.3);
        }
        if (kind === 'sturm') {   // großer Wirbelsturm
          c.save(); c.translate(R * 0.42, R * 0.52); c.rotate(-0.3); c.scale(1, 0.58);
          disc(c, 0, 0, R * 0.26, rgba(mix(col, '#e2314f', 0.6), 0.85)); c.strokeStyle = rgba(lite, 0.8); c.lineWidth = R * 0.03; c.beginPath(); c.arc(0, 0, R * 0.26, 0, TAU); c.stroke();
          c.strokeStyle = rgba(lite, 0.55); c.lineWidth = R * 0.025; c.beginPath(); c.arc(0, 0, R * 0.14, 0.4, PI * 1.5); c.stroke(); c.restore();
        }
        if (kind === 'fels' || kind === 'wueste') craters(c, R, rnd, kind === 'fels' ? 6 : 5, du * 0.16 + R * 0.04, deep, lite);
        if (kind === 'wasser') {   // Kontinente und Wolken
          const land = mix(col, '#0e7a3a', 0.55);
          for (let i = 0; i < 4; i++) { const a = rnd() * TAU, d = R * (0.35 + rnd() * 0.45), x0 = Math.cos(a) * d, y0 = Math.sin(a) * d; c.fillStyle = rgba(land, 0.78); c.beginPath(); for (let j = 0; j < 6; j++) { const r = R * (0.1 + rnd() * 0.13), x = x0 + (rnd() - 0.5) * R * 0.34, y = y0 + (rnd() - 0.5) * R * 0.28; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); }
          fillAll(c, R, radial(c, 0, 0, R, [0, 'rgba(40,150,255,.12)', 1, 'rgba(30,90,230,.4)']));
        }
        if (kind === 'eis') { fillAll(c, R, radial(c, -R * 0.2, -R * 0.2, R * 1.1, [0, 'rgba(235,255,255,.4)', 1, 'rgba(120,220,255,.1)'])); S.put(sil(S.lines(), '#1f7f93'), 0.8, null, null, R * k * 0.008, R * k * 0.01); S.put(sil(S.lines(), '#f4ffff'), 0.9); }
        else if (kind === 'lichter') { const pl = S.lines(); S.put(blur(pl, '#fff2a8', R * k * 0.03, 2), 1); S.put(sil(pl, '#fffbe0'), 0.95); }   // Samen = Lichter
        else if (kind === 'gitter') { S.put(sil(S.lines(), deep), 0.7); S.put(sil(S.lines(), lite), 0.5, null, null, -R * k * 0.008, -R * k * 0.01); }
        else if (kind === 'riese') S.put(sil(S.lines(), mix(deep, '#04301c', 0.5)), 0.55);
        else S.put(sil(pat, deep), kind === 'monde' ? 0.5 : 0.45);
        // Nebelschimmer in zwei Tönen
        c.globalCompositeOperation = 'screen';
        fillAll(c, R, radial(c, R * 0.4, R * 0.42, R * 0.8, [0, 'rgba(255,90,210,.26)', 1, 'rgba(255,90,210,0)']));
        fillAll(c, R, radial(c, -R * 0.5, R * 0.2, R * 0.7, [0, 'rgba(70,170,255,.26)', 1, 'rgba(70,170,255,0)']));
        c.globalCompositeOperation = 'source-over';
        // Rand taucht in den Weltraum ab – dort stehen Sterne
        fillAll(c, R, radial(c, 0, 0, R, [0, 'rgba(14,6,64,0)', 0.62, 'rgba(14,6,64,0)', 0.85, 'rgba(14,6,64,.42)', 0.95, 'rgba(10,4,52,.72)', 1, 'rgba(10,4,52,.5)']));
        c.fillStyle = '#fff'; c.beginPath();
        for (let i = 0, m = Math.round(16 + R * 0.9); i < m; i++) { const a = rnd() * TAU, d = R * (0.97 - Math.pow(rnd(), 1.6) * 0.3), r = du * (0.01 + rnd() * 0.018); c.moveTo(Math.cos(a) * d + r, Math.sin(a) * d); c.arc(Math.cos(a) * d, Math.sin(a) * d, r, 0, TAU); }
        c.fill();
        for (let i = 0, m = 3 + (t > 4 ? 2 : 0); i < m; i++) { const a = (i + rnd() * 0.6) / m * TAU, d = R * (0.8 + rnd() * 0.1); sparkle(c, Math.cos(a) * d, Math.sin(a) * d, du * (0.07 + rnd() * 0.04), '#ffffff'); }
        // Atmosphäre: leuchtender Saum
        fillAll(c, R, radial(c, 0, 0, R, [0, rgba(lite, 0), 0.9, rgba(lite, 0), 0.975, rgba(lite, 0.6), 1, 'rgba(255,255,255,.95)']));
      });
      ring(c, R, 0.985, 0.026, rgba(mix(lite, '#bfe0ff', 0.4), 0.95));
      if (ringed) { c.save(); c.rotate(-0.3); c.strokeStyle = 'rgba(8,3,40,.3)'; c.lineWidth = R * 0.2; c.beginPath(); c.ellipse(0, R * 0.1, R * 1.1, R * 0.3, 0, 0.12, PI - 0.12); c.stroke(); c.restore(); rings(0.02, PI - 0.02); }
      // Merkmale: nachtblau mit Sternenlicht-Kante
      const T = S.parts().T, te = edge(T, Math.max(1, R * k * 0.012), '#dbe8ff');
      S.put(recolor(T, '#5a6cff', 0.8, 'color', '#0c0540', 0.3, 'source-atop')); S.put(blur(te, '#8fb0ff', R * k * 0.04), 0.9); S.put(te, 0.85);
      S.halo(mix(col, '#a8c4ff', 0.5), 0.13, 0.9);
      if (!reduced()) {
        // Wolkenschleier (drehen langsam über den Planeten) und Funkelsterne
        const o = S.ov(1, 0.6), g = o.c, r2 = rng(t * 577 + 11);
        g.beginPath(); g.arc(0, 0, R * 0.94, 0, TAU); g.clip(); g.lineCap = 'round';
        for (let i = 0; i < 7; i++) { const rr = R * (0.2 + r2() * 0.68), a = r2() * TAU, len = 0.5 + r2() * 0.9; g.strokeStyle = rgba(i % 2 ? '#ffffff' : lite, 0.14 + r2() * 0.16); g.lineWidth = R * (0.035 + r2() * 0.06); g.beginPath(); g.arc(0, 0, rr, a, a + len); g.stroke(); }
        const o2 = S.ov(1, 0.75), g2 = o2.c;
        for (let i = 0; i < 4 + (t >> 1); i++) { const a = r2() * TAU, d = R * (0.3 + r2() * 0.6); sparkle(g2, Math.cos(a) * d, Math.sin(a) * d, du * (0.09 + r2() * 0.06), '#ffffff'); }
        S.aux = { a: o.cv, b: o2.cv, ext: 1 };
      }
    },
    tick(c, A, tier, R, time, lite) {
      const a = time * 0.16 + tier;
      c.rotate(a); c.drawImage(A.a, -R, -R, R * 2, R * 2); c.rotate(-a);
      if (lite) return;
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.abs(Math.sin(time * 1.7 + tier * 1.3)); c.drawImage(A.b, -R, -R, R * 2, R * 2);
    },
    stillT: 0.6
  };

  /* Gold und Luxus (Legendär): Schmuckstück – Emaille in der Stufenfarbe über guillochiertem Grund, das Muster als goldene Stege,
     breite polierte Goldfassung mit Perlrand und Rubinen. Animation: laufender Glanz und Funkeln. */
  const GOLD = ['#fff8cf', '#f6cf58', '#b97c12', '#ffeeb0', '#dba422', '#fff6c4', '#a86c0a', '#f3c84a', '#fff8cf'];
  let shineBand = null;
  function band() {   // ein weicher Lichtstreifen für alle Stufen
    if (shineBand) return shineBand;
    const cv = makeCanvas(48, 96), g = cv.getContext('2d');
    g.fillStyle = linear(g, 0, 0, 48, 0, [0, 'rgba(255,255,255,0)', 0.35, 'rgba(255,250,225,.35)', 0.5, 'rgba(255,255,255,.95)', 0.65, 'rgba(255,250,225,.35)', 1, 'rgba(255,255,255,0)']); g.fillRect(0, 0, 48, 96);
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = linear(g, 0, 0, 0, 96, [0, 'rgba(0,0,0,0)', 0.16, '#000', 0.84, '#000', 1, 'rgba(0,0,0,0)']); g.fillRect(0, 0, 48, 96);
    return (shineBand = cv);
  }
  function gem(c, x, y, s, rot, c1, c2) {
    c.save(); c.translate(x, y); c.rotate(rot);
    disc(c, 0, 0, s * 1.32, linear(c, -s, -s, s, s, [0, '#fff6c0', 0.5, '#d9a21c', 1, '#7a4c04']));
    c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + PI / 8; i ? c.lineTo(Math.cos(a) * s, Math.sin(a) * s) : c.moveTo(Math.cos(a) * s, Math.sin(a) * s); } c.closePath();
    c.fillStyle = radial(c, -s * 0.3, -s * 0.3, s * 1.3, [0, c1, 0.6, c2, 1, mix(c2, '#000000', 0.45)]); c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(-s * 0.55, -s * 0.2); c.lineTo(-s * 0.2, -s * 0.6); c.lineTo(s * 0.12, -s * 0.5); c.lineTo(-s * 0.3, -s * 0.05); c.closePath(); c.fill();
    c.restore();
  }
  THEMES.gold = {
    pal: t => { const f = FRUITS[t], g = GLOW[t]; return { light: mix(g, '#ffffff', 0.5), base: tune(mix(f.base, g, 0.35), 1.2, 0.86), dark: tune(f.dark, 1.2, 0.72), mid: 0.52 }; },
    fx: t => ['#fff2b0', tune(FRUITS[t].base, 1.2, 0.9)],
    paint(S) {
      const { c, R, t, k, du, rnd } = S, P = S.pal;
      S.body(P);
      inBody(c, R, () => {
        // Guilloche: feine Strahlen unter der Emaille
        c.save(); c.globalCompositeOperation = 'soft-light'; c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = Math.max(R * 0.012, 0.7 / k); c.beginPath();
        for (let i = 0, m = Math.round(28 + R * 0.4); i < m; i++) { const a = i / m * TAU; c.moveTo(Math.cos(a) * R * 0.1, Math.sin(a) * R * 0.1); c.quadraticCurveTo(Math.cos(a + 0.25) * R * 0.5, Math.sin(a + 0.25) * R * 0.5, Math.cos(a + 0.1) * R, Math.sin(a + 0.1) * R); }
        c.stroke(); c.restore();
        // Tiefe der Emaille: dunkler zum Rand, Lichtsichel unten
        fillAll(c, R, radial(c, 0, 0, R, [0, 'rgba(0,0,0,0)', 0.55, 'rgba(0,0,0,0)', 0.86, rgba(P.dark, 0.5)]));
        fillAll(c, R, radial(c, 0, R * 0.5, R * 0.55, [0, 'rgba(255,255,255,.2)', 1, 'rgba(255,255,255,0)']));
        // Muster als goldene Stege mit Lichtkante und Schatten
        const ph = S.lines(), o = Math.max(0.7, R * k * 0.008);
        S.put(sil(ph, '#5a3200'), 0.55, null, null, o, o * 1.3); S.put(sil(ph, '#eebf3c'), 1); S.put(edge(ph, o * 0.9, '#fff6c8'), 0.85, null, null, -o * 0.5, -o * 0.6);
      }, 0.86);
      // Fassung: polierter Goldring (Spiegelung in harten Bändern), innen und außen dunkel abgesetzt
      const met = conic(c, -PI * 0.75 + t * 0.9, GOLD) || linear(c, -R, -R, R, R, [0, '#fff6c0', 0.5, '#d9a21c', 1, '#8a5606']);
      ring(c, R, 0.925, 0.15, met);
      ring(c, R, 0.852, 0.022, 'rgba(72,38,0,.85)'); ring(c, R, 0.992, 0.02, 'rgba(72,38,0,.9)');
      ring(c, R, 0.874, 0.014, 'rgba(255,250,215,.9)');
      // Perlrand
      const nb = Math.max(14, Math.round(TAU * R * 0.93 / (du * 0.24))), br = Math.min(du * 0.07, R * 0.05);
      for (let i = 0; i < nb; i++) { const a = i / nb * TAU, x = Math.cos(a) * R * 0.928, y = Math.sin(a) * R * 0.928; disc(c, x, y, br, radial(c, x - br * 0.35, y - br * 0.35, br * 1.2, [0, '#fffbe0', 0.45, '#f0c244', 1, '#8a5606'])); }
      // Rubine in der Fassung
      const gs = Math.min(du * 0.1 + R * 0.02, R * 0.085), spots = t < 2 ? [0.5] : t < 6 ? [0.25, 0.75] : [0.25, 0.75, 1.02, 1.98];
      for (const q of spots) gem(c, Math.cos(PI * q) * R * 0.925, Math.sin(PI * q) * R * 0.925, gs, PI * q, '#ff7a98', '#a80f38');
      // Merkmale aus massivem Gold
      const T = S.parts().T, tg = recolor(T, '#e9b430', 1, 'color', '#fff3b0', 0.3, 'soft-light');
      S.put(tg); S.put(edge(T, Math.max(1, R * k * 0.012), 'rgba(84,46,0,.9)'), 0.9);
      S.halo('#ffd76a', 0.09, 0.5);
      if (!reduced()) {
        const o1 = S.ov(1, 0.75), o2 = S.ov(1, 0.75), r2 = rng(t * 313 + 7), n = 3 + (t > 4 ? 1 : 0);
        for (let i = 0; i < n * 2; i++) { const a = (i + r2() * 0.6) / (n * 2) * TAU, d = R * (i % 3 ? 0.925 : 0.55 + r2() * 0.2); sparkle(i % 2 ? o2.c : o1.c, Math.cos(a) * d, Math.sin(a) * d, du * (0.12 + r2() * 0.08) + R * 0.02, '#fffdf0'); }
        S.aux = { a: band(), b: o1.cv, c: o2.cv, ext: 1 };
      }
    },
    tick(c, A, tier, R, time, lite) {
      c.globalCompositeOperation = 'lighter';
      const p = (time * 0.42 + tier * 0.37) % 2.2;   // Glanz läuft schräg über die Frucht, dann Pause
      if (p < 1) { const x = (p * 2 - 1) * R * 1.05, h = Math.sqrt(Math.max(0, R * R - x * x)) * 2, bw = R * 0.5; c.rotate(-0.5); c.globalAlpha = 0.85 * Math.sin(p * PI); c.drawImage(A.a, x - bw / 2, -h / 2, bw, h); c.rotate(0.5); }
      if (lite) return;
      const s = Math.sin(time * 2.3 + tier);   // zwei Sätze Funkelsterne im Wechsel: es ist immer nur einer sichtbar
      c.globalAlpha = s * s; c.drawImage(s > 0 ? A.b : A.c, -R, -R, R * 2, R * 2);
    },
    stillT: 1.1
  };

  /* Mythos „Prisma-Früchte“ (Mythisch): Perlmutt in der Stufenfarbe mit Kristallschliff, Regenbogenkante, Aurora-Schein.
     Animation: zwei gegenläufige Farbschleier lassen die Farben über die Frucht wandern, dazu Lichtfunken. */
  THEMES.mythos = {
    pal: t => { const h = toHsl(GLOW[t])[0]; return { light: hsl(h - 25, 1, 0.92), base: hsl(h, 0.95, 0.67), dark: hsl(h + 55, 0.92, 0.5), mid: 0.5 }; },
    fx: t => [mix(GLOW[t], '#ffffff', 0.6), hsl(toHsl(GLOW[t])[0] + 30, 0.9, 0.7)],
    paint(S) {
      const { c, R, t, k, du } = S, P = S.pal, h0 = toHsl(GLOW[t])[0];
      S.body(P);
      inBody(c, R, () => {
        // Perlmutt: versetzte Farbringe wie bei einem Ölfilm, dezent – die Stufenfarbe bleibt Grundton
        c.save(); c.globalCompositeOperation = 'soft-light';
        for (let i = 0; i < 3; i++) {
          const a = t * 1.3 + i * 2.1, x = Math.cos(a) * R * 0.3, y = Math.sin(a) * R * 0.3, st = [];
          for (let j = 0; j <= 6; j++) st.push(j / 6, hsl(h0 + 60 + j * 55 + i * 40, 1, 0.6));
          c.globalAlpha = 0.5; fillAll(c, R, radial(c, x, y, R * 1.25, st));
        }
        c.restore();
        // Kristallschliff: Tafel in der Mitte, darum ein Kranz aus Facetten – abwechselnd hell und in einem verschobenen Farbton dunkel
        const nf = 10, r1 = R * 0.6, off = t * 0.4 + 0.2, pt = (i, r) => [Math.cos(off + i / nf * TAU) * r, Math.sin(off + i / nf * TAU) * r];
        const tri = (a, b, d, col) => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.closePath(); c.fillStyle = col; c.fill(); };
        const deep = hsl(h0 + 70, 0.95, 0.38), deep2 = hsl(h0 - 50, 0.95, 0.45);
        for (let i = 0; i < nf; i++) {
          tri(pt(i, R * 1.02), pt(i + 1, R * 1.02), pt(i + 0.5, r1), i % 2 ? 'rgba(255,255,255,.26)' : rgba(deep, 0.24));
          tri(pt(i + 0.5, r1), pt(i + 1.5, r1), pt(i + 1, R * 1.02), i % 2 ? rgba(deep2, 0.16) : 'rgba(255,255,255,.1)');
          tri(pt(i + 0.5, r1), pt(i + 1.5, r1), [0, 0], i % 3 === 0 ? 'rgba(255,255,255,.2)' : i % 3 === 1 ? rgba(deep2, 0.08) : 'rgba(255,255,255,.04)');
        }
        // Lichtbrechung: Regenbogen entlang der Facettenkanten
        c.lineJoin = 'round'; c.lineWidth = Math.max(R * 0.014, 0.8 / k); c.strokeStyle = conic(c, off, ['rgba(255,120,150,.8)', 'rgba(255,225,120,.8)', 'rgba(140,255,170,.8)', 'rgba(120,220,255,.8)', 'rgba(190,150,255,.8)', 'rgba(255,120,150,.8)']) || 'rgba(255,255,255,.6)';
        c.beginPath();
        for (let i = 0; i < nf; i++) { const a = pt(i, R * 1.02), m = pt(i + 0.5, r1), b = pt(i + 1, R * 1.02), n = pt(i + 1.5, r1); c.moveTo(a[0], a[1]); c.lineTo(m[0], m[1]); c.lineTo(b[0], b[1]); c.moveTo(m[0], m[1]); c.lineTo(n[0], n[1]); }
        c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = Math.max(R * 0.008, 0.6 / k); c.beginPath(); for (let i = 0; i < nf; i += 2) { const m = pt(i + 0.5, r1); c.moveTo(0, 0); c.lineTo(m[0], m[1]); } c.stroke();
        // Muster als feine Gravur im Kristall
        const ph = S.outl(), o = Math.max(0.6, R * k * 0.007);
        S.put(sil(ph, hsl(h0 + 30, 0.9, 0.32)), 0.5 * DENS[t], null, null, o, o); S.put(sil(ph, '#ffffff'), 0.75 * DENS[t]);
        // Lichtsaum innen
        fillAll(c, R, radial(c, 0, 0, R, [0, 'rgba(255,255,255,0)', 0.8, 'rgba(255,255,255,0)', 0.95, 'rgba(255,255,255,.5)']));
      });
      // Regenbogenkante mit weißem Kern
      ring(c, R, 0.962, 0.075, conic(c, t * 0.7, RAINBOW) || '#ffffff'); ring(c, R, 0.962, 0.02, 'rgba(255,255,255,.95)'); ring(c, R, 1.0, 0.014, rgba(hsl(h0 + 30, 0.8, 0.3), 0.7));
      // Merkmale aus Kristall
      const T = S.parts().T, tc = recolor(T, hsl(h0 + 150, 0.9, 0.6), 1, 'color', '#ffffff', 0.4, 'source-atop'), te = edge(T, Math.max(1, R * k * 0.012), '#ffffff');
      S.put(tc); S.put(te, 0.95);
      // Aurora-Schein: Regenbogen um die Frucht
      const Au = S.layer(); ring(Au.c, R, 1.0, 0.14, '#ffffff');
      const au = blur(Au.cv, '#ffffff', R * k * 0.09, 3), ag = ctx(au);
      ag.globalCompositeOperation = 'source-in'; ag.fillStyle = conic(ag, t * 0.7 + 1, RAINBOW) || '#ffffff'; ag.fillRect(-R * 2, -R * 2, R * 4, R * 4);
      S.put(au, 1, 'destination-over');
      if (!reduced()) {
        const o1 = S.ov(1, 0.5), g1 = o1.c;   // Farbschleier: Regenbogen-Fächer, zur Mitte hin durchsichtig
        g1.beginPath(); g1.arc(0, 0, R * 0.95, 0, TAU); g1.clip();
        g1.fillStyle = conic(g1, 0, ['rgba(255,77,109,.5)', 'rgba(255,179,71,.04)', 'rgba(255,230,109,.45)', 'rgba(107,255,149,.04)', 'rgba(77,210,255,.5)', 'rgba(155,107,255,.04)', 'rgba(255,77,109,.5)']) || 'rgba(255,255,255,.2)'; g1.fillRect(-R, -R, 2 * R, 2 * R);
        g1.globalCompositeOperation = 'destination-out'; g1.fillStyle = radial(g1, 0, 0, R, [0, 'rgba(0,0,0,.9)', 0.35, 'rgba(0,0,0,.55)', 1, 'rgba(0,0,0,0)']); g1.fillRect(-R, -R, 2 * R, 2 * R);
        const o2 = S.ov(1, 0.75), g2 = o2.c, r2 = rng(t * 733 + 5);   // Lichtflecken und Funken
        g2.beginPath(); g2.arc(0, 0, R * 0.95, 0, TAU); g2.clip();
        for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, x = Math.cos(a) * R * 0.55, y = Math.sin(a) * R * 0.55; g2.fillStyle = radial(g2, x, y, R * 0.5, [0, rgba(['#59e6ff', '#ff6ad5', '#fff07a'][i], 0.3), 1, 'rgba(255,255,255,0)']); g2.fillRect(-R, -R, 2 * R, 2 * R); }
        for (let i = 0; i < 5 + (t >> 1); i++) { const a = r2() * TAU, d = R * (0.4 + r2() * 0.5); sparkle(g2, Math.cos(a) * d, Math.sin(a) * d, du * (0.11 + r2() * 0.09) + R * 0.02, '#ffffff'); }
        S.aux = { a: o1.cv, b: o2.cv, ext: 1 };
      }
    },
    tick(c, A, tier, R, time, lite) {
      const a = time * 0.7 + tier, b = -time * 0.45 + tier * 2;
      c.globalAlpha = 0.5 + 0.2 * Math.sin(time * 1.1 + tier); c.rotate(a); c.drawImage(A.a, -R, -R, R * 2, R * 2); c.rotate(b - a);
      if (lite) return;
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.55 + 0.35 * Math.sin(time * 2.4 + tier * 1.7); c.drawImage(A.b, -R, -R, R * 2, R * 2); c.rotate(-b);
    },
    stillT: 0.8
  };

  /* ---------- Engine je Thema ---------- */
  const engines = {};
  function engine(it) {
    const key = it.theme;
    if (engines[key]) return engines[key];
    const T = THEMES[key] || { paint(S) { S.body(S.f); S.put(S.parts().P); S.put(S.parts().T); } };
    const aux = [];     // Overlays je Stufe für die Animation (vom Spiel-Sprite, sonst vom ersten Aufbau)
    const made = [];    // zuletzt fürs Spiel gebaute Sprites: gleiche Größe = kein Neuaufbau (Neustart, Rückkehr aus dem Shop, Challenge-Ende)
    const e = {
      palette: Array.from({ length: 10 }, (_, t) => { if (T.fx) return T.fx(t); const p = T.pal ? T.pal(t) : FRUITS[t]; return [p.light, p.base]; }),
      ms: 0,
      sprite(t, R, k) {
        const game = k === X.spriteK, still = reduced(), m = made[t];
        if (game && m && m.R === R && m.k === k && m.still === still) return m.cv;
        const t0 = performance.now(), tmp = pool = [];
        let S = null, out = null;
        try { S = Build(t, R, k, key, T); T.paint(S); out = S.out || S.cv; }
        finally {
          pool = null;
          const A = S && S.aux;
          for (const cv of tmp) if (cv !== out && !(A && (cv === A.a || cv === A.b || cv === A.c))) cv.width = cv.height = 0;
        }
        if (S.aux && (!aux[t] || game)) aux[t] = S.aux;
        if (game) made[t] = { R, k, still, cv: out };
        e.ms += performance.now() - t0;
        return out;
      },
      /* Overlay der Animation zeichnen (Ursprung = Fruchtmitte, Weltmaß); ohne Bewegung, wenn das System das wünscht.
         Hängt an der Qualitätsstufe des Spiels (geglättete Bildzeit): unter etwa 40 Bildern/s entfallen die Zusatzebenen
         (Funkeln), unter etwa 22 Bildern/s ruht die Animation ganz. */
      anim: T.tick ? (c, tier, R, time) => {
        const A = aux[tier]; if (!A || reduced()) return;
        const load = X.fxEmit ? X.fxEmit.load : 0; if (load > 0.045) return;
        c.save(); T.tick(c, A, tier, R, time, load > 0.025); c.restore();
      } : null,
      /* Standbild der Animation für Vorschaubilder */
      /* Speicher freigeben, wenn ein anderes Skin ausgerüstet wird */
      drop() { made.length = 0; aux.length = 0; },
      still(c, tier, R) { const A = aux[tier]; if (!A || !T.tick) return; c.save(); T.tick(c, A, tier, R, (T.stillT || 0) + tier * 0.9, false); c.restore(); }
    };
    return (engines[key] = e);
  }

  /* Licht des Spiels (buildShade) für Vorschaubilder: Randschatten, Gegenlicht, Glanz oben links */
  function lightOver(c, R) {
    c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip();
    c.fillStyle = radial(c, 0, 0, R * 1.05, [0, 'rgba(0,0,0,0)', 0.55, 'rgba(0,0,0,0)', 0.86, 'rgba(12,0,34,.2)', 1, 'rgba(12,0,34,.5)']); c.fillRect(-R, -R, 2 * R, 2 * R);
    const g = c.createRadialGradient(-R * 0.14, -R * 0.17, R * 0.95, -R * 0.14, -R * 0.17, R * 1.24); g.addColorStop(0, 'rgba(210,225,255,0)'); g.addColorStop(0.62, 'rgba(210,225,255,.38)'); g.addColorStop(1, 'rgba(210,225,255,0)');
    c.fillStyle = g; c.fillRect(-R, -R, 2 * R, 2 * R);
    c.save(); c.translate(-R * 0.36, -R * 0.42); c.rotate(-0.7); c.scale(1, 0.62); c.fillStyle = radial(c, 0, 0, R * 0.5, [0, 'rgba(255,255,255,.55)', 1, 'rgba(255,255,255,0)']); c.beginPath(); c.arc(0, 0, R * 0.5, 0, TAU); c.fill(); c.restore();
    c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); c.ellipse(-R * 0.46, -R * 0.5, R * 0.09, R * 0.05, -0.75, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-R * 0.27, -R * 0.64, R * 0.03, 0, TAU); c.fill();
    c.restore();
  }
  /* ganze Frucht (Sprite, Standbild der Animation, Gesicht, Licht) für Vorschaubilder; x/y/r in CSS-Pixeln, d = Pixeldichte */
  function drawFull(c, e, t, x, y, r, d) {
    const R = RADII_BASE[t], k = r / R * d, sp = e.sprite(t, R, k);
    c.save(); c.translate(x * d, y * d); c.drawImage(sp, -sp.width / 2, -sp.height / 2);
    c.scale(k, k); e.still(c, t, R); drawFace(c, R, 0, t); lightOver(c, R); c.restore();
  }

  return {
    engine, drawFull,
    apply(it) {
      const e = engine(it);
      for (const q in engines) if (engines[q] !== e) engines[q].drop();
      CosFx.skin = null; CosFx.skinMod = e; CosFx.skinAnim = e.anim; CosFx.skinPalette = e.palette;
      X.relayout(); X.VoiceSel.prefetch();
    },
    off() { for (const q in engines) engines[q].drop(); CosFx.skinMod = CosFx.skinAnim = CosFx.skinPalette = null; X.relayout(); },
    /* Shop-Bild (96 px): Früchte als kleine Gruppe wie beim Standard-Vorschaubild – große Wassermelone vorn, damit man das Material sieht */
    thumb(it) {
      const T = X.THUMB || 96, d = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas'); cv.className = 'cthumb'; cv.width = cv.height = Math.round(T * d);
      const c = cv.getContext('2d'), e = engine(it), s = T / 96;
      c.fillStyle = 'rgba(20,8,60,.24)'; c.beginPath(); c.ellipse(48 * s * d, 86 * s * d, 37 * s * d, 6 * s * d, 0, 0, TAU); c.fill();
      [[3, 72, 31, 17], [9, 35, 41, 29], [6, 69, 66, 21], [2, 27, 76, 13]].forEach(([t, x, y, r]) => drawFull(c, e, t, x * s, y * s, r * s, d));
      return cv;
    },
    /* Große Vorschau: alle Stufen in einer Reihe (Merge-Reihenfolge), darunter das Mini-Glas mit Fusion (CosScene) */
    stage(box, it) {
      const row = document.createElement('div'); row.className = 'skinRow';
      const cv = document.createElement('canvas'); row.appendChild(cv); box.appendChild(row);
      requestAnimationFrame(() => {
        const d = Math.min(2, window.devicePixelRatio || 1), w = row.clientWidth || 300, h = 76;
        cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px';
        const c = cv.getContext('2d'), e = engine(it), raw = [9, 10.5, 12, 13, 14.5, 16, 17.5, 19, 21, 23];
        const f = Math.min(1.25, (w - 11 * 3) / raw.reduce((a, r) => a + r * 2, 0)), sizes = raw.map(r => r * f);
        const tot = sizes.reduce((a, r) => a + r * 2, 0), gap = Math.max(1, (w - tot) / 11);
        let x = gap;
        sizes.forEach((r, t) => { drawFull(c, e, t, x + r, h - 8 - r, r, d); x += r * 2 + gap; });
      });
    },
    css: '.skinRow{width:100%;margin:0 0 8px}.skinRow canvas{display:block;width:100%;height:76px}'
  };
});
