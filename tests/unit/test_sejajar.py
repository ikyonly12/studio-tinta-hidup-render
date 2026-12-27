"""Ucapan dua tokoh disamakan menurut kerasnya. Rekaman yang puncaknya sama bisa berbeda jauh kerasnya."""
import sys, unittest
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from engine.audio.mix import SR, keras, sejajar
def ucap(tajam, kuat, diam=0.0):
    t = np.arange(SR) / SR; x = kuat * np.sign(np.sin(2 * np.pi * 220 * t)) * np.abs(np.sin(2 * np.pi * 220 * t)) ** tajam; return np.concatenate([x, np.zeros(int(diam * SR))])
class Sejajar(unittest.TestCase):
    def test_puncak_sama_keras_beda(self):
        a, b = ucap(1, 0.5), ucap(9, 0.5); self.assertGreater(abs(keras(a) - keras(b)), 3); self.assertLess(abs(keras(sejajar(a)) - keras(sejajar(b))), 1)
    def test_jeda_tidak_dihitung(self): self.assertLess(abs(keras(ucap(1, 0.3)) - keras(ucap(1, 0.3, 2.0))), 0.3)
    def test_puncak_dan_tepi(self):
        y = sejajar(ucap(30, 0.9)); self.assertLessEqual(np.abs(y).max(), 0.5012); self.assertEqual(y[0], 0); self.assertAlmostEqual(y[-1], 0)
if __name__ == '__main__': unittest.main()
