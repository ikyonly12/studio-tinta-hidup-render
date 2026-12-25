"""Musik yang mengikuti cerita: tempo menepati titik, tidak ada birama kembar, lagu diam saat orang bicara, dan jeda benar-benar sunyi."""
import json, unittest
from pathlib import Path
import numpy as np
from engine.audio import bank as BK, mix as M, skor as K
SR = 48000; ADA = (BK.BANK / 'bank.json').exists()
def rencana(**k): return {'dasar': 'D', 'seed': 7, 'babak': [{'rasa': 'riang', 'inSampel': 0, 'outSampel': 5 * SR, 'tenaga': [0.4, 0.6], 'tema': 'buka'}, {'rasa': 'kejar', 'inSampel': 5 * SR, 'outSampel': 13 * SR, 'tenaga': [0.6, 0.9]}, {'rasa': 'lega', 'inSampel': 13 * SR, 'outSampel': 20 * SR, 'tenaga': [0.5, 0.6], 'tema': 'utuh'}], 'kejadian': [{'jenis': 'hentak', 'sampel': int(8.37 * SR)}], 'bicara': [], **k}
@unittest.skipUnless(ADA, 'bank bunyi belum dibuat')
class Skor(unittest.TestCase):
    def test_kejadian_dan_awal_babak_di_ketukan(self):
        N, lap = K.gubah(rencana()); t = np.array([n['t'] for n in N if n['lapis'] in ('bas', 'ketuk')])
        for x in (5, 8.37, 13): self.assertLessEqual(np.abs(t - x).min(), 1.01 / SR, x)
        for b in lap: self.assertLess(abs(b['bpm'] / b['bpmDasar'] - 1), 0.3, b)
    def test_tidak_ada_birama_kembar(self):
        N, _ = K.gubah(rencana(babak=[{'rasa': 'kejar', 'inSampel': 0, 'outSampel': 24 * SR, 'tenaga': [0.8, 0.8]}], kejadian=[])); bpb = 24 / round(24 * K.RASA['kejar']['tempo'] / 60) * 4
        B = [tuple(sorted((n.get('alat'), n['midi'], round((n['t'] % bpb) / bpb * 32)) for n in N if 'midi' in n and i * bpb - 1e-6 <= n['t'] < (i + 1) * bpb - 1e-6)) for i in range(int(24 / bpb))]; B = [b for b in B if b]; self.assertGreater(len(B), 6); self.assertEqual(len(B), len(set(B)))
    def test_lagu_diam_saat_bicara(self):
        N, _ = K.gubah(rencana(bicara=[[2 * SR, 4 * SR]])); self.assertFalse([n for n in N if n['lapis'] == 'lagu' and 2 <= n['t'] < 4]); self.assertTrue([n for n in N if n['lapis'] == 'lagu'])
    def test_henti_sunyi(self):
        r = rencana(kejadian=[{'jenis': 'henti', 'sampel': 8 * SR, 'lama': int(1.2 * SR)}]); y, _ = K.mainkan(r, 20 * SR); s = lambda a, b: np.sqrt((y[int(a * SR):int(b * SR)] ** 2).mean()); self.assertLess(s(8.9, 9.15), 0.12 * s(6.5, 7.9)); self.assertGreater(s(9.3, 10.5), 3 * s(8.9, 9.15))
    def test_seed_sama_hasil_sama(self):
        a, b = K.mainkan(rencana(), 20 * SR)[0], K.mainkan(rencana(), 20 * SR)[0]; self.assertTrue(np.array_equal(a, b)); self.assertTrue(np.isfinite(a).all()); self.assertLessEqual(np.abs(a).max(), 1.0)
@unittest.skipUnless(ADA, 'bank bunyi belum dibuat')
class Bank(unittest.TestCase):
    def test_semua_berkas_ada_dan_versi_bergantian(self):
        B = BK.isi(); F = [v['berkas'] for e in B['efek'].values() for v in e['versi']] + [a['berkas'] for a in B['alas'].values()] + [p for P in B['pukul'].values() for p in P] + [f for d in B['nada'].values() for f in d['berkas'].values()]
        self.assertFalse([f for f in F if not (BK.BANK / f).exists()]); self.assertFalse(np.array_equal(BK.efek('langkah-batu', 1)[:900], BK.efek('langkah-batu', 2)[:900]))
    def test_nama_tidak_bentrok_dengan_katalog(self):
        self.assertFalse(set(BK.katalog()) & set(json.loads((M.AKAR / 'engine/audio/katalog.json').read_text('utf8'))['suara']))
    def test_suasana_sepanjang_yang_diminta(self): y = BK.alas('hujan-atap', 3, 40 * SR); self.assertEqual(len(y), 40 * SR); r = [np.sqrt((y[i:i + SR] ** 2).mean()) for i in range(0, len(y), SR)]; self.assertGreater(min(r), 0.4 * np.median(r))
class Ruang(unittest.TestCase):
    def test_jauh_lebih_pelan_dan_gelap(self):
        x = np.random.default_rng(0).standard_normal(SR // 4) * 0.1; a, b = (M.tempatkan(x, {'jarak': j, 'ruang': 'luar'}) for j in (0, 0.75)); self.assertGreater(M.dbr(a[:9000]) - M.dbr(b[:9000]), 2.5); f = lambda z: (np.abs(np.fft.rfft(z))[-len(z) // 6:] ** 2).sum(); self.assertGreater(f(a), 4 * f(b))
    def test_angkat_terbatas(self):
        r = np.random.default_rng(0); x = r.standard_normal(12000) * 0.001; self.assertEqual(M.angkat(x, r.standard_normal(12000), 5), 8); self.assertEqual(M.angkat(r.standard_normal(12000), x, 5), 0)
if __name__ == '__main__': unittest.main()
