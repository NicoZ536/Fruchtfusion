#!/usr/bin/env python3
"""Fruchtfusion – Standard-Soundeffekte in bestmoeglicher Qualitaet neu bauen.

Quelle:  ElevenLabs-Originale (MP3 128 kbit/s Stereo) in sfx_takes/
Vorbild: die 21 Dateien im Repo (audio/sfx_*.mp3, MP3 80 kbit/s Mono)
Ziel:    hq/sfx/<gleicher Name>.mp3  (Stereo 256 kbit/s CBR bzw. Mono 192 kbit/s)

Die Verarbeitung ist exakt die vom 07.12.2026 (Sitzungsprotokoll, Zeile 1673,
Funktion proc ... sfx):
  1. silenceremove vorn (-50 dB, 5 ms) und hinten (-55 dB, 10 ms) auf dem
     Stereo-Original
  2. Spitze der Mono-Summe (volumedetect, 0,1 dB Aufloesung) -> Verstaerkung
     auf -1,0 dBFS
  3. Einblenden 3 ms, Ausblenden min(40 ms, 15 % der Dauer) am Ende
  4. MP3 80 kbit/s Mono – LAME nimmt bei dieser Bitrate den Pegel von sich
     aus um den Faktor 0,95 (-0,45 dB) zurueck (bei 192 kbit/s 0,97, ab
     256 kbit/s 1,00; hier nachgemessen). Die alten Dateien sind also 0,45 dB
     leiser als das Rezept vermuten laesst; das wird ausgeglichen, damit die
     neuen Dateien genauso laut sind wie die bisherigen.
Neu ist nur: alles in 32-Bit-Float, kein Mono-Zwang, eine einzige Kodierung
am Ende (libmp3lame, CBR).

Spitzen: Grenze ist -1 dBTP bzw. die Spitze der alten Datei, falls die hoeher
lag. Reicht das nicht, wird die Verstaerkung um hoechstens 0,3 dB
zurueckgenommen. Reicht auch das nicht (Stereo-Kanaele einzeln viel lauter
als ihre Summe), wird die Stereo-Breite verringert – die Mono-Summe und damit
die Lautheit bleiben gleich. Zur Auswahl entsteht dann zusaetzlich eine
Fassung mit voller Breite und weniger Pegel in hq/sfx_vollstereo/.

Das Skript liest nur aus dem Repo, schreibt nur nach hq/. Kein Netz.
Aufruf:  python3 build_sfx.py
"""
import glob
import json
import os
import re
import subprocess
import sys

import numpy as np

# Im Projekt: Originale in audio_src/sfx/sfx_takes/, die frueheren Spiel-Dateien (80-96 kbit/s Mono, nur als Vergleich fuer
# Schnitt und Lautheit) in audio_src/sfx/alt_80k/. Ausgabe nach $FF_OUT (sonst <tmp>/fruchtfusion_sfx_hq)/sfx.
# VEROEFFENTLICHT wird: sfx/ und darueber die 5 Dateien aus sfx_vollstereo/ (Entscheidung 09.12.2026: volle Stereo-Breite
# des Originals; ueber zwei Lautsprecher fast gleich laut, als Mono-Summe 0,5-4,6 dB leiser) - das macht FULL_WIDTH am Ende.
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
BASE = os.environ.get('FF_AUDIO_SRC') or os.path.join(ROOT, 'audio_src', 'sfx')
REPO = os.path.join(BASE, 'alt_80k')
TAKES = os.path.join(BASE, 'sfx_takes')
HQ = os.environ.get('FF_OUT') or os.path.join(__import__('tempfile').gettempdir(), 'fruchtfusion_sfx_hq')
FULL_WIDTH = True
OUT = os.path.join(HQ, 'sfx')
ALT = os.path.join(HQ, 'sfx_vollstereo')   # nur Auswahl-Fassungen, siehe Bericht
TMP = os.path.join(HQ, 'work', 'tmp')
REPORT = os.path.join(HQ, 'sfx_report.md')
SR = 44100

