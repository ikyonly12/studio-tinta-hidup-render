# Cerita

Tidak ada rumus di sini. Yang ada: cara menemukan cerita, cara mengujinya sebelum mahal, dan cara supaya episode berikutnya bukan cerita yang sama dengan nama lain. Bila naskah pengguna memakai bentuk lain, ikuti naskah pengguna.

## Yang tetap

Nuansa: lucu, hangat, kadang mengharukan. Satu tokoh utama, satu misi baru tiap episode. Bahasa dan **lama episode ditentukan pengguna**; tanyakan bila belum disebut. Ceritanya harus terbaca tanpa suara.

**Arsy** terlalu percaya diri, menganggap hal kecil sangat serius, dan tidak mau mengaku sedih atau butuh bantuan. Ia membetulkan kuncir sebelum mulai dan menulis misi di sobekan kertas. Kebiasaan ini bahan, bukan kewajiban: kuncir yang lepas di setiap episode menjadi tempelan.

## 1. Temukan ceritanya

Jawab dengan kalimat pendek sebelum menulis dialog:

1. Apa yang **Arsy yakini benar**, dan fakta kecil apa yang luput dari tinggi matanya?
2. Keputusan apa yang ia ambil karena keyakinan itu, dan masalah baru apa yang **lahir dari keputusannya sendiri**?
3. Siapa yang terkena akibatnya? Apa yang orang itu inginkan, dan apa yang sedang ia kerjakan sebelum Arsy datang?
4. Kapan penonton tahu lebih dulu dari Arsy, dan kapan bersamaan? Tahu lebih dulu membuat menunggu; bersamaan membuat terkejut.
5. Apa yang berubah di akhir: keadaan, hubungan, atau cara Arsy melihat sesuatu?

Tulis dalam empat baris: *Arsy yakin … / maka ia … / tetapi … / akhirnya …*. Tutup nama dan tempatnya. Bila empat baris itu cocok juga untuk episode lain, titik baliknya belum khas.

## 2. Dari mana lucunya

Pilih satu sumber utama, lalu biarkan ia tumbuh. Tiap ulangan harus menambah akibat, bukan hanya mengulang kecelakaan.

| Sumber | Yang membuatnya bekerja |
|---|---|
| Aturan konyol yang dijalankan sungguh-sungguh | penonton paham aturannya, lalu menunggu ia menjebak pembuatnya |
| Salah paham yang masuk akal | dari tempat Arsy berdiri, kesimpulannya memang benar |
| Terlalu berhasil | usahanya sukses, dan suksesnya yang menjadi masalah |
| Terlihat santai padahal panik | badan membantah ucapan |
| Benda yang melawan | benda punya kebiasaan tetap yang dipelajari penonton |
| Orang lain yang lebih serius | warga menanggapi permainan Arsy dengan aturan yang lebih ketat |
| Terampil di hal yang salah | Arsy benar-benar hebat, di waktu yang keliru |

Arsy tidak harus selalu gagal atau menangis. Tawa berasal dari perilaku; hapus kata "lucu" dari arahan dan periksa apakah masih ada tindakan yang memicunya.

## 3. Dari mana hangatnya

Dari **tindakan** yang merugikan pelakunya sedikit: memberi, mengalah, menunggu, pura-pura tidak tahu. Uji dengan membuang musik sedih dan air mata; bila rasanya hilang, perilakunya yang belum ada. Jangan mengucapkan pesannya. Anak dan orang dewasa boleh sama-sama masuk akal.

## 4. Bentuk dan waktu

Bentuk mengikuti cerita: satu kejadian panjang tanpa potong, perjalanan, hitung mundur, dua orang di meja, lelucon tanpa dialog. Yang harus ada hanya ini:

- Pembuka memberi alasan untuk menunggu sesuatu, bukan sekadar kejadian ramai.
- Tiap kejadian terjadi **karena** kejadian sebelumnya: "tetapi" atau "maka", bukan "lalu".
- Tebakan penonton berubah sedikitnya dua kali.
- Kejadian terbesar diberi ruang. Bila penonton sudah mengerti, rapatkan; bila bingung, beri jeda atau kurangi yang bergerak.
- Lama kartu misi dihitung terpisah dari lama cerita.

