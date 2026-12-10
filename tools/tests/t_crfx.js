// Neue Kisten-Inszenierung: Phasen, Dauer je Stufe, Effekte, Ton-Ebenen, Screenshots (Smartphone + PC)
const { chromium, devices } = require('playwright'); const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MOCK = 'http://localhost:8791', S = '/tmp/claude-0/s/958345911655/scratchpad/';
const put = (path, v) => fetch(MOCK + '/__put', { method: 'POST', body: JSON.stringify({ path, v }) });
const dbGet = async p => { const j = await (await fetch(MOCK + '/__db')).json(); return p.split('/').reduce((o, k) => o && o[k], j.db); };
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'FAIL ') + m + (x !== undefined ? ' -> ' + JSON.stringify(x) : '')); if (!c) fails++; };
const SHOT = process.env.SHOT !== '0';
(async () => {
  fs.copyFileSync('/home/user/merge/database.rules.json', S + 'rules_live.json'); await fetch(MOCK + '/__wallet?on=1');
  await fetch(MOCK + '/__reset'); await put('catalog', JSON.parse(fs.readFileSync('/home/user/merge/catalog.json', 'utf8')));
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const dev of (process.env.DEVS || 'iPhone 13,pc').split(',')) {
    const tag = dev === 'pc' ? 'pc' : 'i13';
    const c = await b.newContext(dev === 'pc' ? { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 } : Object.assign({}, devices[dev], { deviceScaleFactor: 1 })); await c.route(/firebase|identitytoolkit|securetoken/, r => r.abort());
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
    await p.addInitScript(() => { localStorage.setItem('fruchtfusion.name', 'Fx'); localStorage.setItem('fruchtfusion.seenChallenge', '1'); });
    await p.goto('http://localhost:8766/index.html?dev=1'); await sleep(1800);
    await p.evaluate(() => window.__t.Wallet.sync()); await sleep(600);
    const uid = await p.evaluate(() => window.__t.Rank.uid);
    const w = await dbGet('wallets/' + uid); w.crates.k = 12; w.crates.h = Date.now() - 4 * 3600e3; await put('wallets/' + uid, w); await p.evaluate(() => window.__t.Wallet.sync()); await sleep(800);
    const cx = dev === 'pc' ? 640 : 195, cy = dev === 'pc' ? 376 : 390;
    await p.mouse.click(cx, cy); await sleep(200);
    await p.evaluate(() => { document.getElementById('toast').style.display = 'none'; document.getElementById('btnCrates').click(); }); await sleep(2500);
    const au = await p.evaluate(() => ({ n: Object.keys(window.__t.CrateAudio.buf).length, want: Object.keys(window.__t.CRATE_SPRITE.sounds).length, tip: window.__t.CrateAudio.buf.kiste_tipp ? window.__t.CrateAudio.buf.kiste_tipp.duration : 0, lead: (() => { const b = window.__t.CrateAudio.buf.kiste_tipp; if (!b) return -1; const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > 0.02) return i / b.sampleRate; return -1; })(), ctx: window.__t.Sound.ctx && window.__t.Sound.ctx.state }));
    ok(au.n === au.want && au.n >= 34, tag + ': Sammeldatei geladen und zerlegt (' + au.n + ' Klänge)', au);
    ok(au.lead >= 0 && au.lead < 0.02, tag + ': Tipp-Sound beginnt ohne Vorlauf (' + Math.round(au.lead * 1000) + ' ms)');
    const ph = () => p.evaluate(() => { const F = window.__t.CrateFx, c = F.cur; return c ? { ph: c.phase, tap: c.tap, shown: c.shown, n: c.res.u.length, u: c.res.u, rings: F.rings.length, bolts: F.bolts.length, dark: +F.dark.toFixed(2), zoom: +F.zoom.toFixed(3), parts: F.pool.filter(x => x.on).length, kinds: [...new Set(F.pool.filter(x => x.on).map(x => x.k))], live: window.__t.CrateMix.live.length, loop: !!window.__t.CrateMix.loop, mus: window.__t.Music.crate } : null; });
    const waitPh = async (want, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await ph(); if (v && want.includes(v.ph)) return Date.now() - t0; await sleep(15); } return -1; };
    for (const [tier, kind, path] of [['common', 'coins', 'steps'], ['epic', 'gems', 'jump'], ['mythic', 'cosmetic', 'steps']]) {
      await p.evaluate(([t, k, pa]) => { Object.assign(window.__t.CrateDev, { tier: t, kind: k, path: pa }); document.getElementById('btnCrOpen').click(); }, [tier, kind, path]);
      ok((await waitPh(['idle'], 4000)) >= 0, tag + ' ' + tier + ': Kiste gelandet, wartet auf Tipp');
      let v = await ph(); ok(v.mus < 1, tag + ' ' + tier + ': Menü-Musik tritt zurück', v.mus);
      if (SHOT) await p.screenshot({ path: S + 'crfx/shots/' + tag + '_' + tier + '_1idle.png' });
      const seen = new Set(); let upShot = false, t0 = Date.now();
      // tippen, bis das Aufladen beginnt (während einer Aufwertung wird nicht getippt gezählt)
      for (let i = 0; i < 60; i++) {
        v = await ph(); seen.add(v.ph);
        if (v.ph === 'charge') break;
        if (v.ph === 'up') { if (!upShot && SHOT) { await sleep(250); await p.screenshot({ path: S + 'crfx/shots/' + tag + '_' + tier + '_2up.png' }); upShot = true; } await sleep(60); continue; }
        if (v.ph === 'idle') { await p.mouse.click(cx, cy); await sleep(140); }
      }
      v = await ph(); ok(v.ph === 'charge' && v.tap === v.n, tag + ' ' + tier + ': nach ' + v.n + ' Tipps beginnt das Aufladen', { ph: v.ph, tap: v.tap, u: v.u });
      if (tier !== 'common') ok(seen.has('up'), tag + ' ' + tier + ': Aufwertung läuft als eigene Phase');
      const tc = Date.now();
      await sleep(tier === 'mythic' ? 2300 : tier === 'epic' ? 1500 : 900); v = await ph();
      ok(v.ph === 'charge' && v.dark > 0.45 && v.zoom > 1.02 && v.kinds.includes('in'), tag + ' ' + tier + ': Aufladen – dunkel, Zoom, Licht wird angesaugt', { ph: v.ph, dark: v.dark, zoom: v.zoom, kinds: v.kinds, rings: v.rings, bolts: v.bolts });
      if (SHOT) await p.screenshot({ path: S + 'crfx/shots/' + tag + '_' + tier + '_3charge.png' });
      const th = await waitPh(['hold'], 3000); if (SHOT && th >= 0) await p.screenshot({ path: S + 'crfx/shots/' + tag + '_' + tier + '_4hold.png' });
      ok(th >= 0, tag + ' ' + tier + ': Atempause vor dem Aufbruch');
      v = await ph(); ok(v.live === 0, tag + ' ' + tier + ': in der Atempause ist der Ton weg', v.live);
      const tb = await waitPh(['burst'], 2000); const dur = Date.now() - tc;
      const exp = { common: 1.5 + 0.16, epic: 2.2 + 0.26, mythic: 3.3 + 0.48 }[tier] * 1000;
      ok(tb >= 0 && Math.abs(dur - exp) < 450, tag + ' ' + tier + ': Aufladen + Atempause dauern ' + dur + ' ms (Soll ' + Math.round(exp) + ')');
      await sleep(120); v = await ph(); if (SHOT) await p.screenshot({ path: S + 'crfx/shots/' + tag + '_' + tier + '_5burst.png' });
      ok(v.kinds.includes('shard') && v.rings >= 1, tag + ' ' + tier + ': Aufbruch mit Scherben und Druckwellen', { kinds: v.kinds, rings: v.rings });
      ok((await waitPh(['reward'], 3000)) >= 0, tag + ' ' + tier + ': Belohnung erscheint');
      await sleep(900); if (SHOT) await p.screenshot({ path: S + 'crfx/shots/' + tag + '_' + tier + '_6reward.png' });
      await sleep(600); await p.evaluate(() => window.__t.CrateFx.close()); await sleep(500);
      v = await p.evaluate(() => ({ mus: window.__t.Music.crate, loop: !!window.__t.CrateMix.loop, live: window.__t.CrateMix.live.length }));
      ok(v.mus === 1 && !v.loop && !v.live, tag + ' ' + tier + ': nach dem Schließen Musik zurück, keine Ton-Ebene läuft weiter', v);
    }
    // Tippen während des Aufladens überspringt nichts, beschleunigt nur
    await p.evaluate(() => { Object.assign(window.__t.CrateDev, { tier: 'legendary', kind: 'coins', path: 'jump' }); document.getElementById('btnCrOpen').click(); });
    await waitPh(['idle'], 4000);
    for (let i = 0; i < 60; i++) { const v = await ph(); if (v.ph === 'charge') break; if (v.ph === 'idle') await p.mouse.click(cx, cy); await sleep(120); }
    const t1 = Date.now(); for (let i = 0; i < 4; i++) { await p.mouse.click(cx, cy); await sleep(90); }
    let v = await ph(); ok(v.ph === 'charge', tag + ': vier schnelle Tipps beim Aufladen überspringen es nicht', v.ph);
    await waitPh(['burst'], 4000); const dq = Date.now() - t1;
    ok(dq > 900 && dq < 2700 + 340 - 600, tag + ': Aufladen durch Tippen verkürzt (' + dq + ' ms statt 3040)');
    await waitPh(['reward'], 3000); await sleep(300); await p.evaluate(() => window.__t.CrateFx.close()); await sleep(400);
    // Schnell + Alle öffnen laufen durch
    await p.evaluate(() => { Object.assign(window.__t.CrateDev, { tier: 'rare', kind: 'coins', path: 'steps' }); document.getElementById('btnCrOpen').click(); });
    await waitPh(['idle'], 4000); const tq = Date.now(); await p.evaluate(() => document.getElementById('crSkip').click());
    const rq = await waitPh(['reward'], 6000); ok(rq >= 0 && Date.now() - tq < 4500, tag + ': „Schnell“ läuft automatisch bis zur Belohnung (' + (Date.now() - tq) + ' ms)');
    await sleep(300); await p.evaluate(() => window.__t.CrateFx.close()); await sleep(400);
    await p.evaluate(() => { Object.assign(window.__t.CrateDev, { tier: '', kind: '', path: 'jump' }); });
    const left = await p.evaluate(() => window.__t.Crates.count());
    await p.evaluate(() => document.getElementById('btnCrAll').click());
    let done = false; for (let i = 0; i < 600 && !done; i++) { await sleep(150); done = await p.evaluate(() => document.getElementById('crSum').classList.contains('grid')); }
    ok(done, tag + ': „Alle öffnen“ (' + left + ' Kisten) endet in der Zusammenfassung');
    if (SHOT) await p.screenshot({ path: S + 'crfx/shots/' + tag + '_all.png' });
    await p.evaluate(() => window.__t.CrateFx.close()); await sleep(300);
    ok(!errs.length, tag + ': keine Seitenfehler', errs.slice(0, 5));
    await c.close();
  }
  await b.close(); console.log('FAILS: ' + fails);
})();
