// Power-ups nur zwischen den Runden: gespeicherte/laufende klassische Runde sperrt den Kauf (Anzeige, Knopf, Wallet); Challenge-Runde sperrt nicht;
// nach Rundenende bzw. Verwerfen wieder frei. Handy 390 × 844, 320 × 460, PC 1440 × 900, 1000 × 600.
const L = require('./t_konto_lib.js');
const { chromium, sleep, ok, reset, ev, open, until, dbGet, drops } = L;
const S = '/tmp/claude-0/s/958345911655/scratchpad/konto/';
(async () => {
  const b = await chromium.launch();
  for (const dev of ['iphone', 'klein', 'pc', 'pcKlein']) {
    await reset();
    const p = await open(b, { name: 'Pia', dev });
    ok((await until(p, 'Wallet.live && Wallet.state === "ok" && !Wallet.busy', 10000)) >= 0, dev + ': bereit');
    const uid = await ev(p, 'Rank.uid');
    const w = await dbGet('wallets/' + uid); w.c = 2000; await L.put('wallets/' + uid, w); await ev(p, 'Wallet.sync()'); await sleep(900);
    const tap = async sel => { if (dev.startsWith('pc')) await p.click(sel); else await p.tap(sel); await sleep(350); };
    const shopState = () => p.evaluate(() => ({ sub: document.getElementById('shopSub').textContent, lock: document.getElementById('scrShop').classList.contains('pwLock'), poor: [...document.querySelectorAll('#shopList .buy')].map(x => x.classList.contains('poor')), inv: Object.assign({}, window.__t.inv) }));
    // 1) ohne Runde: Kauf geht
    await tap('#btnShop');
    let st = await shopState();
    ok(!st.lock && st.poor.every(x => !x), dev + ': ohne Runde frei', st);
    await tap('#shopList .item[data-id="swap"] .buy');
    ok((await ev(p, 'inv.swap')) === 1, dev + ': Kauf ohne Runde klappt');
    await tap('#btnShopBack');
    // 2) klassische Runde, Speichern & verlassen -> Shop gesperrt
    await ev(p, 'startClassic()'); await sleep(500); await drops(p, 3);
    ok(await ev(p, 'pwLocked()'), dev + ': laufende Runde sperrt');
    ok((await ev(p, 'Wallet.buyItem("hammer")')) === false && (await ev(p, 'inv.hammer')) === 0, dev + ': Wallet lehnt Kauf in der Runde ab');
    await ev(p, 'pause()'); await sleep(300); await tap('#btnLeave'); await sleep(500);
    await tap('#btnShop');
    st = await shopState();
    ok(st.lock && st.poor.every(x => x) && /Runde läuft noch/.test(st.sub), dev + ': gespeicherte Runde -> Hinweis, alle Kaufknöpfe grau', st);
    const fit = await p.evaluate(() => { const s = document.getElementById('shopSub').getBoundingClientRect(), pn = document.querySelector('#scrShop .panel').getBoundingClientRect(), bk = document.getElementById('btnShopBack').getBoundingClientRect(); return { in: s.left >= pn.left - 1 && s.right <= pn.right + 1, back: bk.bottom <= innerHeight + 1, lines: Math.round(s.height / parseFloat(getComputedStyle(document.getElementById('shopSub')).lineHeight)) }; });
    ok(fit.in && fit.back, dev + ': Hinweis im Fenster, „Zurück“ sichtbar', fit);
    await sleep(1600); await ev(p, 'hideToast()'); await sleep(300); await p.screenshot({ path: S + 'pwlock_' + dev + '.png' });
    const c0 = await ev(p, 'coins');
    await tap('#shopList .item[data-id="hammer"] .buy');
    ok((await ev(p, 'inv.hammer')) === 0 && (await ev(p, 'coins')) === c0, dev + ': Tipp auf Kaufen kauft nichts');
    ok(/Runde läuft noch/.test(await p.evaluate(() => (document.querySelector('.toast.show, #toast.show') || document.getElementById('toast') || {}).textContent || '')), dev + ': Hinweis-Toast');
    // Juwelen-Tab: kein Sperr-Hinweis
    await tap('#scrShop .tab[data-shop="gems"]');
    st = await shopState();
    ok(!st.lock && !/Runde läuft/.test(st.sub), dev + ': Juwelen-Tab ohne Sperr-Hinweis', st.sub);
    await tap('#scrShop .tab[data-shop="power"]');
    st = await shopState(); ok(st.lock, dev + ': zurück auf Power-ups wieder gesperrt');
    await tap('#btnShopBack');
    // 3) Fortsetzen und Runde beenden -> wieder frei; vorhandenes Power-up bleibt einsetzbar
    await tap('#btnCont'); await sleep(600);
    ok(await ev(p, 'state === "paused" && inv.swap === 1'), dev + ': Runde fortgesetzt, vorhandenes Power-up noch da');
    await ev(p, 'resume(); goToMenu();'); await sleep(500);
    ok(!(await ev(p, 'pwLocked()')), dev + ': nach Rundenende frei');
    await tap('#btnShop');
    st = await shopState(); ok(!st.lock && !/Runde läuft/.test(st.sub), dev + ': Shop wieder normal', st.sub);
    await tap('#shopList .item[data-id="hammer"] .buy');
    ok((await ev(p, 'inv.hammer')) === 1, dev + ': Kauf nach der Runde klappt');
    await tap('#btnShopBack');
    // 4) gespeicherte Challenge-Runde sperrt nicht
    await ev(p, 'startDaily()'); await sleep(600); await drops(p, 2);
    ok(!(await ev(p, 'pwLocked()')), dev + ': laufende Challenge sperrt nicht');
    await ev(p, 'pause()'); await sleep(300); await tap('#btnLeave'); await sleep(500);
    ok(await ev(p, '!!Save.cur && Save.cur.m === 1 && !pwLocked()'), dev + ': gespeicherte Challenge sperrt nicht');
    // 5) gespeicherte klassische Runde verwerfen -> frei
    await ev(p, 'Save.discard()'); await sleep(300);
    await ev(p, 'startClassic()'); await sleep(400); await drops(p, 2); await ev(p, 'pause()'); await sleep(200); await tap('#btnLeave'); await sleep(400);
    ok(await ev(p, 'pwLocked()'), dev + ': wieder gesperrt mit gespeicherter Runde');
    await ev(p, 'Save.discard()'); await sleep(300);
    ok(!(await ev(p, 'pwLocked()')), dev + ': nach Verwerfen frei');
    ok(!p.errs.length, dev + ': keine Seitenfehler', p.errs);
    await p.ctx.close();
  }
  await b.close();
  console.log('FAILS: ' + L.fails()); process.exit(L.fails() ? 1 : 0);
})();
