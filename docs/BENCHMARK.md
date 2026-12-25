# Waktu terukur

Diukur 2026-12-25 dari ZIP yang diekstrak ke folder kosong. Mesin: Celeron N4120 (4 inti, tanpa kartu grafis terpisah), RAM 4 GB dengan sisa bebas sekitar 0,3 GB, Windows 11, Node 25.8, Python 3.11.9, FFmpeg 9.0. Mesin lain akan berbeda; catat angkamu sendiri sebelum menjanjikan waktu.

Bahan uji: adegan yang seluruhnya baru, dibuat dengan mengikuti panduan ini (kedai roti malam dan halaman pagi, dua pemeran baru, serah terima roti, 4 shot, 188 frame). Adegannya tidak ikut di paket supaya tidak menjadi template.

| Langkah | Hasil | Waktu |
|---|---|---|
| `npm ci` | terpasang | 7 menit |
| `doctor --gambar 1` | satu gambar acuan | 37 detik |
| `pratinjau --semua 1` | 16 gambar, 4 dari 4 shot lolos | 110 detik |
| `uji_sambungan` | 3 dari 3 lulus | 12 detik |
| `animatic --k 0.35 --s 2`, 188 frame | MP4 252x448 bersuara | 235 detik: gambar 108, transisi 10, suara 38, encoding 78 |
| `qc_master` | 9 dari 9 pemeriksaan lulus, -16,1 LUFS, -1,4 dBTP | beberapa detik |
| `kecilkan` | 3,85 MB | beberapa detik |
| Animatic 540x960, 4 sampel (uji lama, 644 frame) | | rata-rata 0,99 detik per frame |
| Bundel Remotion, sekali per versi kode | | 256 detik |
| `still` 720x1280, 4 sampel | satu gambar | 35 detik sesudah bundel |
| `render --shot s020 --lokal 1`, 26 frame 720x1280, 4 sampel | satu shot | 93 detik |

**Yang tidak dijalankan:** render final keempat shot sampai dirakit dengan suara, dan GitHub Actions.

Yang ditemukan selama uji ini dan sudah diperbaiki di paket: dua berkas data yang tertinggal, alat gambar yang bisa menunggu selamanya bila Chrome macet saat ditutup, dan dua bagian panduan yang kurang jelas.

Uji ini **tidak** membuktikan bahwa ceritanya bagus, bahwa suara manusia terdengar baik, atau bahwa render satu episode penuh berjalan sampai selesai di mesin lain.
