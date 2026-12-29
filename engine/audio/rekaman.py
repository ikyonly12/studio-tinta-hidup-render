"""Pakai rekaman suara sendiri (WAV, MP3, M4A, dan format lain yang dibaca ffmpeg) sebagai ucapan satu baris.
python -m engine.audio.rekaman --episode x --baris l01 --berkas suara.wav [--bahasa id]
Mulut disusun dari ejaan Indonesia yang disebar ke bagian yang berbunyi: perkiraan, bukan penyelarasan fonem. Bahasa lain hanya mengikuti kerasnya suara."""
import argparse, hashlib, json, re, subprocess, sys, tempfile, unicodedata
from pathlib import Path
import numpy as np, soundfile as sf
from . import viseme
from .suara import baca_episode
SR = 48000; AKAR = Path(__file__).resolve().parents[2]; VOKAL = {'AA', 'EH', 'IY', 'OH', 'UW', 'AX'}
GABUNG = {'ng': 'KG', 'ny': 'TD', 'sy': 'SH', 'kh': 'KG'}
def bunyi(teks):
    """Ejaan Indonesia -> kelas bunyi berurutan."""
    t = ''.join(c for c in unicodedata.normalize('NFKD', teks.lower()) if not unicodedata.combining(c)); return [GABUNG[m] if m in GABUNG else viseme.HURUF[m] for m in re.findall('ng|ny|sy|kh|[a-z]', t) if m in GABUNG or m in viseme.HURUF]
def aktif(x, sr, langkah=0.01, celah=0.12):
    """Bagian yang berbunyi, sebagai [(mulai, akhir)] detik. Celah pendek di dalam kata disambung."""
    n = int(sr * langkah); e = np.sqrt((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1)); a = np.flatnonzero(e > max(np.percentile(e, 95) * 0.06, 1e-4)); R = []
    for i in a:
        if R and i * langkah - R[-1][1] <= celah: R[-1][1] = (i + 1) * langkah
        else: R.append([i * langkah, (i + 1) * langkah])
    return [(p, q) for p, q in R if q - p >= 0.03]
def bobot(k): return sum(1.0 if b in VOKAL else 0.6 for b in k)
def kata(teks, kamus=None):
    """[(bunyi satu kata, diikuti tanda baca)]. kamus {kata: "KELAS KELAS"} untuk bahasa yang ejaannya tidak sama dengan bunyinya."""
    def b1(w):
        if kamus is None: return bunyi(w)
        k = re.sub(r"[^a-z']", '', w.lower().replace('’', "'")).strip("'")
        if k and k not in kamus: raise ValueError(f'kata "{k}" belum ada di kamus bunyi')
        return [viseme.kelas(x) for x in kamus[k].split()] if k else []
    return [(b, bool(re.search(r'[.,;:?!…–—]', w))) for w in teks.split() if (b := b1(w))]
def bagi(K, bagian):
    """Pasangkan kata utuh ke bagian berbunyi, berurutan: lama bagian harus sepadan dengan isi katanya, dan jeda sebaiknya jatuh di tanda baca. Mengembalikan [(bunyi, bagian)]."""
    bagian = [list(b) for b in bagian]
    while len(bagian) > len(K): i = min(range(len(bagian) - 1), key=lambda i: bagian[i + 1][0] - bagian[i][1]); bagian[i][1] = bagian.pop(i + 1)[1]
    c = np.concatenate([[0], np.cumsum([bobot(k) for k, _ in K])]); L = np.array([q - p for p, q in bagian]); c = c / c[-1]; L = L / L.sum(); n, m = len(K), len(bagian); D = np.full((m + 1, n + 1), np.inf); D[0, 0] = 0; asal = np.zeros((m + 1, n + 1), int)
    for g in range(1, m + 1):
        for z in range(g, n - (m - g) + 1):
            for a in range(g - 1, z):
                v = D[g - 1, a] + (c[z] - c[a] - L[g - 1]) ** 2 + (0.02 if z < n and not K[z - 1][1] else 0)
                if v < D[g, z]: D[g, z], asal[g, z] = v, a
    R, z = [], n
    for g in range(m, 0, -1): a = asal[g, z]; R.append(([b for k, _ in K[a:z] for b in k], tuple(bagian[g - 1]))); z = a
    return R[::-1]
