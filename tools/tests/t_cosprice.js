// Cosmetics 20 % günstiger (11.12.2026): Preise = früherer Preis × 0,8 (aufgerundet), Anzeige als Normalpreis, Kauf gegen neuen und früheren Katalog,
// Pack (auch mit nur noch einem fehlenden Teil)
const fs = require('fs');
const L = require('./t_konto_lib.js');
const { chromium, sleep, ok, reset, ev, open, until, dbGet } = L;
const OLDCAT = JSON.parse(fs.readFileSync('/tmp/claude-0/s/958345911655/scratchpad/catalog_vor88.json', 'utf8'));
const S = '/tmp/claude-0/s/958345911655/scratchpad/konto/';
const idle = p => until(p, '!Wallet.pending() && !Wallet.busy', 12000);
(async () => {
  const b = await chromium.launch();
  for (const cat of ['neu', 'alt']) {
    await reset(); if (cat === 'alt') await L.put('catalog', OLDCAT);
    const p = await open(b, { name: 'Cora', dev: cat === 'neu' ? 'iphone' : 'pcKlein' });
    ok((await until(p, 'Wallet.live && Wallet.state === "ok" && !Wallet.busy', 10000)) >= 0, cat + ': bereit');
    const uid = await ev(p, 'Rank.uid');
    const w = await dbGet('wallets/' + uid); w.g = 6000; await L.put('wallets/' + uid, w); await ev(p, 'Wallet.sync()'); await sleep(900);
    // Preise: jeder kaufbare Artikel = früherer Katalogpreis × 0,8, aufgerundet
    const prices = await ev(p, 'JSON.stringify(COSMETICS_CATALOG.filter(it => it.price != null && !it.dev).map(it => [it.id, it.price]))').then(JSON.parse);
    const bad = prices.filter(([id, pr]) => !OLDCAT.items[id] || pr !== Math.ceil(OLDCAT.items[id].p * 0.8 - 1e-6));
    ok(prices.length > 100 && !bad.length, cat + ': ' + prices.length + ' Preise = früher × 0,8 (aufgerundet)', bad.slice(0, 5));
    if (cat === 'neu') {
      // Anzeige im Shop: Karte zeigt den neuen Preis, kein Streichpreis / Rabatt-Hinweis
      await ev(p, 'openShop(); setShopTab("cosm"); CosUi.group = "world"; CosUi.slot = "fruitSkin"; CosUi.view = "slot"; CosUi.render();'); await sleep(1500);
      const card = await p.evaluate(() => { const c = [...document.querySelectorAll('#cosmList [data-id], #cosmList .cosCard')].find(e => /Zucker/.test(e.textContent)); return c ? c.textContent.replace(/\s+/g, ' ').trim() : null; });
      ok(card && /48/.test(card) && !/60|%|statt/.test(card), cat + ': Karte „Zucker“ zeigt 48 Juwelen als normalen Preis', card);
      await p.screenshot({ path: S + 'cosprice_shop.png' });
      await ev(p, 'closeShop()'); await sleep(300);
    }
    // Einzelkäufe (darunter die beiden aufgerundeten Preisstufen 39 und 20)
    for (const [id, want] of [['fruitSkin_zucker', 48], ['ui_retro', 39], ['trail_zucker', 20], ['fruitSkin_gold', 720], ['title_eis', 16]]) {
      const g0 = await dbGet('wallets/' + uid + '/g');
      const r = await ev(p, 'Cosmetics.buy("' + id + '")'); await ev(p, 'Wallet.sync()'); await idle(p); await sleep(300);
      const g1 = await dbGet('wallets/' + uid + '/g'), own = await dbGet('wallets/' + uid + '/cosmetics/owned/' + id);
      ok(r === 'ok' && own === true && g0 - g1 === want, cat + ': ' + id + ' für ' + want + ' Juwelen gekauft (Server)', { r, own, paid: g0 - g1 });
    }
    // Pack: alle fehlenden Teile, 80 % der neuen Einzelpreise (aufgerundet)
    const pk = await ev(p, '(() => { const P = COSMETIC_PACKS.find(x => x.id === "pack_neon") || COSMETIC_PACKS.find(x => /neon/.test(x.id)); const i = Cosmetics.packInfo(P); return JSON.stringify({ id: P.id, n: i.buyable.length, sum: i.sum, price: i.price }); })()').then(JSON.parse);
    ok(pk.n >= 3 && pk.price === Math.ceil(pk.sum * 0.8 - 1e-6), cat + ': Pack ' + pk.id + ' = 80 % von ' + pk.sum, pk);
    let g0 = await dbGet('wallets/' + uid + '/g');
    const rp = await ev(p, 'Cosmetics.buyPack(COSMETIC_PACKS.find(x => x.id === "' + pk.id + '"))'); await ev(p, 'Wallet.sync()'); await idle(p); await sleep(300);
    ok(rp === 'ok' && g0 - (await dbGet('wallets/' + uid + '/g')) === pk.price && (await ev(p, 'Cosmetics.packInfo(COSMETIC_PACKS.find(x => x.id === "' + pk.id + '")).complete')), cat + ': Pack gekauft, ' + pk.price + ' Juwelen abgebucht');
    if (cat === 'neu') {
      // Pack mit nur noch einem fehlenden Teil (ui_retro ist schon gekauft -> alle anderen Retro-Teile einzeln kaufen bis auf eines zu 39/26/20)
      const one = await ev(p, `(() => { const P = COSMETIC_PACKS.find(x => /zucker/.test(x.id)); const i = Cosmetics.packInfo(P); const keep = i.buyable.find(it => it.price === 39) || i.buyable[0];
        i.buyable.forEach(it => { if (it !== keep) Cosmetics.buy(it.id); }); return JSON.stringify({ id: P.id, keep: keep.id, price: keep.price }); })()`).then(JSON.parse);
      await ev(p, 'Wallet.sync()'); await idle(p); await sleep(300);
      const i1 = await ev(p, 'JSON.stringify((i => ({ n: i.buyable.length, sum: i.sum, price: i.price }))(Cosmetics.packInfo(COSMETIC_PACKS.find(x => x.id === "' + one.id + '"))))').then(JSON.parse);
      ok(i1.n === 1 && i1.price === Math.ceil(one.price * 0.8 - 1e-6), 'neu: Pack mit einem fehlenden Teil (' + one.keep + ', ' + one.price + ') kostet ' + i1.price, i1);
      g0 = await dbGet('wallets/' + uid + '/g');
      await ev(p, 'Cosmetics.buyPack(COSMETIC_PACKS.find(x => x.id === "' + one.id + '"))'); await ev(p, 'Wallet.sync()'); await idle(p); await sleep(300);
      ok((await dbGet('wallets/' + uid + '/cosmetics/owned/' + one.keep)) === true && g0 - (await dbGet('wallets/' + uid + '/g')) === i1.price, 'neu: letztes Teil über das Pack gekauft (Server nimmt an)');
      // Manipulation: Item für weniger als 80 % des Katalogpreises
      const tok = await ev(p, 'Rank.idToken'), cur = await dbGet('wallets/' + uid);
      const body = Object.assign({}, cur, { g: cur.g - 100, gs: cur.gs + 100, t: { '.sv': 'timestamp' }, cosmetics: Object.assign({}, cur.cosmetics, { owned: Object.assign({}, cur.cosmetics.owned, { fruitSkin_weltall: true }) }) });
      const r = await fetch(L.MOCK + '/.json?auth=' + tok, { method: 'PATCH', body: JSON.stringify({ ['wallets/' + uid]: body, ['sessions/' + uid]: await ev(p, 'JSON.parse(JSON.stringify(Konto.sess()))') }) });
      ok(r.status !== 200, 'neu: Weltall-Skin (720) für 100 Juwelen -> abgelehnt', r.status);
    }
    ok(!p.errs.length, cat + ': keine Seitenfehler', p.errs);
    await p.ctx.close();
  }
  await reset();
  await b.close();
  console.log('FAILS: ' + L.fails()); process.exit(L.fails() ? 1 : 0);
})();
