# Membangun adegan dari nol

Mulai sesudah naskah dibedah dan disetujui. Jangan membuka `contoh/` sebelum denahmu sendiri selesai digambar.

## 0. Istilah

- **Adegan** (`scenes/<id>/adegan.js`): satu tempat beserta semua kejadian di dalamnya.
- **Lakon**: satu kejadian utuh dengan satu garis waktu. Beberapa shot boleh berasal dari satu lakon.
- **Kamera**: cara melihat lakon. Satu lakon boleh punya banyak kamera.
- **Titik**: nama untuk satu detik penting, misalnya `pegang: 1.95`. Dipakai bunyi, bukti naskah, dan sambungan.

Satuan meter dan detik. `y` ke atas. Hadap 0 berarti menghadap `+z` (ke arah kamera depan), `Math.PI / 2` menghadap `+x`.

## 1. Kerangka kosong

    node tools/adegan_baru.mjs --id <tempat> --episode <id>

Alat ini membuat tiga berkas. Kamu hanya mengisi `adegan.js`; dua lainnya penghubung.

## 2. Denah di atas kertas

Tulis di komentar paling atas `adegan.js`:

1. Di mana kejadian terpenting berlangsung? Letakkan di dekat `(0, 0, 0)`.
2. Dari mana tokoh datang, lewat mana, berhenti di mana?
3. Apa yang menghalangi, dan apa yang dipegang?
4. Kamera berdiri di sisi mana? Sisi itu dibiarkan terbuka.
5. Apa yang terlihat di depan, tengah, belakang, dan jauh?

## 3. Garis waktu

Satu objek angka menjadi sumber semuanya. Bila tangan menyentuh di 1.95, kamera, muka, dan bunyi memakai angka yang sama.

```js
const W = { raih: 1.5, pegang: 1.95, angkat: 2.15 }, lama = 4;   // lama harus tepat di batas frame (kelipatan 1/24)
```

## 4. Set

Pakai bentuk umum dari `engine/world/perangkat.js`, ditambah bentukmu sendiri dari geometri Three.js.

```js
S.set((k) => {
  lantai(k, { x0: -3, x1: 3, z0: -2, z1: 2.5, w: pal.ubin[0] });
  dinding(k, { dari: [-3, -2], ke: [3, -2], tinggi: 2.8, w: pal.krem, bingkai: pal.toska,
    bukaan: [{ dari: 1, sampai: 1.9, bawah: 0, atas: 2.1 }] });            // pintu yang benar-benar berlubang
  k.tambah(new THREE.TorusGeometry(0.2, 0.03, 10, 24), pal.koral, { p: [0, 1.6, -1.9], tebal: 2.6 });
});
S.langit();
```

- Bangun ruang utuh sampai ke semua tepi yang dilihat **setiap** kamera, termasuk kamera dekat yang menoleh: minimal lantai, dua bidang bertemu, sesuatu di depan, sesuatu di kejauhan.
- Pintu setinggi 2,0 sampai 2,2 m; meja anak 0,6; meja dewasa 0,75; dudukan 0,42.
- Benda besar memakai `tebal` garis 2 sampai 4, benda jauh 1 sampai 1,8.
- Perabot yang tidak dipakai cerita harus menjelaskan siapa pemilik tempat ini. Bila tidak, buang.
- Di dalam ruangan, dinding harus melewati tepi atas gambar (coba `tinggi: 4.5`) atau diberi langit-langit; kalau tidak, langit terlihat di atasnya.
- Bidang luas yang kosong akan memperlihatkan tekstur batu besar; pecah dengan jendela, rak, atau bayangan benda.

### Enam keputusan tempat

Tulis satu baris untuk masing-masing di komentar atas `adegan.js`, sebelum kodenya:

1. **Landmark**: satu bentuk yang dikenali dari dua arah.
2. **Skala**: satu benda besar di dekat tokoh yang ukurannya semua orang tahu (pintu, pohon, tangga).
3. **Bahan utama**: satu; pilih `pola` lantai dan atap yang mendukungnya.
4. **Waktu dan arah cahaya**: `waktu` di bagian 9.
5. **Kontak**: permukaan mana yang disentuh, dan apa yang membuktikannya.
6. **Jejak**: siapa pemakai tempat ini, dibaca dari dua atau tiga benda.

### Lapisan

Tiap tempat luar punya empat lapis. Mesin memberi bahan, bayangan, celah, dan udara sendiri; kamu yang mengisi lapisnya.

