// „Alle öffnen“: jeder Tipp dauert CR_ALL_TAP (0,4 s) – auch Tipps mit Aufwertung; Einzel-Öffnen und „Schnell“ unverändert
const L = require('./t_konto_lib.js');
const { chromium, sleep, ok, reset, ev, open, until } = L;
(async () => {
  await reset();
  const b = await chromium.launch();
  for (const dev of ['iphone', 'pc']) {
    const p = await open(b, { name: 'Tina', dev });
    ok((await until(p, 'Konto.state === "held" && Wallet.live', 8000)) >= 0, dev + ': bereit');
    // 4 Kisten in den Vorrat (wie eine Gutschrift), Taktmessung über doTap
    await ev(p, 'grantCrate(4, "dev"); Wallet.sync();');
    ok((await until(p, 'Crates.count() >= 4', 8000)) >= 0, dev + ': 4 Kisten im Vorrat', await ev(p, 'Crates.count()'));
    await ev(p, 'window.__tap = []; const o = CrateFx.doTap.bind(CrateFx); CrateFx.doTap = function () { const c = this.cur; if (c && c.phase === "idle" && c.tap < c.res.u.length) window.__tap.push({ t: performance.now(), id: c.id || c.res.u, i: c.tap, up: c.tap > 0 ? c.res.u[c.tap] !== c.res.u[c.tap - 1] : c.res.u[0] !== "0" }); return o(); };');
    const t0 = Date.now();
    await ev(p, 'openCrates(); CrateUi.openAll();');
    ok((await until(p, 'CrateFx.cur !== null', 8000)) >= 0, dev + ': Öffnen beginnt');
    ok((await until(p, 'scrCrateFx.classList.contains("sum")', 120000, 300)) >= 0, dev + ': alle geöffnet');
    await sleep(1500);
    const taps = await ev(p, 'window.__tap');
    const gaps = []; for (let i = 1; i < taps.length; i++) if (taps[i].i > 0 && taps[i - 1].i === taps[i].i - 1) gaps.push(Math.round(taps[i].t - taps[i - 1].t));
    const upGaps = []; for (let i = 1; i < taps.length; i++) if (taps[i].i > 0 && taps[i - 1].i === taps[i].i - 1 && taps[i - 1].up) upGaps.push(Math.round(taps[i].t - taps[i - 1].t));
    console.log('     ' + dev + ': ' + taps.length + ' Tipps, Abstände ' + JSON.stringify(gaps) + ' nach Aufwertung ' + JSON.stringify(upGaps) + ', gesamt ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
    const ends = await ev(p, 'CrateFx.found.length');
    ok(ends === 4, dev + ': 4 Kisten in der Zusammenfassung', ends);
    ok(taps.length >= 4 * 5, dev + ': mindestens 5 Tipps je Kiste', taps.length);
    ok(gaps.length > 10 && gaps.every(g => g >= 395 && g <= 520), dev + ': jeder Tipp dauert 0,4 s', [Math.min(...gaps), Math.max(...gaps)]);
    ok(!p.errs.length, dev + ': keine Seitenfehler', p.errs);
    await p.ctx.close();
  }
  await b.close();
  console.log('FAILS: ' + L.fails()); process.exit(L.fails() ? 1 : 0);
})();
