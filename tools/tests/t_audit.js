const L = require('./t_konto_lib.js'); const { chromium, sleep, ev, reset, put, dbGet, until } = L;
const OUT = (process.env.OUT || '/tmp') + '/' + (process.argv[2] || 'vor') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const DEVS = (process.argv[3] || 'iphone,klein,pc,pcKlein').split(',');
L.DEV.se = { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: L.DEV.iphone.userAgent };
// Prüft sichtbare Elemente des obersten Bildschirms: Text abgeschnitten, außerhalb, kleine Schrift, kleine Tippziele
const CHECK = () => { const out = []; const pc = document.documentElement.classList.contains('pc');
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width < 2 || r.height < 2 || s.visibility === 'hidden' || +s.opacity < .05) return null; const cx = r.left + r.width / 2, cy = r.top + r.height / 2; if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) return null; const t = document.elementFromPoint(cx, cy); return t && (e.contains(t) || t.contains(e)) ? r : null; };
  const id = e => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '')) + ' "' + (e.textContent || '').trim().slice(0, 28) + '"';
  document.querySelectorAll('body *').forEach(e => { if (/^(SCRIPT|STYLE|CANVAS|svg|path|g|circle)$/i.test(e.tagName) || e.closest('svg')) return; const r = vis(e); if (!r) return; const s = getComputedStyle(e);
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (own) { let z = 1; for (let q = e; q && q !== document.documentElement; q = q.parentElement) z *= +getComputedStyle(q).zoom || 1; const fs = parseFloat(s.fontSize) * z; if (fs < 10.9) out.push('klein ' + fs.toFixed(1) + 'px ' + id(e));
      if (e.scrollWidth > e.clientWidth + 2 && s.overflowX !== 'visible' && s.display !== 'inline') out.push('abgeschnitten ' + id(e));
      if (r.left < -1 || r.right > innerWidth + 1) out.push('außerhalb ' + id(e)); }
    if (!pc && (e.tagName === 'BUTTON' || e.getAttribute('role') === 'button') && (r.height < 36 || r.width < 36)) out.push('Tippziel ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + id(e));
    if (e.tagName === 'BUTTON' && !e.getAttribute('aria-label') && !e.textContent.trim()) out.push('ohne Namen ' + id(e)); });
  return [...new Set(out)]; };
