# Batasan

Diperbarui untuk versi di [VERSION](../VERSION). Sampaikan yang relevan kepada pengguna; jangan menjanjikan yang belum ada.

## Belum ada

- Mesin suara manusia. Suara diimpor.
- Penyelarasan fonem. Gerak mulut adalah perkiraan.
- Judul atau tulisan bebas di layar. Teks hanya mengikuti ucapan dan kartu misi.
- Air dalam, kerumunan yang berakting, kendaraan, dan hewan selain kucing serta burung. Bangun bila cerita membutuhkannya.

## Ada, tetapi belum terbukti

- ElevenLabs: daftar suara dan kuncinya sudah diuji ke layanan sungguhan. Pembuatan ucapannya baru diuji dengan jawaban tiruan; suara, waktu huruf, dan gerak mulut yang sebenarnya belum didengar atau dilihat.
- Suara buatan mesin suara pernah dipakai untuk satu episode menurut audit produksi. Penulis paket sendiri baru menguji dengan dengungan pengganti, dan rekaman suara manusia belum dicoba.
- Render lewat GitHub Actions: pernah selesai untuk satu episode menurut audit yang sama; 1.4.0 dijalankan penulis untuk episode uji 4 shot (226 frame, 4 sampel, 20 shard) sampai master lulus `qc_master`. Episode penuh dengan sampel penuh belum.
- Pemeriksa cerita, buku seri, papan sketsa, `status`, kartu misi, dan `reveal`: diuji dengan data uji, belum pada episode sungguhan.
- Sasaran 40 sampai 60 menit per episode (60 sampai 75 bila semua tempat baru). Belum pernah diukur pada episode utuh.
- Penghematan waktu dari sampel hemat di GitHub. Mutunya dibandingkan di satu komputer; waktunya di mesin tanpa kartu grafis belum diukur.
- Tampilan 1.6.0 pada episode utuh dan di GitHub Actions. Yang diuji: gambar diam di tiga tempat, lima waktu, dan klip 10 detik.
- Ukuran 1080x1920 untuk satu episode penuh.
- Linux dan macOS.
- Perubahan versi 1.1.0 sampai 1.4.0 pada episode sungguhan. Yang diuji baru episode kecil 4 shot.

## Lemah

- Tanah berupa bidang datar bertingkat; lereng halus belum ada. Warna pantulan hanya mengenai tokoh, tidak mengenai bangunan. Bekas aus di titik pegang dan pergantian musim harus dibuat sendiri.
- Tepi bayangan benda kecil terlihat berundak pada gambar yang sangat dekat.

- Pemeriksa cerita membandingkan **kata**. Ia menangkap isian kosong, salinan, dan pengulangan; ia tidak tahu apakah ceritanya lucu, masuk akal, atau menyentuh, dan kalimat yang ditulis ulang dengan kata lain lolos.
- Kartu digambar di atas video, tidak berada di dunia adegan: Arsy bisa melirik dan menunjuk ke arahnya, tidak bisa memegangnya. Kartu yang dipegang harus dibuat sebagai benda di adegan.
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
