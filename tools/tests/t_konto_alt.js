// Verträglichkeit: (1) neue Version, Server mit ÄLTEREN Regeln (8792, kennt sessions/games/prefs nicht): alles wie in -84 – keine Sperre,
// Spielstand nur lokal fortsetzbar, Einstellungen lokal, keine Fehlermeldungen, kein Dauerfeuer. (2) ÄLTERE Version (-84, Port 8795)
// gegen die NEUEN Regeln (8791): läuft unverändert. node daily/t_konto_alt.js
const L = require('./t_konto_lib.js'); const { sleep, ok, ev, open, st, until } = L;
const OLD = 'http://localhost:8792';
(async () => {
  const b = await L.chromium.launch();
  // ================= 1. neue Version, ältere Regeln =================
  await L.reset(OLD);
  let n0 = (await L.dbAll(OLD)).log.length;
  let A = await open(b, { dev: 'iphone', name: 'Anna', old: true, wait: 2500 });
  const ctxA = A.ctx;
  let a = await st(A); const uid = a.uid;
  ok(a.k === 'off' && !a.lock && !a.block, 'ältere Regeln: keine Sperre (Zustand „off“), kein Hinweis, Menü frei', a);
  ok(!/Fehler|nicht möglich|abgelehnt|Server|Konto|gespeichert/i.test(await A.textContent('#toast')), 'keine Fehlermeldung beim Start (höchstens der übliche Challenge-Hinweis)', await A.textContent('#toast'));
  let lg = (await L.dbAll(OLD)).log.slice(n0);
  const den = lg.filter(l => /^DENY/.test(l));
  ok(den.length <= 3 && den.every(l => /sessions/.test(l)), 'Start: nur die Probe auf den neuen Knoten wird abgelehnt (' + den.length + ' Anfragen)', den.map(l => l.slice(0, 60)));
  await ev(A, 'Wallet.earn(25, 0)'); await sleep(900);
  ok((await L.dbGet('wallets/' + uid + '/c', OLD)) === 75, 'Geldbörse speichert wie bisher (ohne Sitzung im Schreibvorgang)');
  lg = (await L.dbAll(OLD)).log.slice(n0).filter(L.isWrite);
  ok(lg.every(l => !/sessions\/|games\/|prefs\//.test(l)), 'Schreibvorgänge enthalten keine neuen Knoten');
  // zweites Gerät gleichzeitig: beide aktiv (wie in -84)
  const B = await open(b, { dev: 'pc', uid, old: true, wait: 2500 });
  const b0 = await st(B);
  ok(b0.k === 'off' && !b0.lock && b0.coins === 75 && (await st(A)).k === 'off', 'zweites Gerät gleichzeitig: nicht ausgesperrt, Guthaben geladen', b0);
  await B.ctx.close();
  // Einstellungen lokal
  await ev(A, 'Sound.setAudio("m", true, 0.3)'); await sleep(900);
  ok(!(await L.dbGet('prefs', OLD)) && await ev(A, 'Sound.pref.mVol === 0.3') && JSON.parse(await A.evaluate(() => localStorage.getItem('fruchtfusion.audio'))).mVol === 0.3, 'Einstellungen bleiben lokal (kein prefs-Knoten), lokal gespeichert');
  // Spielstand lokal: speichern & verlassen, fortsetzen; Tab schließen, fortsetzen
  await ev(A, 'startClassic()'); await L.drops(A, 4);
  await ev(A, 'spawnBody(4, 150, H - 200, 0, 0, false); spawnBody(4, 154, H - 330, 0, 0, false)'); await sleep(1400);
  const s1 = await ev(A, '({ score, n: bodies.length, roundCoins, coins })');
  await ev(A, 'pause()'); await A.click('#btnLeave', { force: true }); await sleep(900);
  ok(await ev(A, 'state === "menu" && !!Save.cur && !document.getElementById("btnCont").classList.contains("gone")') && !(await L.dbGet('games', OLD)), 'Speichern & verlassen: „Fortsetzen“ da, Spielstand nur lokal (kein games-Knoten)');
  await A.click('#btnCont', { force: true }); await sleep(900);
  ok(JSON.stringify(await ev(A, '({ score, n: bodies.length, roundCoins, coins })')) === JSON.stringify(s1) && await ev(A, 'state === "paused"'), 'Fortsetzen auf demselben Gerät geht', s1);
  await ev(A, 'resume()'); await L.drops(A, 2); await sleep(500);
  const s2 = await ev(A, '({ score, n: bodies.length })');
  await A.close(); await sleep(600);
  A = await open(b, { ctx: ctxA, wait: 2500 });
  ok(await ev(A, 'state === "menu" && !!Save.cur') && (await st(A)).k === 'off', 'Tab mitten im Spiel geschlossen: beim nächsten Start „Fortsetzen“ (lokal)');
  await A.click('#btnCont', { force: true }); await sleep(900);
  ok(JSON.stringify(await ev(A, '({ score, n: bodies.length })')) === JSON.stringify(s2), 'Runde exakt wieder da', s2);
  await ev(A, 'resume(); beginEnding()'); await sleep(5500);
  ok(await ev(A, 'state === "over" && !Save.cur') && (await L.dbGet('wallets/' + uid + '/stats/games', OLD)) === 1, 'Rundenende: Spielstand gelöscht, Statistik gespeichert');
  // kein Dauerfeuer: 30 s lang keine abgelehnten Anfragen (neuer Versuch erst nach 3 Minuten)
  n0 = (await L.dbAll(OLD)).log.length; await ev(A, 'goToMenu()'); await sleep(30000);
  lg = (await L.dbAll(OLD)).log.slice(n0);
  ok(lg.filter(l => /^DENY/.test(l)).length === 0 && lg.filter(L.isWrite).length <= 2, 'kein Dauerfeuer: 30 s im Menü ohne abgelehnte Anfragen (' + lg.filter(L.isWrite).length + ' Schreibvorgänge)', lg.map(l => l.slice(0, 50)));
  ok(await ev(A, 'Konto.state === "off" && Konto.offAt > 0 && KONTO_RETRY === 180000'), 'neuer Versuch erst nach 3 Minuten (KONTO_RETRY)');
  // neuer Versuch (Zeit vorgestellt): wieder abgelehnt -> weiter „off“, ohne Meldung
  n0 = (await L.dbAll(OLD)).log.length;
  await ev(A, 'Konto.offAt = Date.now() - 181000'); await sleep(2500);
  lg = (await L.dbAll(OLD)).log.slice(n0).filter(l => /^DENY/.test(l));
  ok(lg.length >= 1 && lg.length <= 3 && (await st(A)).k === 'off' && !(await A.isVisible('#toast.show')), 'nach 3 Minuten: eine Probe (' + lg.length + ' abgelehnte Anfragen), danach wieder Ruhe, keine Meldung');
  ok(A.errs.length === 0, 'keine Seitenfehler');
  // Regeln werden veröffentlicht (Server wechselt auf die neuen): beim nächsten Versuch stellt sich alles von selbst um
  await ctxA.unroute('http://localhost:8791/**'); await L.reset();
  await ev(A, 'Konto.offAt = Date.now() - 181000'); 
  const dt = await until(A, 'Konto.state === "held"', 8000, 200);
  ok(dt >= 0, 'neue Regeln veröffentlicht: Sperre und Konto-Knoten ab dem nächsten Versuch aktiv (' + dt + ' ms)');
  await sleep(1500);
  ok(!!(await L.dbGet('sessions/' + uid)) && (await L.dbGet('prefs/' + uid + '/mv')) === 30, 'danach: Sitzung gesetzt, lokale Einstellungen ins Konto übertragen (Musik 30 %)', await L.dbGet('prefs/' + uid));
  await A.close(); await ctxA.close();
  // ================= 2. ältere Version (-84) gegen die neuen Regeln =================
  await L.reset();
  const mkOld = async (name, uid2) => {
    const c = await b.newContext(L.DEV.iphone); await c.route(/firebase|identitytoolkit|securetoken/, r => r.abort());
    await c.addInitScript(o => { if (localStorage.getItem('t.init')) return; localStorage.setItem('t.init', '1'); localStorage.setItem('fruchtfusion.name', o.name); localStorage.setItem('fruchtfusion.dailyHint', '99999'); if (o.uid) localStorage.setItem('fruchtfusion.auth', JSON.stringify({ uid: o.uid, refresh: 'ref-' + o.uid })); }, { name, uid: uid2 || '' });
    const p = await c.newPage(); p.errs = []; p.on('pageerror', e => { p.errs.push(e.message); console.log('FAIL Seitenfehler (alt): ' + e.message); });
    await p.goto('http://localhost:8795/index.html'); await sleep(2500); return p;
  };
  n0 = await L.logLen();
  const O = await mkOld('Otto');
  ok((await O.getAttribute('meta[name=app-version]', 'content')) === '2026.12.09-84' && await O.evaluate(() => typeof window.__t.Konto === 'undefined'), 'ältere Version geladen (2026.12.09-84, ohne Konto-Modul)');
  const ou = await O.evaluate(() => window.__t.Rank.uid);
  await O.evaluate(() => { const t = window.__t; t.Wallet.earn(200, 2); return t.Wallet.sync(); }); await sleep(900);
  await O.evaluate(() => window.__t.buy('swap')).catch(() => {}); await sleep(2200);
  await O.evaluate(() => { const t = window.__t; t.startClassic(); t.setScore(700); t.beginEnding(); }); await sleep(6500);
  await O.evaluate(() => { const t = window.__t; t.Daily.useTry(); }); await sleep(2500);
  const ow = await L.dbGet('wallets/' + ou), day = await O.evaluate(() => window.__t.Daily.day);
  lg = await L.logFrom(n0);
  ok(ow && ow.c === 50 + 200 - 25 + 7 && ow.g === 2 && ow.i.swap === 1 && ow.stats.games === 1 && (await L.dbGet('scores/' + ou + '/s')) === 700 && (await L.dbGet('tries/' + ou + '/' + day + '/n')) === 1, 'ältere Version mit neuen Regeln: Geldbörse, Kauf, Runde, Bestenliste, Versuche wie bisher', { c: ow && ow.c, g: ow && ow.g, swap: ow && ow.i.swap });
  ok(lg.filter(l => /^DENY/.test(l)).length === 0 && O.errs.length === 0, 'ältere Version: keine abgelehnte Anfrage, keine Seitenfehler', lg.filter(l => /^DENY/.test(l)).map(l => l.slice(0, 80)));
  ok(!(await L.dbGet('sessions')) && !(await L.dbGet('games')) && !(await L.dbGet('prefs')), 'ältere Version legt keine neuen Knoten an');
  // ältere und neue Version gleichzeitig auf demselben Konto: die neue hält die Sperre, die ältere läuft wie bisher weiter (kennt keine Sperre)
  const N = await open(b, { dev: 'pc', uid: ou, wait: 2500 });
  const ns = await st(N);
  await O.evaluate(() => { const t = window.__t; t.Wallet.earn(11, 0); return t.Wallet.sync(); }); await sleep(900);
  ok(ns.k === 'held' && (await L.dbGet('wallets/' + ou + '/c')) === ow.c + 11, 'gemischt (alt + neu gleichzeitig): neue Version aktiv, ältere schreibt weiter wie bisher (Regeln für wallets nicht verschärft)', ns);
  console.log('FAILS: ' + L.fails());
  await b.close(); process.exit(L.fails() ? 1 : 0);
})();
