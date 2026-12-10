// Sitzungs-Sperre: nur ein Gerät je Konto gleichzeitig (auch im Hauptmenü). node daily/t_lock.js
const L = require('./t_konto_lib.js'); const { sleep, ok, ev, open, st, until, MOCK } = L;
const rest = async (method, path, tok, body) => { const r = await fetch(MOCK + '/' + path + '.json?auth=' + tok, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) }); return { s: r.status, j: await r.json().catch(() => null) }; };
const TS = { '.sv': 'timestamp' };
(async () => {
  await L.reset();
  const b = await L.chromium.launch();
  // ---------- 1. zweites Gerät im Hauptmenü ausgesperrt ----------
  const A = await open(b, { dev: 'iphone', name: 'Anna' });
  await ev(A, 'Wallet.earn(120, 0)'); await sleep(900);
  const a0 = await st(A); const uid = a0.uid;
  ok(a0.k === 'held' && !a0.lock && !a0.block, 'A: Sperre gehalten, Menü frei', a0);
  const s0 = await L.dbGet('sessions/' + uid);
  ok(s0 && s0.s === a0.sid && s0.d === a0.dev && s0.g === false && s0.t > 1e12 && s0.a > 1e12, 'Datenbank: sessions/<uid> = { s, d, t, g, a }', s0);
  let n0 = await L.logLen();
  const B = await open(b, { dev: 'pc', uid, wait: 2500 });
  const b0 = await st(B);
  ok(b0.k === 'locked' && b0.lock && b0.hold && !b0.here, 'B (anderes Gerät, gleiches Konto): Vollbild-Hinweis, Musik aus, kein „Hier weiterspielen“', b0);
  ok(await B.evaluate(() => { const r = document.getElementById('btnPlay').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && !!e.closest('#scrLock'); }), 'B: Hauptmenü nicht bedienbar (Hinweis liegt darüber)');
  ok((await B.textContent('#lockLead')).indexOf('anderen Gerät aktiv') > 0, 'B: Text „Dein Konto ist gerade auf einem anderen Gerät aktiv.“', await B.textContent('#lockLead'));
  await B.screenshot({ path: 'konto/lock_pc.png' });
  // B versucht alles Mögliche zu schreiben
  await ev(B, 'Wallet.earn(999, 0); Wallet.sync(); Prefs.touch("mo"); Konto.beat(); Daily.pushTries({ n: 1, a: 5, z: 0 }); Rank.sync(); Daily.sync(); SrvTime.ping(); Wallet.schedule(10)'); await sleep(9000);
  let lg = await L.logFrom(n0);
  const wB = lg.filter(l => L.isWrite(l) && l.indexOf(a0.sid) < 0), wA = lg.filter(l => L.isWrite(l) && l.indexOf(a0.sid) >= 0);
  ok(wB.length === 0 && wA.length >= 1, 'ausgesperrtes Gerät schreibt nichts (11 s, Schreibvorgänge am Test-Server: B ' + wB.length + ', A ' + wA.length + ' Herzschläge)', wB.slice(0, 3));
  ok(lg.filter(l => /^DENY (PUT|PATCH)/.test(l)).length <= 1, 'B: höchstens ein abgelehnter Schreibversuch (der erste beim Start), danach nur Lese-Abfragen', lg.filter(l => /^DENY/.test(l)));
  const c0 = await L.dbGet('wallets/' + uid + '/c');
  // B umgeht die eigene Sperre (manipuliert): der Server lehnt das Mehrfach-Update ab, weil die Sitzung nicht passt
  await ev(B, 'Konto.state = "held"; Wallet.earn(5, 0); Wallet.sync()'); await sleep(1500);
  ok(await L.dbGet('wallets/' + uid + '/c') === c0 && (await st(B)).k === 'locked', 'B manipuliert (hält sich für berechtigt): Server lehnt Geldbörse + Sitzung zusammen ab, B wieder ausgesperrt', { c: await L.dbGet('wallets/' + uid + '/c') });
  // ---------- 2. Übernahme sofort nach Schließen von A ----------
  await ev(A, 'Wallet.earn(30, 0)'); await sleep(700);
  const cA = (await st(A)).coins;
  let t0 = Date.now(); await A.close();
  let dt = await until(B, 'Konto.state === "held" && !scrLock.classList.contains("show")', 12000);
  const b1 = await st(B);
  ok(dt >= 0 && dt < 6500, 'A geschlossen: B übernimmt sofort (' + dt + ' ms, Abfrage alle 4 s)', b1);
  await sleep(1200);
  const b1b = await st(B);
  ok(b1b.coins === cA + 5 + 999 && !b1b.block && !b1b.hold, 'B: frisch geladen (Münzen von A: ' + cA + ', dazu die eigenen vorgemerkten 999 + 5), Musik wieder an', b1b);
  // ---------- 3. Übernahme nach Absturz (kein pagehide) nach ~25 s ----------
  const A2 = await open(b, { dev: 'iphone', uid, name: 'Anna', wait: 2500 });
  ok((await st(A2)).k === 'locked', 'A (neu geöffnet): ausgesperrt, B ist aktiv');
  await A2.screenshot({ path: 'konto/lock_iphone.png' });
  await B.ctx.route('http://localhost:8791/**', r => r.abort());   // B „stürzt ab“: kein Herzschlag, keine Freigabe
  t0 = Date.now();
  dt = await until(A2, 'Konto.state === "held"', 40000, 500);
  ok(dt >= 15000 && dt <= 34000, 'B abgestürzt (ohne Freigabe): A übernimmt nach ' + (dt / 1000).toFixed(1) + ' s (Sperre verwaist nach 25 s)');
  await B.ctx.close();
  // ---------- 4. laufende Runde gewinnt gegen Menü-Gerät ----------
  await ev(A2, 'startClassic()'); await L.drops(A2, 4); await sleep(600);
  ok((await L.dbGet('sessions/' + uid)).g === true, 'A in laufender Runde: g = true');
  const C = await open(b, { dev: 'pc', uid, wait: 2500 });
  ok((await st(C)).k === 'locked', 'C (Menü) gegen A (Runde): ausgesperrt');
  // A verliert kurz das Netz (Sperre verwaist), C nimmt sie im Menü, A kommt zurück und gewinnt
  await A2.ctx.route('http://localhost:8791/**', r => r.abort());
  dt = await until(C, 'Konto.state === "held"', 40000, 500);
  ok(dt >= 0, 'A ohne Netz: C nimmt die verwaiste Sperre im Menü (' + (dt / 1000).toFixed(1) + ' s)', await st(C));
  await sleep(1500);
  ok(await ev(C, '!!Save.cur && !Save.live && !document.getElementById("btnCont").classList.contains("gone")'), 'C: sieht die Runde von A als „Fortsetzen“ (nimmt sie aber nicht auf)');
  await A2.ctx.unroute('http://localhost:8791/**');
  await L.drops(A2, 2, 500);
  dt = await until(C, 'Konto.state === "locked"', 15000, 300);
  const a4 = await st(A2), c4 = await st(C);
  ok(dt >= 0 && a4.k === 'held' && a4.live && !a4.lock && (a4.state === 'playing' || a4.state === 'paused') && c4.lock, 'A zurück: laufende Runde gewinnt (A hält wieder, Runde läuft weiter), C weicht und zeigt den Hinweis (' + (dt / 1000).toFixed(1) + ' s)', { a4, c4 });
  // umgekehrt: Menü-Gerät kann einer laufenden Runde die frische Sperre nicht nehmen
  await sleep(9000);
  ok((await st(C)).k === 'locked' && (await st(A2)).k === 'held', 'C bleibt ausgesperrt, solange A spielt (9 s später)');
  // ---------- 5. Neuladen sperrt nicht aus ----------
  t0 = Date.now(); await A2.reload(); dt = await until(A2, 'Konto.state === "held"', 8000, 100);
  const a5 = await st(A2);
  ok(dt >= 0 && dt < 4000 && !a5.lock, 'A neu geladen: sofort wieder berechtigt (' + dt + ' ms)', a5);
  ok(a5.has && !a5.live && a5.state === 'menu', 'A nach dem Neuladen: Runde als „Fortsetzen“ vorhanden');
  await C.ctx.close();
  // ---------- 6. zwei Tabs im selben Browser ----------
  const T2 = await open(b, { ctx: A2.ctx, wait: 2500 });
  await until(A2, 'Konto.state === "locked"', 12000, 300);
  const t1 = await st(A2), t2 = await st(T2);
  ok(t2.k === 'held' && !t2.lock && t1.k === 'locked' && t1.lock && t1.here && t1.dev === t2.dev, 'zweiter Tab: der neuere übernimmt, der ältere zeigt den Hinweis mit „Hier weiterspielen“', { t1: t1.k, t2: t2.k, here: t1.here });
  await A2.screenshot({ path: 'konto/lock_tab.png' });
  let n1 = await L.logLen(); await sleep(19000);
  lg = (await L.logFrom(n1)).filter(L.isWrite);
  ok((await st(T2)).k === 'held' && (await st(A2)).k === 'locked' && lg.every(l => l.indexOf(t1.sid) < 0), 'kein Hin und Her: nach 19 s unverändert, der ältere Tab hat nichts geschrieben', { writes: lg.length });
  await A2.click('#btnLockHere', { force: true });
  dt = await until(A2, 'Konto.state === "held" && !scrLock.classList.contains("show")', 8000, 200);
  const dt2 = await until(T2, 'Konto.state === "locked"', 12000, 300);
  ok(dt >= 0 && dt2 >= 0 && (await st(T2)).here, '„Hier weiterspielen“: der ältere Tab übernimmt (' + dt + ' ms), der andere zeigt jetzt den Hinweis');
  await T2.close(); await sleep(500);
  // ---------- 7. Regel: Manipulationsversuche (direkt am Test-Server) ----------
  await A2.close(); await sleep(800);
  const tok = 'tok-' + uid, S = 'sessions/' + uid, me = { s: 'AAAAAAAAAAAA', d: 'DDDDDDDDDDDD', t: TS, g: false, a: TS }, ot = { s: 'BBBBBBBBBBBB', d: 'EEEEEEEEEEEE', t: TS, g: false, a: TS };
  await L.put(S, null);
  let r = await rest('PUT', S, tok, me); const myA = r.j && r.j.a;
  ok(r.s === 200 && myA > 1e12, 'Regel: freie Sperre nehmen');
  ok((await rest('PUT', S, tok, ot)).s === 401, 'Regel: fremde frische Sperre überschreiben -> abgelehnt');
  ok((await rest('PUT', S, tok, Object.assign({}, ot, { t: Date.now() + 60000 }))).s === 401, 'Regel: t in der Zukunft -> abgelehnt');
  ok((await rest('PUT', S, tok, Object.assign({}, me, { a: myA, t: Date.now() + 60000 }))).s === 401, 'Regel: eigene Sitzung mit t in der Zukunft -> abgelehnt');
  ok((await rest('PUT', S, tok, Object.assign({}, me, { a: myA, t: Date.now() - 60000 }))).s === 401, 'Regel: t in der Vergangenheit -> abgelehnt');
  ok((await rest('PUT', S, tok, Object.assign({}, me, { a: myA - 5 }))).s === 401, 'Regel: eigener Sitzungsbeginn a nachträglich geändert -> abgelehnt');
  ok((await rest('PUT', S, tok, Object.assign({}, ot, { t: 0 }))).s === 401, 'Regel: fremde Sitzung gibt die Sperre frei (t = 0) -> abgelehnt');
  ok((await rest('DELETE', S, tok)).s === 401, 'Regel: Sperre löschen -> abgelehnt');
  ok((await rest('PUT', S, 'tok-fremd', ot)).s === 401 && (await rest('GET', S, 'tok-fremd')).s === 401, 'Regel: fremdes Konto darf weder schreiben noch lesen');
  ok((await rest('PUT', S, tok, Object.assign({}, me, { a: myA, x: 1 }))).s === 401 && (await rest('PUT', S, tok, { s: me.s, d: me.d, t: TS, g: false })).s === 401 && (await rest('PUT', S, tok, Object.assign({}, me, { a: myA, s: 'zu kurz' }))).s === 401, 'Regel: Zusatzfeld / fehlendes Feld / ungültige Kennung -> abgelehnt');
  ok((await rest('PUT', S, tok, Object.assign({}, me, { a: myA, d: 'ZZZZZZZZZZZZ', s: 'CCCCCCCCCCCC' }))).s === 401, 'Regel: neue Sitzung mit altem Sitzungsbeginn (a nicht „jetzt“ der eigenen Sitzung, fremdes Gerät) -> abgelehnt');
  ok((await rest('PUT', S, tok, Object.assign({}, ot, { d: me.d, a: myA - 1000 }))).s === 401, 'Regel: gleiches Gerät, aber ältere Sitzung -> abgelehnt (kein Hin und Her)');
  ok((await rest('PUT', S, tok, Object.assign({}, ot, { d: me.d }))).s === 200, 'Regel: gleiches Gerät, neuere Sitzung -> erlaubt (Neuladen, zweiter Tab)');
  ok((await rest('PUT', S, tok, Object.assign({}, me, { s: 'FFFFFFFFFFFF', d: 'GGGGGGGGGGGG', g: true }))).s === 200, 'Regel: laufende Runde (g = true) gegen Gerät ohne Runde -> erlaubt');
  ok((await rest('PUT', S, tok, Object.assign({}, ot, { g: true }))).s === 401, 'Regel: laufende Runde gegen laufende Runde -> abgelehnt');
  // Geldbörse + fremde Sitzung in einem Mehrfach-Update: alles oder nichts
  const w0 = await L.dbGet('wallets/' + uid);
  r = await rest('PATCH', '', tok, { ['wallets/' + uid]: Object.assign({}, w0, { c: w0.c + 1, t: TS }), [S]: ot });
  ok(r.s === 401 && (await L.dbGet('wallets/' + uid + '/c')) === w0.c, 'Regel: Geldbörse zusammen mit nicht berechtigter Sitzung -> ganzes Mehrfach-Update abgelehnt');
  await fetch(MOCK + '/__skew?ms=26000');
  ok((await rest('PUT', S, tok, ot)).s === 200, 'Regel: Sperre 26 s ohne Herzschlag (verwaist) -> fremde Sitzung darf übernehmen');
  await fetch(MOCK + '/__skew?ms=0');
  // Spielstand und Einstellungen
  const G = 'games/' + uid, g1 = { v: 1, t: TS, w: 'AAAAAAAAAAAA', id: 'RRRRRRRRRRRR', n: 3, m: 0, d: 0, i: -1, s: 120, z: '{"f":""}' };
  ok((await rest('PUT', G, tok, g1)).s === 200 && (await rest('PUT', G, 'tok-fremd', g1)).s === 401 && (await rest('GET', G, 'tok-fremd')).s === 401, 'Regel games: eigener Stand erlaubt, fremdes Konto weder schreiben noch lesen');
  ok((await rest('PUT', G, tok, Object.assign({}, g1, { z: 'x'.repeat(60001) }))).s === 401 && (await rest('PUT', G, tok, Object.assign({}, g1, { t: 5 }))).s === 401 && (await rest('PUT', G, tok, Object.assign({}, g1, { extra: 1 }))).s === 401 && (await rest('PUT', G, tok, Object.assign({}, g1, { s: -1 }))).s === 401 && (await rest('PUT', G + '/s', tok, 'viel')).s === 401, 'Regel games: zu langer Zustand / falsche Zeit / Zusatzfeld / ungültige Werte -> abgelehnt');
  ok((await rest('DELETE', G, tok)).s === 200, 'Regel games: Löschen erlaubt (Rundenende)');
  const P = 'prefs/' + uid;
  ok((await rest('PATCH', P, tok, { mv: 55, mo: false, t: TS })).s === 200 && (await rest('PATCH', P, tok, { mv: 101 })).s === 401 && (await rest('PATCH', P, tok, { mo: 'ja' })).s === 401 && (await rest('PATCH', P, tok, { geheim: 1 })).s === 401 && (await rest('PATCH', P, tok, { dd: 'abc' })).s === 401 && (await rest('PATCH', P, 'tok-fremd', { mv: 1 })).s === 401 && (await rest('PUT', P + '/wd/DDDDDDDDDDDD', tok, { k: 'kkkkkkkk', t: 12 })).s === 401, 'Regel prefs: gültige Werte erlaubt; Wert außerhalb / falscher Typ / unbekanntes Feld / fremdes Konto / falsche Zeit -> abgelehnt');
  console.log('FAILS: ' + L.fails());
  await b.close(); process.exit(L.fails() ? 1 : 0);
})();
