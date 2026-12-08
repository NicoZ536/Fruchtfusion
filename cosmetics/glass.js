/* Cosmetics Welle 1 – Glas-Designs (Slot glass).
   Jedes Design zeichnet einmal den Innenraum (back, nur dezente Tönung – nichts ragt in den Spielraum) und die Wände mit Dekor
   (front, nur außerhalb von 0…W × …H). Die Kollisionsgeometrie (W × H, Eckenradius) bleibt unverändert.
   Animierte Teile: vorgerenderte Overlays bzw. wenige Kreise je Frame. line = Stil der Überragungslinie (gut sichtbar). */
CosMods.def('glass', function (X) {
  'use strict';
  const { TAU, CosFx, makeCanvas, rrPath, leaf, rng } = X;
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null, reduced = () => !!(mq && mq.matches);
  const lin = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]); return g; };
  /* U-Profil der Wand mit Abstand off nach außen (wie das Standardglas) */
  function wall(c, G, off) {
    const { W, H, CR } = G;
    c.beginPath(); c.moveTo(-off, -20); c.lineTo(-off, H - CR); c.arcTo(-off, H + off, CR, H + off, CR + off); c.lineTo(W - CR, H + off);
    c.arcTo(W + off, H + off, W + off, H - CR, CR + off); c.lineTo(W + off, -20);
  }
  function inner(c, G) { const { W, H, CR } = G; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, H - CR); c.arcTo(0, H, CR, H, CR); c.lineTo(W - CR, H); c.arcTo(W, H, W, H - CR, CR); c.lineTo(W, -18); c.closePath(); }
  function tint(c, G, top, bot) { inner(c, G); c.fillStyle = lin(c, 0, -18, 0, G.H, [0, top, 1, bot]); c.fill(); }
  function stroke(c, G, off, style, w) { wall(c, G, off); c.strokeStyle = style; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  function base(c, G, x0, y0, x1, y1, r, fill, edge) { rrPath(c, x0, y0, x1 - x0, y1 - y0, r); c.fillStyle = fill; c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = 2; c.stroke(); } }
  function caps(c, G, fill, edge) { for (const x of [-15, G.W - 1]) { rrPath(c, x, -27, 16, 10, 5); c.fillStyle = fill; c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = 1.5; c.stroke(); } } }
  function flower(c, x, y, s, col, mid) { c.save(); c.translate(x, y); for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.fillStyle = col; c.beginPath(); c.ellipse(0, -s * 0.6, s * 0.42, s * 0.6, 0, 0, TAU); c.fill(); } c.fillStyle = mid; c.beginPath(); c.arc(0, 0, s * 0.25, 0, TAU); c.fill(); c.restore(); }
  function overlayCanvas(G, k, draw) { const x0 = -34, y0 = -48, w = G.W + 68, h = G.H + 110, cv = makeCanvas(w * k, h * k), c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); draw(c); return { cv, x: x0, y: y0, w, h }; }

  const D = {
    zucker: {
      line: { idle: '#ffd6ea', idleA: 0.5 },
      back(c, G) { tint(c, G, 'rgba(255,190,220,.03)', 'rgba(255,170,210,.14)'); },
      front(c, G) {
        stroke(c, G, 6, lin(c, -12, 0, G.W + 12, 0, [0, '#ffb3d1', 0.04, 'rgba(255,200,225,.25)', 0.96, 'rgba(255,200,225,.25)', 1, '#ffb3d1']), 12);
        stroke(c, G, 0.6, 'rgba(255,255,255,.7)', 1.4);
        // Zuckerguss oben an beiden Wänden (außerhalb des Spielraums)
        for (const x of [-12, G.W + 0]) { c.fillStyle = '#fff6fb'; c.beginPath(); c.moveTo(x, -22); c.lineTo(x + 12, -22); for (let i = 0; i < 3; i++) { const yy = -22 + 14 + (i % 2) * 10; c.quadraticCurveTo(x + 12 - i * 4, yy + 8, x + 12 - (i + 1) * 4, -10 + i * 2); } c.closePath(); c.fill(); }
        caps(c, G, '#ff8fc0', '#c94f86');
        base(c, G, -22, G.H + 12, G.W + 22, G.H + 42, 14, lin(c, 0, G.H + 12, 0, G.H + 42, [0, '#a6f2d6', 1, '#4fc9a0']), '#2e8f6d');
        const r = rng(7), cols = ['#ff6fa8', '#ffd36e', '#9fb7ff', '#ffffff'];
        for (let i = 0; i < 40; i++) { c.save(); c.translate(-14 + r() * (G.W + 28), G.H + 18 + r() * 18); c.rotate(r() * TAU); c.fillStyle = cols[i % 4]; c.fillRect(-4, -1.2, 8, 2.4); c.restore(); }
      }
    },
    retro: {
      line: { idle: '#39ff6a', idleA: 0.7, idleW: 2 },
      back(c, G) { tint(c, G, 'rgba(0,30,10,.1)', 'rgba(0,40,10,.18)'); c.fillStyle = 'rgba(0,0,0,.05)'; for (let y = -18; y < G.H; y += 6) c.fillRect(0, y, G.W, 2); },
      front(c, G) {
        const cols = ['#ff4d4d', '#ffd23f', '#4dd2ff', '#6bff95'], px = 8;
        const block = (x, y, i) => { c.fillStyle = cols[i % 4]; c.fillRect(x, y, px, px); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, px, 2); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y + px - 2, px, 2); };
        let i = 0;
        for (let y = -24; y < G.H + 8; y += px) { block(-14, y, i); block(-6, y, i + 1); block(G.W - 2, y, i + 2); block(G.W + 6, y, i + 3); i++; }
        for (let x = -14; x < G.W + 14; x += px) { block(x, G.H + 2, i); block(x, G.H + 10, i + 2); i++; }
        c.strokeStyle = '#0b0420'; c.lineWidth = 2; c.strokeRect(-14, -24, 16, G.H + 26); c.strokeRect(G.W - 2, -24, 16, G.H + 26); c.strokeRect(-14, G.H + 2, G.W + 28, 16);
        base(c, G, -22, G.H + 22, G.W + 22, G.H + 50, 4, '#20203a', '#0b0420');
        [['#ff4d4d', 0.35], ['#ffd23f', 0.5], ['#4dd2ff', 0.65]].forEach(([col, f]) => { c.fillStyle = col; c.fillRect(G.W * f - 6, G.H + 30, 12, 12); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(G.W * f - 6, G.H + 30, 12, 3); });
      }
    },
    eis: {
      line: { idle: '#bff3ff', idleA: 0.6 },
      back(c, G) { tint(c, G, 'rgba(200,240,255,.04)', 'rgba(190,235,255,.14)'); },
      front(c, G) {
        stroke(c, G, 6, lin(c, -12, 0, G.W + 12, 0, [0, 'rgba(225,248,255,.85)', 0.05, 'rgba(200,240,255,.18)', 0.95, 'rgba(200,240,255,.18)', 1, 'rgba(225,248,255,.85)']), 13);
        stroke(c, G, 0.6, 'rgba(255,255,255,.75)', 1.3);
        const r = rng(11); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1;
        for (let i = 0; i < 10; i++) { const left = i % 2 === 0, x = left ? -10 + r() * 6 : G.W + 4 + r() * 6; let y = r() * G.H; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 4; s++) { y += 6 + r() * 8; c.lineTo(x + (r() - 0.5) * 6, y); } c.stroke(); }
        const star = (x, y, s) => { c.save(); c.translate(x, y); c.strokeStyle = '#ffffff'; c.lineWidth = 1.4; for (let j = 0; j < 6; j++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s); c.stroke(); } c.restore(); };
        for (let i = 0; i < 8; i++) star(i % 2 ? -8 : G.W + 8, 30 + i * (G.H - 40) / 8, 5);
        caps(c, G, '#e6f8ff', '#8fd3f0');
        base(c, G, -24, G.H + 12, G.W + 24, G.H + 38, 16, lin(c, 0, G.H + 12, 0, G.H + 38, [0, '#ffffff', 1, '#cbe9f7']), '#8fc6e0');
        c.fillStyle = 'rgba(220,245,255,.95)';
        for (let x = 0; x < G.W; x += 26) { const l = 8 + (x * 7 % 13); c.beginPath(); c.moveTo(x + 4, G.H + 37); c.lineTo(x + 12, G.H + 37); c.lineTo(x + 8, G.H + 37 + l); c.closePath(); c.fill(); }
      }
    },
    dschungel: {
      line: { idle: '#c8ff7a', idleA: 0.6 },
      back(c, G) { tint(c, G, 'rgba(60,140,40,.03)', 'rgba(40,110,30,.14)'); },
      front(c, G) {
        const bamboo = x => { c.fillStyle = lin(c, x, 0, x + 13, 0, [0, '#cfe48a', 0.5, '#8fb540', 1, '#5f8a26']); c.fillRect(x, -26, 13, G.H + 30); c.strokeStyle = '#4a6b1c'; c.lineWidth = 2; for (let y = 20; y < G.H; y += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 13, y); c.stroke(); } };
        bamboo(-14); bamboo(G.W + 1);
        c.fillStyle = lin(c, 0, G.H, 0, G.H + 14, [0, '#8fb540', 1, '#5f8a26']); c.fillRect(-14, G.H, G.W + 28, 13);
        // Liane mit Blättern links
        c.strokeStyle = '#2f7a1f'; c.lineWidth = 4; c.beginPath(); c.moveTo(-8, -24);
        for (let y = -24; y < G.H; y += 40) c.quadraticCurveTo(y % 80 ? -22 : 6, y + 20, -8, y + 40);
        c.stroke();
        for (let y = 10; y < G.H; y += 70) { leaf(c, -10, y, 18, 2.6 + (y % 3) * 0.2, '#6fe05a', '#16601f'); leaf(c, G.W + 10, y + 35, 16, -0.4, '#6fe05a', '#16601f'); }
        base(c, G, -24, G.H + 18, G.W + 24, G.H + 42, 6, lin(c, 0, G.H + 18, 0, G.H + 42, [0, '#a9743f', 1, '#6b4420']), '#4a2d12');
        c.strokeStyle = 'rgba(60,35,10,.4)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-20, G.H + 23 + i * 5); c.lineTo(G.W + 20, G.H + 24 + i * 5); c.stroke(); }
      }
    },
    tiefsee: {
      line: { idle: '#7ff3ff', idleA: 0.65 },
      back(c, G) { tint(c, G, 'rgba(20,80,140,.06)', 'rgba(5,40,90,.22)'); },
      front(c, G) {
        stroke(c, G, 6, lin(c, -12, 0, G.W + 12, 0, [0, '#1f6f86', 0.05, 'rgba(40,140,170,.2)', 0.95, 'rgba(40,140,170,.2)', 1, '#1f6f86']), 13);
        stroke(c, G, 0.6, 'rgba(160,250,255,.6)', 1.3);
        c.fillStyle = '#bfe9f2'; for (let y = 10; y < G.H; y += 42) { c.beginPath(); c.arc(-6, y, 2, 0, TAU); c.arc(G.W + 6, y, 2, 0, TAU); c.fill(); }
        caps(c, G, '#2a8aa6', '#0b3d4f');
        base(c, G, -24, G.H + 14, G.W + 24, G.H + 40, 10, lin(c, 0, G.H + 14, 0, G.H + 40, [0, '#e9d7a6', 1, '#b39a62']));
        const coral = (x, col) => { c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, G.H + 20); c.lineTo(x, G.H - 4); c.moveTo(x, G.H + 8); c.lineTo(x - 9, G.H - 2); c.moveTo(x, G.H + 2); c.lineTo(x + 8, G.H - 8); c.stroke(); };
        coral(-20, '#ff7a9a'); coral(G.W + 20, '#ffa24d');
      },
      anim(G) { return (c, t) => { c.fillStyle = 'rgba(200,250,255,.55)'; for (let i = 0; i < 6; i++) { const left = i % 2, y = G.H - ((t * (26 + i * 5) + i * 97) % (G.H + 20)), x = left ? -6 + Math.sin(t * 2 + i) * 2 : G.W + 6 + Math.sin(t * 2 + i) * 2; c.beginPath(); c.arc(x, y, 2 + (i % 3), 0, TAU); c.fill(); } }; }
    },
    sakura: {
      line: { idle: '#ffd1e0', idleA: 0.6 },
      back(c, G) { tint(c, G, 'rgba(255,230,235,.03)', 'rgba(255,210,225,.12)'); },
      front(c, G) {
        const post = x => { c.fillStyle = lin(c, x, 0, x + 13, 0, [0, '#e2475f', 0.6, '#b8283f', 1, '#7d1527']); c.fillRect(x, -22, 13, G.H + 26); c.fillStyle = '#1a1014'; c.fillRect(x, G.H - 26, 13, 30); };
        post(-14); post(G.W + 1);
        // Querbalken nur außen
        for (const [x, w] of [[-30, 30], [G.W, 30]]) { c.fillStyle = '#1a1014'; rrPath(c, x, -34, w, 8, 3); c.fill(); c.fillStyle = '#c8324a'; c.fillRect(x + 2, -26, w - 4, 6); }
        // Kirschzweig rechts außen
        c.strokeStyle = '#3a2420'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(G.W + 30, 40); c.quadraticCurveTo(G.W + 14, 80, G.W + 20, 140); c.moveTo(G.W + 20, 90); c.lineTo(G.W + 30, 110); c.stroke();
        [[G.W + 24, 52], [G.W + 18, 100], [G.W + 28, 112], [G.W + 22, 136]].forEach(([x, y]) => flower(c, x, y, 6, '#ffc2d6', '#d8336a'));
        base(c, G, -26, G.H + 10, G.W + 26, G.H + 36, 4, lin(c, 0, G.H + 10, 0, G.H + 36, [0, '#3a2624', 1, '#1a1014']));
        c.fillStyle = '#c8324a'; c.fillRect(-26, G.H + 10, G.W + 52, 4);
      }
    },
    geister: {
      line: { idle: '#d6c2ff', idleA: 0.65 },
      back(c, G) { tint(c, G, 'rgba(120,80,200,.04)', 'rgba(150,110,230,.18)'); },
      front(c, G) {
        stroke(c, G, 6, lin(c, -12, 0, G.W + 12, 0, [0, '#4a2f78', 0.05, 'rgba(90,60,150,.25)', 0.95, 'rgba(90,60,150,.25)', 1, '#4a2f78']), 13);
        c.save(); c.shadowColor = '#b48cff'; c.shadowBlur = 10; stroke(c, G, 0.6, 'rgba(210,190,255,.75)', 1.5); c.restore();
        // Spinnweben in den oberen Außenecken
        const web = (x, dir) => { c.strokeStyle = 'rgba(230,225,255,.55)'; c.lineWidth = 0.9; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x, -26); c.lineTo(x + dir * (8 + i * 6), -26 + 22 - i * 4); c.stroke(); } for (let r = 6; r < 24; r += 6) { c.beginPath(); c.arc(x, -26, r, dir > 0 ? 0.2 : Math.PI - 1.1, dir > 0 ? 1.1 : Math.PI - 0.2); c.stroke(); } };
        web(-14, -1); web(G.W + 14, 1);
        caps(c, G, '#6b4aa8', '#2a1846');
        base(c, G, -24, G.H + 12, G.W + 24, G.H + 40, 8, lin(c, 0, G.H + 12, 0, G.H + 40, [0, '#5f5a74', 1, '#34304a']), '#1c1830');
        // Kürbis links
        c.fillStyle = '#ff8a1f'; c.beginPath(); c.ellipse(-16, G.H + 6, 12, 9, 0, 0, TAU); c.fill(); c.strokeStyle = '#a84f00'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(-16, G.H + 6, 5, 9, 0, 0, TAU); c.stroke();
        c.fillStyle = '#3a7a1f'; c.fillRect(-17, G.H - 6, 3, 5);
        c.fillStyle = '#ffe08a'; c.beginPath(); c.moveTo(-21, G.H + 4); c.lineTo(-18, G.H + 1); c.lineTo(-15, G.H + 4); c.fill();
      }
    },
    neon: {
      line: { idle: '#25e8ff', idleA: 0.8, idleW: 2 },
      back(c, G) { tint(c, G, 'rgba(10,0,30,.08)', 'rgba(40,0,60,.22)'); },
      front(c, G) {
        c.save(); c.shadowColor = '#ff2bd6'; c.shadowBlur = 16; stroke(c, G, 7, '#ff2bd6', 4); c.restore();
        c.save(); c.shadowColor = '#25e8ff'; c.shadowBlur = 10; stroke(c, G, 1.5, '#9ff6ff', 2); c.restore();
        caps(c, G, '#ff2bd6');
        base(c, G, -24, G.H + 16, G.W + 24, G.H + 38, 6, '#0b0420', '#ff2bd6');
        c.save(); c.shadowColor = '#25e8ff'; c.shadowBlur = 8; c.strokeStyle = '#25e8ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, G.H + 27); c.lineTo(G.W + 14, G.H + 27); c.stroke(); c.restore();
      },
      anim(G, k) {
        const ov = overlayCanvas(G, Math.min(k, 1.5), c => { c.shadowColor = '#ff2bd6'; c.shadowBlur = 22; stroke(c, G, 7, 'rgba(255,43,214,.9)', 6); });
        return (c, t) => { const f = 0.35 + 0.25 * Math.sin(t * 3.1) + (Math.sin(t * 17.3) > 0.96 ? -0.3 : 0); c.save(); c.globalAlpha = Math.max(0, f); c.globalCompositeOperation = 'lighter'; c.drawImage(ov.cv, ov.x, ov.y, ov.w, ov.h); c.restore(); };
      }
    },
    vulkan: {
      line: { idle: '#ffb347', idleA: 0.7 },
      back(c, G) { tint(c, G, 'rgba(40,10,0,.06)', 'rgba(140,40,0,.18)'); },
      front(c, G) {
        stroke(c, G, 6, lin(c, -12, 0, G.W + 12, 0, [0, '#2a1a1a', 0.05, 'rgba(60,30,20,.3)', 0.95, 'rgba(60,30,20,.3)', 1, '#2a1a1a']), 13);
        const r = rng(23); c.save(); c.shadowColor = '#ff5a00'; c.shadowBlur = 8; c.strokeStyle = '#ff8a2a'; c.lineWidth = 1.8;
        for (let i = 0; i < 14; i++) { const x = i % 2 ? -8 : G.W + 8; let y = r() * G.H; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 3; s++) { y += 8 + r() * 10; c.lineTo(x + (r() - 0.5) * 8, y); } c.stroke(); }
        c.restore();
        caps(c, G, '#3a2420', '#ff6a1a');
        c.fillStyle = lin(c, 0, G.H + 6, 0, G.H + 44, [0, '#3a2a26', 1, '#140806']); c.beginPath(); c.moveTo(-30, G.H + 44); c.lineTo(-18, G.H + 10); c.lineTo(G.W + 18, G.H + 10); c.lineTo(G.W + 30, G.H + 44); c.closePath(); c.fill();
        c.save(); c.shadowColor = '#ff5a00'; c.shadowBlur = 12; c.fillStyle = '#ff7a1a'; rrPath(c, G.W * 0.2, G.H + 22, G.W * 0.6, 8, 4); c.fill(); c.restore();
      },
      anim(G, k) {
        const ov = overlayCanvas(G, Math.min(k, 1.5), c => { c.fillStyle = 'rgba(255,90,0,.5)'; c.fillRect(-16, -20, 14, G.H + 20); c.fillRect(G.W + 2, -20, 14, G.H + 20); });
        return (c, t) => { c.save(); c.globalAlpha = 0.12 + 0.1 * Math.sin(t * 2.2); c.globalCompositeOperation = 'lighter'; c.drawImage(ov.cv, ov.x, ov.y, ov.w, ov.h); c.restore(); };
      }
    },
    weltall: {
      line: { idle: '#9fd0ff', idleA: 0.7 },
      back(c, G) { tint(c, G, 'rgba(30,20,80,.06)', 'rgba(20,10,70,.22)'); const r = rng(5); c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(r() * G.W, r() * G.H, 0.8 + r(), 0, TAU); c.fill(); } },
      front(c, G) {
        stroke(c, G, 6, lin(c, -12, 0, G.W + 12, 0, [0, '#8a9ad0', 0.05, 'rgba(100,120,200,.22)', 0.95, 'rgba(100,120,200,.22)', 1, '#8a9ad0']), 13);
        c.save(); c.shadowColor = '#4dd2ff'; c.shadowBlur = 8; stroke(c, G, 6, 'rgba(120,220,255,.85)', 1.6); c.restore();
        c.fillStyle = '#e6f2ff'; for (let y = 30; y < G.H; y += 90) { c.fillRect(-13, y, 3, 8); c.fillRect(G.W + 10, y, 3, 8); }
        caps(c, G, '#b9c6f0', '#4a5890');
        base(c, G, -26, G.H + 14, G.W + 26, G.H + 34, 10, lin(c, 0, G.H + 14, 0, G.H + 34, [0, '#5a6a9a', 1, '#252b55']));
        c.save(); c.shadowColor = '#4dd2ff'; c.shadowBlur = 10; c.strokeStyle = '#7fe0ff'; c.lineWidth = 2; c.beginPath(); c.ellipse(G.W / 2, G.H + 24, G.W * 0.38, 5, 0, 0, TAU); c.stroke(); c.restore();
      },
      anim(G) { return (c, t) => { const y = (Math.sin(t * 0.8) * 0.5 + 0.5) * G.H; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(120,220,255,.7)'; c.beginPath(); c.arc(-6, y, 3, 0, TAU); c.arc(G.W + 6, G.H - y, 3, 0, TAU); c.fill(); c.restore(); }; }
    },
    gold: {
      line: { idle: '#ffe08a', idleA: 0.75 },
      back(c, G) { tint(c, G, 'rgba(255,220,150,.03)', 'rgba(255,200,120,.1)'); },
      front(c, G) {
        stroke(c, G, 6, lin(c, -12, 0, 0, 0, [0, '#fff3b0', 0.5, '#e0a400', 1, '#8a5a00']), 12);
        stroke(c, G, 11.5, 'rgba(90,50,0,.8)', 1.4); stroke(c, G, 0.8, 'rgba(255,245,200,.9)', 1.4);
        // Filigran außen
        c.strokeStyle = '#d9a21a'; c.lineWidth = 1.6;
        for (let y = 40; y < G.H - 40; y += 80) for (const [x, d] of [[-16, -1], [G.W + 16, 1]]) { c.beginPath(); for (let a = 0; a < 3 * Math.PI; a += 0.2) { const r = 1 + a * 1.6; c.lineTo(x + d * r * Math.cos(a), y + r * Math.sin(a)); } c.stroke(); }
        for (const x of [-15, G.W - 1]) { c.fillStyle = lin(c, 0, -34, 0, -18, [0, '#fff3b0', 1, '#b07a00']); c.beginPath(); c.arc(x + 8, -26, 9, 0, TAU); c.fill(); c.fillStyle = '#9b1236'; c.beginPath(); c.arc(x + 8, -26, 4, 0, TAU); c.fill(); }
        base(c, G, -26, G.H + 12, G.W + 26, G.H + 40, 6, lin(c, 0, G.H + 12, 0, G.H + 40, [0, '#f6f2ea', 1, '#d8d0c2']), '#b07a00');
        const r = rng(3); c.strokeStyle = 'rgba(120,110,100,.35)'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { let x = r() * G.W, y = G.H + 16; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 4; s++) { x += 10 + r() * 14; y += (r() - 0.3) * 6; c.lineTo(x, Math.min(G.H + 38, y)); } c.stroke(); }
        c.fillStyle = '#e0a400'; c.fillRect(-26, G.H + 12, G.W + 52, 3);
      },
      anim(G) { return (c, t) => { const u = (t * 0.25) % 1, y = -20 + u * (G.H + 20), a = Math.sin(u * Math.PI); c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,250,220,.9)'; for (const x of [-6, G.W + 6]) { c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x + 2, y); c.lineTo(x, y + 9); c.lineTo(x - 2, y); c.closePath(); c.fill(); } c.restore(); }; }
    },
    mythos: {
      line: { idle: '#ffffff', idleA: 0.8, idleW: 2 },
      back(c, G) {
        inner(c, G); const g = c.createConicGradient ? c.createConicGradient(0, G.W / 2, G.H * 0.6) : null;
        if (g) { ['rgba(255,77,109,.07)', 'rgba(255,230,109,.07)', 'rgba(107,255,149,.07)', 'rgba(77,210,255,.07)', 'rgba(155,107,255,.07)', 'rgba(255,77,109,.07)'].forEach((s, i) => g.addColorStop(i / 5, s)); c.fillStyle = g; c.fill(); }
      },
      front(c, G) {
        const rb = lin(c, 0, -20, 0, G.H, [0, '#ff4d6d', 0.2, '#ffb347', 0.4, '#ffe66d', 0.6, '#6bff95', 0.8, '#4dd2ff', 1, '#9b6bff']);
        stroke(c, G, 6, 'rgba(255,255,255,.22)', 13); stroke(c, G, 10.5, rb, 2.5); stroke(c, G, 1.5, rb, 2); stroke(c, G, 6, 'rgba(255,255,255,.55)', 1);
        for (const x of [-15, G.W - 1]) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(x + 8, -40); c.lineTo(x + 15, -26); c.lineTo(x + 8, -16); c.lineTo(x + 1, -26); c.closePath(); c.fill(); c.strokeStyle = rb; c.lineWidth = 1.5; c.stroke(); }
        const cols = ['#ff4d6d', '#ffb347', '#ffe66d', '#6bff95', '#4dd2ff', '#9b6bff'];
        for (let i = 0; i < 9; i++) { const x = -22 + i * (G.W + 44) / 8, h = 18 + (i % 3) * 8; c.fillStyle = cols[i % 6]; c.globalAlpha = 0.75; c.beginPath(); c.moveTo(x - 9, G.H + 40); c.lineTo(x, G.H + 40 - h); c.lineTo(x + 9, G.H + 40); c.closePath(); c.fill(); c.globalAlpha = 1; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1; c.stroke(); }
      },
      anim(G, k) {
        const mk = (sh) => overlayCanvas(G, Math.min(k, 1.5), c => { const g = c.createLinearGradient(0, -20 + sh, 0, G.H + sh); ['#ff4d6d', '#ffb347', '#ffe66d', '#6bff95', '#4dd2ff', '#9b6bff', '#ff4d6d'].forEach((s, i) => g.addColorStop(i / 6, s)); stroke(c, G, 6, g, 9); });
        const a = mk(0), b = mk(G.H / 2);
        return (c, t) => { const u = 0.5 + 0.5 * Math.sin(t * 0.9); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.28 * u; c.drawImage(a.cv, a.x, a.y, a.w, a.h); c.globalAlpha = 0.28 * (1 - u); c.drawImage(b.cv, b.x, b.y, b.w, b.h); c.restore(); };
      }
    }
  };

  function build(it, B, F, G) { const d = D[it.theme]; d.back(B, G); d.front(F, G); }
  const line = it => Object.assign({}, X.GLASS_LINE_DEFAULT, D[it.theme].line || {});
  /* Glas als Bild (Vorschau/Shop): Rückseite + Inhalt + Vorderseite in einem Canvas */
  function render(it, H, k, content) {
    const G = { W: X.W, H, CR: X.CR, WARN_Y: X.WARN_BASE, k }, x0 = -34, y0 = -48, w = G.W + 68, h = H + 110;
    const cv = makeCanvas(w * k, h * k), c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    const d = D[it.theme]; d.back(c, G); if (content) content(c, G); d.front(c, G);
    return cv;
  }
  return {
    build,
    apply(it) {
      const d = D[it.theme];
      CosFx.glass = null; CosFx.glassLine = line(it);
      CosFx.glassMod = { build: (B, F, G) => { d.back(B, G); d.front(F, G); CosFx.glassAnim = d.anim && !reduced() ? d.anim(G, G.k) : null; } };
      X.reglass();
    },
    off() { CosFx.glassMod = CosFx.glassAnim = CosFx.glassLine = null; X.reglass(); },
    thumb(it) {
      const dd = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas'); cv.className = 'cthumb'; cv.width = cv.height = Math.round(54 * dd);
      const g = render(it, 520, 54 * dd / 630 * 1.15), c = cv.getContext('2d');
      c.drawImage(g, (cv.width - g.width) / 2, (cv.height - g.height) / 2);
      return cv;
    },
    /* Vorschau: Mini-Glas mit Früchten und Überragungslinie (ruhig → Warnung → letzter Zug), heller/dunkler Hintergrund umschaltbar */
    stage(box, it) {
      const wrap = document.createElement('div'); wrap.className = 'glStage';
      const cv = document.createElement('canvas'), tg = document.createElement('button'); tg.className = 'cosSubChip glToggle'; tg.textContent = 'Heller Hintergrund';
      wrap.append(cv, tg); box.appendChild(wrap);
      let light = false; tg.addEventListener('click', e => { e.stopPropagation(); light = !light; tg.textContent = light ? 'Dunkler Hintergrund' : 'Heller Hintergrund'; });
      const d = D[it.theme], L = line(it), H = 420;
      requestAnimationFrame(() => {
        const dd = Math.min(2, window.devicePixelRatio || 1), w = wrap.clientWidth || 300, h = X.isPc ? 340 : 270;
        cv.width = Math.round(w * dd); cv.height = Math.round(h * dd); cv.style.width = w + 'px'; cv.style.height = h + 'px';
        const k = Math.min((w * dd) / (X.W + 90), (h * dd) / (H + 120)), G = { W: X.W, H, CR: X.CR, WARN_Y: 72, k };
        const bk = overlayCanvas(G, k, c2 => d.back(c2, G)), ft = overlayCanvas(G, k, c2 => d.front(c2, G)), anim = d.anim ? d.anim(G, k) : null, c = cv.getContext('2d'), t0 = performance.now();
        const fr = [[9, 300, H - 58], [7, 110, H - 46], [5, 215, H - 34], [3, 40, H - 26], [6, 350, H - 120], [4, 160, H - 110], [8, 250, H - 160], [2, 75, H - 90]];
        const loop = now => {
          if (!cv.isConnected) return; requestAnimationFrame(loop);
          const t = Math.max(0, now - t0) / 1000, ox = (cv.width - (X.W + 68) * k) / 2 + 34 * k, oy = 52 * k;
          c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = light ? '#f3efff' : '#24125e'; c.fillRect(0, 0, cv.width, cv.height);
          if (light) { c.fillStyle = 'rgba(200,190,255,.5)'; for (let i = 0; i < 6; i++) c.fillRect(i * cv.width / 6, 0, cv.width / 12, cv.height); }
          c.setTransform(k, 0, 0, k, ox, oy);
          c.drawImage(bk.cv, bk.x, bk.y, bk.w, bk.h); fr.forEach(([tt, x, y]) => X.drawFruitAt(c, tt, x, y, X.RADII_BASE[tt]));
          // Überragungslinie: 0–2 s ruhig, 2–4 s Warnung, 4–6 s letzter Zug
          const ph = Math.floor(t / 2) % 3, p = 0.5 + 0.5 * Math.sin(t * 7);
          c.setLineDash([10, 9]); c.lineWidth = L.idleW || 1.6;
          if (ph === 0) { c.globalAlpha = L.idleA; c.strokeStyle = L.idle; c.beginPath(); c.moveTo(4, 72); c.lineTo(X.W - 4, 72); c.stroke(); }
          else { const col = ph === 1 ? L.warn : L.last; c.setLineDash([]); c.globalAlpha = 0.25 * p + 0.1; c.strokeStyle = col; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 72); c.lineTo(X.W, 72); c.stroke(); c.setLineDash([10, 9]); c.globalAlpha = 0.9; c.lineWidth = 2.4; c.strokeStyle = ph === 1 ? L.warn2 : L.last; c.stroke(); }
          c.setLineDash([]); c.globalAlpha = 1;
          if (ph === 2) { c.font = '700 26px ' + X.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = L.lastStroke; c.strokeText('LETZTER ZUG!', X.W / 2, 104); c.fillStyle = L.lastText; c.fillText('LETZTER ZUG!', X.W / 2, 104); }
          c.drawImage(ft.cv, ft.x, ft.y, ft.w, ft.h); if (anim && !reduced()) anim(c, t);
        };
        requestAnimationFrame(loop);
      });
      return 'replace';
    },
    css: '.glStage{position:relative;width:100%;margin:0 0 8px}.glStage canvas{display:block;width:100%;border-radius:16px}.glToggle{position:absolute;right:8px;top:8px}'
  };
});
