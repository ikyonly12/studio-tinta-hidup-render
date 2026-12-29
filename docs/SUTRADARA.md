# Sutradara: `episode.json`

Berkas ini menyambungkan naskah yang sudah dibedah dengan adegan yang sudah dibangun. `node tools/direct.mjs --episode <id>` memeriksanya dan menulis `timeline.json`. Timeline selalu dibuat mesin, jangan disunting.

Kunci berpikirnya: **bukti di `pembedahan.json` dulu, adegan kedua, `episode.json` ketiga.** Bila shot yang dibutuhkan tidak ada di adegan, tambahkan kamera atau lakon; jangan mengganti maksud shot.

## Bentuk terkecil

Hanya menunjukkan bidang yang ada. Nama tempat, benda, dan gerak berasal dari adegan buatanmu.

```json
{
 "episode": "toko-besok", "label": "DRAF", "style": "style-03", "revision": "r001",
 "fps": 24, "size": [720, 1280], "seed": 7, "samples": 16,
 "captions": { "mode": "phrase", "y": 0.76 },
 "cast": [ { "id": "arsy", "rig": "kuas-arsy", "engine": "uji", "preset": "tinggi" } ],
 "lines": [ { "id": "l01", "speaker": "arsy", "text": "Ini cuma sebentar.", "durationSec": 1.3 } ],
 "shots": [
  {
   "id": "s010", "scene": "toko-kancing", "set": "toko-sore", "camera": "ganjal-luas", "motion": ["ganjal"],
   "intent": "Arsy mengganjal pintu dan merasa aman",
   "durationFrames": 72, "line": "l01", "leadFrames": 14,
   "events": [ { "at": "ganjal.sandal-masuk", "sound": "kain-sambar" } ],
   "motivation": {
    "because": "awal",
    "set": "Toko ini baru buka besok, jadi tidak ada yang akan menolongnya",
    "action": "Ia ingin pintunya tetap terbuka selagi mencari kancing",
    "camera": { "reason": "kenalkan", "on": "kuas-arsy", "why": "Jarak pintu ke laci harus terbaca sebelum pintunya menutup" },
    "elements": { "kuas-arsy": "pelaku: terlalu yakin", "sandal": "tanam: satu-satunya penahan pintu", "pintu": "lawan: berat dan menutup sendiri" }
   }
  }
 ]
}
```

Waktu dalam frame: 24 = 1 detik.

## Motivasi

Jawab untuk tiap shot: apa yang baru diketahui penonton, kejadian mana yang menyebabkannya, apa yang diinginkan tokoh, dan kenapa dilihat dari sini. Unsur tanpa jawaban dibuang, bukan diberi alasan karangan. Tiap alasan ditulis sebagai kalimat pendek; satu atau dua kata ditolak.

| Bidang | Wajib | Isi |
|---|---|---|
| `because` | ya | `awal` untuk shot pertama; selain itu shot sebelumnya (`s020`) atau titik geraknya (`s020.klik`) |
| `action` | ya | Kenapa tokoh melakukan ini sekarang |
| `set` | di shot pertama, dan tiap tempat atau waktu berganti | Kenapa ceritanya di sana |
| `camera` | ya | `reason`, `on` (pusat), `why` (sudut ini), `move` (hanya kamera bergerak), `cover` atau `dark` bila muka sengaja tertutup atau gelap |
| `elements` | ya | Tiap tokoh dan benda yang tampak, dengan perannya |

| `reason` | Dipakai untuk | Dibuktikan mesin |
|---|---|---|
| `kenalkan` | memberi tahu tempat | tempat itu belum pernah tampil |
| `ungkap` | memperlihatkan hal baru | belum terlihat sama persis di shot sebelumnya |
| `ikuti` | bergerak karena tokoh bergerak | kameranya memang bergerak |
| `pandang` | memperlihatkan yang dilihat tokoh | ada shot sebelumnya |
| `reaksi` | muka menjawab kejadian | muka `on` terbaca |
| `tekan` | ancaman mendekat | - |
| `kecilkan` | tokoh kecil di tempatnya | kamera luas |
| `detail` | satu benda atau tangan yang menentukan | kamera tidak luas |
| `lega` | ketegangan dilepas | ada shot sebelumnya |

Peran `elements`: `pelaku pemicu lawan taruhan petunjuk tempat tanam bayar`. Yang `tanam` wajib muncul lagi sebagai `bayar`.

## Bidang tingkat atas

