// Klip uji 10 detik Arsy 1.6.0 — adegan baru dari nol, bukan salinan contoh.
// Denah: kejadian penting di meja kecil dekat (0,0,0). Arsy masuk dari kiri,
// berhenti di depan meja, mengangkat kotak misi dua tangan, menahan bangga.
// Kamera dari depan-kanan, sisi itu terbuka. Depan: rumput tepi. Tengah:
// meja, pohon, rumah. Belakang: kejauhan kampung.
// Landmark: pohon payung kanan. Skala: pintu rumah. Bahan: ubin halaman.
// Waktu pagi, cahaya dari kanan. Kontak: dua telapak pada kotak di meja.
// Jejak: meja anak, kotak misi, rumah pekebun.
import { adegan } from '../../engine/panggung/daftar.js';
import { V, lerp } from '../../engine/core/util.js';
import { halus } from '../../engine/motion/membal.js';
import { jejakan, berdiri, susunLangkah } from '../../engine/motion/jalan.js';
import { lantai, meja, papan, pohon, rumah, taruh, kejauhan, rumput } from '../../engine/world/perangkat.js';

const W = { jalan: 0.6, raih: 4.25, pegang: 4.6, angkat: 5.2, puncak: 6.2, tahan: 8.0 }, lama = 10, kanan = Math.PI / 2;
const titikJalan = [-1.75, -1.5, -1.25, -1.0, -0.78, -0.52, -0.38, -0.38];
const LANGKAH = [...berdiri(V(-1.95, 0, 0.15), kanan),
  ...susunLangkah(W.jalan, [{ dt: 0.42, angkat: 0.07, ayun: 0.22,
    titik: titikJalan.map((x) => ({ c: V(x, 0, 0.15), a: kanan })) }])];

export default adegan({
  id: 'klip-uji', untuk: 'klip-10s', keterangan: 'Klip uji: Arsy mengambil kotak misi dari meja halaman pagi.',
  tokoh: { arsy: { dari: 'anak', sebutan: 'Arsy' } },
  lakon: {
    ambil: {
      lama, waktu: 'pagi', set: 'halaman', pelaku: 'arsy', benda: 'kotak-misi',
      aset: ['arsy', 'kotak-misi', 'meja'],
      titik: { pegang: W.pegang, angkat: W.angkat, puncak: W.puncak },
      langkah: LANGKAH.slice(2),
      posisi: { 'kotak-misi': [-0.02, 0.62, 0.15], meja: [0.3, 0.55, 0.15] },
      bangun(S) {
        const { pal } = S;
        S.set((k) => {
          lantai(k, { x0: -7, x1: 7, z0: -7, z1: 5, w: pal.ubin[0], w2: pal.ubin[1], garis: 0.6 });
          taruh(k, (q) => rumah(q, { u: [3, 2.7, 2.6], pal, benih: 8, penghuni: 'pekebun' }), { p: [-3.6, 0, -3.2], ry: 0.45 });
          pohon(k, { p: [2.6, 0, -1.4], tinggi: 3.8, w: pal.mustar, daun: pal.daun, bentuk: 'payung', benih: 5 });
          rumput(k, { dari: [-2.6, 1.7], ke: [2.6, 1.7], daun: pal.daun });
          kejauhan(k, { jenis: 'kampung', pal, benih: 12, z0: -10, y: 0.9 });
          meja(k, { p: [0.3, 0, 0.15], u: [0.55, 0.55, 0.7], w: pal.mustar, w2: pal.toska });
        });
        S.langit();
        const kotak = S.benda((k) => papan(k, { p: [0, 0, 0], u: [0.15, 0.12, 0.15], w: pal.koral }), { jari: 0.12, nama: 'kotak-misi' });
        const jl = jejakan(LANGKAH, { jarak: 0.07, angkat: 0.07 });
        const O = S.aktor('arsy', { jalan: jl,
          emosi: [[0, 'senang'], [W.raih, 'curiga'], [W.pegang, 'kaget'], [W.puncak, 'senang']],
          kunci: [[3.4, 0.4, { gy: -0.45, pitch: 0.16 }], [W.angkat, 0.5, { gy: 0.05, pitch: -0.02 }], [W.tahan, 0.6, { gy: 0.1, pitch: -0.05 }]] });
        S.gestur.bawa(kotak, { letak: [-0.02, 0.625, 0.15], langkah: [
          { t: W.pegang, mulai: W.raih, ambil: [O, 1], cara: 'telapak' },
          { t: W.puncak, dari: W.angkat, ke: { badan: [0, 0.3, 0.48] } }] });
        S.hidupkan({ burung: { p: V(-2, 2.6, -3), arah: 1, n: 4 }, serpih: { x0: -3, x1: 3, y1: 2.2, z0: -2, z1: 1.5, jumlah: 24 } });
        return (t) => { S.info.angin = V(0.25, 0, 0.08); S.T.sorot(V(-0.2, 0.8, 0.15)); };
      },
      kamera: {
        luas: { ukuran: 'luas', di: (t) => ({ pos: V(lerp(1.6, 1.1, halus(t, 0, lama)), 1.55, lerp(6.4, 5.2, halus(t, 0, lama))), lihat: V(-0.45, 0.95, 0.1), fov: 34 }) },
        dekat: { ukuran: 'sedang', di: (t) => ({ pos: V(1.7, 1.25, lerp(2.2, 1.9, halus(t, W.angkat, lama))), lihat: V(-0.15, 0.95, 0.15), fov: 34 }) },
      },
    },
  },
});
