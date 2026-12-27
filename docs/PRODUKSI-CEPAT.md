# Produksi tanpa waktu terbuang

Dua produksi pertama memakan 3 jam 13 menit dan 6 jam 44 menit dari persetujuan sampai master. Sebagian besar bukan waktu menggambar, melainkan mengulang, menunggu, dan memperbaiki hal yang baru ketahuan di akhir. Halaman ini menutup sebab-sebab itu. **Tidak ada pemeriksaan yang dihapus**; yang berubah adalah urutannya dan berapa kali dijalankan.

Sasaran 40 sampai 60 menit bila sebagian tempat dan tokohnya sudah ada, 60 sampai 75 menit bila semuanya baru, **tidak termasuk menunggu jawaban pengguna**. Ini **sasaran, belum pernah terbukti**; bila waktunya habis tetapi gambarnya belum lolos, waktunya yang ditambah, bukan pemeriksaannya yang dikurangi. Jangan menjanjikannya. Catat angka yang sebenarnya dengan `node tools/waktu.mjs --episode <id>`.

## Kunci sebelum membangun

| Yang dikunci | Kapan | Sesudah dikunci |
|---|---|---|
| Naskah, jumlah shot, set, tokoh | saat naskah disetujui | tambahan masuk daftar episode berikutnya |
| Suara dan tempo tiap tokoh | **tepat sesudah naskah disetujui**; alat menahan gambar semua shot sebelum ini | rekaman baru = panjang shot, mulut, dan gambar dihitung ulang |
| Arah gambar | saat gambar contoh diterima | hanya P0 dan P1 yang mengubah gambar |
| Gerak | saat animatic diterima | hanya P0 |

Pengguna boleh mengubah apa saja kapan saja. Sebutkan bagian yang harus diulang, lalu kerjakan.

## Urutan kerja

0. **Kunci suara.** Impor rekaman semua baris, jalankan `direct`. Menunggu rekaman? Bangun tempat pertama dan pakai `node tools/pratinjau.mjs --episode <id> --contoh 1`, satu shot per set. `--suara-sementara 1` membuka tahanannya; gambarnya akan diulang sesudah rekaman masuk.
1. **Bergilir per tempat**, lihat di bawah.
2. **Semua shot.** `node tools/pratinjau.mjs --episode <id> --semua 1`. Yang sudah digambar per tempat dipakai lagi. Digambar dua shot sekali jalan dan tiap bagian disimpan. Terputus? Jalankan perintah yang sama; hanya sisanya yang digambar.
3. **Kumpulkan semua temuan, perbaiki sekaligus.** Tulis dulu semua yang salah dari satu lembar, kelompokkan menurut sebabnya, perbaiki semua, baru gambar lagi. Jangan satu temuan satu render.
4. **Coba perakitan sebelum merender.** `node tools/render.mjs --episode <id> --uji-rakit 1` menjalankan seluruh jalur akhir (transisi, teks, suara, MP4) dengan gambar tiruan. Galat perakitan ketahuan sekarang, bukan sesudah berjam-jam render.
5. **Bila memakai GitHub**, `node tools/cek_ci.mjs --episode <id>` menguji gerbang di salinan bersih tanpa rekaman. `--kirim 1` menjalankannya sendiri.
6. **Pemeriksaan penuh paling banyak dua kali**: sekali sesudah perbaikan terkumpul, sekali pada master. Di antaranya cukup periksa shot yang berubah. Perubahan sesudah master tetap wajib diperiksa.

Selagi render atau antrean berjalan, kerjakan hal yang tidak memakai Chrome: suara, `score`, teks, takarir. Jangan membuka render kedua di mesin yang sama; keduanya hanya saling menunggu.

## Bergilir per tempat

Menulis adegan memakai pikiranmu; menggambar memakai mesin. Keduanya bisa berjalan bersamaan. Mulai dari tempat yang paling sulit.

| Kamu mengerjakan | Mesin mengerjakan |
|---|---|
| menulis tempat 1 | - |
| menulis tempat 2 | `node tools/pratinjau.mjs --episode <id> --set <tempat 1>` |
| membetulkan tempat 1 dari gambarnya, sekaligus | - |
| menulis tempat 3 | gambar ulang tempat 1, lalu `node tools/animatic.mjs --episode <id> --gambar-saja 1 --set <tempat 1> --k 0.75 --s 4` |
| `score`, efek, teks | sisa tempat, dengan cara yang sama |

