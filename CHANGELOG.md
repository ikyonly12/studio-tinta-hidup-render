# Perubahan

## 1.6.0 · 2026-12-29

Pembenahan gambar. Berlaku otomatis untuk semua adegan baru; tokoh dan geraknya tidak berubah.

- **Bahan**: jalan batu, genting, rumput, tanah, dan plester yang aus. Pohon dan semak bercabang, berdaun, dan mengikuti angin.
- **Celah dan titik tumpu** digelapkan dengan sapuan; tepi luar menipis. Bayangan matahari sampai ke kejauhan.
- **Udara** menebal sesudah area aksi, jadi tokoh tidak ikut pudar pada gambar luas dan dari atas. Lantai dan meja tidak lagi memutih dari kamera rendah.
- **Kit lingkungan** (`rumah`, `kejauhan`, `pelana`, `jendela`, `pintu`, dan benda pakai) dengan `benih` dan `rinci`.
- **`waktu`**: pagi, siang, sore, senja, mendung. **`S.hidupkan`** untuk latar yang hidup.
- **Diperbaiki:** kesalahan di `adegan.js` dulu membuat alat gambar diam sampai batas waktu; sekarang langsung disebut.
- **Biaya**: tanpa kartu grafis sekitar 27% lebih lama per gambar; dengan kartu grafis hampir sama. Lihat docs/BENCHMARK.md.
- Adegan dari versi lama akan tampak berbeda. Jangan mencampur shot 1.5.0 dan 1.6.0 dalam satu episode.

## 1.5.0 · 2026-12-29

- **ElevenLabs** menjadi mesin suara: `engine/audio/elevenlabs.py`. Menghitung kredit dulu, mengirim hanya dengan `--pakai-kredit`, dan tidak membayar ucapan yang sama dua kali.
- Gerak mulut memakai waktu tiap huruf dari mesin suara.
- Baris ucapan boleh membawa `delivery`, arahan yang tidak tampil di layar.
- Render 20 shard sudah dijalankan sampai master untuk episode uji 4 shot. Teks yang baru muncul sesudah set berganti kini ditolak `direct`.

## 1.4.0 · 2026-12-28

Menjawab audit cerita dan keandalan. Tidak ada pemeriksaan yang dilonggarkan.

- **Berhenti saat gagal.** Galat shader, halaman macet, dan gambar kosong menghentikan perintah dengan nama tahapnya; dulu bisa menunggu tanpa akhir. Kunci antrean yang rusak disebut, tidak ditunggu selamanya.
- **Klip setengah jadi ditolak.** Render yang terputus saat menulis MP4 dulu dianggap selesai dan baru gagal di perakitan.
- **Bahan basi ditahan.** Rekaman, naskah, atau adegan yang berubah sesudah `direct` ketahuan sebelum menggambar.
- `tools/status.mjs`: satu langkah berikutnya, dihitung dari berkasnya. Juga menandai perintah yang gagal berulang.
- Render lewat GitHub Actions 20 shard menjadi jalur utama. **Diperbaiki:** kiriman dulu selalu merender cabang bawaan repo, bukan cabang yang sedang dikerjakan.
- Kiriman GitHub mencatat nomor run dan menolak kiriman ganda. Unggahan dicatat dan perlu izin.
- **Pemeriksa cerita** untuk bedahan baru (`versi` 2): informasi baru, tebakan penonton, momen kunci dua versi, keinginan pemeran, dan lama dari pengguna.
- **Buku seri**: enam unsur pembeda, janji kartu, dan akibat yang belum dibayar.
- **Papan sketsa** bergerak sebelum set dibangun.
- **Kartu misi** tersambung ke `episode.json` (`cards`), dengan ikon yang ditulis sendiri.
- `reveal`: kata kejutan tidak bocor di teks layar.
- `direct` mencetak shot yang berubah saja; `--rinci 1` untuk semuanya.
- Panduan dibaca per tahap; `CERITA.md` ditulis ulang tanpa rumus dan tanpa lama bawaan 70 sampai 80 detik.

## 1.3.0 · 2026-12-26

Hubungan tokoh dan benda. Sebab utamanya: benda dan tangan digerakkan terpisah, dan tidak ada yang memeriksa hasilnya.

