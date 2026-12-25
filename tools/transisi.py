"""Transisi layar penuh seri Arsy (style-03 "Tinta Hidup"): sapuan kuas, cipratan, sobekan, kain, cahaya, dan lima penghubung lain.
gabung(jenis, A, B, u) murni dari masukannya: tidak ada keadaan tersimpan, jadi frame boleh dihitung dalam urutan apa pun.
Semua ukuran memakai satuan U = sisi pendek / 540, sehingga bentuknya sama di 540, 720, dan 1080.
  python tools/transisi.py --rencana rencana.json"""
import collections, functools, json, math, sys, zlib
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
AKAR = Path(__file__).resolve().parents[1]
TINTA = (43, 22, 54); KREM = (251, 238, 210); MUSTAR = (240, 178, 62); KORAL = (232, 105, 74); TOSKA = (42, 140, 138); PUTIH = (255, 252, 244)
WARNA = {'tinta': TINTA, 'terung': TINTA, 'krem': KREM, 'mustar': MUSTAR, 'koral': KORAL, 'toska': TOSKA, 'putih': PUTIH}
ARAH = ('kanan', 'kiri', 'atas', 'bawah')

# ---- Alat kecil ----
class Salah(ValueError): pass
class Simpanan(collections.OrderedDict):
    """Hasil acak per benih, dibatasi ukurannya supaya aman di mesin 4 GB. Isinya hanya mempercepat, tidak mengubah hasil."""
    batas = 130e6
    def ambil(s, kunci, buat):
        if kunci in s: s.move_to_end(kunci); return s[kunci]
        z = buat(); s[kunci] = z
        while len(s) > 1 and sum(map(s.berat, s.values())) > s.batas: s.popitem(last=False)
        return z
    @staticmethod
    def berat(z): return z.nbytes if isinstance(z, np.ndarray) else sum(map(Simpanan.berat, z)) if isinstance(z, (tuple, list)) else 0
SIMPAN = Simpanan()
def acak(benih, *nama): return np.random.default_rng([int(benih) & 0xFFFFFFFF, zlib.crc32(repr(nama).encode())])
def naik(x, a, b): t = np.clip((x - a) * (1 / (b - a)), 0, 1); return t * t * (3 - 2 * t)
def antara(u, a, b): return min(1.0, max(0.0, (u - a) / (b - a)))
def halus(t): t = min(1.0, max(0.0, t)); return t * t * (3 - 2 * t)
def pegas(t, ayun=1.5, redam=5.0):
    """0 ke 1, melewati sasaran lalu membal kembali. Tepat 1 di t = 1."""
    if t <= 0: return 0.0
    if t >= 1: return 1.0
    return 1 - math.exp(-redam * t) * math.cos(2 * math.pi * ayun * t) * (1 - t)
def goyang(t, ayun=1.6, redam=4.5):
    """Sisa getaran: 0 di awal, berayun, dan tepat 0 di akhir."""
    return 0.0 if t <= 0 or t >= 1 else math.exp(-redam * t) * math.sin(2 * math.pi * ayun * t) * (1 - t)
def campur(a, b, t): return tuple(int(round(x + (y - x) * t)) for x, y in zip(a, b))
def warna(w):
    if isinstance(w, str):
        if w in WARNA: return WARNA[w]
        h = w.lstrip('#')
        if len(h) == 6:
            try: return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
            except ValueError: pass
    elif isinstance(w, (list, tuple)) and len(w) == 3 and all(isinstance(q, (int, float)) and 0 <= q <= 255 for q in w): return tuple(int(q) for q in w)
    raise Salah(f'warna tidak dikenal: {w!r}. Pakai {", ".join(WARNA)} atau #rrggbb')
def daftar_warna(o, bawaan):
    """Satu warna mengganti warna utama; daftar warna mengganti berurutan dari utama."""
    w = o.get('warna')
    if w is None: return list(bawaan)
    L = [warna(w)] if isinstance(w, str) or (len(w) == 3 and isinstance(w[0], (int, float))) else [warna(q) for q in w]
    return (L + [b for b in bawaan if b not in L])[:len(bawaan)]
def arah(o, bawaan='kanan'):
    a = o.get('arah') or bawaan
    if a not in ARAH: raise Salah(f'arah tidak dikenal: {a!r}. Pakai {", ".join(ARAH)}')
    return a
def titik(o, nama, bawaan):
    p = o.get(nama)
    if p is None: p = bawaan
    if not isinstance(p, (list, tuple)) or len(p) != 2 or not all(isinstance(q, (int, float)) for q in p): raise Salah(f'{nama} harus [x, y] dalam 0..1, bukan {p!r}')
    return float(p[0]), float(p[1])
def ke_kanon(I, a):
    """Putar gambar supaya gerak selalu dari kiri ke kanan; semua transisi berarah cukup ditulis sekali."""
    if I is None or a == 'kanan': return I
    return cv2.flip(I, 1) if a == 'kiri' else cv2.transpose(I) if a == 'bawah' else cv2.transpose(cv2.flip(I, 0))
def dari_kanon(I, a):
    if a == 'kanan': return I
    return cv2.flip(I, 1) if a == 'kiri' else cv2.transpose(I) if a == 'bawah' else cv2.flip(cv2.transpose(I), 0)
def geser_kanon(a, x, y):
    """Vektor layar menjadi vektor kanon."""
    return {'kanan': (x, y), 'kiri': (-x, y), 'bawah': (y, x), 'atas': (-y, x)}[a]
@functools.lru_cache(16)
def _polos(h, w, c): Z = cv2.merge([np.full((h, w), q, np.uint8) for q in c]); Z.setflags(write=False); return Z
def polos(bentuk, w): return _polos(bentuk[0], bentuk[1], tuple(int(q) for q in w))
def timpa(D, C, a):
    """C di atas D dengan topeng a (float32 0..1). C boleh gambar atau satu warna. Hanya lajur yang tertutup yang dihitung; D tidak diubah."""
    a = np.asarray(a, np.float32); k = np.flatnonzero(a.max(0) > 0.002)
    if not len(k): return D
    x0, x1 = int(k[0]), int(k[-1]) + 1
    if not isinstance(C, np.ndarray): C = polos(D.shape, C)
    q = np.ascontiguousarray(a[:, x0:x1]); Z = cv2.blendLinear(np.ascontiguousarray(C[:, x0:x1]), np.ascontiguousarray(D[:, x0:x1]), q, 1 - q)
    if x1 - x0 == a.shape[1]: return Z
    H = D.copy(); H[:, x0:x1] = Z; return H
def geser(M, dx, dy):
    """Geser topeng bayangan sejauh piksel bulat; celahnya diisi pinggirnya."""
    dx, dy = int(round(dx)), int(round(dy)); h, w = M.shape; Z = cv2.copyMakeBorder(M, max(dy, 0), max(-dy, 0), max(dx, 0), max(-dx, 0), cv2.BORDER_REPLICATE); return Z[max(-dy, 0):max(-dy, 0) + h, max(-dx, 0):max(-dx, 0) + w]
def bidik(I, skala=1.0, dx=0.0, dy=0.0, poros=None, ke=None, putar=0.0, halus_=cv2.INTER_CUBIC, tepi=cv2.BORDER_REFLECT_101):
    """Perbesar/geser/putar gambar di sekitar poros (piksel). Pinggirnya dicerminkan, jadi tidak pernah ada celah kosong."""
    h, w = I.shape[:2]; px, py = poros or (w / 2, h / 2); qx, qy = ke or (px, py)
    if abs(skala - 1) < 1e-5 and abs(dx) + abs(dy) + abs(qx - px) + abs(qy - py) < 1e-3 and not putar: return I
    c, s = math.cos(math.radians(putar)) * skala, math.sin(math.radians(putar)) * skala
    M = np.float64([[c, -s, qx + dx - c * px + s * py], [s, c, qy + dy - s * px - c * py]])
    return cv2.warpAffine(I, M, (w, h), flags=halus_, borderMode=tepi)
