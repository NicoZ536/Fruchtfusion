// Kisten kaufen (500 / 2.000 / 3.200 Münzen): Anzeige (Handy, kleines Handy, PC), Kauf, „Sicher?“, zu wenig Münzen, Regel mit
// Manipulationsversuchen, ältere Regeln (Kauf abgelehnt -> Münzen wieder da), mehrere Käufe hintereinander
const { chromium, devices } = require('playwright');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const S = '/tmp/claude-0/s/958345911655/scratchpad/kauf/';
let MOCK = 'http://localhost:8791';
const put = (path, v) => fetch(MOCK + '/__put', { method: 'POST', body: JSON.stringify({ path, v }) });
const dbGet = async p => { const j = await (await fetch(MOCK + '/__db')).json(); return p.split('/').reduce((o, k) => o && o[k], j.db); };
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'FAIL ') + m + (x !== undefined ? '  [' + (typeof x === 'string' ? x : JSON.stringify(x)) + ']' : '')); if (!c) fails++; };
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
async function open(b, o, name, redirect) {
  const c = await b.newContext(o); await c.route(/firebase|identitytoolkit|securetoken/, r => r.abort());
  if (redirect) await c.route('http://localhost:8791/**', r => r.continue({ url: r.request().url().replace(':8791', ':8792') }));
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(nm => { localStorage.setItem('fruchtfusion.name', nm); localStorage.setItem('fruchtfusion.dailyHint', String(Math.floor((Date.now() + 3600e3) / 864e5) + 5)); localStorage.setItem('fruchtfusion.seenChallenge', '1'); }, name);
  await p.goto('http://localhost:8766/index.html'); await sleep(2500);
  await p.evaluate(() => window.__t.Wallet.sync()); await sleep(900);
  const uid = await p.evaluate(() => window.__t.Rank.uid);
  return { c, p, errs, uid };
}
const seed = async (p, uid, coins, k) => { const w = await dbGet('wallets/' + uid); w.c = coins; w.crates.k = k; w.crates.hh = 0; w.crates.h = Date.now() - 60000; await put('wallets/' + uid, w); await p.evaluate(() => window.__t.Wallet.sync()); await sleep(900); };
const view = p => p.evaluate(() => ({ coins: document.getElementById('crCoins').textContent, num: (document.querySelector('#crStock .crStockNum') || {}).textContent, pend: document.getElementById('crPend').textContent, toast: document.getElementById('toast').textContent, kbq: window.__t.Wallet.q.kbq.length,
  btn: [...document.querySelectorAll('#crShop .buy')].map(b => b.textContent.trim() + (b.classList.contains('poor') ? '!' : '') + (b.classList.contains('confirm') ? '?' : '')) }));
