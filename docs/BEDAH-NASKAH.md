# Pembedahan naskah

Ini langkah yang membuat tiap episode berbeda. Semua keputusan gambar diturunkan dari sini.

## 1. Tulis naskah mentah

Berkas teks biasa. Satu ucapan per baris, kejadian tanpa ucapan dalam kurung siku:

    ARSY: Ini cuma sebentar.
    [Pintu di belakangnya terkunci sendiri]
    PENJAGA: Tokonya baru buka besok.

Lalu `node tools/bedah_naskah.mjs --episode <id> --naskah naskah.txt`. Alat ini hanya memecah kalimat; semua isian bukti sengaja kosong.

## 2. Bedah tiap kalimat

Tanyakan berurutan, dan tulis jawabannya:

| Pertanyaan | Jadi apa |
|---|---|
| Informasi baru apa yang didapat penonton? | `informasiBaru`; bila tidak ada, kalimatnya dibuang |
| Bila suara dimatikan, apa yang tetap terlihat? | `tampak` |
| Siapa yang mengucapkan, sambil melakukan apa? | aksi dan titik waktunya |
| Benda mana yang membuktikan kalimat ini? | `benda` |
| Siapa yang berubah karena kalimat ini, dan bagian tubuh mana? | `reaksi` |
| Kalimat ini membenarkan atau membantah gambarnya? | keduanya boleh; bantahan sering lebih lucu |

**Kalimat boleh berbeda dari gambar dengan sengaja.** "Aku tidak takut" bersama lutut gemetar adalah bukti yang kuat. Yang dilarang adalah kalimat yang tidak punya hubungan dengan gambarnya.

| Kalimat | Bukti lemah | Bukti kuat |
|---|---|---|
| "Ini cuma sebentar." | Arsy berdiri dan berbicara | Ia mengganjal pintu dengan sandal; sandalnya mulai bergeser |
| "Kamu sudah makan?" | Dua orang saling melihat | Ia mendorong mangkuknya sendiri yang masih penuh ke seberang meja |
| "Aku hafal jalannya." | Arsy menunjuk ke depan | Petanya terbalik, dan kucing sudah berjalan ke arah lain |

## 3. Turunkan kebutuhan baru

Isi `kebutuhanBaru` dari bukti tadi, bukan dari yang tersedia di mesin:

- **tempat**: ruang apa, siapa memakainya, jalan masuk dan keluar, bagian yang menghalangi tokoh
- **tokoh**: siapa, umur, bentuk tubuh yang membedakannya dari jauh
- **benda**: ukuran, titik pegang, keadaan awal dan akhir
- **gerak**: kontak pertama, beban, puncak, pemulihan
- **kamera**: informasi yang dibuka tiap kamera
- **kemampuanMesin**: yang belum bisa ditampilkan dan akan ditambahkan

## 4. Pecah menjadi shot

Shot baru hanya bila informasi, sebab, atau pusat perhatian berganti. Satu kejadian utuh menjadi satu **lakon**; beberapa kamera boleh melihat lakon yang sama. Panjang shot mengikuti isinya: detik 1 sampai 1,5 untuk genting, 2 sampai 3 untuk biasa, 4 ke atas untuk ragu atau haru.

## 5. Isi `pembedahan.json`

```json
{
 "episode": "toko-besok",
 "premis": "Arsy terkunci di toko yang baru buka besok, padahal ia hanya ingin menukar satu kancing.",
 "sebabAkibat": "Karena ia mengganjal pintu dengan sandal, maka sandalnya terlempar dan pintunya terkunci.",
 "imbalanVisual": "Semua laci terbuka bersamaan dan ruangan penuh kancing yang berkilau.",
 "persetujuan": { "cerita": null, "naskah": null, "still": null, "animatic": null },
 "kebutuhanBaru": { "tempat": ["toko kancing sempit berdinding laci"], "tokoh": ["penjaga toko tua"], "benda": ["sandal", "laci"], "gerak": ["mengganjal pintu dengan kaki"], "kamera": ["dari dalam laci"], "kemampuanMesin": ["laci yang terbuka beruntun"] },
 "baris": [
  {
   "id": "l01", "pengucap": "arsy", "teks": "Ini cuma sebentar.",
   "informasiBaru": "Ia yakin pintunya aman",
   "shot": "s010",
   "tampak": "Kakinya mendorong sandal ke celah pintu sementara matanya sudah ke laci",
   "motion": "ganjal.sandal-masuk",
   "benda": "sandal",
   "reaksi": { "siapa": "kuas-arsy", "apa": "senyum yakin, badan condong ke dalam" }
  }
 ],
 "shotTanpaUcapan": [
  { "shot": "s020", "tampak": "Sandal terjepit, melenting, lalu pintu menutup di belakangnya", "motion": "terkunci.klik", "benda": "pintu", "reaksi": { "siapa": "kuas-arsy", "apa": "bahunya naik, matanya melebar" } }
 ],
 "pakaiUlang": []
}
```

Contoh di atas menunjukkan **bentuk data**, bukan cerita yang harus dibuat.

| Bidang | Aturan |
|---|---|
| `motion` | `<lakon>.<titik waktu>` yang benar-benar ada di adegan |
| `benda` | nama aset yang tampak di kamera shot itu |
| `reaksi.siapa` | rig yang tampak: `kuas-<nama tokoh>`. Bila sengaja tidak ada: `{ "tidakAda": "alasannya" }` |
| `persetujuan.<tahap>` | `{ "tanggal": "YYYY-MM-DD", "kutipan": "kata-kata pengguna" }`, hanya sesudah pengguna menyetujui |
| `pakaiUlang` | `[{ "scene", "alasan", "kutipan" }]` bila cerita memang kembali ke tempat lama dan pengguna mengizinkan |

## 6. Jalankan pemeriksaan

    node tools/periksa_pembedahan.mjs --episode <id> --tahap rencana

Tahap: `rencana`, `still`, `animatic`, `final`. `pratinjau`, `animatic`, dan `render` menjalankannya sendiri dan berhenti bila gagal.

| Kode | Artinya |
|---|---|
| `KALIMAT_TANPA_BUKTI` | ada ucapan tanpa bukti gambar; **menahan render** |
| `SHOT_TANPA_BUKTI` | shot tidak dijelaskan |
| `BUKTI_TIDAK_ADA`, `BUKTI_DISALIN` | isian kosong, terlalu pendek, atau disalin |
| `BUKTI_TIDAK_COCOK` | gerak, benda, atau tokoh yang ditulis tidak ada di shot itu |
| `BARIS_TIDAK_COCOK` | naskah berubah sesudah dibedah |
| `BELUM_DISETUJUI` | tahap sebelumnya belum disetujui pengguna |
| `ADEGAN_ACUAN` | memakai adegan acuan mesin |
| `ADEGAN_LAMA` | memakai adegan episode lain tanpa izin |
| `ADEGAN_DISALIN` | lebih dari 35% kode adegan sama dengan adegan lain, atau memakai tempat jadi |

Yang diperiksa mesin adalah **kelengkapan dan kecocokan data**. Apakah `tampak` benar-benar terlihat tetap harus kamu buktikan dengan membuka lembar still, satu kalimat demi satu kalimat.
