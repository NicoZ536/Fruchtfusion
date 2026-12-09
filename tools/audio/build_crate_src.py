#!/usr/bin/env python3
"""Fruchtfusion – Quelldateien der Kisten-Sounds in bestmoeglicher Qualitaet neu bauen.

Vorbild:  /home/user/merge/audio_src/crate/<id>.(mp3|flac)   (37 Stueck, alle Mono)
Quellen:  crate_audio/sfx/kiste_<name>_<1..4>.mp3   ElevenLabs MP3 128 kbit/s Stereo (20 aeltere)
          crfx/raw/kiste_<name>_<1|2>.mp3           ElevenLabs MP3 128 kbit/s Stereo (14 neuere)
          crfx/suno/<name>_<1|2>.wav                Suno WAV 48 kHz Stereo            (3 Ebenen)
Ziel:     hq/crate_src/<id>.flac  (44,1 kHz, 24 Bit; Stereo, wenn L/R-Korrelation < 0,98, sonst Mono)

Die Verarbeitung ist je Gruppe exakt die aus dem Sitzungsprotokoll:
  A (08.12.2026 18:55, Zeile 12446): Take-Wahl per Punktzahl, Schnitt ab Einsatz - 5 ms, Laenge L (+5 ms),
     Ausblenden, Spitze der Mono-Summe -1,5 dBFS (RMS-Deckel -14 dB), damals MP3 80 kbit/s Mono.
     LAME nimmt bei 80 kbit/s den Pegel von sich aus um den Faktor 0,95 zurueck (-0,45 dB, nachgemessen:
     Sample-Zahl identisch, Projektion 0,947–0,951) – dieser Faktor ist hier eingerechnet, damit die neue
     Datei so laut ist wie die heutige.
  B (09.12.2026 11:38, Zeile 16644): fester Take/Ausschnitt, Hochpass 30 Hz, Ein-/Ausblenden,
     Spitze der Mono-Summe -1,5 dBFS (volumedetect, 0,1 dB), damals FLAC Mono.
  C (09.12.2026 13:20, Zeile 17765): Suno, Schnitt/Blenden/Crossfade in numpy, Spitze der Mono-Summe
     -3 / -2 / -1,5 dBFS, damals FLAC Mono.
Neu ist nur: kein Mono-Zwang, durchgehend 64-Bit-Float, eine einzige (verlustfreie) Kodierung am Ende.
Die Verstaerkung wird wie damals aus der MONO-Summe bestimmt und auf beide Kanaele gleich angewandt –
die Mono-Summe (L+R)/2 der neuen Datei entspricht so der heutigen Datei.

Spitze: Bei echtem Stereo sind die Kanaele einzeln oft lauter als ihre Summe. Liegt die Spitze
(True Peak, 4-fach ueberabgetastet) eines Kanals ueber -0,5 dBFS, wird zuerst die Verstaerkung um
hoechstens 0,3 dB zurueckgenommen (weniger, wenn die Lautheit sonst mehr als 0,4 dB unter der
heutigen laege); reicht das nicht, wird die Stereo-Breite (Seitensignal) so weit
verringert, bis es passt – die Mono-Summe und damit die Lautheit bleiben gleich. Bleibt dabei keine
Breite uebrig (L/R >= 0,98), wird Mono geschrieben. Zur Auswahl liegt fuer diese Faelle die Fassung
mit VOLLER Breite und dafuer weniger Pegel in hq/crate_src_vollstereo/ (wie bei build_sfx.py).

Der Take wird nicht geraten: jede heutige Datei wird gegen ALLE Kandidaten ihrer Gruppe korreliert
(Take + Versatz) und mit Protokoll/Nachrechnung verglichen.

Liest nur (Repo, Originale), schreibt nur nach hq/. Kein Netz.   Aufruf: python3 build_crate_src.py
"""
import glob
import json
import os
import re
import subprocess
import sys

import numpy as np

# Im Projekt: Originale in audio_src/crate_orig/ (crate_audio/sfx = 80 Takes der aelteren Sounds, crfx/raw = 26 Takes der neueren,
# crfx/suno = 6 Suno-Fassungen als FLAC), die frueheren Mono-Quelldateien als Vorbild fuer Schnitt und Lautheit in vorbild_mono/.
# Ausgabe nach $FF_OUT (sonst <tmp>/fruchtfusion_crate_hq)/crate_src; diese 37 FLAC gehoeren nach audio_src/crate/,
# danach node tools/build-crate-audio.js. Veroeffentlicht ist die Fassung crate_src/ (Mono-Summe = frueherer Pegel, damit die
# Mischung der Kisten-Inszenierung gleich bleibt), nicht crate_src_vollstereo/.
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
BASE = os.environ.get('FF_AUDIO_SRC') or os.path.join(ROOT, 'audio_src', 'crate_orig')
OLD = os.path.join(BASE, 'vorbild_mono')
SFX = os.path.join(BASE, 'crate_audio', 'sfx')
RAW = os.path.join(BASE, 'crfx', 'raw')
SUNO = os.path.join(BASE, 'crfx', 'suno')
HQ = os.environ.get('FF_OUT') or os.path.join(__import__('tempfile').gettempdir(), 'fruchtfusion_crate_hq')
OUT = os.path.join(HQ, 'crate_src')
ALT = os.path.join(HQ, 'crate_src_vollstereo')   # nur Auswahl-Fassungen, siehe Bericht
TMP = os.path.join(HQ, 'work', 'crate_tmp')
REPORT = os.path.join(HQ, 'crate_report.md')
SR = 44100

