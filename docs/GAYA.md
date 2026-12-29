# Gaya: Tinta Hidup

Gambar tinta yang punya volume. Dikenali dalam dua detik dari garis terung tebal-tipis, bayangan berwarna berarsiran kuas, dan ruang yang menumpuk ke atas. Angka pasti ada di `styles/style-03/style.json` dan `engine/characters/kuas.js`.

## Lima ciri wajib

1. Garis tebal-tipis berwarna terung `#2b1636`, bukan hitam.
2. Bayangan berwarna dengan tepi arsiran kuas, bukan abu-abu dan bukan gradasi lembut.
3. Kepala berbentuk khas per tokoh, bukan bola.
4. Ruang berlapis dan memakai tinggi layar.
5. Tokoh bervolume, sah dilihat dari depan, samping, belakang, atas, dan bawah.

## Lima larangan

1. Tekstur kayu boneka, sendi peluru, dan kampung di atas air: itu gaya lain.
2. Kepala bola bergaris hitam sama tebal.
3. Lengan selang tanpa siku; pergelangan yang terpuntir.
4. Teks putih tebal bergaris hitam.
5. Meniru karakter, dunia, atau tulisan milik kreator lain.

## Bentuk tubuh

| Sosok | Tinggi (m, sebelum skala) | Kepala banding tinggi | Dibaca sebagai |
|---|---|---|---|
| `kacang` (Arsy) | 1,52 | sekitar 1/3 | anak; pipi lebih lebar dari dahi |
| `bocah` | 1,58 | sekitar 1/4 sampai 1/3 | anak laki-laki, badan kotak ramping |
| `ibu` | 1,80 | sekitar 1/5 | perempuan dewasa, rok lebar, kepang |
| `jangkung` | 1,98 | sekitar 1/5 | laki-laki dewasa, bahu lebar |
| `nenek` | 1,50 | sekitar 1/4 | tua, bungkuk, sanggul putih |

- Tokoh utama anak-anak. Yang jangkung hanya orang dewasa, dan **anatomi wajahnya harus wajar**: tempurung membulat, tulang pipi titik terlebar, rahang menyempit, mata di tengah tinggi kepala, leher menyambung ke bahu. Kepala kotak tidak dipakai (`sabun` ada di kode sebagai percobaan lama; jangan dipakai).
- **Mata:** kelopak atas satu sapuan tebal, iris besar berwarna dengan satu takik cahaya.
- **Mulut:** bentuk pendek, lebarnya paling banyak kira-kira sepertiga muka; terbuka mengikuti bunyi.
- **Tangan:** ibu jari dan tiga jari gemuk. Batas pergelangan dijaga `engine/characters/pergelangan.js`; lewat dari batas dilaporkan sebagai `sendi`.
- **Pakaian:** bentuk besar dan sederhana, 1 warna utama, 1 warna saku, 1 aksen.
- **Umur dan gender** dibaca dari proporsi, bahu, rambut, dan potongan baju bersama-sama.
- **Kulit** beragam, sawo matang sampai langsat. Tidak pernah putih kertas.

## Warna

| Peran | Siang | Malam |
|---|---|---|
| Langit | gading `#ffe7b0` ke persik `#f9b48c` | `#1d2467` ke `#5b57b5` |
| Koral | `#e8694a` | `#d9506a` |
| Mustar | `#f0b23e` | `#c98a5a` |
| Toska | `#2a8c8a` | `#3a7fb0` |
| Krem | `#fbeed2` | `#8fa0e0` |
| Garis | `#2b1636` | `#17123f` |
| Cahaya cerita | `#fff0a0` | `#ffd98a` |

Satu adegan memakai 2 warna besar, 1 pendukung, dan 1 aksen untuk benda cerita. Benda cerita satu-satunya yang boleh paling terang. Muka teduh tetap terbaca: nada kulit paling gelap kira-kira 55% dari nada terangnya.

## Dua tampilan cahaya

- **Siang (0):** sore gading, cahaya dari kiri atas, arsiran kuas.
- **Malam atau tegang (1):** tinta terbatas, titik raster, cahaya dari benda cerita.

