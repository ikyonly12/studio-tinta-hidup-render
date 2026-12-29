"""Ucapan dari ElevenLabs. Tanpa --pakai-kredit hanya menghitung biaya dan tidak mengirim apa pun.
python -m engine.audio.elevenlabs --daftar [--bahasa id]                     suara yang ada di akun (gratis)
python -m engine.audio.elevenlabs --episode x [--baris l01]                  hitung biaya
python -m engine.audio.elevenlabs --episode x --pakai-kredit --pilih         buat dan pasang
Suara tiap tokoh dibaca dari cast: engine "elevenlabs", preset, language, temperature, seed. Kunci dibaca dari .env dan tidak pernah dicetak."""
import argparse, base64, io, json, os, re, shutil, sys, urllib.error, urllib.request
from pathlib import Path
import soundfile as sf
from . import suara as U, viseme
ALAMAT = 'https://api.elevenlabs.io'; MODEL = 'eleven_v4'; FORMAT = 'mp3_44100_192'; PROFIL = U.AKAR / 'engine/characters/profil.json'
GABUNG = {'id': {'ng': 'KG', 'ny': 'TD', 'sy': 'SH', 'kh': 'KG'}, 'en': {'th': 'TD', 'sh': 'SH', 'ch': 'SH', 'ph': 'FV', 'wh': 'WQ', 'ck': 'KG', 'ng': 'KG', 'ee': 'IY', 'ea': 'IY', 'oo': 'UW', 'ou': 'AA', 'ow': 'OH'}}
def kunci_api(berkas=None):
    """.env proyek didahulukan: kunci lama yang tertinggal di Windows tidak boleh mengalahkannya."""
    p = Path(berkas or U.AKAR / '.env')
    for b in p.read_text('utf-8-sig').splitlines() if p.is_file() else []:
        m = re.match(r'\s*(?:export\s+)?ELEVENLABS_API_KEY\s*=\s*(.*?)\s*$', b)
        if m and m[1].strip('"\''): return m[1].strip('"\'')
    k = os.environ.get('ELEVENLABS_API_KEY')
    if k: return k
    raise U.MesinBelumAda('Kunci ElevenLabs belum ada. Jalankan: npx -y @elevenlabs/cli@latest onboard init. Jangan menulis kunci di chat atau di kode.')
