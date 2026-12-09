// Vergleich der Physik: gleiches, fest gesätes Szenario; Prüfsumme der Positionen + tiefste Überlappung (nur Früchte, die schon 30 Schritte im Glas sind)
const { chromium, devices } = require('playwright');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PORT = process.argv[2] || 8765;
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext(devices['iPhone 13']); await c.route(/firebase|identitytoolkit|securetoken/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('fruchtfusion.name', 'T'); localStorage.setItem('fruchtfusion.seenChallenge', '1'); let s = 99; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; });
  await p.goto('http://localhost:' + PORT + '/index.html'); await sleep(1500);
  await p.evaluate(() => startClassic()); await sleep(600);
  const r = await p.evaluate(() => {
    const t = window.__t; let s = 4242; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const DT = 1 / 60, age = new WeakMap(); let worst = 0, deep = 0, steps = 0; const sums = [], seen = new Set();
    const tiers = [0, 2, 4, 6, 1, 3, 5, 7];
    for (let wave = 0; wave < 26 && t.state === 'playing'; wave++) {
      t.spawnBody(tiers[wave % 8], 40 + rnd() * 320, 30, (rnd() - 0.5) * 60, 0, false);
      for (let k = 0; k < 45 && t.state === 'playing'; k++) {
        step(DT); steps++;
        const bs = t.bodies;
        for (const B of bs) age.set(B, (age.get(B) || 0) + 1);
        for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
          const A = bs[i], B = bs[j]; if (A.merging || B.merging || A.tier === B.tier || age.get(A) < 30 || age.get(B) < 30) continue;
          const d = Math.hypot(A.x - B.x, A.y - B.y), ov = (A.r + B.r - d) / Math.min(A.r, B.r);
          if (ov > worst) worst = ov; if (ov > 0.5) deep++;
        }
        if (steps % 300 === 0) sums.push(Math.round(bs.reduce((a, B) => a + B.x * 3 + B.y * 7 + B.tier * 11, 0)));
      }
    }
    return { worst: +worst.toFixed(3), deep, steps, n: t.bodies.length, state: t.state, sums };
  });
  console.log(PORT, JSON.stringify(r), 'Fehler', errs.length);
  await b.close();
})();
