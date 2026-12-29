# Peta paket

> **ZIP INI ADALAH PANDUAN, MESIN, DAN REFERENSI GAYA — BUKAN TEMPLATE SCENE.**

Daftar setiap berkas beserta ukuran dan sidiknya ada di `MANIFEST.json`. Status pakai: **ULANG** boleh dipakai di semua episode; **PERLUAS** boleh dipakai dan ditambah; **BARU** dibuat per episode; **ACUAN** hanya dibaca.

## Panduan

| Berkas | Guna | Dibaca saat | Status | Risiko bila salah pakai |
|---|---|---|---|---|
| `README.md` | pasang, perintah, batas | pertama | ACUAN | - |
| `SKILL.md` | urutan kerja, titik berhenti, larangan | sebelum tiap episode | ACUAN | melompati persetujuan |
| `PROMPT-MUSE.md` | perintah lengkap untuk Muse | awal obrolan baru | ACUAN | - |
| `docs/BEDAH-NASKAH.md` | kalimat menjadi bukti gambar | sebelum membuat adegan | ACUAN | gambar tidak cocok dengan naskah |
| `docs/CERITA.md` | memilih, menulis, dan menguji cerita; kartu misi | mengusulkan ide | ACUAN | episode seragam |
| `docs/GAYA.md` | ciri, warna, cahaya, larangan | sebelum menggambar | ACUAN | gaya bergeser |
| `docs/TOKOH.md` | Arsy dan pemeran baru | membuat tokoh | ACUAN | Arsy berubah |
| `docs/ADEGAN-DARI-NOL.md` | membangun tempat dan akting | membuat adegan | ACUAN | tokoh kaku, ruang datar |
| `docs/API.md` | fungsi dan perintah | menulis kode | ACUAN | nama dikarang |
| `docs/SUTRADARA.md` | `episode.json`, sambungan, transisi | menyusun shot | ACUAN | overlay salah tempat |
| `docs/AUDIO.md` | ucapan, musik, efek | sesudah naskah disetujui | ACUAN | musik berulang |
| `docs/PRODUKSI-CEPAT.md` | urutan hemat waktu, aturan berhenti | mulai produksi | ACUAN | waktu habis untuk mengulang |
| `docs/RENDER.md` | animatic sampai master | merender | ACUAN | kuota terpakai tanpa izin |
| `docs/MUTU.md` | pemeriksaan dan matriks | sebelum tiap kiriman | ACUAN | cacat terkirim |
| `docs/MASALAH.md`, `docs/BATASAN.md`, `docs/BENCHMARK.md` | gangguan, batas, waktu | saat perlu | ACUAN | janji berlebihan |

## Mesin