| Lapis | Jarak dari kamera | Isi | `rinci` |
|---|---|---|---|
| Depan | di bawah 2 m | satu benda di tepi gambar, `S.depan` atau pohon di sisi kamera | 1 |
| Aksi | 2 sampai 7 m | perabot, benda cerita, tanda pemilik | 1 |
| Tengah | 7 sampai 14 m | satu atau dua `rumah`, pohon, pagar | 0.4 sampai 0.6 |
| Jauh | di atas 14 m | `kejauhan` | otomatis |

```js
S.set((k) => {
  lantai(k, { x0: -7, x1: 7, z0: -7, z1: 5, w: pal.ubin[0] });                       // pola bawaan: jalan batu
  taruh(k, (q) => rumah(q, { u: [3, 2.7, 2.6], pal, benih: 8, penghuni: 'pekebun' }), { p: [-5, 0, -2], ry: 0.5 });
  pohon(k, { p: [3.4, 0, -0.8], tinggi: 3.6, w: pal.mustar, daun: pal.daun, bentuk: 'payung', benih: 5 });
  rumput(k, { dari: [-3, -1.8], ke: [2, -1.8], daun: pal.daun });                       // di pertemuan dinding dan tanah
  kejauhan(k, { jenis: 'kampung', pal, benih: 12, z0: -10, y: 0.9 });                   // atau 'bukit', 'atap'
});
```

Ganti `benih` untuk bentuk lain dengan bahasa yang sama. Jangan memakai semua fungsi di satu tempat: area di sekitar tangan dan muka harus tetap tenang. Rumah yang seluruhnya jauh dari kamera tidak perlu `rinci: 1`.

## 5. Properti

```js
const kotak = S.benda((k) => papan(k, { p: [0, 0, 0], u: [0.14, 0.14, 0.14], w: pal.koral }), { jari: 0.1, nama: 'kotak' });
```

Beri `nama` tiap benda; laporan pemeriksa memakai nama itu. Benda harus berbentuk tertutup (kotak, bola, silinder, torus), bukan lembaran tanpa tebal.

**Benda yang disentuh tokoh tidak pernah kamu gerakkan sendiri.** Jangan menulis `benda.position` atau `benda.rotation` untuk yang dipegang atau dikenakan. Itulah yang dulu membuat kunci melayang menembus kepala dan sepatu tertinggal saat tokohnya lompat. Yang kamu tulis hanya jadwal pemiliknya, di bagian 7.

## 6. Tokoh, jalan, dan muka

```js
const LANGKAH = [...berdiri(V(-1.2, 0, 0), kanan), ...susunLangkah(0.1, [{ dt: 0.24, angkat: 0.07, ayun: 0.22,
  titik: [-0.95, -0.7, -0.45, -0.27, -0.27].map((x) => ({ c: V(x, 0, 0), a: kanan })) }])];

const O = S.aktor('arsy', {
  jalan: jejakan(LANGKAH, { jarak: 0.066 }),
  emosi: [[0, 'curiga'], [W.pegang, 'kaget'], [2.8, 'senang']],
  kunci: [[0.7, 0.4, { gy: -0.45, pitch: 0.16 }]] });      // [mulai, lama, tujuan]
```

- Tiap `titik` adalah satu pendaratan kaki: `c` titik tengah badan di lantai, `a` hadapnya. Dua titik terakhir sama berarti kaki dirapatkan. Panjang langkah anak 0,2 sampai 0,27 m; dewasa 0,35 sampai 0,5.
- Yang diam: `{ tempat: V(1, 0, 0), hadap: -1.2, emosi: [...] }`.
- `kunci` menggerakkan mata (`gx`, `gy`), kepala (`yaw`, `pitch`, `roll`), dan badan (`condong`, `jong`, `puntir`, `berat`). **Geser mata 2 sampai 4 frame sebelum kepala.**
- Mulut bergerak sendiri mengikuti ucapan di episode.
- Lari, loncat, tergelincir, terjang, jatuh, guling, rem: `rangkai` di `engine/motion/aksi.js`, lalu `S.aktor(nama, { aksi: R })`.

Waktu yang enak dibaca: ancang-ancang 0,15 sampai 0,35 dtk; aksi 0,1 sampai 0,3; tahan sesudah kontak 0,2 sampai 0,5; pemulihan 0,3 sampai 0,6.

## 7. Tangan dan benda

### Satu benda, satu jadwal pemilik

