# Daftar fungsi

Katalog awal, bukan batas. Tanda tangan di sini dicocokkan dengan kode versi paket ini.

## Bentuk `adegan.js`

```js
export default adegan({
  id, untuk, keterangan,
  tokoh: { <nama>: 'anak' | { dari, sebutan, gender, umur, skala, sosok, siang, malam } },
  cahaya: { siang: {...}, malam: {...} },        // tidak wajib; menimpa style.json untuk seluruh adegan
  lakon: { <nama>: {
    lama,                                        // detik, kelipatan 1/24
    set,                                         // nama tempat dan waktunya
    pelaku, benda, aset,                         // aset = semua yang tampak: nama tokoh dan benda
    titik: { nama: detik }, langkah: LANGKAH.slice(2), posisi: { benda: [x, y, z] },
    malam: 0..1, dalam: false, cahaya: {...},
    bangun(S) { ...; return (t) => {...}; },
    kamera: { <nama>: { ukuran: 'dekat'|'sedang'|'luas', di: (t) => ({ pos, lihat, fov }), dalam: [awal, akhir], aset, set } } } } });
```

- Di `episode.json`: `camera` = `<lakon>-<kamera>`, `motion` = `[<lakon>]`, tokoh = `kuas-<nama>`, tapak kaki = `<lakon>.kontak`.
- Nama `set` yang memuat `kamar`, `dalam`, `loteng`, atau `ruang` dianggap di dalam ruangan: gema lebih dekat dan cuaca teredam.
- `kamera.dalam` membatasi rentang detik kamera itu dipakai, untuk menghitung geraknya. `kamera.aset` dipakai bila kamera itu tidak melihat semua aset.

## `S`, isi `bangun(S)`

| Nama | Guna |
|---|---|
| `S.pal` | warna: `krem koral mustar toska tembok jendela lampu awan surya`, daftar `rumah ubin daun langit`. Isinya pasangan siang dan malam |
| `S.set(k => ...)` | bangunan dan perabot diam |
| `S.gestur.bawa(benda, { letak, putar, langkah })` | jadwal pemilik benda: `ambil ke oper taruh jatuh pakai`; bagian 7 [ADEGAN-DARI-NOL.md](ADEGAN-DARI-NOL.md) |
| `S.pakai(benda, O, bagian, { p, r, langkah })` | benda yang dikenakan; menempel tanpa jeda |
| `S.sepatu(O, sisi, { warna, nama })` | sepatu seukuran kaki `O`, untuk `S.pakai` |
| `S.benda(k => ..., { jari, penting, nama, terbang })` | benda bergerak; mengembalikan `THREE.Group`. `nama` = nama asetnya, supaya terlihat atau tidaknya bisa diperiksa |
| `S.aktor(nama, {...})` | tokoh; lihat di bawah |
| `S.pegang(O, t, s, { p, r, sumbu, dari, arah, siku, lekuk, buka })` | tangan mendekati titik `p`; untuk bersandar atau menyentuh. Memegang benda memakai `S.gestur.bawa` |
| `S.gestur` | `bawa serah tunjuk buka duduk`; contoh di bagian 7 [ADEGAN-DARI-NOL.md](ADEGAN-DARI-NOL.md), semua pilihan di `engine/panggung/gestur.js` |
| `S.raih(a, b, u)` | seperti `campurTangan`, melengkung ke atas supaya tidak memotong meja |
| `S.campurTangan(a, b, u)` | peralihan dua keadaan tangan, `u` 0 sampai 1 |
| `S.geser(O, t, p, x, y, z)` | geser titik sejauh meter menurut badan tokoh |
| `S.langit()` | langit, matahari atau bulan, awan |
| `S.depan([{ jenis: 'pot'\|'sulur'\|'tiang', p, s, w }])` | bingkai depan |
| `S.diLayar({ pos, lihat, fov }, sx, sy, jarak)` | titik dunia dari letak di layar (-1 sampai 1) |
| `S.hidupkan({ burung: { p, arah, n }, warga: [{ p, s, c }], asap: [Vector3], jemuran: [{ p, w, h, c }], serpih: { x0, x1, y1, z0, z1, jumlah, warna } })` | kehidupan latar; semua pilihan boleh kosong |
| `S.tiap(t => ...)` | gerak latar |
| `S.tambah(objek)` | masukkan objek efek (`root`, `g`, atau `m`) ke dunia |
| `S.info` | `angin` (Vector3), `mendung` (0 sampai 1), `malam`, `hentak` |
| `S.T` | perender: `malam(m)`, `sorot(p)`, `lampuTetap(L)`, `cat({...})`, `benda(geo, bahan, induk)`, `u` |
| `S.scene`, `S.cam`, `S.G`, `S.lama`, `S.V`, `S.lerp`, `S.clamp` | alat dasar |

`S.info.hentak = [{ t, kuat }]` mengguncang kamera pada benturan.

## Tokoh `O`

