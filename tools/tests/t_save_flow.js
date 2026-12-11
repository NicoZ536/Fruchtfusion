// Fortsetzen: Pause -> „Speichern & verlassen“ -> „Fortsetzen“, Tab schließen, anderes Gerät, Rundenende, Challenge vom Vortag,
// nichts doppelt (Münzen, Statistik, Versuche), Extra-Leben-Angebot, Rückfragen. Echte Touch-Tipps (iPhone-Profil). node daily/t_save_flow.js
const L = require('./t_konto_lib.js'); const { sleep, ok, ev, open, st, until, MOCK } = L;
// echter Tipp in die Mitte des Elements; prüft vorher, dass der Tipp dort auch dieses Element trifft
async function tap(p, sel) {
  let r = null;
  for (let i = 0; i < 8; i++) {   // Bildschirme blenden 0,4 s über: warten, bis das Ziel wirklich oben liegt
    r = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, h = document.elementFromPoint(x, y); return { x, y, hit: !!h && !!h.closest(s), vis: b.width > 0 && b.height > 0 }; }, sel);
    if (r && r.vis && r.hit) break; await sleep(150);
  }
  if (!r || !r.vis || !r.hit) { ok(false, 'Tipp auf ' + sel + ' trifft', r); return false; }
  await p.touchscreen.tap(r.x, r.y); await sleep(500); return true;
}
const snapState = p => ev(p, 'JSON.stringify({ n: bodies.length, score, roundCoins, H, cur: current, nxt: next, b: bodies.map(B => [B.tier, B.x, B.y, B.a]) })');
// zwei gleiche Früchte nebeneinander fallen lassen -> Fusion (Münzen ab Apfel)
const mergePair = async (p, tier, x) => { await ev(p, 'spawnBody(' + tier + ', ' + x + ', H - 200, 0, 0, false); spawnBody(' + tier + ', ' + (x + 4) + ', H - 330, 0, 0, false);'); await sleep(1500); };
(async () => {
  await L.reset();
  const b = await L.chromium.launch();
  let A = await open(b, { dev: 'iphone', name: 'Anna' });
  const uid = (await st(A)).uid;
  const w0 = await L.dbGet('wallets/' + uid); w0.g = 6; await L.put('wallets/' + uid, w0); await ev(A, 'Wallet.sync()'); await sleep(600);
  // ---------- 1. Pause -> Speichern & verlassen -> Fortsetzen ----------
  await tap(A, '#btnPlay'); await sleep(500);
  await L.drops(A, 5); await mergePair(A, 4, 120); await mergePair(A, 5, 260);
  const mid = await ev(A, '({ coins, roundCoins, score, merges: Stats.buf.merges || 0, srvC: Wallet.srv.c })');
  ok(mid.roundCoins > 0 && mid.merges >= 2, 'Runde läuft: Münzen und Fusionen in der Runde', mid);
  await tap(A, '#btnPause');
  ok(await ev(A, 'state === "paused"') && await A.isVisible('#btnLeave'), 'Pause-Menü mit „Speichern & verlassen“');
  const s1 = await snapState(A);
  await tap(A, '#btnLeave'); await sleep(900);
  let m = await ev(A, '({ state, live: Save.live, has: !!Save.cur, cont: !document.getElementById("btnCont").classList.contains("gone"), info: document.getElementById("contInfo").textContent, buf: Object.keys(Stats.buf).length, play: document.getElementById("playLbl").textContent })');
  ok(m.state === 'menu' && !m.live && m.has && m.cont && /Klassisch · [0-9.,]+( (Mio|Mrd|Bio|Brd)\.)? Punkte?/.test(m.info) && m.play === 'NEUES SPIEL', 'Hauptmenü: „Fortsetzen“ mit Modus und Punktestand', m);
  let g = await L.dbGet('games/' + uid);
  ok(g && g.v === 3 && g.m === 0 && g.s === Math.min(1e9, JSON.parse(s1).score) && g.z.length > 500 && g.t > 1e12, 'Datenbank: games/<uid> gespeichert (Punkte ' + (g && g.s) + ', z ' + (g && g.z.length) + ' Zeichen)');
  ok((await L.dbGet('sessions/' + uid)).g === false, 'Sitzung: g = false (Runde ruht)');
  const cLeft = await ev(A, 'coins');
  await tap(A, '#btnCont'); await sleep(900);
  ok(await ev(A, 'state === "paused" && Save.live') && await A.isVisible('#btnResume') && (await snapState(A)) === s1, 'Fortsetzen: Runde im Pause-Zustand, Früchte/Punkte/Münzen der Runde unverändert');
  ok(await ev(A, 'coins') === cLeft && await ev(A, '(Stats.buf.merges || 0)') === mid.merges, 'nichts doppelt: Guthaben unverändert, Runden-Statistik wieder im Zwischenspeicher (' + mid.merges + ' Fusionen)');
  await tap(A, '#btnResume'); await sleep(400);
  ok(await ev(A, 'state === "playing"') && (await L.dbGet('sessions/' + uid)).g === true, '„Weiter“ spielt weiter (g = true)');
  // ---------- 2. Tab mitten im Spiel schließen = pausiert ----------
  await mergePair(A, 4, 200); await L.drops(A, 2);
  await sleep(300);
  const s2 = JSON.parse(await snapState(A)), c2 = await ev(A, 'coins'), rc2 = s2.roundCoins;
  const ctxA = A.ctx; await A.close(); await sleep(700);
  g = await L.dbGet('games/' + uid);
  ok(g && g.s === Math.min(1e9, s2.score) && (await L.dbGet('sessions/' + uid)).t === 0, 'Tab geschlossen: Spielstand in der Datenbank (Punkte ' + s2.score + '), Sperre freigegeben');
  const wSrv = await L.dbGet('wallets/' + uid);
  ok(wSrv.c === c2, 'Tab geschlossen: Münzen der Runde beim Schließen gespeichert (Server ' + wSrv.c + ' = Anzeige ' + c2 + ')');
  A = await open(b, { ctx: ctxA, wait: 2500 });
  m = await ev(A, '({ state, has: !!Save.cur, cont: !document.getElementById("btnCont").classList.contains("gone"), info: document.getElementById("contInfo").textContent, coins })');
  ok(m.state === 'menu' && m.cont && m.info.indexOf(await ev(A, 'fmt(' + s2.score + ')')) >= 0 && m.coins === c2, 'neu geöffnet: Hauptmenü mit „Fortsetzen“ (' + m.info + '), kein automatisches Game over, Guthaben gleich', m);
  await tap(A, '#btnCont'); await sleep(900);
  const r2 = JSON.parse(await snapState(A));
  ok(await ev(A, 'state === "paused"') && r2.score === s2.score && r2.roundCoins === rc2 && r2.n === s2.n, 'Fortsetzen öffnet die Runde im Pause-Zustand (Punkte ' + r2.score + ', ' + r2.n + ' Früchte)');
  // ---------- 3. anderes Gerät setzt fort ----------
  const s3 = await snapState(A);
  await A.close(); await sleep(700);
  const B = await open(b, { dev: 'pc', uid, wait: 2800 });
  m = await ev(B, '({ k: Konto.state, state, cont: !document.getElementById("btnCont").classList.contains("gone"), info: document.getElementById("contInfo").textContent, coins, isPc, H })');
  ok(m.k === 'held' && m.cont && m.coins === c2, 'anderes Gerät (PC, gleiches Konto): „Fortsetzen“ aus dem Konto (' + m.info + '), Guthaben ' + m.coins, m);
  await B.screenshot({ path: 'konto/flow_pc_menu.png' });
  await B.click('#btnCont', { force: true }); await sleep(1000);
  const r3 = await snapState(B);
  ok(r3 === s3 && await ev(B, 'state === "paused"'), 'anderes Gerät: Früchte (Stufe, Lage, Drehung), Punkte, Münzen der Runde und Glashöhe exakt wie auf dem ersten Gerät (H ' + JSON.parse(r3).H + ' statt PC-Höhe 520)');
  await B.screenshot({ path: 'konto/flow_pc_pause.png' });
  await B.click('#btnResume', { force: true }); await sleep(600);
  await mergePair(B, 4, 150);
  // ---------- 4. Rundenende löscht den Stand; nichts doppelt ----------
  const before = await ev(B, '({ coins, roundCoins, score, basePts, merges: Stats.buf.merges || 0 })');
  const stats0 = (await L.dbGet('wallets/' + uid + '/stats')) || {};
  await ev(B, 'beginEnding()'); await sleep(5500);
  const over = await ev(B, '({ state, coins, roundCoins, has: !!Save.cur, live: Save.live })');
  const bonus = Math.floor(before.basePts / 100);   // Rundenbonus aus den Grundpunkten (seit -91)
  ok(over.state === 'over' && !over.has && !over.live && over.coins === before.coins + bonus, 'Rundenende: Spielstand lokal gelöscht, Rundenbonus genau einmal (' + bonus + ')', over);
  await sleep(1500);
  const wEnd = await L.dbGet('wallets/' + uid), stats1 = wEnd.stats || {};
  ok(await L.dbGet('games/' + uid) === undefined || await L.dbGet('games/' + uid) === null, 'Rundenende: Spielstand in der Datenbank gelöscht');
  ok(wEnd.c === over.coins, 'Münzen im Konto = Anzeige (' + wEnd.c + '): Start 50 + Runde ' + over.roundCoins + ', nichts doppelt');
  ok(wEnd.c === 50 + over.roundCoins, 'Münzen im Konto = Startguthaben + Münzen der Runde (über drei Unterbrechungen und zwei Geräte)', { c: wEnd.c, round: over.roundCoins });
  ok((stats1.merges || 0) - (stats0.merges || 0) === before.merges && (stats1.games || 0) - (stats0.games || 0) === 1 && (stats0.merges || 0) === 0, 'Statistik: Fusionen der Runde genau einmal gezählt (' + before.merges + '), 1 Spiel', { vorher: stats0, nachher: { merges: stats1.merges, games: stats1.games } });
  await B.click('#btnHome2', { force: true }); await sleep(700);
  ok(await ev(B, 'document.getElementById("btnCont").classList.contains("gone") && document.getElementById("playLbl").textContent === "SPIELEN"'), 'Hauptmenü ohne „Fortsetzen“');
  await B.close(); await sleep(700); await B.ctx.close();
  // ---------- 5. Extra-Leben-Angebot fortsetzbar ----------
  A = await open(b, { ctx: ctxA, wait: 2500 });
  ok((await st(A)).k === 'held' && await ev(A, '!Save.cur'), 'erstes Gerät wieder geöffnet: berechtigt; sein veralteter lokaler Stand (Runde wurde auf dem PC beendet) ist verworfen');
  await ev(A, 'startClassic()'); await L.drops(A, 3);
  // große Früchte verschiedener Stufen (verschmelzen nicht) stapeln, bis das Glas überläuft
  let dt = -1;
  for (let i = 0; i < 40 && dt < 0; i++) { await ev(A, 'if (state === "playing") spawnBody([8, 6, 7, 5][' + (i % 4) + '], ' + (90 + (i * 97) % 220) + ', 20, 0, 0, false)'); if (i % 3 === 2) await ev(A, 'held.appear = 1; cooldown = 0; heldVisible = true; tryDrop()'); dt = await until(A, 'state === "revive"', 900, 150); }   // „Letzter Zug“ braucht einen Wurf
  ok(dt >= 0, 'Glas übergelaufen: Extra-Leben-Angebot', dt >= 0 ? undefined : await ev(A, '({ state, n: bodies.length, grace, overMax, k: Konto.state, lock: scrLock.classList.contains("show"), revives, daily: !!daily })'));
  await sleep(2500);
  const rev0 = await ev(A, '({ reviveT, gems, roundGems, score, n: bodies.length })');
  await A.close(); await sleep(600);
  A = await open(b, { ctx: ctxA, wait: 2500 });
  ok(await ev(A, 'state === "menu" && !document.getElementById("btnCont").classList.contains("gone")'), 'im Angebot geschlossen: „Fortsetzen“ im Hauptmenü');
  await sleep(3000);
  await tap(A, '#btnCont'); await sleep(900);
  ok(await ev(A, 'state === "paused" && Save.after === "revive"'), 'Fortsetzen: Pause; das Angebot wartet');
  await tap(A, '#btnResume'); await sleep(700);
  const rev1 = await ev(A, '({ state, reviveT, show: document.getElementById("scrRevive").classList.contains("show"), gems })');
  ok(rev1.state === 'revive' && rev1.show && rev1.reviveT <= rev0.reviveT + 0.01 && rev1.reviveT > rev0.reviveT - 1.5, '„Weiter“: Extra-Leben-Angebot wieder offen, die Zeit stand (vorher ' + rev0.reviveT.toFixed(1) + ' s, jetzt ' + rev1.reviveT.toFixed(1) + ' s)', rev1);
  await A.screenshot({ path: 'konto/flow_revive.png' });
  await tap(A, '#btnRevive'); await sleep(1500);
  // Juwelen: Stand vorher + in der Runde seither verdiente (große Fusionen) − 1 für das Extra-Leben
  const rev2 = await ev(A, '({ state, revives, gems, roundGems })');
  ok(rev2.state === 'playing' && rev2.revives === 1 && rev2.gems === rev0.gems + (rev2.roundGems - rev0.roundGems) - 1, 'Extra-Leben gekauft: genau 1 Juwel abgebucht, Runde läuft', rev2);
  await ev(A, 'pause()'); await sleep(1500);
  const rev3 = await ev(A, '({ gems, roundGems })');
  ok((await L.dbGet('wallets/' + uid + '/g')) === rev3.gems && rev3.gems === rev0.gems + (rev3.roundGems - rev0.roundGems) - 1, 'Konto: genau 1 Juwel abgebucht (Konto ' + rev3.gems + ')');
  await ev(A, 'resume()');
  // danach geschlossen und fortgesetzt: nicht noch einmal abgebucht
  await sleep(2500); await A.close(); await sleep(600);
  A = await open(b, { ctx: ctxA, wait: 2500 });
  await tap(A, '#btnCont'); await sleep(800); await tap(A, '#btnResume'); await sleep(800);
  const rev4 = await ev(A, '({ revives, gems, roundGems })');
  ok(rev4.revives === 1 && rev4.gems === rev0.gems + (rev4.roundGems - rev0.roundGems) - 1, 'nach erneutem Schließen/Fortsetzen: Extra-Leben nicht doppelt abgebucht (1 Leben verbraucht, Juwelen ' + rev4.gems + ')', rev4);
  // ---------- 6. Rückfragen im Pause-Menü und bei neuem Spiel ----------
  await ev(A, 'setTimeout(() => { score = 4321; }, 0)'); await sleep(200);
  await tap(A, '#btnPause');
  await tap(A, '#btnHome1');
  ok(await ev(A, 'state === "paused"') && (await A.textContent('#btnHome1 span')) === 'Sicher?' && /wirklich beenden/.test(await A.textContent('#pauseHint')), '„Beenden“: erst Rückfrage („Sicher?“), Runde läuft noch');
  await A.screenshot({ path: 'konto/flow_sicher.png' });
  await sleep(4300);
  ok((await A.textContent('#btnHome1 span')) === 'Beenden', 'Rückfrage verfällt nach 4 s');
  await tap(A, '#btnRestart');
  ok(await ev(A, 'state === "paused"') && (await A.textContent('#restartLbl')) === 'Sicher?', '„Neu starten“: erst Rückfrage');
  await tap(A, '#btnLeave'); await sleep(900);
  ok(await ev(A, 'state === "menu" && !!Save.cur'), 'Speichern & verlassen (Punkte 4.321)');
  const best0 = await ev(A, 'best');
  await tap(A, '#btnPlay');
  ok(await A.isVisible('#scrAsk.show') && /4\.321/.test(await A.textContent('#askInfo')) && await ev(A, 'state === "menu" && !!Save.cur'), 'Neues Spiel bei vorhandenem Spielstand: Rückfrage „Gespeicherte Runde verwerfen?“', await A.textContent('#askInfo'));
  await A.screenshot({ path: 'konto/flow_ask.png' });
  await tap(A, '#btnAskBack');
  ok(!(await A.isVisible('#scrAsk.show')) && await ev(A, 'state === "menu" && !!Save.cur'), '„Abbrechen“: Spielstand bleibt');
  await tap(A, '#btnPlay'); await tap(A, '#btnAskCont'); await sleep(700);
  ok(await ev(A, 'state === "paused" && score === 4321'), 'Rückfrage „Fortsetzen“: Runde geladen');
  await tap(A, '#btnLeave'); await sleep(800);
  await tap(A, '#btnPlay'); await tap(A, '#btnAskNew'); await sleep(900);
  const nw = await ev(A, '({ state, score, best, n: bodies.length, live: Save.live })');
  ok(nw.state === 'playing' && nw.score === 0 && nw.best === Math.max(best0, 4321), '„Verwerfen & neu“: neue Runde, Rekord der verworfenen Runde bleibt (' + nw.best + ')', nw);
  await sleep(1500);
  g = await L.dbGet('games/' + uid);
  ok(!g || g.s === 0, 'Datenbank: alter Spielstand ersetzt');
  await tap(A, '#btnPause'); await tap(A, '#btnHome1'); await tap(A, '#btnHome1'); await sleep(900);
  ok(await ev(A, 'state === "menu" && !Save.cur && !Save.live'), '„Beenden“ zweimal getippt: Runde beendet, nichts gespeichert');
  await sleep(1200);
  ok(!(await L.dbGet('games/' + uid)), 'Datenbank: Spielstand gelöscht');
  // ---------- 7. Challenge: Versuch zählt nicht erneut, Zeit steht, Stand vom Vortag wird verworfen ----------
  await ev(A, 'openDaily()'); await sleep(700);
  await tap(A, '#btnDailyPlay'); await sleep(900);
  const day = await ev(A, 'Daily.day');
  ok(await ev(A, 'state === "playing" && !!daily') && (await L.dbGet('tries/' + uid + '/' + day + '/n')) === 1, 'Challenge gestartet: 1 Versuch gezählt');
  await L.drops(A, 4); await sleep(600);
  await tap(A, '#btnPause'); const dT = await ev(A, 'daily.t');
  await tap(A, '#btnLeave'); await sleep(3200);
  m = await ev(A, '({ info: document.getElementById("contInfo").textContent, left: Daily.triesLeft() })');
  ok(/^Challenge · /.test(m.info) && m.left === 4, 'Challenge gespeichert: „Fortsetzen“ zeigt den Modus-Wert (' + m.info + '), 4 Versuche übrig', m);
  await ev(A, 'openDaily()'); await sleep(700);
  ok((await A.textContent('#dPlayLbl')) === 'Fortsetzen', 'Challenge-Bildschirm: Knopf heißt „Fortsetzen“');
  await A.screenshot({ path: 'konto/flow_daily.png' });
  await tap(A, '#btnDailyPlay'); await sleep(900);
  ok(await ev(A, 'state === "paused" && !!daily && Daily.triesLeft() === 4') && Math.abs(await ev(A, 'daily.t') - dT) < 1e-9 && (await L.dbGet('tries/' + uid + '/' + day + '/n')) === 1, 'Fortsetzen der Challenge: kein neuer Versuch, die Zeit stand (' + dT.toFixed(2) + ' s)');
  await tap(A, '#btnLeave'); await sleep(900);
  // klassisches Spiel starten, obwohl eine Challenge-Runde gespeichert ist -> Rückfrage
  await tap(A, '#btnPlay');
  ok(await A.isVisible('#scrAsk.show') && /^Challenge/.test(await A.textContent('#askInfo')), 'klassisches Spiel bei gespeicherter Challenge-Runde: Rückfrage');
  await tap(A, '#btnAskBack');
  // Stand auf „gestern“ umdatieren (lokal und im Konto) und neu laden
  await A.evaluate(() => { const r = JSON.parse(localStorage.getItem('fruchtfusion.game')); r.g.d -= 1; localStorage.setItem('fruchtfusion.game', JSON.stringify(r)); });
  const gs = await L.dbGet('games/' + uid); gs.d -= 1; await L.put('games/' + uid, gs);
  await ev(A, 'Save.live = false; Save.cur = null; Save.store = () => {}');   // diese Seite soll beim Schließen nichts mehr sichern
  await A.close(); await sleep(500);
  A = await open(b, { ctx: ctxA, wait: 2800 });
  m = await ev(A, '({ has: !!Save.cur, cont: !document.getElementById("btnCont").classList.contains("gone"), toast: document.getElementById("toast").textContent })');
  ok(!m.has && !m.cont && /Challenge ist vorbei/.test(m.toast), 'Challenge-Stand vom Vortag: mit Hinweis verworfen', m);
  await sleep(3000);
  ok(!(await L.dbGet('games/' + uid)), 'Datenbank: Challenge-Stand vom Vortag gelöscht', await ev(A, '({ del: Save.del, pushed: Save.pushed, cur: !!Save.cur, k: Konto.state, off: Konto.gameOff })'));
  // ---------- 8. Runde in der Auflösung geschlossen: Ergebnis beim Fortsetzen, Bonus genau einmal ----------
  await ev(A, 'startClassic(); setTimeout(() => { score = 900; basePts = 900; }, 0)'); await L.drops(A, 3); await sleep(500);
  const cE = await ev(A, 'coins');
  await ev(A, 'beginEnding()'); await sleep(400);
  await A.close(); await sleep(600);
  A = await open(b, { ctx: ctxA, wait: 2500 });
  ok(await ev(A, '!!Save.cur && coins === ' + cE), 'in der Auflösung geschlossen: Spielstand da, Bonus noch nicht gutgeschrieben');
  await tap(A, '#btnCont'); await sleep(800); await tap(A, '#btnResume'); await sleep(5500);
  const e1 = await ev(A, '({ state, coins, has: !!Save.cur })');
  ok(e1.state === 'over' && e1.coins === cE + 9 && !e1.has, 'Fortsetzen -> „Weiter“: direkt zum Ergebnis, Rundenbonus genau einmal (+9)', e1);
  await sleep(1500);
  ok((await L.dbGet('wallets/' + uid + '/c')) === cE + 9 && !(await L.dbGet('games/' + uid)), 'Konto: Münzen ' + (cE + 9) + ', Spielstand gelöscht');
  // ---------- 9. Absturz: lokaler Stand älter als die Gutschrift -> beim Nachspielen nichts doppelt ----------
  await ev(A, 'goToMenu(); startClassic()'); await sleep(300);
  await mergePair(A, 4, 120);
  await ev(A, 'Save.local(); window.__alt = JSON.stringify(Save.cur)');
  const cOld = await ev(A, '({ coins, roundCoins })');
  await mergePair(A, 5, 260); await sleep(3600);
  const cNew = await ev(A, '({ coins, roundCoins })');
  ok(cNew.roundCoins > cOld.roundCoins && (await L.dbGet('wallets/' + uid + '/c')) === cNew.coins, 'weitere Münzen verdient und im Konto gespeichert (' + cOld.roundCoins + ' -> ' + cNew.roundCoins + ')');
  // „Absturz“: gesichert ist nur der ältere Stand (ohne die letzte Gutschrift)
  await ev(A, 'Save.cur = JSON.parse(window.__alt); Save.live = false; Save.store(); Save.store = () => {}; Save.snap = () => null; Save.needPush = () => false');
  await L.put('games/' + uid, Object.assign({ t: Date.now(), w: 'AAAAAAAAAAAA' }, JSON.parse(await A.evaluate(() => window.__alt))));
  await A.evaluate(() => { const r = JSON.parse(localStorage.getItem('fruchtfusion.game')); r.p = { id: r.g.id, n: r.g.n, w: 'AAAAAAAAAAAA' }; localStorage.setItem('fruchtfusion.game', JSON.stringify(r)); });
  await A.close(); await sleep(500);
  A = await open(b, { ctx: ctxA, wait: 2500 });
  await tap(A, '#btnCont'); await sleep(800); await tap(A, '#btnResume'); await sleep(500);
  ok(await ev(A, 'roundCoins') === cOld.roundCoins && await ev(A, 'coins') === cNew.coins, 'älterer Stand fortgesetzt: Rundenstand ' + cOld.roundCoins + ', Guthaben unverändert ' + cNew.coins);
  await mergePair(A, 5, 260);
  const cRe = await ev(A, '({ coins, roundCoins })');
  ok(cRe.roundCoins === cNew.roundCoins && cRe.coins === cNew.coins, 'dieselbe Fusion nachgespielt: in der Runde wieder ' + cRe.roundCoins + ', aber nicht noch einmal gutgeschrieben (Guthaben ' + cRe.coins + ')', cRe);
  await mergePair(A, 4, 150);
  const cMore = await ev(A, '({ coins, roundCoins })');
  ok(cMore.coins - cNew.coins === cMore.roundCoins - cNew.roundCoins && cMore.roundCoins > cNew.roundCoins, 'darüber hinaus Verdientes wird normal gutgeschrieben (+' + (cMore.coins - cNew.coins) + ')', cMore);
  ok(A.errs.length === 0, 'keine Seitenfehler');
  console.log('FAILS: ' + L.fails());
  await b.close(); process.exit(L.fails() ? 1 : 0);
})();
