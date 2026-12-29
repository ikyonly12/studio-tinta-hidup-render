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
| `node tools/uji_benda.mjs --episode <id>` | benda atau badan yang saling tembus; benda melayang, tergelincir, atau meloncat. Tiap frame; dijalankan sendiri oleh `pratinjau` |
| `node tools/pratinjau.mjs --episode <id> --semua 1` | muka tertutup, terlalu gelap, atau keluar layar; benda bukti yang tidak terlihat atau tertutup tangan dan badan; bukti yang terjadi di luar shotnya |
| `node tools/render.mjs --episode <id> --uji-rakit 1` | perakitan yang gagal: transisi, teks, suara, atau MP4 |
| `node tools/cek_ci.mjs --episode <id>` | episode yang akan ditolak gerbang GitHub |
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
- [ ] Gambar luas: landmark, tokoh, dan yang jauh terpisah nadanya, juga saat dibuat hitam putih
- [ ] Tidak ada bidang kosong lebih dari sepertiga gambar kecuali langit atau dinding yang disengaja
- [ ] Tiap benda besar bertumpu: kaki, umpak, atau tanah yang terlihat
- [ ] 1,5 detik pertama memberi alasan untuk terus menonton
- [ ] Tidak ada `boleh` tanpa alasan cerita yang sungguhan; rambut, kerah, dan kain di dekat benda dilihat sendiri karena mesin tidak mengukurnya
- [ ] Kontak tangan, jatuh, dan serah terima diperiksa frame demi frame
- [ ] Di tiap potongan: tokohnya tidak meloncat, benda tetap di tangan yang sama
- [ ] Tidak ada tokoh kaku: yang diam pun bernapas, berkedip, dan menyimak
- [ ] Tempat, kamera, dan ritme berbeda dari episode sebelumnya
- [ ] Arsy tetap anak yang sama; bandingkan dengan `contoh/lembar/`

## Tingkat temuan

- **P0** menahan kiriman: kalimat tanpa bukti, tokoh berubah, benda atau badan yang tembus, benda melayang atau tertinggal, tangan tidak menyentuh, benda melompat, suara rusak, aset tanpa hak.
- **P1** diperbaiki sebelum final: gerak kaku, ekspresi kurang, cahaya tanpa sumber, musik mengganggu.
- **P2** boleh menyusul: variasi latar, hiasan kecil.

Perbaiki P0 dan P1 sekaligus dalam satu putaran, lalu gambar ulang hanya shot yang berubah. Pemeriksaan penuh dua kali: sesudah perbaikan terkumpul dan pada master.

## Lima status, laporkan terpisah

Draf, teruji teknis, ditinjau mata, diterima pengguna, perlu revisi. Hanya pengguna yang memberi status "diterima". Angka lulus tidak pernah ditulis sebagai "bagus".