`S.aktor(nama, { tempat, hadap, jalan, aksi, emosi, tatap, kunci, bentur, kuat, condong, loncat, angin })`

| Nama | Guna |
|---|---|
| `O.tangan = [kiri, kanan]` | dua fungsi `(t) => keadaan tangan` |
| `O.bebas(t, s, { lengan, tangan })` | tangan bebas. `tangan`: `santai terbuka tunjuk kepal genggam cubit`; `lengan`: `[ayun, bengkok, buka]` radian |
| `O.gantung(t, [x, y, z])` | titik yang ikut badan, dari tengah bahu |
| `O.arah(t, x, y, z)` | arah badan ke arah dunia, **panjang selalu 1** |
| `O.P(t)` | pose: `akar`, `hadap`, `yaw`, `pitch`, ... |
| `O.q`, `O.S` | skala dan ukuran sosok |

`s` = -1 tangan kiri, 1 tangan kanan. Ekspresi: `netral senang curiga kaget takut sedih cemberut geram bangga malu lelah lega tertawa teriak`. Menambah: `engine/characters/ekspresi-tinta.js`.

## Langkah dan gerak

| Fungsi | Berkas |
|---|---|
| `berdiri(c, hadap)`, `susunLangkah(mulai, [{ dt, angkat, ayun, titik }])`, `jejakan(L, { jarak, angkat })` | `engine/motion/jalan.js` |
| `halus(t, a, b)` 0 ke 1 dengan ujung lembut; `denyut(t, [[detik, kuat]])` | `engine/motion/membal.js` |
| `hidup(t, benih, laju)` goyangan halus; `pegas(f, t, { hz, redam })` ikut terlambat | `engine/motion/pegas.js` |
| `rangkai([{ aksi: 'sprint', ... }], { di, hadap, mulai })` | `engine/motion/aksi.js` |
| `tempo([...])` gerak lambat dan beku sesaat | `engine/motion/tempo.js` |

Aksi `rangkai`: `diam jalan sprint hindar loncat tergelincir terjang tangkap jatuh guling rem bangkit`. Pilihan tiap aksi ditulis di komentar berkasnya.

## Kit set (`engine/world/perangkat.js`)

`k` adalah Rakit; `w` warna dari `S.pal` atau `{ a: '#siang', b: '#malam' }`.

| Fungsi | Isian |
|---|---|
| `lantai` | `x0 x1 z0 z1 y tebal w pola garis w2`; `pola`: `jalan` (bawaan) `papan` `rumput` `tanah` `polos` |
| `dinding` | `dari [x,z], ke [x,z], y tinggi tebal w bingkai kaki wKaki, bukaan [{ dari, sampai, bawah, atas }]`; `kaki` = tinggi kaki dinding |
| `tiang` | `p tinggi r w` |
| `papan` | `p` (tengah) `u [lebar, tinggi, dalam] r w` |
| `meja` | `p u w w2 r` |
| `bangku` | `p panjang tinggi lebar w r sandaran` |
| `rak` | `p u tingkat w isi [warna] benih` |
| `tangga`, `injakTangga` | `p arah anak naik maju lebar w`; `injakTangga(T, i)` = titik pijak |
| `pagar` | `dari ke y tinggi jarak w w2` |
| `atapMiring` | `x0 x1 z0 z1 y0 y1 w alur w2`; bergenting, atau seng bila `alur` diisi; tinggi `y0` di `z0`, `y1` di `z1` |
| `pohon`, `semak` | `p tinggi w daun [warna] benih condong bentuk rinci`, `bentuk`: `bulat payung tinggi kelapa`; `p s daun benih rinci bunga` |
| `bohlam` | `p r tali w nyala`; cahayanya dipasang lewat `lampuTetap` |

Kit lingkungan (`engine/world/lingkungan.js`, diimpor dari `perangkat.js` juga). `pal` = `S.pal` utuh.

| Fungsi | Isian |
|---|---|
| `taruh(k, (q) => ..., { p, ry, s })` | memutar dan menggeser apa pun |
| `rumah` | `p u [lebar, tinggi, dalam] pal c atap warnaAtap lantai pintuDi benih rinci menyala penghuni`; `atap`: `pelana datar`; `penghuni`: `umum penjahit pekebun nelayan`. Menghadap `+z` |
| `kejauhan` | `jenis pal benih x0 x1 z0 y lapis naik mundur menyala celah`; `jenis`: `kampung bukit atap` |
| `pelana` | `x0 x1 z0 z1 y naik tritis w lis dinding rinci` |
| `jendela`, `pintu` | `p w h pal warna kusen rinci`; jendela juga `daun nyala buka isi` |
| `rumput`, `batuan`, `gumpal` | `dari ke y rapat s daun benih lebar`; `p s n w benih`; satu gumpal daun |
| `potTinta`, `ember`, `peti`, `karung` | `p s w daun benih jenis`; `p s w w2 air`; `p u w w2 terbuka`; `p s w tali` |
| `gulunganKain`, `sapu`, `tandon`, `pipa` | `p n pal benih h`; `p w w2`; `p w w2`; `p tinggi w` |
| `papanTanda` | `p w w2 lambang s`; `lambang`: `bulat payung daun ikan` |
| `kabel`, `balokKe` | `dari ke lendut r w` (titik 3D); `(k, a, b, r0, r1, w)` |

