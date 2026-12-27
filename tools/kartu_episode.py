"""Kartu tiga misi (CAN WAIT / SOON / NOW!!!) dari episode.json, ditempel di rakitan akhir.

Generalisasi tools/kartu_klip.py: konfigurasi tidak lagi dari
scenes/kota-tangga/pilih.json (berkas itu tidak ada di paket ini), melainkan
dari blok "kartuMisi" di episodes/<id>/episode.json:

  "kartuMisi": {
    "mulaiFrame": 1680,
    "pilih": [
      {"cap": "CAN WAIT", "judul": "THE MISSING\\nSHOE", "ikon": "tidur",   "tingkat": "wait"},
      {"cap": "SOON",     "judul": "NO SALT\\nLEFT",     "ikon": "sup",     "tingkat": "soon"},
      {"cap": "NOW!!!",   "judul": "PAWPRINT\\nTHIEF!",  "ikon": "pencuri", "tingkat": "now"}
    ]
  }

- tepat tiga kartu, tingkat wait/soon/now masing-masing satu; posisi kiri ke
  kanan mengikuti tingkat (CAN WAIT, SOON, NOW!!!), bukan urutan di JSON;
- "cap" boleh beda dari bawaan tingkat (cap ditulis Arsy, boleh salah eja);
  kosong/absen = cap bawaan kartu.py;
- "ikon" harus terdaftar di kartu.IKON (saat ini pencuri, tidur, sup);
- "mulaiFrame" = frame absolut episode tempat tali muncul; kartu menempel
  bergantian sesudahnya (bawaan +1,2 / +2,4 / +3,6 detik, sama seperti contoh
  pilih di peta pipeline langkah 13). Shot pilih-misi tetap shot terakhir di
  timeline, jadi tidak ada frame yang ditambah: caption, SRT, dan audio tidak
  bergeser sama sekali.
- opsional per kartu: "x" (pusat jepit, koordinat lebar 720), "skala",
  "t" (detik relatif mulaiFrame); opsional di kartuMisi: "tali": {"y",
  "lengkung"}, "skala". Bawaan: x 130/360/590, skala 0,62, tali y 210
  lengkung 46 — kartu di sepertiga atas, jauh dari caption di y 0,76.

Gerak murni fungsi frame dari tools/kartu.py (wait berayun, soon berkibar,
now bergetar + menetes), tali melendut dan ikut bergetar seperti kartu_klip.py.
Frame yang sama selalu menghasilkan piksel yang sama (deterministik).

Dua mode keluar, keduanya menulis urutan PNG f%05d.png:

1. Komposit di atas urutan frame akhir (folder masukan tidak disentuh,
   frame sebelum mulaiFrame disalin byte-identik):

     .venv/bin/python tools/kartu_episode.py --episode <id> \
         --masuk cache/frame-<id> --keluar cache/frame-kartu-<id>

2. Overlay transparan full-frame sejumlah totalFrames episode, untuk
   ditumpuk ffmpeg sebelum caption bakar (peta pipeline langkah 14;
   caption selalu di atas kartu):

     .venv/bin/python tools/kartu_episode.py --episode <id> \
         --overlay-saja --keluar cache/kartu-<id>

Butuh Pillow + numpy + OpenCV (requirements.txt), jadi jalankan dengan
.venv/bin/python, bukan python3 sistem.
"""
import argparse
import json
import math
import re
import shutil
import sys
from pathlib import Path

A = Path(__file__).resolve().parent
sys.path[:0] = [str(A)]
import kartu  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

URUTAN = ("wait", "soon", "now")
BAWAAN = {  # dari contoh pilih peta pipeline langkah 13
    "wait": {"x": 130, "t": 1.2},
    "soon": {"x": 360, "t": 2.4},
    "now": {"x": 590, "t": 3.6},
}
SKALA_BAWAAN = 0.62
TALI_BAWAAN = {"y": 210, "lengkung": 46}


def gagal(pesan):
    raise SystemExit(f"kartu_episode: {pesan}")


