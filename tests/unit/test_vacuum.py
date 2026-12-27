import unittest
import numpy as np
from engine.audio.sintesis import vacuum_dengung, ULANG

class TestVacuum(unittest.TestCase):
    def test_terdaftar_dan_berbunyi(self):
        self.assertIn("vacuum-dengung", ULANG)
        y = vacuum_dengung(7, 48000)
        self.assertEqual(len(y), 48000)
        self.assertTrue(np.all(np.isfinite(y)))
        self.assertGreater(float(np.max(np.abs(y))), 0.1)
    def test_deterministik(self):
        a = vacuum_dengung(3, 24000); b = vacuum_dengung(3, 24000)
        self.assertTrue(np.array_equal(a, b))
if __name__ == "__main__":
    unittest.main()
