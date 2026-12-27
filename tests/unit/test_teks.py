"""Lapisan teks: jumlah frame tepat, teks hanya di waktunya, tidak menyentuh tepi, dan aman diulang di folder yang sama."""
import sys, tempfile, unittest
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'tools'))
from teks import buat, gambar
class Teks(unittest.TestCase):
    def test_urutan_dan_ulang(self):
        T = {'totalFrames': 12, 'teksY': 0.7, 'teks': [{'in': 3, 'out': 7, 'text': 'one two', 'suara': 'narator'}]}
        with tempfile.TemporaryDirectory() as d:
            for t in (T, {**T, 'totalFrames': 9, 'teks': [{**T['teks'][0], 'in': 5, 'out': 9}]}):
                r = buat(t, d, 252, 448); F = sorted(Path(d).glob('f?????.png')); self.assertEqual((len(F), r['n']), (t['totalFrames'],) * 2)
                isi = [np.asarray(Image.open(p))[..., 3].max() > 0 for p in F]; self.assertEqual([i for i, x in enumerate(isi) if x], list(range(t['teks'][0]['in'], t['teks'][0]['out'])))
    def test_muat(self):
        for W in (252, 720, 1080):
            for s in ('I am', 'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'why is the key in your'):
                a = np.asarray(gambar(s, 'tokoh', W, round(W * 0.17)))[..., 3]; x = np.where(a.max(0) > 40)[0]; y = np.where(a.max(1) > 40)[0]
                self.assertGreater(x[0], W * 0.04, s); self.assertLess(x[-1], W * 0.96, s); self.assertGreater(y[0], 0, s); self.assertLess(y[-1], a.shape[0] - 1, s)
if __name__ == '__main__': unittest.main()