`S.gestur.bawa` menulis siapa yang memiliki benda dan kapan berpindah. Mesin menghitung letak benda **sesudah** badan selesai digerakkan, jadi benda menempel di tangan pada frame yang sama, juga saat tokohnya lompat atau berjalan.

```js
S.gestur.bawa(kunci, { letak: [0.12, 0.627, 0.3], putar: [Math.PI / 2, 0, -Math.PI / 2], langkah: [
  { t: 1.1, mulai: 0.5, ambil: [arsy, 1], cara: 'jepit', titik: [0, 0.018, 0] },   // tangan kanan; -1 kiri
  { t: 1.9, ke: { badan: [0.12, 0.05, 0.3] } },                                      // ikut badan; atau titik dunia [x, y, z]
  { t: 2.6, mulai: 2.0, oper: [ibu, 1], cara: 'telapak', lepas: 2.8 },               // dua-duanya memegang sampai 2.8
  { t: 3.4, taruh: [0.5, 0.627, 0.3] } ] });
```

| Langkah | Isi |
| :-- | :-- |
| `ambil: [tokoh, sisi]` | `t` = saat menyentuh, `mulai` = saat tangan berangkat. Cara dua tangan cukup `[tokoh]` |
| `ke` | tiba di sana pada `t`. `dari` = saat berangkat. `dekat: true` bila memang harus sampai ke dekat muka |
| `oper: [tokoh, sisi]` | penerima menyentuh pada `t`, pemberi melepas pada `lepas` |
| `taruh: [x, y, z]` | tiba dan dilepas pada `t`; `putar` = arah saat tergeletak |
| `jatuh: [x, y, z], sampai` | dilepas pada `t`, mendarat pada `sampai`; `jungkir` = jumlah putaran. Untuk jatuh dan dilempar |
| `pakai: [tokoh, bagian]` | menempel di badan |

| `cara` | Untuk |
| :-- | :-- |
| `jepit` | kunci, koin, kertas, pensil. Taruh `titik` di ujung yang dijepit, dan arahkan sisanya ke sisi ibu jari supaya tidak tertutup kepalan |
| `genggam` | gagang, botol, palu, sapu; gagang searah sumbu y benda |
| `jinjing` | ember, tas, lentera; titik nol benda di gagangnya |
| `telapak` | piring, roti; ditadah satu tangan |
| `apit` | kotak, buku; dijepit dua telapak. Satu-satunya cara dua tangan untuk mengangkat dari meja |
| `tadah` | kotak berat, nampan; ditopang dua tangan dari bawah |

- `titik`, `lebar`, dan `r` diukur sendiri dari bentuk bendanya. Isi hanya bila hasilnya kurang pas.
- Benda yang sudah dibawa sejak awal: `letak: { badan: [0, -0.16, 0.28] }`, lalu langkah pertama `{ t: 0, mulai: -1, ambil: ... }`.
- Tanpa `ke`, benda tetap di depan badan pemegangnya, juga saat ia berjalan.
- Jalurnya dibelokkan sendiri menjauhi kepala dan dada pemegangnya, tidak menjauhi orang lain atau perabot. Itu tugasmu, dan pemeriksa akan menahannya.
- Benda panjang yang ujungnya menghadap kamera akan tertutup telapak. Putar supaya sisi panjangnya terlihat.
- Contoh yang bisa dibaca: `scenes/uji-benda/adegan.js`. Itu acuan mesin, bukan adegan untuk disalin.

### Sepatu, topi, tas: yang dikenakan

```js
for (const s of [-1, 1]) S.pakai(S.sepatu(arsy, s, { warna: { sepatu: pal.koral, sol: pal.krem } }), arsy, s < 0 ? 'kakiKiri' : 'kakiKanan');
S.pakai(topi, arsy, 'kepala', { p: [0, 0.27, 0] });
```

- `S.sepatu` membuat sepatu seukuran kaki tokohnya, dan kaki bawaannya disembunyikan selama sepatu dipakai. Jangan membuat sepatu sendiri di atas sepatu bawaan.
- Bagian badan: `kepala badan kakiKiri kakiKanan tanganKiri tanganKanan`. `p` dan `r` dihitung dari pusat bagian itu. Tidak ada jeda dan tidak ada pegas.
- **Belum ada gerak memasukkan kaki ke sepatu atau memasang topi dengan tangan.** Kepala tokoh besar dan lengannya pendek, jadi tangannya akan menembus kepala. Perlihatkan sebelum dan sesudahnya dengan potongan shot.