def baca_konfig(episode_json):
    """episode.json -> dict konfig kartu siap gambar. Semua salah = berhenti jelas."""
    try:
        ep = json.loads(Path(episode_json).read_text(encoding="utf8"))
    except FileNotFoundError:
        gagal(f"episode.json tidak ada: {episode_json}")
    except json.JSONDecodeError as e:
        gagal(f"episode.json bukan JSON sah ({episode_json}): {e}")
    km = ep.get("kartuMisi")
    if not isinstance(km, dict):
        gagal(f"{episode_json} tidak punya blok kartuMisi "
              '{"pilih": [{cap, judul, ikon, tingkat} x3], "mulaiFrame": N}')
    mulai = km.get("mulaiFrame")
    if not isinstance(mulai, int) or isinstance(mulai, bool) or mulai < 0:
        gagal(f"kartuMisi.mulaiFrame harus bilangan bulat >= 0, dapat {mulai!r}")
    pilih = km.get("pilih")
    if not isinstance(pilih, list) or len(pilih) != 3:
        gagal(f"kartuMisi.pilih harus tepat 3 kartu, dapat {pilih!r}")
    fps = ep.get("fps", 24)
    if not isinstance(fps, (int, float)) or fps <= 0:
        gagal(f"fps episode tidak sah: {fps!r}")
    ukuran = ep.get("size", [720, 1280])
    if (not isinstance(ukuran, list) or len(ukuran) != 2
            or not all(isinstance(v, int) and v > 0 for v in ukuran)):
        gagal(f"size episode tidak sah: {ukuran!r}")
    tali = {**TALI_BAWAAN, **(km.get("tali") or {})}
    skala_umum = km.get("skala", SKALA_BAWAAN)

    kartu_list = []
    for c in pilih:
        if not isinstance(c, dict):
            gagal(f"entri kartuMisi.pilih harus objek, dapat {c!r}")
        tingkat = c.get("tingkat")
        if tingkat not in kartu.TINGKAT:
            gagal(f"tingkat kartu harus wait/soon/now, dapat {tingkat!r}")
        judul = c.get("judul")
        if not isinstance(judul, str) or not judul.strip():
            gagal(f"judul kartu {tingkat} kosong")
        ikon = c.get("ikon")
        if ikon not in kartu.IKON:
            gagal(f"ikon {ikon!r} tidak terdaftar di kartu.IKON "
                  f"({', '.join(sorted(kartu.IKON))}); tambah ikon_<nama> di tools/kartu.py dulu")
        cap = c.get("cap") or kartu.TINGKAT[tingkat]["cap"]
        if not isinstance(cap, str) or not cap.strip():
            gagal(f"cap kartu {tingkat} tidak sah: {cap!r}")
        kartu_list.append({
            "tingkat": tingkat, "judul": judul, "ikon": ikon, "cap": cap,
            "x": c.get("x", BAWAAN[tingkat]["x"]),
            "skala": c.get("skala", skala_umum),
            # menempel tepat pada frame, supaya gambar (dan bunyi, bila nanti
            # ditambah) kena bersamaan — sama seperti kartu_klip.py
            "t": round(c.get("t", BAWAAN[tingkat]["t"]) * fps) / fps,
        })
    if sorted(c["tingkat"] for c in kartu_list) != sorted(URUTAN):
        gagal("kartuMisi.pilih harus berisi wait, soon, dan now masing-masing satu, "
              f"dapat {[c['tingkat'] for c in kartu_list]}")
    kartu_list.sort(key=lambda c: URUTAN.index(c["tingkat"]))
    return {
        "episode": ep.get("episode"), "fps": fps, "size": ukuran,
        "mulaiFrame": mulai, "tali": tali, "kartu": kartu_list,
        "_episode_json": ep,
    }


