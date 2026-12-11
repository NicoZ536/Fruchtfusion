// Combo je Zug (11.12.2026): alle Fusionen zwischen zwei Würfen zählen hoch, kein Zeitfenster; Punkte = Grundwert hoch Combo;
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
  r = await run(`(steps, drop, P) => { spawnBody(0, 200, H - 17, 0, 0); spawnBody(1, 236, H - 23, 0, 0); steps(40); const s0 = score; drop(0, 196); steps(300);
    const a = { d: score - s0, combo: comboCount, base: basePts };
    steps(900);   // 15 Sekunden ohne Wurf: der Zug läuft noch
    const c1 = comboCount; spawnBody(3, 60, H - 37, 0, 0); spawnBody(3, 126, H - 37, 0, 0); steps(120);
    return { a, c1, combo: comboCount, d: score - s0, want: P[1] + P[2] * P[2] + Math.pow(P[4], 3), base: basePts, wantBase: P[1] + 2 * P[2] + 3 * P[4] }; }`);
  ok(r.a.combo === 2 && r.a.d === 3 + 36, 'Kette im Zug: ×1 (3) + ×2 (6² = 36)', r.a);
  ok(r.c1 === 2 && r.combo === 3 && r.d === r.want, 'Kein Zeitfenster: 15 s später zählt die nächste Fusion desselben Zugs als ×3 (15³ = 3.375)', r);
  ok(r.base === r.wantBase, 'Grundpunkte bleiben linear (Wert × Combo)', [r.base, r.wantBase]);
  // 3) der nächste Wurf beendet die Combo
  r = await run(`(steps, drop, P) => { spawnBody(1, 152, H - 23, 0, 0); spawnBody(1, 196, H - 23, 0, 0); steps(120); const c1 = comboCount; spawnBody(0, 320, H - 17, 0, 0); steps(30);
    const s0 = score; drop(0, 320); const c2 = comboCount; steps(120); return { c1, c2, c3: comboCount, d: score - s0, want: P[1] }; }`);
  ok(r.c1 === 1 && r.c2 === 0 && r.c3 === 1 && r.d === r.want, 'Neuer Wurf: Combo beginnt wieder bei ×1', r);
  // 4) eingesetztes Power-up = neuer Zug (Schütteln, Tauschen, Hammer); nur Anwählen des Hammers zählt nicht
  r = await run(`(steps, drop, P) => { ['shake', 'swap', 'hammer'].forEach(k => { Wallet.srv.i[k] = 3; }); Wallet.apply();
    spawnBody(1, 152, H - 23, 0, 0); spawnBody(1, 196, H - 23, 0, 0); steps(120); const c1 = comboCount;
    usePower('shake'); const cS = comboCount;
    spawnBody(2, 60, H - 30, 0, 0); spawnBody(2, 118, H - 30, 0, 0); const s0 = score; steps(200); const dS = score - s0, c2 = comboCount;
    current = 0; next = 2; usePower('swap'); const cW = comboCount;
    spawnBody(0, 330, H - 17, 0, 0); spawnBody(0, 362, H - 17, 0, 0); steps(120); const c3 = comboCount;
    usePower('hammer'); const cH0 = comboCount, tm = targetMode; const q = bodies[0]; applyTarget(offX + q.x * scale, offY + q.y * scale); const cH = comboCount;
    return { c1, cS, dS, c2, cW, c3, cH0, tm, cH, wantS: P[3] }; }`);
  ok(r.c1 === 1 && r.cS === 0 && r.c2 >= 1 && r.dS >= r.wantS && r.dS < r.wantS * r.wantS, 'Schütteln eingesetzt: neuer Zug, die nächste Fusion zählt wieder ×1', r);
  ok(r.cW === 0 && r.c3 === 1, 'Tauschen eingesetzt: neuer Zug', r);
  ok(r.cH0 === 1 && r.tm === 'hammer' && r.cH === 0, 'Hammer: erst der Schlag ist der neue Zug, das Anwählen nicht', r);
  // 5) Rundenbonus und Punkte-Erfolge aus den Grundpunkten, Rekord aus dem Punktestand
  r = await run(`(steps, drop, P) => { score = 5e12; basePts = 4321; const rc0 = roundCoins; Stats.buf = {}; showGameOver();
    return { bonus: roundCoins - rc0, best, sb: Stats.get('score_best'), buf: Wallet.q.st.score_best || Stats.buf.score_best }; }`);
  ok(r.bonus === 43 && r.best === 5e12, 'Rundenbonus = Grundpunkte / 100 (43 Münzen statt 50 Mrd.), Rekord = Punktestand', r);
  ok(r.sb === 4321 || r.buf === 4321, 'Punkte-Erfolge zählen die Grundpunkte', r);
  // 6) Obergrenzen und Zahlformat
  r = await p.evaluate(() => window.__t.ev(`JSON.stringify({ p9: comboPts(55, 8), cap: comboPts(100, 9), one: comboPts(21, 1), f: [9999999, 1e7, 12345678, 480358912, 4084101000, 78364164096, 16815125390625, 4605366583984375, 9e15, 1234, 0].map(fmt) })`)).then(JSON.parse);
  ok(r.p9 === 83733937890625 && r.cap === 1e15 && r.one === 21, 'Potenz exakt (55⁸), je Fusion höchstens 1 Brd.', r);
  ok(r.f.join('|') === '9.999.999|10 Mio.|12,3 Mio.|480 Mio.|4,08 Mrd.|78,3 Mrd.|16,8 Bio.|4,6 Brd.|9 Brd.|1.234|0', 'Zahlformat', r.f);
  // 7) Spielstand im früheren Format (v1, ohne Grundpunkte) wird weiter gelesen
  r = await run(`(steps, drop, P) => { spawnBody(0, 200, H - 17, 0, 0); steps(30); drop(0, 200); steps(120); score = 777; basePts = 5;
    const g = Save.capture(), o = JSON.parse(g.z), f = Array.from(f64Unpack(o.f)); const i = SAVE_F.indexOf('basePts');
    f.splice(i, 1); f[0] = 1; o.f = f64Pack(f); const g1 = Object.assign({}, g, { v: 1, z: JSON.stringify(o) });
    let P2 = null, P1 = null, err = ''; try { P2 = Save.parse(g); P1 = Save.parse(g1); } catch (e) { err = String(e); }
    return { err, v2: P2 && [P2.S.score, P2.S.basePts, P2.S.nb], v1: P1 && [P1.S.score, P1.S.basePts, P1.S.nb], last: i === SAVE_F.length - 1 }; }`);
  ok(!r.err && r.last && r.v2.join() === '777,5,1' && r.v1.join() === '777,777,1', 'Spielstand v2 mit Grundpunkten; v1 wird gelesen (Grundpunkte = Punktestand)', r);
  ok(!errs.length, 'keine Seitenfehler', errs.slice(0, 3));
  await b.close(); console.log('FAILS: ' + fails); process.exit(fails ? 1 : 0);
})();
