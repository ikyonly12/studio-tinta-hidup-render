# Gerbang mutu

Tiga lapis: data, ukuran, mata. Lulus satu lapis tidak berarti lulus lapis berikutnya.

## Lapis 1: data (otomatis)

| Perintah | Menolak |
|---|---|
| `node tools/direct.mjs --episode <id>` | nama tidak dikenal, gerak terpotong, motivasi kosong, overlay yang salah tempat |
| `node tools/periksa_pembedahan.mjs --episode <id> --tahap final` | kalimat tanpa bukti gambar, adegan acuan atau salinan, persetujuan yang belum ada |

## Lapis 2: ukuran (otomatis)

| Perintah | Mengukur |
|---|---|
| `node tools/pratinjau.mjs --episode <id> --semua 1` | muka tertutup, terlalu gelap, atau keluar layar |
| `node tools/uji_tinta.mjs --episode <id>` | sendi pergelangan, tangan tidak sampai, kaki bergeser. Jalankan sesudah `pratinjau --semua 1` |
| `node tools/uji_sambungan.mjs --episode <id> --gambar 1` | tokoh meloncat, arah layar terbalik, titik mata berpindah jauh |
| `node tools/tata_teks.mjs --episode <id>` | teks menutupi muka, tangan, atau benda |
| `python tools/qc_master.py --episode <id> --file <mp4>` | frame hilang, hitam, atau beku; suara |

## Lapis 3: matriks naskah dan gambar (dengan mata)

Buka lembar still dan isi satu baris untuk **setiap** kalimat dan setiap shot tanpa ucapan. Kirim bersama lembarnya.

| Kalimat | Shot | Aksi yang terlihat | Benda | Reaksi | Terbukti di gambar? |
|---|---|---|---|---|---|
| "Ini cuma sebentar." | s010 | kaki mendorong sandal ke celah | sandal | senyum yakin | ya, gambar ke-2 |

Isi kolom terakhir dari gambar yang benar-benar dibuka, bukan dari kode. Jawaban "tidak" atau "kurang jelas" menahan episode: perbaiki gambarnya, atau minta izin mengubah kalimatnya.

## Lapis 4: periksa seperti penonton

- [ ] Tanpa suara: ceritanya bisa diceritakan ulang oleh orang yang belum membaca naskah
- [ ] Lebar 180 piksel: tokoh dan kejadiannya masih terbaca
- [ ] 1,5 detik pertama memberi alasan untuk terus menonton
- [ ] Kontak tangan, jatuh, dan serah terima diperiksa frame demi frame
- [ ] Di tiap potongan: tokohnya tidak meloncat, benda tetap di tangan yang sama
- [ ] Tidak ada tokoh kaku: yang diam pun bernapas, berkedip, dan menyimak
- [ ] Tempat, kamera, dan ritme berbeda dari episode sebelumnya
- [ ] Arsy tetap anak yang sama; bandingkan dengan `contoh/lembar/`

## Tingkat temuan

- **P0** menahan kiriman: kalimat tanpa bukti, tokoh berubah, tangan tidak menyentuh, benda melompat, suara rusak, aset tanpa hak.
- **P1** diperbaiki sebelum final: gerak kaku, ekspresi kurang, cahaya tanpa sumber, musik mengganggu.
- **P2** boleh menyusul: variasi latar, hiasan kecil.

## Lima status, laporkan terpisah

Draf, teruji teknis, ditinjau mata, diterima pengguna, perlu revisi. Hanya pengguna yang memberi status "diterima". Angka lulus tidak pernah ditulis sebagai "bagus".
