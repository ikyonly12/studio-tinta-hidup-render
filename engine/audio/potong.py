"""Potong satu rekaman dialog panjang menjadi satu take per baris, lengkap dengan gerak mulut.
python -m engine.audio.potong --episode x --berkas audio/takes/dialog.mp3 --batas audio/takes/dialog.json
batas: { "sumber": "...", "baris": [["l01", mulai, akhir], ...], "kamus": { "drum": "TD R AX MBP" } } dalam detik. Ujungnya dirapikan ke bagian yang berbunyi."""
import argparse, json, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from .rekaman import SR, AKAR, aktif, pasang
from .suara import baca_episode
def rapikan(x, a, z, muka=0.03, ekor=0.12):
    """Batas satu ucapan (sampel). Serpihan di 0,1 detik terakhir dianggap awal ucapan berikutnya."""
    B = [(p, q) for p, q in aktif(x[int(a * SR):int(z * SR)], SR, celah=0.03) if not (p > z - a - 0.1)]
    if not B: raise ValueError(f'tidak ada suara di antara {a} dan {z} detik')
    return int(max(0, a + B[0][0] - muka) * SR), int(min(z, a + B[-1][1] + ekor) * SR)
def potong(folder, berkas, batas):
    folder = Path(folder); D = json.loads((folder / batas).read_text('utf8')); ep = baca_episode(folder / 'episode.json'); T = {l['id']: l['text'] for l in ep['lines']}; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(folder / berkas), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32); H = {}
    for i, a, z in D['baris']:
        if i not in T: continue
        p, q = rapikan(x, a, z); y = x[p:q].astype(float); n, m = int(0.004 * SR), int(0.03 * SR); y[:n] *= np.linspace(0, 1, n); y[-m:] *= np.linspace(1, 0, m)
        with tempfile.TemporaryDirectory() as d: w = Path(d) / f'{Path(berkas).stem}-{i}.wav'; sf.write(w, y, SR, 'PCM_24'); r = pasang(w, T[i], folder / 'audio/selected' / f'{i}.wav', 'en', ep['fps'], D.get('kamus'))
        H[i] = (round(p / SR, 2), round(q / SR, 2), r['mulut']['mutu'])
    return H
if __name__ == '__main__':
    p = argparse.ArgumentParser(); [p.add_argument('--' + a, required=True) for a in ('episode', 'berkas', 'batas')]; a = p.parse_args()
    try: [print(k, *v) for k, v in potong(AKAR / 'episodes' / a.episode, a.berkas, a.batas).items()]
    except (ValueError, FileExistsError) as e: sys.exit(str(e))