def sebar(teks, bagian, kamus=None):
    """Potongan [(bunyi, mulai, akhir)]: di tiap bagian, waktu dibagi menurut bobot bunyi."""
    P = []
    for k, (p, q) in bagi(kata(teks, kamus), bagian):
        t = p
        for b in k: u = t + (q - p) * bobot([b]) / bobot(k); P.append((b, float(t), float(min(u, q)))); t = u
    return P
def pasang(berkas, teks, tujuan, bahasa='id', fps=24, kamus=None, terima_rendah=False):
    berkas, tujuan = Path(berkas), Path(tujuan); samping = tujuan.with_suffix('.json')
    if not berkas.is_file(): raise ValueError(f'{berkas} tidak ditemukan')
    for p in (tujuan, samping):
        if p.exists(): raise FileExistsError(f'{p} sudah ada. Pindahkan dulu bila ingin mengganti rekaman.')
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=codec_name,bit_rate', '-of', 'csv=p=0', str(berkas)], capture_output=True, text=True).stdout.strip().split(','); laju = int(r[1]) if len(r) > 1 and r[1].isdigit() else None
    batas = 24000 if r[0] == 'opus' else 64000 # opus tetap jernih di laju rendah
    if laju and laju < batas and not r[0].startswith('pcm') and not terima_rendah: raise ValueError(f'{berkas.name} hanya {laju // 1000} kbit/dtk ({r[0]}). Pakai berkas asli dari mesin suara atau perekam (WAV, atau paling sedikit {batas // 1000} kbit/dtk); hasil kompresan berulang terdengar rusak sesudah dikeraskan. Bila memang hanya ini yang ada dan pengguna menerimanya: tambah --terima-rendah.')
    with tempfile.TemporaryDirectory() as d:
        w = Path(d) / 'a.wav'; r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(berkas), '-vn', '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s24le', str(w)], capture_output=True, text=True, encoding='utf8', errors='replace')
        if r.returncode: raise ValueError(f'ffmpeg tidak bisa membaca {berkas.name}: {r.stderr.strip()[-300:]}')
        x, _ = sf.read(w); isi = w.read_bytes()
    if len(x) < SR // 20 or np.abs(x).max() < 1e-4: raise ValueError(f'{berkas.name} kosong atau terlalu pendek')
    bagian = aktif(x, SR); pot = sebar(teks, bagian, kamus) if (bahasa == 'id' or kamus) and kata(teks, kamus) and bagian else None
    m = viseme.jejak(x, SR, fps, pot); m['mutu'] = ('perkiraan-kamus' if kamus else 'perkiraan-ejaan') if pot else 'perkiraan-energi'; tujuan.parent.mkdir(parents=True, exist_ok=True); tujuan.write_bytes(isi)
    d = {'masukan': {'mesin': 'rekaman', 'berkas': berkas.name, 'teks': teks, 'bahasa': bahasa}, 'laju': SR, 'sampel': len(x), 'potongan': pot, 'sumberPotongan': m['mutu'], 'sha256': hashlib.sha256(isi).hexdigest(), 'mulut': m}
    samping.write_text(json.dumps(d, ensure_ascii=False, indent=1), 'utf8'); return d
if __name__ == '__main__':
    p = argparse.ArgumentParser(); [p.add_argument('--' + a, required=True) for a in ('episode', 'baris', 'berkas')]; p.add_argument('--bahasa', default='id'); p.add_argument('--terima-rendah', action='store_true'); p.add_argument('--kamus', help='JSON berisi { "kata": "KELAS KELAS" } atau { "kamus": {...} }'); a = p.parse_args(); f = AKAR / 'episodes' / a.episode; E = f / 'episode.json'
    if not re.fullmatch('[a-z0-9][a-z0-9-]*', a.episode) or not E.exists(): sys.exit(f'episode "{a.episode}" tidak ada')
    ep = baca_episode(E); L = {l['id']: l for l in ep.get('lines', [])}
    if a.baris not in L: sys.exit(f'baris "{a.baris}" tidak ada. Yang ada: {", ".join(L) or "(kosong)"}')
    k = json.loads(Path(a.kamus).read_text('utf8')) if a.kamus else None
    try: d = pasang(a.berkas, L[a.baris]['text'], f / 'audio/selected' / f'{a.baris}.wav', a.bahasa, ep['fps'], k.get('kamus', k) if k else None, a.terima_rendah)
    except (ValueError, FileExistsError) as e: sys.exit(str(e))
    print(f'{a.baris}: {d["sampel"] / SR:.2f} dtk, gerak mulut {d["mulut"]["mutu"]}. Berikutnya: node tools/direct.mjs --episode {a.episode}')
