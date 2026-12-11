// Tages-Challenge: Belohnungen ×5 (2.500/1.250/625 Münzen, 20/10/5 Kisten), Anzeige je Platz im Challenge-Bildschirm, Auszahlung, Regel-Obergrenze der Kisten.
// Eigener Test-Server über MOCK2 (Umleitung von 8791), damit parallele Läufe nicht gestört werden.
const fs = require('fs');
const { chromium } = require('playwright');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MOCK = process.env.MOCK2 || 'http://localhost:8791', PAGE = process.env.PAGE || 'http://localhost:8766/index.html';
const S = '/tmp/claude-0/s/958345911655/scratchpad/cosprev/';
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'FAIL ') + m + (x !== undefined ? ' -> ' + JSON.stringify(x).slice(0, 380) : '')); if (!c) fails++; };
const put = (path, v) => fetch(MOCK + '/__put', { method: 'POST', body: JSON.stringify({ path, v }) });
const dbGet = async p => { const j = await (await fetch(MOCK + '/__db')).json(); return p.split('/').reduce((o, k) => (o == null ? undefined : o[k]), j.db); };
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const DEV = { iphone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA }, klein: { viewport: { width: 320, height: 460 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA }, pc: { viewport: { width: 1440, height: 900 } }, pcKlein: { viewport: { width: 1000, height: 600 } } };
(async () => {
  await fetch(MOCK + '/__reset'); await put('catalog', JSON.parse(fs.readFileSync('/home/user/merge/catalog.json', 'utf8')));
  const b = await chromium.launch();
  const mk = async (dev, name) => { const ctx = await b.newContext(DEV[dev]); await ctx.route(/firebase|identitytoolkit|securetoken/, r => r.abort());
    if (!/8791/.test(MOCK)) await ctx.route('http://localhost:8791/**', r => r.continue({ url: r.request().url().replace('http://localhost:8791', MOCK) }));
    await ctx.addInitScript(n => { if (localStorage.getItem('t.i')) return; localStorage.setItem('t.i', '1'); localStorage.setItem('fruchtfusion.name', n); localStorage.setItem('fruchtfusion.dailyHint', '99999'); }, name);
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(PAGE); await sleep(2200); p.ctx = ctx; return p; };
  const ev = (p, c) => p.evaluate(x => window.__t.ev(x), c);
  // ---------- Anzeige auf vier Größen ----------
  for (const dev of ['iphone', 'klein', 'pc', 'pcKlein']) {
    const p = await mk(dev, 'Ida' + dev.slice(0, 2));
    await ev(p, 'openDaily("today")'); await sleep(1500);
    const m = await p.evaluate(() => { const info = document.getElementById('dInfo'), pn = document.querySelector('#scrDaily .panel').getBoundingClientRect(), cells = [...info.querySelectorAll('.dRewCell')];
      const bx = e => e.getBoundingClientRect(); const btn = bx(document.getElementById('btnDailyPlay')), list = bx(document.getElementById('dList'));
      return { txt: cells.map(c => c.textContent.trim()).join(' | '), aria: cells.map(c => c.getAttribute('aria-label')).join(' | '), lead: (info.querySelector('.dRewLead') || {}).textContent, few: !!info.querySelector('.dRewFew'),
        inPanel: cells.every(c => bx(c).left >= pn.left - 1 && bx(c).right <= pn.right + 1), noOver: cells.every(c => c.scrollWidth <= c.clientWidth + 1), rows: new Set(cells.map(c => Math.round(bx(c).top))).size,
        panelIn: pn.bottom <= innerHeight + 1 && pn.top >= -1, btnIn: btn.bottom <= innerHeight + 1, listH: Math.round(list.height), cellH: Math.round(bx(cells[0]).height) }; });
    ok(m.txt === '12.50020 | 21.25010 | 36255' && /Platz 1: 2\.500 Münzen und 20 Kisten/.test(m.aria) && /Platz 3: 625 Münzen und 5 Kisten/.test(m.aria), dev + ': Belohnungen je Platz angezeigt (2.500/20 · 1.250/10 · 625/5)', m.aria);
    ok(m.inPanel && m.noOver && m.rows === 1 && m.panelIn && m.btnIn && m.listH >= 60 && (dev !== 'klein' || !m.lead || m.cellH <= 40), dev + ': drei Felder in einer Reihe, nichts läuft über, Liste ' + m.listH + ' px, Feld ' + m.cellH + ' px', m);
    ok(m.few, dev + ': Hinweis bei weniger als 3 Teilnehmern (auf sehr kleinen Handys ausgeblendet)');
    await p.screenshot({ path: S + 'dr_' + dev + '.png' });
    // andere Reiter ohne Belohnungs-Zeile
    await p.evaluate(() => document.querySelector('#scrDaily .tab[data-tab="wins"]').click()); await sleep(400);
    ok(await p.evaluate(() => !document.querySelector('#dInfo .dRew') && !document.getElementById('dInfo').classList.contains('rew')), dev + ': Reiter „Siege“ ohne Belohnungs-Zeile');
    ok(!p.errs.length, dev + ': keine Seitenfehler', p.errs);
    await p.ctx.close();
  }
  // ---------- Auszahlung: gestern Platz 1 von 3 und (zweites Konto) Platz 1 von 1 ----------
  const p = await mk('iphone', 'Sieger');
  const until = async (c, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(p, c)) return true; await sleep(200); } return false; };
  ok(await until('Wallet.live && Wallet.state === "ok" && !Wallet.busy', 10000), 'Konto bereit');
  const uid = await ev(p, 'Rank.uid'), day = await ev(p, 'Daily.day'), tY = Date.now() - 20 * 3600000;
  await put('names/sieger', uid); await put('names/zwei', 'uX2'); await put('names/drei', 'uX3');
  await put('daily/' + (day - 1), { [uid]: { n: 'Sieger', s: 900, t: tY }, uX2: { n: 'Zwei', s: 500, t: tY }, uX3: { n: 'Drei', s: 100, t: tY } });
  await put('daily/' + (day - 2), { [uid]: { n: 'Sieger', s: 50, t: tY - 86400000 } });
  const w0 = await dbGet('wallets/' + uid);
  await p.reload(); await sleep(3500); await ev(p, 'Daily.checkRewards(); Wallet.sync();');
  await until('!Wallet.pending() && !Wallet.busy', 20000); await sleep(1200); await ev(p, 'Wallet.sync()'); await until('!Wallet.pending() && !Wallet.busy', 45000);
  const w1 = await dbGet('wallets/' + uid), rew = await ev(p, 'JSON.stringify(Daily.rewards.map(r => [r.place, r.n, r.c, r.k]))');
  ok(/\[1,3,2500,20\]/.test(rew) && /\[1,1,625,5\]/.test(rew), 'Belohnungen berechnet: Platz 1 von 3 = 2.500 + 20 Kisten, allein = 625 + 5 Kisten', rew);
  ok(w1.crates.k - w0.crates.k === 25 && w1.crates.kg - w0.crates.kg === 25, 'Konto: 25 Kisten gutgeschrieben (Regel nimmt 20 an einem Tag an)', { dk: w1.crates.k - w0.crates.k });
  const got = w1.c - w0.c, local = await ev(p, 'coins') - w0.c, rest = await ev(p, 'Wallet.q.ec');
  // Das Münz-Budget des Servers nimmt 2.500 auf einmal an, den Rest mit 1 Münze je Sekunde: nichts geht verloren, der Rest bleibt vorgemerkt
  ok(got >= 2499 && got <= 3125 && local === 3125 && got + rest === 3125, 'Konto: sofort mindestens 2.499 von 3.125 Münzen, der Rest bleibt vorgemerkt und folgt (Anzeige zeigt alles)', { got, local, rest });
  ok(!p.errs.length, 'Auszahlung: keine Seitenfehler', p.errs);
  await b.close();
  console.log('FAILS: ' + fails); process.exit(fails ? 1 : 0);
})();