- `--set` bekerja walau tempat lain belum ada, dan tidak memberi izin render. Izin tetap hanya dari `--semua 1` yang utuh.
- `--gambar-saja 1` mengisi simpanan gambar animatic. Pakai `--k` dan `--s` yang sama dengan animatic akhirnya; kalau beda, gambarnya tidak terpakai.
- Isi simpanan hanya untuk tempat yang **sudah lolos**. Adegan yang masih berubah akan digambar ulang.
- Satu perintah gambar pada satu waktu. Dua sekaligus saling menunggu dan bisa menghabiskan memori.

## Jangan mencoba kamera satu per satu

    node tools/cari_kamera.mjs --adegan <tempat> --lakon <lakon> --dari 1.8 --sampai 2.8 --benda <benda> --muka <tokoh> --ukuran sedang

Alat ini mengukur ratusan sudut tanpa menggambar dan mencetak lima yang memperlihatkan muka dan benda selama rentang itu. Ia hanya tahu **terbaca atau tidak**. Mana yang tepat untuk ceritanya tetap pilihanmu, dan gambarnya tetap harus dibuka, termasuk tepinya: set yang belum dibangun sampai ke sana akan terlihat. Sudut bertanda menyeberangi garis aksi hanya dipakai bila memang disengaja.

**Hubungan tokoh dan benda diperiksa sebelum kamera.** `node tools/uji_benda.mjs --adegan <tempat> --lakon <lakon>` memeriksa tiap frame dalam belasan detik tanpa menggambar. Betulkan sampai bersih, baru cari sudut; sudut yang bagus untuk pegangan yang salah harus dicari lagi.

Gerak dasar memegang, menyerahkan, menunjuk, membuka, dan duduk tersedia di `S.gestur`; lihat bagian 7 [ADEGAN-DARI-NOL.md](ADEGAN-DARI-NOL.md).

## Bukti harus terlihat

`pratinjau` membaca `pembedahan.json` dan menahan shot bila:

- titik bukti (`motion`) terjadi sebelum atau sesudah shotnya,
- benda bukti di luar layar, tertutup bangunan atau benda depan, atau terlalu kecil,
- lebih dari separuh benda bukti tertutup tangan, badan, atau kepala sepanjang shot itu,
- tokoh yang dijanjikan bereaksi mukanya tidak pernah masuk layar.

Supaya benda bisa diperiksa, beri `nama` yang sama dengan nama asetnya: `S.benda((k) => ..., { jari: 0.1, nama: 'roti' })`. Bila hanya ada satu benda penting di lakon itu, namanya diambil dari `benda:` lakon. Benda di dalam `S.set` dan benda tanpa nama **tidak** diukur; periksa dengan mata.

Lulus ukuran belum berarti terbaca. Tali sepatu yang ada di layar tetapi tidak dimengerti penonton tetap gagal.

## Aturan berhenti

- **90 menit tanpa gambar diam yang lulus**: berhenti menambah. Potong semua yang bukan P0, sederhanakan latar, dan sampaikan pilihannya kepada pengguna.
- **Perbaikan yang sama gagal dua kali**: ganti caranya, jangan mencoba angka ketiga.
- **Menunggu pengguna**: kirim satu pesan berisi gambar dan satu pertanyaan, lalu berhenti. Jangan mengisi waktu tunggu dengan mengubah gambar yang sedang dinilai.
- **Menunggu antrean**: periksa sekali, lalu kerjakan hal lain.

## Catatan

Satu berkas `episodes/<id>/CATATAN.md` untuk keputusan, temuan, dan hasil periksa. Perbarui isinya, jangan membuat laporan baru untuk tiap putaran. Paling banyak 15 berkas `.md` di akar dan folder episode; `tools/waktu.mjs` memperingatkan bila lewat. Waktu, kegagalan, dan antrean dicatat mesin di `cache/waktu.jsonl`; tidak perlu dicatat tangan.
