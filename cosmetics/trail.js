/* Cosmetics Welle 1 – Drop-Trails (Slot trail).
   Spur der fallenden Frucht aus zwei Teilen:
   1. Band: ein vorgerendertes, zum Ende verjüngtes Bild im Thema (Zuckerstange, Frost, Ranke, Tuschestrich, Flamme …), das
      entlang der Flugbahn gestreckt wird; bei Retro und Tiefsee stattdessen eine Kette aus Blöcken bzw. Blasen.
   2. Partikel: dieselben Motive wie beim Fusions-Effekt in klein, aus einem festen Pool (Obergrenze 90), Ausstoß 30× pro
      Sekunde nur während des Falls, mit eigenem Bewegungscharakter (trudeln, aufsteigen, funkeln).
   Gezeichnet VOR den Früchten (also dahinter) und nach der Zielhilfe – die Zielhilfe wird nie verdeckt oder verschoben,
   nur eingefärbt. Keine Allokation pro Bild. Reduzierte Bewegung: nur das ruhige Band. Rein optisch. */
CosMods.def('trail', function (X) {
  'use strict';
  const { TAU, CosFx, hexA } = X;
  const MAX = 90, PI = Math.PI;
  let rnd = Math.random;   // fürs Vorschaubild kurz durch festen Zufall ersetzt

  /* ---------- Sprite-Werkstatt (Zeichenraum −1…1, Licht von oben links) ---------- */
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
  function glintPath(g, n, r, pinch) { g.beginPath(); g.moveTo(0, -r); for (let i = 0; i < n; i++) { const a = i * TAU / n - PI / 2, b = a + PI / n, e = a + TAU / n; g.quadraticCurveTo(Math.cos(b) * pinch, Math.sin(b) * pinch, Math.cos(e) * r, Math.sin(e) * r); } g.closePath(); }
  const shineDot = (g, x, y, rx, ry, rot) => { g.fillStyle = 'rgba(255,255,255,.9)'; oval(g, x, y, rx, ry, rot); g.fill(); };

  const glow = col => sprite('gl' + col, 48, g => { g.fillStyle = rad(g, 0, 0, 1, [0, '#ffffff', 0.2, lite(col, 0.5), 0.5, hexA(col, 0.5), 1, hexA(col, 0)]); g.fillRect(-1, -1, 2, 2); });
  const glint = col => sprite('gt' + col, 48, g => { g.fillStyle = rad(g, 0, 0, 0.6, [0, hexA(col, 0.75), 1, hexA(col, 0)]); g.fillRect(-1, -1, 2, 2); glintPath(g, 4, 0.97, 0.1); g.fillStyle = rad(g, 0, 0, 1, [0, '#ffffff', 0.4, '#ffffff', 1, lite(col, 0.25)]); g.fill(); g.lineWidth = 0.045; g.strokeStyle = hexA(deep(col, 0.25), 0.6); g.stroke(); });
  const puff = (col, a) => sprite('pf' + col + a, 64, g => { for (const p of [[-0.3, 0.1, 0.5], [0.3, 0.15, 0.48], [0, -0.25, 0.52], [0, 0.1, 0.6]]) { g.fillStyle = rad(g, p[0], p[1], p[2], [0, hexA(col, a), 0.6, hexA(col, a * 0.6), 1, hexA(col, 0)]); disc(g, p[0], p[1], p[2]); g.fill(); } });
  /* Zucker */
  const Z = ['#ff6fa8', '#4fd0ac', '#ffc23d', '#8fa8ff'];
  const sprinkle = col => sprite('zs' + col, 48, g => { g.beginPath(); g.moveTo(-0.58, -0.3); g.lineTo(0.58, -0.3); g.arc(0.58, 0, 0.3, -PI / 2, PI / 2); g.lineTo(-0.58, 0.3); g.arc(-0.58, 0, 0.3, PI / 2, -PI / 2); g.closePath(); g.fillStyle = lin(g, 0, -0.3, 0, 0.3, [0, lite(col, 0.55), 0.5, col, 1, deep(col, 0.3)]); g.fill(); g.lineWidth = 0.1; g.strokeStyle = deep(col, 0.5); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.1; g.beginPath(); g.moveTo(-0.52, -0.12); g.lineTo(0.2, -0.12); g.stroke(); });
  /* Retro */
  const INK = '#160a2e', RC = ['#ff4d4d', '#ffd23f', '#4dd2ff', '#6bff95'];
  const pixel = col => sprite('rp' + col, 32, g => { g.fillStyle = INK; g.fillRect(-0.9, -0.9, 1.8, 1.8); g.fillStyle = col; g.fillRect(-0.7, -0.7, 1.4, 1.4); g.fillStyle = lite(col, 0.6); g.fillRect(-0.7, -0.7, 1.4, 0.35); g.fillRect(-0.7, -0.7, 0.35, 1.4); g.fillStyle = deep(col, 0.42); g.fillRect(-0.7, 0.35, 1.4, 0.35); g.fillRect(0.35, -0.35, 0.35, 1.05); });
  const pxPlus = col => sprite('rx' + col, 40, g => { g.fillStyle = col; g.fillRect(-0.18, -0.9, 0.36, 1.8); g.fillRect(-0.9, -0.18, 1.8, 0.36); g.fillStyle = lite(col, 0.5); g.fillRect(-0.18, -0.54, 0.36, 1.08); g.fillRect(-0.54, -0.18, 1.08, 0.36); g.fillStyle = '#ffffff'; g.fillRect(-0.18, -0.18, 0.36, 0.36); });
  /* Eis */
  const ICE_D = '#3b86c4';
  const shard = col => sprite('es' + col, 48, g => { const P = [[0.98, 0], [0.1, -0.32], [-0.9, -0.1], [-0.7, 0.22], [0.15, 0.3]]; poly(g, P); g.fillStyle = lin(g, 0, -0.42, 0, 0.4, [0, '#ffffff', 0.5, col, 1, mix(col, ICE_D, 0.5)]); g.fill(); g.lineWidth = 0.08; g.strokeStyle = ICE_D; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 0.07; g.beginPath(); g.moveTo(0.84, 0); g.lineTo(-0.72, 0.03); g.stroke(); });
  const flake = () => sprite('ef', 48, g => { const arms = () => { for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -0.86); g.moveTo(0, -0.45); g.lineTo(0.24, -0.66); g.moveTo(0, -0.45); g.lineTo(-0.24, -0.66); g.stroke(); } }; g.strokeStyle = ICE_D; g.lineWidth = 0.24; arms(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.12; arms(); });
  /* Dschungel */
  const LEAF = ['#58c94a', '#2f9e44', '#9be05a'];
  function leafDraw(g, col, lw) {
    g.beginPath(); g.moveTo(-0.9, 0.05); g.bezierCurveTo(-0.5, -0.62, 0.45, -0.5, 0.92, 0); g.bezierCurveTo(0.45, 0.5, -0.4, 0.52, -0.9, 0.05); g.closePath();
    g.fillStyle = lin(g, 0, -0.5, 0, 0.5, [0, lite(col, 0.45), 0.5, col, 1, deep(col, 0.35)]); g.fill(); g.lineWidth = lw; g.strokeStyle = deep(col, 0.55); g.stroke();
    g.strokeStyle = hexA(deep(col, 0.6), 0.8); g.lineWidth = lw * 0.7; g.beginPath(); g.moveTo(-0.85, 0.04); g.quadraticCurveTo(0, -0.06, 0.85, 0); g.stroke();
    g.lineWidth = lw * 0.5; for (let i = 0; i < 3; i++) { const x = -0.45 + i * 0.38; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 0.2, -0.25); g.moveTo(x, 0); g.lineTo(x + 0.2, 0.26); g.stroke(); }
  }
  const leaf = col => sprite('dl' + col, 48, g => { g.translate(0.08, 0); leafDraw(g, col, 0.08); });
  /* Tiefsee */
  const bubble = () => sprite('tb', 64, g => {
    const r = 0.86; disc(g, 0, 0, r); g.fillStyle = rad(g, 0.1, 0.12, r * 1.05, [0, 'rgba(150,235,255,.04)', 0.6, 'rgba(140,230,255,.16)', 0.88, 'rgba(170,240,255,.5)', 1, 'rgba(235,252,255,.95)']); g.fill();
    g.lineWidth = 0.06; g.strokeStyle = 'rgba(24,96,150,.6)'; g.stroke(); disc(g, 0, 0, r - 0.055); g.strokeStyle = 'rgba(240,253,255,.95)'; g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 0.15; g.beginPath(); g.arc(0, 0, r * 0.6, PI * 1.08, PI * 1.42); g.stroke(); g.strokeStyle = 'rgba(190,255,245,.75)'; g.lineWidth = 0.07; g.beginPath(); g.arc(0, 0, r * 0.66, PI * 0.12, PI * 0.38); g.stroke();
  });
  /* Sakura */
  const PETAL = ['#ffb7cf', '#ffd3e0', '#fff1f5', '#ff8fb5'];
  const petal = col => sprite('sp' + col, 48, g => { g.translate(0.1, 0); g.beginPath(); g.moveTo(-0.85, 0); g.bezierCurveTo(-0.5, -0.62, 0.35, -0.72, 0.82, -0.22); g.lineTo(0.62, 0); g.lineTo(0.82, 0.22); g.bezierCurveTo(0.35, 0.72, -0.5, 0.62, -0.85, 0); g.closePath(); g.fillStyle = lin(g, -0.85, 0, 0.8, 0, [0, mix(col, '#ff5c93', 0.55), 0.45, col, 1, lite(col, 0.6)]); g.fill(); g.lineWidth = 0.07; g.strokeStyle = mix(col, '#c2336f', 0.6); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; oval(g, 0.15, -0.25, 0.28, 0.1, -0.25); g.fill(); });
  /* Geister */
  const wisp = col => sprite('gw' + col, 48, g => {
    g.fillStyle = rad(g, 0, 0.2, 0.95, [0, hexA(col, 0.55), 1, hexA(col, 0)]); g.fillRect(-1, -1, 2, 2);
    g.beginPath(); g.moveTo(0.05, -0.9); g.bezierCurveTo(0.5, -0.3, 0.55, 0.15, 0.42, 0.38); g.bezierCurveTo(0.3, 0.72, -0.3, 0.72, -0.42, 0.38); g.bezierCurveTo(-0.6, -0.05, -0.1, -0.35, 0.05, -0.9); g.closePath();
    g.fillStyle = lin(g, 0, -0.9, 0, 0.6, [0, hexA(col, 0.9), 0.5, lite(col, 0.45), 1, '#ffffff']); g.fill(); g.lineWidth = 0.06; g.strokeStyle = hexA(deep(col, 0.4), 0.7); g.stroke(); g.fillStyle = '#ffffff'; oval(g, 0, 0.3, 0.2, 0.24); g.fill();
  });
  const ghost = () => sprite('gg', 48, g => {
    g.beginPath(); g.moveTo(-0.62, 0.7); g.lineTo(-0.62, -0.1); g.bezierCurveTo(-0.62, -0.95, 0.62, -0.95, 0.62, -0.1); g.lineTo(0.62, 0.7); g.quadraticCurveTo(0.46, 0.42, 0.31, 0.7); g.quadraticCurveTo(0.155, 0.92, 0, 0.7); g.quadraticCurveTo(-0.155, 0.42, -0.31, 0.7); g.quadraticCurveTo(-0.46, 0.92, -0.62, 0.7); g.closePath();
    g.fillStyle = lin(g, -0.5, -0.8, 0.5, 0.8, [0, '#ffffff', 0.55, '#ece4ff', 1, '#b9a3f0']); g.fill(); g.lineWidth = 0.09; g.strokeStyle = '#5b3ea6'; g.stroke();
    g.fillStyle = '#2a1846'; oval(g, -0.22, -0.2, 0.1, 0.14); g.fill(); oval(g, 0.22, -0.2, 0.1, 0.14); g.fill(); oval(g, 0, 0.14, 0.08, 0.1); g.fill();
  });
  /* Neon */
  const NM = '#ff2bd6', NC = '#25e8ff';
  const dash = col => sprite('nd' + col, 48, g => { g.beginPath(); g.moveTo(-0.6, 0); g.lineTo(0.6, 0); g.strokeStyle = hexA(col, 0.35); g.lineWidth = 0.56; g.stroke(); g.strokeStyle = col; g.lineWidth = 0.26; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.1; g.stroke(); });
  const neonSq = col => sprite('nq' + col, 48, g => { g.beginPath(); g.rect(-0.5, -0.5, 1, 1); g.strokeStyle = hexA(col, 0.35); g.lineWidth = 0.36; g.stroke(); g.strokeStyle = col; g.lineWidth = 0.17; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.06; g.stroke(); });
  /* Vulkan */
  const ember = col => sprite('ve' + col, 48, g => { g.fillStyle = rad(g, 0, 0, 1, [0, '#ffffff', 0.2, '#ffe28a', 0.42, col, 0.7, hexA('#e03a00', 0.45), 1, 'rgba(200,30,0,0)']); g.fillRect(-1, -1, 2, 2); });
  const ash = () => sprite('va', 32, g => { const P = [[-0.7, -0.2], [0.1, -0.7], [0.75, -0.1], [0.3, 0.65], [-0.5, 0.5]]; poly(g, P); g.fillStyle = lin(g, -0.7, -0.7, 0.7, 0.7, [0, '#6a5252', 1, '#2a1c1e']); g.fill(); g.lineWidth = 0.14; g.strokeStyle = '#ff8a2a'; g.beginPath(); g.moveTo(P[0][0], P[0][1]); g.lineTo(P[1][0], P[1][1]); g.lineTo(P[2][0], P[2][1]); g.stroke(); });
  /* Weltall */
  const star4 = col => sprite('ws' + col, 48, g => { g.fillStyle = rad(g, 0, 0, 0.55, [0, hexA(col, 0.85), 1, hexA(col, 0)]); g.fillRect(-1, -1, 2, 2); g.fillStyle = rad(g, 0, 0, 1, [0, '#ffffff', 0.3, '#ffffff', 1, lite(col, 0.2)]); glintPath(g, 4, 0.98, 0.09); g.fill(); g.save(); g.rotate(PI / 4); glintPath(g, 4, 0.46, 0.07); g.fill(); g.restore(); });
  /* Gold */
  const coin = () => sprite('go', 48, g => {
    disc(g, 0, 0, 0.82); g.fillStyle = lin(g, -0.6, -0.8, 0.6, 0.8, [0, '#fff6c2', 0.4, '#ffd23f', 1, '#e09a00']); g.fill(); g.lineWidth = 0.09; g.strokeStyle = '#8a4b00'; g.stroke();
    disc(g, 0, 0, 0.56); g.fillStyle = lin(g, -0.5, -0.5, 0.5, 0.5, [0, '#f0b21a', 0.6, '#ffd95a', 1, '#fff0a6']); g.fill(); g.lineWidth = 0.05; g.strokeStyle = '#b87400'; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 0.09; g.beginPath(); g.arc(0, 0, 0.7, PI * 1.1, PI * 1.4); g.stroke();
  });
  /* Mythos */
  const RB = ['#ff4d6d', '#ffb347', '#ffe66d', '#6bff95', '#4dd2ff', '#9b6bff'];
  const prism = v => sprite('mp' + v, 48, g => { const P = [[0.98, 0], [0.1, -0.32], [-0.9, -0.1], [-0.7, 0.22], [0.15, 0.3]]; poly(g, P); const st = []; for (let i = 0; i < 6; i++) st.push(i / 5, RB[(i + v) % 6]); g.fillStyle = lin(g, -0.9, -0.2, 0.95, 0.2, st); g.fill(); g.lineWidth = 0.12; g.strokeStyle = 'rgba(90,60,170,.7)'; g.stroke(); g.lineWidth = 0.06; g.strokeStyle = '#ffffff'; g.stroke(); });
  const pearl = () => sprite('mo', 48, g => { disc(g, 0, 0, 0.8); g.fillStyle = rad(g, -0.25, -0.3, 1.15, [0, '#ffffff', 0.35, '#ffe9f6', 0.6, '#c9f3ff', 0.85, '#d7c6ff', 1, '#a48be0']); g.fill(); g.lineWidth = 0.09; g.strokeStyle = '#8a6fd0'; g.stroke(); shineDot(g, -0.28, -0.32, 0.16, 0.09, -0.7); });

  /* ---------- Bänder: 64 × 256 Pixel, Kopf unten (an der Frucht), Spitze oben ---------- */
  const BD = {};
  const ew = (u, w) => w * Math.pow(Math.sin(Math.min(1, Math.max(0, u)) * PI / 2), 1.25);   // halbe Breite bei u = 0 (Spitze) … 1 (Kopf)
  function taper(g, w, wav) { g.beginPath(); g.moveTo(32, 0); for (let i = 1; i <= 24; i++) { const u = i / 24; g.lineTo(32 - ew(u, w) * (wav ? 1 + Math.sin(u * 19) * wav : 1), u * 256); } for (let i = 24; i >= 1; i--) { const u = i / 24; g.lineTo(32 + ew(u, w) * (wav ? 1 + Math.sin(u * 23 + 1) * wav : 1), u * 256); } g.closePath(); }
  function fade(g, a0) { g.globalCompositeOperation = 'destination-in'; g.fillStyle = lin(g, 0, 0, 0, 256, [0, 'rgba(0,0,0,0)', 0.3, 'rgba(0,0,0,' + (a0 || 0.3) + ')', 0.8, 'rgba(0,0,0,.9)', 1, '#000000']); g.fillRect(0, 0, 64, 256); g.globalCompositeOperation = 'source-over'; }
  const softX = (g, w, col, a, mid) => { taper(g, w); g.fillStyle = lin(g, 32 - w, 0, 32 + w, 0, [0, hexA(col, 0), 0.5, hexA(mid || col, a), 1, hexA(col, 0)]); g.fill(); };
  function band(key, draw) { let c = BD[key]; if (c) return c; c = BD[key] = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; draw(g); return c; }
  const BANDS = {
    zucker: () => band('zucker', g => {   // Zuckerstange: schräge Streifen Rosa/Weiß/Mint
      g.save(); taper(g, 25); g.clip(); const C = ['#ff8fc0', '#fff5fa', '#8fe3cb', '#fff5fa'];
      for (let i = -2; i < 24; i++) { g.fillStyle = C[(i + 8) % 4]; g.beginPath(); g.moveTo(0, i * 15); g.lineTo(64, i * 15 - 38); g.lineTo(64, i * 15 - 23); g.lineTo(0, i * 15 + 15); g.fill(); }
      g.fillStyle = lin(g, 6, 0, 58, 0, [0, 'rgba(255,255,255,.6)', 0.35, 'rgba(255,255,255,0)', 1, 'rgba(190,60,130,.4)']); g.fillRect(0, 0, 64, 256); g.restore();
      taper(g, 25); g.lineWidth = 2.5; g.strokeStyle = 'rgba(204,70,140,.85)'; g.stroke(); fade(g, 0.4);
    }),
    eis: () => band('eis', g => {         // Froststrahl mit Kristallnadeln am Rand
      softX(g, 30, '#9ad8ff', 0.45); g.save(); taper(g, 21); g.clip(); g.fillStyle = lin(g, 10, 0, 54, 0, [0, '#7fc8ee', 0.3, '#ffffff', 0.62, '#cfefff', 1, '#5fb0e4']); g.fillRect(0, 0, 64, 256);
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.6; for (const x of [22, 33, 43]) { g.beginPath(); g.moveTo(x, 70 + (x % 3) * 30); g.lineTo(x, 256); g.stroke(); } g.restore();
      g.fillStyle = '#f2fcff'; for (let i = 0; i < 9; i++) { const u = 0.3 + i * 0.075, y = u * 256, w = ew(u, 21); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(32 + s * (w - 2), y - 5); g.lineTo(32 + s * (w + 7 + (i % 2) * 4), y - 14); g.lineTo(32 + s * (w - 2), y + 6); g.closePath(); g.fill(); } }
      taper(g, 21); g.lineWidth = 1.6; g.strokeStyle = 'rgba(59,134,196,.8)'; g.stroke(); fade(g, 0.35);
    }),
    dschungel: () => band('dschungel', g => {   // zwei verschlungene Ranken mit Blättern
      softX(g, 28, '#6fe05a', 0.4);
      for (const ph of [0, PI]) { g.beginPath(); for (let i = 0; i <= 48; i++) { const u = i / 48; g.lineTo(32 + Math.sin(u * 12 + ph) * 13 * Math.min(1, u * 1.6), u * 256); } g.strokeStyle = '#1f7a35'; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#8fe06a'; g.lineWidth = 2.2; g.stroke(); }
      for (let i = 0; i < 9; i++) { const u = 0.2 + i * 0.09, s = i % 2 ? 1 : -1; g.save(); g.translate(32 + s * 13 * Math.min(1, u * 1.6), u * 256); g.rotate(s > 0 ? -0.6 : PI + 0.6); g.translate(8, 0); g.scale(9, 9); leafDraw(g, LEAF[i % 3], 0.16); g.restore(); }
      fade(g, 0.4);
    }),
    tiefsee: () => band('tiefsee', g => {       // Wassersäule mit hellen Rändern
      taper(g, 26); g.fillStyle = lin(g, 6, 0, 58, 0, [0, 'rgba(120,240,255,0)', 0.16, 'rgba(170,246,255,.7)', 0.5, 'rgba(60,190,230,.28)', 0.84, 'rgba(170,246,255,.7)', 1, 'rgba(120,240,255,0)']); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(26, 110); g.lineTo(24, 256); g.moveTo(40, 150); g.lineTo(42, 256); g.stroke(); fade(g, 0.3);
    }),
    sakura: () => band('sakura', g => {         // Tuschestrich: Borstenspuren, zum Ende trocken auslaufend
      const r = X.rng(4); g.save(); taper(g, 25); g.clip(); g.fillStyle = 'rgba(255,183,207,.55)'; g.fillRect(0, 0, 64, 256);
      for (let i = 0; i < 70; i++) { const x = 8 + r() * 48, y0 = r() * r() * 190, c = i % 4; g.strokeStyle = c === 0 ? 'rgba(214,74,133,.6)' : c === 1 ? 'rgba(255,255,255,.85)' : 'rgba(255,214,228,.8)'; g.lineWidth = 0.8 + r() * 2.4; g.beginPath(); g.moveTo(x + (32 - x) * 0.5, y0); g.lineTo(x, 256); g.stroke(); }
      g.restore(); fade(g, 0.25);
    }),
    geister: () => band('geister', g => {       // Nebelschwade
      for (let i = 0; i < 16; i++) { const u = i / 15, y = 26 + u * 222, x = 32 + Math.sin(u * 8) * 7 * (1 - u * 0.5), rr = 8 + u * 20; g.fillStyle = rad(g, x, y, rr, [0, 'rgba(236,226,255,' + (0.2 + u * 0.45).toFixed(2) + ')', 1, 'rgba(180,150,255,0)']); disc(g, x, y, rr); g.fill(); }
    }),
    neon: () => band('neon', g => {             // zwei Leuchtröhren, die zur Spitze zusammenlaufen
      softX(g, 26, NM, 0.4, '#ffffff');
      for (const s of [-1, 1]) { const col = s < 0 ? NM : NC; g.beginPath(); g.moveTo(32, 4); for (let i = 1; i <= 24; i++) { const u = i / 24; g.lineTo(32 + s * ew(u, 21), u * 256); } g.strokeStyle = hexA(col, 0.4); g.lineWidth = 14; g.stroke(); g.strokeStyle = col; g.lineWidth = 6.5; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.stroke(); }
      fade(g, 0.5);
    }),
    neonCore: () => band('neonCore', g => { softX(g, 14, NC, 0.6, '#ffffff'); fade(g, 0.2); }),
    vulkan: () => band('vulkan', g => {         // Flamme: Rauch an der Spitze, Glut am Kopf
      softX(g, 31, '#ff5a00', 0.4); taper(g, 24, 0.16); g.fillStyle = lin(g, 0, 0, 0, 256, [0, 'rgba(70,40,40,.5)', 0.3, 'rgba(170,40,0,.85)', 0.6, '#ff5a00', 0.86, '#ffb020', 1, '#fff3b0']); g.fill();
      taper(g, 12, 0.2); g.fillStyle = lin(g, 0, 90, 0, 256, [0, 'rgba(255,200,60,0)', 0.6, 'rgba(255,230,140,.9)', 1, '#ffffff']); g.fill(); fade(g, 0.35);
    }),
    weltall: () => band('weltall', g => {       // Nebelstreif mit hellem Kern und Sternen
      const r = X.rng(6); softX(g, 30, '#7a5cff', 0.6); softX(g, 20, '#3fa8ff', 0.55, '#bfe4ff'); softX(g, 6, '#ffffff', 0.95);
      g.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { const u = 0.25 + r() * 0.75, x = 32 + (r() - 0.5) * 2 * ew(u, 24); disc(g, x, u * 256, 0.6 + r() * 1.3); g.fill(); }
      fade(g, 0.3);
    }),
    gold: () => band('gold', g => {             // Goldband mit Glanzstreifen und Funkeln
      const r = X.rng(9); softX(g, 30, '#ffc21a', 0.4); taper(g, 21); g.fillStyle = lin(g, 11, 0, 53, 0, [0, '#c98200', 0.2, '#ffd23f', 0.42, '#fff6c2', 0.6, '#ffd23f', 1, '#b87400']); g.fill();
      g.save(); taper(g, 21); g.clip(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(26, 60); g.lineTo(25, 256); g.stroke(); g.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { g.save(); g.translate(14 + r() * 36, 90 + r() * 160); const s = 3 + r() * 4; g.scale(s, s); glintPath(g, 4, 1, 0.12); g.fill(); g.restore(); } g.restore();
      taper(g, 21); g.lineWidth = 1.8; g.strokeStyle = 'rgba(138,75,0,.8)'; g.stroke(); fade(g, 0.35);
    }),
    mythos: v => band('mythos' + v, g => {      // Regenbogen: sechs Farbstreifen längs, heller Kern
      softX(g, 31, '#ffffff', 0.22);
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(32, 0); for (let j = 1; j <= 24; j++) { const u = j / 24; g.lineTo(32 + ew(u, 24) * (-1 + i / 3), u * 256); } for (let j = 24; j >= 1; j--) { const u = j / 24; g.lineTo(32 + ew(u, 24) * (-1 + (i + 1) / 3) + 0.6, u * 256); } g.closePath(); g.fillStyle = RB[(i + v) % 6]; g.fill(); }
      g.save(); taper(g, 24); g.clip(); g.fillStyle = lin(g, 8, 0, 56, 0, [0, 'rgba(255,255,255,.35)', 0.3, 'rgba(255,255,255,0)', 0.5, 'rgba(255,255,255,.4)', 0.7, 'rgba(255,255,255,0)', 1, 'rgba(60,20,120,.3)']); g.fillRect(0, 0, 64, 256); g.restore();
      taper(g, 24); g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke(); fade(g, 0.4);
    }),
    glowCore: col => band('core' + col, g => { softX(g, 16, col, 0.7, '#ffffff'); fade(g, 0.2); })
  };

  /* ---------- Themen ----------
     band: Bild (bw = Breite in Fruchtradien, ba = Deckkraft), core: additiver, flackernder Kern, chain: Kette entlang der Bahn.
     parts: Partikel-Sorten reihum – i Bild, s Größe (× R), add additiv, up aufrecht (keine Drehung), al Winkel fest.
     n Partikel je Ausstoß, life Lebensdauer, rise/fall Geschwindigkeit bzw. Schwerkraft, sway Pendeln, spin Drehung,
     grow Größenänderung über das Leben, tw Funkeln. guide: Farben der Zielhilfe. */
  const T = {
    zucker: { band: BANDS.zucker, bw: 1.45, ba: 0.82, n: 2, life: 0.5, vy: 60, fall: 260, out: 50, spin: 9, grow: -0.35,
      parts: [{ i: () => sprinkle(Z[0]), s: 0.42 }, { i: () => glint('#ffb3d1'), s: 0.5, add: true, tw: 1 }, { i: () => sprinkle(Z[1]), s: 0.42 }, { i: () => sprinkle(Z[2]), s: 0.42 }, { i: () => glint('#ffffff'), s: 0.42, add: true, tw: 1 }, { i: () => sprinkle(Z[3]), s: 0.42 }],
      guide: { glow: '#ff9cc7', line: '#ffe6f1' } },
    retro: { chain: 'pixel', n: 1, life: 0.4, vy: 0, out: 40, spin: 0, grow: 0, step: true,
      parts: [{ i: () => pixel(RC[0]), s: 0.3, up: true }, { i: () => pxPlus(RC[1]), s: 0.42, up: true }, { i: () => pixel(RC[2]), s: 0.3, up: true }, { i: () => pixel(RC[3]), s: 0.3, up: true }],
      guide: { glow: '#39ff6a', line: '#b6ffc9', dash: [4, 6] } },
    eis: { band: BANDS.eis, bw: 1.5, ba: 0.85, n: 1.6, life: 0.6, vy: 30, fall: 90, out: 40, sway: 22, spin: 2.6, grow: -0.3,
      parts: [{ i: flake, s: 0.5 }, { i: () => shard('#bfefff'), s: 0.5 }, { i: () => glint('#bfefff'), s: 0.5, add: true, tw: 1 }, { i: flake, s: 0.38 }, { i: () => shard('#e8fbff'), s: 0.44 }],
      guide: { glow: '#bff3ff', line: '#ffffff' } },
    dschungel: { band: BANDS.dschungel, bw: 1.5, ba: 0.9, n: 1.4, life: 0.75, vy: 40, fall: 120, out: 60, sway: 55, spin: 6, grow: -0.2,
      parts: [{ i: () => leaf(LEAF[0]), s: 0.62 }, { i: () => leaf(LEAF[2]), s: 0.54 }, { i: () => leaf(LEAF[1]), s: 0.62 }, { i: () => glow('#ffe36e'), s: 0.3, add: true, tw: 1 }],
      guide: { glow: '#9be26f', line: '#e6ffd1' } },
    tiefsee: { band: BANDS.tiefsee, bw: 1.5, ba: 0.7, chain: 'bubble', n: 1.2, life: 0.8, vy: -60, fall: -120, out: 30, sway: 26, spin: 0, grow: 0.45,
      parts: [{ i: bubble, s: 0.3, up: true }, { i: bubble, s: 0.2, up: true }, { i: () => glint('#7dffd8'), s: 0.34, add: true, tw: 1 }],
      guide: { glow: '#7ff3ff', line: '#d6fbff' } },
    sakura: { band: BANDS.sakura, bw: 1.5, ba: 0.85, n: 1.5, life: 0.85, vy: 40, fall: 90, out: 55, sway: 50, spin: 4.5, grow: -0.15,
      parts: [{ i: () => petal(PETAL[0]), s: 0.52 }, { i: () => petal(PETAL[2]), s: 0.46 }, { i: () => petal(PETAL[3]), s: 0.52 }, { i: () => petal(PETAL[1]), s: 0.46 }],
      guide: { glow: '#ffc2d6', line: '#fff0f5' } },
    geister: { band: BANDS.geister, bw: 1.8, ba: 0.9, n: 1.3, life: 0.7, vy: -50, fall: -80, out: 30, sway: 18, spin: 0, grow: 0.2,
      parts: [{ i: () => wisp('#b78cff'), s: 0.5, up: true }, { i: () => puff('#e6dcff', 0.4), s: 0.9, up: true }, { i: () => wisp('#ff9a3d'), s: 0.44, up: true }, { i: () => wisp('#b78cff'), s: 0.4, up: true }, { i: ghost, s: 0.62, up: true }],
      guide: { glow: '#b48cff', line: '#efe6ff' } },
    neon: { band: BANDS.neon, bw: 1.5, ba: 0.95, core: BANDS.neonCore, n: 1.5, life: 0.32, vy: 120, out: 20, spin: 0, grow: -0.5,
      parts: [{ i: () => dash(NM), s: 0.5, al: PI / 2 }, { i: () => dash(NC), s: 0.5, al: PI / 2 }, { i: () => neonSq(NC), s: 0.3, up: true }, { i: () => dash(NM), s: 0.4, al: 0 }],
      guide: { glow: NM, line: '#9ff6ff' } },
    vulkan: { band: BANDS.vulkan, bw: 1.5, ba: 0.86, core: () => BANDS.glowCore('#ffb020'), n: 2, life: 0.55, vy: -70, fall: -160, out: 60, sway: 36, spin: 6, grow: -0.65,
      parts: [{ i: () => ember('#ff8a1a'), s: 0.34, add: true }, { i: () => ember('#ffc233'), s: 0.26, add: true }, { i: ash, s: 0.22 }, { i: () => ember('#ff8a1a'), s: 0.22, add: true }],
      guide: { glow: '#ff6a1a', line: '#ffd9b0' } },
    weltall: { band: BANDS.weltall, bw: 1.6, ba: 0.85, core: () => BANDS.glowCore('#9fd0ff'), n: 2, life: 0.7, vy: 20, out: 50, spin: 1.6, grow: -0.5,
      parts: [{ i: () => star4('#ffffff'), s: 0.5, tw: 1 }, { i: () => glow('#c9a6ff'), s: 0.24, add: true }, { i: () => star4('#ffe066'), s: 0.42, tw: 1 }, { i: () => glow('#ffffff'), s: 0.2, add: true }, { i: () => star4('#9fd0ff'), s: 0.46, tw: 1 }],
      guide: { glow: '#9fd0ff', line: '#e6f2ff' } },
    gold: { band: BANDS.gold, bw: 1.45, ba: 0.84, core: () => BANDS.glowCore('#ffd76a'), n: 2, life: 0.6, vy: 60, fall: 320, out: 60, spin: 7, grow: -0.3,
      parts: [{ i: () => glint('#fff3c4'), s: 0.6, add: true, tw: 1 }, { i: coin, s: 0.36 }, { i: () => glow('#ffd76a'), s: 0.22, add: true }, { i: () => glint('#ffffff'), s: 0.44, add: true, tw: 1 }],
      guide: { glow: '#ffd23f', line: '#fff3c4' } },
    mythos: { band: () => BANDS.mythos(0), band2: () => BANDS.mythos(1), bw: 1.6, ba: 0.86, core: () => BANDS.glowCore('#ffffff'), n: 2.5, life: 0.7, vy: 30, out: 70, spin: 3, grow: -0.4,
      parts: [{ i: () => glint(RB[0]), s: 0.56, add: true, tw: 1 }, { i: () => prism(0), s: 0.5 }, { i: () => glint(RB[4]), s: 0.5, add: true, tw: 1 }, { i: pearl, s: 0.26 }, { i: () => glint(RB[2]), s: 0.56, add: true, tw: 1 }, { i: () => prism(3), s: 0.5 }, { i: () => glint(RB[5]), s: 0.46, add: true, tw: 1 }],
      guide: { glow: '#ffffff', line: '#ffffff' } }
  };

  /* ---------- Engine: fester Partikel-Pool, Band/Kette je Frucht ---------- */
  function engine(key) {
    const D = T[key], ps = [], P = D.parts;
    for (let i = 0; i < MAX; i++) ps.push({ on: false, x: 0, y: 0, vx: 0, vy: 0, g: 0, img: null, s: 0, life: 0, max: 1, rot: 0, vr: 0, ph: 0, add: false, tw: 0 });
    for (let i = 0; i < P.length; i++) P[i].img = P[i].i();   // Bilder einmal erzeugen
    const bandImg = D.band ? D.band() : null, band2 = D.band2 ? D.band2() : null, coreImg = D.core ? D.core() : null, chainImg = D.chain === 'bubble' ? bubble() : null;
    const blocks = D.chain === 'pixel' ? RC.map(pixel) : null;
    let cur = 0, k = 0, acc = 0, lastDraw = 0;
    function spawn(x, y, R, fallV) {
      acc += D.n; while (acc >= 1) {
        acc -= 1; let p = null; for (let n = 0; n < MAX; n++) { cur = (cur + 1) % MAX; if (!ps[cur].on) { p = ps[cur]; break; } } if (!p) { cur = (cur + 1) % MAX; p = ps[cur]; }   // voll: den nächsten überschreiben
        const d = P[k++ % P.length], side = rnd() < 0.5 ? -1 : 1, off = rnd();
        p.on = true; p.x = x + side * off * R * 0.75; p.y = y - R * (0.1 + rnd() * 0.5);   // startet hinter der Frucht und taucht an ihrer Oberkante auf
        p.vx = side * (D.out || 0) * (0.3 + off); p.vy = (D.vy || 0) * (0.6 + rnd() * 0.8) + fallV * 0.06; p.g = D.fall || 0;
        p.img = d.img; p.s = (R * d.s + 5) * (0.8 + rnd() * 0.45); p.life = 0; p.max = D.life * (0.7 + rnd() * 0.6);
        p.rot = d.up ? 0 : d.al != null ? d.al : rnd() * TAU; p.vr = d.up || d.al != null ? 0 : (rnd() - 0.5) * 2 * (D.spin || 0); p.ph = rnd() * TAU; p.add = !!d.add; p.tw = d.tw || 0;
        if (D.step) { p.x = Math.round(p.x / 8) * 8; p.y = Math.round(p.y / 8) * 8; p.vx = 0; p.vy = 0; }   // Retro: im Raster, steht still
      }
    }
    function one(c, p) {
      const u = p.life / p.max, pop = u < 0.15 ? u / 0.15 : 1;
      let s = p.s * pop * (2 - pop) * (1 + (D.grow || 0) * u); if (p.tw) s *= 0.72 + 0.28 * Math.sin(p.life * 22 + p.ph);
      if (D.step) { s = p.s * (u < 0.5 ? 1 : u < 0.8 ? 0.66 : 0.33); c.globalAlpha = 1; } else c.globalAlpha = u < 0.55 ? 1 : (1 - u) / 0.45;
      const cs = Math.cos(p.rot) * s, sn = Math.sin(p.rot) * s; c.save(); c.transform(cs, sn, -sn, cs, p.x, p.y); c.drawImage(p.img, -0.5, -0.5, 1, 1); c.restore();
    }
    function draw(c, dt) {
      const sw = D.sway || 0;
      for (let i = 0; i < MAX; i++) { const p = ps[i]; if (!p.on) continue; p.life += dt; if (p.life >= p.max) { p.on = false; continue; } p.vy += p.g * dt; p.x += (p.vx + (sw ? Math.sin(p.life * 7 + p.ph) * sw : 0)) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (c && !p.add) one(c, p); }
      if (!c) return;   // nur weiterrechnen (Vorschaubild)
      c.globalCompositeOperation = 'lighter'; for (let i = 0; i < MAX; i++) if (ps[i].on && ps[i].add) one(c, ps[i]);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    }
    /* Band bzw. Kette entlang der letzten Positionen tr = [x0, y0, x1, y1, …] (älteste zuerst). Die gemerkte Bahn umfasst je
       nach Bildrate unterschiedlich viel Zeit; die Länge wird deshalb auf etwa 0,3 s Fall umgerechnet. */
    let fNow = 0, fdt = 1 / 60;
    function ribbon(c, tr, R, now) {
      const n = tr.length >> 1; if (n < 2) return;
      const x1 = tr[n * 2 - 2], y1 = tr[n * 2 - 1], dx = x1 - tr[0], dy = y1 - tr[1], len = Math.hypot(dx, dy); if (len < 3) return;
      const calm = X.REDUCED, vis = Math.min(1, len / (R * 1.1));   // erst zeigen, wenn es hinter der Frucht hervorkommt
      const L = Math.min(len * Math.min(3, Math.max(1, 0.3 / (11 * fdt))), Math.max(len, y1 + 54 + R));   // nie über den Abwurfpunkt hinaus
      if (bandImg) {
        const w = R * D.bw;
        c.save(); c.translate(x1, y1); c.rotate(Math.atan2(dy, dx) - PI / 2);
        if (band2 && !calm) { const f = 0.5 + 0.5 * Math.sin(now * 7); c.globalAlpha = D.ba * vis; c.drawImage(bandImg, -w / 2, -L, w, L); c.globalAlpha = D.ba * vis * f; c.drawImage(band2, -w / 2, -L, w, L); }   // Farben wandern
        else { c.globalAlpha = D.ba * vis; c.drawImage(bandImg, -w / 2, -L, w, L); }
        if (coreImg) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = vis * (calm ? 0.6 : 0.55 + 0.35 * Math.sin(now * 31) * Math.sin(now * 13)); c.drawImage(coreImg, -w / 2, -L, w, L); c.globalCompositeOperation = 'source-over'; }
        c.restore();
      }
      if (chainImg) {   // Blasenkette: Blasen in festem Abstand entlang der Bahn, nach hinten kleiner, leicht pendelnd
        const ux = dx / len, uy = dy / len, gap = R * 0.62, m = Math.min(10, Math.floor(L / gap));
        for (let j = m; j >= 1; j--) { const u = 1 - j / (m + 1), s = R * (0.3 + 0.55 * u), side = (j % 2 ? 1 : -1) * R * 0.26 * (1 - u * 0.6) + (calm ? 0 : Math.sin(now * 9 + j * 1.3) * R * 0.12); c.globalAlpha = (0.3 + 0.7 * u) * vis; c.drawImage(chainImg, x1 - ux * j * gap - uy * side - s / 2, y1 - uy * j * gap + ux * side - s / 2, s, s); }
      } else if (blocks) {   // Pixelschweif: drei Spalten Blöcke im festen Raster (sie bleiben stehen, die Frucht fällt weiter), außen kürzer
        const q = Math.max(6, Math.round(R * 0.42)), st = q + 2, ux = dx / len, m = Math.min(12, Math.floor(L / st)), row0 = Math.floor(y1 / st);
        for (let j = m; j >= 1; j--) { const u = 1 - j / (m + 1), row = row0 - j, yy = row * st, xx = Math.round((x1 - ux * j * st) / 2) * 2, ci = ((row % 4) + 4) % 4; c.globalAlpha = (u < 0.34 ? 0.4 : u < 0.67 ? 0.7 : 1) * vis;
          c.drawImage(blocks[ci], xx - q / 2, yy - q / 2, q, q); if (u > 0.45) { c.drawImage(blocks[(ci + 1) % 4], xx - q / 2 - st, yy - q / 2, q, q); c.drawImage(blocks[(ci + 2) % 4], xx - q / 2 + st, yy - q / 2, q, q); } }
      }
      c.globalAlpha = 1;
    }
    return {
      guide: D.guide, ribbon, spawn, step: draw,
      emit(b, x, y, R, now) {
        if (now > fNow) { const f = now - fNow; if (f < 0.1) fdt += (f - fdt) * 0.2; fNow = now; } else if (now < fNow) fNow = now;   // Bildabstand (Spieluhr) mitschreiben
        if (X.REDUCED) return; const d = now - (b.trT || 0); if (d >= 0 && d < 1 / 30) return; b.trT = now; spawn(x, y, R, b.vy || 0);
      },
      drawGame(c, now) { const dt = lastDraw && now > lastDraw ? Math.min(0.05, now - lastDraw) : 0; lastDraw = now; draw(c, dt); }
    };
  }
  const engines = {};
  const get = key => engines[key] || (engines[key] = engine(key));

  return {
    sprites: SP, bands: BD,
    apply(it) { const e = get(it.theme); CosFx.trail = null; CosFx.trailMod = { guide: e.guide, ribbon: e.ribbon, emit: e.emit, draw: (c, now) => e.drawGame(c, now) }; },
    off() { CosFx.trailMod = null; },
    /* Vorschaubild: eine Frucht im Fall mit voller Spur, schräg gestellt, damit die Spur die Fläche nutzt */
    thumb(it) {
      const d = Math.min(2, window.devicePixelRatio || 1), px = Math.round((X.THUMB || 96) * d), cv = document.createElement('canvas'); cv.className = 'cthumb'; cv.width = cv.height = px;
      const g = cv.getContext('2d'), e = engine(it.theme), tr = [], R = 17, RB2 = 25;   // Band und Partikel etwas größer als die Frucht verlangt: lesbar bei 96 px
      rnd = X.rng(11 + it.theme.length * 7);
      g.scale(px / 100, px / 100);
      g.translate(71, 75); g.rotate(-0.62);   // Fallrichtung zeigt nach unten rechts, die Spur füllt die Diagonale
      g.save(); g.translate(0, -40); g.scale(0.6, 1.02); g.fillStyle = stops(g.createRadialGradient(0, 0, 0, 0, 0, 50), [0, 'rgba(26,10,64,.62)', 0.55, 'rgba(26,10,64,.42)', 1, 'rgba(26,10,64,0)']); g.fillRect(-50, -50, 100, 100); g.restore();   // dunkler Grund nur entlang der Spur
      for (let i = 0; i < 14; i++) { const y = -104 + i * 8; tr.push(0, y); if (tr.length > 24) tr.splice(0, 2); if (i > 2) e.spawn(0, y, RB2, 0); e.step(null, 1 / 24); }
      e.ribbon(g, tr, RB2 * 1.2, 0); if (!T[it.theme].core) e.ribbon(g, tr, RB2 * 1.2, 0); e.step(g, 0);   // Bänder ohne Lichtkern doppelt: im kleinen Bild kräftiger
      g.rotate(0.62); X.drawFruitAt(g, 2, 0, 0, R + 1);
      rnd = Math.random;
      return cv;
    },
    /* Große Vorschau: Schleife mit Drops verschiedener Früchte inkl. Zielhilfe in den Farben des Trails.
       Welt-Ausschnitt 300 Einheiten hoch (Abwurf oben, Boden unten), damit Frucht und Spur groß genug sind. */
    stage(box, it) {
      const wrap = document.createElement('div'); wrap.className = 'trStage'; const cv = document.createElement('canvas'); wrap.appendChild(cv); box.appendChild(wrap);
      const e = engine(it.theme), back = document.createElement('canvas'), SEQ = [[2, -70], [4, 62], [3, 0], [1, 96], [4, -44]], TOP = -36, FLOOR = 236, VIEW = 300, CYC = 1.7, DASH = [7, 9], NO = [];
      const fake = { trT: 0, vy: 0 }, tr = []; let t0 = performance.now(), last = t0, landed = false;
      requestAnimationFrame(function tick(now) {
        if (!cv.isConnected) return; requestAnimationFrame(tick);
        const dd = Math.min(2, window.devicePixelRatio || 1), w = wrap.clientWidth || 300, h = wrap.clientHeight || 260, cw = Math.round(w * dd), chh = Math.round(h * dd), k = chh / VIEW;
        if (cv.width !== cw || cv.height !== chh) {   // Bühne einmal je Größe vorrendern: Verlauf, Lichtkegel, Boden
          cv.width = back.width = cw; cv.height = back.height = chh; cv.style.width = w + 'px'; cv.style.height = h + 'px';
          const b = back.getContext('2d'), fy = (FLOOR - TOP) * k; b.fillStyle = lin(b, 0, 0, 0, chh, [0, '#2c1672', 0.6, '#1d0d52', 1, '#150838']); b.fillRect(0, 0, cw, chh);
          b.fillStyle = stops(b.createRadialGradient(cw / 2, chh * 0.5, 0, cw / 2, chh * 0.5, cw * 0.6), [0, 'rgba(140,110,255,.24)', 1, 'rgba(140,110,255,0)']); b.fillRect(0, 0, cw, chh);
          b.fillStyle = lin(b, 0, fy, 0, chh, [0, 'rgba(120,96,240,.42)', 1, 'rgba(40,20,110,.2)']); b.fillRect(0, fy, cw, chh - fy);
          b.fillStyle = 'rgba(226,218,255,.75)'; b.fillRect(0, fy - dd, cw, dd * 2); b.fillStyle = 'rgba(20,8,60,.35)'; b.fillRect(0, fy + dd, cw, dd * 2);
        }
        const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now; const t = Math.max(0, now - t0) / 1000, c = cv.getContext('2d');
        c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); c.setTransform(k, 0, 0, k, cw / 2, -TOP * k);
        const i = Math.floor(t / CYC) % SEQ.length, u = (t % CYC) / CYC, tier = SEQ[i][0], x = SEQ[i][1], R = X.RADII_BASE[tier], land = FLOOR - R, top = 6;
        let y = top;
        if (u < 0.3) {   // zielen: Zielhilfe in Trail-Farben
          c.lineCap = 'round'; c.globalAlpha = 0.16; c.strokeStyle = e.guide.glow; c.lineWidth = 9; c.setLineDash(NO); c.beginPath(); c.moveTo(x, top + R); c.lineTo(x, land); c.stroke();
          c.globalAlpha = 0.75; c.strokeStyle = e.guide.line; c.lineWidth = 2.2; c.setLineDash(e.guide.dash || DASH); c.lineDashOffset = -t * 40; c.beginPath(); c.moveTo(x, top + R); c.lineTo(x, land); c.stroke();
          c.globalAlpha = 0.28; c.lineWidth = 1.6; c.setLineDash(DASH); c.beginPath(); c.arc(x, land, R, 0, TAU); c.stroke(); c.setLineDash(NO); c.globalAlpha = 1; tr.length = 0;
        } else {
          const f = Math.min(1, (u - 0.3) / 0.36); y = top + (land - top) * f * f;
          if (f < 1) { tr.push(x, y); if (tr.length > 24) tr.splice(0, 2); fake.vy = 2 * (land - top) * f / (0.36 * CYC); e.emit(fake, x, y, R, t); landed = false; }
          else if (tr.length) { if (!landed) { landed = true; tr.push(x, y); } tr.splice(0, 2); }   // Band läuft an der Frucht aus
          if (tr.length) e.ribbon(c, tr, R, t);
        }
        e.step(c, dt);
        const sq = u > 0.66 && u < 0.76 ? Math.sin((u - 0.66) / 0.1 * PI) * 0.1 : 0;   // kleines Aufsetzen
        c.save(); c.translate(x, y + R * sq); c.scale(1 + sq, 1 - sq); X.drawFruitAt(c, tier, 0, 0, R); c.restore();
      });
      return 'replace';
    },
    css: '.trStage{position:relative;width:100%;height:260px;margin:0 0 8px;border-radius:16px;overflow:hidden}.pc .trStage{height:340px}.trStage canvas{display:block}'
  };
});
