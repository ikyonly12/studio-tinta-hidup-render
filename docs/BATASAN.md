# Batasan

Diperbarui untuk versi di [VERSION](../VERSION). Sampaikan yang relevan kepada pengguna; jangan menjanjikan yang belum ada.

## Belum ada

- Mesin suara manusia. Suara diimpor.
- Penyelarasan fonem. Gerak mulut adalah perkiraan.
- Kartu tiga misi di dalam episode. Penggambarnya ada (`tools/kartu.py`), sambungannya ke `episode.json` belum.
- Judul atau tulisan bebas di layar. Teks hanya mengikuti ucapan.
- Air dalam, kerumunan yang berakting, kendaraan, dan hewan selain kucing serta burung. Bangun bila cerita membutuhkannya.

## Ada, tetapi belum terbukti

- Suara buatan mesin suara pernah dipakai untuk satu episode menurut audit produksi. Penulis paket sendiri baru menguji dengan dengungan pengganti, dan rekaman suara manusia belum dicoba.
- Render lewat GitHub Actions: pernah selesai untuk satu episode menurut audit yang sama; versi 1.1.0 sampai 1.3.0 belum dijalankan di sana.
- Sasaran 40 sampai 60 menit per episode (60 sampai 75 bila semua tempat baru). Belum pernah diukur pada episode utuh.
- Penghematan waktu dari sampel hemat di GitHub. Mutunya dibandingkan di satu komputer; waktunya di mesin tanpa kartu grafis belum diukur.
- Ukuran 1080x1920 untuk satu episode penuh.
- Linux dan macOS.
- Perubahan versi 1.1.0 sampai 1.3.0 pada episode sungguhan. Yang diuji baru episode kecil 4 shot.

## Lemah

- Bunyi langkah kucing kurang meyakinkan.
- Rentang keras-pelan musik di adegan kejar masih sempit.
- Transisi dua gambar tidak didukung di Actions.
- Pemeriksaan kemiripan adegan membandingkan **kode**, bukan gambar. Adegan yang ditulis ulang tetapi tampak sama tetap harus ditangkap mata.
- Pemeriksa tembus menghitung badan sebagai tabung dan bulatan, dan benda menurut bentuk aslinya. **Rambut, kerah, syal, rok, dan pakaian longgar tidak diukur.** Tembus tipis sampai kira-kira 1 sampai 2 cm dianggap sentuhan. Set hanya diukur terhadap bentuk yang tertutup.
- Yang dinilai hanya frame yang terlihat kamera. Benda lunak (kain, tali, adonan) tidak ikut berubah bentuk saat dipegang.
- Belum ada gerak memakai sepatu, topi, atau baju di depan kamera; pakai potongan shot.
- Jalur benda hanya menghindari kepala dan dada pemegangnya. Orang lain dan perabot ditahan pemeriksa, tidak dihindari sendiri.
- Adegan gaya lama tanpa `S.benda` dilewati pemeriksa ini dan ditandai `LEWAT`.
- Mesin mengukur bahwa benda bukti yang **bernama** ada di layar dan tidak tertutup bangunan, tangan, atau badan. Tubuh dihitung sebagai bentuk sederhana, jadi angkanya mendekati, bukan tepat; pakaian longgar dan rambut tidak ikut. Ia tidak mengukur benda di dalam `S.set` atau apakah kejadiannya dimengerti.
- `cari_kamera` menilai keterbacaan, bukan keindahan atau maksud cerita. Bangunan ikut dihitung sebagai penghalang; susunan gambarnya tidak dinilai, dan ia tidak tahu di mana set berakhir. Periksa tepi gambarnya; bila set habis di sana, perpanjang dindingnya atau geser arah lihatnya.
- `S.gestur` memberi gerak dasar yang benar. Watak tokoh tetap harus ditulis.
