// „Alle öffnen“ abbrechen: Knopf „Abbrechen“ ist die ganze Zeit da; nach dem Tipp wird keine weitere Kiste angefangen, die laufende zählt mit,
// die übrigen bleiben im Vorrat. Handy 390 × 844, 320 × 460, PC 1000 × 600.
const L = require('./t_konto_lib.js');
const { chromium, sleep, ok, reset, ev, open, until, dbGet, put } = L;
const S = '/tmp/claude-0/s/958345911655/scratchpad/konto/';
(async () => {
  const b = await chromium.launch();
  for (const dev of ['iphone', 'klein', 'pcKlein']) {
    await reset();
    const p = await open(b, { name: 'Finn', dev });
    ok((await until(p, 'Wallet.live && Wallet.state === "ok" && !Wallet.busy', 10000)) >= 0, dev + ': bereit');
    const uid = await ev(p, 'Rank.uid');
    const give = async n => { const w = await dbGet('wallets/' + uid); w.crates.k = n; await put('wallets/' + uid, w); await ev(p, 'Wallet.sync()'); await sleep(900); };
    const tap = async sel => { if (dev.startsWith('pc')) await p.click(sel); else await p.tap(sel); };
    const sumState = () => p.evaluate(() => ({ sum: document.getElementById('scrCrateFx').classList.contains('sum'), head: (document.querySelector('.crSumHead') || {}).textContent || '', cells: document.querySelectorAll('.crGridCell').length, left: document.getElementById('crLeft').textContent, skip: !document.getElementById('crSkip').hidden }));
    // 1) mitten im Lauf abbrechen
    await give(7);
    let w0 = await dbGet('wallets/' + uid);
    await ev(p, 'openCrates()'); await sleep(500); await tap('#btnCrAll');
    ok((await until(p, 'CrateFx.found.length >= 2 && CrateFx.cur && CrateFx.cur.phase !== "gone"', 60000, 100)) >= 0, dev + ': zwei Kisten offen, dritte läuft');
    const btn = await p.evaluate(() => { const e = document.getElementById('crSkip'), r = e.getBoundingClientRect(); return { txt: e.textContent, vis: !e.hidden && r.width > 0, in: r.left >= 0 && r.right <= innerWidth && r.top >= 0, h: Math.round(r.height), w: Math.round(r.width) }; });
    ok(btn.vis && btn.txt === 'Abbrechen' && btn.in, dev + ': Knopf „Abbrechen“ sichtbar und im Fenster', btn);
    await p.screenshot({ path: S + 'allstop_run_' + dev + '.png' });
    const t0 = Date.now(); await tap('#crSkip');
    const dt = await until(p, 'scrCrateFx.classList.contains("sum")', 8000, 50);
    let st = await sumState();
    const n = await ev(p, 'CrateFx.found.length');
    ok(dt >= 0 && dt < 2500 && st.sum, dev + ': nach dem Tipp sofort die Zusammenfassung (' + (Date.now() - t0) + ' ms)', st);
    ok(n >= 2 && n <= 3 && st.cells === n && st.head.startsWith(n + ' Kisten geöffnet') && st.left === 'Noch ' + (7 - n) + ' im Vorrat' && !st.skip, dev + ': ' + n + ' Kisten in der Zusammenfassung, Rest im Vorrat', st);
    await sleep(1500); await ev(p, 'Wallet.sync()'); await until(p, '!Wallet.pending() && !Wallet.busy', 10000); await sleep(300);
    let w1 = await dbGet('wallets/' + uid);
    const sum = await ev(p, 'JSON.stringify(CrateFx.found.reduce((a, f) => ({ c: a.c + f.res.c, g: a.g + f.res.g }), { c: 0, g: 0 }))').then(JSON.parse);
    ok(w1.crates.k === 7 - n && w1.crates.o - w0.crates.o === n && w1.c - w0.c === sum.c && w1.g - w0.g === sum.g && await ev(p, 'Wallet.q.op.length === 0 && Crates.count() === ' + (7 - n)), dev + ': Konto: genau ' + n + ' Kisten verbraucht, Funde gutgeschrieben, keine Öffnung offen', { k: w1.crates.k, dc: w1.c - w0.c, sum });
    await p.screenshot({ path: S + 'allstop_sum_' + dev + '.png' });
    await tap('#crBtns .cb'); await sleep(500);
    ok(!(await ev(p, 'CrateFx.on')), dev + ': „Fertig“ schließt');
    // 2) sofort nach dem Start abbrechen (erste Kiste wird noch gespeichert)
    w0 = await dbGet('wallets/' + uid);
    await tap('#btnCrAll'); await sleep(120); await tap('#crSkip');
    ok((await until(p, 'scrCrateFx.classList.contains("sum")', 8000, 50)) >= 0, dev + ': Abbruch direkt nach dem Start -> Zusammenfassung');
    st = await sumState();
    ok(st.cells === 1 && st.head.startsWith('1 Kiste geöffnet') && st.left === 'Noch ' + (7 - n - 1) + ' im Vorrat', dev + ': genau eine Kiste geöffnet (Einzahl), Rest im Vorrat', st);
    await sleep(800); w1 = await dbGet('wallets/' + uid);
    ok(w1.crates.k === 7 - n - 1 && w1.crates.o - w0.crates.o === 1, dev + ': Konto: genau eine Kiste verbraucht', { k: w1.crates.k });
    await tap('#crBtns .cb'); await sleep(400);
    // 3) ohne Abbruch läuft „Alle öffnen“ wie bisher bis zum Ende
    await give(2); await tap('#btnCrAll');
    ok((await until(p, 'scrCrateFx.classList.contains("sum")', 60000, 200)) >= 0, dev + ': ohne Abbruch bis zum Ende');
    st = await sumState();
    ok(st.cells === 2 && st.left === '' && (await ev(p, 'Crates.count()')) === 0, dev + ': beide geöffnet, Vorrat leer', st);
    await tap('#crBtns .cb'); await sleep(300);
    // 4) einzelnes Öffnen: Knopf heißt weiter „Schnell“
    await give(1); await tap('#btnCrOpen'); await sleep(1500);
    ok((await p.evaluate(() => document.getElementById('crSkip').textContent)) === 'Schnell', dev + ': einzelnes Öffnen zeigt weiter „Schnell“');
    ok(!p.errs.length, dev + ': keine Seitenfehler', p.errs);
    await p.ctx.close();
  }
  await b.close();
  console.log('FAILS: ' + L.fails()); process.exit(L.fails() ? 1 : 0);
})();
