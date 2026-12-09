/* Cosmetics Welle 1 – Fusions-Effekte (Slot fusionFx).
   Jede Fusion ist ein kurzer Moment mit klarer Abfolge: Aufblitzen (Themen-Blitz, sehr kurz) → Ausbreiten (geformter Ring)
   → Ausklingen (Themen-Partikel mit eigenem Bewegungscharakter). Das Thema steckt in der FORM der vorgerenderten Bilder
   (Streusel, Pixel, Splitter, Blätter, Blasen …), nicht nur in der Farbe.
   Technik: alle Bilder einmal vorgerendert (Sprites), Partikel aus dem Pool des Spiels (X.fxEmit), höchstens MAX gleichzeitig,
   bei Last halbiert. Größe, Reichweite und Dauer wachsen mit Fruchtstufe und Combo; kleine Stufen sind nach etwa 0,5 s weg,
   große nach etwa 1 s. Eigene, größere Inszenierung beim Platzen zweier Wassermelonen.
   Nur Optik: keine Wirkung auf Punkte, Münzen, Sound, Haptik. */
CosMods.def('fusionFx', function (X) {
  'use strict';
  const { TAU, CosFx, FRUITS, RADII, hexA } = X;
  const MAX = 150, PI = Math.PI, rnd = Math.random;

  /* ---------- Sprite-Werkstatt: Zeichenraum −1…1, Licht von oben links ---------- */
  const SP = {};
  function sprite(key, px, draw) {
    let c = SP[key]; if (c) return c;
    c = SP[key] = document.createElement('canvas'); c.width = c.height = px;
    const g = c.getContext('2d'); g.translate(px / 2, px / 2); g.scale(px / 2, px / 2); g.lineJoin = g.lineCap = 'round'; draw(g); return c;
  }
  const stops = (q, st) => { for (let i = 0; i < st.length; i += 2) q.addColorStop(st[i], st[i + 1]); return q; };
  const lin = (g, x0, y0, x1, y1, st) => stops(g.createLinearGradient(x0, y0, x1, y1), st);
  const rad = (g, x, y, r, st) => stops(g.createRadialGradient(x, y, 0, x, y, r), st);
  const ch = h => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
  const mix = (a, b, t) => { const A = ch(a), B = ch(b); let s = '#'; for (let i = 0; i < 3; i++) s += ('0' + Math.round(A[i] + (B[i] - A[i]) * t).toString(16)).slice(-2); return s; };
  const lite = (c, t) => mix(c, '#ffffff', t), deep = (c, t) => mix(c, '#24093f', t);
  const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
  const oval = (g, x, y, rx, ry, rot) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); };
  const poly = (g, P) => { g.beginPath(); for (let i = 0; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); g.closePath(); };
  /* weicher Lichtring um Radius r (Breite ±w) */
  function halo(g, r, w, col, a) { const q = g.createRadialGradient(0, 0, Math.max(0, r - w), 0, 0, Math.min(1, r + w)); q.addColorStop(0, hexA(col, 0)); q.addColorStop(0.5, hexA(col, a)); q.addColorStop(1, hexA(col, 0)); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); }
  function starPath(g, n, r1, r0, rot) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (rot || 0) + i * PI / n, r = i % 2 ? r0 : r1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }
  /* Funkelstern: n Spitzen, dazwischen eingezogen */
  function glintPath(g, n, r, pinch) { g.beginPath(); g.moveTo(0, -r); for (let i = 0; i < n; i++) { const a = i * TAU / n - PI / 2, b = a + PI / n, e = a + TAU / n; g.quadraticCurveTo(Math.cos(b) * pinch, Math.sin(b) * pinch, Math.cos(e) * r, Math.sin(e) * r); } g.closePath(); }
  /* Strahl: schmale Raute von der Mitte nach oben */
  function spike(g, len, w, c0, c1) { g.beginPath(); g.moveTo(0, 0.02); g.lineTo(w, -len * 0.16); g.lineTo(0, -len); g.lineTo(-w, -len * 0.16); g.closePath(); g.fillStyle = lin(g, 0, 0, 0, -len, [0, c0, 1, c1]); g.fill(); }
  function spikes(g, n, len, w, c0, c1, rot) { for (let i = 0; i < n; i++) { g.save(); g.rotate((rot || 0) + i * TAU / n); spike(g, len, w, c0, c1); g.restore(); } }
  const shineDot = (g, x, y, rx, ry, rot) => { g.fillStyle = 'rgba(255,255,255,.9)'; oval(g, x, y, rx, ry, rot); g.fill(); };

  /* --- gemeinsame Bilder --- */
  const glow = col => sprite('gl' + col, 64, g => { g.fillStyle = rad(g, 0, 0, 1, [0, '#ffffff', 0.18, lite(col, 0.5), 0.45, hexA(col, 0.5), 1, hexA(col, 0)]); g.fillRect(-1, -1, 2, 2); });
  const soft = (col, a) => sprite('so' + col + a, 96, g => { g.fillStyle = rad(g, 0, 0, 1, [0, hexA(col, a), 0.5, hexA(col, a * 0.5), 1, hexA(col, 0)]); g.fillRect(-1, -1, 2, 2); });
  const glint = col => sprite('gt' + col, 64, g => { g.fillStyle = rad(g, 0, 0, 0.6, [0, hexA(col, 0.75), 1, hexA(col, 0)]); g.fillRect(-1, -1, 2, 2); glintPath(g, 4, 0.97, 0.1); g.fillStyle = rad(g, 0, 0, 1, [0, '#ffffff', 0.4, '#ffffff', 1, lite(col, 0.25)]); g.fill(); g.lineWidth = 0.035; g.strokeStyle = hexA(deep(col, 0.25), 0.55); g.stroke(); });
  /* Wolke aus weichen Ballen (Zuckerwatte, Frosthauch, Rauch, Nebel) */
  const cloud = (col, a, hi) => sprite('cl' + col + a, 128, g => {
    const r = X.rng(7);
    for (let i = 0; i < 8; i++) { const an = i * TAU / 7, d = i < 7 ? 0.36 + r() * 0.1 : 0, x = Math.cos(an) * d, y = Math.sin(an) * d, s = i < 7 ? 0.4 + r() * 0.14 : 0.62; g.fillStyle = rad(g, x, y, s, [0, hexA(col, a), 0.55, hexA(col, a * 0.7), 1, hexA(col, 0)]); disc(g, x, y, s); g.fill(); }
    if (hi) { g.fillStyle = rad(g, -0.22, -0.28, 0.55, [0, hexA(hi, 0.8), 1, hexA(hi, 0)]); disc(g, -0.22, -0.28, 0.55); g.fill(); }
  });

  /* --- Zucker: Streusel, Bonbons, Zuckerwatte, Pfefferminz-Wirbel, Perlenring --- */
  const Z = ['#ff6fa8', '#4fd0ac', '#ffc23d', '#8fa8ff', '#ff8f6b'];
  const sprinkle = col => sprite('zs' + col, 48, g => {
    g.beginPath(); g.moveTo(-0.58, -0.3); g.lineTo(0.58, -0.3); g.arc(0.58, 0, 0.3, -PI / 2, PI / 2); g.lineTo(-0.58, 0.3); g.arc(-0.58, 0, 0.3, PI / 2, -PI / 2); g.closePath();
    g.fillStyle = lin(g, 0, -0.3, 0, 0.3, [0, lite(col, 0.55), 0.5, col, 1, deep(col, 0.3)]); g.fill(); g.lineWidth = 0.1; g.strokeStyle = deep(col, 0.5); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.1; g.beginPath(); g.moveTo(-0.52, -0.12); g.lineTo(0.2, -0.12); g.stroke();
  });
  const bonbon = (a, b) => sprite('zb' + a + b, 64, g => {
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.4, 0); g.lineTo(s * 0.95, -0.44); g.quadraticCurveTo(s * 0.74, 0, s * 0.95, 0.44); g.closePath(); g.fillStyle = lin(g, 0, -0.44, 0, 0.44, [0, lite(b, 0.7), 1, b]); g.fill(); g.lineWidth = 0.07; g.strokeStyle = deep(b, 0.45); g.stroke(); g.lineWidth = 0.04; g.beginPath(); g.moveTo(s * 0.5, 0); g.lineTo(s * 0.82, -0.16); g.moveTo(s * 0.5, 0); g.lineTo(s * 0.82, 0.16); g.stroke(); }
    oval(g, 0, 0, 0.5, 0.42); g.save(); g.clip(); g.fillStyle = lin(g, -0.4, -0.45, 0.4, 0.45, [0, lite(a, 0.5), 0.5, a, 1, deep(a, 0.35)]); g.fillRect(-1, -1, 2, 2);
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.13; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 0.32 - 0.3, 0.5); g.lineTo(i * 0.32 + 0.3, -0.5); g.stroke(); } g.restore();
    oval(g, 0, 0, 0.5, 0.42); g.lineWidth = 0.08; g.strokeStyle = deep(a, 0.5); g.stroke(); shineDot(g, -0.2, -0.2, 0.14, 0.07, -0.6);
  });
  const mint = () => sprite('zw', 128, g => {
    disc(g, 0, 0, 0.88); g.save(); g.clip(); g.fillStyle = '#fff5fa'; g.fillRect(-1, -1, 2, 2); g.fillStyle = '#ff6fa8';
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + 0.5) * 0.55, Math.sin(a + 0.5) * 0.55, Math.cos(a + 0.9) * 1.2, Math.sin(a + 0.9) * 1.2); g.lineTo(Math.cos(a + 1.42) * 1.2, Math.sin(a + 1.42) * 1.2); g.quadraticCurveTo(Math.cos(a + 1.0) * 0.55, Math.sin(a + 1.0) * 0.55, 0, 0); g.fill(); }
    g.fillStyle = lin(g, -0.7, -0.7, 0.7, 0.7, [0, 'rgba(255,255,255,.5)', 0.5, 'rgba(255,255,255,0)', 1, 'rgba(150,20,90,.3)']); g.fillRect(-1, -1, 2, 2); g.restore();
    disc(g, 0, 0, 0.88); g.lineWidth = 0.07; g.strokeStyle = '#c2407c'; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 0.07; g.beginPath(); g.arc(0, 0, 0.7, PI * 1.1, PI * 1.4); g.stroke();
  });
  const pearlRing = () => sprite('zr', 256, g => {
    g.strokeStyle = 'rgba(255,190,220,.5)'; g.lineWidth = 0.07; disc(g, 0, 0, 0.8); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.02; g.stroke();
    for (let i = 0; i < 24; i++) { const a = i * TAU / 24, x = Math.cos(a) * 0.8, y = Math.sin(a) * 0.8, col = Z[i % 4], r = i % 2 ? 0.045 : 0.07; g.fillStyle = rad(g, x - r * 0.35, y - r * 0.35, r * 1.4, [0, '#ffffff', 0.3, lite(col, 0.3), 1, deep(col, 0.25)]); disc(g, x, y, r); g.fill(); g.lineWidth = 0.012; g.strokeStyle = deep(col, 0.5); g.stroke(); }
  });

  /* --- Retro: Pixel-Blöcke, Pixel-Münze, Plus-Funken, Raster-Ring, Pixel-Stern --- */
  const INK = '#160a2e', RC = ['#ff4d4d', '#ffd23f', '#4dd2ff', '#6bff95'];
  const pixel = col => sprite('rp' + col, 48, g => {
    g.fillStyle = INK; g.fillRect(-0.9, -0.9, 1.8, 1.8); g.fillStyle = col; g.fillRect(-0.7, -0.7, 1.4, 1.4);
    g.fillStyle = lite(col, 0.6); g.fillRect(-0.7, -0.7, 1.4, 0.35); g.fillRect(-0.7, -0.7, 0.35, 1.4); g.fillStyle = deep(col, 0.42); g.fillRect(-0.7, 0.35, 1.4, 0.35); g.fillRect(0.35, -0.35, 0.35, 1.05);
  });
  function bitmap(g, rows, pal) { const n = rows.length, s = 1.8 / n; for (let y = 0; y < n; y++) for (let x = 0; x < rows[y].length; x++) { const k = rows[y].charCodeAt(x) - 48; if (k > 0 && pal[k]) { g.fillStyle = pal[k]; g.fillRect(-0.9 + x * s, -0.9 + y * s, s + 0.012, s + 0.012); } } }
  const pxCoin = () => sprite('rc', 48, g => bitmap(g, ['..1111..', '.133221.', '13244221', '13244221', '12244241', '12244241', '.122441.', '..1111..'], [0, INK, '#ffc21a', '#fff3a8', '#c97a00']));
  const pxPlus = col => sprite('rx' + col, 40, g => bitmap(g, ['..1..', '..2..', '12321', '..2..', '..1..'], [0, col, lite(col, 0.5), '#ffffff']));
  const pxHeart = () => sprite('rh', 48, g => bitmap(g, ['.11.11.', '1321221', '1322221', '1222221', '.12221.', '..121..', '...1...'], [0, INK, '#ff4d6d', '#ffc2cf']));
  const pxBurst = col => sprite('rb' + col, 104, g => {
    const n = 13, s = 1.9 / n, m = 6;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = x - m, dy = y - m, ax = Math.abs(dx), ay = Math.abs(dy), d = Math.max(ax, ay); let c = null;
      if (d <= 1) c = '#ffffff'; else if (dx === 0 || dy === 0) c = d <= 3 ? '#fff3a8' : d <= 5 ? col : deep(col, 0.3); else if (ax === ay) c = d <= 2 ? '#fff3a8' : d <= 4 ? col : null;
      if (c) { g.fillStyle = c; g.fillRect(-0.95 + x * s + s * 0.06, -0.95 + y * s + s * 0.06, s * 0.88, s * 0.88); }
    }
  });
  const pxRing = col => sprite('rr' + col, 192, g => {
    const n = 40, s = 2 / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - 19.5, y - 19.5); if (d > 14.9 && d < 17.2) { g.fillStyle = hexA(INK, 0.55); g.fillRect(-1 + x * s + s * 0.3, -1 + y * s + s * 0.3, s * 0.84, s * 0.84); g.fillStyle = d > 16.2 ? col : lite(col, 0.6); g.fillRect(-1 + x * s + s * 0.08, -1 + y * s + s * 0.08, s * 0.84, s * 0.84); } }
  });

  /* --- Eis: Kristallsplitter, Schneestern, Frosthauch, Frostring, Eisstern --- */
  const ICE = ['#bfefff', '#8fd6f5', '#e8fbff'], ICE_D = '#3b86c4';
  const shardPts = v => v ? [[0.95, 0.05], [0.2, -0.42], [-0.6, -0.3], [-0.92, 0.05], [-0.4, 0.38], [0.3, 0.3]] : [[0.98, 0], [0.1, -0.3], [-0.9, -0.1], [-0.7, 0.2], [0.15, 0.28]];
  const shard = (col, v) => sprite('es' + col + v, 64, g => {
    const P = shardPts(v); poly(g, P); g.fillStyle = lin(g, 0, -0.42, 0, 0.4, [0, '#ffffff', 0.5, col, 1, mix(col, ICE_D, 0.5)]); g.fill();
    g.save(); poly(g, P); g.clip(); g.fillStyle = hexA(ICE_D, 0.3); g.beginPath(); g.moveTo(P[0][0], P[0][1]); g.lineTo(-0.95, 0.03); g.lineTo(-1, 1); g.lineTo(1, 1); g.closePath(); g.fill(); g.restore();
    poly(g, P); g.lineWidth = 0.07; g.strokeStyle = ICE_D; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 0.06; g.beginPath(); g.moveTo(P[0][0] - 0.12, P[0][1]); g.lineTo(-0.72, 0.03); g.stroke();
  });
  const flake = () => sprite('ef', 64, g => {
    const arms = () => { for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -0.86); g.moveTo(0, -0.4); g.lineTo(0.22, -0.6); g.moveTo(0, -0.4); g.lineTo(-0.22, -0.6); g.moveTo(0, -0.64); g.lineTo(0.15, -0.79); g.moveTo(0, -0.64); g.lineTo(-0.15, -0.79); g.stroke(); } };
    g.strokeStyle = ICE_D; g.lineWidth = 0.21; arms(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.1; arms(); g.fillStyle = '#dff6ff'; disc(g, 0, 0, 0.13); g.fill();
  });
  const frostRing = () => sprite('er', 256, g => {
    const r = X.rng(11); halo(g, 0.8, 0.16, '#9ad8ff', 0.4); g.strokeStyle = '#f2fcff'; g.lineWidth = 0.026; disc(g, 0, 0, 0.8); g.stroke();
    for (let i = 0; i < 42; i++) { const a = i * TAU / 42 + r() * 0.06, l = i % 6 === 0 ? 0.17 : 0.04 + r() * 0.09, w = 0.016 + l * 0.12; g.save(); g.rotate(a); g.fillStyle = i % 3 ? '#ffffff' : '#cfefff'; g.beginPath(); g.moveTo(0.79, -w); g.lineTo(0.8 + l, 0); g.lineTo(0.79, w); g.closePath(); g.fill();
      if (i % 6 === 0) { g.strokeStyle = '#ffffff'; g.lineWidth = 0.014; g.beginPath(); g.moveTo(0.86, 0); g.lineTo(0.92, -0.045); g.moveTo(0.86, 0); g.lineTo(0.92, 0.045); g.stroke(); } g.restore(); }
  });
  const iceStar = () => sprite('ex', 192, g => {
    g.fillStyle = rad(g, 0, 0, 0.7, [0, 'rgba(255,255,255,.95)', 0.25, 'rgba(190,240,255,.6)', 1, 'rgba(150,220,255,0)']); g.fillRect(-1, -1, 2, 2);
    spikes(g, 6, 0.98, 0.07, '#ffffff', 'rgba(170,225,255,0)', 0); spikes(g, 6, 0.5, 0.05, '#ffffff', 'rgba(190,235,255,0)', PI / 6);
  });

  /* --- Dschungel: Blätter, Flügelsamen, Blüte, Rankenring, Blattrosette --- */
  const LEAF = ['#58c94a', '#2f9e44', '#9be05a'];
  function leafPath(g) { g.beginPath(); g.moveTo(-0.9, 0.05); g.bezierCurveTo(-0.5, -0.62, 0.45, -0.5, 0.92, 0); g.bezierCurveTo(0.45, 0.5, -0.4, 0.52, -0.9, 0.05); g.closePath(); }
  function leafDraw(g, col, lw) {
    leafPath(g); g.fillStyle = lin(g, 0, -0.5, 0, 0.5, [0, lite(col, 0.45), 0.5, col, 1, deep(col, 0.35)]); g.fill(); g.lineWidth = lw; g.strokeStyle = deep(col, 0.55); g.stroke();
    g.strokeStyle = hexA(deep(col, 0.6), 0.8); g.lineWidth = lw * 0.7; g.beginPath(); g.moveTo(-0.85, 0.04); g.quadraticCurveTo(0, -0.06, 0.85, 0); g.stroke();
    g.lineWidth = lw * 0.5; for (let i = 0; i < 4; i++) { const x = -0.5 + i * 0.32; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 0.2, -0.26 + i * 0.03); g.moveTo(x, 0); g.lineTo(x + 0.2, 0.27 - i * 0.03); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = lw * 0.7; g.beginPath(); g.moveTo(-0.5, -0.22); g.quadraticCurveTo(0, -0.4, 0.45, -0.2); g.stroke();
  }
  const leafA = col => sprite('dl' + col, 64, g => { g.translate(0.06, 0); leafDraw(g, col, 0.07); });
  const leafB = col => sprite('dm' + col, 64, g => {   // breites Blatt mit Einschnitten (Monstera)
    g.beginPath(); g.moveTo(-0.78, 0); g.bezierCurveTo(-0.82, -0.78, 0.3, -0.88, 0.92, 0); g.bezierCurveTo(0.3, 0.88, -0.82, 0.78, -0.78, 0); g.closePath();
    g.fillStyle = lin(g, -0.5, -0.8, 0.5, 0.8, [0, lite(col, 0.45), 0.5, col, 1, deep(col, 0.4)]); g.fill(); g.lineWidth = 0.07; g.strokeStyle = deep(col, 0.55); g.stroke();
    g.globalCompositeOperation = 'destination-out'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = -0.34 + i * 0.36; g.beginPath(); g.moveTo(x - 0.04, s * 0.95); g.lineTo(x + 0.1, s * 0.22); g.lineTo(x + 0.24, s * 0.95); g.closePath(); g.fill(); } g.globalCompositeOperation = 'source-over';
    g.strokeStyle = hexA(deep(col, 0.6), 0.85); g.lineWidth = 0.06; g.beginPath(); g.moveTo(-0.74, 0); g.lineTo(0.8, 0); g.stroke();
  });
  const seed = () => sprite('ds', 48, g => {
    g.beginPath(); g.moveTo(-0.3, -0.05); g.bezierCurveTo(0.1, -0.62, 0.8, -0.52, 0.93, -0.1); g.bezierCurveTo(0.6, 0.27, 0.1, 0.22, -0.3, 0.16); g.closePath(); g.fillStyle = lin(g, -0.3, 0, 0.9, 0, [0, '#d9b877', 1, 'rgba(244,226,170,.85)']); g.fill(); g.lineWidth = 0.06; g.strokeStyle = '#8a6a2f'; g.stroke();
    g.lineWidth = 0.035; g.beginPath(); g.moveTo(-0.2, 0); g.quadraticCurveTo(0.3, -0.3, 0.8, -0.14); g.moveTo(-0.1, 0.08); g.quadraticCurveTo(0.3, -0.05, 0.7, 0.05); g.stroke();
    oval(g, -0.5, 0.08, 0.38, 0.27, 0.2); g.fillStyle = rad(g, -0.6, 0, 0.5, [0, '#c98f45', 1, '#6b3f12']); g.fill(); g.lineWidth = 0.06; g.strokeStyle = '#4a2a0a'; g.stroke();
  });
  const flower = col => sprite('df' + col, 64, g => {
    for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); g.beginPath(); g.moveTo(0, -0.1); g.bezierCurveTo(-0.55, -0.4, -0.4, -1.0, 0, -0.9); g.bezierCurveTo(0.4, -1.0, 0.55, -0.4, 0, -0.1); g.fillStyle = lin(g, 0, -0.95, 0, -0.1, [0, lite(col, 0.3), 0.55, col, 1, deep(col, 0.3)]); g.fill(); g.lineWidth = 0.05; g.strokeStyle = deep(col, 0.5); g.stroke(); g.restore(); }
    disc(g, 0, 0, 0.2); g.fillStyle = rad(g, -0.05, -0.05, 0.24, [0, '#fff6a8', 1, '#ffb400']); g.fill(); g.lineWidth = 0.04; g.strokeStyle = '#b36b00'; g.stroke();
  });
  const vineRing = () => sprite('dr', 256, g => {
    g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i * TAU / 120, r = 0.8 + Math.sin(a * 9) * 0.02; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath();
    g.strokeStyle = '#1f7a35'; g.lineWidth = 0.05; g.stroke(); g.strokeStyle = '#9be86f'; g.lineWidth = 0.018; g.stroke();
    for (let i = 0; i < 14; i++) { g.save(); g.rotate(i * TAU / 14); g.translate(0.8, 0); g.rotate(i % 2 ? 0.55 : PI - 0.55); g.translate(0.11, 0); g.scale(0.12, 0.12); leafDraw(g, LEAF[i % 3], 0.14); g.restore(); }
  });
  const rosette = () => sprite('dx', 160, g => {
    g.fillStyle = rad(g, 0, 0, 0.9, [0, 'rgba(244,255,170,.95)', 0.4, 'rgba(150,230,90,.45)', 1, 'rgba(90,200,70,0)']); g.fillRect(-1, -1, 2, 2);
    for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * TAU / 8); g.translate(0.52, 0); g.scale(0.4, 0.4); leafDraw(g, LEAF[i % 3], 0.1); g.restore(); }
    disc(g, 0, 0, 0.14); g.fillStyle = '#f4ffb0'; g.fill();
  });

  /* --- Tiefsee: Blasen, Leuchtplankton, Sonar-Ring, Qualle --- */
  const bubble = v => sprite('tb' + v, 64, g => {
    const r = 0.86; disc(g, 0, 0, r); g.fillStyle = rad(g, 0.1, 0.12, r * 1.05, [0, 'rgba(150,235,255,.04)', 0.6, 'rgba(140,230,255,.16)', 0.88, 'rgba(170,240,255,.5)', 1, 'rgba(235,252,255,.95)']); g.fill();
    g.lineWidth = 0.05; g.strokeStyle = 'rgba(24,96,150,.6)'; g.stroke(); disc(g, 0, 0, r - 0.05); g.strokeStyle = 'rgba(240,253,255,.95)'; g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = v ? 0.16 : 0.13; g.beginPath(); g.arc(0, 0, r * 0.62, PI * 1.08, PI * 1.42); g.stroke();
    g.strokeStyle = 'rgba(190,255,245,.75)'; g.lineWidth = 0.06; g.beginPath(); g.arc(0, 0, r * 0.68, PI * 0.12, PI * 0.38); g.stroke();
    if (!v) { g.fillStyle = '#ffffff'; disc(g, 0.02, -0.56, 0.05); g.fill(); }
  });
  const sonar = () => sprite('tr', 256, g => {
    halo(g, 0.74, 0.24, '#5ae6ff', 0.42); g.strokeStyle = '#e9fdff'; g.lineWidth = 0.026; disc(g, 0, 0, 0.8); g.stroke(); g.strokeStyle = 'rgba(190,250,255,.6)'; g.lineWidth = 0.014; disc(g, 0, 0, 0.64); g.stroke();
    g.strokeStyle = 'rgba(190,250,255,.35)'; disc(g, 0, 0, 0.5); g.stroke();
  });
  const jelly = col => sprite('tj' + col, 64, g => {
    g.fillStyle = rad(g, 0, -0.2, 0.95, [0, hexA(col, 0.5), 1, hexA(col, 0)]); g.fillRect(-1, -1, 2, 2);
    g.strokeStyle = hexA(lite(col, 0.45), 0.9); g.lineWidth = 0.06; for (let i = 0; i < 4; i++) { const x = -0.36 + i * 0.24; g.beginPath(); g.moveTo(x, -0.05); g.bezierCurveTo(x - 0.15, 0.3, x + 0.15, 0.5, x + (i % 2 ? 0.08 : -0.08), 0.9); g.stroke(); }
    g.beginPath(); g.moveTo(-0.6, -0.05); g.bezierCurveTo(-0.62, -0.88, 0.62, -0.88, 0.6, -0.05); g.quadraticCurveTo(0.45, 0.1, 0.3, -0.03); g.quadraticCurveTo(0.15, 0.1, 0, -0.03); g.quadraticCurveTo(-0.15, 0.1, -0.3, -0.03); g.quadraticCurveTo(-0.45, 0.1, -0.6, -0.05); g.closePath();
    g.fillStyle = lin(g, -0.3, -0.8, 0.3, 0.1, [0, '#ffffff', 0.4, lite(col, 0.45), 1, hexA(col, 0.85)]); g.fill(); g.lineWidth = 0.05; g.strokeStyle = hexA(deep(col, 0.35), 0.8); g.stroke(); shineDot(g, -0.22, -0.48, 0.14, 0.07, -0.6);
  });

  /* --- Sakura: Blütenblätter, Blüte, Tusche-Kreis (Enso), Tuschetropfen --- */
  const PETAL = ['#ffb7cf', '#ffd3e0', '#fff1f5', '#ff8fb5'];
  function petalPath(g) { g.beginPath(); g.moveTo(-0.85, 0); g.bezierCurveTo(-0.5, -0.62, 0.35, -0.72, 0.82, -0.22); g.lineTo(0.62, 0); g.lineTo(0.82, 0.22); g.bezierCurveTo(0.35, 0.72, -0.5, 0.62, -0.85, 0); g.closePath(); }
  const petal = col => sprite('sp' + col, 64, g => {
    g.translate(0.1, 0); petalPath(g); g.fillStyle = lin(g, -0.85, 0, 0.8, 0, [0, mix(col, '#ff5c93', 0.55), 0.45, col, 1, lite(col, 0.6)]); g.fill(); g.lineWidth = 0.06; g.strokeStyle = mix(col, '#c2336f', 0.6); g.stroke();
    g.strokeStyle = 'rgba(214,74,133,.45)'; g.lineWidth = 0.035; g.beginPath(); g.moveTo(-0.75, 0); g.lineTo(0.4, 0); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; oval(g, 0.15, -0.25, 0.28, 0.1, -0.25); g.fill();
  });
  const blossom = () => sprite('sb', 128, g => {
    for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5 - PI / 2); g.translate(0.5, 0); g.scale(0.5, 0.5); petalPath(g); g.fillStyle = lin(g, -0.85, 0, 0.8, 0, [0, '#ff7fae', 0.5, '#ffc2d6', 1, '#fff3f7']); g.fill(); g.lineWidth = 0.1; g.strokeStyle = '#d6588c'; g.stroke(); g.restore(); }
    g.strokeStyle = '#e0508a'; g.lineWidth = 0.025; for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + 0.2, r = i % 2 ? 0.3 : 0.22; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); g.fillStyle = '#ffd95e'; disc(g, Math.cos(a) * r, Math.sin(a) * r, 0.035); g.fill(); }
    disc(g, 0, 0, 0.08); g.fillStyle = '#ff6f9f'; g.fill();
  });
  const enso = () => sprite('sr', 256, g => {
    const stroke = (col, a, off) => { const r = X.rng(5); g.fillStyle = hexA(col, a); for (let i = 0; i < 320; i++) { const u = i / 320, ang = -2.0 + u * TAU * 0.94, w = 0.07 * (1 - u * 0.72) * (0.8 + r() * 0.4), rr = 0.79 + (r() - 0.5) * 0.02; if (u > 0.55 && r() < (u - 0.55) * 1.5) continue; disc(g, Math.cos(ang) * rr + off, Math.sin(ang) * rr + off, w); g.fill(); } };
    stroke('#7a1f52', 0.8, 0.022); stroke('#ffe3ec', 1, 0);
    const r = X.rng(8); for (let i = 0; i < 18; i++) { const a = r() * TAU, d = 0.88 + r() * 0.1, s = 0.01 + r() * 0.028; g.fillStyle = i % 3 ? '#ffe3ec' : '#ff9cc0'; disc(g, Math.cos(a) * d, Math.sin(a) * d, s); g.fill(); }
  });
  const blot = col => sprite('si' + col, 32, g => { g.fillStyle = col; disc(g, 0, 0, 0.55); g.fill(); disc(g, 0.55, -0.35, 0.2); g.fill(); disc(g, -0.5, 0.5, 0.14); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; disc(g, -0.18, -0.2, 0.14); g.fill(); });

  /* --- Geister: Nebelwirbel, Irrlichter, Gespenst, Nebelring, Kürbis --- */
  const mistSwirl = () => sprite('gm', 160, g => {
    for (let k = 0; k < 3; k++) for (let i = 0; i < 26; i++) { const s = i / 26, a = k * TAU / 3 + s * 3.6, d = 0.08 + s * 0.72, x = Math.cos(a) * d, y = Math.sin(a) * d, rr = 0.21 * (1 - s * 0.55); g.fillStyle = rad(g, x, y, rr, [0, 'rgba(236,226,255,' + (0.42 * (1 - s * 0.7)).toFixed(3) + ')', 1, 'rgba(180,150,255,0)']); disc(g, x, y, rr); g.fill(); }
  });
  const wisp = col => sprite('gw' + col, 64, g => {
    g.fillStyle = rad(g, 0, 0.2, 0.95, [0, hexA(col, 0.55), 1, hexA(col, 0)]); g.fillRect(-1, -1, 2, 2);
    g.beginPath(); g.moveTo(0.05, -0.9); g.bezierCurveTo(0.5, -0.3, 0.55, 0.15, 0.42, 0.38); g.bezierCurveTo(0.3, 0.72, -0.3, 0.72, -0.42, 0.38); g.bezierCurveTo(-0.6, -0.05, -0.1, -0.35, 0.05, -0.9); g.closePath();
    g.fillStyle = lin(g, 0, -0.9, 0, 0.6, [0, hexA(col, 0.9), 0.5, lite(col, 0.45), 1, '#ffffff']); g.fill(); g.lineWidth = 0.05; g.strokeStyle = hexA(deep(col, 0.4), 0.7); g.stroke();
    g.fillStyle = '#ffffff'; oval(g, 0, 0.3, 0.2, 0.24); g.fill();
  });
  const ghost = () => sprite('gg', 64, g => {
    g.beginPath(); g.moveTo(-0.62, 0.7); g.lineTo(-0.62, -0.1); g.bezierCurveTo(-0.62, -0.95, 0.62, -0.95, 0.62, -0.1); g.lineTo(0.62, 0.7); g.quadraticCurveTo(0.46, 0.42, 0.31, 0.7); g.quadraticCurveTo(0.155, 0.92, 0, 0.7); g.quadraticCurveTo(-0.155, 0.42, -0.31, 0.7); g.quadraticCurveTo(-0.46, 0.92, -0.62, 0.7); g.closePath();
    g.fillStyle = lin(g, -0.5, -0.8, 0.5, 0.8, [0, '#ffffff', 0.55, '#ece4ff', 1, '#b9a3f0']); g.fill(); g.lineWidth = 0.08; g.strokeStyle = '#5b3ea6'; g.stroke();
    g.fillStyle = 'rgba(255,140,190,.5)'; oval(g, -0.4, 0.02, 0.1, 0.06); g.fill(); oval(g, 0.4, 0.02, 0.1, 0.06); g.fill();
    g.fillStyle = '#2a1846'; oval(g, -0.22, -0.2, 0.1, 0.14); g.fill(); oval(g, 0.22, -0.2, 0.1, 0.14); g.fill(); oval(g, 0, 0.14, 0.08, 0.1); g.fill();
    g.fillStyle = '#ffffff'; disc(g, -0.25, -0.25, 0.04); g.fill(); disc(g, 0.19, -0.25, 0.04); g.fill();
  });
  const fogRing = () => sprite('gr', 256, g => {
    const r = X.rng(3); for (let i = 0; i < 90; i++) { const a = r() * TAU, d = 0.78 + (r() - 0.5) * 0.1, s = 0.06 + r() * 0.1, al = (0.2 + r() * 0.3) * (0.6 + 0.4 * Math.sin(a * 3)), x = Math.cos(a) * d, y = Math.sin(a) * d; g.fillStyle = rad(g, x, y, s, [0, 'rgba(226,212,255,' + al.toFixed(3) + ')', 1, 'rgba(180,150,255,0)']); disc(g, x, y, s); g.fill(); }
    g.strokeStyle = 'rgba(244,236,255,.75)'; g.lineWidth = 0.02; disc(g, 0, 0, 0.8); g.stroke();
  });
  const pumpkin = () => sprite('gp', 64, g => {
    g.fillStyle = '#3f8a2e'; g.strokeStyle = '#1f5216'; g.lineWidth = 0.05; g.beginPath(); g.moveTo(-0.06, -0.5); g.quadraticCurveTo(-0.05, -0.8, 0.16, -0.86); g.lineTo(0.22, -0.72); g.quadraticCurveTo(0.1, -0.66, 0.1, -0.5); g.closePath(); g.fill(); g.stroke();
    for (const dx of [-0.36, 0.36, 0]) { oval(g, dx, 0.1, dx ? 0.42 : 0.4, 0.62); g.fillStyle = rad(g, dx - 0.15, -0.2, 0.8, [0, '#ffc266', 0.45, '#f58a1a', 1, '#b84a00']); g.fill(); g.lineWidth = 0.06; g.strokeStyle = '#7a2e00'; g.stroke(); }
    g.fillStyle = '#ffe98a'; g.strokeStyle = '#5c1f00'; g.lineWidth = 0.035;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.12, -0.02); g.lineTo(s * 0.4, -0.08); g.lineTo(s * 0.28, -0.3); g.closePath(); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(-0.4, 0.22); g.lineTo(-0.2, 0.3); g.lineTo(-0.1, 0.22); g.lineTo(0, 0.32); g.lineTo(0.1, 0.22); g.lineTo(0.2, 0.3); g.lineTo(0.4, 0.22); g.quadraticCurveTo(0, 0.62, -0.4, 0.22); g.closePath(); g.fill(); g.stroke();
    shineDot(g, -0.34, -0.28, 0.12, 0.06, -0.7);
  });

  /* --- Neon: Leuchtröhren-Ring, Nachleuchten, Glitch-Streifen, Leuchtstriche, Neon-Formen, Linsenblitz --- */
  const NM = '#ff2bd6', NC = '#25e8ff';
  const tube = col => sprite('nr' + col, 256, g => { halo(g, 0.8, 0.2, col, 0.55); disc(g, 0, 0, 0.8); g.strokeStyle = hexA(col, 0.95); g.lineWidth = 0.06; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.022; g.stroke(); });
  const afterglow = col => sprite('na' + col, 128, g => halo(g, 0.7, 0.3, col, 0.45));
  const dash = col => sprite('nd' + col, 48, g => { g.beginPath(); g.moveTo(-0.6, 0); g.lineTo(0.6, 0); g.strokeStyle = hexA(col, 0.35); g.lineWidth = 0.56; g.stroke(); g.strokeStyle = col; g.lineWidth = 0.26; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.1; g.stroke(); });
  const glitch = v => sprite('ng' + v, 96, g => {
    const bar = (x, y, w, h) => { g.fillStyle = hexA(NC, 0.9); g.fillRect(x - 0.06, y - 0.035, w, h); g.fillStyle = hexA(NM, 0.9); g.fillRect(x + 0.06, y + 0.035, w, h); g.fillStyle = '#ffffff'; g.fillRect(x, y, w, h); };
    if (v === 0) { bar(-0.9, -0.09, 1.8, 0.18); g.clearRect(-0.42, -0.3, 0.07, 0.6); g.clearRect(0.2, -0.3, 0.04, 0.6); g.clearRect(0.55, -0.3, 0.1, 0.6); }
    else if (v === 1) { bar(-0.9, -0.3, 1.1, 0.12); bar(-0.3, 0.02, 1.2, 0.16); bar(-0.7, 0.34, 0.5, 0.08); }
    else { bar(-0.5, -0.4, 1.0, 0.8); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.55)'; for (let y = -0.44; y < 0.5; y += 0.16) g.fillRect(-1, y, 2, 0.07); g.globalCompositeOperation = 'source-over'; }
  });
  const neonShape = (col, n) => sprite('ns' + col + n, 64, g => { starPath(g, n, 0.66, 0.66 * Math.cos(PI / n), -PI / 2); g.strokeStyle = hexA(col, 0.35); g.lineWidth = 0.34; g.stroke(); g.strokeStyle = col; g.lineWidth = 0.15; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.055; g.stroke(); });
  const flare = () => sprite('nx', 256, g => {
    g.save(); g.scale(1, 0.13); g.fillStyle = rad(g, 0, 0, 1, [0, '#ffffff', 0.2, 'rgba(255,190,245,.9)', 0.55, hexA(NM, 0.45), 1, hexA(NM, 0)]); disc(g, 0, 0, 1); g.fill(); g.restore();
    g.save(); g.scale(0.07, 0.55); g.fillStyle = rad(g, 0, 0, 1, [0, '#ffffff', 0.4, hexA(NC, 0.6), 1, hexA(NC, 0)]); disc(g, 0, 0, 1); g.fill(); g.restore();
    g.fillStyle = rad(g, 0, 0, 0.34, [0, '#ffffff', 0.35, hexA(NC, 0.7), 1, hexA(NC, 0)]); disc(g, 0, 0, 0.34); g.fill();
  });

  /* --- Vulkan: Glutfunken mit Schweif, Lavatropfen, Asche, Rauch, Feuerring, Glutkern, Lavabrocken --- */
  const ember = col => sprite('ve' + col, 64, g => {
    g.beginPath(); g.moveTo(0.62, -0.2); g.quadraticCurveTo(-0.2, -0.12, -0.96, 0); g.quadraticCurveTo(-0.2, 0.12, 0.62, 0.2); g.closePath(); g.fillStyle = lin(g, -0.96, 0, 0.62, 0, [0, 'rgba(200,30,0,0)', 0.45, 'rgba(240,70,0,.75)', 1, col]); g.fill();
    g.fillStyle = rad(g, 0.62, 0, 0.36, [0, '#ffffff', 0.35, '#ffe28a', 0.7, col, 1, hexA(col, 0)]); disc(g, 0.62, 0, 0.36); g.fill();
  });
  const lava = () => sprite('vl', 64, g => {   // glühender Tropfen: Spitze oben, weicher Schein, keine harten Kanten
    g.fillStyle = rad(g, 0, 0.12, 1, [0, 'rgba(255,140,20,.6)', 0.65, 'rgba(255,90,0,.25)', 1, 'rgba(255,90,0,0)']); g.fillRect(-1, -1, 2, 2);
    g.beginPath(); g.moveTo(0, -0.86); g.bezierCurveTo(0.16, -0.42, 0.62, -0.12, 0.62, 0.26); g.bezierCurveTo(0.62, 0.62, 0.34, 0.86, 0, 0.86); g.bezierCurveTo(-0.34, 0.86, -0.62, 0.62, -0.62, 0.26); g.bezierCurveTo(-0.62, -0.12, -0.16, -0.42, 0, -0.86); g.closePath();
    g.fillStyle = rad(g, -0.14, 0.14, 0.9, [0, '#fffbe0', 0.2, '#ffe066', 0.5, '#ff9a1a', 0.82, '#f04a00', 1, '#b82400']); g.fill(); g.lineWidth = 0.07; g.strokeStyle = '#8a1a00'; g.stroke();
    g.fillStyle = 'rgba(120,20,0,.45)'; oval(g, 0.26, 0.5, 0.2, 0.09, -0.6); g.fill(); shineDot(g, -0.22, 0.08, 0.1, 0.16, 0.3);
  });
  const ash = v => sprite('va' + v, 32, g => { const P = v ? [[-0.7, -0.2], [0.1, -0.7], [0.75, -0.1], [0.3, 0.65], [-0.5, 0.5]] : [[-0.6, -0.5], [0.6, -0.4], [0.7, 0.3], [-0.1, 0.7], [-0.75, 0.1]]; poly(g, P); g.fillStyle = lin(g, -0.7, -0.7, 0.7, 0.7, [0, '#6a5252', 1, '#2a1c1e']); g.fill(); g.lineWidth = 0.12; g.strokeStyle = '#ff8a2a'; g.beginPath(); g.moveTo(P[0][0], P[0][1]); g.lineTo(P[1][0], P[1][1]); g.lineTo(P[2][0], P[2][1]); g.stroke(); });
  const fireRing = () => sprite('vr', 256, g => {
    const r = X.rng(9); halo(g, 0.8, 0.2, '#ff5a00', 0.5);
    for (let i = 0; i < 30; i++) { const a = i * TAU / 30 + r() * 0.1, l = 0.08 + r() * 0.16, w = 0.07; g.save(); g.rotate(a); g.beginPath(); g.moveTo(0.74, -w); g.quadraticCurveTo(0.74 + l * 0.5, -w * 0.9, 0.74 + l, (r() - 0.5) * 0.04); g.quadraticCurveTo(0.74 + l * 0.5, w * 0.9, 0.74, w); g.closePath(); g.fillStyle = lin(g, 0.74, 0, 0.74 + l, 0, [0, '#ffe07a', 0.5, '#ff8a1a', 1, 'rgba(230,40,0,0)']); g.fill(); g.restore(); }
    g.strokeStyle = 'rgba(255,130,20,.85)'; g.lineWidth = 0.075; disc(g, 0, 0, 0.77); g.stroke(); g.strokeStyle = '#fff1b8'; g.lineWidth = 0.028; g.stroke();
  });
  const hotCore = () => sprite('vx', 192, g => { g.fillStyle = rad(g, 0, 0, 0.9, [0, '#ffffff', 0.22, '#fff0a0', 0.45, 'rgba(255,150,30,.8)', 0.75, 'rgba(240,60,0,.35)', 1, 'rgba(200,30,0,0)']); g.fillRect(-1, -1, 2, 2); spikes(g, 12, 0.95, 0.05, 'rgba(255,255,255,.9)', 'rgba(255,120,20,0)', 0.2); });
  const rock = v => sprite('vk' + v, 64, g => {
    g.fillStyle = rad(g, 0, 0, 1, [0, 'rgba(255,110,20,.5)', 1, 'rgba(255,90,0,0)']); g.fillRect(-1, -1, 2, 2);
    const P = v ? [[-0.6, -0.5], [0.2, -0.72], [0.72, -0.2], [0.55, 0.5], [-0.2, 0.7], [-0.72, 0.15]] : [[-0.4, -0.7], [0.5, -0.55], [0.75, 0.1], [0.2, 0.7], [-0.6, 0.5], [-0.75, -0.2]];
    poly(g, P); g.fillStyle = lin(g, -0.6, -0.7, 0.6, 0.7, [0, '#6b4a42', 0.5, '#3a2622', 1, '#1c0f0d']); g.fill(); g.lineWidth = 0.07; g.strokeStyle = '#140908'; g.stroke();
    g.strokeStyle = '#ff7a1a'; g.lineWidth = 0.09; g.beginPath(); g.moveTo(-0.45, -0.25); g.lineTo(-0.05, 0); g.lineTo(0.1, 0.42); g.moveTo(-0.05, 0); g.lineTo(0.42, -0.2); g.stroke(); g.strokeStyle = '#ffe08a'; g.lineWidth = 0.035; g.stroke();
  });

  /* --- Weltall: Funkelsterne, Planet, Supernova-Ring, Umlaufring, Nebel, Sternkreuz --- */
  const star4 = col => sprite('ws' + col, 64, g => { g.fillStyle = rad(g, 0, 0, 0.55, [0, hexA(col, 0.85), 1, hexA(col, 0)]); g.fillRect(-1, -1, 2, 2); g.fillStyle = rad(g, 0, 0, 1, [0, '#ffffff', 0.3, '#ffffff', 1, lite(col, 0.2)]); glintPath(g, 4, 0.98, 0.09); g.fill(); g.save(); g.rotate(PI / 4); glintPath(g, 4, 0.46, 0.07); g.fill(); g.restore(); });
  const planet = v => sprite('wp' + v, 64, g => {
    const col = v ? '#ffb86b' : '#6fc6ff', rc = v ? '#fff1c9' : '#e2d4ff';
    g.save(); g.rotate(-0.42); g.strokeStyle = hexA(rc, 0.75); g.lineWidth = 0.1; g.beginPath(); g.ellipse(0, 0, 0.93, 0.3, 0, PI, TAU); g.stroke(); g.restore();
    disc(g, 0, 0, 0.55); g.save(); g.clip(); g.fillStyle = rad(g, -0.2, -0.24, 0.9, [0, lite(col, 0.65), 0.45, col, 1, deep(col, 0.65)]); g.fillRect(-1, -1, 2, 2); g.rotate(-0.42); g.strokeStyle = hexA(deep(col, 0.35), 0.45); g.lineWidth = 0.09; g.beginPath(); g.moveTo(-1, -0.18); g.lineTo(1, -0.18); g.moveTo(-1, 0.2); g.lineTo(1, 0.2); g.stroke(); g.restore();
    disc(g, 0, 0, 0.55); g.lineWidth = 0.06; g.strokeStyle = deep(col, 0.6); g.stroke();
    g.save(); g.rotate(-0.42); g.strokeStyle = rc; g.lineWidth = 0.1; g.beginPath(); g.ellipse(0, 0, 0.93, 0.3, 0, 0, PI); g.stroke(); g.strokeStyle = deep(col, 0.5); g.lineWidth = 0.025; g.beginPath(); g.ellipse(0, 0, 0.99, 0.34, 0, 0.1, PI - 0.1); g.stroke(); g.restore(); shineDot(g, -0.22, -0.26, 0.1, 0.06, -0.7);
  });
  const nova = () => sprite('wr', 256, g => {
    halo(g, 0.76, 0.24, '#8f7bff', 0.5); halo(g, 0.8, 0.09, '#bfe4ff', 0.85); g.strokeStyle = '#ffffff'; g.lineWidth = 0.018; disc(g, 0, 0, 0.8); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.3, x = Math.cos(a) * 0.8, y = Math.sin(a) * 0.8, s = i % 2 ? 0.05 : 0.09; g.fillStyle = rad(g, x, y, s, [0, '#ffffff', 0.4, 'rgba(200,230,255,.8)', 1, 'rgba(160,200,255,0)']); disc(g, x, y, s); g.fill(); }
  });
  const orbit = () => sprite('wo', 256, g => { g.scale(1, 0.32); disc(g, 0, 0, 0.86); g.strokeStyle = 'rgba(160,140,255,.4)'; g.lineWidth = 0.18; g.stroke(); g.strokeStyle = 'rgba(255,170,230,.55)'; g.lineWidth = 0.09; g.stroke(); g.strokeStyle = 'rgba(232,244,255,.95)'; g.lineWidth = 0.035; g.stroke(); });
  const nebula = () => sprite('wn', 160, g => {
    g.globalCompositeOperation = 'lighter'; const r = X.rng(21), C = ['#7a5cff', '#3fa8ff', '#ff6bd0', '#5b3fd6'];
    for (let i = 0; i < 12; i++) { const a = r() * TAU, d = r() * 0.42, s = 0.3 + r() * 0.3, x = Math.cos(a) * d, y = Math.sin(a) * d; g.fillStyle = rad(g, x, y, s, [0, hexA(C[i % 4], 0.34), 1, hexA(C[i % 4], 0)]); disc(g, x, y, s); g.fill(); }
    g.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { const a = r() * TAU, d = r() * 0.7; disc(g, Math.cos(a) * d, Math.sin(a) * d, 0.008 + r() * 0.014); g.fill(); }
  });
  const starCross = () => sprite('wx', 256, g => { g.fillStyle = rad(g, 0, 0, 0.5, [0, '#ffffff', 0.25, 'rgba(190,220,255,.75)', 1, 'rgba(140,150,255,0)']); g.fillRect(-1, -1, 2, 2); spikes(g, 4, 0.99, 0.045, '#ffffff', 'rgba(150,190,255,0)', 0); spikes(g, 4, 0.46, 0.035, '#ffffff', 'rgba(200,170,255,0)', PI / 4); });

  /* --- Gold: Münzen in drei Lagen, Edelstein, Glanzstern, Goldreif --- */
  const GD = ['#fff6c2', '#ffd23f', '#e09a00', '#8a4b00'];
  const coin = v => sprite('go' + v, 64, g => {
    const rx = 0.82, ry = v === 0 ? 0.82 : v === 1 ? 0.52 : 0.2;
    if (v) { oval(g, 0, 0.1, rx, ry); g.fillStyle = '#a85f00'; g.fill(); g.lineWidth = 0.07; g.strokeStyle = GD[3]; g.stroke(); }
    oval(g, 0, 0, rx, ry); g.fillStyle = lin(g, -0.6, -ry, 0.6, ry, [0, GD[0], 0.4, GD[1], 1, GD[2]]); g.fill(); g.lineWidth = 0.07; g.strokeStyle = GD[3]; g.stroke();
    if (v < 2) { oval(g, 0, 0, rx * 0.72, ry * 0.72); g.fillStyle = lin(g, -0.5, -ry * 0.7, 0.5, ry * 0.7, [0, '#f0b21a', 0.6, '#ffd95a', 1, '#fff0a6']); g.fill(); g.lineWidth = 0.04; g.strokeStyle = '#b87400'; g.stroke();
      g.save(); g.scale(1, ry / rx); starPath(g, 5, 0.36, 0.16, -PI / 2); g.fillStyle = '#fff3b0'; g.fill(); g.strokeStyle = '#c58600'; g.lineWidth = 0.035; g.stroke(); g.restore(); }
    g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 0.08; g.beginPath(); g.ellipse(0, 0, rx * 0.86, ry * 0.86, 0, PI * 1.1, PI * 1.4); g.stroke();
  });
  const gem = col => sprite('gj' + col, 64, g => {
    const P = [[-0.5, -0.62], [0.5, -0.62], [0.86, -0.2], [0, 0.86], [-0.86, -0.2]];
    poly(g, P); g.fillStyle = lin(g, -0.6, -0.7, 0.5, 0.8, [0, lite(col, 0.7), 0.45, col, 1, deep(col, 0.5)]); g.fill();
    g.fillStyle = hexA('#ffffff', 0.45); poly(g, [[-0.5, -0.62], [0.5, -0.62], [0.3, -0.2], [-0.3, -0.2]]); g.fill(); g.fillStyle = hexA(deep(col, 0.6), 0.35); poly(g, [[0.3, -0.2], [0.86, -0.2], [0, 0.86]]); g.fill();
    g.strokeStyle = hexA('#ffffff', 0.7); g.lineWidth = 0.035; g.beginPath(); g.moveTo(-0.86, -0.2); g.lineTo(0.86, -0.2); g.moveTo(-0.3, -0.2); g.lineTo(0, 0.86); g.lineTo(0.3, -0.2); g.moveTo(-0.5, -0.62); g.lineTo(-0.3, -0.2); g.moveTo(0.5, -0.62); g.lineTo(0.3, -0.2); g.stroke();
    poly(g, P); g.lineWidth = 0.07; g.strokeStyle = deep(col, 0.6); g.stroke(); g.fillStyle = '#ffffff'; glintPath(g, 4, 0.22, 0.03); g.save(); g.translate(-0.36, -0.42); g.fill(); g.restore();
  });
  const shine = () => sprite('gx', 256, g => { g.fillStyle = rad(g, 0, 0, 0.6, [0, '#ffffff', 0.25, 'rgba(255,232,140,.8)', 1, 'rgba(255,190,40,0)']); g.fillRect(-1, -1, 2, 2); spikes(g, 4, 0.99, 0.06, '#ffffff', 'rgba(255,200,60,0)', 0); spikes(g, 4, 0.62, 0.05, '#fffbe0', 'rgba(255,200,60,0)', PI / 4); spikes(g, 8, 0.34, 0.03, '#ffffff', 'rgba(255,220,120,0)', PI / 8); });
  const goldRing = () => sprite('gr2', 256, g => {
    halo(g, 0.8, 0.14, '#ffc21a', 0.35); disc(g, 0, 0, 0.8); g.strokeStyle = GD[3]; g.lineWidth = 0.1; g.stroke(); g.strokeStyle = lin(g, -0.8, -0.8, 0.8, 0.8, [0, GD[0], 0.45, GD[1], 1, GD[2]]); g.lineWidth = 0.07; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 0.02; g.beginPath(); g.arc(0, 0, 0.815, PI * 1.02, PI * 1.5); g.stroke();
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.4; g.save(); g.translate(Math.cos(a) * 0.8, Math.sin(a) * 0.8); g.fillStyle = '#ffffff'; glintPath(g, 4, i % 2 ? 0.07 : 0.11, 0.012); g.fill(); g.restore(); }
  });

  /* --- Mythos: Prisma-Strahlen, Regenbogenring, Prisma-Splitter, Perle, Glasprisma, Aurora-Schleier --- */
  const RB = ['#ff4d6d', '#ffb347', '#ffe66d', '#6bff95', '#4dd2ff', '#9b6bff'];
  const rays = v => sprite('mr' + v, 256, g => {
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12; i++) { const len = i % 2 ? 0.68 : 0.98, w = i % 2 ? 0.07 : 0.1, col = RB[(i + v * 3) % 6]; g.save(); g.rotate(i * TAU / 12 + v * 0.26); g.beginPath(); g.moveTo(0.04, 0); g.lineTo(len, -w); g.lineTo(len, w); g.closePath(); g.fillStyle = lin(g, 0, 0, len, 0, [0, 'rgba(255,255,255,.95)', 0.3, hexA(col, 0.85), 1, hexA(col, 0)]); g.fill(); g.restore(); }
    g.fillStyle = rad(g, 0, 0, 0.3, [0, '#ffffff', 0.5, 'rgba(255,255,255,.6)', 1, 'rgba(255,255,255,0)']); disc(g, 0, 0, 0.3); g.fill();
  });
  const prismRing = v => sprite('mc' + v, 256, g => {
    const band = (lw, a) => { g.globalAlpha = a; g.lineWidth = lw; if (g.createConicGradient) { const q = g.createConicGradient(v * 1.3, 0, 0); for (let i = 0; i <= 6; i++) q.addColorStop(i / 6, RB[i % 6]); g.strokeStyle = q; disc(g, 0, 0, 0.8); g.stroke(); } else for (let i = 0; i < 36; i++) { g.strokeStyle = RB[Math.floor(i / 6 + v) % 6]; g.beginPath(); g.arc(0, 0, 0.8, i * TAU / 36, (i + 1.1) * TAU / 36); g.stroke(); } };
    g.lineCap = 'butt'; band(0.24, 0.32); band(0.085, 1); g.globalAlpha = 1; g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 0.02; disc(g, 0, 0, 0.8); g.stroke();
  });
  const prism = v => sprite('mp' + v, 64, g => {
    const P = shardPts(v % 2); poly(g, P); const st = []; for (let i = 0; i < 6; i++) st.push(i / 5, RB[(i + v) % 6]); g.fillStyle = lin(g, -0.9, -0.2, 0.95, 0.2, st); g.fill();
    g.save(); poly(g, P); g.clip(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(P[0][0], P[0][1]); g.lineTo(-0.95, 0.03); g.lineTo(-1, -1); g.lineTo(1, -1); g.closePath(); g.fill(); g.restore();
    poly(g, P); g.lineWidth = 0.1; g.strokeStyle = 'rgba(90,60,170,.7)'; g.stroke(); g.lineWidth = 0.05; g.strokeStyle = '#ffffff'; g.stroke();
  });
  const pearl = () => sprite('mo', 48, g => { disc(g, 0, 0, 0.8); g.fillStyle = rad(g, -0.25, -0.3, 1.15, [0, '#ffffff', 0.35, '#ffe9f6', 0.6, '#c9f3ff', 0.85, '#d7c6ff', 1, '#a48be0']); g.fill(); g.lineWidth = 0.08; g.strokeStyle = '#8a6fd0'; g.stroke(); g.strokeStyle = 'rgba(120,255,200,.7)'; g.lineWidth = 0.08; g.beginPath(); g.arc(0, 0, 0.58, PI * 0.1, PI * 0.4); g.stroke(); shineDot(g, -0.28, -0.32, 0.16, 0.09, -0.7); });
  const glassPrism = () => sprite('mt', 96, g => {
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { g.fillStyle = lin(g, 0.2, 0, 1, 0, [0, hexA(RB[i], 0.9), 1, hexA(RB[i], 0)]); g.beginPath(); g.moveTo(0.2, 0.02); g.lineTo(1, -0.34 + i * 0.13); g.lineTo(1, -0.21 + i * 0.13); g.closePath(); g.fill(); } g.globalCompositeOperation = 'source-over';
    const P = [[-0.25, -0.72], [0.42, 0.5], [-0.92, 0.5]]; poly(g, P); g.fillStyle = lin(g, -0.9, -0.7, 0.4, 0.5, [0, 'rgba(255,255,255,.95)', 0.5, 'rgba(206,232,255,.7)', 1, 'rgba(226,200,255,.75)']); g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)'; poly(g, [[-0.25, -0.72], [-0.25, 0.5], [-0.92, 0.5]]); g.fill(); poly(g, P); g.lineWidth = 0.1; g.strokeStyle = 'rgba(100,70,190,.75)'; g.stroke(); g.lineWidth = 0.05; g.strokeStyle = '#ffffff'; g.stroke();
  });
  const aurora = v => sprite('ma' + v, 128, g => {
    g.globalCompositeOperation = 'lighter'; const C = v ? ['#6bff95', '#4dd2ff', '#9b6bff'] : ['#ff8fd8', '#9b6bff', '#4dd2ff'];
    for (let i = 0; i < 5; i++) { const x = -0.6 + i * 0.3; g.save(); g.translate(x, (i % 2 ? 0.1 : -0.08)); g.scale(0.26, 0.9); g.fillStyle = rad(g, 0, 0, 1, [0, hexA(C[i % 3], 0.65), 0.5, hexA(C[(i + 1) % 3], 0.3), 1, hexA(C[(i + 1) % 3], 0)]); disc(g, 0, 0, 1); g.fill(); g.restore(); }
  });

  const pal = t => (CosFx.skinPalette && CosFx.skinPalette[t]) || [FRUITS[t].light, FRUITS[t].base];

  /* ---------- Ausstoß: Budget, Maße des laufenden Effekts, Bausteine ---------- */
  const O = { img: null, size: 0, life: 0, g: 0, drag: 0, rot: 0, vr: 0, add: false, grow: 0 };   // ein Übergabe-Objekt für alle Partikel
  let left = 0, pendClock = -1, pend = 0;
  let pw = 0, L = 0, S = 1, D = 0, Q = 1, cm = 0;   // Stufe 0…1, Grunddauer, Größenfaktor (wächst mit dem Fruchtradius), Reichweite, Lastfaktor, Combo
  function begin(E, t, c, R, cap) {
    let free = MAX - E.sprites;
    if (E === X.fxEmit) { if (X.clock !== pendClock) { pendClock = X.clock; pend = 0; } free -= pend; }   // der Zähler des Spiels zählt erst im nächsten Bild
    left = Math.max(0, Math.min(cap, free)); Q = E.load > 1 / 40 ? 0.5 : 1;   // unter 40 Bildern/s: halbe Partikelzahl
    pw = t / 9; cm = Math.min(c || 0, 6); L = 0.36 + 0.34 * pw; S = 0.8 + R / 50 + cm * 0.04; D = R * 0.6 + 26 + cm * 5;
  }
  const N = base => Math.max(1, Math.round((base * (0.6 + pw * 0.8) + cm * 1.2) * Q));
  function put(E, img, x, y, vx, vy, size, life, g, drag, rot, vr, add, grow) {
    if (left <= 0) return; left--; if (E === X.fxEmit) pend++;
    O.img = img; O.size = size; O.life = life; O.g = g; O.drag = drag; O.rot = rot; O.vr = vr; O.add = !!add; O.grow = grow || 0; E.p(x, y, vx, vy, O);
  }
  /* Bild in der Mitte: wächst von size auf size·(1+grow), steht still */
  const center = (E, img, x, y, size, life, grow, rot, vr, add) => put(E, img, x, y, 0, 0, size, life, 0, 0.9, rot || 0, vr || 0, add, grow);
  /* Ring-Bild (Ringradius = 0,8 des halben Bildes): breitet sich von r0 nach r1 aus */
  const wave = (E, img, x, y, r0, r1, life, vr, add, rot) => put(E, img, x, y, 0, 0, r0 * 2.5, life, 0, 0.9, rot == null ? rnd() * TAU : rot, vr || 0, add, r1 / r0 - 1);
  /* Partikelstoß: gleichmäßig über den Kreis (oder Fächer dir ± spread/2) verteilt. dist = Flugweite (mit Bremse „ease-out“),
     v = feste Startgeschwindigkeit (Wurf mit Schwerkraft). align: Bild zeigt in Flugrichtung. */
  function spray(E, n, img, x, y, o) {
    const drag = o.drag || 0.9, k = (1 - drag) * 60, a0 = rnd() * TAU, fan = o.dir != null, fn = typeof img === 'function';
    for (let i = 0; i < n; i++) {
      const a = fan ? o.dir + ((i + rnd()) / n - 0.5) * o.spread : a0 + (i + rnd() * 0.9) * TAU / n, cs = Math.cos(a), sn = Math.sin(a);
      const v = (o.v || o.dist * k) * (0.55 + rnd() * 0.65), r0 = (o.r0 || 0) * (0.8 + rnd() * 0.4);
      const rot = o.align != null ? a + o.align : o.rot != null ? o.rot : rnd() * TAU, vr = o.align != null || o.rot != null ? (o.vr || 0) : (rnd() - 0.5) * 2 * (o.spin == null ? 6 : o.spin);
      put(E, fn ? img(i) : img, x + cs * r0, y + sn * r0, cs * v, sn * v - (o.up || 0), o.size * (0.75 + rnd() * 0.5), o.life * (0.75 + rnd() * 0.4), o.g || 0, drag, rot, vr, o.add, o.grow);
    }
  }
  /* Funkeln an Ort und Stelle: zufällig in einer Scheibe verteilt, schrumpft weg */
  function twinkle(E, n, img, x, y, r, size, life) { const fn = typeof img === 'function'; for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = r * (0.35 + rnd() * 0.75); put(E, fn ? img(i) : img, x + Math.cos(a) * d, y + Math.sin(a) * d, 0, -10, size * (0.6 + rnd() * 0.7), life * (0.6 + rnd() * 0.6), 0, 0.9, rnd() * TAU, (rnd() - 0.5) * 5, true, -0.7); } }
  const NB = n => Math.max(1, Math.round(n * Q));   // Anzahl beim Platzen (nur Lastfaktor)

  /* ---------- Effekte je Thema: merge(E, x, y, Stufe, Combo, R) und burst(E, x, y, R); still = Motive fürs Vorschaubild ---------- */
  const FX = {
    zucker: {
      ring: '#ff9cc7',
      merge(E, x, y, t, c, R) {
        const p = pal(t);
        center(E, cloud('#ff9cc7', 0.8, '#ffffff'), x, y, R * 1.5, L * 0.6, 0.7, rnd() * TAU, 1.5);
        if (t >= 5) center(E, mint(), x, y, R * 0.8, L * 0.5, 1, 0, 9);
        wave(E, pearlRing(), x, y, R * 0.75, R * 1.5 + 12, L * 0.8, 1.2);
        E.ring(0, x, y, R * 0.7, R * 1.7 + 10 + cm * 5, L * 0.9, '#ff9cc7', 3 + t * 0.5);
        spray(E, N(10), i => sprinkle(i % 5 === 4 ? p[0] : Z[i % 4]), x, y, { r0: R * 0.8, dist: D, drag: 0.91, g: 520, size: 13 * S, life: L, spin: 12, grow: -0.2 });
        spray(E, N(2.4), i => bonbon(Z[i % 4], Z[(i + 1) % 4]), x, y, { r0: R * 0.7, dist: D * 0.8, drag: 0.92, g: 380, size: 22 * S, life: L * 1.15, spin: 5 });
        twinkle(E, N(3), glint('#ffb3d1'), x, y, R * 1.3, 13 * S, L * 0.8);
      },
      burst(E, x, y, R) {
        center(E, mint(), x, y, R * 0.9, 0.34, 1.2, 0, 11); center(E, cloud('#ff9cc7', 0.8, '#ffffff'), x, y, R * 1.4, 0.26, 0.6, rnd() * TAU, 1);
        wave(E, pearlRing(), x, y, R * 0.6, R * 1.9, 0.55, 1.5); wave(E, pearlRing(), x, y, R * 0.3, R * 1.3, 0.75, -1.2);
        E.ring(0, x, y, R * 0.8, R * 2.4, 0.6, '#ff8fc0', 10); E.ring(0, x, y, R * 0.6, R * 1.9, 0.5, '#7fe0c4', 6);
        spray(E, NB(30), i => sprinkle(Z[i % 5]), x, y, { r0: R * 0.6, dist: R * 1.4 + 40, drag: 0.93, g: 620, size: 24, life: 1.05, spin: 14, grow: -0.2 });
        spray(E, NB(10), i => bonbon(Z[i % 4], Z[(i + 2) % 4]), x, y, { r0: R * 0.5, dist: R * 1.2, drag: 0.94, g: 520, size: 40, life: 1.2, spin: 5 });
        spray(E, NB(5), i => cloud(i % 2 ? '#ff9cc7' : '#9ee8d2', 0.8, '#ffffff'), x, y, { r0: R * 0.8, dist: R * 0.7, drag: 0.93, g: -40, size: 44, life: 0.9, spin: 1, grow: 0.5 });
        twinkle(E, NB(10), glint('#ffb3d1'), x, y, R * 1.8, 26, 0.8);
      },
      still: { flash: () => cloud('#ff9cc7', 0.8, '#ffffff'), ring: pearlRing, big: [() => bonbon(Z[0], Z[1]), () => sprinkle(Z[2]), () => bonbon(Z[1], Z[3]), () => sprinkle(Z[0]), () => bonbon(Z[3], Z[2])], small: [() => sprinkle(Z[1]), () => glint('#ffb3d1'), () => sprinkle(Z[3]), () => sprinkle(Z[4])], core: mint }
    },
    retro: {
      ring: '#39ff6a',
      merge(E, x, y, t, c, R) {
        const p = pal(t);
        center(E, pxBurst(p[0]), x, y, R * 1.5, L * 0.42, 0.7, 0, 0);
        wave(E, pxRing('#39ff6a'), x, y, R * 0.8, R * 1.6 + 12, L * 0.75, 0, false, 0);
        if (t >= 4 || cm >= 2) wave(E, pxRing('#4dd2ff'), x, y, R * 0.45, R * 1.25 + 8, L * 0.9, 0, false, PI / 4);
        E.ring(0, x, y, R * 0.7, R * 1.7 + 10 + cm * 5, L * 0.7, '#39ff6a', 3);
        /* Blöcke fliegen in 12 festen Richtungen (Raster-Gefühl), ohne Drehung */
        const n = N(10), a0 = Math.floor(rnd() * 12);
        for (let i = 0; i < n; i++) { const a = (a0 + i * 5) % 12 * TAU / 12, v = D * 4.2 * (0.5 + (i % 4) * 0.22), cs = Math.cos(a), sn = Math.sin(a); put(E, pixel(i % 3 ? p[1] : i % 2 ? p[0] : RC[i % 4]), x + cs * R * 0.8, y + sn * R * 0.8, cs * v, sn * v, (9 + (i % 3) * 3) * S, L * (0.8 + (i % 3) * 0.15), 500, 0.93, 0, 0, false, 0); }
        spray(E, N(2.6), pxCoin(), x, y, { r0: R * 0.5, v: 300 + R * 3, dir: -PI / 2, spread: 1.5, drag: 0.985, g: 1300, size: 15 * S, life: L * 1.15, rot: 0 });
        twinkle(E, N(3), i => pxPlus(RC[i % 4]), x, y, R * 1.3, 14 * S, L * 0.7);
      },
      burst(E, x, y, R) {
        center(E, pxBurst('#ffd23f'), x, y, R * 1.5, 0.28, 0.7, 0, 0);
        for (let i = 0; i < 3; i++) wave(E, pxRing(RC[i]), x, y, R * (0.7 - i * 0.22), R * (1.9 - i * 0.4), 0.5 + i * 0.13, 0, false, i * PI / 4);
        E.ring(0, x, y, R * 0.8, R * 2.4, 0.5, '#39ff6a', 7);
        const n = NB(30);
        for (let i = 0; i < n; i++) { const a = (i * 7 % 16) * TAU / 16, v = 340 + (i % 5) * 140, cs = Math.cos(a), sn = Math.sin(a); put(E, pixel(RC[i % 4]), x + cs * R * 0.6, y + sn * R * 0.6, cs * v, sn * v - 80, 16 + (i % 3) * 7, 0.75 + (i % 4) * 0.1, 700, 0.95, 0, 0, false, 0); }
        spray(E, NB(12), pxCoin(), x, y, { r0: R * 0.4, v: 760, dir: -PI / 2, spread: 2, drag: 0.985, g: 1300, size: 30, life: 1.2, rot: 0 });
        spray(E, NB(5), pxHeart(), x, y, { r0: R * 0.5, v: 420, dir: -PI / 2, spread: 2.4, drag: 0.97, g: 300, size: 34, life: 1.1, rot: 0 });
        twinkle(E, NB(10), i => pxPlus(RC[i % 4]), x, y, R * 1.8, 26, 0.7);
      },
      still: { flash: () => pxBurst('#ffd23f'), ring: () => pxRing('#39ff6a'), big: [() => pixel(RC[0]), pxCoin, () => pixel(RC[2]), () => pixel(RC[1]), pxHeart], small: [() => pxPlus(RC[3]), () => pixel(RC[3]), () => pxPlus(RC[1]), () => pixel(RC[0])], square: true }
    },
    eis: {
      ring: '#bff3ff',
      merge(E, x, y, t, c, R) {
        center(E, iceStar(), x, y, R * 2.1, L * 0.4, 0.45, rnd() * TAU, 1.2, true);
        wave(E, frostRing(), x, y, R * 0.72, R * 1.6 + 12, L * 0.8, 0.5);
        E.ring(0, x, y, R * 0.7, R * 1.7 + 10 + cm * 5, L * 0.8, '#bff3ff', 2.5 + t * 0.3);
        spray(E, N(2), cloud('#d9f4ff', 0.3, '#ffffff'), x, y, { r0: R * 0.95, dist: D * 0.5, drag: 0.92, g: -30, size: 24 * S, life: L * 0.9, spin: 0.6, grow: 0.9 });   // Frosthauch
        spray(E, N(8), i => shard(ICE[i % 3], i % 2), x, y, { r0: R * 0.8, dist: D * 1.15, drag: 0.89, g: 260, size: 17 * S, life: L, align: 0, vr: 0, grow: -0.3 });
        spray(E, N(3), flake(), x, y, { r0: R * 0.9, dist: D * 0.6, drag: 0.92, g: 70, size: 15 * S, life: L * 1.15, spin: 3 });
        twinkle(E, N(2.5), glint('#bfefff'), x, y, R * 1.3, 12 * S, L * 0.7);
      },
      burst(E, x, y, R) {
        center(E, iceStar(), x, y, R * 2.0, 0.25, 0.5, rnd() * TAU, 1, true);
        wave(E, frostRing(), x, y, R * 0.6, R * 1.9, 0.55, 0.5); wave(E, frostRing(), x, y, R * 0.3, R * 1.3, 0.75, -0.4);
        E.ring(0, x, y, R * 0.8, R * 2.4, 0.6, '#e6f8ff', 9);
        spray(E, NB(5), cloud('#d9f4ff', 0.3, '#ffffff'), x, y, { r0: R * 0.9, dist: R * 0.6, drag: 0.93, g: -30, size: 50, life: 0.9, spin: 0.5, grow: 0.7 });
        spray(E, NB(32), i => shard(ICE[i % 3], i % 2), x, y, { r0: R * 0.6, dist: R * 1.5 + 40, drag: 0.92, g: 320, size: 34, life: 1.0, align: 0, vr: 0, grow: -0.3 });
        spray(E, NB(10), flake(), x, y, { r0: R * 0.7, dist: R * 1.1, drag: 0.94, g: 90, size: 30, life: 1.25, spin: 3 });
        twinkle(E, NB(10), glint('#bfefff'), x, y, R * 1.8, 24, 0.8);
      },
      still: { flash: iceStar, ring: frostRing, big: [() => shard(ICE[0], 0), flake, () => shard(ICE[1], 1), () => shard(ICE[2], 0), flake], small: [() => glint('#bfefff'), () => shard(ICE[1], 0), flake, () => glint('#ffffff')], out: true }
    },
    dschungel: {
      ring: '#9be26f',
      merge(E, x, y, t, c, R) {
        center(E, rosette(), x, y, R * 1.5, L * 0.5, 0.6, rnd() * TAU, 2.4);
        wave(E, vineRing(), x, y, R * 0.75, R * 1.55 + 12, L * 0.85, 0.9);
        E.ring(0, x, y, R * 0.7, R * 1.7 + 10 + cm * 5, L * 0.8, '#9be26f', 2.5 + t * 0.35);
        spray(E, N(8), i => i % 3 === 2 ? leafB(LEAF[i % 2]) : leafA(LEAF[i % 3]), x, y, { r0: R * 0.8, dist: D, drag: 0.91, g: 170, size: 19 * S, life: L * 1.15, spin: 7 });   // Blätter trudeln
        spray(E, N(3), seed(), x, y, { r0: R * 0.6, dist: D * 1.2, drag: 0.92, g: 480, size: 12 * S, life: L, spin: 12 });
        spray(E, N(4), glow('#ffe36e'), x, y, { r0: R * 0.9, dist: D * 0.5, drag: 0.9, g: -90, size: 9 * S, life: L * 1.1, spin: 0, add: true, grow: -0.4 });   // Pollen steigen
        if (t >= 6) spray(E, 2, i => flower(i ? '#ffb02e' : '#ff5e8a'), x, y, { r0: R * 0.8, dist: D * 0.8, drag: 0.92, g: 120, size: 20 * S, life: L * 1.15, spin: 4 });
      },
      burst(E, x, y, R) {
        center(E, rosette(), x, y, R * 1.3, 0.3, 0.6, rnd() * TAU, 2.4);
        wave(E, vineRing(), x, y, R * 0.6, R * 1.9, 0.6, 0.9); wave(E, vineRing(), x, y, R * 0.3, R * 1.3, 0.8, -0.7);
        E.ring(0, x, y, R * 0.8, R * 2.4, 0.6, '#6fe05a', 8);
        spray(E, NB(28), i => i % 3 === 2 ? leafB(LEAF[i % 2]) : leafA(LEAF[i % 3]), x, y, { r0: R * 0.6, dist: R * 1.4 + 40, drag: 0.93, g: 200, size: 36, life: 1.25, spin: 7 });
        spray(E, NB(7), i => flower(['#ff5e8a', '#ffb02e', '#ff7a4d'][i % 3]), x, y, { r0: R * 0.5, dist: R * 1.1, drag: 0.94, g: 160, size: 38, life: 1.3, spin: 4 });
        spray(E, NB(10), seed(), x, y, { r0: R * 0.5, dist: R * 1.6, drag: 0.94, g: 520, size: 22, life: 1.1, spin: 12 });
        spray(E, NB(12), glow('#ffe36e'), x, y, { r0: R * 0.8, dist: R * 0.9, drag: 0.92, g: -110, size: 16, life: 1.2, spin: 0, add: true, grow: -0.4 });
      },
      still: { flash: rosette, ring: vineRing, big: [() => leafA(LEAF[0]), () => leafB(LEAF[1]), () => flower('#ff5e8a'), () => leafA(LEAF[2]), () => leafB(LEAF[0])], small: [seed, () => glow('#ffe36e'), () => leafA(LEAF[1]), () => glow('#ffe36e')], out: true }
    },
    tiefsee: {
      ring: '#7ff3ff',
      merge(E, x, y, t, c, R) {
        center(E, glow('#59e6ff'), x, y, R * 1.8, L * 0.38, 0.5, 0, 0, true);
        wave(E, sonar(), x, y, R * 0.8, R * 1.9 + 14, L * 0.95, 0, true); wave(E, sonar(), x, y, R * 0.4, R * 1.2 + 8, L * 0.85, 0, true);   // Sonar: zwei Wellen hintereinander
        E.ring(0, x, y, R * 0.7, R * 1.7 + 10 + cm * 5, L * 0.8, '#7ff3ff', 2 + t * 0.3);
        spray(E, N(9), i => bubble(i % 2), x, y, { r0: R * 0.75, dist: D * 0.55, drag: 0.9, g: -430, size: 13 * S, life: L * 1.2, rot: 0, vr: 0, grow: 0.35 });   // Blasen-Schwall steigt auf
        spray(E, N(3), bubble(1), x, y, { r0: R * 0.5, dist: D * 0.3, drag: 0.9, g: -300, size: 7 * S, life: L * 1.25, rot: 0, vr: 0, grow: 0.3 });
        spray(E, N(5), i => i % 2 ? glint('#7dffd8') : glow('#7dffd8'), x, y, { r0: R * 0.9, dist: D * 1.1, drag: 0.88, size: 10 * S, life: L, spin: 3, add: true, grow: -0.5 });   // Leuchtplankton
      },
      burst(E, x, y, R) {
        center(E, glow('#59e6ff'), x, y, R * 1.6, 0.24, 0.5, 0, 0, true);
        wave(E, sonar(), x, y, R * 0.7, R * 2.0, 0.6, 0, true); wave(E, sonar(), x, y, R * 0.35, R * 1.4, 0.8, 0, true);
        E.ring(0, x, y, R * 0.8, R * 2.4, 0.7, '#7ff3ff', 6);
        spray(E, NB(32), i => bubble(i % 2), x, y, { r0: R * 0.6, dist: R * 0.9, drag: 0.92, g: -460, size: 28, life: 1.3, rot: 0, vr: 0, grow: 0.4 });
        spray(E, NB(5), i => jelly(['#ff8fd8', '#7dffd8', '#8fb0ff'][i % 3]), x, y, { r0: R * 0.5, dist: R * 0.8, drag: 0.93, g: -150, size: 46, life: 1.45, rot: 0, vr: 0, grow: 0.15 });   // Quallen steigen
        spray(E, NB(18), i => i % 2 ? glint('#7dffd8') : glow('#7dffd8'), x, y, { r0: R * 0.7, dist: R * 1.5, drag: 0.91, size: 18, life: 1.1, spin: 3, add: true, grow: -0.5 });
      },
      still: { flash: () => glow('#59e6ff'), ring: sonar, big: [() => bubble(0), () => jelly('#ff8fd8'), () => bubble(0), () => bubble(1), () => bubble(0)], small: [() => glint('#7dffd8'), () => bubble(1), () => glow('#7dffd8'), () => bubble(1)] }
    },
    sakura: {
      ring: '#ffc2d6',
      merge(E, x, y, t, c, R) {
        center(E, blossom(), x, y, R * 1.3, L * 0.5, 0.7, rnd() * TAU, 2);   // eine Blüte geht auf
        wave(E, enso(), x, y, R * 0.75, R * 1.5 + 12, L * 0.9, 0.8);          // Tusche-Kreis
        E.ring(0, x, y, R * 0.7, R * 1.7 + 10 + cm * 5, L * 0.8, '#ffc2d6', 2 + t * 0.3);
        spray(E, N(10), i => petal(PETAL[i % 4]), x, y, { r0: R * 0.8, dist: D, drag: 0.9, g: 130, size: 16 * S, life: L * 1.2, spin: 5.5 });   // Blütenblätter schweben
        spray(E, N(4), i => blot(i % 2 ? '#ff9cc0' : '#ffe3ec'), x, y, { r0: R * 0.9, dist: D * 1.3, drag: 0.86, size: 7 * S, life: L * 0.7, spin: 2, grow: -0.4 });   // Tuschespritzer
        if (t >= 5) spray(E, 2, blossom(), x, y, { r0: R * 0.8, dist: D * 0.8, drag: 0.92, g: 90, size: 22 * S, life: L * 1.2, spin: 3 });
      },
      burst(E, x, y, R) {
        center(E, blossom(), x, y, R * 1.2, 0.32, 0.7, rnd() * TAU, 2);
        wave(E, enso(), x, y, R * 0.6, R * 1.9, 0.6, 0.8); wave(E, enso(), x, y, R * 0.3, R * 1.3, 0.8, -0.6);
        E.ring(0, x, y, R * 0.8, R * 2.4, 0.7, '#ff9bbf', 7);
        spray(E, NB(36), i => petal(PETAL[i % 4]), x, y, { r0: R * 0.6, dist: R * 1.4 + 40, drag: 0.93, g: 140, size: 30, life: 1.4, spin: 5.5 });
        spray(E, NB(7), blossom(), x, y, { r0: R * 0.5, dist: R * 1.1, drag: 0.94, g: 110, size: 40, life: 1.3, spin: 3 });
        spray(E, NB(12), i => blot(i % 2 ? '#ff9cc0' : '#ffe3ec'), x, y, { r0: R * 0.8, dist: R * 1.8, drag: 0.88, size: 14, life: 0.7, spin: 2, grow: -0.4 });
      },
      still: { flash: blossom, ring: enso, big: [() => petal(PETAL[0]), () => petal(PETAL[2]), () => petal(PETAL[3]), () => petal(PETAL[1]), () => petal(PETAL[0])], small: [() => blot('#ffe3ec'), () => petal(PETAL[1]), () => blot('#ff9cc0'), () => petal(PETAL[3])], out: true }
    },
    geister: {
      ring: '#b48cff',
      merge(E, x, y, t, c, R) {
        center(E, soft('#e9deff', 0.6), x, y, R * 1.6, L * 0.35, 0.5, 0, 0, true);
        center(E, mistSwirl(), x, y, R * 1.5, L * 1.05, 0.9, rnd() * TAU, 3.4); center(E, mistSwirl(), x, y, R * 1.1, L * 0.85, 1.1, rnd() * TAU, -2.6);   // Nebelwirbel dreht sich auf
        wave(E, fogRing(), x, y, R * 0.75, R * 1.6 + 12, L * 0.9, 0.7);
        E.ring(0, x, y, R * 0.7, R * 1.7 + 10 + cm * 5, L * 0.8, '#b48cff', 2 + t * 0.3);
        spray(E, N(3), cloud('#d9ccff', 0.34), x, y, { r0: R * 0.9, dist: D * 0.6, drag: 0.92, g: -60, size: 26 * S, life: L * 1.1, spin: 1.2, grow: 0.8 });   // Schwaden ziehen ab
        spray(E, N(8), i => wisp(i % 3 ? '#b78cff' : '#ff9a3d'), x, y, { r0: R * 0.8, dist: D * 0.7, drag: 0.9, g: -260, size: 18 * S, life: L * 1.15, rot: 0, vr: 0, grow: -0.3 });   // Irrlichter steigen
        spray(E, N(2), ghost(), x, y, { r0: R * 0.85, dist: D * 0.6, drag: 0.92, g: -150, size: 23 * S, life: L * 1.25, rot: 0, vr: 0, grow: 0.15 });
      },
      burst(E, x, y, R) {
        center(E, soft('#e9deff', 0.6), x, y, R * 1.6, 0.24, 0.5, 0, 0, true);
        center(E, mistSwirl(), x, y, R * 1.5, 0.85, 0.7, rnd() * TAU, 3); center(E, mistSwirl(), x, y, R * 1.0, 0.7, 0.9, rnd() * TAU, -2.4);
        wave(E, fogRing(), x, y, R * 0.6, R * 1.9, 0.6, 0.7); wave(E, fogRing(), x, y, R * 0.3, R * 1.3, 0.8, -0.5);
        E.ring(0, x, y, R * 0.8, R * 2.4, 0.7, '#b48cff', 8); E.ring(0, x, y, R * 0.6, R * 1.9, 0.6, '#ffb347', 4);
        spray(E, NB(9), ghost(), x, y, { r0: R * 0.5, dist: R * 1.0, drag: 0.93, g: -170, size: 44, life: 1.4, rot: 0, vr: 0, grow: 0.15 });
        spray(E, NB(7), pumpkin(), x, y, { r0: R * 0.4, v: 620, dir: -PI / 2, spread: 2.4, drag: 0.985, g: 1100, size: 40, life: 1.2, spin: 4 });
        spray(E, NB(22), i => wisp(i % 3 ? '#b78cff' : '#ff9a3d'), x, y, { r0: R * 0.6, dist: R * 1.3, drag: 0.92, g: -280, size: 28, life: 1.2, rot: 0, vr: 0, grow: -0.3 });
      },
      still: { flash: mistSwirl, ring: fogRing, big: [ghost, () => wisp('#b78cff'), pumpkin, () => wisp('#ff9a3d'), ghost], small: [() => wisp('#b78cff'), () => glow('#c7a6ff'), () => wisp('#ff9a3d'), () => glow('#c7a6ff')], up: true }
    },
    neon: {
      ring: NM,
      merge(E, x, y, t, c, R) {
        const p = pal(t);
        center(E, flare(), x, y, R * 3, L * 0.36, 0.5, 0, 0, true);
        wave(E, tube(NM), x, y, R * 0.75, R * 1.8 + 14, L * 0.6, 0, false, 0);                              // schneller, scharfer Ring …
        wave(E, afterglow(NM), x, y, R * 1.0, R * 1.8 + 14, L * 1.0, 0, true, 0);                           // … und sein Nachleuchten
        wave(E, tube(NC), x, y, R * 0.45, R * 1.35 + 10, L * 0.85, 0, false, 0);
        E.ring(0, x, y, R * 0.7, R * 1.9 + 10 + cm * 5, L * 0.6, NC, 2);
        const n = N(4);   // Glitch-Streifen: nur waagerecht, kurz
        for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, yy = y + (rnd() - 0.5) * R * 1.8; put(E, glitch(i % 3), x + s * R * (0.3 + rnd() * 0.6), yy, s * (260 + rnd() * 380), 0, R * (0.7 + rnd() * 0.6) + 12, L * (0.35 + rnd() * 0.3), 0, 0.86, 0, 0, false, 0); }
        spray(E, N(8), i => dash(i % 3 === 2 ? p[0] : i % 2 ? NM : NC), x, y, { r0: R * 0.85, dist: D * 1.25, drag: 0.88, size: 15 * S, life: L * 0.85, align: 0, vr: 0, grow: -0.5 });
        spray(E, N(2.4), i => neonShape(i % 2 ? NC : NM, 3 + i % 2), x, y, { r0: R * 0.9, dist: D * 0.8, drag: 0.9, size: 14 * S, life: L, spin: 6, grow: -0.3 });
      },
      burst(E, x, y, R) {
        center(E, flare(), x, y, R * 3, 0.25, 0.5, 0, 0, true);
        wave(E, tube(NM), x, y, R * 0.7, R * 2.0, 0.5, 0, false, 0); wave(E, afterglow(NM), x, y, R * 1.1, R * 2.0, 0.8, 0, true, 0);
        wave(E, tube(NC), x, y, R * 0.4, R * 1.5, 0.7, 0, false, 0);
        E.ring(0, x, y, R * 0.8, R * 2.4, 0.5, NC, 4);
        const n = NB(12);
        for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, yy = y + (rnd() - 0.5) * R * 2.2; put(E, glitch(i % 3), x + s * R * (0.3 + rnd() * 0.8), yy, s * (300 + rnd() * 600), 0, 50 + rnd() * 50, 0.3 + rnd() * 0.4, 0, 0.88, 0, 0, false, 0); }
        spray(E, NB(32), i => dash(i % 2 ? NM : NC), x, y, { r0: R * 0.7, dist: R * 1.7 + 40, drag: 0.9, size: 30, life: 0.9, align: 0, vr: 0, grow: -0.5 });
        spray(E, NB(10), i => neonShape(i % 2 ? NC : NM, 3 + i % 3), x, y, { r0: R * 0.8, dist: R * 1.3, drag: 0.92, size: 30, life: 1.1, spin: 6, grow: -0.3 });
      },
      still: { flash: flare, ring: () => tube(NM), big: [() => neonShape(NC, 3), () => glitch(0), () => neonShape(NM, 4), () => dash(NC), () => glitch(1)], small: [() => dash(NM), () => dash(NC), () => neonShape(NM, 3), () => dash(NM)], out: true, ring2: () => tube(NC) }
    },
    vulkan: {
      ring: '#ff6a1a',
      merge(E, x, y, t, c, R) {
        center(E, hotCore(), x, y, R * 1.9, L * 0.36, 0.5, rnd() * TAU, 1, true);
        wave(E, fireRing(), x, y, R * 0.72, R * 1.65 + 12, L * 0.75, 0.6);
        E.ring(0, x, y, R * 0.7, R * 1.7 + 10 + cm * 5, L * 0.7, '#ff6a1a', 3 + t * 0.5);
        spray(E, N(9), i => ember(i % 2 ? '#ff8a1a' : '#ffc233'), x, y, { r0: R * 0.8, dist: D * 1.4, drag: 0.9, g: 160, size: 20 * S, life: L * 0.9, align: 0, vr: 0, grow: -0.35 });   // Glutfunken mit Schweif
        spray(E, N(3), lava(), x, y, { r0: R * 0.5, v: 260 + R * 2.4, dir: -PI / 2, spread: 1.9, drag: 0.985, g: 1150, size: 13 * S, life: L * 1.15, rot: 0, vr: 0 });                 // Lavatropfen im Bogen
        spray(E, N(3), i => ash(i % 2), x, y, { r0: R * 0.9, dist: D * 0.6, drag: 0.92, g: -110, size: 8 * S, life: L * 1.2, spin: 7 });                                              // Asche steigt
      },
      burst(E, x, y, R) {
        center(E, hotCore(), x, y, R * 1.8, 0.25, 0.5, rnd() * TAU, 1, true);
        wave(E, fireRing(), x, y, R * 0.6, R * 1.9, 0.55, 0.6); wave(E, fireRing(), x, y, R * 0.3, R * 1.3, 0.75, -0.5);
        E.ring(0, x, y, R * 0.8, R * 2.4, 0.6, '#ff4500', 11);
        spray(E, NB(26), i => ember(i % 2 ? '#ff8a1a' : '#ffc233'), x, y, { r0: R * 0.6, dist: R * 1.8 + 40, drag: 0.92, g: 200, size: 40, life: 0.95, align: 0, vr: 0, grow: -0.35 });
        spray(E, NB(8), i => rock(i % 2), x, y, { r0: R * 0.4, v: 700, dir: -PI / 2, spread: 2.2, drag: 0.985, g: 1150, size: 34, life: 1.3, spin: 5 });   // Lavabrocken
        spray(E, NB(12), lava(), x, y, { r0: R * 0.5, v: 820, dir: -PI / 2, spread: 2.6, drag: 0.985, g: 1150, size: 24, life: 1.2, rot: 0, vr: 0 });
        spray(E, NB(4), cloud('#3b2a30', 0.42), x, y, { r0: R * 0.9, dist: R * 0.6, drag: 0.93, g: -150, size: 54, life: 1.1, spin: 0.5, grow: 0.7 });
        spray(E, NB(10), i => ash(i % 2), x, y, { r0: R * 0.8, dist: R * 1.1, drag: 0.93, g: -130, size: 15, life: 1.3, spin: 7 });
      },
      still: { flash: hotCore, ring: fireRing, big: [() => ember('#ffc233'), lava, () => ember('#ff8a1a'), () => rock(0), () => ember('#ffc233')], small: [() => ash(0), lava, () => ash(1), () => glow('#ff8a1a')], out: true }
    },
    weltall: {
      ring: '#9fd0ff',
      merge(E, x, y, t, c, R) {
        center(E, starCross(), x, y, R * 2.8, L * 0.45, 0.5, rnd() * TAU, 0.9, true);
        center(E, nebula(), x, y, R * 1.7, L * 0.9, 0.7, rnd() * TAU, 0.8);
        wave(E, nova(), x, y, R * 0.7, R * 1.9 + 14, L * 0.7, 0.6, true);                       // Supernova-Welle
        wave(E, orbit(), x, y, R * 0.9, R * 1.7 + 12, L * 1.05, 0.5, true);                     // schräger Staubring
        E.ring(0, x, y, R * 0.7, R * 1.9 + 10 + cm * 5, L * 0.8, '#9fd0ff', 2 + t * 0.3);
        spray(E, N(7), i => star4(['#ffffff', '#ffe066', '#9fd0ff', '#ff9bd2'][i % 4]), x, y, { r0: R * 0.85, dist: D * 1.2, drag: 0.9, size: 17 * S, life: L * 1.1, spin: 2.5, grow: -0.45 });
        spray(E, N(8), i => glow(['#ffffff', '#9fd0ff', '#c9a6ff'][i % 3]), x, y, { r0: R * 0.6, dist: D * 1.6, drag: 0.92, size: 6 * S, life: L * 1.1, spin: 0, add: true, grow: -0.5 });   // Sternenstaub
        if (t >= 4 || cm >= 3) spray(E, t >= 7 ? 2 : 1, i => planet((i + t) % 2), x, y, { r0: R * 0.8, dist: D * 0.9, drag: 0.92, size: 20 * S, life: L * 1.2, spin: 1.5 });
      },
      burst(E, x, y, R) {
        center(E, starCross(), x, y, R * 2.4, 0.27, 0.5, rnd() * TAU, 0.8, true); center(E, nebula(), x, y, R * 1.6, 0.9, 0.6, rnd() * TAU, 0.6);
        wave(E, nova(), x, y, R * 0.6, R * 2.1, 0.55, 0.6, true); wave(E, orbit(), x, y, R * 0.7, R * 1.8, 0.85, 0.5, true); wave(E, orbit(), x, y, R * 0.4, R * 1.3, 0.95, -0.6, true);
        E.ring(0, x, y, R * 0.8, R * 2.5, 0.7, '#9fd0ff', 7);
        spray(E, NB(22), i => star4(['#ffffff', '#ffe066', '#9fd0ff', '#ff9bd2'][i % 4]), x, y, { r0: R * 0.6, dist: R * 1.6 + 40, drag: 0.93, size: 32, life: 1.2, spin: 2.5, grow: -0.45 });
        spray(E, NB(26), i => glow(['#ffffff', '#9fd0ff', '#c9a6ff'][i % 3]), x, y, { r0: R * 0.5, dist: R * 2.0, drag: 0.94, size: 12, life: 1.3, spin: 0, add: true, grow: -0.5 });
        spray(E, NB(6), i => planet(i % 2), x, y, { r0: R * 0.6, dist: R * 1.2, drag: 0.94, size: 40, life: 1.4, spin: 1.5 });
      },
      still: { flash: starCross, ring: nova, big: [() => star4('#ffe066'), () => planet(0), () => star4('#ffffff'), () => planet(1), () => star4('#ff9bd2')], small: [() => glow('#9fd0ff'), () => star4('#9fd0ff'), () => glow('#ffffff'), () => star4('#ffffff')], under: nebula, ring2: orbit }
    },
    gold: {
      ring: '#ffd23f',
      merge(E, x, y, t, c, R) {
        center(E, shine(), x, y, R * 2.6, L * 0.6, 0.45, rnd() * TAU, 2.6, true);              // Glanzstern dreht sich
        wave(E, goldRing(), x, y, R * 0.75, R * 1.65 + 12, L * 0.75, 1.2);
        E.ring(0, x, y, R * 0.7, R * 1.7 + 10 + cm * 5, L * 0.8, '#ffd23f', 3 + t * 0.4);
        spray(E, N(8), i => coin(i % 3), x, y, { r0: R * 0.5, v: 250 + R * 2.6, dir: -PI / 2, spread: 2.5, drag: 0.985, g: 1150, size: 15 * S, life: L * 1.2, spin: 7 });   // Münzfontäne
        spray(E, N(6), glow('#ffd76a'), x, y, { r0: R * 0.8, dist: D * 1.3, drag: 0.9, g: 220, size: 6 * S, life: L, spin: 0, add: true, grow: -0.5 });                    // Goldstaub
        twinkle(E, N(5), glint('#fff3c4'), x, y, R * 1.4, 16 * S, L * 0.9);
        if (t >= 5) spray(E, 2, i => gem(['#ff3b6b', '#35d07f', '#3d8bff'][(i + t) % 3]), x, y, { r0: R * 0.7, v: 240 + R * 2, dir: -PI / 2, spread: 2, drag: 0.985, g: 1000, size: 16 * S, life: L * 1.2, spin: 5 });
      },
      burst(E, x, y, R) {
        center(E, shine(), x, y, R * 2.3, 0.3, 0.5, rnd() * TAU, 2.4, true);
        wave(E, goldRing(), x, y, R * 0.6, R * 1.9, 0.55, 1.2); wave(E, goldRing(), x, y, R * 0.3, R * 1.3, 0.75, -1);
        E.ring(0, x, y, R * 0.8, R * 2.4, 0.7, '#ffd23f', 9);
        spray(E, NB(28), i => coin(i % 3), x, y, { r0: R * 0.4, v: 820, dir: -PI / 2, spread: 2.6, drag: 0.985, g: 1150, size: 30, life: 1.4, spin: 7 });
        spray(E, NB(8), i => gem(['#ff3b6b', '#35d07f', '#3d8bff'][i % 3]), x, y, { r0: R * 0.5, v: 700, dir: -PI / 2, spread: 2.2, drag: 0.985, g: 1050, size: 34, life: 1.4, spin: 5 });
        spray(E, NB(16), glow('#ffd76a'), x, y, { r0: R * 0.7, dist: R * 1.6, drag: 0.92, g: 240, size: 12, life: 1.1, spin: 0, add: true, grow: -0.5 });
        twinkle(E, NB(12), glint('#fff3c4'), x, y, R * 2.0, 30, 0.9);
      },
      still: { flash: shine, ring: goldRing, big: [() => coin(0), () => gem('#ff3b6b'), () => coin(1), () => coin(0), () => gem('#3d8bff')], small: [() => glint('#fff3c4'), () => coin(2), () => glint('#fff3c4'), () => coin(1)] }
    },
    mythos: {
      ring: '#ffffff',
      merge(E, x, y, t, c, R) {
        center(E, rays(0), x, y, R * 2.8, L * 0.62, 0.5, rnd() * TAU, 1.7, true); center(E, rays(1), x, y, R * 2.1, L * 0.5, 0.7, rnd() * TAU, -1.3, true);   // Prisma-Strahlen, gegenläufig
        wave(E, prismRing(0), x, y, R * 0.65, R * 1.9 + 14, L * 0.75, 2.2); wave(E, prismRing(1), x, y, R * 0.95, R * 1.5 + 10, L * 1.05, -2.2);              // Regenbogenringe
        E.ring(0, x, y, R * 0.7, R * 2.0 + 10 + cm * 5, L * 0.8, RB[t % 6], 2 + t * 0.3); E.ring(0, x, y, R * 0.5, R * 1.6 + 8, L * 0.95, RB[(t + 3) % 6], 2);
        spray(E, N(9), i => prism(i % 6), x, y, { r0: R * 0.85, dist: D * 1.3, drag: 0.9, g: 80, size: 19 * S, life: L * 1.1, align: 0, vr: 0, grow: -0.3 });
        spray(E, N(3), pearl(), x, y, { r0: R * 0.8, dist: D * 0.9, drag: 0.91, g: 200, size: 11 * S, life: L * 1.15, spin: 3 });
        spray(E, N(6), i => glow(RB[i % 6]), x, y, { r0: R * 0.6, dist: D * 1.6, drag: 0.92, size: 7 * S, life: L * 1.1, spin: 0, add: true, grow: -0.5 });
        twinkle(E, N(5), i => glint(RB[i % 6]), x, y, R * 1.5, 17 * S, L * 0.9);
        if (t >= 5 || cm >= 3) spray(E, 1, glassPrism(), x, y, { r0: R * 0.9, dist: D * 0.7, drag: 0.92, size: 26 * S, life: L * 1.2, spin: 2 });
      },
      burst(E, x, y, R) {
        center(E, rays(0), x, y, R * 2.6, 0.38, 0.5, rnd() * TAU, 1.5, true); center(E, rays(1), x, y, R * 1.9, 0.3, 0.6, rnd() * TAU, -1.2, true);
        wave(E, prismRing(0), x, y, R * 0.6, R * 2.1, 0.6, 2); wave(E, prismRing(1), x, y, R * 0.4, R * 1.6, 0.8, -2); wave(E, prismRing(2), x, y, R * 0.2, R * 1.1, 1.0, 2);
        E.ring(0, x, y, R * 0.8, R * 2.6, 0.7, RB[4], 6); E.ring(0, x, y, R * 0.6, R * 2.0, 0.85, RB[0], 4);
        spray(E, NB(4), i => aurora(i % 2), x, y, { r0: R * 0.7, dist: R * 0.5, drag: 0.93, g: -160, size: 110, life: 1.2, rot: 0, vr: 0, add: true, grow: 0.3 });   // Aurora-Schleier steigen
        spray(E, NB(26), i => prism(i % 6), x, y, { r0: R * 0.6, dist: R * 1.7 + 40, drag: 0.93, g: 90, size: 36, life: 1.25, align: 0, vr: 0, grow: -0.3 });
        spray(E, NB(4), glassPrism(), x, y, { r0: R * 0.7, dist: R * 1.2, drag: 0.94, size: 52, life: 1.4, spin: 2 });
        spray(E, NB(8), pearl(), x, y, { r0: R * 0.6, dist: R * 1.4, drag: 0.93, g: 260, size: 22, life: 1.3, spin: 3 });
        spray(E, NB(12), i => glow(RB[i % 6]), x, y, { r0: R * 0.5, dist: R * 2.0, drag: 0.94, size: 13, life: 1.3, spin: 0, add: true, grow: -0.5 });
        twinkle(E, NB(10), i => glint(RB[i % 6]), x, y, R * 2.1, 32, 1.0);
      },
      still: { flash: () => rays(0), ring: () => prismRing(0), big: [() => prism(0), glassPrism, () => prism(2), pearl, () => prism(4)], small: [() => glint(RB[4]), () => prism(3), () => glint(RB[0]), () => glint(RB[2])], out: true, ring2: () => prismRing(1) }
    }
  };

  /* Ruhige Variante (reduzierte Bewegung): kein Blitz, kein Zoom – ein Ring und wenige Motive, die sacht auseinandergleiten */
  function calm(E, F, x, y, t, R, big) {
    begin(E, t, 0, R, big ? 16 : 8); const B = F.still.big;
    E.ring(0, x, y, R * 0.7, R * (big ? 2.2 : 1.6), big ? 0.8 : 0.5, F.ring, 3 + t * 0.3);
    spray(E, big ? 12 : 5, i => B[i % B.length](), x, y, { r0: R * 0.85, dist: big ? R * 0.9 : D * 0.5, drag: 0.92, size: (big ? 30 : 15 * S), life: big ? 1.0 : L, spin: 0.8 });
  }
  function playMerge(E, F, x, y, t, c, R) { if (X.REDUCED) calm(E, F, x, y, t, R, false); else { begin(E, t, c, R, 64); F.merge(E, x, y, t, c, R); } }
  function playBurst(E, F, x, y, R) { if (X.REDUCED) calm(E, F, x, y, 9, R, true); else { begin(E, 9, 0, R, 72); F.burst(E, x, y, R); } }
  /* alle Bilder eines Themas vorab erzeugen (nichts wird erst im Fusions-Moment gezeichnet) */
  const NUL = { p() {}, ring() {}, sprites: 0, load: 0 };
  const warmed = {};
  function warm(key) { if (warmed[key]) return; warmed[key] = true; const F = FX[key]; for (const t of [2, 5, 9]) { begin(NUL, t, 4, 60, MAX); F.merge(NUL, 0, 0, t, 4, 60); } begin(NUL, 9, 0, 110, MAX); F.burst(NUL, 0, 0, 110); }

  /* ---------- Vorschau: eigener Mini-Pool, zeichnet wie das Spiel (Ringe, dann Bilder, dann additive Bilder) ---------- */
  function localEmitter() {
    const ps = [], rs = []; let live = 0, cur = 0;
    for (let i = 0; i < MAX; i++) ps.push({ on: false, x: 0, y: 0, vx: 0, vy: 0, img: null, size: 0, life: 0, max: 1, g: 0, drag: 0.985, rot: 0, vr: 0, add: false, grow: 0 });
    for (let i = 0; i < 28; i++) rs.push({ on: false, kind: 0, x: 0, y: 0, r0: 0, r1: 0, life: 0, max: 1, col: '#fff', w: 2 });
    const white = soft('#ffffff', 0.9);
    const one = (c, p) => { const t = p.life / p.max, s = p.size * (p.grow ? 1 + t * p.grow : 1), cs = Math.cos(p.rot) * s, sn = Math.sin(p.rot) * s; c.globalAlpha = t < 0.7 ? 1 : (1 - t) / 0.3; c.save(); c.transform(cs, sn, -sn, cs, p.x, p.y); c.drawImage(p.img, -0.5, -0.5, 1, 1); c.restore(); };
    return {
      p(x, y, vx, vy, o) { let p = null; for (let n = 0; n < MAX; n++) { cur = (cur + 1) % MAX; if (!ps[cur].on) { p = ps[cur]; break; } } if (!p) return; live++; p.on = true; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.img = o.img; p.size = o.size; p.life = 0; p.max = o.life; p.g = o.g || 0; p.drag = o.drag || 0.985; p.rot = o.rot || 0; p.vr = o.vr || 0; p.add = !!o.add; p.grow = o.grow || 0; },
      ring(kind, x, y, r0, r1, max, col, w) { let r = rs[0]; for (let i = 0; i < rs.length; i++) if (!rs[i].on) { r = rs[i]; break; } r.on = true; r.kind = kind; r.x = x; r.y = y; r.r0 = r0; r.r1 = r1; r.life = 0; r.max = max; r.col = col; r.w = w; },
      get sprites() { return live; }, load: 0,
      step(dt) {
        for (let i = 0; i < MAX; i++) { const p = ps[i]; if (!p.on) continue; p.life += dt; if (p.life >= p.max) { p.on = false; live--; continue; } const d = 1 - (1 - p.drag) * dt * 60; p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
        for (let i = 0; i < rs.length; i++) { const r = rs[i]; if (r.on) { r.life += dt; if (r.life >= r.max) r.on = false; } }
      },
      draw(c) {
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < rs.length; i++) { const r = rs[i]; if (!r.on) continue; const t = r.life / r.max, q = r.r0 + (r.r1 - r.r0) * (1 - (1 - t) * (1 - t) * (1 - t)); if (r.kind === 1) { c.globalAlpha = (1 - t) * (1 - t) * 0.85; c.drawImage(white, r.x - q, r.y - q, q * 2, q * 2); } else { c.globalAlpha = (1 - t) * 0.9; c.strokeStyle = r.col; c.lineWidth = r.w * (1 - t) + 0.6; c.beginPath(); c.arc(r.x, r.y, q, 0, TAU); c.stroke(); } }
        c.globalCompositeOperation = 'source-over'; for (let i = 0; i < MAX; i++) if (ps[i].on && !ps[i].add) one(c, ps[i]);
        c.globalCompositeOperation = 'lighter'; for (let i = 0; i < MAX; i++) if (ps[i].on && ps[i].add) one(c, ps[i]);
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      }
    };
  }

  /* ---------- Vorschaubild: der Moment als Standbild – Blitz, Ring und die Motive des Themas, groß und fest gesetzt ---------- */
  function still(g, F) {
    const S0 = F.still, r = X.rng(17), put0 = (img, x, y, s, rot) => { g.save(); g.translate(x, y); g.rotate(rot || 0); g.drawImage(img, -s / 2, -s / 2, s, s); g.restore(); };
    g.fillStyle = stops(g.createRadialGradient(50, 50, 0, 50, 50, 50), [0, 'rgba(26,10,64,.7)', 0.6, 'rgba(26,10,64,.55)', 1, 'rgba(26,10,64,0)']); g.fillRect(0, 0, 100, 100);
    if (S0.under) { g.globalCompositeOperation = 'lighter'; put0(S0.under(), 50, 50, 96, 0); g.globalCompositeOperation = 'source-over'; }
    put0(S0.ring(), 50, 50, 104, 0.4); if (S0.ring2) put0(S0.ring2(), 50, 50, 70, 0);
    g.globalCompositeOperation = 'lighter'; put0(S0.flash(), 50, 50, S0.core ? 70 : 62, 0.3); g.globalCompositeOperation = 'source-over';
    if (S0.core) put0(S0.core(), 50, 50, 30, 0);
    const nb = S0.big.length, ns = 8;
    for (let i = 0; i < ns; i++) { const a = -PI / 2 + (i + 0.5) * TAU / ns, d = 43 + r() * 3, im = S0.small[i % S0.small.length](); put0(im, 50 + Math.cos(a) * d, 50 + Math.sin(a) * d, 12 + r() * 4, S0.square ? 0 : S0.up ? 0 : S0.out ? a : r() * TAU); }
    for (let i = 0; i < nb; i++) { const a = -PI / 2 + i * TAU / nb + 0.25, d = 28 + (i % 2) * 3, im = S0.big[i](); put0(im, 50 + Math.cos(a) * d, 50 + Math.sin(a) * d, 27, S0.square || S0.up ? 0 : S0.out ? a : (r() - 0.5) * 1.2); }
  }

  return {
    FX, sprites: SP,
    apply(it) {
      const F = FX[it.theme];
      CosFx.fx = null;
      CosFx.fxMod = { merge: (x, y, t, c) => playMerge(X.fxEmit, F, x, y, t, c, RADII[t]), burst: (x, y) => playBurst(X.fxEmit, F, x, y, RADII[9]) };
      setTimeout(() => warm(it.theme), 60);
    },
    off() { CosFx.fxMod = null; },
    thumb(it) {
      const d = Math.min(2, window.devicePixelRatio || 1), px = Math.round((X.THUMB || 96) * d), cv = document.createElement('canvas'); cv.className = 'cthumb'; cv.width = cv.height = px;
      const g = cv.getContext('2d'); g.scale(px / 100, px / 100); still(g, FX[it.theme]);
      return cv;
    },
    /* Große Vorschau: zwei Früchte treffen sich, verschmelzen (Stufen klein bis groß, mit Combo), am Ende platzen zwei
       Wassermelonen. Die Kamera rückt je Stufe so nah heran, dass der Effekt die Bühne füllt. */
    stage(box, it) {
      const wrap = document.createElement('div'); wrap.className = 'fxStage'; const cv = document.createElement('canvas'); wrap.appendChild(cv); box.appendChild(wrap);
      const F = FX[it.theme], E = localEmitter(), SEQ = [[2, 1], [4, 1], [6, 2], [8, 3], [9, 0]], CYC = 1.8;
      const LAB = SEQ.map(s => s[0] === 9 ? 'Wassermelonen platzen' : 'Fusion Stufe ' + (s[0] + 1) + (s[1] > 1 ? ' · Combo ×' + s[1] : ''));
      const back = document.createElement('canvas'), FLOOR = 0.84;
      let t0 = performance.now(), last = t0, step = -1, fired = false, zoom = 0;
      warm(it.theme);
      requestAnimationFrame(function tick(now) {
        if (!cv.isConnected) return; requestAnimationFrame(tick);
        const dd = Math.min(2, window.devicePixelRatio || 1), w = wrap.clientWidth || 300, h = wrap.clientHeight || 260, cw = Math.round(w * dd), chh = Math.round(h * dd);
        if (cv.width !== cw || cv.height !== chh) {   // Bühne einmal je Größe vorrendern: Verlauf, Lichtkegel, Boden
          cv.width = back.width = cw; cv.height = back.height = chh; cv.style.width = w + 'px'; cv.style.height = h + 'px';
          const b = back.getContext('2d'), fy = chh * FLOOR; b.fillStyle = lin(b, 0, 0, 0, chh, [0, '#2c1672', 0.6, '#1d0d52', 1, '#150838']); b.fillRect(0, 0, cw, chh);
          b.fillStyle = stops(b.createRadialGradient(cw / 2, chh * 0.5, 0, cw / 2, chh * 0.5, cw * 0.6), [0, 'rgba(140,110,255,.26)', 1, 'rgba(140,110,255,0)']); b.fillRect(0, 0, cw, chh);
          b.fillStyle = lin(b, 0, fy, 0, chh, [0, 'rgba(120,96,240,.42)', 1, 'rgba(40,20,110,.2)']); b.fillRect(0, fy, cw, chh - fy);
          b.fillStyle = 'rgba(226,218,255,.75)'; b.fillRect(0, fy - dd, cw, dd * 2); b.fillStyle = 'rgba(20,8,60,.35)'; b.fillRect(0, fy + dd, cw, dd * 2);
        }
        const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now; const t = Math.max(0, now - t0) / 1000, c = cv.getContext('2d');
        const s = Math.floor(t / CYC) % SEQ.length, u = (t % CYC) / CYC, tier = SEQ[s][0], cmb = SEQ[s][1], melon = tier === 9;
        if (s !== step) { step = s; fired = false; }
        const R1 = melon ? RADII[9] : RADII[tier - 1], Rn = melon ? RADII[9] : RADII[tier];
        const want = Math.max(melon ? Rn * 5.2 : Rn * 4.4 + 60, (Rn * 3.1 + 50) * cw / (chh * FLOOR));   // sichtbare Breite: Effekt passt in Breite und Höhe
        zoom = zoom ? zoom + (want - zoom) * Math.min(1, dt * 7) : want;
        const k = cw / zoom;
        c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); c.setTransform(k, 0, 0, k, cw / 2, chh * FLOOR);
        if (u < 0.22) { const a = u / 0.22, dx = R1 * (2.3 - 1.4 * a * a); X.drawFruitAt(c, melon ? 9 : tier - 1, -dx, -R1, R1); X.drawFruitAt(c, melon ? 9 : tier - 1, dx, -R1, R1); }
        else {
          if (!fired) { fired = true; if (melon) { E.ring(1, 0, -Rn, 60, 260, 0.4, '#fff', 0); playBurst(E, F, -Rn * 0.9, -Rn, Rn); playBurst(E, F, Rn * 0.9, -Rn, Rn); } else { E.ring(1, 0, -Rn, Rn * 0.6, Rn * (1.9 + tier / 9), 0.28 + tier / 9 * 0.14, '#fff', 0); playMerge(E, F, 0, -Rn, tier, cmb, Rn); } }
          if (!melon) { const a = Math.min(1, (u - 0.22) / 0.2), sc = 0.35 + 0.65 * X.Ease.outBack(a); c.globalAlpha = u > 0.92 ? (1 - u) / 0.08 : 1; X.drawFruitAt(c, tier, 0, -Rn * sc, Rn * sc); c.globalAlpha = 1; }
        }
        E.step(dt); E.draw(c);
        c.setTransform(1, 0, 0, 1, 0, 0); c.font = '700 ' + Math.round(13 * dd) + 'px ' + X.FONT; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText(LAB[s], 12 * dd, 22 * dd);
      });
      return 'replace';
    },
    css: '.fxStage{position:relative;width:100%;height:260px;margin:0 0 8px;border-radius:16px;overflow:hidden}.pc .fxStage{height:340px}.fxStage canvas{display:block}'
  };
});
