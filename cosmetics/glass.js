/* Cosmetics Welle 1 – Glas-Designs (Slot glass).
   Jedes Design ist ein eigenes Gefäß aus eigenem Material (Zuckerstangen, Automat, Eisblock, Bambus, Messing, Lackholz, Schmiedeeisen,
   Rauchglas mit Leuchtröhren, Obsidian, Raumkapsel, Goldfassung, Kristall) – mit Wandstärke, Boden, Sockel, Schatten und Licht von oben links.
   back  = Innenraum hinter den Früchten (nur dezente Tönung) und Schatten unter dem Gefäß,
   front = Wände, Sockel und Dekor. Die Vorderseite wird hart auf „außerhalb von 0…W × …H“ beschnitten (outside) – es kann also nichts
           über die Spielfläche ragen; nur gloss legt wie beim Standard-Glas eine sehr dezente Spiegelung darüber.
   Die Kollisionsgeometrie (W × H, Eckenradius) bleibt unverändert. Alles wird einmal gezeichnet (buildGlass); animierte Teile sind
   vorgerenderte kleine Streifen/Sprites, die pro Bild nur verschoben und überblendet werden (keine Allokation, keine Verläufe pro Bild).
   line = Stil der Überragungslinie im Ruhezustand (Warnung bleibt rot, letzter Zug gelb). */
