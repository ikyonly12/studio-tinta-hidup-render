"""Penggubah: musik ditulis dari rencana `skor` di timeline (engine/director/bunyi.js), bukan diputar dari pola tetap.
- Tempo dilenturkan supaya awal babak dan titik kejadian jatuh tepat di ketukan (cara film: hit point).
- Satu tema tokoh. Selama cerita belum selesai ia terpotong atau berakhir menggantung; baru utuh saat masalahnya selesai.
- Tiap birama diingat: iringan dan lagu tidak boleh mengulang birama yang sama persis di dalam satu episode.
- Alat musik dari bank nada (assets/shared/bunyi, dibuat tools/bank_bunyi.py). Semua fungsi murni terhadap rencana dan seed."""
import json
from functools import lru_cache
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.ndimage import map_coordinates
from scipy.signal import butter, fftconvolve, sosfilt
SR = 48000; AKAR = Path(__file__).resolve().parents[2]; BANK = AKAR / 'assets/shared/bunyi'
DASAR = {n: i for i, n in enumerate(('C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'))}
MODUS = {'mayor': (0, 2, 4, 5, 7, 9, 11), 'lidia': (0, 2, 4, 6, 7, 9, 11), 'dorian': (0, 2, 3, 5, 7, 9, 10), 'minor': (0, 2, 3, 5, 7, 8, 10), 'harmonik': (0, 2, 3, 5, 7, 8, 11)}
KOSA = json.loads((AKAR / 'engine/director/skor.json').read_text('utf8')); RASA = KOSA['rasa']; KEJADIAN = tuple(KOSA['kejadian'])  # satu sumber dengan sutradara
# Tema Arsy: (derajat, lama dalam ketuk). Separuh pertama membuka, separuh kedua menutup dengan dua akhir.
TEMA = {'buka': ((0, 1), (2, .5), (4, .5), (7, 1.5), (5, .5), (4, 1), (2, .5), (3, .5), (4, 2)), 'tanya': ((5, 1), (4, .5), (2, .5), (1, 1.5), (2, .5), (1, 4)), 'jawab': ((5, 1), (4, .5), (2, .5), (1, 1.5), (-1, .5), (0, 4))}
SEL = {'jarang': (((0, 1.5), (1, .5), (2, 2)), ((None, 1), (0, 1), (1, 2)), ((0, 3), (None, 1))), 'sedang': (((0, 1), (1, .5), (2, .5), (1, 2)), ((0, .5), (1, .5), (2, 1), (0, 1), (None, 1)), ((None, .5), (0, .5), (1, 1), (2, 1.5), (1, .5)), ((0, 1.5), (2, .5), (1, 1), (0, 1))),
       'rapat': (((0, .5), (1, .5), (0, .5), (2, .5), (1, 1), (None, 1)), ((0, .5), (None, .5), (0, .5), (1, .5), (2, 1), (1, 1)), ((2, .5), (1, .5), (0, 1), (None, .5), (1, .5), (2, 1)), ((None, .5), (0, .5), (1, .5), (2, .5), (3, 1.5), (2, .5)))}

class Bank:
    """Nada dan ketukan siap pakai. Nada yang tidak ada digeser dari yang terdekat."""
    def __init__(s, akar=BANK):
        p = Path(akar) / 'bank.json'
        if not p.exists(): raise SystemExit(f'{p} belum ada. Ekstrak ulang paket.')
        s.akar, s.isi = Path(akar), json.loads(p.read_text('utf8')); s.nada = {a: sorted(int(m) for m in d['berkas']) for a, d in s.isi['nada'].items()}
    @lru_cache(maxsize=600)
    def mentah(s, nama): x, sr = sf.read(s.akar / nama, dtype='float32'); assert sr == SR, nama; return x if x.ndim == 1 else x.mean(1)
    @lru_cache(maxsize=400)
    def ambil(s, alat, midi):
        if alat not in s.nada: raise ValueError(f'alat "{alat}" tidak ada di bank. Yang ada: {", ".join(s.nada)}')
        N = s.nada[alat]
        while midi < N[0] - 3: midi += 12
        while midi > N[-1] + 3: midi -= 12
        m = min(N, key=lambda k: abs(k - midi)); x = s.mentah(s.isi['nada'][alat]['berkas'][str(m)]); r = 2 ** ((midi - m) / 12)
        return x if m == midi else map_coordinates(x, [np.arange(int(len(x) / r) - 2) * r], order=3, mode='nearest').astype('float32')
    def pukul(s, nama, seed=0): K = s.isi['pukul'][nama]; return s.mentah(K[int(seed) % len(K)])

