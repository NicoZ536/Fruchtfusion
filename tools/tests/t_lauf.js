// Durchlauf ohne Seitenfehler: Shop (alle Bereiche, kaufen, ausrüsten, Vorschau), Erfolge (abholen), Kisten-Menü, Bestenliste, Einstellungen,
// kurze Runde bis zur Ergebnis-Tafel – iPhone, PC und einmal mit reduzierter Bewegung. node t_lauf.js
const { chromium } = require('playwright'); const fs = require('fs'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const MOCK = 'http://localhost:8791'; const put = (path, v) => fetch(MOCK + '/__put', { method: 'POST', body: JSON.stringify({ path, v }) });
const dbGet = async p => { const j = await (await fetch(MOCK + '/__db')).json(); return p.split('/').reduce((o, k) => o && o[k], j.db); };
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'FAIL ') + m + (x !== undefined ? ' -> ' + JSON.stringify(x) : '')); if (!c) fails++; };
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const CFG = { iPhone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA }, PC: { viewport: { width: 1440, height: 900 } },
  'iPhone-ruhig': { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA, reducedMotion: 'reduce' }, 'PC-klein': { viewport: { width: 1000, height: 600 } } };
(async () => {
  await fetch(MOCK + '/__reset'); await put('catalog', JSON.parse(fs.readFileSync('/home/user/merge/catalog.json', 'utf8')));
  const b = await chromium.launch();
  for (const dn of Object.keys(CFG)) {
    const c = await b.newContext(CFG[dn]); await c.route(/firebase|identitytoolkit|securetoken/, r => r.abort());
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('console: ' + m.text()); });
    await p.addInitScript(nm => { if (!sessionStorage.getItem('i')) { sessionStorage.setItem('i', 1); localStorage.setItem('fruchtfusion.name', nm); localStorage.setItem('fruchtfusion.dailyHint', String(Math.floor((Date.now() + 3600e3) / 864e5) + 5)); localStorage.setItem('fruchtfusion.seenChallenge', '1'); } }, 'Lauf' + Object.keys(CFG).indexOf(dn));
    await p.goto('http://localhost:8766/index.html'); await sleep(2200);
    const T = (f, a) => p.evaluate(f, a), sync = async () => { await T(() => window.__t.Wallet.sync()); await sleep(500); };
    const click = async sel => { await T(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); }); await p.click(sel, { timeout: 5000 }); await sleep(450); };
    await sync(); const uid = await T(() => window.__t.Rank.uid);
    const w = await dbGet('wallets/' + uid); w.g = 900; w.c = 3000; w.crates.k = 2; w.stats = Object.assign({}, w.stats, { games: 12, merges: 150 }); await put('wallets/' + uid, w); await sync();
    ok(await T(() => window.__t.isPc) === /PC/.test(dn), dn + ': Variante ' + (/PC/.test(dn) ? 'PC' : 'Smartphone'));
    // ---- Shop ----
    await click('#btnShop'); await click('#scrShop .tab[data-shop=gems]'); await click('#scrShop .tab[data-shop=power]'); await click('#scrShop .tab[data-shop=cosm]'); await sleep(900);
    for (const g of ['sound', 'profile', 'world']) { await click('#cosmList [data-nav="g:' + g + '"]'); const subs = await T(() => [...document.querySelectorAll('#cosmList .cosSub button')].map(x => x.dataset.nav));
      for (const s of subs) { await T(s => { const e = document.querySelector('#cosmList [data-nav="' + s + '"]'); e.scrollIntoView({ block: 'nearest', inline: 'center' }); }, s); await click('#cosmList [data-nav="' + s + '"]'); ok(await T(s => window.__t.CosUi.slot === s.slice(2) && document.querySelectorAll('#cosmList .cosCard').length >= 1, s), dn + ': Kategorie ' + s + ' zeigt Karten'); } }
    if (!/PC/.test(dn)) { await click('#cosmList .cosFilt'); }
    await click('#cosmList [data-filter=miss]'); ok(await T(() => !document.querySelector('#cosmList .cosCard.def')), dn + ': Filter „Fehlt mir“ blendet Besessenes aus');
    await click('#cosmList [data-sort]'); ok(await T(() => { const pr = [...document.querySelectorAll('#cosmList .cosCard .cosFoot.price b')].map(x => +x.textContent.replace(/\D/g, '')); return pr.length > 3 && pr.every((v, i) => !i || v >= pr[i - 1]); }), dn + ': Sortierung nach Preis aufsteigend');
    await click('#cosmList [data-sort]'); await click('#cosmList [data-filter=all]');
    // Vorschau, kaufen, ausrüsten
    await T(() => { const U = window.__t.CosUi; U.view = 'slot'; U.group = 'world'; U.slot = 'glass'; U.render(); }); await sleep(900);
    await T(() => document.querySelector('#cosmList .cosCard[data-id=glass_eis]').scrollIntoView({ block: 'center' })); await click('#cosmList .cosCard[data-id=glass_eis]'); await sleep(1200);
    ok(await T(() => document.getElementById('scrCos').classList.contains('show') && !!document.querySelector('#cosStage canvas, #cosStage .cosScene')), dn + ': Vorschau offen');
    await click('#cosActions [data-act=buy]'); await click('#cosActions [data-act=buy], #cosActions [data-act=confirm], #cosActions .cb.c-green'); await sleep(700); await sync();
    ok(await T(() => window.__t.Cosmetics.owned('glass_eis')), dn + ': Frostglas gekauft', await T(() => [...document.querySelectorAll('#cosActions button')].map(x => x.dataset.act + ':' + x.textContent)));
    const eqBtn = await T(() => { const x = [...document.querySelectorAll('#cosActions button')].find(x => /Ausrüsten/.test(x.textContent)); if (x) { x.click(); return true; } return false; }); await sleep(600); await sync();
    ok(await T(() => window.__t.Cosmetics.equippedId('glass') === 'glass_eis'), dn + ': Frostglas ausgerüstet', eqBtn);
    await T(() => { if (document.getElementById('scrCos').classList.contains('show')) window.__t.CosPreview.close(); }); await sleep(500);
    ok(await T(() => /Ausgerüstet/.test((document.querySelector('#cosmList .cosCard[data-id=glass_eis] .cosFoot') || {}).textContent || '')), dn + ': Karte zeigt „Ausgerüstet“ (Liste aktualisiert, Scroll-Stand bleibt)');
    await click('#cosmList [data-nav=packs]'); await sleep(900); ok(await T(() => document.querySelectorAll('#cosmList .cosPack').length >= 5), dn + ': Packs sichtbar');
    await T(() => document.querySelector('#cosmList .cosPack').scrollIntoView({ block: 'center' })); await click('#cosmList .cosPack'); await sleep(1200); ok(await T(() => document.getElementById('scrCos').classList.contains('show')), dn + ': Pack-Vorschau offen'); await T(() => window.__t.CosPreview.close()); await sleep(500);
    await click('#cosmList [data-nav=mine]'); await sleep(700);
    ok(await T(() => { const t = document.querySelector('#cosmList [data-pick=glass]'); return document.querySelectorAll('#cosmList .cosSlotRow').length === 12 && /Frostglas/.test(t.textContent) && !!t.querySelector('.cosThumb .cthumb') && !!document.querySelector('#cosmList .cosLook .rRow') && !document.querySelector('#cosmList .cosEmpty'); }), dn + ': Meine Sachen zeigt 12 Plätze, das Frostglas mit Bild und die Profil-Zeile');
    await T(() => document.querySelector('#cosmList [data-pick=glass]').scrollIntoView({ block: 'center' })); await click('#cosmList [data-pick=glass]'); ok(await T(() => document.querySelectorAll('#cosmList .cosCard').length === 2), dn + ': Auswahl zeigt Standard und Frostglas');
    await click('#cosmList .cosBack'); await click('#btnShopBack');
    // ---- Erfolge ----
    await click('#btnAch'); await sleep(600);
    const nCl = await T(() => document.querySelectorAll('#achList .achClaim').length); ok(nCl >= 2, dn + ': Erfolge abholbar', nCl);
    const c0 = await T(() => window.__t.coins); await T(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); document.getElementById('achPop').classList.remove('show'); }); await p.click('#achList .achClaim'); await sleep(700); await sync();
    ok(await T(() => document.querySelectorAll('#achList .achRow.claimed').length >= 1) && await T(() => window.__t.coins) > c0, dn + ': Erfolg abgeholt, Münzen gutgeschrieben, Zeile „abgeholt“');
    for (const t of [3, 6, 0]) await click('#achTiers [data-tier="' + t + '"]'); for (const st of ['open', 'unlocked', 'claimed', 'all']) await click('#achStatus [data-st=' + st + ']');
    await click('#btnAchBack');
    // ---- Kisten-Menü, Bestenliste, Einstellungen ----
    await click('#btnCrates'); await sleep(700); ok(await T(() => /2/.test(document.getElementById('crStock').textContent)), dn + ': Kisten-Menü zeigt Vorrat'); await click('#btnCrInfo'); await sleep(500); await click('#btnCrInfoClose'); await click('#btnCrBack');
    await click('#top3'); await sleep(900); ok(await T(() => document.getElementById('scrRank').classList.contains('show')), dn + ': Bestenliste offen'); await click('#btnRankBack');
    await click('#btnDaily'); await sleep(900); await click('#scrDaily .tab[data-tab=wins]'); await click('#scrDaily .tab[data-tab=yday]'); await click('#btnDailyBack');
    await click('#btnSound3'); await sleep(400); ok(await T(() => document.getElementById('sndPop').classList.contains('show') || document.getElementById('sndPop').getAttribute('aria-hidden') === 'false'), dn + ': Einstellungen offen'); await click('#btnSndClose');
    // ---- kurze Runde bis zur Ergebnis-Tafel ----
    await T(() => document.getElementById('btnPlay').click()); await sleep(1200);
    for (let i = 0; i < 5; i++) { await p.mouse.click(CFG[dn].viewport.width / 2 + (i - 2) * 30, CFG[dn].viewport.height / 2); await sleep(700); }
    await T(() => window.__t.beginEnding());
    for (let i = 0; i < 80; i++) { const st = await T(() => window.__t.state); if (st === 'revive') await T(() => document.getElementById('btnGiveUp').click()); if (st === 'over') break; await sleep(150); }
    await sleep(2500); ok(await T(() => document.getElementById('scrOver').classList.contains('show')), dn + ': Ergebnis-Tafel');
    await T(() => document.getElementById('btnHome2').click()); await sleep(700);
    ok(!errs.length, dn + ': keine Seitenfehler', errs.slice(0, 4));
    await c.close();
  }
  await b.close(); console.log('FAILS: ' + fails);
})();