CosMods.def('glass', function (X) {
  'use strict';
  const { TAU, CosFx, makeCanvas, rrPath, leaf, rng } = X, PI = Math.PI;
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null, reduced = () => !!(X.REDUCED || (mq && mq.matches));

  /* ---------- Farben und Verläufe ---------- */
  const hx = h => { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, t) => { const x = hx(a), y = hx(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const al = (h, a) => { const x = hx(h); return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + a + ')'; };
  const stops = (g, s) => { for (let i = 0; i < s.length; i += 2) g.addColorStop(s[i], s[i + 1]); return g; };
  const lin = (c, x0, y0, x1, y1, s) => stops(c.createLinearGradient(x0, y0, x1, y1), s);
  const rad = (c, x, y, r, s) => stops(c.createRadialGradient(x, y, 0, x, y, r), s);
  /* Zylinder-Verlauf (Licht von links bzw. oben): Kante, Glanz, Eigenfarbe, Kernschatten, Gegenlicht */
  const cyl = (l, b, d) => [0, mix(b, d, 0.5), 0.1, b, 0.25, l, 0.4, b, 0.76, d, 0.92, mix(d, '#000000', 0.15), 1, mix(d, l, 0.4)];
  const vcyl = (c, x, y, w, h, m) => { c.fillStyle = lin(c, x, 0, x + w, 0, m); c.fillRect(x, y, w, h); };   // senkrechter Stab
  const hcyl = (c, x, y, w, h, m) => { c.fillStyle = lin(c, 0, y, 0, y + h, m); c.fillRect(x, y, w, h); };   // waagerechter Stab

  /* ---------- Geometrie ---------- */
  /* Spielfläche (innen), nach oben offen */
  function inPath(c, G) { const { W, H, CR } = G; c.moveTo(0, -90); c.lineTo(0, H - CR); c.arcTo(0, H, CR, H, CR); c.lineTo(W - CR, H); c.arcTo(W, H, W, H - CR, CR); c.lineTo(W, -90); c.closePath(); }
  function inside(c, G) { c.beginPath(); inPath(c, G); c.clip(); }
  function outside(c, G) { c.beginPath(); c.rect(-90, -90, G.W + 180, G.H + 260); inPath(c, G); c.clip('evenodd'); }
  /* Gefäßkörper als U-Profil: Wandstärke wt, Bodenstärke bt, Oberkante top, Außenradius r */
  function body(c, G, wt, bt, top, r) {
    const { W, H, CR } = G; if (r == null) r = CR + Math.min(wt, bt) * 0.5;
    c.beginPath(); c.moveTo(-wt, top); c.lineTo(-wt, H + bt - r); c.arcTo(-wt, H + bt, -wt + r, H + bt, r); c.lineTo(W + wt - r, H + bt); c.arcTo(W + wt, H + bt, W + wt, H + bt - r, r); c.lineTo(W + wt, top);
    c.lineTo(W, top); c.lineTo(W, H - CR); c.arcTo(W, H, W - CR, H, CR); c.lineTo(CR, H); c.arcTo(0, H, 0, H - CR, CR); c.lineTo(0, top); c.closePath();
  }
  /* offene U-Linie im Abstand off (seitlich) / bot (unten) von der Innenkante */
  function uLine(c, G, off, bot, top, r) {
    const { W, H, CR } = G; if (r == null) r = CR + Math.min(off, bot) * 0.5;
    c.beginPath(); c.moveTo(-off, top); c.lineTo(-off, H + bot - r); c.arcTo(-off, H + bot, -off + r, H + bot, r); c.lineTo(W + off - r, H + bot); c.arcTo(W + off, H + bot, W + off, H + bot - r, r); c.lineTo(W + off, top);
  }
  function edge(c, G, off, bot, top, col, lw, r) { uLine(c, G, off, bot, top, r); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'butt'; c.stroke(); }
  const poly = (c, p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
  const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  const oval = (c, x, y, rx, ry, rot) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); };

  /* ---------- gemeinsame Bausteine ---------- */
  /* Schatten des Gefäßes auf dem Untergrund, optional farbiger Lichtschein, der durch das Gefäß fällt */
  function ground(c, G, y, glowCol, glowA) {
    const { W } = G, r = W * 0.5 + 62;
    c.save(); c.translate(W / 2 + 6, y); c.scale(1, 13 / r);
    c.fillStyle = rad(c, 0, 0, r, [0, 'rgba(6,2,26,.66)', 0.7, 'rgba(6,2,26,.32)', 1, 'rgba(6,2,26,0)']); disc(c, 0, 0, r); c.fill(); c.restore();
    if (glowCol) { c.save(); c.translate(W / 2 - 12, y - 3); c.scale(1, 10 / r); c.fillStyle = rad(c, 0, 0, r * 0.8, [0, al(glowCol, glowA || 0.4), 1, al(glowCol, 0)]); disc(c, 0, 0, r * 0.8); c.fill(); c.restore(); }
  }
  /* Innenraum: Tönung (Verlauf von oben nach unten), dunklere Seiten, Lichtfleck oben links, Schimmer am Boden */
  function room(c, G, o) {
    const { W, H } = G, sc = o.sideCol || '#000000', s = o.side == null ? 0.22 : o.side;
    c.save(); inside(c, G);
    c.fillStyle = lin(c, 0, -22, 0, H, o.tint); c.fillRect(0, -22, W, H + 22);
    if (s) { c.fillStyle = lin(c, 0, 0, W, 0, [0, al(sc, s), 0.14, al(sc, 0), 0.86, al(sc, 0), 1, al(sc, s * 1.15)]); c.fillRect(0, -22, W, H + 22); }
    if (o.light) { const a = o.lightA || 0.09; c.fillStyle = rad(c, W * 0.12, H * 0.08, H * 0.75, [0, al(o.light, a), 0.5, al(o.light, a / 3), 1, al(o.light, 0)]); c.fillRect(0, -22, W, H + 22); }
    if (o.floor) { c.fillStyle = lin(c, 0, H - 28, 0, H, [0, al(o.floor, 0), 1, al(o.floor, o.floorA || 0.16)]); c.fillRect(0, H - 28, W, 28); }
    c.restore();
  }
  /* sehr dezente Spiegelungen über der Spielfläche (wie beim Standard-Glas) */
  function gloss(c, G, a) {
    const { W, H } = G;
    c.fillStyle = lin(c, 0, 0, 0, H, [0, 'rgba(255,255,255,0)', 0.25, al('#ffffff', a), 0.75, al('#ffffff', a * 0.5), 1, 'rgba(255,255,255,0)']);
    rrPath(c, 9, 10, 11, H - 50, 5.5); c.fill(); rrPath(c, 25, 40, 3, H * 0.5, 1.5); c.fill();
    c.fillStyle = al('#ffffff', a * 0.9); rrPath(c, W - 12, 60, 4, H * 0.3, 2); c.fill();
  }
  /* weicher Schein beim einmaligen Zeichnen (shadowBlur rechnet in Gerätepixeln, daher × k) */
  function glow(c, k, col, blur, fn) { c.save(); c.shadowColor = col; c.shadowBlur = blur * k; fn(); c.restore(); }
  /* Glanzstreifen mit weichem Ein- und Auslauf */
  function streak(c, x, y, w, h, a) { c.fillStyle = lin(c, 0, y, 0, y + h, [0, 'rgba(255,255,255,0)', 0.15, al('#ffffff', a), 0.6, al('#ffffff', a * 0.45), 1, 'rgba(255,255,255,0)']); rrPath(c, x, y, w, h, Math.min(w, h) / 2); c.fill(); }
  /* Niete / Kugelkopf: Körper, Glanzpunkt oben links, Schatten unten rechts */
  function rivet(c, x, y, r, l, b, d) {
    c.fillStyle = al('#000000', 0.35); disc(c, x + r * 0.25, y + r * 0.35, r * 1.05); c.fill();
    c.fillStyle = rad(c, x - r * 0.35, y - r * 0.4, r * 1.5, [0, l, 0.45, b, 1, d]); disc(c, x, y, r); c.fill();
  }
  /* geschliffener Edelstein in Fassung */
  function gem(c, x, y, r, col, bez) {
    if (bez) { c.fillStyle = lin(c, x - r, y - r, x + r, y + r, [0, bez[0], 0.5, bez[1], 1, bez[2]]); disc(c, x, y, r * 1.38); c.fill(); c.strokeStyle = al(bez[2], 0.9); c.lineWidth = 0.8; c.stroke(); }
    c.fillStyle = rad(c, x - r * 0.3, y - r * 0.35, r * 1.4, [0, mix(col, '#ffffff', 0.55), 0.5, col, 1, mix(col, '#000000', 0.55)]); disc(c, x, y, r); c.fill();
    c.fillStyle = al('#ffffff', 0.3); poly(c, [x - r * 0.7, y - r * 0.15, x, y - r * 0.85, x + r * 0.7, y - r * 0.15, x, y + r * 0.1]); c.fill();
    c.fillStyle = al('#000000', 0.2); poly(c, [x - r * 0.7, y + r * 0.2, x, y + r * 0.9, x + r * 0.7, y + r * 0.2, x, y + r * 0.1]); c.fill();
    c.fillStyle = 'rgba(255,255,255,.95)'; disc(c, x - r * 0.35, y - r * 0.4, r * 0.2); c.fill();
  }
  /* vierzackiger Lichtstern */
  function star4(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let q = 0; q < 8; q++) { const a = q / 8 * TAU, rr = q % 2 ? r * 0.2 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
  /* kleines Bild für Animationen: Ausschnitt (x, y, w, h) in Weltmaß, k Pixel je Einheit */
  function strip(k, x, y, w, h, draw) { const cv = makeCanvas(w * k, h * k), c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, -x * k, -y * k); draw(c); return { cv, x, y, w, h }; }
  const put = (c, s) => c.drawImage(s.cv, s.x, s.y, s.w, s.h);
  /* runder Lichtfleck als Sprite (Mitte im Ursprung, Radius r) */
  function spot(k, r, s) { return strip(k, -r, -r, r * 2, r * 2, c => { c.fillStyle = rad(c, 0, 0, r, s); disc(c, 0, 0, r); c.fill(); }); }
  const putAt = (c, s, x, y, sc) => c.drawImage(s.cv, x + s.x * sc, y + s.y * sc, s.w * sc, s.h * sc);

  /* ---------- Bausteine einzelner Designs ---------- */
  /* Baiser-Tupfen: drei Wülste und eine Spitze, Fuß bei y */
  function meringue(c, x, y, w, h) {
    const g = lin(c, x - w / 2, y - h, x + w / 2, y, [0, '#ffffff', 0.5, '#fff1e6', 1, '#f1bfd0']);
    c.lineWidth = 1.1; c.strokeStyle = 'rgba(206,128,160,.6)';
    for (let i = 0; i < 3; i++) { const rx = w / 2 * (1 - i * 0.27), ry = h * 0.27, cy = y - ry * 0.95 - i * h * 0.24; oval(c, x, cy, rx, ry); c.fillStyle = g; c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(x - w * 0.13, y - h * 0.8); c.quadraticCurveTo(x - w * 0.04, y - h * 1.0, x + w * 0.1, y - h * 1.14); c.quadraticCurveTo(x + w * 0.05, y - h * 0.94, x + w * 0.14, y - h * 0.8); c.closePath(); c.fillStyle = '#fffaf2'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.95)'; oval(c, x - w * 0.2, y - h * 0.36, w * 0.1, h * 0.05, -0.3); c.fill(); oval(c, x - w * 0.12, y - h * 0.6, w * 0.06, h * 0.035, -0.3); c.fill();
  }
  /* Zuckerstange: senkrechter Stab mit schrägen Streifen und Glanz; dir = Neigung der Streifen */
  function candyCane(c, x, y0, y1, w, dir) {
    c.save(); rrPath(c, x, y0, w, y1 - y0, w / 2); c.clip();
    c.fillStyle = '#fff8fb'; c.fillRect(x, y0, w, y1 - y0);
    for (let y = y0 - 20; y < y1 + 30; y += 30) {
      const a = dir > 0 ? y : y - w * 1.1, b = dir > 0 ? y - w * 1.1 : y;
      c.fillStyle = '#ff4f8b'; poly(c, [x, a, x + w, b, x + w, b + 11, x, a + 11]); c.fill();
      c.fillStyle = '#5fdcb4'; poly(c, [x, a + 17, x + w, b + 17, x + w, b + 20.5, x, a + 20.5]); c.fill();
    }
    c.fillStyle = lin(c, x, 0, x + w, 0, [0, 'rgba(170,40,100,.42)', 0.16, 'rgba(255,255,255,0)', 0.24, 'rgba(255,255,255,.85)', 0.36, 'rgba(255,255,255,0)', 0.62, 'rgba(160,30,90,0)', 0.92, 'rgba(150,30,90,.46)', 1, 'rgba(255,200,225,.4)']);
    c.fillRect(x, y0, w, y1 - y0); c.restore();
    rrPath(c, x, y0, w, y1 - y0, w / 2); c.strokeStyle = 'rgba(176,48,110,.85)'; c.lineWidth = 1.3; c.stroke();
  }
  /* Tropfende Glasur entlang einer Unterkante: Zungen verschiedener Länge */
  function drips(c, x0, x1, y, r, col, hi, lens) {
    let i = 0; for (let x = x0; x < x1 - 4; i++) {
      const w = 8 + r() * 6, l = lens[0] + r() * (lens[1] - lens[0]);
      c.fillStyle = col; rrPath(c, x, y - 6, w, l + 6, w / 2); c.fill();
      c.fillStyle = hi; oval(c, x + w * 0.32, y + l - w * 0.55, w * 0.14, w * 0.24, 0.2); c.fill();
      x += w + 5 + r() * 16;
    }
  }
  /* Pixel-Scheibe (Arcade-Knopf): aus 2er-Zeilen, damit die Stufen sichtbar bleiben */
  function pxDisc(c, x, y, r, col) { c.fillStyle = col; for (let dy = -r; dy < r; dy += 2) { const w = Math.round(Math.sqrt(r * r - (dy + 1) * (dy + 1)) / 2) * 2; c.fillRect(x - w, y + dy, w * 2, 2); } }
  /* Eiszapfen: Spitze nach unten, heller Rand links */
  function icicle(c, x, y, w, l) {
    c.fillStyle = lin(c, 0, y, 0, y + l, [0, 'rgba(250,254,255,.98)', 0.5, 'rgba(196,236,252,.9)', 1, 'rgba(150,215,248,.55)']);
    c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * 0.3, y + l * 0.5, x, y + l); c.quadraticCurveTo(x + w * 0.3, y + l * 0.5, x + w / 2, y); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - w * 0.22, y + 1); c.quadraticCurveTo(x - w * 0.14, y + l * 0.45, x - 0.3, y + l * 0.8); c.stroke();
  }
  /* Schneeflocke (sechs Arme mit Ästchen) */
  function flake(c, x, y, r, col, lw) {
    c.save(); c.translate(x, y); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
    for (let j = 0; j < 6; j++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(0, -r * 0.55); c.lineTo(-r * 0.26, -r * 0.8); c.moveTo(0, -r * 0.55); c.lineTo(r * 0.26, -r * 0.8); c.stroke(); }
    c.restore();
  }
  /* Bambusrohr, senkrecht: Segmente mit Knoten, Fasern, offenes Ende oben */
  const BAMBOO = cyl('#e9f5a4', '#a5c94e', '#587f1f');
  function bambooV(c, x, y0, y1, w, off) {
    vcyl(c, x, y0, w, y1 - y0, BAMBOO);
    c.strokeStyle = 'rgba(70,100,20,.16)'; c.lineWidth = 0.8; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + w * (0.42 + i * 0.12), y0); c.lineTo(x + w * (0.42 + i * 0.12), y1); c.stroke(); }
    for (let y = y0 + off; y < y1 - 8; y += 62) {   // Knoten: Wulst mit dunkler Kerbe und hellem Grat
      c.fillStyle = lin(c, x - 1.5, 0, x + w + 1.5, 0, cyl('#f3fbbd', '#b6d660', '#587f1f')); rrPath(c, x - 1.5, y - 3.5, w + 3, 7, 3); c.fill();
      c.fillStyle = '#3f5c14'; c.fillRect(x - 1, y - 0.8, w + 2, 1.7); c.fillStyle = 'rgba(255,255,220,.55)'; c.fillRect(x + 1, y - 2.8, w * 0.45, 1.1);
    }
    c.strokeStyle = '#3f5c14'; c.lineWidth = 1.2; c.strokeRect(x, y0, w, y1 - y0);
    oval(c, x + w / 2, y0, w / 2, 3.6); c.fillStyle = '#c8e06e'; c.fill(); c.stroke(); oval(c, x + w / 2, y0 + 0.3, w / 2 - 3, 1.9); c.fillStyle = '#31470f'; c.fill();
  }
  function bambooH(c, x0, x1, y, h) {
    hcyl(c, x0, y, x1 - x0, h, BAMBOO);
    c.strokeStyle = 'rgba(70,100,20,.16)'; c.lineWidth = 0.8; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x0, y + h * (0.42 + i * 0.12)); c.lineTo(x1, y + h * (0.42 + i * 0.12)); c.stroke(); }
    const n = Math.max(2, Math.round((x1 - x0) / 96));
    for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n;
      c.fillStyle = lin(c, 0, y - 1.5, 0, y + h + 1.5, cyl('#f3fbbd', '#b6d660', '#587f1f')); rrPath(c, x - 3.5, y - 1.5, 7, h + 3, 3); c.fill();
      c.fillStyle = '#3f5c14'; c.fillRect(x - 0.8, y - 1, 1.7, h + 2); }
    c.strokeStyle = '#3f5c14'; c.lineWidth = 1.2; c.strokeRect(x0, y, x1 - x0, h);
    for (const x of [x0, x1]) { oval(c, x, y + h / 2, 3.6, h / 2); c.fillStyle = '#c8e06e'; c.fill(); c.stroke(); oval(c, x, y + h / 2, 1.9, h / 2 - 3); c.fillStyle = '#31470f'; c.fill(); }
  }
  /* Bast-Bindung: mehrere Stränge quer über ein Rohr (um (x, y), Breite w, Höhe h), leicht schräg */
  function lashing(c, x, y, w, h, tilt) {
    const n = Math.max(3, Math.round(h / 3.4)), sh = h / n;
    for (let i = 0; i < n; i++) { const yy = y + i * sh;
      c.fillStyle = lin(c, x, 0, x + w, 0, [0, '#a77f3e', 0.25, '#f2d79a', 0.6, '#d3ad66', 1, '#7c5a26']);
      poly(c, [x, yy + tilt, x + w, yy - tilt, x + w, yy - tilt + sh, x, yy + tilt + sh]); c.fill();
      c.strokeStyle = 'rgba(90,60,20,.75)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, yy + tilt); c.lineTo(x + w, yy - tilt); c.stroke(); }
    c.strokeStyle = 'rgba(90,60,20,.75)'; c.beginPath(); c.moveTo(x, y + h + tilt); c.lineTo(x + w, y + h - tilt); c.stroke();
  }
  /* Blüte mit fünf Blättern */
  function flower(c, x, y, s, col, dark, mid) {
    c.save(); c.translate(x, y);
    for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.fillStyle = lin(c, 0, 0, 0, -s, [0, dark, 1, col]); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-s * 0.62, -s * 0.35, -s * 0.5, -s * 1.02, 0, -s * 0.86); c.bezierCurveTo(s * 0.5, -s * 1.02, s * 0.62, -s * 0.35, 0, 0); c.fill(); }
    c.fillStyle = mid; disc(c, 0, 0, s * 0.2); c.fill(); c.restore();
  }

  /* U-Rahmen mit Gehrung füllen: linke Wand, rechte Wand und Boden je mit eigenem Verlauf (auf den Körper beschnitten) */
  function frame(c, G, wt, bt, top, r, gl, gr, gb) {
    const { W, H, CR } = G, m = CR * 0.29;
    c.save(); body(c, G, wt, bt, top, r); c.clip();
    c.fillStyle = gl; c.fillRect(-wt, top, wt + CR, H + bt - top);
    c.fillStyle = gr; c.fillRect(W - CR, top, wt + CR, H + bt - top);
    c.fillStyle = gb; poly(c, [-wt, H + bt + 2, m, H - m, CR, H - CR, W - CR, H - CR, W - m, H - m, W + wt, H + bt + 2]); c.fill();
    c.restore();
  }
  /* behauene Außenkante (Eis, Obsidian): Punktfolgen links (oben → unten), unten (links → rechts), rechts (unten → oben) */
  function chisel(G, r, wt, bt, top, jit) {
    const { W, H } = G, L = [], B = [], R = [];
    for (let y = top, i = 0; y < H + bt - 22; y += 38 + r() * 16, i++) L.push(-wt + (i ? (r() - 0.5) * jit : 0), y);
    L.push(-wt + 1, H + bt - 13);
    for (let x = -wt + 11; x < W + wt - 24; x += 54 + r() * 22) B.push(x, H + bt + (r() - 0.5) * jit * 0.6);
    B.push(W + wt - 11, H + bt);
    R.push(W + wt - 1, H + bt - 13);
    for (let y = H + bt - 44 - r() * 12; y > top + 20; y -= 38 + r() * 16) R.push(W + wt + (r() - 0.5) * jit, y);
    R.push(W + wt, top);
    return { L, B, R, out: L.concat(B, R) };
  }
  function chiselPath(c, G, o, top, open) {
    const { W, H, CR } = G, p = o.out; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    if (!open) { c.lineTo(W, top); c.lineTo(W, H - CR); c.arcTo(W, H, W - CR, H, CR); c.lineTo(CR, H); c.arcTo(0, H, 0, H - CR, CR); c.lineTo(0, top); c.closePath(); }
  }
  /* Glanzlauf: ein weiches Lichtband als kleines Sprite (so breit wie die Wand), das über eine gerade Strecke wandert.
     Weil Wände und Boden gerade sind, braucht es keine Maske – an den Enden wird das Band beschnitten, statt überzustehen. Keine Allokation pro Bild. */
  function bandSprite(k, w, h, col, vert) { return strip(k, 0, 0, w, h, c => { c.fillStyle = vert ? lin(c, 0, 0, w * 0.7, h, [0, al(col, 0), 0.5, al(col, 0.95), 1, al(col, 0)]) : lin(c, 0, 0, w, h * 0.7, [0, al(col, 0), 0.5, al(col, 0.95), 1, al(col, 0)]); c.fillRect(0, 0, w, h); }); }
  function bandV(c, b, x, y0, y1, v) { const m = y0 - b.h + v * (y1 - y0 + b.h), a = Math.max(y0, m), e = Math.min(y1, m + b.h), q = b.cv.height / b.h; if (e > a) c.drawImage(b.cv, 0, (a - m) * q, b.cv.width, (e - a) * q, x, a, b.w, e - a); }
  function bandH(c, b, y, x0, x1, v) { const m = x0 - b.w + v * (x1 - x0 + b.w), a = Math.max(x0, m), e = Math.min(x1, m + b.w), q = b.cv.width / b.w; if (e > a) c.drawImage(b.cv, (a - m) * q, 0, (e - a) * q, b.cv.height, a, y, e - a, b.h); }
  /* Korallenast (verzweigt); add/mul verändern die Strichstärke für Kontur-, Farb- und Glanzdurchgang, tips sammelt die Spitzen */
  function coral(c, x, y, ang, len, w, depth, r, add, mul, tips) {
    const x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len;
    c.lineWidth = Math.max(0.5, w * mul + add); c.beginPath(); c.moveTo(x, y); c.lineTo(x1, y1); c.stroke();
    if (depth <= 0) { if (tips) tips.push(x1, y1); return; }
    coral(c, x1, y1, ang - 0.3 - r() * 0.3, len * 0.74, w * 0.76, depth - 1, r, add, mul, tips);
    coral(c, x1, y1, ang + 0.28 + r() * 0.32, len * 0.68, w * 0.76, depth - 1, r, add, mul, tips);
  }
  function coralBush(c, x, y, ang, len, w, depth, seed, dark, base, light, tips) {
    c.lineCap = 'round';
    c.strokeStyle = dark; coral(c, x, y, ang, len, w, depth, rng(seed), 1.8, 1, null);
    c.strokeStyle = base; coral(c, x, y, ang, len, w, depth, rng(seed), 0, 1, tips);
    c.save(); c.translate(-0.6, -0.5); c.strokeStyle = light; coral(c, x, y, ang, len, w, depth, rng(seed), 0, 0.3, null); c.restore();
  }
  /* Volute (Schmiedeeisen, Gold): Spirale von außen (Radius r0, Startwinkel a0) nach innen; dunkle Kontur, Eigenfarbe, Glanzlicht */
  function spiral(c, x, y, r0, turns, a0, dir) { c.beginPath(); const n = Math.ceil(turns * 22); for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + dir * u * turns * TAU, rr = r0 * (1 - u * 0.8); if (i) c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } }
  function scroll(c, x, y, r0, a0, dir, m, w, turns) {
    turns = turns || 1.4; c.lineCap = 'round'; c.lineJoin = 'round';
    spiral(c, x, y, r0, turns, a0, dir); c.strokeStyle = m[2]; c.lineWidth = w + 1.7; c.stroke();
    spiral(c, x, y, r0, turns, a0, dir); c.strokeStyle = m[1]; c.lineWidth = w; c.stroke();
    c.save(); c.translate(-0.5, -0.6); spiral(c, x, y, r0, turns, a0, dir); c.strokeStyle = m[0]; c.lineWidth = w * 0.32; c.stroke(); c.restore();
    const ae = a0 + dir * turns * TAU, ex = x + Math.cos(ae) * r0 * 0.2, ey = y + Math.sin(ae) * r0 * 0.2; c.fillStyle = m[2]; disc(c, ex, ey, w * 0.85 + 0.8); c.fill(); c.fillStyle = m[1]; disc(c, ex, ey, w * 0.85); c.fill(); c.fillStyle = m[0]; disc(c, ex - 0.5, ey - 0.6, w * 0.3); c.fill();
  }
  /* Spinnennetz in einer Ecke: Fäden ab (x, y) im Winkelbereich a0…a1, durchhängende Querfäden */
  function web(c, x, y, a0, a1, R, col) {
    const n = 5; c.strokeStyle = col; c.lineWidth = 0.8; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.stroke(); }
    for (let q = 1; q <= 4; q++) { const rr = R * (q + 0.6) / 5; c.beginPath();
      for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; if (!i) c.moveTo(px, py); else { const am = a - (a1 - a0) / (n - 1) / 2; c.quadraticCurveTo(x + Math.cos(am) * rr * 0.8, y + Math.sin(am) * rr * 0.8, px, py); } }
      c.stroke(); }
  }
  /* Kerze mit Wachsnasen (Fuß bei yb) und Flamme (Fuß bei y, Größe s) */
  function candle(c, x, yb, w, h, r) {
    vcyl(c, x - w / 2, yb - h, w, h, cyl('#fffdf0', '#eadfc0', '#9c8960'));
    c.fillStyle = '#f7ecd0'; rrPath(c, x - w / 2 - 0.9, yb - h - 1, 3.2, 8 + r() * 7, 1.6); c.fill(); rrPath(c, x + w / 2 - 2.3, yb - h - 1, 3.2, 5 + r() * 5, 1.6); c.fill();
    c.strokeStyle = 'rgba(80,60,40,.7)'; c.lineWidth = 0.9; c.strokeRect(x - w / 2, yb - h, w, h);
    c.fillStyle = '#fff8e0'; oval(c, x, yb - h, w / 2, 1.9); c.fill(); c.stroke();
    c.strokeStyle = '#2a1a10'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, yb - h); c.lineTo(x + 0.4, yb - h - 3.4); c.stroke();
  }
  function flame(c, x, y, s) {
    c.fillStyle = lin(c, 0, y - s * 2.7, 0, y, [0, '#ff9a2a', 0.4, '#ffd95a', 0.8, '#fffbe0', 1, '#8ac0ff']);
    c.beginPath(); c.moveTo(x, y - s * 2.7); c.bezierCurveTo(x + s * 1.15, y - s * 1.3, x + s * 0.95, y, x, y); c.bezierCurveTo(x - s * 0.95, y, x - s * 1.15, y - s * 1.3, x, y - s * 2.7); c.fill();
  }
  /* Kristall: sechseckige Säule mit Spitze, drei Flächen (links hell, Mitte getönt, rechts dunkel), Fuß bei (x, y), Richtung ang (0 = nach oben) */
  function crystal(c, x, y, len, w, ang, tint) {
    c.save(); c.translate(x, y); c.rotate(ang);
    const h = w / 2, s = len * 0.72, a = -w * 0.14, b = w * 0.2;
    c.fillStyle = lin(c, 0, -len, 0, 0, [0, 'rgba(255,255,255,.96)', 1, al(mix(tint, '#ffffff', 0.5), 0.8)]); poly(c, [-h, 0, -h, -s, 0, -len, a, -s, a, 0]); c.fill();
    c.fillStyle = lin(c, 0, -len, 0, 0, [0, al(mix(tint, '#ffffff', 0.3), 0.9), 1, al(tint, 0.72)]); poly(c, [a, 0, a, -s, 0, -len, b, -s, b, 0]); c.fill();
    c.fillStyle = lin(c, 0, -len, 0, 0, [0, al(mix(tint, '#7a6ae0', 0.35), 0.9), 1, al(mix(tint, '#5a48c8', 0.55), 0.8)]); poly(c, [b, 0, b, -s, 0, -len, h, -s, h, 0]); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 0.8; c.lineJoin = 'round'; c.beginPath(); c.moveTo(a, 0); c.lineTo(a, -s); c.lineTo(0, -len); c.lineTo(b, -s); c.lineTo(b, 0); c.stroke();
    poly(c, [-h, 0, -h, -s, 0, -len, h, -s, h, 0]); c.strokeStyle = lin(c, -h, -len, h, 0, [0, 'rgba(255,120,190,.9)', 0.35, 'rgba(255,240,150,.9)', 0.65, 'rgba(120,255,210,.9)', 1, 'rgba(120,170,255,.9)']); c.lineWidth = 1; c.stroke();
    c.restore();
  }
  /* Leuchtröhre: Schein, Röhre, heißer Kern; path() legt den Pfad an. mode 0 = alles, 1 = nur Schein (Animations-Ebene), 2 = unbeleuchtet */
  function tube(c, k, path, col, w, blur, mode) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (mode === 2) { path(); c.strokeStyle = 'rgba(8,4,24,.9)'; c.lineWidth = w + 1.2; c.stroke(); path(); c.strokeStyle = mix(col, '#2a2050', 0.72); c.lineWidth = w; c.stroke(); path(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = w * 0.25; c.stroke(); return; }
    glow(c, k, col, blur, () => { path(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); if (mode === 1) { path(); c.stroke(); } });
    if (mode === 1) return;
    path(); c.strokeStyle = mix(col, '#ffffff', 0.35); c.lineWidth = w; c.stroke();
    path(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = w * 0.38; c.stroke();
  }

  const D = {
    /* ===== Zuckerglas (Gewöhnlich): Zuckerstangen als Wände, Glasur läuft über den Rand, Boden aus Zuckerguss auf Baiser-Tupfen ===== */
    zucker: {
      line: { idle: '#fff2f8', idleA: 0.8 }, gloss: 0.09,
      back(c, G) {
        ground(c, G, G.H + 49, '#ffb3d1', 0.32);
        room(c, G, { tint: [0, 'rgba(255,214,232,.03)', 0.6, 'rgba(255,170,205,.08)', 1, 'rgba(255,150,195,.2)'], side: 0.16, sideCol: '#4a0f3a', light: '#ffffff', floor: '#ffd9ea' });
      },
      front(c, G) {
        const { W, H, CR } = G, r = rng(7);
        // Baiser-Sockel
        const n = Math.max(3, Math.round((W + 68) / 58)), dw = (W + 68) / n;
        for (let i = 0; i < n; i++) meringue(c, -34 + dw * (i + 0.5), H + 50, dw * 1.04, 27 + (i % 2) * 3);
        // Zuckerstangen
        candyCane(c, -18, -25, H + 8, 18, 1); candyCane(c, W, -25, H + 8, 18, -1);
        // Boden: dicke Schicht Zuckerguss, tropft über den Baiser
        const pink = lin(c, 0, H, 0, H + 22, [0, '#ffd3e6', 0.25, '#ff9ec6', 1, '#f56aa6']);
        drips(c, -20, W + 20, H + 19, r, '#f978b0', 'rgba(255,255,255,.75)', [4, 17]);
        rrPath(c, -24, H - CR, W + 48, CR + 22, 11); c.fillStyle = pink; c.fill(); c.strokeStyle = 'rgba(190,60,120,.8)'; c.lineWidth = 1.3; c.stroke();
        c.fillStyle = lin(c, 0, 0, W, 0, [0, 'rgba(255,255,255,0)', 0.08, 'rgba(255,255,255,.8)', 0.45, 'rgba(255,255,255,.25)', 1, 'rgba(255,255,255,0)']); rrPath(c, -14, H + 3.5, W + 28, 3, 1.5); c.fill();
        const cols = ['#ffffff', '#ffe27a', '#8fd8ff', '#7ee6c0', '#ff5f9e'];
        for (let i = 0, m = Math.round(W / 11); i < m; i++) { c.save(); c.translate(-16 + r() * (W + 32), H + 8.5 + r() * 9); c.rotate(r() * TAU); c.fillStyle = cols[i % 5]; rrPath(c, -3.6, -1.3, 7.2, 2.6, 1.3); c.fill(); c.restore(); }
        // Glasur über dem Rand: Haube mit Nasen, außen länger
        for (const s of [0, 1]) {
          const x = s ? W : -18, o = s ? 1 : -1;   // o: Außenseite
          c.fillStyle = lin(c, x, 0, x + 18, 0, [0, '#ffffff', 0.7, '#fff3f8', 1, '#f6c4da']); c.strokeStyle = 'rgba(206,128,160,.7)'; c.lineWidth = 1;
          for (const [dx, l] of [[o * 6.2, 27], [0, 13], [-o * 6, 19]]) { rrPath(c, x + 9 + dx - 3.3, -24, 6.6, l, 3.3); c.fill(); c.stroke(); }
          c.beginPath(); c.moveTo(x - 3, -18); c.bezierCurveTo(x - 5, -31, x + 2, -34, x + 9, -33); c.bezierCurveTo(x + 16, -34, x + 23, -31, x + 21, -18); c.bezierCurveTo(x + 16, -15, x + 2, -15, x - 3, -18); c.fill(); c.stroke();
          c.fillStyle = 'rgba(255,255,255,.9)'; oval(c, x + 5, -27.5, 3.6, 1.5, -0.4); c.fill();
        }
        // Kirsche links, Gummidrop rechts
        c.strokeStyle = '#4a7a2a'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-9, -42); c.quadraticCurveTo(-8, -47, -2.5, -47.5); c.stroke();
        c.fillStyle = rad(c, -11.5, -40.5, 10, [0, '#ff9aa8', 0.35, '#f2334f', 1, '#a3102c']); disc(c, -9, -37.5, 6.8); c.fill(); c.strokeStyle = '#8a0f28'; c.lineWidth = 1; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.9)'; oval(c, -11.4, -40.2, 1.9, 1.1, -0.6); c.fill();
        c.fillStyle = lin(c, W + 2, -44, W + 16, -31, [0, '#c9ffe9', 0.5, '#5fdcb4', 1, '#2f9f7c']); c.beginPath(); c.moveTo(W + 1.5, -31.5); c.bezierCurveTo(W + 1.5, -47, W + 16.5, -47, W + 16.5, -31.5); c.closePath(); c.fill(); c.strokeStyle = '#23806a'; c.lineWidth = 1; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 9; i++) { const a = PI + (i + 0.5) / 9 * PI, rr = 2.5 + (i % 3) * 1.7; c.fillRect(W + 9 + Math.cos(a) * rr - 0.5, -32.5 + Math.sin(a) * rr * 1.6, 1.1, 1.1); }
        edge(c, G, 0.7, 0.7, -22, 'rgba(255,255,255,.55)', 1.3, CR);
      }
    },

    /* ===== Pixel-Automat (Gewöhnlich): Spielautomaten-Gehäuse im 2er-Pixelraster, Lämpchenleisten, Bedienpult mit Münzschlitz ===== */
    retro: {
      line: { idle: '#5dff8a', idleA: 0.72, idleW: 2 },
      back(c, G) {
        const { W, H } = G;
        ground(c, G, H + 50, '#39ff6a', 0.16);
        room(c, G, { tint: [0, 'rgba(6,30,26,.1)', 1, 'rgba(0,44,30,.26)'], side: 0.28, light: '#7dffb0', lightA: 0.05, floor: '#5dff8a', floorA: 0.08 });
        c.save(); inside(c, G); c.fillStyle = 'rgba(0,0,0,.07)'; for (let y = -22; y < H; y += 4) c.fillRect(0, y, W, 2); c.restore();   // Bildröhren-Zeilen
      },
      front(c, G) {
        const { W, H } = G, INK = '#0b0420', leds = ['#ffd23f', '#4dd2ff', '#ff5fd0', '#6bff95', '#ff5a5a'];
        const bevel = (x, y, w, h, base, hi, lo) => { c.fillStyle = base; c.fillRect(x, y, w, h); c.fillStyle = hi; c.fillRect(x, y, w, 2); c.fillRect(x, y, 2, h); c.fillStyle = lo; c.fillRect(x, y + h - 2, w, 2); c.fillRect(x + w - 2, y, 2, h); };
        const T = -28, PB = H + 48;
        // Seitenteile: Kantenband außen, Gehäuse, Bildschirmrahmen innen
        for (const s of [0, 1]) {
          const x = s ? W : -28, bx = s ? W + 6 : -24;   // bx: Gehäusefläche (18 breit)
          c.fillStyle = INK; c.fillRect(x - 2, T - 2, 32, PB - T + 2);
          bevel(s ? W + 24 : -28, T, 4, PB - T, '#ff3b4d', '#ff8f9a', '#a3142a');
          bevel(bx, T, 18, PB - T, '#24226a', '#3f3db0', '#131140');
          bevel(s ? W : -6, T, 6, H - T + 6, '#8e8fb8', '#d3d4f2', '#4c4d78');
          for (let y = 6, i = s * 2; y < H - 16; y += 22, i++) {   // Lämpchen mit Pixel-Schein
            const col = leds[i % 5], lx = bx + 5;
            c.fillStyle = al(col, 0.16); c.fillRect(lx - 4, y - 2, 16, 12); c.fillRect(lx - 2, y - 4, 12, 16);
            c.fillStyle = INK; c.fillRect(lx - 2, y - 2, 12, 12); c.fillStyle = col; c.fillRect(lx, y, 8, 8);
            c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(lx, y, 4, 2); c.fillRect(lx, y, 2, 4); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(lx, y + 6, 8, 2); c.fillRect(lx + 6, y, 2, 8);
            c.fillStyle = '#131140'; c.fillRect(bx + 8, y + 14, 2, 2);
          }
          // Kopfstück mit Lampe
          c.fillStyle = INK; c.fillRect(x - 6, T - 12, 40, 14); bevel(x - 4, T - 10, 36, 10, '#ffb52e', '#ffe58a', '#b86a00');
          c.fillStyle = '#fff6c4'; c.fillRect(x + 10, T - 8, 8, 4); c.fillStyle = '#ffffff'; c.fillRect(x + 10, T - 8, 4, 2);
        }
        // Bildschirmrahmen unten und Bedienpult
        bevel(-6, H, W + 12, 6, '#8e8fb8', '#d3d4f2', '#4c4d78'); c.fillStyle = '#8e8fb8'; c.fillRect(-4, H - G.CR, W + 8, G.CR + 2);
        c.fillStyle = INK; c.fillRect(-38, H + 6, W + 76, 42);
        bevel(-36, H + 8, W + 72, 16, '#3b39a8', '#6a68e0', '#24226a');
        bevel(-36, H + 24, W + 72, 22, '#24226a', '#34329a', '#131140');
        bevel(-36, H + 8, 4, 38, '#ff3b4d', '#ff8f9a', '#a3142a'); bevel(W + 32, H + 8, 4, 38, '#ff3b4d', '#ff8f9a', '#a3142a');
        // Knöpfe links, Steuerkreuz rechts
        [['#ff4d4d', '#8a1020'], ['#ffd23f', '#9a6a00'], ['#4dd2ff', '#0f5f8a']].forEach(([col, dk], i) => { const bx = Math.round((W * 0.14 + i * 18) / 2) * 2, by = H + 16; pxDisc(c, bx, by + 2, 6, INK); pxDisc(c, bx, by, 6, dk); pxDisc(c, bx, by - 2, 4, col); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(bx - 2, by - 4, 2, 2); });
        const dx = Math.round(W * 0.84 / 2) * 2, dy = H + 16; c.fillStyle = INK; c.fillRect(dx - 4, dy - 8, 8, 16); c.fillRect(dx - 8, dy - 4, 16, 8); c.fillStyle = '#c9caea'; c.fillRect(dx - 2, dy - 6, 4, 12); c.fillRect(dx - 6, dy - 2, 12, 4); c.fillStyle = '#ffffff'; c.fillRect(dx - 2, dy - 6, 4, 2); c.fillStyle = '#6a6b98'; c.fillRect(dx - 2, dy - 2, 4, 4);
        // Münztür mit zwei leuchtenden Schlitzen
        const mx = Math.round(W / 4) * 2; c.fillStyle = INK; c.fillRect(mx - 24, H + 26, 48, 20); bevel(mx - 22, H + 28, 44, 16, '#4a4b66', '#8587ad', '#26273d');
        for (const o of [-10, 10]) { c.fillStyle = 'rgba(255,90,60,.35)'; c.fillRect(mx + o - 6, H + 30, 12, 12); c.fillStyle = '#ffd23f'; c.fillRect(mx + o - 4, H + 32, 8, 8); c.fillStyle = '#fff6c4'; c.fillRect(mx + o - 4, H + 32, 8, 2); c.fillStyle = INK; c.fillRect(mx + o - 1, H + 33, 2, 6); }
        // Rennstreifen
        for (const [x0, x1] of [[-28, mx - 30], [mx + 30, W + 28]]) if (x1 - x0 > 8) ['#ff4d4d', '#ffd23f', '#4dd2ff'].forEach((col, i) => { c.fillStyle = col; c.fillRect(x0, H + 30 + i * 4, x1 - x0, 2); });
        c.fillStyle = INK; c.fillRect(-32, H + 48, 14, 4); c.fillRect(W + 18, H + 48, 14, 4);
      }
    },

    /* ===== Frostglas (Gewöhnlich): aus einem Eisblock geschnitten – behauene Außenkante, Schliff-Facetten, Risse, Schneehauben, Eiszapfen ===== */
    eis: {
      line: { idle: '#6fd0ff', idleA: 0.85 }, gloss: 0.1,
      back(c, G) {
        const { W, H } = G, r = rng(31);
        ground(c, G, H + 51, '#9fe4ff', 0.34);
        room(c, G, { tint: [0, 'rgba(214,244,255,.04)', 0.6, 'rgba(170,225,250,.09)', 1, 'rgba(150,215,250,.22)'], side: 0.16, sideCol: '#06305a', light: '#ffffff', lightA: 0.1, floor: '#e6f8ff', floorA: 0.2 });
        c.save(); inside(c, G);   // Reif kriecht von den Wänden und vom Boden in die Scheibe
        for (let i = 0, n = Math.round((W + H) * 0.5); i < n; i++) {
          const d = r() * r() * 46, t = r(), a = 0.05 + r() * 0.1; let x, y;
          if (i % 3 === 0) { x = t * W; y = H - d * 0.6; } else { x = i % 3 === 1 ? d : W - d; y = -20 + t * (H + 20); }
          c.fillStyle = al('#ffffff', a * (1 - d / 50)); disc(c, x, y, 0.8 + r() * 1.6); c.fill();
        }
        c.restore();
      },
      front(c, G) {
        const { W, H, CR } = G, r = rng(11), wt = 21, bt = 22, top = -23, o = chisel(G, r, wt, bt, top, 5), L = o.L, B = o.B, R = o.R;
        const snow = lin(c, 0, H + 10, 0, H + 60, [0, '#ffffff', 0.5, '#e2f2fc', 1, '#9cc8e8']);
        // Schneewehe hinter dem Block: an den Ecken hochgeweht, läuft seitlich flach aus
        c.beginPath(); c.moveTo(-47, H + 53); c.bezierCurveTo(-46, H + 28, -36, H + 2, -22, H + 12); c.lineTo(W + 22, H + 12); c.bezierCurveTo(W + 36, H + 2, W + 46, H + 28, W + 47, H + 53); c.bezierCurveTo(W * 0.75, H + 60, W * 0.25, H + 60, -47, H + 53); c.closePath();
        c.fillStyle = snow; c.fill(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.1; c.stroke();
        // Eiskörper
        chiselPath(c, G, o, top); c.fillStyle = lin(c, -wt, 0, W + wt, 0, [0, 'rgba(238,252,255,.96)', wt * 0.5 / (W + wt * 2), 'rgba(150,214,246,.8)', wt / (W + wt * 2), 'rgba(96,176,232,.72)', 1 - wt / (W + wt * 2), 'rgba(84,166,226,.7)', 1 - wt * 0.4 / (W + wt * 2), 'rgba(140,208,244,.78)', 1, 'rgba(206,240,255,.9)']); c.fill();
        c.save(); chiselPath(c, G, o, top); c.clip();
        // Boden: dickes Eis – heller oben, tiefblauer Kern, helle Unterkante
        c.fillStyle = lin(c, 0, H, 0, H + bt, [0, 'rgba(255,255,255,.8)', 0.16, 'rgba(150,215,250,.25)', 0.55, 'rgba(24,100,186,.42)', 0.85, 'rgba(190,235,255,.3)', 1, 'rgba(255,255,255,.75)']); c.fillRect(-wt, H - 1, W + wt * 2, bt + 3);
        // Schliff-Facetten: äußere und innere Reihe je Wand – links außen heller (Licht), rechts innen heller
        const facets = (P, x1, lit) => { for (let i = 0; i + 3 < P.length; i += 2) { const ya = P[i + 1], yb = P[i + 3], xm = (P[i] + x1) / 2 + (r() - 0.5) * 4, d = (r() - 0.5) * 16;
          c.fillStyle = al('#ffffff', (lit ? 0.2 : 0.04) + r() * 0.3); poly(c, [P[i], ya, P[i + 2], yb, xm, yb + d, xm, ya + d]); c.fill();
          c.fillStyle = al(r() < 0.5 ? '#ffffff' : '#1f72b8', (lit ? 0.05 : 0.16) + r() * 0.2); poly(c, [xm, ya + d, xm, yb + d, x1, yb, x1, ya]); c.fill();
          c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(P[i + 2], yb); c.lineTo(xm, yb + d); c.lineTo(x1, yb); c.moveTo(xm, ya + d); c.lineTo(xm, yb + d); c.stroke(); } };
        facets(L, 0, true); facets(R, W, false);
        for (let i = 0; i + 3 < B.length; i += 2) { const xa = B[i], xb = B[i + 2], ym = H + bt * (0.45 + r() * 0.2), d = (r() - 0.5) * 18;
          c.fillStyle = al('#ffffff', 0.04 + r() * 0.24); poly(c, [xa, H + bt + 4, xb, H + bt + 4, xb + d, ym, xa + d, ym]); c.fill();
          c.strokeStyle = 'rgba(255,255,255,.42)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(xb, H + bt + 3); c.lineTo(xb + d, ym); c.lineTo(xb + d * 0.4, H); c.stroke(); }
        // Risse und Luftbläschen im Eis
        c.lineCap = 'round'; c.lineJoin = 'round';
        const crack = (x, y, dx, dy, n) => { c.beginPath(); c.moveTo(x, y); for (let s = 0; s < n; s++) { x += dx * (0.5 + r()) + (r() - 0.5) * 4; y += dy * (0.5 + r()) + (r() - 0.5) * 4; c.lineTo(x, y); if (s === 1) { c.lineTo(x + dy * 0.5 + dx * 0.4, y - dx * 0.5 + dy * 0.4); c.moveTo(x, y); } } c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1; c.stroke(); };
        for (let i = 0, n = Math.max(3, Math.round(H / 75)); i < n; i++) { const y = 20 + (i + r() * 0.6) * (H - 40) / n; if (i % 2) crack(-wt, y, 5.5, 5, 4); else crack(W + wt, y, -5.5, 5, 4); }
        crack(W * 0.3, H + bt, 6, -4, 3); crack(W * 0.72, H + 2, -6, 4, 3);
        c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 0.8; for (let i = 0, n = Math.round(H / 26); i < n; i++) { const s = i % 2; disc(c, (s ? W + 3 : -wt + 3) + r() * (wt - 6), r() * H, 0.8 + r() * 1.5); c.stroke(); }
        c.restore();
        // Kanten: außen hell (links stärker), innen feine Lichtlinie
        chiselPath(c, G, o, top, true); c.strokeStyle = lin(c, -wt, 0, W + wt, 0, [0, 'rgba(255,255,255,.98)', 0.5, 'rgba(225,246,255,.6)', 1, 'rgba(225,246,255,.8)']); c.lineWidth = 1.7; c.lineJoin = 'round'; c.stroke();
        edge(c, G, 0.7, 0.7, top, 'rgba(255,255,255,.85)', 1.3, CR);
        streak(c, -wt + 3.5, 6, 3.4, H * 0.55, 0.8); streak(c, W + wt - 6, 30, 2.4, H * 0.4, 0.42);
        // eingeschliffene Schneeflocke im Boden
        flake(c, W / 2, H + bt / 2 + 0.5, 8.4, 'rgba(255,255,255,.95)', 1.4);
        if (W > 260) { flake(c, W / 2 - 30, H + bt / 2 + 0.5, 4.4, 'rgba(255,255,255,.75)', 1); flake(c, W / 2 + 30, H + bt / 2 + 0.5, 4.4, 'rgba(255,255,255,.75)', 1); }
        // Schnee vor der Unterkante
        const hn = Math.max(3, Math.round(W / 64));
        c.beginPath(); c.moveTo(-44, H + 54); c.bezierCurveTo(-42, H + 40, -34, H + bt + 4, -24, H + bt + 5);
        for (let i = 0; i < hn; i++) { const xa = -24 + (W + 48) * i / hn, xb = -24 + (W + 48) * (i + 1) / hn, yy = H + bt + 4 + (i % 2) * 3; c.bezierCurveTo(xa + (xb - xa) * 0.25, yy - 8 - (i % 3) * 2, xa + (xb - xa) * 0.75, yy - 7, xb, yy + 1); }
        c.bezierCurveTo(W + 34, H + bt + 4, W + 42, H + 40, W + 44, H + 54); c.bezierCurveTo(W * 0.75, H + 60, W * 0.25, H + 60, -44, H + 54); c.closePath();
        c.fillStyle = snow; c.fill(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.1; c.stroke();
        c.fillStyle = 'rgba(120,180,225,.5)'; for (let i = 0, n = Math.round(W / 16); i < n; i++) c.fillRect(-36 + r() * (W + 72), H + bt + 12 + r() * 18, 1.3, 1.3);
        // Schneehauben mit Eiszapfen
        for (const s of [0, 1]) {
          const ox = s ? W + wt : -wt, q = s ? 1 : -1, X0 = s ? W : 0;
          icicle(c, ox + q * 3, -17, 5.4, 22 + r() * 6); icicle(c, ox - q * 3, -17, 4.6, 12 + r() * 5); icicle(c, ox + q * 8, -19, 3.8, 9 + r() * 4);
          c.beginPath(); c.moveTo(X0, -17); c.lineTo(X0, -25); c.bezierCurveTo(X0 + q * 2, -35, X0 + q * 13, -38, X0 + q * 18, -32); c.bezierCurveTo(X0 + q * 26, -35, X0 + q * 35, -28, X0 + q * 32, -19); c.bezierCurveTo(X0 + q * 30, -14, X0 + q * 24, -15, X0 + q * 20, -17); c.closePath();
          c.fillStyle = lin(c, 0, -37, 0, -14, [0, '#ffffff', 0.6, '#eef8fe', 1, '#b4dcf2']); c.fill(); c.strokeStyle = 'rgba(140,200,235,.75)'; c.lineWidth = 0.9; c.stroke();
          c.fillStyle = 'rgba(255,255,255,.95)'; oval(c, s ? W + 9 : -13, -32, 4.4, 1.5, -0.2); c.fill();
        }
        star4(c, -wt + 4.5, -6, 6, 'rgba(255,255,255,.95)');
      }
    },

    /* ===== Bambus-Gefäß (Gewöhnlich): Bambusrohre mit Knoten, Bast-Bindungen, Blätter, Sockel aus einem Holzbalken mit Moos ===== */
    dschungel: {
      line: { idle: '#d6ff8a', idleA: 0.66 }, gloss: 0.06,
      back(c, G) {
        ground(c, G, G.H + 50, '#8fe05a', 0.2);
        room(c, G, { tint: [0, 'rgba(90,170,60,.03)', 0.6, 'rgba(60,140,50,.08)', 1, 'rgba(40,110,40,.2)'], side: 0.22, sideCol: '#06200a', light: '#f4ffc8', lightA: 0.08, floor: '#c8ff8a', floorA: 0.1 });
      },
      front(c, G) {
        const { W, H, CR } = G, r = rng(19);
        // Sockel: Balken mit Maserung, Astloch, Moos
        rrPath(c, -38, H + 21, W + 76, 26, 8); c.fillStyle = lin(c, 0, H + 21, 0, H + 47, [0, '#c08a4c', 0.18, '#a26d36', 0.7, '#7a4c22', 1, '#4f2e12']); c.fill();
        c.save(); rrPath(c, -38, H + 21, W + 76, 26, 8); c.clip();
        c.strokeStyle = 'rgba(60,32,10,.38)'; c.lineWidth = 1;
        for (let i = 0; i < 5; i++) { const y = H + 26 + i * 4.4; c.beginPath(); c.moveTo(-38, y); for (let x = -38; x <= W + 40; x += 26) c.quadraticCurveTo(x + 13, y + ((x / 26 + i) % 2 ? 1.6 : -1.6), x + 26, y); c.stroke(); }
        for (const f of [0.22, 0.71]) { const kx = W * f; oval(c, kx, H + 35, 7, 3.6); c.fillStyle = '#5a3516'; c.fill(); oval(c, kx, H + 35, 10, 5.6); c.strokeStyle = 'rgba(60,32,10,.45)'; c.stroke(); oval(c, kx - 1, H + 34.4, 3, 1.4); c.fillStyle = '#3a200b'; c.fill(); }
        c.fillStyle = 'rgba(255,225,170,.4)'; c.fillRect(-38, H + 21.6, W + 76, 1.5); c.restore();
        rrPath(c, -38, H + 21, W + 76, 26, 8); c.strokeStyle = '#3d220c'; c.lineWidth = 1.4; c.stroke();
        for (let i = 0, n = Math.max(3, Math.round(W / 62)); i < n; i++) { const mx = -30 + (W + 60) * (i + r() * 0.7) / n, mw = 9 + r() * 12; c.fillStyle = lin(c, 0, H + 18, 0, H + 27, [0, '#9be05a', 1, '#3c8a2a']); c.beginPath(); c.moveTo(mx - mw, H + 22.5); c.bezierCurveTo(mx - mw * 0.6, H + 16.5, mx + mw * 0.6, H + 16.5, mx + mw, H + 22.5); c.bezierCurveTo(mx + mw * 0.5, H + 27, mx - mw * 0.4, H + 26, mx - mw, H + 22.5); c.fill(); }
        // Rohre: zwei senkrechte, ein waagerechtes als Boden (Enden stehen über)
        c.fillStyle = '#2c400e'; c.fillRect(-14, H - CR, W + 28, CR + 4);
        bambooV(c, -17, -27, H + 14, 17, 30); bambooV(c, W, -27, H + 14, 17, 52);
        bambooH(c, -31, W + 31, H + 3, 17);
        // Bast-Bindungen an den Ecken (kreuzweise) und oben
        for (const s of [0, 1]) { const x = s ? W - 1.5 : -18.5; lashing(c, x, H - 30, 20, 13, s ? -2 : 2); lashing(c, x, H + 2, 20, 19, s ? 2.5 : -2.5); lashing(c, x, 16, 20, 10, s ? 1.5 : -1.5);
          c.strokeStyle = '#8a6a34'; c.lineWidth = 1.6; c.lineCap = 'round'; const ex = s ? W + 19 : -19, o = s ? 1 : -1; c.beginPath(); c.moveTo(ex, 24); c.quadraticCurveTo(ex + o * 7, 30, ex + o * 5, 38); c.moveTo(ex, 23); c.quadraticCurveTo(ex + o * 10, 25, ex + o * 11, 33); c.stroke(); }
        // Blätter: schmale Bambusblätter an den Knoten, große Tropenblätter am Fuß
        for (let y = 60, i = 0; y < H - 70; y += 86, i++) { const s = i % 2, x = s ? W + 16 : -16, o = s ? 0 : PI;
          leaf(c, x, y, 26, o + (s ? -0.55 : 0.55), '#b6f07a', '#2f8a2a'); leaf(c, x, y + 2, 21, o + (s ? 0.25 : -0.25), '#8fe05a', '#1f6f22'); leaf(c, x, y - 1, 16, o + (s ? -1.15 : 1.15), '#c8f58a', '#3c962f'); }
        for (const s of [0, 1]) { const x = s ? W + 22 : -22, o = s ? -1 : 1;
          leaf(c, x, H + 24, 42, s ? -1.15 : PI + 1.15, '#3fbf5a', '#0f5a24'); leaf(c, x - o * 4, H + 26, 36, s ? -0.5 : PI + 0.5, '#6fe05a', '#16701f'); leaf(c, x + o * 3, H + 27, 27, s ? 0.05 : PI - 0.05, '#9bf07a', '#218a2a'); }
        // Blüte als Farbtupfer
        flower(c, W + 24, H + 16, 9, '#ff7a4d', '#d81f4a', '#ffe27a'); flower(c, -27, H + 20, 6.5, '#ffb84d', '#ff5a3c', '#fff2b0');
        edge(c, G, 0.7, 0.7, -22, 'rgba(240,255,200,.4)', 1.2, CR);
      }
    },

    /* ===== Tiefsee-Bullauge (Selten): Tauchglocke aus genietetem Messing mit Grünspan, dicke Scheibe, Manometer, Ventilrad, Korallen im Sand ===== */
    tiefsee: {
      line: { idle: '#8ff4ff', idleA: 0.7 }, gloss: 0.08,
      back(c, G) {
        const { W, H } = G;
        ground(c, G, H + 52, '#2fd6e6', 0.3);
        room(c, G, { tint: [0, 'rgba(30,110,170,.06)', 0.55, 'rgba(14,80,150,.14)', 1, 'rgba(4,44,110,.34)'], side: 0.26, sideCol: '#01122e', light: '#bff6ff', lightA: 0.1, floor: '#7ff3ff', floorA: 0.12 });
        c.save(); inside(c, G);   // Lichtbahnen von oben links
        for (let i = 0; i < 4; i++) { const x = W * (0.02 + i * 0.17), w = 14 + (i % 2) * 14, dx = H * 0.32;
          c.fillStyle = lin(c, 0, -22, 0, H * 0.85, [0, 'rgba(190,246,255,.09)', 1, 'rgba(190,246,255,0)']); poly(c, [x, -22, x + w, -22, x + w * 1.6 + dx, H * 0.85, x + dx, H * 0.85]); c.fill(); }
        c.restore();
      },
      front(c, G) {
        const { W, H, CR } = G, r = rng(41), wt = 18, bt = 20, top = -22, OR = CR + 12, INK = '#3d2608', RV = ['#fff6d0', '#d9a441', '#5e3c10'], tips = G.tips = [];
        // Sandhügel mit Seestern und Muschel
        const sand = () => { c.beginPath(); c.moveTo(-47, H + 55); c.bezierCurveTo(-44, H + 31, -20, H + 29, 0, H + 33); c.bezierCurveTo(W * 0.3, H + 39, W * 0.7, H + 39, W, H + 33); c.bezierCurveTo(W + 20, H + 29, W + 44, H + 31, W + 47, H + 55); c.bezierCurveTo(W * 0.7, H + 61, W * 0.3, H + 61, -47, H + 55); c.closePath(); };
        sand(); c.fillStyle = lin(c, 0, H + 29, 0, H + 60, [0, '#f8e7b6', 0.5, '#dcc080', 1, '#9c7c44']); c.fill();
        c.save(); sand(); c.clip(); for (let i = 0, n = Math.round(W / 4); i < n; i++) { c.fillStyle = al(i % 2 ? '#fff8dc' : '#8a6a34', 0.5); c.fillRect(-44 + r() * (W + 88), H + 33 + r() * 26, 1.2, 1.2); } c.restore();
        sand(); c.strokeStyle = 'rgba(110,80,30,.65)'; c.lineWidth = 1; c.stroke();
        // Seetang und Röhrenkorallen rechts
        c.lineCap = 'round';
        for (const [x, top2, col] of [[W + 43, H - 64, '#2f9f6a'], [W + 37, H - 38, '#49c487']]) { for (const [cc, lw] of [['#0f4a34', 6], [col, 4]]) { c.strokeStyle = cc; c.lineWidth = lw; c.beginPath(); c.moveTo(x, H + 42); for (let y = H + 42; y > top2; y -= 18) c.quadraticCurveTo(x + ((y / 18 | 0) % 2 ? 5 : -5), y - 9, x, y - 18); c.stroke(); } }
        for (const [dx, h, a] of [[-7, 17, -0.32], [7, 20, 0.3], [-2, 29, -0.06], [3, 15, 0.12]]) { c.save(); c.translate(W + 31 + dx, H + 41); c.rotate(a);
          vcyl(c, -3.6, -h, 7.2, h, cyl('#ffd9a0', '#ff8f4d', '#b84a1a')); c.strokeStyle = '#7a2e0c'; c.lineWidth = 1; c.strokeRect(-3.6, -h, 7.2, h); oval(c, 0, -h, 3.6, 1.8); c.fillStyle = '#ffe9a8'; c.fill(); c.stroke(); oval(c, 0, -h, 1.9, 0.9); c.fillStyle = '#7a2e0c'; c.fill(); tips.push(W + 31 + dx + Math.sin(a) * h, H + 41 - Math.cos(a) * h); c.restore(); }
        // Messingkörper
        frame(c, G, wt, bt, top, OR,
          lin(c, -wt, 0, 0, 0, [0, '#fff0b8', 0.14, '#ecc05e', 0.5, '#c9963a', 0.86, '#8f6220', 1, '#5e3c10']),
          lin(c, W, 0, W + wt, 0, [0, '#6b4416', 0.2, '#d9a441', 0.55, '#c9963a', 0.9, '#7a4e16', 1, '#c79a4a']),
          lin(c, 0, H, 0, H + bt, [0, '#5e3c10', 0.22, '#ecc05e', 0.5, '#c9963a', 0.85, '#7a4e16', 1, '#4a2f0c']));
        c.save(); body(c, G, wt, bt, top, OR); c.clip();   // Grünspan
        for (let i = 0, n = Math.round((H * 2 + W) / 26); i < n; i++) { const u = r(), s = i % 3; let x, y; if (s === 0) { x = -wt + r() * wt; y = top + u * (H - top); } else if (s === 1) { x = W + r() * wt; y = top + u * (H - top); } else { x = u * W; y = H + 3 + r() * (bt - 3); }
          c.fillStyle = al(i % 2 ? '#3fb5a0' : '#2a8f86', 0.14 + r() * 0.28); oval(c, x, y, 2 + r() * 6, 1.5 + r() * 4, r() * PI); c.fill(); }
        c.restore();
        // dicke Scheibe an der Innenkante, Fuge zum Messing, Außenkante
        edge(c, G, 2.3, 2.3, top, 'rgba(120,235,245,.62)', 4.6, CR + 1); edge(c, G, 0.7, 0.7, top, 'rgba(235,255,255,.9)', 1.1, CR); edge(c, G, 4.6, 4.6, top, 'rgba(60,34,6,.9)', 1, CR + 2);
        edge(c, G, wt, bt, top, INK, 1.4, OR);
        edge(c, G, wt - 1.5, bt - 1.5, top, lin(c, -wt, 0, W + wt, 0, [0, 'rgba(255,250,220,.95)', 0.5, 'rgba(255,240,190,.25)', 1, 'rgba(255,240,190,.5)']), 1.1, OR - 1);
        for (let y = 14; y < H - 40; y += 42) { rivet(c, -wt / 2 - 2.3, y, 2.8, RV[0], RV[1], RV[2]); rivet(c, W + wt / 2 + 2.3, y, 2.8, RV[0], RV[1], RV[2]); }
        for (let i = 1, n = Math.round(W / 44); i < n; i++) { const x = W * i / n; if (x > 44 && x < W - 44) rivet(c, x, H + bt / 2 + 2.3, 2.8, RV[0], RV[1], RV[2]); }
        // Eckbeschläge mit Nieten
        for (const s of [0, 1]) { const x = s ? W - 32 : -wt - 3;
          rrPath(c, x, H - 34, wt + 35, bt + 37, 8); c.fillStyle = lin(c, x, H - 34, x + wt + 35, H + bt + 3, [0, '#fff0b8', 0.4, '#dfae4c', 1, '#8f6220']); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke();
          const ax = s ? W + wt / 2 + 1 : -wt / 2 - 1; rivet(c, ax, H - 24, 2.8, RV[0], RV[1], RV[2]); rivet(c, ax, H + bt / 2 + 1, 2.8, RV[0], RV[1], RV[2]); rivet(c, s ? W - 22 : 22, H + bt / 2 + 1, 2.8, RV[0], RV[1], RV[2]); }
        edge(c, G, 0.7, 0.7, top, 'rgba(235,255,255,.9)', 1.1, CR);
        // Flansche oben, Manometer links, Ventilrad rechts
        for (const s of [0, 1]) { const x = s ? W : -wt - 4; rrPath(c, x, -31, wt + 4, 10, 3); c.fillStyle = lin(c, 0, -31, 0, -21, cyl('#fff0b8', '#d9a441', '#7a4e16')); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); }
        c.fillStyle = '#8f6220'; c.fillRect(-13.5, -36, 4, 5.5); c.fillRect(W + 9.5, -35, 4, 4.5);
        disc(c, -11.5, -40.6, 6.9); c.fillStyle = lin(c, -18, -47, -5, -34, [0, '#fff0b8', 0.5, '#d9a441', 1, '#5e3c10']); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.1; c.stroke();
        disc(c, -11.5, -40.6, 4.9); c.fillStyle = '#f7f3e3'; c.fill(); c.strokeStyle = 'rgba(60,34,6,.7)'; c.lineWidth = 0.7; c.stroke();
        c.strokeStyle = '#3d2608'; c.lineWidth = 0.7; for (let q = 0; q < 5; q++) { const a = PI * (0.85 + q * 0.325); c.beginPath(); c.moveTo(-11.5 + Math.cos(a) * 3.4, -40.6 + Math.sin(a) * 3.4); c.lineTo(-11.5 + Math.cos(a) * 4.5, -40.6 + Math.sin(a) * 4.5); c.stroke(); }
        c.strokeStyle = '#e0352a'; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(-11.5, -40.6); c.lineTo(-9, -43.6); c.stroke(); c.fillStyle = '#3d2608'; disc(c, -11.5, -40.6, 0.9); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.9; c.beginPath(); c.arc(-11.5, -40.6, 3.8, PI * 1.05, PI * 1.45); c.stroke();
        for (const [col, lw] of [['#6a1410', 4.4], ['#e8503c', 2.8]]) { c.strokeStyle = col; c.lineWidth = lw; disc(c, W + 11.5, -40.5, 6); c.stroke(); c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(W + 5.5, -40.5); c.lineTo(W + 17.5, -40.5); c.moveTo(W + 11.5, -46.5); c.lineTo(W + 11.5, -34.5); c.stroke(); }
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 0.9; c.beginPath(); c.arc(W + 11.5, -40.5, 6.3, PI * 1.05, PI * 1.5); c.stroke(); rivet(c, W + 11.5, -40.5, 2.3, RV[0], RV[1], RV[2]);
        // Griffbügel außen
        const hy = H * 0.42;
        for (const s of [0, 1]) { const x = s ? W + wt : -wt, q = s ? 1 : -1;
          for (const [col, lw] of [[INK, 6.6], ['#c9963a', 4.2]]) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'butt'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, hy - 17); c.lineTo(x + q * 9, hy - 17); c.lineTo(x + q * 9, hy + 17); c.lineTo(x, hy + 17); c.stroke(); }
          c.strokeStyle = 'rgba(255,246,208,.85)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x + q, hy - 18.3); c.lineTo(x + q * 9, hy - 18.3); c.stroke(); if (!s) { c.beginPath(); c.moveTo(x - 10.3, hy - 16); c.lineTo(x - 10.3, hy + 16); c.stroke(); }
          for (const yy of [hy - 17, hy + 17]) { c.fillStyle = '#dfae4c'; c.strokeStyle = INK; c.lineWidth = 1; rrPath(c, s ? W + wt - 5 : -wt - 1, yy - 4.5, 6, 9, 2); c.fill(); c.stroke(); } }
        // Korallen links, Seestern, Muschel
        coralBush(c, -34, H + 40, -PI / 2 + 0.08, 21, 4.8, 3, 9, '#8a2348', '#ff7fa8', '#ffd0e0', tips);
        coralBush(c, -43, H + 44, -PI / 2 - 0.2, 12, 3.6, 2, 4, '#7a3a8a', '#c58bff', '#ecd6ff', tips);
        c.save(); c.translate(W * 0.27, H + 47); c.rotate(0.3); c.scale(1, 0.62); c.beginPath(); for (let q = 0; q < 10; q++) { const a = q / 10 * TAU - PI / 2, rr = q % 2 ? 3.4 : 8.4; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fillStyle = '#ff9a5a'; c.fill(); c.strokeStyle = '#a8481c'; c.lineWidth = 1; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#ffe0b0'; for (let q = 0; q < 5; q++) { const a = q / 5 * TAU - PI / 2; c.fillRect(Math.cos(a) * 4 - 0.6, Math.sin(a) * 4 - 0.6, 1.2, 1.2); } c.restore();
        c.save(); c.translate(W * 0.7, H + 50); c.beginPath(); c.arc(0, 0, 6.6, PI, TAU); c.closePath(); c.fillStyle = lin(c, 0, -7, 0, 0, [0, '#fff3e6', 1, '#f2b8a8']); c.fill(); c.strokeStyle = '#a8645a'; c.lineWidth = 0.9; c.stroke(); for (let q = 1; q < 5; q++) { const a = PI + q / 5 * PI; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 6.2, Math.sin(a) * 6.2); c.stroke(); } c.restore();
      },
      anim(G, k) {
        const { W, H } = G, tips = (G.tips || []).slice(0, 24), N = 8, span = H + 70;
        const bub = strip(k, -5, -5, 10, 10, c => { disc(c, 0, 0, 3.8); c.fillStyle = 'rgba(190,245,255,.18)'; c.fill(); c.strokeStyle = 'rgba(215,250,255,.95)'; c.lineWidth = 1.1; c.stroke(); c.fillStyle = 'rgba(255,255,255,.95)'; disc(c, -1.4, -1.5, 1); c.fill(); });
        const lum = spot(k, 7, [0, 'rgba(190,255,245,.95)', 0.35, 'rgba(90,240,230,.42)', 1, 'rgba(90,240,230,0)']);
        return (c, t) => {
          for (let i = 0; i < N; i++) { const u = (t * (0.05 + (i % 4) * 0.012) + i * 0.37) % 1, y = H + 36 - u * span, x = (i % 2 ? W + 36 : -36) + Math.sin(t * 1.6 + i * 2.2) * 5 + (i % 3 - 1) * 4;
            c.globalAlpha = Math.min(1, u * 8, (1 - u) * 5); putAt(c, bub, x, y, 0.55 + (i % 3) * 0.28); }
          c.globalCompositeOperation = 'lighter';
          for (let i = 0; i < tips.length; i += 2) { c.globalAlpha = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 1.3)); putAt(c, lum, tips[i], tips[i + 1], 1); }
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
        };
      }
    },

    /* ===== Tori-Gefäß (Selten): zinnoberrot lackierte Pfosten mit schwarzem Fuß und Goldbeschlag, Torbalken nach außen, Papierlaterne, Kirschzweig, Steinstufe ===== */
    sakura: {
      line: { idle: '#ffd9e6', idleA: 0.68 }, gloss: 0.07,
      back(c, G) {
        ground(c, G, G.H + 52, '#ffb3c8', 0.24);
        room(c, G, { tint: [0, 'rgba(255,238,232,.03)', 0.6, 'rgba(255,205,215,.07)', 1, 'rgba(255,180,200,.18)'], side: 0.2, sideCol: '#2a0812', light: '#fff1e6', lightA: 0.09, floor: '#ffd9e6', floorA: 0.14 });
      },
      front(c, G) {
        const { W, H, CR } = G, r = rng(53), INK = '#150c10', RD = '#6a0f1c';
        const RED = cyl('#ffa28c', '#e23a34', '#8f1524'), BLK = cyl('#74646c', '#261c22', '#0c0709'), GLD = cyl('#fff3b8', '#e0a82e', '#7a5200');
        // Steinstufe
        const stone = () => rrPath(c, -44, H + 32, W + 88, 18, 4);
        stone(); c.fillStyle = lin(c, 0, H + 32, 0, H + 50, [0, '#c3bec9', 0.2, '#948e9c', 1, '#57515f']); c.fill();
        c.save(); stone(); c.clip(); for (let i = 0, n = Math.round(W / 3); i < n; i++) { c.fillStyle = al(i % 2 ? '#ffffff' : '#3a3444', 0.14 + r() * 0.2); c.fillRect(-44 + r() * (W + 88), H + 33 + r() * 16, 1.3, 1.3); }
        c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-44, H + 32.6, W + 88, 1.4); c.restore();
        stone(); c.strokeStyle = '#3a3444'; c.lineWidth = 1.2; c.stroke();
        // Plattform: schwarzer Lackbalken, darauf rote Leiste mit Goldbeschlägen
        hcyl(c, -34, H + 11, W + 68, 22, BLK); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-34, H + 13.2, W + 68, 1.3); c.strokeStyle = INK; c.lineWidth = 1.2; c.strokeRect(-34, H + 11, W + 68, 22);
        c.fillStyle = '#c92c2c'; c.fillRect(-20, H - CR, W + 40, CR + 2);
        hcyl(c, -28, H, W + 56, 11.5, RED); c.strokeStyle = RD; c.strokeRect(-28, H, W + 56, 11.5);
        for (const x of [-28, W + 20]) { hcyl(c, x, H - 0.5, 8, 12.5, GLD); c.strokeStyle = '#5a3a00'; c.lineWidth = 0.9; c.strokeRect(x, H - 0.5, 8, 12.5); }
        for (let i = 1, n = Math.max(2, Math.round(W / 56)); i < n; i++) rivet(c, W * i / n, H + 5.8, 2.1, '#fff3b8', '#e0a82e', '#7a5200');
        // Kiefernzweige am Fuß
        for (const s of [0, 1]) { const q = s ? 1 : -1, bx = s ? W + 37 : -37;
          c.strokeStyle = '#4a3020'; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx + q * 10, H + 36); c.quadraticCurveTo(bx + q * 2, H + 30, bx - q * 3, H + 22); c.stroke();
          for (const [dx, dy, rr] of [[q * 5, 32, 9], [-q * 3, 22, 10.5], [q * 1, 27, 8]]) for (let j = 0; j < 13; j++) { const a = -PI * (0.08 + j * 0.07); c.strokeStyle = j % 3 ? '#1f6a44' : '#5fbf86'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(bx + dx, H + dy); c.lineTo(bx + dx + Math.cos(a) * rr, H + dy + Math.sin(a) * rr); c.stroke(); } }
        // Pfosten mit Torbalken (nur nach außen – die Einwurfzone bleibt frei)
        for (const s of [0, 1]) {
          const x = s ? W : -16, q = s ? 1 : -1, X0 = s ? W : 0;
          hcyl(c, s ? W + 14 : -40, 7, 26, 9, RED); c.strokeStyle = RD; c.lineWidth = 1; c.strokeRect(s ? W + 14 : -40, 7, 26, 9); c.fillStyle = INK; c.fillRect(s ? W + 37 : -41, 6, 4, 11);
          vcyl(c, x, -22, 16, H + 34, RED); c.strokeStyle = RD; c.lineWidth = 1.2; c.strokeRect(x, -22, 16, H + 34);
          streak(c, x + 3.2, -10, 2.2, H * 0.7, 0.5);
          vcyl(c, x - 1.5, H - 40, 19, 52, BLK); c.strokeStyle = INK; c.strokeRect(x - 1.5, H - 40, 19, 52);
          vcyl(c, x - 2, H - 45, 20, 5.5, GLD); c.strokeStyle = '#5a3a00'; c.lineWidth = 0.9; c.strokeRect(x - 2, H - 45, 20, 5.5);
          vcyl(c, x - 2, -27, 20, 5.5, GLD); c.strokeRect(x - 2, -27, 20, 5.5);
          c.fillStyle = lin(c, 0, -38, 0, -27, [0, '#ff9a84', 0.4, '#e23a34', 1, '#8f1524']); poly(c, [X0, -27, X0, -37.5, X0 + q * 34, -37.5, X0 + q * 47.5, -42, X0 + q * 47.5, -35, X0 + q * 37, -27]); c.fill(); c.strokeStyle = RD; c.lineWidth = 1; c.stroke();
          c.fillStyle = lin(c, 0, -48, 0, -37, [0, '#74646c', 0.5, '#261c22', 1, '#0c0709']); poly(c, [X0, -37.5, X0, -44.5, X0 + q * 32, -44.5, X0 + q * 48, -49, X0 + q * 48, -41.5, X0 + q * 34, -37.5]); c.fill(); c.strokeStyle = INK; c.stroke();
          c.fillStyle = 'rgba(255,255,255,.3)'; poly(c, [X0, -44.5, X0 + q * 32, -44.5, X0 + q * 48, -49, X0 + q * 48, -47.5, X0 + q * 32, -43.1, X0, -43.1]); c.fill();
        }
        // Papierlaterne links am Balken
        const lx = -31, ly = 41; G.lamp = [lx, ly];
        c.fillStyle = rad(c, lx, ly, 27, [0, 'rgba(255,214,140,.42)', 1, 'rgba(255,214,140,0)']); disc(c, lx, ly, 27); c.fill();
        c.strokeStyle = INK; c.lineWidth = 1.1; c.beginPath(); c.moveTo(lx, 16); c.lineTo(lx, 25); c.stroke();
        oval(c, lx, ly, 10.5, 14); c.fillStyle = rad(c, lx - 2, ly - 2, 16, [0, '#fffbe6', 0.5, '#ffe2a8', 1, '#ff9f6a']); c.fill(); c.strokeStyle = '#8a3a20'; c.lineWidth = 1; c.stroke();
        c.strokeStyle = 'rgba(190,80,40,.42)'; c.lineWidth = 0.8; for (let i = -3; i <= 3; i++) { const yy = ly + i * 3.6, w = 10.5 * Math.sqrt(1 - Math.pow(i * 3.6 / 14, 2)); c.beginPath(); c.moveTo(lx - w, yy); c.quadraticCurveTo(lx, yy + 2, lx + w, yy); c.stroke(); }
        flower(c, lx, ly + 0.5, 5.2, '#ff9fbc', '#e0487a', '#fff2b0');
        c.fillStyle = INK; rrPath(c, lx - 5.5, ly - 16.5, 11, 3.6, 1.2); c.fill(); rrPath(c, lx - 4.8, ly + 13, 9.6, 3.2, 1.2); c.fill();
        c.fillStyle = '#e23a34'; rrPath(c, lx - 1.7, ly + 16, 3.4, 9, 1.4); c.fill(); c.fillStyle = '#e0a82e'; c.fillRect(lx - 1.7, ly + 16, 3.4, 1.6);
        // Kirschzweig rechts
        c.strokeStyle = '#3a2420'; c.lineCap = 'round'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(W + 47, -30); c.bezierCurveTo(W + 28, -2, W + 44, 34, W + 33, 62); c.stroke();
        c.lineWidth = 2; c.beginPath(); c.moveTo(W + 36, 22); c.quadraticCurveTo(W + 26, 34, W + 25, 50); c.moveTo(W + 33, 62); c.quadraticCurveTo(W + 36, 80, W + 28, 96); c.moveTo(W + 34, 66); c.quadraticCurveTo(W + 44, 76, W + 42, 90); c.stroke();
        [[38, 0, 7], [26, 33, 6.5], [41, 41, 6], [24, 52, 6], [34, 63, 7], [42, 91, 6.5], [28, 98, 7], [34, 80, 5]].forEach(([dx, y, s], i) => flower(c, W + dx, y, s, i % 3 ? '#ffd0e0' : '#ffffff', '#ff8fb4', '#ffd95a'));
        c.fillStyle = '#ff6f9c'; for (const [dx, y] of [[31, 14], [44, 56], [37, 104], [22, 43]]) { disc(c, W + dx, y, 2.1); c.fill(); }
        // Blütenblätter auf der Stufe
        for (let i = 0, n = Math.max(4, Math.round(W / 50)); i < n; i++) { oval(c, -36 + r() * (W + 72), H + 34 + r() * 4, 2.8, 1.5, r() * PI); c.fillStyle = i % 2 ? '#ffc2d6' : '#ffe3ec'; c.fill(); }
        edge(c, G, 0.7, 0.7, -22, 'rgba(255,240,230,.4)', 1.2, CR);
      },
      anim(G, k) {
        const { W, H } = G, lamp = G.lamp || [-31, 41];
        const gl = spot(k, 30, [0, 'rgba(255,226,160,.55)', 0.4, 'rgba(255,190,110,.22)', 1, 'rgba(255,190,110,0)']);
        const pet = strip(k, -4, -3, 8, 6, c => { c.fillStyle = lin(c, -4, 0, 4, 0, [0, '#ffffff', 0.5, '#ffc2d6', 1, '#ff8fb4']); c.beginPath(); c.moveTo(-3.6, 0); c.bezierCurveTo(-2, -3.2, 2.6, -2.6, 3.6, 0); c.bezierCurveTo(2.6, 2.6, -2, 3.2, -3.6, 0); c.fill(); });
        return (c, t) => {
          c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.45 + 0.3 * Math.sin(t * 2.1) + 0.1 * Math.sin(t * 6.7); putAt(c, gl, lamp[0], lamp[1], 1); c.globalCompositeOperation = 'source-over';
          for (let i = 0; i < 4; i++) { const u = (t * (0.045 + i * 0.011) + i * 0.29) % 1, y = -46 + u * (H + 90), x = (i % 2 ? W + 34 : -34) + Math.sin(t * 0.9 + i * 1.7) * 9;
            c.globalAlpha = Math.min(1, u * 6, (1 - u) * 6) * 0.95; c.save(); c.translate(x, y); c.rotate(t * (0.8 + i * 0.3) + i); c.scale(1, 0.55 + 0.45 * Math.sin(t * 2.2 + i * 2)); c.drawImage(pet.cv, pet.x, pet.y, pet.w, pet.h); c.restore(); }
          c.globalAlpha = 1;
        };
      }
    },

    /* ===== Spukglas (Selten): gotische Laterne aus Schmiedeeisen – Lanzenspitzen, Voluten, Spinnweben, Kerzen und Kürbis auf dem Steinsockel ===== */
    geister: {
      line: { idle: '#e0ccff', idleA: 0.72 }, gloss: 0.07,
      back(c, G) {
        const { W, H } = G;
        ground(c, G, H + 52, '#9b6bff', 0.3);
        room(c, G, { tint: [0, 'rgba(120,90,210,.05)', 0.6, 'rgba(120,80,210,.1)', 1, 'rgba(150,110,240,.24)'], side: 0.3, sideCol: '#0a0420', light: '#c8ffd8', lightA: 0.06, floor: '#d9c8ff', floorA: 0.14 });
        c.save(); inside(c, G);   // Bodennebel
        for (let i = 0; i < 6; i++) { const rr = 46 + (i % 3) * 16; c.save(); c.translate(W * (0.08 + i * 0.17), H - 8 - (i % 2) * 10); c.scale(1, 0.42); c.fillStyle = rad(c, 0, 0, rr, [0, 'rgba(225,215,255,.11)', 1, 'rgba(225,215,255,0)']); disc(c, 0, 0, rr); c.fill(); c.restore(); }
        c.restore();
      },
      spider(c, x, y) {
        c.strokeStyle = '#120a24'; c.lineWidth = 0.9; c.lineCap = 'round';
        for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + q * 5, y - 4 + i * 1.6, x + q * 7, y - 1.5 + i * 2.4); c.stroke(); }
        c.fillStyle = '#1c1238'; oval(c, x, y + 1.6, 3.4, 3.9); c.fill(); disc(c, x, y - 2.6, 2.2); c.fill();
        c.fillStyle = '#b89cff'; oval(c, x - 1, y + 0.6, 1.1, 1.5, -0.3); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(x - 1.4, y - 3.2, 1, 1); c.fillRect(x + 0.4, y - 3.2, 1, 1);
      },
      front(c, G) {
        const { W, H, CR, k } = G, r = rng(67), IRON = ['#c4baea', '#463a70', '#0d0818'], INK = '#0d0818', wt = 16, fl = G.fl = [];
        const iv = (x, w) => lin(c, x, 0, x + w, 0, [0, '#6a5e96', 0.14, '#c4baea', 0.3, '#54487e', 0.78, '#221a3c', 1, '#5c5088']);
        const ih = (y, h) => lin(c, 0, y, 0, y + h, [0, '#b3a8d8', 0.2, '#51457a', 0.75, '#1c1532', 1, '#0d0818']);
        // Steinsockel mit Fugen und Rissen
        const stone = () => rrPath(c, -43, H + 15, W + 86, 32, 5);
        stone(); c.fillStyle = lin(c, 0, H + 15, 0, H + 47, [0, '#aaa4c2', 0.14, '#7d7799', 0.7, '#565070', 1, '#353049']); c.fill();
        c.save(); stone(); c.clip();
        for (let i = 1, n = Math.max(2, Math.round(W / 96)); i < n; i++) { const x = -43 + (W + 86) * i / n + (r() - 0.5) * 12; c.fillStyle = 'rgba(20,14,40,.55)'; c.fillRect(x, H + 15, 1.4, 32); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x + 1.4, H + 15, 1, 32); }
        c.strokeStyle = 'rgba(20,14,40,.6)'; c.lineWidth = 0.9; c.lineJoin = 'round'; for (let i = 0; i < 3; i++) { let x = W * (0.12 + i * 0.36 + r() * 0.1), y = H + 15; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 4; s++) { x += (r() - 0.5) * 12; y += 4 + r() * 5; c.lineTo(x, y); } c.stroke(); }
        for (let i = 0, n = Math.round(W / 4); i < n; i++) { c.fillStyle = al(i % 2 ? '#ffffff' : '#1c1532', 0.1 + r() * 0.16); c.fillRect(-43 + r() * (W + 86), H + 17 + r() * 29, 1.3, 1.3); }
        c.fillStyle = 'rgba(255,255,255,.38)'; c.fillRect(-43, H + 15.6, W + 86, 1.5); c.restore();
        stone(); c.strokeStyle = '#1c1532'; c.lineWidth = 1.3; c.stroke();
        // Bodenschiene
        c.fillStyle = '#1c1532'; c.fillRect(-wt, H - CR, W + wt * 2, CR + 2);
        c.fillStyle = ih(H, 15); c.fillRect(-22, H, W + 44, 15); c.strokeStyle = INK; c.lineWidth = 1.2; c.strokeRect(-22, H, W + 44, 15);
        for (let i = 0, n = Math.max(2, Math.round(W / 46)); i <= n; i++) rivet(c, W * i / n, H + 7.5, 2.3, '#d6cdf2', '#5a4e82', '#110b20');
        for (const s of [0, 1]) {
          const x = s ? W : -wt, q = s ? 1 : -1, ox = s ? W + wt : -wt, fx = x + wt / 2;
          // Voluten außen und Spinnennetz dazwischen
          scroll(c, ox + q * 12, 14, 12, s ? PI : 0, s ? 1 : -1, IRON, 3.2); scroll(c, ox + q * 9.5, 39, 9.5, s ? PI : 0, s ? -1 : 1, IRON, 2.8);
          web(c, ox, -21, s ? PI * 0.44 : PI * 0.56, s ? -PI * 0.1 : PI * 1.1, 31, 'rgba(238,232,255,.75)');
          // Pfosten mit Manschetten
          c.fillStyle = iv(x, wt); c.fillRect(x, -22, wt, H + 24); c.strokeStyle = INK; c.lineWidth = 1.2; c.strokeRect(x, -22, wt, H + 24);
          c.fillStyle = 'rgba(226,218,255,.75)'; c.fillRect(x + 1.6, -20, 1.2, H + 6);
          const nc = Math.max(2, Math.round(H / 130));
          for (let i = 0; i <= nc; i++) { const y = i === 0 ? -29 : i === nc ? H - 14 : -22 + (H + 6) * i / nc; c.fillStyle = iv(x - 3, wt + 6); rrPath(c, x - 3, y, wt + 6, 8, 2); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.1; c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x - 2, y + 1, wt + 4, 1.1); rivet(c, fx, y + 4.4, 1.6, '#d6cdf2', '#5a4e82', '#110b20'); }
          // Lanzenspitze
          c.fillStyle = iv(fx - 2.2, 4.4); c.fillRect(fx - 2.2, -35, 4.4, 7); c.strokeStyle = INK; c.lineWidth = 1; c.strokeRect(fx - 2.2, -35, 4.4, 7);
          for (const m of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(fx + m * 5.2, -31.5, 3, m > 0 ? PI : 0, m > 0 ? PI * 2.3 : -PI * 1.3, m < 0); c.stroke(); c.strokeStyle = '#51457a'; c.lineWidth = 1.5; c.stroke(); }
          poly(c, [fx, -48.5, fx + 5.8, -39.5, fx + 2.4, -34, fx - 2.4, -34, fx - 5.8, -39.5]); c.fillStyle = '#2a2146'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.lineJoin = 'round'; c.stroke();
          poly(c, [fx, -48.5, fx, -34, fx - 2.4, -34, fx - 5.8, -39.5]); c.fillStyle = '#9a8fc4'; c.fill();
        }
        // Kerzen links
        for (const [cx, h, w] of [[-36.5, 40, 9], [-26.5, 26, 8]]) { const fy = H + 15 - h - 3.2; c.fillStyle = rad(c, cx, fy - 4, 15, [0, 'rgba(255,200,110,.4)', 1, 'rgba(255,200,110,0)']); disc(c, cx, fy - 4, 15); c.fill(); candle(c, cx, H + 15, w, h, r); flame(c, cx + 0.3, fy, 2.7); fl.push(cx + 0.3, fy); }
        // Kürbis rechts: freundliches Leuchtgesicht
        const px = W + 30.5, py = H + 4.5;
        c.fillStyle = rad(c, px, py, 22, [0, 'rgba(255,170,60,.34)', 1, 'rgba(255,170,60,0)']); disc(c, px, py, 22); c.fill();
        for (const [dx, rx] of [[-8, 5.6], [8, 5.6], [-4.3, 6.4], [4.3, 6.4], [0, 5.8]]) { oval(c, px + dx, py, rx, 10); c.fillStyle = rad(c, px + dx - 2, py - 4, 13, [0, '#ffbe5a', 0.5, '#f57e16', 1, '#a84408']); c.fill(); c.strokeStyle = 'rgba(120,50,0,.65)'; c.lineWidth = 0.8; c.stroke(); }
        poly(c, [px - 2.2, py - 9, px - 1, py - 15.5, px + 3.2, py - 14.5, px + 2, py - 9]); c.fillStyle = '#4a7a2a'; c.fill(); c.strokeStyle = '#23400f'; c.stroke();
        glow(c, k, '#ffb347', 4, () => { c.fillStyle = '#ffe27a'; poly(c, [px - 6.4, py - 0.5, px - 3.8, py - 5, px - 1.4, py - 0.5]); c.fill(); poly(c, [px + 1.4, py - 0.5, px + 3.8, py - 5, px + 6.4, py - 0.5]); c.fill();
          c.beginPath(); c.moveTo(px - 6.6, py + 2.4); c.quadraticCurveTo(px, py + 9, px + 6.6, py + 2.4); c.quadraticCurveTo(px, py + 5, px - 6.6, py + 2.4); c.fill(); });
        fl.push(px, py + 5);
        if (G.still || reduced()) { c.strokeStyle = 'rgba(235,230,255,.6)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(W + 31, 47); c.lineTo(W + 31, 72); c.stroke(); this.spider(c, W + 31, 75); }
        // Geisterlicht an der Scheibenkante
        glow(c, k, '#b48cff', 7, () => edge(c, G, 1.3, 1.3, -22, 'rgba(224,206,255,.95)', 1.7, CR));
      },
      anim(G, k) {
        const { W } = G, d = this, fl = (G.fl || []).slice(), sx = W + 31;
        const glw = spot(k, 15, [0, 'rgba(255,214,120,.75)', 0.35, 'rgba(255,150,50,.28)', 1, 'rgba(255,150,50,0)']);
        const fs = strip(k, -4, -9, 8, 10, c => flame(c, 0, 0.5, 3)), sp = strip(k, -8, -7, 16, 14, c => d.spider(c, 0, 0));
        return (c, t) => {
          c.globalCompositeOperation = 'lighter';
          for (let i = 0; i < fl.length; i += 2) { const n = 0.5 + 0.5 * Math.sin(t * 11.3 + i * 2.1) * Math.sin(t * 6.1 + i); c.globalAlpha = 0.3 + 0.5 * n; putAt(c, glw, fl[i], fl[i + 1] - 3, 0.9 + 0.25 * n);
            if (i < 4) { const f = 0.9 + 0.3 * n; c.globalAlpha = 0.55; c.drawImage(fs.cv, fl[i] + fs.x + Math.sin(t * 9 + i) * 0.5, fl[i + 1] + fs.y * f, fs.w, fs.h * f); } }
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
          const y = 76 + Math.sin(t * 0.8) * 15 + Math.sin(t * 2.7) * 1.5; c.strokeStyle = 'rgba(235,230,255,.6)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(sx, 47); c.lineTo(sx, y - 4); c.stroke(); putAt(c, sp, sx, y, 1);
        };
      }
    },

    /* ===== Leuchtröhren-Glas (Episch): dunkles Rauchglas, darauf echte Leuchtröhren mit Schein, Elektroden, Kabel und Trafo-Sockel; Zeichen flackern ===== */
    neon: {
      line: { idle: '#5ff0ff', idleA: 0.85, idleW: 2 }, gloss: 0.06,
      back(c, G) {
        const { W, H } = G;
        ground(c, G, H + 52, '#ff2bd6', 0.45);
        room(c, G, { tint: [0, 'rgba(10,2,34,.12)', 1, 'rgba(26,2,56,.32)'], side: 0 });
        c.save(); inside(c, G);   // Licht der Röhren fällt in den Innenraum
        c.fillStyle = lin(c, 0, 0, 46, 0, [0, 'rgba(255,43,214,.22)', 1, 'rgba(255,43,214,0)']); c.fillRect(0, -22, 46, H + 22);
        c.fillStyle = lin(c, W - 46, 0, W, 0, [0, 'rgba(255,43,214,0)', 1, 'rgba(255,43,214,.22)']); c.fillRect(W - 46, -22, 46, H + 22);
        c.fillStyle = lin(c, 0, H - 42, 0, H, [0, 'rgba(37,232,255,0)', 1, 'rgba(37,232,255,.2)']); c.fillRect(0, H - 42, W, 42);
        c.restore();
      },
      /* alle Röhren; part 0 = ruhig leuchtende, 1 = flackernde Zeichen; mode siehe tube() */
      lights(c, G, k, mode, part) {
        const { W, H, CR } = G, M = '#ff2bd6', C = '#25e8ff', Y = '#ffe14a', b = mode === 1 ? 20 : 11, sy = Math.min(H * 0.3, 150);
        if (!part) {
          tube(c, k, () => uLine(c, G, 9, 10, -13, CR + 5), M, 4.4, b, mode);
          tube(c, k, () => uLine(c, G, 2.4, 2.6, -17, CR + 1), C, 1.9, b * 0.6, mode);
          tube(c, k, () => { c.beginPath(); c.arc(-33, sy + 36, 7.5, 0, TAU); }, C, 2.4, b * 0.8, mode);
          tube(c, k, () => { c.beginPath(); c.moveTo(W + 24, sy + 2); c.lineTo(W + 44, sy + 2); c.moveTo(W + 24, sy + 14); c.lineTo(W + 38, sy + 14); }, Y, 2.4, b * 0.8, mode);
          tube(c, k, () => { c.beginPath(); c.moveTo(W + 34, sy + 44); c.lineTo(W + 34, sy + 62); c.moveTo(W + 25, sy + 53); c.lineTo(W + 43, sy + 53); }, M, 2.4, b * 0.8, mode);
        } else {
          tube(c, k, () => { c.beginPath(); c.moveTo(-33, sy - 9); c.lineTo(-23, sy + 9); c.lineTo(-43, sy + 9); c.closePath(); }, Y, 2.4, b * 0.8, mode);
          tube(c, k, () => { c.beginPath(); c.moveTo(-43, sy + 63); c.lineTo(-37, sy + 55); c.lineTo(-31, sy + 67); c.lineTo(-25, sy + 57); }, M, 2.4, b * 0.8, mode);
          tube(c, k, () => { c.beginPath(); c.moveTo(W + 24, sy + 26); c.lineTo(W + 32, sy + 26); }, C, 2.4, b * 0.8, mode);
        }
      },
      front(c, G) {
        const { W, H, CR, k } = G, wt = 17, bt = 19, top = -22, OR = CR + 10, lit = G.still || reduced(), INK = '#05020c';
        // Trafo-Sockel mit Lüftungsschlitzen und Pegelanzeige
        rrPath(c, -36, H + bt - 3, W + 72, 30, 5); c.fillStyle = lin(c, 0, H + bt - 3, 0, H + bt + 27, [0, '#3a3260', 0.12, '#1c1438', 1, '#07030f']); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke();
        c.fillStyle = 'rgba(190,170,255,.5)'; c.fillRect(-32, H + bt - 1.6, W + 64, 1.2);
        for (const x0 of [-28, W - 10]) for (let i = 0; i < 5; i++) { c.fillStyle = INK; rrPath(c, x0 + i * 8, H + bt + 8, 4, 13, 2); c.fill(); c.fillStyle = 'rgba(150,130,255,.35)'; c.fillRect(x0 + i * 8 + 3, H + bt + 9.5, 1, 10); }
        const n = Math.max(5, Math.min(11, Math.round(W / 34))), x0 = W / 2 - (n * 10 - 4) / 2;
        c.fillStyle = INK; rrPath(c, x0 - 5, H + bt + 5, n * 10 + 6, 19, 3); c.fill();
        glow(c, k, '#ff2bd6', 4, () => { for (let i = 0; i < n; i++) { const h = 4 + ((i * 7 + 3) % 5) * 2.6; c.fillStyle = mix('#ff2bd6', '#25e8ff', i / (n - 1)); c.fillRect(x0 + i * 10, H + bt + 21 - h, 6, h); } });
        rivet(c, -31, H + bt + 2.5, 1.6, '#e9e4ff', '#8a80b8', '#2a2050'); rivet(c, W + 31, H + bt + 2.5, 1.6, '#e9e4ff', '#8a80b8', '#2a2050');
        // Rauchglas-Körper
        frame(c, G, wt, bt, top, OR,
          lin(c, -wt, 0, 0, 0, [0, 'rgba(104,82,180,.95)', 0.12, 'rgba(32,18,70,.9)', 1, 'rgba(12,5,32,.86)']),
          lin(c, W, 0, W + wt, 0, [0, 'rgba(12,5,32,.86)', 0.88, 'rgba(26,14,60,.9)', 1, 'rgba(76,58,150,.95)']),
          lin(c, 0, H, 0, H + bt, [0, 'rgba(12,5,32,.86)', 0.85, 'rgba(20,10,50,.92)', 1, 'rgba(76,58,150,.95)']));
        edge(c, G, wt, bt, top, 'rgba(5,2,12,.92)', 1.2, OR);
        edge(c, G, wt - 1.2, bt - 1.2, top, lin(c, -wt, 0, W + wt, 0, [0, 'rgba(214,200,255,.8)', 0.5, 'rgba(160,140,255,.2)', 1, 'rgba(160,140,255,.42)']), 1, OR - 1);
        streak(c, -wt + 2.4, 4, 2, H * 0.5, 0.42); streak(c, W + wt - 4.6, 30, 1.6, H * 0.35, 0.22);
        // Kabel vom Sockel zu den Elektroden
        c.lineCap = 'round'; c.lineJoin = 'round';
        for (const [col, lw, dx] of [[INK, 2.8, 0], ['rgba(170,150,255,.5)', 0.7, -0.7]]) for (const s of [0, 1]) { const x = s ? W + 9 : -9, cx = (s ? W + 21.5 : -21.5) + dx; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x, -24); c.bezierCurveTo(x, -42, cx, -42, cx, -24); c.lineTo(cx, H + bt); c.stroke(); }
        for (const x of [-9, W + 9]) { c.fillStyle = lin(c, x - 4, 0, x + 4, 0, [0, '#f4f0ff', 0.5, '#b9b0d8', 1, '#5a4e82']); rrPath(c, x - 4, -25, 8, 11, 2); c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); c.fillStyle = '#1c1438'; c.fillRect(x - 4, -20, 8, 2); }
        // Röhren (flackernde Zeichen unbeleuchtet – ihr Licht kommt aus der Animation) und Halter
        this.lights(c, G, k, 0, 0); this.lights(c, G, k, lit ? 0 : 2, 1);
        for (let y = 62; y < H - 30; y += 96) for (const x of [-9, W + 9]) { c.fillStyle = INK; rrPath(c, x - 4.8, y - 3, 9.6, 6, 1.5); c.fill(); c.fillStyle = 'rgba(190,170,255,.6)'; c.fillRect(x - 3.8, y - 2.4, 7.6, 1); }
        for (let i = 1, m = Math.max(2, Math.round(W / 110)); i < m; i++) { const x = W * i / m; c.fillStyle = INK; rrPath(c, x - 3, H + 5.2, 6, 9.6, 1.5); c.fill(); c.fillStyle = 'rgba(190,170,255,.6)'; c.fillRect(x - 2.4, H + 6, 1, 7.6); }
      },
      anim(G, k) {
        const { W, H } = G, d = this, sy = Math.min(H * 0.3, 150);
        const mk = (x, y, w, h, part, mode) => strip(k, x, y, w, h, c => d.lights(c, G, k, mode, part));
        const gl = [mk(-48, -30, 48, H + 30, 0, 1), mk(W, -30, 48, H + 30, 0, 1), mk(-48, H, W + 96, 44, 0, 1)];
        const fa = mk(-48, sy - 24, 34, 104, 1, 0), fb = mk(W + 14, sy + 14, 28, 24, 1, 0);
        const sp = spot(k, 10, [0, 'rgba(255,255,255,.95)', 0.3, 'rgba(255,150,240,.5)', 1, 'rgba(255,43,214,0)']), L1 = H + 23, L2 = W + 18, LT = L1 * 2 + L2;
        return (c, t) => {
          c.globalCompositeOperation = 'lighter';
          c.globalAlpha = 0.34 + 0.22 * Math.sin(t * 2.3); put(c, gl[0]); put(c, gl[1]); put(c, gl[2]);
          // Lichtpunkt läuft durch die Magenta-Röhre
          const s = (t * 160) % (LT * 1.7);
          if (s < LT) { let x, y; if (s < L1) { x = -9; y = -13 + s; } else if (s < L1 + L2) { x = -9 + (s - L1); y = H + 10; } else { x = W + 9; y = H + 10 - (s - L1 - L2); } c.globalAlpha = 0.85; putAt(c, sp, x, y, 1); }
          c.globalCompositeOperation = 'source-over';
          // Zeichen: meist an, alle paar Sekunden ein kurzes Stottern
          c.globalAlpha = t % 5.3 < 0.42 && Math.sin(t * 52) > 0 ? 0.1 : 1; put(c, fa);
          c.globalAlpha = (t + 2.6) % 7.1 < 0.5 && Math.sin(t * 44) > 0 ? 0.1 : 1; put(c, fb); c.globalAlpha = 1;
        };
      }
    },

    /* ===== Obsidian-Glas (Episch): schwarzes Vulkanglas mit Bruchkanten und Muschelbruch, glühende Risse, Lava läuft über den Basaltsockel ===== */
    vulkan: {
      line: { idle: '#ffc266', idleA: 0.78 }, gloss: 0.05,
      back(c, G) {
        ground(c, G, G.H + 52, '#ff5a00', 0.5);
        room(c, G, { tint: [0, 'rgba(30,8,4,.1)', 0.6, 'rgba(70,16,0,.14)', 1, 'rgba(170,48,0,.34)'], side: 0.34, light: '#ffb070', lightA: 0.04, floor: '#ff8a2a', floorA: 0.24 });
      },
      /* glühende Risse; mode 0 = Schein + Glut + heißer Kern, 1 = nur breiter Schein (Animations-Ebene) */
      lava(c, G, k, mode) {
        const { W, H } = G, r = rng(23), wt = 20, P = [];
        const crack = (x, y, dx, dy, n) => { const p = [x, y]; for (let s = 0; s < n; s++) { x += dx * (0.6 + r() * 0.8) + (r() - 0.5) * 5; y += dy * (0.6 + r() * 0.8) + (r() - 0.5) * 5; p.push(x, y); } P.push(p); if (n > 2) { const j = 2 * (1 + (r() * (n - 1) | 0)); P.push([p[j], p[j + 1], p[j] - dx * 0.5 + dy * 0.8, p[j + 1] + dy * 0.5 + Math.abs(dx) * 0.9]); } };
        for (let i = 0, n = Math.max(5, Math.round(H / 38)); i < n; i++) { const y = H * (1 - Math.pow(r(), 1.5) * 0.94), s = i % 2; if (r() < 0.5) crack(s ? W + wt : -wt, y, s ? -4.6 : 4.6, 5, 4); else crack(s ? W : 0, y, s ? 4.6 : -4.6, 5, 3 + (r() * 2 | 0)); }
        for (let i = 0, n = Math.max(2, Math.round(W / 70)); i < n; i++) crack(W * (i + 0.2 + r() * 0.6) / n, H + 1, (r() - 0.5) * 8, 4.6, 4);
        const path = () => { c.beginPath(); for (const p of P) { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); } };
        c.lineCap = 'round'; c.lineJoin = 'round';
        glow(c, k, '#ff4a00', mode ? 15 : 7, () => { path(); c.strokeStyle = '#ff5a12'; c.lineWidth = mode ? 3.6 : 3; c.stroke(); if (mode) c.stroke(); });
        if (mode) return;
        path(); c.strokeStyle = '#ff9a2a'; c.lineWidth = 1.8; c.stroke(); path(); c.strokeStyle = '#fff0a0'; c.lineWidth = 0.75; c.stroke();
      },
      /* Lava am Sockel: Rinnsale aus den unteren Ecken und eine Glutader quer über den Fels */
      pools(c, G, k, mode) {
        const { W, H } = G;
        const path = () => { c.beginPath();
          for (const q of [-1, 1]) { const x = q < 0 ? 0 : W; c.moveTo(x + q * 21, H + 16); c.bezierCurveTo(x + q * 31, H + 22, x + q * 27, H + 34, x + q * 37, H + 38); c.bezierCurveTo(x + q * 45, H + 42, x + q * 40, H + 50, x + q * 31, H + 47); c.bezierCurveTo(x + q * 21, H + 43, x + q * 17, H + 30, x + q * 14, H + 19); c.closePath(); }
          c.moveTo(W * 0.16, H + 37); c.bezierCurveTo(W * 0.3, H + 31, W * 0.4, H + 43, W * 0.52, H + 37); c.bezierCurveTo(W * 0.64, H + 32, W * 0.74, H + 42, W * 0.86, H + 36); c.bezierCurveTo(W * 0.74, H + 47, W * 0.62, H + 41, W * 0.5, H + 45); c.bezierCurveTo(W * 0.38, H + 48, W * 0.28, H + 41, W * 0.16, H + 37); c.closePath(); };
        glow(c, k, '#ff4a00', mode ? 16 : 9, () => { path(); c.fillStyle = '#ff5a12'; c.fill(); });
        if (mode) return;
        path(); c.fillStyle = lin(c, 0, H + 16, 0, H + 50, [0, '#fff0a0', 0.35, '#ffb23a', 1, '#e03a00']); c.fill(); c.strokeStyle = 'rgba(120,20,0,.7)'; c.lineWidth = 0.9; c.stroke();
        c.fillStyle = 'rgba(40,14,10,.75)'; for (const f of [0.3, 0.46, 0.63, 0.75]) { oval(c, W * f, H + 39 + (f * 40 % 3), 3.6, 1.4, 0.2); c.fill(); }
      },
      front(c, G) {
        const { W, H, CR, k } = G, r = rng(29), wt = 20, bt = 20, top = -22;
        // Basaltsockel
        const M = [-47, H + 56, -44, H + 38, -36, H + 27, -27, H + 31, -19, H + 22]; for (let x = -6; x < W + 8; x += 26 + r() * 22) M.push(x, H + bt + 5 + r() * 7); M.push(W + 19, H + 22, W + 28, H + 31, W + 37, H + 26, W + 45, H + 39, W + 47, H + 56, W * 0.5, H + 61);
        poly(c, M); c.fillStyle = lin(c, 0, H + 22, 0, H + 60, [0, '#62504e', 0.3, '#33262a', 1, '#120a0c']); c.fill();
        c.save(); poly(c, M); c.clip();
        for (let i = 0, n = Math.round(W / 10); i < n; i++) { const x = -46 + r() * (W + 92), y = H + 24 + r() * 34, s = 8 + r() * 14; c.fillStyle = al(r() < 0.5 ? '#9a8a8e' : '#000000', 0.1 + r() * 0.24); poly(c, [x, y, x + s, y + (r() - 0.5) * 8, x + s * 0.4, y + s * 0.7]); c.fill(); }
        c.restore(); poly(c, M); c.strokeStyle = '#0a0506'; c.lineWidth = 1.2; c.lineJoin = 'round'; c.stroke();
        this.pools(c, G, k, 0);
        // Obsidian-Block
        const o = chisel(G, r, wt, bt, top, 6);
        chiselPath(c, G, o, top); c.fillStyle = lin(c, -wt, 0, W + wt, 0, [0, '#6a6486', 0.025, '#17121e', 0.5, '#0b080e', 0.97, '#15111a', 1, '#3a3450']); c.fill();
        c.save(); chiselPath(c, G, o, top); c.clip();
        c.fillStyle = lin(c, 0, H, 0, H + bt, [0, 'rgba(255,120,30,.4)', 0.22, 'rgba(0,0,0,0)', 0.8, 'rgba(0,0,0,.3)', 1, 'rgba(130,120,170,.4)']); c.fillRect(-wt, H - 1, W + wt * 2, bt + 4);
        c.fillStyle = lin(c, 0, H * 0.35, 0, H, [0, 'rgba(255,90,0,0)', 1, 'rgba(255,90,0,.22)']); c.fillRect(-wt, H * 0.35, W + wt * 2, H * 0.65);   // Glut färbt den Fuß der Wände
        // glasige Bruchflächen: zwei Reihen je Wand
        const facets = (P, x1, lit) => { for (let i = 0; i + 3 < P.length; i += 2) { const ya = P[i + 1], yb = P[i + 3], xm = (P[i] + x1) / 2 + (r() - 0.5) * 5, d = (r() - 0.5) * 18;
          c.fillStyle = lit ? al('#c9d2ff', 0.02 + r() * 0.11) : al('#000000', 0.1 + r() * 0.3); poly(c, [P[i], ya, P[i + 2], yb, xm, yb + d, xm, ya + d]); c.fill();
          c.fillStyle = r() < 0.4 ? al('#c9d2ff', 0.05 + r() * 0.16) : al('#000000', 0.1 + r() * 0.3); poly(c, [xm, ya + d, xm, yb + d, x1, yb, x1, ya]); c.fill();
          c.strokeStyle = 'rgba(200,210,255,.3)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(P[i + 2], yb); c.lineTo(xm, yb + d); c.lineTo(x1, yb); c.moveTo(xm, ya + d); c.lineTo(xm, yb + d); c.stroke(); } };
        facets(o.L, 0, true); facets(o.R, W, false);
        for (let i = 0; i + 3 < o.B.length; i += 2) { const xa = o.B[i], xb = o.B[i + 2], ym = H + bt * (0.45 + r() * 0.2), d = (r() - 0.5) * 18; c.fillStyle = r() < 0.5 ? al('#c9d2ff', 0.04 + r() * 0.14) : al('#000000', 0.1 + r() * 0.25); poly(c, [xa, H + bt + 4, xb, H + bt + 4, xb + d, ym, xa + d, ym]); c.fill(); }
        // Muschelbruch: konzentrische Glanzbögen
        for (let i = 0, n = Math.max(3, Math.round(H / 80)); i < n; i++) { const s = i % 2, cx = s ? W + wt + 7 : -wt - 6, cy = 34 + (i + r() * 0.5) * (H - 50) / n; for (let q = 0; q < 3; q++) { c.strokeStyle = al('#e4eaff', 0.62 - q * 0.16); c.lineWidth = 1.2 - q * 0.2; c.beginPath(); c.arc(cx, cy, 10 + q * 4.4, s ? PI * 0.78 : -PI * 0.22, s ? PI * 1.22 : PI * 0.22); c.stroke(); } }
        c.restore();
        chiselPath(c, G, o, top, true); c.strokeStyle = lin(c, -wt, 0, W + wt, 0, [0, 'rgba(200,210,255,.85)', 0.5, 'rgba(120,120,160,.3)', 1, 'rgba(160,160,210,.5)']); c.lineWidth = 1.4; c.lineJoin = 'round'; c.stroke();
        edge(c, G, 0.7, 0.7, top, 'rgba(255,170,90,.55)', 1.3, CR);
        streak(c, -wt + 3, 8, 2.6, H * 0.42, 0.55);
        this.lava(c, G, k, 0);
        // Zacken obenauf: helle Fläche links, dunkle rechts
        const spike = (x0, x1, ax, ay) => { poly(c, [x0, -19, ax, ay, x1, -19]); c.fillStyle = '#0e0a12'; c.fill(); poly(c, [x0, -19, ax, ay, x0 + (x1 - x0) * 0.45, -19]); c.fillStyle = lin(c, 0, ay, 0, -19, [0, '#9c96bc', 1, '#3e3852']); c.fill(); poly(c, [x0, -19, ax, ay, x1, -19]); c.strokeStyle = 'rgba(200,210,255,.6)'; c.lineWidth = 0.9; c.lineJoin = 'round'; c.stroke(); };
        spike(-wt - 2, -11, -wt - 4, -36); spike(-16, -3, -9, -47.5); spike(-7, 0, -2, -33);
        spike(W + 11, W + wt + 2, W + wt + 4, -36); spike(W + 3, W + 16, W + 9, -47.5); spike(W, W + 7, W + 2, -33);
      },
      anim(G, k) {
        const { W, H } = G, d = this, kk = Math.min(k, 1.5);
        const mk = (x, y, w, h) => strip(kk, x, y, w, h, c => { d.lava(c, G, kk, 1); d.pools(c, G, kk, 1); });
        const gl = [mk(-48, -30, 48, H + 30), mk(W, -30, 48, H + 30), mk(-48, H, W + 96, 62)];
        const N = 10, ex = new Float32Array(N), es = new Float32Array(N), ep = new Float32Array(N), r = rng(5);
        for (let i = 0; i < N; i++) { ex[i] = i % 2 ? W + 24 + r() * 20 : -44 + r() * 20; es[i] = 0.09 + r() * 0.09; ep[i] = r(); }
        return (c, t) => {
          c.globalCompositeOperation = 'lighter';
          c.globalAlpha = 0.2 + 0.34 * (0.5 + 0.5 * Math.sin(t * 1.7)) + 0.06 * Math.sin(t * 5.3); put(c, gl[0]); put(c, gl[1]);
          c.globalAlpha = 0.28 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.1 + 1)); put(c, gl[2]);
          c.fillStyle = '#ffb347';   // Funken steigen außen neben den Wänden auf
          for (let i = 0; i < N; i++) { const u = (t * es[i] + ep[i]) % 1, s = 1.2 + (i % 3) * 0.6; c.globalAlpha = (1 - u) * (u < 0.1 ? u * 10 : 1) * 0.9; c.fillRect(ex[i] + Math.sin(t * 1.4 + i * 2.1) * 6, H + 30 - u * H * 0.8, s, s); }
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
        };
      }
    },

    /* ===== Raumkapsel (Legendär): Hüllenplatten mit Nähten und Warnstreifen, Energiefeld-Schienen, Sonnensegel, Antenne, Triebwerke; Impulse, Positionslichter, Flammen ===== */
    weltall: {
      line: { idle: '#a8e4ff', idleA: 0.78 },
      back(c, G) {
        const { W, H } = G;
        ground(c, G, H + 53, '#4dd2ff', 0.45);
        room(c, G, { tint: [0, 'rgba(40,70,170,.05)', 0.6, 'rgba(40,60,170,.1)', 1, 'rgba(40,80,200,.24)'], side: 0.2, sideCol: '#02041e', light: '#9fe0ff', lightA: 0.07, floor: '#7fe0ff', floorA: 0.16 });
        // Energiefeld: Wabenmuster, nur nahe den Schienen sichtbar
        c.save(); inside(c, G); c.lineWidth = 0.9;
        const s = 11, hw = s * Math.sqrt(3);
        for (let row = 0, y = -16; y < H + s; y += s * 1.5, row++) for (let x = (row % 2) * hw / 2; x < W + hw; x += hw) {
          const d = Math.min(x, W - x, (H - y) * 1.3), a = 0.22 * (1 - d / 64); if (a <= 0.012) continue;
          c.strokeStyle = al('#7fe0ff', a); c.beginPath(); for (let q = 0; q < 6; q++) { const ang = PI / 6 + q * PI / 3; c.lineTo(x + Math.cos(ang) * s, y + Math.sin(ang) * s); } c.closePath(); c.stroke(); }
        c.restore();
      },
      front(c, G) {
        const { W, H, CR, k } = G, wt = 18, bt = 22, top = -22, OR = CR + 14, INK = '#141838', SEAM = '#3f4a80';
        // Triebwerke unter dem Boden (ruhige Flamme; das Flackern kommt aus der Animation)
        const nz = G.nz = W > 260 ? [W * 0.2, W * 0.5, W * 0.8] : [W * 0.25, W * 0.75];
        for (const x of nz) {
          c.save(); c.translate(x, H + bt + 15); c.scale(0.6, 1.5); c.fillStyle = rad(c, 0, 0, 14, [0, 'rgba(210,248,255,.95)', 0.3, 'rgba(90,200,255,.6)', 1, 'rgba(60,120,255,0)']); disc(c, 0, 0, 14); c.fill(); c.restore();
          poly(c, [x - 8, H + bt - 1, x + 8, H + bt - 1, x + 12, H + bt + 12, x - 12, H + bt + 12]); c.fillStyle = lin(c, x - 12, 0, x + 12, 0, [0, '#8a94c0', 0.25, '#e9eefc', 0.5, '#7a84b0', 1, '#2a3060']); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.1; c.stroke();
          c.strokeStyle = 'rgba(20,24,56,.6)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - 9.4, H + bt + 4); c.lineTo(x + 9.4, H + bt + 4); c.moveTo(x - 10.7, H + bt + 8); c.lineTo(x + 10.7, H + bt + 8); c.stroke();
          oval(c, x, H + bt + 12, 12, 2.7); c.fillStyle = '#c9f6ff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke();
        }
        // Sonnensegel an beiden Seiten
        const py = G.py = Math.min(H * 0.42, 230), ph = G.ph = Math.min(92, H * 0.4), nr = Math.max(3, Math.round(ph / 15)), ch = (ph - 4) / nr;
        for (const s of [0, 1]) { const x = s ? W + 26 : -47, ax = s ? W + wt - 1 : -27;
          c.fillStyle = lin(c, 0, py - 3, 0, py + 3, [0, '#ffffff', 1, '#6a76a8']); c.fillRect(ax, py - 2.6, 10, 5.2); c.strokeStyle = INK; c.lineWidth = 1; c.strokeRect(ax, py - 2.6, 10, 5.2);
          rrPath(c, x, py - ph / 2, 21, ph, 2); c.fillStyle = '#d3daf2'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke();
          for (let i = 0; i < nr; i++) for (let j = 0; j < 2; j++) { const cx = x + 2 + j * 8.8, cy = py - ph / 2 + 2.4 + i * ch; c.fillStyle = lin(c, cx, cy, cx + 8, cy + ch, [0, '#6aa6ff', 0.5, '#2a50d8', 1, '#16207a']); c.fillRect(cx, cy, 8.2, ch - 1.3); c.fillStyle = 'rgba(255,255,255,.32)'; poly(c, [cx, cy, cx + 5.4, cy, cx, cy + ch * 0.62]); c.fill(); }
          c.fillStyle = '#f4f8ff'; c.fillRect(x + 8.5, py - ph / 2 - 3.4, 4, 3.4); c.strokeRect(x + 8.5, py - ph / 2 - 3.4, 4, 3.4); }
        // Hülle: helle Platten außen, dunkle Feldschiene innen
        frame(c, G, wt, bt, top, OR,
          lin(c, -wt, 0, 0, 0, [0, '#ffffff', 0.1, '#eef2fd', 0.55, '#bcc6e6', 0.7, '#8590bf', 0.72, '#141838', 1, '#1c2250']),
          lin(c, W, 0, W + wt, 0, [0, '#1c2250', 0.28, '#141838', 0.3, '#7c88b8', 0.5, '#c9d2ee', 0.85, '#9aa5d0', 1, '#e2e8fa']),
          lin(c, 0, H, 0, H + bt, [0, '#1c2250', 0.23, '#141838', 0.25, '#aab4da', 0.4, '#e6ebfb', 0.75, '#a3aed6', 1, '#5c6898']));
        c.save(); body(c, G, wt, bt, top, OR); c.clip();
        for (const s of [0, 1]) { const x0 = s ? W + 5.4 : -wt, x1 = s ? W + wt : -5.4, pw = x1 - x0;
          for (let y = 30, i = s; y < H - 12; y += 66, i++) {   // Plattennähte mit Nieten; abwechselnd Warnstreifen, Farbmarken, Lüftungsschlitze
            c.fillStyle = SEAM; c.fillRect(x0, y, pw, 1.2); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x0, y + 1.2, pw, 0.9);
            c.fillStyle = '#5a6698'; for (const dx of [2.4, pw - 3.6]) { c.fillRect(x0 + dx, y - 4, 1.3, 1.3); c.fillRect(x0 + dx, y + 5, 1.3, 1.3); }
            if (y + 30 > H - 12) continue;
            if (i % 3 === 0) { c.save(); c.beginPath(); c.rect(x0 + 2.2, y + 11, pw - 4.4, 13); c.clip(); c.fillStyle = '#ffd23f'; c.fillRect(x0, y + 11, pw, 13); c.fillStyle = '#1c1c2a'; for (let q = -2; q < 5; q++) { poly(c, [x0 + q * 6, y + 24, x0 + q * 6 + 3, y + 24, x0 + q * 6 + 9, y + 11, x0 + q * 6 + 6, y + 11]); c.fill(); } c.restore(); c.strokeStyle = SEAM; c.lineWidth = 0.8; c.strokeRect(x0 + 2.2, y + 11, pw - 4.4, 13); }
            else if (i % 3 === 1) { c.fillStyle = '#2f6bff'; c.fillRect(x0 + 2.4, y + 13, pw - 4.8, 4.4); c.fillStyle = '#ff5a5a'; c.fillRect(x0 + 2.4, y + 20, pw - 4.8, 2); }
            else { c.fillStyle = '#2a3060'; for (let q = 0; q < 3; q++) c.fillRect(x0 + 2.8, y + 12 + q * 4.2, pw - 5.6, 1.7); }
          } }
        for (let i = 1, n = Math.max(2, Math.round(W / 90)); i < n; i++) { const x = W * i / n; if (Math.abs(x - W / 2) < 34) continue; c.fillStyle = SEAM; c.fillRect(x, H + 5.6, 1.2, bt); c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(x + 1.2, H + 5.6, 0.9, bt); }
        rrPath(c, W / 2 - 25, H + 8, 50, 11.5, 5.7); c.fillStyle = lin(c, 0, H + 8, 0, H + 19.5, [0, '#6a76a8', 1, '#39437a']); c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke();
        rrPath(c, W / 2 - 10, H + 10.6, 20, 6.2, 3.1); c.fillStyle = lin(c, 0, H + 10, 0, H + 17, [0, '#d2f8ff', 1, '#2fb6ff']); c.fill(); c.stroke();
        c.fillStyle = '#d3daf2'; for (const dx of [-19, -14.5, 14.5, 19]) c.fillRect(W / 2 + dx - 0.8, H + 13, 1.6, 1.6);
        c.restore();
        // Feldschienen: leuchtende Linie mit Emitter-Punkten
        glow(c, k, '#4dd2ff', 7, () => edge(c, G, 2.4, 2.6, top + 3, '#5fe6ff', 1.8, CR + 1)); edge(c, G, 2.4, 2.6, top + 3, 'rgba(255,255,255,.92)', 0.6, CR + 1);
        for (let y = 30; y < H - 12; y += 66) for (const x of [-2.4, W + 2.4]) { c.fillStyle = '#eaffff'; disc(c, x, y + 0.6, 1.8); c.fill(); }
        edge(c, G, wt, bt, top, INK, 1.3, OR);
        edge(c, G, wt - 1.3, bt - 1.3, top, lin(c, -wt, 0, W + wt, 0, [0, 'rgba(255,255,255,.98)', 0.4, 'rgba(255,255,255,.15)', 1, 'rgba(255,255,255,.5)']), 1, OR - 1);
        // Kragen oben, Antenne links, Parabolspiegel rechts
        for (const s of [0, 1]) { const x = s ? W : -wt - 3; rrPath(c, x, -29, wt + 3, 8.5, 2.5); c.fillStyle = lin(c, 0, -29, 0, -20.5, [0, '#ffffff', 0.4, '#c9d2ee', 1, '#5c6898']); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.1; c.stroke(); c.fillStyle = s ? '#3cff8a' : '#ff4d5e'; c.fillRect(x + (s ? wt - 5 : 3.5), -26.6, 4.5, 3); }
        c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 2.8; c.beginPath(); c.moveTo(-11, -29); c.lineTo(-11, -44); c.stroke(); c.strokeStyle = '#e6ebfb'; c.lineWidth = 1.3; c.stroke();
        c.strokeStyle = INK; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-15.5, -35); c.lineTo(-6.5, -35); c.moveTo(-14, -39.5); c.lineTo(-8, -39.5); c.stroke();
        c.fillStyle = '#ff4d5e'; disc(c, -11, -45, 2.2); c.fill(); c.strokeStyle = INK; c.lineWidth = 0.8; c.stroke();
        c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.moveTo(W + 10, -29); c.lineTo(W + 10, -32); c.stroke();
        c.save(); c.translate(W + 10, -35.5); c.rotate(-0.5); c.fillStyle = lin(c, -8, 0, 8, 0, [0, '#ffffff', 0.5, '#c9d2ee', 1, '#6a76a8']); c.beginPath(); c.ellipse(0, 0, 8.6, 4.4, 0, 0, PI); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -6); c.stroke(); c.fillStyle = '#3cff8a'; disc(c, 0, -6.6, 1.8); c.fill(); c.restore();
      },
      anim(G, k) {
        const { W, H } = G, bt = 22, py = G.py, ph = G.ph, nz = (G.nz || []).slice();
        const pulse = spot(k, 6.5, [0, 'rgba(255,255,255,.95)', 0.3, 'rgba(120,230,255,.6)', 1, 'rgba(77,210,255,0)']), red = spot(k, 9, [0, 'rgba(255,210,210,.95)', 0.3, 'rgba(255,60,80,.55)', 1, 'rgba(255,60,80,0)']),
          grn = spot(k, 9, [0, 'rgba(215,255,228,.95)', 0.3, 'rgba(60,255,138,.5)', 1, 'rgba(60,255,138,0)']), wht = spot(k, 12, [0, 'rgba(255,255,255,1)', 0.25, 'rgba(200,230,255,.5)', 1, 'rgba(200,230,255,0)']);
        const plume = strip(k, -9, -2, 18, 36, c => { c.fillStyle = lin(c, 0, 0, 0, 32, [0, 'rgba(225,250,255,.95)', 0.3, 'rgba(110,210,255,.6)', 1, 'rgba(60,120,255,0)']); c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(-8.5, 15, 0, 32); c.quadraticCurveTo(8.5, 15, 7, 0); c.closePath(); c.fill(); });
        const sh = bandSprite(k, 17, 34, '#ffffff', true);
        const L1 = H + 22, L2 = W, LT = L1 * 2 + L2;
        return (c, t) => {
          c.globalCompositeOperation = 'lighter';
          // Energieimpulse laufen die Feldschienen entlang: links abwärts, über den Boden, rechts aufwärts
          c.globalAlpha = 0.85;
          for (let i = 0; i < 3; i++) { const s = (t * 170 + i * LT / 3) % LT; if (s < L1) putAt(c, pulse, -3.4, -19 + s, 1); else if (s < L1 + L2) putAt(c, pulse, s - L1, H + 3.6, 1); else putAt(c, pulse, W + 3.4, H + 3 - (s - L1 - L2), 1); }
          // Triebwerksflammen flackern
          c.globalAlpha = 0.62; for (let i = 0; i < nz.length; i++) c.drawImage(plume.cv, nz[i] - 9, H + bt + 9, 18, 36 * (1 + 0.22 * Math.sin(t * 23 + i * 2.1) + 0.1 * Math.sin(t * 37 + i)));
          // Positionslichter: Rot und Grün atmen, weißer Doppelblitz an den Sonnensegeln
          const b = Math.max(0, Math.sin(t * 2.4)); c.globalAlpha = b * b; putAt(c, red, -11, -45, 1); putAt(c, grn, W + 6.8, -41.3, 1);
          const q = t % 2.6; if (q < 0.09 || (q > 0.24 && q < 0.33)) { c.globalAlpha = 1; putAt(c, wht, -36.5, py - ph / 2 - 2, 1); putAt(c, wht, W + 36.5, py - ph / 2 - 2, 1); }
          // Glanzlauf über die Sonnensegel
          const v = (t * 0.26) % 2.2; if (v < 1) { c.globalAlpha = 0.6; bandV(c, sh, -45, py - ph / 2 + 2, py + ph / 2 - 2, v); bandV(c, sh, W + 28, py - ph / 2 + 2, py + ph / 2 - 2, 1 - v); }
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
        };
      }
    },

    /* ===== Goldfassung (Legendär): gegossenes Gold mit Profil, Perlstab, Gravur und gefassten Edelsteinen, Kugelknäufe, Voluten, Sockel aus weißem und schwarzem Marmor ===== */
    gold: {
      line: { idle: '#ffe9a0', idleA: 0.82 }, gloss: 0.1,
      back(c, G) {
        ground(c, G, G.H + 53, '#ffd23f', 0.42);
        room(c, G, { tint: [0, 'rgba(255,238,196,.03)', 0.6, 'rgba(255,214,140,.07)', 1, 'rgba(255,196,96,.2)'], side: 0.2, sideCol: '#2e1400', light: '#fff3c8', lightA: 0.11, floor: '#ffe9a0', floorA: 0.22 });
      },
      front(c, G) {
        const { W, H, CR } = G, wt = 18, bt = 19, top = -22, OR = CR + 8, r = rng(83), GOLD = ['#fff8d0', '#f2be3a', '#7a4c00'], DK = '#5a3700', gems = G.gems = [], cols = ['#e0245a', '#1fb86a', '#2a6cff'];
        const veins = (x, y, w, h, col, n) => { c.strokeStyle = col; c.lineWidth = 0.9; c.lineJoin = 'round'; for (let i = 0; i < n; i++) { let px = x + r() * w, py = y - 2; c.beginPath(); c.moveTo(px, py); while (py < y + h + 2) { px += (r() - 0.35) * 16; py += 2 + r() * 5; c.lineTo(px, py); if (r() < 0.25) { c.lineTo(px + 6 + r() * 8, py + (r() - 0.5) * 3); c.moveTo(px, py); } } c.stroke(); } };
        // Marmorsockel: schwarzer Fuß mit Goldleiste, weiße Platte mit grauen und goldenen Adern
        const foot = () => rrPath(c, -33, H + 35, W + 66, 15, 2.5), slab = () => rrPath(c, -41, H + bt - 1, W + 82, 18, 3.5);
        foot(); c.fillStyle = lin(c, 0, H + 35, 0, H + 50, [0, '#4a4450', 0.2, '#221c28', 1, '#0c080f']); c.fill();
        c.save(); foot(); c.clip(); veins(-33, H + 35, W + 66, 15, 'rgba(255,255,255,.32)', Math.max(3, Math.round(W / 80))); c.fillStyle = lin(c, 0, H + 45.5, 0, H + 47.5, [0, '#ffe98a', 1, '#b47a08']); c.fillRect(-33, H + 45.5, W + 66, 2); c.restore();
        foot(); c.strokeStyle = '#08050a'; c.lineWidth = 1.1; c.stroke();
        slab(); c.fillStyle = lin(c, 0, H + bt - 1, 0, H + bt + 17, [0, '#ffffff', 0.5, '#f1ebe0', 1, '#c9bfb0']); c.fill();
        c.save(); slab(); c.clip(); veins(-41, H + bt - 1, W + 82, 18, 'rgba(120,112,128,.5)', Math.max(4, Math.round(W / 60))); veins(-41, H + bt - 1, W + 82, 18, 'rgba(217,162,26,.65)', Math.max(2, Math.round(W / 130)));
        c.fillStyle = 'rgba(255,255,255,.95)'; c.fillRect(-41, H + bt - 0.4, W + 82, 1.6); c.fillStyle = 'rgba(90,70,50,.28)'; c.fillRect(-41, H + bt + 13.5, W + 82, 3.5); c.restore();
        slab(); c.strokeStyle = '#8a7e70'; c.lineWidth = 1.1; c.stroke();
        // Filigran außen (hinter der Fassung ansetzend)
        for (const s of [0, 1]) { const ox = s ? W + wt + 2 : -wt - 2, q = s ? 1 : -1, a0 = s ? PI : 0;
          scroll(c, ox + q * 11, 14, 11, a0, s ? 1 : -1, GOLD, 2.6); scroll(c, ox + q * 8.5, 36.5, 8.5, a0, s ? -1 : 1, GOLD, 2.3); gem(c, ox + q * 3.4, 25.6, 2.5, '#e0245a', GOLD);
          if (H > 260) { scroll(c, ox + q * 8.5, H - 46.5, 8.5, a0, s ? 1 : -1, GOLD, 2.3); scroll(c, ox + q * 11, H - 24, 11, a0, s ? -1 : 1, GOLD, 2.6); gem(c, ox + q * 3.4, H - 35.6, 2.5, '#2a6cff', GOLD); } }
        // Goldkörper mit doppeltem Profil
        frame(c, G, wt, bt, top, OR,
          lin(c, -wt, 0, 0, 0, [0, '#fff8d0', 0.1, '#ffdf6a', 0.3, '#f2be3a', 0.46, '#a86f04', 0.52, '#ffe98a', 0.74, '#e6ac22', 0.9, '#8a5a00', 1, '#fff2b0']),
          lin(c, W, 0, W + wt, 0, [0, '#8a5a00', 0.1, '#ffe98a', 0.3, '#e6ac22', 0.5, '#9a6400', 0.56, '#ffdf6a', 0.78, '#d9a01a', 0.92, '#7a4c00', 1, '#e6b84a']),
          lin(c, 0, H, 0, H + bt, [0, '#8a5a00', 0.1, '#fff2b0', 0.3, '#f2be3a', 0.5, '#a86f04', 0.56, '#ffe27a', 0.8, '#c98f10', 1, '#6a4000']));
        edge(c, G, wt, bt, top, DK, 1.2, OR); edge(c, G, 0.8, 0.8, top, '#fff8d0', 1.3, CR); edge(c, G, 3.3, 3.3, top, 'rgba(90,55,0,.8)', 0.8, CR + 2);
        // Edelsteine in Fassungen, dazwischen gravierte Rauten
        const ng = Math.max(2, Math.round(H / 105)), gy = [];
        for (let i = 0; i < ng; i++) gy.push(26 + (H - 72) * i / Math.max(1, ng - 1));
        for (let y = 10; y < H - 16; y += 12.5) { if (gy.some(v => Math.abs(v - y) < 12)) continue; for (const x of [-9.4, W + 9.4]) { poly(c, [x, y - 4.4, x + 2.7, y, x, y + 4.4, x - 2.7, y]); c.fillStyle = 'rgba(110,64,0,.6)'; c.fill(); c.strokeStyle = 'rgba(255,248,208,.85)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x + 2.7, y + 0.4); c.lineTo(x, y + 4.8); c.lineTo(x - 2.7, y + 0.4); c.stroke(); } }
        gy.forEach((y, i) => { for (const s of [0, 1]) { const x = s ? W + 9.4 : -9.4; gem(c, x, y, 4.5, cols[(i + s) % 3], GOLD); gems.push(x, y); } });
        const nb = Math.max(1, Math.round(W / 120));
        for (let i = 0; i < nb; i++) { const x = W * (i + 0.5) / nb; if (Math.abs(x - W / 2) < 24) continue; gem(c, x, H + 9.8, 4.5, cols[(i + 1) % 3], GOLD); gems.push(x, H + 9.8); }
        for (let x = 26; x < W - 20; x += 12.5) { if (Math.abs(x - W / 2) < 30 || gems.some((v, j) => j % 2 === 0 && gems[j + 1] > H && Math.abs(v - x) < 11)) continue; poly(c, [x - 4.4, H + 9.8, x, H + 7.1, x + 4.4, H + 9.8, x, H + 12.5]); c.fillStyle = 'rgba(110,64,0,.6)'; c.fill(); }
        scroll(c, W / 2 - 19, H + 9.8, 6, 0, -1, GOLD, 1.8, 1.2); scroll(c, W / 2 + 19, H + 9.8, 6, PI, 1, GOLD, 1.8, 1.2);
        c.save(); c.translate(W / 2, H + 9.8); c.scale(1.55, 1); gem(c, 0, 0, 5.2, '#e0245a', GOLD); c.restore(); gems.push(W / 2, H + 9.8);
        for (const x of [-9.4, W + 9.4]) { gem(c, x, H + 9.6, 5.6, '#c9ecff', GOLD); gems.push(x, H + 9.6); }
        // Perlstab entlang der Außenkante
        for (let y = top + 3; y < H + bt - OR + 1; y += 5.2) { rivet(c, -wt, y, 2.2, GOLD[0], GOLD[1], GOLD[2]); rivet(c, W + wt, y, 2.2, GOLD[0], GOLD[1], GOLD[2]); }
        for (let q = 1; q < 6; q++) { const a = PI / 2 + q / 6 * PI / 2, dx = Math.cos(a) * OR, dy = Math.sin(a) * OR; rivet(c, -wt + OR + dx, H + bt - OR + dy, 2.2, GOLD[0], GOLD[1], GOLD[2]); rivet(c, W + wt - OR - dx, H + bt - OR + dy, 2.2, GOLD[0], GOLD[1], GOLD[2]); }
        for (let x = -wt + OR; x < W + wt - OR + 2; x += 5.2) rivet(c, x, H + bt, 2.2, GOLD[0], GOLD[1], GOLD[2]);
        // Kragen und Kugelknäufe
        for (const s of [0, 1]) { const x = s ? W : -wt - 3, mx = s ? W + 10.5 : -10.5;
          rrPath(c, x, -29, wt + 3, 8.5, 2.5); c.fillStyle = lin(c, 0, -29, 0, -20.5, cyl(GOLD[0], GOLD[1], GOLD[2])); c.fill(); c.strokeStyle = DK; c.lineWidth = 1.1; c.stroke();
          poly(c, [mx - 5.4, -29, mx - 2.6, -34.5, mx + 2.6, -34.5, mx + 5.4, -29]); c.fillStyle = lin(c, mx - 5, 0, mx + 5, 0, cyl(GOLD[0], GOLD[1], GOLD[2])); c.fill(); c.stroke();
          poly(c, [mx - 1.7, -45, mx, -48.6, mx + 1.7, -45]); c.fillStyle = '#ffdf6a'; c.fill(); c.stroke();
          c.fillStyle = rad(c, mx - 2.4, -42, 10, [0, '#fff8d0', 0.4, '#f2be3a', 1, '#7a4c00']); disc(c, mx, -39.8, 6); c.fill(); c.stroke();
          c.fillStyle = 'rgba(255,255,255,.95)'; oval(c, mx - 2.3, -42.3, 1.9, 1.1, -0.6); c.fill(); }
      },
      anim(G, k) {
        const { W, H } = G, wt = 18, bt = 19, gems = (G.gems || []).slice();
        const bv = bandSprite(k, wt + 2.2, 110, '#fffbe0', true), bh = bandSprite(k, 130, bt + 2.2, '#fffbe0', false);
        const st = strip(k, -8, -8, 16, 16, c => { c.fillStyle = rad(c, 0, 0, 8, [0, 'rgba(255,255,255,.7)', 1, 'rgba(255,240,180,0)']); disc(c, 0, 0, 8); c.fill(); star4(c, 0, 0, 7.6, '#ffffff'); });
        return (c, t) => {
          c.globalCompositeOperation = 'lighter';
          // Glanzlauf: erst beide Wände hinab, dann über den Boden
          const u = (t * 0.3) % 2.4;
          if (u < 1) { const e = u * u * (3 - 2 * u); c.globalAlpha = 0.62; bandV(c, bv, -wt - 2.2, -29, H + bt - 6, e); bandV(c, bv, W, -29, H + bt - 6, e); }
          else if (u < 1.7) { c.globalAlpha = 0.62; bandH(c, bh, H, -wt + 4, W + wt - 4, (u - 1) / 0.7); }
          // Edelsteine funkeln reihum
          for (let i = 0; i < gems.length; i += 2) { const a = Math.max(0, Math.sin(t * 1.9 + i * 2.3)), a4 = a * a * a * a; if (a4 > 0.02) { c.globalAlpha = a4; putAt(c, st, gems[i] - 1.5, gems[i + 1] - 1.6, 0.5 + 0.7 * a4); } }
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
        };
      }
    },

    /* ===== Prisma-Glas (Mythisch): geschliffener Kristall mit Perlmutt-Schimmer und Farbsäumen, Kristallgruppen, ein Lichtstrahl bricht sich zum Spektrum; Regenbogenkanten wandern ===== */
    mythos: {
      line: { idle: '#ffffff', idleA: 0.85, idleW: 2 }, gloss: 0.1,
      back(c, G) {
        const { W, H } = G, by = Math.min(H * 0.3, 150), L = Math.hypot(W, H);
        ground(c, G, H + 53, '#c9a6ff', 0.5);
        room(c, G, { tint: [0, 'rgba(255,255,255,.03)', 0.6, 'rgba(206,196,255,.07)', 1, 'rgba(190,220,255,.2)'], side: 0.22, sideCol: '#1c0f5a', light: '#ffffff', lightA: 0.11, floor: '#ffffff', floorA: 0.16 });
        const cols = ['#ff4d6d', '#ffa64d', '#ffe66d', '#6bff95', '#4dd2ff', '#6b8bff', '#b46bff'], a0 = 0.1, a1 = 0.62;
        // Regenbogen-Schein außen an den Wänden, läuft nach außen weich aus
        c.fillStyle = lin(c, 0, -30, 0, H + 30, cols.concat(cols[0]).reduce((a, v, i) => a.concat(i / 7, v), []));
        for (let j = 0; j < 14; j++) { c.globalAlpha = 0.3 * Math.pow(1 - j / 14, 1.6); c.fillRect(-20 - (j + 1) * 2, -30, 2, H + 60); c.fillRect(W + 20 + j * 2, -30, 2, H + 60); }
        c.globalAlpha = 1;
        // Lichtbrechung: der Strahl, der links in die Kristallwand fällt, fächert sich im Innenraum zum Spektrum auf (hinter den Früchten)
        c.save(); inside(c, G);
        for (let i = 0; i < 7; i++) { const b0 = a0 + (a1 - a0) * i / 7, b1 = a0 + (a1 - a0) * (i + 1.25) / 7, bm = (b0 + b1) / 2;
          c.fillStyle = lin(c, 0, by, Math.cos(bm) * L * 0.8, by + Math.sin(bm) * L * 0.8, [0, al(cols[i], 0.2), 0.5, al(cols[i], 0.08), 1, al(cols[i], 0)]);
          poly(c, [0, by, Math.cos(b0) * L, by + Math.sin(b0) * L, Math.cos(b1) * L, by + Math.sin(b1) * L]); c.fill(); }
        c.restore();
      },
      front(c, G) {
        const { W, H, CR, k } = G, wt = 20, bt = 20, top = -20, r = rng(97), by = Math.min(H * 0.3, 150), tips = G.tips = [];
        const P = ['#ffc2e4', '#bfe9ff', '#d6c8ff', '#c2ffde', '#ffeeb0'], PS = ['#ff8fcf', '#7fdcff', '#a58fff', '#8fffc8', '#ffe27a'], RB = ['#ff4d6d', '#ffa64d', '#ffe66d', '#6bff95', '#4dd2ff', '#6b8bff', '#b46bff'];
        const cry = (x, y, len, w, ang, tint) => { crystal(c, x, y, len, w, ang, tint); tips.push(x + Math.sin(ang) * len, y - Math.cos(ang) * len); };
        // Kristallbett unter dem Boden, große Gruppen neben den unteren Ecken
        for (let i = 0, n = Math.max(5, Math.round(W / 24)); i < n; i++) crystal(c, -8 + (W + 16) * (i + r() * 0.8) / n, H + 56, 20 + r() * 13, 9 + r() * 5, (r() - 0.5) * 0.9, P[i % 5]);
        for (const s of [0, 1]) { const q = s ? 1 : -1, x = s ? W + wt : -wt;
          cry(x + q * 15, H + 55, 40, 11, q * 0.42, P[4 - s]); cry(x + q * 10, H + 54, 72, 15, q * 0.17, P[s]); cry(x + q * 3, H + 56, 50, 13, q * 0.02, P[2 + s]); crystal(c, x + q * 21, H + 57, 22, 9, q * 0.75, P[3]); }
        if (H > 200) { const ya = H * 0.6, yb = H * 0.44;   // Kristallgruppen wachsen aus den Wänden
          cry(-wt + 3, ya + 5, 18, 7, -1.5, P[3]); cry(-wt + 2, ya, 27, 9.5, -1.02, P[1]); cry(-wt + 3, ya - 5, 17, 7, -0.55, P[0]);
          cry(W + wt - 3, yb + 5, 18, 7, 1.5, P[2]); cry(W + wt - 2, yb, 27, 9.5, 1.02, P[4]); cry(W + wt - 3, yb - 5, 17, 7, 0.55, P[1]); }
        // Kristallkörper: Perlmutt-Verlauf, gefaste Außenecken
        const outer = () => { c.moveTo(-wt, top); c.lineTo(-wt, H + bt - 12); c.lineTo(-wt + 12, H + bt); c.lineTo(W + wt - 12, H + bt); c.lineTo(W + wt, H + bt - 12); c.lineTo(W + wt, top); };
        const shape = () => { c.beginPath(); outer(); c.lineTo(W, top); c.lineTo(W, H - CR); c.arcTo(W, H, W - CR, H, CR); c.lineTo(CR, H); c.arcTo(0, H, 0, H - CR, CR); c.lineTo(0, top); c.closePath(); };
        shape(); c.fillStyle = lin(c, 0, top, 0, H + bt, [0, 'rgba(246,250,255,.9)', 0.2, 'rgba(255,190,228,.74)', 0.42, 'rgba(190,255,232,.68)', 0.64, 'rgba(190,226,255,.7)', 0.84, 'rgba(214,196,255,.76)', 1, 'rgba(240,248,255,.88)']); c.fill();
        c.save(); shape(); c.clip();
        // Schliff: drei Längsflächen je Wand und am Boden
        c.fillStyle = 'rgba(255,255,255,.46)'; c.fillRect(-wt, top, wt * 0.36, H + bt - top); c.fillStyle = 'rgba(110,96,220,.2)'; c.fillRect(-wt * 0.3, top, wt * 0.3, H - top + 6);
        c.fillStyle = 'rgba(255,255,255,.32)'; c.fillRect(W, top, wt * 0.3, H - top + 6); c.fillStyle = 'rgba(110,96,220,.28)'; c.fillRect(W + wt * 0.64, top, wt * 0.36, H + bt - top);
        c.fillStyle = 'rgba(255,255,255,.36)'; c.fillRect(0, H, W, bt * 0.3); c.fillStyle = 'rgba(110,96,220,.26)'; c.fillRect(-wt, H + bt * 0.66, W + wt * 2, bt * 0.36);
        // Querschliffe: schräge Flächen
        for (let y = 14 + r() * 16; y < H - 10; y += 34 + r() * 26) for (const s of [0, 1]) { const x0 = s ? W : -wt, d = (r() < 0.5 ? 1 : -1) * (8 + r() * 8), yy = y + (s ? 17 : 0);
          c.fillStyle = r() < 0.35 ? al('#ffffff', 0.2 + r() * 0.3) : al(PS[(r() * 5) | 0], 0.3 + r() * 0.3); poly(c, [x0, yy, x0 + wt, yy + d, x0 + wt, yy + d + 14 + r() * 16, x0, yy + 10 + r() * 14]); c.fill();
          c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x0, yy); c.lineTo(x0 + wt, yy + d); c.stroke(); }
        for (let x = 30 + r() * 30; x < W - 20; x += 60 + r() * 40) { const d = (r() < 0.5 ? 1 : -1) * (8 + r() * 8); c.fillStyle = r() < 0.35 ? al('#ffffff', 0.2 + r() * 0.3) : al(PS[(r() * 5) | 0], 0.3 + r() * 0.3); poly(c, [x, H, x + d, H + bt, x + d + 16 + r() * 18, H + bt, x + 12 + r() * 14, H]); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, H); c.lineTo(x + d, H + bt); c.stroke(); }
        c.strokeStyle = 'rgba(255,255,255,.72)'; c.lineWidth = 0.8; c.beginPath(); for (const x of [-wt * 0.64, -wt * 0.3, W + wt * 0.3, W + wt * 0.64]) { c.moveTo(x, top); c.lineTo(x, H + 5); } c.moveTo(0, H + bt * 0.3); c.lineTo(W, H + bt * 0.3); c.moveTo(-6, H + bt * 0.66); c.lineTo(W + 6, H + bt * 0.66); c.stroke();
        // Regenbogen-Ader in der Wandmitte: im Kristall gebrochenes Licht
        const rbg = lin(c, 0, top, 0, H + bt, RB.reduce((a, v, i) => a.concat(i / 6, v), []));
        c.globalAlpha = 0.6; edge(c, G, wt * 0.47, bt * 0.5, top, rbg, 2.2, CR + 4);
        c.globalAlpha = 0.5; c.beginPath(); outer(); c.strokeStyle = rbg; c.lineWidth = 7; c.lineJoin = 'round'; c.stroke(); c.globalAlpha = 1;   // farbiger Saum innen an der Außenkante
        c.restore();
        // Kanten mit Farbsaum (rot und cyan versetzt), darüber Weiß
        for (const [dx, col, lw] of [[0, 'rgba(70,48,170,.6)', 3.6], [-1, 'rgba(255,70,150,.85)', 1.4], [1, 'rgba(60,220,255,.85)', 1.4], [0, 'rgba(255,255,255,.98)', 1.1]]) { c.save(); c.translate(dx, 0); c.beginPath(); outer(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); c.restore(); }
        edge(c, G, 1.6, 1.6, top, 'rgba(70,48,170,.4)', 2.2, CR + 1); edge(c, G, 0.7, 0.7, top, 'rgba(255,255,255,.92)', 1.2, CR);
        streak(c, -wt + 2.6, 6, 2.6, H * 0.5, 0.9);
        // Kristallspitzen auf den Wänden
        for (const s of [0, 1]) { const mx = s ? W + wt / 2 : -wt / 2, q = s ? 1 : -1; cry(mx + q * 9, top + 7, 20, 8, q * 0.7, P[1 + s]); cry(mx, top + 1, 28, wt, 0, P[s ? 2 : 0]); }
        // einfallender Lichtstrahl von links oben, Brechungspunkt
        glow(c, k, '#ffffff', 5, () => { c.fillStyle = lin(c, -48, 0, -wt, 0, [0, 'rgba(255,255,255,0)', 0.3, 'rgba(255,255,255,.78)', 1, 'rgba(255,255,255,.98)']); poly(c, [-48, by - 27, -wt, by - 2.2, -wt, by + 2.2, -48, by - 22.5]); c.fill(); });
        c.lineCap = 'butt'; RB.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-wt + 1, by); c.lineTo(0, by + 1.5 + i * 1.5); c.stroke(); });
        star4(c, -wt + 1, by, 7.5, 'rgba(255,255,255,.98)');
        for (let i = 0; i < tips.length; i += 4) star4(c, tips[i], tips[i + 1], 3.6, 'rgba(255,255,255,.9)');
      },
      anim(G, k) {
        const { W, H, CR } = G, wt = 20, bt = 20, top = -20, P = 250, tips = (G.tips || []).slice(), by = Math.min(H * 0.3, 150);
        const RB = ['#ff4d6d', '#ffa64d', '#ffe66d', '#6bff95', '#4dd2ff', '#6b8bff', '#b46bff'];
        const rain = (g, n) => { for (let i = 0; i <= n * 7; i++) g.addColorStop(i / (n * 7), RB[i % 7]); return g; };
        // Regenbogen-Linien als lange Sprites (mehrere Farbperioden); pro Bild wird nur der sichtbare Ausschnitt verschoben
        const VH = H + bt - 12 - top, nv = Math.ceil(VH / P) + 1, HW = W + wt * 2 - 24, nh = Math.ceil(HW / P) + 1;
        const sv = strip(k, -3, 0, 6, nv * P, c => { c.fillStyle = rain(c.createLinearGradient(0, 0, 0, nv * P), nv); c.globalAlpha = 0.3; c.fillRect(-3, 0, 6, nv * P); c.globalAlpha = 1; c.fillRect(-1.1, 0, 2.2, nv * P); });
        const sh = strip(k, 0, -3, nh * P, 6, c => { c.fillStyle = rain(c.createLinearGradient(0, 0, nh * P, 0), nh); c.globalAlpha = 0.3; c.fillRect(0, -3, nh * P, 6); c.globalAlpha = 1; c.fillRect(0, -1.1, nh * P, 2.2); });
        const qv = sv.cv.height / sv.h, qh = sh.cv.width / sh.w, VI = H - CR - top, HI = W - CR * 2, hw = sv.cv.width, hh = sh.cv.height;
        const st = strip(k, -9, -9, 18, 18, c => { c.fillStyle = rad(c, 0, 0, 9, [0, 'rgba(255,255,255,.75)', 0.5, 'rgba(210,190,255,.25)', 1, 'rgba(190,220,255,0)']); disc(c, 0, 0, 9); c.fill(); star4(c, 0, 0, 8.6, '#ffffff'); });
        const bv = bandSprite(k, wt, 120, '#ffffff', true);
        const fan = spot(k, 13, [0, 'rgba(255,255,255,.95)', 0.3, 'rgba(220,200,255,.45)', 1, 'rgba(200,220,255,0)']);
        return (c, t) => {
          c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.85;
          // Farben wandern im Kreis: linke Wand abwärts, Boden nach rechts, rechte Wand aufwärts (innen an der Scheibe nur die äußere Hälfte)
          const o = (t * 44) % P, a = (P - o) * qv, b = o * qv, e = (P - o) * qh;
          c.drawImage(sv.cv, 0, a, hw, VH * qv, -wt - 3, top, 6, VH); c.drawImage(sv.cv, 0, a, hw * 0.75, VI * qv, -4.5, top, 4.5, VI);
          c.drawImage(sv.cv, 0, b, hw, VH * qv, W + wt - 3, top, 6, VH); c.drawImage(sv.cv, hw * 0.25, b, hw * 0.75, VI * qv, W, top, 4.5, VI);
          c.drawImage(sh.cv, e, 0, HW * qh, hh, -wt + 12, H + bt - 3, HW, 6); c.drawImage(sh.cv, e, hh * 0.25, HI * qh, hh * 0.75, CR, H, HI, 4.5);
          // Lichtlauf durch den Kristall und Funkeln an den Spitzen
          const u = (t * 0.22) % 1.8; if (u < 1) { c.globalAlpha = 0.5; bandV(c, bv, -wt, top, H + bt - 12, u); bandV(c, bv, W, top, H + bt - 12, 1 - u); }
          c.globalAlpha = 0.45 + 0.4 * Math.sin(t * 2.6); putAt(c, fan, -wt + 1, by, 1);
          for (let i = 0; i < tips.length; i += 2) { const s = Math.max(0, Math.sin(t * 1.5 + i * 1.9)), s4 = s * s * s * s; if (s4 > 0.02) { c.globalAlpha = s4; putAt(c, st, tips[i], tips[i + 1], 0.45 + 0.7 * s4); } }
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
        };
      }
    }
  };

  /* ---------- Aufbau, Vorschau ---------- */
  function paintBack(d, c, G) { d.back(c, G); }
  function paintFront(d, c, G) { c.save(); outside(c, G); d.front(c, G); c.restore(); if (d.gloss) gloss(c, G, d.gloss); }
  const line = it => Object.assign({}, X.GLASS_LINE_DEFAULT, D[it.theme].line || {});
  const THUMBS = {}, BOX = { x: -48, y: -48, r: 48, b: 62 };   // Rand des Glas-Canvas um W × H (wie buildGlass)
  function layer(G, k, draw) { return strip(k, BOX.x, BOX.y, G.W + BOX.r - BOX.x, G.H + BOX.b - BOX.y, draw); }
  return {
    build(it, B, F, G) { const d = D[it.theme]; paintBack(d, B, G); paintFront(d, F, G); },
    apply(it) {
      const d = D[it.theme];
      CosFx.glass = null; CosFx.glassLine = line(it);
      CosFx.glassMod = { build: (B, F, G) => { paintBack(d, B, G); paintFront(d, F, G); CosFx.glassAnim = d.anim && !reduced() ? d.anim(G, Math.min(G.k, 2)) : null; } };
      X.reglass();
    },
    off() { CosFx.glassMod = CosFx.glassAnim = CosFx.glassLine = null; X.reglass(); },
    /* Vorschaubild: das Gefäß als kleines, gedrungenes Objekt (eigene kleine Geometrie, damit Wandstärke und Dekor bei 96 px lesbar bleiben),
       Innenraum dunkel wie die Spielbühne, weicher dunkler Saum gegen den hellen Kartengrund */
    thumb(it) {
      const dd = Math.min(2, window.devicePixelRatio || 1), S = Math.round((X.THUMB || 96) * dd), cv = document.createElement('canvas'); cv.className = 'cthumb'; cv.width = cv.height = S;
      const c = cv.getContext('2d'), key = it.theme + '@' + S;
      if (THUMBS[key]) { c.drawImage(THUMBS[key], 0, 0); return cv; }   // einmal gerendert, danach nur noch kopiert (Listen bauen sich oft neu auf)
      const d = D[it.theme], G = { W: 150, H: 136, CR: X.CR, WARN_Y: 40, k: S / 246, still: true };
      const L = layer(G, G.k, c => {
        c.save(); inside(c, G); c.fillStyle = lin(c, 0, -22, 0, G.H, [0, 'rgba(52,30,130,.55)', 1, 'rgba(30,14,92,.9)']); c.fillRect(0, -22, G.W, G.H + 22); c.restore();
        paintBack(d, c, G);
        for (const [t, x, y, R] of [[5, 50, G.H - 33, 31], [3, 103, G.H - 63, 24], [1, 107, G.H - 19, 17]]) { c.save(); c.translate(x, y); X.paintFruit(c, t, R); X.drawFace(c, R, 0, t); c.restore(); }   // drei Früchte wie im Standard-Bild
        paintFront(d, c, G);
      });
      c.shadowColor = 'rgba(24,10,70,.62)'; c.shadowBlur = 4 * dd; c.shadowOffsetY = 1.5 * dd; c.drawImage(L.cv, 0, 0, S, S);
      const keep = THUMBS[key] = makeCanvas(S, S); keep.getContext('2d').drawImage(cv, 0, 0);
      return cv;
    },
    /* Vorschau: Mini-Glas mit Früchten und Überragungslinie (ruhig → Warnung → letzter Zug), heller/dunkler Hintergrund umschaltbar */
    /* Gefäß für eine gemeinsame Vorschau (Pack testen, Hintergrund-Vorschau mit dem Glas des Packs): Ebenen hinter und vor den Früchten,
       gezeichnet in Weltkoordinaten (Spielfläche 0…W × 0…H) mit der schon gesetzten Transformation */
    compose(it, H, k) {
      const d = D[it.theme], G = { W: X.W, H, CR: X.CR, WARN_Y: 72, k };
      const bk = layer(G, k, c2 => paintBack(d, c2, G)), ft = layer(G, k, c2 => paintFront(d, c2, G));
      return { back: c => put(c, bk), front: c => put(c, ft) };
    },
    stage(box, it) {
      const wrap = document.createElement('div'); wrap.className = 'glStage';
      const cv = document.createElement('canvas'), tg = document.createElement('button'); tg.className = 'cosSubChip glToggle'; tg.textContent = 'Heller Hintergrund';
      wrap.append(cv, tg); box.appendChild(wrap);
      let light = false; tg.addEventListener('click', e => { e.stopPropagation(); light = !light; tg.textContent = light ? 'Dunkler Hintergrund' : 'Heller Hintergrund'; });
      const d = D[it.theme], L = line(it), H = 340;
      requestAnimationFrame(() => {
        const dd = Math.min(2, window.devicePixelRatio || 1), w = wrap.clientWidth || 300, h = X.isPc ? 340 : 270;
        cv.width = Math.round(w * dd); cv.height = Math.round(h * dd); cv.style.width = w + 'px'; cv.style.height = h + 'px';
        const k = Math.min((w * dd) / (X.W + 110), (h * dd) / (H + 116)), G = { W: X.W, H, CR: X.CR, WARN_Y: 72, k };
        const bk = layer(G, k, c2 => paintBack(d, c2, G)), ft = layer(G, k, c2 => paintFront(d, c2, G)), anim = d.anim ? d.anim(G, Math.min(k, 2)) : null, c = cv.getContext('2d'), t0 = performance.now();
        const fr = [[9, 300, H - 58], [7, 110, H - 46], [5, 215, H - 34], [3, 40, H - 26], [6, 350, H - 120], [4, 160, H - 110], [8, 250, H - 160], [2, 75, H - 90]];
        const loop = now => {
          if (!cv.isConnected) return; requestAnimationFrame(loop);
          const t = Math.max(0, now - t0) / 1000, ox = (cv.width - X.W * k) / 2, oy = 51 * k;
          c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = light ? '#f3efff' : '#24125e'; c.fillRect(0, 0, cv.width, cv.height);
          if (light) { c.fillStyle = 'rgba(200,190,255,.5)'; for (let i = 0; i < 6; i++) c.fillRect(i * cv.width / 6, 0, cv.width / 12, cv.height); }
          c.setTransform(k, 0, 0, k, ox, oy);
          put(c, bk); fr.forEach(([tt, x, y]) => X.drawFruitAt(c, tt, x, y, X.RADII_BASE[tt]));
          // Überragungslinie: 0–2 s ruhig, 2–4 s Warnung, 4–6 s letzter Zug
          const ph = Math.floor(t / 2) % 3, p = 0.5 + 0.5 * Math.sin(t * 7);
          c.setLineDash([10, 9]); c.lineWidth = L.idleW || 1.6;
          if (ph === 0) { c.strokeStyle = L.idle; c.setLineDash([]); c.globalAlpha = L.idleA * 0.3; c.lineWidth = (L.idleW || 1.6) * 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, 72); c.lineTo(X.W - 8, 72); c.stroke(); c.lineCap = 'butt'; c.setLineDash([10, 9]); c.globalAlpha = Math.min(1, L.idleA * 1.25); c.lineWidth = L.idleW || 1.6; c.beginPath(); c.moveTo(4, 72); c.lineTo(X.W - 4, 72); c.stroke(); }
          else { const col = ph === 1 ? L.warn : L.last; c.setLineDash([]); c.globalAlpha = 0.25 * p + 0.1; c.strokeStyle = col; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 72); c.lineTo(X.W, 72); c.stroke(); c.setLineDash([10, 9]); c.globalAlpha = 0.9; c.lineWidth = 2.4; c.strokeStyle = ph === 1 ? L.warn2 : L.last; c.stroke(); }
          c.setLineDash([]); c.globalAlpha = 1;
          if (ph === 2) { c.font = '700 26px ' + X.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = L.lastStroke; c.strokeText('LETZTER ZUG!', X.W / 2, 104); c.fillStyle = L.lastText; c.fillText('LETZTER ZUG!', X.W / 2, 104); }
          put(c, ft); if (anim && !reduced()) anim(c, t, H);
        };
        requestAnimationFrame(loop);
      });
      return 'replace';
    },
    css: '.glStage{position:relative;width:100%;margin:0 0 8px}.glStage canvas{display:block;width:100%;border-radius:16px}.glToggle{position:absolute;left:50%;top:8px;transform:translateX(-50%);white-space:nowrap}'
  };
});
