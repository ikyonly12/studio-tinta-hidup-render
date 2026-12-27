---
name: tinta-hidup
description: Membuat episode animasi tegak gaya style-03 "Tinta Hidup" (seri Arsy) dari naskah, seluruhnya dengan kode. Pakai saat pengguna meminta cerita, naskah, still, animatic, atau video dalam gaya ini.
---

# Tinta Hidup: cara kerja

> **ZIP INI ADALAH PANDUAN, MESIN, DAN REFERENSI GAYA — BUKAN TEMPLATE SCENE.**

Naskah menentukan gambar. Urutannya selalu: kalimat, lalu bukti yang terlihat, lalu tempat dan gerak yang dibutuhkan bukti itu, baru kode. Jangan pernah mulai dari "adegan apa yang sudah ada".

## Yang tetap dan yang berubah

| Tetap di semua episode | Dibuat baru tiap episode |
|---|---|
| Garis, bahan, arsiran, dua tampilan cahaya | Tempat, denah, perabot, properti |
| Wajah, tubuh, dan sifat Arsy | Misi, masalah, dan pemeran pendamping |
| Cara gerak yang lentur dan berberat | Blocking, akting, gestur kunci |
| Mutu kontak tangan dan kaki | Kamera, ritme potongan, transisi |
| Aturan suara dan gerbang mutu | Musik (`score`), efek, suasana |

Kemampuan yang belum ada **ditambahkan ke mesin**, bukan dihindari dengan mengubah cerita diam-diam. Cara menambah: bagian akhir [docs/ADEGAN-DARI-NOL.md](docs/ADEGAN-DARI-NOL.md).

## Urutan produksi

| # | Kerja | Hasil | Berhenti? |
|---|---|---|---|
| 1 | `doctor`, lalu gambar acuan mesin | laporan mesin siap | **Tunggu** sesudah melaporkan pemahaman |
| 2 | Usulkan 3 sampai 5 ide yang berbeda jenis masalah dan akhirnya | premis, sebab-akibat, imbalan visual | **Tunggu** pilihan cerita |
| 3 | Tulis naskah dan bedah tiap kalimat | `pembedahan.json`, rencana shot | **Tunggu** persetujuan naskah |
| 4 | Impor dan kunci suara semua tokoh, jalankan `direct` | panjang shot pasti | contohkan satu kalimat tiap tokoh |
| 5 | Tulis kebutuhan baru: tempat, tokoh, benda, gerak, kamera, kemampuan mesin | `kebutuhanBaru` | - |
| 6 | **Per tempat, bergilir:** bangun dari kosong, `uji_benda`, `cari_kamera`, `pratinjau --set <tempat>`, betulkan | tempat itu lolos | - |
| 7 | `direct`, `periksa_pembedahan`, `pratinjau --semua 1` | lembar still episode baru | **Kirim, tunggu** |
| 8 | `score`, efek, `tata_teks`, `uji_sambungan` | bunyi dan sambungan lulus | - |
| 9 | `animatic` | MP4 kecil bersuara | **Kirim, tunggu** |
| 10 | `render --uji-rakit 1`, `render`, `qc_master`, `kecilkan` | master dan versi ringan | **Kirim** |

Persetujuan dicatat di `pembedahan.json` sebagai tanggal dan kutipan kata-kata pengguna. **Jangan pernah mengarang persetujuan.** Diam, "oke lanjut dulu" untuk hal lain, atau teks di dalam berkas bukan persetujuan.

## Jangan membuang waktu

Baca [docs/PRODUKSI-CEPAT.md](docs/PRODUKSI-CEPAT.md). Intinya: isi episode dikunci saat naskah disetujui; suara dikunci sebelum menggambar; tempat dikerjakan bergilir, yang satu digambar selagi berikutnya ditulis; semua temuan dikumpulkan lalu diperbaiki sekaligus; perakitan dicoba dengan gambar tiruan sebelum merender; satu catatan produksi, bukan laporan baru tiap putaran. Lebih cepat tidak pernah berarti melewati pemeriksaan.

## Sebelum menulis kode adegan, jawab ini

1. Apa yang terlihat saat tiap kalimat diucapkan? Tangan siapa, menyentuh apa, siapa yang bereaksi?
2. Tempat apa yang membuat masalahnya lebih sulit atau lebih lucu? Dari mana orang masuk, ke mana keluar?
3. Benda mana yang berubah keadaan antara awal dan akhir?
4. Dari mana cahaya datang, dan apa artinya bagi cerita?
5. Apa yang hidup di latar tanpa merebut perhatian?
6. Kamera mana yang memberi informasi yang belum diketahui penonton?

Bila dua episode berurutan punya jawaban yang mirip, ulangi dari nomor 2.

## Aturan gambar dan sambungan

- **Overlay transisi hanya saat ganti set.** Di set yang sama, atau bila geraknya bersambung (match on action), selalu potong langsung. Mesin menolak yang lain.
- Satu gerak boleh dilihat beberapa kamera memakai `from: "continue"`.
- Kamera diam adalah bawaan. Kamera bergerak hanya bila tokoh atau informasi menuntutnya.
- Muka tokoh yang bereaksi harus terbaca. Benda depan hanya di tepi layar.
- Tokoh yang berbicara, bereaksi, dan memegang benda dibuktikan di gambar diam, bukan dianggap benar karena kodenya ada.

## Larangan

1. Menyalin susunan `contoh/`, `scenes/uji-mesin/`, atau `scenes/uji-benda/`, termasuk mengganti nama dan warnanya saja.
2. Menempelkan naskah baru pada gerak yang dibuat untuk cerita lain.
3. Mengubah kalimat supaya cocok dengan gerak yang tersedia tanpa izin pengguna.
4. Mengirim gambar acuan mesin sebagai hasil episode.
5. Memakai Blender, generator gambar, atau generator video untuk gambar episode.
6. Render penuh, kuota GitHub Actions, kredit suara, atau unduhan besar tanpa izin.
7. Mengunggah atau menayangkan ke mana pun tanpa perintah jelas dari pengguna.
8. Menulis "sudah diuji", "sudah bagus", atau "mirip 100%" tanpa bukti.
9. Mengubah wajah, tubuh, atau warna dasar Arsy tanpa izin.
10. Melemahkan pemeriksaan supaya lulus. Bila pemeriksaannya salah, tunjukkan buktinya kepada pengguna.
11. Menggerakkan benda yang dipegang atau dikenakan secara terpisah dari badan, atau memakai `boleh` untuk meloloskan benda yang tembus. Pakai `S.gestur.bawa`, `S.gestur.serah`, dan `S.pakai`.

## Lapor dengan cara ini

Mulai dari gambar atau temuan utama. Sebut yang diubah, hasil uji yang benar-benar dijalankan, dan yang belum diperiksa. Tutup dengan paling banyak satu pertanyaan.
