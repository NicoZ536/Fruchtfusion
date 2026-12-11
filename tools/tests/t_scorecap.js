// Bestenliste mit großen Punkteständen (-93): neue Regeln nehmen bis 1e150 an; Regeln von -91/-92 (Grenze 9 Brd.) und ältere
// (Grenze 100 Mio.) -> der Eintrag wird stufenweise gekappt gesendet, kein Dauerfeuer; lokal bleibt der echte Rekord.
// Server: 8791 = aktuelle Regeln, 8793 = Regeln von -92 (RULES=rules_92.json), 8792 = Regeln vor dem 11.12.2026
const L = require('./t_konto_lib.js');
const { chromium, sleep, ok, reset, ev, open, until, dbGet, logLen, logFrom } = L;
const SRV = { neu: undefined, mittel: 'http://localhost:8793', alt: 'http://localhost:8792' }, PORT = { mittel: 8793, alt: 8792 };
(async () => {
  const b = await chromium.launch();
  for (const srv of ['neu', 'mittel', 'alt']) {
    const mock = SRV[srv];
    await reset(mock);
    const p = await open(b, { name: 'Gina', port: PORT[srv] });
    await until(p, 'Wallet.live && !Wallet.busy', 10000);
    const uid = await ev(p, 'Rank.uid');
    const setBest = v => ev(p, 'best = ' + v + '; Store.set(KEY_BEST, best); Store.set(KEY_BEST_T, Date.now()); Rank.sync();');
    const scoreLog = async n0 => (await logFrom(n0, mock)).filter(l => /scores/.test(l));
    await setBest(1234);
    ok((await until(p, 'Rank.claimOk() && !Rank.sending', 8000)) >= 0, srv + ': Name reserviert'); await sleep(800); await ev(p, 'Rank.sync()'); await sleep(800);
    ok((await dbGet('scores/' + uid + '/s', mock)) === 1234, srv + ': normaler Rekord in der Bestenliste', await dbGet('scores/' + uid + '/s', mock));
    // 5 Bio. (unter der Grenze von -92)
    let n0 = await logLen(mock);
    await setBest('5e12'); await sleep(2500);
    let s = await dbGet('scores/' + uid + '/s', mock);
    if (srv !== 'alt') ok(s === 5e12, srv + ': 5 Bio. Punkte angenommen', s);
    else ok(s === 100000000, 'alt: Eintrag auf 100 Mio. gekappt, lokal bleibt der echte Rekord', [s, await ev(p, 'best')]);
    ok((await ev(p, 'fmt(best)')) === '5 Bio.' && (await p.evaluate(() => document.getElementById('bestStart').textContent)) !== '', srv + ': Anzeige „5 Bio.“');
    // 1,38 E20 und 5,6 E27 (über allen früheren Grenzen)
    n0 = await logLen(mock);
    await setBest('138808138130192780000'); await sleep(2500);
    s = await dbGet('scores/' + uid + '/s', mock);
    const lgA = await scoreLog(n0);
    if (srv === 'neu') ok(s === 138808138130192780000, 'neu: 1,38 E20 angenommen (als Gleitkommazahl gesendet)', s);
    if (srv === 'mittel') ok(s === 9000000000000000, 'mittel: auf 9 Brd. gekappt (Grenze der Regeln von -92)', s);
    if (srv === 'alt') ok(s === 100000000, 'alt: bleibt bei 100 Mio.', s);
    await setBest('5.608707800388747e27'); await sleep(2500);
    s = await dbGet('scores/' + uid + '/s', mock);
    if (srv === 'neu') ok(s === 5.608707800388747e27, 'neu: 5,60 E27 angenommen', s);
    else ok(s === (srv === 'mittel' ? 9000000000000000 : 100000000), srv + ': Eintrag bleibt an der Regel-Grenze', s);
    ok((await ev(p, 'best')) === 5.608707800388747e27 && (await ev(p, 'fmt(best)')) === '5,60 E27', srv + ': lokal bleibt der echte Rekord, Anzeige „5,60 E27“', await ev(p, 'best'));
    const lgB = await scoreLog(n0);
    await sleep(6000);
    const lgC = await scoreLog(n0);
    ok(lgC.length === lgB.length && lgC.length <= 6, srv + ': kein Dauerfeuer (höchstens je eine Ablehnung je Stufe)', [lgA.length, lgB.length, lgC.length]);
    // Neuladen: der Rekord kommt aus dem Gerätespeicher richtig zurück (auch in Exponent-Schreibweise)
    await p.reload(); await sleep(2500);
    ok((await ev(p, 'best')) === 5.608707800388747e27, srv + ': Rekord nach dem Neuladen unverändert', await ev(p, 'best'));
    if (srv === 'neu') {
      const tok = await ev(p, 'Rank.idToken');
      const put = v => fetch(L.MOCK + '/scores/' + uid + '.json?auth=' + tok, { method: 'PUT', body: JSON.stringify({ n: 'Gina', s: v, t: Date.now() }) });
      ok((await put(1e150)).status === 200, 'neu: 1e150 (Obergrenze der App) angenommen');
      ok((await put(1e166)).status !== 200, 'neu: über der Regel-Grenze abgelehnt');
      ok((await put(100)).status !== 200, 'neu: Rekord kann nicht sinken');
    }
    ok(!p.errs.length, srv + ': keine Seitenfehler', p.errs);
    await p.ctx.close();
  }
  await b.close();
  console.log('FAILS: ' + L.fails()); process.exit(L.fails() ? 1 : 0);
})();
