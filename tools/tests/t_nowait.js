// Kisten aus Challenge/Erfolgen ohne Wartezeit: neue Regeln (alles sofort, Obergrenze je Konto), ältere Regeln (wie früher in Raten, nichts geht verloren)
const { chromium, devices } = require('playwright');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let MOCK = 'http://localhost:8791';
const put = (path, v) => fetch(MOCK + '/__put', { method: 'POST', body: JSON.stringify({ path, v }) });
const dbGet = async p => { const j = await (await fetch(MOCK + '/__db')).json(); return p.split('/').reduce((o, k) => o && o[k], j.db); };
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'FAIL ') + m + (x !== undefined ? '  [' + (typeof x === 'string' ? x : JSON.stringify(x)) + ']' : '')); if (!c) fails++; };
async function open(b, name, redirect) {
  const c = await b.newContext(Object.assign({}, devices['iPhone 13'])); await c.route(/firebase|identitytoolkit|securetoken/, r => r.abort());
  if (redirect) await c.route('http://localhost:8791/**', r => r.continue({ url: r.request().url().replace(':8791', ':8792') }));
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(nm => { localStorage.setItem('fruchtfusion.name', nm); localStorage.setItem('fruchtfusion.dailyHint', String(Math.floor((Date.now() + 3600e3) / 864e5) + 5)); localStorage.setItem('fruchtfusion.seenChallenge', '1'); }, name);
  await p.goto('http://localhost:8766/index.html'); await sleep(2500);
  await p.evaluate(() => window.__t.Wallet.sync()); await sleep(900);
  return { c, p, errs, uid: await p.evaluate(() => window.__t.Rank.uid) };
}
(async () => {
  const cat = JSON.parse(require('fs').readFileSync('/home/user/merge/catalog.json', 'utf8'));
  await fetch(MOCK + '/__reset'); await put('catalog', cat);
  const b = await chromium.launch();
  { // ---------- neue Regeln ----------
    const { c, p, errs, uid } = await open(b, 'Sofort');
    const w0 = await dbGet('wallets/' + uid); w0.crates.k = 0; w0.crates.kb = 0; w0.crates.h = Date.now() - 60000; w0.crates.hh = 0; await put('wallets/' + uid, w0);   // Budget leer: früher hätte jede Kiste 10 Minuten gebraucht
    await p.evaluate(() => window.__t.Wallet.sync()); await sleep(900);
    await p.evaluate(() => { document.getElementById('toast').style.display = 'none'; document.getElementById('btnCrates').click(); }); await sleep(900);
    await p.evaluate(() => window.__t.grantCrate(25, 'ach')); await sleep(2200);
    let w = await dbGet('wallets/' + uid);
    const v = await p.evaluate(() => ({ pend: window.__t.Crates.pendingGrants(), txt: document.getElementById('crPend').textContent, num: document.querySelector('#crStock .crStockNum').textContent, wait: window.__t.Crates.grantWait(), slow: window.__t.Wallet.grantSlow }));
    ok(w.crates.k === 25 && w.crates.kg === (w0.crates.kg || 0) + 25, 'neue Regeln: 25 Kisten bei leerem Budget sofort im Vorrat', { k: w.crates.k, kg: w.crates.kg });
    ok(v.pend === 0 && v.txt === '' && v.num === '25' && v.wait === 0 && !v.slow, 'neue Regeln: nichts „unterwegs“, Anzeige 25', v);
    // Challenge-Kisten und weitere Erfolge hinterher, mehrfach
    await p.evaluate(() => { window.__t.grantCrate(4, 'daily'); window.__t.grantCrate(8, 'ach'); window.__t.grantCrate(7, 'ach'); }); await sleep(2200);
    w = await dbGet('wallets/' + uid);
    ok(w.crates.k === 44 && await p.evaluate(() => window.__t.Crates.pendingGrants()) === 0, 'neue Regeln: weitere 19 sofort', w.crates.k);
    // Gratis-Kiste bleibt bei 3 h
    const h = await p.evaluate(() => { const x = window.__t.Crates.hour(); return { avail: x.avail, next: x.next }; });
    ok(h.avail === 0 && h.next > 2.9 * 3600000, 'Gratis-Kiste wartet weiter 3 Stunden', Math.round(h.next / 60000) + ' min');
    // Regel: Obergrenze je Konto
    const tok = 'tok-' + uid;
    const attempt = async (name, add, want) => { const cur = await dbGet('wallets/' + uid); const x = JSON.parse(JSON.stringify(cur)); x.crates.k += add; x.crates.kg += add; x.t = { '.sv': 'timestamp' };
      const r = await fetch(MOCK + '/.json?auth=' + encodeURIComponent(tok), { method: 'PATCH', body: JSON.stringify({ ['wallets/' + uid]: x }) }); ok((r.status === 200) === want, 'Regel: ' + name + (want ? ' -> angenommen' : ' -> abgelehnt'), r.status); };
    const cap = await p.evaluate(() => window.__t.ev('crateGrantCap(Date.now())'));   // hängt vom Datum ab (4 je Tag)
    await attempt('5.000 Kisten auf einmal gutschreiben', 5000, false);
    await attempt('über die Obergrenze des Kontos (' + (cap || '?') + ')', (cap || 334) - w.crates.kg + 25, false);   // die Regel rechnet den laufenden Tag anteilig (bis +20), darum deutlich darüber
    await attempt('bis knapp unter die Obergrenze', (cap || 334) - w.crates.kg - 2, true);
    await attempt('danach noch 30 weitere', 30, false);   // über den anteiligen laufenden Tag hinaus
    ok(errs.length === 0, 'neue Regeln: keine Seitenfehler', errs.slice(0, 2));
    await c.close();
  }
  { // ---------- ältere Regeln: wie früher in Raten ----------
    MOCK = 'http://localhost:8792'; await fetch(MOCK + '/__reset'); await put('catalog', cat);
    const { c, p, errs, uid } = await open(b, 'Raten', true);
    const w0 = await dbGet('wallets/' + uid); w0.crates.k = 0; w0.crates.h = Date.now() - 60000; w0.crates.hh = 0; await put('wallets/' + uid, w0);
    await p.evaluate(() => window.__t.Wallet.sync()); await sleep(900);
    await p.evaluate(() => { document.getElementById('toast').style.display = 'none'; document.getElementById('btnCrates').click(); }); await sleep(900);
    await p.evaluate(() => window.__t.grantCrate(14, 'ach')); await sleep(3000);
    const w = await dbGet('wallets/' + uid);
    const v = await p.evaluate(() => ({ pend: window.__t.Crates.pendingGrants(), txt: document.getElementById('crPend').textContent, slow: !!window.__t.Wallet.grantSlow }));
    ok(w.crates.k === 10 && v.pend === 4 && v.slow, 'ältere Regeln: 10 sofort (Budget), 4 bleiben vorgemerkt – nichts verloren', { k: w.crates.k, pend: v.pend });
    ok(/\+4 Kisten unterwegs – nächste in \d+:\d\d/.test(v.txt), 'ältere Regeln: Hinweis mit Wartezeit wie bisher', v.txt);
    ok(errs.length === 0, 'ältere Regeln: keine Seitenfehler', errs.slice(0, 2));
    await c.close();
  }
  await b.close(); console.log('FAILS: ' + fails);
})();
