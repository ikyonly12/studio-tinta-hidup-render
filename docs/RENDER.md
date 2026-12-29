# Render

Semua gambar dihitung dari nomor frame dan `seed`. Frame yang sama selalu memberi gambar yang sama di mesin yang sama, sehingga render bisa dihentikan, dilanjutkan, dan dipecah.

## Tingkat

| Tahap | Perintah | Untuk |
|---|---|---|
| Gambar cepat | `node tools/draft.mjs ...` | menyusun adegan |
| Gambar contoh | `node tools/pratinjau.mjs --episode <id> --contoh 1` | satu shot per set, dibetulkan sebelum sisanya |
| Lembar still | `node tools/pratinjau.mjs --episode <id> --semua 1` | persetujuan gambar; menulis izin render |
| Papan gerak | `node tools/papan_gerak.mjs --episode <id>` | urutan dan ritme, kasar |
| Animatic | `node tools/animatic.mjs --episode <id> --k 0.75 --s 4 --out out/style-03/<id>/animatic` | persetujuan gerak dan suara |
| Final | `node tools/render.mjs --episode <id> --kirim 1` | semua shot di GitHub Actions, 20 shard |
| Final tanpa GitHub | `node tools/render.mjs --episode <id> --lokal 1` | cadangan bila GitHub tidak bisa dipakai |
| Still penuh | `node tools/still.mjs --adegan <tempat> --v <varian> --f <frame> --s 16` | gambar sampul |

`--k` skala gambar, `--s` jumlah sampel tepi. Bila animatic diulang ke folder yang sama tambahkan `--timpa 1`. `--langkah` selain 1 membuat gerak tampak patah; jangan dikirim ke pengguna.

Hasil lembar still: `out/style-03/<id>/pratinjau-<revisi>/lembar.png`, dan salinan bernomor `lembar-<edisi>.png` yang tidak pernah tertimpa. Kirim yang bernomor, supaya gambar yang dinilai pengguna selalu bisa dibuka lagi.

Gambar dibuat dua shot sekali jalan (`--isi 1` bila memori sempit) dan disimpan. Perintah yang sama melanjutkan yang terputus; `--ulang 1` menggambar ulang semuanya.

## Final lokal

    node tools/siap.mjs --episode <id>
    node tools/render.mjs --episode <id>
    node tools/render.mjs --episode <id> --uji-rakit 1
    node tools/render.mjs --episode <id> --lokal 1

`--uji-rakit` menjalankan perakitan sampai MP4 jadi dengan gambar tiruan, lalu menghapusnya. Baris kedua hanya menampilkan rencana. **Minta izin pengguna sebelum baris terakhir**, sebutkan perkiraan lamanya. Hasil tiap shot disimpan; shot yang tidak berubah tidak dirender lagi. Bila terputus, jalankan perintah yang sama.

Mulai dari satu shot dulu dengan `--shot s020 --lokal 1`: render pertama membuat bundel yang bisa memakan beberapa menit tanpa tulisan apa pun di layar.

Masternya `out/style-03/<id>/<id>-<revisi>.mp4`: 720x1280, 24 fps, H.264, AAC 48 kHz.

## Sampel hemat dengan pagar mutu

Tiap frame final digambar dengan beberapa sampel, bawaannya 12. Setelah separuhnya, mesin membandingkan dua kelompok sampel di setiap petak 16x16 piksel. Bila **semua** petak sudah sepakat, frame itu selesai. Bila ada satu petak yang belum, misalnya karena tangan bergerak cepat, frame itu dilanjutkan sampai penuh dan hasilnya sama persis dengan mutu penuh. Ini otomatis dan sama di semua mesin.

- Berlaku untuk 8 sampel ke atas yang habis dibagi 4. Gambar cepat dan animatic tidak terpengaruh.
- Penghematannya kecil, sekitar sepersepuluh. Untuk mempercepat render tanpa menyentuh mutu, ubah jumlah mesinnya: `node tools/render.mjs --episode <id> --shard 40`. Bawaannya 20. Baris itu hanya menampilkan rencana dan perkiraan menitnya; sampaikan ke pengguna, minta izin, baru tambahkan `--kirim 1`. Akun GitHub membatasi berapa mesin yang jalan bersamaan.
- Memaksa mutu penuh saat membandingkan: `node tools/draft.mjs ... --s 12 --penuh 1`. Data perbandingannya di [BENCHMARK.md](BENCHMARK.md).
- Batasnya `HEMAT` di `engine/render/tinta.js`. Jangan dilonggarkan untuk mengejar waktu; boleh diperketat bila kamu melihat bedanya.

