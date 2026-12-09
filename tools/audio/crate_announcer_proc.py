#!/usr/bin/env python3
"""Kisten-Ansager aufbereiten: proc.py <in.mp3> <out> <stufe 0-4> <lufs> [fmt]
Kette: Stille weg, Hochpass, Brustton, Praesenz, Kompressor (staerker je Stufe), Stereo-Hall (waechst je Stufe),
Lautheit (zweistufig gemessen), Spitze -1 dBTP. Ausgabe MP3 320 kbit/s Stereo 44,1 kHz (oder wav)."""
import subprocess, sys, os, json, numpy as np, wave, tempfile
src, dst, lv, lufs = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4])
SR = 44100
here = os.path.dirname(os.path.abspath(__file__))

def ir(path, rt, seed):
    """Hall-Impulsantwort: Vorverzoegerung, fruehe Reflexionen, dichter ausklingender Schweif (Stereo, dekorreliert)."""
    if os.path.exists(path): return
    rng = np.random.default_rng(seed)
    n = int(SR * (rt * 1.25 + 0.05)); t = np.arange(n) / SR
    out = []
    for ch in range(2):
        tail = rng.standard_normal(n) * np.exp(-6.9 * t / rt)
        # Hoehen klingen schneller aus (Tiefpass, der mit der Zeit zunimmt): zwei Baender mischen
        from numpy.fft import rfft, irfft, rfftfreq
        F = rfft(tail); fr = rfftfreq(n, 1 / SR)
        dark = irfft(F * (1 / (1 + (fr / 2200.0) ** 2)), n)
        bright = irfft(F * (1 / (1 + (fr / 9000.0) ** 4)) * (fr > 180), n)
        mix = bright * np.exp(-t / (rt * 0.22)) + dark * 1.6
        pre = int(SR * 0.022)
        h = np.zeros(n + pre); h[pre:] = mix
        for k in range(7):  # fruehe Reflexionen
            p = int(SR * (0.011 + 0.007 * k + rng.uniform(0, 0.004)))
            h[p] += (0.55 ** k) * rng.choice([-1, 1]) * 0.9
        h[: int(SR * 0.004)] = 0
        out.append(h)
    a = np.stack(out, 1); a /= np.sqrt((a ** 2).sum(0)).max()
    w = wave.open(path, 'wb'); w.setnchannels(2); w.setsampwidth(3); w.setframerate(SR)
    d = (np.clip(a, -1, 1) * 8388607).astype('<i4')
    w.writeframes(b''.join(int(v).to_bytes(4, 'little', signed=True)[:3] for v in d.reshape(-1))); w.close()

RT = [0.55, 0.8, 1.15, 1.6, 2.2][lv]          # Nachhallzeit je Stufe
WET = [0.12, 0.20, 0.30, 0.40, 0.50][lv]      # Hall-Anteil
BASS = [2.0, 2.4, 2.8, 3.2, 3.6][lv]          # Brustton
irp = os.path.join(tempfile.gettempdir(), 'fruchtfusion_hall_%d.wav' % lv); ir(irp, RT, 100 + lv)   # Hall-Impulsantwort, fest gesaet (immer gleich)

comp = 'acompressor=threshold=%.3f:ratio=%.1f:attack=4:release=110:makeup=%.1f:knee=4' % (
    [0.22, 0.2, 0.16, 0.13, 0.11][lv], [2.2, 2.5, 3.2, 3.8, 4.2][lv], [1.6, 1.8, 2.2, 2.6, 2.9][lv])
dry = ('silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.012,areverse,'
       'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,'
       'highpass=f=58:poles=2,equalizer=f=115:t=o:w=1.3:g=%.1f,equalizer=f=320:t=o:w=1.2:g=-1.2,'
       'equalizer=f=3200:t=o:w=1.4:g=2.2,highshelf=f=9500:g=1.6,%s,afade=t=in:d=0.004' % (BASS, comp))
tail = RT * 1.15 + 0.1
fc = ('[0:a]aresample=%d,%s,apad=pad_dur=%.2f,asplit=2[d][s];'
      '[d]pan=stereo|c0=c0|c1=c0[dd];'
      '[s]pan=stereo|c0=c0|c1=c0,highpass=f=220,lowpass=f=8500[sw];'
      '[sw][1:a]afir=dry=1:wet=1:gtype=none[w0];[w0]volume=%.3f[w];'
      '[dd][w]amix=inputs=2:normalize=0,alimiter=limit=0.97:attack=2:release=60:level=disabled[o]') % (SR, dry, tail, WET * 0.5)
tmp = tempfile.mktemp(suffix='.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-i', irp, '-filter_complex', fc, '-map', '[o]', '-c:a', 'pcm_s24le', tmp], check=True)

def meas(f):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    j = json.loads(e[e.rindex('{'):]); return float(j['input_i']), float(j['input_tp'])
i, tp = meas(tmp)
gain = lufs - i
# Ausklang weich ausblenden, Ende am Hall-Ende
d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', tmp], capture_output=True, text=True).stdout)
af = 'volume=%.2fdB,alimiter=limit=0.891:attack=1:release=50:level=disabled,afade=t=out:st=%.3f:d=0.18' % (gain, d - 0.18)
if dst.endswith('.wav'): enc = ['-c:a', 'pcm_s24le']
else: enc = ['-c:a', 'libmp3lame', '-b:a', '320k', '-ar', str(SR), '-ac', '2']
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', af] + enc + [dst], check=True)
os.remove(tmp)
i2, tp2 = meas(dst)
print('%-34s %5.1f LUFS  TP %5.1f  %.2fs' % (os.path.basename(dst), i2, tp2, d))
