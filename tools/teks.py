"""Teks ucapan sebagai urutan PNG transparan, satu berkas per frame, untuk ditumpangkan ffmpeg. Huruf bawaan Pillow, jadi sama di semua komputer.
python tools/teks.py timeline.json keluar/ lebar tinggi -> mencetak {"y": .., "n": ..}; keluar/f00000.png dan seterusnya"""
import json, os, shutil, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont
WARNA = {'narator': '#fff1d6', 'tokoh': '#ffc36b'}  # krem untuk narator, kuning lentera untuk tokoh yang terlihat
def gambar(teks, suara, W, H):
    """Satu frasa di tengah. Mengecil bila tidak muat, tidak pernah melewati tepi aman 8%."""
    u = round(W * 0.078)
    while True:
        F = ImageFont.load_default(u); g = max(1, round(u * 0.035)); a, b, c, d = ImageDraw.Draw(Image.new('L', (1, 1))).textbbox((0, 0), teks, font=F, stroke_width=g)
        if c - a <= W * 0.84 or u <= 4: break
        u -= 1
    K = Image.new('L', (W, H)); p = (round((W - (c - a)) / 2 - a), round((H - (d - b)) / 2 - b)); ImageDraw.Draw(K).text(p, teks, font=F, fill=255, stroke_width=g)
    B = Image.new('L', (W, H)); ImageDraw.Draw(B).text(p, teks, font=F, fill=255, stroke_width=g + max(1, round(u * 0.07))); B = B.filter(ImageFilter.GaussianBlur(u * 0.07)).point(lambda v: min(255, int(v * 1.5)))
    o = Image.new('RGBA', (W, H), (18, 14, 12, 0)); o.putalpha(B.point(lambda v: int(v * 0.86))); o.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), WARNA[suara]).split(), K))); return o
def buat(T, keluar, W, H):
    k = Path(keluar); k.mkdir(parents=True, exist_ok=True); [z.unlink() for z in k.glob('[ft]?????.png')]; [z.unlink() for z in k.glob('t????.png')]  # sisa proses yang terhenti
    h = round(W * 0.17) // 2 * 2; kosong = k / 'kosong.png'; Image.new('RGBA', (W, h)).save(kosong); isi = [kosong] * T['totalFrames']
    for n, t in enumerate(T.get('teks') or []):
        p = k / f't{n:04d}.png'; gambar(t['text'], t['suara'], W, h).save(p)
        for f in range(t['in'], min(t['out'], T['totalFrames'])): isi[f] = p
    for f, p in enumerate(isi):
        z = k / f'f{f:05d}.png'
        try: os.link(p, z)
        except OSError: shutil.copyfile(p, z)
    return {'y': round(H * T.get('teksY', 0.7) - h / 2), 'n': len(isi)}
if __name__ == '__main__':
    T = json.load(open(sys.argv[1], encoding='utf8')); a = (T, sys.argv[2], int(sys.argv[3]), int(sys.argv[4]))
    if T.get('style') == 'style-03':  # kertas sobek, letaknya dari teks-tata.json di sebelah timeline
        import kertas; p = Path(sys.argv[1]).with_name('teks-tata.json'); D = json.loads(p.read_text('utf8')) if p.exists() else {}; print(json.dumps(kertas.buat(*a, D.get('frasa', {}) if D.get('sumber') == T.get('sumber') else {})))
    else: print(json.dumps(buat(*a)))
