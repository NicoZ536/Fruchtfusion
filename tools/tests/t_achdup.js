// Erfolge nur einmal abholbar – auch mit zwei Geräten: Belohnung geht erst mit bestätigter Abholung hinaus; schon woanders Abgeholtes wird zurückgenommen.
// Neue Regeln (8791): abgeholter Erfolg unveränderlich. Ältere Regeln (8792, ohne Sitzungs-Sperre): zwei Geräte gleichzeitig.
const L = require('./t_konto_lib.js');
const { chromium, sleep, ok, reset, ev, open, until, dbGet, put } = L;
const OLD = 'http://localhost:8792';
const idle = p => until(p, '!Wallet.pending() && !Wallet.busy && !Ach.hasClaims()', 15000);
const sync = async p => { await ev(p, 'Wallet.sync()'); await idle(p); await sleep(300); };
async function prep(p, mock, uid, stats, nodes) {   // Zähler und freigeschaltete Erfolge wie nach normalem Spiel
  const w = await dbGet('wallets/' + uid, mock); w.stats = Object.assign({}, w.stats, stats); await put('wallets/' + uid, w, mock);
  for (const id of nodes) await put('achievements/' + uid + '/' + id, { t: Date.now() - 60000, c: false }, mock);
}
(async () => {
  const b = await chromium.launch();
  const R = {};
  // ---------- neue Regeln ----------
  await reset();
  let p = await open(b, { name: 'Dora' });
  ok((await until(p, 'Wallet.live && Wallet.state === "ok" && !Wallet.busy', 10000)) >= 0, 'bereit');
  const uid = await ev(p, 'Rank.uid');
  Object.assign(R, await ev(p, 'JSON.stringify(ERFOLG_REWARDS)').then(JSON.parse));
  await prep(p, undefined, uid, { games: 50, merges: 1000 }, ['games_10', 'games_50', 'merges_1000']);
  await p.reload(); await sleep(2500); await until(p, 'Wallet.live && !Wallet.busy && Ach.unlocked("games_50")', 10000);
  ok(await ev(p, 'Ach.claimable().map(a => a.id).sort().join()') === 'games_10,games_50,merges_1000', 'drei Erfolge abholbar', await ev(p, 'Ach.claimable().map(a => a.id).join()'));
  const t2 = R[2], t3 = R[3];
  console.log('     Belohnungen: Stufe 2 ' + JSON.stringify(t2) + ', Stufe 3 ' + JSON.stringify(t3));
  // 1) normales Abholen: genau einmal Münzen und Kisten
  let w0 = await dbGet('wallets/' + uid);
  ok(await ev(p, 'Ach.claim("games_50")'), 'Abholen (Stufe 3)'); await sync(p);
  let w1 = await dbGet('wallets/' + uid);
  ok((await dbGet('achievements/' + uid + '/games_50/c')) === true && w1.c - w0.c === (t3.coins || 0) && w1.crates.k - w0.crates.k === (t3.crates || 0) && w1.crates.kg - w0.crates.kg === (t3.crates || 0), 'normal: Abholung gespeichert, Münzen und Kisten genau einmal', { dc: w1.c - w0.c, dk: w1.crates.k - w0.crates.k });
  ok(await ev(p, 'Ach.claim("games_50")') === false, 'normal: zweites Abholen auf demselben Gerät nicht möglich');
  // 2) schon auf einem anderen Gerät abgeholt (dieses Gerät zeigt noch „Abholen“): Belohnung wird zurückgenommen
  await put('achievements/' + uid + '/games_10/c', true); await put('achievements/' + uid + '/merges_1000/c', true);
  w0 = await dbGet('wallets/' + uid); const c0 = await ev(p, 'coins'), k0 = await ev(p, 'Crates.count()');
  ok(await ev(p, 'Ach.claim("games_10")') && await ev(p, 'Ach.claim("merges_1000")'), 'veraltetes Gerät: Abholen wird zunächst angenommen (Anzeige +' + ((t2.coins || 0) + (t3.coins || 0)) + ')', await ev(p, 'coins') - c0);
  await sync(p);
  w1 = await dbGet('wallets/' + uid);
  ok(w1.c === w0.c && w1.crates.k === w0.crates.k && w1.crates.kg === w0.crates.kg, 'doppelt: keine Münzen, keine Kisten im Konto', { dc: w1.c - w0.c, dk: w1.crates.k - w0.crates.k });
  ok((await ev(p, 'coins')) === c0 && (await ev(p, 'Crates.count()')) === k0 && await ev(p, 'Wallet.q.ec === 0 && Wallet.q.kq.length === 0 && !Ach.hasClaims()'), 'doppelt: Anzeige wieder wie vorher, nichts mehr vorgemerkt');
  ok(await ev(p, 'Ach.claimed("games_10") && Ach.claimed("merges_1000") && Ach.claimable().length === 0'), 'doppelt: Erfolge gelten als abgeholt');
  ok(/schon auf einem anderen Gerät/.test(await p.evaluate(() => document.getElementById('toast').textContent)), 'doppelt: Hinweis', await p.evaluate(() => document.getElementById('toast').textContent));
  // 3) Regel: abgeholter Erfolg unveränderlich (manipuliertes/älteres Gerät schreibt Abholung + Münzen noch einmal)
  const tok = await ev(p, 'Rank.idToken'), cur = await dbGet('wallets/' + uid), node = await dbGet('achievements/' + uid + '/games_10');
  const sess = await ev(p, 'JSON.parse(JSON.stringify(Konto.sess()))');
  let r = await fetch(L.MOCK + '/.json?auth=' + tok, { method: 'PATCH', body: JSON.stringify({ ['wallets/' + uid]: Object.assign({}, cur, { c: cur.c + 100, cb: Math.max(0, cur.cb - 100), t: { '.sv': 'timestamp' } }), ['achievements/' + uid + '/games_10']: { t: node.t, c: true }, ['sessions/' + uid]: sess }) });
  ok(r.status !== 200, 'Regel: zweites Abholen samt Münzen abgelehnt', r.status);
  r = await fetch(L.MOCK + '/.json?auth=' + tok, { method: 'PATCH', body: JSON.stringify({ ['achievements/' + uid + '/games_10']: { t: node.t, c: false }, ['sessions/' + uid]: sess }) });
  ok(r.status !== 200, 'Regel: Abholung zurücksetzen abgelehnt', r.status);
  // 4) Erfolg noch nicht auf dem Server (Freischaltung und Abholung zusammen): Belohnung genau einmal, gleich danach
  await prep(p, undefined, uid, { m5: 10 }, []);
  await p.reload(); await sleep(2500); await until(p, 'Wallet.live && !Wallet.busy', 10000);
  await ev(p, 'Ach.srv = Object.fromEntries(Object.entries(Ach.srv).filter(([k]) => k !== "pears_10")); Ach.pend.unlock.pears_10 = Date.now(); Ach.save();');
  w0 = await dbGet('wallets/' + uid);
  const had = await dbGet('achievements/' + uid + '/pears_10');
  if (had) { ok(true, 'pears_10 war schon freigeschaltet (übersprungen)'); }
  else {
    ok(await ev(p, 'Ach.claim("pears_10")'), 'frisch freigeschaltet: Abholen vor dem ersten Abgleich'); await sync(p); await sleep(600); await sync(p);
    w1 = await dbGet('wallets/' + uid);
    ok((await dbGet('achievements/' + uid + '/pears_10/c')) === true && w1.c - w0.c === (t2.coins || 0), 'frisch: Freischaltung + Abholung gespeichert, Münzen genau einmal', { dc: w1.c - w0.c });
  }
  // 5) Neuladen mit offener Abholung, währenddessen woanders abgeholt
  await prep(p, undefined, uid, { m3: 25 }, ['oranges_25']);
  await p.reload(); await sleep(2500); await until(p, 'Wallet.live && !Wallet.busy && Ach.unlocked("oranges_25")', 10000);
  await p.ctx.setOffline(true);
  w0 = await dbGet('wallets/' + uid);
  ok(await ev(p, 'Ach.claim("oranges_25")'), 'offline abgeholt (vorgemerkt)');
  await put('achievements/' + uid + '/oranges_25/c', true);   // inzwischen auf dem anderen Gerät
  await p.ctx.setOffline(false); await sleep(300); await sync(p); await sleep(500); await sync(p);
  w1 = await dbGet('wallets/' + uid);
  ok(w1.c === w0.c && await ev(p, 'Wallet.q.ec === 0 && !Ach.hasClaims()'), 'offline + woanders abgeholt: keine zweite Belohnung', { dc: w1.c - w0.c });
  ok(!p.errs.length, 'neu: keine Seitenfehler', p.errs);
  await p.ctx.close();

  // ---------- ältere Regeln (ohne Sitzungs-Sperre): zwei Geräte gleichzeitig offen ----------
  await reset(OLD);
  const A = await open(b, { name: 'Emil', old: true });
  await until(A, 'Wallet.live && Wallet.state === "ok" && !Wallet.busy', 10000);
  const u2 = await ev(A, 'Rank.uid');
  await prep(A, OLD, u2, { games: 50 }, ['games_10', 'games_50']);
  await A.reload(); await sleep(2500);
  const B = await open(b, { name: 'Emil', old: true, uid: u2, dev: 'pc' });
  await until(A, 'Wallet.live && !Wallet.busy && Ach.unlocked("games_50")', 10000); await until(B, 'Wallet.live && !Wallet.busy && Ach.unlocked("games_50")', 10000);
  ok(await ev(A, 'Ach.claimable().length') === 2 && await ev(B, 'Ach.claimable().length') === 2 && await ev(B, 'Konto.state') === 'off', 'alt: beide Geräte offen, beide zeigen 2 abholbare Erfolge', [await ev(A, 'Konto.state'), await ev(B, 'Konto.state')]);
  w0 = await dbGet('wallets/' + u2, OLD);
  await ev(A, 'Ach.claim("games_10"); Ach.claim("games_50")'); await sync(A); await sleep(700); await sync(A);
  const wA = await dbGet('wallets/' + u2, OLD);
  await ev(B, 'Ach.claim("games_10"); Ach.claim("games_50")'); await sync(B); await sleep(700); await sync(B); await sync(A);
  const wB = await dbGet('wallets/' + u2, OLD), want = (t2.coins || 0) + (t3.coins || 0);
  ok(wA.c - w0.c === want, 'alt: Gerät A bekommt die Münzen einmal', wA.c - w0.c);
  ok(wB.c === wA.c && wB.crates.kg === wA.crates.kg, 'alt: Gerät B bekommt nichts mehr (Münzen und Kisten unverändert)', { dc: wB.c - wA.c, dkg: wB.crates.kg - wA.crates.kg });
  ok(await ev(B, 'Ach.claimable().length === 0 && Wallet.q.ec === 0 && Wallet.q.kq.length === 0'), 'alt: Gerät B zeigt beide als abgeholt, nichts vorgemerkt');
  // beide tippen praktisch gleichzeitig (ältere Regeln können das nicht ablehnen: Fenster von wenigen Millisekunden bleibt)
  ok(!A.errs.length && !B.errs.length, 'alt: keine Seitenfehler', [A.errs, B.errs]);
  await b.close();
  console.log('FAILS: ' + L.fails()); process.exit(L.fails() ? 1 : 0);
})();
