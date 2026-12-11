// Gemeinsame Hilfen für die Konto-Tests (Sperre, Spielstand, Einstellungen): Test-Server, Geräte, zweites Gerät mit demselben Konto
const { chromium, devices } = require('playwright'); const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MOCK = process.env.MOCK || 'http://localhost:8791', URL = process.env.PAGE || 'http://localhost:8766/index.html';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const DEV = {
  iphone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA },
  klein: { viewport: { width: 320, height: 460 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA },
  pc: { viewport: { width: 1440, height: 900 } }, pcKlein: { viewport: { width: 1000, height: 600 } }
};
let fails = 0;
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'FAIL ') + m + (x !== undefined ? ' -> ' + JSON.stringify(x).slice(0, 400) : '')); if (!c) fails++; return c; };
const put = (path, v, mock) => fetch((mock || MOCK) + '/__put', { method: 'POST', body: JSON.stringify({ path, v }) });
const dbAll = async mock => (await fetch((mock || MOCK) + '/__db')).json();
const dbGet = async (p, mock) => { const j = await dbAll(mock); return p.split('/').reduce((o, k) => (o === undefined || o === null ? undefined : o[k]), j.db); };
const reset = async mock => { await fetch((mock || MOCK) + '/__reset'); await put('catalog', JSON.parse(fs.readFileSync('/home/user/merge/catalog.json', 'utf8')), mock); };
// Schreibvorgänge im Protokoll des Test-Servers (ohne abgelehnte, ohne Anmeldung)
const isWrite = l => /^(PUT|PATCH|DELETE) /.test(l);
const logFrom = async (n, mock) => (await dbAll(mock)).log.slice(n);
const logLen = async mock => (await dbAll(mock)).log.length;
const ev = (p, code) => p.evaluate(c => window.__t.ev(c), code);
// Gerät öffnen. opt: { dev, name, uid (Konto übernehmen = zweites Gerät), ctx (vorhandener Kontext = zweiter Tab), old (Server mit älteren Regeln auf 8792), wait }
async function open(b, opt) {
  opt = opt || {};
  const ctx = opt.ctx || await b.newContext(Object.assign({}, DEV[opt.dev || 'iphone'], opt.ctxOpt || {}));
  if (!opt.ctx) {
    await ctx.route(/firebase|identitytoolkit|securetoken/, r => r.abort());
    const alt = opt.port || (opt.old ? 8792 : 0);   // port: anderer Test-Server (z. B. 8793 mit den Regeln von -92)
    if (alt) await ctx.route('http://localhost:8791/**', r => r.continue({ url: r.request().url().replace(':8791', ':' + alt) }));
    await ctx.addInitScript(o => {
      if (localStorage.getItem('t.init')) return; localStorage.setItem('t.init', '1');
      if (o.name) localStorage.setItem('fruchtfusion.name', o.name);
      localStorage.setItem('fruchtfusion.dailyHint', '99999');
      if (o.uid) localStorage.setItem('fruchtfusion.auth', JSON.stringify({ uid: o.uid, refresh: 'ref-' + o.uid }));
    }, { name: opt.name === undefined ? 'Nico' : opt.name, uid: opt.uid || '' });
  }
  const p = await ctx.newPage(); p.errs = [];
  p.on('pageerror', e => { p.errs.push(e.message); console.log('FAIL Seitenfehler: ' + e.message); fails++; });
  await p.goto(URL); await sleep(opt.wait === undefined ? 1800 : opt.wait);
  p.ctx = ctx;
  return p;
}
const st = p => ev(p, '({ k: Konto.state, lock: scrLock.classList.contains("show"), block: syncWait.classList.contains("show"), state, live: Save.live, has: !!Save.cur, sid: Konto.sid, dev: Konto.dev, uid: Rank.uid, coins, gems, hold: Music.hold, here: !document.getElementById("btnLockHere").classList.contains("gone") })');
// warten, bis eine Bedingung (Code im Spiel) wahr ist; liefert die Wartezeit in ms oder -1
async function until(p, code, ms, step) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(p, code)) return Date.now() - t0; await sleep(step || 200); } return -1; }
// ein paar Früchte werfen (echte Würfe über tryDrop)
async function drops(p, n, gap) { for (let i = 0; i < n; i++) { await ev(p, 'aimX = ' + (50 + (i % 7) * 50) + '; held.x = aimX; held.appear = 1; cooldown = 0; heldVisible = true; tryDrop();'); await sleep(gap || 450); } }
module.exports = { chromium, devices, sleep, MOCK, URL, DEV, ok, put, dbAll, dbGet, reset, isWrite, logFrom, logLen, ev, open, st, until, drops, fails: () => fails };
