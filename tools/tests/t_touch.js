// Echtes Wischen (CDP-Touch) in den neuen Reihen/Listen und Klick-Treffer auf dem iPhone-Profil (mit .hapHit-Flächen)
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'FAIL ') + m + (x !== undefined ? ' -> ' + JSON.stringify(x) : '')); if (!c) fails++; };
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[390, 844], [360, 640], [320, 460]]) {
    const dn = w + 'x' + h;
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA }); await c.route(/firebase|identitytoolkit|securetoken/, r => r.abort());
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { localStorage.setItem('fruchtfusion.name', 'Wisch'); localStorage.setItem('fruchtfusion.seenChallenge', '1'); localStorage.setItem('fruchtfusion.dailyHint', String(Math.floor((Date.now() + 3600e3) / 864e5) + 5)); });
    await p.goto('http://localhost:8765/index.html'); await sleep(1500);
    const cdp = await c.newCDPSession(p);
    const swipe = async (x0, y0, x1, y1) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
      for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / 12, y: y0 + (y1 - y0) * i / 12 }] }); await sleep(16); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(500);
    };
    const tap = async (x, y) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(30); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(450); };
    const T = (f, a) => p.evaluate(f, a);
    await T(() => { document.getElementById('toast').style.display = 'none'; window.openShop(); window.setShopTab('cosm'); }); await sleep(1600);
    ok(await T(() => document.querySelectorAll('.hapHit').length > 20), dn + ': iPhone-Profil aktiv (hapHit-Flächen vorhanden)');
    // --- waagerecht: Kategorien-Reihe ---
    const hs = async (sel, name, must) => {
      const r = await T(s => { const e = document.querySelector(s), b = e.getBoundingClientRect(); return { x: b.left + b.width * 0.7, y: b.top + b.height / 2, w: b.width, l: e.scrollLeft, max: e.scrollWidth - e.clientWidth }; }, sel);
      if (r.max < 8) { ok(!must, dn + ': ' + name + ' passt ganz in die Breite (kein Wischen nötig)', r.max); return; }
      const back = r.l > r.max / 2, d = Math.min(150, r.w * 0.55);   // steht die Reihe schon am Ende, in die andere Richtung wischen
      await swipe(back ? r.x - d : r.x, r.y, back ? r.x : r.x - d, r.y);
      const l = await T(s => document.querySelector(s).scrollLeft, sel);
      ok(Math.abs(l - r.l) > 15, dn + ': ' + name + ' lässt sich waagerecht wischen', { vorher: r.l, nachher: l, max: r.max });
    };
    await hs('#cosmList .cosSub', 'Kategorien-Reihe (Spielwelt)', true);
    await hs('#cosmList .cosNav', 'Bereichs-Leiste', false);
    // --- senkrecht: Kartenliste ---
    const vs = async (name) => {
      const r = await T(() => { const e = window.__t.CosUi.scroller(), b = e.getBoundingClientRect(); return { cls: e.className || e.id, x: b.left + b.width / 2, y: b.top + b.height * 0.8, h: b.height, top: e.scrollTop, max: e.scrollHeight - e.clientHeight }; });
      await swipe(r.x, r.y, r.x, r.y - Math.min(240, r.h * 0.6));
      const t = await T(() => window.__t.CosUi.scroller().scrollTop);
      ok(r.max > 20 && t > r.top + 20, dn + ': ' + name + ' lässt sich senkrecht wischen (' + r.cls + ')', { vorher: r.top, nachher: t, max: r.max });
    };
    await vs('Kartenliste');
    await T(() => { const U = window.__t.CosUi; U.view = 'mine'; U.render(); document.getElementById('cosmList').scrollTop = 0; }); await sleep(900); await vs('Meine Sachen');
    await T(() => { const U = window.__t.CosUi; U.view = 'packs'; U.render(); document.getElementById('cosmList').scrollTop = 0; }); await sleep(1200); await vs('Packs');
    // --- Klick-Treffer: Mitte jedes Knopfs gehört zum Knopf (hapHit-Fläche des eigenen Knopfs) ---
    const hit = async (name) => {
      const r = await T(() => { const sc = document.getElementById('cosmList').getBoundingClientRect(); let bad = [], n = 0;
        document.querySelectorAll('#cosmList button').forEach(bt => { const b = bt.getBoundingClientRect(); if (b.width < 2 || b.top < sc.top || b.bottom > sc.bottom || b.left < sc.left - 1 || b.right > sc.right + 1) return;
          // waagerecht angeschnittene Chips auslassen
          const row = bt.closest('.cosNav,.cosSub'); if (row) { const rb = row.getBoundingClientRect(); if (b.left < rb.left + 22 || b.right > rb.right - 22) return; }
          const grid = bt.closest('.cosGrid'); if (grid) { const gb = grid.getBoundingClientRect(); if (b.top < gb.top + 8 || b.bottom > gb.bottom - 12) return; }
          n++; const el = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); if (!el || el.closest('button') !== bt) bad.push((bt.dataset.nav || bt.dataset.id || bt.dataset.pick || bt.className) + ' <- ' + (el && (el.closest('button') || el).className));
          const h = Math.round(b.height); if (bt.closest('.cosTop') && h < 30) bad.push('zu niedrig: ' + bt.className + ' ' + h); });
        return { n, bad }; });
      ok(r.n >= 2 && !r.bad.length, dn + ': Klick-Treffer ' + name + ' (' + r.n + ' Knöpfe)', r.bad);
    };
    await T(() => { const U = window.__t.CosUi; U.view = 'slot'; U.group = 'world'; U.slot = 'fruitSkin'; U.tools = true; U.render(); document.getElementById('cosmList').scrollTop = 0; }); await sleep(1300); await hit('Kategorie mit offenen Filtern');
    await T(() => { const U = window.__t.CosUi; U.view = 'mine'; U.render(); }); await sleep(900); await hit('Meine Sachen');
    // --- echte Tipps: Navigation reagiert ---
    await T(() => { const U = window.__t.CosUi; U.view = 'slot'; U.group = 'world'; U.slot = 'fruitSkin'; U.tools = false; U.filter = 'all'; U.render(); document.getElementById('cosmList').scrollTop = 0; }); await sleep(1300);
    const center = sel => T(s => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, b.height]; }, sel);
    let q = await center('#cosmList [data-nav="s:glass"]'); await tap(q[0], q[1]); ok(await T(() => window.__t.CosUi.slot === 'glass'), dn + ': Tipp auf „Glas“ wechselt die Kategorie');
    q = await center('#cosmList [data-nav="s:glass"]'); await tap(q[0], q[1] + q[2] / 2 + 3); ok(await T(() => window.__t.CosUi.slot === 'glass'), dn + ': Tipp knapp unter der Pille trifft noch (44-px-Fläche)');
    q = await center('#cosmList .cosFilt'); await tap(q[0], q[1]); ok(await T(() => window.__t.CosUi.tools === true && getComputedStyle(document.querySelector('#cosmList .cosTools')).display !== 'none'), dn + ': Filter-Knopf klappt Filter und Sortierung auf');
    q = await center('#cosmList [data-filter=own]'); await tap(q[0], q[1]); ok(await T(() => window.__t.CosUi.filter === 'own' && document.querySelector('#cosmList .cosFilt').classList.contains('act')), dn + ': Filter „Besitze ich“ gesetzt, Punkt am Filter-Knopf');
    q = await center('#cosmList [data-sort]'); await tap(q[0], q[1]); ok(await T(() => window.__t.CosUi.sort === 'price'), dn + ': Sortierung umgeschaltet');
    q = await center('#cosmList .cosFilt'); await tap(q[0], q[1]); ok(await T(() => window.__t.CosUi.tools === false && getComputedStyle(document.querySelector('#cosmList .cosTools')).display === 'none'), dn + ': Filter wieder zugeklappt');
    q = await center('#cosmList [data-nav="g:profile"]'); await tap(q[0], q[1]); ok(await T(() => window.__t.CosUi.group === 'profile' && window.__t.CosUi.slot === 'nameStyle'), dn + ': Tipp auf „Profil“ wechselt die Gruppe');
    q = await center('#cosmList [data-nav=mine]'); await tap(q[0], q[1]); ok(await T(() => window.__t.CosUi.view === 'mine' && !!document.querySelector('#cosmList .cosEmpty')), dn + ': „Meine Sachen“ offen, leerer Zustand mit nächstem Schritt');
    await T(() => { const e = document.querySelector('#cosmList [data-pick=glass]'); e.scrollIntoView({ block: 'center' }); }); await sleep(300);
    q = await center('#cosmList [data-pick=glass]'); await tap(q[0], q[1]); ok(await T(() => window.__t.CosUi.view === 'pick' && window.__t.CosUi.slot === 'glass'), dn + ': Kachel „Glas-Design“ öffnet die Auswahl');
    q = await center('#cosmList .cosBack'); await tap(q[0], q[1]); ok(await T(() => window.__t.CosUi.view === 'mine'), dn + ': Zurück-Knopf der Auswahl führt zu „Meine Sachen“');
    await T(() => { const U = window.__t.CosUi; U.view = 'pick'; U.slot = 'glass'; U.render(); }); await sleep(700);
    await T(() => document.querySelector('#cosmList .cosEmpty .cb').scrollIntoView({ block: 'center' })); await sleep(300);
    q = await center('#cosmList .cosEmpty .cb'); await tap(q[0], q[1]); ok(await T(() => window.__t.CosUi.view === 'slot' && window.__t.CosUi.slot === 'glass' && window.__t.CosUi.group === 'world'), dn + ': „Im Shop ansehen“ führt in die Kategorie');
    await T(() => { const U = window.__t.CosUi; U.filter = 'all'; U.sort = 'rarity'; U.render(); }); await sleep(900);
    await T(() => { const e = document.querySelector('#cosmList .cosCard[data-id=glass_eis]'); e.scrollIntoView({ block: 'center' }); }); await sleep(300);
    q = await center('#cosmList .cosCard[data-id=glass_eis]'); await tap(q[0], q[1]); await sleep(900); ok(await T(() => document.getElementById('scrCos').classList.contains('show')), dn + ': Tipp auf eine Karte öffnet die Vorschau');
    await T(() => window.__t.CosPreview.close()); await sleep(400);
    await T(() => document.getElementById('btnShopBack').click()); await sleep(600);
    // --- Erfolge: Stufen-Reihe waagerecht, Liste senkrecht ---
    await T(() => window.__t.openAchievements()); await sleep(900);
    await hs('#achTiers', 'Erfolge: Stufen-Reihe', true);
    ok(await T(() => document.getElementById('achTiers').classList.contains('fL')), dn + ': Stufen-Reihe blendet links aus, sobald gewischt');
    const a0 = await T(() => { const e = document.getElementById('achList'), b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height * 0.8, h: b.height }; });
    await swipe(a0.x, a0.y, a0.x, a0.y - Math.min(220, a0.h * 0.6)); ok(await T(() => document.getElementById('achList').scrollTop > 20), dn + ': Erfolge-Liste lässt sich wischen');
    ok(!errs.length, dn + ': keine Seitenfehler', errs);
    await c.close();
  }
  await b.close(); console.log('FAILS: ' + fails);
})();
