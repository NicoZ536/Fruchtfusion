#!/usr/bin/env node
/* Kisten-Sounds: baut aus den Einzeldateien in audio_src/crate/ EINE Sammeldatei audio/crate/kisten.mp3
   und trägt die Zeitmarken (CRATE_SPRITE) in index.html ein.

   Warum eine Datei: Das Artefakt darf höchstens 512 Dateien enthalten; alle Kisten-Sounds zusammen sind so nur eine.

   Aufbau der Sammeldatei (Stereo, 44,1 kHz, MP3 256 kbit/s – Regel „Audio-Qualität“ in CLAUDE.md; Mono-Quellen liegen gleich laut auf beiden Kanälen):
     0,10 s  kurzer Klick (Marke) – daran misst das Spiel, um wie viel der MP3-Decoder des Browsers verschoben hat
     danach  jeder Sound, getrennt durch Stille; Schleifen (LOOPS) mit angehängtem Anfang, damit jeder Ausschnitt der
             Länge „dur“ nahtlos läuft, auch wenn die Marke ein paar Abtastwerte danebenliegt

   Aufruf: node tools/build-crate-audio.js   (braucht ffmpeg)
   Neue Sounds: Datei <id>.flac/.wav/.mp3 nach audio_src/crate/ legen, ID unten in ORDER eintragen, Tool laufen lassen. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'audio_src', 'crate'), OUT = path.join(ROOT, 'audio', 'crate', 'kisten.mp3');
const SR = 44100, MARK = 0.1, GAP = 0.3, LOOP_HEAD = 0.5, BITRATE = '256k';

/* Reihenfolge in der Datei (häufige, kurze Sounds zuerst) */
const ORDER = ['kiste_tipp', 'kiste_riss', 'kiste_landen', 'kiste_zaehlen', 'kiste_aufladen',
  'kiste_aufwertung_rare', 'kiste_aufwertung_epic', 'kiste_aufwertung_legendary', 'kiste_aufwertung_mythic',
  'kiste_aufbruch_common', 'kiste_aufbruch_rare', 'kiste_aufbruch_epic', 'kiste_aufbruch_legendary', 'kiste_aufbruch_mythic',
  'kiste_muenzregen', 'kiste_juwel', 'kiste_cosmetic_karte', 'kiste_special_fanfare', 'kiste_vorrat_voll', 'kiste_bereit',
  // Inszenierung ab 09.12.2026
  'kiste_fall', 'kiste_vorlauf', 'kiste_einschlag', 'kiste_energie', 'kiste_blitz', 'kiste_herzschlag', 'kiste_riser', 'kiste_riser_kurz',
  'kiste_beben', 'kiste_explosion', 'kiste_scherben', 'kiste_lichtstrahl', 'kiste_feuerwerk', 'kiste_banner', 'kiste_chor',
  'kiste_spannung', 'kiste_trommelwirbel'];
/* Schleifen: Quelldatei = genau ein Durchlauf, Ende geht nahtlos in den Anfang über */
const LOOPS = ['kiste_spannung', 'kiste_trommelwirbel'];

const find = id => ['flac', 'wav', 'mp3'].map(e => path.join(SRC, id + '.' + e)).find(f => fs.existsSync(f));
/* Alles wird als Stereo geführt (verschachtelt L, R). Mono-Quellen ohne Pegelverlust auf beide Kanäle. */
const channels = f => parseInt(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels', '-of', 'csv=p=0', f]).toString(), 10) || 1;
const decode = f => {
  const mono = channels(f) < 2;
  const b = execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-i', f].concat(mono ? ['-af', 'pan=stereo|c0=c0|c1=c0'] : [], ['-f', 'f32le', '-ac', '2', '-ar', String(SR), '-']), { maxBuffer: 1 << 29 });
  const a = new Float32Array(b.byteLength >> 2); Buffer.from(a.buffer).set(b.subarray(0, a.length * 4));
  a.stereo = !mono; return a;
};
const silence = s => new Float32Array(Math.round(s * SR) * 2);

const parts = [], map = {}, missing = [];
let pos = 0;
const push = a => { parts.push(a); pos += a.length / 2; };   // pos zählt Abtastwerte je Kanal
let nStereo = 0;

// Marke: 2 ms langer, weich ein- und ausgeblendeter 1,5-kHz-Ton, Mitte bei MARK
push(silence(MARK - 0.001));
{ const n = Math.round(0.002 * SR), m = new Float32Array(n * 2); for (let i = 0; i < n; i++) m[2 * i] = m[2 * i + 1] = 0.9 * Math.sin(2 * Math.PI * 1500 * (i - n / 2) / SR + Math.PI / 2) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))); push(m); }
push(silence(GAP));

ORDER.forEach(id => {
  const f = find(id);
  if (!f) { missing.push(id); return; }
  const a = decode(f), loop = LOOPS.includes(id);
  if (a.stereo) nStereo++;
  map[id] = [Math.round(pos / SR * 1e4) / 1e4, Math.round(a.length / 2 / SR * 1e4) / 1e4];
  push(a);
  if (loop) push(a.slice(0, Math.min(a.length, Math.round(LOOP_HEAD * SR) * 2)));
  push(silence(GAP));
});

const all = new Float32Array(pos * 2); let o = 0; parts.forEach(p => { all.set(p, o); o += p.length; });
const tmp = path.join(require('os').tmpdir(), 'kisten_' + process.pid + '.f32');
fs.writeFileSync(tmp, Buffer.from(all.buffer));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', tmp, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', BITRATE, OUT]);
fs.unlinkSync(tmp);

// Zeitmarken in index.html eintragen
const idx = path.join(ROOT, 'index.html'); let html = fs.readFileSync(idx, 'utf8');
const A = '/* CRATE-SPRITE-START', B = '/* CRATE-SPRITE-END */', i0 = html.indexOf(A), i1 = html.indexOf(B);
if (i0 < 0 || i1 < i0) { console.error('Marken CRATE-SPRITE-START/END fehlen in index.html'); process.exit(1); }
const block = A + ' – erzeugt von tools/build-crate-audio.js, nicht von Hand ändern */\n'
  + 'const CRATE_SPRITE = { file: \'crate/kisten.mp3\', mark: ' + MARK + ', loops: ' + JSON.stringify(LOOPS.filter(id => map[id])).replace(/"/g, '\'') + ',\n  sounds: {\n'
  + Object.keys(map).map(id => '    ' + id + ': [' + map[id].join(', ') + ']').join(',\n') + '\n  } };\n';
html = html.slice(0, i0) + block + html.slice(i1);
fs.writeFileSync(idx, html);

console.log(Object.keys(map).length + ' Sounds (' + nStereo + ' Stereo), ' + (pos / SR).toFixed(1) + ' s, ' + Math.round(fs.statSync(OUT).size / 1024) + ' KB -> audio/crate/kisten.mp3');
if (missing.length) console.log('Ohne Quelldatei (Ebene bleibt im Spiel einfach weg): ' + missing.join(', '));
