/* Cosmetics Welle 1 – Namensstile (Slot nameStyle).
   Reines CSS an der Klasse .ns-<itemId>. Jeder Stil hat zwei Fassungen:
     hell  = auf den cremefarbenen Listenzeilen und der gelben eigenen Zeile (kräftige, dunkle Füllung, Kontrast zum Papier)
     dunkel = auf dunklen Tafeln (Top 3 im Menü, Profilkarte): helle Füllung, dunkle Kontur
   Füllung = Verläufe/Muster mit background-clip:text; Kontur und Schein über filter:drop-shadow (text-shadow würde durch die
   durchsichtige Füllung scheinen und wird vom overflow der Namenszeile abgeschnitten).
   Rarität: Gewöhnlich = eine Farbe mit klarer Form · Selten = Verlauf + Muster (beide ohne Bewegung) ·
   Episch = Schein, Lichtkante, Puls · Legendär = mehrere Ebenen + Glanzlauf · Mythisch = wandernder Regenbogen mit Prisma-Glanz.
   Animationen laufen nur an sichtbaren Zeilen (.cosVis) und nicht bei prefers-reduced-motion. Zeilenhöhe und Aufbau bleiben
   unverändert (nur Farbe, Hintergrund, Filter; Retro nutzt die System-Monospace-Schrift). Namen werden nur als Text eingefügt. */