- `S.gestur.bawa`: satu benda satu jadwal pemilik, enam cara pegang menurut bentuk, operan, menaruh, dan menjatuhkan. Benda dipasang sesudah badan, jadi tidak tertinggal.
- Jari menutup sampai menyentuh bentuk bendanya, lalu berhenti. Jalur benda dibelokkan dari kepala dan dada pemegangnya.
- `S.pakai` dan `S.sepatu`: yang dikenakan menempel tanpa jeda; kaki bawaan disembunyikan selama sepatu dipakai.
- `tools/uji_benda.mjs`: tembus, melayang, tergelincir, dan meloncat, di setiap frame. `pratinjau` menahan shot yang gagal sebelum digambar.
- Ujung sepatu tidak lagi menembus lantai saat mulai melompat.
- **Diganti:** `S.gestur.serah` sekarang meminta `benda` dan mengurus letaknya sendiri. `S.gestur.pegangDua` dihapus. Versi lamanya bisa membuat benda melayang tipis di antara tangan.

## 1.2.0 · 2026-12-26

Mempercepat pra-produksi dan render. Tidak ada pemeriksaan yang dilonggarkan; dua ditambah.

- Suara dikunci lebih dulu: gambar semua shot dan animatic menahan suara pengganti. `--contoh 1` tetap boleh; `--suara-sementara 1` untuk yang disengaja.
- Bergilir per tempat: `pratinjau --set <tempat>` bekerja walau tempat lain belum dibangun, dan gambarnya dipakai lagi.
- Animatic bertahap: `animatic --gambar-saja 1 --set <tempat>`. Animatic juga membuka Chrome sekali untuk beberapa shot.
- `tools/cari_kamera.mjs` mencari sudut yang memperlihatkan muka dan benda tanpa menggambar.
- `S.gestur`: memegang dua tangan, menyerahkan, menunjuk, membuka, duduk.
- Benda bukti yang tertutup tangan atau badan sekarang ditahan.
- Sampel hemat: frame yang semua petaknya sudah sepakat selesai di separuh sampel; yang lain dilanjutkan sampai mutu penuh. Batasnya ketat, jadi penghematannya kecil.

## 1.1.0 · 2026-12-26

Menutup kebocoran waktu dari audit dua produksi pertama. Tidak ada pemeriksaan yang dilonggarkan.

- Gerbang render menerima repo tanpa rekaman suara; `cek_ci` mengujinya di salinan bersih sebelum dikirim.
- `pratinjau` menggambar dua shot sekali jalan, menyimpan tiap bagian, melanjutkan yang terputus, dan punya `--contoh 1`. Lembar yang sudah dinilai tidak tertimpa.
- `pratinjau` menahan bukti yang tidak terlihat: di luar shot, di luar layar, tertutup, atau terlalu kecil.
- `render --uji-rakit 1` mencoba perakitan sebelum merender.
- `.venv` ditemukan sendiri, dan Python dicari sebelum menggambar.
- `direct` mendaftarkan ulang adegan yang berubah.
- Kerasnya ucapan disamakan antar-tokoh; sumber di bawah 64 kbit/dtk ditolak.
- Waktu, kegagalan, dan antrean dicatat otomatis; ringkasannya `tools/waktu.mjs`.
- Workflow: kiriman ganda untuk episode yang sama tidak saling berebut.
- Panduan baru: `docs/PRODUKSI-CEPAT.md`.

## 1.0.0 · 2026-12-25

- Rilis pertama paket Muse untuk gaya `style-03` "Tinta Hidup".
- Sistem panggung: satu berkas `adegan.js` per tempat, kerangka kosong, pendaftaran otomatis.
- Pembedahan naskah: kalimat tanpa bukti gambar, adegan acuan, dan salinan adegan menahan render.
- Overlay transisi hanya saat ganti set; gerak bersambung selalu potong langsung.
- Musik mengikuti babak cerita (`score`).
- Alat baru: `doctor`, `bedah_naskah`, `adegan_baru`, `periksa_pembedahan`, `lembar_tokoh`, `qc_master`, `kecilkan`.
