// Namen mit Emojis (-94): Prüfung in der App, Reservierung und Bestenliste gegen die echten Regeln
const L = require('./t_konto_lib.js');
const { chromium, sleep, ok, reset, ev, open, until, dbGet } = L;
(async () => {
  const b = await chromium.launch();
  const p0 = await (async () => { await reset(); return open(b, { name: 'Gina' }); })();
  const r = await ev(p0, `JSON.stringify(['Max😀','😀😀😀😀😀😀😀😀','😀😀😀😀😀😀😀😀😀','👨‍👩‍👧‍👦','👍🏽','🇩🇪 Nico','Tim❤️','a<b','Ab😀cdefg','Abcdefghi'].map(n => [n, nameError(n), nameLen(n), cleanName(n).length]))`).then(JSON.parse);
  const e = Object.fromEntries(r.map(x => [x[0], x[1]]));
  ok(!e['Max😀'] && !e['😀😀😀😀😀😀😀'], 'bis 8 Symbole erlaubt (auch 8 Emojis)', r.slice(0, 2));
  ok(!!e['😀😀😀😀😀😀😀😀😀'] && !!e['Abcdefghi'] && !!e['a<b'], 'zu lang / ungültige Zeichen abgelehnt', [e['😀😀😀😀😀😀😀😀'], e['Abcdefghi'], e['a<b']]);
  ok(!e['👍🏽'] && !e['🇩🇪 Nico'] && !e['Tim❤️'], 'Hautton, Flagge, Herz mit Variante zählen als ein Symbol', r.slice(4, 7));
  ok(!e['👨‍👩‍👧‍👦'], 'Familien-Emoji (11 Einheiten, 1 Symbol) erlaubt, passt in die Regel-Grenze', r[3]);
  await p0.ctx.close();
  for (const nm of ['Max😀', '😀😀😀😀😀😀😀😀', '🇩🇪 Nico', 'Abcdefgh']) {
    await reset();
    const p = await open(b, { name: nm });
    await until(p, 'Wallet.live && !Wallet.busy', 10000);
    const uid = await ev(p, 'Rank.uid');
    await ev(p, 'best = 777; Store.set(KEY_BEST, best); Store.set(KEY_BEST_T, Date.now()); Rank.sync();');
    ok((await until(p, 'Rank.claimOk() && !Rank.sending', 8000)) >= 0, nm + ': Name reserviert'); await sleep(1200); await ev(p, 'Rank.sync()'); await sleep(1200);
    const sc = await dbGet('scores/' + uid);
    ok(sc && sc.n === nm && sc.s === 777, nm + ': Bestenlisten-Eintrag mit Emoji-Name', sc);
    const key = nm.toLowerCase();
    ok((await dbGet('names/' + encodeURIComponent(key))) === uid || (await dbGet('names/' + key)) === uid, nm + ': Namensschlüssel reserviert');
    await ev(p, 'openRank()'); await sleep(800);
    const row = await p.evaluate(n => document.getElementById('scrRank').textContent.includes(n), nm);
    ok(row, nm + ': in der Bestenliste sichtbar');
    if (nm === 'Max😀') await p.screenshot({ path: '/tmp/claude-0/s/958345911655/scratchpad/combo/emoji_rank.png' });
    ok(!p.errs.length, nm + ': keine Seitenfehler', p.errs);
    await p.ctx.close();
  }
  // Eingabefeld: Tippen im Namensdialog (Zähler, Knopf, Grenze)
  await reset(); const q = await open(b, { name: 'Zed' }); await sleep(1500);
  await ev(q, 'openNameEdit ? openNameEdit() : askNewName()').catch(() => {});
  await q.evaluate(() => { const i = document.getElementById('nameInput'); i.value = '😀😀😀😀😀😀😀😀'; i.dispatchEvent(new Event('input')); });
  const a1 = await q.evaluate(() => [document.getElementById('nameInput').maxLength, document.getElementById('nameCnt').textContent, document.getElementById('nameHint').textContent, document.getElementById('btnNameOk').disabled]);
  await q.evaluate(() => { const i = document.getElementById('nameInput'); i.value = '😀😀😀😀😀😀😀😀😀'; i.dispatchEvent(new Event('input')); });
  const a2 = await q.evaluate(() => [document.getElementById('nameCnt').textContent, document.getElementById('nameHint').textContent, document.getElementById('btnNameOk').disabled]);
  ok(a1[0] === 16 && a1[1] === '8/8' && a1[2] === '' && a1[3] === false, 'Eingabe: 8 Emojis passen, Zähler 8/8, Knopf aktiv', a1);
  ok(a2[2] === true && /8 Zeichen/.test(a2[1]), 'Eingabe: 9 Emojis -> Hinweis, Knopf gesperrt', a2);
  await q.ctx.close();
  // zweiter Spieler mit gleichem Namen in anderer Schreibweise -> vergeben
  await b.close(); console.log('FAILS: ' + L.fails()); process.exit(L.fails() ? 1 : 0);
})();
