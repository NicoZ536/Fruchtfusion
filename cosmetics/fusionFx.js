/* Cosmetics Welle 1 – Fusions-Effekte (Slot fusionFx).
   Effekt-Engine: vorgerenderte Partikelbilder (Sprites) aus dem Partikel-Pool des Spiels, höchstens MAX gleichzeitig;
   bei hoher Last oder vollem Pool wird die Anzahl automatisch reduziert. Intensität wächst mit der Fruchtstufe und der Combo.
   Eigene, größere Inszenierung beim Platzen zweier Wassermelonen. Nur Optik: keine Wirkung auf Punkte, Münzen, Sound, Haptik. */
CosMods.def('fusionFx', function (X) {
  'use strict';
  const { TAU, CosFx, FRUITS, RADII } = X;
  const MAX = 150;
  const rnd = Math.random;
  /* ---------- Sprites (einmal gezeichnet, 48 px) ---------- */
  const SP = {};
  const sprite = (key, draw) => { if (SP[key]) return SP[key]; const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d'); g.translate(24, 24); draw(g); return (SP[key] = c); };
  const glow = (col) => sprite('glow' + col, g => { const q = g.createRadialGradient(0, 0, 0, 0, 0, 24); q.addColorStop(0, '#ffffff'); q.addColorStop(0.25, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-24, -24, 48, 48); });
  const dot = (col) => sprite('dot' + col, g => { g.fillStyle = col; g.beginPath(); g.arc(0, 0, 20, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.arc(-6, -6, 6, 0, TAU); g.fill(); });
  const capsule = (col) => sprite('cap' + col, g => { g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 22, 7, 0, 0, TAU); g.fill(); });
  const pix = (col) => sprite('pix' + col, g => { g.fillStyle = '#140a2a'; g.fillRect(-22, -22, 44, 44); g.fillStyle = col; g.fillRect(-18, -18, 36, 36); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-18, -18, 36, 8); });
  const shard = (col) => sprite('shard' + col, g => { g.fillStyle = col; g.beginPath(); g.moveTo(0, -23); g.lineTo(9, 4); g.lineTo(0, 23); g.lineTo(-7, 2); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.5; g.stroke(); });
  const flake = () => sprite('flake', g => { g.strokeStyle = '#ffffff'; g.lineWidth = 3.5; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -21); g.moveTo(0, -12); g.lineTo(6, -17); g.moveTo(0, -12); g.lineTo(-6, -17); g.stroke(); } });
  const leafS = (col) => sprite('leaf' + col, g => { g.fillStyle = col; g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(0, -16, 22, 0); g.quadraticCurveTo(0, 16, -22, 0); g.fill(); g.strokeStyle = 'rgba(20,60,20,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-20, 0); g.lineTo(20, 0); g.stroke(); });
  const bubble = () => sprite('bubble', g => { g.strokeStyle = 'rgba(200,250,255,.95)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 19, 0, TAU); g.stroke(); g.fillStyle = 'rgba(160,240,255,.18)'; g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-7, -8, 5, 3, -0.6, 0, TAU); g.fill(); });
  const petal = (col) => sprite('petal' + col, g => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 18); g.bezierCurveTo(-22, 2, -10, -22, 0, -12); g.bezierCurveTo(10, -22, 22, 2, 0, 18); g.fill(); g.strokeStyle = 'rgba(200,80,120,.5)'; g.lineWidth = 2; g.stroke(); });
  const ghost = () => sprite('ghost', g => { g.fillStyle = 'rgba(240,235,255,.9)'; g.beginPath(); g.arc(0, -4, 16, Math.PI, 0); g.lineTo(16, 16); for (let i = 0; i < 4; i++) g.quadraticCurveTo(12 - i * 8, 10, 8 - i * 8, 16); g.closePath(); g.fill(); g.fillStyle = '#2a1846'; g.beginPath(); g.arc(-6, -4, 3, 0, TAU); g.arc(6, -4, 3, 0, TAU); g.fill(); });
  const bar = (col) => sprite('bar' + col, g => { g.fillStyle = col; g.fillRect(-23, -4, 46, 8); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(-23, -1, 46, 2); });
  const star = (col) => sprite('star' + col, g => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 22; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); });
  const coin = () => sprite('coin', g => { const q = g.createLinearGradient(0, -20, 0, 20); q.addColorStop(0, '#fff3a8'); q.addColorStop(0.5, '#ffc53d'); q.addColorStop(1, '#d98a00'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 20, 0, TAU); g.fill(); g.strokeStyle = '#a35c00'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#fff4c2'; g.beginPath(); g.arc(-5, -6, 5, 0, TAU); g.fill(); });
  const RB = ['#ff4d6d', '#ffb347', '#ffe66d', '#6bff95', '#4dd2ff', '#9b6bff'];
  const pal = (t) => (CosFx.skinPalette && CosFx.skinPalette[t]) || [FRUITS[t].light, FRUITS[t].base];

  /* ---------- Hilfen: Anzahl nach Stufe, Combo, Last; Ausstoß ---------- */
  function count(E, base, tier, cmb, big) {
    let n = base * (0.45 + (tier / 9) * (big ? 1.6 : 1.1)) + cmb * 2;
    const free = MAX - E.sprites; if (free <= 0) return 0;
    if (E.load > 1 / 40) n *= 0.5;   // unter 40 fps: halbieren
    return Math.max(1, Math.min(free, Math.round(n)));
  }
  function radial(E, x, y, n, img, o) {
    for (let i = 0; i < n; i++) {
      const a = (o.dir != null ? o.dir + (rnd() - 0.5) * (o.spread || 1) : rnd() * TAU), v = o.v * (0.4 + rnd() * 0.8), r0 = o.r0 || 0;
      E.p(x + Math.cos(a) * r0, y + Math.sin(a) * r0, Math.cos(a) * v, Math.sin(a) * v + (o.up || 0), { img: typeof img === 'function' ? img(i) : img, size: o.size * (0.7 + rnd() * 0.6), life: o.life * (0.7 + rnd() * 0.6), g: o.g || 0, drag: o.drag, rot: rnd() * TAU, vr: (rnd() - 0.5) * (o.spin || 8), add: o.add, grow: o.grow });
    }
  }

  /* ---------- Effekte je Thema: merge(E,x,y,tier,cmb,R) und burst(E,x,y,R) ---------- */
  const FX = {
    zucker: {
      merge(E, x, y, t, c, R) { const p = pal(t), n = count(E, 18, t, c); radial(E, x, y, n, i => capsule(['#ff6fa8', '#7fe0c4', '#ffd36e', '#9fb7ff', p[0]][i % 5]), { v: 260 + t * 30, size: 10 + t, life: 0.8, g: 600, r0: R * 0.5, spin: 14 }); E.ring(0, x, y, R * 0.6, R * 1.9, 0.5, '#ffb3d1', 4 + t * 0.6); },
      burst(E, x, y, R) { radial(E, x, y, count(E, 60, 9, 0, 1), i => capsule(['#ff6fa8', '#7fe0c4', '#ffd36e', '#9fb7ff', '#ffffff'][i % 5]), { v: 700, size: 16, life: 1.3, g: 700, r0: R * 0.6, spin: 18 }); radial(E, x, y, 12, dot('#ffd6ea'), { v: 300, size: 24, life: 1, g: 300, r0: R * 0.4 }); E.ring(0, x, y, R * 0.8, R * 3, 0.7, '#ff8fc0', 12); E.ring(0, x, y, R * 0.6, R * 2.4, 0.6, '#7fe0c4', 7); }
    },
    retro: {
      merge(E, x, y, t, c, R) { const p = pal(t), n = count(E, 16, t, c); radial(E, x, y, n, i => pix(i % 3 ? p[1] : p[0]), { v: 280 + t * 30, size: 8 + t * 0.8, life: 0.7, g: 900, r0: R * 0.5, spin: 0 }); E.ring(0, x, y, R * 0.6, R * 1.8, 0.35, '#39ff6a', 4); },
      burst(E, x, y, R) { radial(E, x, y, count(E, 60, 9, 0, 1), i => pix(['#ff4d4d', '#ffd23f', '#4dd2ff', '#6bff95'][i % 4]), { v: 650, size: 16, life: 1.1, g: 900, r0: R * 0.6, spin: 0 }); for (let i = 0; i < 3; i++) E.ring(0, x, y, R * (0.5 + i * 0.3), R * (2 + i * 0.6), 0.4 + i * 0.15, ['#ff4d4d', '#ffd23f', '#39ff6a'][i], 8); }
    },
    eis: {
      merge(E, x, y, t, c, R) { const n = count(E, 14, t, c); radial(E, x, y, n, i => i % 4 ? shard(['#bff3ff', '#e6f8ff', '#8fd3f0'][i % 3]) : flake(), { v: 250 + t * 28, size: 12 + t, life: 0.75, g: 500, r0: R * 0.5, spin: 10 }); E.ring(0, x, y, R * 0.6, R * 1.8, 0.45, '#bff3ff', 3 + t * 0.4); },
      burst(E, x, y, R) { radial(E, x, y, count(E, 55, 9, 0, 1), i => i % 3 ? shard(['#bff3ff', '#ffffff', '#8fd3f0'][i % 3]) : flake(), { v: 640, size: 22, life: 1.2, g: 520, r0: R * 0.7, spin: 12 }); E.ring(0, x, y, R * 0.8, R * 3.2, 0.8, '#e6f8ff', 14); E.ring(1, x, y, R * 0.6, R * 2.6, 0.5, '#fff', 0); }
    },
    dschungel: {
      merge(E, x, y, t, c, R) { const n = count(E, 12, t, c); radial(E, x, y, n, i => leafS(['#6fe05a', '#3fb04a', '#a8ec7a'][i % 3]), { v: 220 + t * 26, size: 14 + t, life: 0.9, g: 260, drag: 0.97, r0: R * 0.5, spin: 9 }); E.ring(0, x, y, R * 0.6, R * 1.7, 0.45, '#9be26f', 3 + t * 0.4); },
      burst(E, x, y, R) { radial(E, x, y, count(E, 50, 9, 0, 1), i => i % 5 ? leafS(['#6fe05a', '#3fb04a', '#a8ec7a'][i % 3]) : petal(['#ff5e8a', '#ffd36e'][i % 2]), { v: 560, size: 24, life: 1.5, g: 260, drag: 0.97, r0: R * 0.6, spin: 10 }); E.ring(0, x, y, R * 0.8, R * 3, 0.8, '#6fe05a', 10); }
    },
    tiefsee: {
      merge(E, x, y, t, c, R) { const n = count(E, 14, t, c); radial(E, x, y, n, bubble(), { v: 120 + t * 18, size: 8 + t * 1.2, life: 1.1, g: -260, drag: 0.96, r0: R * 0.6, spin: 2 }); E.ring(0, x, y, R * 0.6, R * 1.9, 0.6, '#7ff3ff', 3 + t * 0.4); },
      burst(E, x, y, R) { radial(E, x, y, count(E, 55, 9, 0, 1), bubble(), { v: 360, size: 18, life: 1.8, g: -300, drag: 0.96, r0: R * 0.6, spin: 2 }); radial(E, x, y, 16, glow('#7ff3ff'), { v: 200, size: 26, life: 1.2, g: -60, add: true }); E.ring(0, x, y, R * 0.8, R * 3, 1, '#7ff3ff', 8); }
    },
    sakura: {
      merge(E, x, y, t, c, R) { const n = count(E, 14, t, c); radial(E, x, y, n, i => petal(['#ffc2d6', '#ffd8e5', '#ffffff'][i % 3]), { v: 200 + t * 24, size: 12 + t, life: 1.2, g: 140, drag: 0.95, r0: R * 0.5, spin: 6 }); E.ring(0, x, y, R * 0.6, R * 1.7, 0.5, '#ffc2d6', 3 + t * 0.4); },
      burst(E, x, y, R) { radial(E, x, y, count(E, 60, 9, 0, 1), i => petal(['#ffc2d6', '#ffd8e5', '#ffffff', '#ff9bbf'][i % 4]), { v: 520, size: 20, life: 2, g: 120, drag: 0.95, r0: R * 0.6, spin: 7 }); E.ring(0, x, y, R * 0.8, R * 3, 0.9, '#ff9bbf', 9); }
    },
    geister: {
      merge(E, x, y, t, c, R) { const n = count(E, 8, t, c); radial(E, x, y, n, i => i % 3 ? glow('#c7a6ff') : ghost(), { v: 110 + t * 16, size: 16 + t * 1.4, life: 1.1, g: -160, drag: 0.95, r0: R * 0.4, spin: 1, add: false }); E.ring(0, x, y, R * 0.6, R * 1.8, 0.6, '#b48cff', 3 + t * 0.4); },
      burst(E, x, y, R) { radial(E, x, y, count(E, 30, 9, 0, 1), i => i % 2 ? ghost() : glow('#c7a6ff'), { v: 320, size: 30, life: 1.8, g: -140, drag: 0.95, r0: R * 0.5, spin: 1.5 }); E.ring(0, x, y, R * 0.8, R * 3, 1, '#b48cff', 10); E.ring(0, x, y, R * 0.6, R * 2.4, 0.8, '#ffb347', 5); }
    },
    neon: {
      merge(E, x, y, t, c, R) { const p = pal(t), n = count(E, 14, t, c); radial(E, x, y, n, i => i % 3 ? glow(i % 2 ? '#ff2bd6' : '#25e8ff') : bar(p[0]), { v: 300 + t * 30, size: 12 + t, life: 0.55, g: 0, drag: 0.93, r0: R * 0.5, spin: 0, add: true }); E.ring(0, x, y, R * 0.6, R * 1.8, 0.35, '#ff2bd6', 4); E.ring(0, x, y, R * 0.5, R * 2.1, 0.45, '#25e8ff', 2.5); },
      burst(E, x, y, R) { radial(E, x, y, count(E, 50, 9, 0, 1), i => i % 4 ? glow(i % 2 ? '#ff2bd6' : '#25e8ff') : bar('#ffffff'), { v: 700, size: 22, life: 0.9, g: 0, drag: 0.94, r0: R * 0.6, spin: 0, add: true }); for (let i = 0; i < 4; i++) E.ring(0, x, y, R * 0.5, R * (2 + i * 0.5), 0.4 + i * 0.12, i % 2 ? '#25e8ff' : '#ff2bd6', 6); }
    },
    vulkan: {
      merge(E, x, y, t, c, R) { const n = count(E, 14, t, c); radial(E, x, y, n, i => i % 3 ? dot(['#ff7a1a', '#ffb02e', '#e03a00'][i % 3]) : glow('#ffb02e'), { v: 320 + t * 30, size: 7 + t * 0.8, life: 0.8, g: 900, r0: R * 0.5, add: false, dir: -Math.PI / 2, spread: 2.2 }); E.ring(0, x, y, R * 0.6, R * 1.8, 0.4, '#ff6a1a', 4 + t * 0.5); },
      burst(E, x, y, R) { radial(E, x, y, count(E, 55, 9, 0, 1), i => i % 3 ? dot(['#ff7a1a', '#ffb02e', '#e03a00'][i % 3]) : glow('#ffe08a'), { v: 820, size: 16, life: 1.3, g: 1000, r0: R * 0.5, dir: -Math.PI / 2, spread: 2 }); radial(E, x, y, 20, glow('#ff6a1a'), { v: 240, size: 30, life: 1, g: -120, add: true }); E.ring(0, x, y, R * 0.8, R * 3, 0.8, '#ff4500', 14); }
    },
    weltall: {
      merge(E, x, y, t, c, R) { const n = count(E, 14, t, c); radial(E, x, y, n, i => i % 2 ? star(['#ffffff', '#ffe066', '#9fd0ff'][i % 3]) : glow('#9fd0ff'), { v: 280 + t * 30, size: 10 + t, life: 0.9, g: 0, drag: 0.95, r0: R * 0.5, spin: 4, add: true }); E.ring(0, x, y, R * 0.6, R * 2, 0.5, '#9fd0ff', 3 + t * 0.4); },
      burst(E, x, y, R) { radial(E, x, y, count(E, 60, 9, 0, 1), i => i % 2 ? star(['#ffffff', '#ffe066', '#ff9bd2'][i % 3]) : glow('#9b6bff'), { v: 720, size: 20, life: 1.4, g: 0, drag: 0.96, r0: R * 0.5, spin: 4, add: true }); E.ring(1, x, y, R * 0.6, R * 3.4, 0.7, '#fff', 0); E.ring(0, x, y, R * 0.8, R * 3.6, 1.1, '#9fd0ff', 10); E.ring(0, x, y, R * 0.6, R * 2.8, 0.9, '#ff9bd2', 6); }
    },
    gold: {
      merge(E, x, y, t, c, R) { const n = count(E, 12, t, c); radial(E, x, y, n, i => i % 3 ? coin() : star('#fff3c4'), { v: 260 + t * 30, size: 9 + t * 0.9, life: 0.9, g: 800, r0: R * 0.5, spin: 10, dir: -Math.PI / 2, spread: 2.6 }); E.ring(0, x, y, R * 0.6, R * 1.8, 0.45, '#ffd23f', 3 + t * 0.5); },
      burst(E, x, y, R) { radial(E, x, y, count(E, 60, 9, 0, 1), i => i % 4 ? coin() : star('#ffffff'), { v: 760, size: 18, life: 1.6, g: 850, r0: R * 0.5, spin: 12, dir: -Math.PI / 2, spread: 2.4 }); radial(E, x, y, 16, glow('#ffe08a'), { v: 260, size: 30, life: 0.9, add: true }); E.ring(0, x, y, R * 0.8, R * 3, 0.9, '#ffd23f', 12); }
    },
    mythos: {
      merge(E, x, y, t, c, R) { const n = count(E, 16, t, c); radial(E, x, y, n, i => i % 3 ? shard(RB[i % 6]) : glow(RB[(i + 2) % 6]), { v: 300 + t * 32, size: 12 + t, life: 0.9, g: 300, drag: 0.96, r0: R * 0.5, spin: 10, add: true }); for (let i = 0; i < 3; i++) E.ring(0, x, y, R * (0.5 + i * 0.15), R * (1.6 + i * 0.4), 0.4 + i * 0.1, RB[(t + i * 2) % 6], 3 + t * 0.3); },
      burst(E, x, y, R) { radial(E, x, y, count(E, 70, 9, 0, 1), i => i % 3 ? shard(RB[i % 6]) : glow(RB[(i + 3) % 6]), { v: 800, size: 22, life: 1.6, g: 260, drag: 0.97, r0: R * 0.6, spin: 10, add: true }); E.ring(1, x, y, R * 0.6, R * 3.6, 0.7, '#fff', 0); for (let i = 0; i < 6; i++) E.ring(0, x, y, R * (0.6 + i * 0.12), R * (2.4 + i * 0.35), 0.7 + i * 0.1, RB[i], 7); }
    }
  };

  /* ---------- Vorschau: eigener Mini-Pool und Renderer ---------- */
  function localEmitter() {
    const ps = [], rs = [];
    const E = {
      p(x, y, vx, vy, o) { if (ps.length >= MAX) ps.shift(); ps.push({ x, y, vx, vy, img: o.img, size: o.size, life: 0, max: o.life, g: o.g || 0, drag: o.drag || 0.985, rot: o.rot || 0, vr: o.vr || 0, add: !!o.add, grow: o.grow || 0 }); },
      ring(kind, x, y, r0, r1, max, col, w) { if (rs.length > 28) rs.shift(); rs.push({ kind, x, y, r0, r1, life: 0, max, col, w }); },
      get sprites() { return ps.length; }, load: 0,
      step(dt) {
        for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; p.life += dt; if (p.life >= p.max) { ps.splice(i, 1); continue; } const d = 1 - (1 - p.drag) * dt * 60; p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
        for (let i = rs.length - 1; i >= 0; i--) { rs[i].life += dt; if (rs[i].life >= rs[i].max) rs.splice(i, 1); }
      },
      draw(c) {
        c.globalCompositeOperation = 'lighter';
        rs.forEach(r => { const t = r.life / r.max, rad = r.r0 + (r.r1 - r.r0) * (1 - (1 - t) ** 3); c.globalAlpha = (1 - t) * 0.9; if (r.kind === 1) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(r.x, r.y, rad, 0, TAU); c.fill(); } else { c.strokeStyle = r.col; c.lineWidth = r.w * (1 - t) + 0.6; c.beginPath(); c.arc(r.x, r.y, rad, 0, TAU); c.stroke(); } });
        c.globalCompositeOperation = 'source-over';
        for (const add of [false, true]) { if (add) c.globalCompositeOperation = 'lighter'; ps.forEach(p => { if (p.add !== add) return; const t = p.life / p.max, s = p.size * (p.grow ? 1 + t * p.grow : 1); c.globalAlpha = t < 0.7 ? 1 : (1 - t) / 0.3; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.drawImage(p.img, -s / 2, -s / 2, s, s); c.restore(); }); }
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      }
    };
    return E;
  }
  const reduced = () => X.REDUCED;
  return {
    FX,
    apply(it) {
      const F = FX[it.theme];
      CosFx.fx = null;
      CosFx.fxMod = { merge: (x, y, t, c) => { if (!reduced()) F.merge(X.fxEmit, x, y, t, c, RADII[t]); else X.fxEmit.ring(0, x, y, RADII[t] * 0.6, RADII[t] * 1.6, 0.4, '#ffffff', 3); }, burst: (x, y) => F.burst(X.fxEmit, x, y, RADII[9]) };
    },
    off() { CosFx.fxMod = null; },
    thumb(it) {
      const d = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas'); cv.className = 'cthumb'; cv.width = cv.height = Math.round(54 * d);
      const g = cv.getContext('2d'), E = localEmitter(), F = FX[it.theme];
      g.scale(d * 54 / 200, d * 54 / 200); F.merge(E, 100, 100, 6, 2, 34); E.step(0.18); E.draw(g);
      return cv;
    },
    /* Vorschau: Schleife aus Fusionen verschiedener Stufen und einem Wassermelonen-Platzen im Mini-Glas */
    stage(box, it) {
      const wrap = document.createElement('div'); wrap.className = 'fxStage'; const cv = document.createElement('canvas'); wrap.appendChild(cv); box.appendChild(wrap);
      const F = FX[it.theme], E = localEmitter(), seq = [[2, 1], [4, 1], [6, 2], [8, 3], [9, 0]];
      let t0 = performance.now(), last = t0, step = -1;
      requestAnimationFrame(function tick(now) {
        if (!cv.isConnected) return; requestAnimationFrame(tick);
        const dd = Math.min(2, window.devicePixelRatio || 1), w = wrap.clientWidth || 300, h = wrap.clientHeight || 260;
        if (cv.width !== Math.round(w * dd)) { cv.width = Math.round(w * dd); cv.height = Math.round(h * dd); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
        const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now; const t = Math.max(0, now - t0) / 1000;
        const k = Math.min(cv.width / 460, cv.height / 420), c = cv.getContext('2d');
        c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#24125e'; c.fillRect(0, 0, cv.width, cv.height);
        c.setTransform(k, 0, 0, k, (cv.width - 400 * k) / 2, cv.height - 380 * k);
        c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, 0, 400, 360); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -10); c.lineTo(0, 360); c.lineTo(400, 360); c.lineTo(400, -10); c.stroke();
        const s = Math.floor(t / 1.3) % seq.length, u = (t % 1.3) / 1.3, [tier, cmb] = seq[s];
        if (s !== step) { step = s; if (tier === 9) { F.burst(E, 130, 250, RADII[9] * 0.8); F.burst(E, 270, 250, RADII[9] * 0.8); } else F.merge(E, 200, 240, tier, cmb, RADII[tier]); }
        if (tier < 9) X.drawFruitAt(c, tier, 200, 240, RADII[tier] * Math.min(1, u * 4)); else if (u < 0.1) { X.drawFruitAt(c, 9, 130, 250, RADII[9] * 0.8); X.drawFruitAt(c, 9, 270, 250, RADII[9] * 0.8); }
        E.step(dt); E.draw(c);
        c.setTransform(1, 0, 0, 1, 0, 0); c.font = '700 ' + Math.round(13 * dd) + 'px ' + X.FONT; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText(tier === 9 ? 'Wassermelonen platzen' : 'Fusion Stufe ' + (tier + 1) + (cmb > 1 ? ' · Combo ×' + cmb : ''), 10 * dd, 20 * dd);
      });
      return 'replace';
    },
    css: '.fxStage{position:relative;width:100%;height:260px;margin:0 0 8px;border-radius:16px;overflow:hidden}.pc .fxStage{height:340px}.fxStage canvas{display:block}'
  };
});
