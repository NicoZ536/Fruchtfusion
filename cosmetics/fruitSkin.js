/* Cosmetics Welle 1 – Frucht-Skins (Slot fruitSkin).
   Skin-Engine: Basiszeichnung der Frucht (paintFruit, gleiche Formen und Merkmale je Stufe = Lesbarkeit der Merge-Reihe)
   + Skin-Parameter: Palette, Compositing-Filter, Muster, Kontur, Deko. Jede Stufe wird einmal in einen Offscreen-Canvas
   gerendert (devicePixelRatio über k) und im Spiel nur noch geblittet. Animierte Skins (Legendär, Mythos) zeichnen
   ein vorgerendertes Overlay je Stufe, nur gedreht/überblendet – keine Neuberechnung pro Frame. */
CosMods.def('fruitSkin', function (X) {
  'use strict';
  const { paintFruit, makeCanvas, FRUITS, RADII_BASE, TAU, rng, leaf, drawFace, CosFx } = X;
  const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
  const rgba = (h, a) => { const x = hex(h); return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + a + ')'; };
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null, reduced = () => !!(mq && mq.matches);

  /* Palette einer Stufe für die Zeichnung tauschen (Formen bleiben) */
  function withPalette(t, pal, fn) {
    const f = FRUITS[t], old = { base: f.base, light: f.light, dark: f.dark };
    if (pal) Object.assign(f, pal);
    try { fn(); } finally { Object.assign(f, old); }
  }
  /* Grundsprite: Canvas (2 × 1,8 R) mit Frucht, Ursprung in der Mitte, Weltmaß k */
  function base(t, R, k, pal) {
    const half = R * 1.8, cv = makeCanvas(half * 2 * k, half * 2 * k), c = cv.getContext('2d');
    c.setTransform(k, 0, 0, k, cv.width / 2, cv.height / 2);
    withPalette(t, pal, () => paintFruit(c, t, R));
    return { cv, c };
  }
  /* Zeichnen nur auf vorhandene Fruchtpixel */
  function atop(c, R, op, fn) { c.save(); c.globalCompositeOperation = op || 'source-atop'; fn(); c.restore(); }
  function inBody(c, R, fn) { c.save(); c.beginPath(); c.arc(0, 0, R * 0.985, 0, TAU); c.clip(); fn(); c.restore(); }
  function fillAll(c, R, style) { c.fillStyle = style; c.fillRect(-R * 2, -R * 2, R * 4, R * 4); }
  function radial(c, x, y, r, stops) { const g = c.createRadialGradient(x, y, 0, x, y, r); for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]); return g; }
  /* Glühen um die Silhouette: Sprite mit Schatten neu zeichnen (einmalig beim Aufbau) */
  function glowCopy(cv, k, col, blur) {
    const out = makeCanvas(cv.width, cv.height), g = out.getContext('2d');
    g.shadowColor = col; g.shadowBlur = blur * k; g.drawImage(cv, 0, 0); g.shadowBlur = 0; g.drawImage(cv, 0, 0);
    return out;
  }
  const pal = (fn) => t => fn(FRUITS[t], t);

  /* ---------- Themen ---------- */
  const THEMES = {
    // Zuckerwatte: Pastell, Zuckerguss-Haube mit Streuseln
    zucker: {
      pal: pal(f => ({ base: mix(f.base, '#ffffff', 0.32), light: mix(f.light, '#fff6fb', 0.45), dark: mix(f.dark, '#e58fb5', 0.35) })),
      post(c, t, R, rnd) {
        inBody(c, R, () => {
          // Zuckerguss: weiße Haube mit Tropfen
          c.beginPath(); c.moveTo(-R * 1.1, -R * 1.1); c.lineTo(R * 1.1, -R * 1.1);
          const n = 7; for (let i = n; i >= 0; i--) { const x = -R + (2 * R) * i / n, y = -R * (0.22 + (i % 2 ? 0.12 : 0)) + (rnd() - 0.5) * R * 0.08; c.quadraticCurveTo(x + R / n, y + R * 0.18, x, y); }
          c.closePath(); c.fillStyle = 'rgba(255,248,252,.88)'; c.fill();
          c.strokeStyle = 'rgba(240,160,200,.5)'; c.lineWidth = R * 0.03; c.stroke();
          // Streusel
          const cols = ['#ff6fa8', '#7fe0c4', '#ffd36e', '#9fb7ff', '#ffffff'];
          for (let i = 0; i < 14 + t * 2; i++) {
            const x = (rnd() - 0.5) * R * 1.7, y = -R * (0.35 + rnd() * 0.6); if (x * x + y * y > R * R * 0.9) continue;
            c.save(); c.translate(x, y); c.rotate(rnd() * TAU); c.fillStyle = cols[i % cols.length];
            c.beginPath(); c.ellipse(0, 0, R * 0.075, R * 0.025, 0, 0, TAU); c.fill(); c.restore();
          }
        });
        c.beginPath(); c.arc(0, 0, R * 0.985, 0, TAU); c.strokeStyle = 'rgba(214,92,150,.45)'; c.lineWidth = R * 0.045; c.stroke();
      }
    },
    // Retro-Arcade: Pixel-Raster, harte Kontur, Scanlines
    retro: {
      pixel: true,
      post(c, t, R) {
        inBody(c, R, () => { c.fillStyle = 'rgba(0,0,0,.12)'; for (let y = -R; y < R; y += R * 0.16) c.fillRect(-R, y, R * 2, R * 0.05); });
      }
    },
    // Eiskristall: kühle Lasur, Frostrand, Kristalle, Risse
    eis: {
      pal: pal(f => ({ base: mix(f.base, '#cfefff', 0.22), light: mix(f.light, '#ffffff', 0.4), dark: mix(f.dark, '#3b6fa8', 0.35) })),
      post(c, t, R, rnd) {
        inBody(c, R, () => {
          fillAll(c, R, radial(c, 0, 0, R, [0, 'rgba(210,240,255,0)', 0.7, 'rgba(210,240,255,.12)', 1, 'rgba(235,250,255,.75)']));
          c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = R * 0.022; c.lineCap = 'round';
          for (let i = 0; i < 3; i++) { let x = (rnd() - 0.5) * R, y = (rnd() - 0.5) * R, a = rnd() * TAU; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 4; s++) { a += (rnd() - 0.5) * 1.4; x += Math.cos(a) * R * 0.22; y += Math.sin(a) * R * 0.22; c.lineTo(x, y); } c.stroke(); }
        });
        // Schneekristall oben links
        c.save(); c.translate(-R * 0.42, -R * 0.4); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = R * 0.03; c.lineCap = 'round';
        for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R * 0.16); c.moveTo(0, -R * 0.09); c.lineTo(R * 0.05, -R * 0.13); c.moveTo(0, -R * 0.09); c.lineTo(-R * 0.05, -R * 0.13); c.stroke(); }
        c.restore();
        c.beginPath(); c.arc(0, 0, R * 0.985, 0, TAU); c.strokeStyle = 'rgba(190,235,255,.85)'; c.lineWidth = R * 0.05; c.stroke();
      }
    },
    // Dschungel: satt, Blattadern-Muster, erdige Kontur, Extrablatt
    dschungel: {
      pal: pal(f => ({ base: mix(f.base, '#1f6b2a', 0.1), light: f.light, dark: mix(f.dark, '#3b2410', 0.35) })),
      sat: 0.4,
      post(c, t, R, rnd) {
        inBody(c, R, () => {
          // Tupfen wie ein Tierfell (dezent), dann eine Liane schräg über die Frucht
          for (let i = 0; i < 9; i++) { const x = (rnd() - 0.5) * R * 1.6, y = (rnd() - 0.5) * R * 1.6, r = R * (0.07 + rnd() * 0.05); c.strokeStyle = 'rgba(60,30,5,.3)'; c.lineWidth = R * 0.035; c.beginPath(); c.arc(x, y, r, 0.3, TAU - 0.6); c.stroke(); }
          c.strokeStyle = '#2f7a1f'; c.lineWidth = R * 0.075; c.lineCap = 'round';
          c.beginPath(); c.moveTo(-R * 1.05, R * 0.15); c.bezierCurveTo(-R * 0.4, -R * 0.35, R * 0.2, R * 0.55, R * 1.05, -R * 0.05); c.stroke();
          c.strokeStyle = 'rgba(190,240,140,.5)'; c.lineWidth = R * 0.022;
          c.beginPath(); c.moveTo(-R * 1.05, R * 0.13); c.bezierCurveTo(-R * 0.4, -R * 0.37, R * 0.2, R * 0.53, R * 1.05, -R * 0.07); c.stroke();
        });
        leaf(c, -R * 0.22, -R * 0.08, R * 0.34, -2.0, '#6fe05a', '#16601f'); leaf(c, R * 0.38, R * 0.22, R * 0.3, 0.9, '#6fe05a', '#16601f');
        leaf(c, -R * 0.55, -R * 0.72, R * 0.55, -2.4, '#5ed14a', '#155a1e');
        c.beginPath(); c.arc(0, 0, R * 0.985, 0, TAU); c.strokeStyle = 'rgba(70,40,10,.55)'; c.lineWidth = R * 0.05; c.stroke();
      }
    },
    // Tiefsee: dunkel-türkise Lasur, biolumineszente Punkte, Randschein
    tiefsee: {
      pal: pal(f => ({ base: mix(f.base, '#0e4a6e', 0.38), light: mix(f.light, '#7ff3ff', 0.3), dark: mix(f.dark, '#031c33', 0.55) })),
      post(c, t, R, rnd) {
        inBody(c, R, () => {
          fillAll(c, R, radial(c, 0, R * 0.2, R * 1.1, [0, 'rgba(0,30,60,0)', 0.7, 'rgba(0,30,60,.2)', 1, 'rgba(0,15,40,.55)']));
          for (let i = 0; i < 10 + t; i++) {
            const a = rnd() * TAU, d = Math.sqrt(rnd()) * R * 0.85, x = Math.cos(a) * d, y = Math.sin(a) * d, r = R * (0.03 + rnd() * 0.04);
            c.fillStyle = radial(c, x, y, r * 3, [0, 'rgba(140,255,240,.9)', 0.35, 'rgba(80,220,255,.35)', 1, 'rgba(80,220,255,0)']); c.beginPath(); c.arc(x, y, r * 3, 0, TAU); c.fill();
          }
        });
        c.beginPath(); c.arc(0, 0, R * 0.97, 0, TAU); c.strokeStyle = 'rgba(110,240,255,.7)'; c.lineWidth = R * 0.035; c.stroke();
      }
    },
    // Sakura-Garten: Papierton, Tusche-Kontur, Blütenblätter
    sakura: {
      pal: pal(f => ({ base: mix(f.base, '#fff3ef', 0.25), light: mix(f.light, '#ffffff', 0.35), dark: mix(f.dark, '#7a3b48', 0.2) })),
      post(c, t, R, rnd) {
        inBody(c, R, () => { c.fillStyle = 'rgba(255,214,228,.22)'; c.fillRect(-R, -R, 2 * R, 2 * R); for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(120,80,60,' + (0.04 + rnd() * 0.05) + ')'; c.fillRect((rnd() - 0.5) * 2 * R, (rnd() - 0.5) * 2 * R, R * 0.02, R * 0.02); } });
        // Tuschestrich mit wechselnder Breite
        c.strokeStyle = 'rgba(25,18,30,.82)'; c.lineCap = 'round';
        for (let i = 0; i < 24; i++) { const a0 = i / 24 * TAU, a1 = a0 + TAU / 24 + 0.02; c.lineWidth = R * (0.03 + 0.035 * (0.5 + 0.5 * Math.sin(i * 1.7 + t))); c.beginPath(); c.arc(0, 0, R * 0.98, a0, a1); c.stroke(); }
        const petal = (x, y, s, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#ffd1e0'; c.strokeStyle = 'rgba(200,90,130,.6)'; c.lineWidth = s * 0.08; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * 0.6, -s * 0.5, s, -s * 0.1, s * 0.95, s * 0.12); c.lineTo(s * 0.8, 0); c.lineTo(s * 0.9, -s * 0.12); c.bezierCurveTo(s, s * 0.45, s * 0.5, s * 0.55, 0, 0); c.fill(); c.stroke(); c.restore(); };
        petal(R * 0.35, R * 0.38, R * 0.32, -0.4); petal(-R * 0.55, R * 0.12, R * 0.22, 2.2); petal(R * 0.05, R * 0.68, R * 0.2, 1.2);
        // Kirschblüte (fünf Blätter) oben links
        c.save(); c.translate(-R * 0.48, -R * 0.5); const fl = R * 0.17;
        for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.fillStyle = i % 2 ? '#ffc2d6' : '#ffd8e5'; c.strokeStyle = 'rgba(190,70,110,.55)'; c.lineWidth = fl * 0.1; c.beginPath(); c.ellipse(0, -fl * 0.62, fl * 0.42, fl * 0.62, 0, 0, TAU); c.fill(); c.stroke(); }
        c.fillStyle = '#d8336a'; c.beginPath(); c.arc(0, 0, fl * 0.22, 0, TAU); c.fill(); c.restore();
      }
    },
    // Geisterstunde: violette Nacht, Spuk-Schein, Nebelschwaden
    geister: {
      pal: pal(f => ({ base: mix(f.base, '#6b3fa0', 0.3), light: mix(f.light, '#e6d8ff', 0.25), dark: mix(f.dark, '#1a0b30', 0.5) })),
      glow: ['#c7a6ff', 0.25],
      post(c, t, R, rnd) {
        inBody(c, R, () => {
          for (let i = 0; i < 3; i++) { const y = R * (0.35 + i * 0.22); c.fillStyle = 'rgba(235,225,255,' + (0.22 - i * 0.05) + ')'; c.beginPath(); c.ellipse((rnd() - 0.5) * R * 0.5, y, R * 0.9, R * 0.12, 0, 0, TAU); c.fill(); }
        });
        c.beginPath(); c.arc(0, 0, R * 0.985, 0, TAU); c.strokeStyle = 'rgba(200,170,255,.6)'; c.lineWidth = R * 0.04; c.stroke();
      }
    },
    // Neon-Nacht: dunkler Körper, Leuchtröhren-Kontur in der Stufenfarbe, Glow
    neon: {
      pal: pal(f => ({ base: mix(f.base, '#0b0420', 0.72), light: mix(f.light, '#1c0b3a', 0.55), dark: '#05010f' })),
      glow: t => [FRUITS[t].light, 0.32],
      post(c, t, R) {
        const col = FRUITS[t].light;
        inBody(c, R, () => fillAll(c, R, radial(c, 0, 0, R, [0, 'rgba(0,0,0,0)', 0.75, 'rgba(0,0,0,0)', 0.93, rgba(col, 0.55), 1, rgba(col, 0.9)])));
        c.beginPath(); c.arc(0, 0, R * 0.96, 0, TAU); c.strokeStyle = '#ffffff'; c.lineWidth = R * 0.03; c.stroke();
        c.beginPath(); c.arc(0, 0, R * 0.99, 0, TAU); c.strokeStyle = col; c.lineWidth = R * 0.05; c.stroke();
        // Glitch-Streifen
        c.fillStyle = rgba('#ff2bd6', 0.5); c.fillRect(-R * 0.5, -R * 0.2, R * 0.3, R * 0.04); c.fillStyle = rgba('#25e8ff', 0.5); c.fillRect(R * 0.1, R * 0.25, R * 0.35, R * 0.035);
      }
    },
    // Vulkanglut: Kohle mit Glutrissen in Stufenfarbe, Funken
    vulkan: {
      pal: pal(f => ({ base: mix(f.base, '#2a1410', 0.55), light: mix(f.light, '#5a2a18', 0.5), dark: '#120604' })),
      glow: ['#ff6a1a', 0.22],
      post(c, t, R, rnd) {
        const hot = mix(FRUITS[t].light, '#ffb02e', 0.55);
        inBody(c, R, () => {
          c.lineCap = 'round'; c.lineJoin = 'round';
          for (let pass = 0; pass < 2; pass++) {
            c.strokeStyle = pass ? '#fff2b0' : hot; c.lineWidth = R * (pass ? 0.018 : 0.06); c.shadowColor = '#ff5a00'; c.shadowBlur = pass ? 0 : R * 0.15;
            const r2 = rng(t * 131 + 7);
            for (let i = 0; i < 5; i++) { let x = (r2() - 0.5) * R * 1.4, y = (r2() - 0.5) * R * 1.4, a = r2() * TAU; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 5; s++) { a += (r2() - 0.5) * 1.6; x += Math.cos(a) * R * 0.2; y += Math.sin(a) * R * 0.2; c.lineTo(x, y); } c.stroke(); }
          }
          c.shadowBlur = 0;
          for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(255,190,80,' + (0.4 + rnd() * 0.5) + ')'; c.beginPath(); c.arc((rnd() - 0.5) * R * 1.6, (rnd() - 0.5) * R * 1.6, R * 0.025, 0, TAU); c.fill(); }
        });
        c.beginPath(); c.arc(0, 0, R * 0.985, 0, TAU); c.strokeStyle = 'rgba(255,120,30,.55)'; c.lineWidth = R * 0.035; c.stroke();
      }
    },
    // Weltall: Nachtviolett-Lasur, Nebelschimmer, Sterne; animiertes Funkeln
    weltall: {
      pal: pal(f => ({ base: mix(f.base, '#2a1f6e', 0.42), light: mix(f.light, '#d7e4ff', 0.2), dark: mix(f.dark, '#090427', 0.7) })),
      post(c, t, R, rnd) {
        inBody(c, R, () => {
          fillAll(c, R, radial(c, 0, 0, R, [0, 'rgba(20,10,60,0)', 0.6, 'rgba(20,10,60,.15)', 1, 'rgba(10,4,40,.55)']));
          c.globalCompositeOperation = 'screen';
          fillAll(c, R, radial(c, R * 0.35, R * 0.3, R * 0.9, [0, 'rgba(255,90,200,.28)', 1, 'rgba(255,90,200,0)']));
          fillAll(c, R, radial(c, -R * 0.4, R * 0.1, R * 0.8, [0, 'rgba(80,160,255,.28)', 1, 'rgba(80,160,255,0)']));
          c.globalCompositeOperation = 'source-over';
          for (let i = 0; i < 26 + t * 3; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.35 + rnd() * 0.6) + ')'; const r = R * (0.008 + rnd() * 0.018); c.beginPath(); c.arc((rnd() - 0.5) * 2 * R, (rnd() - 0.5) * 2 * R, r, 0, TAU); c.fill(); }
        });
        c.beginPath(); c.arc(0, 0, R * 0.985, 0, TAU); c.strokeStyle = 'rgba(180,200,255,.6)'; c.lineWidth = R * 0.03; c.stroke();
      },
      anim: 'twinkle'
    },
    // Gold und Luxus: metallischer Glanz, Goldfassung, Edelstein; animierter Glanz
    gold: {
      pal: pal(f => ({ base: f.base, light: mix(f.light, '#fff6d0', 0.3), dark: mix(f.dark, '#3a1d00', 0.3) })),
      post(c, t, R) {
        inBody(c, R, () => {
          c.globalCompositeOperation = 'overlay';
          const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(255,240,200,.4)');
          fillAll(c, R, g); c.globalCompositeOperation = 'source-over';
        });
        const rim = c.createLinearGradient(0, -R, 0, R); rim.addColorStop(0, '#fff3b0'); rim.addColorStop(0.5, '#e0a400'); rim.addColorStop(1, '#8a5a00');
        c.beginPath(); c.arc(0, 0, R * 0.95, 0, TAU); c.strokeStyle = rim; c.lineWidth = R * 0.085; c.stroke();
        c.beginPath(); c.arc(0, 0, R * 0.995, 0, TAU); c.strokeStyle = 'rgba(70,40,0,.6)'; c.lineWidth = R * 0.02; c.stroke();
        // Edelstein unten rechts in Burgunder
        c.save(); c.translate(R * 0.6, R * 0.55); c.rotate(0.6); const s = R * 0.13;
        c.fillStyle = '#9b1236'; c.strokeStyle = '#ffe28a'; c.lineWidth = s * 0.25; c.beginPath(); c.moveTo(0, -s); c.lineTo(s * 0.8, 0); c.lineTo(0, s); c.lineTo(-s * 0.8, 0); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,200,220,.8)'; c.beginPath(); c.moveTo(0, -s * 0.7); c.lineTo(s * 0.35, -s * 0.1); c.lineTo(-s * 0.2, -s * 0.15); c.closePath(); c.fill(); c.restore();
      },
      anim: 'shine'
    },
    // Mythos „Prisma-Früchte“: irisierender Perlmutt-Schimmer, Regenbogenkante; animierter Prisma-Lauf
    mythos: {
      post(c, t, R) {
        inBody(c, R, () => {
          c.globalCompositeOperation = 'soft-light';
          const g = c.createConicGradient ? c.createConicGradient(t * 0.7, 0, 0) : null;
          if (g) { ['#ff4d6d', '#ffb347', '#ffe66d', '#6bff95', '#4dd2ff', '#9b6bff', '#ff4d6d'].forEach((col, i) => g.addColorStop(i / 6, col)); fillAll(c, R, g); fillAll(c, R, g); }
          c.globalCompositeOperation = 'screen';
          fillAll(c, R, radial(c, -R * 0.3, -R * 0.35, R * 1.1, [0, 'rgba(255,255,255,.45)', 0.5, 'rgba(220,240,255,.12)', 1, 'rgba(255,255,255,0)']));
          c.globalCompositeOperation = 'source-over';
        });
        const g2 = c.createConicGradient ? c.createConicGradient(0, 0, 0) : null;
        c.beginPath(); c.arc(0, 0, R * 0.975, 0, TAU);
        if (g2) { ['#ff4d6d', '#ffb347', '#ffe66d', '#6bff95', '#4dd2ff', '#9b6bff', '#ff4d6d'].forEach((col, i) => g2.addColorStop(i / 6, col)); c.strokeStyle = g2; } else c.strokeStyle = '#fff';
        c.lineWidth = R * 0.06; c.stroke();
        c.beginPath(); c.arc(0, 0, R * 0.995, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = R * 0.015; c.stroke();
      },
      glow: ['#ffffff', 0.18],
      anim: 'prism'
    }
  };

  /* Pixel-Look: klein rendern, ohne Glättung hochskalieren, dunkle Pixelkontur */
  function pixelate(cv, k, R) {
    const cell = Math.max(2, Math.round(R * k / 7.5)), w = Math.ceil(cv.width / cell), h = Math.ceil(cv.height / cell);
    const small = makeCanvas(w, h), s = small.getContext('2d'); s.imageSmoothingEnabled = true; s.drawImage(cv, 0, 0, w, h);
    // Alpha hart machen
    const id = s.getImageData(0, 0, w, h), d = id.data;
    for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
    s.putImageData(id, 0, 0);
    const out = makeCanvas(cv.width, cv.height), o = out.getContext('2d'); o.imageSmoothingEnabled = false;
    // Kontur: Silhouette schwarz, um eine Zelle versetzt
    const sil = makeCanvas(w, h), sg = sil.getContext('2d'); sg.drawImage(small, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#140a2a'; sg.fillRect(0, 0, w, h);
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => o.drawImage(sil, dx * cell, dy * cell, w * cell, h * cell));
    o.drawImage(small, 0, 0, w * cell, h * cell);
    return out;
  }

  /* Overlays der animierten Skins (je Stufe einmal, im Spiel nur gedreht/überblendet) */
  function overlay(kind, t, R, k) {
    const s = Math.max(1, k * 0.75), cv = makeCanvas(R * 2 * s, R * 2 * s), c = cv.getContext('2d');
    c.setTransform(s, 0, 0, s, cv.width / 2, cv.height / 2);
    c.beginPath(); c.arc(0, 0, R * 0.97, 0, TAU); c.clip();
    if (kind === 'prism') {
      const g = c.createConicGradient ? c.createConicGradient(0, 0, 0) : null;
      if (g) { ['rgba(255,77,109,.55)', 'rgba(255,179,71,.1)', 'rgba(255,230,109,.55)', 'rgba(107,255,149,.1)', 'rgba(77,210,255,.55)', 'rgba(155,107,255,.1)', 'rgba(255,77,109,.55)'].forEach((col, i) => g.addColorStop(i / 6, col)); c.fillStyle = g; c.fillRect(-R, -R, 2 * R, 2 * R); }
    } else if (kind === 'shine') {
      const g = c.createLinearGradient(-R, 0, R, 0); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,250,220,.75)'); g.addColorStop(0.65, 'rgba(255,255,255,0)');
      c.rotate(-0.6); c.fillStyle = g; c.fillRect(-R, -R * 1.5, 2 * R, R * 3);
    } else {
      const r = rng(t * 977 + 5);
      for (let i = 0; i < 4 + t; i++) {
        const x = (r() - 0.5) * 1.5 * R, y = (r() - 0.5) * 1.5 * R, z = R * (0.06 + r() * 0.06);
        c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.moveTo(x, y - z); c.lineTo(x + z * 0.25, y); c.lineTo(x, y + z); c.lineTo(x - z * 0.25, y); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(x - z, y); c.lineTo(x, y + z * 0.25); c.lineTo(x + z, y); c.lineTo(x, y - z * 0.25); c.closePath(); c.fill();
      }
    }
    return { cv, s };
  }

  const engines = {};
  function engine(it) {
    const key = it.theme;
    if (engines[key]) return engines[key];
    const T = THEMES[key] || {};
    const ov = {};
    const e = {
      palette: Array.from({ length: 10 }, (_, t) => { const p = T.pal ? T.pal(t) : FRUITS[t]; return [p.light, p.base]; }),
      sprite(t, R, k) {
        const t0 = performance.now();
        const P = T.pal ? T.pal(t) : null, rnd = rng(t * 4111 + key.length * 97);
        let { cv, c } = base(t, R, k, P);
        if (T.sat) { const keep = makeCanvas(cv.width, cv.height); keep.getContext('2d').drawImage(cv, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(255,0,0,' + T.sat + ')'; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = 'destination-in'; c.drawImage(keep, 0, 0); c.restore(); }
        if (T.post) T.post(c, t, R, rnd, k);
        if (T.pixel) cv = pixelate(cv, k, R);
        const gl = typeof T.glow === 'function' ? T.glow(t) : T.glow;
        if (gl) cv = glowCopy(cv, k, gl[0], R * gl[1]);
        e.ms += performance.now() - t0;
        return cv;
      },
      ms: 0,
      anim: T.anim ? (c, tier, R, time) => {
        if (reduced()) return;
        const o = ov[tier + '|' + R] || (ov[tier + '|' + R] = overlay(T.anim, tier, R, X.spriteK || 2));
        c.save();
        if (T.anim === 'prism') { c.globalAlpha = 0.32 + 0.12 * Math.sin(time * 1.3 + tier); c.rotate(time * 0.9 + tier); }
        else if (T.anim === 'shine') { c.globalAlpha = Math.max(0, Math.sin(time * 1.4 + tier * 0.7)) ** 3; c.rotate(Math.sin(time * 0.7 + tier) * 0.5); }
        else { c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 2.2 + tier * 1.3)); }
        c.drawImage(o.cv, -R, -R, R * 2, R * 2);
        c.restore();
      } : null
    };
    return (engines[key] = e);
  }

  return {
    engine,
    apply(it) {
      const e = engine(it);
      CosFx.skin = null; CosFx.skinMod = e; CosFx.skinAnim = e.anim; CosFx.skinPalette = e.palette;
      X.relayout(); X.VoiceSel.prefetch();
    },
    off() { CosFx.skinMod = CosFx.skinAnim = CosFx.skinPalette = null; X.relayout(); },
    /* Shop-Bild: drei Stufen nebeneinander */
    thumb(it) {
      const d = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas'); cv.className = 'cthumb'; cv.width = cv.height = Math.round(54 * d);
      const c = cv.getContext('2d'), e = engine(it);
      [[2, 14, 36, 11], [5, 38, 30, 15], [9, 27, 14, 13]].forEach(([t, x, y, r]) => {
        const k = r / RADII_BASE[t] * d, sp = e.sprite(t, RADII_BASE[t], k);
        c.drawImage(sp, x * d - sp.width / 2, y * d - sp.height / 2);
      });
      return cv;
    },
    /* Große Vorschau: alle Stufen in einer Reihe (Merge-Reihenfolge), darunter das Mini-Glas mit Fusion (CosScene) */
    stage(box, it) {
      const row = document.createElement('div'); row.className = 'skinRow';
      const cv = document.createElement('canvas'); row.appendChild(cv); box.appendChild(row);
      requestAnimationFrame(() => {
        const d = Math.min(2, window.devicePixelRatio || 1), w = row.clientWidth || 300, h = 64;
        cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px';
        const c = cv.getContext('2d'), e = engine(it), raw = [9, 10.5, 12, 13, 14.5, 16, 17.5, 19, 21, 23];
        const f = Math.min(1, (w - 11 * 3) / raw.reduce((a, r) => a + r * 2, 0)), sizes = raw.map(r => r * f);
        const tot = sizes.reduce((a, r) => a + r * 2, 0), gap = Math.max(1, (w - tot) / 11);
        let x = gap;
        sizes.forEach((r, t) => {
          const k = r / RADII_BASE[t] * d, sp = e.sprite(t, RADII_BASE[t], k), cx = (x + r) * d, cy = (h / 2 + 6) * d;
          c.drawImage(sp, cx - sp.width / 2, cy - sp.height / 2);
          c.save(); c.translate(cx, cy); c.scale(k, k); drawFace(c, RADII_BASE[t], 0, t); c.restore();
          x += r * 2 + gap;
        });
      });
    },
    css: '.skinRow{width:100%;margin:0 0 8px}.skinRow canvas{display:block;width:100%;height:64px}'
  };
});
