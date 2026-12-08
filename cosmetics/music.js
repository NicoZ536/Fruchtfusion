/* Cosmetics Welle 1 – music: Anwenden über den Grund-Renderer (Datenpfade im Katalog), Vorschau mit Abspielknöpfen.
   Items bleiben versteckt, bis ihre Dateien vollständig sind (AUDIO_READY); fehlende Dateien fallen auf den Standard zurück. */
function STAGE(w, it, play, X) { w.appendChild(play('Ausschnitt anhören (20 s)', () => { X.CosPreview.stopSound(); X.CosPreview.playMusic(it); })); }
CosMods.def('music', function (X) {
  'use strict';
  const play = (label, fn) => { const b = document.createElement('button'); b.className = 'cb small c-purple cosPlay'; b.innerHTML = '<svg><use href="#ic-play"/></svg><span></span>'; b.querySelector('span').textContent = label; b.addEventListener('click', e => { e.stopPropagation(); fn(); }); return b; };
  return {
    apply(it) { X.baseApply(it); },
    off() {},
    thumb(it) { return X.baseThumb(it); },
    stage(box, it) {
      const w = document.createElement('div'); w.className = 'audStage';
      STAGE(w, it, play, X);
      box.appendChild(w); return 'replace';
    },
    css: '.audStage{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;width:100%;margin:6px 0 10px}.audStage .cosPlay{min-width:0;width:auto;flex:1 1 140px;margin:0!important}'
  };
});
