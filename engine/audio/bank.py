"""Bank bunyi hasil render earshot (assets/shared/bunyi/bank.json). Efek dan suasana di sini dipanggil dengan nama, sama seperti yang disintesis di sintesis.py."""
import json
from functools import lru_cache
from pathlib import Path
import numpy as np, soundfile as sf
BANK = Path(__file__).resolve().parents[2] / 'assets/shared/bunyi'
@lru_cache(maxsize=1)
def isi(): p = BANK / 'bank.json'; return json.loads(p.read_text('utf8')) if p.exists() else {}
@lru_cache(maxsize=80)
def baca(b): x, sr = sf.read(BANK / b, dtype='float64'); assert sr == 48000, b; return x
def katalog():
    B = isi(); return {**{k: {'stem': v['stem'], 'jenis': 'sekali', 'gainDb': v['gainDb'], 'deskripsi': v['deskripsi']} for k, v in B.get('efek', {}).items()}, **{k: {'stem': 'ambience', 'jenis': 'ulang', 'gainDb': v['gainDb'], 'deskripsi': v['deskripsi']} for k, v in B.get('alas', {}).items()}}
def efek(nama, seed):
    """Versi bergantian menurut seed, jadi dua langkah berurutan tidak pernah memakai rekaman yang sama. Sudah disamakan kerasnya."""
    V = isi()['efek'][nama]['versi']; v = V[int(seed) % len(V)]; return baca(v['berkas']) * v['kali'] * 2.2
def alas(nama, seed, n):
    """Suasana sepanjang n. Bila rekamannya lebih pendek, potongan berikutnya dimulai di tempat lain dan disilang 1,5 detik."""
    x = baca(isi()['alas'][nama]['berkas']); r = np.random.default_rng(int(seed) & 0xFFFFFFFF); F = 72000; y = np.zeros(n + len(x)); p = 0; i = int(r.integers(0, max(1, len(x) // 3)))
    while p < n: z = x[i:].copy(); f = min(F, len(z) // 3); z[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)); z[:f] *= np.sin(np.linspace(0, np.pi / 2, f)) if p else 1; y[p:p + len(z)] += z; p += len(z) - f; i = int(r.integers(0, max(1, len(x) // 2)))
    return y[:n]