STEREO_CORR = 0.98     # darunter gilt der Ausschnitt als echtes Stereo
TOL_DUR = 0.002        # s
TOL_LOUD = 0.5         # dB
MIN_ENV = 0.97
PEAK_LIMIT = -0.5      # dBFS, True Peak je Kanal (4-fach ueberabgetastet; >= Abtastwert-Spitze)
MAX_TRIM = 0.30        # dB, so viel darf die Verstaerkung fuer die Spitze nachgeben
LAME_80K = 0.95        # Pegel-Faktor von LAME bei 80 kbit/s (steckt in den heutigen MP3 der Gruppe A)

# ---------------------------------------------------------------- Gruppe A: Zieldauern (Protokoll Zeile 12446)
T_A = {'kiste_landen': .6, 'kiste_tipp': .25, 'kiste_riss': .3, 'kiste_aufwertung_rare': .8, 'kiste_aufwertung_epic': 1.0,
       'kiste_aufwertung_legendary': 1.2, 'kiste_aufwertung_mythic': 1.5, 'kiste_aufladen': .6,
       'kiste_aufbruch_common': .8, 'kiste_aufbruch_rare': 1.0, 'kiste_aufbruch_epic': 1.3, 'kiste_aufbruch_legendary': 1.8,
       'kiste_aufbruch_mythic': 2.4, 'kiste_muenzregen': 1.2, 'kiste_zaehlen': .1, 'kiste_juwel': .8,
       'kiste_cosmetic_karte': .8, 'kiste_special_fanfare': 2.5, 'kiste_vorrat_voll': .6, 'kiste_bereit': .6}
# ---------------------------------------------------------------- Gruppe B: id quelle start dauer fadein fadeout (Zeile 16644)
T_B = [l.split() for l in '''kiste_fall kiste_fall_1 0 0.62 0.005 0.12
kiste_vorlauf kiste_vorlauf_1 0.30 0.74 0.08 0.012
kiste_einschlag kiste_einschlag_1 0 0.92 0.003 0.2
kiste_riser kiste_riser_1 0 1.12 0.05 0.03
kiste_riser_kurz kiste_riser_2 0 0.62 0.02 0.02
kiste_beben kiste_beben_2 0 0.88 0.02 0.2
kiste_blitz kiste_blitz_1 0 0.6 0.003 0.1
kiste_energie kiste_energie_2 0 0.5 0.004 0.28
kiste_herzschlag kiste_herzschlag_1 0 0.9 0.003 0.3
kiste_explosion kiste_explosion_1 0 0.5 0.002 0.1
kiste_scherben kiste_scherben_2 0 0.7 0.003 0.12
kiste_lichtstrahl kiste_lichtstrahl_2 0 0.7 0.004 0.15
kiste_feuerwerk kiste_feuerwerk_1 0.62 3.0 0.02 0.5
kiste_banner kiste_banner_2 0 0.62 0.002 0.1'''.split('\n')]
# ---------------------------------------------------------------- Gruppe C: Suno (Zeile 17765)
T_C = {'kiste_spannung': ('spannung_2', 0.0), 'kiste_trommelwirbel': ('trommel_1', 2.0), 'kiste_chor': ('chor_2', 0.45)}
LOOPS = ('kiste_spannung', 'kiste_trommelwirbel')
INSTANT = ('kiste_tipp', 'kiste_zaehlen', 'kiste_riss')


# ================================================================ Hilfen
def run(args, **kw):
    return subprocess.run(args, capture_output=True, **kw)


def dec(path, ch=None, pre=(), af=None, post=(), dtype='f64le'):
    """Dekodiert mit ffmpeg nach float (n, Kanaele). ch=None: Kanaele des Originals; ch=1: Mono-Summe (L+R)/2.
    Achtung: ffmpeg -ac 1 mit Float-Ausgabe summiert Stereo mit je 0,707 (= +3 dB gegen (L+R)/2, nachgemessen);
    nur bei Ganzzahl-Ausgabe (wie den damaligen 16-Bit-Zwischendateien) sind es je 0,5. Darum hier ausdruecklich pan."""
    src_ch = int(run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels',
                      '-of', 'csv=p=0', path], text=True).stdout.strip())
    nch = ch or src_ch
    if ch == 1 and src_ch == 2:
        af = (af + ',' if af else '') + 'pan=mono|c0=0.5*c0+0.5*c1'
    elif ch and ch != src_ch:
        raise ValueError('Kanalzahl: ' + path)
    a = ['ffmpeg', '-nostdin', '-v', 'error', *pre, '-i', path, *post]
    if af:
        a += ['-af', af]
    a += ['-ar', str(SR), '-f', dtype, '-']
    r = run(a)
    if r.returncode:
        raise RuntimeError(r.stderr.decode()[-400:])
    x = np.frombuffer(r.stdout, np.float64 if dtype == 'f64le' else np.float32)
    return x.reshape(-1, nch)


def db(v):
    return 20 * np.log10(max(float(v), 1e-12))


