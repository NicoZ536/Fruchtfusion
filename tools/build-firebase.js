#!/usr/bin/env node
/* Erzeugt aus dem Katalog-Block in index.html:
   - catalog.json        -> in der Firebase-Konsole unter /catalog importieren (Realtime Database → ⋮ → JSON importieren, Pfad /catalog)
   - database.rules.json -> Bereiche wallets, achievements, catalog, time, sessions, games, prefs und Profilfelder in scores (Rest bleibt unverändert)
   Aufruf: node tools/build-firebase.js */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const m = html.match(/\/\* CATALOG-START \*\/([\s\S]*?)\/\* CATALOG-END \*\//);
if (!m) throw new Error('Katalog-Block nicht gefunden');
const C = new Function(m[1] + '\nreturn { COSMETICS_CATALOG, COSMETIC_SLOTS, STAT_DEFS, CRATE_TIERS, CRATE_LIMITS, LOOT_TABLES, CRATE_CONF, CRATE_UPGRADE, CRATE_SHOP, crateGrantBase, crateGrantCap, crateTierDist, crateMaxTaps, crateUpgradePath, buildServerCatalog, ACHIEVEMENTS: typeof ACHIEVEMENTS !== "undefined" ? ACHIEVEMENTS : null };')();
/* Lootkisten (Zusatz 04): jede mögliche Belohnung muss in die Obergrenzen der Endstufe passen, Specials erst ab Episch,
   Specials insgesamt (ab Gewöhnlich mit Aufwertung) deutlich unter 1 % je Kiste */
const DIST = C.crateTierDist();
let pSpecial = 0;
C.CRATE_TIERS.forEach(t => {
  const T = C.LOOT_TABLES[t]; if (!T) throw new Error('LOOT_TABLES.' + t + ' fehlt');
  if (T.extra && T.extra.length) throw new Error('Kiste ' + t + ': keine Zusatzfunde (genau eine Belohnung je Kiste)');
  const fb = T.fallback || {};
  if (!!fb.coins === !!fb.gems) throw new Error('Kiste ' + t + ': fallback braucht genau eins von coins/gems');
  const maxC = Math.max(...T.drops.map(d => (d.type === 'coins' ? d.max : 0)), fb.coins || 0);
  const maxG = Math.max(...T.drops.map(d => (d.type === 'gems' ? d.max : 0)), fb.gems || 0);
  if (maxC > C.CRATE_LIMITS.coins[t]) throw new Error('Kiste ' + t + ': bis zu ' + maxC + ' Münzen > CRATE_LIMITS.coins ' + C.CRATE_LIMITS.coins[t]);
  if (maxG > C.CRATE_LIMITS.gems[t]) throw new Error('Kiste ' + t + ': bis zu ' + maxG + ' Juwelen > CRATE_LIMITS.gems ' + C.CRATE_LIMITS.gems[t]);
  if (T.special > 0 && (t === 'common' || t === 'rare')) throw new Error('Specials erst ab Episch (' + t + ')');
  pSpecial += DIST[t] * T.special;
});
if (pSpecial >= 0.005) throw new Error('Special-Chance je Kiste ' + (pSpecial * 100).toFixed(3) + ' % – muss deutlich unter 1 % liegen (Grenze 0,5 %)');
if (C.CRATE_UPGRADE.chance.mythic) throw new Error('Mythisch ist das Maximum (chance.mythic = 0)');
// Münzen/Juwelen steigen je Stufe exponentiell: die kleinste Menge einer Stufe liegt deutlich (≥ 1,5×) über der größten der Stufe darunter
C.CRATE_TIERS.slice(1).forEach((t, i) => {
  const lo = C.LOOT_TABLES[C.CRATE_TIERS[i]], hi = C.LOOT_TABLES[t];
  ['coins', 'gems'].forEach(k => {
    const a = lo.drops.find(d => d.type === k), b = hi.drops.find(d => d.type === k);
    if (a && b && b.min < Math.max(a.max * 1.5, a.max + 1)) throw new Error(k + ': ' + t + ' (ab ' + b.min + ') muss deutlich über ' + C.CRATE_TIERS[i] + ' (bis ' + a.max + ') liegen');
  });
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
const G1 = '(' + d('g') + ' - ' + d('pg') + ')', G2 = '(' + d('g') + ' - ' + d('pg') + ' + ' + d('gs') + ')';
const dtms = '(now - ' + o('t') + ')';
const pwRules = Object.keys(PW).map(k => d('b/' + k) + ' >= 0 && ' + d('i/' + k) + ' <= ' + d('b/' + k)).join(' && ');
const sumN = (w) => '(' + T.map(t => w('crates/n/' + t)).join(' + ') + ')';   // frühere Form (nur für die Umstellung)
const crateInit = [n('v') + ' === 2', n('gs') + ' === 0', n('crates/k') + ' === 0',
  n('crates/hk') + ' === 0', n('crates/kg') + ' === 0', n('crates/o') + ' === 0', n('crates/hh') + ' === 0', n('crates/h') + ' === now',
  "!newData.child('cosmetics').child('owned').exists()", "!newData.child('stats').exists()"].join(' && ');
const base = (Ex, Gx) => [
  Ex + ' + ' + n('cb') + ' <= ' + o('cb') + ' + ' + dtms + ' * 0.001', Ex + ' + ' + n('cb') + ' <= 2500',
  Gx + ' + ' + n('gb') + ' <= ' + o('gb') + ' + ' + dtms + ' / 60000', Gx + ' + ' + n('gb') + ' <= 40',
  d('pg') + ' * 500 <= ' + d('sp'), d('sp') + ' >= 0', d('pg') + ' >= 0', pwRules].join(' && ');
// Öffnen (genau eine Kiste je Schreibvorgang, keine Gutschrift im selben Schreibvorgang): Freibetrag = Obergrenze der Endstufe last/t
const lastT = n('crates/last/t');
const openOk = '(' + T.map(t => '(' + lastT + " === '" + t + "' && " + base('(' + E + ' - ' + L.coins[t] + ')', '(' + G2 + ' - ' + L.gems[t] + ')') + ')').join(' || ') + ')';
const crateCommon = [
  n('crates/h') + ' >= ' + o('crates/h'), n('crates/h') + ' <= now', d('crates/h') + ' >= ' + d('crates/hk') + ' * ' + L.hourMs,
  d('crates/hh') + ' <= ' + d('crates/hk'), d('crates/hh') + ' >= ' + d('crates/hk') + ' - ' + d('crates/o'), n('crates/hh') + ' <= ' + n('crates/k'),
  '(' + d('crates/hk') + ' === 0 || ' + n('crates/h') + ' >= now - (' + L.hourStack + ' - ' + n('crates/hh') + ') * ' + L.hourMs + ' - ' + C.CRATE_CONF.hourSlackMs + ')'
];
/* Kisten kaufen (CRATE_SHOP): eigener Schreibvorgang – nichts öffnen, keine Gutschrift, keine Gratis-Kiste; der Vorrat wächst um genau
   eine Angebotsgröße, und der Preis zählt wie eine belegte Ausgabe (die Münzen müssen also um den Preis sinken bzw. aus dem Verdienst-Budget
   kommen). Kein neues Feld: ältere Spielversionen schreiben unverändert weiter. */
if (!Array.isArray(C.CRATE_SHOP) || !C.CRATE_SHOP.length) throw new Error('CRATE_SHOP fehlt');
C.CRATE_SHOP.forEach(x => { if (!(Number.isInteger(x.n) && x.n >= 1 && x.n <= 100 && Number.isInteger(x.price) && x.price >= 1)) throw new Error('CRATE_SHOP: ungültiges Angebot ' + JSON.stringify(x)); });
if (new Set(C.CRATE_SHOP.map(x => x.n)).size !== C.CRATE_SHOP.length) throw new Error('CRATE_SHOP: jede Anzahl nur einmal');
const buyOk = '(' + C.CRATE_SHOP.map(x => '(' + d('crates/k') + ' === ' + x.n + ' && ' + base('(' + E + ' + ' + x.price + ')', G2) + ')').join(' || ') + ')';
const GRANT_BASE = C.crateGrantBase();
if (!(GRANT_BASE > 0 && L.grantEpoch > 1e12 && L.grantDay > 0)) throw new Error('Kisten-Obergrenze (grantEpoch/grantDay/crateGrantBase) fehlt');
const kEq = d('crates/k') + ' === ' + d('crates/hk') + ' + ' + d('crates/kg') + ' - ' + d('crates/o');
const v2update = [
  o('v') + ' === 2', n('v') + ' === 2', "data.child('crates').child('k').exists()",
  '((' + kEq + ' && ((' + d('crates/o') + ' === 0 && ' + base(E, G2) + ') || (' + d('crates/o') + ' === 1 && ' + d('crates/kg') + ' === 0 && ' + d('crates/hk') + ' === 0 && ' + n('crates/last/o') + ' === ' + n('crates/o') + ' && ' + openOk + ')))'
    + ' || (' + d('crates/o') + ' === 0 && ' + d('crates/kg') + ' === 0 && ' + d('crates/hk') + ' === 0 && ' + buyOk + '))',
  d('gs') + ' >= 0',
  d('crates/o') + ' >= 0', d('crates/hk') + ' >= 0', d('crates/kg') + ' >= 0',
  // Gutschriften (Challenge, Erfolge) ohne Wartezeit: begrenzt ist nur die Summe je Konto (alle Erfolgs-Kisten + grantDay je Tag seit grantEpoch + Reserve)
  '(' + d('crates/kg') + ' === 0 || ' + n('crates/kg') + ' <= ' + GRANT_BASE + ' + (now - ' + L.grantEpoch + ') / 86400000 * ' + L.grantDay + ')',
  ...crateCommon
].join(' && ');
// Umstellung der früheren Form (Zähler je Stufe n + Liste l) auf den einfachen Zähler k: nichts öffnen, nichts gutschreiben
// Fehlt ein altes Feld (sehr frühe Geldbörsen), muss das neue 0 sein – sonst rechnet die Regel mit null und lehnt alles ab
const ex = p => 'data' + ch(p) + '.exists()';
const mig0 = p => '((!' + ex(p) + ' && ' + n(p) + ' === 0) || ' + d(p) + ' === 0)';
const crateMigrate = [
  o('v') + ' === 2', n('v') + ' === 2', "data.child('crates').child('n').exists()", "!data.child('crates').child('k').exists()",
  n('crates/k') + ' === ' + sumN(o), ...['o', 'hk', 'kg', 'hh', 'h'].map(f => mig0('crates/' + f)),
  '((!' + ex('crates/kb') + ' && ' + n('crates/kb') + ' === 0) || ' + n('crates/kb') + ' <= ' + o('crates/kb') + ' + ' + dtms + ' * ' + L.grantRate / 1000 + ')', base(E, G2), d('gs') + ' >= 0'
].join(' && ');
const v1upgrade = ['!data.child(\'v\').exists()', crateInit, base(E, G1)].join(' && ');
const create = "!data.exists() && newData.child('sp').val() == 0 && newData.child('pg').val() == 0 && " + crateInit +
  " && ((now < 1801440000000 && newData.child('c').val() <= 25000 && newData.child('g').val() <= 100 && " + Object.keys(PW).map(k => "newData.child('i').child('" + k + "').val() <= 20").join(' && ') +
  ") || (newData.child('c').val() <= 50 && newData.child('g').val() == 0 && " + Object.keys(PW).map(k => "newData.child('i').child('" + k + "').val() == 0").join(' && ') + '))';
const num = (max) => ({ '.validate': 'newData.isNumber() && newData.val() >= 0 && newData.val() <= ' + max });
const pw = { '.validate': "newData.hasChildren(['swap', 'shake', 'hammer'])", $k: { '.validate': "($k === 'swap' || $k === 'shake' || $k === 'hammer') && newData.isNumber() && newData.val() >= 0 && newData.val() <= 1000000000" } };
/* Vorrat je Power-up: höchstens PW_MAX gleichzeitig. Wer schon mehr hat (ältere Spielstände), darf nur noch verbrauchen;
   beim Anlegen einer Geldbörse gilt die Übernahme-Grenze (20) aus der create-Regel. */
const PW_MAX = +(html.match(/const PW_MAX = (\d+);/) || [])[1];
if (!(PW_MAX > 0)) { console.error('PW_MAX fehlt in index.html'); process.exit(1); }
const pwInv = { '.validate': "newData.hasChildren(['swap', 'shake', 'hammer'])", $k: { '.validate': "($k === 'swap' || $k === 'shake' || $k === 'hammer') && newData.isNumber() && newData.val() >= 0 && (newData.val() <= " + PW_MAX + " || (data.exists() && newData.val() <= data.val()) || (!data.exists() && newData.val() <= 20))" } };
// Cosmetics: Besitz nur durch Kauf (Juwelen-Ausgabe ≥ 80 % des Katalogpreises), abgeholten Erfolg oder geöffnete Kiste
const W = 'newData.parent().parent().parent()', Wo = 'data.parent().parent().parent()', R = "root.child('catalog').child('items').child($id)";
const NR = 'newData.parent().parent().parent().parent().parent()';
const hiTier = '(' + ['epic', 'legendary', 'mythic'].map(t => W + ch('crates/last/t') + ".val() === '" + t + "'").join(' || ') + ')';   // Specials nur ab Endstufe Episch
const ownedRule = "$id.matches(/^[A-Za-z0-9_]{1,40}$/) && newData.val() === true && (data.exists() || (" + R + ".child('p').isNumber() && (" + W + ".child('gs').val() - " + Wo + ".child('gs').val()) * 1.25 >= " + R + ".child('p').val())" +
  " || (" + R + ".child('a').exists() && " + NR + ".child('achievements').child($uid).child(" + R + ".child('a').val()).child('c').val() === true && root.child('achievements').child($uid).child(" + R + ".child('a').val()).child('c').val() !== true)" +
  " || (" + R + ".child('k').val() === true && " + W + ".child('crates').child('o').val() > " + Wo + ".child('crates').child('o').val() && " + W + ".child('crates').child('last').child('x').val() === $id && (" + R + ".child('r').val() !== 'mythic' || " + hiTier + ')))';
const slots = C.COSMETIC_SLOTS.map(s => s.id);
const eqRule = '(' + slots.map(sl => "$slot === '" + sl + "'").join(' || ') + ") && newData.isString() && (newData.val() === 'default' || (newData.parent().parent().child('owned').child(newData.val()).val() === true && root.child('catalog').child('items').child(newData.val()).child('s').val() === $slot))";
const stats = { $other: { '.validate': false } };
Object.keys(C.STAT_DEFS).forEach(k => {
  const s = C.STAT_DEFS[k], lim = '(' + s.cap + ' + ' + s.rate + " * (now - data.parent().parent().child('t').val()) / 1000)";
  stats[k] = { '.validate': 'newData.isNumber() && newData.val() >= 0 && ((data.exists() && newData.val() >= data.val() && newData.val() - data.val() <= ' + lim + ") || (!data.exists() && data.parent().parent().child('t').exists() && newData.val() <= " + lim + '))' };
});
const tierRe = '(' + T.map(t => "newData.val() === '" + t + "'").join(' || ') + ')';
const tierIdx = t => T.indexOf(t);
const lastSame = "newData.parent().child('o').val() === data.parent().child('o').val()";
const crates = {
  '.validate': "newData.hasChildren(['k', 'h', 'hk', 'kg', 'kb', 'o', 'hh'])",
  k: num(100000),
  h: { '.validate': 'newData.isNumber() && newData.val() <= now' }, hk: num(1000000000), kg: num(1000000000), o: num(1000000000),
  kb: num(L.grantCap), hh: num(L.hourStack),
  // letzte Öffnung: Endstufe passt zum Aufwertungsweg u (Stufe nach jedem Tipp), genau eine Belohnung, Cosmetic nur Nicht-Besessenes
  last: { '.validate': "newData.hasChildren(['t', 'o']) && newData.child('o').val() === newData.parent().child('o').val() && ((data.exists() && newData.child('o').val() === data.child('o').val()) || (newData.child('c').isNumber() && newData.child('g').isNumber() && (("
      + "newData.child('c').val() === 0 && newData.child('g').val() === 0 && newData.child('x').exists()) || (newData.child('c').val() > 0 && newData.child('g').val() === 0 && !newData.child('x').exists()) || (newData.child('c').val() === 0 && newData.child('g').val() > 0 && !newData.child('x').exists())) && ("
      + T.map(t => "(newData.child('t').val() === '" + t + "' && newData.child('u').val().matches(/^[0-4]{0," + (C.crateMaxTaps() - 1) + '}' + tierIdx(t) + '$/))').join(' || ') + ')))',
    id: { '.validate': "newData.isString() && newData.val().matches(/^[a-z0-9]{4,24}$/)" }, t: { '.validate': tierRe }, o: { '.validate': 'newData.isNumber()' },
    u: { '.validate': "newData.isString() && newData.val().matches(/^[0-4]{1," + C.crateMaxTaps() + "}$/)" },
    c: num(1000000), g: num(1000),
    x: { '.validate': "newData.isString() && newData.val().matches(/^[A-Za-z0-9_]{1,40}$/) && (" + lastSame + " || root.child('wallets').child($uid).child('cosmetics').child('owned').child(newData.val()).val() !== true)" },
    sp: { '.validate': 'newData.isBoolean()' }, fb: { '.validate': 'newData.isBoolean()' }, $other: { '.validate': false } },
  log: { $i: { '.validate': "$i.matches(/^o[0-9]{1,10}$/) && newData.hasChildren(['t'])" } },
  $other: { '.validate': false }
};
const wallet = {
  '.read': 'auth != null && auth.uid === $uid',
  '.write': 'auth != null && auth.uid === $uid && newData.exists()',
  '.validate': "newData.hasChildren(['c', 'g', 'cb', 'gb', 'sp', 'pg', 'b', 'i', 't', 'v', 'gs', 'crates']) && ((" + create + ') || (data.exists() && ((' + v1upgrade + ') || (' + v2update + ') || (' + crateMigrate + '))))',
  c: num(1000000000), g: num(1000000000), cb: num(2500), gb: num(40), sp: num(1000000000000), pg: num(1000000000), gs: num(1000000000),
  t: { '.validate': 'newData.val() === now' }, v: { '.validate': 'newData.val() === 2' },
  b: pw, i: pwInv, dp: { $d: { '.validate': '$d.matches(/^[0-9]{5}$/) && newData.isBoolean()' } },
  cosmetics: { owned: { $id: { '.validate': ownedRule } }, equipped: { $slot: { '.validate': eqRule } }, $other: { '.validate': false } },
  gifts: { $g: { '.validate': "$g.matches(/^[a-z0-9_]{1,40}$/) && newData.val() === true" } },   // einmalige Gutschriften (Merker)
  stats, crates, $other: { '.validate': false }
};
/* Erfolge: anlegen (t = jetzt) oder abholen (c: false -> true). Ein abgeholter Erfolg ist unveränderlich: Ein zweites Abholen (anderes Gerät mit
   älterem Stand) wird samt der Belohnung im selben Schreibvorgang abgelehnt (seit 11.12.2026; vorher war true -> true erlaubt). */
const achievements = {
  $uid: {
    '.read': 'auth != null && auth.uid === $uid', '.write': 'auth != null && auth.uid === $uid && newData.exists()',
    $aid: {
      '.validate': "newData.hasChildren(['t', 'c']) && root.child('catalog').child('ach').child($aid).exists() && newData.parent().parent().parent().child('wallets').child($uid).child('stats').child(root.child('catalog').child('ach').child($aid).child('k').val()).val() >= root.child('catalog').child('ach').child($aid).child('n').val() && ((!data.exists() && newData.child('t').val() === now) || (data.exists() && newData.child('t').val() === data.child('t').val() && data.child('c').val() !== true))",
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
/* ---------- Konto: Sitzungs-Sperre, Spielstand, Einstellungen (neue Knoten; ältere Spielversionen kennen sie nicht und brauchen sie nicht) ----------
   sessions/<uid> = { s: Sitzung, d: Gerät, t: Serverzeit des letzten Herzschlags (0 = freigegeben), g: Runde im Speicher, a: Serverzeit des Sitzungsbeginns }
   Überschreiben darf: wenn es keine Sperre gibt · sie verwaist ist (t älter als SESSION_STALE; t = 0 = freigegeben) · dieselbe Sitzung ·
   dasselbe Gerät mit neuerer (oder gleich alter) Sitzung (Neuladen, zweiter Tab: der neuere gewinnt, der ältere nicht zurück) ·
   ein Gerät mit laufender Runde (g = true) gegen eines ohne. Löschen ist verboten (freigeben = t auf 0, nur die eigene Sitzung). */
const SESSION_STALE = 25000;
const own = 'auth != null && auth.uid === $uid';
const idRule = (lo, hi) => ({ '.validate': 'newData.isString() && newData.val().matches(/^[A-Za-z0-9]{' + lo + ',' + hi + '}$/)' });
const rng = (lo, hi) => ({ '.validate': 'newData.isNumber() && newData.val() >= ' + lo + ' && newData.val() <= ' + hi });
const bool = { '.validate': 'newData.isBoolean()' };
rules.rules.sessions = { $uid: {
  '.read': own,
  '.write': own + " && newData.exists() && (!data.exists() || data.child('t').val() < now - " + SESSION_STALE + " || data.child('s').val() === newData.child('s').val()"
    + " || (data.child('d').val() === newData.child('d').val() && newData.child('a').val() >= data.child('a').val())"
    + " || (newData.child('g').val() === true && data.child('g').val() !== true))",
  '.validate': "newData.hasChildren(['s', 'd', 't', 'g', 'a'])",
  s: idRule(8, 24), d: idRule(8, 24), g: bool,
  t: { '.validate': "newData.val() === now || (newData.val() === 0 && data.parent().child('s').val() === newData.parent().child('s').val())" },
  a: { '.validate': "newData.isNumber() && newData.val() > 0 && newData.val() <= now && (data.parent().child('s').val() !== newData.parent().child('s').val() || newData.val() === data.val())" },
  $other: { '.validate': false }
} };
/* games/<uid> = genau ein Spielstand: v Format, t Serverzeit, w schreibende Sitzung, id Runde, n Zähler, m 0 = klassisch / 1 = Challenge,
   d Tag, i Modus, s Punktestand für die Anzeige, z Zustand (begrenzte Zeichenkette). Löschen erlaubt (Rundenende). */
const SAVE_MAX = +(html.match(/SAVE_MAX = (\d+)/) || [])[1];
if (!(SAVE_MAX >= 10000 && SAVE_MAX <= 200000)) throw new Error('SAVE_MAX nicht gefunden');
rules.rules.games = { $uid: {
  '.read': own, '.write': own,
  '.validate': "newData.hasChildren(['v', 't', 'w', 'id', 'n', 'm', 'd', 'i', 's', 'z'])",
  v: rng(1, 99), t: { '.validate': 'newData.val() === now' }, w: idRule(8, 24), id: idRule(6, 24), n: rng(0, 1000000000), m: rng(0, 1), d: rng(0, 99999), i: rng(-1, 999), s: rng(0, 1000000000),
  z: { '.validate': 'newData.isString() && newData.val().length >= 2 && newData.val().length <= ' + SAVE_MAX },
  $other: { '.validate': false }
} };
/* prefs/<uid> = Einstellungen und Merker (klein, flach): Ton (mo/so/vo an, mv/sv Lautstärke 0–100), hp Vibration, ds/dh/cs gesehene Hinweise,
   dd gespielte Challenge-Tage, dm gespielte Modi (Bitfolge), t Serverzeit; wd/<gerät> = Kennung des letzten Geldbörsen-Schreibvorgangs dieses Geräts */
rules.rules.prefs = { $uid: {
  '.read': own, '.write': own,
  mo: bool, so: bool, vo: bool, hp: bool, mv: rng(0, 100), sv: rng(0, 100), ds: rng(0, 99999), dh: rng(0, 99999), cs: rng(0, 1000000000),
  dd: { '.validate': 'newData.isString() && newData.val().length <= 2800 && newData.val().matches(/^[0-9,]*$/)' },
  dm: { '.validate': 'newData.isString() && newData.val().length <= 400 && newData.val().matches(/^[01]*$/)' },
  t: { '.validate': 'newData.val() === now' },
  wd: { $d: { '.validate': "$d.matches(/^[A-Za-z0-9]{8,24}$/) && newData.hasChildren(['k', 't'])", k: idRule(6, 16), t: { '.validate': 'newData.val() === now' }, $other: { '.validate': false } } },
  $other: { '.validate': false }
} };
/* Bestenlisten (scores, daily): Obergrenze des Punktestands aus SCORE_MAX (-93: Zug-Punkte als Potenz, 1e150; -91/-92: 9 Brd.;
   vorher 100 Mio.). Die Grenze steht als Produkt ganzer Zahlen in der Regel (keine Exponent-Schreibweise) und liegt mit einem
   Faktor 1e15 Abstand über SCORE_MAX, damit Rundung im Produkt nie einen gültigen Stand ablehnt. */
const SCORE_MAX = +(html.match(/SCORE_MAX = ([0-9.]+(?:e\d+)?)/) || [])[1];
if (!(SCORE_MAX >= 100000000 && SCORE_MAX <= 1e280)) throw new Error('SCORE_MAX nicht gefunden');
const scoreBound = Array(Math.ceil(Math.log10(SCORE_MAX) / 15 - 1e-9) + 1).fill('1000000000000000').join(' * ');
const scoreRule = { '.validate': 'newData.isNumber() && newData.val() >= 0 && newData.val() <= ' + scoreBound + ' && (!data.exists() || newData.val() >= data.val())' };
rules.rules.scores.$uid.s = scoreRule; rules.rules.daily.$day.$uid.s = scoreRule;
const prof = sl => ({ '.validate': "newData.isString() && root.child('catalog').child('items').child(newData.val()).child('s').val() === '" + sl + "' && root.child('wallets').child($uid).child('cosmetics').child('owned').child(newData.val()).val() === true" });
Object.assign(rules.rules.scores.$uid, { ns: prof('nameStyle'), fr: prof('frame'), ti: prof('title') });
fs.writeFileSync(rulesPath, JSON.stringify(rules, null, 2) + '\n');
console.log('catalog.json: ' + Object.keys(catalog.items).length + ' Items' + (catalog.ach ? ', ' + Object.keys(catalog.ach).length + ' Erfolge' : '') + '; database.rules.json aktualisiert');
