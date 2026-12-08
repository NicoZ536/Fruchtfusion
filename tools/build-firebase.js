#!/usr/bin/env node
/* Erzeugt aus dem Katalog-Block in index.html:
   - catalog.json        -> in der Firebase-Konsole unter /catalog importieren (Realtime Database → ⋮ → JSON importieren, Pfad /catalog)
   - database.rules.json -> Bereiche wallets, achievements, catalog, time und Profilfelder in scores (Rest bleibt unverändert)
   Aufruf: node tools/build-firebase.js */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const m = html.match(/\/\* CATALOG-START \*\/([\s\S]*?)\/\* CATALOG-END \*\//);
if (!m) throw new Error('Katalog-Block nicht gefunden');
const C = new Function(m[1] + '\nreturn { COSMETICS_CATALOG, COSMETIC_SLOTS, STAT_DEFS, CRATE_TIERS, CRATE_LIMITS, LOOT_TABLES, CRATE_CONF, buildServerCatalog, ACHIEVEMENTS: typeof ACHIEVEMENTS !== "undefined" ? ACHIEVEMENTS : null };')();
/* Lootkisten: jeder mögliche Fund muss in die Obergrenzen der Regeln passen, Specials erst ab Episch */
C.CRATE_TIERS.forEach(t => {
  const T = C.LOOT_TABLES[t]; if (!T) throw new Error('LOOT_TABLES.' + t + ' fehlt');
  const ex = k => T.extra.filter(e => e.type === k).reduce((a, e) => a + e.max, 0);
  const maxC = Math.max(...T.drops.map(d => (d.type === 'coins' ? d.max : d.type === 'cosmetic' ? T.fallback.coins : 0)), 0) + ex('coins');
  const maxG = Math.max(...T.drops.map(d => (d.type === 'gems' ? d.max : d.type === 'cosmetic' ? T.fallback.gems : 0)), 0) + ex('gems');
  if (maxC > C.CRATE_LIMITS.coins[t]) throw new Error('Kiste ' + t + ': bis zu ' + maxC + ' Münzen > CRATE_LIMITS.coins ' + C.CRATE_LIMITS.coins[t]);
  if (maxG > C.CRATE_LIMITS.gems[t]) throw new Error('Kiste ' + t + ': bis zu ' + maxG + ' Juwelen > CRATE_LIMITS.gems ' + C.CRATE_LIMITS.gems[t]);
  if (T.special > 0 && (t === 'common' || t === 'rare')) throw new Error('Specials erst ab Episch (' + t + ')');
  if (T.special >= 0.01) throw new Error('Special-Chance ' + t + ' muss deutlich unter 1 % liegen');
});
// Power-up-Preise aus POWERUPS
const PW = {}; for (const x of html.matchAll(/\{ id: '(swap|shake|hammer)',[^}]*?price: (\d+)/g)) PW[x[1]] = +x[2];
if (Object.keys(PW).length !== 3) throw new Error('Power-up-Preise nicht gefunden');

const catalog = C.buildServerCatalog();
fs.writeFileSync(path.join(root, 'catalog.json'), JSON.stringify(catalog, null, 1) + '\n');

/* ---------- Regel-Bausteine ---------- */
const ch = p => p.split('/').map(k => ".child('" + k + "')").join('');
const o = p => 'data' + ch(p) + '.val()', n = p => 'newData' + ch(p) + '.val()', d = p => '(' + n(p) + ' - ' + o(p) + ')';
const T = C.CRATE_TIERS, L = C.CRATE_LIMITS;
const E = '(' + [d('c'), ...Object.keys(PW).map(k => d('b/' + k) + ' * ' + PW[k]), d('sp')].join(' + ') + ')';
const CA = '(' + T.map(t => '(' + o('crates/n/' + t) + ' - ' + n('crates/n/' + t) + ') * ' + L.coins[t]).join(' + ') + ')';
const GA = '(' + T.map(t => '(' + o('crates/n/' + t) + ' - ' + n('crates/n/' + t) + ') * ' + L.gems[t]).join(' + ') + ')';
const G1 = '(' + d('g') + ' - ' + d('pg') + ')', G2 = '(' + d('g') + ' - ' + d('pg') + ' + ' + d('gs') + ')';
const dtms = '(now - ' + o('t') + ')';
const pwRules = Object.keys(PW).map(k => d('b/' + k) + ' >= 0 && ' + d('i/' + k) + ' <= ' + d('b/' + k)).join(' && ');
const sumN = (w) => '(' + T.map(t => w('crates/n/' + t)).join(' + ') + ')';
const crateInit = [n('v') + ' === 2', n('gs') + ' === 0', ...T.map(t => n('crates/n/' + t) + ' === 0'),
  n('crates/hk') + ' === 0', n('crates/kg') + ' === 0', n('crates/o') + ' === 0', n('crates/hh') + ' === 0', n('crates/h') + ' === now',
  "!newData.child('cosmetics').child('owned').exists()", "!newData.child('stats').exists()"].join(' && ');
const base = (Ex, Gx) => [
  Ex + ' + ' + n('cb') + ' <= ' + o('cb') + ' + ' + dtms + ' * 0.001', Ex + ' + ' + n('cb') + ' <= 2500',
  Gx + ' + ' + n('gb') + ' <= ' + o('gb') + ' + ' + dtms + ' / 60000', Gx + ' + ' + n('gb') + ' <= 40',
  d('pg') + ' * 500 <= ' + d('sp'), d('sp') + ' >= 0', d('pg') + ' >= 0', pwRules].join(' && ');
const v2update = [
  o('v') + ' === 2', n('v') + ' === 2',
  // ohne Öffnen: normales Budget; mit Öffnen (dann keine Gutschrift im selben Schreibvorgang): Freibetrag je geöffneter Kiste ihrer Stufe
  '((' + d('crates/o') + ' === 0 && ' + base(E, G2) + ') || (' + d('crates/o') + ' > 0 && ' + d('crates/kg') + ' === 0 && ' + d('crates/hk') + ' === 0 && ' + base('(' + E + ' - ' + CA + ')', '(' + G2 + ' - ' + GA + ')') + '))',
  d('gs') + ' >= 0',
  sumN(n) + ' - ' + sumN(o) + ' === ' + d('crates/hk') + ' + ' + d('crates/kg') + ' - ' + d('crates/o'),
  d('crates/o') + ' >= 0', d('crates/hk') + ' >= 0', d('crates/kg') + ' >= 0',
  d('crates/kg') + ' + ' + n('crates/kb') + ' <= ' + o('crates/kb') + ' + ' + dtms + ' * ' + L.grantRate / 1000,
  n('crates/h') + ' >= ' + o('crates/h'), n('crates/h') + ' <= now', d('crates/h') + ' >= ' + d('crates/hk') + ' * ' + L.hourMs,
  d('crates/hh') + ' <= ' + d('crates/hk'), d('crates/hh') + ' >= ' + d('crates/hk') + ' - ' + d('crates/o'),
  '(' + d('crates/hk') + ' === 0 || ' + n('crates/h') + ' >= now - (' + L.hourStack + ' - ' + n('crates/hh') + ') * ' + L.hourMs + ' - ' + C.CRATE_CONF.hourSlackMs + ')'
].join(' && ');
const v1upgrade = ['!data.child(\'v\').exists()', crateInit, base(E, G1)].join(' && ');
const create = "!data.exists() && newData.child('sp').val() == 0 && newData.child('pg').val() == 0 && " + crateInit +
  " && ((now < 1801440000000 && newData.child('c').val() <= 25000 && newData.child('g').val() <= 100 && " + Object.keys(PW).map(k => "newData.child('i').child('" + k + "').val() <= 20").join(' && ') +
  ") || (newData.child('c').val() <= 50 && newData.child('g').val() == 0 && " + Object.keys(PW).map(k => "newData.child('i').child('" + k + "').val() == 0").join(' && ') + '))';
const num = (max) => ({ '.validate': 'newData.isNumber() && newData.val() >= 0 && newData.val() <= ' + max });
const pw = { '.validate': "newData.hasChildren(['swap', 'shake', 'hammer'])", $k: { '.validate': "($k === 'swap' || $k === 'shake' || $k === 'hammer') && newData.isNumber() && newData.val() >= 0 && newData.val() <= 1000000000" } };
// Cosmetics: Besitz nur durch Kauf (Juwelen-Ausgabe ≥ 80 % des Katalogpreises), abgeholten Erfolg oder geöffnete Kiste
const W = 'newData.parent().parent().parent()', Wo = 'data.parent().parent().parent()', R = "root.child('catalog').child('items').child($id)";
const NR = 'newData.parent().parent().parent().parent().parent()';
const hiTier = ['epic', 'legendary', 'mythic'].map(t => '(' + Wo + ch('crates/n/' + t) + '.val() - ' + W + ch('crates/n/' + t) + '.val())').join(' + ');
const ownedRule = "$id.matches(/^[A-Za-z0-9_]{1,40}$/) && newData.val() === true && (data.exists() || (" + R + ".child('p').isNumber() && (" + W + ".child('gs').val() - " + Wo + ".child('gs').val()) * 1.25 >= " + R + ".child('p').val())" +
  " || (" + R + ".child('a').exists() && " + NR + ".child('achievements').child($uid).child(" + R + ".child('a').val()).child('c').val() === true && root.child('achievements').child($uid).child(" + R + ".child('a').val()).child('c').val() !== true)" +
  " || (" + R + ".child('k').val() === true && " + W + ".child('crates').child('o').val() > " + Wo + ".child('crates').child('o').val() && " + W + ".child('crates').child('last').child('x').val() === $id && (" + R + ".child('r').val() !== 'mythic' || " + hiTier + ' > 0)))';
const slots = C.COSMETIC_SLOTS.map(s => s.id);
const eqRule = '(' + slots.map(sl => "$slot === '" + sl + "'").join(' || ') + ") && newData.isString() && (newData.val() === 'default' || (newData.parent().parent().child('owned').child(newData.val()).val() === true && root.child('catalog').child('items').child(newData.val()).child('s').val() === $slot))";
const stats = { $other: { '.validate': false } };
Object.keys(C.STAT_DEFS).forEach(k => {
  const s = C.STAT_DEFS[k], lim = '(' + s.cap + ' + ' + s.rate + " * (now - data.parent().parent().child('t').val()) / 1000)";
  stats[k] = { '.validate': 'newData.isNumber() && newData.val() >= 0 && ((data.exists() && newData.val() >= data.val() && newData.val() - data.val() <= ' + lim + ") || (!data.exists() && data.parent().parent().child('t').exists() && newData.val() <= " + lim + '))' };
});
const tierRe = '(' + T.map(t => "newData.val() === '" + t + "'").join(' || ') + ')';
const crates = {
  '.validate': "newData.hasChildren(['n', 'h', 'hk', 'kg', 'kb', 'o', 'hh'])",
  n: Object.assign({ '.validate': 'newData.hasChildren(' + JSON.stringify(T).replace(/"/g, "'") + ')', $other: { '.validate': false } }, Object.fromEntries(T.map(t => [t, num(1000)]))),
  h: { '.validate': 'newData.isNumber() && newData.val() <= now' }, hk: num(1000000000), kg: num(1000000000), o: num(1000000000),
  kb: num(L.grantCap), hh: num(L.hourStack),
  l: { $id: { '.validate': "$id.matches(/^[a-z0-9]{4,24}$/) && newData.hasChildren(['t', 's'])", t: { '.validate': tierRe }, s: { '.validate': 'newData.isString() && newData.val().length <= 12' }, $other: { '.validate': false } } },
  last: { '.validate': "newData.hasChildren(['id', 't', 'o']) && newData.child('o').val() === newData.parent().child('o').val()",
    id: { '.validate': "newData.isString() && newData.val().matches(/^[a-z0-9]{4,24}$/)" }, t: { '.validate': tierRe }, o: { '.validate': 'newData.isNumber()' },
    c: num(1000000), g: num(1000), x: { '.validate': "newData.isString() && newData.val().matches(/^[A-Za-z0-9_]{1,40}$/)" }, sp: { '.validate': 'newData.isBoolean()' }, fb: { '.validate': 'newData.isBoolean()' }, $other: { '.validate': false } },
  log: { $i: { '.validate': "$i.matches(/^o[0-9]{1,10}$/) && newData.hasChildren(['t'])" } },
  $other: { '.validate': false }
};
const wallet = {
  '.read': 'auth != null && auth.uid === $uid',
  '.write': 'auth != null && auth.uid === $uid && newData.exists()',
  '.validate': "newData.hasChildren(['c', 'g', 'cb', 'gb', 'sp', 'pg', 'b', 'i', 't', 'v', 'gs', 'crates']) && ((" + create + ') || (data.exists() && ((' + v1upgrade + ') || (' + v2update + '))))',
  c: num(1000000000), g: num(1000000000), cb: num(2500), gb: num(40), sp: num(1000000000000), pg: num(1000000000), gs: num(1000000000),
  t: { '.validate': 'newData.val() === now' }, v: { '.validate': 'newData.val() === 2' },
  b: pw, i: pw, dp: { $d: { '.validate': '$d.matches(/^[0-9]{5}$/) && newData.isBoolean()' } },
  cosmetics: { owned: { $id: { '.validate': ownedRule } }, equipped: { $slot: { '.validate': eqRule } }, $other: { '.validate': false } },
  stats, crates, $other: { '.validate': false }
};
const achievements = {
  $uid: {
    '.read': 'auth != null && auth.uid === $uid', '.write': 'auth != null && auth.uid === $uid && newData.exists()',
    $aid: {
      '.validate': "newData.hasChildren(['t', 'c']) && root.child('catalog').child('ach').child($aid).exists() && newData.parent().parent().parent().child('wallets').child($uid).child('stats').child(root.child('catalog').child('ach').child($aid).child('k').val()).val() >= root.child('catalog').child('ach').child($aid).child('n').val() && ((!data.exists() && newData.child('t').val() === now) || (data.exists() && newData.child('t').val() === data.child('t').val() && (data.child('c').val() !== true || newData.child('c').val() === true)))",
      t: { '.validate': 'newData.isNumber()' }, c: { '.validate': 'newData.isBoolean()' }, $other: { '.validate': false }
    }
  }
};
const rulesPath = path.join(root, 'database.rules.json');
const rules = JSON.parse(fs.readFileSync(rulesPath, 'utf8'));
rules.rules.wallets = { $uid: wallet };
rules.rules.achievements = achievements;
rules.rules.catalog = { '.read': true, '.write': false };
rules.rules.time = { $uid: { '.read': 'auth != null && auth.uid === $uid', '.write': 'auth != null && auth.uid === $uid', '.validate': 'newData.val() === now' } };
const prof = sl => ({ '.validate': "newData.isString() && root.child('catalog').child('items').child(newData.val()).child('s').val() === '" + sl + "' && root.child('wallets').child($uid).child('cosmetics').child('owned').child(newData.val()).val() === true" });
Object.assign(rules.rules.scores.$uid, { ns: prof('nameStyle'), fr: prof('frame'), ti: prof('title') });
fs.writeFileSync(rulesPath, JSON.stringify(rules, null, 2) + '\n');
console.log('catalog.json: ' + Object.keys(catalog.items).length + ' Items' + (catalog.ach ? ', ' + Object.keys(catalog.ach).length + ' Erfolge' : '') + '; database.rules.json aktualisiert');
