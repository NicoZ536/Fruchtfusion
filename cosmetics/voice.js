/* Cosmetics Welle 1 – voice: Anwenden über den Grund-Renderer (Datenpfade im Katalog), Vorschau mit Abspielknöpfen.
   Items bleiben versteckt, bis ihre Dateien vollständig sind (AUDIO_READY); fehlende Dateien fallen auf den Standard zurück. */
function STAGE(w, it, play, X) {
  const P = X.CosPreview;
  [['Combo', 'combo3'], ['Wassermelone', 'frucht_wassermelone'], ['Erfolg', 'achievement_unlocked'], ['Game Over', 'ende'], ['Kauf', 'cosmetic_bought']]
    .forEach(([l, g]) => w.appendChild(play(l, () => { P.stopSound(); P.playVoiceLine(it, g); })));
}
CosMods.def('voice', function (X) {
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
