"""Penyelarasan mulut: potongan fonem atau energi -> parameter engine/characters/mulut.js per frame.
Tidak terikat bahasa: masukan berupa kelas bunyi. HURUF hanya cadangan kasar untuk ejaan yang mendekati bunyi; Inggris memerlukan fonem dari penyelaras."""
import numpy as np
KUNCI = ('w', 'up', 'dn', 'c', 'gigi', 'lidah'); TUTUP = 0.0025  # batas bawah up/dn di mulut.js = bibir rapat
# satuan meter seperti ekspresi.js; w setengah lebar, up/dn bukaan, c ujung bibir
VISEME = {
 'diam': (0.028, 0.004, 0.004, 0, 0, 0), 'MBP': (0.027, TUTUP, TUTUP, -0.001, 0, 0), 'FV': (0.029, 0.005, 0.0035, 0, 0.8, 0),
 'AA': (0.031, 0.011, 0.027, 0, 0.35, 0.6), 'EH': (0.036, 0.009, 0.016, 0.002, 0.45, 0.5), 'IY': (0.041, 0.007, 0.009, 0.004, 0.6, 0.35),
 'OH': (0.023, 0.012, 0.021, 0, 0.1, 0.45), 'UW': (0.016, 0.009, 0.011, -0.001, 0, 0.2), 'AX': (0.029, 0.008, 0.012, 0, 0.35, 0.4),
 'L': (0.031, 0.008, 0.013, 0, 0.45, 0.95), 'SZ': (0.035, 0.006, 0.006, 0.001, 0.85, 0), 'SH': (0.023, 0.009, 0.010, 0, 0.75, 0), 'TD': (0.031, 0.006, 0.009, 0, 0.6, 0.6), 'KG': (0.030, 0.008, 0.013, 0, 0.35, 0.3), 'R': (0.024, 0.008, 0.010, 0, 0.35, 0.4), 'WQ': (0.015, 0.007, 0.008, -0.001, 0, 0.1)}
IPA = {**dict.fromkeys('mbp', 'MBP'), **dict.fromkeys('fv', 'FV'), **dict.fromkeys(['a', 'ɑ', 'æ', 'ʌ', 'aɪ', 'aʊ', 'ai', 'au'], 'AA'), **dict.fromkeys(['e', 'ɛ', 'eɪ'], 'EH'), **dict.fromkeys(['i', 'ɪ', 'iː', 'j'], 'IY'), **dict.fromkeys(['o', 'ɔ', 'oʊ', 'ɔɪ'], 'OH'), **dict.fromkeys(['u', 'ʊ', 'uː'], 'UW'), **dict.fromkeys(['ə', 'ɜ', 'h', 'ʔ'], 'AX'), 'l': 'L', **dict.fromkeys('sz', 'SZ'), **dict.fromkeys(['ʃ', 'ʒ', 'tʃ', 'dʒ'], 'SH'), **dict.fromkeys(['t', 'd', 'n', 'θ', 'ð', 'ɲ'], 'TD'), **dict.fromkeys(['k', 'ɡ', 'g', 'ŋ', 'x'], 'KG'), **dict.fromkeys(['r', 'ɹ', 'ɾ'], 'R'), 'w': 'WQ', '': 'diam', 'sil': 'diam'}
HURUF = {**{k: v for k, v in IPA.items() if len(k) == 1 and k.isascii()}, 'c': 'SH', 'j': 'SH', 'y': 'IY', 'q': 'KG'}
def kelas(bunyi):
    if bunyi in VISEME: return bunyi
    if bunyi not in IPA: raise ValueError(f'bunyi "{bunyi}" belum ada di tabel IPA engine/audio/viseme.py')
    return IPA[bunyi]
def energi(x, sr, fps, n):
    """RMS per frame, 0..1 terhadap persentil 95."""
    e = np.array([np.sqrt((x[int(i * sr / fps):int((i + 1) * sr / fps)] ** 2).mean()) if int((i + 1) * sr / fps) <= len(x) else 0 for i in range(n)]); return np.clip(e / (np.percentile(e, 95) + 1e-9), 0, 1)
def lintasan(potongan, n, fps, e=None, lebur=0.045):
    """potongan: [(bunyi, mulai, akhir)] detik relatif awal ucapan. Mengembalikan n x 6, frame i dinilai di (i + 0,5)/fps."""
    P = [(kelas(b), a, z) for b, a, z in potongan if z > a]; t = (np.arange(n) + 0.5) / fps; K = np.zeros((n, 6)); W = np.zeros(n)
    for v, a, z in P: # bobot halus di tepi, sehingga bunyi berdekatan saling memengaruhi
        g = 0.5 * (np.tanh((t - a) / lebur) - np.tanh((t - z) / lebur)); K += g[:, None] * np.array(VISEME[v]); W += g
    d = np.maximum(0, 1 - W); K = (K + d[:, None] * np.array(VISEME['diam'])) / (W + d)[:, None]
    if e is not None: # ucapan pelan membuka mulut lebih kecil; tidak pernah menutup vokal sepenuhnya
        s = (0.55 + 0.45 * np.sqrt(e))[:, None]; K[:, 1:3] = TUTUP + (K[:, 1:3] - TUTUP) * s
    rapat = []
    for v, a, z in P: # bibir M/B/P wajib rapat di sedikitnya satu frame, walau bunyinya lebih pendek dari satu frame
        if v == 'MBP':
            q = np.where((t >= a) & (t < z))[0]; q = q if len(q) else [int(np.clip(np.argmin(np.abs(t - (a + z) / 2)), 0, n - 1))]
            for i in q: K[i] = VISEME['MBP']; rapat.append(int(i))
    return K, sorted(set(rapat))
def dari_energi(x, sr, fps):
    """Cadangan tanpa fonem: hanya bukaan mengikuti RMS. Perkiraan, tanpa penutupan M/B/P."""
    n = int(np.ceil(len(x) * fps / sr)); e = energi(x, sr, fps, n)[:, None]; return np.array(VISEME['diam']) * (1 - e) + np.array(VISEME['AA']) * e
def jejak(x, sr, fps, potongan=None):
    n = int(np.ceil(len(x) * fps / sr))
    if potongan is None: K, r, mutu = dari_energi(x, sr, fps), [], 'perkiraan-energi'
    else: (K, r), mutu = lintasan(potongan, n, fps, energi(x, sr, fps, n)), 'fonem'
    return {'skema': 1, 'fps': fps, 'frames': n, 'kunci': list(KUNCI), 'nilai': np.round(K, 5).tolist(), 'frameRapat': r, 'mutu': mutu}
