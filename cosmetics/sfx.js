/* Cosmetics Welle 1 – sfx: Anwenden über den Grund-Renderer (Datenpfade im Katalog), Vorschau mit Abspielknöpfen.
   Items bleiben versteckt, bis ihre Dateien vollständig sind (AUDIO_READY); fehlende Dateien fallen auf den Standard zurück. */
function STAGE(w, it, play, X) {
  const S = X.Sound, P = X.CosPreview;
  const demo = fn => () => { P.stopSound(); S.unlock && S.unlock(); const prev = X.SfxPack.id ? X.Cosmetics.equipped('sfx') : null; X.SfxPack.use(it); fn(); P.timers.push(setTimeout(() => X.SfxPack.use(prev && prev.data && prev.data.files ? prev : null), 2200)); };
  [['Drop', () => S.drop()], ['Fusion klein', () => S.merge(2, 1)], ['Fusion groß', () => S.merge(8, 1)], ['Wassermelonen platzen', () => S.burst()], ['Münze', () => S.coin()], ['Juwel', () => S.gem()], ['Klick', () => S.click()]]
    .forEach(([l, f]) => w.appendChild(play(l, demo(f))));
}
CosMods.def('sfx', function (X) {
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