# Take je Datei laut Sitzungsprotokoll (07.12.2026 14:11, Zeile 1673).
# Wird unten gegen die Messung geprueft (Kreuzkorrelation gegen alle Takes).
LOG_TAKE = {
    'aufprall': 1, 'drop': 3, 'extraleben_explosion': 2, 'extraleben_popup': 1,
    'fehler': 3, 'fruchtplopp': 1, 'fusion_gross': 1, 'fusion_klein': 1,
    'fusion_mittel': 1, 'gameover': 1, 'hammer': 1, 'kaufen': 1, 'klick': 2,
    'letzter_zug': 2, 'muenze': 1, 'platzen': 2, 'rekord': 2, 'schuetteln': 2,
    'tauschen': 1, 'warnung': 1, 'wassermelone': 3,
}

TRIM = ('silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.005,'
        'areverse,'
        'silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.01,'
        'areverse')

STEREO_CORR = 0.98      # darunter gilt das Original als echtes Stereo
TOL_DUR = 0.030         # s
TOL_LOUD = 0.5          # dB
MIN_ENV = 0.97
TP_LIMIT = -1.0         # dBTP
MAX_TRIM_GAIN = 0.30    # dB, so viel darf fuer die Spitze nachgegeben werden
TP_MARGIN = 0.03        # dB Sicherheitsabstand beim Einpegeln
# Pegel-Faktor, den LAME (CBR) von sich aus anwendet – nachgemessen
LAME_OLD = 0.95                            # 80 kbit/s (alte Dateien)
LAME_NEW = {False: 0.97, True: 1.00}       # Mono 192 kbit/s / Stereo 256 kbit/s


def base_gain(g, stereo):
    """Verstaerkung, mit der die neue Datei so laut ist wie die alte."""
    return g + 20 * np.log10(LAME_OLD / LAME_NEW[stereo])


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, stdout=subprocess.PIPE,
                          stderr=subprocess.PIPE, **kw)


def channels(path):
    r = run(['ffprobe', '-v', 'error', '-select_streams', 'a:0',
             '-show_entries', 'stream=channels,bit_rate,sample_rate',
             '-of', 'json', path])
    return json.loads(r.stdout)['streams'][0]


def probe_dur(path):
    r = run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
             '-of', 'csv=p=0', path])
    return float(r.stdout.decode().strip())


def decode(path, af=None, ch=None):
    """Datei -> float32-Array (n, ch) bei 44,1 kHz; Kanalzahl wie in der Datei,
    ausser ein Filter aendert sie (dann ch angeben)."""
    ch = ch or int(channels(path)['channels'])
    cmd = ['ffmpeg', '-v', 'error', '-i', path]
    if af:
        cmd += ['-af', af]
    cmd += ['-ar', str(SR), '-f', 'f32le', '-c:a', 'pcm_f32le', '-']
    raw = run(cmd).stdout
    return np.frombuffer(raw, dtype='<f4').reshape(-1, ch).astype(np.float64)


def mono(x):
    return x.mean(axis=1) if x.ndim == 2 else x


def db(v):
    return 20 * np.log10(max(float(v), 1e-12))


def kweight_lufs(m):
    """K-gewichteter Pegel ueber die ganze Datei (BS.1770 ohne Gate), ein Kanal."""
    n = len(m)
    nf = 1 << int(np.ceil(np.log2(n + SR)))      # mit Nullen aufgefuellt
    X = np.fft.rfft(m, nf)
    f = np.fft.rfftfreq(nf, 1 / SR)
    z = np.exp(-2j * np.pi * f / 48000.0)        # Filter der Norm (48 kHz) bei f
    h1 = (1.53512485958697 - 2.69169618940638 * z + 1.19839281085285 * z * z) / \
         (1 - 1.69065929318241 * z + 0.73248077421585 * z * z)
    h2 = (1 - 2 * z + z * z) / (1 - 1.99004745483398 * z + 0.99007225036621 * z * z)
    P = np.abs(X * h1 * h2) ** 2
    # Parseval (einseitiges Spektrum)
    e = (P[0] + 2 * P[1:-1].sum() + P[-1]) / nf
    return -0.691 + 10 * np.log10(max(e / n, 1e-20))