def derau(benih, nama, h, w, U, sy, sx):
    """Derau halus 0..1 dengan butir sy x sx satuan. Jumlah butir tidak bergantung resolusi."""
    m, n = math.ceil(h / U / sy) + 3, math.ceil(w / U / sx) + 3; k = acak(benih, nama, m, n).random((m, n)).astype(np.float32)
    z = cv2.resize(k, (max(w, round(n * sx * U)), max(h, round(m * sy * U))), interpolation=cv2.INTER_CUBIC); return z[:h, :w].copy()
def ratakan(N):
    """Ubah derau menjadi peringkat 0..1, sehingga ambang 0,2 berarti kira-kira 20% luasnya."""
    q = np.quantile(N[::7, ::7], np.linspace(0, 1, 33)); q += np.arange(33) * 1e-6; return np.interp(N, q, np.linspace(0, 1, 33)).astype(np.float32)
def medan(h, w, buat, k=4):
    """Medan bergelombang lebar dihitung di kisi seperempat ukuran lalu diregangkan: hasilnya sama untuk mata, jauh lebih cepat."""
    m, n = math.ceil(h / k), math.ceil(w / k); y = ((np.arange(m, dtype=np.float32) + 0.5) * (h / m) - 0.5)[:, None]; x = ((np.arange(n, dtype=np.float32) + 0.5) * (w / n) - 0.5)[None]
    return [cv2.resize(np.broadcast_to(z, (m, n)).astype(np.float32), (w, h), interpolation=cv2.INTER_LINEAR) for z in buat(x, y)]
def lereng(F):
    """1 / kemiringan: mengubah selisih nilai menjadi jarak piksel, supaya tepinya halus di mana pun."""
    gy, gx = np.gradient(F); return (1 / np.sqrt(gx * gx + gy * gy + 1e-6)).astype(np.float32)
def tepi(F, iF=1.0):
    z = np.multiply(F, iF, dtype=np.float32); z += 0.5; return np.clip(z, 0, 1, out=z)