`malam` boleh bernilai di antara 0 dan 1 untuk peralihan yang terjadi di dalam cerita.

| Keadaan | Cara |
|---|---|
| Pagi | `waktu: 'pagi'`: langit hijau pucat, cahaya rendah dari kanan |
| Siang terik | `waktu: 'siang'`: langit toska, bayangan pendek |
| Sore | bawaan |
| Senja | `waktu: 'senja'`: langit ungu ke jingga, cahaya rendah |
| Mendung | `waktu: 'mendung'`: kabut dekat, warna teduh lebih rata |
| Malam | `malam: 1`, satu sampai lima lampu tetap |
| Hujan | `hujan()` dari `engine/fx/tinta-fx.js`, `info.mendung` 0,6 ke atas, permukaan atas lebih gelap |
| Kabut | `cahaya.<tampilan>.kabut.pekat` naik, latar disederhanakan |
| Dalam ruang | `dalam: true`, cahaya masuk lewat bukaan yang memang ada |

Tiap cahaya punya sumber yang ada di dunia: matahari, jendela, lampu, api, layar. Lampu yang terlihat dan titik `lampuTetap` harus di tempat yang sama.

## Ruang

Satu dunia, bukan satu dinding di belakang tokoh. Minimal: lantai, dua bidang yang saling bertemu, sesuatu di depan, dan sesuatu yang jauh. 

**Kedalaman ditulis dengan tinta, bukan dengan buram atau pendar:**

- Garis menipis menurut jarak.
- Celah dan titik tumpu mengumpulkan tinta; sapuannya menempel di benda saat kamera bergerak.
- Tepi luar menipis dan menangkap cahaya, hanya sebagian, seperti cat yang aus.
- Yang jauh kehilangan pekat warna, lalu memudar mulai dari bawah.
- Bidang besar tidak pernah satu nada, tetapi tetap lebih tenang daripada tokoh.

Semua itu otomatis. Jangan menambah cahaya berkas, pendar, atau kilau logam realistis.

Garis dunia lebih tipis daripada garis tokoh; yang jauh memudar ke warna langit. Kota bertangga adalah **contoh** lingkungan gaya ini, bukan satu-satunya tempat.

Dunia hidup dari hal yang punya sebab: kain tertiup angin yang sama dengan rambut, uap dari panci, burung yang terbang karena bunyi, warga yang mengerjakan sesuatu. Latar tidak boleh lebih ramai daripada tokoh.

## Gerak

- 24 gambar per detik, tidak dibuat patah-patah.
- Persiapan, aksi, kontak, pemulihan. Mata mendahului kepala, kepala mendahului badan.
- Lentur: badan meregang saat cepat dan memadat saat mendarat, paling jauh sekitar 25%.
- Kaget menebalkan sikap sesaat. Tanpa sebab, badan tenang tetapi tetap bernapas dan berkedip.
- Gerak cepat memakai sapuan kuas (`sapuan`), bukan bayangan dobel.

## Teks

Satu frasa, huruf terung di atas kertas sobek krem, kata muncul mengikuti ucapan. Letaknya dipilih `tools/tata_teks.mjs` supaya tidak menutupi muka, tangan, atau benda.

## Benar dan salah

| Benar | Salah |
|---|---|
| Arsy mendekap toples; bayangan ungu berarsiran di sisi kanan, garis luar lebih tebal di sisi teduh | Muka rata tanpa sisi teduh, garis hitam sama tebal |
| Dapur dilihat dari pintu: lantai, meja, jendela, panci beruap, orang di ruang sebelah | Satu dinding dapur di belakang tokoh yang menghadap kamera |
| Jari menutup tutup toples dan bahunya ikut turun | Tangan berhenti 5 cm dari benda, bendanya bergerak sendiri |
| Malam: lampu warung menerangi pipi, langit bertitik raster | Gambar siang yang digelapkan |
| Orang dewasa jangkung dengan rahang dan leher wajar | Kepala persegi di atas badan panjang |