class Penempel:
    """Tali + tiga kartu bergerak, digambar ke kanvas RGBA apa pun.

    Rumus tali/gambar sama persis Klip di kartu_klip.py; yang digeneralisasi
    hanya sumber konfigurasinya dan kanvasnya (frame akhir atau transparan).
    """

    def __init__(self, konfig, W):
        self.P = konfig
        self.fps = konfig["fps"]
        self.k = W / 720
        self.W = W
        self.gambar_kartu = []
        for c in konfig["kartu"]:
            # cap dari episode.json (boleh salah eja ala Arsy): kartu.py membaca
            # cap dari TINGKAT, jadi pasang sesaat lalu kembalikan.
            lama = kartu.TINGKAT[c["tingkat"]]["cap"]
            kartu.TINGKAT[c["tingkat"]]["cap"] = c["cap"]
            try:
                self.gambar_kartu.append(kartu.kartu(c["judul"], c["tingkat"], c["ikon"]))
            finally:
                kartu.TINGKAT[c["tingkat"]]["cap"] = lama

    def tali(self, x, t):
        """Tali melendut, ikut bergetar tiap kartu menempel, dan terus sedikit
        gemetar karena kartu NOW!!! (persis kartu_klip.Klip.tali)."""
        T = self.P["tali"]
        u = x / 720
        y = T["y"] + T["lengkung"] * 4 * u * (1 - u)
        for c in self.P["kartu"]:
            d = t - c["t"]
            if d >= 0:
                b = math.exp(-((x - c["x"]) / 210) ** 2)
                y += b * (6 * (1 - math.exp(-d * 9)) + 13 * math.exp(-d * 4.5) * math.sin(d * 24))
                if c["tingkat"] == "now":
                    y += b * 0.9 * kartu.getar(round(t * self.fps), 31)
        return y

    def gambar(self, kanvas, frame):
        """Tempel tali+kartu untuk frame absolut episode ke kanvas RGBA (di tempat)."""
        t = (frame - self.P["mulaiFrame"]) / self.fps
        if t < 0:
            return kanvas
        k = self.k
        ImageDraw.Draw(kanvas).line(
            [(x * k, self.tali(x, t) * k) for x in range(0, 721, 8)],
            fill=kartu.TINTA + (255,), width=max(2, round(6 * k)), joint="curve")
        for C, pakai in zip(self.P["kartu"], self.gambar_kartu):
            d = t - C["t"]
            G = kartu.gerak(C["tingkat"], d, self.fps)
            if not G:
                continue
            im, j = pakai
            q = C["skala"] * k
            m = G["besar"]
            x, y = (C["x"] + G["geser"][0]) * k, (self.tali(C["x"], t) + G["geser"][1]) * k
            if G["kibar"]:
                im = kartu.lengkungkan(im, j, G["kibar"], d)
            kartu.tempel(kanvas, (im, j), x, y, q * m, G["putar"])
            if C["tingkat"] == "now":
                T = self.P["tali"]
                kartu.tetes(kanvas, x, y, q * m, G["putar"], d,
                            (C["x"] * k,
                             (T["y"] + T["lengkung"] * 4 * C["x"] / 720 * (1 - C["x"] / 720) + 6) * k,
                             3))
        return kanvas


def pola_ke_regex(pola):
    if "%" not in pola:
        gagal(f"--pola harus memuat %d/%05d, dapat {pola!r}")
    return re.compile("^" + re.sub(r"%0?\d*d", r"(\\d+)", re.escape(pola).replace(r"\%", "%")) + "$")


