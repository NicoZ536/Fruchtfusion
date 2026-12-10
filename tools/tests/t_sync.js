// Sofort speichern: Änderung -> Schreibvorgang binnen 1 s; Einstellungen und Merker im Konto (zweites Gerät); Pause/Hintergrund sofort;
// Schreibvorgang ohne Antwort wird nicht doppelt gutgeschrieben; Schreibvorgänge je Minute (Menü, Runde, Kisten). node daily/t_sync.js
const L = require('./t_konto_lib.js'); const { sleep, ok, ev, open, st, until, MOCK } = L;
// wartet, bis ein Wert in der Datenbank die Bedingung erfüllt; liefert ms oder -1
async function dbUntil(path, f, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f(await L.dbGet(path))) return Date.now() - t0; await sleep(40); } return -1; }
(async () => {
  await L.reset();
  const b = await L.chromium.launch();
  let A = await open(b, { dev: 'iphone', name: 'Anna' });
  const uid = (await st(A)).uid, ctxA = A.ctx;
  await sleep(600);
  // ---------- 1. Änderung -> Schreibvorgang binnen 1 s ----------
  let c0 = await L.dbGet('wallets/' + uid + '/c');
  await ev(A, 'Wallet.earn(10, 0)');
  let dt = await dbUntil('wallets/' + uid + '/c', v => v === c0 + 10, 3000);
  ok(dt >= 0 && dt < 1000, 'Münzen verdient (Menü): im Konto nach ' + dt + ' ms');
  const w = await L.dbGet('wallets/' + uid); w.c = 500; await L.put('wallets/' + uid, w); await ev(A, 'Wallet.sync()'); await sleep(500);
  await A.click('#btnShop', { force: true }); await sleep(600);
  await A.click('#shopList .buy[data-id=swap]', { force: true });
  dt = await dbUntil('wallets/' + uid + '/i/swap', v => v === 1, 3000);
  ok(dt >= 0 && dt < 1000, 'Power-up gekauft (Shop): im Konto nach ' + dt + ' ms');
  await ev(A, 'closeShop()'); await sleep(400);
  // fünf Änderungen kurz hintereinander: gebündelt, kein Schreib-Sturm
  let n0 = await L.logLen();
  await ev(A, 'for (let i = 0; i < 5; i++) Wallet.earn(1, 0)'); await sleep(1500);
  let wr = (await L.logFrom(n0)).filter(l => L.isWrite(l) && l.indexOf('wallets/') > 0);
  ok(wr.length === 1 && (await L.dbGet('wallets/' + uid + '/c')) === 500 - 25 + 5, 'fünf Änderungen in einem Zug: ein Schreibvorgang (gebündelt)', { n: wr.length });
  // ---------- 2. Einstellungen und Merker im Konto ----------
  await A.click('#btnSound3', { force: true }); await sleep(500);
  await A.click('#tgMusic', { force: true });   // Musik aus
  dt = await dbUntil('prefs/' + uid + '/mo', v => v === false, 3000);
  ok(dt >= 0 && dt < 1000, 'Musik aus (Einstellungen): im Konto nach ' + dt + ' ms');
  await ev(A, 'Sound.setAudio("s", true, 0.35); Sound.setAudio("v", false); updateSoundUi()');
  dt = await dbUntil('prefs/' + uid, v => v && v.sv === 35 && v.vo === false, 3000);
  ok(dt >= 0 && dt < 1000, 'Lautstärke 35 %, Sprecher aus: im Konto nach ' + dt + ' ms', await L.dbGet('prefs/' + uid));
  n0 = await L.logLen();
  await ev(A, 'for (let i = 0; i < 30; i++) setTimeout(() => Sound.setAudio("s", true, (40 + i) / 100), i * 30)'); await sleep(2200);   // Regler ziehen
  wr = (await L.logFrom(n0)).filter(l => L.isWrite(l) && l.indexOf('prefs/' + uid + '/sv') > 0);
  ok(wr.length >= 1 && wr.length <= 3 && (await L.dbGet('prefs/' + uid + '/sv')) === 69, 'Regler gezogen (30 Zwischenwerte in 0,9 s): ' + wr.length + ' Schreibvorgänge, Endwert 69 im Konto');
  await ev(A, 'closeSndPop(); openDaily()'); await sleep(900);
  const day = await ev(A, 'Daily.day');
  ok((await L.dbGet('prefs/' + uid + '/ds')) === day, 'gesehener Hinweis (Challenge des Tages geöffnet): Merker ds im Konto');
  await ev(A, 'closeDaily(); Crates.markSeen(7)'); await sleep(900);
  ok((await L.dbGet('prefs/' + uid + '/cs')) === 7, 'gesehene Kisten-Funde: Merker cs im Konto');
  const pA = await L.dbGet('prefs/' + uid);
  ok(pA.mo === false && pA.so === true && pA.sv === 69 && pA.vo === false && pA.hp === true && pA.dh >= day && pA.ds === day && pA.cs === 7 && typeof pA.t === 'number', 'prefs/<uid> vollständig (Ton, Vibration, Merker)', pA);
  await A.close(); await sleep(700);
  // zweites Gerät: Einstellungen erscheinen
  const B = await open(b, { dev: 'pc', uid, wait: 2500 });
  let pb = await ev(B, '({ p: Sound.pref, ds: Store.get(KEY_DAILY_SEEN, ""), cs: Crates.seen, k: Konto.state, mus: document.getElementById("tgMusic").getAttribute("aria-pressed"), val: document.getElementById("valSfx").textContent, chk: document.getElementById("chkVoice").checked })');
  ok(pb.k === 'held' && pb.p.mOn === false && pb.p.sVol === 0.69 && pb.p.vOn === false && pb.ds === String(day) && pb.cs === 7 && pb.mus === 'false' && pb.val === '69 %' && pb.chk === false, 'zweites Gerät (PC): Einstellungen und Merker aus dem Konto übernommen und angezeigt', pb);
  await ev(B, 'Sound.setAudio("m", true, 0.5)'); await sleep(900);
  await B.close(); await sleep(700);
  A = await open(b, { ctx: ctxA, wait: 2500 });
  pb = await ev(A, 'Sound.pref');
  ok(pb.mOn === true && pb.mVol === 0.5 && pb.sVol === 0.69, 'zurück auf dem ersten Gerät: Änderung vom PC übernommen (Musik an, 50 %)', pb);
  // ---------- 3. Pause und Hintergrund: sofort ----------
  await ev(A, 'startClassic()'); await L.drops(A, 4); await sleep(300);
  await ev(A, 'spawnBody(4, 150, H - 200, 0, 0, false); spawnBody(4, 154, H - 330, 0, 0, false)'); await sleep(1300);
  let seq = await ev(A, 'Save.seq');
  await ev(A, 'pause()');
  dt = await dbUntil('games/' + uid, v => v && v.n > seq, 3000);
  const cc = await ev(A, 'coins');
  ok(dt >= 0 && dt < 1000 && (await L.dbGet('wallets/' + uid + '/c')) === cc, 'Pause: Spielstand und Münzen im Konto nach ' + dt + ' ms');
  await ev(A, 'resume()'); await L.drops(A, 2);
  await ev(A, 'spawnBody(5, 250, H - 200, 0, 0, false); spawnBody(5, 254, H - 330, 0, 0, false)'); await sleep(1300);
  seq = await ev(A, 'Save.seq'); const c1 = await ev(A, 'coins');
  await A.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
  dt = await dbUntil('games/' + uid, v => v && v.n > seq, 3000);
  ok(dt >= 0 && dt < 1000 && (await L.dbGet('wallets/' + uid + '/c')) === c1 && await ev(A, 'state === "paused"'), 'Wechsel in den Hintergrund: pausiert, Spielstand und Münzen im Konto nach ' + dt + ' ms');
  await A.evaluate(() => { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); });
  await sleep(600); await ev(A, 'resume()');
  // ---------- 4. Schreibvorgang ohne Antwort (Netz bricht ab): nicht doppelt ----------
  await ev(A, 'pause()'); await sleep(800);
  const cS = await L.dbGet('wallets/' + uid + '/c');
  let cut = 0;
  await ctxA.route('http://localhost:8791/.json**', async r => { if (r.request().method() === 'PATCH' && cut < 1 && /wallets/.test(r.request().postData() || '')) { cut++; await r.fetch().catch(() => {}); return r.abort(); } return r.continue(); });
  await ev(A, 'Wallet.earn(40, 0)'); await sleep(900);
  ok(cut === 1 && (await L.dbGet('wallets/' + uid + '/c')) === cS + 40 && await ev(A, '!!Wallet.fl && Wallet.q.ec === 40'), 'Schreibvorgang kam an, die Antwort ging verloren (40 Münzen im Konto, hier noch als offen geführt)');
  await ctxA.unroute('http://localhost:8791/.json**');
  dt = await until(A, 'Wallet.q.ec === 0 && !Wallet.fl && !Wallet.busy', 20000, 300);
  ok(dt >= 0 && (await L.dbGet('wallets/' + uid + '/c')) === cS + 40 && await ev(A, 'coins') === cS + 40, 'nächster Abgleich erkennt den angekommenen Schreibvorgang an der Geräte-Kennung: nichts doppelt (Konto ' + (cS + 40) + ', nach ' + (dt / 1000).toFixed(1) + ' s)', { c: await L.dbGet('wallets/' + uid + '/c') });
  await ev(A, 'resume()');
  // ---------- 5. Schreibvorgänge je Minute ----------
  // laufende Runde, 60 s zügiges Spiel mit Fusionen; dabei Alter des Spielstands im Konto messen
  n0 = await L.logLen(); let maxAge = 0, t0 = Date.now(), i = 0;
  while (Date.now() - t0 < 60000) {
    if (i % 3 === 0) await ev(A, 'if (state === "playing") { aimX = ' + (40 + (i * 53) % 320) + '; held.x = aimX; held.appear = 1; cooldown = 0; heldVisible = true; tryDrop(); }');
    if (i % 20 === 10) await ev(A, 'if (state === "playing" && bodies.length < 30) { spawnBody(4, 120, 40, 0, 0, false); spawnBody(4, 124, -80, 0, 0, false); }');
    const g = await L.dbGet('games/' + uid), now = Date.now();
    if (g && i > 12) maxAge = Math.max(maxAge, now - g.t);
    if (await ev(A, 'state === "revive"')) await ev(A, 'giveUp()');
    if (await ev(A, 'state === "over" || state === "menu"')) await ev(A, 'startClassic()');
    await sleep(400); i++;
  }
  let lg = (await L.logFrom(n0));
  const wRound = lg.filter(L.isWrite).length, wWal = lg.filter(l => L.isWrite(l) && l.indexOf('"wallets/') > 0).length, wGame = lg.filter(l => L.isWrite(l) && l.indexOf('"games/') > 0).length;
  ok(wRound <= 36 && wGame >= 10, 'laufende Runde (zügiges Spiel, mehrere Rundenenden und Neustarts): ' + wRound + ' Schreibvorgänge in 60 s (davon ' + wWal + ' mit Geldbörse, ' + wGame + ' mit Spielstand)');
  ok(maxAge <= 6500, 'laufende Runde: Spielstand im Konto höchstens ' + (maxAge / 1000).toFixed(1) + ' s alt (Ziel etwa 5 s)');
  // ruhendes Glas ohne Eingabe: kaum Schreibvorgänge
  await ev(A, 'if (state === "playing") { pause(); goToMenu(); } else if (state !== "menu") goToMenu(); startClassic()'); await L.drops(A, 3); await sleep(8000);
  n0 = await L.logLen(); await sleep(30000);
  lg = await L.logFrom(n0);
  ok(lg.filter(L.isWrite).length <= 6, 'laufende Runde, nichts passiert (30 s): ' + lg.filter(L.isWrite).length + ' Schreibvorgänge (nur Herzschlag)', lg.filter(L.isWrite).map(l => l.slice(0, 40)));
  await ev(A, 'pause(); goToMenu()'); await sleep(1500);
  // Hauptmenü, 60 s nichts tun
  n0 = await L.logLen(); await sleep(60000);
  lg = await L.logFrom(n0);
  const wMenu = lg.filter(L.isWrite).length;
  ok(wMenu >= 6 && wMenu <= 9, 'Hauptmenü ohne Eingabe: ' + wMenu + ' Schreibvorgänge in 60 s (Herzschlag alle 8 s)', lg.filter(l => !/sessions/.test(l)).map(l => l.slice(0, 60)));
  // Kisten öffnen: 5 Kisten nacheinander („Alle öffnen“)
  const w2 = await L.dbGet('wallets/' + uid); w2.crates.k = 5; await L.put('wallets/' + uid, w2); await ev(A, 'Wallet.sync()'); await sleep(600);
  await A.click('#btnCrates', { force: true }); await sleep(900);
  n0 = await L.logLen(); t0 = Date.now();
  await A.click('#btnCrAll', { force: true });
  dt = await dbUntil('wallets/' + uid + '/crates/k', v => v === 0, 30000);
  await sleep(2000);
  lg = await L.logFrom(n0);
  const wCr = lg.filter(l => L.isWrite(l) && l.indexOf('"wallets/') > 0).length;
  // Vergleich: Stand -84 braucht für dieselben 5 Kisten 10 Schreibvorgänge der Geldbörse (je Kiste Öffnen + Statistik), gemessen mit konto/base_crates.js
  ok(dt >= 0 && wCr >= 5 && wCr <= 11 && lg.filter(L.isWrite).length <= 16, '5 Kisten „Alle öffnen“: ' + wCr + ' Schreibvorgänge der Geldbörse (wie in -84: 10) in ' + (dt / 1000).toFixed(1) + ' s, insgesamt ' + lg.filter(L.isWrite).length + ' (mit Herzschlag und Merker)');
  // ---------- 6. Seite neu laden direkt nach einer Änderung: beim Schließen abgeschickt (keepalive), danach nicht noch einmal gutgeschrieben ----------
  await ev(A, 'closeCrates()'); await sleep(1500);
  const cR = await L.dbGet('wallets/' + uid + '/c');
  ok(await ev(A, 'coins === ' + cR + ' && !Wallet.pending()'), 'vor dem Neuladen: alles gespeichert (Konto ' + cR + ')');
  await ev(A, 'Wallet.earn(33, 0)');           // noch nicht übertragen (Bündelung 0,3 s) …
  n0 = await L.logLen();
  await A.reload(); await sleep(4500);         // … wird beim Schließen der Seite abgeschickt; die Antwort sieht die alte Seite nicht mehr
  lg = (await L.logFrom(n0)).filter(l => L.isWrite(l) && l.indexOf('"wallets/') > 0);
  const rl = await ev(A, '({ coins, fl: !!Wallet.fl, ec: Wallet.q.ec, k: Konto.state })');
  ok((await L.dbGet('wallets/' + uid + '/c')) === cR + 33 && rl.coins === cR + 33 && !rl.fl && rl.ec === 0 && rl.k === 'held', 'Neuladen direkt nach einer Änderung: 33 Münzen genau einmal im Konto (' + (cR + 33) + '), ' + lg.length + ' Schreibvorgang der Geldbörse', rl);
  ok(A.errs.length === 0, 'keine Seitenfehler');
  console.log('FAILS: ' + L.fails());
  await b.close(); process.exit(L.fails() ? 1 : 0);
})();
