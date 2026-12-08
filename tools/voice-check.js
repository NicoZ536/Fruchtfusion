#!/usr/bin/env node
/* Ansagen-Prüfung (Zusatz 02 checkVoiceCoverage + Zusatz 03 voiceBacklog):
   - Vollständigkeit: je Ansage-ID die vorhandenen Dateien im Standard-Pack (audio/) und in jedem Voice-Pack (audio/voice/<itemId>/)
   - Objektbezogene Ansagen: je Namensset der Frucht-Skins (Skins mit gleichen Objektnamen teilen sich ein Set) und neutral
   Schreibt die Tabellen in AUDIO_INVENTAR.md (zwischen den Markierungen) und gibt eine Zusammenfassung aus.
   Aufruf: node tools/voice-check.js */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const m = html.match(/\/\* CATALOG-START \*\/([\s\S]*?)\/\* CATALOG-END \*\//);
const C = new Function(m[1] + '\nreturn { COSMETICS_CATALOG, STAGE_NAMES_DEFAULT, VOICE_NAMEBOUND, COS_DEFAULT_VOICE: null };')();
const V = JSON.parse(fs.readFileSync(path.join(__dirname, 'voicelines.json'), 'utf8')).lines;
const nb = V.filter(l => l.nameBound).map(l => l.id);
if (JSON.stringify(nb.slice().sort()) !== JSON.stringify(C.VOICE_NAMEBOUND.slice().sort())) console.warn('WARNUNG: VOICE_NAMEBOUND in index.html passt nicht zu tools/voicelines.json');
const has = f => fs.existsSync(path.join(root, 'audio', f));
const count = (dir, id, n) => { let k = 0; for (let i = 1; i <= n; i++) if (has(dir + id + '_' + i + '.mp3')) k++; return k; };
const packs = [{ id: 'default', name: 'Standard', dir: '' }].concat(C.COSMETICS_CATALOG.filter(it => it.slot === 'voice' && !it.dev).map(it => ({ id: it.id, name: it.name, dir: (it.data && it.data.dir) || 'voice/' + it.id + '/' })));
const sn = it => { const s = it && it.data && it.data.stageNames; return !s || JSON.stringify(s) === JSON.stringify(C.STAGE_NAMES_DEFAULT) ? 'default' : it.id; };
const skins = [{ id: 'default', name: 'Standard' }].concat(C.COSMETICS_CATALOG.filter(it => it.slot === 'fruitSkin' && !it.dev));
const sets = [...new Set(skins.map(sn))];
// --- Vollständigkeit
let rows = [], miss = 0, soll = 0;
const packDone = {};
packs.forEach(p => { packDone[p.id] = { have: 0, soll: 0 }; });
V.forEach(l => {
  const cells = packs.map(p => { const k = count(p.dir, l.id, l.variants); packDone[p.id].have += k; packDone[p.id].soll += l.variants; miss += l.variants - k; return k; });
  soll += l.variants * packs.length;
  rows.push('| `' + l.id + '` | ' + l.variants + ' | ' + cells.join(' | ') + ' |');
});
const cov = '| ID | Soll | ' + packs.map(p => p.id === 'default' ? 'Standard' : p.id.replace('voice_', '')).join(' | ') + ' |\n|---|---|' + packs.map(() => '---').join('|') + '|\n' + rows.join('\n');
// --- Objektbezogen
const N = nb.length, NV = 5;   // neue Sätze (neutral, Skin-Namenssets): 5 Varianten je Ansage (Entscheidung 08.12.2026)
let nbMiss = 0, nbRows = [];
packs.forEach(p => {
  const cell = (set) => nb.reduce((a, id) => a + count(p.dir + (set === 'neutral' ? 'neutral/' : 'skins/' + set + '/'), id, NV), 0);
  const neu = cell('neutral'); nbMiss += N * NV - neu;
  const per = sets.filter(s => s !== 'default').map(s => { const k = cell(s); nbMiss += N * NV - k; return s + ': ' + k + '/' + N * NV; });
  nbRows.push('| ' + (p.id === 'default' ? 'Standard' : p.id) + ' | ' + neu + '/' + N * NV + ' | ' + (per.join(', ') || '– (alle Skins nutzen die normalen Sätze)') + ' |');
});
const formula = skins.length * packs.length * N * NV + packs.length * N * NV;
const out = [
  '<!-- voice-check:start (erzeugt von node tools/voice-check.js, nicht von Hand ändern) -->',
  '### Vollständigkeit je Pack (Dateien vorhanden)', '', cov, '',
  'Packs: ' + packs.map(p => (p.id === 'default' ? 'Standard' : p.id) + ' ' + packDone[p.id].have + '/' + packDone[p.id].soll).join(' · '), '',
  'Fehlend insgesamt: **' + miss + '** von ' + soll + ' Dateien.', '',
  '### Objektbezogene Ansagen (Zusatz 03): N = ' + N, '',
  'Namenssets der Skins: ' + sets.map(s => '`' + s + '`').join(', ') + ' (' + skins.length + ' Skins inkl. Standard; gleiche Objektnamen = gleiches Set).', '',
  '| Pack | neutral | eigene Namenssets |', '|---|---|---|', nbRows.join('\n'), '',
  'Formel aus Zusatz 03 (Skins × Packs × N × ' + NV + ' + Packs × N × ' + NV + '): ' + skins.length + ' × ' + packs.length + ' × ' + N + ' × ' + NV + ' + ' + packs.length + ' × ' + N + ' × ' + NV + ' = **' + formula + '**.',
  'Tatsächlich nötig, weil Skins mit gleichen Objektnamen die normalen Dateien teilen: **' + nbMiss + '** (nur neutrale Sätze und eigene Namenssets).',
  '<!-- voice-check:end -->'
].join('\n');
const esc = t => String(t).replace(/\|/g, '/');
const invTab = ['<!-- voice-inv:start (erzeugt aus tools/voicelines.json) -->', '| ID | Anlass | Gruppe | Varianten | Objektbezug (Stufen) | Texte (Standard-Pack) |', '|---|---|---|---|---|---|']
  .concat(V.map(l => '| `' + l.id + '` | ' + esc(l.anlass) + ' | ' + l.group + ' | ' + l.variants + ' | ' + (l.nameBound ? '**ja** (' + l.nameBound.join(', ') + ')' : '–') + ' | ' + esc(l.texts.map(t => '„' + t + '“').join(' · ')) + ' |'))
  .concat(['<!-- voice-inv:end -->']).join('\n');
const invP = path.join(root, 'AUDIO_INVENTAR.md');
let inv = fs.existsSync(invP) ? fs.readFileSync(invP, 'utf8') : '';
if (inv.includes('<!-- voice-check:start')) inv = inv.replace(/<!-- voice-check:start[\s\S]*?<!-- voice-check:end -->/, out);
if (inv.includes('<!-- voice-inv:start')) inv = inv.replace(/<!-- voice-inv:start[\s\S]*?<!-- voice-inv:end -->/, invTab);
else inv += '\n## Prüfung (voice-check)\n\n' + out + '\n';
fs.writeFileSync(invP, inv);
console.log('Ansage-IDs: ' + V.length + ', objektbezogen N = ' + N + ', Packs (inkl. Standard): ' + packs.length + ', Skins (inkl. Standard): ' + skins.length + ', Namenssets: ' + sets.length);
packs.forEach(p => console.log('  ' + (p.id === 'default' ? 'Standard' : p.id).padEnd(16) + packDone[p.id].have + '/' + packDone[p.id].soll));
console.log('Fehlende Dateien (normale Sätze): ' + miss + '; objektbezogen nach Formel: ' + formula + ', tatsächlich: ' + nbMiss);
