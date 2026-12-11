/* Cosmetics Welle 1 – Hintergründe (Slot background).
   Jede Szene ist eine kleine Bühne mit Tiefe: Himmel/Ferne, Mittelgrund, Vordergrund-Silhouetten am Rand, Lichtstimmung, dezente Bewegung.
   Aufbau (Sparsamkeit bleibt – die Qualität kommt aus den vorgerenderten Ebenen):
   - Statische Ebene (#bgSky): einmal je Fenstergröße gezeichnet, danach nie wieder angefasst. Auf dem Handy in bis zu doppelter Dichte
     (kostet nur Speicher, keine Arbeit pro Bild). Die ruhige Zone hinter dem Glas ist eingebacken.
   - Bewegte Ebene (#bgCv, 1 CSS-Pixel je Pixel, große Fenster 0,7): langsame Teile (Wolken, Nebel, Polarlicht, Quallen, Glühen) als
     Zwischenbild 10×/s (Mythos 5×/s), schnelle Teile (Gitter, Partikel aus festen Pools als Sprites) je Bild, 30 Bilder/s, pausiert bei
     verstecktem Tab und hinter dem deckenden Hauptmenü.
   - Hinter dem Glas: keine Partikel, bewegte Ebenen dort abgeschwächt. Über Pause-/Ende-Tafeln gedämpft.
   - Hilfsbilder werden beim Neuaufbau und beim Abschalten sofort freigegeben (Canvas-Speicher auf dem iPhone).
   Alles skaliert mit der Fensterhöhe (Einheit s = Höhe / 700); breite Fenster zeigen mehr Landschaft, Randmotive verteilt `sides`. */
