/* Cosmetics Welle 1 – Rahmen (Slot frame).
   CSS an .fr-<itemId>: Umrandung per box-shadow (ändert weder Zeilenhöhe noch Aufbau) und zwei kleine Inline-SVG-Eckzierden
   (::before oben links, ::after unten rechts, nur am Rand, ohne Klicks). Animation nur dezent, nur sichtbare Zeilen (.cosVis),
   nicht bei prefers-reduced-motion. Funktioniert auch auf der kleinen Shop-Vorschau. */
CosMods.def('frame', function (X) {
  'use strict';
  const svg = (body, vb) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (vb || '0 0 24 24') + '">' + body + '</svg>') + '")';
  const ORN = {
    sprinkle: svg('<rect x="3" y="9" width="10" height="3.6" rx="1.8" fill="#ff6fa8" transform="rotate(-30 8 11)"/><rect x="11" y="4" width="10" height="3.6" rx="1.8" fill="#7fe0c4" transform="rotate(40 16 6)"/><rect x="10" y="15" width="10" height="3.6" rx="1.8" fill="#ffd36e" transform="rotate(10 15 17)"/>'),
    pixel: svg('<rect x="2" y="2" width="6" height="6" fill="#39ff6a"/><rect x="8" y="2" width="6" height="6" fill="#ffd23f"/><rect x="2" y="8" width="6" height="6" fill="#ff4d4d"/><rect x="2" y="2" width="12" height="12" fill="none" stroke="#0b0420" stroke-width="1.5"/>'),
    flake: svg('<g stroke="#ffffff" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10"/><path d="M12 6l-2.5-2.5M12 6l2.5-2.5M12 18l-2.5 2.5M12 18l2.5 2.5"/></g><circle cx="12" cy="12" r="2.2" fill="#bff3ff"/>'),
    leaf: svg('<path d="M3 21C3 10 10 3 21 3c0 11-7 18-18 18z" fill="#4fbf3a" stroke="#1f5a16" stroke-width="1.5"/><path d="M4 20L17 7" stroke="#1f5a16" stroke-width="1.5"/>'),
    coral: svg('<path d="M12 22V11M12 15l-5-5M12 13l5-6M7 10V6M17 7V4" stroke="#ff7a9a" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="19" cy="15" r="2" fill="none" stroke="#bff3ff" stroke-width="1.3"/><circle cx="5" cy="18" r="1.5" fill="none" stroke="#bff3ff" stroke-width="1.3"/>'),
    blossom: svg('<g fill="#ffc2d6" stroke="#c8406e" stroke-width=".8"><ellipse cx="12" cy="5.5" rx="3.6" ry="4.6"/><ellipse cx="18.2" cy="10" rx="3.6" ry="4.6" transform="rotate(72 18.2 10)"/><ellipse cx="15.8" cy="17.3" rx="3.6" ry="4.6" transform="rotate(144 15.8 17.3)"/><ellipse cx="8.2" cy="17.3" rx="3.6" ry="4.6" transform="rotate(216 8.2 17.3)"/><ellipse cx="5.8" cy="10" rx="3.6" ry="4.6" transform="rotate(288 5.8 10)"/></g><circle cx="12" cy="12" r="2.6" fill="#d8336a"/>'),
    bat: svg('<path d="M2 10c3 0 4 2 5 4 1-2 3-3 5-3s4 1 5 3c1-2 2-4 5-4-1 3-1 6-3 8-1-2-3-2-4-1-1-2-2-2-3-2s-2 0-3 2c-1-1-3-1-4 1C3 16 3 13 2 10z" fill="#2a1846" stroke="#c7a6ff" stroke-width=".8"/>'),
    plug: svg('<rect x="4" y="9" width="16" height="6" rx="3" fill="#0b0420" stroke="#25e8ff" stroke-width="1.5"/><rect x="7" y="11" width="10" height="2" rx="1" fill="#ff2bd6"/>'),
    flame: svg('<path d="M12 2c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-7 1 2 1 3 3 4-1-3-1-5 0-8z" fill="#ff6a1a"/><path d="M12 10c1 2 3 3 3 5a3 3 0 0 1-6 0c0-1.5 1-2.5 3-5z" fill="#ffe08a"/>'),
    star: svg('<path d="M12 1.5l2.6 7.2 7.6.3-6 4.7 2.1 7.3L12 16.8 5.7 21l2.1-7.3-6-4.7 7.6-.3z" fill="#ffe066" stroke="#ffffff" stroke-width=".8"/>'),
    crest: svg('<path d="M12 2l3 5 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#ffd23f" stroke="#8a5a00" stroke-width="1.2"/><circle cx="12" cy="11" r="2.6" fill="#9b1236" stroke="#fff3b0" stroke-width=".8"/>'),
    prism: svg('<defs><linearGradient id="r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4d6d"/><stop offset=".35" stop-color="#ffe66d"/><stop offset=".65" stop-color="#4dd2ff"/><stop offset="1" stop-color="#9b6bff"/></linearGradient></defs><path d="M12 1l9 11-9 11-9-11z" fill="url(#r)" stroke="#ffffff" stroke-width="1.4"/>')
  };
  const F = {
    zucker: { sh: '0 0 0 3px #ffb3d1,0 0 0 5px #ffffff,0 3px 0 5px #1b0f4a', orn: 'sprinkle' },
    retro: { sh: '0 0 0 2px #0b0420,0 0 0 4px #39ff6a,0 0 0 6px #0b0420', orn: 'pixel', r: '6px' },
    eis: { sh: '0 0 0 3px #bff3ff,0 0 0 4.5px #6fb6dc,0 0 12px 2px rgba(160,220,255,.8)', orn: 'flake' },
    dschungel: { sh: '0 0 0 3px #3f8a2a,0 0 0 5px #8a5a2b,0 3px 0 5px #2a1a08', orn: 'leaf' },
    tiefsee: { sh: '0 0 0 3px #1f8fa8,0 0 0 4.5px #0b3d4f,0 0 12px 2px rgba(90,240,255,.6)', orn: 'coral' },
    sakura: { sh: '0 0 0 2px #3a2420,0 0 0 4px #ffc2d6,0 0 0 5.5px #3a2420', orn: 'blossom' },
    geister: { sh: '0 0 0 3px #6b4aa8,0 0 0 4.5px #1a0b30,0 0 14px 3px rgba(180,140,255,.65)', orn: 'bat' },
    neon: { sh: '0 0 0 2px #ff2bd6,0 0 10px 2px #ff2bd6,0 0 18px 4px rgba(37,232,255,.7)', orn: 'plug', anim: 'frNeon 2.4s ease-in-out infinite' },
    vulkan: { sh: '0 0 0 3px #ff6a1a,0 0 0 5px #2a0a06,0 0 14px 3px rgba(255,90,0,.6)', orn: 'flame', anim: 'frLava 2s ease-in-out infinite' },
    weltall: { sh: '0 0 0 3px #8a9ad0,0 0 0 4.5px #252b55,0 0 14px 3px rgba(120,150,255,.6)', orn: 'star', ornAnim: 'frTwinkle 2.6s ease-in-out infinite' },
    gold: { sh: '0 0 0 2px #8a5a00,0 0 0 4px #ffd23f,0 0 0 6px #b07a00,0 3px 0 6px #3a2400', orn: 'crest', anim: 'frGold 3s ease-in-out infinite' },
    mythos: { sh: '0 0 0 3px #ff4d6d,0 0 14px 3px rgba(255,77,109,.6)', orn: 'prism', anim: 'frPrism 4s linear infinite', ornAnim: 'frTwinkle 2s ease-in-out infinite' }
  };
  let css = '@keyframes frNeon{50%{box-shadow:0 0 0 2px #ff2bd6,0 0 6px 1px #ff2bd6,0 0 12px 2px rgba(37,232,255,.5)}}' +
    '@keyframes frLava{50%{box-shadow:0 0 0 3px #ffb02e,0 0 0 5px #2a0a06,0 0 20px 5px rgba(255,120,0,.75)}}' +
    '@keyframes frGold{50%{box-shadow:0 0 0 2px #8a5a00,0 0 0 4px #fff3b0,0 0 0 6px #b07a00,0 3px 0 6px #3a2400,0 0 14px 3px rgba(255,220,120,.6)}}' +
    '@keyframes frPrism{0%{box-shadow:0 0 0 3px #ff4d6d,0 0 14px 3px rgba(255,77,109,.6)}20%{box-shadow:0 0 0 3px #ffb347,0 0 14px 3px rgba(255,179,71,.6)}40%{box-shadow:0 0 0 3px #6bff95,0 0 14px 3px rgba(107,255,149,.6)}60%{box-shadow:0 0 0 3px #4dd2ff,0 0 14px 3px rgba(77,210,255,.6)}80%{box-shadow:0 0 0 3px #9b6bff,0 0 14px 3px rgba(155,107,255,.6)}100%{box-shadow:0 0 0 3px #ff4d6d,0 0 14px 3px rgba(255,77,109,.6)}}' +
    '@keyframes frTwinkle{50%{transform:scale(.8) rotate(20deg);opacity:.75}}';
  Object.keys(F).forEach(k => {
    const f = F[k], sel = '.fr-frame_' + k;
    css += sel + '{box-shadow:' + f.sh + '!important;' + (f.r ? 'border-radius:' + f.r + ';' : '') + 'position:relative}';
    css += sel + '::before,' + sel + '::after{content:"";position:absolute;width:18px;height:18px;background:' + ORN[f.orn] + ' center/contain no-repeat;pointer-events:none;z-index:2}';
    css += sel + '::before{left:-9px;top:-9px}' + sel + '::after{right:-9px;bottom:-9px;transform:rotate(180deg)}';
    if (f.anim) css += sel + '.cosVis{animation:' + f.anim + '}';
    if (f.ornAnim) css += sel + '.cosVis::before{animation:' + f.ornAnim + '}';
  });
  css += '.frT i[class*="fr-frame_"]::before,.frT i[class*="fr-frame_"]::after{width:12px;height:12px}.frT i[class*="fr-frame_"]::before{left:-6px;top:-6px}.frT i[class*="fr-frame_"]::after{right:-6px;bottom:-6px}';
  css += '@media (prefers-reduced-motion:reduce){[class*="fr-frame_"],[class*="fr-frame_"]::before{animation:none!important}}';
  return {
    apply() { X.rankRender(); }, off() { X.rankRender(); },
    thumb(it) { const d = X.baseThumb(it); const i = d.querySelector('i'); if (i) i.classList.add('cosVis'); return d; },
    css
  };
});
