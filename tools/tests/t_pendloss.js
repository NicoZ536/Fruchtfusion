// Vorgemerkte Kisten: das angesparte Budget darf beim Verlassen/Zurückkehren nicht verloren gehen
const { chromium, devices } = require('playwright'); const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MOCK = 'http://localhost:8791', S = '/tmp/claude-0/s/958345911655/scratchpad/';
const put = (path, v) => fetch(MOCK + '/__put', { method: 'POST', body: JSON.stringify({ path, v }) });
const dbGet = async p => { const j = await (await fetch(MOCK + '/__db')).json(); return p.split('/').reduce((o, k) => o && o[k], j.db); };
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'FAIL ') + m + (x !== undefined ? ' -> ' + JSON.stringify(x) : '')); if (!c) fails++; };
(async () => {
  fs.copyFileSync(process.env.RULES_SRC || '/home/user/merge/database.rules.json', S + 'rules_live.json'); await fetch(MOCK + '/__wallet?on=1');
  await fetch(MOCK + '/__reset'); await put('catalog', JSON.parse(fs.readFileSync('/home/user/merge/catalog.json', 'utf8')));
  const b = await chromium.launch(); const c = await b.newContext(devices['iPhone 13']); await c.route(/firebase|identitytoolkit|securetoken/, r => r.abort());
  const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('fruchtfusion.name', 'Pend'); localStorage.setItem('fruchtfusion.seenChallenge', '1'); const D0 = Date.now.bind(Date); window.__off = 0; Date.now = () => D0() + window.__off;
    const P0 = performance.now.bind(performance); performance.now = () => P0() + window.__off; });
  await p.goto('http://localhost:' + (process.env.PORT || 8766) + '/index.html'); await sleep(1800);
  await p.evaluate(() => window.__t.Wallet.sync()); await sleep(700);
  const uid = await p.evaluate(() => window.__t.Rank.uid);
  await p.evaluate(() => { window.__t.grantCrate(10, 'ach'); window.__t.grantCrate(8, 'ach'); });
  for (let i = 0; i < 3; i++) { await p.evaluate(() => window.__t.Wallet.sync()); await sleep(500); }
  // eine Kiste öffnen, damit crates/last und log existieren (wie bei einem echten Konto)
  let w = await dbGet('wallets/' + uid); console.log('Start: k=' + w.crates.k + ' kb=' + w.crates.kb + ' vorgemerkt=' + await p.evaluate(() => window.__t.Wallet.q.kq.length));
  await p.evaluate(() => { document.getElementById('toast').style.display = 'none'; document.getElementById('btnCrates').click(); }); await sleep(1200);
  if (process.env.OPEN) {   // wie beim Nutzer: erst alle 10 öffnen (Vorrat 0), dann warten
    await p.evaluate(() => document.getElementById('btnCrAll').click()); await sleep(600);
    for (let i = 0; i < 60; i++) { const st = await p.evaluate(() => ({ k: window.__t.Crates.count(), op: window.__t.Wallet.q.op.length, sum: !!document.querySelector('.crSum') })); if (st.k === 0 && st.op === 0) break; await p.mouse.click(195, 400); await sleep(700); }
    await sleep(1500); await p.evaluate(() => { const b = [...document.querySelectorAll('#scrCrFx button, .crBtns button')].find(x => /Fertig|Weiter|Schließen/.test(x.textContent) && x.offsetParent); if (b) b.click(); }); await sleep(900);
    w = await dbGet('wallets/' + uid); console.log('nach dem Öffnen: k=' + w.crates.k + ' o=' + w.crates.o + ' kb=' + (+w.crates.kb).toFixed(3) + ' vorgemerkt=' + await p.evaluate(() => window.__t.Wallet.q.kq.length) + ' op=' + await p.evaluate(() => window.__t.Wallet.q.op.length));
  }
  let t = 0; const hide = async h => p.evaluate(hh => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => hh }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hh ? 'hidden' : 'visible') }); document.dispatchEvent(new Event('visibilitychange')); }, h);
  const rows = [];
  for (let step = 1; step <= 14; step++) {
    // 3 Minuten vergehen (Server- und Geräteuhr), dabei Fenster verlassen und wiederkommen
    await hide(true); await sleep(700);
    t += 180e3; await fetch(MOCK + '/__skew?ms=' + t); await p.evaluate(o => { window.__off = o; }, t);
    await hide(false); await sleep(1500);
    w = await dbGet('wallets/' + uid);
    const v = await p.evaluate(() => { const W = window.__t.Wallet; window.__t.Crates.tick(); return { kq: W.q.kq.length, kb: +W.srv.cr.kb.toFixed(3), wait: Math.round((window.__t.Crates.grantWait() || 0) / 1000), off: !!W.crateOff, pend: (document.getElementById('crPend') || {}).textContent }; });
    rows.push({ min: step * 3, k: w.crates.k, kbSrv: +(+w.crates.kb).toFixed(3), kq: v.kq, wait: v.wait, off: v.off });
    console.log(JSON.stringify(rows[rows.length - 1]), v.pend);
  }
  const last = rows[rows.length - 1];
  ok(last.k >= (process.env.OPEN ? 3 : 13), 'Nach 42 Minuten mit ständigem Fensterwechsel sind mindestens 3 weitere Kisten angekommen (1 je 10 Minuten)', { k: last.k, kq: last.kq });
  ok(last.k + last.kq === (process.env.OPEN ? 8 : 18), 'nichts verloren', { k: last.k, kq: last.kq });
  await fetch(MOCK + '/__skew?ms=0');
  ok(!p.errs.length, 'keine Seitenfehler', p.errs);
  await b.close(); console.log('FAILS: ' + fails); process.exit(fails ? 1 : 0);
})();
