#!/usr/bin/env node
/* Audio-Prüfung für Musik und Soundeffekte (Welle 1): welche Dateien vorhanden sind, welche Packs vollständig sind
   (-> Themenschlüssel in AUDIO_READY eintragen) und das Soundeffekt-Inventar (ID, Anlass, Ist-Dauer, Quelle Datei/Synth).
   Schreibt in AUDIO_INVENTAR.md (Markierungen sfx-inv / audio-check). Aufruf: node tools/audio-check.js */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = path.join(__dirname, '..'), A = f => path.join(root, 'audio', f);
const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'sfx_ids.json'), 'utf8'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ready = JSON.parse(html.match(/const AUDIO_READY = (\{[^;]*\});/)[1].replace(/(\w+):/g, '"$1":').replace(/'/g, '"'));
const KEYS = ['zucker', 'retro', 'eis', 'dschungel', 'tiefsee', 'sakura', 'geister', 'neon', 'vulkan', 'weltall', 'gold', 'mythos'];
const dur = f => { try { return (+cp.execSync('ffprobe -v error -show_entries format=duration -of csv=p=0 "' + f + '"').toString()).toFixed(2) + ' s'; } catch (e) { return '–'; } };
const inv = ['<!-- sfx-inv:start (erzeugt von node tools/audio-check.js) -->', '| ID | Gruppe | Anlass | Ist-Dauer | Quelle heute |', '|---|---|---|---|---|']
  .concat(ids.core.concat(ids.meta).map(k => { const f = A(k + '.mp3'), has = fs.existsSync(f); return '| `' + k + '` | ' + (ids.core.includes(k) ? 'Kernspiel' : 'UI/Meta') + ' | ' + ids.desc[k][0] + ' | ' + (has ? dur(f) : '–') + ' | ' + (has ? 'Datei' : 'Synth') + ' |'; }))
  .concat(['<!-- sfx-inv:end -->']).join('\n');
const rows = KEYS.map(k => {
  const m = fs.existsSync(A('music/' + k + '.mp3'));
  const c = ids.core.filter(i => fs.existsSync(A('sfx/' + k + '/' + i + '.mp3'))).length, me = ids.meta.filter(i => fs.existsSync(A('sfx/' + k + '/' + i + '.mp3'))).length;
  return { k, m, c, me };
});
const tab = ['<!-- audio-check:start -->', '| Thema | Musik | SFX Kernspiel | SFX UI/Meta | Musik bereit | SFX bereit |', '|---|---|---|---|---|---|']
  .concat(rows.map(r => '| ' + r.k + ' | ' + (r.m ? 'ja' : 'fehlt') + ' | ' + r.c + '/' + ids.core.length + ' | ' + r.me + '/' + ids.meta.length + ' | ' + (ready.music.includes(r.k) ? 'freigeschaltet' : r.m ? '**eintragen**' : '–') + ' | ' + (ready.sfx.includes(r.k) ? 'freigeschaltet' : r.c === ids.core.length ? '**eintragen**' : '–') + ' |'))
  .concat(['<!-- audio-check:end -->']).join('\n');
const p = path.join(root, 'AUDIO_INVENTAR.md'); let s = fs.readFileSync(p, 'utf8');
const put = (name, block, head) => { const re = new RegExp('<!-- ' + name + ':start[\\s\\S]*?<!-- ' + name + ':end -->'); s = re.test(s) ? s.replace(re, block) : s + '\n' + head + '\n\n' + block + '\n'; };
put('sfx-inv', inv, '## Soundeffekte (Inventar)'); put('audio-check', tab, '## Musik und Soundeffekt-Packs (Stand)');
fs.writeFileSync(p, s);
console.log('Soundeffekt-IDs: ' + (ids.core.length + ids.meta.length) + ' (Kernspiel ' + ids.core.length + ', UI/Meta ' + ids.meta.length + ')');
rows.forEach(r => console.log('  ' + r.k.padEnd(10) + ' Musik ' + (r.m ? 'ja ' : 'fehlt') + '  SFX ' + r.c + '/' + ids.core.length + ' + ' + r.me + '/' + ids.meta.length));
