/* Cosmetics Welle 1 – Namensstile (Slot nameStyle).
   Reines CSS an der Klasse .ns-<itemId> (Verläufe mit background-clip:text, Schatten, animierte background-position).
   Animationen laufen nur, wenn die Zeile sichtbar ist (.cosVis) und nicht bei prefers-reduced-motion.
   Kontur per drop-shadow: lesbar auf hellen Listenzeilen und dunklen Karten. Namen werden nur als Text eingefügt. */
CosMods.def('nameStyle', function (X) {
  'use strict';
  const C = '.ns-nameStyle_';
  const clip = 'background-clip:text;-webkit-background-clip:text;color:transparent;-webkit-text-fill-color:transparent;';
  const edge = 'filter:drop-shadow(0 1.5px 0 rgba(27,15,74,.9)) drop-shadow(0 0 1px rgba(27,15,74,.6));';
  const S = {
    zucker: { css: 'background-image:linear-gradient(90deg,#ff8fc0,#ffd1e6 45%,#7fe0c4);' + clip + edge, canvas: ['#ff9bc8', '#1b0f4a'] },
    retro: { css: 'color:#39ff6a;-webkit-text-fill-color:#39ff6a;font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:.02em;text-shadow:0 0 6px rgba(57,255,106,.75),0 1.5px 0 #0b2a12;', anim: 'nsFlick 4s steps(1) infinite', canvas: ['#39ff6a', '#0b2a12'] },
    eis: { css: 'background-image:linear-gradient(100deg,#9fd6f2 20%,#ffffff 32%,#c8e6f5 44%,#7fb6d9 70%);background-size:250% 100%;' + clip + edge, anim: 'nsSweep 3.6s linear infinite', canvas: ['#bfe6ff', '#1b3a5a'] },
    dschungel: { css: 'background-image:linear-gradient(180deg,#8be36a,#2f9a3a 55%,#8a5a2b);' + clip + edge, canvas: ['#5fd04a', '#2a1a08'] },
    tiefsee: { css: 'background-image:linear-gradient(100deg,#2ee6d6,#0b5fa8 35%,#5ff3ff 55%,#0b5fa8 75%,#2ee6d6);background-size:300% 100%;' + clip + 'filter:drop-shadow(0 1.5px 0 rgba(3,20,40,.95)) drop-shadow(0 0 5px rgba(80,240,255,.55));', anim: 'nsSweep 5s ease-in-out infinite alternate', canvas: ['#3fe6e6', '#031428'] },
    sakura: { css: 'background-image:linear-gradient(90deg,#ff9bbf,#ffffff 50%,#ffb6cf);' + clip + edge + 'position:relative;', after: true, canvas: ['#ffb6cf', '#5a1a30'] },
    geister: { css: 'color:#c7a6ff;-webkit-text-fill-color:#c7a6ff;text-shadow:0 0 8px rgba(199,166,255,.7),0 1.5px 0 #1a0b30;', anim: 'nsGhost 5s linear infinite', canvas: ['#c7a6ff', '#1a0b30'] },
    neon: { css: 'color:#fff;-webkit-text-fill-color:#fff;text-shadow:0 0 4px #ff2bd6,0 0 10px #ff2bd6,0 0 16px #25e8ff,0 1.5px 0 #1b0f4a;', anim: 'nsNeon 2.2s ease-in-out infinite', canvas: ['#ffffff', '#ff2bd6'] },
    vulkan: { css: 'background-image:linear-gradient(180deg,#ffe08a,#ff7a1a 50%,#d8200a);background-size:100% 200%;' + clip + 'filter:drop-shadow(0 1.5px 0 #2a0604) drop-shadow(0 0 4px rgba(255,90,0,.7));', anim: 'nsGlow 1.8s ease-in-out infinite alternate', canvas: ['#ff8a2a', '#2a0604'] },
    weltall: { css: 'background-color:#2a2370;background-image:radial-gradient(circle at 20% 30%,#fff 0 1px,transparent 1.6px),radial-gradient(circle at 70% 60%,#fff 0 1px,transparent 1.6px),radial-gradient(circle at 45% 80%,#ffe066 0 1px,transparent 1.6px),linear-gradient(180deg,#c9d4ff,#8a7bff 60%,#5a4fd0);background-size:18px 14px,23px 17px,29px 19px,100% 100%;' + clip + edge, anim: 'nsStars 6s linear infinite', canvas: ['#b9c6ff', '#0a0628'] },
    gold: { css: 'background-image:linear-gradient(100deg,#d99a00 38%,#fff6c8 50%,#d99a00 62%);background-size:300% 100%;background-color:#e0a400;' + clip + edge, anim: 'nsSweep 2.8s linear infinite', canvas: ['#f0b400', '#3a2400'] },
    mythos: { css: 'background-image:linear-gradient(90deg,#ff4d6d,#ffb347,#ffe66d,#6bff95,#4dd2ff,#9b6bff,#ff4d6d);background-size:300% 100%;' + clip + 'filter:drop-shadow(0 1.5px 0 rgba(27,15,74,.95)) drop-shadow(0 0 5px rgba(255,255,255,.55));', anim: 'nsSweep 4s linear infinite', canvas: ['#ffffff', '#ff4dd2'] }
  };
  let css = '@keyframes nsSweep{from{background-position:0 0}to{background-position:-200% 0}}' +
    '@keyframes nsFlick{0%,100%{opacity:1}47%{opacity:1}48%{opacity:.55}49%{opacity:1}83%{opacity:.8}84%{opacity:1}}' +
    '@keyframes nsGhost{0%,100%{opacity:1}20%{opacity:.7}23%{opacity:1}61%{opacity:.6}64%{opacity:.95}66%{opacity:.75}}' +
    '@keyframes nsNeon{50%{text-shadow:0 0 2px #ff2bd6,0 0 6px #ff2bd6,0 0 10px #25e8ff,0 1.5px 0 #1b0f4a}}' +
    '@keyframes nsGlow{to{background-position:0 100%}}' +
    '@keyframes nsStars{to{background-position:18px 14px,-23px 17px,29px -19px,0 0}}' +
    '@keyframes nsPetal{0%{transform:translate(0,-6px);opacity:0}15%{opacity:1}100%{transform:translate(-8px,14px) rotate(90deg);opacity:0}}';
  Object.keys(S).forEach(k => {
    const s = S[k], sel = C + k;
    css += sel + '{' + s.css + '}' + sel + ' *{-webkit-text-fill-color:currentColor}';
    if (s.anim) css += sel + '.cosVis,.cosVis ' + sel + '{animation:' + s.anim + '}';
    if (s.after) css += sel + '::after{content:"";position:absolute;right:8%;top:10%;width:5px;height:5px;border-radius:50% 0;background:#ffb6cf;-webkit-text-fill-color:initial;opacity:0}' + sel + '.cosVis::after{animation:nsPetal 3.2s ease-in infinite}';
  });
  css += '@media (prefers-reduced-motion:reduce){[class*="ns-nameStyle_"]{animation:none!important}[class*="ns-nameStyle_"]::after{display:none}}';
  return {
    S,
    /* Ersatz für Canvas-Zeichnung: [Farbe, Schatten] */
    canvasStyle(it) { const s = S[it.theme]; return s ? { color: s.canvas[0], shadow: s.canvas[1] } : { color: '#ffffff', shadow: '#1b0f4a' }; },
    apply() { X.rankRender(); },
    off() { X.rankRender(); },
    thumb(it) { const d = X.baseThumb(it); const b = d.querySelector('b'); if (b) b.classList.add('cosVis'); return d; },
    css
  };
});
