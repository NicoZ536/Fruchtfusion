const { chromium, devices } = require('playwright');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m, v) => { if (!c) fails++; console.log((c ? 'OK  ' : 'FAIL') + ' ' + m + (v !== undefined ? ' -> ' + JSON.stringify(v) : '')); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['iPhone SE'] }); await ctx.route(/firebase|googleapis/, r => r.abort());
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => { localStorage.setItem('fruchtfusion.name', 'Pruefer'); localStorage.setItem('fruchtfusion.coins', '1000');
    localStorage.setItem('fruchtfusion.inventory', JSON.stringify({ swap: 3, shake: 3, hammer: 3, upgrade: 3 })); });
  await page.goto('http://localhost:8765/index.html'); await sleep(1200);
  await page.evaluate(() => { const V = window.__t.Voice; window.__said = []; V.say = g => window.__said.push(g); });
  const said = async () => page.evaluate(() => window.__said.splice(0));
  const $t = id => page.evaluate(i => document.getElementById(i).textContent, id);
  const idx = t => page.evaluate(n => window.__t.MODES.findIndex(m => m.title === n), t);
  const sim = sec => page.evaluate(sec => { const t = window.__t; for (let k = 0; k < sec * 60 && t.state === 'playing'; k++) t.step(1 / 60); return t.state; }, sec);

  // Challenge-Bildschirm: 5 Versuche, erster Besuch -> daily_neu
  await page.click('#btnDaily'); await sleep(400);
  ok((await $t('dTries')) === '5/5', 'Anzeige 5/5', await $t('dTries'));
  ok((await said()).includes('daily_neu'), 'Ansage neue Challenge beim ersten Besuch');
  ok((await $t('dRules')).includes('5 Versuche, danach alle 3 Stunden 3 neue'), 'Regeltext', await $t('dRules'));
  await page.screenshot({ path: 'daily/t_daily_3.png' });
  await page.click('#btnDailyBack'); await sleep(300); await page.click('#btnDaily'); await sleep(300);
  ok(!(await said()).includes('daily_neu'), 'Keine zweite Neu-Ansage am selben Tag');

  // Versuch 1
  await page.click('#btnDailyPlay'); await sleep(400);
  let s = await said();
  ok(s.includes('daily_start') && !s.includes('start'), 'Versuch 1: daily_start', s);
  ok(await page.evaluate(() => document.getElementById('bar').classList.contains('off')), 'Power-up-Leiste ausgeblendet');
  const before = await page.evaluate(() => { const t = window.__t; return [t.current, t.next, JSON.stringify(t.inv)]; });
  await page.evaluate(() => { ['swap', 'shake', 'hammer'].forEach(id => document.querySelector('#bar [data-id="' + id + '"]').click()); window.__t.usePower('swap', document.body); window.__t.usePower('hammer', document.body); });
  const after = await page.evaluate(() => { const t = window.__t; return [t.current, t.next, JSON.stringify(t.inv), t.targetMode]; });
  ok(after[2] === before[2] && before[2].includes('"swap":3') && after[3] === null, 'Power-ups wirkungslos (Inventar, Zielmodus)', after);
  ok(after[0] === before[0] && after[1] === before[1] || before[0] === before[1], 'Tausch blockiert');
  // Pause: Neuer Versuch (2 übrig)
  await page.evaluate(() => window.__t.pause()); await sleep(200);
  // Konto-Umbau: der Knopf sitzt jetzt in einer halben Zeile („Nochmal (4)“ = neuer Versuch, 4 übrig) und fragt nach („Sicher?“, zweiter Tipp)
  ok((await $t('restartLbl')) === 'Nochmal (4)', 'Pause-Knopf', await $t('restartLbl'));
  await page.click('#btnRestart'); await sleep(300);
  ok((await $t('restartLbl')) === 'Sicher?' && await page.evaluate(() => JSON.parse(localStorage.getItem('fruchtfusion.dailyTries')).n) === 1, 'Neustart fragt erst nach (noch kein Versuch gezählt)', await $t('restartLbl'));
  await page.click('#btnRestart'); await sleep(300);   // Versuch 2
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('fruchtfusion.dailyTries')).n) === 2, 'Neustart zählt als Versuch');
  s = await said(); ok(s.includes('daily_start'), 'Versuch 2: daily_start', s);
  // Runde 2 beenden (Glas überlaufen -> Ende)
  await page.evaluate(() => { window.__t.daily.done = true; window.__t.beginEnding(); }); await sleep(3500);
  ok((await $t('againLbl')) === 'Nochmal (3 übrig)', 'Nochmal-Knopf', await $t('againLbl'));
  ok((await $t('goDNote')).includes('Noch 3 Versuche heute.'), 'Hinweis', await $t('goDNote'));
  // Versuche 3 und 4
  for (let k = 0; k < 2; k++) { await page.click('#btnAgain'); await sleep(300); await page.evaluate(() => { window.__t.daily.done = true; window.__t.beginEnding(); }); await sleep(3500); }
  ok((await $t('againLbl')) === 'Nochmal (1 übrig)', 'Nochmal-Knopf (1 übrig)', await $t('againLbl'));
  await said();
  await page.click('#btnAgain'); await sleep(300);   // Versuch 5
  s = await said(); ok(s.includes('daily_letzter_versuch'), 'Versuch 3: letzter Versuch', s);
  await page.evaluate(() => window.__t.pause()); await sleep(200);
  ok(await page.evaluate(() => getComputedStyle(document.getElementById('btnRestart')).display) === 'none', 'Pause: kein Neustart mehr');
  await page.click('#btnResume'); await sleep(100);
  await page.evaluate(() => { window.__t.daily.done = true; window.__t.beginEnding(); }); await sleep(3500);
  ok(await page.evaluate(() => getComputedStyle(document.getElementById('btnAgain')).display) === 'none', 'Ergebnis: kein Nochmal mehr');
  const lateDay = await page.evaluate(() => Date.now() + 3 * 3600e3 >= window.__t.dayStart(window.__t.Daily.day + 1));
  ok(lateDay ? (await $t('goDNote')).includes('Neue Versuche mit der nächsten Challenge.') : /Neue Versuche in 2:59:[0-9]{2}\./.test(await $t('goDNote')), 'Hinweis: Wartezeit 3 h', await $t('goDNote'));
  await page.screenshot({ path: 'daily/t_over_0.png' });
  await page.click('#btnHome2'); await sleep(400);
  ok((await $t('dTries')) === '0/5', 'Challenge-Seite: keine Versuche', await $t('dTries'));
  ok(await page.evaluate(() => document.getElementById('btnDailyPlay').disabled) && (lateDay ? (await $t('dPlayLbl')) === 'Morgen wieder' : /^Neue Versuche in ?2:5[0-9]:[0-9]{2}$/.test(await $t('dPlayLbl'))), 'Spielen gesperrt, Zeit bis zu neuen Versuchen', await $t('dPlayLbl'));
  await sleep(1300); const t1 = await $t('dPlayLbl'); await sleep(1100);
  ok(lateDay || t1 !== await $t('dPlayLbl'), 'Zeit läuft sichtbar herunter', [t1, await $t('dPlayLbl')]);
  await page.screenshot({ path: 'daily/t_daily_0.png' });
  await page.evaluate(() => window.__t.playDaily()); await sleep(200);
  ok(await page.evaluate(() => window.__t.state) === 'menu', 'playDaily ohne Versuche startet nicht');
  await page.evaluate(() => window.__t.startDaily()); await sleep(300);
  ok(await page.evaluate(() => window.__t.state === 'menu' && document.getElementById('scrDaily').classList.contains('show')), 'startDaily ohne Versuche -> Challenge-Seite');
  ok(await page.evaluate(() => !document.getElementById('dailyBadge').classList.contains('on')), 'Kein NEU-Badge ohne Versuche');
  // Neuer Tag: Zähler vom Vortag gilt nicht
  // 3 h vorbei: 3 neue Versuche, danach wieder Wartezeit, dann wieder 3
  for (const round of [1, 2]) {
    await page.evaluate(() => { const k = 'fruchtfusion.dailyTries', t = JSON.parse(localStorage.getItem(k)); t.z = Date.now() - 3 * 3600e3 - 1000; localStorage.setItem(k, JSON.stringify(t)); });
    ok(await page.evaluate(() => window.__t.Daily.triesLeft()) === 3, 'Nach 3 h (' + round + '): 3 neue Versuche', await page.evaluate(() => window.__t.Daily.triesLeft()));
    await sleep(1200);
    ok((await $t('dTries')) === '3/3' && !(await page.evaluate(() => document.getElementById('btnDailyPlay').disabled)) && (await $t('dPlayLbl')) === 'Spielen', 'Challenge-Seite: 3/3, Spielen frei (' + round + ')', await $t('dTries'));
    for (let k = 0; k < 3; k++) { await page.evaluate(() => window.__t.startDaily()); await sleep(200); await page.evaluate(() => { window.__t.daily.done = true; window.__t.beginEnding(); }); await sleep(3300); await page.evaluate(() => { if (window.__t.state === 'over') document.getElementById('btnHome2').click(); }); await sleep(300); }
    const st = await page.evaluate(() => JSON.parse(localStorage.getItem('fruchtfusion.dailyTries')));
    ok(st.n === 5 + 3 * round && st.a === 5 + 3 * round && Date.now() - st.z < 60000 && await page.evaluate(() => window.__t.Daily.triesLeft()) === 0, 'Wieder aufgebraucht, neue Wartezeit startet (' + round + ')', st);
  }
  // Neuer Tag: wieder 5
  await page.evaluate(() => localStorage.setItem('fruchtfusion.dailyTries', JSON.stringify({ d: window.__t.Daily.day - 1, n: 11, a: 11, z: Date.now() })));
  ok(await page.evaluate(() => window.__t.Daily.triesLeft()) === 5, 'Neuer Tag: wieder 5');
  await page.evaluate(() => localStorage.setItem('fruchtfusion.dailyTries', JSON.stringify({ d: window.__t.Daily.day - 1, n: 3 })));
  ok(await page.evaluate(() => window.__t.Daily.triesLeft()) === 5, 'Alter Zählerstand (Vortag, altes Format): wieder 5');

  // Ansagen der Rundenenden
  const endVoice = async (title, fn, wait) => { await page.evaluate(i => window.__t.startMode(i), await idx(title)); await sleep(150); await said(); await page.evaluate(fn); await sim(wait); await sleep(100); return said(); };
  s = await endVoice('Blitzrunde', () => {}, 61); ok(s.includes('daily_zehn') && s.includes('daily_zeit'), 'Blitzrunde: zehn + zeit', s);
  s = await endVoice('Genau 25', () => { const t = window.__t; t.daily.left = 0; }, 3); ok(s.includes('daily_fertig'), 'Genau 25: fertig', s);
  s = await endVoice('Birnen-Blitz', () => { const t = window.__t; t.spawnBody(4, 150, 560, 0, 0, false); t.spawnBody(4, 240, 560, 0, 0, false); }, 2);
  ok(s.includes('daily_geschafft'), 'Birnen-Blitz: geschafft', s);
  await sleep(3500); s = await said(); ok(s.includes('daily_tagesbest') && !s.includes('rekord'), 'Tagesbest statt Rekord', s);
  s = await endVoice('Birnen-Blitz', () => { window.__t.daily.done = true; window.__t.beginEnding(); }, 0.2); ok(s.includes('daily_nicht_geschafft'), 'Zeit-Modus verfehlt: nicht geschafft', s);
  s = await endVoice('Erdbeben', () => { window.__t.spawnBody(0, 200, 560, 0, 0, false); }, 20); ok(s.includes('daily_beben'), 'Beben-Warnung', s);
  // Belohnung
  await page.evaluate(() => { const t = window.__t; t.Daily.rewards.push({ d: t.Daily.day - 1, place: 1, n: 3, c: 500 }); });
  await page.click('#btnDailyBack').catch(() => {}); await page.evaluate(() => { if (window.__t.state !== 'menu') document.getElementById('btnHome2').click(); }); await sleep(500);
  await page.evaluate(() => window.__t.maybeShowReward()); await sleep(200);
  ok((await said()).includes('daily_belohnung'), 'Belohnungs-Ansage');
  // Normales Spiel: Power-ups da, Knöpfe normal
  await page.evaluate(() => { document.getElementById('btnReward').click(); }); await sleep(300);
  await page.evaluate(() => window.__t.startClassic()); await sleep(300);
  s = await said(); ok(s.includes('start'), 'Normalspiel: start', s);
  ok(await page.evaluate(() => !document.getElementById('bar').classList.contains('off')), 'Normalspiel: Power-ups sichtbar');
  await page.evaluate(() => window.__t.pause()); await sleep(200);
  ok((await $t('restartLbl')) === 'Neu starten', 'Normalspiel: Neu starten');
  await page.click('#btnRestart'); await sleep(200); await page.click('#btnRestart'); await sleep(200);   // zweiter Tipp bestätigt („Sicher?“)
  const b2 = await page.evaluate(() => { const t = window.__t; return [t.current, t.next]; });
  await page.evaluate(() => window.__t.usePower('swap', document.querySelector('#bar [data-id="swap"]')));
  const a2 = await page.evaluate(() => { const t = window.__t; return [t.current, t.next]; });
  ok(b2[0] === b2[1] || (a2[0] === b2[1] && a2[1] === b2[0]), 'Normalspiel: Tausch wirkt', [b2, a2]);
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('fruchtfusion.dailyTries')).n) === 3, 'Normalspiel zählt keine Versuche');
  console.log('Seitenfehler:', errs, '| FAILS:', fails);
  await browser.close();
})();
