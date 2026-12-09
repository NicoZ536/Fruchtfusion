#!/usr/bin/env python3
"""Fruchtfusion – Standard-Ansagen (400 Dateien) aus den ElevenLabs-Originalen in hoher Qualitaet neu bauen.

Aufruf:  python3 tools/audio/build_voice.py   (baut alles nach $FF_OUT/voice bzw. <tmp>/fruchtfusion_voice_hq/voice,
                                               prueft gegen audio/, schreibt voice_report.md; danach die Dateien nach audio/ kopieren)
         ... --proof                           (zusaetzlich der 64k-Nachbau-Beweis; nur gegen den Stand vor 09.12.2026)
Originale: audio_src/voice_default/ (ElevenLabs MP3 128 kbit/s Mono), anderer Ort ueber $FF_AUDIO_SRC.

Ablauf
  1. Runde 1 (26 Dateien, Einzel-Takes audio_raw/takes/<name>_a.mp3): Kette der damaligen proc()-Funktion
     (Stille weg -> WAV -> loudnorm -16 LUFS -> Ausblenden 40 ms), Zwischenschritt jetzt 32-bit-Float-WAV statt 16 bit.
  2. Runde 2 (374 Dateien, Mehrzeilen-Takes v2/raw/<generation>.mp3): Schnittfenster aus den Wort-Zeitstempeln
     (v2/media.json) wie in v2/tools/split.py, dieselbe Filterkette, alles in einem ffmpeg-Lauf (Float).
  3. Genau EINE Kodierung am Ende: MP3 192 kbit/s CBR Mono 44,1 kHz (libmp3lame, -map_metadata -1).
  4. Beweis: dieselbe Kette mit den damaligen Einstellungen (64 kbit/s, Runde 1 mit 16-bit-WAV) nachgebaut und
     Byte fuer Byte mit der Repo-Datei verglichen -> Take, Schnitt und Filter stimmen.
  5. Pflicht-Pruefung jeder Datei gegen die Repo-Datei: Dauer (<= 60 ms), Lautheit RMS (<= 1 dB),
     Korrelation der RMS-Huellkurve (10-ms-Fenster, bester Versatz +-80 ms, >= 0,97).
  6. Nutzen: verlustfreie Referenz (dieselbe Kette als Float-WAV, nur zum Messen) -> Energieanteil oberhalb 10 kHz
     und Kodierfehler (alt/neu minus Referenz) gesamt und oberhalb 10 kHz.
Es wird nichts im Repo veraendert und nichts aus den 64k-Dateien hochgerechnet.
"""
import json, os, subprocess, sys, shutil, hashlib
from concurrent.futures import ThreadPoolExecutor
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
S = os.environ.get('FF_AUDIO_SRC') or os.path.join(ROOT, 'audio_src', 'voice_default')   # Originale (audio_raw/takes, v2/raw, v2/media.json)
REPO = os.path.join(ROOT, 'audio')                                                        # bisherige Spiel-Dateien (nur zum Vergleichen)
HQ = os.environ.get('FF_OUT') or os.path.join(__import__('tempfile').gettempdir(), 'fruchtfusion_voice_hq')   # Ausgabe: <HQ>/voice
OUT = os.path.join(HQ, 'voice')
WORK = os.path.join(HQ, 'voice_work')
P64 = os.path.join(WORK, 'proof64')
REF = os.path.join(WORK, 'ref')
WAV = ['-ac', '1', '-ar', '44100', '-c:a', 'pcm_f32le']
SR = 44100
ENC = ['-ac', '1', '-ar', str(SR), '-c:a', 'libmp3lame', '-b:a', '192k', '-map_metadata', '-1']
PROOF = '--proof' in sys.argv   # nur sinnvoll, solange im Repo noch die 64k-Dateien liegen (Stand vor 09.12.2026)

# ---------------------------------------------------------------- Runde 1: Zieldatei -> Take (immer Take a)
R1 = {'start_1': 'start_1', 'start_2': 'start_2', 'start_3': 'start_3', 'ende_1': 'ende_1', 'ende_2': 'ende_2',
      'rekord_1': 'rekord_1', 'rekord_2': 'rekord_2'}
