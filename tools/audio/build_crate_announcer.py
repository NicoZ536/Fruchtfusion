#!/usr/bin/env python3
"""Kisten-Ansager (Stimme „Showmaster“) aus den ElevenLabs-Originalen neu bauen.
Aufruf: python3 tools/audio/build_crate_announcer.py [Zielordner, Standard audio/crate/announcer]
Quellen: audio_src/crate_announcer/raw/*.mp3 (alle Takes), Auswahl und Stufe/Lautheit je Datei in audio_src/crate_announcer/auswahl.json.
Aufbereitung je Datei: crate_announcer_proc.py (Stille weg, Brustton, Praesenz, Kompressor und Stereo-Hall wachsen mit der Stufe,
Lautheit, Spitze -1 dBTP, MP3 320 kbit/s Stereo). Ein anderer Take: in auswahl.json "quelle" aendern und neu bauen."""
import json, os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(here, '..', '..')
src = os.path.join(root, 'audio_src', 'crate_announcer'); out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, 'audio', 'crate', 'announcer')
os.makedirs(out, exist_ok=True)
sel = json.load(open(os.path.join(src, 'auswahl.json'), encoding='utf-8'))
for dst, s in sel.items():
    r = subprocess.run([sys.executable, os.path.join(here, 'crate_announcer_proc.py'), os.path.join(src, 'raw', s['quelle'] + '.mp3'),
                        os.path.join(out, dst + '.mp3'), str(s['stufe']), str(s['lufs'])], capture_output=True, text=True)
    print(r.stdout.strip() or r.stderr.strip()[-300:])
print(len(sel), 'Dateien ->', out)