**Momen terpenting ditulis dua cara** yang sungguh berbeda, misalnya Arsy mengalah atau berhasil terlalu baik. Pilih satu, tulis alasannya. Bacakan dialognya tanpa nama; tiap tokoh harus tetap dikenali.

## 5. Uji sebelum mahal

`node tools/sketsa.mjs --episode <id>` membuat urutan bergerak dari `pembedahan.json`, sebelum satu set pun dibangun. Tonton tanpa suara, lalu tanya orang yang belum tahu ceritanya: apa yang ia mau, kenapa gagal, apa yang berubah? Catat jawabannya **sebelum** menjelaskan maksudmu. Bila kamu menilainya sendiri, sebut itu penilaian sendiri.

## Lapis suara

| Lapis | Tugas | Aturan |
|---|---|---|
| Narator | yang tidak kelihatan: waktu, ironi, rahasia | boleh dibantah gambar; tidak menyebut yang sudah tampak; boleh tidak ada |
| Arsy | keinginan dan reaksi | kalimat pendek; makin sedih makin sedikit kata |
| Warga dan lingkungan | dunia yang hidup tanpa Arsy | punya urusan sendiri; boleh menolak tanpa menjadi jahat |
| Arsy ke penonton | teman rahasia | pendek, sambil melirik kamera; warga tidak sadar; paling banyak 3 kali di badan cerita |

## Tiga kartu misi

Di akhir, Arsy bertanya ke penonton dan memperlihatkan tiga misi: CAN WAIT, SOON, NOW!!!. Cara menulisnya di bagian Kartu misi [SUTRADARA.md](SUTRADARA.md).

- Cap ditulis Arsy dan boleh salah; ikonnya petunjuk yang sebenarnya. Tiap pilihan ada harganya.
- Penonton diajak berkomentar, tetapi **episode berikutnya sudah ditentukan**. Jangan pernah mengaku komentar yang menentukan.
- Dua kartu yang tidak dipilih **wajib** berakibat di episode berikutnya: satu lucu, satu menyentuh, total paling lama 8 detik, dimengerti tanpa menonton episode sebelumnya.
- Saat akibat pertama terjadi: kejadiannya dulu, Arsy membeku dan melirik kamera, kartu lama jatuh dengan cap NOT PICKED (`mode: "repay"`), lalu satu kalimat yang mengajak penonton memeriksa kartu yang tidak ia pilih. Akibat kedua cukup kartu dan lirikan.

## Buku seri

`node tools/seri.mjs` mencetak episode yang sudah ada dan akibat yang belum dibayar. Baca sebelum mengusulkan ide. Sesudah ide dipilih, `node tools/seri.mjs --tambah <id>` lalu isi lembarnya di `seri.json`.

| Unsur | Contoh isi |
|---|---|
| `masalah` | terkunci, salah orang, salah waktu, terlalu berhasil, janji yang bertabrakan |
| `lawan` | orang, benda, cuaca, waktu, kebohongan sendiri |
| `ruang` | satu ruang sempit, perjalanan, tempat ramai, tempat kosong, ruang yang berubah |
| `lucu` | aturan konyol, salah paham, diam terlalu lama, benda yang melawan |
| `akhir` | diterima, dibalik, dikorbankan, ketahuan, digantikan yang lebih baik |
| `ritme` | satu kejadian panjang, banyak potongan pendek, pelan lalu meledak |

Paling banyak **satu** unsur sama dengan episode sebelumnya. Mesin menolak misi yang bukan janji kartu terpilih, akibat yang belum dibayar, dan rasa yang sama tiga kali berturut-turut.

**Uji tanpa nama:** baca sinopsis dua episode tanpa nama, tempat, dan benda. Masih terasa cerita yang sama? Ganti penyebab titik baliknya, bukan hiasannya.

## Meminjam genre

Horor, tegang, misteri, romantis, muslihat, aksi, panik, perang, fiksi ilmiah, dongeng, pertandingan, dan balas dendam boleh dipinjam **cara menahan informasinya**, bukan darah dan kekerasannya. Contoh: tidur siang yang dijaga seperti misi penyusupan. Satu genre pinjaman per episode.

## Tidak cocok

Kekerasan atau horor sungguhan, penjelasan panjang tanpa kejadian, adu mulut panjang, kerumunan besar yang semuanya berakting, pesan moral yang diucapkan.
