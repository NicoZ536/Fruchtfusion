/* Cosmetics Welle 1 – Titel (Slot title).
   Titeltext steht im Katalog (data.text, nur per textContent), Stil und Symbol per CSS an .ti-<itemId>:
   Pille in Themenfarben, kleines Inline-SVG-Symbol (::before). Glanz nur bei Legendär und Mythos, nur sichtbare Zeilen.
   Höhe und Schriftgröße wie der Standard-Titel, damit Listen nicht springen. */
CosMods.def('title', function (X) {
  'use strict';
  const svg = body => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + body + '</svg>') + '")';
  const I = {
    zucker: svg('<path d="M6 10a6 6 0 0 1 12 0z" fill="#fff6fb" stroke="#d65c96" stroke-width="1.6"/><path d="M8 10l4 11 4-11" fill="#ffd9a8" stroke="#b07a3a" stroke-width="1.4"/><circle cx="10" cy="7" r="1" fill="#ff6fa8"/><circle cx="14" cy="6" r="1" fill="#7fe0c4"/>'),
    retro: svg('<path d="M4 8h16v8H4z" fill="#20203a" stroke="#39ff6a" stroke-width="1.6"/><path d="M7 12h4M9 10v4" stroke="#39ff6a" stroke-width="1.8"/><rect x="14" y="10" width="2.2" height="2.2" fill="#ff4d4d"/><rect x="16.5" y="12.2" width="2.2" height="2.2" fill="#ffd23f"/>'),
    eis: svg('<g stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/></g>'),
    dschungel: svg('<path d="M12 21V9" stroke="#8a5a2b" stroke-width="2"/><path d="M12 10C8 4 3 6 3 6s3 6 9 4zM12 10c4-6 9-4 9-4s-3 6-9 4zM12 12c-3-5-7-3-7-3" fill="#4fbf3a" stroke="#1f5a16" stroke-width="1"/>'),
    tiefsee: svg('<path d="M12 3v15M8 7h8" stroke="#bff3ff" stroke-width="2" stroke-linecap="round"/><path d="M5 13a7 7 0 0 0 14 0" fill="none" stroke="#bff3ff" stroke-width="2" stroke-linecap="round"/><path d="M5 13l-2 2M19 13l2 2" stroke="#bff3ff" stroke-width="2" stroke-linecap="round"/>'),
    sakura: svg('<g fill="#ffd8e5"><ellipse cx="12" cy="6" rx="3.2" ry="4.3"/><ellipse cx="18" cy="10.3" rx="3.2" ry="4.3" transform="rotate(72 18 10.3)"/><ellipse cx="15.7" cy="17.4" rx="3.2" ry="4.3" transform="rotate(144 15.7 17.4)"/><ellipse cx="8.3" cy="17.4" rx="3.2" ry="4.3" transform="rotate(216 8.3 17.4)"/><ellipse cx="6" cy="10.3" rx="3.2" ry="4.3" transform="rotate(288 6 10.3)"/></g><circle cx="12" cy="12" r="2.4" fill="#d8336a"/>'),
    geister: svg('<path d="M5 20V11a7 7 0 0 1 14 0v9l-2.3-2-2.4 2-2.3-2-2.3 2-2.4-2z" fill="#f0ebff"/><circle cx="9.5" cy="11" r="1.4" fill="#2a1846"/><circle cx="14.5" cy="11" r="1.4" fill="#2a1846"/>'),
    neon: svg('<path d="M13 2L5 14h6l-1 8 8-12h-6z" fill="#25e8ff" stroke="#ffffff" stroke-width="1"/>'),
    vulkan: svg('<path d="M12 2c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-7 1 2 1 3 3 4-1-3-1-5 0-8z" fill="#ff6a1a"/><path d="M12 11c1 2 2.6 3 2.6 4.8a2.6 2.6 0 0 1-5.2 0c0-1.4.9-2.3 2.6-4.8z" fill="#ffe08a"/>'),
    weltall: svg('<circle cx="12" cy="12" r="5.5" fill="#ffd08a"/><ellipse cx="12" cy="12" rx="10" ry="3" fill="none" stroke="#ffffff" stroke-width="1.6" transform="rotate(-20 12 12)"/><circle cx="19" cy="4" r="1.2" fill="#fff"/>'),
    gold: svg('<path d="M3 18l2-10 4.5 5L12 5l2.5 8L19 8l2 10z" fill="#ffd23f" stroke="#8a5a00" stroke-width="1.3"/><circle cx="12" cy="15" r="1.6" fill="#9b1236"/>'),
    mythos: svg('<defs><linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4d6d"/><stop offset=".35" stop-color="#ffe66d"/><stop offset=".65" stop-color="#4dd2ff"/><stop offset="1" stop-color="#9b6bff"/></linearGradient></defs><path d="M12 1l10 11-10 11L2 12z" fill="url(#p)" stroke="#ffffff" stroke-width="1.5"/><path d="M12 5l5 7-5 7-5-7z" fill="rgba(255,255,255,.55)"/>')
  };
  const T = {
    zucker: 'background:linear-gradient(180deg,#ffd1e6,#ff9bc8);color:#7a1446;border-color:#c94f86',
    retro: 'background:#14142a;color:#39ff6a;border-color:#39ff6a;font-family:ui-monospace,Menlo,Consolas,monospace',
    eis: 'background:linear-gradient(180deg,#e6f8ff,#9fd6f2);color:#123c5a;border-color:#5a9ec4',
    dschungel: 'background:linear-gradient(180deg,#8be36a,#2f8a2a);color:#fff;border-color:#1f5a16;text-shadow:0 1px 0 #1f3a0e',
    tiefsee: 'background:linear-gradient(180deg,#1f8fa8,#0b3d6f);color:#dffcff;border-color:#06243a',
    sakura: 'background:linear-gradient(180deg,#fff0f5,#ffc2d6);color:#7a1d3a;border-color:#c8406e',
    geister: 'background:linear-gradient(180deg,#6b4aa8,#2a1846);color:#efe6ff;border-color:#1a0b30',
    neon: 'background:#0b0420;color:#ff9bf0;border-color:#ff2bd6;box-shadow:0 0 6px rgba(255,43,214,.7)',
    vulkan: 'background:linear-gradient(180deg,#ff8a2a,#c2300a);color:#fff7e0;border-color:#3a0a04',
    weltall: 'background:linear-gradient(100deg,#3a2f8a 40%,#8a9ad0 50%,#3a2f8a 60%);background-size:300% 100%;color:#f0f4ff;border-color:#141040',
    gold: 'background:linear-gradient(100deg,#d99a00 38%,#fff6c8 50%,#d99a00 62%);background-size:300% 100%;color:#3a2400;border-color:#8a5a00',
    mythos: 'background:linear-gradient(90deg,#ff4d6d,#ffb347,#ffe66d,#6bff95,#4dd2ff,#9b6bff,#ff4d6d);background-size:300% 100%;color:#1b0f4a;border-color:#ffffff;text-shadow:0 0 2px rgba(255,255,255,.8)'
  };
  const SHINE = { weltall: 1, gold: 1, mythos: 1 };
  let css = '@keyframes tiShine{to{background-position:-200% 0}}';
  Object.keys(T).forEach(k => {
    const sel = '.ti-title_' + k;
    css += sel + '{' + T[k] + ';border-width:1.5px;border-style:solid;-webkit-text-fill-color:currentColor;display:inline-flex;align-items:center;gap:3px}';
    css += sel + '::before{content:"";width:1.05em;height:1.05em;flex:none;background:' + I[k] + ' center/contain no-repeat}';
    if (SHINE[k]) css += '.cosVis ' + sel + ',' + sel + '.cosVis{animation:tiShine ' + (k === 'mythos' ? '4s' : '3.2s') + ' linear infinite}';
  });
  css += '@media (prefers-reduced-motion:reduce){[class*="ti-title_"]{animation:none!important}}';
  return {
    apply() { X.rankRender(); }, off() { X.rankRender(); },
    thumb(it) { const d = X.baseThumb(it); const b = d.querySelector('.cosTitle'); if (b) b.classList.add('cosVis'); return d; },
    css
  };
});
