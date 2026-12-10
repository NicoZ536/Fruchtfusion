// Sicherheitsnetz der Sitzungs-Sperre: Der Server führt die Sperre bei dieser Sitzung, lehnt ihren Schreibvorgang aber ab,
// weil der Sitzungsbeginn (a) hier unbekannt ist oder abweicht. Das Gerät darf sich dann nicht selbst aussperren.
const L = require('./t_konto_lib.js');
const { chromium, sleep, ok, put, dbGet, reset, ev, open, st, until } = L;
(async () => {
  await reset();
  const b = await chromium.launch();
  const p = await open(b, { name: 'Olga' });
  ok((await until(p, 'Konto.state === "held" && Wallet.live', 8000)) >= 0, 'Sperre geholt');
  const s0 = await st(p), uid = s0.uid;
  const a0 = await dbGet('sessions/' + uid + '/a');
  ok(a0 > 1e12 && (await ev(p, 'Konto.a')) === a0, 'Sitzungsbeginn bekannt', a0);

  // 1) Sitzungsbeginn auf dem Gerät verloren (z. B. Antwort ohne aufgelöste Serverzeit): nächster Schreibvorgang trägt a = jetzt -> abgelehnt
  const c0 = await ev(p, 'coins');
  await ev(p, 'Konto.a = 0; Wallet.earn(5, 0);');
  ok((await until(p, 'Konto.a > 0 && !Wallet.pending() && !Wallet.busy', 8000)) >= 0, 'a verloren: Schreibvorgang geht nach der Klärung durch');
  let s = await st(p);
  ok(s.k === 'held' && !s.lock, 'a verloren: Gerät bleibt aktiv, kein Sperr-Hinweis', s);
  ok((await ev(p, 'Konto.a')) === a0, 'a verloren: Sitzungsbeginn vom Server übernommen');
  ok((await dbGet('wallets/' + uid + '/c')) === c0 + 5, 'a verloren: Münzen im Konto', await dbGet('wallets/' + uid + '/c'));

  // 2) Sitzungsbeginn im Konto weicht ab (anderer Wert als hier bekannt)
  await put('sessions/' + uid + '/a', a0 - 5000);
  await ev(p, 'Wallet.earn(7, 0);');
  ok((await until(p, 'Konto.a === ' + (a0 - 5000) + ' && !Wallet.pending() && !Wallet.busy', 8000)) >= 0, 'a weicht ab: übernommen und geschrieben');
  s = await st(p);
  ok(s.k === 'held' && !s.lock, 'a weicht ab: Gerät bleibt aktiv, kein Sperr-Hinweis', s);
  ok((await dbGet('wallets/' + uid + '/c')) === c0 + 12, 'a weicht ab: Münzen im Konto', await dbGet('wallets/' + uid + '/c'));

  // 3) Herzschlag danach läuft normal weiter
  const t1 = await dbGet('sessions/' + uid + '/t');
  await sleep(9500);
  const t2 = await dbGet('sessions/' + uid + '/t');
  ok(t2 > t1, 'Herzschlag läuft weiter', [t1, t2]);
  s = await st(p);
  ok(s.k === 'held' && !s.lock, 'weiter aktiv', s);

  // 4) Gegenprobe: fremde Sitzung hält die Sperre -> weiterhin ausgesperrt
  await put('sessions/' + uid, { s: 'FremdeSitzung1', d: 'AnderesGeraet', t: Date.now() + 2000, g: false, a: Date.now() - 1000 });
  await ev(p, 'Wallet.earn(3, 0);');
  ok((await until(p, 'Konto.state === "locked"', 12000)) >= 0, 'fremde Sitzung: ausgesperrt');
  s = await st(p);
  ok(s.lock, 'fremde Sitzung: Sperr-Hinweis sichtbar', s);
  ok((await dbGet('wallets/' + uid + '/c')) === c0 + 12, 'fremde Sitzung: nichts geschrieben');
  ok(!p.errs.length, 'keine Seitenfehler', p.errs);
  await b.close();
  console.log('FAILS: ' + L.fails());
  process.exit(L.fails() ? 1 : 0);
})();