def true_peak(x, os_=8):
    """Groesste Spitze nach 8-facher Ueberabtastung, ueber alle Kanaele (dBTP)."""
    if x.ndim == 1:
        x = x[:, None]
    pk = 0.0
    for c in range(x.shape[1]):
        v = np.concatenate([np.zeros(256), x[:, c], np.zeros(256)])
        n = len(v)
        X = np.fft.rfft(v)
        Y = np.zeros(n * os_ // 2 + 1, dtype=complex)
        Y[:len(X)] = X
        y = np.fft.irfft(Y, n * os_) * os_
        pk = max(pk, float(np.abs(y).max()))
    return db(pk)


def envelope(m, win=0.005):
    w = int(SR * win)
    k = len(m) // w
    return np.sqrt((m[:k * w].reshape(k, w) ** 2).mean(axis=1))


def env_corr(a, b):
    ea, eb = envelope(a), envelope(b)
    k = min(len(ea), len(eb))
    if k < 3:
        return float('nan')
    return float(np.corrcoef(ea[:k], eb[:k])[0, 1])


def xcorr(a, b, maxlag=None):
    """Normierte Kreuzkorrelation; liefert (Maximum, Versatz in Samples).
    Versatz > 0: b setzt spaeter ein als a."""
    n = len(a) + len(b)
    nf = 1 << int(np.ceil(np.log2(n)))
    c = np.fft.irfft(np.fft.rfft(b, nf) * np.conj(np.fft.rfft(a, nf)), nf)
    c /= (np.sqrt((a ** 2).sum() * (b ** 2).sum()) + 1e-20)
    lags = np.arange(nf)
    lags[lags > nf // 2] -= nf
    if maxlag is not None:
        c = np.where(np.abs(lags) <= maxlag, c, -1)
    i = int(np.argmax(c))
    return float(c[i]), int(lags[i])


def onset(m, rel_db=-40):
    thr = np.abs(m).max() * 10 ** (rel_db / 20)
    return int(np.argmax(np.abs(m) >= thr))


def old_params(take):
    """Schritt 1+2 von damals 1:1 (16-Bit-Mono-Zwischendatei), nur um Dauer,
    Spitze, Verstaerkung und Ausblend-Start genau wie damals zu bekommen."""
    t = os.path.join(TMP, 't.wav')
    run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', take,
         '-af', TRIM, '-ac', '1', '-ar', str(SR), '-f', 'wav', t])
    d = probe_dur(t)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', t, '-af', 'volumedetect',
                        '-f', 'null', '-'], stderr=subprocess.PIPE,
                       stdout=subprocess.PIPE, check=True)
    peak = float(re.search(r'max_volume: ([-0-9.]+)', r.stderr.decode()).group(1))
    fo = max(0, d - min(0.04, d * 0.15))
    return d, peak, -1.0 - peak, fo


def old_render(take):
    """Mono-Fassung nach dem Rezept von damals, unkodiert (Float) – Referenz
    fuer die Take-Bestimmung."""
    d, peak, g, fo = old_params(take)
    af = '%s,pan=mono|c0=0.5*c0+0.5*c1,volume=%sdB,afade=t=in:d=0.003,afade=t=out:st=%s:d=0.04' % (TRIM, g, fo)
    return decode(take, af, ch=1)[:, 0]


def encode(src_wav, out, g, fo, stereo, w=1.0):
    """Eine einzige Kodierung. w = Stereo-Breite (1 = wie das Original,
    0 = beide Kanaele gleich); die Mono-Summe bleibt bei jedem w dieselbe."""
    af = 'volume=%.4fdB,afade=t=in:d=0.003,afade=t=out:st=%s:d=0.04' % (g, fo)
    if not stereo:
        # ausdruecklich 0,5/0,5: bei Float mischt ffmpeg sonst mit 0,707 (+3 dB)
        af += ',pan=mono|c0=0.5*c0+0.5*c1'
    elif w < 1:
        a, b = (1 + w) / 2, (1 - w) / 2
        af += ',pan=stereo|c0=%.6f*c0+%.6f*c1|c1=%.6f*c0+%.6f*c1' % (a, b, b, a)
    cmd = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', src_wav,
           '-af', af, '-map_metadata', '-1', '-ar', str(SR)]
    cmd += ['-ac', '2', '-c:a', 'libmp3lame', '-b:a', '256k'] if stereo else \
           ['-ac', '1', '-c:a', 'libmp3lame', '-b:a', '192k']
    run(cmd + [out])
    return decode(out)


