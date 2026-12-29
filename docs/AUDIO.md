# Suara

Bunyi ditulis dari naskah, bukan ditempel di akhir. Musik berubah karena ceritanya berubah.

## Ucapan

Mesin suara pilihan pengguna adalah **ElevenLabs** (`eleven_v4`, Indonesia dan Inggris). Tiap ucapan memakai kredit, jadi **minta izin dengan menyebut jumlahnya** sebelum mengirim. Rekaman sendiri tetap bisa dipakai.

### ElevenLabs

Sekali saja di komputer ini: `npx -y @elevenlabs/cli@latest onboard init`, lalu ikuti petunjuknya. Pengguna menyetujui di browsernya sendiri. Kuncinya masuk ke `.env`. Jangan membuka, mencetak, meminta, atau menyalin kunci itu, dan jangan memasukkannya ke Git.

```json
"cast": [ { "id": "arsy", "rig": "kuas-arsy", "engine": "elevenlabs", "preset": "Ryan", "language": "id", "temperature": 0.6, "seed": 1 } ]
```

    python -m engine.audio.elevenlabs --daftar --bahasa id                    suara di akun, gratis
    python -m engine.audio.elevenlabs --episode <id>                          hitung kredit, tidak mengirim
    python -m engine.audio.elevenlabs --episode <id> --baris l01 --pakai-kredit   contoh satu kalimat
    python -m engine.audio.elevenlabs --episode <id> --pakai-kredit --pilih   buat semua dan pasang

- Contoh di atas hanya memperlihatkan bentuknya. Suara tiap tokoh dipilih pengguna sesudah mendengar contoh, lalu tidak diganti antar-episode.
- `preset` adalah nama di `engine/characters/profil.json`. Suara lain dari `--daftar` ditambahkan di sana: `"elevenlabs/<Nama>": { "gender", "umur", "bahasa", "id" }`.
- `temperature` 0 sampai 1: makin besar makin ekspresif dan makin tidak stabil. Narator sekitar 0.3, tokoh sekitar 0.6.
- Cara bicara ditulis di baris: `"delivery": ["whispers"]`, `["excited"]`, `["sighs"]`. Tidak tampil di teks layar. Jangan menulis kurung siku di `text`.
- Teks dan setelan yang sama tidak dibayar dua kali. Kurang cocok: `--seed 2`. Yang sudah terpasang di `audio/selected` dipindahkan dulu, tidak ditimpa.
- Gerak mulut memakai waktu tiap huruf dari mesinnya. Bunyinya tetap ditafsirkan dari ejaan; periksa M, B, P di gambar.
- `ElevenLabs menolak (401)`: kunci lama tertinggal atau salah. `npx -y @elevenlabs/cli@latest onboard check --env-path .env`.

### Rekaman sendiri

    python -m engine.audio.rekaman --episode <id> --baris l01 --berkas suara.wav --bahasa id
    node tools/direct.mjs --episode <id>

- Satu berkas per ucapan: WAV, MP3, M4A, atau format lain yang dibaca FFmpeg. Lebih baik WAV 48 kHz tanpa musik dan gema.
- Berkas kompresan di bawah 64 kbit/dtk (Opus: 24) ditolak: sesudah dikeraskan, cacatnya terdengar. Minta berkas asli. Bila hanya itu yang ada dan pengguna menerimanya, tambah `--terima-rendah`.
- Kerasnya ucapan disamakan antar-tokoh dan antar-rekaman saat dicampur, dihitung dari bagian yang berbunyi. `gainDb` pada baris hanya untuk sengaja berbisik atau berteriak.
- Kunci suara dan temponya **sebelum** menggambar semua shot; `pratinjau --set`, `pratinjau --semua 1`, dan `animatic` menahan episode yang masih memakai suara pengganti. Contohkan satu kalimat tiap tokoh kepada pengguna dulu.
- Satu rekaman panjang dipotong per baris dengan `python -m engine.audio.potong`; bentuk berkas batasnya di awal `engine/audio/potong.py`.
- Hanya memakai rekaman yang pengguna punya haknya. Jangan meniru suara orang nyata tanpa izin orang itu.

Sebelum ada rekaman, pakai dengungan pengganti untuk mengatur waktu:

    python -m engine.audio.suara --episode <id> --baris l01 --mesin uji --preset tinggi --pilih

Sesudah rekaman masuk, panjang shot mengikuti rekaman. Jalankan ulang `direct`, `pratinjau`, dan `animatic`.

### Mencocokkan suara

| Tokoh | Cari |
|---|---|
| Arsy | suara anak, cepat, yakin; makin pelan saat sedih |
| Anak lain | jelas berbeda tinggi atau temponya dari Arsy |
| Dewasa | cocok gender dan ukuran badan; tidak semuanya berat |
| Tua | tempo lebih lambat, napas terdengar |
| Narator | tenang, dekat, tidak menyerupai tokoh mana pun |

Gender dan umur rig tercatat di adegan. Mesin menolak gender yang tidak cocok; umur dan watak dinilai telinga.

### Gerak mulut

