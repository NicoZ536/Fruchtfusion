// Combo je Zug (11.12.2026, -93): alle Fusionen zwischen zwei Würfen zählen hoch, kein Zeitfenster;
// Zug-Punkte = (Summe der Fusionswerte des Zugs) hoch Combo – nur die Punkte des Zugs, nie der Gesamtstand;
// neuer Wurf und eingesetztes Power-up beginnen einen neuen Zug; Münz-Bonus und Punkte-Erfolge aus den Grundpunkten; Zahlformat; Spielstand v1.
const { chromium, devices } = require('playwright');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'FAIL ') + m + (x !== undefined ? ' -> ' + JSON.stringify(x).slice(0, 300) : '')); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const c = await b.newContext(devices['iPhone 13']); await c.route(/firebase|identitytoolkit|securetoken/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('fruchtfusion.name', 'Cb'); localStorage.setItem('fruchtfusion.dailyHint', '99999'); });
  await p.goto('http://localhost:8765/index.html?dev=1'); await sleep(1500); await p.mouse.click(100, 100); await sleep(200);
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const run = fn => p.evaluate(`window.__t.ev(${JSON.stringify(`(() => { startClassic(); held.blink = 2;
    const steps = n => { for (let i = 0; i < n; i++) step(DT); };
    const drop = (tier, x) => { for (let i = 0; i < 300 && !(cooldown <= 0 && heldVisible && held.appear >= 0.6); i++) step(DT); current = tier; aimX = x; held.x = x; const n0 = bodies.length; tryDrop(); return bodies.length > n0; };
    const P = POINTS;
    return (${fn})(steps, drop, P); })()`)})`);
  // 1) ein Wurf, eine Fusion: Grundwert hoch 1
  let r = await run(`(steps, drop, P) => { spawnBody(0, 200, H - 17, 0, 0); steps(30); const s0 = score; drop(0, 200); steps(120); return { d: score - s0, want: P[1], combo: comboCount, base: basePts }; }`);
  ok(r.d === r.want && r.combo === 1 && r.base === 3, 'Eine Fusion im Zug: ×1, Punkte = Grundwert', r);
  // 2) Kette im selben Zug + viel später eine weitere, unabhängige Fusion (ohne neuen Wurf): Combo läuft weiter
  r = await run(`(steps, drop, P) => { spawnBody(0, 200, H - 17, 0, 0); spawnBody(1, 236, H - 23, 0, 0); steps(40); score = 1000; const s0 = score; drop(0, 196);
    const seq = []; let ls = score; for (let i = 0; i < 300; i++) { step(DT); if (score !== ls) { seq.push(score - ls); ls = score; } }
    const a = { d: score - s0, combo: comboCount, base: basePts, seq, tb: turnBase, tp: turnPts };
    steps(900);   // 15 Sekunden ohne Wurf: der Zug läuft noch
    const c1 = comboCount; spawnBody(3, 60, H - 37, 0, 0); spawnBody(3, 126, H - 37, 0, 0); steps(120);
    return { a, c1, combo: comboCount, d: score - s0, want: Math.pow(P[1] + P[2] + P[4], 3), base: basePts, wantBase: P[1] + 2 * P[2] + 3 * P[4], tb: turnBase, tp: turnPts }; }`);
  ok(r.a.combo === 2 && r.a.d === 81 && r.a.seq.join() === '3,78' && r.a.tb === 9 && r.a.tp === 81, 'Kette im Zug: erst 3, dann (3 + 6)² = 81 – gutgeschrieben wird der Zuwachs (+3, +78); 1.000 Punkte von vorher bleiben unberührt', r.a);
  ok(r.c1 === 2 && r.combo === 3 && r.d === r.want, 'Kein Zeitfenster: 15 s später zählt die nächste Fusion desselben Zugs als ×3 – Zug = (3 + 6 + 15)³ = 13.824', r);
  ok(r.tb === 24 && r.tp === 13824, 'Zug-Stand: Summe 24, Zug-Punkte 13.824', [r.tb, r.tp]);
  ok(r.base === r.wantBase, 'Grundpunkte bleiben linear (Wert × Combo)', [r.base, r.wantBase]);
  // 3) der nächste Wurf beendet die Combo
  r = await run(`(steps, drop, P) => { spawnBody(1, 152, H - 23, 0, 0); spawnBody(1, 196, H - 23, 0, 0); steps(120); const c1 = comboCount; spawnBody(0, 320, H - 17, 0, 0); steps(30);
    const s0 = score; drop(0, 320); const c2 = comboCount, tb2 = turnBase, tp2 = turnPts; steps(120); return { c1, c2, tb2, tp2, c3: comboCount, d: score - s0, want: P[1] }; }`);
  ok(r.c1 === 1 && r.c2 === 0 && r.tb2 === 0 && r.tp2 === 0 && r.c3 === 1 && r.d === r.want, 'Neuer Wurf: Combo und Zug-Punkte beginnen neu (×1)', r);
  // 4) eingesetztes Power-up = neuer Zug (Schütteln, Tauschen, Hammer); nur Anwählen des Hammers zählt nicht
  r = await run(`(steps, drop, P) => { ['shake', 'swap', 'hammer'].forEach(k => { Wallet.srv.i[k] = 3; }); Wallet.apply();
    spawnBody(1, 152, H - 23, 0, 0); spawnBody(1, 196, H - 23, 0, 0); steps(120); const c1 = comboCount;
    usePower('shake'); const cS = comboCount, tS = turnBase + turnPts;
    spawnBody(2, 60, H - 30, 0, 0); spawnBody(2, 118, H - 30, 0, 0); const s0 = score; steps(200); const dS = score - s0, c2 = comboCount;
    current = 0; next = 2; usePower('swap'); const cW = comboCount;
    spawnBody(0, 330, H - 17, 0, 0); spawnBody(0, 362, H - 17, 0, 0); steps(120); const c3 = comboCount;
    usePower('hammer'); const cH0 = comboCount, tm = targetMode; const q = bodies[0]; applyTarget(offX + q.x * scale, offY + q.y * scale); const cH = comboCount;
    return { c1, cS, tS, dS, c2, cW, c3, cH0, tm, cH, wantS: P[3] }; }`);
  ok(r.c1 === 1 && r.cS === 0 && r.tS === 0 && r.c2 >= 1 && r.dS >= r.wantS && r.dS < r.wantS * r.wantS, 'Schütteln eingesetzt: neuer Zug, die nächste Fusion zählt wieder ×1', r);
  ok(r.cW === 0 && r.c3 === 1, 'Tauschen eingesetzt: neuer Zug', r);
  ok(r.cH0 === 1 && r.tm === 'hammer' && r.cH === 0, 'Hammer: erst der Schlag ist der neue Zug, das Anwählen nicht', r);
  // 5) Rundenbonus und Punkte-Erfolge aus den Grundpunkten, Rekord aus dem Punktestand
  r = await run(`(steps, drop, P) => { score = 5e12; basePts = 4321; const rc0 = roundCoins; Stats.buf = {}; showGameOver();
    return { bonus: roundCoins - rc0, best, sb: Stats.get('score_best'), buf: Wallet.q.st.score_best || Stats.buf.score_best }; }`);
  ok(r.bonus === 43 && r.best === 5e12, 'Rundenbonus = Grundpunkte / 100 (43 Münzen statt 50 Mrd.), Rekord = Punktestand', r);
  ok(r.sb === 4321 || r.buf === 4321, 'Punkte-Erfolge zählen die Grundpunkte', r);
  // 6) Obergrenzen und Zahlformat
  r = await p.evaluate(() => window.__t.ev(`JSON.stringify({ p9: comboPts(55, 8), cap: comboPts(1e30, 9), inf: comboPts(3000, 100), zero: comboPts(0, 4), one: comboPts(21, 1), pm: PTS_MAX, sm: SCORE_MAX, f: [9999999, 1e7, 12345678, 480358912, 4084101000, 78364164096, 16815125390625, 4605366583984375, 9e15, 1234, 0, 999.4e15, 1e18, 138808138130192780000, 5.608707800388747e27, 1.2345e150, 9.999e99].map(fmt) })`)).then(JSON.parse);
  ok(r.p9 === 83733937890625 && r.cap === r.pm && r.inf === r.pm && r.pm === 1e140 && r.sm === 1e150 && r.zero === 0 && r.one === 21, 'Potenz exakt (55⁸), je Zug höchstens 1e140 (auch bei Überlauf), 0 bleibt 0', r);
  ok(r.f.join('|') === '9.999.999|10 Mio.|12,3 Mio.|480 Mio.|4,08 Mrd.|78,3 Mrd.|16,8 Bio.|4,6 Brd.|9 Brd.|1.234|0|999 Brd.|1,00 E18|1,38 E20|5,60 E27|1,23 E150|9,99 E99', 'Zahlformat (ab 1.000 Brd. als Zehnerpotenz)', r.f);
  // 6b) Punktestand-Anzeige holt auch bei riesigen Zahlen auf (kein Hängen in der Rechengenauigkeit)
  r = await run(`(steps, drop, P) => { score = 5.6e27; let n = 0; while (shownScore !== score && n < 600) { updateUi(1 / 60); n++; }
    const big = { n, eq: shownScore === score, txt: document.getElementById('score').textContent };
    score = 5000; shownScore = 0; let k = 0, mono = true, last = 0; while (shownScore !== score && k < 600) { updateUi(1 / 60); if (shownScore < last) mono = false; last = shownScore; k++; }
    return { big, small: { k, eq: shownScore === score, mono } }; }`);
  ok(r.big.eq && r.big.n < 300 && r.big.txt === '5,60 E27', 'Anzeige erreicht 5,60 E27 (zählt hoch, bleibt nicht hängen)', r.big);
  ok(r.small.eq && r.small.mono && r.small.k > 10, 'kleine Punktestände zählen weiter weich hoch', r.small);
  // 7) Spielstand: v3 mit Zug-Stand; v2 (ohne Zug-Stand) und v1 (ohne Grundpunkte) werden weiter gelesen
  r = await run(`(steps, drop, P) => { spawnBody(0, 200, H - 17, 0, 0); steps(30); drop(0, 200); steps(120); score = 777; basePts = 5;
    const g = Save.capture(), o = JSON.parse(g.z), f = Array.from(f64Unpack(o.f)); const i = SAVE_F.indexOf('basePts');
    const mk = (v, cut) => { const q = f.slice(); q.splice(SAVE_F.length - cut, cut); q[0] = v; return Object.assign({}, g, { v, z: JSON.stringify(Object.assign({}, o, { f: f64Pack(q) })) }); };
    let P3 = null, P2 = null, P1 = null, err = ''; try { P3 = Save.parse(g); P2 = Save.parse(mk(2, 2)); P1 = Save.parse(mk(1, 3)); } catch (e) { err = String(e); }
    const pick = Q => Q && [Q.S.score, Q.S.basePts, Q.S.nb, Q.S.turnBase, Q.S.turnPts, Q.S.comboCount];
    let bad = ''; try { Save.parse(mk(4, 0)); bad = 'v4 angenommen'; } catch (e) {}
    return { err, bad, v: g.v, v3: pick(P3), v2: pick(P2), v1: pick(P1), tail: SAVE_F.slice(-3).join() }; }`);
  ok(!r.err && !r.bad && r.v === 3 && r.tail === 'basePts,turnBase,turnPts' && r.v3.join() === '777,5,1,3,3,1' && r.v2.join() === '777,5,1,0,0,1' && r.v1.join() === '777,777,1,0,0,1', 'Spielstand v3 mit Zug-Stand; v2 und v1 werden gelesen (Zug-Stand 0, v1: Grundpunkte = Punktestand)', r);
  // 8) Fortsetzen mitten im Zug: der Zug-Stand kommt aus dem Spielstand, die nächste Fusion rechnet richtig weiter
  r = await run(`(steps, drop, P) => { spawnBody(0, 200, H - 17, 0, 0); steps(30); drop(0, 200); steps(120);
    const g = Save.capture(); const Q = Save.parse(g); turnBase = 0; turnPts = 0; comboCount = 0;
    turnBase = Q.S.turnBase; turnPts = Q.S.turnPts; comboCount = Q.S.comboCount;
    const s0 = score; spawnBody(2, 60, H - 30, 0, 0); spawnBody(2, 118, H - 30, 0, 0); steps(160);
    return { d: score - s0, combo: comboCount, tb: turnBase, tp: turnPts }; }`);
  ok(r.combo === 2 && r.tb === 13 && r.tp === 169 && r.d === 166, 'Nach dem Laden: zweite Fusion des Zugs = (3 + 10)² − 3 = +166', r);
  // 9) Challenge mit „Punkte nur für Combos“: die erste Fusion des Zugs zählt nicht, auch nicht in der Zug-Summe
  r = await run(`(steps, drop, P) => { const m = MODES.find(q => q.m.score === 'combo' && !q.m.fill && q.title === 'Kettenreaktion') || MODES.find(q => q.m.score === 'combo');
    if (!m) return { err: 'kein Modus' };
    daily = { day: dayOf(Date.now()), mode: m, goal: m.goal, lastTry: false }; startGame(); held.blink = 2;
    for (let i = bodies.length - 1; i >= 0; i--) freeBody(bodies[i]);
    const sc = Mx.score; spawnBody(0, 200, H - RADII[0], 0, 0); spawnBody(1, 200 + RADII[0] + RADII[1] + 2, H - RADII[1], 0, 0); steps(40);
    const s0 = score; drop(0, 196); steps(300);
    const out = { sc, d: score - s0, combo: comboCount, tb: turnBase, tp: turnPts, name: m.title };
    daily = null; state = 'menu'; return out; }`).catch(e => ({ err: String(e).slice(0, 200) }));
  ok(!r.err && r.sc === 'combo' && r.combo === 2 && r.tb === 6 && r.d === 36, 'Challenge „nur Combos“: ×1 zählt 0, ×2 zählt 6² = 36', r);
  // 10) Tagesliste: große Ergebnisse bleiben in der Liste (bis -92 wurde alles über 100 Mio. verworfen – keine Belohnung)
  r = await p.evaluate(() => window.__t.ev(`(() => { const d = dayOf(Date.now()), t = dayStart(d) + 60000;
    const L = validList({ a: { n: 'Anna', s: 5.6e27, t }, b: { n: 'Ben', s: 2.8e17, t: t + 1 }, c: { n: 'Cem', s: 4000, t: t + 2 }, x: { n: 'Zu', s: 1e151, t }, y: { n: 'Null', s: 0, t } }, d);
    return JSON.stringify({ ids: L.map(e => e.id).join(), top: L[0] && L[0].s, rew: [1, 2, 3].map(pl => rewardFor(pl, L.length)), fv: fmtValue('pts', L[0] ? L[0].s : 0) }); })()`)).then(JSON.parse);
  ok(r.ids === 'a,b,c' && r.top === 5.6e27 && r.rew.join() === '2500,1250,625' && r.fv === '5,60 E27', 'Tagesliste nimmt große Punktestände an (Reihenfolge, Belohnungsstaffel, Anzeige)', r);
  ok(!errs.length, 'keine Seitenfehler', errs.slice(0, 3));
  await b.close(); console.log('FAILS: ' + fails); process.exit(fails ? 1 : 0);
})();