PESAN = {401: 'kunci ditolak atau tidak punya izin; jalankan npx -y @elevenlabs/cli@latest onboard check --env-path .env', 402: 'paket akun tidak mencakup suara atau format ini', 404: 'suara tidak ada di akun ini; lihat --daftar', 422: 'permintaan tidak sah', 429: 'terlalu banyak permintaan atau kredit habis; tunggu lalu ulangi'}
def panggil(jalur, isi=None, batas=90):
    q = urllib.request.Request(ALAMAT + jalur, data=None if isi is None else json.dumps(isi).encode('utf8'), headers={'xi-api-key': kunci_api(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(q, timeout=batas) as r: return json.load(r)
    except urllib.error.HTTPError as e: raise RuntimeError(f'ElevenLabs menolak ({e.code}): {PESAN.get(e.code, "galat layanan")}. {e.read()[:300].decode("utf8", "replace")}') from None
    except (urllib.error.URLError, TimeoutError) as e: raise RuntimeError(f'ElevenLabs tidak terjangkau: {getattr(e, "reason", e)}. Periksa riwayat di akun sebelum mengulang; permintaan bisa saja sudah terhitung') from None
def suara_dikenal(): return {k.split('/', 1)[1]: v for k, v in json.loads(PROFIL.read_text('utf8'))['suara'].items() if k.startswith('elevenlabs/')}
def potongan(alignment, bahasa):
    """Waktu tiap huruf -> [(kelas bunyi, mulai, akhir)]. Arahan dalam kurung siku tidak dibunyikan. Waktunya asli, bunyinya ditafsirkan dari ejaan."""
    if not alignment: return None
    H, A, Z = (alignment[k] for k in ('characters', 'character_start_times_seconds', 'character_end_times_seconds')); L = []; di = False
    for h, a, z in zip(H, A, Z):
        if h == '[': di = True
        if not di: L.append((h.lower(), float(a), float(z)))
        if h == ']': di = False
    P, i, G = [], 0, GABUNG.get(bahasa, {})
    while i < len(L):
        dua = L[i][0] + (L[i + 1][0] if i + 1 < len(L) else '')
        if dua in G: P.append((G[dua], L[i][1], L[i + 1][2])); i += 2; continue
        h, a, z = L[i]; i += 1; diam = bahasa == 'en' and h == 'e' and i > 2 and L[i - 2][0].isalpha() and L[i - 2][0] not in 'aeiou' and any(x in 'aeiouy' for x in kata_sebelum(L, i - 1)) and (i == len(L) or not L[i][0].isalpha())
        if h in viseme.HURUF and z > a and not diam: P.append((viseme.HURUF[h], a, z))
    return P or None
def kata_sebelum(L, i):
    j = i
    while j and L[j - 1][0].isalpha(): j -= 1
    return ''.join(x[0] for x in L[j:i])
class ElevenLabs(U.Mesin):
    nama, versi, bahasa, berbayar, sumber = 'elevenlabs', MODEL, ('id', 'en'), True, 'huruf-berwaktu'
    def __init__(self): self.daftar = suara_dikenal(); self.preset = tuple(self.daftar)
    def bobot_untuk(self, preset): return {'model': MODEL, 'suara': self.daftar[preset]['id']}
    def setelan(self): return {'format': FORMAT, 'similarity_boost': 0.75}
    def sintesis(self, teks, preset, seed, suhu, bahasa):
        d = panggil(f'/v1/text-to-speech/{self.daftar[preset]["id"]}/with-timestamps?output_format={FORMAT}', {'text': teks, 'model_id': MODEL, 'language_code': bahasa, 'seed': seed, 'voice_settings': {'stability': round(1 - suhu, 3), 'similarity_boost': 0.75}})
        y, sr = sf.read(io.BytesIO(base64.b64decode(d['audio_base64'])), always_2d=True); return y.mean(1), sr, potongan(d.get('normalized_alignment') or d.get('alignment'), bahasa)
def teks_kirim(l): return ''.join(f'[{x}] ' for x in l.get('delivery', [])) + l['text']
def rencana(ep, baris=None):
    """Baris yang memakai ElevenLabs, dengan setelan tokohnya."""
    C = {c['id']: c for c in ep.get('cast', [])}; R = []
    if baris and baris not in {l['id'] for l in ep.get('lines', [])}: raise ValueError(f'baris "{baris}" tidak ada')
    for l in ep.get('lines', []):
        c = C.get(l['speaker'], {})
        if c.get('engine') != 'elevenlabs' or (baris and l['id'] != baris): continue
        if not c.get('preset') or not c.get('language'): raise ValueError(f'cast {c["id"]}: isi preset (nama suara) dan language ("id" atau "en")')
        R.append({'id': l['id'], 'teks': teks_kirim(l), 'preset': c['preset'], 'bahasa': c['language'], 'suhu': c.get('temperature', 0.5), 'seed': c.get('seed', 1)})
    return R
def utama():
    p = argparse.ArgumentParser(); p.add_argument('--episode'); p.add_argument('--baris'); p.add_argument('--seed', type=int); p.add_argument('--bahasa'); [p.add_argument('--' + a, action='store_true') for a in ('daftar', 'pakai-kredit', 'pilih')]; a = p.parse_args()
    if a.daftar:
        K = {v['id']: n for n, v in suara_dikenal().items()}
        for v in panggil('/v1/voices')['voices']:
            l = v.get('labels') or {}
            if not a.bahasa or l.get('language') == a.bahasa: print(f'{K.get(v["voice_id"], "(belum terdaftar)"):18} {l.get("gender", "?"):8} {l.get("age", "?"):12} {l.get("language", "?"):3} {v["name"]}  {v["voice_id"]}')
        return
    if not a.episode or not re.fullmatch('[a-z0-9][a-z0-9-]*', a.episode): sys.exit('isi --episode <id>, atau --daftar')
    f = U.AKAR / 'episodes' / a.episode; ep = U.baca_episode(f / 'episode.json'); R = rencana(ep, a.baris); M = ElevenLabs(); baru = 0
    if not R: sys.exit('tidak ada baris yang tokohnya memakai engine "elevenlabs"')
    for r in R:
        if a.seed is not None: r['seed'] = a.seed
        r['berkas'] = f / 'audio/takes' / f'{r["id"]}-elevenlabs-{r["preset"]}-s{r["seed"]}-t{r["suhu"]}.wav'
        if r['preset'] not in M.daftar: sys.exit(f'suara "{r["preset"]}" belum terdaftar di profil.json. Yang ada: {", ".join(M.daftar)}')
        k = U.kunci(M, r['teks'], r['preset'], r['seed'], r['suhu'], r['bahasa'])[0]; r['ada'] = (U.AKAR / 'cache/suara' / f'{k}.json').exists(); baru += 0 if r['ada'] else len(r['teks'])
        if r['berkas'].exists():
            if json.loads(r['berkas'].with_suffix('.json').read_text('utf8'))['kunci'] != k: sys.exit(f'{r["id"]}: teks atau setelannya berubah sejak take ini dibuat. Pindahkan {r["berkas"].name} dan .json-nya, atau pakai --seed lain')
            r['jadi'] = True
        print(f'{r["id"]}: {r["preset"]}, {len(r["teks"])} huruf{", sudah pernah dibuat" if r["ada"] else ""}')
    print(f'kira-kira {baru} kredit untuk {sum(not r["ada"] for r in R)} ucapan baru')
    if a.pilih:
        for r in R:
            z = f / 'audio/selected' / f'{r["id"]}.wav'
            if z.exists() or z.with_suffix('.json').exists(): sys.exit(f'{z.name} sudah terpasang di audio/selected. Pindahkan dulu bila ingin menggantinya; belum ada kredit terpakai')
    if baru and not a.pakai_kredit: print('Belum dikirim. Tambahkan --pakai-kredit sesudah pengguna setuju.'); return
    for r in R:
        d = json.loads(r['berkas'].with_suffix('.json').read_text('utf8')) if r.get('jadi') else U.buat(r['teks'], r['berkas'], 'elevenlabs', r['preset'], r['seed'], r['suhu'], r['bahasa'], ep['fps'], izin_kredit=a.pakai_kredit)
        print(f'{r["id"]}: {d["sampel"] / 48000:.2f} dtk, gerak mulut {d["mulut"]["mutu"]}')
        if a.pilih:
            z = f / 'audio/selected' / f'{r["id"]}.wav'; z.parent.mkdir(parents=True, exist_ok=True)
            for x in ('.wav', '.json'): shutil.copyfile(r['berkas'].with_suffix(x), z.with_suffix(x))
    print(f'Berikutnya: node tools/direct.mjs --episode {a.episode}')
if __name__ == '__main__':
    try: utama()
    except (U.MesinBelumAda, RuntimeError, ValueError, FileExistsError) as e: sys.exit(str(e))
