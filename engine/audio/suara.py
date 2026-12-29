"""Antarmuka TTS umum: teks, preset, seed, suhu -> WAV unik. Menolak menimpa, cache dengan kunci lengkap.
python -m engine.audio.suara --episode x --baris l01 --mesin uji --preset netral --seed 1 [--pilih]"""
import argparse, hashlib, json, os, shutil, sys, unicodedata
from pathlib import Path
import numpy as np, soundfile as sf
from . import sintesis as S, viseme
VERSI_OLAH = 'olah-1'; AKAR = Path(__file__).resolve().parents[2]
class MesinBelumAda(RuntimeError): pass
class Mesin:
    """Kontrak adaptor. sintesis() -> (gelombang mono float, laju, potongan [(bunyi, mulai, akhir)] atau None)."""
    nama = versi = ''; bahasa = (); preset = ()
    berbayar, sumber = False, 'penyelaras'
    def bobot(self): return {'model': None, 'suara': None}  # sha256 berkas bobot dan embedding
    def bobot_untuk(self, preset): return self.bobot()
    def setelan(self): return {}
    def sintesis(self, teks, preset, seed, suhu, bahasa): raise NotImplementedError
class PengisiUji(Mesin):
    """BUKAN suara manusia: dengung ber-formant untuk menguji waktu dan mulut. Potongan bunyinya pasti karena dibuat sendiri."""
    nama, versi, bahasa, preset = 'uji', '1', ('*',), {'netral': 150.0, 'rendah': 105.0, 'tinggi': 215.0}
    FORMAN = {'AA': (730, 1100), 'EH': (530, 1850), 'IY': (290, 2250), 'OH': (520, 900), 'UW': (320, 800), 'AX': (500, 1450)}
    def sintesis(self, teks, preset, seed, suhu, bahasa):
        r = S.rng(seed); pot, t = [], 0.06
        for ch in unicodedata.normalize('NFKD', teks.lower()):
            if ch in viseme.HURUF: v = viseme.HURUF[ch]; d = (0.115 if v in self.FORMAN else 0.07) * (1 + 0.5 * suhu * (r.random() - 0.5)); pot.append((v, t, t + d)); t += d
            elif ch == ' ': t += 0.05
            elif ch in '.,?!;:': t += 0.24
        if not pot: raise ValueError('teks tidak mengandung huruf yang bisa dibunyikan')
        n = int((t + 0.08) * S.SR); y = np.zeros(n); f0 = self.preset[preset] * (1 + 0.12 * suhu * (S.pelan(r, n, 0.35) - 0.5)); saw = 2 * ((np.cumsum(f0) / S.SR) % 1) - 1; des = r.standard_normal(n)
        for v, a, z in pot:
            i, j = int(a * S.SR), int(z * S.SR); w = np.hanning(j - i) ** 0.4
            if v in self.FORMAN: y[i:j] += w * sum(S.pita(saw[i:j], f * 0.88, f * 1.12, 1) * g for f, g in zip(self.FORMAN[v], (1, 0.5)))
            elif v in ('SZ', 'SH', 'FV'): y[i:j] += 0.12 * w * S.pita(des[i:j], 2500, 7000)
            elif v != 'MBP': y[i:j] += 0.25 * w * S.rendah(saw[i:j], 700)
            else: y[i:j] += 0.08 * w * S.rendah(saw[i:j], 300)
        return 0.6 * S.norm(y), S.SR, pot
class Phonon(Mesin):
    """Tempat adaptor Phonon. Belum terpasang di laptop ini, jadi hanya memberi tahu apa yang kurang."""
    nama, versi, bahasa = 'phonon-31m-en', 'belum-terpasang', ('en',)
    def sintesis(self, *a): raise MesinBelumAda('Phonon belum terpasang. Yang perlu diunduh: runtime github.com/gradium-ai/xn-ptts, model huggingface.co/gradium/phonon-31m-en (hanya bahasa Inggris), dan suara huggingface.co/gradium/phonon-voices. Sesudah itu isi kelas Phonon di engine/audio/suara.py.')
MESIN = {m.nama: m for m in (PengisiUji, Phonon)}
def mesin_bernama(n):
    if n == 'elevenlabs': from .elevenlabs import ElevenLabs; return ElevenLabs()
    if n not in MESIN: raise ValueError(f'mesin "{n}" tidak dikenal. Yang ada: {", ".join([*MESIN, "elevenlabs"])}')
    return MESIN[n]()
def baca_episode(p):
    """Sama dengan engine/director/baca.js: menerima BOM, UTF-16, dan pagar kode."""
    b = Path(p).read_bytes(); t = b.decode('utf-16' if b[:2] in (b'\xff\xfe', b'\xfe\xff') else 'utf-8-sig').strip()
    if t.startswith('```'): t = t.split('\n', 1)[1].rsplit('```', 1)[0]
    try: return json.loads(t)
    except json.JSONDecodeError as e: raise SystemExit(f'{Path(p).name} bukan JSON yang sah, periksa baris {e.lineno}. Jalankan tools/direct.mjs untuk penjelasannya.')