def total_frame_episode(episode_json, ep):
    """totalFrames dari timeline.json di sebelah episode.json, else jumlah shot."""
    timeline = Path(episode_json).with_name("timeline.json")
    if timeline.exists():
        t = json.loads(timeline.read_text(encoding="utf8"))
        if isinstance(t.get("totalFrames"), int):
            return t["totalFrames"]
    shots = ep.get("shots") or []
    total = sum(s.get("durationFrames", 0) for s in shots)
    return total or None


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--episode", help="id episode di episodes/<id>/episode.json")
    ap.add_argument("--episode-json", help="path episode.json langsung (mengalahkan --episode)")
    ap.add_argument("--masuk", help="folder urutan PNG frame akhir (tidak disentuh)")
    ap.add_argument("--overlay-saja", action="store_true",
                    help="tulis overlay transparan full-frame, tanpa frame masukan")
    ap.add_argument("--keluar", required=True, help="folder urutan PNG hasil")
    ap.add_argument("--pola", default="f%05d.png", help="pola nama frame (bawaan f%%05d.png)")
    ap.add_argument("--jumlah", type=int,
                    help="jumlah frame overlay (bawaan: totalFrames timeline / jumlah shot)")
    a = ap.parse_args(argv)

    if bool(a.episode) == bool(a.episode_json):
        gagal("beri tepat satu dari --episode / --episode-json")
    if bool(a.masuk) == bool(a.overlay_saja):
        gagal("beri tepat satu dari --masuk / --overlay-saja")
    episode_json = a.episode_json or A.parent / "episodes" / a.episode / "episode.json"
    konfig = baca_konfig(episode_json)
    W, H = konfig["size"]
    keluar = Path(a.keluar)
    rx = pola_ke_regex(a.pola)

    if a.masuk:
        masuk = Path(a.masuk)
        if not masuk.is_dir():
            gagal(f"folder masukan tidak ada: {masuk}")
        if masuk.resolve() == keluar.resolve():
            gagal("--keluar tidak boleh sama dengan --masuk (frame/caption sumber tidak ditimpa)")
        berkas = sorted((int(m.group(1)), p) for p in masuk.iterdir()
                        if (m := rx.match(p.name)))
        if not berkas:
            gagal(f"tidak ada frame {a.pola} di {masuk}")
        indeks = [i for i, _ in berkas]
        if indeks != list(range(indeks[0], indeks[-1] + 1)):
            gagal(f"urutan frame di {masuk} bolong: {indeks[0]}..{indeks[-1]} "
                  f"tapi hanya {len(indeks)} berkas")
        with Image.open(berkas[0][1]) as im0:
            if im0.size != (W, H):
                gagal(f"frame masukan {im0.size[0]}x{im0.size[1]} != size episode {W}x{H}")
    else:
        jumlah = a.jumlah or total_frame_episode(episode_json, konfig["_episode_json"])
        if not jumlah or jumlah <= 0:
            gagal("jumlah frame overlay tidak diketahui: beri --jumlah N "
                  "(atau timeline.json/shots di episode)")
        berkas = [(i, None) for i in range(jumlah)]

    if konfig["mulaiFrame"] >= berkas[-1][0] + 1:
        gagal(f"mulaiFrame {konfig['mulaiFrame']} di luar urutan "
              f"{berkas[0][0]}..{berkas[-1][0]}")

    keluar.mkdir(parents=True, exist_ok=True)
    for p in keluar.iterdir():  # sisa jalan sebelumnya yang lebih panjang
        if rx.match(p.name):
            p.unlink()

    penempel = Penempel(konfig, W)
    ditempel = 0
    for i, sumber in berkas:
        tujuan = keluar / (a.pola % i)
        if i < konfig["mulaiFrame"]:
            if sumber is not None:
                shutil.copyfile(sumber, tujuan)  # byte-identik: sebelum tali muncul
            else:
                Image.new("RGBA", (W, H)).save(tujuan)
            continue
        if sumber is not None:
            with Image.open(sumber) as im:
                kanvas = im.convert("RGBA")
        else:
            kanvas = Image.new("RGBA", (W, H))
        penempel.gambar(kanvas, i)
        kanvas.save(tujuan)
        ditempel += 1

    print(json.dumps({
        "episode": konfig["episode"], "mulaiFrame": konfig["mulaiFrame"],
        "fps": konfig["fps"], "size": [W, H],
        "kartu": [{"tingkat": c["tingkat"], "cap": c["cap"], "judul": c["judul"],
                   "ikon": c["ikon"],
                   "frameMasuk": konfig["mulaiFrame"] + round(c["t"] * konfig["fps"])}
                  for c in konfig["kartu"]],
        "frame": len(berkas), "frameDitempel": ditempel,
        "mode": "overlay" if a.overlay_saja else "komposit",
        "keluar": str(keluar),
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
