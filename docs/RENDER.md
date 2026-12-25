# Render

Semua gambar dihitung dari nomor frame dan `seed`. Frame yang sama selalu memberi gambar yang sama di mesin yang sama, sehingga render bisa dihentikan, dilanjutkan, dan dipecah.

## Tingkat

| Tahap | Perintah | Untuk |
|---|---|---|
| Gambar cepat | `node tools/draft.mjs ...` | menyusun adegan |
| Lembar still | `node tools/pratinjau.mjs --episode <id> --semua 1` | persetujuan gambar; menulis izin render |
| Papan gerak | `node tools/papan_gerak.mjs --episode <id>` | urutan dan ritme, kasar |
| Animatic | `node tools/animatic.mjs --episode <id> --k 0.75 --s 4 --out out/style-03/<id>/animatic` | persetujuan gerak dan suara |
| Final | `node tools/render.mjs --episode <id> --lokal 1` | master |
| Still penuh | `node tools/still.mjs --adegan <tempat> --v <varian> --f <frame> --s 16` | gambar sampul |

`--k` skala gambar, `--s` jumlah sampel tepi. Bila animatic diulang ke folder yang sama tambahkan `--timpa 1`. `--langkah` selain 1 membuat gerak tampak patah; jangan dikirim ke pengguna.

Hasil lembar still: `out/style-03/<id>/pratinjau-<revisi>/lembar.png`.

## Final lokal

    node tools/siap.mjs --episode <id>
    node tools/render.mjs --episode <id>
    node tools/render.mjs --episode <id> --lokal 1

Baris kedua hanya menampilkan rencana. **Minta izin pengguna sebelum baris ketiga**, sebutkan perkiraan lamanya. Hasil tiap shot disimpan; shot yang tidak berubah tidak dirender lagi. Bila terputus, jalankan perintah yang sama.

Mulai dari satu shot dulu dengan `--shot s020 --lokal 1`: render pertama membuat bundel yang bisa memakan beberapa menit tanpa tulisan apa pun di layar.

Masternya `out/style-03/<id>/<id>-<revisi>.mp4`: 720x1280, 24 fps, H.264, AAC 48 kHz.

## Versi ringan

    node tools/kecilkan.mjs --in out/style-03/<id>/<id>-r001.mp4 --out out/style-03/<id>/<id>-r001-ringan.mp4

Di bawah 16 MB untuk WhatsApp, dibuat dua lintasan dari master. Kirim sebagai dokumen bila tidak ingin dikompres lagi.

## Periksa master

    python tools/qc_master.py --episode <id> --file out/style-03/<id>/<id>-r001.mp4

Memeriksa jumlah frame, frame hitam, gambar beku setengah detik, ukuran, lama suara, kenyaringan, dan puncak. Bila gambar memang sengaja diam total, tunjukkan bagian itu kepada pengguna; jangan mematikan pemeriksaannya.

Frame rusak: hapus klip shot itu di `out/style-03/<id>/shot/`, lalu render lagi.

## GitHub Actions

> Disertakan, tetapi **belum pernah dijalankan untuk gaya ini**. Coba satu shot pendek dulu. Memakai kuota pengguna, jadi selalu minta izin.

1. Pengguna membuat repo dan mengunggah folder ini. Repo publik memperlihatkan semua isinya, termasuk naskah. Repo privat memakai menit kuota.
2. `episodes/<id>/` harus ikut di-commit, termasuk `timeline.json`, `pembedahan.json`, dan `siap.json`.
3. `node tools/render.mjs --episode <id> --kirim 1` memakai `gh` yang sudah masuk ke akun pengguna. Tidak ada token yang disimpan di berkas.
4. Frame dipecah menjadi shard, tiap shard diperiksa, lalu digabung `tools/gabung.mjs`. Frame yang hilang membuat penggabungan gagal, bukan dilewati.
5. `node tools/render.mjs --episode <id> --ambil <nomor-run>`, lalu `--rakit 1` untuk menyatukan suara.

Workflow bawaan **tidak memerlukan secret**. Bila nanti ditambah layanan lain, simpan kuncinya di Settings > Secrets, dan tulis hanya namanya.

Transisi bertanda `*` di [SUTRADARA.md](SUTRADARA.md) memerlukan frame tambahan yang belum dibuat di Actions; render lokal untuk shot itu.

## Urutan bila gambar berubah

`daftar_adegan` (bila adegan berubah), `direct`, `periksa_pembedahan`, `pratinjau`, `animatic`, `render`. Izin render gugur sendiri bila gambarnya berubah.
