// Streng deterministische Physik-Gegenprobe (wie daily/t_tunnel2.js, aber Bildschleife angehalten und Zufall direkt vor dem Szenario neu gesät):
// node t_det.js [seite=index.html]  -> Prüfsummen müssen vor/nach einer reinen Darstellungs-Änderung Zahl für Zahl gleich sein
const { chromium, devices } = require('playwright');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PAGE = process.argv[2] || 'index.html';
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext(devices['iPhone 13']); await c.route(/firebase|identitytoolkit|securetoken/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('fruchtfusion.name', 'T'); localStorage.setItem('fruchtfusion.seenChallenge', '1'); });
  await p.goto('http://localhost:8765/' + PAGE); await sleep(1500);
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; }); await sleep(150);
  const r = await p.evaluate(() => {
    let z = 99, calls = 0; Math.random = () => { calls++; z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; };
    startClassic(); window.__t.held.blink = 2;
    const t = window.__t; let s = 4242; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const DT = 1 / 60; let steps = 0; const sums = [], tiers = [0, 2, 4, 6, 1, 3, 5, 7, 8, 8, 9, 9];
    for (let wave = 0; wave < 40 && t.state === 'playing'; wave++) {
      t.spawnBody(tiers[wave % tiers.length], 40 + rnd() * 320, 30, (rnd() - 0.5) * 60, 0, false);
      for (let k = 0; k < 45 && t.state === 'playing'; k++) { step(DT); steps++; if (steps % 150 === 0) sums.push(Math.round(t.bodies.reduce((a, B) => a + B.x * 3000 + B.y * 7000 + B.a * 1300 + B.tier * 11, 0))); }
    }
    return { steps, n: t.bodies.length, state: t.state, score: t.score, coins: t.coins, zufallsAufrufe: calls, sums };
  });
  console.log(PAGE, JSON.stringify(r), 'Fehler', errs.length);
  await b.close();
})();