CosMods.def('background', function (X) {
  'use strict';
  const { TAU, CosFx, rng } = X, PI = Math.PI;
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null, reduced = () => !!(mq && mq.matches);

  /* ================= Werkzeug ================= */
  let bag = null;   // sammelt die beim Aufbau erzeugten Hilfsbilder, damit sie beim nächsten Aufbau/Abschalten sofort freigegeben werden (iOS begrenzt den Canvas-Speicher)
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); if (bag) bag.push(c); return c; };
  const sp = (w, h, fn) => { const c = mk(w, h); fn(c.getContext('2d'), c.width, c.height); return c; };   // vorgerendertes Teilbild
  const RN = seed => { const r = rng(seed * 7919 + 13); r(); r(); return r; };   // Zufall je Motiv (benachbarte Startwerte entkoppelt)
  const lin = (g, x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i < st.length; i += 2) q.addColorStop(st[i], st[i + 1]); return q; };
  const rad = (g, x, y, r, st) => { const q = g.createRadialGradient(x, y, 0, x, y, r); for (let i = 0; i < st.length; i += 2) q.addColorStop(st[i], st[i + 1]); return q; };
  /* Farbe mit Deckkraft: '#rrggbb' → rgba(…, k); 'rgba(…, a)' → a · k */
  const A = (col, k) => { if (col[0] === '#') { const n = parseInt(col.slice(1, 7), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + k + ')'; } return col.replace(/,\s*([\d.]+)\)$/, (m, a) => ',' + +(a * k).toFixed(3) + ')'); };
  const mixc = (a, b, t) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), f = sh => Math.round((p >> sh & 255) + ((q >> sh & 255) - (p >> sh & 255)) * t); return '#' + ((1 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)).toString(16).slice(1); };   // Mischfarbe zweier '#rrggbb'
  const blob = (g, x, y, r, col) => { g.fillStyle = rad(g, x, y, r, [0, col, 0.45, A(col, 0.5), 1, A(col, 0)]); g.fillRect(x - r, y - r, 2 * r, 2 * r); };   // weicher Lichtfleck
  const rr = (g, x, y, w, h, r) => { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  /* Weichzeichnen ohne Filter: verkleinern und wieder vergrößern (nur beim Aufbau) */
  const soften = (c, f) => { const a = mk(c.width / f, c.height / f), q = a.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, a.width, a.height); const b = mk(c.width, c.height), p = b.getContext('2d'); p.imageSmoothingQuality = 'high'; p.drawImage(a, 0, 0, b.width, b.height); a.width = a.height = 0; return b; };
  /* Rechteck mit weichem Rand (ruhige Zone) */
  const softRect = (g, x, y, w, h, f, col) => {
    const c0 = A(col, 0), e = (x0, y0, x1, y1, a, b, c, d) => { g.fillStyle = lin(g, x0, y0, x1, y1, [0, col, 0.5, A(col, 0.42), 1, c0]); g.fillRect(a, b, c, d); }, k = (cx, cy, a, b) => { g.fillStyle = rad(g, cx, cy, f, [0, col, 0.5, A(col, 0.42), 1, c0]); g.fillRect(a, b, f, f); };
    g.fillStyle = col; g.fillRect(x, y, w, h);
    e(x, 0, x - f, 0, x - f, y, f, h); e(x + w, 0, x + w + f, 0, x + w, y, f, h); e(0, y, 0, y - f, x, y - f, w, f); e(0, y + h, 0, y + h + f, x, y + h, w, f);
    k(x, y, x - f, y - f); k(x + w, y, x + w, y - f); k(x, y + h, x - f, y + h); k(x + w, y + h, x + w, y + h);
  };
  /* 1D-Wertrauschen für natürliche Kammlinien */
  const noise = seed => { const r = RN(seed), v = new Float32Array(256); for (let i = 0; i < 256; i++) v[i] = r(); return x => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f), a = v[i & 255]; return a + (v[(i + 1) & 255] - a) * k; }; };
  /* Kammlinie: Höhen je Spalte, um die Glasmitte verankert (gleiche Komposition bei jeder Fensterbreite). sharp = schroffe Gipfel */
  function ridge(B, y0, amp, wl, seed, sharp) {
    const n = noise(seed), st = Math.max(1.5, 2.5 * B.s), m = Math.ceil(B.w / st) + 2, ys = new Float32Array(m), k = 1 / (wl * B.s); let top = 1e9;
    for (let i = 0; i < m; i++) {
      const x = (i * st - B.cx) * k + 100; let v;
      if (sharp) { const a = 1 - Math.abs(2 * n(x) - 1), b = 1 - Math.abs(2 * n(x * 2.6 + 7) - 1); v = a * a * 0.7 + b * 0.22 + n(x * 9) * 0.08; }
      else v = n(x) * 0.62 + n(x * 2.3 + 5) * 0.28 + n(x * 5.7 + 9) * 0.1;
      ys[i] = y0 - amp * B.s * v; if (ys[i] < top) top = ys[i];
    }
    return { ys, st, top, at(x) { const f = Math.max(0, Math.min(m - 1.001, x / st)), i = f | 0; return ys[i] + (ys[i + 1] - ys[i]) * (f - i); } };
  }
  const ridgePath = (g, R, B) => { g.beginPath(); g.moveTo(-2, B.h + 2); for (let i = 0; i < R.ys.length; i++) g.lineTo(i * R.st, R.ys[i]); g.lineTo(B.w + 2, B.h + 2); g.closePath(); };
  /* Bergkette/Hügel: Verlauf vom Kamm zum Fuß, Schattenseite (Licht von oben links: versetzte Kopie abdunkeln), heller Kamm */
  function range(g, B, R, top, bot, o) {
    o = o || {}; ridgePath(g, R, B); g.fillStyle = lin(g, 0, R.top, 0, o.base || B.h, [0, top, 1, bot]); g.fill();
    if (o.shade) { g.save(); g.clip(); g.translate((o.dx || 12) * B.s, (o.dy || 9) * B.s); ridgePath(g, R, B); g.fillStyle = o.shade; g.fill(); g.restore(); }
    if (o.rim) { g.strokeStyle = o.rim; g.lineWidth = (o.rimW || 1.4) * B.s; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < R.ys.length; i++) g.lineTo(i * R.st, R.ys[i]); g.stroke(); }
  }
  const haze = (g, B, y0, y1, col) => { g.fillStyle = lin(g, 0, y0, 0, y1, [0, A(col, 0), 1, col]); g.fillRect(0, y0, B.w, y1 - y0); };   // Dunst zwischen den Ebenen
  /* Wolkenbank: Kuppen mit Licht von oben links, nach unten in Dunst auslaufend */
  function bank(g, B, y, r, seed, top, bot, lit, dep) {
    const rd = RN(seed), cs = []; let x = B.cx % (r * 0.9) - r * 2;
    while (x < B.w + r) { const q = r * (0.55 + rd() * 0.75); cs.push(x, y + (rd() - 0.5) * r * 0.5 - q * 0.2, q); x += q * (0.85 + rd() * 0.5); }
    g.save(); g.beginPath(); for (let i = 0; i < cs.length; i += 3) { g.moveTo(cs[i] + cs[i + 2], cs[i + 1]); g.arc(cs[i], cs[i + 1], cs[i + 2], 0, TAU); } g.rect(0, y, B.w, dep); g.clip();
    g.fillStyle = lin(g, 0, y - r * 1.3, 0, y + dep, [0, top, 0.5, bot, 1, A(bot, 0)]); g.fillRect(0, y - r * 2, B.w, dep + r * 2);
    for (let i = 0; i < cs.length; i += 3) blob(g, cs[i] - cs[i + 2] * 0.3, cs[i + 1] - cs[i + 2] * 0.35, cs[i + 2] * 0.9, lit);
    g.restore();
  }
  /* Einzelne Wolke als Teilbild */
  const puff = (wd, ht, seed, top, bot, lit) => sp(wd, ht, (g, w, h) => {
    const r = RN(seed), cs = []; for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, q = h * (0.19 + 0.23 * Math.sin(PI * u)) * (0.85 + r() * 0.22); cs.push(w * (0.16 + 0.68 * u), h * 0.98 - q * 1.04, q); }
    g.beginPath(); for (let i = 0; i < cs.length; i += 3) { g.moveTo(cs[i] + cs[i + 2], cs[i + 1]); g.arc(cs[i], cs[i + 1], cs[i + 2], 0, TAU); } rr(g, w * 0.06, h * 0.62, w * 0.88, h * 0.37, h * 0.18); g.clip();
    g.fillStyle = lin(g, 0, 0, 0, h, [0, top, 1, bot]); g.fillRect(0, 0, w, h); for (let i = 0; i < cs.length; i += 3) blob(g, cs[i] - cs[i + 2] * 0.3, cs[i + 1] - cs[i + 2] * 0.35, cs[i + 2] * 0.9, lit);
  });
  /* Sternenfeld (Dichte unabhängig von der Fenstergröße); helle Sterne mit Schein und Kreuz */
  function stars(g, B, n, seed, yMax, cols, plain) {
    const r = RN(seed), s = B.s; n = Math.round(n * (B.w / s) * (yMax / s) / 190000);
    for (let i = 0; i < n; i++) {
      const x = r() * B.w, y = r() * yMax, k = r(), z = (0.45 + k * k * k * 1.5) * s, c = cols[(r() * cols.length) | 0]; g.globalAlpha = 0.35 + r() * 0.65; g.fillStyle = c; g.beginPath(); g.arc(x, y, z, 0, TAU); g.fill();
      if (k > 0.93 && !plain) { g.globalAlpha = 0.45; blob(g, x, y, z * 5, c); g.globalAlpha = 0.7; g.fillStyle = c; g.fillRect(x - z * 4.5, y - s * 0.3, z * 9, s * 0.6); g.fillRect(x - s * 0.3, y - z * 4.5, s * 0.6, z * 9); }
    }
    g.globalAlpha = 1;
  }
  /* Ast-Geflecht (Bäume, Korallen, Zweige): rekursiv; tips sammelt Stützpunkte (Mitte und Ende je Abschnitt) */
  function twig(g, x, y, ang, len, th, depth, r, tips, spread) {
    const a = ang + (r() - 0.5) * 0.5, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, k = (r() - 0.5) * 0.3, mx = (x + ex) / 2 - Math.sin(a) * len * k, my = (y + ey) / 2 + Math.cos(a) * len * k;
    g.lineWidth = th; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
    if (tips) tips.push(mx, my, ex, ey);
    if (depth <= 0) return;
    const n = r() < 0.35 ? 3 : 2;
    for (let i = 0; i < n; i++) twig(g, ex, ey, a + (i - (n - 1) / 2) * (spread || 0.55) * (0.8 + r() * 0.5), len * (0.62 + r() * 0.2), th * 0.66, depth - 1, r, tips, spread);
  }
  /* Randmotive: ruft fn(x, dir, i, r) für Plätze links (dir = 1) und rechts (dir = −1) vom Glas. Schmale Ränder (Handy) bekommen je einen Platz,
     breite Fenster entsprechend mehr – so füllt sich die Bühne am PC, ohne dass am Handy etwas hinter dem Glas landet. */
  function sides(B, step, seed, fn) {
    const r = RN(seed), n = Math.max(1, Math.round(B.side / (step * B.s)));
    for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const u = (i + 0.3 + r() * 0.4) / n; fn(k ? B.w - B.side * u : B.side * u, k ? -1 : 1, i, r); }
  }
  /* Polarlicht-Vorhang: senkrechte Strahlen entlang einer Wellenlinie, unten hell, nach oben auslaufend; Farbe wandert über die Breite */
  const aurora = (wd, ht, seed, cols, tip) => sp(wd, ht, (g, w, h) => {
    const n = noise(seed), st = 2;
    g.fillStyle = lin(g, 0, 0, 0, 100, [0, 'rgba(255,255,255,0)', 0.4, 'rgba(255,255,255,.3)', 0.8, 'rgba(255,255,255,.9)', 0.93, 'rgba(255,255,255,1)', 1, 'rgba(255,255,255,0)']);
    for (let x = 0; x < w; x += st) {
      const u = x / h, base = h * (0.66 + 0.3 * (n(u * 1.3 + 3) - 0.5) + 0.1 * Math.sin(u * 2.1 + seed)), len = Math.min(base - 2, h * (0.32 + 0.5 * n(u * 3.1 + 20))), a = Math.pow(n(u * 2.2 + 50), 1.4) * (0.5 + 0.5 * n(u * 26 + 9)) * Math.min(1, x / (w * 0.12), (w - x) / (w * 0.12));
      g.globalAlpha = Math.min(1, a * 2.3); g.setTransform(1, 0, 0, len / 100, x, base - len); g.fillRect(0, 0, st, 100);
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-in';
    const q = []; for (let i = 0; i <= 6; i++) q.push(i / 6, cols[i % cols.length]); g.fillStyle = lin(g, 0, 0, w, 0, q); g.fillRect(0, 0, w, h);
    if (tip) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = lin(g, 0, 0, 0, h, [0, tip, 0.65, A(tip, 0)]); g.fillRect(0, 0, w, h); }
    g.globalCompositeOperation = 'source-over';
  });
  /* Kristallgruppe: Spitzen mit heller (links) und dunkler (rechts) Facette. c = [hell oben, hell unten, dunkel oben, dunkel unten, Kante] */
  function crystals(g, x, y, hgt, r, c, n) {
    const list = []; n = n || 5; for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) / n; list.push([k, hgt * (0.45 + r() * 0.55) * (1 - Math.abs(k) * 0.8), 0.13 + r() * 0.07, k * 1.2 + (r() - 0.5) * 0.25]); }
    list.sort((a, b) => a[1] - b[1]);
    for (const [k, hh, wf, a] of list) {
      const ww = hh * wf; g.save(); g.translate(x + k * hgt * 0.55, y); g.rotate(a);
      g.fillStyle = lin(g, 0, -hh, 0, 0, [0, c[0], 1, c[1]]); g.beginPath(); g.moveTo(-ww, hh * 0.1); g.lineTo(-ww, -hh * 0.8); g.lineTo(0, -hh); g.lineTo(0, hh * 0.1); g.closePath(); g.fill();
      g.fillStyle = lin(g, 0, -hh, 0, 0, [0, c[2], 1, c[3]]); g.beginPath(); g.moveTo(ww, hh * 0.1); g.lineTo(ww, -hh * 0.8); g.lineTo(0, -hh); g.lineTo(0, hh * 0.1); g.closePath(); g.fill();
      g.strokeStyle = c[4]; g.lineWidth = Math.max(0.8, ww * 0.09); g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, hh * 0.1); g.lineTo(0, -hh); g.lineTo(-ww, -hh * 0.8); g.lineTo(-ww, hh * 0.1); g.stroke();
      g.restore();
    }
  }
  /* Partikel-Sprites */
  const dot = (r, col, core) => sp(r * 2, r * 2, (g, w) => { const c = w / 2; g.fillStyle = rad(g, c, c, c, core ? [0, core, 0.22, col, 0.5, A(col, 0.35), 1, A(col, 0)] : [0, col, 0.45, col, 1, A(col, 0)]); g.fillRect(0, 0, w, w); });
  const sparkle = (r, col) => sp(r * 2, r * 2, (g, w) => { const c = w / 2; g.fillStyle = rad(g, c, c, c * 0.7, [0, A(col, 0.9), 1, A(col, 0)]); g.fillRect(0, 0, w, w); g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = i % 2 ? c * 0.13 : c * 0.96; g.lineTo(c + Math.cos(a) * q, c + Math.sin(a) * q); } g.closePath(); g.fill(); });

  /* ================= Szenen =================
     sky(g, B)        statische Ebene (B = Maße: w, h, s, cx, in = Glas innen, side = freier Rand, hx/hy = Platz des Hauptmotivs, port, thumb)
     layers(B)        vorgerenderte Teile für die bewegte Ebene
     slow(g, t, L, B) langsame Bewegung, 10×/s in ein Zwischenbild
     fast(g, t, dt, L, B) je Bild (nur Retro-Gitter)
     parts            Partikelgruppen (feste Pools): kind fall | rise | hover | bat | shoot
     calm             Tönung der ruhigen Zone, cut = Anteil, um den bewegte Ebenen hinter dem Glas ausgeblendet werden */
  const S = {};

  /* ---------- Zuckerwatte (Gewöhnlich): Wolkenschichten, Bonbon-Hügel mit Zuckerguss, Lollis, Puderzucker ---------- */
  function lolli(g, x, y, r, hgt, c1, c2, rot) {
    const cy = y - hgt;
    g.fillStyle = lin(g, x - r * 0.09, 0, x + r * 0.09, 0, [0, '#fffaf2', 1, '#e6bfb0']); g.fillRect(x - r * 0.085, cy, r * 0.17, hgt);
    g.save(); g.beginPath(); g.arc(x, cy, r, 0, TAU); g.clip(); g.fillStyle = c1; g.fillRect(x - r, cy - r, 2 * r, 2 * r);
    g.fillStyle = c2;   // Spirale aus sechs geschwungenen Keilen
    for (let i = 0; i < 6; i++) { const a = rot + i * TAU / 6; g.beginPath(); g.moveTo(x, cy); for (let t = 0; t <= 1.001; t += 0.1) g.lineTo(x + Math.cos(a + t * 1.7) * t * r * 1.1, cy + Math.sin(a + t * 1.7) * t * r * 1.1); for (let t = 1; t >= -0.001; t -= 0.1) g.lineTo(x + Math.cos(a + TAU / 12 + t * 1.7) * t * r * 1.1, cy + Math.sin(a + TAU / 12 + t * 1.7) * t * r * 1.1); g.fill(); }
    g.fillStyle = rad(g, x - r * 0.35, cy - r * 0.4, r * 1.6, [0, 'rgba(255,255,255,.55)', 0.4, 'rgba(255,255,255,0)', 0.7, 'rgba(170,50,120,.08)', 1, 'rgba(170,50,120,.38)']); g.fillRect(x - r, cy - r, 2 * r, 2 * r);
    g.restore();
    g.strokeStyle = 'rgba(196,74,134,.55)'; g.lineWidth = r * 0.07; g.beginPath(); g.arc(x, cy, r, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = r * 0.09; g.lineCap = 'round'; g.beginPath(); g.arc(x, cy, r * 0.74, PI * 1.08, PI * 1.42); g.stroke();
  }
  function cane(g, x, y, hgt, th, dir) {
    const R = th * 1.7, path = () => { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - hgt); g.arc(x + dir * R, y - hgt, R, dir > 0 ? PI : 0, dir > 0 ? TAU : PI, dir < 0); };
    g.lineCap = 'round'; g.strokeStyle = 'rgba(196,74,134,.5)'; g.lineWidth = th * 1.18; path(); g.stroke();
    g.strokeStyle = '#fff6fa'; g.lineWidth = th; path(); g.stroke();
    g.lineCap = 'butt'; g.setLineDash([th * 0.55, th * 0.8]); g.strokeStyle = '#ff5f9e'; path(); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = th * 0.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - th * 0.24, y); g.lineTo(x - th * 0.24, y - hgt); g.stroke();
  }
  function gumdrop(g, x, y, rw, rh, c1, c2, r) {
    g.beginPath(); g.moveTo(x - rw, y); g.bezierCurveTo(x - rw, y - rh * 1.35, x + rw, y - rh * 1.35, x + rw, y); g.closePath(); g.fillStyle = lin(g, x - rw, y - rh, x + rw * 0.6, y, [0, c1, 1, c2]); g.fill();
    g.save(); g.clip(); blob(g, x - rw * 0.38, y - rh * 0.62, rw * 0.6, 'rgba(255,255,255,.7)'); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(x + (r() - 0.5) * rw * 1.9, y - r() * rh, rw * 0.022, 0, TAU); g.fill(); } g.restore();
  }
  /* Zuckerguss-Kante mit Tropfnasen entlang einer Kammlinie */
  function icing(g, R, B, col, th, seed) {
    const r = RN(seed), n = R.ys.length; g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.lineWidth = th; g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(i * R.st, R.ys[i] + th * 0.35); g.stroke();
    g.lineWidth = th * 0.8; g.beginPath(); for (let i = 2; i < n; i += 4 + ((r() * 7) | 0)) { const x = i * R.st, y = R.ys[i] + th * 0.4; g.moveTo(x, y); g.lineTo(x, y + th * (0.9 + r() * 1.9)); } g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = th * 0.22; g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(i * R.st, R.ys[i] + th * 0.08); g.stroke();
  }
  const CLOUD_Y = [0.2, 0.32, 0.08];   // Höhen der ziehenden Wolken (Zuckerwatte, Retro)
  const CANDY = [['#ff8fbf', '#e45f9c'], ['#8fe6c8', '#4cc0a0'], ['#ffe28a', '#f3b54a'], ['#c9a8ff', '#9874e6'], ['#8fd0ff', '#5aa2ea']];
  S.zucker = {
    body: ['#f09ecb', '#ffd9e6', '#fff0e0'], calm: 'rgba(206,104,162,.24)', cut: 0.55,
    sky(g, B) {
      const { w, h, s } = B, hz = h * 0.7;
      g.fillStyle = lin(g, 0, 0, 0, h, [0, '#d877ba', 0.3, '#ee9ac9', 0.56, '#ffc4d8', 0.7, '#ffe4d4', 1, '#fff0e0']); g.fillRect(0, 0, w, h);
      blob(g, B.cx - h * 0.45, h * 0.02, h * 0.75, 'rgba(255,240,205,.5)');   // warmes Licht von oben links
      bank(g, B, hz - 300 * s, 38 * s, 11, '#f2aedb', '#e68fc6', 'rgba(255,255,255,.28)', 130 * s);
      bank(g, B, hz - 180 * s, 54 * s, 12, '#ffc9e5', '#f3a0cf', 'rgba(255,255,255,.4)', 170 * s);
      bank(g, B, hz - 62 * s, 72 * s, 13, '#fff7fb', '#ffbedb', 'rgba(255,255,255,.65)', 160 * s);
      // Minz-Hügel mit weißem Guss, darauf Lollis und Zuckerstangen
      const r1 = ridge(B, hz + 30 * s, 84, 240, 5); range(g, B, r1, '#b9f1d9', '#86d9bb', { shade: 'rgba(60,160,140,.22)', dx: 20, dy: 15 }); icing(g, r1, B, '#ffffff', 9 * s, 3);
      sides(B, 125, 7, (x, dir, i, r) => {
        const c = CANDY[(r() * 5) | 0], c2 = CANDY[(r() * 5) | 0];
        if (r() < 0.75 || B.thumb) cane(g, x + dir * (46 + r() * 22) * s, r1.at(x + dir * 50 * s) + 22 * s, (74 + r() * 34) * s, 9.5 * s, dir);
        lolli(g, x, r1.at(x) + 20 * s, (30 + r() * 15) * s, (118 + r() * 80) * s, '#fff6fa', c[0] === c2[0] ? '#ff5f9e' : c[1], r() * TAU);
        if (r() < 0.6) lolli(g, x - dir * (40 + r() * 20) * s, r1.at(x - dir * 45 * s) + 20 * s, (20 + r() * 8) * s, (70 + r() * 40) * s, c2[0], '#ffffff', r() * TAU);
      });
      // Vanille-Hügel mit rosa Guss und Streuseln
      const r2 = ridge(B, hz + 104 * s, 74, 190, 6); range(g, B, r2, '#ffe6bd', '#ffc88e', { shade: 'rgba(228,132,84,.2)', dx: 20, dy: 15 }); icing(g, r2, B, '#ff9ccb', 11 * s, 4);
      const r = RN(8); g.lineCap = 'round'; g.lineWidth = 3 * s;
      for (let i = 0, n = Math.round(w / s / 7); i < n; i++) { const x = r() * w, y = r2.at(x) + (26 + r() * 90) * s, a = r() * PI; g.strokeStyle = CANDY[(r() * 5) | 0][i % 2]; g.beginPath(); g.moveTo(x - Math.cos(a) * 4 * s, y - Math.sin(a) * 4 * s); g.lineTo(x + Math.cos(a) * 4 * s, y + Math.sin(a) * 4 * s); g.stroke(); }
      // Vordergrund: Gummidrops am unteren Rand
      sides(B, 80, 9, (x, dir, i, q) => { const c = CANDY[(i + (dir > 0 ? 0 : 2)) % 5]; gumdrop(g, x, h + 8 * s, (34 + q() * 20) * s, (52 + q() * 34) * s, c[0], c[1], q); });
    },
    layers(B) { const s = B.s; return { cl: [puff(170 * s, 74 * s, 21, '#ffffff', '#ffd3e8', 'rgba(255,255,255,.7)'), puff(120 * s, 54 * s, 22, '#fff2f8', '#f8b9da', 'rgba(255,255,255,.6)'), puff(210 * s, 86 * s, 23, '#ffffff', '#ffcce4', 'rgba(255,255,255,.7)')] }; },
    slow(g, t, L, B) {
      const { w, h, s } = B;
      for (let i = 0; i < 3; i++) { const c = L.cl[i], span = w + c.width * 1.5; g.globalAlpha = 0.82; g.drawImage(c, ((t * (4 + i * 2.2) * s + i * span * 0.37 + span * 0.2) % span) - c.width, h * CLOUD_Y[i]); }
      g.globalAlpha = 1;
    },
    parts: [
      { n: 18, kind: 'fall', speed: 13, sway: 9, tw: 0.9, sprites: B => [dot(3.4 * B.s, '#ffffff'), dot(2.4 * B.s, '#fff4fa'), dot(4.6 * B.s, 'rgba(255,255,255,.7)')] },
      { n: 12, kind: 'fall', speed: 22, sway: 12, spin: 1.3, sprites: B => CANDY.slice(0, 4).map(c => sp(11 * B.s, 5 * B.s, (g, w, h) => { g.lineCap = 'round'; g.strokeStyle = c[1]; g.lineWidth = h * 0.8; g.beginPath(); g.moveTo(h * 0.5, h / 2); g.lineTo(w - h * 0.5, h / 2); g.stroke(); g.strokeStyle = c[0]; g.lineWidth = h * 0.42; g.beginPath(); g.moveTo(h * 0.5, h * 0.4); g.lineTo(w - h * 0.5, h * 0.4); g.stroke(); })) }
    ]
  };

  /* ---------- Retro-Arcade (Gewöhnlich): echte Pixelgrafik (grobes Raster, hart skaliert), Sonnenscheibe, Pixelberge, CRT-Gitter ---------- */
  S.retro = {
    pixel: 3, body: ['#090720', '#1a1050', '#04121c'], calm: 'rgba(5,4,26,.42)', cut: 0.7,
    sky(g, B) {
      const { w, h, s } = B, hz = Math.round(h * 0.66), r = RN(4), px = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(a)), Math.max(1, Math.round(b))); };
      // Himmel in Farbbändern, Übergänge gerastert (Dither)
      const bands = ['#070619', '#0b0a2c', '#141046', '#22145c', '#3b1970', '#5e1f7c', '#8c2b7c', '#c2476f'], cut = [0, 0.2, 0.38, 0.54, 0.68, 0.8, 0.9, 0.96, 1];
      for (let i = 0; i < bands.length; i++) {
        const y0 = Math.round(hz * cut[i]), y1 = Math.round(hz * cut[i + 1]); px(0, y0, w, y1 - y0, bands[i]);
        if (i) { g.fillStyle = bands[i]; for (let k = 1; k <= 3; k++) { const y = y0 - k, m = k === 1 ? 2 : k === 2 ? 4 : 8; for (let x = (y * 3 + k) % m; x < w; x += m) g.fillRect(x, y, 1, 1); } }
      }
      // Pixel-Sterne (Primärfarben), einige als Kreuz
      const sc = ['#ffffff', '#ffffff', '#9ff6ff', '#fff27a', '#ff6b6b', '#7dffa0'];
      for (let i = 0, n = Math.round(w * hz / 190); i < n; i++) { const x = (r() * w) | 0, y = (r() * hz * 0.72) | 0, c = sc[(r() * sc.length) | 0]; px(x, y, 1, 1, c); if (r() < 0.09) { px(x - 1, y, 3, 1, c); px(x, y - 1, 1, 3, c); px(x, y, 1, 1, '#ffffff'); } }
      // Sonnenscheibe in Bändern mit Schlitzen
      const R = Math.round((B.port ? 42 : B.thumb ? 70 : 62) * s), sx = Math.round(B.hx), sy = Math.round(B.port || B.thumb ? B.hy : hz - R * 0.5), sunC = ['#fff9a8', '#ffe45c', '#ffb83d', '#ff8436', '#ff4f6d', '#e0389a'];
      for (let dy = -R; dy <= R; dy++) {
        const t = (dy + R) / (2 * R + 1), hw = Math.round(Math.sqrt(R * R - dy * dy)), gap = dy > R * 0.1 && ((dy - Math.round(R * 0.1)) % Math.max(3, Math.round(R * 0.2))) < 1 + Math.floor((dy / R) * Math.max(1, R * 0.09));
        if (!gap && hw > 0) px(sx - hw, sy + dy, hw * 2, 1, sunC[Math.min(5, (t * 6) | 0)]);
      }
      // Pixelwolken
      const cloud = (x, y, cw) => { const rows = [0.45, 0.75, 1, 0.9, 0.6], cc = ['#9d8cf0', '#7a66d8', '#5b48bd', '#43329c', '#33267e']; rows.forEach((f, i) => px(x + cw * (1 - f) * (0.3 + 0.2 * (i % 2)), y + i * 2, cw * f, 2, cc[i])); };
      for (let i = 0, n = Math.max(3, Math.round(w / (150 * s))); i < n; i++) cloud(r() * w - 10 * s, hz * (0.12 + r() * 0.5), (50 + r() * 60) * s);
      // Pixelberge in zwei Ebenen (2 Pixel breite Stufen, linke Flanken hell)
      const mount = (seed, base, amp, wl, c, lit, edge) => { const n = noise(seed); let prev = -1; for (let x = 0; x < w; x += 2) { const u = (x - B.cx) / (wl * s) + 50, v = 1 - Math.abs(2 * n(u) - 1), dip = B.port || B.thumb ? 1 : 0.25 + 0.75 * Math.min(1, Math.abs(x - sx) / (R * 2.4)), hh = Math.round((v * v * 0.75 + n(u * 3.1) * 0.25) * amp * dip * s / 2) * 2 + 2, y = base - hh; px(x, y, 2, base - y + 2, c); px(x, y, 2, hh > prev ? Math.min(hh, 6) : 2, hh > prev ? lit : edge); prev = hh; } };
      mount(31, hz, B.port ? 130 : 84, 200, '#2b1b74', '#5a45c8', '#3a2892'); mount(32, hz + 2, 84, 120, '#150d44', '#3a2a96', '#231663');
      // Boden: dunkel, Horizont als leuchtende Linie; das Gitter läuft in der bewegten Ebene
      px(0, hz, w, h - hz, '#04101a'); for (let i = 0; i < 6; i++) px(0, hz + 2 + i * i, w, 1, A('#1e9c4a', 0.5 - i * 0.07)); px(0, hz, w, 1, '#9dffb8'); px(0, hz + 1, w, 1, '#1e9c4a');
      // Pixel-Tannen am Rand
      const pine = (x, y, k) => { for (let i = 0; i < 4 * k; i++) { const ww = 1 + 2 * (((i % k) + (i / k | 0)) | 0); px(x - ww / 2 + 0.5, y - 4 * k - 2 + i, ww, 1, i % k ? '#0d2a22' : '#1c5c3c'); } px(x, y - 2, 1, 3, '#0a0a1e'); };
      sides(B, 60, 6, (x, dir, i, q) => { pine(Math.round(x), hz + 3, 2 + ((q() * 2) | 0)); if (q() < 0.6) pine(Math.round(x + dir * 9), hz + 4, 2); });
      // Zeilenraster der Bildröhre
      g.fillStyle = 'rgba(0,0,0,.13)'; for (let y = 0; y < h; y += 2) g.fillRect(0, y, w, 1);
    },
    layers(B) {
      const u = Math.max(1, Math.round((B.thumb ? 2 : Math.max(3, Math.round(B.h / B.q / 220))) * B.q));   // Kantenlänge eines Bildpunkts in der bewegten Ebene
      const cloud = cw => sp(cw * u, 5 * u, g => { const rows = [0.45, 0.8, 1, 0.8, 0.5], cc = ['#b4a6ff', '#8d7be6', '#6a57cc', '#4c3aa8', '#3a2c88']; rows.forEach((f, i) => { g.fillStyle = cc[i]; g.fillRect(Math.round(cw * (1 - f) * 0.4) * u, i * u, Math.round(cw * f) * u, u); }); });
      const plus = c => sp(3 * u, 3 * u, g => { g.fillStyle = c; g.fillRect(u, 0, u, 3 * u); g.fillRect(0, u, 3 * u, u); g.fillStyle = '#ffffff'; g.fillRect(u, u, u, u); });
      const r = RN(17), tw = []; for (let i = 0; i < 12; i++) tw.push(r(), r() * 0.42, (r() * 4) | 0, r() * TAU);
      const ck = B.thumb ? 0.4 : 1; return { u, cl: [cloud(Math.round(22 * ck)), cloud(Math.round(14 * ck)), cloud(Math.round(30 * ck))], st: ['#ffffff', '#9ff6ff', '#fff27a', '#ff8a8a'].map(plus), tw };
    },
    slow(g, t, L, B) {
      const { w, h } = B, u = L.u;
      for (let i = 0; i < 3; i++) { const c = L.cl[i], span = w + c.width * 2; g.drawImage(c, Math.round((((t * (5 + i * 3) * B.s + i * span * 0.4 + span * 0.3) % span) - c.width) / u) * u, Math.round(h * CLOUD_Y[i] / u) * u); }
      for (let i = 0; i < L.tw.length; i += 4) if (Math.sin(t * 1.7 + L.tw[i + 3]) > 0.1) g.drawImage(L.st[L.tw[i + 2]], Math.round(L.tw[i] * w / u) * u, Math.round(L.tw[i + 1] * h / u) * u);   // Sterne blinken in Stufen
    },
    fast(g, t, dt, L, B) {   // Perspektiv-Gitter in Röhrengrün, läuft auf den Betrachter zu (nicht hinter dem Glas)
      const { w, h } = B, I = B.gl, hz = Math.round(h * 0.66) + 2 * B.q, cx = B.cx, n = Math.ceil(w / (h * 0.11) / 2) + 2;
      g.save(); if (I) { g.beginPath(); g.rect(0, 0, w, h); g.rect(I.x + I.w, I.y, -I.w, I.h); g.clip('evenodd'); }
      g.strokeStyle = '#39ff6a'; g.lineWidth = 1.5 * B.s; g.globalAlpha = 0.5; g.beginPath();
      for (let i = -n; i <= n; i++) { g.moveTo(cx + i * h * 0.012, hz); g.lineTo(cx + i * h * 0.11, h); } g.stroke();
      const off = (t * 0.55) % 1; for (let i = 0; i < 11; i++) { const z = (i + off) / 11, y = hz + (h - hz) * z * z; g.globalAlpha = 0.12 + 0.5 * z; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.restore(); g.globalAlpha = 1;
    },
    parts: null
  };

  /* ---------- Eiskristall (Gewöhnlich): Gletscher in drei Tiefen, Tannen, Eissee, Kristalle am Rand, dezentes Polarlicht, Schnee ---------- */
  const ICE = ['#ffffff', '#cfeaff', '#9fd0f4', '#5f9fd8', 'rgba(255,255,255,.9)'];
  function pine(g, x, y, hgt, col, snow) {
    g.fillStyle = col; g.fillRect(x - hgt * 0.03, y - hgt * 0.14, hgt * 0.06, hgt * 0.16);
    for (let i = 0; i < 4; i++) { const yy = y - hgt * (0.1 + i * 0.2), ww = hgt * (0.3 - i * 0.055), hh = hgt * 0.34; g.fillStyle = col; g.beginPath(); g.moveTo(x - ww, yy); g.lineTo(x, yy - hh); g.lineTo(x + ww, yy); g.closePath(); g.fill(); if (snow) { g.fillStyle = snow; g.beginPath(); g.moveTo(x - ww, yy); g.lineTo(x, yy - hh); g.lineTo(x + ww * 0.1, yy - hh * 0.72); g.lineTo(x - ww * 0.35, yy - hh * 0.3); g.lineTo(x - ww * 0.5, yy - hh * 0.06); g.closePath(); g.fill(); } }
  }
  S.eis = {
    body: ['#2f69ad', '#8fc6e8', '#dff4ff'], calm: 'rgba(38,84,150,.26)', cut: 0.6,
    sky(g, B) {
      const { w, h, s } = B, hz = h * 0.68;
      g.fillStyle = lin(g, 0, 0, 0, h, [0, '#1b3672', 0.24, '#2d65aa', 0.48, '#74b6e2', 0.68, '#dff4ff', 1, '#dff4ff']); g.fillRect(0, 0, w, h);
      stars(g, B, 46, 7, h * 0.3, ['#ffffff', '#cfe9ff'], true);
      blob(g, B.port ? B.cx - w * 0.2 : B.hx, hz - 20 * s, 300 * s, 'rgba(255,255,255,.55)');   // tiefes Sonnenlicht hinter den Bergen
      const r1 = ridge(B, hz + 4 * s, 170, 300, 21, 1); range(g, B, r1, '#a9cfea', '#d6edfa', { shade: 'rgba(76,128,196,.24)', base: hz + 20 * s });
      haze(g, B, hz - 120 * s, hz + 10 * s, 'rgba(226,244,255,.8)');
      const r2 = ridge(B, hz + 50 * s, 230, 230, 22, 1); range(g, B, r2, '#ffffff', '#8cbfe6', { shade: 'rgba(48,100,176,.42)', dx: 18, dy: 13, rim: 'rgba(255,255,255,.95)', base: hz + 110 * s });
      haze(g, B, hz - 30 * s, hz + 70 * s, 'rgba(232,247,255,.85)');
      // Tannen auf dem Mittelgrund, an den Rändern
      const r3 = ridge(B, hz + 86 * s, 46, 260, 25); range(g, B, r3, '#f7fcff', '#b9dcf2', { shade: 'rgba(80,140,205,.22)', dx: 16, dy: 12 });
      sides(B, 70, 26, (x, dir, i, r) => { for (let k = 0; k < 3; k++) { const px = x + (r() - 0.5) * 70 * s; pine(g, px, r3.at(px) + 8 * s, (46 + r() * 40) * s, '#3f7896', 'rgba(255,255,255,.92)'); } });
      // Eissee mit Spiegelglanz
      const ly = hz + 118 * s; g.fillStyle = lin(g, 0, ly, 0, h, [0, '#cdeaf8', 0.5, '#9dcdec', 1, '#6faedb']); g.fillRect(0, ly, w, h - ly);
      const q = RN(27); g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0, n = Math.round(w / s / 9); i < n; i++) { const y = ly + q() * q() * (h - ly), ww = (20 + q() * 90) * s; g.globalAlpha = 0.25 + q() * 0.5; g.fillRect(q() * w - ww / 2, y, ww, Math.max(1, 1.3 * s)); } g.globalAlpha = 1;
      // vorderer Gletscher und Kristalle am Rand, Schneewehe ganz vorn
      const r4 = ridge(B, h * 0.93, 60, 170, 23, 1); range(g, B, r4, '#f4fbff', '#74acd9', { shade: 'rgba(40,96,170,.45)', dx: 14, dy: 10, rim: '#ffffff' });
      sides(B, 150, 31, (x, dir, i, r) => crystals(g, x, h * (B.thumb ? 0.88 : 0.95 + r() * 0.03), (120 + r() * 70) * s, r, ICE, 6));
      const r5 = ridge(B, h * 0.975, 34, 200, 24); range(g, B, r5, '#ffffff', '#d2e8f6', { shade: 'rgba(110,160,215,.22)' });
    },
    layers(B) { return { au: aurora(B.w * 0.75, B.h * 0.17, 5, ['#7dffd0', '#7fd6ff', '#b9a6ff', '#8dffc4'], '#c9b8ff') }; },
    slow(g, t, L, B) { g.globalAlpha = 0.44 + 0.16 * Math.sin(t * 0.35); g.drawImage(L.au, -B.w * 0.25 + Math.sin(t * 0.06) * B.w * 0.1, B.h * 0.02, B.w * 1.5, B.h * 0.34); g.globalAlpha = 1; },
    parts: [{ n: 40, kind: 'fall', speed: 30, sway: 14, sprites: B => [dot(2.4 * B.s, '#ffffff'), dot(3.4 * B.s, '#ffffff'), dot(5 * B.s, 'rgba(255,255,255,.75)'), dot(1.8 * B.s, '#eaf6ff')] }]
  };

  /* ---------- Dschungel (Gewöhnlich): Blätterschichten in drei Tiefen, Stämme im Dunst, Lianen, Lichtstrahlen, Blüten, Glühwürmchen ---------- */
  function leaf(g, x, y, len, wid, ang, c1, c2, vein) {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.25, -wid, len * 0.75, -wid * 0.85, len, 0); g.bezierCurveTo(len * 0.75, wid * 0.85, len * 0.25, wid, 0, 0);
    g.fillStyle = lin(g, 0, -wid, 0, wid, [0, c1, 1, c2]); g.fill();
    if (vein) { g.strokeStyle = vein; g.lineCap = 'round'; g.lineWidth = wid * 0.07; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, -wid * 0.05, len * 0.97, 0); g.stroke(); g.lineWidth = wid * 0.035; g.beginPath(); for (let i = 1; i < 8; i++) { const t = i / 8, px = len * t, q = wid * 0.66 * Math.sin(PI * t); g.moveTo(px, 0); g.lineTo(px + len * 0.09, -q); g.moveTo(px, 0); g.lineTo(px + len * 0.09, q); } g.stroke(); }
    g.restore();
  }
  /* Palmwedel: gebogene Rippe mit Fiederblättern */
  function frond(g, x, y, len, ang, bend, c1, c2) {
    g.save(); g.translate(x, y); g.rotate(ang);
    for (let i = 1; i <= 22; i++) { const t = i / 22, px = len * t, py = bend * len * t * t, L = len * 0.34 * Math.pow(Math.sin(PI * (0.08 + t * 0.92)), 0.7), tan = Math.atan2(2 * bend * t, 1); for (const sd of [-1, 1]) { const a = tan + sd * (1.05 - t * 0.5); g.fillStyle = sd < 0 ? c1 : c2; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(a - sd * 0.25) * L * 0.55, py + Math.sin(a - sd * 0.25) * L * 0.55, px + Math.cos(a) * L, py + Math.sin(a) * L); g.quadraticCurveTo(px + Math.cos(a + sd * 0.3) * L * 0.5, py + Math.sin(a + sd * 0.3) * L * 0.5, px + len * 0.03, py); g.fill(); } }
    g.strokeStyle = c2; g.lineWidth = len * 0.014; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, 0, len, bend * len); g.stroke();
    g.restore();
  }
  function trunk(g, x, y0, y1, wd, lean, c1, c2) {
    const d = y1 - y0; g.beginPath(); g.moveTo(x - wd / 2, y1); g.bezierCurveTo(x - wd * 0.4 + lean * 0.3, y1 - d * 0.4, x + lean - wd * 0.35, y0 + d * 0.3, x + lean - wd * 0.3, y0); g.lineTo(x + lean + wd * 0.3, y0); g.bezierCurveTo(x + lean + wd * 0.35, y0 + d * 0.3, x + wd * 0.4 + lean * 0.3, y1 - d * 0.4, x + wd / 2, y1); g.closePath();
    g.fillStyle = lin(g, x - wd / 2, 0, x + wd / 2, 0, [0, c1, 1, c2]); g.fill();
  }
  function liana(g, x0, y0, x1, y1, sag, col, lf, r, s) {
    g.strokeStyle = col; g.lineWidth = 2.4 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1); g.stroke();
    for (let i = 1; i < 9; i++) { const t = i / 9, a = 1 - t, px = a * a * x0 + 2 * a * t * (x0 + x1) / 2 + t * t * x1, py = a * a * y0 + 2 * a * t * (Math.max(y0, y1) + sag) + t * t * y1; leaf(g, px, py, (10 + r() * 8) * s, 4.5 * s, PI / 2 + (r() - 0.5) * 1.4, lf, col); }
  }
  function flower(g, x, y, z, c1, c2) {
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - PI / 2; g.fillStyle = lin(g, x, y, x + Math.cos(a) * z, y + Math.sin(a) * z, [0, c2, 1, c1]); g.beginPath(); g.ellipse(x + Math.cos(a) * z * 0.5, y + Math.sin(a) * z * 0.5, z * 0.52, z * 0.44, a, 0, TAU); g.fill(); }
    g.fillStyle = '#ffe36e'; g.beginPath(); g.arc(x, y, z * 0.22, 0, TAU); g.fill(); g.fillStyle = 'rgba(200,90,20,.6)'; g.beginPath(); g.arc(x, y, z * 0.09, 0, TAU); g.fill();
  }
  const rayFan = (B, seed, col) => sp(B.w, B.h * 0.8, (g, w, h) => {   // Lichtbahnen schräg von oben links
    const r = RN(seed), s = B.s, n = Math.max(4, Math.round(w / (120 * s)));
    for (let i = 0; i < n; i++) { const x = w * (i + r() * 0.8) / n - h * 0.15, wd = (16 + r() * 34) * s, dx = h * 0.42; g.fillStyle = lin(g, 0, 0, 0, h, [0, A(col, 0.7 + r() * 0.3), 0.75, A(col, 0.12), 1, A(col, 0)]); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + wd, 0); g.lineTo(x + dx + wd * 2.6, h); g.lineTo(x + dx, h); g.closePath(); g.fill(); }
  });
  S.dschungel = {
    body: ['#184f2a', '#3d8f4a', '#0a2a14'], calm: 'rgba(8,36,20,.36)', cut: 0.65,
    sky(g, B) {
      const { w, h, s } = B, r = RN(12);
      g.fillStyle = lin(g, 0, 0, 0, h, [0, '#bfe58c', 0.2, '#7fc765', 0.5, '#2f8a47', 0.8, '#12512c', 1, '#0a3319']); g.fillRect(0, 0, w, h);
      blob(g, B.cx - h * 0.3, h * 0.08, h * 0.7, 'rgba(255,252,196,.6)');   // Sonne im Blätterdach
      // ferne Stämme im Dunst
      for (let i = 0, n = Math.round(w / (46 * s)); i < n; i++) { const x = (i + r()) / n * w; trunk(g, x, -10, h * 0.9, (9 + r() * 13) * s, (r() - 0.5) * 60 * s, 'rgba(126,190,112,.5)', 'rgba(84,160,92,.5)'); }
      bank(g, B, h * 0.62, 50 * s, 14, 'rgba(110,186,104,.75)', 'rgba(70,150,84,.6)', 'rgba(220,255,170,.25)', h * 0.3);
      // mittlere Stämme mit Lianen
      const xs = []; for (let i = 0, n = Math.max(3, Math.round(w / (120 * s))); i < n; i++) { const x = (i + 0.2 + r() * 0.6) / n * w; xs.push(x); trunk(g, x, -10, h * 0.94, (20 + r() * 20) * s, (r() - 0.5) * 80 * s, '#3f8a4a', '#1e5a30'); }
      for (let i = 0; i + 1 < xs.length; i++) liana(g, xs[i], h * (0.02 + r() * 0.2), xs[i + 1], h * (0.02 + r() * 0.25), (60 + r() * 110) * s, '#1f5f31', '#3c9247', r, s);
      g.drawImage(rayFan(B, 15, '#fffbc4'), 0, 0);   // Lichtbahnen (ruhender Anteil)
      haze(g, B, h * 0.55, h * 0.95, 'rgba(14,70,36,.55)');
      // Farnboden
      const r1 = ridge(B, h * 0.86, 60, 150, 16); range(g, B, r1, '#1d6a35', '#0d3d20', { shade: 'rgba(4,30,14,.35)' });
      for (let x = -20 * s; x < w + 20 * s; x += (26 + r() * 22) * s) { const y = r1.at(x) + 12 * s; for (let k = 0; k < 3; k++) frond(g, x, y, (50 + r() * 40) * s, -PI / 2 + (k - 1) * 0.75 + (r() - 0.5) * 0.3, (k - 1) * 0.3, '#2f8c42', '#1f6a33'); }
      // große Blätter vom Bildrand (Bananenblätter, Palmwedel), weiter innen Farnbüsche; dazwischen Blüten
      sides(B, 150, 18, (x, dir, i, q) => {
        const base = dir > 0 ? 0 : PI, y = h * (0.42 + q() * 0.2), ex = dir > 0 ? -26 * s : w + 26 * s;
        if (i === 0) {
          leaf(g, ex, y + 90 * s, (190 + q() * 60) * s, (40 + q() * 12) * s, base - dir * (0.95 + q() * 0.25), '#59b85a', '#2c8a44', 'rgba(210,255,170,.4)');
          leaf(g, ex, y + 130 * s, (170 + q() * 60) * s, (36 + q() * 12) * s, base - dir * (0.3 + q() * 0.25), '#4aa952', '#237a3c', 'rgba(210,255,170,.35)');
          frond(g, ex, y - 60 * s, (170 + q() * 60) * s, base - dir * (0.5 + q() * 0.3), dir * 0.45, '#3f9e4c', '#2a7f3d');
        } else for (let k = 0; k < 4; k++) frond(g, x, h * 0.93, (130 + q() * 70) * s, -PI / 2 + (k - 1.5) * 0.55 + (q() - 0.5) * 0.2, (k - 1.5) * 0.3, '#3f9e4c', '#2a7f3d');
        const fx = i === 0 ? ex + dir * (44 + q() * 30) * s : x; flower(g, fx, y + (40 + q() * 60) * s, (11 + q() * 5) * s, ['#ff5d6c', '#ff9a3d', '#ff6fb5'][(q() * 3) | 0], '#ffe9a8');
        if (q() < 0.6) flower(g, fx + dir * (30 + q() * 40) * s, y + (150 + q() * 60) * s, (9 + q() * 4) * s, ['#ff5d6c', '#ffb03d', '#ff6fb5'][(q() * 3) | 0], '#fff0c0');
      });
      // Vordergrund: dunkle Blattsilhouetten in den Ecken (oben und unten), mit Lichtkante
      for (const dir of [1, -1]) {
        const q = RN(19 + dir), base = dir > 0 ? 0 : PI, ex = dir > 0 ? -26 * s : w + 26 * s;
        for (let k = 0; k < 3; k++) leaf(g, ex, h * (1.0 + k * 0.01), (150 + q() * 80) * s, (30 + q() * 14) * s, base - dir * (0.5 + k * 0.42 + q() * 0.15), '#0e4222', '#062615', 'rgba(120,200,110,.22)');
        for (let k = 0; k < 2; k++) leaf(g, ex, -8 * s, (130 + q() * 70) * s, (28 + q() * 12) * s, base + dir * (0.35 + k * 0.5 + q() * 0.15), '#0f4a25', '#072b17', 'rgba(140,220,120,.22)');
      }
    },
    layers(B) { return { ray: rayFan(B, 33, '#f4ffb0') }; },
    slow(g, t, L, B) { g.globalAlpha = 0.4 + 0.35 * Math.sin(t * 0.25); g.drawImage(L.ray, Math.sin(t * 0.06) * 18 * B.s, 0); g.globalAlpha = 1; },   // Lichtbahnen wandern und atmen
    parts: [{ n: 20, kind: 'hover', speed: 9, tw: 1.3, sprites: B => [dot(8 * B.s, '#e8ff5a', '#ffffff'), dot(6 * B.s, '#c8ff6a', '#ffffff'), dot(10 * B.s, 'rgba(240,255,120,.8)', '#fffff0')] }]
  };

  /* ---------- Tiefsee (Selten): Lichtbahnen von oben, Riff in drei Tiefen, Korallen mit Leuchtpunkten, Tang, Quallen, Blasen, Plankton ---------- */
  const jelly = (z, c1, c2) => sp(z * 1.5, z * 2.4, (g, w, h) => {
    const cx = w / 2, r = z * 0.5, cy = r * 1.3;
    blob(g, cx, cy, w * 0.5, A(c1, 0.3));
    g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const x0 = cx + (i - 3) * r * 0.27, L = h * (0.4 + 0.14 * Math.sin(i * 2.3)); g.strokeStyle = A(c1, i % 2 ? 0.6 : 0.38); g.lineWidth = z * (i % 2 ? 0.035 : 0.022); g.beginPath(); g.moveTo(x0, cy); g.bezierCurveTo(x0 + r * 0.28, cy + L * 0.35, x0 - r * 0.28, cy + L * 0.7, x0 + r * 0.12 * Math.sin(i), cy + L); g.stroke(); }
    for (let i = 0; i < 3; i++) { const x0 = cx + (i - 1) * r * 0.32; g.strokeStyle = A(c2, 0.5); g.lineWidth = z * 0.09; g.beginPath(); g.moveTo(x0, cy); g.bezierCurveTo(x0 - r * 0.3, cy + r * 0.6, x0 + r * 0.3, cy + r, x0, cy + r * 1.5); g.stroke(); }
    g.beginPath(); g.moveTo(cx - r, cy); g.bezierCurveTo(cx - r, cy - r * 1.4, cx + r, cy - r * 1.4, cx + r, cy); for (let i = 0; i < 6; i++) { const xa = cx + r - (i + 1) * r / 3; g.quadraticCurveTo(xa + r / 6, cy + r * 0.17, xa, cy); } g.closePath();
    g.fillStyle = rad(g, cx - r * 0.25, cy - r * 0.65, r * 1.35, [0, 'rgba(255,255,255,.9)', 0.3, A(c1, 0.8), 1, A(c2, 0.4)]); g.fill(); g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = z * 0.022; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.28)'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(cx + i * r * 0.2, cy - r * 0.95); g.quadraticCurveTo(cx + i * r * 0.56, cy - r * 0.4, cx + i * r * 0.5, cy); g.stroke(); }
  });
  function coralB(g, x, y, hgt, col, r, glow) { g.strokeStyle = col; g.lineCap = 'round'; const t = []; twig(g, x, y, -PI / 2, hgt * 0.36, hgt * 0.11, 3, r, t, 0.6); if (glow) for (let i = 2; i < t.length; i += 4) blob(g, t[i], t[i + 1], hgt * 0.06, glow); }
  function coralFan(g, x, y, q, col, r) {
    g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = Math.max(0.8, q * 0.028);
    for (let i = 0; i < 13; i++) { const a = -PI / 2 + (i - 6) * 0.14 + (r() - 0.5) * 0.05, L = q * (0.72 + 0.28 * Math.cos((i - 6) * 0.24)); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + (r() - 0.5) * q * 0.12, y + Math.sin(a) * L * 0.5, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
    for (let k = 1; k < 5; k++) { g.beginPath(); g.arc(x, y, q * k / 5.2, -PI / 2 - 0.86, -PI / 2 + 0.86); g.stroke(); }
    g.lineWidth = q * 0.08; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + q * 0.2); g.stroke();
  }
  function kelp(g, x, y, hgt, wd, c1, c2, ph) {
    const n = 16, f = (t, sd) => x + Math.sin(t * 6.5 + ph) * wd * 2 * t + sd * wd * (1 - t * 0.85); g.beginPath();
    for (let i = 0; i <= n; i++) { const t = i / n; i ? g.lineTo(f(t, -1), y - hgt * t) : g.moveTo(f(t, -1), y); } for (let i = n; i >= 0; i--) { const t = i / n; g.lineTo(f(t, 1), y - hgt * t); }
    g.closePath(); g.fillStyle = lin(g, 0, y - hgt, 0, y, [0, c2, 1, c1]); g.fill();
  }
  /* Röhrenschwämme: bauchige Röhren mit dunkler Öffnung und leuchtendem Rand */
  function tubes(g, x, y, z, c1, c2, r) {
    for (let i = 0; i < 3; i++) {
      const hh = z * (0.5 + r() * 0.7), ww = z * (0.12 + r() * 0.05); g.save(); g.translate(x + (i - 1) * z * 0.32 + (r() - 0.5) * z * 0.1, y + z * 0.12); g.rotate((i - 1) * 0.2 + (r() - 0.5) * 0.1);
      g.fillStyle = lin(g, -ww, 0, ww * 1.2, 0, [0, c1, 0.35, c1, 1, c2]); g.beginPath(); g.moveTo(-ww * 0.55, 0); g.bezierCurveTo(-ww * 1.35, -hh * 0.35, -ww * 0.7, -hh * 0.8, -ww, -hh); g.lineTo(ww, -hh); g.bezierCurveTo(ww * 0.7, -hh * 0.8, ww * 1.35, -hh * 0.35, ww * 0.55, 0); g.closePath(); g.fill();
      g.fillStyle = lin(g, 0, -hh, 0, 0, [0, 'rgba(4,18,48,0)', 1, 'rgba(4,18,48,.6)']); g.fill();   // zum Grund hin im Blau versinken
      g.fillStyle = 'rgba(2,8,26,.8)'; g.beginPath(); g.ellipse(0, -hh, ww, ww * 0.38, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(150,255,240,.75)'; g.lineWidth = Math.max(0.8, z * 0.028); g.stroke();
      g.fillStyle = 'rgba(190,230,255,.3)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(-ww * 0.45 + r() * ww * 0.5, -hh * (0.15 + r() * 0.7), ww * 0.09, 0, TAU); g.fill(); }
      g.restore();
    }
  }
  S.tiefsee = {
    body: ['#0a4577', '#062447', '#030f24'], calm: 'rgba(3,18,44,.36)', cut: 0.6,
    sky(g, B) {
      const { w, h, s } = B, r = RN(40);
      g.fillStyle = lin(g, 0, 0, 0, h, [0, '#2fb0cf', 0.16, '#167fae', 0.45, '#0a4a7e', 0.78, '#06274c', 1, '#030f24']); g.fillRect(0, 0, w, h);
      blob(g, B.cx - h * 0.2, -h * 0.05, h * 0.6, 'rgba(190,250,255,.5)');   // Oberfläche
      g.drawImage(rayFan(B, 44, '#bff6ff'), 0, 0);
      // fernes Riff im Blau
      const r1 = ridge(B, h * 0.74, 120, 210, 41); range(g, B, r1, '#11598a', '#0b3f6c', { shade: 'rgba(4,30,66,.25)' });
      for (let i = 0, n = Math.round(w / (60 * s)); i < n; i++) { const x = r() * w; coralB(g, x, r1.at(x) + 6 * s, (40 + r() * 40) * s, '#0f4f80', r); }
      // ferner Fischschwarm
      const fx = B.thumb ? w * 0.3 : B.port ? w * 0.22 : B.side * 0.5, fy = h * (B.port ? 0.215 : 0.6); g.fillStyle = 'rgba(8,44,84,.75)';
      for (let i = 0; i < 16; i++) { const x = fx + (r() - 0.5) * 120 * s, y = fy + (r() - 0.5) * 36 * s, z = (5 + r() * 4) * s; g.beginPath(); g.ellipse(x, y, z, z * 0.42, 0, 0, TAU); g.moveTo(x - z * 0.8, y); g.lineTo(x - z * 1.7, y - z * 0.5); g.lineTo(x - z * 1.7, y + z * 0.5); g.closePath(); g.fill(); }
      haze(g, B, h * 0.5, h * 0.86, 'rgba(8,62,108,.5)');
      // mittleres Riff: Fächer, Äste, Röhren, Tang – farbig, aber von der Tiefe gedämpft, mit Leuchtpunkten
      const r2 = ridge(B, h * 0.84, 90, 160, 42); range(g, B, r2, '#0a3a66', '#05203f', { shade: 'rgba(2,14,36,.4)', rim: 'rgba(90,220,240,.35)' });
      sides(B, 120, 43, (x, dir, i, q) => {
        kelp(g, x - dir * 26 * s, h, (300 + q() * 160) * s, 10 * s, '#0b4a52', '#1f8a80', q() * 6); kelp(g, x + dir * 4 * s, h, (220 + q() * 120) * s, 8 * s, '#083a4a', '#17776f', q() * 6);
        coralFan(g, x + dir * 30 * s, r2.at(x + dir * 30 * s) + 6 * s, (54 + q() * 26) * s, ['#b5487e', '#c9642f', '#8a56c8'][(q() * 3) | 0], q);
        coralB(g, x - dir * 8 * s, r2.at(x - dir * 8 * s) + 8 * s, (70 + q() * 40) * s, ['#d05a8c', '#d9763f', '#9a68dc'][(q() * 3) | 0], q, 'rgba(120,255,240,.9)');
        tubes(g, x + dir * 64 * s, r2.at(x + dir * 64 * s) + 10 * s, (46 + q() * 20) * s, '#7a62cc', '#2c2068', q);
      });
      // Vordergrund: dunkle Felsen mit Anemonen und Biolumineszenz
      const r3 = ridge(B, h * 0.955, 60, 110, 45); range(g, B, r3, '#04183a', '#020a1c', { rim: 'rgba(80,230,255,.5)', rimW: 1.6 });
      for (let i = 0, n = Math.round(w / (16 * s)); i < n; i++) { const x = r() * w, y = r3.at(x) + r() * r() * 50 * s; blob(g, x, y, (2.5 + r() * 4) * s, r() < 0.7 ? 'rgba(90,255,235,.95)' : 'rgba(255,120,230,.95)'); }
      sides(B, 110, 46, (x, dir, i, q) => { const y = r3.at(x) + 4 * s, z = (20 + q() * 10) * s; g.lineCap = 'round'; for (let k = 0; k < 9; k++) { const a = -PI / 2 + (k - 4) * 0.2, ex = x + Math.cos(a) * z, ey = y + Math.sin(a) * z; g.strokeStyle = '#c84a8a'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * z * 0.5 + 3 * s, y + Math.sin(a) * z * 0.5, ex, ey); g.stroke(); blob(g, ex, ey, 5 * s, 'rgba(255,170,230,.95)'); } });
    },
    layers(B) { const s = B.s; return { ray: rayFan(B, 47, '#c8f8ff'), j: [jelly(58 * s, '#ff9ae6', '#b06cff'), jelly(42 * s, '#8fe8ff', '#5a8cff'), jelly(34 * s, '#ffc1f0', '#c080ff')] }; },
    slow(g, t, L, B) {
      const { w, h, s } = B;
      g.globalAlpha = 0.28 + 0.26 * Math.sin(t * 0.3); g.drawImage(L.ray, Math.sin(t * 0.07) * 24 * s, 0); g.globalAlpha = 1;
      for (let i = 0; i < 3; i++) {   // Quallen steigen langsam am Rand auf und pumpen (Höhe stauchen)
        const j = L.j[i], k = (t * (0.011 + i * 0.003) + i * 0.37) % 1, x = (i === 1 ? w - B.side * 0.5 : B.side * (i ? 0.75 : 0.4)) + Math.sin(t * 0.25 + i * 2) * 22 * s - j.width / 2, y = h * (0.92 - k * 1.05), p = 1 + 0.07 * Math.sin(t * 1.6 + i * 2);
        g.globalAlpha = 0.85 * Math.min(1, k * 8, (1 - k) * 8); g.drawImage(j, x, y, j.width / p, j.height * p);
      }
      g.globalAlpha = 1;
    },
    parts: [
      { n: 18, kind: 'rise', speed: 34, sway: 10, sprites: B => [3, 4.5, 6.5].map(z => sp(z * 2 * B.s + 2, z * 2 * B.s + 2, (g, w) => { const c = w / 2, q = c - 1; g.fillStyle = rad(g, c, c, q, [0, 'rgba(200,250,255,0)', 0.7, 'rgba(200,250,255,.08)', 1, 'rgba(200,250,255,.3)']); g.beginPath(); g.arc(c, c, q, 0, TAU); g.fill(); g.strokeStyle = 'rgba(210,250,255,.8)'; g.lineWidth = Math.max(0.8, q * 0.16); g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(c - q * 0.35, c - q * 0.35, q * 0.22, 0, TAU); g.fill(); })) },
      { n: 12, kind: 'hover', speed: 6, tw: 0.9, sprites: B => [dot(5 * B.s, '#5affea', '#ffffff'), dot(4 * B.s, '#7ad0ff', '#ffffff'), dot(4.5 * B.s, '#ff9af0', '#ffffff')] }
    ]
  };

  /* ---------- Sakura-Garten (Selten): Papierton, Tuscheberge im Nebel, rote Sonne, fernes Torii, Kirschzweige, Blütenblätter ---------- */
  function torii(g, x, y, z, red, dark) {
    g.fillStyle = red; g.beginPath(); g.moveTo(x - z * 0.4, y); g.lineTo(x - z * 0.34, y - z); g.lineTo(x - z * 0.26, y - z); g.lineTo(x - z * 0.28, y); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x + z * 0.4, y); g.lineTo(x + z * 0.34, y - z); g.lineTo(x + z * 0.26, y - z); g.lineTo(x + z * 0.28, y); g.closePath(); g.fill();
    g.fillRect(x - z * 0.5, y - z * 0.78, z, z * 0.075); g.fillRect(x - z * 0.03, y - z * 0.98, z * 0.06, z * 0.22);
    g.beginPath(); g.moveTo(x - z * 0.66, y - z * 1.1); g.quadraticCurveTo(x, y - z * 0.98, x + z * 0.66, y - z * 1.1); g.lineTo(x + z * 0.6, y - z * 0.96); g.quadraticCurveTo(x, y - z * 0.88, x - z * 0.6, y - z * 0.96); g.closePath(); g.fill();
    g.fillStyle = dark; g.beginPath(); g.moveTo(x - z * 0.7, y - z * 1.16); g.quadraticCurveTo(x, y - z * 1.02, x + z * 0.7, y - z * 1.16); g.lineTo(x + z * 0.66, y - z * 1.09); g.quadraticCurveTo(x, y - z * 0.97, x - z * 0.66, y - z * 1.09); g.closePath(); g.fill();
    g.fillRect(x - z * 0.43, y - z * 0.06, z * 0.18, z * 0.06); g.fillRect(x + z * 0.25, y - z * 0.06, z * 0.18, z * 0.06);
  }
  function blossom(g, x, y, z, rot, c1, c2) {
    for (let i = 0; i < 5; i++) { const a = rot + i * TAU / 5; g.fillStyle = lin(g, x, y, x + Math.cos(a) * z, y + Math.sin(a) * z, [0, c2, 0.45, c1, 1, '#ffffff']); g.beginPath(); g.ellipse(x + Math.cos(a) * z * 0.52, y + Math.sin(a) * z * 0.52, z * 0.5, z * 0.36, a, 0, TAU); g.fill(); }
    g.fillStyle = '#c2456b'; for (let i = 0; i < 5; i++) { const a = rot + i * TAU / 5 + 0.6; g.beginPath(); g.arc(x + Math.cos(a) * z * 0.22, y + Math.sin(a) * z * 0.22, z * 0.07, 0, TAU); g.fill(); }
    g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(x, y, z * 0.1, 0, TAU); g.fill();
  }
  /* Kirschzweig: dunkler Tuscheast, entlang der dünnen Triebe Blüten und Knospen */
  function cherry(g, x, y, ang, len, th, r, s, depth) {
    const t = []; g.strokeStyle = '#3a2430'; g.lineCap = 'round'; twig(g, x, y, ang, len, th, depth || 4, r, t, 0.5);
    g.strokeStyle = 'rgba(120,80,90,.5)'; g.lineWidth = th * 0.16;
    for (let i = 8; i < t.length; i += 2) { const n = 1 + ((r() * 2.4) | 0); for (let k = 0; k < n; k++) { const bx = t[i] + (r() - 0.5) * 22 * s, by = t[i + 1] + (r() - 0.5) * 22 * s, z = (6.5 + r() * 4.5) * s; if (r() < 0.2) { g.fillStyle = '#e8648f'; g.beginPath(); g.arc(bx, by, z * 0.35, 0, TAU); g.fill(); } else blossom(g, bx, by, z, r() * TAU, r() < 0.5 ? '#ffc2d6' : '#ffd9e6', '#ff8fb4'); } }
  }
  const petalSp = (z, c1, c2) => sp(z * 2, z * 1.4, (g, w, h) => { g.fillStyle = lin(g, 0, 0, w, h, [0, c1, 1, c2]); g.beginPath(); g.moveTo(w * 0.04, h * 0.5); g.bezierCurveTo(w * 0.2, -h * 0.1, w * 0.8, -h * 0.05, w * 0.94, h * 0.36); g.lineTo(w * 0.86, h * 0.5); g.lineTo(w * 0.94, h * 0.64); g.bezierCurveTo(w * 0.8, h * 1.05, w * 0.2, h * 1.1, w * 0.04, h * 0.5); g.fill(); });
  const mist = (wd, ht, seed, col) => sp(wd, ht, (g, w, h) => { const r = RN(seed); for (let i = 0; i < 16; i++) { const q = h * (0.28 + r() * 0.22), x = w * (0.08 + 0.84 * (i + r()) / 16); g.save(); g.translate(x, h * (0.4 + r() * 0.2)); g.scale(2.6, 1); blob(g, 0, 0, q, col); g.restore(); } });   // Nebelbank, an den Enden auslaufend
  S.sakura = {
    body: ['#f1dfcc', '#f8ecdc', '#efd7c8'], calm: 'rgba(170,110,128,.2)', cut: 0.6,
    sky(g, B) {
      const { w, h, s } = B, hz = h * 0.68, r = RN(50);
      g.fillStyle = lin(g, 0, 0, 0, h, [0, '#efdcc6', 0.45, '#f7ebda', 0.7, '#f6e4d6', 1, '#ecd2c4']); g.fillRect(0, 0, w, h);
      // Papier: Fasern und Wolken im Ton
      g.lineWidth = Math.max(0.6, 0.7 * s); for (let i = 0, n = Math.round(w * h / s / s / 2600); i < n; i++) { const x = r() * w, y = r() * h, a = r() * PI, L = (6 + r() * 22) * s; g.strokeStyle = r() < 0.5 ? 'rgba(150,118,90,.09)' : 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
      blob(g, B.cx + h * 0.25, h * 0.2, h * 0.5, 'rgba(255,168,180,.26)'); blob(g, B.cx - h * 0.3, h * 0.5, h * 0.45, 'rgba(255,255,255,.3)');
      // rote Sonne
      const sr = (B.port ? 36 : 54) * s; blob(g, B.hx, B.hy, sr * 2.6, 'rgba(240,110,100,.2)'); g.fillStyle = rad(g, B.hx - sr * 0.25, B.hy - sr * 0.25, sr * 1.35, [0, 'rgba(242,138,114,.82)', 0.75, 'rgba(226,88,76,.82)', 1, 'rgba(217,78,72,.82)']); g.beginPath(); g.arc(B.hx, B.hy, sr, 0, TAU); g.fill();
      // Tuscheberge: oben dunkel, nach unten im Nebel verlaufend (drei Tiefen)
      const ink = (R, c, dep) => { ridgePath(g, R, B); g.fillStyle = lin(g, 0, R.top, 0, R.top + dep, [0, c, 0.35, A(c, 0.62), 1, A(c, 0)]); g.fill(); g.strokeStyle = A(c, 0.5); g.lineWidth = 1.2 * s; g.beginPath(); for (let i = 0; i < R.ys.length; i++) g.lineTo(i * R.st, R.ys[i]); g.stroke(); };
      ink(ridge(B, hz - 30 * s, 210, 260, 51, 1), 'rgba(120,128,156,.42)', 230 * s);
      ink(ridge(B, hz + 6 * s, 170, 200, 52, 1), 'rgba(86,90,122,.62)', 210 * s);
      const tx = B.thumb ? w * 0.26 : B.port ? B.cx - w * 0.2 : B.side * 0.56, r3 = ridge(B, hz + 54 * s, 110, 170, 53, 1);
      torii(g, tx, r3.at(tx) + 14 * s, (B.port ? 46 : 62) * s, '#c8442f', '#3a2430'); g.fillStyle = 'rgba(246,232,218,.28)'; g.fillRect(tx - 60 * s, r3.at(tx) - 70 * s, 120 * s, 90 * s);
      ink(r3, 'rgba(52,50,78,.8)', 190 * s);
      // Wasser im Dunst mit Sonnenspiegelung
      const ly = hz + 96 * s; g.fillStyle = lin(g, 0, ly - 40 * s, 0, h, [0, 'rgba(246,232,220,0)', 0.25, 'rgba(244,226,216,.95)', 1, '#e6c7bf']); g.fillRect(0, ly - 40 * s, w, h - ly + 40 * s);
      for (let i = 0; i < 9; i++) { const y = ly + (8 + i * i * 2.2) * s, ww = sr * (1.5 - i * 0.1); g.fillStyle = A('#e2584c', 0.32 - i * 0.03); g.fillRect(B.hx - ww, y, ww * 2, Math.max(1, 2 * s)); }
      g.strokeStyle = 'rgba(120,96,110,.16)'; g.lineWidth = Math.max(0.6, s); for (let i = 0, n = Math.round(w / s / 14); i < n; i++) { const y = ly + r() * (h - ly), x = r() * w, L = (20 + r() * 60) * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y); g.stroke(); }
      // Tusche-Gras am unteren Rand
      g.strokeStyle = 'rgba(44,36,56,.82)'; g.lineCap = 'round';
      sides(B, 46, 54, (x, dir, i, q) => { for (let k = 0; k < 9; k++) { const bx = x + (q() - 0.5) * 50 * s, L = (30 + q() * 60) * s, a = -PI / 2 + (q() - 0.5) * 0.9; g.lineWidth = (1.4 + q() * 1.6) * s; g.beginPath(); g.moveTo(bx, h + 2); g.quadraticCurveTo(bx + Math.cos(a) * L * 0.5, h - L * 0.6, bx + Math.cos(a) * L + (q() - 0.5) * 20 * s, h - L); g.stroke(); } });
      // Kirschzweige vom Rand
      if (B.thumb) { cherry(g, -6 * s, h * 0.2, 0.25, 70 * s, 9 * s, RN(55), s); }
      else if (B.port) { cherry(g, -14 * s, h * 0.1, 0.3, 70 * s, 9 * s, RN(55), s); cherry(g, w + 10 * s, h * 0.56, PI + 0.7, 60 * s, 7 * s, RN(56), s, 3); }
      else { cherry(g, B.in ? B.in.x - B.in.w * 0.36 : w * 0.2, -12 * s, 0.9, 104 * s, 11 * s, RN(55), s); cherry(g, -12 * s, h * 0.5, 0.5, 110 * s, 11 * s, RN(57), s); cherry(g, w + 12 * s, h * 0.6, PI + 0.5, 110 * s, 11 * s, RN(56), s); }
    },
    layers(B) { const s = B.s; return { m: [mist(520 * s, 90 * s, 58, 'rgba(250,240,232,.5)'), mist(400 * s, 70 * s, 59, 'rgba(255,228,232,.45)')] }; },
    slow(g, t, L, B) {
      const { w, h, s } = B;
      for (let i = 0; i < 2; i++) { const m = L.m[i], span = w + m.width; for (let k = 0; k < 2; k++) g.drawImage(m, ((t * (7 - i * 3) * s + (k + i * 0.5) * span * 0.5) % span) - m.width, h * (0.56 + i * 0.07) + k * 26 * s); }
    },
    parts: [{ n: 30, kind: 'fall', speed: 26, sway: 22, spin: 1.1, flip: true, sprites: B => [petalSp(6 * B.s, '#ffd9e6', '#ffa9c6'), petalSp(5 * B.s, '#ffffff', '#ffc2d6'), petalSp(7 * B.s, '#ffc2d6', '#ff8fb4')] }]
  };

  /* ---------- Geisterstunde (Selten): Mond mit Hof, Wolkenfetzen, Spukhaus, Hügel mit Zaun und Grabsteinen, Kürbisse, Nebel, Irrlichter, Fledermäuse ---------- */
  function pumpkin(g, x, y, r) {
    blob(g, x, y - r * 0.5, r * 3.4, 'rgba(255,140,30,.3)');
    for (const k of [-0.62, 0.62, -0.32, 0.32, 0]) { g.beginPath(); g.ellipse(x + k * r, y - r * 0.62, r * (0.5 - Math.abs(k) * 0.12), r * 0.7, 0, 0, TAU); g.fillStyle = lin(g, x - r, y - r * 1.3, x + r, y, [0, '#ffb347', 0.5, '#f57c14', 1, '#a8400a']); g.fill(); g.strokeStyle = 'rgba(120,40,5,.45)'; g.lineWidth = r * 0.05; g.stroke(); }
    g.strokeStyle = '#3d5a1e'; g.lineWidth = r * 0.16; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - r * 1.28); g.quadraticCurveTo(x + r * 0.05, y - r * 1.5, x + r * 0.26, y - r * 1.56); g.stroke();
    g.fillStyle = '#ffe680'; for (const ex of [x - r * 0.36, x + r * 0.36]) { g.beginPath(); g.moveTo(ex - r * 0.2, y - r * 0.66); g.lineTo(ex, y - r * 0.98); g.lineTo(ex + r * 0.2, y - r * 0.66); g.closePath(); g.fill(); }
    g.beginPath(); [[-0.56, -0.46], [-0.34, -0.3], [-0.18, -0.42], [0, -0.27], [0.18, -0.42], [0.34, -0.3], [0.56, -0.46], [0.3, -0.13], [0, -0.07], [-0.3, -0.13]].forEach(([a, b]) => g.lineTo(x + a * r, y + b * r)); g.closePath(); g.fill();
  }
  function house(g, x, y, u, col, win) {
    const R = (a, b, c, d) => g.fillRect(x + a * u, y - b * u, c * u, d * u), T = (a, b, c, d) => { g.beginPath(); g.moveTo(x + a * u, y - b * u); g.lineTo(x + (a + c / 2) * u, y - (b + d) * u); g.lineTo(x + (a + c) * u, y - b * u); g.closePath(); g.fill(); };
    g.fillStyle = col; R(-30, 46, 60, 50); T(-37, 46, 74, 30); R(18, 80, 22, 84); T(12, 80, 34, 36); R(-22, 88, 8, 22); R(-48, 26, 20, 30); T(-52, 26, 28, 15); R(28.4, 128, 1.2, 14);
    for (const [a, b, c, d] of [[-19, 35, 9, 13], [3, 35, 9, 13], [25, 64, 8, 14], [-42, 17, 7, 9], [-8, 16, 12, 16]]) { blob(g, x + (a + c / 2) * u, y - (b - d / 2) * u, 16 * u, A(win, 0.35)); g.fillStyle = win; R(a, b, c, d); g.fillStyle = col; R(a + c / 2 - 0.5, b, 1, d); R(a, b - d / 2 + 0.5, c, 1); }
  }
  function fence(g, x0, x1, R, s, col, r) {
    g.fillStyle = col; g.strokeStyle = col;
    for (let x = x0; x < x1; x += 13 * s) { const hh = (22 + r() * 8) * s; g.save(); g.translate(x, R.at(x) + 4 * s); g.rotate((r() - 0.5) * 0.24); g.beginPath(); g.moveTo(-2.4 * s, 0); g.lineTo(-2.4 * s, -hh); g.lineTo(0, -hh - 5 * s); g.lineTo(2.4 * s, -hh); g.lineTo(2.4 * s, 0); g.closePath(); g.fill(); g.restore(); }
    g.lineWidth = 2.4 * s; for (const k of [9, 17]) { g.beginPath(); for (let x = x0; x <= x1; x += 13 * s) g.lineTo(x, R.at(x) - k * s); g.stroke(); }
  }
  const batSp = (z, f) => sp(z * 2.6, z * 1.6, (g, w, h) => {
    const cx = w / 2, cy = h * 0.55, up = (f - 1) * z * 0.36; g.fillStyle = '#0b0518';
    for (const d of [-1, 1]) { g.save(); g.translate(cx, cy); g.scale(d, 1); g.beginPath(); g.moveTo(0, -z * 0.18); g.lineTo(z * 0.1, -z * 0.36); g.lineTo(z * 0.15, -z * 0.12); g.quadraticCurveTo(z * 0.6, -z * 0.34 - up, z * 1.2, -up * 1.2); g.quadraticCurveTo(z * 0.95, z * 0.02 - up * 0.6, z * 0.8, z * 0.22 - up * 0.6); g.quadraticCurveTo(z * 0.62, -up * 0.3, z * 0.46, z * 0.22 - up * 0.3); g.quadraticCurveTo(z * 0.3, z * 0.04, z * 0.12, z * 0.26); g.lineTo(0, z * 0.36); g.closePath(); g.fill(); g.restore(); }
  });
  S.geister = {
    body: ['#1a0d3a', '#3a1c66', '#0e0820'], calm: 'rgba(12,6,34,.36)', cut: 0.65,
    sky(g, B) {
      const { w, h, s } = B, hz = h * 0.7, r = RN(60);
      g.fillStyle = lin(g, 0, 0, 0, h, [0, '#0d0622', 0.35, '#25124e', 0.58, '#4f2874', 0.7, '#7c4284', 1, '#1a0d33']); g.fillRect(0, 0, w, h);
      stars(g, B, 40, 61, h * 0.5, ['#ffffff', '#e6d6ff'], true);
      // Mond mit Hof und Kratern
      const mr = (B.port ? 34 : 56) * s, mx = B.hx, my = B.hy;
      blob(g, mx, my, mr * 5.5, 'rgba(255,236,190,.2)'); blob(g, mx, my, mr * 2.2, 'rgba(255,240,205,.4)');
      g.fillStyle = rad(g, mx - mr * 0.3, my - mr * 0.3, mr * 1.5, [0, '#fffbe8', 0.6, '#f6e3b0', 1, '#d9bd86']); g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
      g.fillStyle = 'rgba(160,126,80,.2)'; for (const [a, b, c] of [[-0.3, -0.2, 0.22], [0.3, 0.1, 0.16], [-0.05, 0.45, 0.13], [0.4, -0.42, 0.1], [-0.52, 0.28, 0.09]]) { g.beginPath(); g.arc(mx + a * mr, my + b * mr, c * mr, 0, TAU); g.fill(); }
      // Wolkenfetzen (vom Mond gesäumt)
      for (let i = 0, n = Math.max(4, Math.round(w / (110 * s))); i < n; i++) { const x = i < 2 ? mx + (i ? 0.9 : -1.1) * mr : r() * w, y = i < 2 ? my + (i ? 0.45 : -0.2) * mr : h * (0.06 + r() * 0.42), ww = (70 + r() * 90) * s; g.save(); g.translate(x, y); g.scale(1, 0.24); blob(g, 0, -10 * s, ww * 1.05, 'rgba(190,150,230,.22)'); blob(g, 0, 0, ww, 'rgba(26,12,54,.92)'); g.restore(); }
      // ferner Hügel mit Spukhaus
      const r1 = ridge(B, hz + 4 * s, 110, 300, 62), hx0 = B.thumb ? w * 0.3 : B.port ? B.cx - w * 0.17 : B.side * 0.55; range(g, B, r1, '#2b1650', '#231043');
      house(g, hx0, r1.at(hx0) + 4 * s, (B.port ? 0.8 : 1.15) * s, '#1c0d3a', '#ffcf5a');
      haze(g, B, hz - 80 * s, hz + 40 * s, 'rgba(124,70,150,.4)');
      // mittlerer Hügel: Zaun, Grabsteine, kahle Bäume
      const r2 = ridge(B, hz + 70 * s, 80, 220, 63); range(g, B, r2, '#190b33', '#120726', { rim: 'rgba(150,110,210,.3)' });
      fence(g, -10 * s, w + 10 * s, r2, s, '#0d0520', r);
      g.fillStyle = '#0d0520'; for (let i = 0, n = Math.round(w / (90 * s)); i < n; i++) { const x = (i + r()) / n * w, y = r2.at(x) + 16 * s, z = (11 + r() * 7) * s; g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.3); if (r() < 0.6) { g.beginPath(); rr(g, -z * 0.5, -z * 1.5, z, z * 1.6, z * 0.5); g.fill(); } else { g.fillRect(-z * 0.14, -z * 1.7, z * 0.28, z * 1.8); g.fillRect(-z * 0.5, -z * 1.3, z, z * 0.26); } g.restore(); }
      sides(B, 170, 64, (x, dir, i, q) => { g.strokeStyle = '#0b0518'; g.lineCap = 'round'; const y = r2.at(x) + 30 * s, z = (150 + q() * 60) * s; twig(g, x, y + z * 0.3, -PI / 2 + dir * 0.14, z * 0.5, z * 0.075, 5, q, null, 0.7); });
      // Vordergrund: dunkles Gras, leuchtende Kürbisse
      const r3 = ridge(B, h * 0.955, 44, 150, 65); range(g, B, r3, '#0e0622', '#07030f');
      g.strokeStyle = '#0b0518'; g.lineWidth = 1.6 * s; g.beginPath(); for (let x = 0; x < w; x += 5 * s) { const y = r3.at(x) + 2 * s; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8 * s, y - (5 + r() * 11) * s); } g.stroke();
      sides(B, 100, 66, (x, dir, i, q) => { pumpkin(g, x, r3.at(x) + 12 * s, (17 + q() * 9) * s); if (q() < 0.5) pumpkin(g, x + dir * (34 + q() * 16) * s, r3.at(x + dir * 40 * s) + 14 * s, (11 + q() * 5) * s); });
    },
    layers(B) { const s = B.s; return { fog: [mist(560 * s, 120 * s, 67, 'rgba(206,186,255,.2)'), mist(440 * s, 100 * s, 68, 'rgba(180,160,240,.18)')], wisp: [dot(22 * s, '#7dffd0', '#ffffff'), dot(18 * s, '#8fe8ff', '#ffffff')], cloud: sp(260 * s, 70 * s, (g, w, h) => { g.translate(w / 2, h / 2); g.scale(1, 0.26); blob(g, 0, 0, w * 0.48, 'rgba(24,12,52,.9)'); }) }; },
    slow(g, t, L, B) {
      const { w, h, s } = B;
      { const c = L.cloud, span = w + c.width * 2; g.drawImage(c, ((t * 5 * s + span * 0.6) % span) - c.width, B.hy - c.height * 0.2); }   // Wolke zieht am Mond vorbei
      for (let i = 0; i < 2; i++) { const m = L.fog[i], span = w + m.width, dir = i ? -1 : 1; for (let k = 0; k < 2; k++) { const u = ((t * (9 - i * 3) * s + (k + i * 0.5) * span * 0.5) % span); g.drawImage(m, (dir > 0 ? u : span - u) - m.width, h * (0.66 + i * 0.1) + k * 30 * s); } }
      for (let i = 0; i < 4; i++) { const d = L.wisp[i % 2], x = (i % 2 ? w - B.side * (0.3 + 0.3 * (i > 1)) : B.side * (0.3 + 0.3 * (i > 1))) + Math.sin(t * 0.5 + i * 1.7) * 16 * s, y = h * (0.72 + 0.09 * (i > 1)) + Math.sin(t * 0.8 + i * 2.3) * 12 * s; g.globalAlpha = 0.45 + 0.4 * Math.sin(t * 1.1 + i * 2); g.drawImage(d, x - d.width / 2, y - d.height / 2); }
      g.globalAlpha = 1;
    },
    parts: [{ n: 8, kind: 'bat', speed: 42, size: [0.7, 1.25], sprites: B => [0, 1, 2].map(f => batSp(13 * B.s, f)) }]
  };

  /* ---------- Neon-Nacht (Episch): Skyline in drei Tiefen, leuchtende Fenster und Reklame-Formen, nasser Boden mit Spiegelung, Scheinwerfer, Regen ---------- */
  function neonSign(g, x, y, z, kind, col) {
    const path = () => {
      g.beginPath();
      if (kind === 0) g.arc(x, y, z * 0.5, 0, TAU);
      else if (kind === 1) { g.moveTo(x, y - z * 0.55); g.lineTo(x + z * 0.5, y + z * 0.4); g.lineTo(x - z * 0.5, y + z * 0.4); g.closePath(); }
      else if (kind === 2) { rr(g, x - z * 0.3, y - z * 0.8, z * 0.6, z * 1.6, z * 0.2); for (let i = -1; i <= 1; i++) { g.moveTo(x - z * 0.13, y + i * z * 0.4); g.lineTo(x + z * 0.13, y + i * z * 0.4); } }
      else if (kind === 3) { for (let i = -1; i <= 1; i++) { g.moveTo(x + i * z * 0.32 - z * 0.14, y - z * 0.35); g.lineTo(x + i * z * 0.32 + z * 0.14, y); g.lineTo(x + i * z * 0.32 - z * 0.14, y + z * 0.35); } }
      else if (kind === 4) { g.moveTo(x, y - z * 0.6); g.lineTo(x + z * 0.42, y); g.lineTo(x, y + z * 0.6); g.lineTo(x - z * 0.42, y); g.closePath(); g.moveTo(x + z * 0.14, y); g.arc(x, y, z * 0.14, 0, TAU); }
      else for (let i = 0; i <= 6; i++) g.lineTo(x - z * 0.6 + i * z * 0.2, y + (i % 2 ? -1 : 1) * z * 0.22);
    };
    g.save(); g.lineCap = g.lineJoin = 'round'; g.shadowColor = col; g.shadowBlur = z * 0.7; g.strokeStyle = col; g.lineWidth = z * 0.1; path(); g.stroke(); g.stroke(); g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.88)'; g.lineWidth = z * 0.036; path(); g.stroke(); g.restore();
  }
  function skyline(g, B, base, seed, o) {
    const r = RN(seed), s = B.s; let x = B.cx % (40 * s) - 60 * s;
    while (x < B.w) {
      const bw = (o.w0 + r() * o.w1) * s, bh = (o.h0 + r() * r() * o.h1) * s, y = base - bh; g.fillStyle = lin(g, 0, y, 0, base, [0, o.top, 1, o.bot]); g.fillRect(x, y, bw + 1, bh);
      const t = r(); if (t < 0.3) g.fillRect(x + bw * 0.3, y - 8 * s, bw * 0.4, 8 * s); else if (t < 0.5) { g.fillRect(x + bw * 0.48, y - 28 * s, 1.6 * s, 28 * s); if (o.lamp) o.lamp.push(x + bw * 0.48 + 0.8 * s, y - 28 * s); } else if (t < 0.64) { g.fillRect(x + bw * 0.15, y - 10 * s, bw * 0.7, 10 * s); g.fillRect(x + bw * 0.32, y - 19 * s, bw * 0.36, 9 * s); }
      if (o.win) {   // Fenster: Raster, waagrechte Leuchtbänder oder senkrechte Lichtstreifen; manche Dachkante leuchtet
        const ws = o.ws * s, gp = ws * 2.3, c0 = o.win[(r() * o.win.length) | 0], lit = o.lit * (0.5 + r()), style = (r() * 3) | 0; g.fillStyle = c0;
        if (style === 0) { for (let wy = y + gp; wy < base - gp; wy += gp) for (let wx = x + gp * 0.7; wx < x + bw - ws; wx += gp) if (r() < lit) { g.fillStyle = r() < 0.8 ? c0 : o.win[(r() * o.win.length) | 0]; g.globalAlpha = 0.3 + r() * 0.7; g.fillRect(wx, wy, ws, ws * 1.3); } }
        else if (style === 1) { for (let wy = y + ws * 2; wy < base - ws * 2; wy += ws * 2.8) if (r() < lit * 1.7) { g.globalAlpha = 0.22 + r() * 0.5; const a = x + ws + r() * bw * 0.3, b = x + bw - ws - r() * bw * 0.3; g.fillRect(a, wy, Math.max(ws, b - a), ws * 0.9); } }
        else { for (let wx = x + ws * 1.5; wx < x + bw - ws * 1.5; wx += ws * 3.2) if (r() < lit * 1.5) { g.globalAlpha = 0.18 + r() * 0.4; const a = y + ws * 2 + r() * bh * 0.4; g.fillRect(wx, a, ws * 0.9, (base - a) * (0.3 + r() * 0.7)); } }
        if (r() < 0.4) { g.globalAlpha = 0.85; g.fillStyle = c0; g.fillRect(x, y, bw, Math.max(1, 1.4 * s)); g.globalAlpha = 1; blob(g, x + bw / 2, y, bw * 0.7, A(c0, 0.22)); }
        g.globalAlpha = 1;
      }
      x += bw + (r() < 0.3 ? (2 + r() * 8) * s : 0);
    }
  }
  /* Türme am Rand mit Reklame: gleiche Plätze für die statische Ebene (gedimmt) und das Flackern (hell) */
  function neonPlan(B) {
    const out = [], s = B.s;
    sides(B, 135, 71, (x, dir, i, r) => { const bw = (86 + r() * 40) * s, top = B.h * (0.1 + r() * 0.24); out.push({ x, dir, bw, top, sx: x + dir * bw * 0.12, sy: top + (70 + r() * 70) * s, z: (30 + r() * 12) * s, kind: r() < 0.45 ? 2 : (r() * 6) | 0, col: r() < 0.5 ? '#ff3bd4' : '#2ee6ff', sy2: top + (190 + r() * 60) * s, kind2: (r() * 6) | 0, seed: (r() * 1000) | 0 }); });
    return out;
  }
  S.neon = {
    body: ['#0a0418', '#1a0638', '#05010c'], calm: 'rgba(5,2,18,.4)', cut: 0.7,
    sky(g, B) {
      const { w, h, s } = B, hz = h * 0.7, r = RN(70), WIN = ['#ff5bd8', '#35e2ff', '#ffd27a', '#b07bff'];
      g.fillStyle = lin(g, 0, 0, 0, hz, [0, '#03020c', 0.4, '#0d0628', 0.75, '#2a0b4e', 1, '#7a1a86']); g.fillRect(0, 0, w, hz + 1);
      stars(g, B, 26, 72, h * 0.35, ['#ffffff', '#ffc9f4'], true);
      blob(g, B.cx - h * 0.4, hz, h * 0.5, 'rgba(40,200,255,.25)'); blob(g, B.cx + h * 0.35, hz, h * 0.55, 'rgba(255,50,200,.3)');
      // ferne Skyline im Dunst, mittlere mit Fenstern und Antennen
      skyline(g, B, hz, 73, { w0: 16, w1: 30, h0: 70, h1: 250, top: '#3a1668', bot: '#5a1a7c', win: ['#ff9ae6', '#9aeaff'], ws: 1.9, lit: 0.2 });
      haze(g, B, hz - 150 * s, hz, 'rgba(150,40,160,.42)');
      const lamp = []; skyline(g, B, hz, 74, { w0: 26, w1: 44, h0: 50, h1: 210, top: '#150a36', bot: '#1f0c44', win: WIN, ws: 3.1, lit: 0.42, lamp });
      g.fillStyle = '#ff4a5e'; for (let i = 0; i < lamp.length; i += 2) { blob(g, lamp[i], lamp[i + 1], 7 * s, 'rgba(255,60,80,.8)'); }
      // Reklame-Formen auf den Dächern der mittleren Reihe
      for (let i = 0, n = Math.max(2, Math.round(w / (170 * s))); i < n; i++) { const x = (i + 0.2 + r() * 0.6) / n * w; if (B.in && !B.port && x > B.in.x && x < B.in.x + B.in.w) continue; neonSign(g, x, hz - (70 + r() * 90) * s, (16 + r() * 10) * s, (r() * 6) | 0, r() < 0.5 ? '#ff3bd4' : '#2ee6ff'); }
      // Türme am Rand: groß, dunkel, mit Fensterbändern und Reklame (gedimmt – das helle Bild flackert in der bewegten Ebene)
      for (const T of neonPlan(B)) {
        const q = RN(T.seed), x0 = T.x - T.bw / 2; g.fillStyle = lin(g, x0, 0, x0 + T.bw, 0, T.dir > 0 ? [0, '#06031a', 1, '#120a30'] : [0, '#120a30', 1, '#06031a']); g.fillRect(x0, T.top, T.bw, hz - T.top + 2);
        g.fillRect(x0 + T.bw * 0.2, T.top - 14 * s, T.bw * 0.6, 14 * s); g.fillRect(T.x - 1.2 * s, T.top - 50 * s, 2.4 * s, 38 * s); blob(g, T.x, T.top - 50 * s, 8 * s, 'rgba(255,60,80,.85)');
        const c = WIN[(q() * 4) | 0]; for (let wy = T.top + 12 * s; wy < hz - 10 * s; wy += 11 * s) { if (q() < 0.25) continue; g.globalAlpha = 0.14 + q() * 0.3; g.fillStyle = q() < 0.8 ? c : WIN[(q() * 4) | 0]; for (let wx = x0 + 7 * s; wx < x0 + T.bw - 9 * s; wx += 9 * s) if (q() < 0.72) g.fillRect(wx, wy, 5 * s, 6 * s); } g.globalAlpha = 1;
        g.fillStyle = T.dir > 0 ? 'rgba(46,230,255,.35)' : 'rgba(255,59,212,.35)'; g.fillRect(T.dir > 0 ? x0 + T.bw - 1.5 * s : x0, T.top, 1.5 * s, hz - T.top);   // Lichtkante zur Straße
        g.globalAlpha = 0.6; neonSign(g, T.sx, T.sy, T.z, T.kind, T.col); neonSign(g, T.sx, T.sy2, T.z * 0.8, T.kind2, T.col === '#ff3bd4' ? '#2ee6ff' : '#ff3bd4'); g.globalAlpha = 1;
      }
      // nasser Boden: gespiegelte Stadt, zerlaufen und abgedunkelt, mit Lichtfahnen
      const rh = Math.ceil(Math.min(hz, (h - hz) / 0.9)), top = sp(w, rh, q => q.drawImage(g.canvas, 0, hz - rh, w, rh, 0, 0, w, rh));
      g.fillStyle = '#05020f'; g.fillRect(0, hz, w, h - hz); g.save(); g.translate(0, hz); g.scale(1, -0.9); g.globalAlpha = 0.6; g.drawImage(soften(top, 3), 0, -rh); g.restore();
      g.fillStyle = lin(g, 0, hz, 0, h, [0, 'rgba(5,2,15,.1)', 0.6, 'rgba(5,2,15,.6)', 1, 'rgba(5,2,15,.9)']); g.fillRect(0, hz, w, h - hz);
      for (let i = 0, n = Math.round(w / s / 5); i < n; i++) { const y = hz + r() * (h - hz), ww = (14 + r() * 70) * s; g.fillStyle = r() < 0.5 ? 'rgba(5,2,15,.5)' : A(r() < 0.5 ? '#ff5bd8' : '#35e2ff', 0.1 + r() * 0.16); g.fillRect(r() * w - ww / 2, y, ww, Math.max(1, 1.2 * s)); }
      g.fillStyle = lin(g, 0, hz - 2 * s, 0, hz + 5 * s, [0, 'rgba(255,120,230,0)', 0.4, 'rgba(255,150,235,.42)', 1, 'rgba(255,120,230,0)']); g.fillRect(0, hz - 2 * s, w, 7 * s);
    },
    layers(B) {
      const s = B.s, sg = neonPlan(B).map(T => { const z = T.z, c = sp(z * 3.2, z * 3.6, g => neonSign(g, z * 1.6, z * 1.8, z, T.kind, T.col)); return { c, x: T.sx - z * 1.6, y: T.sy - z * 1.8, ph: T.seed }; });
      const beam = sp(90 * s, B.h * 0.62, (g, w, h) => { g.fillStyle = lin(g, 0, h, 0, 0, [0, 'rgba(190,150,255,.34)', 1, 'rgba(190,150,255,0)']); g.beginPath(); g.moveTo(w * 0.47, h); g.lineTo(0, 0); g.lineTo(w, 0); g.lineTo(w * 0.53, h); g.closePath(); g.fill(); });
      return { sg, beam, fly: dot(4 * s, '#ffd27a', '#ffffff') };
    },
    slow(g, t, L, B) {
      const { w, h, s } = B, hz = h * 0.7;
      for (let i = 0; i < 2; i++) { const x = i ? w - B.side * 0.55 : B.side * 0.55, a = Math.sin(t * 0.21 + i * 2.6) * 0.5 + (i ? -0.25 : 0.25); g.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x, hz - 40 * s); g.globalAlpha = 0.6; g.drawImage(L.beam, -L.beam.width / 2, -L.beam.height); }   // Scheinwerfer
      g.setTransform(1, 0, 0, 1, 0, 0);
      for (let i = 0; i < L.sg.length; i++) { const q = L.sg[i], f = Math.sin(t * 2.1 + q.ph) + Math.sin(t * 7.3 + q.ph * 1.7) * 0.6; g.globalAlpha = f < -1.25 ? 0.05 : 0.55 + 0.35 * Math.sin(t * 0.9 + q.ph); g.drawImage(q.c, q.x, q.y); }   // Reklame glimmt und setzt kurz aus
      { const span = w + 80 * s, u = (t * 16 * s) % (span * 1.6); g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6); g.drawImage(L.fly, u - 40 * s, h * 0.13 + u * 0.03); }   // Fluglicht
      g.globalAlpha = 1;
    },
    parts: [{ n: 36, kind: 'fall', speed: 520, wind: -95, sprites: B => [0.5, 0.32].map(a => sp(7 * B.s, 26 * B.s, (g, w, h) => { g.strokeStyle = lin(g, 0, 0, 0, h, [0, 'rgba(190,225,255,0)', 1, 'rgba(190,225,255,' + a + ')']); g.lineWidth = Math.max(1, 1.2 * B.s); g.lineCap = 'round'; g.beginPath(); g.moveTo(w - 1, 1); g.lineTo(1.4, h - 1); g.stroke(); })) }]
  };

  /* ---------- Vulkanglut (Episch): Kegel mit glühendem Krater, Lavaströme, Aschewolken von unten beleuchtet, Lavasee, Basalt, Funkenflug ---------- */
  function vulkanPlan(B) {
    const { w, h, s } = B, hz = h * 0.7, vx = B.thumb ? w * 0.56 : B.cx, vy = h * (B.thumb ? 0.3 : 0.37), wt = 34 * s, wb = Math.max(B.port ? w * 0.72 : 0, 330 * s), d = hz + 30 * s - vy;
    const st = (sx, ex, k, seed) => { const r = RN(seed), p = []; for (let i = 0; i <= 12; i++) { const t = i / 12; p.push(vx + sx * wt + (ex * wb - sx * wt) * Math.pow(t, k) + Math.sin(t * 9 + seed) * 7 * s * t + (r() - 0.5) * 5 * s, vy + wt * 0.2 + d * t); } return p; };
    return { hz, vx, vy, wt, wb, streams: [st(-0.7, -0.74, 1.7, 3), st(0.75, 0.8, 1.6, 5), st(-0.1, -0.2, 1.2, 7)] };
  }
  function lavaLine(g, p, s, w0, cols, n) {
    g.lineCap = g.lineJoin = 'round';
    for (let k = 0; k < cols.length; k += 2) { g.strokeStyle = cols[k]; for (let i = 0; i + 3 < Math.min(p.length, (n || 99) * 2); i += 2) { g.lineWidth = (w0 + i * 0.22) * s * cols[k + 1]; g.beginPath(); g.moveTo(p[i], p[i + 1]); g.lineTo(p[i + 2], p[i + 3]); g.stroke(); } }
  }
  const LAVA = ['rgba(255,60,0,.3)', 3.4, '#ff5a12', 1.3, '#ffb23a', 0.7, '#fff0a8', 0.26];
  S.vulkan = {
    body: ['#2a0a06', '#5a160a', '#120403'], calm: 'rgba(14,4,3,.44)', cut: 0.7,
    sky(g, B) {
      const { w, h, s } = B, P = vulkanPlan(B), { hz, vx, vy, wt, wb } = P, r = RN(80);
      g.fillStyle = lin(g, 0, 0, 0, h, [0, '#0a0404', 0.3, '#1d0907', 0.55, '#4a130a', 0.7, '#8c2c0c', 1, '#1a0604']); g.fillRect(0, 0, w, h);
      blob(g, vx, vy, 330 * s, 'rgba(255,96,10,.5)'); blob(g, vx, vy - 20 * s, 130 * s, 'rgba(255,190,80,.55)');   // Kraterschein
      // Rauchsäule und Aschewolken, von unten rot beleuchtet
      for (let i = 0; i < 9; i++) { const t = i / 8, x = vx + (t * t * 150 + Math.sin(i * 1.7) * 14) * s, y = vy - (20 + t * 250) * s, q = (30 + t * 70) * s; blob(g, x, y + q * 0.3, q * 1.15, A('#ff5a12', 0.26 * (1 - t))); blob(g, x, y, q, 'rgba(22,9,8,.92)'); }
      for (let j = 0; j < 3; j++) { const q = RN(81 + j); for (let x = B.cx % (50 * s) - 90 * s; x < w + 90 * s; x += (34 + q() * 40) * s) { const z = (46 + q() * 50) * s * (1 - j * 0.18), y = h * (0.19 - j * 0.075) - z * 0.5 + (q() - 0.5) * 30 * s, k = Math.max(0, 1 - Math.abs(x - vx) / (h * 0.6)); g.fillStyle = rad(g, x + (vx - x) * 0.12, y + z * 0.95, z * 1.5, [0, mixc('#5a1c0e', '#c84a14', k * (1 - j * 0.3)), 0.45, mixc('#2a0e0a', '#5a1c0e', k), 1, j ? '#0c0505' : '#170807']); g.beginPath(); g.arc(x, y, z, 0, TAU); g.fill(); } }
      g.fillStyle = lin(g, 0, 0, 0, h * 0.2, [0, 'rgba(8,3,3,.85)', 1, 'rgba(8,3,3,0)']); g.fillRect(0, 0, w, h * 0.2);
      // ferne Nebenkegel (nur wo Platz ist)
      if (!B.port) sides(B, 330, 83, (x, dir, i, q) => { const ty = hz - (150 + q() * 80) * s, t2 = 16 * s, b2 = 200 * s; blob(g, x, ty, 90 * s, 'rgba(255,96,10,.3)'); g.fillStyle = lin(g, 0, ty, 0, hz, [0, '#3a120c', 1, '#5a1a0c']); g.beginPath(); g.moveTo(x - b2, hz + 10 * s); g.quadraticCurveTo(x - t2 * 3, ty + 40 * s, x - t2, ty); g.lineTo(x + t2, ty); g.quadraticCurveTo(x + t2 * 3, ty + 40 * s, x + b2, hz + 10 * s); g.closePath(); g.fill(); });
      // Hauptkegel
      const d = hz + 30 * s - vy; g.beginPath(); g.moveTo(vx - wb, hz + 30 * s); g.bezierCurveTo(vx - wb * 0.45, hz + 30 * s - d * 0.3, vx - wt * 2.4, vy + d * 0.26, vx - wt, vy); g.quadraticCurveTo(vx - wt * 0.3, vy + wt * 0.42, vx + wt * 0.3, vy + wt * 0.16); g.lineTo(vx + wt, vy - wt * 0.1); g.bezierCurveTo(vx + wt * 2.4, vy + d * 0.26, vx + wb * 0.45, hz + 30 * s - d * 0.3, vx + wb, hz + 30 * s); g.closePath();
      g.fillStyle = lin(g, 0, vy, 0, hz + 30 * s, [0, '#3d130c', 0.3, '#220b08', 1, '#140605']); g.fill();
      g.save(); g.clip(); g.fillStyle = lin(g, vx - wb, 0, vx + wb, 0, [0, 'rgba(0,0,0,.4)', 0.42, 'rgba(0,0,0,0)', 0.5, 'rgba(255,130,50,.07)', 0.6, 'rgba(0,0,0,.1)', 1, 'rgba(0,0,0,.5)']); g.fillRect(vx - wb, vy - wt, wb * 2, d + wt * 2); blob(g, vx, vy, 150 * s, 'rgba(255,110,20,.55)'); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2 * s; for (let i = 0; i < 26; i++) { const a = PI * (0.12 + 0.76 * r()), L = d * (0.4 + r() * 0.6); g.beginPath(); g.moveTo(vx + Math.cos(a) * wt, vy + 6 * s); g.lineTo(vx + Math.cos(a) * (wt + L * 0.9), vy + Math.sin(a) * L); g.stroke(); } g.restore();
      for (const p of P.streams) lavaLine(g, p, s, 1.7, LAVA, p === P.streams[2] ? 6 : 99);
      blob(g, vx, vy + 2 * s, wt * 1.5, 'rgba(255,240,170,.9)');
      haze(g, B, hz - 70 * s, hz + 34 * s, 'rgba(150,40,10,.45)');
      // Lavasee mit dunklen Schollen
      const ly = hz + 34 * s; g.fillStyle = lin(g, 0, ly, 0, h, [0, '#ffb23a', 0.12, '#ff6a14', 0.55, '#c22a08', 1, '#5a1004']); g.fillRect(0, ly, w, h - ly);
      for (let i = 0, n = Math.round(w / s / 5); i < n; i++) { const t = r(), y = ly + (0.03 + t * t) * (h - ly), ww = (10 + t * 60 + r() * 30) * s, x = r() * w; g.fillStyle = r() < 0.75 ? 'rgba(30,8,5,.78)' : 'rgba(255,230,150,.5)'; g.beginPath(); g.ellipse(x, y, ww, ww * (0.1 + t * 0.12), 0, 0, TAU); g.fill(); }
      // Felsgrat davor und Basaltsäulen am Rand, von der Glut gesäumt
      const r2 = ridge(B, hz + 62 * s, 54, 120, 84, 1); range(g, B, r2, '#1c0806', '#0c0403', { rim: 'rgba(255,130,40,.65)', rimW: 1.5 });
      const ly2 = h * 0.9; g.fillStyle = lin(g, 0, ly2 - 26 * s, 0, h, [0, 'rgba(255,120,20,0)', 0.3, '#ff7a1a', 0.5, '#ffb23a', 1, '#d23a08']); g.fillRect(0, ly2 - 26 * s, w, h - ly2 + 26 * s);
      for (let i = 0, n = Math.round(w / s / 9); i < n; i++) { const y = ly2 + r() * (h - ly2), ww = (16 + r() * 60) * s; g.fillStyle = r() < 0.7 ? 'rgba(30,8,5,.8)' : 'rgba(255,240,170,.55)'; g.beginPath(); g.ellipse(r() * w, y, ww, ww * 0.16, 0, 0, TAU); g.fill(); }
      sides(B, 105, 85, (x, dir, i, q) => crystals(g, x, h + 6 * s, (120 + q() * 110) * s, q, ['#34140d', '#0d0504', '#160806', '#050202', 'rgba(255,130,40,.75)'], 5));   // Basaltzacken, von der Glut gesäumt
    },
    layers(B) {
      const s = B.s, P = vulkanPlan(B), m = 60 * s, x0 = P.vx - P.wb - m, y0 = P.vy - m, lw = (P.wb + m) * 2, lh = P.hz + 40 * s - y0;
      return { P, x0, y0, lava: sp(lw, lh, g => { g.translate(-x0, -y0); for (const p of P.streams) lavaLine(g, p, s, 1.8, ['rgba(255,120,20,.35)', 3.4, '#ffd27a', 0.9, '#ffffff', 0.3], p === P.streams[2] ? 6 : 99); }), glow: dot(190 * s, 'rgba(255,120,24,.55)', 'rgba(255,230,160,.9)'), smoke: sp(150 * s, 150 * s, (g, w) => { blob(g, w / 2, w * 0.6, w * 0.42, 'rgba(255,90,20,.22)'); blob(g, w / 2, w / 2, w * 0.4, 'rgba(24,10,9,.85)'); }), heat: sp(B.w, 50 * s, (g, w, h) => { g.fillStyle = lin(g, 0, 0, 0, h, [0, 'rgba(255,150,40,0)', 0.6, 'rgba(255,150,40,.3)', 1, 'rgba(255,200,90,.5)']); g.fillRect(0, 0, w, h); }) };
    },
    slow(g, t, L, B) {
      const { w, h, s } = B, P = L.P, k = 0.5 + 0.5 * Math.sin(t * 1.3), k2 = 0.5 + 0.5 * Math.sin(t * 0.7 + 1);
      for (let i = 0; i < 4; i++) { const u = (t * 0.035 + i * 0.25) % 1, z = (0.5 + u * 1.1); g.globalAlpha = Math.sin(u * PI) * 0.8; g.drawImage(L.smoke, P.vx + (u * u * 130 + Math.sin(i * 2 + t * 0.2) * 10) * s - L.smoke.width * z / 2, P.vy - (30 + u * 230) * s - L.smoke.height * z / 2, L.smoke.width * z, L.smoke.height * z); }   // Rauch steigt
      g.globalAlpha = 0.35 + 0.45 * k; g.drawImage(L.glow, P.vx - L.glow.width / 2, P.vy - L.glow.height / 2);   // Krater pulsiert
      g.globalAlpha = 0.25 + 0.6 * k2; g.drawImage(L.lava, L.x0, L.y0);   // Lava glüht auf
      g.globalAlpha = 0.35 + 0.4 * k; g.drawImage(L.heat, 0, h - L.heat.height);   // Hitze über dem Lavasee
      g.globalAlpha = 1;
    },
    parts: [{ n: 35, kind: 'rise', speed: 44, sway: 16, tw: 4, sprites: B => [dot(4 * B.s, '#ff8a1e', '#fff0b0'), dot(3 * B.s, '#ffb02e', '#ffffff'), dot(5.5 * B.s, 'rgba(255,110,20,.8)', '#ffe08a')] }]
  };

  /* ---------- Weltall (Legendär): Nebel mit Staubbahnen, Galaxie, Ringplanet mit Mond, Planetenhorizont, Sterne in Parallaxe, Funkeln, Sternschnuppen ---------- */
  function planet(g, x, y, r, o) {
    const ring = front => { g.save(); g.translate(x, y); g.rotate(o.tilt); g.scale(1, 0.3); g.beginPath(); g.rect(-r * 3, front ? 0 : -r * 3, r * 6, r * 3); g.clip(); for (const [q, lw, c] of o.rings) { g.strokeStyle = c; g.lineWidth = lw * r; g.beginPath(); g.arc(0, 0, q * r, 0, TAU); g.stroke(); } g.restore(); };
    blob(g, x, y, r * 2.6, o.glow); if (o.rings) ring(false);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.translate(x, y); g.rotate(o.tilt);
    g.fillStyle = lin(g, 0, -r, 0, r, o.bands); g.fillRect(-r, -r, 2 * r, 2 * r);
    if (o.rings) { g.fillStyle = 'rgba(10,4,30,.4)'; g.beginPath(); g.ellipse(0, r * 0.16, r * 1.5, r * 0.2, 0, 0, TAU); g.fill(); }   // Ringschatten
    g.rotate(-o.tilt); g.fillStyle = rad(g, -r * 0.45, -r * 0.5, r * 1.9, [0, 'rgba(255,255,255,.4)', 0.3, 'rgba(255,255,255,0)', 0.55, 'rgba(8,4,30,.25)', 1, 'rgba(8,4,30,.92)']); g.fillRect(-r, -r, 2 * r, 2 * r);
    g.restore();
    g.strokeStyle = o.rim; g.lineWidth = r * 0.045; g.beginPath(); g.arc(x, y, r * 0.98, PI * 0.95, PI * 1.6); g.stroke();
    if (o.rings) ring(true);
  }
  const galaxy = z => sp(z * 2, z * 2, (g, w) => {
    const c = w / 2, r = RN(91);
    for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 150; i++) { const t = i / 150, a = arm * PI + t * 5.2, q = t * z * 0.92, j = (r() - 0.5) * z * 0.16 * (0.4 + t); blob(g, c + Math.cos(a) * q + j, c + Math.sin(a) * q + (r() - 0.5) * z * 0.14 * (0.4 + t), z * (0.1 - t * 0.05), t < 0.4 ? 'rgba(255,220,200,.16)' : r() < 0.5 ? 'rgba(150,170,255,.13)' : 'rgba(230,140,255,.12)'); }
    for (let i = 0; i < 90; i++) { const a = r() * TAU, q = r() * z * 0.9; g.fillStyle = 'rgba(255,255,255,' + (0.3 + r() * 0.6) + ')'; g.fillRect(c + Math.cos(a) * q, c + Math.sin(a) * q, Math.max(1, z * 0.012), Math.max(1, z * 0.012)); }
    blob(g, c, c, z * 0.32, 'rgba(255,240,210,.9)');
  });
  const starTile = (B, n, seed, cols) => sp(B.w * 1.16, B.h, (g, w, h) => { const b = { w, h, s: B.s }; stars(g, b, n, seed, h, cols); });
  S.weltall = {
    body: ['#0a0628', '#160c4a', '#05031a'], calm: 'rgba(5,3,24,.34)', cut: 0.6,
    sky(g, B) {
      const { w, h, s } = B, r = RN(90);
      g.fillStyle = lin(g, 0, 0, w * 0.3, h, [0, '#04021a', 0.4, '#0c0734', 0.7, '#160a48', 1, '#070322']); g.fillRect(0, 0, w, h);
      // Nebel: Farbwolken entlang einer Diagonale, mit dunklen Staubbahnen, weich gezeichnet
      const neb = sp(w / 3, h / 3, (q, nw, nh) => {
        const cols = ['rgba(118,60,235,.34)', 'rgba(44,112,255,.3)', 'rgba(255,72,176,.24)', 'rgba(40,215,210,.16)', 'rgba(150,90,255,.3)'];
        for (let i = 0, n = Math.round(34 * Math.max(1, nw / nh)); i < n; i++) { const t = r(), x = nw * (t * 1.2 - 0.1), y = nh * (0.82 - t * 0.7 + (r() - 0.5) * 0.42); blob(q, x, y, nh * (0.1 + r() * 0.2), cols[(r() * cols.length) | 0]); }
        for (let i = 0, n = Math.round(16 * Math.max(1, nw / nh)); i < n; i++) { const t = r(), x = nw * (t * 1.2 - 0.1), y = nh * (0.8 - t * 0.7 + (r() - 0.5) * 0.3); q.save(); q.translate(x, y); q.rotate(-0.6); q.scale(2.4, 1); blob(q, 0, 0, nh * (0.04 + r() * 0.07), 'rgba(4,2,22,.6)'); q.restore(); }
        for (let i = 0, n = Math.round(9 * Math.max(1, nw / nh)); i < n; i++) { const t = r(); blob(q, nw * (t * 1.2 - 0.1), nh * (0.82 - t * 0.7 + (r() - 0.5) * 0.25), nh * (0.03 + r() * 0.05), 'rgba(255,220,255,.4)'); }
      });
      g.globalCompositeOperation = 'screen'; g.imageSmoothingQuality = 'high'; g.drawImage(soften(neb, 2), 0, 0, w, h); g.globalCompositeOperation = 'source-over';
      stars(g, B, 260, 92, h, ['#ffffff', '#ffffff', '#cfe0ff', '#ffe9c4', '#ffc9f0']);
      // Ringplanet mit Mond
      const pr = (B.port ? 34 : 60) * s; planet(g, B.hx, B.hy, pr, { tilt: -0.38, glow: 'rgba(255,170,110,.22)', rim: 'rgba(255,236,200,.8)', bands: [0, '#ffe0a8', 0.2, '#f6b877', 0.34, '#ffd9a0', 0.5, '#e08a4e', 0.62, '#f3b072', 0.8, '#c0683a', 1, '#8a4326'], rings: [[1.5, 0.16, 'rgba(255,226,180,.55)'], [1.74, 0.1, 'rgba(230,180,140,.75)'], [1.94, 0.05, 'rgba(255,240,210,.5)'], [2.12, 0.1, 'rgba(200,170,230,.4)']] });
      planet(g, B.hx - pr * 2.5, B.hy + pr * 1.1, pr * 0.24, { tilt: 0, glow: 'rgba(160,190,255,.2)', rim: 'rgba(230,240,255,.8)', bands: [0, '#dfe6ff', 1, '#8f9bd0'] });
      // Planetenhorizont unten: dunkle Kugel mit leuchtender Atmosphäre
      const R = Math.max(w * 0.9, h * 1.5), px = B.cx - (B.port ? w * 0.25 : w * 0.18), py = h * 0.9 + R;
      g.fillStyle = rad(g, px, py, R + 60 * s, [0, 'rgba(90,150,255,0)', R / (R + 60 * s) - 0.002, 'rgba(120,190,255,.55)', R / (R + 60 * s) + 0.004, 'rgba(90,150,255,.28)', 1, 'rgba(90,150,255,0)']); g.fillRect(0, h * 0.6, w, h * 0.4);
      g.fillStyle = rad(g, px - R * 0.1, py - R * 0.12, R * 1.02, [0, '#0a1238', 0.9, '#0c1846', 0.985, '#1a3a86', 1, '#6fb4ff']); g.beginPath(); g.arc(px, py, R, 0, TAU); g.fill();
      for (let i = 0, n = Math.round(w / s / 6); i < n; i++) { const a = -PI / 2 + (r() - 0.5) * 2 * Math.asin(Math.min(1, w / R)), q = R - r() * r() * 90 * s - 4 * s; g.fillStyle = r() < 0.7 ? 'rgba(255,214,140,.75)' : 'rgba(150,220,255,.7)'; g.fillRect(px + Math.cos(a) * q, py + Math.sin(a) * q, Math.max(1, 1.3 * s), Math.max(1, 1.3 * s)); }   // Lichter auf der Nachtseite
    },
    layers(B) {
      const s = B.s, r = RN(95), tw = [], gz = (B.port ? 70 : 110) * s; for (let i = 0; i < 14; i++) tw.push(r(), r(), r() * TAU, 0.6 + r() * 1.4);
      return { st: starTile(B, 80, 93, ['#ffffff', '#cfe0ff', '#ffe9c4']), gal: galaxy(gz), gz, gx: B.thumb ? B.w * 0.22 : B.port ? B.w * 0.2 : B.side * 0.5, gy: B.h * (B.thumb ? 0.68 : B.port ? 0.2 : 0.7), tw, sk: [sparkle(9 * s, '#bcd4ff'), sparkle(13 * s, '#ffe9c4')] };
    },
    slow(g, t, L, B) {
      const { w, h } = B, a = t * 0.03;
      g.save(); g.translate(L.gx, L.gy); g.rotate(-0.5); g.scale(1, 0.42); g.rotate(a); g.globalAlpha = 0.9; g.drawImage(L.gal, -L.gz, -L.gz); g.restore();   // ferne Galaxie, schräg von oben, dreht sich langsam
      g.globalAlpha = 0.9; g.drawImage(L.st, -w * 0.08 + Math.sin(t * 0.04) * w * 0.06, 0);   // nahe Sterne ziehen vor den fernen (Parallaxe)
      for (let i = 0; i < L.tw.length; i += 4) { const k = Math.sin(t * L.tw[i + 3] + L.tw[i + 2]); if (k <= 0) continue; const c = L.sk[(i >> 2) & 1], z = 0.5 + k * 0.6; g.globalAlpha = k; g.drawImage(c, L.tw[i] * w - c.width * z / 2, L.tw[i + 1] * h * 0.8 - c.height * z / 2, c.width * z, c.height * z); }   // Funkeln
      g.globalAlpha = 1;
    },
    parts: [{ n: 2, kind: 'shoot', speed: 0, sprites: B => [sp(110 * B.s, 8 * B.s, (g, w, h) => { g.fillStyle = lin(g, 0, 0, w, 0, [0, 'rgba(255,255,255,0)', 0.8, 'rgba(190,220,255,.7)', 1, '#ffffff']); g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - h, h * 0.2); g.lineTo(w, h / 2); g.lineTo(w - h, h * 0.8); g.closePath(); g.fill(); blob(g, w - h * 0.6, h / 2, h * 0.5, 'rgba(255,255,255,.9)'); })] }]
  };

  /* ---------- Gold und Luxus (Legendär): Prunksaal – Damastwand, Marmorsäulen mit Goldkapitell, Samtvorhänge, Kronleuchter, Schachbrettboden, Bokeh, Glanzlauf ---------- */
  const GOLD = [0, '#8a5a0c', 0.25, '#f6d77a', 0.5, '#fff6cf', 0.7, '#e0a820', 1, '#7a4a08'];
  function column(g, x, y0, y1, wd) {
    const gh = lin(g, x - wd * 0.75, 0, x + wd * 0.75, 0, GOLD), s = wd / 34;
    g.fillStyle = lin(g, x - wd / 2, 0, x + wd / 2, 0, [0, '#0b090d', 0.28, '#3d343c', 0.42, '#5a4e58', 0.6, '#231d24', 1, '#050406']); g.fillRect(x - wd / 2, y0, wd, y1 - y0);
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.4 * s; for (let i = 1; i < 5; i++) { const px = x - wd / 2 + wd * i / 5; g.beginPath(); g.moveTo(px, y0); g.lineTo(px, y1); g.stroke(); }
    const r = RN(Math.round(x) + 3); g.strokeStyle = 'rgba(255,240,220,.16)'; g.lineWidth = s; for (let i = 0; i < 7; i++) { let px = x + (r() - 0.5) * wd, py = y0 + r() * (y1 - y0); g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * wd * 0.5; py += r() * 30 * s; g.lineTo(px, py); } g.stroke(); }
    g.fillStyle = gh; for (const [dy, hh, k] of [[0, 9, 0.78], [9, 7, 0.66], [16, 5, 0.58]]) { g.fillRect(x - wd * k, y0 + dy * s, wd * k * 2, hh * s); g.fillRect(x - wd * k, y1 - (dy + hh) * s, wd * k * 2, hh * s); }
    g.fillStyle = 'rgba(60,30,0,.35)'; for (const dy of [8, 15]) { g.fillRect(x - wd * 0.78, y0 + dy * s, wd * 1.56, 1.2 * s); g.fillRect(x - wd * 0.78, y1 - (dy + 1) * s, wd * 1.56, 1.2 * s); }
  }
  function curtain(g, x, dir, wd, y1, s) {
    const n = 5, fw = wd / n; g.save(); g.beginPath(); g.moveTo(x, -2); g.lineTo(x + dir * wd, -2); g.quadraticCurveTo(x + dir * wd * 0.9, y1 * 0.5, x + dir * wd * 0.38, y1 * 0.62); g.quadraticCurveTo(x + dir * wd * 0.7, y1 * 0.8, x + dir * wd * 0.62, y1); g.lineTo(x, y1); g.closePath(); g.clip();
    for (let i = 0; i < n; i++) { const fx = x + dir * i * fw; g.fillStyle = lin(g, fx, 0, fx + dir * fw, 0, [0, '#4a0a16', 0.35, '#b0182e', 0.55, '#d8324a', 0.75, '#8a1022', 1, '#3a0610']); g.fillRect(Math.min(fx, fx + dir * fw), -2, fw + 1, y1 + 2); }
    g.fillStyle = lin(g, 0, 0, 0, y1, [0, 'rgba(20,2,6,.55)', 0.3, 'rgba(20,2,6,0)', 0.8, 'rgba(20,2,6,.1)', 1, 'rgba(20,2,6,.55)']); g.fillRect(x - wd, 0, wd * 2, y1); g.restore();
    g.fillStyle = lin(g, 0, y1 * 0.6, 0, y1 * 0.66, GOLD); g.beginPath(); rr(g, x + dir * wd * 0.32 - 11 * s, y1 * 0.6, 22 * s, 9 * s, 4 * s); g.fill();   // Raffhalter mit Quaste
    g.strokeStyle = '#e0a820'; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(x + dir * wd * 0.32, y1 * 0.6 + 9 * s); g.lineTo(x + dir * wd * 0.32, y1 * 0.6 + 34 * s); g.stroke(); g.fillStyle = '#f6d77a'; g.beginPath(); g.ellipse(x + dir * wd * 0.32, y1 * 0.6 + 40 * s, 5 * s, 9 * s, 0, 0, TAU); g.fill();
  }
  function chandelier(g, x, y, z, pts) {
    const gh = lin(g, x - z, 0, x + z, 0, GOLD); blob(g, x, y, z * 3, 'rgba(255,214,130,.2)');
    g.strokeStyle = gh; g.fillStyle = gh; g.lineCap = 'round'; g.lineWidth = z * 0.035; g.beginPath(); g.moveTo(x, -4); g.lineTo(x, y - z * 0.5); g.stroke();
    for (const [dy, a, b] of [[-0.5, 0.1, 0.07], [-0.36, 0.06, 0.1], [-0.2, 0.14, 0.1], [-0.02, 0.07, 0.1], [0.14, 0.2, 0.09], [0.3, 0.05, 0.1]]) { g.beginPath(); g.ellipse(x, y + dy * z, a * z, b * z, 0, 0, TAU); g.fill(); }
    for (const [q, dy, c] of [[1, 0.0, 0.3], [0.62, -0.16, 0.24], [0.3, -0.28, 0.2]]) for (const d of [-1, 1]) {
      const ex = x + d * q * z, ey = y + dy * z; g.lineWidth = z * 0.04; g.beginPath(); g.moveTo(x, y + z * 0.14); g.bezierCurveTo(x + d * q * z * 0.4, y + z * (0.14 + c), ex - d * z * 0.02, ey + z * c, ex, ey); g.stroke();
      g.beginPath(); g.ellipse(ex, ey, z * 0.07, z * 0.03, 0, 0, TAU); g.fill(); g.fillStyle = '#fff3d6'; g.fillRect(ex - z * 0.022, ey - z * 0.15, z * 0.044, z * 0.15); blob(g, ex, ey - z * 0.2, z * 0.26, 'rgba(255,226,150,.85)'); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ex, ey - z * 0.2, z * 0.022, z * 0.05, 0, 0, TAU); g.fill(); g.fillStyle = gh;
      if (pts) pts.push(ex, ey - z * 0.2);
      g.fillStyle = 'rgba(255,250,232,.85)'; for (let k = 1; k < 5; k++) { const t = k / 5, cx = ex + (x - ex) * t * 0.9, cy = ey + z * (0.1 + Math.sin(t * PI) * 0.16) + (y + z * 0.3 - ey) * t * 0.5, w = z * 0.025; g.beginPath(); g.moveTo(cx, cy - w * 1.8); g.lineTo(cx + w, cy); g.lineTo(cx, cy + w * 1.8); g.lineTo(cx - w, cy); g.closePath(); g.fill(); } g.fillStyle = gh;
    }
    g.fillStyle = 'rgba(255,250,232,.9)'; g.beginPath(); g.moveTo(x, y + z * 0.36); g.lineTo(x + z * 0.05, y + z * 0.46); g.lineTo(x, y + z * 0.6); g.lineTo(x - z * 0.05, y + z * 0.46); g.closePath(); g.fill();
  }
  const bokeh = (B, n, seed) => sp(B.w * 1.2, B.h * 0.7, (g, w, h) => { const r = RN(seed), s = B.s; n = Math.round(n * w / (500 * s)); for (let i = 0; i < n; i++) { const x = r() * w, y = r() * r() * h, q = (8 + r() * 26) * s, a = 0.05 + r() * 0.13; g.fillStyle = rad(g, x, y, q, [0, 'rgba(255,214,130,' + a * 0.7 + ')', 0.82, 'rgba(255,214,130,' + a + ')', 0.92, 'rgba(255,236,180,' + a * 1.5 + ')', 1, 'rgba(255,214,130,0)']); g.fillRect(x - q, y - q, q * 2, q * 2); } });
  S.gold = {
    body: ['#2a0810', '#4a1020', '#120408'], calm: 'rgba(16,4,8,.4)', cut: 0.65,
    sky(g, B) {
      const { w, h, s } = B, hz = h * 0.72, r = RN(100);
      g.fillStyle = lin(g, 0, 0, 0, hz, [0, '#22060d', 0.5, '#4c101f', 1, '#32101a']); g.fillRect(0, 0, w, hz);
      // Damast: Rautenmuster aus Ornamenten, sehr dezent
      const u = 46 * s, tile = sp(u, u * 1.5, (q, tw, th) => { q.strokeStyle = 'rgba(232,170,60,.16)'; q.fillStyle = 'rgba(232,170,60,.1)'; q.lineWidth = Math.max(0.7, 1.1 * s); for (const [ox, oy] of [[tw / 2, th / 2], [0, 0], [tw, 0], [0, th], [tw, th]]) { q.beginPath(); q.moveTo(ox, oy - th * 0.34); q.bezierCurveTo(ox + tw * 0.42, oy - th * 0.16, ox + tw * 0.2, oy + th * 0.1, ox, oy + th * 0.34); q.bezierCurveTo(ox - tw * 0.2, oy + th * 0.1, ox - tw * 0.42, oy - th * 0.16, ox, oy - th * 0.34); q.stroke(); q.beginPath(); q.ellipse(ox, oy - th * 0.04, tw * 0.07, th * 0.12, 0, 0, TAU); q.fill(); q.beginPath(); q.arc(ox, oy + th * 0.2, tw * 0.035, 0, TAU); q.fill(); } });
      g.fillStyle = g.createPattern(tile, 'repeat'); g.fillRect(0, 0, w, hz);
      g.fillStyle = rad(g, B.cx, h * 0.1, h * 0.75, [0, 'rgba(255,200,120,.3)', 0.5, 'rgba(255,170,90,.08)', 1, 'rgba(10,2,4,.5)']); g.fillRect(0, 0, w, hz);   // Licht des Kronleuchters, Ecken dunkler
      g.drawImage(bokeh(B, 30, 101), -w * 0.1, 0);
      // Wandsockel: dunkle Täfelung mit Goldleisten
      const wy = hz - 86 * s; g.fillStyle = lin(g, 0, wy, 0, hz, [0, '#1c070c', 1, '#12050a']); g.fillRect(0, wy, w, hz - wy);
      g.fillStyle = lin(g, 0, wy - 5 * s, 0, wy + 3 * s, [0, '#7a4a08', 0.4, '#fff0b8', 1, '#a06c10']); g.fillRect(0, wy - 5 * s, w, 8 * s);
      g.strokeStyle = 'rgba(224,168,32,.55)'; g.lineWidth = 1.4 * s; for (let x = B.cx % (120 * s) - 120 * s; x < w; x += 120 * s) g.strokeRect(x + 12 * s, wy + 16 * s, 96 * s, 52 * s);
      g.fillStyle = lin(g, 0, hz - 10 * s, 0, hz, [0, '#fff0b8', 0.5, '#e0a820', 1, '#6a4006']); g.fillRect(0, hz - 10 * s, w, 10 * s);
      // Marmorboden: Schachbrett in Perspektive mit Goldfugen
      g.fillStyle = '#0d0a10'; g.fillRect(0, hz, w, h - hz); const tw = 92 * s, fy = k => hz + (h + 30 * s - hz) / (1 + k * 0.5);
      for (let k = 0; k < 12; k++) { const y0 = fy(k + 1), y1 = fy(k), f0 = (y0 - hz) / (h + 30 * s - hz), f1 = (y1 - hz) / (h + 30 * s - hz), n = Math.ceil(w / 2 / (tw * f0)) + 1; for (let j = -n; j < n; j++) { if ((j + k) & 1) continue; g.fillStyle = lin(g, 0, y0, 0, y1, [0, '#b3a58f', 1, '#e6dac4']); g.beginPath(); g.moveTo(B.cx + j * tw * f0, y0); g.lineTo(B.cx + (j + 1) * tw * f0, y0); g.lineTo(B.cx + (j + 1) * tw * f1, y1); g.lineTo(B.cx + j * tw * f1, y1); g.closePath(); g.fill(); } }
      g.strokeStyle = 'rgba(224,168,32,.6)'; g.lineWidth = Math.max(0.7, s); g.beginPath(); for (let k = 0; k < 13; k++) { g.moveTo(0, fy(k)); g.lineTo(w, fy(k)); } for (let j = -Math.ceil(w / tw / 0.1); j < w / tw / 0.1; j++) { const x1 = B.cx + j * tw; if (Math.abs(x1 - B.cx) > w * 6) continue; g.moveTo(B.cx + j * tw * 0.14, fy(12)); g.lineTo(x1, h + 30 * s); } g.stroke();
      g.strokeStyle = 'rgba(120,110,100,.3)'; for (let i = 0, n = Math.round(w / s / 30); i < n; i++) { let x = r() * w, y = hz + r() * (h - hz); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.3) * 40 * s; y += (r() - 0.5) * 8 * s; g.lineTo(x, y); } g.stroke(); }
      g.fillStyle = lin(g, 0, hz, 0, h, [0, 'rgba(18,5,10,.85)', 0.35, 'rgba(18,5,10,.3)', 1, 'rgba(18,5,10,0)']); g.fillRect(0, hz, w, h - hz);   // Tiefe: hinten dunkler
      g.save(); g.translate(B.cx, hz); g.scale(1, 2.6); blob(g, 0, 0, 120 * s, 'rgba(255,220,150,.3)'); g.restore();   // Lichtspiegel
      // Säulen, Vorhänge, Volant mit Fransen, Kronleuchter
      if (!B.port && !B.thumb) { curtain(g, -2, 1, Math.min(B.side * 0.5, 190 * s), hz + 10 * s, s); curtain(g, w + 2, -1, Math.min(B.side * 0.5, 190 * s), hz + 10 * s, s); }
      sides(B, 230, 102, (x, dir, i) => { if (!B.port && !B.thumb && i === 0 && B.side > 400 * s) return; column(g, B.port ? (dir > 0 ? B.side * 0.46 : w - B.side * 0.46) : x, -2, hz + 6 * s, 34 * s); });
      const vy = 30 * s; for (let x = B.cx % (150 * s) - 150 * s; x < w; x += 150 * s) { g.fillStyle = lin(g, x, 0, x + 150 * s, 0, [0, '#5a0c1a', 0.3, '#b0182e', 0.5, '#d8324a', 0.7, '#9a1226', 1, '#5a0c1a']); g.beginPath(); g.moveTo(x, -2); g.lineTo(x + 150 * s, -2); g.lineTo(x + 150 * s, vy * 0.7); g.quadraticCurveTo(x + 75 * s, vy * 2.1, x, vy * 0.7); g.closePath(); g.fill(); g.strokeStyle = '#f6d77a'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(x + 150 * s, vy * 0.7); g.quadraticCurveTo(x + 75 * s, vy * 2.1, x, vy * 0.7); g.stroke(); g.fillStyle = '#e0a820'; g.beginPath(); g.ellipse(x, vy * 0.7 + 7 * s, 4 * s, 9 * s, 0, 0, TAU); g.fill(); }
      chandelier(g, B.cx, h * (B.thumb ? 0.3 : B.port ? 0.205 : 0.115), (B.thumb ? 62 : B.port ? 46 : 62) * s);
    },
    layers(B) {
      const s = B.s, pts = [], z = (B.thumb ? 62 : B.port ? 46 : 62) * s; chandelier(mk(4, 4).getContext('2d'), B.cx, B.h * (B.thumb ? 0.3 : B.port ? 0.205 : 0.115), z, pts);
      return { bok: bokeh(B, 16, 103), pts, sk: sparkle(13 * s, '#ffe9a8'), sweep: sp(80, 4, (g, w, h) => { g.fillStyle = lin(g, 0, 0, w, 0, [0, 'rgba(255,236,190,0)', 0.5, 'rgba(255,236,190,.16)', 1, 'rgba(255,236,190,0)']); g.fillRect(0, 0, w, h); }) };
    },
    slow(g, t, L, B) {
      const { w, h, s } = B;
      g.globalAlpha = 0.55 + 0.3 * Math.sin(t * 0.3); g.drawImage(L.bok, -w * 0.1 + Math.sin(t * 0.06) * w * 0.07, Math.sin(t * 0.045) * 14 * s); g.globalAlpha = 1;   // Bokeh wandert
      { const x = ((t * 0.07) % 1.5 - 0.25) * (w + h); g.setTransform(1, 0, -0.5, 1, x, 0); g.drawImage(L.sweep, -150 * s, 0, 300 * s, h); g.setTransform(1, 0, 0, 1, 0, 0); }   // Glanzlauf
      for (let i = 0; i < L.pts.length; i += 2) { const a = Math.sin(t * (1.1 + (i % 6) * 0.23) + i * 1.3); if (a <= 0) continue; const z = 0.4 + a * 0.7; g.globalAlpha = a; g.drawImage(L.sk, L.pts[i] - L.sk.width * z / 2, L.pts[i + 1] - L.sk.height * z / 2, L.sk.width * z, L.sk.height * z); }   // Kerzen funkeln
      g.globalAlpha = 1;
    },
    parts: [{ n: 25, kind: 'hover', speed: 7, lift: -5, tw: 1.6, sprites: B => [sparkle(6 * B.s, '#ffe08a'), sparkle(4.5 * B.s, '#fff3c4'), dot(3 * B.s, '#ffe9a8', '#ffffff')] }]
  };

  /* ---------- Mythos (Mythisch): wandernde Polarlicht-Vorhänge in Regenbogenfarben, Mond mit Halo, Perlmutt-Berge, Spiegelsee, Prismen-Kristalle mit Lichtfächern ---------- */
  const PRISM = ['#ff5d7a', '#ffb347', '#ffe66d', '#6bff95', '#4dd2ff', '#9b6bff', '#ff6bd6'];
  const pearl = (g, x0, x1, a) => { const q = []; for (let i = 0; i <= 12; i++) q.push(i / 12, A(['#b9a8ff', '#8fe8ff', '#ffc4ec', '#fff0b8', '#a8ffd8', '#c9b0ff'][i % 6], a)); return lin(g, x0, 0, x1, 0, q); };
  const fanSp = (z, n, spread) => sp(z * 2, z, (g, w, h) => {   // Lichtfächer: Regenbogen-Keile vom unteren Mittelpunkt
    for (let i = 0; i < n; i++) { const a0 = -PI / 2 + (i / n - 0.5) * spread, a1 = a0 + spread / n * 1.15, c = PRISM[i % 7]; g.fillStyle = rad(g, w / 2, h, h, [0, A(c, 0.55), 0.5, A(c, 0.2), 1, A(c, 0)]); g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2 + Math.cos(a0) * h, h + Math.sin(a0) * h); g.lineTo(w / 2 + Math.cos(a1) * h, h + Math.sin(a1) * h); g.closePath(); g.fill(); }
  });
  function mythosPlan(B) { const out = []; sides(B, 170, 111, (x, dir, i, r) => out.push({ x, dir, y: B.h * (B.thumb ? 0.86 : 0.975 + r() * 0.02), z: (i ? 150 + r() * 80 : 230 + r() * 80) * B.s * (B.thumb ? 0.6 : 1), seed: (r() * 1000) | 0 })); return out; }
  const PCOL = [['#f0fdff', '#7ad9ff', '#5a8cff', '#2f2a9c', 'rgba(255,255,255,.95)'], ['#fff2fc', '#ff9ae0', '#c05aff', '#4a1c92', 'rgba(255,255,255,.95)'], ['#f6ffec', '#8dffc4', '#2fc7b0', '#1c5a96', 'rgba(255,255,255,.95)'], ['#fffbe2', '#ffd36e', '#ff8a5a', '#9c2f76', 'rgba(255,255,255,.95)']];
  S.mythos = {
    body: ['#0b0a2a', '#1a1050', '#05041a'], calm: 'rgba(6,5,28,.3)', cut: 0.45, rate: 0.2,
    sky(g, B) {
      const { w, h, s } = B, hz = h * 0.69, r = RN(110);
      g.fillStyle = lin(g, 0, 0, 0, hz, [0, '#040316', 0.45, '#0d0a38', 0.8, '#231a70', 1, '#4a3aa8']); g.fillRect(0, 0, w, hz + 1);
      stars(g, B, 200, 112, hz, ['#ffffff', '#ffffff', '#d6e4ff', '#ffd9f4', '#d8fff0']);
      // Mond mit Regenbogen-Halo (Lichtbrechung)
      const mr = (B.port ? 26 : 40) * s, mx = B.hx, my = B.hy, hr = mr * 4.2, q = [0, 'rgba(255,255,255,0)', 0.74, 'rgba(255,255,255,0)']; PRISM.forEach((c, i) => q.push(0.78 + i * 0.028, A(c, 0.34))); q.push(1, 'rgba(255,255,255,0)');
      g.fillStyle = rad(g, mx, my, hr, q); g.fillRect(mx - hr, my - hr, hr * 2, hr * 2); blob(g, mx, my, mr * 2.6, 'rgba(230,240,255,.4)');
      g.fillStyle = rad(g, mx - mr * 0.3, my - mr * 0.3, mr * 1.4, [0, '#ffffff', 0.6, '#eef0ff', 1, '#c9c2ff']); g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
      // ruhender Anteil des Polarlichts
      g.globalAlpha = 0.8; g.drawImage(aurora(w * 0.6, h * 0.26, 113, ['#6bff95', '#4dd2ff', '#9b6bff', '#ff6bd6', '#ffe66d'], '#b06bff'), -w * 0.1, h * 0.05, w * 1.2, h * 0.52); g.globalAlpha = 0.55; g.drawImage(aurora(w * 0.6, h * 0.2, 119, ['#ff6bd6', '#ffb347', '#6bff95', '#4dd2ff'], '#ff6bd6'), -w * 0.05, h * 0.2, w * 1.1, h * 0.4); g.globalAlpha = 1;
      // Perlmutt-Berge in zwei Tiefen
      const r1 = ridge(B, hz + 4 * s, 170, 260, 114, 1); ridgePath(g, r1, B); g.fillStyle = '#2a2278'; g.fill(); g.save(); g.clip(); g.fillStyle = pearl(g, B.cx - h, B.cx + h, 0.3); g.fillRect(0, r1.top, w, hz - r1.top + 40 * s); g.translate(14 * s, 10 * s); ridgePath(g, r1, B); g.fillStyle = 'rgba(16,12,70,.5)'; g.fill(); g.restore();
      haze(g, B, hz - 90 * s, hz + 10 * s, 'rgba(96,84,200,.5)');
      const r2 = ridge(B, hz + 40 * s, 120, 180, 115, 1); ridgePath(g, r2, B); g.fillStyle = '#17124e'; g.fill(); g.save(); g.clip(); g.fillStyle = pearl(g, B.cx - h * 0.7, B.cx + h * 0.9, 0.34); g.fillRect(0, r2.top, w, 70 * s); g.translate(12 * s, 9 * s); ridgePath(g, r2, B); g.fillStyle = 'rgba(10,8,50,.62)'; g.fill(); g.restore();
      g.strokeStyle = 'rgba(240,230,255,.5)'; g.lineWidth = 1.2 * s; g.beginPath(); for (let i = 0; i < r2.ys.length; i++) g.lineTo(i * r2.st, r2.ys[i]); g.stroke();
      // Spiegelsee: Himmel gespiegelt, mit Lichtfahnen in Regenbogenfarben
      const ly = hz + 44 * s, rh = Math.ceil(Math.min(ly, (h - ly) / 0.8)), top = sp(w, rh, c => c.drawImage(g.canvas, 0, ly - rh, w, rh, 0, 0, w, rh));
      g.save(); g.translate(0, ly); g.scale(1, -0.8); g.drawImage(top, 0, -rh); g.restore();
      g.fillStyle = lin(g, 0, ly, 0, h, [0, 'rgba(8,6,40,.2)', 0.5, 'rgba(8,6,40,.5)', 1, 'rgba(5,4,26,.85)']); g.fillRect(0, ly, w, h - ly);
      for (let i = 0, n = Math.round(w / s / 4); i < n; i++) { const t = r(), y = ly + t * (h - ly), ww = (10 + t * 70) * s; g.fillStyle = A(PRISM[(r() * 7) | 0], 0.1 + r() * 0.2); g.fillRect(r() * w - ww / 2, y, ww, Math.max(1, 1.2 * s)); }
      g.fillStyle = lin(g, 0, ly - 2 * s, 0, ly + 4 * s, [0, 'rgba(255,255,255,0)', 0.4, 'rgba(240,230,255,.7)', 1, 'rgba(255,255,255,0)']); g.fillRect(0, ly - 2 * s, w, 6 * s);
      // Prismen-Kristalle am Rand: Perlmutt-Facetten, Schein und Lichtfächer
      for (const K of mythosPlan(B)) {
        const q2 = RN(K.seed), f = fanSp(K.z * 1.3, 14, 1.5); g.globalAlpha = 0.5; g.drawImage(f, K.x - f.width / 2, K.y - K.z * 0.55 - f.height); g.globalAlpha = 1;
        blob(g, K.x, K.y - K.z * 0.35, K.z * 0.9, 'rgba(170,150,255,.4)');
        for (let k = 0; k < 4; k++) crystals(g, K.x + (q2() - 0.5) * K.z * 0.24, K.y, K.z * (0.62 + q2() * 0.38), q2, PCOL[(k + K.seed) % 4], 3);
        blob(g, K.x, K.y, K.z * 0.5, 'rgba(255,255,255,.4)');
      }
    },
    layers(B) {
      const s = B.s, w = B.w, h = B.h, sets = [['#6bff95', '#4dd2ff', '#9b6bff', '#ff6bd6'], ['#ff5d7a', '#ffb347', '#ffe66d', '#6bff95'], ['#4dd2ff', '#9b6bff', '#ff6bd6', '#ffe66d']];
      const K = mythosPlan(B);   // Vorhänge und Fächer in Zielgröße (bis zu einer Obergrenze): im Bild wird nur verschoben und überblendet, nicht skaliert
      return { au: sets.map((c, i) => aurora(Math.min(1500, w * 1.36), Math.min(460, h * (0.42 + i * 0.04)), 116 + i, c, i === 1 ? '#ff6bd6' : '#b06bff')), fan: K.map(k => fanSp(Math.min(420, k.z * 1.25), 14, 1.5)), K, sk: sparkle(12 * s, '#ffffff') };
    },
    slow(g, t, L, B) {
      const { w, h, s } = B;
      for (let i = 0; i < 3; i++) { const a = L.au[i], dw = w * 1.36, dh = h * (0.42 + i * 0.04); g.globalAlpha = 0.6 + 0.35 * Math.sin(t * 0.21 + i * 2.1); const x = -w * 0.18 + Math.sin(t * 0.07 + i * 1.9) * w * 0.17, y = h * (0.03 + i * 0.08) + Math.sin(t * 0.11 + i) * 10 * s; if (a.width === Math.ceil(dw)) g.drawImage(a, x, y); else g.drawImage(a, x, y, dw, dh); }   // drei Vorhänge wandern und blenden über
      for (let i = 0; i < L.K.length; i++) { const K = L.K[i], f = L.fan[i]; g.globalAlpha = 0.32 + 0.3 * Math.sin(t * 0.33 + i * 2); g.drawImage(f, K.x - f.width / 2 + Math.sin(t * 0.16 + i * 1.3) * K.z * 0.12, K.y - K.z * 0.55 - f.height); }   // Lichtfächer über den Kristallen wandern und atmen
      for (let i = 0; i < L.K.length; i++) { const K = L.K[i], a = Math.sin(t * 1.3 + K.seed); if (a <= 0) continue; const z = 0.5 + a * 0.8, c = L.sk; g.globalAlpha = a; g.drawImage(c, K.x + Math.sin(K.seed + Math.floor(t * 1.3 / TAU + K.seed) * 2.4) * K.z * 0.2 - c.width * z / 2, K.y - K.z * (0.55 + 0.3 * Math.cos(K.seed * 3 + Math.floor(t * 1.3 / TAU + K.seed))) - c.height * z / 2, c.width * z, c.height * z); }   // Glanzpunkte auf den Kristallen
      g.globalAlpha = 1;
    },
    parts: [{ n: 24, kind: 'hover', speed: 8, lift: 6, tw: 1.5, sprites: B => PRISM.slice(0, 5).map(c => sparkle(6.5 * B.s, c)) }]
  };

  /* ================= Maße einer Bühne ================= */
  function frame(cw, ch, px, glass, o) {
    const w = Math.max(1, Math.round(cw * px)), h = Math.max(1, Math.round(ch * px)), thumb = !!o.thumb, s = h / (o.unit || (thumb ? 330 : 700));
    const B = { w, h, s, q: px, thumb, port: !thumb && cw < ch * 0.85, gl: null, in: null, cx: w / 2, side: w * (thumb ? 0.5 : 0.3), hx: 0, hy: 0 }, gl = glass ? glass(px) : null;
    if (gl) { const m = gl.w * 30 / 460; B.gl = gl; B.cx = gl.x + gl.w / 2; B.in = { x: gl.x + m, y: gl.y + m, w: gl.w - 2 * m, h: gl.h - m * 70 / 30 }; B.side = Math.max(24 * s, B.in.x); }
    // Platz des Hauptmotivs (Mond, Sonne, Planet): Handy oben rechts am Glasrand, breite Fenster tief rechts unter den Tafeln
    if (thumb) { B.hx = w * 0.72; B.hy = h * 0.31; }
    else if (B.port) { B.hx = w - 46 * s; B.hy = B.in ? B.in.y - 6 * s : h * 0.22; }
    else { const e = B.in ? B.in.x + B.in.w : w * 0.7; B.hx = Math.min(w - 70 * s, e + (w - e) * 0.52); B.hy = h * 0.575; }
    return B;
  }

  /* ================= Szene: Aufbau je Größe, Zeichnen ================= */
  function makeScene(key, canvas, opts) {
    const T = S[key], G = canvas.getContext('2d'), groups = [], rnd = RN(77);
    let B = null, L = null, sky = null, mv = null, mg = null, cut = null, cutX = 0, cutY = 0, w = 0, h = 0, lw = -1, lh = -1, mvT = -1e9, still = false, own = [];
    const drop = () => { for (let i = 0; i < own.length; i++) own[i].width = own[i].height = 0; own = []; };   // Hilfsbilder dieser Szene freigeben
    const hidden = (x, y) => { const I = B.in; return !!I && x > I.x - 4 * B.s && x < I.x + I.w + 4 * B.s && y > I.y && y < I.y + I.h + 8 * B.s; };   // hinter dem Glas
    function spawn(Q, p, edge) {
      const K = Q.K, s = B.s, I = B.in;
      p.i = (rnd() * Q.sp.length) | 0; p.s = K.size ? K.size[0] + rnd() * (K.size[1] - K.size[0]) : 0.7 + rnd() * 0.6; p.a = rnd() * TAU; p.r = rnd() * TAU; p.t = rnd() * 10; p.v = (0.6 + rnd() * 0.8) * K.speed * s; p.d = rnd() < 0.5 ? -1 : 1;
      // Schmale Ränder (Handy): knapp die Hälfte der Teilchen gezielt in die sichtbaren Randstreifen
      p.x = I && rnd() < 0.45 ? (rnd() < 0.5 ? rnd() * I.x : I.x + I.w + rnd() * (w - I.x - I.w)) : rnd() * w; p.y = rnd() * h;
      if (K.kind === 'fall') { if (edge) p.y = -14 * s; }
      else if (K.kind === 'rise') { if (edge) p.y = h + 14 * s; }
      else if (K.kind === 'hover') { for (let k = 0; k < 6 && hidden(p.x, p.y); k++) { p.x = rnd() * w; p.y = rnd() * h; } }
      else if (K.kind === 'bat') { if (edge) p.x = p.d > 0 ? -30 * s : w + 30 * s; p.y = h * (0.05 + rnd() * 0.42); }
      else if (K.kind === 'shoot') { p.x = rnd() * w * 0.8; p.y = rnd() * h * 0.4; p.life = -1 - rnd() * 7; p.r = 0.3 + rnd() * 0.4; }
    }
    function resize() {
      const cw = opts.w || canvas.clientWidth || window.innerWidth, ch = opts.h || canvas.clientHeight || window.innerHeight, d = opts.px || (cw * ch > 900000 ? 0.7 : 1);   // große Fenster: bewegte Ebene in geringerer Auflösung
      drop(); bag = own; lw = cw; lh = ch; B = frame(cw, ch, d, opts.glass, opts); w = B.w; h = B.h; canvas.width = w; canvas.height = h;
      // statische Ebene: Pixel-Szenen grob (hart skaliert), sonst auf dem Handy bis doppelte Dichte, höchstens 2,2 Megapixel
      let sd = d; if (T.pixel) sd = 1 / (opts.thumb ? 2 : Math.max(T.pixel, Math.round(ch / 220))); else if (opts.sky) sd = Math.max(d, Math.min(2, window.devicePixelRatio || 1, Math.sqrt(2200000 / (cw * ch))));
      const Bs = frame(cw, ch, sd, opts.glass, opts); sky = opts.sky || mk(1, 1); sky.width = Bs.w; sky.height = Bs.h;
      const sg = sky.getContext('2d'), mark = own.length; T.sky(sg, Bs); sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over';
      for (let i = mark; i < own.length; i++) own[i].width = own[i].height = 0; own.length = mark;   // Zwischenbilder der statischen Ebene werden nicht mehr gebraucht
      if (Bs.in) { const I = Bs.in, f = I.w * 0.13; softRect(sg, I.x + f * 0.35, I.y + f * 0.2, I.w - f * 0.7, I.h - f * 0.2, f, T.calm); }   // ruhige Zone hinter dem Glas, fest eingebacken
      L = T.layers ? T.layers(B) : null; mv = T.slow ? mk(w, h) : null; mg = mv && mv.getContext('2d'); cut = null;
      if (mv && B.in) { const I = B.in, f = I.w * 0.13; cutX = Math.floor(I.x - f); cutY = Math.floor(I.y - f); cut = sp(I.w + 2 * f + 2, I.h + 2 * f + 2, q => softRect(q, f + f * 0.35, f + f * 0.2, I.w - f * 0.7, I.h - f * 0.2, f, 'rgba(0,0,0,' + (T.cut || 0.6) + ')')); }
      groups.length = 0; (T.parts || []).forEach(K => { const Q = { K, sp: K.sprites(B), pool: [] }; for (let i = 0; i < K.n; i++) { const p = { x: 0, y: 0, s: 1, a: 0, r: 0, t: 0, v: 0, d: 1, i: 0, life: 0 }; spawn(Q, p, false); Q.pool.push(p); } groups.push(Q); });
      G.imageSmoothingEnabled = !T.pixel; mvT = -1e9; still = false; bag = null;
    }
    function particles(g, dt) {
      const s = B.s;
      for (let q = 0; q < groups.length; q++) {
        const Q = groups[q], K = Q.K, kind = K.kind, pool = Q.pool; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
        for (let n = 0; n < pool.length; n++) {
          const p = pool[n]; let x = p.x, y = p.y; p.t += dt;
          if (kind === 'fall') { p.y += p.v * dt; p.x += (Math.sin(p.t * 1.3 + p.a) * (K.sway || 0) + (K.wind || 0)) * s * dt; if (K.spin) p.r += K.spin * p.d * dt; if (p.y > h + 16 * s) spawn(Q, p, true); else if (p.x < -20 * s) p.x += w + 30 * s; x = p.x; y = p.y; }
          else if (kind === 'rise') { p.y -= p.v * dt; p.x += Math.sin(p.t * 2 + p.a) * (K.sway || 0) * s * dt; if (p.y < -16 * s) spawn(Q, p, true); x = p.x; y = p.y; }
          else if (kind === 'hover') { p.x += Math.cos(p.t * 0.7 + p.a) * p.v * dt; p.y += (Math.sin(p.t * 0.9 + p.a * 2) * p.v - (K.lift || 0) * s) * dt; if (p.y < -12 * s) p.y = h + 10 * s; else if (p.y > h + 12 * s) p.y = -10 * s; x = p.x; y = p.y; }
          else if (kind === 'bat') { p.x += p.v * p.d * dt; p.y += Math.sin(p.t * 2.4 + p.a) * 26 * s * dt; if (p.x > w + 44 * s || p.x < -44 * s) spawn(Q, p, true); x = p.x; y = p.y; }
          else if (kind === 'shoot') { p.life += dt * 1.3; if (p.life > 1) { spawn(Q, p, true); continue; } if (p.life < 0) continue; x = p.x + Math.cos(p.r) * p.life * 460 * s; y = p.y + Math.sin(p.r) * p.life * 460 * s; }
          if (hidden(x, y)) continue;   // hinter dem Glas: nicht zeichnen (ruhig)
          const im = Q.sp[p.i], z = p.s;
          if (kind === 'shoot') { const c = Math.cos(p.r), sn = Math.sin(p.r); g.globalAlpha = Math.sin(p.life * PI); g.setTransform(c, sn, -sn, c, x, y); g.drawImage(im, -im.width, -im.height / 2); }
          else if (kind === 'bat') { const f = ((p.t * 9) | 0) & 3, fr = Q.sp[f === 3 ? 1 : f]; g.setTransform(p.d * z, 0, 0, z, x, y); g.drawImage(fr, -fr.width / 2, -fr.height / 2); }
          else {
            if (K.tw) g.globalAlpha = 0.2 + 0.8 * Math.abs(Math.sin(p.t * K.tw + p.a));
            if (K.spin) { const c = Math.cos(p.r) * z, sn = Math.sin(p.r) * z, f = K.flip ? Math.cos(p.t * 2.3 + p.a) : 1; g.setTransform(c, sn, -sn * f, c * f, x, y); g.drawImage(im, -im.width / 2, -im.height / 2); }
            else g.drawImage(im, x - im.width * z / 2, y - im.height * z / 2, im.width * z, im.height * z);
          }
        }
      }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    }
    function draw(t, dt) {
      const cw = opts.w || canvas.clientWidth || window.innerWidth, ch = opts.h || canvas.clientHeight || window.innerHeight;
      if (!B || cw !== lw || ch !== lh) resize();
      if (still && t === 0) return;   // reduzierte Bewegung: das Standbild steht schon
      if (mv && (t - mvT >= (T.rate || 0.1) || t < mvT)) {   // langsame Ebenen ins Zwischenbild, hinter dem Glas abgeschwächt
        mvT = t; mg.clearRect(0, 0, w, h); T.slow(mg, t, L, B);
        if (cut) { mg.globalCompositeOperation = 'destination-out'; mg.drawImage(cut, cutX, cutY); mg.globalCompositeOperation = 'source-over'; }
      }
      if (opts.sky) G.clearRect(0, 0, w, h); else G.drawImage(sky, 0, 0, w, h);
      if (mv) G.drawImage(mv, 0, 0);
      if (T.fast) T.fast(G, t, dt, L, B);
      if (groups.length) particles(G, dt);
      still = t === 0 && dt === 0;
    }
    return { draw, resize, dispose() { drop(); B = null; lw = lh = -1; } };
  }

  /* ================= Spiel: zwei Ebenen hinter allem, 30 Bilder/s ================= */
  let cv = null, sk = null, scene = null, raf = 0, last = 0, cur = null, gk = 0, due = 0, op = '', built = false;
  const glassRect = d => { const v = X.view(); return { x: (v.offX - 30 * v.scale) * d, y: (v.offY - 30 * v.scale) * d, w: (v.W + 60) * v.scale * d, h: (v.H + 70) * v.scale * d }; };
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (document.hidden || now - last < 32) return;
    const dt = Math.min(0.1, (now - last) / 1000), v = X.view(), o = v.state === 'playing' || v.state === 'paused' || v.state === 'ending' ? '1' : '0.7', k = v.offX * 3 + v.offY * 7 + v.scale * 1013 + v.H + window.innerWidth * 17 + window.innerHeight * 31; last = now;
    if (o !== op) { op = o; cv.style.opacity = sk.style.opacity = o; }   // im Menü dezenter
    if (k !== gk) { gk = k; due = built ? now + 180 : now; }   // Fenster oder Glas geändert: erst neu aufbauen, wenn es zur Ruhe gekommen ist
    if (due) { if (now < due) return; due = 0; built = true; scene.resize(); }
    else if (X.scrStart && X.scrStart.classList.contains('show') && v.state !== 'playing') return;   // Hauptmenü deckt alles ab: nichts zeichnen
    const red = reduced(); scene.draw(red ? 0 : now / 1000, red ? 0 : dt);
  }
  function start(it) {
    stop();
    sk = document.createElement('canvas'); sk.id = 'bgSky'; sk.setAttribute('aria-hidden', 'true'); cv = document.createElement('canvas'); cv.id = 'bgCv'; cv.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(cv, document.body.firstChild); document.body.insertBefore(sk, cv);
    cur = it.theme; if (S[cur].pixel) sk.style.imageRendering = cv.style.imageRendering = 'pixelated';
    scene = makeScene(cur, cv, { glass: glassRect, sky: sk });
    const b = S[cur].body, r = document.documentElement.style; r.setProperty('--bg1', b[0]); r.setProperty('--bg2', b[1]); r.setProperty('--bg3', b[2]);
    CosFx.noAmbient = true; last = 0; gk = 0; due = 0; op = ''; built = false; raf = requestAnimationFrame(loop);
    document.querySelectorAll('.bg').forEach(e => { e.style.display = 'none'; });   // Standard-Lichtflecken aus
  }
  function stop() {
    cancelAnimationFrame(raf); raf = 0; if (scene) scene.dispose(); if (cv) { cv.remove(); cv.width = cv.height = 0; } if (sk) { sk.remove(); sk.width = sk.height = 0; } cv = sk = null; scene = null; cur = null; CosFx.noAmbient = false;
    document.querySelectorAll('.bg').forEach(e => { e.style.display = ''; });
    const r = document.documentElement.style; r.removeProperty('--bg1'); r.removeProperty('--bg2'); r.removeProperty('--bg3');
  }
  return {
    S, scene: makeScene,   // scene: für Prüfskripte (Aufbau- und Zeichenzeit messen)
    apply(it) { start(it); },
    off() { stop(); },
    /* Vorschaubild: eigener, herangezoomter Bildausschnitt der Szene (füllt die Kachel) */
    thumb(it) {
      const d = Math.min(2, window.devicePixelRatio || 1), n = X.THUMB || 96, c = document.createElement('canvas'); c.className = 'cthumb bgT'; c.style.objectFit = 'cover';
      const sc = makeScene(it.theme, c, { w: n, h: n, px: d, thumb: true }); sc.draw(2.5, 0); sc.dispose();
      return c;
    },
    /* Vorschau: Spielfeld-Ausschnitt mit Glas und Früchten vor dem animierten Hintergrund */
    stage(box, it, set) {
      const wrap = document.createElement('div'); wrap.className = 'bgStage'; const c = document.createElement('canvas'); wrap.appendChild(c); box.appendChild(wrap);
      if (S[it.theme].pixel) c.style.imageRendering = 'pixelated';
      const sc = makeScene(it.theme, c, { unit: 560, glass: d => { const w = c.clientWidth * d, h = c.clientHeight * d, k = h * 0.8 / 420; return { x: w * 0.5 - 230 * k, y: h * 0.12 - 30 * k, w: 460 * k, h: 490 * k }; } });
      const over = document.createElement('canvas'); over.className = 'bgOver'; wrap.appendChild(over);
      let t0 = performance.now(), lastT = t0;
      const tick = now => {
        if (!c.isConnected) { sc.dispose(); return; } requestAnimationFrame(tick);
        if (now - lastT < 32 || !c.clientWidth) return; const dt = (now - lastT) / 1000; lastT = now;
        sc.draw(reduced() ? 0 : Math.max(0, now - t0) / 1000, reduced() ? 0 : Math.max(0, Math.min(0.1, dt)));
        if (over.width !== c.width) {   // Glas und Früchte (einmal)
          over.width = c.width; over.height = c.height; const o = over.getContext('2d'), w = c.width, h = c.height, k = h * 0.8 / 420;
          o.setTransform(k, 0, 0, k, w * 0.5 - 200 * k, h * 0.12);
          // Glas: das Design aus dem gezeigten Set (Pack testen), sonst das schlichte Standard-Glas
          const gi = set && set.glass && set.glass.mod ? set.glass : null, gm = gi && window.CosMods ? CosMods.get('glass') : null;
          let comp = null; if (gm && gm.compose) { try { comp = gm.compose(gi, 420, k); } catch (e) { comp = null; } }
          if (comp) comp.back(o);
          else {
            o.fillStyle = 'rgba(255,255,255,.06)'; o.fillRect(0, 0, 400, 420);
            o.strokeStyle = 'rgba(255,255,255,.55)'; o.lineWidth = 6; o.beginPath(); o.moveTo(0, 0); o.lineTo(0, 420); o.lineTo(400, 420); o.lineTo(400, 0); o.stroke();
          }
          [[9, 290, 362], [7, 110, 374], [5, 205, 386], [3, 40, 394], [6, 340, 270], [4, 160, 290], [8, 240, 230], [2, 70, 330]].forEach(([tt, x, y]) => X.drawFruitAt(o, tt, x, y, X.RADII_BASE[tt]));
          if (comp) comp.front(o);
          o.setTransform(1, 0, 0, 1, 0, 0); o.font = '700 ' + Math.round(h * 0.06) + 'px ' + X.FONT; o.textAlign = 'left'; o.fillStyle = '#fff'; o.strokeStyle = '#1b0f4a'; o.lineWidth = Math.round(h * 0.02); o.lineJoin = 'round';
          o.strokeText('2.945', w * 0.04, h * 0.1); o.fillText('2.945', w * 0.04, h * 0.1);
        }
      };
      requestAnimationFrame(tick);
      return 'replace';
    },
    css: '#bgCv,#bgSky{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;transition:opacity .6s}' +
      '.bgStage{position:relative;width:100%;height:260px;margin:0 0 8px;border-radius:16px;overflow:hidden}.pc .bgStage{height:340px}.bgStage canvas{position:absolute;inset:0;width:100%;height:100%}'
  };
});
