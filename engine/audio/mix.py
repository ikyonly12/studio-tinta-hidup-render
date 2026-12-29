"""Mix episode dari timeline.json: stem terpisah, pan, ducking, target LUFS, lalu diukur ulang setelah AAC.
python -m engine.audio.mix --episode uji-netral --out out/style-03/animatic/r001/audio"""
import argparse, hashlib, json, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from . import bank as BK, sintesis as S
SR = 48000; STEM = ('vo', 'ambience', 'foley', 'musik', 'efek'); db = lambda x: 10 ** (x / 20); AKAR = Path(__file__).resolve().parents[2]
def pan(x, p):
    """Mono ke stereo, daya tetap. p -1 kiri, +1 kanan."""
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1)
def ukur(p):
    """LUFS terpadu dan true peak dari ffmpeg ebur128, untuk WAV maupun hasil encode."""
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(p), '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8', errors='replace').stderr; s = e[e.rindex('Summary:'):]
    a = lambda k: float(re.search(k + r'\s+(-?[\d.]+|-inf)', s)[1]); return {'lufs': a('I:'), 'truePeakDb': a('Peak:'), 'lra': a('LRA:')}
def batasi(x, langit):
    """Limiter lihat-depan 4 ms, true peak dari oversampling 4x. Mengembalikan kurva gain."""
    n = len(x); up = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)[:4 * n].reshape(n, 4).max(1); w = int(0.004 * SR) * 2 + 1
    return np.minimum(1, uniform_filter1d(minimum_filter1d(np.minimum(1, langit / np.maximum(up, 1e-9)), w), w // 2))
def redam(stem, pemicu, turun, masuk=0.09, lepas=0.35):
    """Ducking: turun `turun` dB saat pemicu berbunyi. Halus dua arah, tanpa lonjakan."""
    e = np.sqrt(np.convolve((pemicu ** 2).mean(1), np.ones(960) / 960, 'same')); L = 480; tgt = (e[::L] > db(-46)).astype(float); y = np.zeros(len(tgt)); s = 0.0
    for i, v in enumerate(tgt): s += (v - s) * (1 - np.exp(-L / SR / (masuk if v > s else lepas))); y[i] = s
    g = db(-turun * np.interp(np.arange(len(stem)), np.arange(len(y)) * L, y)); return stem * g[:, None], g
def pudar(y, a, bawaan=0):
    """Pudar di kedua ujung alas. `bawaan`: garis lurus di dalam rentang shot. `naik`/`turun` (sampel, dari leadFrames/tailFrames): sinus berdaya tetap, jadi dua alas yang bersilang tidak menyisakan lubang di potongan."""
    n = len(y); f, l = (min(n // 2, int(a[k])) if a.get(k) else 0 for k in ('naik', 'turun')); bentuk = (-1, 1) if y.ndim == 2 else (-1,)
    if f: y[:f] *= np.sin(np.linspace(0, np.pi / 2, f)).reshape(bentuk)
    elif bawaan: y[:bawaan] *= np.linspace(0, 1, bawaan)
    if l: y[-l:] *= np.cos(np.linspace(0, np.pi / 2, l)).reshape(bentuk)
    elif bawaan: y[-bawaan:] *= np.linspace(1, 0, bawaan)
    return y
def sekali(nama, seed): return S.SEKALI[nama](seed) if nama in S.SEKALI else BK.efek(nama, seed)
def alasnya(nama, seed, n): return S.ULANG[nama](seed, n) if nama in S.ULANG else BK.alas(nama, seed, n)
PITA = [butter(2, p, 'band', fs=SR, output='sos') for p in ((80, 300), (300, 1200), (1200, 5000), (5000, 14000))]; dbr = lambda x: 10 * np.log10(np.mean(x ** 2) + 1e-12)
def tempatkan(x, c):
    """Efek mengikuti gambar: makin jauh kamera makin pelan, gelap, dan bergema; di dalam ruangan gemanya pendek dan dekat."""
    j, dalam = c.get('jarak', 0), c.get('ruang') == 'dalam'
    if j > 0.1: x = x * db(-5 * j); x = sosfilt(butter(1, 15000 - 11000 * j, 'low', fs=SR, output='sos'), x)
    r = np.random.default_rng(11 if dalam else 7); L = int((0.28 if dalam else 0.5) * SR); t = np.arange(L) / SR; ir = r.standard_normal(L) * np.exp(-t * (24 if dalam else 13)) * (t > (0.004 if dalam else 0.022)); ir /= np.sqrt((ir ** 2).sum()); w = 0.2 if dalam else 0.05 + 0.14 * j; y = np.zeros(len(x) + L - 1); y[:len(x)] = x; return y + w * fftconvolve(x, sosfilt(butter(1, 4200, 'low', fs=SR, output='sos'), ir))
def lunak(x, batas):
    """Bulatkan puncak di atas separuh `batas`; di bawah itu tidak berubah."""
    b = batas / 2; a = np.abs(x); return np.where(a <= b, x, np.sign(x) * (b + b * np.tanh((a - b) / b)))
BERAT = re.compile('jatuh|mendarat|gedebuk|pintu|korek|guntur|besar|percik')  # kejadian besar boleh memuncak dua kali lebih tinggi dari bunyi kecil yang berulang
def angkat(x, alas, perlu):
    """Berapa dB efek harus naik supaya menonjol `perlu` dB di pita terkuatnya. Paling banyak 8."""
    n = min(len(x), len(alas), int(0.25 * SR))
    if n < 480: return 0.0
    m = min(len(x), len(alas), int(1.2 * SR)); e = np.concatenate([[0], np.cumsum(x[:m] ** 2)]); i = int(np.argmax(e[n:] - e[:-n])); puncak = np.abs(x).max(); x, alas = x[i:i + n], alas[i:i + n]  # pintu dan guntur baru keras belakangan
    P = [(dbr(sosfilt(p, x[:n])), dbr(sosfilt(p, alas[:n]))) for p in PITA]; kuat = max(a for a, _ in P); return float(np.clip(perlu - max(a - b for a, b in P if a > kuat - 10), 0, max(0, min(8, 20 * np.log10(0.42 / (puncak + 1e-9))))))
def teredam(y, tl):
    """Cuaca di luar terdengar lewat dinding selama shot berada di dalam ruangan."""
    m = np.zeros(len(y)); [m.__setitem__(slice(s['inSampel'], s['outSampel']), 1) for s in tl['shots'] if re.search('kamar|dalam|loteng|ruang', s.get('set') or '', re.I)]
    if not m.any(): return y
    m = uniform_filter1d(m, int(0.12 * SR))[:, None]; return y * (1 - m) + db(-3) * m * sosfilt(butter(2, 900, 'low', fs=SR, output='sos'), y, axis=0)
def keras(x):
    """Kerasnya bagian yang berbunyi saja (dB), jeda tidak dihitung. Dipakai menyamakan ucapan antar-tokoh dan antar-rekaman."""
    y = sosfilt(butter(2, 120, 'high', fs=SR, output='sos'), x); n = SR // 20; k = len(y) // n
    if k < 2: return dbr(y)
    e = (y[:k * n].reshape(k, n) ** 2).mean(1); return float(10 * np.log10(e[e > e.max() * 0.01].mean() + 1e-12))
def sejajar(x):
    """Ucapan disamakan menurut kerasnya, bukan puncaknya; puncak di atas -6 dB dibulatkan. Tepi 4 ms dipudarkan supaya tidak berbunyi klik."""
    y = lunak(x * db(-27 - keras(x)), db(-6)); m = min(len(y) // 2, SR // 250); r = np.linspace(0, 1, m); y[:m] *= r; y[len(y) - m:] *= r[::-1]; return y
def bangun_stem(tl, folder):
    n = tl['totalSampel']; kat = {**BK.katalog(), **json.loads((AKAR / 'engine/audio/katalog.json').read_text('utf8'))['suara']}; skor = tl.get('skor'); st = {k: np.zeros((n, 2)) for k in STEM}; lap = []
    def taruh(k, y, p):
        if p < 0: y, p = y[-p:], 0
        e = min(n - p, len(y)); st[k][p:p + e] += y[:e]
    for a in tl['ambience']:
        L = a['outSampel'] - a['inSampel']; y = alasnya(a['sound'], a['seed'], L); taruh('ambience', pan(pudar(y, a, min(L // 4, SR // 2)), a['pan']) * db(kat[a['sound']]['gainDb'] + a['gainDb']), a['inSampel'])
    for a in tl['music']: taruh('musik', pudar(S.MUSIK[a['sound']](a['seed'], a['outSampel'] - a['inSampel']), a) * db(kat[a['sound']]['gainDb'] + a['gainDb']), a['inSampel'])
    if skor:
        from . import skor as K
        st['ambience'] = teredam(st['ambience'], tl); y, info = K.mainkan(skor, n); st['musik'] += lunak(y * db(skor.get('gainDb', 0)), 0.34); lap.append({'skor': info}); dasar = (st['ambience'] + st['musik'] * db(-3)).mean(1)
    for c in tl['cues']:
        x = sekali(c['sound'], c['seed']) * db(kat[c['sound']]['gainDb'] + c['gainDb'])
        if skor: x = tempatkan(x, c); x = x * db(angkat(x, dasar[max(0, c['atSampel']):], 5 if c['stem'] == 'efek' or c.get('jarak', 0) < 0.5 else 2))
        taruh(c['stem'], pan(lunak(x, 0.4 if BERAT.search(c['sound']) else 0.19) if skor else x, c['pan']), c['atSampel'])
    for l in tl['lines']:
        if not l['take']['berkas']: lap.append(f"{l['id']}: tidak ada take, VO kosong"); continue
        x, sr = sf.read(folder / l['take']['berkas'], always_2d=True); h = hashlib.sha256((folder / l['take']['berkas']).read_bytes()).hexdigest()
        if h != l['take']['sha256']: raise SystemExit(f"{l['id']}: take berubah sejak timeline dibuat. Jalankan tools/direct.mjs lagi.")
        x = x.mean(1); x = x if sr == SR else resample_poly(x, SR, sr); taruh('vo', pan(sejajar(x), l['pan']) * db(l['gainDb']) if skor else pan(x, l['pan']) * db(-14 + l['gainDb']) / (np.abs(x).max() + 1e-9), l['inSampel'])
    return st, lap
def mix(tl, folder, out):
    out = Path(out); out.mkdir(parents=True, exist_ok=True); st, lap = bangun_stem(tl, folder); M = tl['mix']; ada = [k for k in STEM if np.abs(st[k]).max() > 0]; duck = {}
    if 'vo' in ada:
        for k, d in (('musik', 7 if tl.get('skor') else 8), ('ambience', 3)):
            if k in ada: st[k], g = redam(st[k], st['vo'], d); duck[k + ' oleh vo'] = round(float(20 * np.log10(g.min())), 2)
    if 'musik' in ada and ('foley' in ada or 'efek' in ada): st['musik'], g = redam(st['musik'], st['foley'] + st['efek'], 3.5 if tl.get('skor') else 2.5, 0.05, 0.25); duck['musik oleh foley+efek'] = round(float(20 * np.log10(g.min())), 2)
    total = sum(st.values())
    if np.abs(total).max() < 1e-7: raise SystemExit('mix kosong: tidak ada bunyi di timeline')
    tmp, wav, m4a = out / '_ukur.wav', out / 'mix.wav', out / 'mix.m4a'; sf.write(tmp, total, SR, 'FLOAT'); gain = db(M['lufs'] - ukur(tmp)['lufs']); langit = db(M['truePeakDb'] - 0.8); jejak = []
    for _ in range(8):  # gain dan langit-langit limiter disetel sampai hasil AAC memenuhi target
        L = batasi(total * gain, langit); y = total * gain * L[:, None]; sf.write(wav, y, SR, 'PCM_24'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-c:a', 'aac', '-b:a', '192k', str(m4a)], check=True)
        u = ukur(m4a); jejak.append({**u, 'gainDb': round(float(20 * np.log10(gain)), 2)}); besar, kecil = abs(u['lufs'] - M['lufs']) <= 0.3, u['truePeakDb'] < M['truePeakDb'] - 0.05
        if besar and kecil: break
        if not kecil: langit *= db(M['truePeakDb'] - 0.25 - u['truePeakDb'])
        if not besar: gain *= db(M['lufs'] - u['lufs'])
    tmp.unlink(); hasil = {}
    for k in STEM: # stem sudah termasuk gain master dan limiter, jadi jumlahnya sama dengan mix.wav
        z = st[k] * gain * L[:, None]; sf.write(out / f'stem-{k}.wav', z, SR, 'PCM_24'); hasil[k] = {'puncakDb': round(float(20 * np.log10(np.abs(z).max())), 1) if k in ada else None, 'rmsDb': round(float(10 * np.log10((z ** 2).mean())), 1) if k in ada else None}
    w = ukur(wav); tua = {'wav': w, 'aac': jejak[-1], 'target': M, 'memenuhi': bool(besar and kecil), 'putaran': len(jejak), 'limiterMaksDb': round(float(-20 * np.log10(L.min())), 2), 'duckingDb': duck, 'stem': hasil, 'sampel': tl['totalSampel'], 'detik': tl['totalSampel'] / SR, 'sha256': hashlib.sha256(wav.read_bytes()).hexdigest(), 'catatan': lap + ['Belum didengar siapa pun: angka ini tidak menilai enak atau tidaknya.']}
    (out / 'laporan-audio.json').write_text(json.dumps(tua, indent=1, ensure_ascii=False), 'utf8'); return tua
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('--episode', required=True); p.add_argument('--out', required=True); a = p.parse_args(); f = AKAR / 'episodes' / a.episode; r = mix(json.loads((f / 'timeline.json').read_text('utf8')), f, a.out); print(json.dumps(r, indent=1, ensure_ascii=False)); sys.exit(0 if r['memenuhi'] else 1)