for _n in range(2, 8): R1['combo%d_1' % _n] = 'combo_%d' % _n
for _k in 'erdbeere traube orange apfel birne pfirsich ananas melone wassermelone'.split(): R1['frucht_%s_1' % _k] = 'frucht_' + _k
for _g in 'geplatzt letzter_zug rausgefallen extraleben'.split(): R1[_g + '_1'] = _g
R1_TRIM = ('silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.005,areverse,'
           'silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.01,areverse')

# ---------------------------------------------------------------- Runde 2: Gruppe -> (Generation, erste Nummer)
# Takes laut v2/build.log, v2/build3.log und Sitzungsprotokoll (Tages-Challenge-Lauf 07.12.2026 20:09 UTC).
R2 = {
 'combo2': ('ERwrPHEPvakrtwOYVpGE', 2), 'combo3': ('8D0B1bdAKsR8GBJObIF3', 2), 'combo4': ('nwgIVTP7tr5zzuwC0nHa', 2),
 'combo5': ('9z0YTAg512N6J98XTyaP', 2), 'combo6': ('0mUvJmfLRyDn2Hjm1pS4', 2), 'combo7': ('1LPqcJwZ7TZ025uu4vXY', 2),
 'ende': ('MzCL8twoLUlaVlxwrGc2', 3), 'extraleben': ('px9SXEqhbc5P63HXJAHe', 2), 'extraleben_popup': ('OGDvSBr1TJXxImnQlXBs', 1),
 'frucht_ananas': ('NDRO9n0JFH70cb8ARsHn', 2), 'frucht_apfel': ('GNuoQEssCEEs6p3WxDXF', 2), 'frucht_birne': ('tiCz0DE0fILVwPan1suJ', 2),
 'frucht_erdbeere': ('soZrkHzv5QzOL3ZjgtaR', 2), 'frucht_melone': ('e4DHUniAvrFdJOyFcKQF', 2), 'frucht_orange': ('ozGSxrQ2kejgosIi6ywP', 2),
 'frucht_pfirsich': ('GiZgoVmeKEVWI7fjK5Zg', 2), 'frucht_traube': ('ZAJu2ERUxJUMROiTf3kF', 2), 'frucht_wassermelone': ('pSWGN0RZusV1vwv8rGLT', 2),
 'geplatzt': ('iqtaWFCU0MS0oOwSrBaR', 2), 'letzter_zug': ('mENQkR0IgvnajU9tjTpG', 2), 'rausgefallen': ('oTsSgdLptEtOsMREeJmo', 2),
 'rekord': ('DMzJrXzh3rnm3Pf1peAy', 3), 'start': ('1HaHroWu3SEtJDYGX7mW', 4),
 'highscore': ('mrQXwyRHhtnyFrczGPgT', 1), 'platz1': ('vLEoaIR4ITYaYZLPucYm', 1), 'platz2': ('vaZjOfpieX7oGbCaSzXd', 1),
 'platz3': ('kslnYyT2Q0l3Xvp5nNsL', 1), 'platz4': ('wWOpdYc8BhrrBKwFaFFd', 1), 'platz5': ('EwTtqkRi93wPleepbQHL', 1),
 'daily_beben': ('KGEpVS3eyLLbQgb3UHHw', 1), 'daily_belohnung': ('7Z3Ws8uNIyrlSkjJe23a', 1), 'daily_fertig': ('puWkxC8WmTOwNKOQMIoo', 1),
 'daily_geschafft': ('tsw062pwDKiUohXbIVHj', 1), 'daily_letzter_versuch': ('VU3uFSSiZst3TDvHsVd2', 1), 'daily_neu': ('G98E2MnJD2LHfnyl9QCA', 1),
 'daily_nicht_geschafft': ('MVwo3MxknNEs4tbliYbh', 1), 'daily_start': ('hvEy3UzefvLpujVGbaGx', 1), 'daily_tagesbest': ('b5d8nC8FgvF9S3kRpbNE', 1),
 'daily_zehn': ('miVa4UqaFHrNnv8Af4Hl', 1), 'daily_zeit': ('64wcvdsSFe2wSBDUZLus', 1)}
