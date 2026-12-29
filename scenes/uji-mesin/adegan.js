// ACUAN MESIN, bukan tempat cerita. Dipakai doctor untuk membuktikan gambar keluar, dan untuk melihat bentuk adegan.js yang lengkap.
// Jangan disalin menjadi adegan episode: node tools/adegan_baru.mjs --id <nama> --episode <episode> memberi berkas kosong.
import { adegan } from '../../engine/panggung/daftar.js'; import { V, lerp } from '../../engine/core/util.js'; import { halus } from '../../engine/motion/membal.js'; import { jejakan, berdiri, susunLangkah } from '../../engine/motion/jalan.js'; import { lantai, dinding, meja, papan } from '../../engine/world/perangkat.js';
// 1. Waktu: satu sumber untuk langkah kaki, tangan, kamera, dan bunyi
const W = { raih: 1.4, pegang: 1.95, angkat: 2.15, puncak: 2.75 }, lama = 4, kanan = Math.PI / 2;
const LANGKAH = [...berdiri(V(-1.15, 0, 0), kanan), ...susunLangkah(0.1, [{ dt: 0.24, angkat: 0.07, ayun: 0.22, titik: [-0.94, -0.7, -0.47, -0.27, -0.27].map((x) => ({ c: V(x, 0, 0), a: kanan })) }])];
export default adegan({
  id: 'uji-mesin', untuk: 'acuan', keterangan: 'Acuan mesin: seorang anak mendekati meja dan mengangkat kubus. Bukan untuk episode.',
  // 2. Tokoh: dari sosok yang ada, lalu diubah secukupnya
  tokoh: { penguji: { dari: 'bocah', sebutan: 'penguji mesin', sosok: { dari: 'bocah', rambut: 'bob' }, siang: { jaket: '#8f5fb0', saku: '#a678c4' }, malam: { jaket: '#7a5fc0', saku: '#8f78d0' } } },
  lakon: {
    angkat: {
      lama, set: 'ruang-uji', pelaku: 'penguji', benda: 'kubus', aset: ['penguji', 'kubus', 'meja'], titik: { pegang: W.pegang, angkat: W.angkat, puncak: W.puncak }, langkah: LANGKAH.slice(2), posisi: { kubus: [0.19, 0.7, 0], meja: [0.36, 0.6, 0] },
      bangun(S) {
        const { pal } = S; // 3. Set: ruang utuh, bukan satu dinding di belakang tokoh
        S.set((k) => { lantai(k, { x0: -3.4, x1: 3.4, z0: -2.4, z1: 2.4, w: pal.ubin[0], w2: pal.ubin[1], garis: 0.6 }); dinding(k, { dari: [-3.4, -2.4], ke: [3.4, -2.4], tinggi: 3.2, w: pal.krem, bingkai: pal.toska, bukaan: [{ dari: 2.2, sampai: 3.5, bawah: 0.95, atas: 2.2 }] }); dinding(k, { dari: [3.4, -2.4], ke: [3.4, 2.4], tinggi: 3.2, w: pal.tembok }); meja(k, { p: [0.36, 0, 0], u: [0.5, 0.62, 0.7], w: pal.mustar, w2: pal.jendela }); });
        S.langit();
        const kubus = S.benda((k) => papan(k, { p: [0, 0, 0], u: [0.14, 0.14, 0.14], w: pal.koral }), { jari: 0.07 }), jl = jejakan(LANGKAH, { jarak: 0.07, angkat: 0.07 });
        // 4. Akting: mata mendahului tangan, muka menjawab hasilnya
        const O = S.aktor('penguji', { jalan: jl, emosi: [[0, 'curiga'], [W.pegang, 'kaget'], [W.puncak, 'senang']], kunci: [[0.7, 0.4, { gy: -0.45, pitch: 0.16 }], [W.angkat, 0.5, { gy: 0.05, pitch: -0.02 }]] });
        // 5. Benda: satu jadwal pemilik. Tangan dan letaknya diurus mesin, jadi kubus tidak bisa melayang, tertinggal, atau menembus badan.
        S.gestur.bawa(kubus, { letak: [0.19, 0.69, 0], langkah: [{ t: W.pegang, mulai: W.raih, ambil: [O], cara: 'apit' }, { t: W.puncak, dari: W.angkat, ke: { badan: [0, 0, 0.3] } }] });
        return (t) => { S.info.angin = V(0.05, 0, 0.02); S.T.sorot(V(0, 0.8, 0)); };
      },
      // 6. Kamera: tiap kamera punya alasan sendiri. di(t) boleh diam atau bergerak
      kamera: { luas: { ukuran: 'luas', di: () => ({ pos: V(0.2, 1.5, 6.2), lihat: V(-0.3, 1.0, 0), fov: 34 }) }, dekat: { ukuran: 'sedang', di: (t) => ({ pos: V(1.95, 1.22, lerp(1.55, 1.4, halus(t, W.angkat, lama))), lihat: V(-0.2, 1.0, 0), fov: 34 }) } } } } });
