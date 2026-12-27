"""Rekaman luar menjadi ucapan: format, jeda, letak bunyi, penolakan."""
import subprocess, tempfile, unittest
from pathlib import Path
import numpy as np, soundfile as sf
from engine.audio import rekaman as R, suara as U
class Rekaman(unittest.TestCase):
    def setUp(self): self.d = Path(tempfile.mkdtemp())
    def test_ejaan(self): self.assertEqual(R.bunyi('Nyanyi, dong!'), ['TD', 'AA', 'TD', 'IY', 'TD', 'OH', 'KG'])
    def test_mp3_24k_dan_mulut(self):
        U.buat('mama baba papa', self.d / 'a.wav', cache=self.d / 'c'); subprocess.run(['ffmpeg', '-v', 'error', '-i', str(self.d / 'a.wav'), '-ar', '24000', '-b:a', '64k', str(self.d / 'a.mp3')], check=True)
        r = R.pasang(self.d / 'a.mp3', 'mama baba papa', self.d / 's/l01.wav'); x, sr = sf.read(self.d / 's/l01.wav'); self.assertEqual((sr, len(x)), (48000, r['sampel'])); m = r['mulut']; self.assertEqual(m['mutu'], 'perkiraan-ejaan'); self.assertEqual(m['frames'], int(np.ceil(len(x) * 24 / sr)))
        self.assertGreaterEqual(len(m['frameRapat']), 6); self.assertGreater(max(v[2] for v in m['nilai']), 0.012)
    def test_kompresan_rendah_ditolak(self):
        U.buat('mama baba papa', self.d / 'a.wav', cache=self.d / 'c'); subprocess.run(['ffmpeg', '-v', 'error', '-i', str(self.d / 'a.wav'), '-ar', '24000', '-b:a', '32k', str(self.d / 'b.mp3')], check=True)
        with self.assertRaisesRegex(ValueError, '32 kbit'): R.pasang(self.d / 'b.mp3', 'mama baba papa', self.d / 's/l02.wav')
        self.assertFalse((self.d / 's/l02.wav').exists()); R.pasang(self.d / 'b.mp3', 'mama baba papa', self.d / 's/l02.wav', terima_rendah=True); self.assertTrue((self.d / 's/l02.wav').exists())
    def test_diam_saat_jeda(self):
        t = np.arange(48000) / 48000; s = 0.4 * np.sin(2 * np.pi * 180 * t[:24000]); x = np.concatenate([np.zeros(9600), s, np.zeros(24000), s, np.zeros(9600)]); sf.write(self.d / 'j.wav', x, 48000); m = np.array(R.pasang(self.d / 'j.wav', 'aku datang lagi', self.d / 'o.wav')['mulut']['nilai'])
        self.assertLess(m[20:26, 2].max(), 0.006); self.assertGreater(m[7:15, 2].max(), 0.012); self.assertGreater(m[31:40, 2].max(), 0.012)
    def test_urut_dan_di_dalam_bagian(self):
        B = [(0.1, 0.5), (0.9, 1.6)]; P = R.sebar('mari kita pulang bersama', B); self.assertTrue(all(z > a and any(p - 1e-9 <= a and z <= q + 1e-9 for p, q in B) for _, a, z in P)); self.assertEqual([p[1] for p in P], sorted(p[1] for p in P))
    def test_kata_tidak_terbelah_jeda(self):
        self.assertEqual([len(k) for k, _ in R.bagi(R.kata('Mama. Papa membuka mobil baru, lalu pulang.'), [(0.11, 0.52), (1.4, 2.96), (3.37, 4.22)])], [4, 20, 9])
        self.assertEqual(len(R.bagi(R.kata('halo'), [(0, 0.2), (0.5, 0.8), (1, 1.2)])), 1)
    def test_bahasa_lain_dan_penolakan(self):
        sf.write(self.d / 'k.wav', np.zeros(48000), 48000); self.assertRaises(ValueError, R.pasang, self.d / 'k.wav', 'a', self.d / 'x.wav'); (self.d / 'r.wav').write_bytes(b'bukan audio'); self.assertRaises(ValueError, R.pasang, self.d / 'r.wav', 'a', self.d / 'x.wav')
        U.buat('halo', self.d / 'h.wav', cache=self.d / 'c'); self.assertEqual(R.pasang(self.d / 'h.wav', 'hello', self.d / 'y.wav', 'en')['mulut']['mutu'], 'perkiraan-energi'); self.assertRaises(FileExistsError, R.pasang, self.d / 'h.wav', 'halo', self.d / 'y.wav')
    def test_kamus_bunyi(self):
        K = {'play': 'MBP L EH IY', "don't": 'TD OH TD'}; self.assertEqual([len(b) for b, _ in R.kata("Play! Don't", K)], [4, 3]); self.assertRaises(ValueError, R.kata, 'drum', K)
        U.buat('halo', self.d / 'g.wav', cache=self.d / 'c'); self.assertEqual(R.pasang(self.d / 'g.wav', 'play', self.d / 'z.wav', 'en', 24, K)['mulut']['mutu'], 'perkiraan-kamus')
    def test_rapikan_potongan(self):
        from engine.audio import potong as Q
        x = np.zeros(2 * Q.SR); x[int(0.4 * Q.SR):int(1.2 * Q.SR)] = 0.3 * np.sin(np.arange(int(0.8 * Q.SR)) * 0.05); x[int(1.95 * Q.SR):] = 0.3; p, q = Q.rapikan(x, 0, 2); self.assertTrue(0.3 < p / Q.SR < 0.42 and 1.2 <= q / Q.SR < 1.4, (p / Q.SR, q / Q.SR))
if __name__ == '__main__': unittest.main()