def poligon(h, w, P, S=2):
    """Topeng poligon halus: digambar dua kali lebih besar dengan pecahan piksel, lalu diperkecil."""
    Z = np.zeros((h * S, w * S), np.uint8)
    for p in P: cv2.fillPoly(Z, [np.round(np.clip(np.asarray(p, float), -9e4, 9e4) * S * 16).astype(np.int32)], 255, cv2.LINE_8, 4)
    return cv2.resize(Z, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
def bulatan(cx, cy, rx, ry=None, putar=0.0, n=40):
    ry = rx if ry is None else ry; a = np.linspace(0, 2 * math.pi, n, endpoint=False); c, s = math.cos(putar), math.sin(putar); x, y = rx * np.cos(a), ry * np.sin(a); return np.stack([cx + x * c - y * s, cy + x * s + y * c], 1)
def raster(h, w, U, sel=9.0):
    """Jarak ke pusat titik cetak terdekat (piksel) pada kisi miring 45 derajat."""
    def buat():
        y, x = np.mgrid[0:h, 0:w].astype(np.float32); s = sel * U; a = (x + y) / math.sqrt(2) / s; b = (x - y) / math.sqrt(2) / s; a = (a % 1 - 0.5) * s; b = (b % 1 - 0.5) * s; return np.sqrt(a * a + b * b).astype(np.float32)
    return SIMPAN.ambil(('raster', h, w, sel), buat)
def titik_cetak(gelap, h, w, U, sel=9.0, kisi=None):
    """gelap 0..1 menjadi titik cetak yang membesar; 1 berarti penuh."""
    return tepi(gelap * sel * U * 0.74 - (raster(h, w, U, sel) if kisi is None else kisi)) * (gelap > 0.02)
def kutub(h, w, cx, cy): y, x = np.mgrid[0:h, 0:w].astype(np.float32); return cv2.cartToPolar(x + 0.5 - cx, y + 0.5 - cy)
def pojok(h, w, cx, cy): return max(math.hypot(cx - x, cy - y) for x in (0, w) for y in (0, h))
def cat_tinta(benih, nama, h, w, U, dasar=TINTA, bintik=None, pusat=None):
    """Isi tinta: tiga nada datar mengikuti serat kuas dan noda basah, bukan satu warna mati."""
    def buat():
        Z = polos((h, w), dasar); terang, redup = campur(dasar, (128, 84, 150) if sum(dasar) < 240 else PUTIH, 0.30), campur(dasar, (18, 8, 30), 0.38 if sum(dasar) < 240 else 0.16)
        if pusat is None: S = derau(benih, (nama, 's'), h, w, U, 5, 170); K = derau(benih, (nama, 'k'), h, w, U, 34, 260)
        else:
            r, t = kutub(h, w, *pusat); L = 2048; ax = (t / (2 * math.pi) * (L - 1)).astype(np.float32)
            def putaran(q, sel_t, sel_r):
                k = derau(benih, (nama, q), 512, L, 1, sel_r, sel_t); f = np.linspace(0, 1, 160, dtype=np.float32)[None]; k[:, -160:] = k[:, -160:] * (1 - f) + k[:, :1] * f; return cv2.remap(k, ax, np.clip(r / U / 2.6, 0, 510).astype(np.float32), cv2.INTER_LINEAR)
            S = putaran('s', 17, 60); K = putaran('k', 120, 70)
        N = ratakan(0.62 * S + 0.38 * K); B = ratakan(derau(benih, (nama, 'b'), h, w, U, 70, 80)); iN = lereng(N)
        Z = timpa(Z, redup, tepi(B - 0.66, lereng(B)) * 0.9); Z = timpa(Z, terang, tepi(N - 0.80, iN)); Z = timpa(Z, campur(terang, (170, 120, 190) if sum(dasar) < 240 else PUTIH, 0.35), tepi(N - 0.945, iN))
        if pusat is not None: Z = timpa(Z, polos((h, w), dasar), 1 - naik(r, 90 * U, 420 * U))
        if bintik is not None:
            r_ = acak(benih, nama, 'bintik'); P = [[], []]
            for i in range(46): g = (2 + 9 * r_.random() ** 3) * U; P[i % 2].append(bulatan(r_.random() * w, r_.random() * h, g, g * r_.uniform(0.75, 1), r_.random() * 3))
            for p, c in zip(P, bintik): Z = timpa(Z, c, poligon(h, w, p))
        g = acak(benih, nama, 'serat').standard_normal((h // 2 + 1, w // 2 + 1)).astype(np.float32); g = cv2.resize(g, (w, h), interpolation=cv2.INTER_LINEAR) * 3.2; return np.clip(Z + g[..., None], 0, 255).astype(np.uint8)
    return SIMPAN.ambil(('cat', benih, nama, h, w, dasar, tuple(bintik or ()), pusat), buat)

# ---- 1. kuas: tiga sapuan bertumpuk, bergaris kering, searah gerak tokoh ----
def _lapis_kuas(benih, k, h, w, U, dasar):
    """Data diam satu sapuan: letak ujung tiap bulu, ekor, serat kering, dan catnya."""
    def buat():
        r = acak(benih, 'kuas', k, h > w); y, x = np.mgrid[0:h, 0:w].astype(np.float32); m = round(80 * U)
        lengkung = r.uniform(26, 44) * (1 if k % 2 else -1) * U; v = y + lengkung * np.sin(math.pi * x / w) + (x - w / 2) * r.uniform(-0.10, 0.10); s = x + (y - h / 2) * r.uniform(-0.12, 0.12)
        T = h + 2 * m; q = np.arange(T, dtype=np.float32) - m; nl = max(2, round(h / U / 270)); depan = np.full(T, -1e4, np.float32); buritan = np.full(T, 1e4, np.float32)
        for j in range(-1, nl + 1):
            c, l = (j + 0.5 + r.uniform(-0.12, 0.12)) * h / nl, h / nl * r.uniform(0.60, 0.68); e = (q - c) / l; mundur = (r.uniform(0, 60) + 120 * ((j + k) % 2)) * U
            depan = np.maximum(depan, np.where(np.abs(e) < 1.25, -mundur - (np.abs(e) ** 2.4) * 120 * U, -1e4)); buritan = np.minimum(buritan, np.where(np.abs(e) < 1.25, -(r.uniform(0, 50) + 80 * ((j + k) % 2)) * U + (np.abs(e) ** 2.4) * 70 * U, 1e4))
        def bulu(n):
            z = np.zeros(T, np.float32)
            for sel, amp in ((3.2, 15), (8, 26), (24, 22)): z += derau(benih, ('bulu', k, n, sel), 1, T, U, 1, sel)[0] * amp * U
            return z - 30 * U
        def garis(z): i = np.clip(v + m, 0, T - 2); a = i.astype(np.int32); f = i - a; return z[a] * (1 - f) + z[a + 1] * f
        D = garis(depan + bulu('d')) - s; E = s - garis(buritan + bulu('e')); D, E = D.astype(np.float32), E.astype(np.float32)
        def ikut(sv, ss, n): return cv2.remap(derau(benih, ('serat', k, n), T, w + 2 * m, U, sv, ss), (s + m).astype(np.float32), (v + m).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
        a, b = ikut(3.4, 150, 1), ikut(11, 300, 2); N = ratakan(0.6 * a + 0.4 * b); iN = lereng(N); C = ratakan(0.5 * ikut(4.5, 210, 3) + 0.5 * ikut(20, 330, 4)); iC = lereng(C)
        Z = polos((h, w), dasar); gelap = sum(dasar) < 240; Z = timpa(Z, campur(dasar, (196, 58, 58), 0.30) if not gelap else campur(dasar, (14, 6, 26), 0.45), tepi(0.30 - C, iC)); Z = timpa(Z, campur(dasar, PUTIH, 0.24) if not gelap else campur(dasar, (140, 92, 168), 0.32), tepi(C - 0.74, iC)); Z = timpa(Z, campur(dasar, PUTIH, 0.5) if not gelap else campur(dasar, (170, 120, 190), 0.5), tepi(C - 0.955, iC) * 0.9)
        # Di 1080 enam medan ini 56 MB per lapis; yang tidak perlu teliti disimpan setengah lebar supaya ketiga lapis muat di simpanan
        hemat = np.float16 if h * w > 1e6 else np.float32; return D, lereng(D).astype(hemat), E, lereng(E).astype(hemat), N.astype(hemat), iN.astype(hemat), Z
    return SIMPAN.ambil(('kuas', benih, k, h, w, dasar), buat)
def kuas(A, B, u, o, benih):
    a = arah(o); I = ke_kanon(A if u < 0.5 else B, a); h, w = I.shape[:2]; U = min(h, w) / 540; W3 = daftar_warna(o, (TINTA, KORAL, MUSTAR))
    # Gambar ikut terdorong kuas, lalu gambar baru membal ke tempatnya
    I = bidik(I, 1 + 0.03 * halus(u / 0.45), 16 * U * halus(u / 0.4)) if u < 0.5 else bidik(I, 1 + 0.035 * (1 - pegas(antara(u, 0.55, 1), 1.0, 4)), -26 * U * (1 - pegas(antara(u, 0.55, 1), 1.2, 4.2)))
    bx, by = geser_kanon(a, 7 * U, 10 * U); m, kering = 150 * U, 250 * U; r = acak(benih, 'tetes kuas'); lama = 0.45
    for k, (c, tunda) in enumerate(((W3[2], 0.0), (W3[1], 0.10), (W3[0], 0.19))):
        D, iD, E, iE, N, iN, Z = _lapis_kuas(benih, k, h, w, U, c); p, q = antara(u, tunda, tunda + lama), antara(u, 0.53 - tunda, 1.0 - tunda)
        if p <= 0 or q >= 1: continue
        depan = -40 * U + (w + 330 * U) * (p ** 0.86); ekor = -kering - 80 * U + (w + kering + 190 * U) * q ** 1.08
        jd = D + depan; je = E - ekor; ambang = 0.66 - jd * (0.66 / (95 * U)); M = tepi(jd, iD)
        if q > 0: ambang = np.maximum(ambang, 1.12 - (je + 20 * U) * (1.12 / kering)); M = np.minimum(M, tepi(je, iE))
        ambang = np.maximum(ambang, 0, out=ambang) + (0.10 if k == 2 else 0); M = np.minimum(M, tepi(N - ambang, iN))
        # Percikan kecil yang terlempar mendahului sapuan
        if 0.02 < p < 0.98:
            P = []
            for _ in range(13): y, l, g = r.random() * h, r.uniform(20, 150) * U * (0.5 + p), r.uniform(2, 7.5) * U; P.append(bulatan(depan - r.uniform(20, 120) * U + l, y, g * r.uniform(1.2, 2.6), g))
            M = np.maximum(M, poligon(h, w, P))
        I = timpa(I, (112, 22, 50) if k else TINTA, geser(M, bx, by) * 0.42); I = timpa(I, Z, M)  # bayangan di atas cat dibuat hangat supaya mustar tidak menjadi zaitun
    return dari_kanon(I, a)

# ---- 2. cipratan: meledak dari satu titik, lalu tintanya terbuka dari titik yang sama ----
def _cabang(r, n=22):
    """Lidah cipratan: sudut, lebar, panjang. Jaraknya tidak rata supaya tidak seperti matahari."""
    a = (np.arange(n) + r.uniform(-0.38, 0.38, n)) / n * 2 * math.pi; return a, r.uniform(0.045, 0.15, n), r.random(n) ** 1.7
def _bintang(r, cab, R, lidah, cx, cy, kasar=0.05, n=900):
    """Tepi cipratan. R jari-jari badan, lidah = panjang tambahan lidah (piksel, boleh negatif: menjorok ke dalam)."""
    t = np.linspace(0, 2 * math.pi, n, endpoint=False); f = r.uniform(0, 6.28, 5); z = np.full(n, float(R)) * (1 + kasar * sum(np.sin(m * t + q) / (i + 1.5) for i, (m, q) in enumerate(zip((2, 3, 5, 8, 13), f))))
    L = np.zeros(n)
    for a, l, p in zip(*cab): d = (t - a + math.pi) % (2 * math.pi) - math.pi; L = np.maximum(L, p * (1 / (1 + (d / l) ** 2) ** 1.6 + 0.10 * np.exp(-((np.abs(d) - 0.2 * l) / (0.3 * l)) ** 2)))
    z = np.maximum(0, z + L * lidah); return np.stack([cx + z * np.cos(t), cy + z * np.sin(t)], 1)
def _semburan(I, benih, p, cx, cy, C, Rp, isi, U, tetes=34):
    """Cipratan tumbuh: hentakan pertama melewati batas lalu surut sedikit, kemudian membanjir. p 0..1."""
    h, w = I.shape[:2]; hentak = pegas(min(1, p / 0.9), 1.15, 4.6); banjir = min(1.0, max(0.0, (p - 0.35) / 0.60)) ** 1.6
    for k, (c, besar) in enumerate(((C[2], 1.0), (C[1], 0.9), (C[0], 0.78))):
        r = acak(benih, 'cipratan', k); cab = _cabang(r); pk = max(0.0, hentak * besar); R = Rp * (0.30 * pk + (1.0 + 0.05 * (2 - k)) * banjir); L = Rp * (0.50 * pk * (1 - 0.45 * banjir) + 0.12 * banjir)
        P = [_bintang(r, cab, R, L, cx, cy)]
        for i in range(tetes):
            j = int(r.integers(len(cab[0]))); a = cab[0][j] + r.normal(0, 0.05); jauh = R + L * cab[2][j] + Rp * r.uniform(0.02, 0.42) * pk * (0.35 + 0.65 * min(1, p * 2)); g = r.uniform(2.5, 15) * (r.random() ** 0.8 * 0.8 + 0.3) * U * min(1, pk * 1.3); P.append(bulatan(cx + jauh * math.cos(a), cy + jauh * math.sin(a), g * r.uniform(1.0, 2.0), g, a))
        M = poligon(h, w, P)
        if k == 0: I = timpa(I, TINTA, geser(M, 8 * U, 11 * U) * 0.4)
        I = timpa(I, isi if k == 2 else c, M)
    return I
def _terbuka(B, benih, q, cx, cy, C, Rp, isi, U):
    """Tinta terbuka dari pusatnya: lubang bertepi lidah tinta, lubang kecil lain menyusul dan menyatu."""
    h, w = B.shape[:2]; I = B
    for k, (c, lambat) in enumerate(((C[2], 0.07), (C[1], 0.038), (C[0], 0.0))):
        r = acak(benih, 'terbuka'); cab = _cabang(r, 17); e = antara(q, lambat, 0.86 + lambat); buka = 0.24 * pegas(min(1, e / 0.42), 1.1, 5) + 1.06 * max(0, (e - 0.26) / 0.74) ** 1.5; R = Rp * buka
        P = [_bintang(r, cab, R, -0.40 * R * (1 - 0.6 * e), cx, cy, 0.09)] if R > 0 else []
        for i in range(26):
            a, d, t0 = r.uniform(0, 6.283), r.uniform(0.18, 1.05), r.uniform(0.05, 0.3); x, y = cx + d * Rp * math.cos(a), cy + d * Rp * math.sin(a); g = Rp * r.uniform(0.10, 0.24) * max(0, pegas(min(1, max(0, e - t0 - d * 0.32) / 0.55), 0.9, 4)); 
            if g > 0.5: P.append(_bintang(r, (cab[0], cab[1] * 2, cab[2]), g, -0.32 * g, x, y, 0.10, 220))
            else: r.uniform(0, 6.28, 5)
        M = 1 - poligon(h, w, P)
        if k == 0: I = timpa(I, TINTA, geser(M, 8 * U, 11 * U) * 0.4)
        I = timpa(I, isi if k == 2 else c, M)
    return I
def cipratan(A, B, u, o, benih):
    I = A if u < 0.42 else B; h, w = I.shape[:2]; U = min(h, w) / 540; cx, cy = titik(o, 'pusat', (0.5, 0.5)); cx, cy = cx * w, cy * h; C = daftar_warna(o, (TINTA, KORAL, MUSTAR)); Rp = pojok(h, w, cx, cy); isi = cat_tinta(benih, 'cipratan', h, w, U, C[0], (C[1], C[2]), (round(cx, 1), round(cy, 1)))
    if u < 0.42: p = u / 0.40; return _semburan(bidik(I, 1 + 0.07 * goyang(p * 0.9, 0.9, 2.2) + 0.05 * halus(p), poros=(cx, cy)), benih, p, cx, cy, C, Rp, isi, U)
    q = antara(u, 0.455, 1); return _terbuka(bidik(I, 1 + 0.07 * (1 - pegas(q, 1.1, 4)), poros=(cx, cy)), benih, q, cx, cy, C, Rp, isi, U)

# ---- 3. sobek: gambar lama itu sendiri yang disobek seperti kertas ----
def sobek(A, B, u, o, benih):
    """arah = arah sobekan berjalan. Dua belahannya menyibak ke samping lalu jatuh."""
    a = arah(o, 'bawah'); A, B = ke_kanon(A, a), ke_kanon(B, a); h, w = A.shape[:2]; U = min(h, w) / 540; m = round(90 * U); n = w + 2 * m
    def jalan():
        # Jalur sobekan: patah-patah besar, lalu gerigi serat. Koordinat s mengikuti arah sobek.
        r = acak(benih, 'sobek'); s = np.arange(n, dtype=np.float32) - m; K = np.cumsum(r.uniform(38, 105, 60)); K = K[K < n / U + 130] * U; zig = np.interp(s + m, np.r_[0, K], np.r_[0, [(1 if i % 2 else -1) * r.uniform(8, 40) * U for i in range(len(K))]])
        J = h * 0.5 + zig + (s / w - 0.5) * r.uniform(-0.16, 0.16) * h + sum(derau(benih, ('gerigi', q), 1, n, U, 1, q)[0] * k * U for q, k in ((4, 7), (13, 15)))
        serat = [(14 + 26 * derau(benih, ('lebar', i), 1, n, U, 1, 30)[0] + 9 * derau(benih, ('lebar2', i), 1, n, U, 1, 4)[0]) * U * k for i, k in ((0, 0.45), (1, 1.15))]
        return np.stack([J, 1 / np.sqrt(1 + np.gradient(J) ** 2), *serat], 1).astype(np.float32)[None]
    jalur = SIMPAN.ambil(('jalur', benih, h, w), jalan); lepas = antara(u, 0.27, 1); ujung = (-0.10 + 1.45 * antara(u, 0.0, 0.46) ** 0.85 + 1.6 * lepas ** 3) * w; buka = 0.12 * pegas(antara(u, 0.0, 0.5), 1.3, 4) + 1.35 * lepas ** 2.1
    gx, gy = geser_kanon(a, 0, 1); I = bidik(B, 1.10 - 0.10 * pegas(antara(u, 0.12, 1), 1.0, 3.6)); teduh = 0.38 * (1 - halus((u - 0.2) / 0.6)); I = cv2.addWeighted(I, 1 - teduh, polos(I.shape, TINTA), teduh, 0)
    kertas = SIMPAN.ambil(('serat kertas', benih, h, w), lambda: np.clip(np.array(PUTIH, np.float32) - 26 * np.clip(derau(benih, 'k1', h, w, U, 3, 22) * 0.6 + derau(benih, 'k2', h, w, U, 9, 9) * 0.7 - 0.35, 0, 1)[..., None] * np.float32([0.6, 0.9, 1.5]), 0, 255).astype(np.uint8))
    X = np.arange(w, dtype=np.float32); d = np.maximum(0, ujung - X) / w; bx, by = geser_kanon(a, 11 * U, 17 * U); tebal = min(1, buka * 7)
    for i, tanda in ((0, -1), (1, 1)):
        # Bukaan: nol di depan ujung sobekan, melebar ke belakangnya. Jadi kertasnya melengkung, bukan patah.
        bk = tanda * h * 0.62 * buka * d ** 1.25 * (1.0 if i else 0.92); dk = np.clip(np.gradient(bk), -1.1, 1.1); jatuh = h * (0.32 if i else 0.10) * lepas ** 2
        # Hanya baris yang mungkin ditempati belahan ini (berikut bayangannya) yang dihitung
        pinggir = 60 * U; r0, r1 = (0, min(h, int(jalur[..., 0].max() + max(0, gy * jatuh) + pinggir))) if i == 0 else (max(0, int(jalur[..., 0].min() + min(0, gy * jatuh) - pinggir)), h)
        if r1 - r0 < 8: continue
        I0, I = I, np.ascontiguousarray(I[r0:r1]); t = r1 - r0; y = np.arange(r0, r1, dtype=np.float32)[:, None]
        sx = (y - h / 2) * dk[None] + (X - gx * jatuh)[None]; sy = np.ascontiguousarray(np.broadcast_to(y - bk[None] - gy * jatuh, (t, w))); T = cv2.remap(jalur, sx + m, np.zeros((t, w), np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); J, mir = T[..., 0], T[..., 1]
        F = T[..., 2 + i] * naik(ujung - sx, 0, 90 * U); D = tanda * (sy - J); M = tepi(D, mir) * np.clip(np.minimum(np.minimum(sx, w - 1 - sx), np.minimum(sy, h - 1 - sy)) + 1, 0, 1); dalam = D - F
        # Kertas yang terangkat menggelap dekat sobekan, dan bibir putihnya bergaris tinta tipis
        P = cv2.remap(A, sx, sy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); P = timpa(P, TINTA, np.clip(1 - dalam * (1 / (80 * U)), 0, 1) ** 2 * 0.36 * np.clip(d * 2.4, 0, 1)[None]); Z = timpa(kertas[r0:r1], P, tepi(dalam, mir)); Z = timpa(Z, TINTA, tepi(1.6 * U - np.abs(dalam), mir) * 0.75 * np.clip(F * (1 / (5 * U)), 0, 1))
        S = cv2.resize(M, (w // 2, t // 2), interpolation=cv2.INTER_AREA); S = cv2.GaussianBlur(geser(S, bx * tebal / 2, by * tebal / 2), (0, 0), 1.6 * U); I = timpa(I, TINTA, cv2.resize(S, (w, t), interpolation=cv2.INTER_LINEAR) * 0.5 * tebal); I = timpa(I, Z, M); I0 = I0.copy(); I0[r0:r1] = I; I = I0
    # Di depan ujung sobekan kertasnya masih utuh
    if ujung < w: I = timpa(I, A, np.broadcast_to(np.clip((X - ujung) * (1 / (26 * U)) + 0.5, 0, 1)[None], (h, w)))
    return dari_kanon(I, a)

# ---- 4. kain: dua jemuran bermotif tersapu angin melewati layar ----
def _kain(I0, benih, k, u, depan, ekor, U, motif, C, by):
    # Hanya lajur yang dilewati kain yang dihitung
    x0, x1 = max(0, int(ekor - 90 * U)), min(I0.shape[1], int(depan + 90 * U) + 1)
    if x1 - x0 < 8: return I0
    I = np.ascontiguousarray(I0[:, x0:x1]); rs = raster(*I0.shape[:2], U, 7)[:, x0:x1]; depan, ekor = depan - x0, ekor - x0; h, w = I.shape[:2]; f = acak(benih, 'kain', k).uniform(0, 6.28, 6).tolist(); w_ = u * 15; px = 1 / U
    def bentuk(x, y):
        x, v = x / U, y / U; ombak = lambda kuat: kuat * (32 * np.sin(v / 118 + f[0] - w_ * 0.55) + 14 * np.sin(v / 47 + f[1] - w_ * 0.9)); p = depan / U - x + ombak(1.0); e = x - ekor / U + ombak(-0.8)
        v2 = v + 15 * np.sin(p / 105 + f[2] + w_ * 0.5) + 6 * np.sin(p / 41 + f[3] + w_ * 0.8); G = p + 0.33 * v2 + 26 * np.sin(v2 / 135 + f[4]); L = np.sin(G / 40 + f[5] + w_ * 0.5) + 0.55 * np.sin(G / 23.5 + f[1] + w_ * 0.35); return p, e, v2, L, p + 7 * np.sin(G / 40 + f[5] + w_ * 0.5 + 1.2)
    p, e, v2, L, q = medan(h, w, bentuk)  # p, e: jarak dari ujung depan dan ekor; L: lipatan
    def seg(z, s): z = z * (1 / s); z -= np.floor(z); z -= 0.5; return np.abs(z, out=z) * s
    ha = lambda d: tepi(d, U); dasar, isi, garis = C; Z = polos((h, w), dasar); redup = campur(TINTA, dasar, 0.22)
    if motif == 'kotak':
        A_, B_ = seg(q, 92), seg(v2, 92); a, b = ha(A_ - 23), ha(B_ - 23); Z = timpa(Z, campur(dasar, isi, 0.45), np.maximum(a, b)); Z = timpa(Z, isi, a * b); Z = timpa(Z, garis, ha(2.6 - np.minimum(np.abs(46 - A_), np.abs(46 - B_))) * 0.95)
    else: b = np.floor(v2 / 62); R = cv2.magnitude(seg(q + (b % 2) * 31, 62), seg(v2, 62)); Z = timpa(Z, isi, ha(15.5 - R)); Z = timpa(Z, garis, ha(6.2 - R))
    # Tiga nada datar: lekuk gelap, badan, punggung lipatan terang. Batasnya diberi titik cetak.
    iL = 21 * U; gelap = tepi(-0.55 - L, iL); Z = timpa(Z, redup, np.maximum(gelap, titik_cetak(np.clip(-0.43 - L * 1.9, 0, 0.75), h, w, U, 7, rs)) * 0.44); Z = timpa(Z, PUTIH, tepi(L - 1.02, iL) * 0.42)
    # Kelim di kedua ujung, dengan jahitan putus-putus
    d = np.minimum(p, e); Z = timpa(Z, campur(dasar, TINTA, 0.22), ha(34 - d) * 0.92); Z = timpa(Z, isi, np.minimum(ha(2.3 - np.abs(d - 24)), ha(seg(v2, 26) - 5))); Z = timpa(Z, TINTA, np.maximum(ha(2.0 - np.abs(d - 34)) * 0.8, ha(-d)))
    M = ha(d + 6); I = timpa(timpa(I, TINTA, geser(M, by[0] * 1.8, by[1] * 1.6) * 0.40), Z, M)
    if w == I0.shape[1]: return I
    H = I0.copy(); H[:, x0:x1] = I; return H
def kain(A, B, u, o, benih):
    a = arah(o); I = ke_kanon(A if u < 0.5 else B, a); h, w = I.shape[:2]; U = min(h, w) / 540; C = daftar_warna(o, (KORAL, TOSKA)); by = geser_kanon(a, 9 * U, 14 * U)
    I = bidik(I, 1 + 0.02 * halus(u / 0.45), 12 * U * halus(u / 0.4)) if u < 0.5 else bidik(I, 1 + 0.03 * (1 - pegas(antara(u, 0.52, 1), 1.0, 4)), -22 * U * (1 - pegas(antara(u, 0.52, 1), 1.2, 4)))
    m = 62 * U; L = w + 2 * m; laju = lambda t: t + 0.055 * math.sin(2 * math.pi * t)
    d1, e1 = -m + L * laju(antara(u, 0.0, 0.455)), -m + L * laju(antara(u, 0.36, 0.86)); d2, e2 = -m + L * laju(antara(u, 0.17, 0.66)), -m + L * laju(antara(u, 0.545, 1.0))
    if d1 > -m and e1 < w + m: I = _kain(I, benih, 0, u, d1, e1, U, 'titik', (C[1], KREM, C[0] if C[0] != C[1] else MUSTAR), by)
    if d2 > -m and e2 < w + m: I = _kain(I, benih, 1, u, d2, e2, U, 'kotak', (C[0], KREM, MUSTAR), by)
    return dari_kanon(I, a)

# ---- 5. cahaya: nyala lentera membesar jadi cincin hangat, lalu mengecil ke jendela ----
def cahaya(A, B, u, o, benih):
    I = A if u < 0.5 else B; h, w = I.shape[:2]; U = min(h, w) / 540; p0 = titik(o, 'pusat', (0.5, 0.5)); p1 = titik(o, 'pusatB', p0); g = halus((u - 0.38) / 0.22); cx, cy = [(a + (b - a) * g) * q for a, b, q in zip(p0, p1, (w, h))]
    Rp = pojok(h, w, cx, cy); f = acak(benih, 'cahaya').uniform(0, 6.28, 8).tolist()
    # Berdenyut kecil dulu, menarik napas, lalu memenuhi layar; pulangnya mengecil cepat dan berkedip di jendela
    if u < 0.5: p = u / 0.475; besar = 0.15 * halus(p / 0.36) * pegas(antara(p, 0, 0.6), 1.2, 3.4) + 0.93 * antara(p, 0.30, 1) ** 2.1
    else: p = antara(u, 0.525, 1); besar = 1.08 * (1 - p) ** 1.8 + 0.05 * goyang(antara(p, 0.35, 1), 1.0, 1.2)
    R = Rp * besar; k = min(1, besar * 1.6); pudar = float(naik(besar, 0.0, 0.05 if u < 0.5 else 0.13))
    def bentuk(x, y): r, t = cv2.cartToPolar(*np.broadcast_arrays(x + 0.5 - cx, y + 0.5 - cy)); return r / (1 + 0.022 * np.sin(3 * t + f[0] + u * 3) + 0.016 * np.sin(5 * t + f[1] - u * 5) + 0.009 * np.sin(11 * t + f[2])), np.sin(14 * t + f[3] + u * 2.6 + 0.35 * np.sin(3 * t + f[4]))
    q, sinar = medan(h, w, bentuk, 3)
    # Gambar ikut hangat dekat nyala
    hangat = np.clip(1.15 - q / (R * 1.9 + 60 * U), 0, 1) * min(1, besar * 5) * 0.62; I = timpa(I, cv2.multiply(I, polos(I.shape, (255, 206, 140)), scale=1 / 255), hangat); I = cv2.add(I, cv2.merge([(hangat * v).astype(np.uint8) for v in (52, 30, 4)]))
    if besar < 0.003: return I
    gores, iG = SIMPAN.ambil(('gores', benih, h, w), lambda: (lambda z: (z, lereng(z)))(ratakan(0.6 * derau(benih, 'g1', h, w, U, 7, 90) + 0.4 * derau(benih, 'g2', h, w, U, 46, 60)))); terang = tepi(gores - 0.78, iG) * 0.8; kilau = tepi(sinar - 0.25, q * (1 / 14))
    L = ((1.0, KORAL, (214, 84, 66)), (0.80, MUSTAR, (246, 196, 88)), (0.56, (255, 214, 118), (255, 226, 150)), (0.31, (255, 243, 206), (255, 251, 232)))
    for i, (z, c, c2) in enumerate(L):
        Ri = R * z * (1 + 0.05 * math.sin(u * 16 + i * 1.7) * min(1, besar * 2) * (i > 0)); lebar = (54 - 8 * i) * U * k; isi = timpa(polos((h, w), c), c2, terang if i == 0 else np.maximum(kilau, terang) if i < 3 else tepi(gores - 0.6, iG))
        M = np.maximum(tepi(Ri - q), titik_cetak(np.clip(0.92 - (q - Ri) * (1 / max(1.0, lebar)), 0, 0.92) * (q > Ri - 2), h, w, U, 8.5)); I = timpa(I, isi, M * pudar)
        if i == 0: I = timpa(I, campur(KORAL, TINTA, 0.55), tepi(2.2 * U * k - np.abs(q - Ri + 7 * U * k)) * 0.55 * pudar * tepi(gores - 0.35, iG))
    # Bintik debu api, ikut mengembang
    ra = acak(benih, 'debu'); P = []
    for _ in range(26): a, d, s = ra.uniform(0, 6.283), ra.uniform(0.25, 1.12), ra.uniform(1.5, 5) * U * min(1, k * 1.4); P.append(bulatan(cx + R * d * math.cos(a), cy + R * d * math.sin(a), s, s, 0, 14))
    return timpa(I, (255, 249, 226), poligon(h, w, P) * 0.95 * pudar)

# ---- 6. tumpah: tinta mengalir turun, lalu surut menjadi garis gambar tempat berikutnya, lalu warnanya masuk ----
def _garis_gambar(B, U):
    """Gambar tinta dari B: garis tepi dan bidang gelapnya. Nilai besar = tetap bertinta paling lama."""
    g = cv2.cvtColor(cv2.GaussianBlur(B, (0, 0), 1.0 * U), cv2.COLOR_RGB2GRAY).astype(np.float32) / 255; halus1, halus2 = cv2.GaussianBlur(g, (0, 0), 1.2 * U), cv2.GaussianBlur(g, (0, 0), 7 * U); garis = np.clip((halus2 - halus1) * 9, 0, 1); lo, hi = np.quantile(g[::5, ::5], (0.02, 0.98)); gelap = 1 - np.clip((halus1 - lo) / (hi - lo + 1e-3), 0, 1); return cv2.GaussianBlur(np.clip(0.62 * gelap ** 1.4 + 0.75 * garis, 0, 1), (0, 0), 0.7 * U)
def tumpah(A, B, u, o, benih):
    h, w = (A if A is not None else B).shape[:2]; U = min(h, w) / 540; px, py = titik(o, 'pusat', (0.5, -0.02)); cx, cy = px * w, py * h; C = daftar_warna(o, (TINTA, KORAL)); Rp = pojok(h, w, cx, cy); isi = SIMPAN.ambil(('isi tumpah', benih, h, w, C[0], C[1]), lambda: cv2.transpose(cat_tinta(benih, 'tumpah', w, h, U, C[0], (C[1], MUSTAR))))
    def genang(p, tambah):
        """Genangan dari pusat; tepi bawahnya turun sebagai lidah-lidah tetes berujung bulat."""
        r = acak(benih, 'g'); R = Rp * (0.16 * pegas(min(1, p / 0.4), 1.1, 4) + 0.98 * max(0, (p - 0.18) / 0.82) ** 1.7) + tambah; x = np.linspace(cx - R, cx + R, 700); d = np.sqrt(np.maximum(0, R * R - (x - cx) ** 2)); L = np.zeros_like(x); laju = math.sin(math.pi * min(1, p * 1.02)) ** 0.8
        for i in range(11): xj = (i + r.uniform(0.05, 0.95)) / 11 * w; g = r.uniform(17, 44) * U; L = np.maximum(L, h * 0.44 * r.uniform(0.25, 1.0) * laju / (1 + (np.abs(x - xj) / (g + tambah * 0.6)) ** 3.2))
        L += 9 * U * np.sin(x / U / 37 + r.uniform(0, 6)); return poligon(h, w, [_bintang(r, _cabang(r, 15), R, 0.06 * R, cx, cy, 0.05), np.r_[np.c_[x, cy + d + L * np.sqrt(d / (R + 1e-6))], np.c_[x[::-1], np.full(700, cy)]]])
    if u < 0.5:
        p = u / 0.465; I = A
        if p > 0: M = genang(p, 9 * U); I = timpa(I, TINTA, geser(M, 7 * U, 10 * U) * 0.35); I = timpa(I, C[1], M); I = timpa(I, isi, genang(p, 0))
        return I
    # Surut: hanya garis dan bidang gelap yang tertinggal di kertas; warna masuk dari tengah gambar
    q = antara(u, 0.515, 1); G = _garis_gambar(B, U); N = SIMPAN.ambil(('surut', benih, h, w), lambda: derau(benih, 'surut', h, w, U, 60, 60)); surut = min(1.0, q / 0.42); T = G - (0.74 * surut ** 0.75 - 0.30) + (N - 0.5) * 0.45 * (1 - surut); tinta = np.clip(T * 9 + 0.5, 0, 1).astype(np.float32)
    kertas = SIMPAN.ambil(('kertas tumpah', benih, h, w), lambda: cat_tinta(benih, 'alas', h, w, U, KREM)); garis = timpa(kertas, isi, tinta if q > 0 else np.ones((h, w), np.float32)); banjir = max(0, (q - 0.28) / 0.72)
    if banjir <= 0: return garis
    rr, t = kutub(h, w, w * 0.5, h * 0.55); Rb = pojok(h, w, w * 0.5, h * 0.55) * 1.2; S = rr + (N - 0.5) * 210 * U + (derau(benih, 'tepi basah', h, w, U, 17, 17) - 0.5) * 46 * U; d = Rb * banjir ** 1.35 - S; iS = lereng(S.astype(np.float32))
    I = timpa(garis, B, tepi(d, iS) * 1.0); basah = np.exp(-np.clip(d, 0, None) / (20 * U)) * (d > 0); I = timpa(I, TINTA, (basah * 0.35).astype(np.float32)); return timpa(I, C[1], tepi(4 * U - np.abs(d + 2 * U), iS) * 0.9)

# ---- 7. kibas: kamera berputar cepat; garis geraknya menjadi goresan tinta ----
def kibas(A, B, u, o, benih):
    """arah = arah kamera. Kamera ke kanan berarti gambar meluncur ke kiri."""
    a = arah(o); A, B = ke_kanon(A, a), ke_kanon(B, a); h, w = A.shape[:2]; U = min(h, w) / 540; laju = lambda t: antara(t, 0, 1) ** 3 * (antara(t, 0, 1) * (antara(t, 0, 1) * 6 - 15) + 10); lewat = 0.055 * goyang(antara(u, 0.62, 1), 1.0, 2.6); pos = (2 * laju(u) + lewat) * w; v = max(0.0, 1.875 * 16 * (u * (1 - u)) ** 2)
    # Jalur: A, layar goresan (rata-rata warna tiap baris), B
    sela = SIMPAN.ambil(('sela', benih, h, w), lambda: derau(benih, 'sela', h, w, U, 3.5, 420)); ra, rb = [cv2.GaussianBlur(cv2.resize(I[:, z], (1, h), interpolation=cv2.INTER_AREA), (1, 0) if False else (1, 2 * int(5 * U) + 1), 0).reshape(h, 1, 3).astype(np.float32) for I, z in ((A, slice(w // 2, w)), (B, slice(0, w // 2)))]
    t = naik(np.linspace(0, 1, w, dtype=np.float32)[None] + (sela - 0.5) * 0.8, 0.25, 0.75)[..., None]; T = np.clip((ra * (1 - t) + rb * t) * (0.84 + 0.36 * sela[..., None]), 0, 255).astype(np.uint8); J = np.concatenate([A, T, B], 1); k = int(w * 0.30 * v / 1.875) | 1; x0 = int(math.floor(pos)); f = pos - x0; b = k // 2 + 2
    J = cv2.copyMakeBorder(J, 0, 0, b, b + 40, cv2.BORDER_REFLECT_101)[:, max(0, x0):x0 + w + 2 * b + 1]
    if k > 2: J = cv2.blur(J, (k, 1))
    I = J[:, b:b + w + 1]; I = cv2.addWeighted(I[:, :w], 1 - f, I[:, 1:w + 1], f, 0) if I.shape[1] > w else I[:, :w]; I = np.ascontiguousarray(I); r = acak(benih, 'goresan'); P = [[], [], []]; kuat = naik(v, 0.35, 1.4)
    for i in range(54):
        y, g, l, c, l0, cepat = r.random() * h, r.uniform(1.2, 8) * r.random() ** 0.7 * U * kuat, r.uniform(0.35, 1.1) * w * min(1, v / 1.5), i % 3, r.random(), r.uniform(1.0, 1.5); x = (l0 * 3.2 * w - (pos - w) * cepat) % (3.2 * w) - 1.2 * w
        if g > 0.25: s = np.linspace(0, 1, 14); te = g * np.sin(math.pi * s ** 0.6) ** 0.7; bu = 5 * U * np.sin(s * 3 + l0 * 6); P[c].append(np.r_[np.c_[x + s * l, y + bu - te], np.c_[x + s[::-1] * l, y + bu[::-1] + te[::-1]]])
    for p, (c, al) in zip(P, ((TINTA, 0.9), (KREM, 0.62), (KORAL, 0.72))):
        if p: I = timpa(I, c, poligon(h, w, p) * al)
    return dari_kanon(I, a)

# ---- 8. serupa: dua bentuk bulat yang sama letak dan besarnya saat bertukar ----
def serupa(A, B, u, o, benih):
    h, w = A.shape[:2]; U = min(h, w) / 540; a = titik(o, 'pusat', (0.5, 0.5)); b = titik(o, 'pusatB', a); ja = float(o.get('jari') or 0.16); jb = float(o.get('jariB') or ja)
    if min(ja, jb) <= 0: raise Salah('jari dan jariB harus lebih besar dari 0 (bagian dari lebar layar)')
    pa, pb = (a[0] * w, a[1] * h), (b[0] * w, b[1] * h); tengah = ((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2)
    # Besar di titik tukar: cukup besar supaya pinggir kedua gambar tidak terlihat
    def cukup(c, p, W): return max(p / max(c, 1e-3 * W), (W - p) / max(W - c, 1e-3 * W), 1.0)
    besar = lambda c, j: j * min(2.6, max(cukup(c[0], tengah[0], w), cukup(c[1], tengah[1], h))); jt = max(besar(pa, ja), besar(pb, jb), max(ja, jb) * 1.12); g1 = halus(u / 0.5) ** 1.25; g2 = pegas(antara(u, 0.5, 1), 0.58, 3.1); la = ja * (jt / ja) ** g1; lb = jt * (jb / jt) ** g2
    ca = [p + (q - p) * g1 for p, q in zip(pa, tengah)]; cb = [p + (q - p) * g2 for p, q in zip(tengah, pb)]; SA = bidik(A, la / ja, poros=pa, ke=ca) if u < 0.62 else None; q = antara(u, 0.36, 0.64)
    c, l = (ca, la) if u < 0.5 else (cb, lb); SB = bidik(B, (l if u < 0.5 else lb) / jb, poros=pb, ke=c) if q > 0 else None
    if q <= 0: return SA
    if q >= 1 or SA is None: return SB
    if u >= 0.5: SA = bidik(A, l / ja, poros=pa, ke=c)
    # Bibir tinta menyapu dari bentuk bulat itu ke seluruh layar
    R = l * w * (0.2 + 0.8 * halus(q / 0.35)) + pojok(h, w, *c) * 1.15 * max(0, (q - 0.3) / 0.7) ** 1.8; I = SA; r = acak(benih, 'serupa'); cab = _cabang(r, 19); T = 1 - 0.3 * q; f = r.bit_generator.state
    for tambah, w_ in ((30, TINTA), (13, MUSTAR), (0, None)):
        r.bit_generator.state = f; M = poligon(h, w, [_bintang(r, cab, R + tambah * U * T * min(1, q * 6), (34 if tambah == 30 else 12) * U, *c, 0.025)]); I = timpa(I, SB if w_ is None else w_, M)
    return I

# ---- 9. bayangan: bayangan di lantai membesar menjadi tinta, lalu tersibak ----
def bayangan(A, B, u, o, benih):
    I = A if u < 0.5 else B; h, w = I.shape[:2]; U = min(h, w) / 540; px, py = titik(o, 'pusat', (0.5, 0.84)); cx, cy = px * w, py * h; C = daftar_warna(o, (TINTA, KORAL)); isi = SIMPAN.ambil(('isi bayangan', benih, h, w, C[0], C[1]), lambda: cv2.transpose(cat_tinta(benih, 'bayangan', w, h, U, C[0], (C[1], TOSKA))))
    if u < 0.5:
        # Mula-mula genangan pipih di lantai, lalu berdiri setinggi layar
        p = u / 0.49; r = acak(benih, 'bayang'); datar = pegas(min(1, p / 0.5), 1.0, 4); bangun = max(0, (p - 0.24) / 0.76) ** 2.8; rx, ry = w * (0.34 * datar + 1.25 * bangun), h * 0.05 * datar + h * 1.28 * bangun; cab = _cabang(r, 13); K = []
        for k in (1.09, 1.0):
            r2 = acak(benih, 'bayang2'); z = _bintang(r2, cab, 1.0 * k, 0.30 * min(1, bangun * 4), 0, 0, 0.07); z[:, 1] = np.where(z[:, 1] < 0, z[:, 1] * 1.0, z[:, 1] * 0.72); K.append(poligon(h, w, [z * [rx, ry] + [cx, cy]]))
        pekat = 0.52 + 0.48 * halus((p - 0.25) / 0.4); I = timpa(I, C[0], titik_cetak(np.clip(K[0] * 0.62, 0, 1), h, w, U, 8) * 0.8 * (p > 0)); return timpa(I, isi, K[1] * pekat)
    q = antara(u, 0.507, 1); I = bidik(I, 1 + 0.05 * (1 - pegas(q, 1.0, 4))); y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    for k, (c, lambat) in enumerate(((C[1], 0.07), (None, 0.0))):
        e = antara(q, lambat, 0.93 + lambat); M = np.zeros((h, w), np.float32); lebar = max(cx, w - cx) + 190 * U
        for sisi in (-1, 1):
            b = sum(derau(benih, ('tirai', sisi, s), h, 1, U, s, 1)[:, 0] * a_ for s, a_ in ((7, 5), (24, 20), (56, 44), (150, 70))) * U; tunda = 0.14 * (y[:, 0] / h if sisi > 0 else 1 - y[:, 0] / h); ep = np.clip((e - tunda) / 0.84, 0, 1); batas = lebar * (0.12 * np.sin(math.pi * np.clip(ep * 1.6, 0, 1)) + ep ** 1.9) - (b * np.clip(ep * 5, 0, 1)); D = sisi * (x - cx) - batas[:, None] + (batas[:, None] <= 0.5); mir = 1 / np.sqrt(1 + np.gradient(batas) ** 2); M = np.maximum(M, tepi(D, mir[:, None].astype(np.float32)) * (sisi * (x - cx) >= -0.5))
        I = timpa(I, TINTA, geser(M, 7 * U, 9 * U) * 0.35) if k == 0 else I; I = timpa(I, isi if c is None else c, M)
    return I

# ---- 10. panel: dua panel komik berdampingan, lalu yang kedua membesar ----
def panel(A, B, u, o, benih):
    """arah = arah panel B masuk. Panel miring, garis tinta tangan, kertas bertitik di sela-selanya."""
    a = arah(o, 'atas'); h, w = A.shape[:2]; U = min(h, w) / 540; r = acak(benih, 'panel'); m, miring = 20 * U, 0.075 * h * (1 if r.random() < 0.5 else -1); sela = 15 * U; tegak = a in ('atas', 'bawah')
    penuh = np.float64([[-40, -40], [w / U + 40, -40], [w / U + 40, h / U + 40], [-40, h / U + 40]]) * U
    if tegak:
        t = h * 0.5; atas = np.float64([[m, m], [w - m, m], [w - m, t - miring / 2 - sela / 2], [m, t + miring / 2 - sela / 2]]); bawah = np.float64([[m, t + miring / 2 + sela / 2], [w - m, t - miring / 2 + sela / 2], [w - m, h - m], [m, h - m]]); QA, QB = (atas, bawah) if a == 'atas' else (bawah, atas); masuk = np.float64([0, h * 0.75 if a == 'atas' else -h * 0.75])
    else:
        t = w * 0.5; mir = miring * 0.6; kiri = np.float64([[m, m], [t + mir / 2 - sela / 2, m], [t - mir / 2 - sela / 2, h - m], [m, h - m]]); kanan = np.float64([[t + mir / 2 + sela / 2, m], [w - m, m], [w - m, h - m], [t - mir / 2 + sela / 2, h - m]]); QA, QB = (kiri, kanan) if a == 'kiri' else (kanan, kiri); masuk = np.float64([w * 0.9 if a == 'kiri' else -w * 0.9, 0])
    if u <= 0: return A
    if u >= 1: return B
    ga = pegas(antara(u, 0, 0.40), 0.9, 4.6); gb = pegas(antara(u, 0.10, 0.52), 0.9, 4.4); besar = antara(u, 0.60, 1); besar = besar ** 2 * (3 - 2 * besar) * (1 + 0.0 * besar); QA_ = penuh + (QA - penuh) * ga; QB_ = QB + masuk * (1 - gb); QB_ = QB_ + (penuh - QB_) * besar - (QB - QB.mean(0)) * 0.05 * math.sin(math.pi * antara(u, 0.52, 0.66))
    I = SIMPAN.ambil(('alas panel', benih, h, w), lambda: timpa(cat_tinta(benih, 'alas panel', h, w, U, KREM), MUSTAR, titik_cetak(np.linspace(0.15, 0.6, h, dtype=np.float32)[:, None] * np.ones((1, w), np.float32), h, w, U, 12))).copy()
    for G, Q, Q0, s in ((A, QA_, QA, ga), (B, QB_, QB, 1 - besar)):
        # Isi panel mengecil bersama panelnya, dan pusat gambarnya ikut pusat panel
        c = Q.mean(0); k = 1 + (max(np.ptp(Q0[:, 0]) / w, np.ptp(Q0[:, 1]) / h) - 1) * s * 0.9; Z = bidik(G, k, poros=(w / 2, h / 2), ke=(w / 2 + (c[0] - w / 2), h / 2 + (c[1] - h / 2))); tebal = 7 * U; rl = acak(benih, 'garis panel')
        def tepi_(besarnya):
            L = []
            for i in range(4): p, q = Q[i], Q[(i + 1) % 4]; t = np.linspace(0, 1, 24, endpoint=False)[:, None]; n = (q - p)[::-1] * [1, -1] / (np.linalg.norm(q - p) + 1e-6); L.append(p + (q - p) * t + n * (besarnya + 1.7 * U * np.sin(t * 9 + i * 2 + rl.uniform(0, 6)) + (2.2 * U * np.sin(t * 5 + i) if besarnya > 0 else 0)))
            return poligon(h, w, [np.concatenate(L)])
        M = tepi_(tebal); I = timpa(I, TINTA, geser(M, 8 * U, 11 * U) * 0.45); I = timpa(I, TINTA, M); I = timpa(I, Z, tepi_(0.0))
    return I

PEMBUAT = {'kuas': kuas, 'cipratan': cipratan, 'sobek': sobek, 'kain': kain, 'cahaya': cahaya, 'tumpah': tumpah, 'kibas': kibas, 'serupa': serupa, 'bayangan': bayangan, 'panel': panel}
def kontrak(): return {k: v for k, v in json.loads((AKAR / 'engine/director/transisi.json').read_text(encoding='utf8')).items() if isinstance(v, dict) and k != 'cut'}
TUTUP = {'cipratan': 0.42}; BUTUH_DUA = {'sobek', 'tumpah', 'kibas', 'serupa', 'panel'}
def gabung(jenis, A, B, u, opsi=None, benih=0):
    """Satu frame transisi. A keluar, B masuk (PIL, ukuran sama), u 0..1. u = 0 persis A, u = 1 persis B."""
    if jenis not in PEMBUAT: raise Salah(f'transisi tidak dikenal: {jenis!r}. Yang ada: {", ".join(PEMBUAT)}')
    u = float(u)
    if not 0 <= u <= 1: raise Salah(f'u harus 0..1, bukan {u}')
    t = TUTUP.get(jenis, 0.5); perlu = {'A', 'B'} if jenis in BUTUH_DUA else {'A'} if u < t else {'B'}
    for n, I in (('A', A), ('B', B)):
        if n in perlu and I is None: raise Salah(f'{jenis} pada u={u:.3f} memerlukan gambar {n}')
    if A is not None and B is not None and A.size != B.size: raise Salah(f'ukuran A {A.size} dan B {B.size} berbeda')
    if u == 0 and A is not None: return A.convert('RGB')
    if u == 1 and B is not None: return B.convert('RGB')
    a, b = [None if I is None or n not in perlu else np.asarray(I.convert('RGB')) for n, I in (('A', A), ('B', B))]
    return Image.fromarray(np.ascontiguousarray(PEMBUAT[jenis](a, b, u, dict(opsi or {}), benih)))
def jalankan(rencana):
    p = Path(rencana)
    try: R = json.loads(p.read_text(encoding='utf-8-sig'))
    except OSError as e: raise Salah(f'rencana tidak bisa dibaca: {p} ({e.strerror})')
    except ValueError as e: raise Salah(f'rencana bukan JSON yang benar: {p} ({e})')
    if not isinstance(R, dict) or not isinstance(R.get('tugas'), list): raise Salah('rencana harus berisi {"tugas": [...]}')
    n = 0
    def buka(q, nama):
        if q is None: return None
        try: return Image.open(q).convert('RGB')
        except (OSError, ValueError): raise Salah(f'{nama}: gambar tidak bisa dibaca: {q}')
    for i, T in enumerate(R['tugas']):
        if not isinstance(T, dict) or not isinstance(T.get('frames'), list) or 'jenis' not in T: raise Salah(f'tugas {i}: perlu "jenis" dan "frames"')
        for j, f in enumerate(T['frames']):
            nama = f'tugas {i} ({T["jenis"]}) frame {j}'
            if not isinstance(f, dict) or 'u' not in f or not f.get('keluar'): raise Salah(f'{nama}: perlu "u" dan "keluar"')
            try: Z = gabung(T['jenis'], buka(f.get('a'), nama), buka(f.get('b'), nama), f['u'], T.get('opsi'), T.get('benih') or 0)
            except (Salah, TypeError, ValueError) as e: raise Salah(str(e) if str(e).startswith('tugas') else f'{nama}: {e}')
            # Mode harus sama dengan gambar asal (Chrome menulis RGBA). Mode campuran di satu urutan membuat ffmpeg menjatuhkan frame secara acak
            with Image.open(f.get('a') or f.get('b')) as asal: Z = Z.convert(asal.mode)
            k = Path(f['keluar']); k.parent.mkdir(parents=True, exist_ok=True); Z.save(k, compress_level=1); n += 1
    return n
def utama(argv):
    if len(argv) != 2 or argv[0] != '--rencana': print('Pakai: python tools/transisi.py --rencana rencana.json', file=sys.stderr); return 2
    cv2.setNumThreads(2)
    try: print(f'{jalankan(argv[1])} frame transisi selesai')
    except Salah as e: print(f'Transisi gagal: {e}', file=sys.stderr); return 1
    return 0
if __name__ == '__main__':
    if hasattr(sys.stderr, 'reconfigure'): sys.stderr.reconfigure(encoding='utf-8'); sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(utama(sys.argv[1:]))
