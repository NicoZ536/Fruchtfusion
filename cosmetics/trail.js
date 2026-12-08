/* Cosmetics Welle 1 – Drop-Trails (Slot trail).
   Spur der fallenden Frucht: eigener kleiner Partikel-Pool (Obergrenze 90), nur während des Falls, kurzlebig, gezeichnet
   VOR den Früchten (also dahinter) und nach der Zielhilfe – die Zielhilfe wird nie verdeckt oder verschoben, nur eingefärbt.
   Neon und Mythos zusätzlich mit einem Lichtband entlang der Flugbahn. Rein optisch. */
CosMods.def('trail', function (X) {
  'use strict';
  const { TAU, CosFx } = X;
  const MAX = 90, rnd = Math.random;
  const SP = {};
  const sprite = (key, draw) => { if (SP[key]) return SP[key]; const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.translate(16, 16); draw(g); return (SP[key] = c); };
  const glow = col => sprite('g' + col, g => { const q = g.createRadialGradient(0, 0, 0, 0, 0, 16); q.addColorStop(0, '#ffffff'); q.addColorStop(0.3, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-16, -16, 32, 32); });
  const dot = col => sprite('d' + col, g => { g.fillStyle = col; g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fill(); });
  const sq = col => sprite('s' + col, g => { g.fillStyle = col; g.fillRect(-12, -12, 24, 24); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-12, -12, 24, 6); });
  const crys = () => sprite('c', g => { g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -13); g.stroke(); } });
  const leaf = col => sprite('l' + col, g => { g.fillStyle = col; g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(0, -10, 14, 0); g.quadraticCurveTo(0, 10, -14, 0); g.fill(); });
  const bub = () => sprite('b', g => { g.strokeStyle = 'rgba(200,250,255,.95)'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(-4, -4, 3, 0, TAU); g.fill(); });
  const pet = col => sprite('p' + col, g => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-14, 2, -6, -14, 0, -7); g.bezierCurveTo(6, -14, 14, 2, 0, 12); g.fill(); });
  const star = col => sprite('st' + col, g => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 4 : 14; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); });
  const RB = ['#ff4d6d', '#ffb347', '#ffe66d', '#6bff95', '#4dd2ff', '#9b6bff'];

  /* Thema: kind(i) = Sprite, n = Partikel je Ausstoß (30× pro Sekunde), Bewegung, Lebensdauer, Zielhilfe-Farben */
  const T = {
    zucker: { img: i => i % 3 ? star(['#ff6fa8', '#ffd36e', '#7fe0c4'][i % 3]) : dot('#ffffff'), n: 2, size: 0.35, life: 0.45, spread: 0.6, add: true, guide: { glow: '#ffb3d1', line: '#ffe6f1' } },
    retro: { img: i => sq(['#ff4d4d', '#ffd23f', '#4dd2ff', '#6bff95'][i % 4]), n: 2, size: 0.3, life: 0.4, spread: 0.5, spin: 0, guide: { glow: '#39ff6a', line: '#b6ffc9', dash: [4, 6] } },
    eis: { img: i => i % 2 ? crys() : dot('#e6f8ff'), n: 2, size: 0.36, life: 0.55, spread: 0.6, guide: { glow: '#bff3ff', line: '#ffffff' } },
    dschungel: { img: i => leaf(['#6fe05a', '#3fb04a', '#a8ec7a'][i % 3]), n: 1, size: 0.5, life: 0.6, spread: 0.7, spin: 8, guide: { glow: '#9be26f', line: '#e6ffd1' } },
    tiefsee: { img: () => bub(), n: 1, size: 0.4, life: 0.8, spread: 0.6, rise: 60, guide: { glow: '#7ff3ff', line: '#d6fbff' } },
    sakura: { img: i => pet(['#ffc2d6', '#ffd8e5', '#ffffff'][i % 3]), n: 1, size: 0.42, life: 0.8, spread: 0.8, spin: 5, sway: 1, guide: { glow: '#ffc2d6', line: '#fff0f5' } },
    geister: { img: () => glow('#c7a6ff'), n: 2, size: 0.9, life: 0.6, spread: 0.5, rise: 30, guide: { glow: '#b48cff', line: '#efe6ff' } },
    neon: { img: i => glow(i % 2 ? '#ff2bd6' : '#25e8ff'), n: 1, size: 0.5, life: 0.35, spread: 0.3, add: true, ribbon: ['#ff2bd6', '#25e8ff'], guide: { glow: '#ff2bd6', line: '#9ff6ff' } },
    vulkan: { img: i => i % 3 ? dot(['#ff7a1a', '#ffb02e'][i % 2]) : glow('#ff6a1a'), n: 2, size: 0.22, life: 0.5, spread: 0.6, rise: 80, add: true, guide: { glow: '#ff6a1a', line: '#ffd9b0' } },
    weltall: { img: i => i % 3 ? star(['#ffffff', '#9fd0ff', '#ffe066'][i % 3]) : glow('#9b6bff'), n: 2, size: 0.3, life: 0.6, spread: 0.5, add: true, guide: { glow: '#9fd0ff', line: '#e6f2ff' } },
    gold: { img: i => i % 2 ? star('#fff3c4') : dot('#ffd23f'), n: 2, size: 0.26, life: 0.5, spread: 0.6, add: true, guide: { glow: '#ffd23f', line: '#fff3c4' } },
    mythos: { img: i => i % 2 ? star(RB[i % 6]) : glow(RB[(i + 3) % 6]), n: 2, size: 0.34, life: 0.6, spread: 0.6, add: true, ribbon: RB, guide: { glow: '#ffffff', line: '#ffffff' } }
  };

  function engine(key) {
    const D = T[key], ps = [];
    let k = 0;
    const emitTo = (list, x, y, R, cap) => {
      for (let i = 0; i < D.n + 1; i++) {
        if (list.length >= cap) list.shift();
        const a = rnd() * TAU, r = R * D.spread * rnd();
        list.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r - R * 0.3, vx: (rnd() - 0.5) * 30, vy: -(D.rise || 0) - rnd() * 20, img: D.img(k++), s: (R * D.size + 7) * (0.7 + rnd() * 0.6), life: 0, max: D.life * (0.7 + rnd() * 0.6), rot: rnd() * TAU, vr: (rnd() - 0.5) * (D.spin == null ? 4 : D.spin), ph: rnd() * TAU });
      }
    };
    const draw = (c, list, now, dt) => {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]; p.life += dt; if (p.life >= p.max) { list.splice(i, 1); continue; }
        p.x += (p.vx + (D.sway ? Math.sin(p.life * 6 + p.ph) * 40 : 0)) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      }
      if (D.add) c.globalCompositeOperation = 'lighter';
      for (const p of list) { const u = 1 - p.life / p.max, s = p.s * (0.5 + 0.5 * u); c.globalAlpha = u * 0.9; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.drawImage(p.img, -s / 2, -s / 2, s, s); c.restore(); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    };
    /* Lichtband entlang der letzten Positionen (verjüngt) */
    const ribbon = (c, tr, R, now) => {
      const n = tr.length / 2; if (n < 2) return;
      c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (let j = 1; j < n; j++) {
        const u = j / n; c.globalAlpha = u * 0.55; c.strokeStyle = D.ribbon[(j + Math.floor(now * 8)) % D.ribbon.length]; c.lineWidth = R * 0.9 * u;
        c.beginPath(); c.moveTo(tr[j * 2 - 2], tr[j * 2 - 1]); c.lineTo(tr[j * 2], tr[j * 2 + 1]); c.stroke();
      }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    };
    let lastEmit = 0, lastDraw = 0;
    return {
      guide: D.guide, ribbon: D.ribbon ? ribbon : null, emitTo, draw, ps,
      emit(b, x, y, R, now) { if (X.REDUCED) return; if (now - (b.trT || 0) < 1 / 30) return; b.trT = now; emitTo(ps, x, y, R, MAX); },
      drawGame(c, now) { const dt = lastDraw ? Math.min(0.05, Math.max(0, now - lastDraw)) : 0; lastDraw = now; draw(c, ps, now, dt); }
    };
  }
  const engines = {};
  const get = key => engines[key] || (engines[key] = engine(key));
  return {
    apply(it) { const e = get(it.theme); CosFx.trail = null; CosFx.trailMod = { guide: e.guide, ribbon: e.ribbon, emit: e.emit, draw: (c, now) => e.drawGame(c, now) }; },
    off() { CosFx.trailMod = null; },
    thumb(it) {
      const d = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas'); cv.className = 'cthumb'; cv.width = cv.height = Math.round(54 * d);
      const g = cv.getContext('2d'), e = engine(it.theme), list = [], s = d * 54 / 100; g.scale(s, s);
      const tr = []; for (let i = 0; i < 10; i++) { const y = 10 + i * 7; tr.push(50, y); e.emitTo(list, 50, y, 12, 40); }
      if (e.ribbon) e.ribbon(g, tr, 12, 1);
      e.draw(g, list, 0, 0.1); X.drawFruitAt(g, 2, 50, 82, 13);
      return cv;
    },
    /* Vorschau: Schleife mit Drops verschiedener Früchte im Mini-Glas inkl. Zielhilfe */
    stage(box, it) {
      const wrap = document.createElement('div'); wrap.className = 'trStage'; const cv = document.createElement('canvas'); wrap.appendChild(cv); box.appendChild(wrap);
      const e = engine(it.theme), list = [], seq = [[1, 120], [4, 260], [2, 190], [6, 90], [3, 300]];
      let t0 = performance.now(), last = t0, tr = [];
      requestAnimationFrame(function tick(now) {
        if (!cv.isConnected) return; requestAnimationFrame(tick);
        const dd = Math.min(2, window.devicePixelRatio || 1), w = wrap.clientWidth || 300, h = wrap.clientHeight || 260;
        if (cv.width !== Math.round(w * dd)) { cv.width = Math.round(w * dd); cv.height = Math.round(h * dd); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
        const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now; const t = Math.max(0, now - t0) / 1000, c = cv.getContext('2d'), k = Math.min(cv.width / 460, cv.height / 430);
        c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#24125e'; c.fillRect(0, 0, cv.width, cv.height);
        c.setTransform(k, 0, 0, k, (cv.width - 400 * k) / 2, cv.height - 390 * k);
        c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, 0, 400, 370); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -10); c.lineTo(0, 370); c.lineTo(400, 370); c.lineTo(400, -10); c.stroke();
        const i = Math.floor(t / 1.6) % seq.length, u = (t % 1.6) / 1.6, [tier, x] = seq[i], R = X.RADII_BASE[tier], land = 370 - R;
        if (u < 0.35) {   // Zielhilfe in Trail-Farben
          c.lineCap = 'round'; c.globalAlpha = 0.16; c.strokeStyle = e.guide.glow; c.lineWidth = 9; c.beginPath(); c.moveTo(x, -20 + R); c.lineTo(x, land); c.stroke();
          c.globalAlpha = 0.75; c.strokeStyle = e.guide.line; c.lineWidth = 2.2; c.setLineDash(e.guide.dash || [7, 9]); c.lineDashOffset = -t * 40; c.beginPath(); c.moveTo(x, -20 + R); c.lineTo(x, land); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
          X.drawFruitAt(c, tier, x, -20, R); tr = [];
        } else {
          const f = Math.min(1, (u - 0.35) / 0.4), y = -20 + (land + 20) * f * f;
          if (f < 1) { tr.push(x, y); if (tr.length > 24) tr.splice(0, 2); if (Math.random() < 0.6) e.emitTo(list, x, y, R, MAX); } else if (tr.length) tr.splice(0, 2);
          if (e.ribbon) e.ribbon(c, tr, R, t);
          e.draw(c, list, t, dt);
          X.drawFruitAt(c, tier, x, y, R);
        }
      });
      return 'replace';
    },
    css: '.trStage{position:relative;width:100%;height:260px;margin:0 0 8px;border-radius:16px;overflow:hidden}.pc .trStage{height:340px}.trStage canvas{display:block}'
  };
});
