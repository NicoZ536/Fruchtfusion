// Geräte verbinden: Code + QR, Kontoübernahme, Einmaligkeit, Ablauf, gemeinsame Geldbörse/Versuche/Name
const { chromium, devices } = require('playwright'); const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MOCK = 'http://localhost:8791', URL = 'http://localhost:8766/index.html';
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'FAIL ') + m + (x !== undefined ? ' -> ' + JSON.stringify(x) : '')); if (!c) fails++; };
const put = (path, v) => fetch(MOCK + '/__put', { method: 'POST', body: JSON.stringify({ path, v }) });
(async () => {
  await fetch(MOCK + '/__reset');
  const b = await chromium.launch();
  const mk = async (opts, name, url) => {
    const c = await b.newContext(opts); await c.route(/firebase|identitytoolkit|securetoken/, r => r.abort());
    const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(n => { if (!sessionStorage.getItem('i')) { sessionStorage.setItem('i', 1); if (n) localStorage.setItem('fruchtfusion.name', n); localStorage.setItem('fruchtfusion.dailyHint', '99999'); } }, name);
    await p.goto(url || URL); await p.evaluate(() => document.fonts.ready); await sleep(1800); return p;
  };
  const T = (p, f, a) => p.evaluate(f, a);
  // Seit dem Konto-Umbau ist je Konto nur ein Gerät gleichzeitig aktiv (Sitzungs-Sperre). turn(P) macht P zum aktiven Gerät:
  // die anderen geben die Sperre frei (wie beim Schließen), P holt sie und lädt das Konto frisch.
  const all = [];
  const turn = async P => {
    // die anderen: in den Hintergrund und Sperre freigeben (wie beim Schließen des Fensters)
    for (const X of all) if (X !== P) await T(X, () => { if (document.hidden) return; Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); window.__t.Konto.hide(true); }).catch(() => {});
    await sleep(300);
    await T(P, () => { if (document.hidden) { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); } const K = window.__t.Konto; if (K.state === 'locked') K.poll(); });
    for (let i = 0; i < 30; i++) { if (await T(P, () => window.__t.Konto.state === 'held' && !document.getElementById('scrLock').classList.contains('show'))) break; await sleep(200); }
    await sleep(1200);
  };
  // ---------- Gerät A (iPhone) mit Fortschritt ----------
  const A = await mk({ ...devices['iPhone 13'] }, 'Anna'); all.push(A);
  await T(A, () => window.__t.Wallet.sync()); await sleep(800);
  await T(A, () => { window.__t.Wallet.earn(500, 3); return window.__t.Wallet.sync(); }); await sleep(800);
  await T(A, () => { const t = window.__t; t.startClassic(); t.setScore(1234); t.ev('basePts = 1234'); t.beginEnding(); }); await sleep(5500);   // Rundenbonus rechnet seit -91 mit den Grundpunkten
  await A.click('#btnHome2', { force: true }); await sleep(1500);
  const a0 = await T(A, () => ({ uid: window.__t.Rank.uid, coins: window.__t.coins, gems: window.__t.gems, best: window.__t.best, name: window.__t.Rank.name }));
  ok(a0.coins === 562 && a0.gems === 3 && a0.best === 1234, 'A: Konto mit Fortschritt', a0);
  // Einstellungen -> Geräte verbinden -> teilen
  await A.click('#btnSound3', { force: true }); await sleep(600);
  ok(await A.isVisible('#setAcc') && (await A.textContent('#setAccName')) === 'Anna' && (await A.textContent('#sndTitle')) === 'Einstellungen', 'A: Einstellungsmenü mit Konto-Bereich');
  await A.screenshot({ path: 'qr/set_ip.png' });
  await A.click('#btnLink', { force: true }); await sleep(800);
  ok(await T(A, () => document.querySelector('.linkPanel').dataset.view === 'home') && (await A.textContent('#lkName')) === 'Anna', 'A: Verbinden-Bildschirm (Start)');
  await A.screenshot({ path: 'qr/home_ip.png' });
  await A.click('#btnLkShare', { force: true }); await sleep(2500);
  const code = await T(A, () => window.__t.Link.offer && window.__t.Link.offer.code);
  ok(/^[2-9A-HJKMNP-Z]{8}$/.test(code || ''), 'A: Code erzeugt', code);
  await A.screenshot({ path: 'qr/share_qr_ip.png' });
  const qrData = await T(A, () => document.getElementById('lkQr').toDataURL()); fs.writeFileSync('qr/live.png', Buffer.from(qrData.split(',')[1], 'base64'));
  ok(await T(A, () => window.__t.Link.url(window.__t.Link.offer.code)) === URL + '#link=' + code, 'A: QR-Link zeigt auf das Spiel');
  await A.click('.lkView[data-v=share] .tab[data-p=code]', { force: true }); await sleep(400);
  ok((await A.textContent('#lkCode')) === code.slice(0, 4) + '-' + code.slice(4), 'A: Zeichencode angezeigt', await A.textContent('#lkCode'));
  await A.screenshot({ path: 'qr/share_code_ip.png' });
  const dbNow = await (await fetch(MOCK + '/__db')).json(); const rec = Object.values(dbNow.db.links || {})[0];
  ok(rec && rec.u === a0.uid && !JSON.stringify(rec).includes('ref-'), 'Server: Eintrag verschlüsselt (kein Klartext-Schlüssel)', rec && Object.keys(rec));
  // ---------- Gerät B (PC, neu): über den Namensdialog verbinden ----------
  const B = await mk({ viewport: { width: 1440, height: 900 } }, null);
  ok(await T(B, () => document.getElementById('scrName').classList.contains('show')), 'B: neues Gerät zeigt Namensdialog');
  await B.click('#btnNameLink'); await sleep(800);
  await B.evaluate(() => { const t = document.querySelector('.lkView[data-v=join] .tab[data-p=code]'); if (!t.classList.contains('on')) t.click(); }); await sleep(200);
  await B.fill('#lkInput', code.toLowerCase()); await sleep(100);
  ok((await B.inputValue('#lkInput')) === code.slice(0, 4) + '-' + code.slice(4), 'B: Eingabe wird formatiert', await B.inputValue('#lkInput'));
  await B.click('#btnLkGo'); await sleep(2500);
  ok(await T(B, () => document.querySelector('.linkPanel').dataset.view === 'confirm') && (await B.textContent('#lkCName')) === 'Anna', 'B: Konto „Anna“ gefunden', await B.textContent('#lkJoinStatus'));
  await B.screenshot({ path: 'qr/confirm_pc.png' });
  await B.click('#btnLkYes'); await sleep(4500); all.push(B);
  ok(await T(B, () => window.__t.Konto.state === 'locked' && document.getElementById('scrLock').classList.contains('show') && window.__t.Rank.name === 'Anna'), 'B: verbunden – solange A offen ist, zeigt B den Hinweis „anderes Gerät aktiv“ (neu: nur ein Gerät je Konto gleichzeitig)');
  await turn(B);
  const b1 = await T(B, () => ({ uid: window.__t.Rank.uid, name: window.__t.Rank.name, coins: window.__t.coins, gems: window.__t.gems, best: window.__t.best, nameScr: document.getElementById('scrName').classList.contains('show'), toast: document.getElementById('toast').textContent }));
  ok(b1.uid === a0.uid && b1.name === 'Anna' && b1.coins === 562 && b1.gems === 3 && b1.best === 1234 && !b1.nameScr, 'B: spielt jetzt mit Annas Konto (Münzen, Juwelen, Rekord, Name)', b1);
  ok(/Konto verbunden/.test(b1.toast), 'B: Hinweis „Konto verbunden“', b1.toast);
  await sleep(3500);
  ok(/Verbunden!/.test(await A.textContent('#lkShareStatus')), 'A: sieht „Verbunden!“', await A.textContent('#lkShareStatus'));
  await turn(A);
  await A.screenshot({ path: 'qr/share_done_ip.png' });
  // ---------- Einmaligkeit: C versucht denselben Code ----------
  const C = await mk({ ...devices['Pixel 7'] }, 'Carl');
  await T(C, () => window.__t.LinkUi.open('join')); await sleep(500);
  await C.evaluate(() => { const t = document.querySelector('.lkView[data-v=join] .tab[data-p=code]'); if (!t.classList.contains('on')) t.click(); }); await sleep(200);
  await C.fill('#lkInput', code); await C.click('#btnLkGo', { force: true }); await sleep(2500);
  ok(/ungültig/.test(await C.textContent('#lkJoinStatus')), 'C: verbrauchter Code wird abgelehnt', await C.textContent('#lkJoinStatus'));
  await C.evaluate(() => { const t = document.querySelector('.lkView[data-v=join] .tab[data-p=code]'); if (!t.classList.contains('on')) t.click(); }); await sleep(200);
  await C.fill('#lkInput', 'ABCD-EFGH'); await C.click('#btnLkGo', { force: true }); await sleep(2000);
  ok(/ungültig/.test(await C.textContent('#lkJoinStatus')), 'C: falscher Code wird abgelehnt');
  await C.screenshot({ path: 'qr/join_err_android.png' });
  // ---------- Ablauf nach 10 Minuten ----------
  await A.click('#btnLkNew', { force: true }); await sleep(2500);
  const c2 = await T(A, () => ({ code: window.__t.Link.offer.code, h: window.__t.Link.offer.h }));
  const dbx = await (await fetch(MOCK + '/__db')).json(); const r2 = dbx.db.links[c2.h];
  ok(Object.keys(dbx.db.links).length === 1, 'Neuer Code löscht den alten', Object.keys(dbx.db.links).length);
  await put('links/' + c2.h, Object.assign({}, r2, { t: Date.now() - 11 * 60 * 1000 }));
  await C.evaluate(() => { const t = document.querySelector('.lkView[data-v=join] .tab[data-p=code]'); if (!t.classList.contains('on')) t.click(); }); await sleep(200);
  await C.fill('#lkInput', c2.code); await C.click('#btnLkGo', { force: true }); await sleep(2500);
  ok(/abgelaufen|ungültig/.test(await C.textContent('#lkJoinStatus')), 'C: abgelaufener Code wird abgelehnt');
  // ---------- QR-Weg: Gerät D öffnet den gescannten Link ----------
  await A.click('#btnLkNew', { force: true }); await sleep(2500);
  const c3 = await T(A, () => window.__t.Link.offer.code);
  const D = await mk({ ...devices['iPhone SE'] }, 'Dora', URL + '#link=' + c3);
  await sleep(1500);
  ok(await T(D, () => document.querySelector('.linkPanel').dataset.view === 'confirm' && !location.hash), 'D: gescannter QR-Link öffnet die Bestätigung, Link aus der Adresse entfernt');
  ok(/ersetzt|Konto/.test(await D.textContent('#lkWarn')), 'D: Warnung zum Ersetzen', await D.textContent('#lkWarn'));
  await D.screenshot({ path: 'qr/confirm_se.png' });
  await D.click('#btnLkYes', { force: true }); await sleep(4500);
  ok(await T(D, () => window.__t.Rank.uid) === a0.uid, 'D: per QR verbunden'); all.push(D);
  // ---------- Crossprogression ----------
  await turn(B);
  await T(B, () => { window.__t.Wallet.earn(200, 0); return window.__t.Wallet.sync(); }); await sleep(1200);
  await turn(A);
  ok(await T(A, () => window.__t.coins) === 762, 'Münzen von B erscheinen auf A', await T(A, () => window.__t.coins));
  await turn(D);
  await T(D, () => window.__t.Daily.useTry()); await sleep(1200);
  await turn(B);
  await T(B, () => window.__t.Daily.loadTries()); await sleep(1200);
  ok(await T(B, () => window.__t.Daily.triesLeft()) === 4, 'Challenge-Versuch von D zählt auch auf B', await T(B, () => window.__t.Daily.triesLeft()));
  // Verbrauchte Versuche lassen sich nicht zurücksetzen
  const rs = await T(B, async () => { const t = window.__t, tok = await t.Rank.token(); return (await fetch('http://localhost:8791/tries/' + t.Rank.uid + '/' + t.Daily.day + '.json?auth=' + tok, { method: 'PUT', body: '0' })).status; });
  ok(rs === 401, 'Server: Versuche nicht zurücksetzbar', rs);
  // Rekord auf B verbessert -> A übernimmt
  await T(B, () => { const t = window.__t; t.startClassic(); t.setScore(5000); t.beginEnding(); }); await sleep(6000);
  await sleep(2500); await turn(A);
  ok(await T(A, () => window.__t.best) === 5000, 'Neuer Rekord von B erscheint auf A', await T(A, () => window.__t.best));
  for (const [n, p] of [['A', A], ['B', B], ['C', C], ['D', D]]) ok(!p.errs.length, n + ': keine Seitenfehler', p.errs);
  await b.close(); console.log('FAILS:', fails);
})();
