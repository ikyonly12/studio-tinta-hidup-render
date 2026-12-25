# Tokoh

## Arsy

Tokoh utama seri dan satu-satunya yang wajib sama di semua episode. Data: `anak` di `styles/style-03/style.json`, sosok `kacang`.

| Tetap | Boleh berubah bila cerita memintanya |
|---|---|
| bentuk kepala, mata, hidung, kuncir berujung koral | keadaan: basah, kotor, kusut, lelah |
| kulit, warna mata, warna rambut | benda yang dibawa |
| jaket toska, aksen koral dan mustar | pakaian khusus, **dengan izin pengguna** |
| skala 0,88 dan umur anak | kuncir lepas, hanya saat ia benar-benar sedih |

Lembar acuan: `contoh/lembar/`. Pakai untuk membandingkan identitas, bukan sebagai pose yang disalin.

    tokoh: { arsy: { dari: 'anak', sebutan: 'Arsy' } }

Nama rig-nya menjadi `kuas-arsy`.

## Pemeran baru

Ubah bentuk dulu, baru warna. Tokoh yang hanya beda warna tidak terbaca di ukuran kecil.

```js
tokoh: {
  tukang: {
    dari: 'dewasa', sebutan: 'Tukang kunci', gender: 'laki-laki', umur: 'tua',
    skala: 0.94,
    sosok: { dari: 'jangkung', rambut: 'pendek', kepala: { hx: 0.15, hy: 0.18 }, badan: { hx: 0.23 }, muka: { alisTebal: 1.4 } },
    siang: { rambut: '#d9cbb8', jaket: '#4a5a3c', celana: '#6b4a34' },
    malam: { rambut: '#b8bce0', jaket: '#4a6a88', celana: '#4a3f78' }
  }
}
```

Hanya bidang yang ditulis yang berubah; sisanya mengikuti `dari`. `gender` (`laki-laki`, `perempuan`) dan `umur` (`anak`, `dewasa`, `tua`) dipakai untuk mencocokkan suara.

| Bidang `sosok` | Arti |
|---|---|
| `tinggi`, `pinggul`, `kaki [paha, betis]`, `lengan [atas, bawah]` | ukuran dalam meter. `pinggul` harus mendekati jumlah `kaki` |
| `badan { h, hx, hz }` | tinggi, setengah lebar, setengah tebal |
| `bahu [x, y, z]`, `leher [r, panjang]`, `tangan` | letak bahu, leher, skala tangan |
| `kepala { hx, hy, hz }`, `muka { ex, ey, a, b, my, w }` | bentuk kepala; jarak, tinggi, lebar, dan bukaan mata; letak mulut |
| `rambut` | `bob`, `jabrik`, `kepang`, `sanggul`, `pendek` |
| `rok`, `selendang`, `syal`, `lengkung` | bagian tambahan dan kebungkukan |

Warna: `kulit hidung iris rambut ujung jaket saku aksen aksen2 celana rok sepatu sol anting pipi`.

Perubahan besar (topi, seragam, kursi roda, hewan bicara) memerlukan geometri baru: tempelkan benda pada badan lewat `O.gantung(t, [x, y, z])`, atau tambah bagian di `engine/characters/`.

## Periksa tokoh sebelum dipakai

    node tools/lembar_tokoh.mjs --adegan <tempat> --tokoh <nama> --wajah netral,senang,takut,teriak

- [ ] Dikenali dari siluet saat gambarnya 180 piksel
- [ ] Sah dari empat arah; hidung dan rambut masuk akal dari samping
- [ ] Umur dan gendernya terbaca tanpa penjelasan
- [ ] Tidak menyerupai Arsy, dan tidak menyerupai tokoh kreator lain
- [ ] Muka terbaca di siang dan malam

Kirim lembar ini ke pengguna bila tokohnya akan muncul lebih dari sekali.
