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

## 5. Properti

```js
const kotak = S.benda((k) => papan(k, { p: [0, 0, 0], u: [0.14, 0.14, 0.14], w: pal.koral }), { jari: 0.1 });
```

Titik `(0, 0, 0)` benda diletakkan di tempat ia **dipegang**, supaya posisi benda dan posisi tangan memakai angka yang sama. Benda selalu punya pemilik: meja, lalu tangan, lalu meja lagi. Perpindahannya terjadi tepat di titik kontak.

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

`O.tangan = [kiri, kanan]`, masing-masing fungsi waktu. Bawaannya mengayun bebas.

```js
const letak = (t) => diMeja.clone().lerp(O.gantung(t, [0, 0, 0.3]), halus(t, W.angkat, W.puncak));
const pg = (s) => (t) => S.campurTangan(
  O.bebas(t, s),                                                    // sebelum
  S.pegang(O, t, s, { p: S.geser(O, t, letak(t), s * 0.07, 0, 0), r: 0.012, dari: [-s, 0, 0.05], arah: [0, 0.15, 1], lekuk: 0.5 }),
  halus(t, W.raih, W.pegang));                                      // 0 bebas, 1 memegang
O.tangan = [pg(-1), pg(1)];
return (t) => { kotak.position.copy(letak(t)); kotak.rotation.y = O.P(t).hadap; };
```

- `dari` adalah arah telapak menghadap, `arah` adalah arah jari, keduanya menurut badan tokoh.
- `O.gantung(t, [x, y, z])` memberi titik yang ikut badan, dihitung dari tengah bahu. Pakai untuk benda yang dibawa.
- **`O.arah()` hanya memberi arah sepanjang 1.** Untuk menggeser sekian meter pakai `S.geser`.
- Periksa angka sesudah render: `tangan` (mm dari tujuan) mendekati 0, `sendi` (derajat lewat batas) 6 ke bawah.
- Dua orang yang saling memberi: jarak badan ke badan kira-kira 1 m, benda di tengah. Telapak yang menghadap ke samping (`dari: [-s, 0.25, 0.1]`) hampir selalu wajar; telapak penuh ke atas dengan siku lurus melewati batas sendi.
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

## 9. Cahaya

```js
lakon: { nyala: { malam: 1, dalam: true, cahaya: { malam: { vinyet: 0.4 } }, ... } }
return (t) => { S.T.lampuTetap([{ p: V(0.4, 1.9, -0.6), warna: '#ffb060', kuat: 1.5 }]); };   // paling banyak 5
```

`S.T.sorot(V)` memusatkan bayangan; arahkan ke tempat tokoh berdiri. Lampu cerita yang bergerak: `S.T.u.uP.value.copy(titik)` dan `S.T.u.uPi.value = kuat`. Peralihan siang ke malam di tengah lakon: panggil `S.T.malam(0..1)` di fungsi waktu, dan isi `S.info.malam` dengan nilai yang sama.

## 10. Dunia yang hidup

`S.tiap((t) => ...)` untuk apa pun yang bergerak sendiri. Pakai angin yang sama untuk rambut, kain, dan daun: `S.info.angin = V(0.2, 0, 0.1)`. Semua gerak dihitung dari `t`. **Dilarang** `Math.random`, `Date.now`, dan nilai yang bertambah tiap frame; untuk acak pakai `rng(benih)`.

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