Bentuk bebas: `k.tambah(geometri, warna, { p, r, s, tebal, jenis })`. `jenis`: `biasa kulit kain logam kayu daun batu jalan genting rumput tanah nyala api`.

## Kehidupan dan efek

| Fungsi | Berkas | Catatan |
|---|---|---|
| `kucing`, `burung`, `warga`, `lentera` | `engine/world/kehidupan.js` | mahluk dan benda siap gerak |
| `langitTinta`, `rumahDi`, `potDi`, `jemuran` | `engine/world/kota.js` | bagian lepas |
| `kota`, `kamar`, `DENAH` | keduanya | **tempat jadi milik contoh; ditolak di episode baru** |
| `hujan(T, { benih, jumlah, lantai })` lalu `.set(t, { deras, angin, pusat })` | `engine/fx/tinta-fx.js` | `lantai`: `[{ x0, x1, z0, z1, y }]` |
| `cipratan(T, { tinta, debu })` lalu `.set(t, [{ t, p, kuat }])` | sama | benturan |
| `asap(T, [titik], w)` lalu `.set(t, angin)` | sama | uap, dapur |
| `sapuan(T, { warna })` lalu `.set(f, t, cam)` | sama | jejak gerak cepat |
| `efekAksi(T, scene, O, R)` | `engine/fx/aksi-fx.js` | debu, gesek, garis laju untuk `rangkai` |

## Perintah

| Perintah | Guna |
|---|---|
| `node tools/doctor.mjs [--gambar 1]` | periksa mesin |
| `node tools/status.mjs [--episode]` | sampai di mana, langkah berikutnya, kiriman, dan tanda berputar-putar |
| `node tools/seri.mjs [--tambah] [--periksa]` | buku seri dan akibat yang belum dibayar |
| `node tools/bedah_naskah.mjs --episode --naskah` | naskah menjadi lembar bedah |
| `node tools/sketsa.mjs --episode` | urutan bergerak dari bedahan, sebelum set dibuat; bukan gambar gaya |
| `node tools/adegan_baru.mjs --id --episode` | kerangka kosong |
| `node tools/daftar_adegan.mjs [--id] [--periksa 1]` | daftarkan adegan |
| `node tools/draft.mjs --adegan --varian --vf --s --k --out` | gambar cepat |
| `node tools/still.mjs --adegan <id> --v <varian> --f <frame> --s 16 --ukuran 1080x1920` | gambar mutu penuh |
| `node tools/lembar_tokoh.mjs --adegan --tokoh` | lembar tokoh |
| `node tools/direct.mjs --episode [--periksa 1]` | validasi dan timeline |
| `node tools/periksa_pembedahan.mjs --episode --tahap` | matriks naskah-gambar |
| `node tools/pratinjau.mjs --episode --semua 1 [--isi 1] [--ulang 1]` | lembar still dan izin render; melanjutkan yang terputus |
| `node tools/pratinjau.mjs --episode --contoh 1` | satu shot contoh per set; boleh sebelum suara dikunci |
| `node tools/pratinjau.mjs --episode --set <tempat>` | semua shot di satu tempat, walau tempat lain belum ada |
| `node tools/cari_kamera.mjs --adegan --lakon --dari --sampai --benda --muka --ukuran [--banyak] [--acuan]` | sudut yang memperlihatkan muka dan benda; tanpa menggambar |
| `node tools/uji_benda.mjs --adegan` atau `--episode` | tembus, melayang, tergelincir, meloncat; tiap frame, tanpa menggambar |
| `node tools/uji_tinta.mjs --episode` | sendi, jangkauan tangan, selip kaki |
| `node tools/uji_sambungan.mjs --episode` | sambungan antar shot |
| `node tools/tata_teks.mjs --episode` | letak teks |
| `node tools/rancang_bunyi.mjs --episode` | lembar cue |
| `node tools/animatic.mjs --episode --k --s --out` | animatic |
| `node tools/animatic.mjs --episode --gambar-saja 1 [--set <tempat>] --k --s` | mengisi simpanan gambar animatic lebih awal |
| `node tools/render.mjs --episode [--lokal 1]` | rencana dan render |
| `node tools/render.mjs --episode --uji-rakit 1` | coba perakitan dengan gambar tiruan |
| `node tools/cek_ci.mjs --episode` | uji gerbang GitHub di salinan bersih |
| `node tools/waktu.mjs [--episode] [--sejak]` | ke mana waktunya pergi |
| `python tools/qc_master.py --episode --file` | periksa MP4 jadi |
| `node tools/kecilkan.mjs --in --out` | versi di bawah 16 MB |
