# Lisensi dan hak pakai

## Kode dan gaya milik proyek

Kode di `engine/`, `tools/`, `scenes/`, `tests/`, gaya di `styles/`, tokoh Arsy dan pemeran lain, serta gambar di `contoh/` dibuat untuk proyek ini. **Belum ada lisensi publik yang dipilih pemiliknya**, jadi jangan membagikannya ulang tanpa izin pemilik proyek.

## Bunyi yang disertakan

| Isi | Asal | Izin |
|---|---|---|
| `assets/shared/bunyi/` | dirender dengan earshot (`github.com/Leonxlnx/earshot`) dari rekaman bersumber terbuka | kode earshot: MIT; rekaman asal tercatat CC0 atau domain publik |
| bunyi di `engine/audio/katalog.json` | dihitung dari rumus di `engine/audio/sintesis.py` | milik proyek |

Rinciannya di [assets/licenses.csv](assets/licenses.csv).

## Dipasang terpisah, tidak ikut di ZIP

| Paket | Lisensi | Catatan |
|---|---|---|
| Remotion | Remotion License | **Gratis untuk perorangan, nirlaba, dan perusahaan sampai 3 karyawan.** Di atas itu perlu lisensi berbayar. Periksa `remotion.dev/license` sebelum dipakai komersial |
| Three.js, React, esbuild | MIT | |
| GSAP | lisensi standar GSAP | periksa `gsap.com/standard-license` |
| NumPy, SciPy, SoundFile | BSD | |
| OpenCV | Apache 2.0 | |
| Pillow | MIT-CMU | |
| FFmpeg | LGPL atau GPL, tergantung build | build dengan libx264 memakai GPL |

Lisensi di tabel ini adalah ringkasan, bukan nasihat hukum. Tidak ada aset yang ditandai khusus nonkomersial di dalam paket.

## Tidak disertakan

Video referensi, tangkapan layar kreator lain, bobot model pendengar, dan rekaman suara dari layanan berbayar tidak ada di paket ini.

## Bila menambah aset

Catat di `assets/licenses.csv`: berkas, sumber, pemegang hak, izin, atribusi. Yang izinnya tidak jelas jangan dipakai.
