"""Periksa MP4 jadi terhadap timeline: jumlah frame, gambar hitam atau beku, ukuran, lama suara, keras suara.
python tools/qc_master.py --episode x --file hasil.mp4"""
import argparse, json, re, subprocess, sys
import cv2, numpy as np
p = argparse.ArgumentParser(); p.add_argument('--episode', required=True); p.add_argument('--file', required=True); a = p.parse_args(); T = json.load(open(f'episodes/{a.episode}/timeline.json', encoding='utf8')); G = []
def cek(ok, s): print(('OK    ' if ok else 'GAGAL ') + s); G.append(ok)
P = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', a.file], capture_output=True, text=True).stdout); v = next(s for s in P['streams'] if s['codec_type'] == 'video'); s = [s for s in P['streams'] if s['codec_type'] == 'audio']
c = cv2.VideoCapture(a.file); n = 0; hitam = []; beku = []; L = None; jalan = 0
while True:
    ok, f = c.read()
    if not ok: break
    g = cv2.resize(f, (90, 160), interpolation=cv2.INTER_AREA).astype(np.int16)
    if g.max() < 24: hitam.append(n)
    jalan = jalan + 1 if L is not None and np.abs(g - L).mean() < 0.02 else 0
    if jalan == 12: beku.append(n - 12)
    L = g; n += 1
lama = T['totalFrames'] / T['fps']; cek(n == T['totalFrames'], f'{n} frame terbaca, seharusnya {T["totalFrames"]}'); cek(v['r_frame_rate'] == f'{T["fps"]}/1', f'laju {v["r_frame_rate"]}'); cek(v['width'] * T['size'][1] == v['height'] * T['size'][0], f'ukuran {v["width"]}x{v["height"]}')
cek(not hitam, f'frame hitam: {hitam[:8] or "tidak ada"}'); cek(not beku, f'gambar beku 0,5 dtk mulai frame: {beku[:8] or "tidak ada"}'); cek(len(s) == 1, f'{len(s)} jalur suara')
if s:
    cek(abs(float(s[0]['duration']) - lama) < 0.1, f'suara {float(s[0]["duration"]):.2f} dtk, gambar {lama:.2f} dtk'); e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', a.file, '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8', errors='replace').stderr; r = e[e.rfind('Summary:'):]; I = float(re.search(r'I:\s+(-?[\d.]+|-inf)', r)[1]); TP = float(re.search(r'Peak:\s+(-?[\d.]+|-inf)', r)[1]); M = {'lufs': -14,  # default aturan user -14 LUFS (audit Arsy 2026-12-30); timeline mix boleh menimpa
      'truePeakDb': -1, **(T.get('mix') or {})}
    cek(abs(I - M['lufs']) <= 1, f'keras {I} LUFS, target {M["lufs"]}'); cek(TP <= M['truePeakDb'] + 0.3, f'puncak {TP} dBTP, batas {M["truePeakDb"]}')
print('LULUS' if all(G) else 'GAGAL'); sys.exit(0 if all(G) else 1)
