# Tinta Hidup · mesin produksi animasi

Versi: lihat [VERSION](VERSION). Gaya: `style-03` "Tinta Hidup". Tokoh utama seri: **Arsy**.

> ## ZIP INI ADALAH PANDUAN, MESIN, DAN REFERENSI GAYA — BUKAN TEMPLATE SCENE.
> Folder `contoh/`, `scenes/uji-mesin/`, dan `scenes/uji-benda/` hanya acuan. Set, properti, blocking, akting, kamera, dan cahaya tiap episode **dibangun baru dari pembedahan naskah episode itu**. Mesin menahan render bila aturan ini dilanggar.

## Untuk apa

Membuat episode animasi tegak (720x1280, 24 fps) yang seluruh gambarnya dihitung dari kode: Three.js untuk dunia dan tokoh, Remotion untuk render, Python untuk suara dan teks, FFmpeg untuk merakit. Tidak memakai Blender, generator gambar, atau generator video.

Dikenali dari garis terung tebal-tipis, bayangan berwarna berarsiran kuas, kepala berbentuk khas, dan tokoh bervolume yang sah dilihat dari segala arah. Rinciannya di [docs/GAYA.md](docs/GAYA.md).

## Baca dengan urutan ini

1. `README.md` (berkas ini)
2. [SKILL.md](SKILL.md): urutan kerja dan larangan
3. [docs/BEDAH-NASKAH.md](docs/BEDAH-NASKAH.md): dari kalimat menjadi gambar
4. [docs/CERITA.md](docs/CERITA.md) dan [docs/GAYA.md](docs/GAYA.md)
5. [docs/ADEGAN-DARI-NOL.md](docs/ADEGAN-DARI-NOL.md) bersama [docs/API.md](docs/API.md)
6. [docs/TOKOH.md](docs/TOKOH.md), [docs/SUTRADARA.md](docs/SUTRADARA.md), [docs/AUDIO.md](docs/AUDIO.md)
7. [docs/PRODUKSI-CEPAT.md](docs/PRODUKSI-CEPAT.md): urutan hemat waktu dan aturan berhenti
8. [docs/RENDER.md](docs/RENDER.md), [docs/MUTU.md](docs/MUTU.md), [docs/MASALAH.md](docs/MASALAH.md)
9. [PACKAGE-MAP.md](PACKAGE-MAP.md) bila mencari berkas tertentu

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

## Dari naskah ke video

    node tools/bedah_naskah.mjs --episode <id> --naskah naskah.txt
    node tools/adegan_baru.mjs --id <tempat> --episode <id>
    node tools/daftar_adegan.mjs --id <tempat>
    node tools/direct.mjs --episode <id>
    node tools/periksa_pembedahan.mjs --episode <id>
    node tools/pratinjau.mjs --episode <id> --contoh 1
    node tools/pratinjau.mjs --episode <id> --semua 1
    node tools/animatic.mjs --episode <id> --k 0.75 --s 4 --out out/style-03/<id>/animatic
    node tools/render.mjs --episode <id>
    node tools/render.mjs --episode <id> --uji-rakit 1
    node tools/render.mjs --episode <id> --lokal 1

`pratinjau` membuat lembar gambar diam episode baru. `render` tanpa opsi hanya menampilkan rencana. Di antara langkah-langkah itu ada titik berhenti untuk persetujuan pengguna; lihat [SKILL.md](SKILL.md).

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

## Batas yang diketahui

- Tidak ada mesin suara manusia di paket ini. Suara diimpor dari berkas; tanpa itu dipakai dengungan pengganti.
- Gerak mulut adalah perkiraan dari ejaan atau kamus bunyi, bukan penyelarasan fonem.
- Baru diuji di Windows 11. Linux dan macOS belum diuji untuk gaya ini.
- GitHub Actions disertakan tetapi belum pernah dijalankan untuk gaya ini.
- Mesin memeriksa kecocokan data dan cacat yang terukur. Lucu, haru, dan indah tetap dinilai manusia.

Daftar lengkap: [docs/BATASAN.md](docs/BATASAN.md). Lisensi: [LICENSES.md](LICENSES.md).
