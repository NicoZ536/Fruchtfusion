const L = require('./t_konto_lib.js'); const { chromium, sleep, ev, reset, put, dbGet, until, ok } = L; const OUT = (process.env.OUT || '/tmp') + '/' + (process.argv[2] || 'b') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
L.DEV.se = { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: L.DEV.iphone.userAgent };
(async () => {
  await reset(); const b = await chromium.launch(); const now = Date.now();
  for (let i = 0; i < 5; i++) await put('scores/bot' + i, { n: ['Max😀', 'Lena', 'Ben🔥', 'Mia', 'Tim'][i], s: 2400 - i * 300, t: now, ...(i < 3 ? { ns: ['nameStyle_neon', 'nameStyle_gold', 'nameStyle_mythos'][i], fr: ['frame_neon', 'frame_gold', 'frame_mythos'][i], ti: ['title_neon', 'title_gold', 'title_mythos'][i] } : {}) });
  await Promise.all((process.argv[3] || 'iphone,klein,se,pc,pcKlein').split(',').map(async dev => {
    const p = await L.open(b, { dev, name: 'B' + dev.slice(-3) + dev.length, wait: 2200 }); const uid = await ev(p, 'Rank.uid'); await until(p, 'Wallet.live && !Wallet.busy', 9000);
    const w = await dbGet('wallets/' + uid); w.g = 9400; w.c = 1234567; w.crates.k = 6; w.stats = { games: 12, merges: 1500, score_best: 5200, score_total: 22000 }; w.cosmetics = { owned: { fruitSkin_neon: true, ui_neon: true, glass_gold: true, background_sakura: true }, equipped: {} };
    await put('wallets/' + uid, w); await ev(p, 'Wallet.sync()'); await sleep(1500);
    const shot = async n => { await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); }); await p.screenshot({ path: OUT + dev + '_' + n + '.png', scale: 'css' }); };
    const has = id => p.evaluate(i => document.getElementById(i).classList.contains('show'), id);
    await shot('01_menu_gross');
    const g = await p.evaluate(() => { const a = document.querySelector('#scrStart .wallet').lastElementChild.getBoundingClientRect(), z = document.querySelector('#scrStart .mTopR').getBoundingClientRect(); return [Math.round(a.right), Math.round(z.left), document.querySelector('#scrStart .wallet').dataset.fit]; });
    ok(g[0] < g[1], dev + ': Guthaben (1.234.567 / 9.400) überdeckt „Kisten“ nicht', g);
    // Erfolgs-Hinweis verschwindet beim Rundenstart und kommt wieder
    await ev(p, 'Ach.queue = [{ id: "x", tier: 3, name: "Mittlerer Test" }]; Ach.showing = false; Ach.flushPopups(); startClassic(); 1'); await sleep(500);
    ok(!(await has('achPop')) && await ev(p, 'Ach.queue.length') >= 1, dev + ': Erfolgs-Hinweis verdeckt den Rundenstart nicht, bleibt vorgemerkt');
    // Esc
    await p.keyboard.press('Escape'); await sleep(200); const s1 = await ev(p, 'state'); await p.keyboard.press('Escape'); await sleep(200); const s2 = await ev(p, 'state');
    ok(s1 === 'paused' && s2 === 'playing', dev + ': Esc pausiert und setzt fort', [s1, s2]);
    // Extra-Leben, Rekord
    await L.drops(p, 6, 250); await ev(p, 'score = 12840; basePts = 9000; maxTier = 7; tierMade[7] = 2; beginEnding(); 1'); await until(p, 'state === "revive" || state === "over"', 6000); await sleep(900); await shot('02_leben');
    if (await ev(p, 'state') === 'revive') await p.evaluate(() => document.getElementById('btnGiveUp').click()); await sleep(3600); await shot('03_rekord');
    await p.evaluate(() => document.getElementById('btnHome2').click()); await sleep(900); await ev(p, 'Ach.interrupt(); Ach.queue = []; 1');
    // Challenge-Runde und Ergebnis
    await ev(p, 'hideScreen(scrStart); startDaily(); 1'); await sleep(900); await L.drops(p, 8, 300); await shot('04_challenge'); await ev(p, 'endDaily("Zeit um!"); 1'); await sleep(4300); await shot('05_challenge_ende'); await ev(p, 'goToMenu(true); 1'); await sleep(700);
    // Esc in Fenstern
    for (const [bt, sc] of [['btnShop', 'scrShop'], ['btnAch', 'scrAch'], ['btnCrates', 'scrCrates'], ['btnDaily', 'scrDaily'], ['top3', 'scrRank']]) { await p.evaluate(x => document.getElementById(x).click(), bt); await sleep(450); const o = await has(sc); if (sc === 'scrAch') await shot('06_erfolge'); if (sc === 'scrRank') { await sleep(500); await shot('07_rang'); } await p.keyboard.press('Escape'); await sleep(350); ok(o && !(await has(sc)), dev + ': Esc schließt ' + sc); }
    // Name, Verbinden, Rückfrage, Update, Sperre
    await ev(p, 'openRank(); 1'); await sleep(300); await p.evaluate(() => document.getElementById('btnRename').click()); await sleep(900); await shot('08_name'); await p.evaluate(() => document.getElementById('btnNameCancel').click()); await sleep(300); await p.evaluate(() => document.getElementById('btnRankBack').click());
    await ev(p, 'LinkUi.open(); 1').catch(e => console.log('link ' + e.message.split('\n')[0])); await sleep(900); await shot('09_verbinden'); await p.keyboard.press('Escape'); await sleep(400);
    await ev(p, 'showScreen(scrUpdate); 1'); await sleep(700); await shot('10_update'); await ev(p, 'hideScreen(scrUpdate); showScreen(document.getElementById("scrLock")); 1'); await sleep(700); await shot('11_sperre'); await ev(p, 'hideScreen(document.getElementById("scrLock")); showScreen(document.getElementById("scrAsk")); 1'); await sleep(700); await shot('12_frage'); await ev(p, 'hideScreen(document.getElementById("scrAsk")); 1');
    // Kiste
    await p.evaluate(() => document.getElementById('btnCrates').click()); await sleep(900); await p.evaluate(() => document.getElementById('btnCrOpen').click()); await sleep(2000); await shot('13_kiste');
    const vp = p.viewportSize(); for (let i = 0; i < 26 && !(await ev(p, 'CrateFx.cur && CrateFx.cur.phase === "reward"')); i++) { await p.mouse.click(vp.width / 2, vp.height / 2); await sleep(330); } await sleep(1500); await shot('14_fund');
    if (p.errs.length) console.log('FEHLER ' + dev, p.errs.slice(0, 4)); await p.ctx.close();
  }));
  await b.close(); console.log('FAILS: ' + L.fails());
})();
