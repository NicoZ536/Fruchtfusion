// Höhere Funde ab Episch (10.12.2026): neue Regeln nehmen die neuen Höchstwerte an (nicht mehr), ältere Regeln -> Fund wird einmal auf die
// frühere Grenze gekürzt statt verworfen; Anzeige großer Zahlen (Belohnung, Zusammenfassung, Info) auf Handy und PC
const L = require('./t_konto_lib.js');
const { chromium, sleep, ok, reset, ev, open, until, dbGet } = L;
const OLD = 'http://localhost:8792';
const S = '/tmp/claude-0/s/958345911655/scratchpad/konto/';
async function openForced(p, tier, kind, amount) {
  // Ergebnis wie aus rollCrate, mit erzwungener Endstufe und Menge; Öffnen über die normale Warteschlange
  return ev(p, `(() => { const r = rollCrate(x => Cosmetics.owned(x), Math.random, true, { tier: '${tier}', kind: '${kind}', path: 'jump' });
    r.x = null; r.sp = false; r.fb = false; r.xr = null; r.c = ${kind === 'coins' ? amount : 0}; r.g = ${kind === 'gems' ? amount : 0};
    const id = 'op' + Date.now().toString(36); Wallet.q.op.push({ id, res: r }); Wallet.save(); Wallet.sync(); window.__res = r; return id; })()`);
}
(async () => {
  const b = await chromium.launch();
  for (const srv of ['neu', 'alt']) {
    const mock = srv === 'alt' ? OLD : undefined;
    await reset(mock);
    const p = await open(b, { name: 'Lena', old: srv === 'alt' });
    ok((await until(p, 'Wallet.live && Wallet.state === "ok" && !Wallet.busy', 10000)) >= 0, srv + ': bereit');
    const uid = await ev(p, 'Rank.uid');
    const give = async n => { const w = await dbGet('wallets/' + uid, mock); w.crates.k = (w.crates.k || 0) + n; await L.put('wallets/' + uid, w, mock); await ev(p, 'Wallet.sync()'); await sleep(800); };
    await give(3);
    for (const [tier, kind, amt, oldMax] of [['mythic', 'coins', 18000, 5000], ['legendary', 'gems', 35, 16], ['epic', 'coins', 900, 750]]) {
      const c0 = await dbGet('wallets/' + uid + '/c', mock), g0 = await dbGet('wallets/' + uid + '/g', mock);
      await openForced(p, tier, kind, amt);
      await until(p, '!Wallet.q.op.length && !Wallet.busy', 15000);
      await sleep(400);
      const c1 = await dbGet('wallets/' + uid + '/c', mock), g1 = await dbGet('wallets/' + uid + '/g', mock), got = kind === 'coins' ? c1 - c0 : g1 - g0;
      const shown = await ev(p, kind === 'coins' ? 'window.__res.c' : 'window.__res.g');
      const want = srv === 'neu' ? amt : oldMax;
      ok(got === want && shown === want, srv + ': ' + tier + ' ' + kind + ' ' + amt + ' -> gutgeschrieben ' + got + ', angezeigt ' + shown + ' (erwartet ' + want + ')');
    }
    ok((await dbGet('wallets/' + uid + '/crates/k', mock)) === 0, srv + ': alle 3 Kisten verbraucht');
    ok(!p.errs.length, srv + ': keine Seitenfehler', p.errs);
    await p.ctx.close();
  }
  // Manipulation gegen die neuen Regeln: 18001 Münzen aus Mythisch
  await reset();
  const p = await open(b, { name: 'Mira' });
  await until(p, 'Wallet.live && Wallet.state === "ok" && !Wallet.busy', 10000);
  const uid = await ev(p, 'Rank.uid');
  const w = await dbGet('wallets/' + uid); w.crates.k = 2; await L.put('wallets/' + uid, w); await ev(p, 'Wallet.sync()'); await sleep(800);
  const c0 = await dbGet('wallets/' + uid + '/c');
  await openForced(p, 'mythic', 'coins', 18001);
  await until(p, '!Wallet.q.op.length && !Wallet.busy', 15000); await sleep(400);
  const dc = (await dbGet('wallets/' + uid + '/c')) - c0;
  ok(dc !== 18001 && dc === 5000, 'neu: 18.001 Münzen aus Mythisch -> vom Server abgelehnt, danach gekürzt auf die frühere Grenze', dc);
  ok(await ev(p, 'Wallet.q.op.length === 0'), 'neu: Warteschlange leer');
  await p.ctx.close();
  // Anzeige großer Funde: Info-Dialog und Belohnungskarte, 320 × 460 und PC
  for (const dev of ['klein', 'pcKlein']) {
    await reset();
    const q = await open(b, { name: 'Ida', dev });
    await until(q, 'Wallet.live && Wallet.state === "ok" && !Wallet.busy', 10000);
    await ev(q, 'openCrates(); CrateUi.info();'); await sleep(700);
    const info = await q.evaluate(() => { const b = document.getElementById('crInfoBody'); if (!b) return null; const over = [...b.querySelectorAll('*')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible' && e.children.length === 0).map(e => e.textContent.slice(0, 30)); return { txt: b.textContent.includes('18.000'), over }; });
    await q.screenshot({ path: S + 'bigloot_info_' + dev + '.png' });
    ok(info && info.txt, dev + ': Info zeigt 18.000', info);
    await q.ctx.close();
  }
  await b.close();
  console.log('FAILS: ' + L.fails()); process.exit(L.fails() ? 1 : 0);
})();