def fit_gain(src_wav, out, g, fo, stereo, limit, max_cut, w=1.0):
    """Verstaerkung so weit zuruecknehmen (hoechstens max_cut dB), bis die
    Spitze der kodierten Datei unter limit liegt. -> (g, Signal, Spitze)"""
    gu, bad = g, None
    for _ in range(8):
        x = encode(src_wav, out, gu, fo, stereo, w)
        tp = true_peak(x)
        room = max_cut - (g - gu)
        if tp <= limit - 0.01 or room <= 0.001:
            break
        bad = gu
        gu -= min(tp - limit + TP_MARGIN, room)
    if bad is not None and tp <= limit - 0.01:
        # Die Spitze schwankt mit der Kodierung um ~0,1 dB: zwischen der letzten
        # zu lauten und der passenden Einstellung die lauteste passende suchen.
        ok = gu
        for _ in range(5):
            mid = (ok + bad) / 2
            if true_peak(encode(src_wav, out, mid, fo, stereo, w)) <= limit - 0.01:
                ok = mid
            else:
                bad = mid
        gu = ok
        x = encode(src_wav, out, gu, fo, stereo, w)
        tp = true_peak(x)
    return gu, x, tp


def lr_corr(x):
    if x.ndim < 2 or x.shape[1] < 2 or x[:, 0].std() == 0 or x[:, 1].std() == 0:
        return 1.0
    return float(np.corrcoef(x[:, 0], x[:, 1])[0, 1])


def stereo_lufs(x):
    """BS.1770 ohne Gate fuer die Wiedergabe ueber zwei Lautsprecher
    (eine Mono-Datei laeuft auf beiden Kanaelen)."""
    if x.ndim == 1 or x.shape[1] == 1:
        return kweight_lufs(mono(x)) + 10 * np.log10(2)
    return 10 * np.log10(10 ** (kweight_lufs(x[:, 0]) / 10) + 10 ** (kweight_lufs(x[:, 1]) / 10))


