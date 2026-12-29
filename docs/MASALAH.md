# Masalah dan pertanyaan umum

## Mesin

| Gejala | Tindakan |
|---|---|
| Browser tidak ditemukan | pasang Chrome, atau isi `CHROME_PATH` dengan jalur program |
| WebGL gagal di server tanpa GPU | `node tools/doctor.mjs --gambar 1 --gl swangle`; lebih lambat |
| Render mati di tengah atau memori habis | tutup program lain, kecilkan `--k`, jalankan satu render saja, lalu ulangi perintah yang sama |
| `python` tidak dikenali | pasang ke `.venv` di folder ini (lihat README), atau isi `PYTHON` dengan jalur Python yang sudah dipasangi `requirements.txt` |
| `pratinjau` berhenti di tengah | jalankan perintah yang sama; yang sudah jadi dipakai lagi. Masih gagal: tambah `--isi 1` |
| Lokal lulus, GitHub menolak | `node tools/cek_ci.mjs --episode <id>` menunjukkan sebabnya |
| Tidak tahu waktunya habis di mana | `node tools/waktu.mjs --episode <id>` |
| Angka paket berbeda | hapus `node_modules`, lalu `npm ci` |

| "ANTREAN RUSAK" | pastikan tidak ada render berjalan, lalu hapus berkas yang disebut. `node tools/doctor.mjs` menunjukkan siapa yang memakai antrean |
| Menunggu antrean lama | itu proses lain yang masih hidup. Kerjakan yang tidak memakai Chrome; jangan menghapus kuncinya |
| Gambar berhenti dengan nama tahap | bacalah tahap dan galat yang tercetak; yang sudah jadi tetap tersimpan |
| "timeline basi" | `node tools/direct.mjs --episode <id>`, lalu gambar lagi shot yang berubah saja |
| "Isi yang sama sudah dikirim" | jangan kirim lagi; ambil hasilnya dengan nomor run yang disebut |

## Bila berputar-putar

`node tools/status.mjs --episode <id>` memberi tahu bila perintah yang sama gagal tiga kali.

1. **Galat pertama:** baca seluruh pesannya, betulkan satu sebab, jalankan lagi.
2. **Galat yang sama kedua kali:** ganti cara. Kecilkan masalahnya sampai satu shot, satu benda, atau satu frame.
3. **Masih sama:** berhenti. Simpan contoh kegagalan terkecil di `episodes/<id>/CATATAN.md`: perintah persis, galat persis, berkas terkecil yang masih gagal, yang sudah dicoba, dan versi paket. Kirim ke pengguna untuk diteruskan ke pembuat mesin.

Jangan menambal `engine/render`, `engine/director`, atau antrean untuk meloloskan satu episode, dan jangan melonggarkan pemeriksaan. Batas ini menghentikan pengulangan; ia **tidak** membuat hasil yang cacat boleh lolos.

## Adegan

| Gejala | Tindakan |
|---|---|
| "daftar adegan basi" | `node tools/daftar_adegan.mjs --id <tempat>` |
| "benda ... di luar layar" atau "tertutup" | geser kamera atau benda depan; bila bukti memang benda lain, perbaiki `pembedahan.json` |
| "tertutup tangan ..." | putar benda supaya sisi panjangnya ke kamera, ganti `cara`, atau cari sudut lain dengan `tools/cari_kamera.mjs` |
| "suara belum dikunci" | impor rekaman lalu `direct`; selagi menunggu pakai `pratinjau --contoh 1` |
| "terjadi ... sebelum shot ini mulai" | pindahkan bukti ke shot yang memperlihatkannya, atau mulai shot itu lebih awal |
| "menembus kepala/badan/lengan" | jangan menggerakkan benda sendiri; pakai `S.gestur.bawa`. Sudah? jauhkan titik `ke` |
| "melayang" | benda tidak dipegang dan tidak menyentuh permukaan. Cocokkan `letak` dengan tinggi mejanya, atau beri pemegang |
| "meloncat ... saat berpindah" | tangan tidak sampai pada `t`; dekatkan tokohnya atau turunkan bendanya |
| "tergelincir" | benda dan tangan digerakkan terpisah; pakai `S.gestur.bawa` |
| "menembus jari" | cara pegangnya tidak cocok dengan bentuknya; lihat tabel `cara` |
| "lengan ... menembus set" | tokoh terlalu dekat dengan meja, atau emosinya menjulurkan lengan; mundurkan sedikit atau ganti emosi awal |
| Sepatu tertinggal atau ditembus kaki | `S.sepatu` lalu `S.pakai`; jangan membuat sepatu di atas sepatu bawaan |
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

**Naskah pengguna tidak cocok dengan panduan cerita. Ikut mana?** Naskah pengguna. Sampaikan catatanmu, lalu kerjakan keputusannya.

**Gerak yang dibutuhkan tidak ada di daftar.** Buat. Daftar itu katalog awal; caranya di bagian 12 [ADEGAN-DARI-NOL.md](ADEGAN-DARI-NOL.md).

**Pemeriksaan kemiripan menolak adegan yang memang baru.** Lihat baris yang sama. Biasanya set, langkah, atau kamera tersalin. Susun ulang dari denah. Bila tetap yakin baru, tunjukkan perbandingannya kepada pengguna; jangan menaikkan batasnya sendiri.

**Boleh memakai generator gambar untuk latar?** Tidak. Seluruh gambar dihitung dari kode.

**Pengguna berkata "lanjut".** Berarti lanjutkan tahap yang sedang berjalan. Bukan persetujuan untuk cerita, naskah, gambar, dan animatic sekaligus.

**Pengguna meminta satu tahap dilewati.** Boleh; catat kata-katanya sebagai kutipan di tahap itu.