### Gerak lain yang sudah jadi

```js
S.gestur.serah(A, B, { benda: roti, awal: V(-0.12, 0.95, 0.15), temu: V(0.02, 1.13, 0.15),
  w: { mulai: 0.35, ambil: 0.9, ulur: 1.8, sambut: 2.3, lepas: 2.7, dekap: 3.5 } });            // dua tangan ke dua tangan
S.gestur.tunjuk(O, 1, [2.5, 1.6, 1.5], { mulai: 0.5, sampai: 0.9, lepas: 2, habis: 2.5 });
const buka = S.gestur.buka(O, -1, { sudut: -1.2, pegangan: (q) => gagang(q),
  w: { mulai: 0.3, sentuh: 0.8, terbuka: 1.7, lepas: 2.1 } });                   // pintu.rotation.y = buka(t)
const C = S.aktor('arsy', { ...S.gestur.duduk('arsy', { kursi: [0.45, 0.34, -0.1], w: { mulai: 0.5, selesai: 1.3 } }), emosi: [...] });
```

Hasilnya gerak yang benar, belum tentu akting yang bagus. Bedakan tempo, `emosi`, `kunci`, dan jeda untuk tiap tokoh dan cerita; serah terima yang ragu tidak sama dengan yang bangga.

### Periksa sebelum menggambar

```
node tools/uji_benda.mjs --adegan dapur --lakon ambil-kunci
```

Setiap frame diperiksa: benda menembus badan, set, atau benda lain; badan menembus set atau badan sendiri; benda melayang, tergelincir, atau meloncat saat berpindah tangan. `pratinjau` menjalankannya lagi dan **menahan** shot yang gagal sebelum digambar.

Bila sentuhan itu memang disengaja, misalnya tidur di bantal atau berpelukan, tulis di lakonnya beserta alasannya, sesempit mungkin:

```js
boleh: [{ a: 'kepala arsy', b: 'bantal', sebab: 'kepala tenggelam di bantal empuk', dari: 1, sampai: 3 }]
```

Jangan memakai `boleh` untuk meloloskan cacat. Benda yang memang terbang sendiri: `S.benda(..., { terbang: true })`.

### Menulis sendiri

`O.tangan = [kiri, kanan]`, masing-masing fungsi waktu; untuk melambai, menutup muka, bersandar. Bukan untuk memegang benda.

- `S.raih(a, b, u)` berpindah antara dua sikap dengan lengkung ke atas, supaya tidak memotong bibir meja. `S.campurTangan(a, b, u)` lurus.
- `O.gantung(t, [x, y, z])` memberi titik yang ikut badan, dihitung dari tengah bahu.
- **`O.arah()` hanya memberi arah sepanjang 1.** Untuk menggeser sekian meter pakai `S.geser`.
- Periksa angka sesudah render: `tangan` (mm dari tujuan) mendekati 0, `sendi` (derajat lewat batas) 6 ke bawah.
- Dua orang yang saling memberi: jarak badan ke badan kira-kira 1 m, benda di tengah.
- Tangan tidak sampai? Dekatkan tokohnya atau turunkan bendanya. Jangan memanjangkan lengan.

## 8. Kamera

```js
kamera: {
  luas:  { ukuran: 'luas',   di: () => ({ pos: V(0.2, 1.5, 6.2), lihat: V(-0.3, 1, 0), fov: 34 }) },
  dekat: { ukuran: 'sedang', di: (t) => ({ pos: V(1.95, 1.22, lerp(1.55, 1.4, halus(t, 2, 4))), lihat: V(-0.2, 1, 0), fov: 34 }) } }
```

| Tujuan | Awal yang aman |
|---|---|
| Tempat dan jarak antarorang | `luas`, 5 sampai 8 m, fov 32 sampai 40 |
| Aksi tangan dan muka | `sedang`, 2 sampai 3 m, fov 32 sampai 36, serong 30 sampai 50 derajat |
| Reaksi | `dekat`, 1,4 sampai 2 m, setinggi mata tokoh |
| Tertekan atau kecil | kamera tinggi; berkuasa: rendah |

- Tetap di satu sisi garis pandang dua tokoh. Dua sudut berurutan berbeda sedikitnya 30 derajat atau jelas berbeda ukuran.
- Layarnya tegak: susun jauh-dekat dan tinggi-rendah, bukan melebar.
- Kepala jangan menyentuh tepi. Bawah 20% dan atas 12% sering tertutup antarmuka aplikasi.
- Benda depan memakai `S.depan` dengan `S.diLayar` supaya menempel di tepi gambar, tidak menutupi muka.

