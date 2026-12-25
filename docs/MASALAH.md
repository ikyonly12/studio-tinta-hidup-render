# Masalah dan pertanyaan umum

## Mesin

| Gejala | Tindakan |
|---|---|
| Browser tidak ditemukan | pasang Chrome, atau isi `CHROME_PATH` dengan jalur program |
| WebGL gagal di server tanpa GPU | `node tools/doctor.mjs --gambar 1 --gl swangle`; lebih lambat |
| Render mati di tengah atau memori habis | tutup program lain, kecilkan `--k`, jalankan satu render saja, lalu ulangi perintah yang sama |
| `python` tidak dikenali | pakai lingkungan Python yang sudah dipasangi `requirements.txt` |
| Angka paket berbeda | hapus `node_modules`, lalu `npm ci` |

## Adegan

| Gejala | Tindakan |
|---|---|
| "daftar adegan basi" | `node tools/daftar_adegan.mjs --id <tempat>` |
| Tangan berhenti sebelum benda | lihat angka `tangan`; dekatkan tokoh atau turunkan benda |
| Tangan memanjang aneh | `O.arah()` dipakai untuk menggeser; ganti dengan `S.geser` |
| Pergelangan terpuntir | ubah `dari` dan `arah`; jari dan telapak harus wajar untuk lengan itu |
| Langit terlihat di atas dinding kamar | tinggikan dinding sampai lewat tepi gambar, atau pasang langit-langit |
| Kaki tergelincir | panjang langkah terlalu jauh untuk `dt`; pendekkan, atau rapatkan dua titik terakhir |
| Tokoh melayang | tinggi `y` titik langkah tidak sama dengan permukaan lantai |
| Muka gelap | geser sumber cahaya ke sisi kamera, atau tambah lampu yang memang ada di dunia |
| Ruang terasa seperti dinding tempelan | tambah bidang kedua, benda depan, dan sesuatu yang jauh; pindahkan kamera ke serong |
| Gambar berubah tiap render | ada `Math.random`, waktu komputer, atau nilai yang menumpuk per frame |

## Pertanyaan

**Boleh memakai lagi tempat dari episode lama?** Hanya bila ceritanya memang kembali ke sana dan pengguna mengizinkan. Catat di `pakaiUlang`.

**Naskah pengguna tidak cocok dengan rumus cerita Arsy. Ikut mana?** Naskah pengguna. Sampaikan catatanmu, lalu kerjakan keputusannya.

**Gerak yang dibutuhkan tidak ada di daftar.** Buat. Daftar itu katalog awal; caranya di bagian 12 [ADEGAN-DARI-NOL.md](ADEGAN-DARI-NOL.md).

**Pemeriksaan kemiripan menolak adegan yang memang baru.** Lihat baris yang sama. Biasanya set, langkah, atau kamera tersalin. Susun ulang dari denah. Bila tetap yakin baru, tunjukkan perbandingannya kepada pengguna; jangan menaikkan batasnya sendiri.

**Boleh memakai generator gambar untuk latar?** Tidak. Seluruh gambar dihitung dari kode.

**Pengguna berkata "lanjut".** Berarti lanjutkan tahap yang sedang berjalan. Bukan persetujuan untuk cerita, naskah, gambar, dan animatic sekaligus.

**Pengguna meminta satu tahap dilewati.** Boleh; catat kata-katanya sebagai kutipan di tahap itu.
