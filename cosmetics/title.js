/* Cosmetics Welle 1 – Titel (Slot title).
   Titeltext steht im Katalog (data.text, nur per textContent). Stil und Symbol per CSS an .ti-<itemId>: kleine Plakette in
   Themenfarben mit Inline-SVG-Symbol (::before). Höhe, Schriftgröße und Rahmenbreite wie beim Standard-Titel, damit Listen
   nicht springen – alles Weitere sind Farben, Verläufe und Schatten.
   Rarität: Gewöhnlich = eine Farbe, Glasurkante · Selten = Verlauf + Akzentlinie · Episch = Schein mit Puls ·
   Legendär = Metall/Sternenfeld mit Glanzlauf · Mythisch = Perlmutt mit wanderndem Regenbogenrand.
   Der Schein (höchstens 3 px) braucht Luft in der zweiten Zeile der Listenzeile: sie bekommt 3 px Innenabstand und denselben
   negativen Außenabstand (Lage und Größe bleiben gleich, nur der Beschnitt rückt nach außen).
   Animationen nur an sichtbaren Zeilen (.cosVis), nicht bei prefers-reduced-motion. */
CosMods.def('title', function (X) {
  'use strict';
  const svg = body => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + body + '</svg>') + '")';
  const I = {
    /* Cupcake mit Glasur und Kirsche */
    zucker: svg('<path d="M6.5 13.500h11L16 22H8z" fill="#ffd9a8" stroke="#8a4a1c" stroke-width="1.400" stroke-linejoin="round"/><path d="M9.800 14v7.500M12 14v8M14.200 14v7.500" stroke="#c8884a" stroke-width="1"/><path d="M4.500 13.500c-1.500-3 .5-5.500 3-5.500C8 5.500 10 4.500 12 4.500s4 1 4.500 3.500c2.500 0 4.500 2.500 3 5.500z" fill="#ff7ab8" stroke="#8a1450" stroke-width="1.400" stroke-linejoin="round"/><path d="M8 9c1-1.800 2.500-2.500 4.500-2.500" fill="none" stroke="#ffd3e6" stroke-width="1.300" stroke-linecap="round"/><circle cx="12" cy="3.500" r="2.200" fill="#e0264a" stroke="#7a0a20" stroke-width="1"/>'),
    /* Steuerkreuz und Knöpfe */
    retro: svg('<path d="M2 8h20v10H2z" fill="#1c1c44" stroke="#39ff6a" stroke-width="1.800"/><path d="M5 13h6M8 10v6" stroke="#39ff6a" stroke-width="2.200"/><rect x="14" y="11" width="2.600" height="2.600" fill="#ff4d5e"/><rect x="17.300" y="13.300" width="2.600" height="2.600" fill="#ffd23f"/>'),
    eis: svg('<g fill="none" stroke-linecap="round"><g stroke="#1d5f9a" stroke-width="2.600"><path d="M12 2v20M3.300 7l17.400 10M3.300 17L20.700 7"/><path d="M12 6L9.500 3.500M12 6l2.500-2.500M12 18l-2.500 2.500M12 18l2.500 2.500" stroke-width="1.800"/></g></g><circle cx="12" cy="12" r="2.800" fill="#fff" stroke="#1d5f9a" stroke-width="1.300"/>'),
    /* Palmwedel */
    dschungel: svg('<path d="M12 22c0-6 .5-9 2-12" fill="none" stroke="#ffd9a0" stroke-width="2.200" stroke-linecap="round"/><g fill="#e6ff9a" stroke="#0a2c08" stroke-width=".8" stroke-linejoin="round"><path d="M14 10C10 4 4 5 2 7c4 0 7 1 12 3z"/><path d="M14 10c1-6 6-8 9-7-3 2-5 4-9 7z"/><path d="M14 10c-5-1-9 2-10 6 3-3 6-4 10-6z"/><path d="M14 10c4 0 7 3 8 7-3-3-5-4-8-7z"/></g>'),
    /* Anker */
    tiefsee: svg('<g fill="none" stroke="#e6fdff" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.800" r="2.300"/><path d="M12 7.200V21M8 10.500h8M4 13.500c.5 4.500 3.500 7.500 8 7.500s7.500-3 8-7.500M4 13.500l-1.800 2.300M4 13.500l2.500 1.500M20 13.500l1.800 2.300M20 13.500l-2.500 1.500"/></g>'),
    sakura: svg('<g fill="#ff9fc0" stroke="#8a1f48" stroke-width="1"><ellipse cx="12" cy="5.800" rx="3.500" ry="4.500"/><ellipse cx="18" cy="10.200" rx="3.500" ry="4.500" transform="rotate(72 18 10.200)"/><ellipse cx="15.700" cy="17.300" rx="3.500" ry="4.500" transform="rotate(144 15.700 17.300)"/><ellipse cx="8.300" cy="17.300" rx="3.500" ry="4.500" transform="rotate(216 8.300 17.300)"/><ellipse cx="6" cy="10.200" rx="3.500" ry="4.500" transform="rotate(288 6 10.200)"/></g><circle cx="12" cy="12.200" r="2.600" fill="#8a1f48"/><circle cx="12" cy="12.200" r="1" fill="#ffe680"/>'),
    /* Gespenst */
    geister: svg('<path d="M4.500 21V11a7.500 7.500 0 0 1 15 0v10l-2.500-2.200-2.500 2.200-2.500-2.200-2.500 2.200-2.500-2.200z" fill="#f6f0ff" stroke="#170a2c" stroke-width="1.300" stroke-linejoin="round"/><ellipse cx="9.300" cy="10.800" rx="1.500" ry="2" fill="#2a1650"/><ellipse cx="14.700" cy="10.800" rx="1.500" ry="2" fill="#2a1650"/><ellipse cx="12" cy="15" rx="1.400" ry="1" fill="#ff8a2a"/>'),
    /* Blitz */
    neon: svg('<path d="M13.500 1.500L4.500 13.500h6L9 22.500l10-12.500h-6.300z" fill="#25e8ff" stroke="#ffffff" stroke-width="1.300" stroke-linejoin="round"/>'),
    vulkan: svg('<path d="M12 1.500c2.300 4.200 6.800 6.300 6.800 11.800a6.800 6.800 0 0 1-13.600 0c0-3.200 2.100-4.300 3.200-7.500 1 2.200 1.100 3.300 3.100 4.300-1-3.200-1-5.400.5-8.600z" fill="#ff6a1a" stroke="#ffd23f" stroke-width="1"/><path d="M12 10c1.200 2.400 3.400 3.500 3.400 5.800a3.400 3.400 0 0 1-6.800 0c0-1.700 1.100-2.900 3.400-5.800z" fill="#ffe680"/>'),
    /* Ringplanet */
    weltall: svg('<circle cx="12" cy="12" r="6" fill="#ffc47a" stroke="#fff6e0" stroke-width="1"/><path d="M6.800 10.500c3 1.200 7.200.8 10.200-1" fill="none" stroke="#e08a3a" stroke-width="1.200"/><ellipse cx="12" cy="12" rx="10.800" ry="3.300" fill="none" stroke="#ffffff" stroke-width="1.700" transform="rotate(-22 12 12)"/><path d="M20 3l.6 1.700 1.700.6-1.700.6L20 7.600l-.6-1.700-1.700-.6 1.700-.6z" fill="#fff"/>'),
    /* Krone */
    gold: svg('<path d="M3 19L2 7l5.500 4.500L12 4l4.500 7.500L22 7l-1 12z" fill="#6a3c00" stroke="#3a2000" stroke-width="1.300" stroke-linejoin="round"/><path d="M4.500 17.500L4 10.500l3.700 3L12 7l4.300 6.500 3.700-3-.5 7z" fill="#fff3b0"/><circle cx="12" cy="14.500" r="2" fill="#c81e4a"/>'),
    /* Prisma */
    mythos: svg('<defs><linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4d6d"/><stop offset=".3" stop-color="#ffc24d"/><stop offset=".55" stop-color="#3fd67a"/><stop offset=".75" stop-color="#3fb8ff"/><stop offset="1" stop-color="#9b6bff"/></linearGradient></defs><path d="M12 1.500l9.500 10.500L12 22.500 2.500 12z" fill="url(#p)" stroke="#1b0f4a" stroke-width="1.500" stroke-linejoin="round"/><path d="M12 4.500l-5.800 7.500 5.800-2.800z" fill="rgba(255,255,255,.8)"/><path d="M12 1.500v21M2.500 12h19" stroke="rgba(255,255,255,.6)" stroke-width=".8"/>')
  };
  const SWEEP = 'linear-gradient(105deg,rgba(255,255,255,0) 40%,rgba(255,255,255,.9) 50%,rgba(255,255,255,0) 60%)';
  const top = a => 'inset 0 1.5px 0 rgba(255,255,255,' + a + ')';   // Lichtkante oben
  const T = {
    /* ---- Gewöhnlich: eine Farbe, Glasurkante ---- */
    zucker: 'background:#ffcfe4;color:#7a1048;border-color:#c94f86;box-shadow:' + top(0.85),
    retro: 'background:#14142e;color:#4dff7c;border-color:#39ff6a;border-radius:2px;font-family:ui-monospace,Menlo,Consolas,"Courier New",monospace;letter-spacing:0;box-shadow:inset 0 0 0 1px #05050f',
    eis: 'background:#dff3ff;color:#0f4670;border-color:#4a98c8;box-shadow:' + top(1),
    dschungel: 'background:#22761f;color:#f4ffe0;border-color:#0f3d0c;box-shadow:' + top(0.3),
    /* ---- Selten: Verlauf + Akzentlinie ---- */
    tiefsee: 'background:linear-gradient(180deg,#1b8fb0,#0b3f7c);color:#effeff;border-color:#06243a;box-shadow:inset 0 0 0 1px rgba(127,255,255,.6),inset 0 -3px 4px -1px rgba(46,230,214,.7)',
    sakura: 'background:linear-gradient(100deg,#fff8fa 30%,#ffc4d7);color:#7a1438;border-color:#3a2428;box-shadow:inset 0 -1.5px 0 #e0457f,' + top(1),
    geister: 'background:linear-gradient(180deg,#7a54c4,#2c184e);color:#f6efff;border-color:#170a2c;box-shadow:inset 0 0 0 1px rgba(210,185,255,.55),inset 0 -1.5px 0 #ff8a2a',
    /* ---- Episch: Schein, Lichtkante, Puls ---- */
    neon: 'background:#14062e;color:#ffe3fa;border-color:#ff2bd6;text-shadow:0 0 4px #ff2bd6;box-shadow:inset 0 0 0 1px rgba(255,255,255,.55),inset 0 0 6px rgba(255,43,214,.85),0 0 3px 1px rgba(37,232,255,.95)',
    vulkan: 'background:linear-gradient(180deg,#3a120a,#1a0604);color:#ffe6b8;border-color:#ff7a1a;text-shadow:0 0 3px rgba(255,90,0,.9);box-shadow:inset 0 0 0 1px rgba(255,210,63,.45),inset 0 -5px 5px -3px #ff5a00,0 0 3px 1px rgba(255,100,0,.85)',
    /* ---- Legendär: mehrere Ebenen, Glanzlauf ---- */
    weltall: 'background:' + SWEEP + ' 150% 0/300% 100% no-repeat,radial-gradient(circle at 20% 22%,rgba(255,255,255,.8) 0 .6px,transparent 1.1px) 0 0/23px 13px,radial-gradient(circle at 72% 80%,rgba(255,230,128,.8) 0 .6px,transparent 1.1px) 0 0/31px 15px,linear-gradient(120deg,#231c6c,#4a3fc0 40%,#2a6fd6 70%,#7a35c0);' +
      'color:#f4f6ff;border-color:#c9d4ff;text-shadow:0 1px 0 #0a0628;box-shadow:0 0 0 1px #0a0628,0 0 3px 1px rgba(120,150,255,.8)',
    gold: 'background:' + SWEEP + ' 150% 0/300% 100% no-repeat,linear-gradient(180deg,#fff6c8 0%,#f6c93c 40%,#d99a00 56%,#f3c84a 78%,#ffe98a 100%);' +
      'color:#3a2000;border-color:#7a4a00;text-shadow:0 1px 0 rgba(255,250,210,.8);box-shadow:inset 0 0 0 1px rgba(255,252,225,.85),0 0 0 1px #3a2000,0 0 3px 1px rgba(255,200,60,.85)',
    /* ---- Mythisch: Perlmutt, Regenbogenrand wandert ---- */
    mythos: 'border-color:transparent;background:' + SWEEP + ' 150% 0/300% 100% no-repeat padding-box,linear-gradient(120deg,#ffffff,#ffeaf6 30%,#e8f4ff 60%,#f3e8ff) padding-box,linear-gradient(90deg,#ff4d6d,#ffb347,#ffe66d,#6bff95,#4dd2ff,#9b6bff,#ff5cc8,#ff4d6d) 0 0/300% 100% border-box;' +
      'color:#2a1466;box-shadow:0 0 0 1px #1b0f4a,0 0 3px 1.5px rgba(255,110,200,.9)'
  };
  const ANIM = { neon: 'tiNeon 2.6s ease-in-out infinite', vulkan: 'tiGlut 2.2s ease-in-out infinite', weltall: 'tiSweep4 4.8s ease-in-out infinite', gold: 'tiSweep2 4s ease-in-out infinite', mythos: 'tiPrism 5s linear infinite' };
  let css = '@keyframes tiNeon{50%{box-shadow:inset 0 0 0 1px rgba(255,255,255,.75),inset 0 0 9px #ff2bd6,0 0 3px 2px #25e8ff}}' +
    '@keyframes tiGlut{50%{box-shadow:inset 0 0 0 1px rgba(255,210,63,.7),inset 0 -7px 6px -3px #ff7a00,0 0 3px 2px rgba(255,130,0,.95)}}' +
    '@keyframes tiSweep2{0%,55%{background-position:150% 0,0 0}85%,100%{background-position:-50% 0,0 0}}' +
    '@keyframes tiSweep4{0%,55%{background-position:150% 0,0 0,0 0,0 0}85%,100%{background-position:-50% 0,0 0,0 0,0 0}}' +
    '@keyframes tiPrism{0%{background-position:150% 0,0 0,0 0}45%{background-position:-50% 0,0 0,-135% 0}100%{background-position:-50% 0,0 0,-300% 0}}';
  /* Luft für den Schein in der zweiten Zeile (Lage bleibt pixelgleich) */
  css += '.rRow .nm small.hasTitle{padding:3px;margin:-3px}';
  /* Titel direkt hinter dem Namen (Bestenliste): Plakette bleibt innerhalb der Namenszeile, die Zeile wird nicht höher als ohne Titel */
  css += '.rRow .nm b>.cosTitle[class*="ti-title_"]{vertical-align:top;margin-top:1px;line-height:12px;padding-top:.5px;padding-bottom:1.5px}';
  Object.keys(T).forEach(k => {
    const sel = '.ti-title_' + k;
    css += sel + '{font-family:var(--font);' + T[k] + ';border-width:1.5px;border-style:solid;-webkit-text-fill-color:currentColor;display:inline-flex;align-items:center;gap:3px}';
    css += sel + '::before{content:"";width:1.1em;height:1.1em;flex:none;background:' + I[k] + ' center/contain no-repeat}';
    if (ANIM[k]) css += '.cosVis ' + sel + ',' + sel + '.cosVis{animation:' + ANIM[k] + '}';
  });
  css += '@media (prefers-reduced-motion:reduce){[class*="ti-title_"]{animation:none!important}}';
  /* Vorschaubild. Klein (Pack-Reihe, „Meine Sachen“): nur das Wappen. In der Shop-Karte und der Kisten-Karte: Beispielname
     mit der Plakette darunter – die Schrift richtet sich nach der Textlänge (--n), damit jeder Titel ganz zu lesen ist. */
  css += '.tiT{display:grid;place-items:center;width:46px;height:46px}.cosMini>.cthumb.tiT{transform:none}.tiT .tiNm{display:none}' +
    '.tiT .cosTitle{box-sizing:border-box;margin:0;padding:0;width:38px;height:38px;border-radius:12px;font-size:0;justify-content:center;gap:0;vertical-align:0}' +
    '.tiT .cosTitle[class*="ti-title_"]{border-width:2.5px}.tiT .cosTitle::before{width:24px;height:24px}' +
    ':is(.cosThumb,.crThumb)>.cthumb.tiT{transform:none;width:100%;height:100%;container-type:size;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px}' +
    ':is(.cosThumb,.crThumb)>.cthumb.tiT .tiNm{display:block;font:700 19px/1 var(--font);font-style:normal;color:#fff;text-shadow:0 2px 0 #1b0f4a,0 0 1px #1b0f4a}' +
    ':is(.cosThumb,.crThumb)>.cthumb.tiT .cosTitle{box-sizing:content-box;width:auto;height:auto;gap:.3em;padding:.12em .62em .2em;border-radius:.62em;line-height:1.3;white-space:nowrap;' +
    'font-size:10px;font-size:min(17px,calc(94cqw / (var(--n,12) * .63 + 3.4)))}' +
    ':is(.cosThumb,.crThumb)>.cthumb.tiT .cosTitle[class*="ti-title_"]{border-width:2px}:is(.cosThumb,.crThumb)>.cthumb.tiT .cosTitle.ti-title_retro{border-radius:3px}' +
    ':is(.cosThumb,.crThumb)>.cthumb.tiT .cosTitle::before{width:1.15em;height:1.15em}';
  return {
    apply() { X.rankRender(); }, off() { X.rankRender(); },
    thumb(it) {
      const txt = (it.data && it.data.text) || it.name || '';
      const d = document.createElement('div'); d.className = 'cthumb tiT'; d.style.setProperty('--n', String(txt.length));
      const n = document.createElement('i'); n.className = 'tiNm'; n.textContent = 'Name';
      const b = document.createElement('span'); b.className = 'cosTitle ti-' + it.id + ' cosVis'; b.textContent = txt;
      d.append(n, b); return d;
    },
    css
  };
});