Sudutnya tidak ketemu? `node tools/cari_kamera.mjs` mengukur ratusan calon dalam beberapa detik; lihat [PRODUKSI-CEPAT.md](PRODUKSI-CEPAT.md).

## 9. Cahaya

Siang punya lima waktu, dipilih dengan satu kata di `adegan({ waktu: 'pagi' })` atau di satu lakon: `sore` (bawaan), `pagi`, `siang`, `senja`, `mendung`. Pilih menurut cerita, dan jangan mengulang waktu yang sama di dua episode berurutan tanpa alasan. `cahaya.siang` masih bisa mengubah rinciannya.

```js
lakon: { nyala: { malam: 1, dalam: true, cahaya: { malam: { vinyet: 0.4 } }, ... } }
return (t) => { S.T.lampuTetap([{ p: V(0.4, 1.9, -0.6), warna: '#ffb060', kuat: 1.5 }]); };   // paling banyak 5
```

`S.T.sorot(V)` memusatkan bayangan; arahkan ke tempat tokoh berdiri. Lampu cerita yang bergerak: `S.T.u.uP.value.copy(titik)` dan `S.T.u.uPi.value = kuat`. Peralihan siang ke malam di tengah lakon: panggil `S.T.malam(0..1)` di fungsi waktu, dan isi `S.info.malam` dengan nilai yang sama.

## 10. Dunia yang hidup

`S.tiap((t) => ...)` untuk apa pun yang bergerak sendiri. Pakai angin yang sama untuk rambut, kain, dan daun: `S.info.angin = V(0.2, 0, 0.1)`. Semua gerak dihitung dari `t`. **Dilarang** `Math.random`, `Date.now`, dan nilai yang bertambah tiap frame; untuk acak pakai `rng(benih)`. Daun di `pohon`, `semak`, dan `rumput` sudah mengikuti `info.angin` sendiri.

`S.hidupkan({ burung, warga, asap, jemuran, serpih })` menyalakan kehidupan latar yang umum. Pilih satu atau dua yang punya sebab.

## 11. Daftarkan dan lihat

    node tools/daftar_adegan.mjs --id <tempat>
    node tools/draft.mjs --adegan scenes/<tempat>/stage.js --varian scenes/<tempat>/varian.js --vf "<lakon>-<kamera>:0,24,48" --s 6 --k 0.45 --out cache/lihat

Buka tiap gambar dan tanyakan:

- [ ] Kalimatnya terbukti di gambar ini, tanpa membaca naskah?
- [ ] Kaki menapak, tidak melayang atau tenggelam?
- [ ] Tangan benar-benar menyentuh, jari menutup, benda tidak tembus badan?
- [ ] Mata melihat benda atau orang yang dimaksud?
- [ ] Muka terbaca, tidak tertutup tangan, rambut, atau benda depan?
- [ ] Ruangnya utuh, atau hanya dinding di belakang tokoh?
- [ ] Ada sebab untuk tiap cahaya dan tiap benda?
- [ ] Siluetnya terbaca di lebar 180 piksel?

Untuk kontak tangan, jatuh, dan serah terima, periksa frame berurutan sebelum dan sesudahnya, bukan satu gambar.

## 12. Bila mesin belum bisa

Perluas mesinnya; jangan ganti ceritanya diam-diam.

1. Tulis di `kebutuhanBaru.kemampuanMesin`: apa yang harus terlihat dan kenapa.
2. Tempatkan menurut jenisnya:

| Kebutuhan | Tempat |
|---|---|
| Perabot atau bangunan umum | `engine/world/perangkat.js` |
| Benda khusus satu cerita | di `adegan.js` episode itu |
| Gerak badan baru | `engine/motion/` |
| Pose tangan, muka, rambut, pakaian | `engine/characters/` |
| Air, api, asap, listrik | `engine/fx/` |
| Bunyi | `engine/audio/katalog.json` dan `sintesis.py` |

3. Buat sebagai fungsi murni dari waktu, tanpa isi cerita.
4. Buat contoh terkecil yang menguji masalahnya, lihat gambarnya, lalu tambah tes di `tests/unit/`.
5. Pastikan kemampuan lama tetap jalan: `npm test`.
6. Catat di `CHANGELOG.md` dan `docs/API.md`.
