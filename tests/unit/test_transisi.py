"""Transisi layar penuh: murni, mulai persis di A dan berakhir persis di B, menutup layar sebentar saja, dan menghormati arah.
"Terlihat" diukur dengan mengganti gambarnya: piksel yang ikut berubah berarti gambar itu masih tampak."""
import json, subprocess, sys, tempfile, unittest
from pathlib import Path
import numpy as np
from PIL import Image
A = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(A / 'tools')); import transisi as T
W, H = 108, 192; K = T.kontrak(); PENUTUP = ('kuas', 'cipratan', 'kain', 'cahaya', 'tumpah', 'bayangan')
def gambar(benih):
    r = np.random.default_rng(benih); return Image.fromarray(r.integers(0, 256, (16, 9, 3), np.uint8)).resize((W, H), Image.BICUBIC)
A1, B1 = gambar(0), gambar(2); A2, B2 = (Image.fromarray(np.asarray(I) ^ 128) for I in (A1, B1))
def beda(x, y): return np.abs(np.asarray(x, int) - np.asarray(y, int)).max(2)
def frame(j, u, a=A1, b=B1, opsi=None, benih=5):
    if not K[j]['butuhDua']: a, b = (a, None) if u < K[j]['tutup'] else (None, b)
    return T.gabung(j, a, b, u, opsi, benih)
def tampak(j, u, sisi, opsi=None):
    """Topeng piksel tempat A (atau B) masih terlihat."""
    return beda(frame(j, u, opsi=opsi), frame(j, u, A2 if sisi == 'A' else A1, B2 if sisi == 'B' else B1, opsi)) > 10
