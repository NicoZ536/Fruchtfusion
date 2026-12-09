#!/usr/bin/env python3
"""Musik aus den Suno-WAV-Originalen (48 kHz, 16 Bit, Stereo) neu bauen: gleicher Schnitt/Blenden wie bisher,
Lautheit -16 LUFS ueber festen Pegel (keine Dynamik-Bearbeitung), MP3 320 kbit/s CBR, 48 kHz Stereo.

Quellen (Suno, Konto des Projekts, als WAV laden - kostet keine Download-Guthaben), Dateiname im Quellordner <name>.wav:
  puzzle_party 922b6144-b554-47d0-accb-077ee3cf5f50   bouncy_menu 4a1fbe78-3e7c-4dd1-8dc6-2fa5c3ea187c
  fizz_1 592a818e-dfb9-4a60-ab47-bcd3b32ee715          fizz_2 79dca95f-1595-48c0-b5ff-6dfabb773629
  jam_1 0346c348-e958-4f32-9116-431916c294c9           jam_2 9f907e66-a9d2-492f-a0d0-19213eb8eaf9
  welcome_1 2be74d76-4c44-4a30-a981-1e14f051e89d       welcome_2 d410205e-6703-479e-833d-efd0de6c0f90"""
import subprocess, json, os, sys
if len(sys.argv) < 3: sys.exit('Aufruf: build_music.py <Ordner mit den Suno-WAV> <Zielordner, z. B. audio>')
S, O = sys.argv[1], sys.argv[2]
# Ziel, Quelle, Start, Ende (None = ganz), Einblenden, Ausblenden
T = [('musik_spiel',   'puzzle_party', 0.08, 196.7, 0.04, 0.32),
     ('musik_menue',   'bouncy_menu',  0.0,  98.69, 0.03, 0.34),
     ('musik_spiel_2', 'fizz_1',  0, None, 0.3, 2.5), ('musik_spiel_3', 'jam_1', 0, None, 0.3, 2.5),
     ('musik_spiel_4', 'fizz_2',  0, None, 0.3, 2.5), ('musik_spiel_5', 'jam_2', 0, None, 0.3, 2.5),
     ('musik_menue_2', 'welcome_1', 0, None, 0.3, 2.5), ('musik_menue_3', 'welcome_2', 0, None, 0.3, 2.5)]
def meas(f, pre=''):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', pre + 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    j = json.loads(e[e.rindex('{'):]); return float(j['input_i']), float(j['input_tp'])
for dst, src, ss, to, fi, fo in T:
    w = os.path.join(S, src + '.wav')
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], capture_output=True, text=True).stdout)
    end = to if to else d
    cut = 'atrim=start=%.3f:end=%.3f,asetpts=PTS-STARTPTS,' % (ss, end)
    i, tp = meas(w, cut)
    g = -16.0 - i
    lim = ',alimiter=limit=0.891:attack=3:release=80:level=disabled' if tp + g > -1.0 else ''
    L = end - ss
    af = cut + 'volume=%.2fdB%s,afade=t=in:d=%.2f,afade=t=out:st=%.3f:d=%.2f' % (g, lim, fi, L - fo, fo)
    out = os.path.join(O, dst + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-af', af, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '320k', '-ar', '48000', '-ac', '2', out], check=True)
    i2, tp2 = meas(out)
    print('%-16s <- %-13s %.2f s  Quelle %.1f LUFS, Pegel %+.2f dB%s -> %.1f LUFS, Spitze %.1f dBTP, %.1f MB' % (dst, src, L, i, g, ' +Begrenzer' if lim else '', i2, tp2, os.path.getsize(out) / 1e6))
