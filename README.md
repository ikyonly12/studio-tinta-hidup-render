# Tinta Hidup · mesin produksi animasi

Versi: lihat [VERSION](VERSION). Gaya: `style-03` "Tinta Hidup". Tokoh utama seri: **Arsy**.

> ## ZIP INI ADALAH PANDUAN, MESIN, DAN REFERENSI GAYA — BUKAN TEMPLATE SCENE.
> Folder `contoh/`, `scenes/uji-mesin/`, dan `scenes/uji-benda/` hanya acuan. Set, properti, blocking, akting, kamera, dan cahaya tiap episode **dibangun baru dari pembedahan naskah episode itu**. Mesin menahan render bila aturan ini dilanggar.

## Untuk apa

Membuat episode animasi tegak (720x1280, 24 fps) yang seluruh gambarnya dihitung dari kode: Three.js untuk dunia dan tokoh, Remotion untuk render, Python untuk suara dan teks, FFmpeg untuk merakit. Tidak memakai Blender, generator gambar, atau generator video.

Dikenali dari garis terung tebal-tipis, bayangan berwarna berarsiran kuas, kepala berbentuk khas, dan tokoh bervolume yang sah dilihat dari segala arah. Rinciannya di [docs/GAYA.md](docs/GAYA.md).

## Tahap, dan apa yang dibaca saat itu

Cukup baca halaman ini dan [SKILL.md](SKILL.md) sebelum mulai. Panduan lain dibuka saat tahapnya tiba. Lupa sampai di mana: `node tools/status.mjs --episode <id>`.

| Tahap | Baca | Kerjakan | Selesai bila |
|---|---|---|---|
| 1. Cerita | [CERITA](docs/CERITA.md) | `node tools/seri.mjs`, lalu 3 sampai 5 ide | **TUNGGU** pilihan pengguna |
| 2. Naskah | [BEDAH-NASKAH](docs/BEDAH-NASKAH.md) | `node tools/bedah_naskah.mjs --episode <id> --naskah naskah.txt` lalu `node tools/sketsa.mjs --episode <id>` | **TUNGGU** persetujuan naskah |
| 3. Suara | [AUDIO](docs/AUDIO.md) | ElevenLabs atau impor rekaman | semua ucapan punya rekaman |
| 4. Adegan | [ADEGAN-DARI-NOL](docs/ADEGAN-DARI-NOL.md), [API](docs/API.md), [GAYA](docs/GAYA.md); tokoh baru: [TOKOH](docs/TOKOH.md) | `node tools/adegan_baru.mjs --id <tempat> --episode <id>`, `node tools/uji_benda.mjs --adegan <tempat>` | `uji_benda` bersih |
| 5. Shot | [SUTRADARA](docs/SUTRADARA.md) | tulis `episode.json`, lalu `node tools/direct.mjs --episode <id>` dan `node tools/periksa_pembedahan.mjs --episode <id>` | keduanya lulus |
| 6. Still | [PRODUKSI-CEPAT](docs/PRODUKSI-CEPAT.md), [MUTU](docs/MUTU.md) | `node tools/pratinjau.mjs --episode <id> --semua 1` | **TUNGGU** |
| 7. Animatic | [RENDER](docs/RENDER.md) | `node tools/animatic.mjs --episode <id> --k 0.75 --s 4 --out out/style-03/<id>/animatic` | **TUNGGU** |
| 8. Master | bagian Final di [RENDER](docs/RENDER.md) | `node tools/render.mjs --episode <id> --uji-rakit 1`, izin, `node tools/render.mjs --episode <id> --kirim 1` (GitHub, 20 shard), `--ambil terakhir`, `--rakit 1`, `python tools/qc_master.py --episode <id> --file <mp4>` | **TUNGGU** izin tayang |

Ada yang gagal: [MASALAH](docs/MASALAH.md). Sebelum menjanjikan sesuatu: [BATASAN](docs/BATASAN.md). Mencari berkas: [PACKAGE-MAP](PACKAGE-MAP.md).

## Pasang di folder bersih

| Alat | Versi | Catatan |
|---|---|---|
| Node.js | 24 atau lebih baru | diuji dengan 25.8 |
| Python | 3.11 atau lebih baru | diuji dengan 3.11.9 |
| FFmpeg dan ffprobe | build dengan libx264 dan AAC | diuji dengan 9.0 |
| Browser | Chrome, Chromium, atau Edge | lokasi lain: isi `CHROME_PATH` |
| Memori | 4 GB cukup untuk satu render bergantian | 8 GB lebih nyaman |

Jalankan semua perintah dari folder yang berisi `package.json`.

    npm ci
    python -m venv .venv
    .venv\Scripts\python -m pip install -r requirements.txt
    node tools/doctor.mjs
    node tools/doctor.mjs --gambar 1

Di Linux dan macOS jalurnya `.venv/bin/python`. Folder `.venv` ditemukan sendiri oleh semua alat Node; untuk perintah `python ...` di panduan, pakai Python dari folder itu. Lingkungan Python lain juga boleh: isi `PYTHON` dengan jalurnya.

Perintah terakhir merender satu gambar acuan ke `cache/doctor/`. Gambar itu **hanya membuktikan mesin jalan**. Bukan gambar episode, jangan dikirim sebagai hasil.

## Isi folder

| Folder | Isi | Boleh dipakai di episode? |
|---|---|---|
| `engine/` | perender, rig, gerak, sutradara, suara | ya, dan boleh diperluas |
| `styles/style-03/` | palet, cahaya, warna tokoh | ya |
| `assets/shared/bunyi/` | efek dan nada alat musik | ya |
| `tools/` | perintah produksi dan pemeriksaan | ya |
| `scenes/uji-mesin/`, `scenes/uji-benda/` | acuan mesin | **tidak**, ditolak mesin |
| `scenes/<lain>/` | adegan yang kamu buat | ya, untuk episodenya |
| `contoh/` | potongan karya sebelumnya | **tidak**, hanya dibaca |
| `docs/`, `tests/` | panduan dan uji | - |

## Sudah dibuktikan dan belum

| Kemampuan | Keadaan |
|---|---|
| Gambar, gerak, kontak benda, teks, perakitan MP4 | diuji penulis di Windows 11 pada episode kecil 4 shot |
| Episode utuh sampai tayang | terjadi dua kali menurut catatan produksi; penulis tidak menjalankannya sendiri |
| Pemeriksa cerita, buku seri, papan sketsa, status, kartu misi (1.4.0) | diuji dengan data uji; kartu juga sampai master episode uji; belum dipakai di episode sungguhan |
| Render GitHub Actions, 20 shard | dijalankan penulis dari kirim sampai master, episode uji 4 shot; episode penuh belum |
| Linux dan macOS | belum diuji |
| Mesin suara manusia | ElevenLabs lewat akun pengguna; pembuatan ucapannya baru diuji dengan jawaban tiruan |
| Gerak mulut | perkiraan dari ejaan, bukan penyelarasan fonem |

Mesin mengukur kelengkapan data dan cacat yang terukur. Lucu, haru, dan indah tetap dinilai manusia. Lisensi: [LICENSES.md](LICENSES.md).
