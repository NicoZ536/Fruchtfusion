// Packs enthalten alle Teile ihres Themas; „Pack testen“ zeigt die echten Vorschauen aller Teile zusammen (Spielwelt mit Glas, Hintergrund und Skin des Packs,
// Trail, Effekt, UI-Design, Profil). Handy 390 × 844, 320 × 460, PC 1440 × 900, 1000 × 600.
const L = require('./t_konto_lib.js');
const { chromium, sleep, ok, reset, ev, open, until } = L;
const S = '/tmp/claude-0/s/958345911655/scratchpad/cosprev/';
(async () => {
  await reset();
  const b = await chromium.launch();
  for (const dev of ['iphone', 'klein', 'pc', 'pcKlein']) {
    const p = await open(b, { name: 'Hugo', dev });
    await until(p, 'Wallet.live && !Wallet.busy', 10000);
    if (dev === 'iphone') {
      const packs = await ev(p, `JSON.stringify(COSMETIC_PACKS.filter(x => !x.dev).map(P => { const th = COSMETICS_CATALOG.filter(i => i.theme === P.theme), inP = packItems(P);
        return { id: P.id, theme: th.length, pack: inP.length, vis: Cosmetics.packInfo(P).items.map(i => i.slot).sort().join(','), all: th.every(i => i.packId === P.id) }; }))`).then(JSON.parse);
      ok(packs.length === 7 && packs.every(x => x.all && x.pack === x.theme), 'jedes Pack enthält alle Teile seines Themas', packs.map(x => x.id + ':' + x.pack));
      ok(packs.every(x => /background/.test(x.vis) && /fruitSkin/.test(x.vis) && /glass/.test(x.vis) && /fusionFx/.test(x.vis) && /trail/.test(x.vis) && /nameStyle/.test(x.vis) && /frame/.test(x.vis) && /title/.test(x.vis)), 'sichtbar je Pack: Skin, Glas, Hintergrund, Effekt, Trail, Namensstil, Rahmen, Titel', packs[0].vis);
      ok(await ev(p, 'COSMETICS_CATALOG.filter(i => i.theme === "eis" || i.theme === "gold" || i.theme === "mythos").every(i => !i.packId)'), 'Themen ohne Pack bleiben Einzelteile');
      const pi = await ev(p, 'JSON.stringify((i => ({ n: i.buyable.length, sum: i.sum, price: i.price }))(Cosmetics.packInfo(PACK_BY_ID.pack_zucker)))').then(JSON.parse);
      ok(pi.n === 9 && pi.price === Math.ceil(pi.sum * 0.8 - 1e-6), 'Zuckerwatte-Pack: 9 Teile, Preis 80 % der Einzelpreise', pi);
    }
    await ev(p, 'openShop(); setShopTab("cosm");'); await sleep(500);
    for (const id of ['pack_neon', 'pack_tiefsee']) {
      await ev(p, `CosPreview.openPack(PACK_BY_ID.${id})`); await sleep(2800);
      const m = await p.evaluate(() => { const st = document.getElementById('cosStage'), q = s => st.querySelector(s), pn = document.getElementById('cosPanel').getBoundingClientRect();
        const cv = q('.bgStage canvas.bgOver'); let ink = 0; if (cv && cv.width) { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < d.length; i += 4 * 97) if (d[i] > 40) ink++; }
        const btns = [...document.querySelectorAll('#cosActions .cb')].map(e => { const r = e.getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.top >= 0 && r.width > 40; });
        return { bg: !!q('.bgStage'), duo: st.querySelectorAll('.cosDuo .cosDuoCell').length, tr: !!q('.cosDuo .trStage canvas'), fx: !!q('.cosDuo .fxStage canvas'), ui: !!q('.uiStage'), uiCls: q('.uiStage') ? q('.uiStage').className : '', prof: !!q('.cosProfDemo'), old: !!q('.cosScene') || !!q('.cosUiDemo'),
          ink, stageH: st.clientHeight, panelIn: pn.bottom <= innerHeight + 1 && pn.top >= -1, btns, over: [...st.children].filter(e => e.getBoundingClientRect().width > st.clientWidth + 1).length }; });
      const pv = await ev(p, '!!pvSprites && pvSprites.length === 10');
      ok(m.bg && m.duo === 2 && m.tr && m.fx && m.prof && !m.old && m.ink > 50, dev + ' ' + id + ': Spielwelt, Trail, Effekt und Profil aus den echten Modulen', m);
      ok(id === 'pack_neon' ? m.ui && /uiT-neon/.test(m.uiCls) : !m.ui, dev + ' ' + id + (id === 'pack_neon' ? ': UI-Beispiel im Neon-Design' : ': kein UI-Teil, kein UI-Beispiel'), m.uiCls);
      ok(pv, dev + ' ' + id + ': Früchte im Skin des Packs');
      ok(m.panelIn && m.btns.every(Boolean) && m.over === 0 && m.stageH >= (dev === 'klein' ? 55 : 180), dev + ' ' + id + ': Fenster im Bild, Knöpfe erreichbar, Vorschau ' + m.stageH + ' px hoch', m);
      if (id === 'pack_neon') await p.screenshot({ path: S + 'tp_' + dev + '.png' });
      // einzelnes Teil aus dem Pack ansehen und zurück
      await p.evaluate(() => document.querySelector('#cosPackChips [data-part^="glass_"]').click()); await sleep(1500);
      ok(await p.evaluate(() => !!document.querySelector('#cosStage .glStage canvas') && !document.querySelector('#cosStage .bgStage')), dev + ' ' + id + ': Teil „Glas“ einzeln zeigt die Glas-Vorschau');
      ok(!(await ev(p, '!!pvSprites')), dev + ' ' + id + ': Einzel-Vorschau wieder mit ausgerüstetem Skin');
      await p.evaluate(() => document.querySelector('#cosPackChips [data-all]').click()); await sleep(1200);
      ok(await p.evaluate(() => !!document.querySelector('#cosStage .bgStage') && document.querySelectorAll('#cosStage .cosDuoCell').length === 2), dev + ' ' + id + ': zurück auf „Pack testen“');
      await ev(p, 'CosPreview.close()'); await sleep(300);
      ok(!(await ev(p, '!!pvSprites')) && await p.evaluate(() => document.getElementById('cosStage').children.length === 0), dev + ' ' + id + ': nach dem Schließen aufgeräumt');
    }
    // Einzel-Vorschau Hintergrund: ohne Pack weiter mit schlichtem Glas
    await ev(p, 'CosPreview.openItem(COS_BY_ID.background_neon)'); await sleep(1500);
    ok(await p.evaluate(() => !!document.querySelector('#cosStage .bgStage canvas.bgOver')), dev + ': Einzel-Vorschau Hintergrund unverändert vorhanden');
    await ev(p, 'CosPreview.close()');
    ok(!p.errs.length, dev + ': keine Seitenfehler', p.errs);
    await p.ctx.close();
  }
  await b.close();
  console.log('FAILS: ' + L.fails()); process.exit(L.fails() ? 1 : 0);
})();