const clickBuy = (p, n) => p.evaluate(n => document.querySelector('#crShop .buy[data-crbuy="' + n + '"]').click(), n);
(async () => {
  await fetch(MOCK + '/__reset'); await put('catalog', JSON.parse(require('fs').readFileSync('/home/user/merge/catalog.json', 'utf8')));
  const b = await chromium.launch();
  // ---------- A: Anzeige und Kauf auf drei Geräten ----------
  for (const [n, o] of [['i13', Object.assign({}, devices['iPhone 13'])], ['klein', { viewport: { width: 320, height: 460 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA }], ['pc', { viewport: { width: 1440, height: 900 } }], ['pcklein', { viewport: { width: 1000, height: 600 } }]]) {
    const { c, p, errs, uid } = await open(b, o, 'K' + n);
    await seed(p, uid, 6000, 2);
    await p.evaluate(() => { document.getElementById('toast').style.display = 'none'; document.getElementById('btnCrates').click(); }); await sleep(1200);
    await p.evaluate(() => { const s = document.getElementById('crScroll'); const e = document.getElementById('crShop'); s.scrollTop = Math.max(0, e.offsetTop - s.offsetTop - 60); }); await sleep(300);
    const lay = await p.evaluate(() => {
      const box = document.getElementById('crShop'), sc = document.getElementById('crScroll').getBoundingClientRect(), tiles = [...box.querySelectorAll('.crOffer')];
      const k = +(getComputedStyle(document.documentElement).getPropertyValue('--k')) || 1;
      return { txt: tiles.map(t => t.textContent.replace(/\s+/g, ' ').trim()), isPc: document.documentElement.classList.contains('pc'),
        over: tiles.map(t => [...t.querySelectorAll('.crOfferN,.crOfferEach,.buy')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.className + ' ' + e.scrollWidth + '>' + e.clientWidth).join(',')),
        inside: tiles.every(t => { const r = t.getBoundingClientRect(); return r.left >= sc.left - 1 && r.right <= sc.right + 1; }),
        sameTop: new Set(tiles.map(t => Math.round(t.getBoundingClientRect().top))).size === 1, sameH: new Set(tiles.map(t => Math.round(t.getBoundingClientRect().height))).size === 1,
        btnH: [...box.querySelectorAll('.buy')].map(e => Math.round(e.getBoundingClientRect().height)), btnW: [...box.querySelectorAll('.buy')].map(e => Math.round(e.getBoundingClientRect().width)),
        hit: [...box.querySelectorAll('.buy')].map(e => { const r = e.getBoundingClientRect(); const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!el && el.closest('.buy') === e; }),
        hap: [...box.querySelectorAll('.buy')].map(e => !!e.querySelector('.hapHit')), head: document.querySelector('.crShopHead').textContent.replace(/\s+/g, ' ').trim(),
        saveVis: [...box.querySelectorAll('.crOfferSave')].map(e => { const r = e.getBoundingClientRect(); return r.right <= sc.right + 1 && r.top >= sc.top - 1; }) };
    });
    ok(lay.txt.length === 3 && /^1 Kiste\s*500$/.test(lay.txt[0]) && /−20 %.*5 Kisten.*je 400.*2\.000/.test(lay.txt[1]) && /−36 %.*10 Kisten.*je 320.*3\.200/.test(lay.txt[2]), n + ': drei Angebote mit Anzahl, Preis, Stückpreis und Rabatt', lay.txt);
    ok(lay.head === 'Kisten kaufen6.000', n + ': Überschrift mit Guthaben', lay.head);
    ok(!lay.over.some(Boolean) && lay.inside && lay.sameTop && lay.sameH, n + ': Kacheln nebeneinander, gleich hoch, nichts läuft über', { over: lay.over, inside: lay.inside, sameTop: lay.sameTop, sameH: lay.sameH });
    ok(lay.hit.every(Boolean) && lay.saveVis.every(Boolean), n + ': Klick trifft jeden Kaufknopf, Rabatt-Marken sichtbar', { hit: lay.hit, hap: lay.hap, btnH: lay.btnH, btnW: lay.btnW });
    if (n === 'i13' || n === 'klein') ok(lay.hap.every(Boolean), n + ': jeder Kaufknopf hat eine Vibrations-Fläche');
    await p.screenshot({ path: S + n + '_vor.png' });
    // 1 Kiste: sofort
    await clickBuy(p, 1); await sleep(60);
    let v = await view(p);
    ok(v.coins === '5.500', n + ': Münzen sofort abgezogen', v.coins);
    await sleep(1500); v = await view(p);
    let w = await dbGet('wallets/' + uid);
    ok(w.c === 5500 && w.crates.k === 3, n + ': 1 Kiste gekauft – Server: 500 Münzen weniger, 1 Kiste mehr', { c: w.c, k: w.crates.k });
    ok(v.num === '3' && v.coins === '5.500' && v.kbq === 0 && /1 Kiste gekauft/.test(v.toast), n + ': Vorrat und Guthaben stimmen, Hinweis „1 Kiste gekauft“', v);
    // 5 Kisten: erst „Sicher?“
    await clickBuy(p, 5); await sleep(200); v = await view(p); w = await dbGet('wallets/' + uid);
    const sOver = await p.evaluate(() => { const e = document.querySelector('#crShop .buy.confirm'); return e ? e.scrollWidth - e.clientWidth : 99; });
    ok(/Sicher\?\?/.test(v.btn[1]) && w.c === 5500 && v.kbq === 0 && sOver <= 1, n + ': Paket fragt erst „Sicher?“ (passt in den Knopf), noch nichts gekauft', { btn: v.btn, sOver });
    await p.screenshot({ path: S + n + '_sicher.png' });
    await clickBuy(p, 5); await sleep(1500); v = await view(p); w = await dbGet('wallets/' + uid);
    ok(w.c === 3500 && w.crates.k === 8 && v.num === '8' && v.coins === '3.500', n + ': 5 Kisten für 2.000', { c: w.c, k: w.crates.k, num: v.num });
    // 10 Kisten
    await clickBuy(p, 10); await sleep(150); await clickBuy(p, 10); await sleep(1500); await p.evaluate(() => { document.getElementById('toast').textContent = ''; }); v = await view(p); w = await dbGet('wallets/' + uid);
    ok(w.c === 300 && w.crates.k === 18 && v.num === '18' && v.coins === '300', n + ': 10 Kisten für 3.200', { c: w.c, k: w.crates.k, num: v.num });
    ok(v.btn.every(t => /!/.test(t)), n + ': Knöpfe grau, wenn die Münzen nicht reichen', v.btn);
    // zu wenig Münzen
    await clickBuy(p, 1); await sleep(400); v = await view(p); w = await dbGet('wallets/' + uid);
    ok(/fehlen 200 Münzen/.test(v.toast) && w.c === 300 && w.crates.k === 18 && v.kbq === 0, n + ': zu wenig Münzen -> Hinweis, nichts gekauft', v.toast);
    await p.screenshot({ path: S + n + '_nach.png' });
    // Zeitstempel sonst: gekaufte Kisten lassen sich öffnen (Vorrat sinkt)
    if (n === 'i13') {
      const opened = await p.evaluate(async () => { const r = window.__t.Crates.open(); if (!r || r.err) return 'err'; try { await r.p; return 'ok'; } catch (e) { return 'no'; } });
      w = await dbGet('wallets/' + uid);
      ok(opened === 'ok' && w.crates.k === 17, n + ': gekaufte Kiste lässt sich öffnen', { opened, k: w.crates.k });
      // Info-Dialog
      await p.evaluate(() => document.getElementById('btnCrInfo').click()); await sleep(600);
      const info = await p.evaluate(() => document.getElementById('crInfoBody').textContent);
      ok(/Kaufen1 für 500 · 5 für 2\.000 · 10 für 3\.200 Münzen\./.test(info), n + ': „Was ist drin?“ nennt die Preise', (info.match(/Kaufen.{0,60}/) || [''])[0]);
    }
    ok(errs.length === 0, n + ': keine Seitenfehler', errs.slice(0, 2));
    await c.close();
  }
  // ---------- B: Regel mit Manipulationsversuchen (direkt per REST) ----------
  {
    const { c, p, uid } = await open(b, { viewport: { width: 390, height: 844 } }, 'Kmanip');
    await seed(p, uid, 20000, 0);
    const tok = 'tok-' + uid;
    const attempt = async (name, fn, want) => {
      const w = await dbGet('wallets/' + uid); const x = JSON.parse(JSON.stringify(w)); fn(x, w); x.t = { '.sv': 'timestamp' };
      const r = await fetch(MOCK + '/.json?auth=' + encodeURIComponent(tok), { method: 'PATCH', body: JSON.stringify({ ['wallets/' + uid]: x }) });
      ok((r.status === 200) === want, 'Regel: ' + name + (want ? ' -> angenommen' : ' -> abgelehnt'), r.status);
    };
    await attempt('1 Kiste ohne zu zahlen', x => { x.crates.k += 1; }, false);
    await attempt('1 Kiste für 100 Münzen', x => { x.crates.k += 1; x.c -= 100; }, false);
    await attempt('5 Kisten für 1.000 Münzen', x => { x.crates.k += 5; x.c -= 1000; }, false);
    await attempt('10 Kisten zum Preis von 5', x => { x.crates.k += 10; x.c -= 2000; }, false);
    await attempt('3 Kisten für 1.500 (kein Angebot)', x => { x.crates.k += 3; x.c -= 1500; }, false);
    await attempt('20 Kisten für 6.400 in einem Schreibvorgang', x => { x.crates.k += 20; x.c -= 6400; }, false);
    await attempt('Kauf plus Gutschrift im selben Schreibvorgang', x => { x.crates.k += 6; x.crates.kg += 1; x.c -= 2000; }, false);
    await attempt('Kauf plus Gratis-Kiste im selben Schreibvorgang', x => { x.crates.k += 2; x.crates.hk += 1; x.crates.hh += 1; x.crates.h = Date.now(); x.c -= 500; }, false);
    await attempt('Kauf plus Öffnen im selben Schreibvorgang', x => { x.crates.k += 1; x.crates.o += 1; x.crates.last = { t: 'common', o: x.crates.o, u: '00000', c: 100, g: 0 }; x.c -= 400; }, false);
    await attempt('Kisten zurückgeben (Vorrat −5, Münzen +2.000)', x => { x.crates.k = Math.max(0, x.crates.k - 5); x.c += 2000; }, false);
    await attempt('ehrlich: 1 Kiste für 500', x => { x.crates.k += 1; x.c -= 500; }, true);
    await attempt('ehrlich: 5 Kisten für 2.000', x => { x.crates.k += 5; x.c -= 2000; }, true);
    await attempt('ehrlich: 10 Kisten für 3.200', x => { x.crates.k += 10; x.c -= 3200; }, true);
    await attempt('normales Schreiben ohne Kauf (ältere Spielversion)', x => { x.c -= 10; }, true);
    const w = await dbGet('wallets/' + uid);
    ok(w.crates.k === 16 && w.c === 20000 - 500 - 2000 - 3200 - 10, 'Regel: Endstand passt (16 Kisten, 14.290 Münzen)', { k: w.crates.k, c: w.c });
    // ---------- D: mehrere Käufe schnell hintereinander ----------
    await p.evaluate(() => window.__t.Wallet.sync()); await sleep(900);
    await p.evaluate(() => { document.getElementById('toast').style.display = 'none'; document.getElementById('btnCrates').click(); }); await sleep(1000);
    await clickBuy(p, 1); await clickBuy(p, 1); await clickBuy(p, 1); await sleep(80);
    let v = await view(p);
    ok(/Kisten? (wird|werden) gekauft/.test(v.pend) || v.kbq === 0, 'Schnellkauf: Hinweis „werden gekauft …“ solange gespeichert wird', v.pend);
    await sleep(3000); v = await view(p); const w2 = await dbGet('wallets/' + uid);
    ok(w2.crates.k === 19 && w2.c === 14290 - 1500 && v.kbq === 0 && v.num === '19', 'Schnellkauf: drei einzelne Käufe kommen alle an', { k: w2.crates.k, c: w2.c, num: v.num });
    // Neuladen mitten im Kauf: Kauf bleibt vorgemerkt und wird nachgeholt
    await p.evaluate(() => { const W = window.__t.Wallet; W.schedule = () => {}; W.sync = () => Promise.resolve(); });
    await clickBuy(p, 1); await sleep(200);
    const q = await p.evaluate(() => window.__t.Wallet.q.kbq.slice());
    await p.reload(); await sleep(3500);
    const w3 = await dbGet('wallets/' + uid), q3 = await p.evaluate(() => window.__t.Wallet.q.kbq.length);
    ok(q.length === 1 && w3.crates.k === 20 && w3.c === 14290 - 2000 && q3 === 0, 'Neuladen mitten im Kauf: wird nachgeholt, nichts doppelt', { vorher: q, k: w3.crates.k, c: w3.c });
    await c.close();
  }
  // ---------- C: ältere Regeln (Kauf noch nicht veröffentlicht) ----------
  {
    MOCK = 'http://localhost:8792';
    await fetch(MOCK + '/__reset'); await put('catalog', JSON.parse(require('fs').readFileSync('/home/user/merge/catalog.json', 'utf8')));
    const { c, p, errs, uid } = await open(b, Object.assign({}, devices['iPhone 13']), 'Kalt', true);
    await seed(p, uid, 6000, 2);
    await p.evaluate(() => { document.getElementById('toast').style.display = 'none'; document.getElementById('btnCrates').click(); }); await sleep(1000);
    await p.evaluate(() => { document.getElementById('toast').style.display = ''; });
    await clickBuy(p, 1); await sleep(2500);
    let v = await view(p), w = await dbGet('wallets/' + uid);
    ok(w.c === 6000 && w.crates.k === 2, 'ältere Regeln: Server unverändert (kein Geld weg, keine Kiste)', { c: w.c, k: w.crates.k });
    ok(v.coins === '6.000' && v.num === '2' && v.kbq === 0 && /Kauf hat nicht geklappt/.test(v.toast), 'ältere Regeln: Münzen wieder da, Hinweis', v);
    await p.screenshot({ path: S + 'alt_abgelehnt.png' });
    // danach läuft alles andere weiter: Münzen verdienen und speichern
    await p.evaluate(() => { window.__t.Wallet.earn(25, 0); return window.__t.Wallet.sync(); }); await sleep(1500);
    w = await dbGet('wallets/' + uid);
    ok(w.c === 6025, 'ältere Regeln: übriges Speichern läuft weiter', w.c);
    // zweiter Versuch: wieder sauber zurück
    await clickBuy(p, 5); await sleep(150); await clickBuy(p, 5); await sleep(2500);
    v = await view(p); w = await dbGet('wallets/' + uid);
    ok(w.c === 6025 && w.crates.k === 2 && v.coins === '6.025' && v.kbq === 0, 'ältere Regeln: auch das Paket wird sauber zurückgebucht', { c: w.c, k: w.crates.k, coins: v.coins });
    ok(errs.length === 0, 'ältere Regeln: keine Seitenfehler', errs.slice(0, 2));
    await c.close();
  }
  await b.close();
  console.log('FAILS: ' + fails);
})();