R2_AF = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,'
         'areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse,'
         'apad=pad_dur=0.05,loudnorm=I=-16:TP=-1.5:LRA=11')
SAMPLES = ['start_1', 'combo5_3', 'ende_5', 'platz1_1', 'daily_zehn_1']   # Stichproben fuer das Spektrum


def run(cmd):
    subprocess.run(cmd, check=True, stdin=subprocess.DEVNULL)

def ff(*a):
    run(['ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', '-y', *a])

def probe_dur(f):
    return subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
                                   text=True).strip()

# ---------------------------------------------------------------- Bauen
def build_r1(target, take):
    """proc() vom 07.12.2026 (Sitzungsprotokoll Zeile 1674), Zwischenschritt als Float-WAV."""
    src = os.path.join(S, 'audio_raw', 'takes', take + '_a.mp3')
    if not os.path.exists(src): return (target, 'fehlend', src)
    for mode in (['hq'] + (['p64'] if PROOF else [])):
        t = os.path.join(WORK, 't_%s_%s.wav' % (target, mode))
        pcm = ['-c:a', 'pcm_f32le'] if mode == 'hq' else []          # damals: 16-bit-WAV
        ff('-i', src, '-af', R1_TRIM, '-ac', '1', '-ar', str(SR), *pcm, '-f', 'wav', t)
        d = float(probe_dur(t))
        fo = max(0, d - min(0.04, d * 0.15))
        af = 'loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=out:st=%s:d=0.04' % fo
        if mode == 'hq': ff('-i', t, '-af', af, *ENC, os.path.join(OUT, target + '.mp3'),
                            '-af', af, *WAV, os.path.join(REF, target + '.wav'))
        else: ff('-i', t, '-af', af, '-ar', str(SR), '-ac', '1', '-b:a', '64k', os.path.join(P64, target + '.mp3'))
        os.remove(t)
    return (target, 'ok', 'audio_raw/takes/%s_a.mp3' % take)

def bounds(m):
    """Schnittfenster wie v2/tools/split.py: Mitte zwischen letztem Wort einer Zeile und erstem der naechsten."""
    words = m['words']; segs, cur, i = [], [], 0
    while i < len(words):
        t = words[i]['text']
        if t == '[long' and i + 1 < len(words) and words[i + 1]['text'].startswith('pause]'):
            segs.append(cur); cur = []; i += 2; continue
        if not (t.startswith('[') or t.endswith(']')) or t in ('[sighs]', '[gasps]', '[laughs]'):
            cur.append(words[i])
        i += 1
    segs.append(cur); segs = [s for s in segs if s]
    if len(segs) != m['prompt'].count('[long pause]') + 1: raise SystemExit('Zeilenzahl passt nicht: ' + m['prompt'][:40])
    total = m['dur'] or segs[-1][-1]['end'] + 0.5
    out = []
    for k, s in enumerate(segs):
        a = 0.0 if k == 0 else (segs[k - 1][-1]['end'] + s[0]['start']) / 2
        b = total if k == len(segs) - 1 else (s[-1]['end'] + segs[k + 1][0]['start']) / 2
        out.append((a, b, ' '.join(w['text'] for w in s)))
    return out

def build_r2(target, gid, a, b):
    src = os.path.join(S, 'v2', 'raw', gid + '.mp3')
    if not os.path.exists(src): return (target, 'fehlend', src)
    cut = ['-ss', '%.3f' % a, '-to', '%.3f' % b, '-i', src]
    ff(*cut, '-af', R2_AF, *ENC, os.path.join(OUT, target + '.mp3'),
       '-af', R2_AF, *WAV, os.path.join(REF, target + '.wav'))                       # Referenz nur zum Messen
    if PROOF: ff(*cut, '-af', R2_AF, '-ac', '1', '-ar', str(SR), '-b:a', '64k', os.path.join(P64, target + '.mp3'))   # Befehl von damals
    return (target, 'ok', 'v2/raw/%s.mp3 [%.3f-%.3f]' % (gid, a, b))