def rms_db(x):
    return db(np.sqrt(np.mean(np.asarray(x, np.float64) ** 2)))


def mono(x):
    return x.mean(axis=1)


def lr_corr(x):
    if x.shape[1] < 2:
        return 1.0
    l, r = x[:, 0], x[:, 1]
    d = np.sqrt((l * l).sum() * (r * r).sum())
    return float((l * r).sum() / d) if d > 0 else 1.0


def oversample(x, k=4):
    """bandbegrenzt k-fach ueberabtasten (FFT), je Kanal"""
    n = len(x)
    X = np.fft.rfft(x, axis=0)
    Y = np.zeros((n * k // 2 + 1, x.shape[1]), complex)
    Y[:len(X)] = X
    return np.fft.irfft(Y, n * k, axis=0) * k


def tp_db(x):
    return db(max(np.abs(oversample(x)).max(), np.abs(x).max()))


def fit_peak(y, max_trim=MAX_TRIM):
    """y = Stereo mit der Verstaerkung von damals. Liefert (Signal, Nachgeben in dB, Breite 0..1, TP bei voller Breite)."""
    lim = 10 ** (PEAK_LIMIT / 20)
    yo = oversample(y)
    full = max(np.abs(yo).max(), np.abs(y).max())
    if full <= lim:
        return y, 0.0, 1.0, db(full)
    need = db(full) - PEAK_LIMIT
    if need <= max_trim:
        t = np.ceil(need * 100) / 100
        return y * 10 ** (-t / 20), t, 1.0, db(full)
    if y.shape[1] == 1:
        return y * 10 ** (-max_trim / 20), max_trim, 1.0, db(full)      # Mono: mehr geht nicht (wird gemeldet)
    g = 10 ** (-max_trim / 20)
    M, S = (y[:, 0] + y[:, 1]) / 2, (y[:, 0] - y[:, 1]) / 2
    Mo, So = (yo[:, 0] + yo[:, 1]) / 2, (yo[:, 0] - yo[:, 1]) / 2
    for w in np.arange(0.99, -0.001, -0.01):
        pk = max(np.abs(Mo + w * So).max(), np.abs(Mo - w * So).max(), np.abs(M + w * S).max(), np.abs(M - w * S).max()) * g
        if pk <= lim:
            break
    w = max(0.0, float(w))
    return np.stack([M + w * S, M - w * S], axis=1) * g, max_trim, w, db(full)


def envelope(x, win=441, hop=220):
    n = 1 + max(0, (len(x) - win)) // hop
    idx = np.arange(n)[:, None] * hop + np.arange(win)[None, :]
    idx = np.minimum(idx, len(x) - 1)
    return np.sqrt((x[idx] ** 2).mean(1))


def env_corr(a, b):
    n = min(len(a), len(b))
    ea, eb = envelope(a[:n]), envelope(b[:n])
    if ea.std() == 0 or eb.std() == 0:
        return 0.0
    return float(np.corrcoef(ea, eb)[0, 1])


def xcorr(y, x):
    """Beste Lage von y (heutige Datei) in x (Kandidat): (Korrelation, Versatz in Abtastwerten).
    Normiert auf die Energie des jeweils ueberdeckten Kandidaten-Abschnitts."""
    n, m = len(y), len(x)
    N = 1 << int(np.ceil(np.log2(n + m)))
    cc = np.fft.irfft(np.fft.rfft(x, N) * np.conj(np.fft.rfft(y, N)), N)[:m]
    cs = np.concatenate([[0.0], np.cumsum(x * x)])
    hi = np.minimum(np.arange(m) + n, m)
    e = np.sqrt(np.maximum(cs[hi] - cs[:m], 1e-12) * max((y * y).sum(), 1e-12))
    c = cc / np.maximum(e, 1e-6)
    c[(hi - np.arange(m)) < min(n, m) * 0.5] = 0          # mindestens halbe Ueberdeckung
    k = int(np.argmax(c))
    return float(c[k]), k


def sample_corr(a, b):
    n = min(len(a), len(b))
    d = np.sqrt((a[:n] ** 2).sum() * (b[:n] ** 2).sum())
    return float((a[:n] * b[:n]).sum() / d) if d > 0 else 0.0


def onset(x, rel_db=-30):
    """erster Abtastwert ueber Spitze + rel_db (Sekunden)"""
    a = np.abs(x)
    return int(np.argmax(a > a.max() * 10 ** (rel_db / 20))) / SR


def write_flac(path, x):
    """24-Bit-FLAC, selbst gerundet (ffmpeg wuerde s32 -> 24 Bit abschneiden); prueft verlustfrei zurueck."""
    if np.abs(x).max() >= 1.0:
        raise RuntimeError('Uebersteuerung: ' + path)
    q = np.round(x * 8388608.0).clip(-8388608, 8388607).astype(np.int32)
    r = run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 's32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-',
             '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact',
             '-c:a', 'flac', '-sample_fmt', 's32', '-bits_per_raw_sample', '24', '-compression_level', '8', path],
            input=(q << 8).astype('<i4').tobytes())
    if r.returncode:
        raise RuntimeError(r.stderr.decode()[-400:])
    back = np.frombuffer(run(['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-f', 's32le', '-']).stdout, '<i4').reshape(-1, x.shape[1])
    if back.shape != q.shape or not np.array_equal(back >> 8, q):
        raise RuntimeError('FLAC nicht verlustfrei: ' + path)
    return q.astype(np.float64) / 8388608.0


