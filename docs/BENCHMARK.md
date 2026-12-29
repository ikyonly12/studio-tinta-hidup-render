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

**Yang tidak dijalankan:** render final keempat shot dengan gambar sungguhan, dan GitHub Actions.

## Tambahan versi 1.1.0 · 2026-12-26

Mesin dan episode uji yang sama. Hanya alat yang berubah yang diukur ulang.

| Langkah | Hasil | Waktu |
|---|---|---|
| `pratinjau --contoh 1` | 2 shot, satu per set | 24 detik |
| `pratinjau --semua 1`, dimatikan di tengah lalu diulang | hanya sisanya yang digambar, 4 dari 4 lolos | 20 detik untuk sisanya |
| `pratinjau --semua 1`, tidak ada yang berubah | gambar lama dipakai | 4 detik |
| `cek_ci` | gerbang lulus tanpa rekaman; menolak bila gambar atau episode berubah | 3 detik |
| `render --uji-rakit 1`, 188 frame | perakitan penuh dengan gambar tiruan | 67 detik |
| Benda bukti sengaja ditutup papan | kedua shot ditahan | 24 detik |

## Tambahan versi 1.2.0 · 2026-12-26

**Sampel hemat dibanding mutu penuh.** 14 frame 720x1280, 12 sampel, adegan uji penulis: siang, malam, lari, terpeleset, langit.

| Batas | Selesai di separuh sampel | Beda petak 16x16 terbesar |
|---|---|---|
| longgar (0,027 dan 0,36), **ditolak** | 8 dari 14 frame | 8,1 dari 255, di tangan yang bergerak malam hari; terlihat bila diperbesar |
| dipakai (0,018 dan 0,3) | 3 dari 14 frame | 2,1 dari 255, tidak terlihat saat diperbesar |

Frame lain digambar sampai 12 sampel penuh. Penghematannya jadi kecil, sekitar 11% sampel pada bahan uji ini; adegan yang tenang bisa lebih, adegan kejar hampir tidak ada.

**Render terbagi, terukur 2026-12-28:** 226 frame, 4 sampel, 20 shard: 5 menit dari kirim sampai selesai, 58 menit kuota (perkiraan alat 7 dan 82). Shard tercepat 79 detik, terlama 194. Mengunduh hasilnya 3 menit dan merakit 5 menit di komputer 4 GB yang sedang dipakai kerja lain. Ini 4 sampel; mutu akhir biasanya 12, jadi waktunya lebih lama.

**Render terbagi, perkiraan `tools/biaya.mjs`** untuk 1.811 frame 12 sampel: 40 shard sekitar 51 menit, 80 shard sekitar 26 menit. Mutunya sama karena yang dibagi hanya frame. Belum pernah dijalankan dengan 80, dan jumlah mesin yang boleh jalan bersamaan dibatasi akun GitHub.

| Langkah | Hasil | Waktu |
|---|---|---|
| `cari_kamera`, 192 sudut | lima sudut | 2 sampai 4 detik |
| `animatic --gambar-saja 1 --set`, 66 gambar kecil | simpanan terisi | 35 detik |

Uji episode kecil dari ZIP yang diekstrak: `pratinjau --set` menahan satu shot yang mukanya tidak terlihat; sudut pengganti dari `cari_kamera` ternyata menutup roti dengan kepala, dan itu mengungkap kesalahan hitung yang sudah dibetulkan dan diberi tes. Sesudahnya 4 dari 4 shot lolos dan dibuka dengan mata.

Yang dicoba lalu dibuang karena tidak lebih cepat: menghitung kedalaman seluruh adegan lebih dulu.

Angka dari **audit dua produksi pertama**, bukan pengukuran penulis paket: 3 jam 13 menit dan 6 jam 44 menit dari persetujuan sampai master; satu episode 25 shot (1.811 frame) dirender lewat GitHub Actions kira-kira 43 menit; gambar cepat 10 shot sekali jalan terputus di 943 detik, sedangkan per dua shot selesai semua dalam 525 detik.

## Biaya tampilan 1.6.0

Adegan yang sama, kamera yang sama, laptop penulis (RAM 3,9 GB):

| Ukuran | 1.5.0 | 1.6.0 |
|---|---|---|
| Klip 240 gambar, 360x640, 4 sampel, dengan kartu grafis (1.6.0 memakai set yang lebih padat) | 256 detik | 270 detik |
| Waktu CPU per gambar, 288x512, 8 sampel, tanpa kartu grafis | 130 detik | 165 detik (+27%) |

Baris kedua diukur satu kali dan mewakili GitHub Actions, yang tidak punya kartu grafis; render di Actions dengan tampilan baru belum dijalankan. Menyiapkan kit sekali per adegan: rumah sekitar 0,2 detik, `kejauhan` sekitar 0,7 detik.

## Temuan uji pertama

Yang ditemukan selama uji ini dan sudah diperbaiki di paket: dua berkas data yang tertinggal, alat gambar yang bisa menunggu selamanya bila Chrome macet saat ditutup, dan dua bagian panduan yang kurang jelas.

Uji ini **tidak** membuktikan bahwa ceritanya bagus, bahwa suara manusia terdengar baik, atau bahwa render satu episode penuh berjalan sampai selesai di mesin lain.
