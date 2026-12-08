#!/usr/bin/env node
/* Würfel-Simulation der Lootkisten: N Kisten je Stufe mit rollCrate() aus dem Katalog-Block von index.html.
   Vergleicht die gemessenen Anteile mit den Erwartungswerten aus LOOT_TABLES.
   Aufruf: node tools/sim-crates.js [anzahl=100000]
   Szenario „Sammlung leer“: nichts besessen, Testitems (dev) zählen als Kisteninhalt -> zeigt die reine Konfiguration.
   Szenario „Live-Katalog“: nur echte Items (ohne dev) -> fehlen passende Items, greift der Ersatz. */
'use strict';
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const m = html.match(/\/\* CATALOG-START \*\/([\s\S]*?)\/\* CATALOG-END \*\//);
const C = new Function(m[1] + '\nreturn { LOOT_TABLES, CRATE_TIERS, CRATE_LIMITS, rollCrate, COSMETICS_CATALOG };')();
const N = +process.argv[2] || 100000;
let seed = 12345;   // reproduzierbar (Mulberry32)
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pct = v => (v * 100).toFixed(v < 0.01 ? 3 : 2).padStart(7) + ' %';
const pad = (s, n) => String(s).padEnd(n);

function expected(t) {
  const T = C.LOOT_TABLES[t], sum = T.drops.reduce((a, d) => a + d.w, 0), sp = T.special;
  const e = { coins: 0, gems: 0, cos: 0, sp };
  T.drops.forEach(d => { const p = (d.w / sum) * (1 - sp); if (d.type === 'coins') e.coins += p; else if (d.type === 'gems') e.gems += p; else e.cos += p; });
  return e;
}
function run(devOk, title) {
  console.log('\n' + title + ' (' + N.toLocaleString('de-DE') + ' Kisten je Stufe)');
  console.log(pad('Stufe', 10) + ' | ' + ['Münzen-Fund', 'Juwelen-Fund', 'Cosmetic', 'Special', 'Ersatz'].map(h => pad(h, 23)).join(' | ') + ' | Ø Münzen | Ø Juwelen | max M/J (Grenze)');
  console.log('-'.repeat(170));
  C.CRATE_TIERS.forEach(t => {
    const e = expected(t), k = { coins: 0, gems: 0, cos: 0, sp: 0, fb: 0 }; let sc = 0, sg = 0, mc = 0, mg = 0;
    for (let i = 0; i < N; i++) {
      const r = C.rollCrate(t, () => false, rnd, devOk);
      if (r.sp) k.sp++; else if (r.x) k.cos++; else if (r.fb) k.fb++;
      const T = C.LOOT_TABLES[t];
      if (!r.x && !r.fb) { const exC = T.extra.some(x => x.type === 'coins'), exG = T.extra.some(x => x.type === 'gems'); if (r.c > 0 && !exC) k.coins++; if (r.g > 0 && !exG) k.gems++; }
      sc += r.c; sg += r.g; mc = Math.max(mc, r.c); mg = Math.max(mg, r.g);
    }
    const cell = (got, exp) => pad(pct(got / N) + ' (soll' + pct(exp) + ')', 23);
    console.log(pad(t, 10) + ' | ' + [cell(k.coins, e.coins), cell(k.gems, e.gems), cell(k.cos, devOk ? e.cos : 0), cell(k.sp, devOk ? e.sp : 0), cell(k.fb, devOk ? 0 : e.cos + e.sp)].join(' | ')
      + ' | ' + String(Math.round(sc / N)).padStart(8) + ' | ' + (sg / N).toFixed(2).padStart(9) + ' | ' + mc + '/' + mg + ' (' + C.CRATE_LIMITS.coins[t] + '/' + C.CRATE_LIMITS.gems[t] + ')');
  });
}
run(true, 'Szenario „Sammlung leer“ (mit Testitems)');
run(false, 'Szenario „Live-Katalog“ (ohne Testitems; ohne passende Items greift der Ersatz)');
console.log('\nHinweis: Mythisch hat keinen Münz-/Juwelen-Hauptfund; Juwelen (15–40) und mit 50 % Münzen (200–500) kommen dort immer zusätzlich.');
