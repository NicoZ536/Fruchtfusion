/* Cosmetics Welle 1 – Hintergründe (Slot background).
   Eigener Canvas hinter dem Spiel (#bgCv). Je Szene: vorgerenderte Ebenen (einmal je Bildschirmgröße), wenige bewegte Ebenen
   (Versatz/Transform) und ein Partikel-Pool mit fester Obergrenze. Läuft mit 30 fps, unabhängig vom Spiel.
   Lesbarkeit: hinter dem Glas eine ruhige, abgedunkelte Zone; keine harten Muster dort. Im Menü gedämpft. */
CosMods.def('background', function (X) {
  'use strict';
  const { TAU, CosFx, rng } = X;
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null, reduced = () => !!(mq && mq.matches);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const lin = (g, x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i < st.length; i += 2) q.addColorStop(st[i], st[i + 1]); return q; };
  const rad = (g, x, y, r, st) => { const q = g.createRadialGradient(x, y, 0, x, y, r); for (let i = 0; i < st.length; i += 2) q.addColorStop(st[i], st[i + 1]); return q; };
  /* gleiche Farbe mit Deckkraft 0 (Verlauf ins Transparente ohne Grauschleier) */
  const clear = col => { if (col.startsWith('rgba')) return col.replace(/,\s*[\d.]+\)$/, ',0)'); const h = col.replace('#', '').slice(0, 6), n = parseInt(h, 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',0)'; };
  const blob = (g, x, y, r, col) => { g.fillStyle = rad(g, x, y, r, [0, col, 1, clear(col)]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const hills = (g, w, h, y0, amp, col, seed, n) => { const r = rng(seed); g.fillStyle = col; g.beginPath(); g.moveTo(0, h); g.lineTo(0, y0); let x = 0; while (x < w) { const nx = x + w / (n || 6) * (0.6 + r() * 0.8); g.quadraticCurveTo((x + nx) / 2, y0 - amp * (0.4 + r() * 0.8), nx, y0 + (r() - 0.5) * amp * 0.3); x = nx; } g.lineTo(w, h); g.closePath(); g.fill(); };
  const peaks = (g, w, h, y0, amp, col, seed, n, snow) => { const r = rng(seed); g.fillStyle = col; g.beginPath(); g.moveTo(0, h); g.lineTo(0, y0); const pts = []; for (let i = 0; i <= n; i++) { const x = w * i / n, y = y0 - (i % 2 ? amp * (0.5 + r() * 0.6) : amp * 0.1 * r()); pts.push([x, y]); g.lineTo(x, y); } g.lineTo(w, h); g.closePath(); g.fill(); if (snow) { g.fillStyle = snow; pts.forEach(([x, y], i) => { if (i % 2) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - amp * 0.18, y + amp * 0.22); g.lineTo(x + amp * 0.18, y + amp * 0.22); g.closePath(); g.fill(); } }); } };
  const star = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const petal = (c, s, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, s, s * 0.6, 0, 0, TAU); c.fill(); };

  /* ---------- Szenen: sky(g,w,h,u) = statische Ebene; mid = bewegte Ebene (Versatz); parts = Partikel ---------- */
  const S = {
    zucker: {
      body: ['#ffc6dd', '#ffe3ef', '#c6f2e2'],
      sky(g, w, h, u) { g.fillStyle = lin(g, 0, 0, 0, h, [0, '#ffb6d3', 0.5, '#ffd9e8', 1, '#b6efd9']); g.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 9; i++) { const x = r() * w, y = h * (0.15 + r() * 0.7); for (let j = 0; j < 5; j++) blob(g, x + (j - 2) * 26 * u, y + Math.sin(j) * 8 * u, 40 * u, 'rgba(255,255,255,.55)'); } },
      mid(g, w, h, u) { const r = rng(9); for (let i = 0; i < 6; i++) { const x = r() * w, y = h * (0.1 + r() * 0.8); for (let j = 0; j < 4; j++) blob(g, x + j * 30 * u, y + (j % 2) * 10 * u, 34 * u, 'rgba(255,240,248,.5)'); } },
      calm: 'rgba(150,60,120,.24)', drift: 6, parts: { n: 30, col: ['#ff6fa8', '#7fe0c4', '#ffd36e', '#9fb7ff'], kind: 'sprinkle', speed: 18 }
    },
    retro: {
      body: ['#0b0626', '#1b0f4a', '#06203a'],
      sky(g, w, h, u) {
        g.fillStyle = lin(g, 0, 0, 0, h, [0, '#06051a', 0.55, '#1b0f4a', 1, '#04131f']); g.fillRect(0, 0, w, h);
        const r = rng(4); for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.5 ? '#ffffff' : '#9ff6ff'; const s = Math.ceil(2 * u); g.fillRect(Math.floor(r() * w / s) * s, Math.floor(r() * h * 0.6 / s) * s, s, s); }
        // Pixelberge
        const s = Math.ceil(8 * u); g.fillStyle = '#2b1b6e'; for (let x = 0; x < w; x += s) { const hh = (Math.sin(x * 0.013) * 0.5 + 0.5) * h * 0.12 + h * 0.06; g.fillRect(x, h * 0.62 - hh, s, hh); }
      },
      grid: '#39ff6a', drift: 0, parts: null, scan: true
    },
    eis: {
      body: ['#cfefff', '#a9dcf5', '#e9f7ff'],
      sky(g, w, h, u) { g.fillStyle = lin(g, 0, 0, 0, h, [0, '#9fd6f2', 0.6, '#d6f1ff', 1, '#f2fbff']); g.fillRect(0, 0, w, h); peaks(g, w, h, h * 0.62, h * 0.25, '#b3d9ee', 5, 7, 'rgba(255,255,255,.9)'); peaks(g, w, h, h * 0.75, h * 0.18, '#d4ecf8', 8, 9, '#ffffff'); },
      calm: 'rgba(40,80,140,.26)', drift: 0, parts: { n: 40, col: ['#ffffff'], kind: 'snow', speed: 30 }
    },
    dschungel: {
      body: ['#0f3d1c', '#1d5a26', '#0a2a12'],
      sky(g, w, h, u) {
        g.fillStyle = lin(g, 0, 0, 0, h, [0, '#123f1e', 0.5, '#1f6a2c', 1, '#0b2a12']); g.fillRect(0, 0, w, h);
        const r = rng(12); for (let i = 0; i < 26; i++) { const x = r() < 0.5 ? r() * w * 0.25 : w * 0.75 + r() * w * 0.25, y = r() * h; g.save(); g.translate(x, y); g.rotate(r() * TAU); g.fillStyle = r() < 0.5 ? 'rgba(40,120,40,.75)' : 'rgba(20,80,30,.8)'; g.beginPath(); g.ellipse(0, 0, 60 * u, 18 * u, 0, 0, TAU); g.fill(); g.restore(); }
        hills(g, w, h, h * 0.86, h * 0.08, '#0a2410', 2, 5);
      },
      mid(g, w, h, u) { g.strokeStyle = 'rgba(30,90,30,.8)'; g.lineWidth = 5 * u; for (const x of [w * 0.06, w * 0.94]) { g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 30 * u, h * 0.3, x - 30 * u, h * 0.6, x + 10 * u, h); g.stroke(); } },
      drift: 4, parts: { n: 20, col: ['#f6ff7a'], kind: 'firefly', speed: 10 }
    },
    tiefsee: {
      body: ['#063a63', '#05264a', '#020c1c'],
      sky(g, w, h, u) {
        g.fillStyle = lin(g, 0, 0, 0, h, [0, '#0a5f8f', 0.45, '#063a63', 1, '#020a18']); g.fillRect(0, 0, w, h);
        for (let i = 0; i < 5; i++) { const x = w * (0.1 + i * 0.2); g.fillStyle = lin(g, x, 0, x, h * 0.7, [0, 'rgba(160,240,255,.18)', 1, 'rgba(160,240,255,0)']); g.beginPath(); g.moveTo(x - 20 * u, 0); g.lineTo(x + 30 * u, 0); g.lineTo(x + 120 * u, h * 0.7); g.lineTo(x + 20 * u, h * 0.7); g.closePath(); g.fill(); }
        hills(g, w, h, h * 0.9, h * 0.05, '#2a1f18', 4, 7);
        const cor = (x, col) => { g.strokeStyle = col; g.lineWidth = 7 * u; g.lineCap = 'round'; const b = h * 0.92; g.beginPath(); g.moveTo(x, b); g.lineTo(x, b - 60 * u); g.moveTo(x, b - 25 * u); g.lineTo(x - 22 * u, b - 50 * u); g.moveTo(x, b - 40 * u); g.lineTo(x + 20 * u, b - 70 * u); g.stroke(); };
        cor(w * 0.08, '#ff7a9a'); cor(w * 0.92, '#ffa24d'); cor(w * 0.18, '#c78bff');
      },
      jelly: true, drift: 0, parts: { n: 30, col: ['rgba(200,250,255,.7)'], kind: 'bubble', speed: 34 }
    },
    sakura: {
      body: ['#ffe1ea', '#f6c6d6', '#fff4f0'],
      sky(g, w, h, u) {
        g.fillStyle = lin(g, 0, 0, 0, h, [0, '#ffd2df', 0.55, '#ffeef2', 1, '#f9e4d8']); g.fillRect(0, 0, w, h);
        blob(g, w * 0.75, h * 0.2, 70 * u, 'rgba(255,120,140,.35)');
        peaks(g, w, h, h * 0.7, h * 0.22, 'rgba(90,70,90,.25)', 6, 3, 'rgba(255,255,255,.7)');
        // Torii-Silhouette rechts
        const x = w * 0.82, y = h * 0.78, s = 60 * u; g.fillStyle = 'rgba(180,40,60,.55)'; g.fillRect(x - s * 0.5, y - s, s * 0.08, s); g.fillRect(x + s * 0.42, y - s, s * 0.08, s); g.fillRect(x - s * 0.65, y - s * 1.05, s * 1.3, s * 0.1); g.fillRect(x - s * 0.5, y - s * 0.8, s, s * 0.06);
        hills(g, w, h, h * 0.86, h * 0.04, '#e9c2c9', 3, 4);
        // Zweig oben links
        g.strokeStyle = '#4a2a2a'; g.lineWidth = 6 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, h * 0.05); g.quadraticCurveTo(w * 0.15, h * 0.1, w * 0.3, h * 0.06); g.stroke();
        const r = rng(2); for (let i = 0; i < 14; i++) { g.save(); g.translate(r() * w * 0.32, h * (0.03 + r() * 0.08)); for (let j = 0; j < 5; j++) { g.rotate(TAU / 5); g.fillStyle = '#ffc2d6'; g.beginPath(); g.ellipse(0, -5 * u, 3.5 * u, 5 * u, 0, 0, TAU); g.fill(); } g.restore(); }
      },
      calm: 'rgba(120,50,80,.24)', drift: 0, parts: { n: 30, col: ['#ffc2d6', '#ffd8e5', '#ffffff'], kind: 'petal', speed: 26 }
    },
    geister: {
      body: ['#1c0f3a', '#2d1656', '#0e0820'],
      sky(g, w, h, u) {
        g.fillStyle = lin(g, 0, 0, 0, h, [0, '#120822', 0.5, '#2d1656', 1, '#0e0820']); g.fillRect(0, 0, w, h);
        blob(g, w * 0.78, h * 0.16, 90 * u, 'rgba(255,240,200,.35)'); star(g, w * 0.78, h * 0.16, 34 * u, '#fff3d0');
        hills(g, w, h, h * 0.84, h * 0.1, '#170b2c', 7, 4);
        const tree = (x, y, s) => { g.strokeStyle = '#0d061a'; g.lineCap = 'round'; g.lineWidth = 6 * u; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 * u, y - s); g.moveTo(x + 4 * u, y - s * 0.6); g.lineTo(x - s * 0.35, y - s * 0.85); g.moveTo(x + 5 * u, y - s * 0.75); g.lineTo(x + s * 0.4, y - s); g.stroke(); };
        tree(w * 0.08, h * 0.86, 110 * u); tree(w * 0.93, h * 0.85, 90 * u);
        const pk = (x, y) => { g.fillStyle = '#ff8a1f'; g.beginPath(); g.ellipse(x, y, 16 * u, 12 * u, 0, 0, TAU); g.fill(); g.fillStyle = '#ffe08a'; g.fillRect(x - 8 * u, y - 3 * u, 5 * u, 4 * u); g.fillRect(x + 3 * u, y - 3 * u, 5 * u, 4 * u); };
        pk(w * 0.15, h * 0.9); pk(w * 0.88, h * 0.91);
      },
      fog: true, drift: 0, parts: { n: 8, col: ['#1a0d33'], kind: 'bat', speed: 40 }
    },
    neon: {
      body: ['#0a0418', '#1a0638', '#05010c'],
      sky(g, w, h, u) {
        g.fillStyle = lin(g, 0, 0, 0, h, [0, '#05010f', 0.55, '#1a0638', 1, '#05010c']); g.fillRect(0, 0, w, h);
        blob(g, w * 0.5, h * 0.58, w * 0.6, 'rgba(255,43,214,.18)');
        const r = rng(15); let x = 0; const b = h * 0.62;
        while (x < w) { const bw = (24 + r() * 50) * u, bh = (50 + r() * 180) * u; g.fillStyle = '#0d0624'; g.fillRect(x, b - bh, bw, bh); for (let wy = b - bh + 8 * u; wy < b - 6 * u; wy += 10 * u) for (let wx = x + 4 * u; wx < x + bw - 6 * u; wx += 9 * u) if (r() < 0.35) { g.fillStyle = r() < 0.5 ? 'rgba(255,43,214,.8)' : 'rgba(37,232,255,.8)'; g.fillRect(wx, wy, 4 * u, 4 * u); } x += bw + 2 * u; }
      },
      grid: '#ff2bd6', drift: 0, parts: null
    },
    vulkan: {
      body: ['#2a0a06', '#4a120a', '#120403'],
      sky(g, w, h, u) {
        g.fillStyle = lin(g, 0, 0, 0, h, [0, '#160504', 0.5, '#4a120a', 1, '#100302']); g.fillRect(0, 0, w, h);
        g.fillStyle = '#1a0806'; g.beginPath(); g.moveTo(w * 0.05, h); g.lineTo(w * 0.38, h * 0.46); g.lineTo(w * 0.62, h * 0.46); g.lineTo(w * 0.95, h); g.closePath(); g.fill();
        blob(g, w * 0.5, h * 0.44, 120 * u, 'rgba(255,90,0,.55)');
        g.strokeStyle = '#ff6a1a'; g.lineWidth = 5 * u; g.shadowColor = '#ff4500'; g.shadowBlur = 14 * u; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(w * 0.45, h * 0.47); g.quadraticCurveTo(w * 0.2, h * 0.55, w * 0.06, h); g.moveTo(w * 0.56, h * 0.47); g.quadraticCurveTo(w * 0.82, h * 0.58, w * 0.94, h); g.stroke(); g.shadowBlur = 0; g.globalAlpha = 1;
      },
      drift: 0, glowPulse: true, parts: { n: 35, col: ['#ffb02e', '#ff6a1a', '#ffe08a'], kind: 'ember', speed: 40 }
    },
    weltall: {
      body: ['#0a0628', '#160c4a', '#05031a'],
      sky(g, w, h, u) {
        g.fillStyle = lin(g, 0, 0, 0, h, [0, '#05031a', 0.5, '#120a3e', 1, '#05031a']); g.fillRect(0, 0, w, h);
        blob(g, w * 0.25, h * 0.3, 180 * u, 'rgba(120,60,220,.35)'); blob(g, w * 0.8, h * 0.65, 200 * u, 'rgba(40,120,255,.3)'); blob(g, w * 0.6, h * 0.2, 120 * u, 'rgba(255,80,180,.22)');
        const r = rng(21); for (let i = 0; i < 160; i++) star(g, r() * w, r() * h, (0.4 + r() * 1.2) * u, 'rgba(255,255,255,' + (0.3 + r() * 0.7) + ')');
        const px = w * 0.86, py = h * 0.12, pr = 34 * u; g.fillStyle = lin(g, px - pr, py - pr, px + pr, py + pr, [0, '#ffd08a', 1, '#c2541f']); g.beginPath(); g.arc(px, py, pr, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,230,180,.7)'; g.lineWidth = 3 * u; g.beginPath(); g.ellipse(px, py, pr * 1.7, pr * 0.4, -0.3, 0, TAU); g.stroke();
      },
      mid(g, w, h, u) { const r = rng(31); for (let i = 0; i < 70; i++) star(g, r() * w, r() * h, (0.8 + r() * 1.4) * u, 'rgba(200,220,255,.9)'); },
      drift: 5, parts: { n: 2, col: ['#ffffff'], kind: 'shoot', speed: 400 }
    },
    gold: {
      body: ['#2a0a14', '#3d0f1e', '#120408'],
      sky(g, w, h, u) {
        g.fillStyle = lin(g, 0, 0, 0, h, [0, '#14040a', 0.5, '#3d0f1e', 1, '#0e0306']); g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(224,164,0,.28)'; g.lineWidth = 1.5 * u;
        const s = 70 * u; for (let y = -s; y < h + s; y += s) for (let x = 0; x < w + s; x += s) { g.beginPath(); g.arc(x, y, s * 0.5, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.5, 0, Math.PI); g.stroke(); }
        g.fillStyle = lin(g, 0, h * 0.88, 0, h, [0, '#f2ede4', 1, '#cfc6b4']); g.fillRect(0, h * 0.9, w, h * 0.1); g.fillStyle = '#e0a400'; g.fillRect(0, h * 0.9, w, 3 * u);
      },
      sweep: true, drift: 0, parts: { n: 25, col: ['#ffe08a', '#fff3c4'], kind: 'glitter', speed: 12 }
    },
    mythos: {
      body: ['#0b0a2a', '#1a1050', '#05041a'],
      sky(g, w, h, u) { g.fillStyle = lin(g, 0, 0, 0, h, [0, '#06061c', 0.6, '#141046', 1, '#05041a']); g.fillRect(0, 0, w, h); const r = rng(41); for (let i = 0; i < 90; i++) star(g, r() * w, r() * h, (0.4 + r()) * u, 'rgba(255,255,255,' + (0.3 + r() * 0.6) + ')'); },
      aurora: true, drift: 0, parts: { n: 24, col: ['#ff4d6d', '#ffe66d', '#6bff95', '#4dd2ff', '#9b6bff'], kind: 'glitter', speed: 10 }
    }
  };

  /* ---------- Szene aufbauen (je Größe einmal) ---------- */
  function build(key, w, h, u, glass) {
    const T = S[key], sky = mk(w, h), g = sky.getContext('2d');
    T.sky(g, w, h, u);
    // Ruhige Zone hinter dem Glas: weiche Abdunklung, keine harten Muster
    let calm = null;
    if (glass) { calm = mk(w, h); const q = calm.getContext('2d'), cx = glass.x + glass.w / 2, cy = glass.y + glass.h / 2, r = Math.max(glass.w, glass.h) * 0.75, col = T.calm || 'rgba(8,4,28,.36)'; q.fillStyle = rad(q, cx, cy, r, [0, col, 0.6, col.replace(/,\s*([\d.]+)\)$/, (m, a) => ',' + (a * 0.65).toFixed(3) + ')'), 1, clear(col)]); q.fillRect(0, 0, w, h); g.drawImage(calm, 0, 0); }   // fest in die Himmelsebene
    let mid = null; if (T.mid) { mid = mk(w * 1.2, h); T.mid(mid.getContext('2d'), w * 1.2, h, u); }
    let aur = null;
    if (T.aurora) { aur = [0, 1, 2].map(i => { const c = mk(w * 1.5, h * 0.6), a = c.getContext('2d'); const cols = [['#ff4d6d', '#ffb347', '#6bff95'], ['#4dd2ff', '#9b6bff', '#ff4dd2'], ['#6bff95', '#4dd2ff', '#ffe66d']][i]; for (let j = 0; j < 5; j++) { const x = c.width * (j + 0.5) / 5, y = c.height * (0.4 + 0.2 * Math.sin(j * 1.7 + i)); a.fillStyle = rad(a, x, y, c.height * 0.55, [0, cols[j % 3] + '66', 0.5, cols[(j + 1) % 3] + '22', 1, clear(cols[(j + 1) % 3])]); a.fillRect(0, 0, c.width, c.height); } return c; }); }
    let fog = null; if (T.fog) { fog = mk(w * 2, h * 0.3); const f = fog.getContext('2d'); for (let i = 0; i < 12; i++) blob(f, fog.width * i / 12, fog.height * (0.4 + 0.3 * Math.sin(i)), fog.height * 0.5, 'rgba(210,190,255,.16)'); }
    let jelly = null; if (T.jelly) { jelly = mk(60 * u, 80 * u); const j = jelly.getContext('2d'); j.fillStyle = rad(j, 30 * u, 26 * u, 28 * u, [0, 'rgba(255,170,240,.75)', 1, 'rgba(200,120,255,.15)']); j.beginPath(); j.arc(30 * u, 28 * u, 26 * u, Math.PI, 0); j.closePath(); j.fill(); j.strokeStyle = 'rgba(255,190,240,.55)'; j.lineWidth = 2 * u; for (let i = 0; i < 5; i++) { j.beginPath(); j.moveTo((10 + i * 10) * u, 28 * u); j.quadraticCurveTo((6 + i * 10) * u, 50 * u, (12 + i * 10) * u, 76 * u); j.stroke(); } }
    return { sky, mid, aur, fog, jelly, calm };
  }

  function makeScene(key, canvas, opts) {
    const T = S[key], P = T.parts, pool = [];
    let L = null, w = 0, h = 0, u = 1, gl = null, rnd = rng(77);
    const spawn = (p, top) => {
      p.x = rnd() * w; p.y = top ? -10 * u : rnd() * h; p.s = (0.6 + rnd() * 0.8) * u; p.a = rnd() * TAU; p.v = (0.6 + rnd() * 0.8) * P.speed * u; p.c = P.col[(rnd() * P.col.length) | 0]; p.t = rnd() * 10;
      if (P.kind === 'bubble' || P.kind === 'ember') p.y = top ? h + 10 * u : p.y;
      if (P.kind === 'shoot') { p.x = rnd() * w * 0.6; p.y = rnd() * h * 0.4; p.life = -rnd() * 8; }
    };
    const resize = () => {
      const cw = canvas.clientWidth || window.innerWidth, ch = canvas.clientHeight || window.innerHeight, d = cw * ch > 900000 ? 0.7 : 1;   // große Fenster: weiche Szene in geringerer Auflösung
      w = Math.round(cw * d); h = Math.round(ch * d); u = d * Math.min(1.4, Math.max(0.8, Math.min(cw, ch) / 420));
      canvas.width = w; canvas.height = h;
      gl = opts.glass ? opts.glass(d) : null;
      L = build(key, w, h, u, gl);
      pool.length = 0; if (P) for (let i = 0; i < P.n; i++) { const p = {}; spawn(p, false); pool.push(p); }
    };
    let base = null, baseT = -1;
    const draw = (t, dt) => {
      const cw0 = canvas.clientWidth || window.innerWidth, ch0 = canvas.clientHeight || window.innerHeight;
      if (!L || canvas.width !== Math.round(cw0 * (cw0 * ch0 > 900000 ? 0.7 : 1))) { resize(); base = null; }
      // Langsame Ebenen in ein Zwischenbild, nur 10× pro Sekunde neu
      if (!base || t - baseT >= (T.aurora ? 0.2 : 0.1) || t < baseT) { baseT = t; base = base || mk(w, h); slow(base.getContext('2d'), t); }
      const g = canvas.getContext('2d');
      g.drawImage(base, 0, 0);
      fast(g, t, dt);
    };
    const slow = (g, t) => {
      g.drawImage(L.sky, 0, 0);
      if (L.aur) {   // Aurora: drei vorgerenderte Bänder, langsam verschoben und überblendet
        L.aur.forEach((a, i) => { g.globalAlpha = 0.55 + 0.35 * Math.sin(t * 0.25 + i * 2); g.globalCompositeOperation = 'lighter'; g.drawImage(a, -w * 0.25 + Math.sin(t * 0.08 + i) * w * 0.25, h * (0.05 + i * 0.14)); });
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      }
      if (L.mid) g.drawImage(L.mid, -w * 0.1 + Math.sin(t * 0.05) * w * 0.08 * (T.drift / 6), 0);
      if (L.fog) { const x = -((t * 14 * u) % (w)); g.drawImage(L.fog, x, h * 0.72); g.drawImage(L.fog, x + w * 2 - 2, h * 0.72); }
      if (L.jelly) for (let i = 0; i < 3; i++) { const x = w * (0.12 + i * 0.38) + Math.sin(t * 0.3 + i) * 20 * u, y = h * (0.75 - ((t * 0.02 + i * 0.33) % 1) * 0.7); g.globalAlpha = 0.65; g.drawImage(L.jelly, x, y); g.globalAlpha = 1; }
      if (T.scan) { g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < h; y += 4 * u) g.fillRect(0, y, w, 1.5 * u); }
      if (T.glowPulse) { g.globalAlpha = 0.18 + 0.12 * Math.sin(t * 1.6); g.fillStyle = rad(g, w * 0.5, h * 0.45, w * 0.5, [0, 'rgba(255,80,0,.8)', 1, 'rgba(255,80,0,0)']); g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
      if (T.sweep) { const x = ((t * 0.12) % 1.6 - 0.3) * w; g.globalAlpha = 0.12; g.fillStyle = lin(g, x - 80 * u, 0, x + 80 * u, 0, [0, 'rgba(255,240,200,0)', 0.5, 'rgba(255,240,200,1)', 1, 'rgba(255,240,200,0)']); g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
    };
    const fast = (g, t, dt) => {
      if (T.grid) { // Perspektiv-Gitter, läuft auf den Betrachter zu (nicht hinter dem Glas)
        g.save(); if (gl) { g.beginPath(); g.rect(0, 0, w, h); g.rect(gl.x + gl.w, gl.y, -gl.w, gl.h); g.clip('evenodd'); }
        const hz = h * 0.62; g.strokeStyle = T.grid; g.lineWidth = 1.5 * u; g.globalAlpha = 0.5;
        for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(w / 2 + i * w * 0.02, hz); g.lineTo(w / 2 + i * w * 0.18, h); g.stroke(); }
        const off = (t * 0.6) % 1; for (let i = 0; i < 12; i++) { const z = (i + off) / 12, y = hz + (h - hz) * z * z; g.globalAlpha = 0.15 + 0.45 * z; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        g.globalAlpha = 1; g.restore();
      }
      if (P) for (const p of pool) {
        if (gl && p.x > gl.x && p.x < gl.x + gl.w && p.y > gl.y && p.y < gl.y + gl.h) { if (P.kind !== 'shoot') { p.t += dt; if (P.kind === 'snow' || P.kind === 'sprinkle' || P.kind === 'petal') { p.y += p.v * dt; } else if (P.kind === 'bubble' || P.kind === 'ember') { p.y -= p.v * dt; } else p.x += 30 * u * dt; } continue; }   // hinter dem Glas: nicht zeichnen (ruhig)
        p.t += dt;
        if (P.kind === 'snow' || P.kind === 'sprinkle' || P.kind === 'petal') { p.y += p.v * dt; p.x += Math.sin(p.t * 1.3 + p.a) * 12 * u * dt; p.a += dt; if (p.y > h + 10 * u) spawn(p, true); }
        else if (P.kind === 'bubble' || P.kind === 'ember') { p.y -= p.v * dt; p.x += Math.sin(p.t * 2 + p.a) * 10 * u * dt; if (p.y < -10 * u) spawn(p, true); }
        else if (P.kind === 'firefly' || P.kind === 'glitter') { p.x += Math.cos(p.t * 0.7 + p.a) * 8 * u * dt; p.y += Math.sin(p.t * 0.9 + p.a) * 8 * u * dt; }
        else if (P.kind === 'bat') { p.x += p.v * dt; p.y += Math.sin(p.t * 6) * 20 * u * dt; if (p.x > w + 20 * u) { spawn(p, false); p.x = -20 * u; p.y = rnd() * h * 0.4; } }
        else if (P.kind === 'shoot') { p.life += dt; if (p.life > 1) { spawn(p, false); continue; } if (p.life < 0) continue; }
        g.fillStyle = p.c;
        if (P.kind === 'sprinkle') { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillRect(-4 * p.s, -1.2 * p.s, 8 * p.s, 2.4 * p.s); g.restore(); }
        else if (P.kind === 'snow') { g.globalAlpha = 0.85; g.beginPath(); g.arc(p.x, p.y, 2.2 * p.s, 0, TAU); g.fill(); g.globalAlpha = 1; }
        else if (P.kind === 'petal') { g.save(); g.translate(p.x, p.y); g.rotate(p.a); petal(g, 5 * p.s, p.c); g.restore(); }
        else if (P.kind === 'bubble') { g.strokeStyle = p.c; g.lineWidth = 1.2 * u; g.beginPath(); g.arc(p.x, p.y, 3 * p.s, 0, TAU); g.stroke(); }
        else if (P.kind === 'ember') { g.globalAlpha = 0.5 + 0.5 * Math.sin(p.t * 8); g.beginPath(); g.arc(p.x, p.y, 1.8 * p.s, 0, TAU); g.fill(); g.globalAlpha = 1; }
        else if (P.kind === 'firefly' || P.kind === 'glitter') { g.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(p.t * 1.7 + p.a)); g.beginPath(); g.arc(p.x, p.y, (P.kind === 'glitter' ? 1.6 : 2.4) * p.s, 0, TAU); g.fill(); g.globalAlpha = 1; }
        else if (P.kind === 'bat') { g.beginPath(); const f = Math.sin(p.t * 14) * 4 * p.s; g.moveTo(p.x - 10 * p.s, p.y - f); g.quadraticCurveTo(p.x - 4 * p.s, p.y - 2 * p.s, p.x, p.y + 2 * p.s); g.quadraticCurveTo(p.x + 4 * p.s, p.y - 2 * p.s, p.x + 10 * p.s, p.y - f); g.quadraticCurveTo(p.x, p.y + 6 * p.s, p.x - 10 * p.s, p.y - f); g.fill(); }
        else if (P.kind === 'shoot') { const x = p.x + p.life * 300 * u, y = p.y + p.life * 120 * u; g.strokeStyle = lin(g, x - 60 * u, y - 24 * u, x, y, [0, 'rgba(255,255,255,0)', 1, 'rgba(255,255,255,.95)']); g.lineWidth = 2 * u; g.beginPath(); g.moveTo(x - 60 * u, y - 24 * u); g.lineTo(x, y); g.stroke(); }
      }
    };
    return { draw, resize };
  }

  /* ---------- Spiel: Canvas hinter allem, 30 fps ---------- */
  let cv = null, scene = null, raf = 0, last = 0, cur = null;
  const glassRect = d => { const v = X.view(); return { x: (v.offX - 30 * v.scale) * d, y: (v.offY - 30 * v.scale) * d, w: (v.W + 60) * v.scale * d, h: (v.H + 70) * v.scale * d }; };
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (document.hidden || now - last < 32) return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const v = X.view();
    cv.style.opacity = v.state === 'playing' || v.state === 'paused' || v.state === 'ending' ? '1' : '0.7';   // im Menü dezenter
    scene.draw(reduced() ? 0 : now / 1000, reduced() ? 0 : dt);
  }
  function start(it) {
    stop();
    cv = document.createElement('canvas'); cv.id = 'bgCv'; cv.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(cv, document.body.firstChild);
    cur = it.theme; scene = makeScene(cur, cv, { glass: glassRect });
    const b = S[cur].body, r = document.documentElement.style; r.setProperty('--bg1', b[0]); r.setProperty('--bg2', b[1]); r.setProperty('--bg3', b[2]);
    CosFx.noAmbient = true; last = 0; raf = requestAnimationFrame(loop);
    document.querySelectorAll('.bg').forEach(e => { e.style.display = 'none'; });   // Standard-Lichtflecken aus
    window.addEventListener('resize', onResize);
  }
  function onResize() { if (scene) setTimeout(() => scene && scene.resize(), 60); }
  function stop() {
    cancelAnimationFrame(raf); raf = 0; if (cv) cv.remove(); cv = null; scene = null; cur = null; CosFx.noAmbient = false;
    document.querySelectorAll('.bg').forEach(e => { e.style.display = ''; });
    window.removeEventListener('resize', onResize);
    const r = document.documentElement.style; r.removeProperty('--bg1'); r.removeProperty('--bg2'); r.removeProperty('--bg3');
  }
  return {
    S,
    apply(it) { start(it); },
    off() { stop(); },
    thumb(it) {
      const d = Math.min(2, window.devicePixelRatio || 1), c = document.createElement('canvas'); c.className = 'cthumb'; c.style.width = c.style.height = '54px'; c.style.borderRadius = '12px';
      document.body.appendChild(c); const sc = makeScene(it.theme, c, {}); sc.draw(3, 0.02); c.remove();
      return c;
    },
    /* Vorschau: Spielfeld-Ausschnitt mit Glas und Früchten vor dem animierten Hintergrund */
    stage(box, it) {
      const wrap = document.createElement('div'); wrap.className = 'bgStage'; const c = document.createElement('canvas'); wrap.appendChild(c); box.appendChild(wrap);
      const sc = makeScene(it.theme, c, { glass: d => { const w = c.clientWidth * d, h = c.clientHeight * d; return { x: w * 0.25, y: h * 0.12, w: w * 0.5, h: h * 0.8 }; } });
      const over = document.createElement('canvas'); over.className = 'bgOver'; wrap.appendChild(over);
      let t0 = performance.now(), lastT = t0;
      const tick = now => {
        if (!c.isConnected) return; requestAnimationFrame(tick);
        if (now - lastT < 32) return; const dt = (now - lastT) / 1000; lastT = now;
        sc.draw(reduced() ? 0 : Math.max(0, now - t0) / 1000, reduced() ? 0 : Math.max(0, dt));
        if (over.width !== c.width) {   // Glas und Früchte (einmal)
          over.width = c.width; over.height = c.height; const o = over.getContext('2d'), w = c.width, h = c.height, k = h * 0.8 / 420;
          o.setTransform(k, 0, 0, k, w * 0.5 - 200 * k, h * 0.12);
          o.fillStyle = 'rgba(255,255,255,.06)'; o.fillRect(0, 0, 400, 420);
          o.strokeStyle = 'rgba(255,255,255,.55)'; o.lineWidth = 6; o.beginPath(); o.moveTo(0, 0); o.lineTo(0, 420); o.lineTo(400, 420); o.lineTo(400, 0); o.stroke();
          [[9, 290, 362], [7, 110, 374], [5, 205, 386], [3, 40, 394], [6, 340, 270], [4, 160, 290], [8, 240, 230], [2, 70, 330]].forEach(([tt, x, y]) => X.drawFruitAt(o, tt, x, y, X.RADII_BASE[tt]));
          o.setTransform(1, 0, 0, 1, 0, 0); o.font = '700 ' + Math.round(h * 0.06) + 'px ' + X.FONT; o.textAlign = 'left'; o.fillStyle = '#fff'; o.strokeStyle = '#1b0f4a'; o.lineWidth = Math.round(h * 0.02); o.lineJoin = 'round';
          o.strokeText('2.945', w * 0.04, h * 0.1); o.fillText('2.945', w * 0.04, h * 0.1);
        }
      };
      requestAnimationFrame(tick);
      return 'replace';
    },
    css: '#bgCv{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;transition:opacity .6s}' +
      '.bgStage{position:relative;width:100%;height:260px;margin:0 0 8px;border-radius:16px;overflow:hidden}.pc .bgStage{height:340px}.bgStage canvas{position:absolute;inset:0;width:100%;height:100%}'
  };
});
