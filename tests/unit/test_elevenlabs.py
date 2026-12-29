"""Penyambung ElevenLabs dengan jawaban tiruan: tidak memakai jaringan maupun kredit."""
import base64, contextlib, io, json, os, sys, tempfile, unittest
from pathlib import Path
from unittest import mock
import numpy as np, soundfile as sf
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from engine.audio import elevenlabs as E, suara as U
def jawab(teks, dt=0.08):
    n = len(teks); t = np.arange(int(n * dt * 44100)) / 44100; b = io.BytesIO(); sf.write(b, 0.3 * np.sin(2 * np.pi * 180 * t), 44100, format='WAV')
    return {'audio_base64': base64.b64encode(b.getvalue()).decode(), 'alignment': {'characters': list(teks), 'character_start_times_seconds': [i * dt for i in range(n)], 'character_end_times_seconds': [(i + 1) * dt for i in range(n)]}}
class Tersambung(unittest.TestCase):
    def setUp(self):
        self.d = Path(tempfile.mkdtemp()); self.kirim = []
        for p in (mock.patch.object(E, 'panggil', lambda j, isi=None, batas=0: self.kirim.append((j, isi)) or jawab(isi['text'])),): p.start(); self.addCleanup(p.stop)
    def jalankan(self, *a):
        f = self.d / 'episodes/uji'; f.mkdir(parents=True, exist_ok=True); p = f / 'episode.json'
        if not p.exists(): p.write_text(json.dumps({'fps': 24, 'cast': [{'id': 'a', 'engine': 'elevenlabs', 'preset': 'George', 'language': 'id', 'seed': 3}, {'id': 'b', 'engine': 'uji', 'preset': 'netral'}], 'lines': [{'id': 'l01', 'speaker': 'a', 'text': 'Mama!', 'delivery': ['whispers']}, {'id': 'l02', 'speaker': 'b', 'text': 'Apa?'}]}), 'utf8')
        o = io.StringIO()
        with mock.patch.object(U, 'AKAR', self.d), mock.patch.object(sys, 'argv', ['x', '--episode', 'uji', *a]), contextlib.redirect_stdout(o): E.utama()
        return o.getvalue()
    def test_tanpa_izin_tidak_ada_yang_dikirim(self):
        self.assertIn('Belum dikirim', self.jalankan('--pilih')); self.assertEqual(self.kirim, [])
        with self.assertRaisesRegex(ValueError, 'kredit'): U.buat('Mama', self.d / 'a.wav', 'elevenlabs', 'George', bahasa='id', cache=self.d / 'c')
        self.assertEqual(self.kirim, [])
    def test_dibuat_dipasang_dan_tidak_dibayar_dua_kali(self):
        s = self.jalankan('--pakai-kredit', '--pilih'); self.assertIn('huruf-berwaktu', s); self.assertEqual(len(self.kirim), 1); j, isi = self.kirim[0]
        self.assertEqual((isi['text'], isi['language_code'], isi['seed'], isi['model_id']), ('[whispers] Mama!', 'id', 3, 'eleven_v4')); self.assertIn('JBFqnCBsd6RMkjVDRZzb/with-timestamps', j)
        z = self.d / 'episodes/uji/audio/selected/l01.wav'; x, sr = sf.read(z); m = json.loads(z.with_suffix('.json').read_text('utf8')); self.assertEqual((sr, len(x), m['mulut']['mutu']), (48000, m['sampel'], 'huruf-berwaktu')); self.assertEqual(m['mulut']['frames'], int(np.ceil(len(x) * 24 / sr)))
        self.assertIn('kira-kira 0 kredit', self.jalankan()); self.assertEqual(len(self.kirim), 1)
        with self.assertRaisesRegex(SystemExit, 'sudah terpasang'): self.jalankan('--pakai-kredit', '--pilih', '--seed', '9')
        self.assertEqual(len(self.kirim), 1)
        p = self.d / 'episodes/uji/episode.json'; p.write_text(p.read_text('utf8').replace('Mama!', 'Papa!'), 'utf8')
        with self.assertRaisesRegex(SystemExit, 'berubah sejak take'): self.jalankan('--pakai-kredit')
    def test_suara_atau_bahasa_salah(self):
        with self.assertRaisesRegex(ValueError, 'preset'): U.buat('a', self.d / 'a.wav', 'elevenlabs', 'Entah', bahasa='id', cache=self.d / 'c', izin_kredit=True)
        with self.assertRaisesRegex(ValueError, 'bahasa'): U.buat('a', self.d / 'a.wav', 'elevenlabs', 'George', bahasa='fr', cache=self.d / 'c', izin_kredit=True)
class Huruf(unittest.TestCase):
    def test_arahan_tidak_menggerakkan_mulut(self):
        P = E.potongan(jawab('[whispers] Nyala')['alignment'], 'id'); self.assertEqual([p[0] for p in P], ['TD', 'AA', 'L', 'AA']); self.assertAlmostEqual(P[0][1], 11 * 0.08)
    def test_inggris(self):
        k = lambda t: [p[0] for p in E.potongan(jawab(t)['alignment'], 'en')]; self.assertEqual(k('make'), ['MBP', 'AA', 'KG']); self.assertEqual(k('the'), ['TD', 'EH']); self.assertEqual(k('be'), ['MBP', 'EH']); self.assertIsNone(E.potongan(None, 'en'))
class Kunci(unittest.TestCase):
    def test_env_proyek_didahulukan_dan_tanpa_kunci_jelas(self):
        d = Path(tempfile.mkdtemp())
        with mock.patch.dict(os.environ, {'ELEVENLABS_API_KEY': 'lama'}): (d / '.env').write_text('# x\nELEVENLABS_API_KEY="baru"\n', 'utf8'); self.assertEqual(E.kunci_api(d / '.env'), 'baru'); self.assertEqual(E.kunci_api(d / 'tidak-ada'), 'lama')
        with mock.patch.dict(os.environ, {}, clear=True), self.assertRaisesRegex(U.MesinBelumAda, 'onboard'): E.kunci_api(d / 'tidak-ada')
if __name__ == '__main__': unittest.main()
