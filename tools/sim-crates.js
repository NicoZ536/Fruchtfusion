#!/usr/bin/env node
/* Würfel-Simulation der Kisten (Zusatz 04): N Öffnungen ab Gewöhnlich mit rollCrate() aus dem Katalog-Block von index.html.
   Gibt aus: Verteilung der Endstufen (gemessen und exakt), Belohnungsarten je Endstufe und gesamt, Ø Münzen/Juwelen je Kiste,
   Wahrscheinlichkeit je Kiste für Cosmetic und Special, Juwelen-/Münzzufluss pro Zeit (stündlich, Challenge, Erfolge) im Vergleich
   mit dem früheren System (Prompt 03, Kistenstufe nach Quelle).
   Aufruf: node tools/sim-crates.js [anzahl=1000000]
   Sammlung leer, nur echte Items (ohne dev, ohne hidden) – fehlen passende Items, greift der Ersatz. */
'use strict';
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const m = html.match(/\/\* CATALOG-START \*\/([\s\S]*?)\/\* CATALOG-END \*\//);
const C = new Function(m[1] + '\nreturn { LOOT_TABLES, CRATE_TIERS, CRATE_LIMITS, CRATE_UPGRADE, rollCrate, crateTierDist, crateMaxTaps, COSMETICS_CATALOG, ERFOLG_REWARDS, ACHIEVEMENTS };')();
const N = +process.argv[2] || 1000000;
let seed = 12345;   // reproduzierbar (Mulberry32)
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pct = v => (v * 100).toFixed(v < 0.01 ? 3 : 2).replace('.', ',') + ' %';
const de = (v, d) => v.toFixed(d === undefined ? 2 : d).replace('.', ',');
const pad = (s, n) => String(s).padEnd(n), lp = (s, n) => String(s).padStart(n);
const NAME = { common: 'Gewöhnlich', rare: 'Selten', epic: 'Episch', legendary: 'Legendär', mythic: 'Mythisch' };

const dist = C.crateTierDist();
const per = {}; C.CRATE_TIERS.forEach(t => { per[t] = { n: 0, coins: 0, gems: 0, cos: 0, sp: 0, fb: 0, sc: 0, sg: 0, mc: 0, mg: 0 }; });
let jumps = { 1: 0, 2: 0, 3: 0 }, ups = 0, bad = 0, badPath = 0, tapSum = 0, tapMax = 0;
for (let i = 0; i < N; i++) {
  const r = C.rollCrate(() => false, rnd, false);
  const k = per[r.t]; k.n++;
  const kinds = (r.c > 0) + (r.g > 0) + (r.x ? 1 : 0);
  if (kinds !== 1) bad++;
  if (r.sp) k.sp++; else if (r.x) k.cos++; else if (r.c) k.coins++; else k.gems++;
  if (r.fb) k.fb++;
  k.sc += r.c; k.sg += r.g; k.mc = Math.max(k.mc, r.c); k.mg = Math.max(k.mg, r.g);
  let prev = 0, run = 0, okPath = true; const U = C.CRATE_UPGRADE, top = C.CRATE_TIERS.length - 1;
  for (let i = 0; i < r.u.length; i++) {
    const v = +r.u[i];
    if (v < prev) okPath = false;
    if (v > prev) { ups++; jumps[v - prev]++; run = 0; } else run++;
    // vor dem letzten Tipp darf die Kiste nicht schon offen sein
    if (i < r.u.length - 1 && ((v === top && run >= U.topTaps && i > 0 && +r.u[i - 1] === top) || (v < top && run >= U.taps))) okPath = false;
    prev = v;
  }
  const last = +r.u[r.u.length - 1], need = last === top ? U.topTaps : U.taps;
  if (run !== need || C.CRATE_TIERS[last] !== r.t || r.u.length > C.crateMaxTaps()) okPath = false;
  if (!okPath) badPath++;
  tapSum += r.u.length; tapMax = Math.max(tapMax, r.u.length);
}
console.log('Kisten-Simulation: ' + N.toLocaleString('de-DE') + ' Öffnungen ab Gewöhnlich; geht auf nach ' + C.CRATE_UPGRADE.taps + ' Tipps ohne Aufwertung (jede Aufwertung: von vorn), auf Mythisch nach ' + C.CRATE_UPGRADE.topTaps);
console.log('Tipps je Kiste: Ø ' + (tapSum / N).toFixed(2).replace('.', ',') + ', höchstens ' + tapMax + ' (Regel erlaubt ' + C.crateMaxTaps() + ')' + (badPath ? '   FEHLER: ' + badPath + ' Wege passen nicht zur Regel' : '   (alle Wege regelkonform)'));
console.log('Aufwertung je Tipp: ' + C.CRATE_TIERS.slice(0, -1).map(t => NAME[t] + ' ' + pct(C.CRATE_UPGRADE.chance[t])).join(', ') + '; Sprünge (Gewichte) ' + JSON.stringify(C.CRATE_UPGRADE.jump));
console.log('Gemessene Sprünge: ' + Object.keys(jumps).map(j => '+' + j + ': ' + pct(jumps[j] / ups)).join(', ') + (bad ? '   FEHLER: ' + bad + ' Kisten ohne genau eine Belohnung' : '   (jede Kiste genau eine Belohnung)'));
console.log('\n' + pad('Endstufe', 11) + '| ' + lp('gemessen', 9) + ' | ' + lp('exakt', 9) + ' | ' + ['Münzen', 'Juwelen', 'Cosmetic', 'Special', 'Ersatz'].map(h => lp(h, 9)).join(' | ') + ' | ' + lp('Ø Münzen', 9) + ' | ' + lp('Ø Juwelen', 9) + ' | max M/J (Grenze)');
console.log('-'.repeat(150));
const tot = { coins: 0, gems: 0, cos: 0, sp: 0, fb: 0, sc: 0, sg: 0 };
C.CRATE_TIERS.forEach(t => {
  const k = per[t], n = k.n || 1;
  ['coins', 'gems', 'cos', 'sp', 'fb', 'sc', 'sg'].forEach(f => { tot[f] += k[f]; });
  console.log(pad(NAME[t], 11) + '| ' + lp(pct(k.n / N), 9) + ' | ' + lp(pct(dist[t]), 9) + ' | ' + [k.coins, k.gems, k.cos, k.sp, k.fb].map(v => lp(pct(v / n), 9)).join(' | ') + ' | ' + lp(de(k.sc / n, 1), 9) + ' | ' + lp(de(k.sg / n, 3), 9)
    + ' | ' + k.mc + '/' + k.mg + ' (' + C.CRATE_LIMITS.coins[t] + '/' + C.CRATE_LIMITS.gems[t] + ')' + (k.mc > C.CRATE_LIMITS.coins[t] || k.mg > C.CRATE_LIMITS.gems[t] ? '  ÜBER DER GRENZE' : ''));
});
console.log('-'.repeat(150));
console.log(pad('Gesamt', 11) + '| ' + lp('100 %', 9) + ' | ' + lp('', 9) + ' | ' + [tot.coins, tot.gems, tot.cos, tot.sp, tot.fb].map(v => lp(pct(v / N), 9)).join(' | ') + ' | ' + lp(de(tot.sc / N, 1), 9) + ' | ' + lp(de(tot.sg / N, 3), 9));
const P = { c: tot.sc / N, g: tot.sg / N, cos: (tot.cos + tot.sp) / N, sp: tot.sp / N };
console.log('\nJe Kiste: Ø ' + de(P.c, 1) + ' Münzen, Ø ' + de(P.g, 3) + ' Juwelen, Cosmetic ' + pct(P.cos) + ' (davon Special ' + pct(P.sp) + ')');
console.log('Gewöhnlich + Selten: ' + pct((per.common.n + per.rare.n) / N) + ' der Kisten');

/* ---------- Wirtschaft: Zufluss pro Zeit ---------- */
// Früheres System (Prompt 03, gemessen mit derselben Methode, 300.000 Kisten): Ø je stündlicher Kiste 110,7 Münzen / 0,161 Juwelen,
// je Challenge-Kiste 190,1 / 0,390, alle Erfolgs-Kisten zusammen (52 Kisten in Stufen) 18.221 Münzen / 48,4 Juwelen.
const OLD = { hour: { c: 110.7, g: 0.161 }, daily: { c: 190.1, g: 0.390 }, ach: { c: 18221, g: 48.4, n: 52 } };
const achN = C.ACHIEVEMENTS.reduce((a, x) => a + ((C.ERFOLG_REWARDS[x.tier] || {}).crates || 0), 0);
console.log('\nWirtschaft (Ø-Werte, „früher“ = Prompt 03):');
console.log(pad('', 40) + lp('Münzen neu', 12) + lp('früher', 10) + lp('Juwelen neu', 13) + lp('früher', 10));
const row = (l, n, oc, og) => console.log(pad(l, 40) + lp(de(n * P.c, 0), 12) + lp(de(oc, 0), 10) + lp(de(n * P.g, 2), 13) + lp(de(og, 2), 10));
// Gratis-Kiste: Abstand aus CRATE_LIMITS.hourMs (seit 09.12.2026 alle 3 h; „früher“ = stündlich)
const perDay = Math.floor(86400000 / C.CRATE_LIMITS.hourMs);
row('1 Gratis-Kiste', 1, OLD.hour.c, OLD.hour.g);
row('Tag, Höchstwert (' + perDay + ' Gratis-Kisten; früher 24)', perDay, 24 * OLD.hour.c, 24 * OLD.hour.g);
row('Challenge Platz 1 (4 Kisten)', 4, 4 * OLD.daily.c, 4 * OLD.daily.g);
row('Alle Erfolge (' + achN + ' statt ' + OLD.ach.n + ' Kisten)', achN, OLD.ach.c, OLD.ach.g);
console.log('Vor den Kisten gab Platz 1 der Challenge 4 Juwelen direkt; im Spiel: 1 Juwel je Melone, 5 je Wassermelone, 10 je Platzen.');
console.log('Juwelen-Kauf im Shop: 1 Juwel = 1.000 Münzen.');