def _tempo(b, titik):
    """Peta ketuk -> detik untuk satu babak. Titik kejadian di dalamnya dipaksa jatuh di ketukan bulat."""
    a, z, bpm = b['a'], b['z'], b['tempo']; J = [a]
    for t in sorted(titik):
        if t - J[-1] > 60 / bpm * 1.4 and z - t > 60 / bpm * 0.9: J.append(t)
    J.append(z); K = [0.0]
    for p, q in zip(J, J[1:]): n = (q - p) * bpm / 60; K.append(K[-1] + max(1.0, round(n)))
    return np.array(K), np.array(J)

def gubah(skor, bank=None):
    """Kembalikan (kejadian nada, laporan). Nada: dict(t, alat, midi|pukul, v, d, pan, lapis)."""
    r = np.random.default_rng(int(skor.get('seed', 0)) & 0xFFFFFFFF); dasar0 = 62 + (DASAR[skor.get('dasar', 'D')] - 2 + 6) % 12 - 6; N, lap, ingat = [], [], set(); B = []
    for b in skor['babak']:
        R = {**RASA[b['rasa']], **{k: b[k] for k in ('tempo', 'lagu', 'alat', 'iring', 'geser') if b.get(k) is not None}}; B.append({**b, 'R': R, 'a': b['inSampel'] / SR, 'z': b['outSampel'] / SR, 'tempo': R['tempo'], 'dasar': dasar0 + R['geser'], 'skala': MODUS[R['modus']]})
    K = [{**k, 't': k['sampel'] / SR, 'l': k.get('lama', 0) / SR} for k in skor.get('kejadian', [])]; vo = [(a / SR, z / SR) for a, z in skor.get('bicara', [])]; bicara = lambda t: any(a - 0.08 <= t < z for a, z in vo)
    def nada(t, alat, midi, v, d, pan=0.0, lapis='iring'): N.append(dict(t=float(t), alat=alat, midi=int(round(midi)), v=float(np.clip(v, 0.03, 1)), d=float(d), pan=float(pan), lapis=lapis))
    def pukul(t, nama, v, pan=0.0, lapis='ketuk'): N.append(dict(t=float(t), pukul=nama, seed=int(r.integers(1 << 30)), v=float(np.clip(v, 0.03, 1)), d=9.0, pan=float(pan), lapis=lapis))
    nomor = 0
    for ib, b in enumerate(B):
        R, sk = b['R'], b['skala']; derajat = lambda d, s=sk, o=b['dasar']: o + s[d % 7] + 12 * (d // 7)
        kk, jj = _tempo(b, [k['t'] for k in K if k['jenis'] in ('hentak', 'mekar', 'lega', 'jenaka') and b['a'] < k['t'] < b['z']]); T = lambda q, kk=kk, jj=jj: float(np.interp(q, kk, jj)); total = float(kk[-1]); e0, e1 = b['tenaga']; E = lambda q: e0 + (e1 - e0) * min(1, q / max(total, 1e-6))
        L = lambda q, n: T(min(total, q + n)) - T(q); akor = R['akor'][int(r.integers(len(R['akor'])))]; per = 2.0 if R['iring'] in ('pacu', 'jinjit') and total <= 8 else 4.0; birama = int(np.ceil(total / per - 1e-6)); tema = b.get('tema'); isi_lagu = []; laju_nyata = 60 * total / max(1e-6, b['z'] - b['a'])
        akhir = ib == len(B) - 1; C = [akor[(i + (0 if per == 4 else i // 2)) % len(akor)] for i in range(birama)]
        if tema in ('utuh', 'jawab') and birama >= 2: C[-1] = 0; C[-2] = 4
        elif tema == 'tanya' and birama >= 1: C[-1] = 4
        if ib + 1 < len(B) and birama >= 3 and not tema: C[-1] = 4  # dorong ke babak berikutnya
        # ---- lagu ----
        if R['iring'] not in ('diam',) and tema != 'tidak':
            if tema in ('buka', 'tanya', 'jawab', 'utuh'):
                frasa = {'buka': TEMA['buka'], 'tanya': TEMA['buka'] + TEMA['tanya'], 'jawab': TEMA['jawab'], 'utuh': TEMA['buka'] + TEMA['jawab']}[tema]; pj = sum(x[1] for x in frasa)
                if total < pj * 0.62: frasa = {'tanya': TEMA['tanya'], 'utuh': TEMA['jawab']}.get(tema, frasa); pj = sum(x[1] for x in frasa)
                skl = 1.0
                while total < pj * skl * 0.8 and skl > 0.26: skl /= 2
                while total > pj * skl * 2.2: skl *= 2
                q = max(0.0, total - pj * skl) if tema in ('jawab', 'utuh', 'tanya') and total < pj * skl * 1.6 else 0.0; q = round(q * 2) / 2
                for d, n in frasa: isi_lagu.append((q, d, n * skl)); q += n * skl
            else:
                rapat = 'jarang' if R['iring'] in ('renggang', 'apung', 'alun') else 'rapat' if R['iring'] == 'pacu' else 'sedang'; pusat = 4; sel = None
                for i in range(birama):
                    if tema == 'potong' and i % 4 == 0:
                        q = i * per
                        for d, n in TEMA['buka'][:5]: isi_lagu.append((q, d + (0 if i == 0 else int(r.choice([-1, 1, 2]))), n)); q += n
                        continue
                    if i % 4 == 3 and birama > 3 or (i > 0 and r.random() < 0.18): continue  # napas
                    for coba in range(12):
                        if sel is None or i % 2 == 0 or coba > 5: sel = SEL[rapat][int(r.integers(len(SEL[rapat])))]
                        akar = C[i] + int(r.choice([0, 2, 4])); akar += 7 * round((pusat - akar) / 7); arah = int(r.choice([-1, 1])); G = tuple((None if s is None else akar + arah * s, n) for s, n in sel)
                        if ('lagu', b['rasa'], G) not in ingat: break
                    ingat.add(('lagu', b['rasa'], G)); q = i * per; pusat = int(np.clip(pusat + r.choice([-1, 0, 1, 2]), 2, 9))
                    for d, n in G:
                        if q - i * per >= per: break
                        if d is not None: isi_lagu.append((q, d, n))
                        q += n
            for q, d, n in isi_lagu:
                if q >= total - 1e-6 or bicara(T(q)): continue
                e = E(q); kuat = 0.42 + 0.42 * e + (0.08 if q % per < 1e-6 else 0); m = derajat(d) + (12 if R['lagu'] in ('marimba', 'celesta', 'pizzicato') else 0); nada(T(q), R['lagu'], m, kuat, max(0.12, L(q, n) * (0.55 if R['lagu'] == 'pizzicato' else 1.05)), 0.12, 'lagu')
                if e > 0.72 and tema: nada(T(q), 'harp' if R['lagu'] != 'harp' else 'celesta', m + 12, kuat * 0.45, L(q, n), -0.3, 'lagu')
        # ---- iringan ----
        for i in range(birama):
            q0, c = i * per, C[i]; n = min(per, total - q0); e = E(q0); tri = [c, c + 2, c + 4]; bas = derajat(c) - 24 + (12 if derajat(c) - 24 < 38 else 0); redup = 0.72 if bicara(T(q0)) else 1.0
            for coba in range(14):
                var = tuple(int(x) for x in r.integers(0, 6, 4)); kunci = (R['iring'], c, var)
                if kunci not in ingat: break
            ingat.add(kunci); g = lambda dq, nm, al, m, v, ln, p, lp='iring': nada(T(q0 + dq), al, m, v * redup, max(0.1, L(q0 + dq, ln)), p, lp) if dq < n - 1e-6 else None
            I = R['iring']; al = R['alat']; tangga = [derajat(x) for x in (c, c + 2, c + 4, c + 7, c + 9, c + 11)]
            if I == 'alir':
                pola = ((0, 2, 3, 4, 3, 2, 1, 2), (0, 2, 4, 3, 5, 3, 4, 2), (0, 1, 2, 3, 4, 3, 2, 3), (0, 3, 2, 4, 3, 5, 4, 3), (0, 2, 3, 2, 4, 3, 5, 4), (0, 3, 4, 5, 4, 3, 2, 1))[var[0]]
                for k in range(int(per * 2)):
                    if e < 0.35 and k % 2 or (k == var[1] + 2 and e < 0.75): continue
                    g(k / 2, 0, al, tangga[pola[k % 8]] - 12, 0.3 + 0.28 * e + 0.08 * (k % 4 == 0), 1.6, -0.28 + 0.09 * pola[k % 8])
                if e > 0.2: g(0, 0, 'upright_bass', bas, 0.4 + 0.2 * e, per * 0.9, 0, 'bas')
                if e > 0.6: g(per / 2, 0, 'upright_bass', bas + 7, 0.36 + 0.15 * e, per * 0.45, 0, 'bas')
                if e > 0.5: [g(0, 0, 'string_pad', m, 0.24 + 0.2 * e, per, p, 'alas') for m, p in ((tangga[1], -0.4), (tangga[2], 0.4))]
            elif I == 'jinjit':
                for k in range(int(per)):
                    if k % 2 == 0: g(k, 0, al if al == 'pizzicato' else 'upright_bass', bas + (0 if k % 4 == 0 else (7, -5, 7, 4 if R['modus'] == 'mayor' else 3, 7, 12)[var[k // 2]]), 0.46 + 0.24 * e, 0.5, -0.12, 'bas')
                    elif var[k % 4] != 5: [g(k + (0.5 if var[2] == k else 0), 0, al, m, 0.3 + 0.24 * e, 0.35, p) for m, p in ((tangga[1], -0.35), (tangga[2] if var[1] % 2 else tangga[3], 0.35))]
                if e > 0.4: [pukul(T(q0 + k + 0.5), 'kayu', 0.16 + 0.22 * e, 0.4 - 0.2 * (k % 2)) for k in range(int(n)) if var[3] != k and q0 + k + 0.5 < total]
                if e > 0.62: pukul(T(q0), 'cajon-bas', 0.3 + 0.3 * e)
            elif I == 'pacu':
                bentuk = ((0, 0, 4, 0, 2, 0, 4, 2), (0, 4, 0, 2, 0, 4, 7, 4), (0, 0, 2, 0, 4, 0, 2, 4), (0, 2, 4, 2, 0, 4, 2, 0), (0, 0, 7, 0, 4, 0, 2, 0), (0, 4, 2, 4, 0, 2, 4, 7))[var[0]]
                for k in range(int(per * 2)): g(k / 2, 0, al, derajat(c + bentuk[(k + var[1] % 2 * 2) % 8]) - 12, 0.36 + 0.3 * e + (0.14 if k % (3 if var[2] % 2 else 4) == 0 else 0), 0.3, -0.25 + 0.06 * k)
                for k in range(int(per)): g(k, 0, 'upright_bass', bas + (0, 0, 7, 0, 12, 7)[(k + var[3]) % 6], 0.48 + 0.26 * e, 0.6, 0, 'bas')
                for k in range(int(per * 2)):
                    if q0 + k / 2 >= total: break
                    if e > 0.3: pukul(T(q0 + k / 2), 'kocok', 0.14 + 0.2 * e + 0.1 * (k % 2), 0.35)
                    if e > 0.45 and k % 4 == 0: pukul(T(q0 + k / 2), 'cajon-bas', 0.36 + 0.36 * e)
                    if e > 0.45 and k % 4 == 2: pukul(T(q0 + k / 2), 'cajon-tepi', 0.3 + 0.36 * e, 0.1)
                    if e > 0.65 and k in (var[1], var[2] + 2): pukul(T(q0 + k / 2 + (0.25 if q0 + k / 2 + 0.25 < total else 0)), 'bongo-tinggi' if k % 2 else 'bongo-rendah', 0.26 + 0.28 * e, -0.35)
            elif I == 'detak':
                sub = 2 if e > 0.55 else 1
                for k in range(int(per * sub)): g(k / sub, 0, 'pizzicato', bas + 12 * (var[k % 4] == 5), 0.34 + 0.34 * e, 0.4, -0.1, 'bas'); g(k / sub + 0.5 / sub, 0, al, tangga[(1, 2, 1, 3, 2, 1)[var[(k + 1) % 4]]] + (1 if var[0] == k else 0), 0.2 + 0.26 * e, 0.3, 0.3)
                g(0, 0, 'felt_piano', bas, 0.4 + 0.3 * e, per, 0, 'bas'); g(0, 0, 'string_pad', tangga[0], 0.2 + 0.26 * e, per, 0.3, 'alas')
                if e > 0.5: g(0, 0, 'string_pad', tangga[2] + (1 if i % 2 else 0), 0.14 + 0.24 * e, per, -0.4, 'alas'); pukul(T(q0), 'timpani', 0.2 + 0.3 * e)
            elif I == 'renggang':
                g(0, 0, 'felt_piano' if b['rasa'] == 'cemas' else 'upright_bass', bas, 0.36 + 0.2 * e, per * 0.95, -0.1, 'bas')
                for k in sorted(set(1 + 0.5 * x for x in var[:2 if e < 0.5 else 3])): g(k, 0, al, tangga[(1, 2, 3, 4, 3, 2)[var[int(k) % 4]]], 0.24 + 0.24 * e, 1.2, 0.3)
                if b['rasa'] == 'cemas': g(0, 0, 'string_pad', tangga[0], 0.16 + 0.22 * e, per, 0.35, 'alas')
            elif I == 'apung':
                [g(0, 0, 'string_pad', m, 0.26 + 0.2 * e, per, p, 'alas') for m, p in ((tangga[0], -0.45), (tangga[2], 0), (tangga[4], 0.45))]; [g(0.5 + k * 0.5, 0, al, tangga[(k + var[0]) % 6] + 12, 0.2 + 0.2 * e, 2, -0.3 + 0.12 * k) for k in range(5) if k != var[1]]
            elif I == 'alun':
                g(0, 0, 'felt_piano', bas, 0.36 + 0.2 * e, per, -0.15, 'bas'); urut = ((0, 2, 3), (0, 3, 4), (2, 3, 1), (0, 2, 4), (1, 2, 3), (2, 4, 3))[var[0]]
                for k, u in enumerate(urut): g(1 + k * (1 if var[1] % 2 else 0.75), 0, 'felt_piano' if e < 0.4 else al, tangga[u] - (12 if u > 1 else 0), 0.26 + 0.22 * e, 2.4, -0.2 + 0.2 * k)
                if e > 0.35: [g(0, 0, 'string_pad', m, 0.18 + 0.24 * e, per, p, 'alas') for m, p in ((tangga[0], -0.4), (tangga[1], 0.4))]
            elif I == 'diam':
                if i == 0: g(0, 0, 'string_pad', derajat(4), 0.2 + 0.2 * e, total, 0.2, 'alas')
                if i % 2 == 0: g(0, 0, 'felt_piano', derajat((0, 4, 2, 7, 0, 4)[var[0]]), 0.2 + 0.2 * e, per * 1.5, 0.1)
        # isian pendek menuju babak berikutnya bila tenaganya naik
        if not akhir and B[ib + 1]['tenaga'][0] > e1 + 0.12 and total >= 3 and R['iring'] not in ('diam', 'apung'): [pukul(T(total - 1 + k * 0.25), ('bongo-rendah', 'bongo-rendah', 'bongo-tinggi', 'bongo-tinggi')[k], 0.28 + 0.1 * k, -0.2 + 0.1 * k) for k in range(4)]
        lap.append({'rasa': b['rasa'], 'dari': round(b['a'], 2), 'sampai': round(b['z'], 2), 'ketuk': total, 'bpm': round(laju_nyata, 1), 'bpmDasar': R['tempo'], 'birama': birama, 'tema': tema or 'bebas'})
    # ---- kejadian ----
    di = lambda t: next((b for b in B if b['a'] - 1e-6 <= t < b['z']), B[-1])
    for k in K:
        b, t, l = di(k['t']), k['t'], k['l']; o, sk = b['dasar'], b['skala']; d = lambda x: o + sk[x % 7] + 12 * (x // 7); j = k['jenis']; v = 0.55 + 0.4 * k.get('kuat', 0.7)
        if j in ('henti', 'gantung'):
            l = l or 0.8
            for n in N:
                if t - 1e-3 <= n['t'] < t + l: n['v'] = 0
                elif n['t'] < t < n['t'] + n['d']: n['d'] = t - n['t'] + 0.02
            N[:] = [n for n in N if n['v'] > 0]
        if j == 'gantung': nada(t, 'string_pad', d(7) + 12, 0.34 * v, l, 0.25, 'kejadian'); nada(t, 'string_pad', d(4) + 12, 0.28 * v, l, -0.25, 'kejadian'); nada(t, 'celesta', d(7) + 12, 0.3 * v, 2, 0, 'kejadian')
        elif j == 'hentak': [nada(t, 'pizzicato', d(x) - s, v, 0.45, p, 'kejadian') for x, s, p in ((0, 24, 0), (0, 12, -0.3), (2, 0, 0.3), (4, 0, -0.2), (7, 0, 0.2))]; nada(t, 'felt_piano', d(0) - 24, v, 0.8, 0, 'kejadian'); pukul(t, 'timpani', 0.75 * v, 0, 'kejadian'); pukul(t, 'cajon-bas', 0.8 * v, 0, 'kejadian')
        elif j == 'naik':
            l = l or 0.9; m = max(5, int(l / 0.07)); [nada(t - l * (1 - (x / m) ** 0.75), 'harp', d(x - 2), (0.2 + 0.4 * x / m) * v, 1.2, -0.4 + 0.8 * x / m, 'kejadian') for x in range(m)]; N.append(dict(t=t, pukul='simbal-naik', seed=0, v=0.42 * v, d=9.0, pan=0.0, lapis='kejadian', puncakDi=True))
        elif j == 'turun': l = l or 0.8; m = max(5, int(l / 0.085)); [nada(t + l * (x / m) ** 0.85, ('marimba', 'pizzicato')[x % 2], d(9) - x, (0.6 - 0.15 * x / m) * v, 0.25, 0.4 - 0.8 * x / m, 'kejadian') for x in range(m)]
        elif j == 'mekar': [nada(t + 0.045 * i, 'harp', d(x) - 12, (0.75 - 0.03 * i) * v, 4, -0.4 + 0.1 * i, 'kejadian') for i, x in enumerate((0, 4, 7, 9, 11, 14, 16))]; nada(t, 'felt_piano', d(0) - 24, 0.7 * v, 4, 0, 'kejadian'); nada(t, 'felt_piano', d(4) - 12, 0.5 * v, 4, 0, 'kejadian'); [nada(t + 0.28 + 0.16 * i, 'celesta', d(x) + 12, 0.36 * v, 2, 0.3 - 0.2 * i, 'kejadian') for i, x in enumerate((4, 7, 9))]; [nada(t, 'string_pad', d(x), 0.34 * v, 2.6, p, 'kejadian') for x, p in ((0, -0.4), (2, 0.4), (4, 0))]
        elif j == 'jenaka': [nada(t + a, 'pizzicato', d(x) - 12, u * v, 0.3, p, 'kejadian') for a, x, u, p in ((0, 4, 0.7, -0.2), (0.15, 3, 0.6, 0.1), (0.42, 0, 0.9, 0))]; pukul(t + 0.42, 'kayu', 0.55 * v, 0.2, 'kejadian')
        elif j == 'lega': [nada(t + 0.06 * i, 'felt_piano' if i < 3 else 'harp', d(x) - 12, (0.62 - 0.04 * i) * v, 5, -0.3 + 0.12 * i, 'kejadian') for i, x in enumerate((-7, 0, 4, 7, 9, 11))]
    return sorted(N, key=lambda n: n['t']), lap

def _kamar(basah, seed=5, lama=1.5):
    r = np.random.default_rng(seed); n = int(lama * SR); t = np.arange(n) / SR; w = r.standard_normal((n, 2)) * np.exp(-6.9 * t / lama)[:, None]; w[:int(0.012 * SR)] = 0; w = sosfilt(butter(1, [220, 5200], 'band', fs=SR, output='sos'), w, axis=0); return w / np.sqrt((w ** 2).sum(0)).mean()
def main_nada(N, n, bank=None, basah=0.28, seed=0):
    """Bunyikan daftar nada menjadi stereo n sampel."""
    bank = bank or Bank(); r = np.random.default_rng((int(seed) ^ 0x51CE) & 0xFFFFFFFF); y = np.zeros((n + 6 * SR, 2), 'float32'); halus = butter(1, 1500, 'low', fs=SR, output='sos')
    for z in N:
        if 'pukul' in z: x = bank.pukul(z['pukul'], z['seed'])
        else: x = bank.ambil(z['alat'], z['midi'])
        i = int((z['t'] + (0 if z['lapis'] == 'kejadian' else r.normal(0, 0.004))) * SR) - (int(np.argmax(np.abs(x))) if z.get('puncakDi') else 0); x = x[-i:] if i < 0 else x; i = max(0, i)
        lepas = 0.35 if z.get('alat') in ('string_pad', 'harp') else 0.12; m = min(len(x), int((z['d'] + lepas) * SR), len(y) - i)
        if m <= 64: continue
        x = x[:m].astype('float64'); k = min(m, int(lepas * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; terang = np.clip(0.25 + z['v'], 0, 1)  # dimainkan pelan = lebih gelap
        if terang < 0.98: x = terang * x + (1 - terang) * sosfilt(halus, x)
        a = (np.clip(z['pan'], -1, 1) + 1) * np.pi / 4; g = z['v'] ** 1.6; y[i:i + m, 0] += x * g * np.cos(a); y[i:i + m, 1] += x * g * np.sin(a)
    I = _kamar(basah); w = np.stack([fftconvolve(y[:, c], I[:, c])[:len(y)] for c in (0, 1)], 1); y = y + basah * w; return y[:n]
def mainkan(skor, n, bank=None):
    """Skor -> stem musik stereo n sampel dalam tingkat keras akhirnya. Laporan berisi tempo nyata tiap babak."""
    bank = bank or Bank(); N, lap = gubah(skor, bank); batas = [b['inSampel'] for b in skor['babak']] + [n]; basah = np.average([RASA[b['rasa']]['basah'] for b in skor['babak']], weights=np.maximum(1, np.diff(batas))); y = main_nada(N, n, bank, basah, skor.get('seed', 0))
    # Tiap babak ditata ke tingkat keras yang diminta tenaganya (0 = -37 dB, 1 = -23 dB), jadi tenang benar-benar tenang dan musik tidak menelan efek
    ada = sosfilt(butter(1, 1.2, 'low', fs=SR, output='sos'), (y ** 2).mean(1)); B = skor['babak']; titik, nilai = [], []
    for b in B:
        a, z = b['inSampel'], min(n, b['outSampel']); w = np.maximum(ada[a:z:480], 0); keras = 10 * np.log10(np.percentile(w, 70) + 1e-9) if len(w) else -60; f = min((z - a) // 4, int(0.12 * SR))
        for s, v in ((a + f, b['tenaga'][0]), (max(a + f + 1, z - f), b['tenaga'][1])): titik.append(s); nilai.append(np.clip(-37 + 14 * v - keras, -40, 24))
    g = np.interp(np.arange(n), titik, nilai); y = y * (10 ** (g / 20))[:, None]; f = min(n // 4, int(1.2 * SR)); y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None]; return y, {'babak': lap, 'nada': len(N)}