def old_file(id_):
    for e in ('flac', 'wav', 'mp3'):
        p = os.path.join(OLD, id_ + '.' + e)
        if os.path.exists(p):
            return p
    raise FileNotFoundError(id_)


# ================================================================ Gruppe A (20 aeltere, damals MP3 80k Mono)
def load32(f):       # wie damals: Mono, float32
    return np.frombuffer(run(['ffmpeg', '-v', 'quiet', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']).stdout, np.float32)


def pick_a(k, t):
    """Take-Wahl und Schnittwerte – woertlich die Rechnung vom 08.12.2026."""
    sr = SR
    best = None
    for f in sorted(glob.glob(os.path.join(SFX, k + '_[1-4].mp3'))):
        x = load32(f); w = int(sr * .01); n = len(x) // w
        if n == 0:
            continue
        rms = np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1) + 1e-12); dbv = 20 * np.log10(rms); pk = dbv.max()
        on = np.where(dbv > max(pk - 38, -50))[0]
        s, e = on[0] * w / sr, (on[-1] + 1) * w / sr; eff = e - s
        score = abs(np.log(max(eff, .03) / t)) + (0.6 if pk < -24 else 0) + (0.4 if eff > t * 2.5 else 0)
        if best is None or score < best[0]:
            best = (score, f, s, e, pk, eff)
    sc, f, s, e, pk, eff = best
    L = min(e - s, max(t * 1.6, t + .25)); fade = min(.3, max(.03, L * .2))
    a = max(0, s - .005)
    return f, a, L, fade


def build_a(k):
    f, a, L, fade = pick_a(k, T_A[k])
    af = f'afade=t=out:st={max(0, L - fade):.3f}:d={fade:.3f}'
    cut = ['-ss', f'{a:.3f}', '-t', f'{L + .005:.3f}']
    # 1) wie damals: Mono, 16 Bit -> daraus die Verstaerkung
    tmp = os.path.join(TMP, k + '_mono16.wav')
    run(['ffmpeg', '-v', 'quiet', '-y', '-i', f, *cut, '-ac', '1', '-ar', str(SR), '-af', af, tmp])
    y = load32(tmp); g = 10 ** (-1.5 / 20) / max(1e-6, np.abs(y).max())
    rmsdb = 20 * np.log10(np.sqrt((y ** 2).mean()) * g + 1e-12)
    if rmsdb > -14:
        g *= 10 ** ((-14 - rmsdb) / 20)
    g = float(f'{g:.4f}')                                  # damals volume={g:.4f}
    os.remove(tmp)
    # 2) dasselbe in Stereo und 64-Bit-Float (gleiche Optionen, nur ohne -ac 1)
    x = dec(f, post=cut, af='aformat=sample_fmts=dblp,' + af)
    replica = sample_corr(mono(x), y.astype(np.float64)) if len(y) == len(x) else 0.0
    info = dict(src=os.path.relpath(f, BASE), take=os.path.basename(f), start=a, L=L, fade=fade, gain_db=db(g * LAME_80K),
                replica=replica, over=db(np.abs(mono(x)).max()), note=f'ab {a:.3f} s, {L + .005:.3f} s, aus {fade:.2f} s')
    return x * (g * LAME_80K), info, a


# ================================================================ Gruppe B (14 neuere, damals FLAC Mono)
def build_b(row):
    k, src, ss, du, fi, fo = row
    f = os.path.join(RAW, src + '.mp3')
    st = eval(f'{du}-{fo}')                                 # damals: python3 -c "print($du-$fo)"
    af = f'highpass=f=30,afade=t=in:d={fi},afade=t=out:st={st}:d={fo}'
    pre = ['-ss', ss, '-t', du]
    tmp = os.path.join(TMP, k + '_mono16.wav')
    run(['ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', '-y', *pre, '-i', f, '-af', af, '-ac', '1', '-ar', str(SR), '-f', 'wav', tmp])
    vd = run(['ffmpeg', '-nostdin', '-hide_banner', '-i', tmp, '-af', 'volumedetect', '-f', 'null', '-'], text=True).stderr
    pk = float(re.search(r'max_volume: (-?[\d.]+) dB', vd).group(1))
    g_db = round(-1.5 - pk, 2)
    y = dec(tmp, ch=1)[:, 0]
    os.remove(tmp)
    x = dec(f, pre=pre, af='aformat=sample_fmts=dblp,' + af)
    replica = sample_corr(mono(x), y) if len(y) == len(x) else 0.0
    info = dict(src=os.path.relpath(f, BASE), take=src + '.mp3', start=float(ss), gain_db=g_db, replica=replica, over=db(np.abs(mono(x)).max()),
                note=f'{ss}–{float(ss) + float(du):g} s, HP 30 Hz, ein {fi} s, aus {fo} s')
    return x * 10 ** (g_db / 20), info, float(ss)


# ================================================================ Gruppe C (Suno, damals FLAC Mono)
def build_c(k):
    src, start = T_C[k]
    f = os.path.join(SUNO, src + '.flac')
    x = dec(f)                                              # 48 kHz -> 44,1 kHz wie damals (ffmpeg -ar 44100), aber Stereo
    if k == 'kiste_spannung':
        # Variante 2, genau 16 s (8 Takte bei 120 BPM); Naht: letzte 12 ms ausblenden, Anfang 2 ms einblenden
        L = 16 * SR; y = x[:L].copy(); n = int(0.012 * SR); y[-n:] *= (np.linspace(1, 0, n) ** 2)[:, None]
        m = int(0.002 * SR); y[:m] *= np.linspace(0, 1, m)[:, None]
        peak_db = -3.0; note = '0–16 s, Ende 12 ms aus, Anfang 2 ms ein'
    elif k == 'kiste_trommelwirbel':
        # Variante 1, 4 s ab 2,0 s; Ende weich in den Abschnitt VOR dem Anfang ueberblendet -> nahtlos
        a = int(2.0 * SR); L = int(4.0 * SR); xf = int(0.25 * SR); y = x[a:a + L].copy()
        w = np.linspace(0, 1, xf); w = (np.sin(w * np.pi / 2) ** 2)[:, None]
        y[-xf:] = y[-xf:] * (1 - w) + x[a - xf:a] * w
        peak_db = -2.0; note = '2,0–6,0 s, letzte 0,25 s in 1,75–2,0 s überblendet'
    else:
        # Chor: Variante 2, 0,45–3,9 s, kurzer Einsatz, langes Ausklingen
        a = int(0.45 * SR); b = int(3.9 * SR); y = x[a:b].copy(); fi = int(0.08 * SR); fo = int(1.3 * SR)
        y[:fi] *= np.linspace(0, 1, fi)[:, None]; y[-fo:] *= (np.linspace(1, 0, fo) ** 1.5)[:, None]
        peak_db = -1.5; note = '0,45–3,9 s, ein 0,08 s, aus 1,3 s'
    g = 10 ** (peak_db / 20) / max(1e-9, np.abs(mono(y)).max())   # Spitze der Mono-Summe, wie damals
    info = dict(src=os.path.relpath(f, BASE), take=src + '.flac', start=start, gain_db=db(g), replica=1.0, note=note)
    return y * g, info, start


# ================================================================ Messung: welcher Take steckt in der heutigen Datei?
def measure_take(old_m, cands):
    res = []
    for name, x in cands.items():
        c, lag = xcorr(old_m, x)
        res.append((c, name, lag))
    res.sort(reverse=True)
    return res


def seam(y):
    """Sprung Ende -> Anfang im Vergleich zu den Nachbar-Differenzen (64 Abtastwerte beidseits der Naht)."""
    j = float(np.abs(y[0] - y[-1]).max())
    nb = float(max(np.abs(np.diff(y[:65], axis=0)).max(), np.abs(np.diff(y[-65:], axis=0)).max()))
    return j, nb, float(np.abs(np.diff(y, axis=0)).max())


def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True); os.makedirs(ALT, exist_ok=True)
    for f in glob.glob(os.path.join(ALT, '*.flac')) + glob.glob(os.path.join(OUT, '*.flac')):
        os.remove(f)
    ids_old = sorted(os.path.splitext(f)[0] for f in os.listdir(OLD))
    jobs = [(k, 'A') for k in T_A] + [(r[0], 'B') for r in T_B] + [(k, 'C') for k in T_C]
    assert sorted(k for k, _ in jobs) == ids_old, 'ID-Liste passt nicht zum Repo'
    auswahl = json.load(open(os.path.join(BASE, 'crate_audio', 'auswahl.json')))

    print('Kandidaten laden …', flush=True)
    cand = {
        'A': {os.path.basename(f): dec(f, ch=1)[:, 0] for f in sorted(glob.glob(os.path.join(SFX, '*.mp3')))},
        # Gruppe B wurde mit Hochpass 30 Hz gebaut – die Kandidaten fuer die Messung auch (sonst stoert der Tiefbass)
        'B': {os.path.basename(f): dec(f, ch=1, af='highpass=f=30')[:, 0] for f in sorted(glob.glob(os.path.join(RAW, '*.mp3')))},
        'C': {os.path.basename(f): dec(f, ch=1)[:, 0] for f in sorted(glob.glob(os.path.join(SUNO, '*.flac')))},
    }
    print({g: len(c) for g, c in cand.items()})

    rows, kept, problems = [], [], []
    for k, grp in jobs:
        op = old_file(k)
        old = dec(op, ch=1)[:, 0]
        # ---- 1. Take messen
        meas = measure_take(old, cand[grp])
        c1, take_m, lag_m = meas[0]
        c2 = meas[1][0]
        # ---- 2. nachbauen
        try:
            if grp == 'A':
                y, info, start = build_a(k)
                if auswahl[k]['variante'] != info['take'] or abs(auswahl[k]['dauer'] - round(info['L'], 2)) > 1e-9:
                    raise RuntimeError(f'auswahl.json weicht ab: {auswahl[k]} / {info["take"]} {info["L"]:.2f}')
            elif grp == 'B':
                y, info, start = build_b(next(r for r in T_B if r[0] == k))
            else:
                y, info, start = build_c(k)
            ok_take = take_m == info['take'] and abs(lag_m / SR - start) <= 0.003
            if not ok_take:
                raise RuntimeError(f'Messung ({take_m} @ {lag_m / SR:.3f} s, r={c1:.3f}) passt nicht zum Protokoll ({info["take"]} @ {start:.3f} s)')
        except Exception as ex:                                # nicht rekonstruierbar -> unveraendert uebernehmen
            problems.append(f'{k}: {ex}')
            y, info = old[:, None].copy(), dict(src='(heutige Datei)', take='–', gain_db=0.0, replica=0.0, note='unverändert übernommen')
            kept.append(k)

        # ---- Stereo oder Mono, Spitze
        lr = lr_corr(y)
        stereo = y.shape[1] == 2 and lr < STEREO_CORR
        y0 = y
        trim, width, tp_full, alt, to_mono = 0.0, 1.0, None, None, False
        # Nachgeben fuer die Spitze nur so weit, dass die Mono-Summe hoechstens 0,4 dB unter der heutigen Datei liegt
        max_trim = float(np.floor(np.clip(rms_db(mono(y0)) - rms_db(old) + 0.4, 0, MAX_TRIM) * 100) / 100)
        if stereo:
            y, trim, width, tp_full = fit_peak(y0, max_trim)
            if width < 1.0:
                if lr_corr(y) >= STEREO_CORR:                  # keine Breite uebrig -> Mono, ohne Nachgeben
                    stereo, to_mono = False, True
                # Auswahl-Fassung: volle Breite, Pegel so weit zurueck, dass die Spitze passt
                cut = np.ceil((tp_full - PEAK_LIMIT) * 100) / 100
                write_flac(os.path.join(ALT, k + '.flac'), y0 * 10 ** (-cut / 20))
                alt = dict(cut=cut, st=rms_db(np.sqrt((y0 ** 2).mean(axis=1))) - cut, lr=lr)
        if not stereo:
            y, trim, _, _ = fit_peak(mono(y0)[:, None], max_trim)
        written = write_flac(os.path.join(OUT, k + '.flac'), y)

        # ---- 3. Pflicht-Pruefung gegen die heutige Datei
        nm = mono(written)
        d_old, d_new = len(old) / SR, len(nm) / SR
        l_old, l_new = rms_db(old), rms_db(nm)
        ec = env_corr(old, nm)
        sc = sample_corr(old, nm)
        _, lag = xcorr(old, np.concatenate([np.zeros(2205), nm, np.zeros(2205)]))
        lag -= 2205
        pk_new, pk_old = tp_db(written), tp_db(old[:, None])
        lr_new = lr_corr(written)
        n = min(len(old), len(nm))
        resid = rms_db(old[:n] - nm[:n]) - l_old if n else 0.0
        st_gain = rms_db(np.sqrt((written ** 2).mean(axis=1))) - l_old     # Stereo-Wiedergabe gegen heutige Datei auf beiden Kanaelen
        proj = db((old[:n] * nm[:n]).sum() / max((nm[:n] ** 2).sum(), 1e-12))  # Anteil der neuen Wellenform in der heutigen Datei
        e = int(0.002 * SR)
        end_old, end_new = rms_db(old[-e:]) - db(np.abs(old).max()), rms_db(nm[-e:]) - db(np.abs(nm).max())
        if alt:
            alt['st'] -= l_old
        chk = []
        if k in LOOPS:
            if len(nm) != len(old):
                chk.append(f'Schleifenlänge {len(nm)} ≠ {len(old)}')
            j, nb, mx = seam(written)
            jo, nbo, _ = seam(old[:, None])
            info['seam'] = f'Sprung {j:.5f} (Nachbarn {nb:.5f}, größter innen {mx:.3f}); alt {jo:.5f}/{nbo:.5f}'
            if j > max(nb, 1e-4):
                chk.append('Naht: Sprung größer als Nachbar-Differenzen')
        elif abs(d_new - d_old) > TOL_DUR:
            chk.append(f'Dauer {d_new:.4f} ≠ {d_old:.4f}')
        if k in INSTANT:
            o_old, o_new = onset(old), onset(nm)
            info['onset'] = f'Einsatz alt {o_old * 1000:.1f} ms / neu {o_new * 1000:.1f} ms'
            if o_new > o_old + 0.001:
                chk.append('setzt später ein')
        if abs(l_new - l_old) > TOL_LOUD:
            chk.append(f'Lautheit {l_new - l_old:+.2f} dB')
        if ec < MIN_ENV:
            chk.append(f'Hüllkurve {ec:.3f}')
        if abs(lag) > 2:
            chk.append(f'Versatz {lag} Abtastwerte')
        if pk_new > PEAK_LIMIT:
            chk.append(f'Spitze {pk_new:+.2f} dBFS (alt {pk_old:+.2f})')
        rows.append(dict(id=k, grp=grp, old=os.path.basename(op), info=info, take_m=take_m, lag_m=lag_m / SR, c1=c1, c2=c2,
                         stereo=stereo, lr=lr, lr_new=lr_new, trim=trim, width=width, tp_full=tp_full, alt=alt, to_mono=to_mono, proj=proj,
                         end_old=end_old, end_new=end_new, d_old=d_old, d_new=d_new, n_old=len(old), n_new=len(nm), l_old=l_old, l_new=l_new,
                         ec=ec, sc=sc, lag=lag, pk_new=pk_new, pk_old=pk_old, resid=resid, st_gain=st_gain, chk=chk))
        print(f'{k:27s} {grp} {info["take"]:32s} mess {take_m:32s} r={c1:.3f}/{c2:.3f} @{lag_m / SR:6.3f}s  '
              f'{"ST" if stereo else "MO"} lr={lr:+.3f} w={width:.2f} trim={trim:.2f}  {d_old:.4f}/{d_new:.4f}s  {l_old:6.2f}/{l_new:6.2f} dB  env={ec:.4f} smp={sc:.4f} '
              f'lag={lag:+d} tp={pk_new:+.2f} (alt {pk_old:+.2f}) dSt={st_gain:+.2f} rest={resid:.0f} dB proj={proj:+.2f} repl={info["replica"]:.5f} '
              f'{"OK" if not chk else "!! " + "; ".join(chk)}', flush=True)

    # ---------------------------------------------------------------- Bericht
    n_st = sum(r['stereo'] for r in rows)
    bad = [r for r in rows if r['chk']]
    def chan(r):
        if r['stereo']:
            return 'Stereo' + (f', Breite {r["width"] * 100:.0f} %' if r['width'] < 1 else '')
        return 'Mono' + (' (Breite nicht haltbar)' if r['to_mono'] else '')
    L = ['# Kisten-Sounds: Quelldateien neu aus den Originalen (FLAC 44,1 kHz / 24 Bit)', '',
         f'Erzeugt von `{os.path.join(HQ, "build_crate_src.py")}` → `{OUT}/<id>.flac` (wiederholbar, liest nur).', '',
         f'- **{len(rows) - len(kept)} von {len(rows)}** neu aus dem Original gebaut, **{len(kept)}** unverändert übernommen'
         + (f' ({", ".join(kept)})' if kept else '') + '.',
         f'- **{n_st} Stereo**, **{len(rows) - n_st} Mono** (Stereo, wenn die L/R-Korrelation des verwendeten Ausschnitts < {STEREO_CORR} ist).',
         f'- Pflicht-Prüfung (Mono-Summe neu gegen heutige Datei): Dauer ±{TOL_DUR * 1000:.0f} ms (Schleifen samplegenau), RMS ±{TOL_LOUD} dB, '
         f'Hüllkurven-Korrelation ≥ {MIN_ENV}, Spitze ≤ {PEAK_LIMIT} dBFS (True Peak je Kanal, 4-fach überabgetastet), Versatz 0: '
         f'**{len(rows) - len(bad)} bestanden, {len(bad)} mit Hinweis**.',
         '- Take je ID **gemessen** (heutige Datei gegen alle Kandidaten der Gruppe korreliert: 80 / 26 / 6 Dateien; Lage des Maximums = Schnittbeginn) '
         'und mit Protokoll, `auswahl.json` und Nachrechnung abgeglichen – alle stimmen überein, sofern unten nichts anderes steht.',
         '- Verarbeitung = die Befehle aus dem Sitzungsprotokoll (Gruppe A: Zeile 12446, B: 16644, C: 17765), nur ohne Mono-Zwang, in 64-Bit-Float '
         'und mit einer einzigen verlustfreien Kodierung. Verstärkung wie damals aus der Mono-Summe; Gruppe A zusätzlich × 0,95 '
         '(so viel nimmt LAME bei 80 kbit/s von sich aus weg – steckt in den heutigen MP3).', '',
         'Spalten: L/R = Korrelation der Kanäle im verwendeten Ausschnitt des Originals. Korr. = für die Spitze zurückgenommene Verstärkung. '
         'RMS/Hüllkurve/Wellenform = Mono-Summe der neuen Datei gegen die heutige. Δ Stereo = Pegel bei Stereo-Wiedergabe gegenüber der heutigen '
         'Mono-Datei auf beiden Lautsprechern (nur zur Einordnung). Take-Messung = Korrelation bester / zweitbester Kandidat.', '',
         '| ID | Original (Take, Ausschnitt) | Kanäle | L/R | Korr. dB | Dauer alt / neu (s) | RMS alt / neu (dB) | Δ dB | Hüllkurve | Wellenform | Spitze neu (alt) dBTP | Δ Stereo dB | Take-Messung | Hinweis |',
         '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|']
    for r in rows:
        i = r['info']
        L.append(f'| `{r["id"]}` | {i["take"]} – {i["note"]} | {chan(r)} | {r["lr"]:.3f} | {-r["trim"]:.2f} | '
                 f'{r["d_old"]:.4f} / {r["d_new"]:.4f} | {r["l_old"]:.2f} / {r["l_new"]:.2f} | {r["l_new"] - r["l_old"]:+.2f} | {r["ec"]:.4f} | {r["sc"]:.4f} | '
                 f'{r["pk_new"]:.2f} ({r["pk_old"]:.2f}) | {r["st_gain"]:+.2f} | {r["c1"]:.3f} / {r["c2"]:.3f} @ {r["lag_m"]:.3f} s | {"; ".join(r["chk"]) or "–"} |')
    L += ['', '## Schleifen und Sofort-Einsatz', '']
    for r in rows:
        if 'seam' in r['info']:
            L.append(f'- `{r["id"]}`: {r["n_new"]} Abtastwerte (heute {r["n_old"]}), Naht Ende→Anfang: {r["info"]["seam"]}.')
    for r in rows:
        if 'onset' in r['info']:
            L.append(f'- `{r["id"]}`: {r["info"]["onset"]} (erster Abtastwert über −30 dB unter der Spitze), Versatz der Wellenform {r["lag"]} Abtastwerte.')
    red = [r for r in rows if r['alt']]
    L += ['', '## Stereo-Breite und Spitze', '',
          'Bei echtem Stereo sind die Kanäle einzeln lauter als ihre Summe; die damalige Verstärkung (Spitze der MONO-Summe auf −1,5 dBFS) '
          f'würde einzelne Kanäle übersteuern. Regel: erst höchstens {MAX_TRIM} dB nachgeben, dann das Seitensignal (Breite) verringern, bis die Spitze '
          f'bei {PEAK_LIMIT} dBFS liegt – die Mono-Summe und damit die Lautheit bleiben erhalten. In `crate_src/` liegt diese Fassung (besteht alle Prüfungen). '
          f'Zur Auswahl liegt in `{ALT}/` für die {len(red)} betroffenen IDs die Fassung mit **voller Breite**, dafür leiser '
          '(besteht die Lautheits-Prüfung der Mono-Summe nicht, wenn mehr als 0,5 dB).', '',
          '| ID | L/R Original | Spitze bei voller Breite und alter Verstärkung (dBTP) | in crate_src/ | volle Breite: Mono-Summe leiser um | volle Breite: Δ Stereo |',
          '|---|---|---|---|---|---|']
    for r in red:
        L.append(f'| `{r["id"]}` | {r["lr"]:.3f} | {r["tp_full"]:+.2f} | {chan(r)} (L/R neu {r["lr_new"]:.3f}) | {r["alt"]["cut"]:.2f} dB | {r["alt"]["st"]:+.2f} dB |')
    L += ['', '## Rest und Pegel gegen die heutige Datei', '',
          '„Rest“ = Differenz (heutige Datei − Mono-Summe neu) relativ zum Pegel der heutigen Datei; „Pegel“ = Anteil der neuen Wellenform in der heutigen '
          '(Projektion). Bei den FLAC-Vorbildern (Gruppen B, C) ist der Rest nur Rundung bzw. die zurückgenommene Verstärkung; bei den MP3-Vorbildern '
          '(Gruppe A) ist es der Kodierfehler der 80-kbit/s-Datei (fehlende Höhen, Rauschen) – daher misst die neue Datei dort im RMS bis zu einige '
          'Zehntel dB mehr als die heutige, obwohl die Verstärkung dieselbe ist.', '',
          '| ID | Gruppe | Rest dB | Pegel dB | Ende alt / neu (letzte 2 ms, dB unter Spitze) |', '|---|---|---|---|---|']
    for r in rows:
        L.append(f'| `{r["id"]}` | {r["grp"]} | {r["resid"]:.0f} | {r["proj"]:+.2f} | {r["end_old"]:.0f} / {r["end_new"]:.0f} |')
    L += ['', '## Wichtig für `tools/build-crate-audio.js`', '',
          'Das Werkzeug dekodiert heute mit `ffmpeg … -f f32le -ac 1`. Bei Float-Ausgabe summiert ffmpeg Stereo mit je 0,707 statt 0,5 '
          '(nachgemessen: Faktor 1,4142 gegen (L+R)/2). Mit den neuen Stereo-Quellen wären diese Klänge in der Mono-Sammeldatei dadurch **+3,0 dB lauter** '
          'und könnten übersteuern. Entweder die Sammeldatei in Stereo bauen (Quellen unverändert übernehmen, Mono-Quellen auf beide Kanäle) '
          'oder für Mono ausdrücklich `-af pan=mono|c0=0.5*c0+0.5*c1` statt `-ac 1` verwenden – dann entspricht jede Quelle wieder der heutigen. '
          'Die bisherigen Quellen waren alle Mono, darum fiel das nie auf.']
    ov = [r for r in rows if r['info'].get('over', -1) > 0.005]
    if ov:
        L += ['', '## Damalige Zwischendatei übersteuert', '',
              'Bei diesen IDs lag die Mono-Summe des Ausschnitts vor der Verstärkung über 0 dBFS; die damalige 16-Bit-Zwischendatei hat die Spitzen '
              'gekappt (und die Verstärkung wurde an der gekappten Spitze bemessen). Die neue Datei rechnet in Float und enthält die Spitzen ungekappt – '
              'gleiche Verstärkung, gleiche Lautheit, nur die Spitze der Mono-Summe liegt entsprechend über −1,5 dBFS.', '']
        L += [f'- `{r["id"]}`: +{r["info"]["over"]:.2f} dB über Vollaussteuerung (Rest gegen heute {r["resid"]:.0f} dB)' for r in ov]
    if problems:
        L += ['', '## Nicht rekonstruierbar', ''] + ['- ' + p for p in problems]
    open(REPORT, 'w').write('\n'.join(L) + '\n')
    print(f'\n{len(rows) - len(kept)} neu, {len(kept)} übernommen, {n_st} Stereo / {len(rows) - n_st} Mono, {len(bad)} mit Hinweis')
    for p in problems:
        print('PROBLEM', p)
    return 0


if __name__ == '__main__':
    sys.exit(main())
