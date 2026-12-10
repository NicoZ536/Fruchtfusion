// Spielstand exakt: festes Szenario mit ersetztem Math.random (wie t_det.js).
//   A = Lauf ohne Unterbrechung bis M.   B = Lauf bis N, sichern (Save.local -> Gerätespeicher).
//   C = NEUE Seite: Stand aus dem Gerätespeicher laden (Save.apply), Zufallszustand des Tests übertragen, bis M weiterspielen.
// A und C müssen am Ende Zahl für Zahl gleich sein (alle Früchte, Punkte, Münzen, Modus-Zähler, Zufallszustand).
// Effekt-Pools werden nicht gesichert und dürfen die Zufallsfolge im Test nicht beeinflussen: die Bildschleife steht (wie in t_det.js),
// die Münzflug-Plätze (flyCoins) sind in allen Läufen belegt (sonst zöge earnCoins je nach Vorgeschichte der Effekte verschieden viel Zufall),
// der Ton ist aus (die Tonhöhen-Variation abgespielter Effekte zieht ebenfalls aus Math.random).
// node daily/t_save_exact.js [filter]
const { chromium, devices } = require('playwright');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ev = (p, code) => p.evaluate(c => window.__t.ev(c), code);   // Code im Geltungsbereich des Spiels ausführen (Test-Haken)
const FILTER = process.argv[2] || '';
const CASES = [
  { name: 'Klassisch', mode: null, M: 1500 },
  { name: 'Klassisch (Extra-Leben-Angebot)', mode: null, M: 1500, atRevive: true },
  { name: 'Mondlandung', M: 1000 }, { name: 'Klebefalle', M: 1000 }, { name: 'Pfirsich-Sprint', M: 1000 }, { name: 'Fusions-Fieber', M: 1000 },
  { name: 'Combo-Jagd', M: 1000 }, { name: 'Sturmwarnung', M: 1000 }, { name: 'Doppelpack', M: 1000 }, { name: 'Beben-Birne', M: 1100 },
  { name: 'Pendeluhr', M: 1000 }, { name: 'Tick Tack', M: 1000 }, { name: 'Die Decke kommt', M: 1000 }, { name: 'Volle Kiste', M: 900 },
  { name: 'Winzlinge', M: 1000 }, { name: 'Drei Spuren', M: 1000 }, { name: 'Kettenreaktion', M: 1000 }, { name: 'Hektik', M: 1000 }, { name: 'Blindflug', M: 900 }
];
// Läuft in der Seite: Szenario von Schritt `from` bis `to` (Zustand des Test-Zufalls in ctx)
const DRIVE = `(function (o) {
  let z = o.z, s = o.s;
  Math.random = () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; };
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const DT = 1 / 60, tiers = [0, 2, 4, 6, 1, 3, 5, 7, 8, 8, 9, 9], marks = [], mergeSteps = [];
  let i = o.from, reviveAt = -1;
  if (o.start) {
    Wallet.srv.g = 9; Wallet.apply();
    clock = 100;
    if (o.mode === null) startClassic(); else window.__t.startMode(o.mode);
    held.blink = 2;
    flyCoins.forEach(f => { f.on = true; });   // nach dem Start (clearBoard leert die Plätze)
  }
  if (o.resume) { flyCoins.forEach(f => { f.on = true; }); clock = 100 + i * DT; resume(); }
  for (; i < o.to; i++) {
    clock = 100 + i * DT;
    if (state === 'revive') { if (reviveAt < 0) reviveAt = i; if (o.stopAtRevive) break; doRevive(); }
    if (state !== 'playing') break;
    if (i % 36 === 0 && !Mx.pend) aimX = 30 + rnd() * 340;
    if (i % 36 === 20) tryDrop();
    if (o.mode === null) {
      if (i % 45 === 0) spawnBody(tiers[(i / 45) % tiers.length], 40 + rnd() * 320, 30, (rnd() - 0.5) * 60, 0, false);
      if (i === 333 || i === 910) shakeJar();
      if ((i === 420 || i === 1010) && bodies.length > 3) smashBody(bodies[2]);
      if (i === 640 && current !== next) { const t = current; current = next; next = t; }
    }
    step(DT);
    if (merges.length) mergeSteps.push(i + 1);
    if ((i + 1) % 50 === 0) marks.push(Math.round(bodies.reduce((a, B) => a + B.x * 3000 + B.y * 7000 + B.a * 1300 + B.tier * 11, 0)) + score * 13);
  }
  const D = daily;
  const dump = JSON.stringify({ st: state, score, roundCoins, roundGems, coins, gems, current, next, simT, cooldown, comboCount, comboTimer, grace, graceDelay, WARN_Y, revives,
    heldX: held.x, heldBlink: held.blink, heldVisible, tm: Array.from(tierMade), an: Array.from(announced), n: bodies.length, m: merges.length,
    D: D ? [D.t, D.left, D.merges, D.maxCombo, D.reachMs, D.hold, D.quakeT, D.settle, D.windNow, D.twin, D.rand.get(), D.quakes, D.done, D.lastSec] : null,
    b: bodies.map(B => [B.tier, B.x, B.y, B.vx, B.vy, B.a, B.w, B.r, B.R, B.pop, B.vs, B.sq, B.sqv, B.sqa, B.over, B.blink, B.surprise, B.pull, B.gen, B.gt, B.fresh, B.freshT, B.thud, B.doom, B.landed, B.merging, B.invM, B.invI]),
    mg: merges.map(m => [bodies.indexOf(m.a), bodies.indexOf(m.b), m.t, m.ax, m.ay, m.bx, m.by, m.vx, m.vy]),
    rnd: [z, s], stats: Stats.buf, H, radii: RADII.slice() });
  return { i, z, s, marks, mergeSteps, reviveAt, dump, state };
})`;
(async () => {
  const br = await chromium.launch();
  let fails = 0;
  const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) fails++; };
  const open = async ctx => {
    const p = await ctx.newPage(); p.on('pageerror', e => { console.log('FAIL Seitenfehler: ' + e.message); fails++; });
    // Ton aus (kein AudioContext): abgespielte Effekte ziehen für die Tonhöhe Zufall aus Math.random – je nach Ladezustand des Tons verschieden
    await p.addInitScript(() => { localStorage.setItem('fruchtfusion.name', 'T'); window.AudioContext = undefined; window.webkitAudioContext = undefined; });
    await p.goto('http://localhost:8765/index.html'); await sleep(1300);
    await p.evaluate(() => { window.requestAnimationFrame = () => 0; }); await sleep(150);
    return p;
  };
  const newCtx = async () => { const c = await br.newContext(devices['iPhone 13']); await c.route(/firebase|identitytoolkit|securetoken/, r => r.abort()); return c; };
  const modeIdx = async (p, name) => p.evaluate(n => window.__t.MODES.findIndex(m => m.title === n), name);
  for (const C of CASES) {
    if (FILTER && C.name.indexOf(FILTER) < 0) continue;
    // A: ohne Unterbrechung
    const cA = await newCtx(), pA = await open(cA);
    const mode = C.mode === null ? null : await modeIdx(pA, C.name);
    if (mode !== null && mode < 0) { ok(false, C.name + ': Modus nicht gefunden'); await cA.close(); continue; }
    const A = await ev(pA, DRIVE + '(' + JSON.stringify({ z: 99, s: 4242, from: 0, to: C.M, start: true, mode }) + ')');
    await cA.close();
    // Sicherungspunkte: mitten in einer laufenden Fusion und ein fester Schritt (bzw. beim Extra-Leben-Angebot)
    let Ns;
    if (C.atRevive) Ns = [A.reviveAt];
    else { const inMerge = A.mergeSteps.find(x => x >= 150 && x < A.i - 100); Ns = [inMerge || 200, Math.min(480, A.i - 60)]; }
    for (const N of Ns) {
      if (!(N > 0)) { ok(false, C.name + ': kein Sicherungspunkt (reviveAt ' + A.reviveAt + ')'); continue; }
      const cB = await newCtx(), pB = await open(cB);
      const B = await ev(pB, DRIVE + '(' + JSON.stringify({ z: 99, s: 4242, from: 0, to: N, start: true, mode, stopAtRevive: !!C.atRevive }) + ')');
      const saved = await ev(pB, `(() => { Save.local(); const r = JSON.parse(localStorage.getItem('fruchtfusion.game')); return { len: r.g.z.length, n: bodies.length, m: merges.length, state, hdr: { m: r.g.m, d: r.g.d, i: r.g.i, s: r.g.s } }; })()`);
      await pB.close();
      // C: neue Seite im selben Browser-Profil (Gerätespeicher), Stand laden, weiterspielen
      const pC = await open(cB);
      const pre = await ev(pC, `({ has: !!Save.cur, live: Save.live, state, cont: !document.getElementById('btnCont').classList.contains('gone'), info: document.getElementById('contInfo').textContent })`);
      const applied = await ev(pC, `(() => { let c = 0; const mr = Math.random; Math.random = () => { c++; return mr(); }; const r = Save.apply(Save.cur); Math.random = mr; return { r, calls: c, state, n: bodies.length, after: Save.after }; })()`);
      const R = await ev(pC, DRIVE + '(' + JSON.stringify({ z: B.z, s: B.s, from: B.i, to: C.M, resume: true, mode }) + ')');
      await cB.close();
      const same = R.dump === A.dump;
      let where = '';
      if (!same) {
        const a = JSON.parse(A.dump), r = JSON.parse(R.dump);
        Object.keys(a).forEach(k => { if (!where && JSON.stringify(a[k]) !== JSON.stringify(r[k])) where = k + ': ' + JSON.stringify(a[k]).slice(0, 140) + ' <> ' + JSON.stringify(r[k]).slice(0, 140); });
        const mA = A.marks.slice(Math.floor(B.i / 50)), mR = R.marks; const k = mR.findIndex((v, j) => v !== mA[j]);
        where += ' | erste abweichende Prüfsumme bei Schritt ' + (k < 0 ? '–' : (Math.floor(B.i / 50) + k + 1) * 50);
      }
      const a = JSON.parse(A.dump);
      ok(pre.has && !pre.live && pre.state === 'menu' && pre.cont, C.name + ' @' + N + ': neue Seite zeigt „Fortsetzen“ (' + pre.info + ')');
      ok(applied.r === true && applied.calls === 0 && applied.state === 'paused' && applied.n === saved.n, C.name + ' @' + N + ': Stand geladen, 0 Zufallsaufrufe, Pause (' + saved.n + ' Früchte, ' + saved.m + ' laufende Fusionen, Zustand ' + saved.state + ', z ' + saved.len + ' Zeichen)');
      ok(same, C.name + ' @' + N + ' -> ' + A.i + ': Zahl für Zahl gleich (Punkte ' + a.score + ', Münzen ' + a.coins + ', Früchte ' + a.n + ', Zustand ' + a.st + ')' + (same ? '' : ' ' + where));
    }
  }
  console.log('FAILS: ' + fails);
  await br.close();
  process.exit(fails ? 1 : 0);
})();