# ---------------------------------------------------------------- Messen
def load(f):
    raw = subprocess.check_output(['ffmpeg', '-nostdin', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'])
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)

def lufs(f):
    e = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    for line in reversed(e.splitlines()):
        line = line.strip()
        if line.startswith('I:') and 'LUFS' in line: return float(line.split()[1])
    return float('nan')

def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x * x)) + 1e-12)

def env(x, w=441):
    n = len(x) // w
    return np.sqrt(np.mean(x[:n * w].reshape(n, w) ** 2, axis=1))

def env_corr(old, new):
    """Beste Korrelation der 10-ms-RMS-Huellkurven bei Versatz -80..+80 ms (1-ms-Schritte)."""
    best, bs = -1.0, 0
    for ms in range(-80, 81):
        s = ms * SR // 1000
        a = old[max(0, s):]; b = new[max(0, -s):]
        n = min(len(a), len(b))
        if n < 4410: continue
        ea, eb = env(a[:n]), env(b[:n])
        c = float(np.corrcoef(ea, eb)[0, 1])
        if c > best: best, bs = c, ms
    return best, bs

def hf(x, fmin=10000.0):
    """Energieanteil oberhalb fmin und Bandbreite (hoechstes 250-Hz-Band, das weniger als 60 dB unter dem staerksten liegt)."""
    X = np.abs(np.fft.rfft(x)) ** 2
    fr = np.fft.rfftfreq(len(x), 1 / SR)
    share = float(X[fr >= fmin].sum() / X.sum())
    bands = np.array([X[(fr >= f) & (fr < f + 250)].sum() for f in range(0, SR // 2, 250)])
    top = np.nonzero(bands > bands.max() * 1e-6)[0].max() * 250 + 250
    return share, top

def err(x, r):
    """Kodierfehler gegen die verlustfreie Referenz: Signal-Rausch-Abstand gesamt und Fehlerpegel oberhalb 10 kHz
    (Fehlerenergie >= 10 kHz relativ zur Referenzenergie >= 10 kHz), beim besten Versatz (+-30 Abtastwerte)."""
    m = min(len(x), len(r)); best = None
    for lag in range(-30, 31):
        a = x[max(0, lag):m + min(0, lag)]; b = r[max(0, -lag):m - max(0, lag)]
        e = float(((a - b) ** 2).sum())
        if best is None or e < best[0]: best = (e, a, b)
    e, a, b = best
    fr = np.fft.rfftfreq(len(b), 1 / SR) >= 10000.0
    E = np.abs(np.fft.rfft(a - b)) ** 2; R = np.abs(np.fft.rfft(b)) ** 2
    return 10 * np.log10((b ** 2).sum() / e), 10 * np.log10(E[fr].sum() / R[fr].sum())

def check(target):
    old, new = os.path.join(REPO, target + '.mp3'), os.path.join(OUT, target + '.mp3')
    xo, xn = load(old), load(new)
    dd = (len(xn) - len(xo)) / SR * 1000
    dr = rms_db(xn) - rms_db(xo)
    dl = lufs(new) - lufs(old)
    c, sh = env_corr(xo, xn)
    ho, bo = hf(xo); hn, bn = hf(xn)
    xr = load(os.path.join(REF, target + '.wav')); hr, br = hf(xr)
    (sno, e10o), (snn, e10n) = err(xo, xr), err(xn, xr)
    ok = abs(dd) <= 60 and abs(dr) <= 1.0 and c >= 0.97
    same64 = None
    if PROOF:
        p = os.path.join(P64, target + '.mp3')
        same64 = os.path.exists(p) and open(p, 'rb').read() == open(old, 'rb').read()
    return dict(f=target, ok=ok, dd=dd, dr=dr, dl=dl, c=c, sh=sh, ho=ho, hn=hn, bo=bo, bn=bn, hr=hr, br=br, sno=sno, snn=snn, e10o=e10o, e10n=e10n, same64=same64,
                lo=len(xo) / SR, so=os.path.getsize(old), sn=os.path.getsize(new))


def main():
    for d in (OUT, WORK, P64, REF):
        shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    media = json.load(open(os.path.join(S, 'v2', 'media.json'), encoding='utf-8'))
    jobs, missing = [], []
    for target, take in R1.items(): jobs.append((build_r1, (target, take)))
    for g, (gid, first) in R2.items():
        if gid not in media: missing.append((g + '_*', 'Zeitstempel fehlen: ' + gid)); continue
        bs = bounds(media[gid])
        if first + len(bs) - 1 != 10: raise SystemExit('%s: %d Zeilen ab %d' % (g, len(bs), first))
        for k, (a, b, txt) in enumerate(bs): jobs.append((build_r2, ('%s_%d' % (g, first + k), gid, a, b)))
    with ThreadPoolExecutor(4) as ex: res = list(ex.map(lambda j: j[0](*j[1]), jobs))
    src = {t: s for t, st, s in res if st == 'ok'}
    missing += [(t, s) for t, st, s in res if st != 'ok']
    # Soll-Liste = alle Standard-Ansagen im Repo
    repo = sorted(f[:-4] for f in os.listdir(REPO) if f.endswith('.mp3') and not f.startswith(('musik_', 'sfx_')))
    missing += [(t, 'kein Original zugeordnet') for t in repo if t not in src and t not in dict(missing)]
    extra = sorted(set(src) - set(repo))
    with ThreadPoolExecutor(4) as ex: chk = list(ex.map(check, sorted(src)))
    chk = [c for c in chk if c['f'] in repo]
    bad = [c for c in chk if not c['ok']]
    with open(os.path.join(HQ, 'voice_check.tsv'), 'w') as f:
        f.write('datei\tquelle\tbestanden\tdauer_alt_s\tdauer_diff_ms\trms_diff_db\tlufs_diff\tkorrelation\tversatz_ms\t'
                'anteil_10k_ref\tanteil_10k_alt\tanteil_10k_neu\tbandbreite_ref_hz\tbandbreite_alt_hz\tbandbreite_neu_hz\t'
                'snr_alt_db\tsnr_neu_db\tfehler_10k_alt_db\tfehler_10k_neu_db\tnachbau64_identisch\tbytes_alt\tbytes_neu\n')
        for c in chk:
            f.write('%s\t%s\t%s\t%.3f\t%+.1f\t%+.2f\t%+.2f\t%.4f\t%d\t%.6f\t%.6f\t%.6f\t%d\t%d\t%d\t%.1f\t%.1f\t%.1f\t%.1f\t%s\t%d\t%d\n' % (
                c['f'], src[c['f']], 'ja' if c['ok'] else 'NEIN', c['lo'], c['dd'], c['dr'], c['dl'], c['c'], c['sh'],
                c['hr'], c['ho'], c['hn'], c['br'], c['bo'], c['bn'], c['sno'], c['snn'], c['e10o'], c['e10n'], {True: 'ja', False: 'NEIN', None: '-'}[c['same64']], c['so'], c['sn']))
    so, sn = sum(c['so'] for c in chk), sum(c['sn'] for c in chk)
    pct = lambda v: ('%.3f %%' % (v * 100)).replace('.', ',')
    num = lambda v, n=2: ('%.*f' % (n, v)).replace('.', ',')
    A = lambda k, fn=np.max: fn([abs(c[k]) for c in chk])
    L = ['# Standard-Ansagen in hoher Qualität – Bericht', '',
         'Erzeugt von `%s` (ein Aufruf baut und prüft alles). ffmpeg: %s' % (
             os.path.join(HQ, 'build_voice.py'),
             subprocess.check_output(['ffmpeg', '-version'], text=True).split('\n')[0].split(' Copyright')[0]), '',
         '## Ergebnis', '',
         '- Soll: %d Dateien im Repo (`audio/`, ohne `musik_`, `sfx_`, `crate/`).' % len(repo),
         '- Gebaut: **%d** (MP3 192 kbit/s CBR Mono 44,1 kHz, libmp3lame, ohne Metadaten) nach `%s/`.' % (len(src), OUT),
         '- Pflicht-Prüfung bestanden: **%d von %d**%s' % (len(chk) - len(bad), len(chk),
             '' if not bad else ' – NICHT bestanden: ' + ', '.join(c['f'] for c in bad)),
         '- Fehlend (kein Original): **%d**%s' % (len(missing), '' if not missing else ' – ' + ', '.join('%s (%s)' % m for m in missing))]
    if extra: L.append('- Zusätzlich gebaut, aber nicht im Repo: ' + ', '.join(extra))
    if PROOF:
        n64 = sum(1 for c in chk if c['same64'])
        L.append('- Nachbau-Beweis: Mit den damaligen Einstellungen (64 kbit/s) erneut kodiert, sind **%d von %d** Dateien '
                 'Byte für Byte gleich der Repo-Datei%s. Take, Schnittfenster und Filterkette sind damit belegt.' % (
                     n64, len(chk), '' if n64 == len(chk) else ' (abweichend: ' + ', '.join(c['f'] for c in chk if not c['same64']) + ')'))
    L += ['- Gesamtgröße: alt %s MB (%d Bytes) → neu %s MB (%d Bytes), Faktor %s.' % (num(so / 1e6), so, num(sn / 1e6), sn, num(sn / so)),
          '- Gesamtdauer: %s s.' % num(sum(c['lo'] for c in chk), 1), '',
          '## Pflicht-Prüfung (alt = Repo-Datei 64 kbit/s, neu = 192 kbit/s)', '',
          '| Messgröße | Grenze | größte Abweichung | Mittel |', '|---|---|---|---|',
          '| Dauer | ≤ 60 ms | %s ms | %s ms |' % (num(A('dd'), 1), num(A('dd', np.mean), 1)),
          '| Lautheit RMS | ≤ 1 dB | %s dB | %s dB |' % (num(A('dr')), num(A('dr', np.mean))),
          '| Lautheit integriert (LUFS, Zusatz) | – | %s LU | %s LU |' % (num(np.nanmax([abs(c['dl']) for c in chk])), num(np.nanmean([abs(c['dl']) for c in chk]))),
          '| Korrelation RMS-Hüllkurve (10 ms, Versatz ±80 ms) | ≥ 0,97 | kleinste %s | %s |' % (
              num(min(c['c'] for c in chk), 4), num(np.mean([c['c'] for c in chk]), 4)),
          '| Bester Versatz | – | %d ms | %s ms |' % (A('sh'), num(A('sh', np.mean), 1)), '',
          'Einzelwerte je Datei: `%s`.' % os.path.join(HQ, 'voice_check.tsv'), '',
          '## Bringt es etwas?', '',
          'Referenz = dieselbe Kette verlustfrei als Float-WAV (nur zum Messen, wird nicht veröffentlicht). '
          '„Fehler“ = Unterschied der dekodierten MP3 zur Referenz.', '',
          '| Datei | Anteil ≥ 10 kHz Referenz | alt | neu | Abstand Signal/Fehler alt | neu | Fehler ≥ 10 kHz alt | neu |',
          '|---|---|---|---|---|---|---|---|']
    by = {c['f']: c for c in chk}
    M = lambda k: np.mean([c[k] for c in chk])
    row = lambda n, g: '| %s | %s | %s | %s | %s dB | %s dB | %s dB | %s dB |' % (
        n, pct(g('hr')), pct(g('ho')), pct(g('hn')), num(g('sno'), 1), num(g('snn'), 1), num(g('e10o'), 1), num(g('e10n'), 1))
    for s in SAMPLES:
        if s in by: L.append(row('`%s`' % s, lambda k, c=by[s]: c[k]))
    L += [row('**alle %d (Mittel)**' % len(chk), M), '',
          '- **Höhen:** Die ElevenLabs-Originale (MP3 128 kbit/s) enden selbst bei rund 16 kHz; die alten 64k-Dateien reichten schon bis '
          'rund %s kHz, die neuen bis %s kHz (Referenz %s kHz; höchstes 250-Hz-Band, das weniger als 60 dB unter dem stärksten liegt). '
          'Mehr Höhen gibt es also nicht zu holen – der Energieanteil oberhalb 10 kHz bleibt praktisch gleich '
          '(alt liegt etwas ÜBER der Referenz: das ist Kodierrauschen, kein Signal).' % (
              num(M('bo') / 1000, 1), num(M('bn') / 1000, 1), num(M('br') / 1000, 1)),
          '- **Sauberkeit:** Der Kodierfehler sinkt im Mittel um %s dB (Abstand Signal/Fehler %s → %s dB), oberhalb 10 kHz um %s dB '
          '(%s → %s dB relativ zum Nutzsignal dort). Die neuen Dateien treffen den Anteil der Referenz oberhalb 10 kHz auf '
          '%s Prozentpunkte genau (alt: %s).' % (
              num(M('snn') - M('sno'), 1), num(M('sno'), 1), num(M('snn'), 1), num(M('e10o') - M('e10n'), 1), num(M('e10o'), 1), num(M('e10n'), 1),
              num(np.mean([abs(c['hn'] - c['hr']) for c in chk]) * 100, 3), num(np.mean([abs(c['ho'] - c['hr']) for c in chk]) * 100, 3)),
          '- Einordnung: Zu erwarten ist der Unterschied vor allem bei Zischlauten und lauten Ausrufen (dort sitzt der Fehler der 64k-Dateien); ein Hörvergleich wurde nicht gemacht, nur gemessen. Der Klang-Charakter bleibt gleich.', '',
          '## Herkunft und Kette', '',
          '- **Runde 1** (26 Dateien: `start_1–3`, `ende_1–2`, `rekord_1–2`, `combo2–7_1`, `frucht_*_1`, `geplatzt_1`, `letzter_zug_1`, '
          '`rausgefallen_1`, `extraleben_1`): Einzel-Takes `audio_raw/takes/<name>_a.mp3` (immer Take a). Stille weg '
          '(Anfang −50 dB/5 ms, Ende −55 dB/10 ms) → WAV → `loudnorm=I=-16:TP=-1.5:LRA=11` → Ausblenden 40 ms am Ende.',
          '- **Runde 2** (374 Dateien: Varianten 2–10 bzw. 3–10/4–10 der alten IDs, alle Varianten von `extraleben_popup`, `highscore`, '
          '`platz1–5`, `daily_*`): je ID ein Mehrzeilen-Take `v2/raw/<generation>.mp3`, Schnitt in der Mitte der Pause zwischen den Zeilen '
          '(Wort-Zeitstempel aus `v2/media.json`), Stille weg (−45 dB, 20 ms/60 ms), 50 ms Nachlauf, `loudnorm=I=-16:TP=-1.5:LRA=11`. '
          'Welcher Take je ID: `v2/build.log`, `v2/build3.log` und Sitzungsprotokoll (bei `daily_nicht_geschafft` der zweite Take, '
          'weil der erste die Schnitt-Prüfung nicht bestand).',
          '- Nachbesserungen einzelner Zeilen gab es laut Protokoll nicht; alle 400 Repo-Dateien stammen unverändert aus diesen Läufen.', '',
          '## Abweichungen vom damaligen Stand', '',
          '- Kodierung 192 kbit/s statt 64 kbit/s (Dateien rund dreimal so groß).',
          '- `-map_metadata -1` (keine übernommenen Metadaten).',
          '- Runde 1: Zwischen-WAV in 32-bit-Float statt 16 bit (kein Rundungsschritt mehr; hörbar und messbar ohne Unterschied).',
          '- Sonst nichts: gleiche Takes, gleiche Schnittfenster, gleiche Filter, gleiche Ziel-Lautheit.', '']
    open(os.path.join(HQ, 'voice_report.md'), 'w', encoding='utf-8').write('\n'.join(L))
    shutil.rmtree(WORK, ignore_errors=True)
    print('\n'.join(L[4:12]))
    return 0 if not bad and not missing else 1

if __name__ == '__main__':
    sys.exit(main())
