// Bestenliste mit großen Punkteständen: neue Regeln nehmen bis 9 Brd. an; ältere Regeln (Grenze 100 Mio.) -> Eintrag wird gekappt gesendet, kein Dauerfeuer
const L = require('./t_konto_lib.js');
const { chromium, sleep, ok, reset, ev, open, until, dbGet, logLen, logFrom } = L;
const OLD = 'http://localhost:8792';
(async () => {
  const b = await chromium.launch();
  for (const srv of ['neu', 'alt']) {
    const mock = srv === 'alt' ? OLD : undefined;
    await reset(mock);
    const p = await open(b, { name: 'Gina', old: srv === 'alt' });
    await until(p, 'Wallet.live && !Wallet.busy', 10000);
    const uid = await ev(p, 'Rank.uid');
    await ev(p, 'best = 1234; Store.set(KEY_BEST, best); Store.set(KEY_BEST_T, Date.now()); Rank.sync();');
    ok((await until(p, 'Rank.claimOk() && !Rank.sending', 8000)) >= 0, srv + ': Name reserviert'); await sleep(800); await ev(p, 'Rank.sync()'); await sleep(800);
    ok((await dbGet('scores/' + uid + '/s', mock)) === 1234, srv + ': normaler Rekord in der Bestenliste', await dbGet('scores/' + uid + '/s', mock));
    const n0 = await logLen(mock);
    await ev(p, 'best = 5e12; Store.set(KEY_BEST, best); Store.set(KEY_BEST_T, Date.now()); Rank.sync();'); await sleep(2500);
    const s = await dbGet('scores/' + uid + '/s', mock), lg = (await logFrom(n0, mock)).filter(l => /scores/.test(l));
    if (srv === 'neu') ok(s === 5e12, 'neu: 5 Bio. Punkte angenommen', s);
    else {
      ok(s === 100000000, 'alt: Eintrag auf 100 Mio. gekappt (Regel-Grenze), lokal bleibt der echte Rekord', [s, await ev(p, 'best')]);
      await sleep(6000);
      const lg2 = (await logFrom(n0, mock)).filter(l => /scores/.test(l));
      ok(lg2.length <= 3 && lg2.length === lg.length, 'alt: kein Dauerfeuer (eine Ablehnung, ein gekappter Eintrag)', lg2.map(l => l.slice(0, 40)));
    }
    ok((await ev(p, 'fmt(best)')) === '5 Bio.' && (await p.evaluate(() => document.getElementById('bestStart').textContent)) !== '', srv + ': Anzeige „5 Bio.“');
    if (srv === 'neu') {
      const tok = await ev(p, 'Rank.idToken');
      const r = await fetch(L.MOCK + '/scores/' + uid + '.json?auth=' + tok, { method: 'PUT', body: JSON.stringify({ n: 'Gina', s: 9.5e15, t: Date.now() }) });
      ok(r.status !== 200, 'neu: über 9 Brd. abgelehnt', r.status);
      const r2 = await fetch(L.MOCK + '/scores/' + uid + '.json?auth=' + tok, { method: 'PUT', body: JSON.stringify({ n: 'Gina', s: 100, t: Date.now() }) });
      ok(r2.status !== 200, 'neu: Rekord kann nicht sinken', r2.status);
    }
    ok(!p.errs.length, srv + ': keine Seitenfehler', p.errs);
    await p.ctx.close();
  }
  await b.close();
  console.log('FAILS: ' + L.fails()); process.exit(L.fails() ? 1 : 0);
})();