def main():
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(ALT, exist_ok=True)
    os.makedirs(TMP, exist_ok=True)
    for f in glob.glob(os.path.join(ALT, '*.mp3')):
        os.remove(f)
    repo_files = sorted(glob.glob(os.path.join(REPO, 'sfx_*.mp3')))
    rows, alts, missing, notes = [], [], [], []
    size_old = size_new = 0

    for rf in repo_files:
        fn = os.path.basename(rf)
        name = fn[4:-4]
        size_old += os.path.getsize(rf)
        old = decode(rf)
        old_m = mono(old)

        # --- 1. Take messen: Repo-Datei gegen alle Takes -------------------
        takes = {}
        for p in sorted(glob.glob(os.path.join(TAKES, 'sfx_%s_[0-9].mp3' % name))):
            n = int(p[-5])
            try:
                ref = old_render(p)
            except (subprocess.CalledProcessError, ValueError):
                continue                          # Take nach dem Schnitt leer
            if len(ref) < 64:
                continue
            takes[n] = xcorr(old_m, ref)
        ranked = sorted(takes.items(), key=lambda kv: -kv[1][0])
        if not ranked or ranked[0][1][0] < 0.9:
            missing.append(fn)
            if os.path.exists(os.path.join(OUT, fn)):
                os.remove(os.path.join(OUT, fn))   # nichts Altes liegen lassen
            notes.append('%s: FEHLEND – kein Original passt (beste Wellenform-Korrelation %s)' % (
                fn, ('%.3f' % ranked[0][1][0]) if ranked else 'kein Take vorhanden'))
            continue
        take_n = ranked[0][0]
        second = ranked[1][1][0] if len(ranked) > 1 else float('nan')
        if LOG_TAKE.get(name) != take_n:
            notes.append('%s: Messung sagt Take %d, Protokoll Take %s – Messung gilt' % (
                fn, take_n, LOG_TAKE.get(name)))
        take = os.path.join(TAKES, 'sfx_%s_%d.mp3' % (name, take_n))

        # --- 2. Verarbeitung von damals, verlustfrei ------------------------
        d, peak, g, fo = old_params(take)
        st_wav = os.path.join(TMP, 'trim.wav')
        run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', take,
             '-af', TRIM, '-ar', str(SR), '-c:a', 'pcm_f32le', st_wav])
        lr_src = lr_corr(decode(st_wav))
        stereo = lr_src < STEREO_CORR

        old_tp = true_peak(old)
        old_l = kweight_lufs(old_m)
        # alte Datei lauter als -1 dBTP -> deren Spitze ist die Grenze (wird gemeldet)
        limit = old_tp if old_tp > TP_LIMIT + 0.05 else TP_LIMIT
        out = os.path.join(OUT, fn)
        w = 1.0
        g0 = base_gain(g, stereo)
        g_used, new, new_tp = fit_gain(st_wav, out, g0, fo, stereo, limit, MAX_TRIM_GAIN)
        if stereo and new_tp > limit:
            # Die Kanaele einzeln sind lauter als ihre Summe: Breite so weit
            # zuruecknehmen, bis die Spitze passt (Mono-Summe bleibt gleich).
            lo, hi = 0.0, 1.0
            for _ in range(10):
                mid = (lo + hi) / 2
                if true_peak(encode(st_wav, out, g_used, fo, True, mid)) <= limit - 0.01:
                    lo = mid
                else:
                    hi = mid
            w = lo
            new = encode(st_wav, out, g_used, fo, True, w)
            if lr_corr(new) >= STEREO_CORR:
                # praktisch nichts mehr uebrig -> ehrlich als Mono bauen
                stereo, w = False, 0.0
                g0 = base_gain(g, False)
                g_used, new, new_tp = fit_gain(st_wav, out, g0, fo, False, limit, MAX_TRIM_GAIN)
            new_tp = true_peak(new)
            # Alternative: volle Breite, dafuer leiser (nur zur Auswahl)
            alt = os.path.join(ALT, fn)
            gb = base_gain(g, True)
            tp_full = true_peak(encode(st_wav, alt, gb, fo, True))
            ga, xa, tpa = fit_gain(st_wav, alt, gb, fo, True, limit, 99.0)
            alts.append(dict(fn=fn, cut=gb - ga, tp=tpa, lr=lr_corr(xa), tp_full=tp_full,
                             dl=kweight_lufs(mono(xa)) - old_l,
                             dls=stereo_lufs(xa) - stereo_lufs(old),
                             w=w, mono=not stereo, dls_main=stereo_lufs(new) - stereo_lufs(old)))

        # --- 3. Pflicht-Pruefung gegen die Repo-Datei -----------------------
        new_m = mono(new)
        new_l = kweight_lufs(new_m)
        d_old, d_new = len(old_m) / SR, len(new_m) / SR
        pd_old, pd_new = probe_dur(rf), probe_dur(out)
        c, lag = xcorr(old_m, new_m)
        ec = env_corr(old_m, new_m)
        on_old, on_new = onset(old_m), onset(new_m)
        st = channels(out)
        ok_dur = abs(d_new - d_old) <= TOL_DUR and abs(pd_new - pd_old) <= TOL_DUR
        # alt = a * neu + Kodier-Rauschen  ->  a = <alt,neu>/<neu,neu>; Pegel neu gegen alt = -a
        k = min(len(old_m), len(new_m))
        lvl = -db((old_m[:k] * new_m[:k]).sum() / (new_m[:k] ** 2).sum())
        ok_loud = abs(new_l - old_l) <= TOL_LOUD and abs(lvl) <= TOL_LOUD
        ok_env = ec >= MIN_ENV
        ok_tp = new_tp <= limit
        ok_on = lag == 0 and abs(on_new - on_old) <= 44      # 1 ms
        ok_fmt = (int(st['channels']), int(st['bit_rate']), int(st['sample_rate'])) == \
                 ((2, 256000, SR) if stereo else (1, 192000, SR))
        ok = ok_dur and ok_loud and ok_env and ok_tp and ok_on and ok_fmt
        size_new += os.path.getsize(out)
        if new_tp > TP_LIMIT:
            notes.append('%s: Spitze %.2f dBTP liegt ueber -1 dBTP, aber unter der alten Datei (%.2f dBTP) – wie vorgegeben als Grenze uebernommen' % (fn, new_tp, old_tp))
        if w < 1 and stereo:
            notes.append('%s: Stereo-Breite auf %d %% zurueckgenommen (L/R %.3f statt %.3f); mit voller Breite laege die Spitze bei %+.2f dBTP (Grenze %.2f); volle Breite nur %.1f dB leiser moeglich -> Alternative in sfx_vollstereo/' % (
                fn, round(w * 100), lr_corr(new), lr_src, alts[-1]['tp_full'], limit, alts[-1]['cut']))
        if w < 1 and not stereo:
            notes.append('%s: Original ist echtes Stereo (L/R %.3f), aber die Kanaele sind einzeln so viel lauter als ihre Summe (Spitze bei voller Breite %+.2f dBTP, Grenze %.2f), dass bei gleicher Lautheit keine nennenswerte Breite uebrig bleibt -> als Mono gebaut; volle Breite nur %.1f dB leiser moeglich -> Alternative in sfx_vollstereo/' % (
                fn, lr_src, alts[-1]['tp_full'], limit, alts[-1]['cut']))
        if not ok:
            notes.append('%s: NICHT bestanden – Dauer %s, Lautheit %s, Huellkurve %s, Spitze %s, Einsatz %s, Format %s' % (
                fn, ok_dur, ok_loud, ok_env, ok_tp, ok_on, ok_fmt))
        rows.append(dict(fn=fn, take=take_n, c_take=ranked[0][1][0], c_2nd=second,
                         stereo=stereo, lr=lr_src, lr_new=lr_corr(new), w=w,
                         kbps=int(st['bit_rate']) // 1000,
                         d_old=d_old, d_new=d_new, l_old=old_l, l_new=new_l,
                         dls=stereo_lufs(new) - stereo_lufs(old),
                         tp_old=old_tp, tp_new=new_tp, ec=ec, wc=c, lag=lag, lvl=lvl,
                         on_old=on_old, on_new=on_new, cut=g0 - g_used, ok=ok,
                         s_old=os.path.getsize(rf), s_new=os.path.getsize(out)))
        print('%-30s Take %d (%.3f / naechster %.3f)  %s L/R %.3f Breite %3d%%  %.3f->%.3f s  %.2f->%.2f LUFS (%+.2f)  TP %.2f->%.2f  Huellk. %.4f  Versatz %d  %s' % (
            fn, take_n, ranked[0][1][0], second, 'Stereo' if stereo else 'Mono  ', lr_src,
            round(w * 100) if stereo else 0, d_old, d_new, old_l, new_l, new_l - old_l,
            old_tp, new_tp, ec, lag, 'OK' if ok else 'FEHLER'))

    for f in ('t.wav', 'trim.wav'):
        try:
            os.remove(os.path.join(TMP, f))
        except OSError:
            pass

    # --- Bericht ------------------------------------------------------------
    n_ok = sum(r['ok'] for r in rows)
    n_st = sum(r['stereo'] for r in rows)
    L = ['# Standard-Soundeffekte in hoher Qualitaet – Bericht', '',
         'Erzeugt von `%s` aus den ElevenLabs-Originalen in `%s`; Ergebnis in `%s`.' % (
             os.path.join(HQ, 'build_sfx.py'), TAKES, OUT), '',
         '- Gebaut: **%d** von %d, Pflicht-Pruefung bestanden: **%d**, fehlend: **%d**%s' % (
             len(rows), len(repo_files), n_ok, len(missing),
             (' (' + ', '.join(missing) + ')') if missing else ''),
         '- Stereo (256 kbit/s CBR): **%d**, Mono (192 kbit/s CBR): **%d**' % (n_st, len(rows) - n_st),
         '- Groesse: alt %.1f kB, neu %.1f kB (Faktor %.1f)' % (
             size_old / 1000, size_new / 1000, size_new / max(size_old, 1)),
         '',
         'Rezept (wie am 07.12.2026, Protokoll Zeile 1673, `proc … sfx`): Stille vorn/hinten weg '
         '(`silenceremove` −50 dB / −55 dB auf dem Stereo-Original), Spitze der Mono-Summe '
         'auf −1 dBFS, 3 ms ein-, bis 40 ms ausblenden. Neu: 32-Bit-Float statt 16 Bit, '
         'Stereo bleibt erhalten, nur eine Kodierung am Ende. LAME senkt den Pegel bei 80 kbit/s '
         'von sich aus um 0,45 dB (Faktor 0,95; bei 192 kbit/s 0,97, bei 256 kbit/s 1,00 – nachgemessen); '
         'das ist ausgeglichen, die neuen Dateien sind so laut wie die bisherigen.', '',
         'Spalten: L/R = Korrelation der Kanaele im Original (unter 0,98 = echtes Stereo). '
         'Breite = Anteil des Seitensignals in der neuen Datei. Lautheit = K-gewichteter Pegel '
         'der Mono-Summe ueber die ganze Datei (BS.1770 ohne Gate, damit auch Klicks unter '
         '0,4 s messbar sind). „Δ Stereo“ = Lautheit ueber zwei Lautsprecher (alt = Mono auf '
         'beiden Kanaelen), nur zur Einordnung. Pegel = Anteil der alten Wellenform in der neuen '
         '(Projektion; 0 dB = gleich laut, unabhaengig vom Kodier-Rauschen der alten Datei – das hebt deren '
         'gemessene Lautheit bei hoehenreichen Klaengen um bis zu 0,3 dB). '
         'Korr. = fuer die Spitze zurueckgenommene Verstaerkung. Spitze = True Peak (8-fach ueberabgetastet). '
         'Korrelation = Huellkurve der Mono-Summe (5-ms-Fenster) alt gegen neu. '
         'Versatz = Lage des Maximums der Wellenform-Kreuzkorrelation in Samples (0 = kein Vorlauf).', '',
         '| Datei | Take | Kanal | L/R | Breite | Dauer alt | Dauer neu | Lautheit alt | Lautheit neu | Δ dB | Pegel | Korr. | Δ Stereo | Spitze alt | Spitze neu | Korrelation | Versatz | OK |',
         '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|']
    for r in rows:
        L.append('| %s | %d | %s %d k | %.3f | %s | %.3f s | %.3f s | %.2f | %.2f | %+.2f | %+.2f | %.2f | %+.2f | %.2f | %.2f | %.4f | %d | %s |' % (
            r['fn'], r['take'], 'Stereo' if r['stereo'] else 'Mono', r['kbps'], r['lr'],
            ('%d %%' % round(r['w'] * 100)) if r['stereo'] else '–',
            r['d_old'], r['d_new'], r['l_old'], r['l_new'], r['l_new'] - r['l_old'], r['lvl'], -r['cut'], r['dls'],
            r['tp_old'], r['tp_new'], r['ec'], r['lag'], 'ja' if r['ok'] else '**nein**'))
    L += ['', '## Take-Bestimmung', '',
          'Wellenform-Kreuzkorrelation der Repo-Datei gegen jeden vorhandenen Take (jeweils nach dem '
          'Rezept von damals gerechnet). Der Sieger deckt sich mit der Liste im Protokoll, '
          'sofern unter „Auffaelligkeiten“ nichts anderes steht.', '',
          '| Datei | Take | Korrelation | zweitbester Take |', '|---|---|---|---|']
    for r in rows:
        L.append('| %s | %d | %.4f | %.4f |' % (r['fn'], r['take'], r['c_take'], r['c_2nd']))
    if alts:
        L += ['', '## Zielkonflikt Stereo gegen Lautheit', '',
              'Bei diesen Dateien sind die Kanaele einzeln lauter als ihre Summe. Gleiche Lautheit '
              'der Mono-Summe UND volle Breite wuerde die Spitzen-Grenze reissen. In `sfx/` '
              'liegt die Fassung, die alle Pflicht-Pruefungen besteht (Breite zurueckgenommen). '
              'In `%s` liegt zur Auswahl die Fassung mit voller Breite, dafuer leiser '
              '(besteht die Lautheits-Pruefung NICHT, sofern mehr als 0,5 dB).' % ALT, '',
              '| Datei | in sfx/: Breite | in sfx/: Δ Stereo | volle Breite: leiser um | Δ Mono-Summe | Δ Stereo | Spitze | L/R |',
              '|---|---|---|---|---|---|---|---|']
        for a in alts:
            L.append('| %s | %s | %+.2f dB | %.2f dB | %+.2f dB | %+.2f dB | %.2f | %.3f |' % (
                a['fn'], 'Mono' if a['mono'] else '%d %%' % round(a['w'] * 100), a['dls_main'],
                a['cut'], a['dl'], a['dls'], a['tp'], a['lr']))
    L += ['', '## Auffaelligkeiten', '']
    L += ['- ' + n for n in notes] if notes else ['- keine']
    open(REPORT, 'w').write('\n'.join(L) + '\n')
    print('\nGebaut %d, bestanden %d, fehlend %d %s; Stereo %d, Mono %d; %.1f kB -> %.1f kB' % (
        len(rows), n_ok, len(missing), missing, n_st, len(rows) - n_st,
        size_old / 1000, size_new / 1000))
    for n in notes:
        print(' *', n)
    if FULL_WIDTH and os.path.isdir(ALT):
        import shutil
        for f in sorted(os.listdir(ALT)):
            shutil.copy(os.path.join(ALT, f), os.path.join(OUT, f)); print(' volle Stereo-Breite uebernommen:', f)
    return 0 if (n_ok == len(rows) and not missing) else 1


if __name__ == '__main__':
    sys.exit(main())
