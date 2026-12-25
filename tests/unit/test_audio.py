"""python -m unittest discover -s tests/unit -p "test_*.py" """
import json, sys, tempfile, unittest
from pathlib import Path
import numpy as np, soundfile as sf
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from engine.audio import mix as M, sintesis as S, suara as U, viseme as V
SR = 48000
def garis(n=SR * 2, **o): return {'totalSampel': n, 'ambience': [], 'music': [], 'cues': [], 'lines': [], 'mix': {'lufs': -16, 'truePeakDb': -1}, **o}
class Sintesis(unittest.TestCase):
    def test_deterministik_dan_seed_berpengaruh(self):
        for n, f in S.SEKALI.items():
            a, b, c = f(3), f(3), f(4); self.assertTrue(np.array_equal(a, b), n); self.assertFalse(np.array_equal(a, c) and n != 'denting', n); self.assertTrue(np.isfinite(a).all()); self.assertAlmostEqual(np.abs(a).max(), 1, 6)
        for n, f in S.ULANG.items(): self.assertTrue(np.array_equal(f(3, 48000), f(3, 48000)), n)
    def test_katalog_sama_dengan_sintesis(self):
        k = json.loads((M.AKAR / 'engine/audio/katalog.json').read_text('utf8'))['suara']
        for jenis, d in (('sekali', S.SEKALI), ('ulang', S.ULANG), ('musik', S.MUSIK)): self.assertEqual({n for n, v in k.items() if v['jenis'] == jenis}, set(d))
        for n, v in k.items():
            if v['jenis'] == 'sekali': self.assertEqual(len(S.SEKALI[n](1)), int(v['detik'] * SR), n)
    def test_bakiak_berbunyi_tepat_di_kontak(self):
        y = np.abs(S.bakiak(5)); self.assertLess(int(np.argmax(y > 0.25)), 0.004 * SR)
class Mix(unittest.TestCase):
    def test_cue_jatuh_di_sampel_dan_sisi_pan(self):
        st, _ = M.bangun_stem(garis(cues=[{'sound': 'bakiak', 'stem': 'foley', 'atSampel': 30000, 'pan': -0.8, 'gainDb': 0, 'seed': 1}]), None); f = st['foley']; self.assertEqual(np.abs(f[:30000]).max(), 0); self.assertGreater(np.abs(f[30000:30200]).max(), 0.01); self.assertGreater((f[:, 0] ** 2).sum(), 10 * (f[:, 1] ** 2).sum())
    def test_target_setelah_aac_dan_jumlah_stem(self):
        n = SR * 5; d = tempfile.mkdtemp(); r = M.mix(garis(n, ambience=[{'sound': 'riak-air', 'inSampel': 0, 'outSampel': n, 'pan': 0, 'gainDb': 0, 'seed': 1}], music=[{'sound': 'gending-teduh', 'inSampel': 0, 'outSampel': n, 'gainDb': 0, 'seed': 1}], cues=[{'sound': 'bakiak', 'stem': 'foley', 'atSampel': i * 40000, 'pan': 0, 'gainDb': 0, 'seed': i} for i in range(5)]), None, d)
        self.assertTrue(r['memenuhi'], r); self.assertLess(r['aac']['truePeakDb'], -1); self.assertAlmostEqual(r['aac']['lufs'], -16, delta=0.31); a = sf.read(Path(d) / 'mix.wav')[0]; b = sum(sf.read(Path(d) / f'stem-{k}.wav')[0] for k in M.STEM); self.assertLess(np.abs(a - b).max(), 1e-5); self.assertEqual(len(a), n)
    def test_ducking_halus(self):
        x = np.ones((SR * 3, 2)) * 0.1; p = np.zeros_like(x); p[SR:SR * 2] = 0.3; _, g = M.redam(x, p, 8); self.assertAlmostEqual(20 * np.log10(g.min()), -8, delta=0.3); self.assertLess(np.abs(np.diff(g)).max(), 2e-3); self.assertGreater(g[-1], 0.9)
class Suara(unittest.TestCase):
    def setUp(self): self.d = Path(tempfile.mkdtemp()); self.o = dict(cache=self.d / 'c')
    def test_menolak_menimpa_dan_cache(self):
        a = U.buat('ma ba', self.d / 'a.wav', **self.o); self.assertFalse(a['dariCache']); b = U.buat('ma ba', self.d / 'b.wav', **self.o); self.assertTrue(b['dariCache']); self.assertEqual((self.d / 'a.wav').read_bytes(), (self.d / 'b.wav').read_bytes())
        with self.assertRaises(FileExistsError): U.buat('ma ba', self.d / 'a.wav', **self.o)
    def test_tiap_masukan_mengubah_kunci(self):
        m = U.PengisiUji(); d = dict(teks='ma', preset='netral', seed=1, suhu=0.3, bahasa='*'); k = {U.kunci(m, **{**d, **o})[0] for o in ({}, {'teks': 'ma '}, {'preset': 'rendah'}, {'seed': 2}, {'suhu': 0.4}, {'bahasa': 'id'})}; self.assertEqual(len(k), 6)
        class L(U.PengisiUji): versi = '2'
        class B(U.PengisiUji):
            def bobot(self): return {'model': 'x', 'suara': None}
        self.assertEqual(len({U.kunci(x, **d)[0] for x in (m, L(), B())}), 3)
    def test_mesin_belum_ada_dan_preset_salah(self):
        with self.assertRaises(U.MesinBelumAda): U.buat('hi', self.d / 'p.wav', mesin='phonon-31m-en', bahasa='en', **self.o)
        with self.assertRaises(ValueError): U.buat('hai', self.d / 'p.wav', mesin='phonon-31m-en', bahasa='id', **self.o)
        with self.assertRaises(ValueError): U.buat('hi', self.d / 'p.wav', preset='zzz', **self.o)
class Mulut(unittest.TestCase):
    def test_mbp_selalu_rapat(self):
        for geser in np.linspace(0, 0.033, 12):  # penutupan 15 ms, lebih pendek dari satu frame, di posisi mana pun
            K, r = V.lintasan([('a', 0.05, 0.2 + geser), ('b', 0.2 + geser, 0.215 + geser), ('a', 0.215 + geser, 0.4)], 15, 30); self.assertTrue(r); self.assertTrue((K[r, 1:3] <= V.TUTUP + 1e-9).all()); self.assertGreater(K[:, 2].max(), 0.02)
    def test_jejak_dari_take(self):
        d = Path(tempfile.mkdtemp()); a = U.buat('ma ba pa', d / 'a.wav', cache=d / 'c'); m = a['mulut']; self.assertEqual(m['frames'], int(np.ceil(a['sampel'] * 24 / SR))); self.assertEqual(m['mutu'], 'fonem'); self.assertGreaterEqual(len(m['frameRapat']), 3); self.assertEqual(V.jejak(sf.read(d / 'a.wav')[0], SR, 30)['mutu'], 'perkiraan-energi')
    def test_bunyi_asing_ditolak(self):
        with self.assertRaises(ValueError): V.kelas('??')
if __name__ == '__main__': unittest.main()