## Versi ringan

    node tools/kecilkan.mjs --in out/style-03/<id>/<id>-r001.mp4 --out out/style-03/<id>/<id>-r001-ringan.mp4

Di bawah 16 MB untuk WhatsApp, dibuat dua lintasan dari master. Kirim sebagai dokumen bila tidak ingin dikompres lagi.

## Periksa master

    python tools/qc_master.py --episode <id> --file out/style-03/<id>/<id>-r001.mp4

Memeriksa jumlah frame, frame hitam, gambar beku setengah detik, ukuran, lama suara, kenyaringan, dan puncak. Bila gambar memang sengaja diam total, tunjukkan bagian itu kepada pengguna; jangan mematikan pemeriksaannya.

Frame rusak: hapus klip shot itu di `out/style-03/<id>/shot/`, lalu render lagi.

## GitHub Actions, jalur render utama

Pengguna memilih jalur ini dengan **20 shard**. Yang dirender adalah cabang yang sedang kamu kerjakan, jadi cabang itu harus sudah di-push.

> Menurut audit produksi, jalur ini pernah merender satu episode 25 shot sampai selesai. Penulis paket belum menjalankannya sendiri. Coba satu shot pendek dulu. Memakai kuota pengguna, jadi selalu minta izin.

1. Pengguna membuat repo dan mengunggah folder ini. Repo publik memperlihatkan semua isinya, termasuk naskah. Repo privat memakai menit kuota.
2. `episodes/<id>/` harus ikut di-commit, termasuk `timeline.json`, `pembedahan.json`, dan `siap.json`.
3. Rekaman suara **tidak** ikut dan tidak perlu: panjang ucapan dan gerak mulut dibaca dari `timeline.json`. Periksa dengan `node tools/cek_ci.mjs --episode <id>`, yang meniru isi repo di folder bersih.
4. `node tools/render.mjs --episode <id> --kirim 1` memakai `gh` yang sudah masuk ke akun pengguna. Tidak ada token yang disimpan di berkas.
5. Frame dipecah menjadi shard, tiap shard diperiksa, lalu digabung `tools/gabung.mjs`. Frame yang hilang membuat penggabungan gagal, bukan dilewati.
6. `node tools/render.mjs --episode <id> --ambil <nomor-run>`, lalu `--rakit 1` untuk menyatukan suara.

Commit, shot, mutu, dan nomor run dicatat di `episodes/<id>/produksi.json`. Isi yang sama tidak terkirim dua kali, juga bila sesimu terputus di tengah; `--kirim-ulang 1` hanya bila memang disengaja. `--ambil terakhir` memakai nomor yang tercatat.

Semua perubahan harus sudah di-commit dan di-push; `--kirim` menolak bila ada yang tertinggal. Dua kiriman untuk episode yang sama berjalan bergantian.

Workflow bawaan **tidak memerlukan secret**. Bila nanti ditambah layanan lain, simpan kuncinya di Settings > Secrets, dan tulis hanya namanya.

Transisi bertanda `*` di [SUTRADARA.md](SUTRADARA.md) memerlukan frame tambahan yang belum dibuat di Actions; render lokal untuk shot itu.

## Urutan bila gambar berubah

`direct` (mendaftarkan ulang adegan yang berubah), `periksa_pembedahan`, `pratinjau`, `animatic`, `render`. Izin render gugur sendiri bila gambarnya berubah.

## Tayang

Hanya sesudah pengguna memerintahkan, dan pengguna sendiri yang masuk ke akunnya. Paket ini tidak mengunggah.

- [ ] Master ditonton utuh sekali dari berkas yang akan diunggah, dengan suara, di layar kecil
- [ ] `qc_master.py` lulus pada berkas itu
- [ ] Judul dan keterangan tidak menjanjikan bahwa komentar menentukan episode berikutnya
- [ ] Sampul diambil dari frame yang benar-benar ada di video
- [ ] Pengungkapan yang diminta layanan (musik, suara buatan, konten anak) dijawab pengguna

Catat izinnya: `node tools/status.mjs --episode <id> --izin-tayang "kata-kata pengguna"`. Sesudah tayang: `node tools/status.mjs --episode <id> --catat-unggah youtube --alamat <tautan> --berkas <mp4>`. Berkas yang sama untuk layanan yang sama ditolak, supaya tidak terunggah dua kali.