(async () => {
  await reset(); const now = Date.now();
  const names = ['Max😀', 'Lena', 'Ben', 'Mia🍒', 'Abcdefgh', 'Tim', 'WWWWWWWW', 'Jo', 'Finn', 'Emma', 'Paul', 'Ida'];
  for (let i = 0; i < names.length; i++) { await put('scores/bot' + i, { n: names[i], s: 24000 - i * 1700, t: now - i * 864e5, ...(i === 0 ? { ns: 'nameStyle_neon', fr: 'frame_neon', ti: 'title_neon' } : i === 1 ? { ns: 'nameStyle_sakura', fr: 'frame_gold', ti: 'title_gold' } : i === 2 ? { ns: 'nameStyle_vulkan', fr: 'frame_vulkan', ti: 'title_vulkan' } : {}) }); }
  const b = await chromium.launch();
  await Promise.all(DEVS.map(async dev => {
    const p = await L.open(b, { dev, name: 'Nic' + dev[dev.length - 1] + dev.length, wait: 2200 }); const uid = await ev(p, 'Rank.uid');
    const d = await ev(p, 'dayOf(Date.now())'), tk = await ev(p, 'MODES.length');
    for (const dd of [0, 1]) for (let i = 0; i < 8; i++) await put('daily/' + (d - dd) + '/bot' + i, { n: names[i], s: 9000 - i * 700, t: now - dd * 864e5 });
    await until(p, 'Wallet.live && !Wallet.busy', 9000);
    const w = await dbGet('wallets/' + uid); w.g = 900; w.c = 12500; w.crates.k = 7; w.i = { shake: 3, swap: 2, hammer: 15 }; w.stats = Object.assign({}, w.stats, { games: 12, merges: 1500, score_best: 5200, score_total: 22000 });
    w.cosmetics = { owned: { glass_eis: true, fruitSkin_neon: true, background_neon: true }, equipped: {} }; await put('wallets/' + uid, w); await ev(p, 'Wallet.sync()'); await sleep(900);
    await ev(p, 'best = 8421; Store.set(KEY_BEST, best); Store.set(KEY_BEST_T, Date.now()); Rank.sync(); 1'); await sleep(1200); await ev(p, 'updateMenu && updateMenu(); 1').catch(() => {});
    const shot = async n => { await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); const a = document.getElementById('achPop'); if (a) a.classList.remove('show'); }); await p.screenshot({ path: OUT + dev + '_' + n + '.png', scale: 'css' }); const r = await p.evaluate(CHECK); if (r.length) console.log('== ' + dev + ' ' + n + '\n   ' + r.join('\n   ')); };
    const clk = async (s, ms) => { await p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('fehlt ' + s); e.click(); }, s).catch(e => console.log('!! ' + dev + ' ' + e.message.split('\n')[0])); await sleep(ms || 900); };
    await sleep(600); await shot('01_menu');
    await clk('#btnShop'); await clk('#scrShop .tab[data-shop=power]'); await shot('02_shop_power'); await clk('#scrShop .tab[data-shop=gems]'); await shot('03_shop_gems'); await clk('#scrShop .tab[data-shop=cosm]', 1800); await shot('04_cos_packs');
    await clk('#cosmList [data-nav=mine]', 1200); await shot('05_cos_mine'); await clk('#cosmList [data-nav="g:world"]', 1800); await shot('06_cos_world'); await clk('#cosmList [data-nav="g:profile"]', 1500); await shot('07_cos_profil'); await clk('#cosmList [data-nav="g:sound"]', 1200); await shot('08_cos_sound');
    await clk('#cosmList [data-nav="g:world"]', 1200); await clk('#cosmList .cosCard[data-id]:not(.def)', 1800); await shot('09_vorschau'); await ev(p, 'CosPreview.close()'); await sleep(500); await clk('#btnShopBack');
    await clk('#btnAch'); await shot('10_erfolge'); await clk('#btnAchBack');
    await clk('#btnCrates', 1200); await shot('11_kisten'); await clk('#btnCrInfo'); await shot('12_kisten_info'); await clk('#btnCrInfoClose'); await clk('#btnCrBack');
    await clk('#top3', 1200); await shot('13_rangliste'); await clk('#btnRankBack');
    await clk('#btnDaily', 1200); await shot('14_daily'); await clk('#scrDaily .tab[data-tab=yday]'); await shot('15_daily_gestern'); await clk('#scrDaily .tab[data-tab=wins]'); await shot('16_daily_siege'); await clk('#btnDailyBack');
    await clk('#btnSound3', 700); await shot('17_einstellungen'); await clk('#btnSndClose');
    await ev(p, 'showScreen(document.getElementById("scrLink")); 1'); await sleep(600); await ev(p, 'hideScreen(document.getElementById("scrLink")); 1'); await sleep(400);
    await ev(p, 'startClassic(); 1'); await sleep(900); await shot('18_spielstart'); await L.drops(p, 16, 380); await sleep(1500); await shot('19_spiel');
    await ev(p, 'pauseGame()').catch(() => clk('#btnPause')); await sleep(800); await shot('20_pause'); await ev(p, 'goToMenu(true)').catch(() => {}); await sleep(900); await shot('21_menu_fortsetzen');
    await clk('#btnPlay', 900); await shot('22_nach_play'); await ev(p, 'if(document.getElementById("scrAsk").classList.contains("show")) hideScreen(document.getElementById("scrAsk")); startClassic(); 1'); await sleep(900); await L.drops(p, 10, 350);
    await ev(p, 'beginEnding()'); await sleep(2500); await shot('23_leben_oder_ende'); if (await ev(p, 'state') === 'revive') { await clk('#btnGiveUp', 3200); } await shot('24_ergebnis');
    if (p.errs.length) console.log('FEHLER ' + dev, p.errs.slice(0, 5)); await p.ctx.close();
  }));
  await b.close();
})();