CosMods.def('nameStyle', function (X) {
  'use strict';
  const C = '.ns-nameStyle_';
  const DARK = ':is(.t3,.rRow.dark,.nsDark) ';   // dunkle Umgebung: Top 3 im Menü, Profilkarte
  const clip = 'background-clip:text;-webkit-background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;';
  /* Kontur unten (wie die Tusch-Unterkante der Oberfläche) + feiner Rand ringsum, optional ein Schein */
  const key = (c, glow) => 'filter:drop-shadow(0 1.5px 0 ' + c + ') drop-shadow(0 0 .6px ' + c + ')' + (glow ? ' drop-shadow(' + glow + ')' : '') + ';';
  const dots = (c, x, y, r) => 'radial-gradient(circle at ' + x + '% ' + y + '%,' + c + ' 0 ' + r + 'px,transparent ' + (r + 0.6) + 'px)';
  const SHINE = 'linear-gradient(105deg,rgba(255,255,255,0) 42%,rgba(255,255,255,.95) 50%,rgba(255,255,255,0) 58%)';
  const FOG = 'linear-gradient(90deg,rgba(255,255,255,0) 0%,rgba(225,210,255,.34) 50%,rgba(255,255,255,0) 100%)';   // Nebelschwade
  const FOGD = 'linear-gradient(90deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.55) 50%,rgba(255,255,255,0) 100%)';
  const PULSE = 'linear-gradient(100deg,rgba(255,255,255,0) 38%,rgba(255,255,255,.85) 50%,rgba(255,255,255,0) 62%)';   // Lichtpuls der Röhre
  const PULSEL = 'linear-gradient(100deg,rgba(255,170,240,0) 38%,rgba(255,170,240,.7) 50%,rgba(255,170,240,0) 62%)';
  const GLAZE = 'linear-gradient(180deg,rgba(255,255,255,.4) 0 44%,rgba(255,255,255,0) 44%)';   // Glasur-Glanz auf der oberen Buchstabenhälfte
  const S = {
    /* ---- Gewöhnlich: eine saubere Farbe, klare Form, keine Bewegung ---- */
    zucker: {
      l: 'background-image:' + GLAZE + ',linear-gradient(#d42d7e,#d42d7e);' + clip + key('#7a1450'),
      d: 'background-image:' + GLAZE + ',linear-gradient(#ff9bc9,#ff9bc9);' + clip + key('#5a0f3c'),
      canvas: ['#ff9bc8', '#5a0f3c']
    },
    retro: {
      l: 'color:#0a8236;-webkit-text-fill-color:#0a8236;font-family:ui-monospace,Menlo,Consolas,"Courier New",monospace;letter-spacing:.01em;text-shadow:1.5px 1.5px 0 #10102e;',
      d: 'color:#39ff6a;-webkit-text-fill-color:#39ff6a;text-shadow:1.5px 1.5px 0 #06200e,0 0 6px rgba(57,255,106,.55);',
      canvas: ['#39ff6a', '#0b2a12']
    },
    eis: {   // geschliffene Kristallflächen: harte Kanten statt weichem Verlauf
      l: 'background-image:linear-gradient(115deg,#1d6aae 0 27%,#3a93d2 27% 46%,#175893 46% 69%,#3a8fcb 69% 100%);' + clip + key('#0c3458'),
      d: 'background-image:linear-gradient(115deg,#cfeeff 0 27%,#ffffff 27% 46%,#a5d9f6 46% 69%,#e2f6ff 69% 100%);' + clip + key('#0f3c5e'),
      canvas: ['#bfe6ff', '#1b3a5a']
    },
    dschungel: {   // Blattgrün in zwei Tönen, Kontur in Rindenbraun
      l: 'background-image:linear-gradient(180deg,#27922f 0 54%,#156a26 54% 100%);' + clip + key('#4a2c0c'),
      d: 'background-image:linear-gradient(180deg,#b9f28c 0 54%,#5fd04a 54% 100%);' + clip + key('#2a1a08'),
      canvas: ['#5fd04a', '#2a1a08']
    },
    /* ---- Selten: Verlauf + Muster als Akzent (ohne Bewegung) ---- */
    tiefsee: {   // Tiefblau nach Türkis mit Leuchtbläschen
      l: 'background-image:' + dots('rgba(150,255,250,.8)', 22, 30, 0.8) + ',' + dots('rgba(150,255,250,.6)', 70, 72, 0.6) + ',linear-gradient(180deg,#0a3c86,#0a6fa2 55%,#0d9a9a);background-size:19px 12px,13px 16px,100% 100%;' +
        clip + key('#04203a', '0 0 2.5px rgba(30,200,215,.65)'),
      d: 'background-image:' + dots('#ffffff', 22, 30, 0.8) + ',' + dots('rgba(255,255,255,.8)', 70, 72, 0.6) + ',linear-gradient(180deg,#8af7ff,#2ee6d6 50%,#58aaff);background-size:19px 12px,13px 16px,100% 100%;' +
        clip + key('#031428', '0 0 3px rgba(60,230,240,.6)'),
      canvas: ['#3fe6e6', '#031428']
    },
    sakura: {   // Tusche nach Kirschblüte, verstreute Blütenblätter
      l: 'background-image:' + dots('rgba(255,200,220,.85)', 30, 25, 1.1) + ',' + dots('rgba(255,225,235,.7)', 75, 70, 0.8) + ',linear-gradient(90deg,#3a1826 0%,#8a1f48 42%,#e0457f 100%);background-size:26px 14px,19px 17px,100% 100%;' + clip + key('#3a1220'),
      d: 'background-image:' + dots('rgba(224,69,127,.8)', 30, 25, 1.1) + ',' + dots('rgba(255,140,180,.8)', 75, 70, 0.8) + ',linear-gradient(90deg,#ffffff 0%,#ffd6e4 45%,#ff9cbd 100%);background-size:26px 14px,19px 17px,100% 100%;' + clip + key('#4a1228'),
      canvas: ['#ffb6cf', '#5a1a30']
    },
    geister: {   // löst sich nach unten im Nebel auf (helle Schwade in der Mitte), kürbisfarbener Schein
      l: 'background-image:' + FOG + ',linear-gradient(180deg,#34146e 0%,#5f2cb4 55%,#8d6ad8 100%);background-size:200% 100%,100% 100%;background-position:50% 0,0 0;' + clip + key('#1c0b38', '0 0 2.5px rgba(255,125,25,.75)'),
      d: 'background-image:' + FOGD + ',linear-gradient(180deg,#ffffff 0%,#e6d8ff 52%,#b79cf2 100%);background-size:200% 100%,100% 100%;background-position:50% 0,0 0;' + clip + key('#1a0b30', '0 0 3px rgba(255,140,40,.7)'),
      canvas: ['#c7a6ff', '#1a0b30']
    },
    /* ---- Episch: Schein, Lichtkante, dezenter Puls ---- */
    neon: {   // Leuchtröhre: heller Kern in der Mitte der Buchstaben, Magenta mit Cyan-Schein
      l: 'background-image:' + PULSEL + ',linear-gradient(180deg,#b80d86 0%,#d6129c 36%,#ff9be6 48%,#d6129c 60%,#8414c4 100%);background-size:260% 100%,100% 100%;background-position:130% 0,0 0;background-repeat:no-repeat;' + clip + 'filter:drop-shadow(0 1.5px 0 #4a0640) drop-shadow(0 0 2px #ff2bd6) drop-shadow(0 0 5px rgba(37,232,255,.9));',
      d: 'background-image:' + PULSE + ',linear-gradient(180deg,#ff8fe8 0%,#ffc4f3 34%,#ffffff 48%,#ffc4f3 62%,#c79bff 100%);background-size:260% 100%,100% 100%;background-position:130% 0,0 0;background-repeat:no-repeat;' + clip + 'filter:drop-shadow(0 1.5px 0 #3a0634) drop-shadow(0 0 3px #ff2bd6) drop-shadow(0 0 7px rgba(37,232,255,.85));',
      anim: 'nsNeon 3.6s ease-in-out infinite', canvas: ['#ffffff', '#ff2bd6']
    },
    vulkan: {   // fließende Lava unter dunklen Krustenrissen
      l: 'background-image:repeating-linear-gradient(118deg,rgba(50,6,0,0) 0 10px,rgba(50,6,0,.62) 10px 11.2px),linear-gradient(180deg,#f08400,#de3a08 28%,#981204 50%,#de3a08 72%,#f08400);background-size:100% 100%,100% 300%;' +
        clip + key('#3a0a04', '0 0 3px rgba(255,90,0,.8)'),
      d: 'background-image:repeating-linear-gradient(118deg,rgba(60,8,0,0) 0 10px,rgba(60,8,0,.5) 10px 11.2px),linear-gradient(180deg,#fff0a8,#ffb02e 28%,#ff5a14 50%,#ffb02e 72%,#fff0a8);background-size:100% 100%,100% 300%;' +
        clip + key('#2a0604', '0 0 4px rgba(255,90,0,.85)'),
      anim: 'nsLava 7s ease-in-out infinite', canvas: ['#ff8a2a', '#2a0604']
    },
    /* ---- Legendär: mehrere Ebenen, Glanzlauf ---- */
    weltall: {   // Sternenfeld im Nebel, darüber wandert ein Lichtstreif
      l: 'background-image:' + SHINE + ',' + dots('#ffffff', 20, 30, 0.9) + ',' + dots('#ffe680', 68, 62, 1.1) + ',linear-gradient(120deg,#231c6c,#5a3fd0 38%,#2a6fd6 66%,#7a35c0);background-size:280% 100%,13px 11px,21px 15px,100% 100%;background-position:140% 0,0 0,0 0,0 0;background-repeat:no-repeat,repeat,repeat,no-repeat;' +
        clip + key('#0c0830', '0 0 3px rgba(110,140,255,.75)'),
      d: 'background-image:' + SHINE + ',' + dots('#4a3fd0', 20, 30, 0.9) + ',' + dots('#ff9f1c', 68, 62, 1.1) + ',linear-gradient(120deg,#e6ecff,#b9c6ff 38%,#9fd0ff 66%,#d8b8ff);background-size:280% 100%,13px 11px,21px 15px,100% 100%;background-position:140% 0,0 0,0 0,0 0;background-repeat:no-repeat,repeat,repeat,no-repeat;' +
        clip + key('#0a0628', '0 0 4px rgba(130,160,255,.8)'),
      anim: 'nsShine2 5s ease-in-out infinite', canvas: ['#b9c6ff', '#0a0628']
    },
    gold: {   // poliertes Metall mit Horizontkante, Glanzlauf
      l: 'background-image:' + SHINE + ',linear-gradient(180deg,#8f5c00 0%,#c98a00 30%,#ffe98a 46%,#a66c00 54%,#7a4a00 100%);background-size:280% 100%,100% 100%;background-position:140% 0,0 0;background-repeat:no-repeat;' +
        clip + key('#3a2000', '0 0 2.5px rgba(255,200,60,.7)'),
      d: 'background-image:' + SHINE + ',linear-gradient(180deg,#fff6c8 0%,#ffd23f 32%,#fffbe0 46%,#f0a800 56%,#ffd766 100%);background-size:280% 100%,100% 100%;background-position:140% 0,0 0;background-repeat:no-repeat;' +
        clip + key('#3a2400', '0 0 4px rgba(255,200,60,.75)'),
      anim: 'nsShine 4.2s ease-in-out infinite', canvas: ['#f0b400', '#3a2400']
    },
    /* ---- Mythisch: wandernder Regenbogen, Prisma-Glanz ---- */
    mythos: {
      l: 'background-image:' + SHINE + ',linear-gradient(90deg,#e0204f,#e06a00,#b08a00,#159a45,#0a86cc,#7a3fe0,#d020a8,#e0204f);background-size:280% 100%,300% 100%;background-position:140% 0,0 0;background-repeat:no-repeat,repeat;' +
        clip + 'filter:drop-shadow(0 1.5px 0 #1b0f4a) drop-shadow(0 0 .6px #1b0f4a) drop-shadow(0 0 3px rgba(255,255,255,.95)) drop-shadow(0 0 5px rgba(255,90,190,.55));',
      d: 'background-image:' + SHINE + ',linear-gradient(90deg,#ff7a95,#ffb870,#fff08a,#8affae,#7adcff,#b99bff,#ff8ae0,#ff7a95);background-size:280% 100%,300% 100%;background-position:140% 0,0 0;background-repeat:no-repeat,repeat;' +
        clip + 'filter:drop-shadow(0 1.5px 0 #1b0f4a) drop-shadow(0 0 .6px #1b0f4a) drop-shadow(0 0 4px rgba(255,255,255,.7)) drop-shadow(0 0 7px rgba(255,90,190,.6));',
      anim: 'nsPrism 5s linear infinite', canvas: ['#ffffff', '#ff4dd2']
    }
  };
  /* Bewegung sparsam: Glanz und Puls laufen in etwa einem Drittel der Zeit durch und ruhen dann (in der Ruhe wird nichts neu
     gezeichnet); nur der Mythos-Regenbogen wandert ständig. Keine Deckkraft-Animation am Namen (stört Kind-Elemente wie den Titel). */
  let css =
    '@keyframes nsNeon{0%,55%{background-position:130% 0,0 0}85%,100%{background-position:-30% 0,0 0}}' +
    '@keyframes nsLava{0%,20%{background-position:0 0,0 0}45%,70%{background-position:0 0,0 100%}95%,100%{background-position:0 0,0 0}}' +
    '@keyframes nsShine{0%,55%{background-position:140% 0,0 0}85%,100%{background-position:-40% 0,0 0}}' +
    '@keyframes nsShine2{0%,55%{background-position:140% 0,0 0,0 0,0 0}85%,100%{background-position:-40% 0,0 0,0 0,0 0}}' +
    '@keyframes nsPrism{0%{background-position:140% 0,0 0}50%{background-position:-40% 0,-150% 0}100%{background-position:-40% 0,-300% 0}}';
  Object.keys(S).forEach(k => {
    const s = S[k], sel = C + k;
    css += sel + '{' + s.l + '}' + DARK + sel + '{' + s.d + '}' + sel + ' *{-webkit-text-fill-color:currentColor;text-shadow:none}';
    if (s.anim) css += sel + '.cosVis,.cosVis ' + sel + '{animation:' + s.anim + '}';
  });
  css += '@media (prefers-reduced-motion:reduce){[class*="ns-nameStyle_"]{animation:none!important}}';
  /* Vorschaubild: der Name auf einem Stück Listenzeile (so sieht man ihn später). Grundgröße passt in die kleine Pack-Reihe
     (54 px), in der Shop-Karte und der Kisten-Karte füllt es die Fläche. */
  css += '.nsT{display:grid;place-items:center;width:46px;height:30px}.cosMini>.cthumb.nsT{transform:none}' +
    '.nsT .nsPl{display:grid;place-items:center;width:100%;height:100%;border-radius:9px;background:#fff6e6;border:2px solid #1b0f4a;box-shadow:inset 0 -2px 0 rgba(140,90,40,.14),0 2px 0 #1b0f4a;overflow:hidden}' +
    '.nsT b{font-size:14px;font-weight:700;line-height:1.25;white-space:nowrap;padding:0 2px}' +
    ':is(.cosThumb,.crThumb)>.cthumb.nsT{transform:none;width:100%;height:100%;container-type:size}' +
    ':is(.cosThumb,.crThumb)>.cthumb.nsT .nsPl{width:84%;height:52px;width:min(84cqw,150px);height:min(54cqh,60px);border-radius:14px;border-width:3px;box-shadow:inset 0 -3px 0 rgba(140,90,40,.14),0 3px 0 #1b0f4a}' +
    ':is(.cosThumb,.crThumb)>.cthumb.nsT b{font-size:24px;font-size:min(26cqw,30cqh,30px)}';
  return {
    S,
    /* Ersatz für Canvas-Zeichnung: [Farbe, Schatten] */
    canvasStyle(it) { const s = S[it.theme]; return s ? { color: s.canvas[0], shadow: s.canvas[1] } : { color: '#ffffff', shadow: '#1b0f4a' }; },
    apply() { X.rankRender(); },
    off() { X.rankRender(); },
    thumb(it) {
      const d = document.createElement('div'); d.className = 'cthumb nsT';
      const p = document.createElement('span'); p.className = 'nsPl';
      const b = document.createElement('b'); b.className = 'ns-' + it.id + ' cosVis'; b.textContent = 'Name';
      p.appendChild(b); d.appendChild(p); return d;
    },
    css
  };
});