| Folder atau berkas | Guna | Masukan → hasil | Butuh | Status | Risiko |
|---|---|---|---|---|---|
| `engine/panggung/` | satu `adegan.js` menjadi adegan siap render | `adegan.js` → panggung, varian, registry | `render`, `characters` | ULANG | - |
| `engine/panggung/milik.js` | siapa memiliki benda, cara pegang, dan yang dikenakan | jadwal → letak benda dan tangan | `characters` | PERLUAS | benda melayang atau tertinggal |
| `engine/panggung/tembus.js`, `engine/director/interaksi.js` | mengukur tembus dan melayang | pose → temuan | `characters` | ULANG | cacat lolos bila batasnya dilonggarkan |
| `engine/panggung/gestur.js` | menyerahkan, menunjuk, membuka, duduk | titik dan waktu → gerak | `characters` | PERLUAS | akting seragam bila tidak disesuaikan |
| `engine/render/tinta.js` | garis, arsiran, cahaya, kertas | geometri → gambar | Three.js | ULANG | mengubahnya mengubah semua episode |
| `engine/render/Root.jsx` | pintu Remotion | frame → gambar | Remotion | ULANG | - |
| `engine/core/` | waktu, acak berbenih, bentuk dasar | - | - | ULANG | - |
| `engine/characters/` | tubuh, muka, tangan, sendi | data sosok → tokoh | `core` | PERLUAS | wajah Arsy ikut berubah |
| `engine/motion/` | langkah, aksi, pegas, ucapan | detik → pose | GSAP | PERLUAS | - |
| `engine/world/perangkat.js` | lantai, dinding, perabot, tanaman | ukuran → geometri | `core` | PERLUAS | ruang seragam bila hanya mengandalkan ini |
| `engine/world/lingkungan.js` | rumah, atap, pohon, jalan, benda pakai, kejauhan | benih dan ukuran → geometri | `core` | PERLUAS | semua tempat serupa bila benih dan bahannya tidak diganti |
| `engine/panggung/suasana.js` | lima waktu siang hari | nama → cahaya, langit, udara | - | PERLUAS | palet lepas dari gaya |
| `engine/world/kota.js`, `engine/world/kehidupan.js` | langit, hewan, warga, bagian kota | - | `core` | sebagian ACUAN | `kota`, `kamar`, `DENAH` adalah tempat contoh |
| `engine/fx/` | hujan, asap, cipratan, debu | kejadian → efek | `core` | PERLUAS | efek tanpa sebab |
| `engine/camera/` | bidikan, ukuran layar, pencari sudut | - | `core` | ULANG | - |
| `engine/director/` | aturan naskah, motivasi, sambungan, pembedahan | `episode.json` → `timeline.json` | - | ULANG | jangan dilonggarkan supaya lulus |
| `engine/director/registry/` | daftar adegan, ditulis mesin | `adegan.js` → JSON | `tools/daftar_adegan.mjs` | dibuat mesin | jangan disunting tangan |
| `engine/audio/` | ucapan, musik, efek, campuran | timeline → WAV | NumPy, SciPy, FFmpeg | PERLUAS | - |
| `styles/style-03/style.json` | palet, cahaya, warna tokoh | - | - | ULANG | warna Arsy ikut berubah |
| `assets/shared/bunyi/` | efek dan nada | - | - | ULANG | - |
| `tools/` | semua perintah | lihat `docs/API.md` | - | ULANG | - |
| `engine/director/kartu.js`, `tools/kartu.py`, `tools/kartu_lapis.py` | kartu misi di dalam episode | `cards` di `episode.json` → lapisan di animatic dan master | Pillow, OpenCV | PERLUAS | ikon salah menipu penonton |
| `tools/kartu_klip.py` | melihat kartu sendirian | data kartu → klip | Pillow, OpenCV | PERLUAS | - |
| `engine/director/cerita.js`, `tools/seri.mjs` | pemeriksa cerita dan buku seri | `pembedahan.json`, `seri.json` → temuan | - | ULANG | dianggap pengganti penilaian manusia |
| `tools/status.mjs` | sampai di mana, dan langkah berikutnya | berkas episode → satu perintah | - | ULANG | - |
| `tools/sketsa.mjs`, `tools/sketsa.py` | urutan cerita bergerak sebelum set dibuat | `pembedahan.json` → PNG dan MP4 | Pillow, FFmpeg | ULANG | dikirim sebagai still |
| `tools/_kiriman.mjs` | mencatat kiriman render dan unggahan, menolak yang ganda | → `episodes/<id>/produksi.json` | - | ULANG | menghapusnya berarti lupa nomor run |
| `tests/unit/` | uji kemampuan | - | - | PERLUAS | - |
| `.github/workflows/render.yml` | render terbagi di GitHub | episode → frame → MP4 | akun pengguna | ULANG | memakai kuota; baru diuji dengan episode 4 shot |

## Adegan dan contoh

| Folder | Guna | Status | Risiko |
|---|---|---|---|
| `scenes/uji-mesin/` | membuktikan mesin menggambar | ACUAN | ditolak bila dipakai episode |
| `scenes/uji-benda/` | contoh tiap cara memegang dan sepatu | ACUAN | ditolak bila dipakai episode |
| `contoh/lembar/` | identitas Arsy, muka, tangan | ACUAN | pose disalin |
| `contoh/kota-tangga/`, `contoh/gerak/` | contoh cara berpikir | ACUAN | set dan gerak disalin; kemiripan kode ditolak |
| `scenes/<tempat>/`, `episodes/<id>/` | dibuat saat produksi | **BARU** | - |

## Sengaja tidak disertakan

| Yang ditinggalkan | Alasan |
|---|---|
| Gaya lama `style-02` beserta tokoh dan episodenya | gaya lain; akan membingungkan |
| Adegan kota tangga lengkap dan episode ujinya | terlalu mudah disalin menjadi template |
| Video referensi dan tangkapan kreator lain | bukan milik proyek |
| Riset channel lain dan profil channel | data riset, tidak dibutuhkan untuk produksi |
| `node_modules`, cache, video hasil | dibuat ulang di mesin tujuan |
| Alat pendengar bunyi dan bobot modelnya | besar; hanya alat bantu analisis |
| Mesin suara dan rekaman dari layanan berbayar | lisensi dan kredit milik pengguna |
| Alat uji khusus gaya lama | terikat pada adegan yang tidak ikut |
