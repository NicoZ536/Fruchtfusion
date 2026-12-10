// Neue Bedienelemente: echte Touch-Tipps und Klick-Treffer (iPhone-Profil mit .hapHit-Flächen, 390 × 844 und 320 × 460),
// PC 1440 × 900 und 1000 × 600 (Maus), reduzierte Bewegung; alles im Fenster; Bilder der neuen Ansichten. node daily/t_konto_ui.js
const L = require('./t_konto_lib.js'); const { sleep, ok, ev, open, st, until } = L;
const CFG = { 'iPhone 390x844': { dev: 'iphone', touch: true }, 'iPhone 320x460': { dev: 'klein', touch: true }, 'PC 1440x900': { dev: 'pc' }, 'PC 1000x600': { dev: 'pcKlein' },
  'iPhone ruhig': { dev: 'iphone', touch: true, ctxOpt: { reducedMotion: 'reduce' } }, 'iPhone Retro-Design': { dev: 'iphone', touch: true, theme: 'retro' } };
(async () => {
  const b = await L.chromium.launch();
  for (const name of Object.keys(CFG)) {
    const C = CFG[name], tag = name.replace(/[^A-Za-z0-9]+/g, '_');
    await L.reset();
    const p = await open(b, { dev: C.dev, name: 'Anna', ctxOpt: C.ctxOpt });
    if (C.theme) { await ev(p, 'CosMods.load("ui")'); await sleep(700); await p.evaluate(t => document.documentElement.classList.add('uiT-' + t), C.theme); await sleep(300); }
    const uid = (await st(p)).uid;
    // Tipp/Klick in die Mitte; vorher prüfen: sichtbar, ganz im Fenster, Treffer landet im Ziel (über die .hapHit-Fläche)
    const hit = async (sel, what) => {
      let r = null;
      for (let i = 0; i < 8; i++) {
        r = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, h = document.elementFromPoint(x, y);
          const lab = e.querySelector(':scope > .hapHit'); return { x, y, w: Math.round(q.width), h: Math.round(q.height), hit: !!h && !!h.closest(s), viaHap: !!h && h.classList.contains('hapHit'), hasHap: !!lab, inWin: q.left >= 0 && q.top >= 0 && q.right <= innerWidth + 0.5 && q.bottom <= innerHeight + 0.5, txt: [...e.querySelectorAll('span,b,small')].every(t => { const r = t.getBoundingClientRect(); return !r.width || (r.left >= q.left - 0.5 && r.right <= q.right + 0.5 && t.scrollWidth <= t.clientWidth + 1); }) }; }, sel);
        if (r && r.hit) break; await sleep(150);
      }
      const good = !!r && r.hit && r.inWin && r.txt && r.h >= 40 && (!C.touch || (r.hasHap && r.viaHap));
      ok(good, name + ': ' + what + ' (' + sel + ') trifft, ganz im Fenster, Text passt' + (C.touch ? ', .hapHit-Fläche' : ''), good ? undefined : r);
      if (!r) return;
      if (C.touch) await p.touchscreen.tap(r.x, r.y); else await p.mouse.click(r.x, r.y);
      await sleep(550);
    };
    const shot = n => p.screenshot({ path: 'konto/ui2_' + tag + '_' + n + '.png' });
    const noToast = () => p.evaluate(() => document.getElementById('toast').classList.remove('show'));
    // Runde starten, Pause-Menü
    await hit('#btnPlay', 'Spielen'); await sleep(400);
    await L.drops(p, 5, 350); await ev(p, 'setTimeout(() => { score = 2345; }, 0)'); await sleep(300);
    await hit('#btnPause', 'Pause');
    ok(await ev(p, 'state === "paused"'), name + ': Pause-Menü offen');
    const fit = await p.evaluate(() => { const pn = document.querySelector('#scrPause .panel').getBoundingClientRect(), rb = document.querySelector('#scrPause .ribbon').getBoundingClientRect(); return { top: Math.round(rb.top), bottom: Math.round(pn.bottom), vh: innerHeight }; });
    ok(fit.top >= 0 && fit.bottom <= fit.vh, name + ': Pause-Menü passt ins Fenster', fit);
    await shot('pause');
    await hit('#btnRestart', 'Neu starten (1. Tipp)');
    ok(await ev(p, 'state === "paused"') && (await p.textContent('#restartLbl')) === 'Sicher?', name + ': Neu starten fragt nach');
    await hit('#btnHome1', 'Beenden (1. Tipp)');
    ok(await ev(p, 'state === "paused"') && (await p.textContent('#btnHome1 span')) === 'Sicher?' && (await p.textContent('#restartLbl')) === 'Neu starten', name + ': Beenden fragt nach (die andere Rückfrage ist zurückgesetzt)');
    await shot('sicher');
    let sc = await ev(p, 'score');   // Punktestand beim Speichern (späte Fusionen der geworfenen Früchte können ihn noch erhöht haben)
    await hit('#btnLeave', 'Speichern & verlassen'); await sleep(500); await noToast();
    ok(await ev(p, 'state === "menu" && !!Save.cur'), name + ': gespeichert, Hauptmenü');
    const m = await p.evaluate(() => { const r = s => { const q = document.querySelector(s).getBoundingClientRect(); return [Math.round(q.top), Math.round(q.bottom)]; }; return { top3: r('#top3'), cont: r('#btnCont'), play: r('#btnPlay'), tiles: r('.mTiles'), vh: innerHeight }; });
    ok(m.tiles[1] <= m.vh && (m.cont[1] <= m.play[0] || m.cont[0] === m.play[0]) && m.play[1] <= m.tiles[0], name + ': Hauptmenü mit „Fortsetzen“ passt, nichts überlappt', m);
    await shot('menu');
    // Rückfrage
    await hit('#btnPlay', 'Neues Spiel');
    ok(await p.isVisible('#scrAsk.show'), name + ': Rückfrage offen');
    const af = await p.evaluate(() => { const pn = document.querySelector('#scrAsk .panel').getBoundingClientRect(), rb = document.querySelector('#scrAsk .ribbon').getBoundingClientRect(); return { top: Math.round(rb.top), bottom: Math.round(pn.bottom), vh: innerHeight, rw: Math.round(rb.width), vw: innerWidth }; });
    ok(af.top >= 0 && af.bottom <= af.vh && af.rw <= af.vw - 20, name + ': Rückfrage passt ins Fenster', af);
    await shot('ask');
    await hit('#btnAskBack', 'Abbrechen');
    await hit('#btnPlay', 'Neues Spiel'); await hit('#btnAskCont', 'Fortsetzen (Rückfrage)'); await sleep(300);
    ok(await ev(p, 'state === "paused" && score === ' + sc), name + ': Runde über die Rückfrage fortgesetzt (Punkte ' + sc + ')');
    await hit('#btnLeave', 'Speichern & verlassen'); await sleep(400); await noToast();
    await hit('#btnCont', 'Fortsetzen (Hauptmenü)'); await sleep(300);
    ok(await ev(p, 'state === "paused" && score === ' + sc), name + ': Runde über das Hauptmenü fortgesetzt');
    await hit('#btnResume', 'Weiter'); ok(await ev(p, 'state === "playing"'), name + ': weiter gespielt');
    await hit('#btnPause', 'Pause'); await hit('#btnLeave', 'Speichern & verlassen'); await sleep(400); await noToast();
    await hit('#btnPlay', 'Neues Spiel'); await hit('#btnAskNew', 'Verwerfen & neu'); await sleep(400);
    ok(await ev(p, 'state === "playing" && score === 0'), name + ': verworfen, neue Runde');
    await hit('#btnPause', 'Pause'); await hit('#btnHome1', 'Beenden (1.)'); await hit('#btnHome1', 'Beenden (2.)'); await sleep(400);
    ok(await ev(p, 'state === "menu" && !Save.cur'), name + ': Runde beendet');
    // Challenge speichern -> Knopf „Fortsetzen“ im Challenge-Bildschirm
    await ev(p, 'openDaily()'); await sleep(700); await hit('#btnDailyPlay', 'Challenge spielen'); await sleep(500);
    await L.drops(p, 2, 350); await hit('#btnPause', 'Pause');
    ok((await p.textContent('#restartLbl')) === 'Nochmal (4)', name + ': Challenge-Pause zeigt „Nochmal (4)“ (neuer Versuch, 4 übrig)', await p.textContent('#restartLbl'));
    await shot('pause_daily');
    await hit('#btnLeave', 'Speichern & verlassen'); await sleep(400); await noToast();
    await ev(p, 'openDaily()'); await sleep(700);
    ok((await p.textContent('#dPlayLbl')) === 'Fortsetzen', name + ': Challenge-Bildschirm zeigt „Fortsetzen“');
    await hit('#btnDailyPlay', 'Challenge fortsetzen'); await sleep(300);
    ok(await ev(p, 'state === "paused" && !!daily && Daily.triesLeft() === 4'), name + ': Challenge fortgesetzt, kein neuer Versuch');
    await hit('#btnHome1', 'Beenden (1.)'); await hit('#btnHome1', 'Beenden (2.)'); await sleep(500);
    // Sperr-Hinweis: anderer Tab desselben Browsers übernimmt -> Hinweis mit Knopf
    const p2 = await open(b, { ctx: p.ctx, wait: 2200 });
    const dt = await until(p, 'Konto.state === "locked"', 12000, 300);
    ok(dt >= 0 && await p.isVisible('#scrLock.show'), name + ': Sperr-Hinweis erscheint');
    await sleep(500);   // Einblend-Animation des Fensters abwarten, sonst wird mitten in der Bewegung gemessen
    const lf = await p.evaluate(() => { const pn = document.querySelector('#scrLock .panel').getBoundingClientRect(), rb = document.querySelector('#scrLock .ribbon').getBoundingClientRect(), z = +getComputedStyle(document.getElementById('scrLock')).zIndex; return { top: Math.round(rb.top), bottom: Math.round(pn.bottom), vh: innerHeight, rw: Math.round(rb.width), vw: innerWidth, z }; });
    ok(lf.top >= 0 && lf.bottom <= lf.vh && lf.rw <= lf.vw - 20 && lf.z >= 40, name + ': Sperr-Hinweis passt ins Fenster und liegt über allem', lf);
    await sleep(500); await shot('lock');
    // nichts darunter ist erreichbar
    const under = await p.evaluate(() => ['#btnPlay', '#btnShop', '#btnDaily', '#btnSound3', '#btnCrates'].map(s => { const q = document.querySelector(s).getBoundingClientRect(), h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !!h && !!h.closest('#scrLock'); }));
    ok(under.every(Boolean), name + ': Menü unter dem Hinweis nicht erreichbar', under);
    await hit('#btnLockHere', 'Hier weiterspielen');
    ok((await until(p, 'Konto.state === "held" && !scrLock.classList.contains("show")', 6000, 200)) >= 0, name + ': „Hier weiterspielen“ übernimmt');
    await p2.close();
    // Abgleich-Hinweis (erscheint nur, wenn das Laden länger dauert)
    await ev(p, 'Konto.block(true)'); await sleep(1100); await shot('abgleich');
    const sw = await p.evaluate(() => { const q = document.querySelector('.syncPill').getBoundingClientRect(), h = document.elementFromPoint(innerWidth / 2, innerHeight / 3); return { bottom: Math.round(q.bottom), vh: innerHeight, blocks: !!h && h.id === 'syncWait', w: Math.round(q.width), vw: innerWidth }; });
    ok(sw.blocks && sw.bottom <= sw.vh && sw.w <= sw.vw - 16, name + ': Abgleich sperrt Eingaben, Hinweis im Fenster', sw);
    await ev(p, 'Konto.block(false)');
    ok(p.errs.length === 0, name + ': keine Seitenfehler');
    await p.ctx.close();
  }
  console.log('FAILS: ' + L.fails());
  await b.close(); process.exit(L.fails() ? 1 : 0);
})();