| Bidang | Wajib | Isi |
|---|---|---|
| `episode` `style` `revision` `fps` `size` `seed` | ya | `style` = `style-03`; naikkan `revision` tiap versi yang dikirim |
| `cast` `lines` `shots` | ya | `lines` boleh `[]` |
| `label` | tidak | tulisan di animatic, misalnya `DRAF` |
| `samples` | tidak | mutu tepi gambar saat render |
| `captions` | tidak | `mode`: `phrase` atau `off`; `y` 0.08 sampai 0.8 |
| `ambience` | tidak | suasana: `sound gainDb pan seed fromShot toShot leadFrames tailFrames` |
| `score` | tidak | musik yang mengikuti cerita; lihat [AUDIO.md](AUDIO.md) |
| `cards` | tidak | kartu misi; lihat di bawah |
| `mix` | tidak | bawaan `{ "lufs": -16, "truePeakDb": -1 }` |

**cast**: tokoh yang terlihat wajib punya `rig` (`kuas-<nama>`). Narator: `{ "id": "narator", "role": "narrator" }` tanpa `rig`. `voiceGender` wajib bila `preset` belum dikenal mesin; suara yang tidak cocok gender tokohnya ditolak.

**lines**: `id speaker text` dan `durationSec` (kira-kira 2,5 kata per detik) selama belum ada rekaman. `voiceOver: true` bila tokoh yang terlihat berbicara dalam hati. `delivery: ["whispers"]` arahan cara bicara untuk mesin suara. `take`, `gainDb`, `pan`, `intent`, `stress` pilihan. `reveal: { "word": "cat", "at": "buka.kucing" }` menahan kata kejutan di teks layar sampai titik lakon itu, supaya teks tidak membocorkannya; tanpa `at`, sampai ucapannya selesai. `offsetFrames` menggesernya. Teksnya harus sempat terbaca sebelum set berganti; `direct` menolak yang tidak. Tiap ucapan dipakai tepat di satu shot.

## Bidang shot

| Bidang | Wajib | Isi |
|---|---|---|
| `id` | ya | `s010`, `s020`, ... |
| `scene` `set` `camera` `motion` | ya | dari adegan: `camera` = `<lakon>-<kamera>`, `motion` = `["<lakon>"]` |
| `intent` `motivation` | ya | informasi baru dan alasannya |
| `durationFrames` | bila tanpa ucapan | panjang shot; dengan ucapan menjadi panjang minimal |
| `line` / `lines` | tidak | ucapan yang mulai di shot ini |
| `leadFrames` `tailFrames` `gapFrames` | tidak | jeda; `tailFrames` negatif membuat ucapan menyeberang ke shot berikutnya |
| `endAt` | tidak | `{ "at": "l01.end", "offsetFrames": -10 }` |
| `from` | tidak | buka di tengah gerak: detik, nama titik, atau `"continue"` |
| `link` | mulai shot kedua, sangat disarankan | penghubung ke shot sebelumnya |
| `transition` | tidak | overlay; hanya saat ganti set |
| `events` | tidak | bunyi dan awal gerak |
| `allowCut` | tidak | `true` bila gerak sengaja dipotong |
| `assets` `samples` `lockIn` `note` | tidak | benda wajib tampak, mutu khusus, kunci posisi, catatan |

**events**: `at` = `shot.start`, `shot.end`, `<line>.start`, `<line>.end`, `<lakon>.<titik>`, atau `id` event lain; lalu `sound` atau `action`. `<lakon>.kontak` memberi satu bunyi untuk tiap langkah kaki. Geser dengan `offsetFrames`. `allowOutside: true` bila bunyi boleh mulai di luar shot.

## Kartu misi

```json
"cards": [ { "mode": "choose", "shot": "s240", "cards": [
  { "title": "FEED\nTHE CAT", "level": "wait", "icon": [["dot", 0, 0.2, 0.7, 0.35, "teal"], ["line", [[-0.2, -0.7], [-0.1, -0.3]]]] },
  { "title": "DON'T\nSLEEP", "level": "soon", "icon": "tidur" },
  { "title": "CATCH THE\nTHIEF", "level": "now", "icon": "pencuri" } ] } ]
```

| Bidang | Isi |
|---|---|
| `mode` | `choose`: tiga kartu dengan tiga tingkat berbeda. `repay`: kartu lama jatuh lagi dan dicap NOT PICKED |
| `shot`, `toShot` | shot pertama dan terakhir kartunya tampak |
| `cards[].at` | frame muncul sejak shot itu mulai; beri jarak supaya satu kartu terbaca sebelum yang berikutnya |
| `cards[].icon` | nama bawaan, atau bentuk `fill`, `line`, `dot` dengan koordinat -1 sampai 1 dan warna `ink cream mustard coral teal white sky` |
| `cards[].strikeAt` | frame cap jatuh, untuk `repay` |