Disusun dari ejaan Indonesia yang disebar ke bagian yang berbunyi. Rekaman bahasa lain perlu `--bahasa en --kamus kamus.json`, isinya bunyi tiap kata: `{ "drum": "TD R AX MBP" }`. Kelas: `AA EH IY OH UW AX MBP FV L SZ SH TD KG R WQ`. Tanpa kamus, mulut hanya mengikuti kerasnya suara. Semua ini **perkiraan**; periksa penutupan bibir pada M, B, P di gambar.

## Merancang musik dan efek

1. `node tools/direct.mjs --episode <id>`
2. `node tools/rancang_bunyi.mjs --episode <id>` mencetak lembar cue, daftar **terlihat tetapi bisu**, dan draf `score`. Drafnya titik awal, bukan hasil.
3. Jawab dulu: apa yang tokoh inginkan dan kapan ia tahu berhasil; di detik berapa keadaan berubah; satu kejadian mana yang paling penting; apa yang terdengar di tempat ini tanpa musik.
4. Tulis `score`, `ambience`, dan `events`, lalu ulangi langkah 1.
5. `python -m engine.audio.mix --episode <id> --out cache/mix-<id>` dan dengarkan.

```json
"score": {
 "key": "D",
 "sections": [
  { "from": "s010", "mood": "riang", "energy": [0.3, 0.45], "theme": "buka", "why": "Ia yakin urusannya cepat" },
  { "from": { "shot": "s020", "at": "terkunci.klik" }, "mood": "cemas", "energy": [0.35, 0.5], "theme": "tidak", "why": "Pintunya terkunci dan ia sendirian" }
 ],
 "hits": [ { "shot": "s020", "at": "terkunci.klik", "do": "henti", "why": "Dunia ikut berhenti bersamanya" } ]
}
```

| `mood` | Saat |
|---|---|
| hangat, haru, lega | percaya, dekat tanpa kata, masalah selesai |
| riang, jahil, penasaran | berangkat, lawan yang lucu, mencari tahu |
| kejar, tegang, cemas | bergerak cepat, waktu menyempit, ragu |
| melayang, sepi, kalah | waktu melambat, menunggu, kalah dengan senyum |

`do`: `hentak naik gantung henti turun mekar jenaka lega`. `theme` (lagu Arsy): `buka` atau `potong` di awal, `tanya` di tengah, `utuh` atau `jawab` **hanya** sesudah masalahnya selesai, `tidak` bila gambar atau ucapan memimpin.

## Aturan

1. **Jangan mengulang.** Tidak ada babak lebih dari 14 detik, dan tidak ada dua babak berurutan dengan rasa serupa. Jangan menyalin `score` episode lain.
2. **Tenaga punya bentuk**: naik ke kejadian terbesar, lalu jatuh.
3. **Diam itu bunyi.** Sedikitnya satu jeda di dekat kejadian terbesar.
4. Paling banyak satu hit tiap 1,6 detik rata-rata, dan hanya satu yang paling kuat.
5. Lucu: musik berhenti dulu, lelucon menyusul. Haru: kurangi alat.
6. **Urutan prioritas: ucapan, efek yang membawa cerita, foley, suasana, musik.**
7. Semua kontak yang terlihat berbunyi: kaki, tangan, kain, pintu, air. Yang sengaja bisu dicatat di `note`.
8. Bunyi yang bersumber di dunia (radio, lonceng) harus punya sumber yang terlihat atau pernah terlihat, dan berubah bila kamera menjauh.
9. Jarak kamera dan ruang dalam mengatur keras dan gema secara otomatis.
10. Efek yang tenggelam diangkat otomatis, paling banyak 8 dB. Bila masih tenggelam, kurangi musiknya.

## Bunyi yang tersedia

- `assets/shared/bunyi/bank.json`: rekaman nyata untuk langkah, kain, pintu, kucing, air, hujan, angin, guntur. Utamakan untuk benda nyata.
- `engine/audio/katalog.json`: bunyi dari rumus. Cocok untuk bunyi khayal dan transisi.

Bila bunyi yang dibutuhkan tidak ada: buat dari rumus di `engine/audio/sintesis.py` dan daftarkan di `katalog.json`, atau minta rekaman berlisensi jelas kepada pengguna lalu catat di `assets/licenses.csv`. Jangan mengganti dengan bunyi yang "mirip" bila penonton akan salah mengira kejadiannya.

## Target

| Ukuran | Target |
|---|---|
| Kenyaringan | -16 LUFS, selisih paling banyak 1 |
| Puncak | -1 dBTP atau lebih rendah |
| Format | 48 kHz stereo |

## Periksa

- [ ] `node tools/uji_sambungan.mjs --episode <id>`: ucapan yang memotong cut dan bunyi yang lepas dari gambar
- [ ] `python tools/qc_master.py --episode <id> --file <mp4>`: jalur suara, lama, kenyaringan, puncak
- [ ] Awal dan akhir tiap kata tidak terpotong
- [ ] Bunyi kontak jatuh di frame kontaknya
- [ ] Diputar di speaker ponsel: semua kata terdengar
- [ ] Dengarkan tanpa melihat gambar: perubahan ceritanya masih terasa

Angka membuktikan ukuran, bukan keindahan. Musik dan akting suara dinilai telinga manusia.