def kunci(m, teks, preset, seed, suhu, bahasa):
    isi = {'mesin': m.nama, 'versi': m.versi, 'bobot': m.bobot_untuk(preset), 'preset': preset, 'teks': teks, 'bahasa': bahasa, 'seed': seed, 'suhu': suhu, 'setelan': m.setelan(), 'olah': VERSI_OLAH, 'format': 'wav-pcm24-48000-mono'}
    return hashlib.sha256(json.dumps(isi, sort_keys=True, ensure_ascii=False).encode('utf8')).hexdigest(), isi
def buat(teks, tujuan, mesin='uji', preset='netral', seed=1, suhu=0.3, bahasa='*', fps=24, cache=None, izin_kredit=False):
    """Hasilkan satu take. `tujuan` harus belum ada."""
    m = mesin_bernama(mesin); tujuan = Path(tujuan); cache = Path(cache or AKAR / 'cache/suara')
    if '*' not in m.bahasa and bahasa not in m.bahasa: raise ValueError(f'mesin "{mesin}" tidak mendukung bahasa "{bahasa}". Yang didukung: {", ".join(m.bahasa)}')
    if m.preset and preset not in m.preset: raise ValueError(f'preset "{preset}" tidak dikenal. Yang ada: {", ".join(m.preset)}')
    samping = tujuan.with_suffix('.json')
    for p in (tujuan, samping):
        if p.exists(): raise FileExistsError(f'{p} sudah ada; take tidak pernah ditimpa. Pakai nama lain.')
    k, isi = kunci(m, teks, preset, seed, suhu, bahasa); simpan = cache / f'{k}.wav'; meta = cache / f'{k}.json'; kena = simpan.exists() and meta.exists()
    if not kena:
        if m.berbayar and not izin_kredit: raise ValueError(f'{mesin} memakai kredit ({len(teks)} huruf). Pakai python -m engine.audio.{mesin} dengan --pakai-kredit sesudah pengguna setuju.')
        y, sr, pot = m.sintesis(teks, preset, seed, suhu, bahasa)
        if sr != S.SR: y = S.resample(y, sr)
        cache.mkdir(parents=True, exist_ok=True); s = cache / f'{k}.{os.getpid()}.tmp.wav'; sf.write(s, y, S.SR, 'PCM_24'); os.replace(s, simpan)
        meta.write_text(json.dumps({'kunci': k, 'masukan': isi, 'laju': S.SR, 'sampel': len(y), 'potongan': pot, 'sumberPotongan': 'pasti-sintetis' if mesin == 'uji' else (m.sumber if pot else None), 'sha256': hashlib.sha256(simpan.read_bytes()).hexdigest()}, ensure_ascii=False, indent=1), 'utf8')
    d = json.loads(meta.read_text('utf8')); x, sr = sf.read(simpan); d['mulut'] = viseme.jejak(x, sr, fps, d['potongan']); d['mulut']['mutu'] = 'huruf-berwaktu' if d['sumberPotongan'] == 'huruf-berwaktu' else d['mulut']['mutu']; tujuan.parent.mkdir(parents=True, exist_ok=True)
    with open(tujuan, 'xb') as f, open(simpan, 'rb') as g: shutil.copyfileobj(g, f)  # 'x' gagal bila proses lain mendahului
    with open(samping, 'x', encoding='utf8') as f: json.dump(d, f, ensure_ascii=False, indent=1)
    return {**d, 'dariCache': kena, 'berkas': str(tujuan)}
if __name__ == '__main__':
    p = argparse.ArgumentParser(); [p.add_argument('--' + a, required=a in ('episode', 'baris')) for a in ('episode', 'baris')]; p.add_argument('--mesin', default='uji'); p.add_argument('--preset', default='netral'); p.add_argument('--bahasa', default='*'); p.add_argument('--seed', type=int, default=1); p.add_argument('--suhu', type=float, default=0.3); p.add_argument('--pilih', action='store_true'); a = p.parse_args()
    f = AKAR / 'episodes' / a.episode; L = {l['id']: l for l in baca_episode(f / 'episode.json')['lines']}
    if a.baris not in L: sys.exit(f'baris "{a.baris}" tidak ada. Yang ada: {", ".join(L) or "(kosong)"}')
    try: d = buat(L[a.baris]['text'], f / 'audio/takes' / f'{a.baris}-{a.mesin}-{a.preset}-s{a.seed}-t{a.suhu}.wav', a.mesin, a.preset, a.seed, a.suhu, a.bahasa)
    except (MesinBelumAda, FileExistsError, ValueError) as e: sys.exit(str(e))
    print(d['berkas'], d['sampel'], 'sampel', 'cache' if d['dariCache'] else 'baru')
    if a.pilih:
        z = f / 'audio/selected' / f'{a.baris}.wav'; z.parent.mkdir(parents=True, exist_ok=True)
        for x in ('.wav', '.json'):
            if z.with_suffix(x).exists(): sys.exit(f'{z.with_suffix(x)} sudah ada. Pindahkan dulu bila ingin mengganti pilihan.')
        for x in ('.wav', '.json'): shutil.copyfile(Path(d['berkas']).with_suffix(x), z.with_suffix(x))