Judul paling banyak 2 baris, 12 huruf per baris. Tiap kartu harus tampak sedikitnya 1,2 detik; `repay` paling lama 8 detik. Bunyi jepitan, kertas, dan capnya ditambahkan sendiri. Teks ucapan menghindari kartunya. Kosongkan sepertiga atas layar saat menyusun kamera; `node tools/tata_teks.mjs --episode <id>` menahan kartu yang menutupi muka, tangan, atau benda. Rambut dan topi tidak ikut diukur, jadi lihat juga gambarnya.

## Menyambung shot

Potongan terasa patah hampir selalu karena tokoh pindah tempat atau berganti pose di antara dua shot. **Samakan dulu keadaan tokohnya.** Transisi tidak menyembunyikan tokoh yang meloncat.

1. **Gerak yang sama, sudut lain** (match on action): `from: "continue"`, potong langsung, tanpa overlay. Potong saat geraknya sedang berjalan. Untuk gerak sangat cepat ulangi dua frame: `{ "at": "continue", "offsetFrames": -2 }`.
2. **Set yang sama, kejadian lain**: potong langsung.
3. **Set berganti**: potong langsung, atau overlay bila babaknya berganti.

`link`: `{ "kind": "action", "why": "Tangannya masih mendorong saat kamera berpindah" }`

| `kind` | Arti |
|---|---|
| `action` | gerak yang sama berlanjut |
| `look` | memperlihatkan yang sedang dilihat |
| `place`, `time` | pindah tempat atau waktu |
| `cause` | akibat dari kejadian sebelumnya |

`flip: true` bila tokoh memang berbalik arah layar.

### Overlay transisi

> Hanya saat **set berganti**. Di set yang sama, atau bila `link.kind` = `action`, mesin menolaknya (`OVERLAY_TANPA_GANTI_SET`, `OVERLAY_DI_GERAK_BERSAMBUNG`).

| `type` | Untuk | Frame: min / bawaan / maks | Opsi |
|---|---|---|---|
| `kuas` | pindah tempat sambil bergerak | 8 / 12 / 18 | `direction color` |
| `cipratan` | ganti set tepat di benturan | 8 / 12 / 18 | `at color` |
| `sobek` * | pergantian babak | 10 / 14 / 20 | `direction` |
| `kain` | pindah yang santai atau lucu | 10 / 14 / 20 | `direction color` |
| `cahaya` | momen hangat dan haru | 12 / 18 / 28 | `at to` |
| `tumpah` * | tinta membentuk tempat berikutnya | 12 / 18 / 26 | `at color` |
| `kibas` * | mengibas ke tempat lain, waktu yang sama | 6 / 8 / 12 | `direction` |
| `serupa` * | dua benda berbentuk sama | 6 / 10 / 16 | `at to radius toRadius` |
| `bayangan` | bayangan membesar menjadi tinta | 12 / 16 / 24 | `at color` |
| `panel` * | dua kejadian bersamaan | 12 / 18 / 30 | `direction` |

`*` memakai gambar kedua shot sekaligus, sehingga harus dirender lokal. `direction`: `kanan kiri atas bawah`, samakan dengan arah gerak tokoh. `at` dan `to`: `[x, y]` di layar, 0 sampai 1 dari kiri atas. Paling banyak dua atau tiga overlay per menit; bunyinya terpasang sendiri.

## Kesalahan umum

| Kode | Perbaikan |
|---|---|
| `GERAK_TIDAK_SELESAI` | panjangkan shot, atau `allowCut` bila memang sengaja dipotong |
| `KOMBINASI_TAK_ADA` | `set`, `camera`, dan `motion` harus dari lakon yang sama |
| `MOTIVASI_KOSONG`, `MOTIVASI_HIASAN` | jawab dari cerita, bukan selera |
| `MOTIVASI_TIDAK_TERBUKTI` | ganti `reason` atau pindahkan kamera |
| `SEBAB_TIDAK_SAH` | tunjuk kejadian yang sudah dilihat penonton |
| `TANAM_TANPA_BAYAR` | lengkapi pasangannya |
| `*_TAK_DIKENAL` | nama salah ketik, atau adegannya belum didaftarkan: `node tools/daftar_adegan.mjs --id <tempat>` |
| `SHOT_KOSONG` | isi `durationFrames`, `line`, atau `endAt` |
| `CUE_DI_LUAR_BATAS` | pindahkan bunyi ke shot yang memuat titiknya |
| `BARIS_TAK_DIPAKAI`, `TAKE_HILANG` | pasang ucapannya; isi `durationSec` |
| `SUARA_TAK_COCOK` | ganti suara atau isi `voiceGender` |