class Transisi(unittest.TestCase):
    def test_semua_nama_kontrak_ada(self): self.assertEqual(set(K), set(T.PEMBUAT)); self.assertEqual({j for j in K if K[j]['butuhDua']}, T.BUTUH_DUA); self.assertEqual({j: K[j]['tutup'] for j in K}, {j: T.TUTUP.get(j, 0.5) for j in K})
    def test_sama_di_urutan_apa_pun(self):
        for j in K:
            U = (0.3, 0.62, 0.9); P = [np.asarray(frame(j, u)) for u in U]; T.SIMPAN.clear(); Q = [np.asarray(frame(j, u)) for u in U[::-1]][::-1]
            for p, q in zip(P, Q): self.assertTrue(np.array_equal(p, q), j)
    def test_benih_mengubah_bentuk(self):
        for j in PENUTUP: self.assertGreater(beda(frame(j, 0.3), frame(j, 0.3, benih=6)).mean(), 0.5, j)
    def test_ujungnya_persis_dan_tidak_meloncat(self):
        for j, k in K.items():
            n = k['frames'][1]; self.assertEqual(beda(frame(j, 0.0), A1).max(), 0, j)
            self.assertEqual(beda(frame(j, 1.0), B1).max(), 0, j)
            # Sangat dekat ujung harus hampir sama; di frame pertama dan terakhir sebagian besar gambarnya masih utuh
            for u, x in ((0.001, A1), (0.999, B1)): self.assertGreater((beda(frame(j, u), x) < 40).mean(), 0.9, (j, u))
            for u, x, s in ((0.5 / n, A1, 'A'), (1 - 0.5 / n, B1, 'B')): self.assertGreater(tampak(j, u, s).mean(), 0.55, (j, u))
    def test_layar_benar_benar_tertutup_sebentar(self):
        """Di titik potong tidak ada sisa A atau B; di jumlah frame bawaan hanya 1-2 frame yang tertutup penuh, dan tidak polos."""
        for j in PENUTUP:
            t, n = K[j]['tutup'], K[j]['frames'][1]
            for u, s in ((t - 1e-6, 'A'), (t, 'B')): self.assertLess(tampak(j, u, s).mean(), 0.002, (j, u))
            penuh = [i for i in range(n) if abs((i + 0.5) / n - t) < 0.16 and tampak(j, (i + 0.5) / n, 'A' if (i + 0.5) / n < t else 'B').mean() < 0.004]; print(j, 'tertutup penuh di frame', penuh, 'dari', n)
            self.assertTrue(1 <= len(penuh) <= 2, (j, penuh)); self.assertGreater(np.asarray(frame(j, t), float).std((0, 1)).max(), 9, j)
    def test_tidak_ada_loncatan_di_potongan(self):
        for j in PENUTUP: t = K[j]['tutup']; self.assertLess(beda(frame(j, t - 1e-4), frame(j, t)).mean(), 6, j)
    def test_gambar_kosong(self):
        for j, k in K.items():
            t = k['tutup']
            if k['butuhDua']:
                for a, b in ((None, B1), (A1, None)):
                    with self.assertRaisesRegex(ValueError, 'memerlukan gambar'): T.gabung(j, a, b, 0.4)
            else:
                T.gabung(j, A1, None, t - 0.01); T.gabung(j, None, B1, t)
                with self.assertRaisesRegex(ValueError, 'memerlukan gambar A'): T.gabung(j, None, B1, t - 0.01)
                with self.assertRaisesRegex(ValueError, 'memerlukan gambar B'): T.gabung(j, A1, None, t)
    def test_arah_dihormati(self):
        """Penutup datang dari sisi berlawanan dan pergi ke arah gerak."""
        sumbu = {'kanan': (0, 1), 'kiri': (0, -1), 'bawah': (1, 1), 'atas': (1, -1)}
        def berat(m, s): i = np.indices(m.shape)[1 - s]; return i[m].mean() / m.shape[1 - s] - 0.5
        for a, (q, d) in sumbu.items():
            for j in ('kuas', 'kain'): masuk, keluar = ~tampak(j, 0.2, 'A', {'arah': a}), ~tampak(j, 0.82, 'B', {'arah': a}); self.assertLess(berat(masuk, q) * d, -0.15, (j, a)); self.assertGreater(berat(keluar, q) * d, 0.15, (j, a))
            self.assertLess(berat(tampak('sobek', 0.22, 'B', {'arah': a}), q) * d, -0.1, a); self.assertLess(berat(tampak('panel', 0.45, 'B', {'arah': a}), q) * d, -0.1, a)
            self.assertGreater(berat(tampak('kibas', 0.6, 'B', {'arah': a}), q) * d, 0.02, a)  # kamera ke kanan: tempat baru masuk dari kanan
    def test_pusat_dihormati(self):
        for j in ('cipratan', 'cahaya'):
            for p in ((0.25, 0.3), (0.75, 0.7)): m = ~tampak(j, 0.05, 'A', {'pusat': p, 'pusatB': (0.5, 0.5)}); y, x = np.nonzero(m); self.assertAlmostEqual(x.mean() / W, p[0], delta=0.15); self.assertAlmostEqual(y.mean() / H, p[1], delta=0.15)
    def test_ukuran_lain_bentuknya_sama(self):
        for j in ('kuas', 'cipratan', 'cahaya'): a = T.gabung(j, A1, None, 0.25, None, 5); b = T.gabung(j, A1.resize((W * 3, H * 3), Image.BICUBIC), None, 0.25, None, 5); self.assertEqual(b.size, (W * 3, H * 3)); self.assertLess(beda(a, b.resize((W, H), Image.BOX)).mean(), 24, j)
    def test_opsi_salah_ditolak(self):
        for j, o in (('kuas', {'arah': 'timur'}), ('kuas', {'warna': 'ungu tua'}), ('cahaya', {'pusat': 3})):
            with self.assertRaises(ValueError): T.gabung(j, A1, B1, 0.3, o)
        with self.assertRaisesRegex(ValueError, 'tidak dikenal'): T.gabung('bintang', A1, B1, 0.3)
        for w in ('koral', '#2a8c8a', ['koral', 'krem']): T.gabung('kuas', A1, None, 0.3, {'warna': w})
    def test_perintah(self):
        d = Path(tempfile.mkdtemp()) / 'ada spasi'; d.mkdir(); A1.save(d / 'a 1.png'); B1.save(d / 'b.png'); R = {'tugas': [{'jenis': 'kuas', 'opsi': {'arah': 'kiri'}, 'benih': 5, 'frames': [{'u': 0.3, 'a': str(d / 'a 1.png'), 'b': None, 'keluar': str(d / 'k 0.png')}, {'u': 0.8, 'a': None, 'b': str(d / 'b.png'), 'keluar': str(d / 'k 1.png')}]}]}
        def jalan(x): (d / 'r.json').write_text(x if isinstance(x, str) else json.dumps(x), encoding='utf8'); return subprocess.run([sys.executable, str(A / 'tools/transisi.py'), '--rencana', str(d / 'r.json')], capture_output=True, text=True, encoding='utf8')
        p = jalan(R); self.assertEqual(p.returncode, 0, p.stderr)
        with Image.open(d / 'k 0.png') as k0: self.assertEqual(beda(k0, T.gabung('kuas', A1, None, 0.3, {'arah': 'kiri'}, 5)).max(), 0)
        R['tugas'][0]['frames'][0]['a'] = str(d / 'hilang.png'); p = jalan(R); self.assertNotEqual(p.returncode, 0); self.assertIn('tidak bisa dibaca', p.stderr); self.assertNotIn('Traceback', p.stderr)
        self.assertNotEqual(jalan('{rusak').returncode, 0)
    def test_mode_gambar_mengikuti_asal(self):
        # Mode campuran di satu urutan gambar membuat ffmpeg menjatuhkan frame (EVALUASI E84)
        d = Path(tempfile.mkdtemp())
        for m in ('RGBA', 'RGB'):
            A1.convert(m).save(d / 'a.png'); (d / 'r.json').write_text(json.dumps({'tugas': [{'jenis': 'kuas', 'frames': [{'u': 0.3, 'a': str(d / 'a.png'), 'b': None, 'keluar': str(d / 'k.png')}]}]}), encoding='utf8'); T.jalankan(d / 'r.json')
            with Image.open(d / 'k.png') as k: self.assertEqual(k.mode, m)
if __name__ == '__main__': unittest.main()
