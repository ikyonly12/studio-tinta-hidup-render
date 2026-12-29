// jalan-pulang-e1: jalan pulang senja untuk episode "arsy-e1" (Day 1/10).
// Denah: jalan batu membujur kiri-kanan; Arsy selalu bergerak ke +x (kanan layar)
// menuju rumahnya yang berlampu di ujung kanan belakang. Pagar dan semak di z=-0.9
// jadi jalur kucing; Bukit Jam jauh kiri belakang sebagai penanda arah pulang.
// Landmark: rumah Arsy berlampu + menara jam jauh. Skala: pagar setinggi lutut anak.
// Bahan utama: batu jalan, kayu pagar, daun semak. Waktu: senja, cahaya rendah dari kiri.
// Kontak: kotak ditadah tangan kiri terus; tangan kanan melepas dan melempar sepatu.
// Jejak pemakai: jemuran, pot di tepi jalan, asap dapur, lampu jalan menyala.
// Lapis: depan pot+semak tepi / aksi jalan / tengah pagar+rumah warga / jauh Bukit Jam.
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, clamp, lerp } from '../../engine/core/util.js';
import { halus } from '../../engine/motion/membal.js';
import { berdiri, susunLangkah, jejakan } from '../../engine/motion/jalan.js';
import { lantai, tiang, papan, pohon, semak, rumah, kejauhan, pagar, kabel, rumput, bohlam, potTinta, taruh, peti } from '../../engine/world/perangkat.js';
import { kucing } from '../../engine/world/kehidupan.js';

const KAYU = { a: '#9a5a3c', b: '#5f447e' };
const ORANYE = { a: '#f08a3c', b: '#c96a7a' }, BELANG = { a: '#c85a2a', b: '#8a4a72' };

// Kotak sepatu yang dibawa pulang: Pip menyembul dari alas kain toska, tutup miring di belakang.
function kotakBawa(S) {
  return S.benda((k) => {
    const karton = { a: '#e8b06a', b: '#a87ab8' };
    papan(k, { p: [0, -0.078, 0], u: [0.34, 0.016, 0.24], w: karton });
    for (const s of [-1, 1]) {
      papan(k, { p: [0, 0, s * 0.112], u: [0.34, 0.17, 0.016], w: karton });
      papan(k, { p: [s * 0.162, 0, 0], u: [0.016, 0.17, 0.24], w: karton });
    }
    papan(k, { p: [0, 0, 0], u: [0.3, 0.08, 0.2], w: S.pal.toska, jenis: 'kain' });
    papan(k, { p: [0, 0.1, -0.19], u: [0.27, 0.24, 0.014], r: [-0.62, 0, 0], w: karton });
    k.tambah(new THREE.CylinderGeometry(0.035, 0.035, 0.006, 18).rotateX(Math.PI / 2), S.pal.koral, { p: [0, 0.01, 0.124], tebal: 1.6 });
    k.tambah(new THREE.SphereGeometry(1, 16, 12).scale(0.04, 0.042, 0.045), S.pal.mustar, { p: [0.02, 0.055, 0.01], tebal: 3.2, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(1, 16, 12).scale(0.034, 0.032, 0.032), { a: '#f6cf86', b: '#d9a0b8' }, { p: [0.02, 0.1, 0.035], tebal: 3.2, jenis: 'kain' });
    k.tambah(new THREE.ConeGeometry(0.01, 0.03, 10).rotateX(Math.PI / 2), S.pal.koral, { p: [0.02, 0.095, 0.072], tebal: 2.2 });
    k.tambah(new THREE.SphereGeometry(1, 12, 10).scale(0.012, 0.036, 0.042), { a: '#8a5a2a', b: '#5a4a8a' }, { p: [0.062, 0.045, 0.005], r: [0.5, 0, 0.55], tebal: 2.6, jenis: 'kain' });
    for (const s of [-1, 1]) k.tambah(new THREE.SphereGeometry(0.006, 8, 8), '#2b1636', { p: [0.02 + s * 0.019, 0.11, 0.058], tebal: 0 });
  }, { jari: 0.19, nama: 'kotak-sepatu' });
}

function kucingOranye(S) {
  const c = kucing(S.T, ORANYE, BELANG);
  c.g.scale.setScalar(1.3);
  S.tambah(c);
  return c;
}

const jalanKe = (dari, hadap, titik, dt = 0.19) => jejakan(
  [...berdiri(V(...dari), hadap), ...susunLangkah(0, [{ dt, angkat: 0.1, ayun: 0.16, titik: titik.map(([x, z, a]) => ({ c: V(x, 0, z), a })) }])],
  { jarak: 0.062 });

function setJalan(S) {
  const pal = S.pal;
  S.set((k) => {
    lantai(k, { x0: -8, x1: 8, z0: -6, z1: 4.5, w: pal.ubin[0], w2: pal.ubin[1], pola: 'jalan' });
    pagar(k, { dari: [-6, -0.95], ke: [-0.4, -0.95], tinggi: 0.55, w: KAYU, w2: pal.toska });
    pagar(k, { dari: [0.6, -0.95], ke: [6, -0.95], tinggi: 0.55, w: KAYU, w2: pal.koral });
    rumah(k, { p: [-3.4, 0, -2.6], u: [2.2, 2.0, 1.8], pal, atap: 'pelana', benih: 7, menyala: 0.7, penghuni: 'pekebun' });
    rumah(k, { p: [-0.6, 0, -3.1], u: [2.6, 2.3, 2.0], pal, atap: 'pelana', benih: 11, menyala: 0.85, penghuni: 'penjahit' });
    rumah(k, { p: [3.6, 0, -2.7], u: [2.4, 2.2, 1.9], pal, atap: 'pelana', benih: 3, menyala: 1, penghuni: 'umum' });
    pohon(k, { p: [-2.2, 0, -1.7], tinggi: 2.6, w: KAYU, daun: pal.daun, benih: 5, bentuk: 'payung' });
    pohon(k, { p: [1.9, 0, -1.9], tinggi: 3.0, w: KAYU, daun: pal.daun, benih: 9, bentuk: 'bulat' });
    pohon(k, { p: [5.2, 0, -1.6], tinggi: 2.4, w: KAYU, daun: pal.daun, benih: 13, bentuk: 'tinggi' });
    for (const [x, z, s] of [[-1.5, -1.15, 0.8], [0.9, -1.2, 0.65], [2.7, -1.1, 0.9], [-3.1, -1.2, 0.7], [4.5, -1.15, 0.75]])
      semak(k, { p: [x, 0, z], s, daun: pal.daun, benih: x * 10, bunga: pal.koral });
    tiang(k, { p: [1.35, 0, -1.25], tinggi: 2.3, r: 0.035, w: KAYU });
    papan(k, { p: [1.12, 2.28, -1.25], u: [0.5, 0.05, 0.05], w: KAYU });
    bohlam(k, { p: [0.92, 2.12, -1.25], r: 0.07, tali: 0.14, w: KAYU, nyala: pal.lampu });
    tiang(k, { p: [-2.9, 0, -1.25], tinggi: 2.3, r: 0.035, w: KAYU });
    bohlam(k, { p: [-2.9, 2.14, -1.25], r: 0.07, tali: 0.14, w: KAYU, nyala: pal.lampu });
    kabel(k, { dari: V(-2.4, 2.2, -2.4), ke: V(0.4, 2.4, -2.9), lendut: 0.25, r: 0.008, w: KAYU });
    kabel(k, { dari: V(0.6, 2.4, -2.9), ke: V(2.7, 2.2, -2.5), lendut: 0.22, r: 0.008, w: KAYU });
    potTinta(k, { p: [-1.9, 0, 1.15], s: 0.85, w: pal.koral, daun: pal.daun, benih: 4 });
    potTinta(k, { p: [2.4, 0, 1.3], s: 1.0, w: pal.toska, daun: pal.daun, benih: 6 });
    rumput(k, { dari: [-6, -1.5], ke: [6, -1.05], rapat: 26, s: 0.8, daun: pal.daun, benih: 21 });
    const bx = -5.6, bz = -7.5;
    k.tambah(new THREE.SphereGeometry(1, 20, 14).scale(2.6, 1.5, 1.6), pal.daun[1], { p: [bx, -0.35, bz], tebal: 2 });
    papan(k, { p: [bx, 1.55, bz], u: [0.62, 1.9, 0.62], w: pal.tembok });
    k.tambah(new THREE.ConeGeometry(0.55, 0.7, 4), pal.koral, { p: [bx, 2.85, bz], r: [0, Math.PI / 4, 0], tebal: 2.4 });
    k.tambah(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 24).rotateX(Math.PI / 2), pal.krem, { p: [bx, 2.15, bz + 0.33], tebal: 1.8 });
    kejauhan(k, { jenis: 'kampung', pal, benih: 31, x0: -9, x1: 9, z0: -9, lapis: 2, menyala: 0.6 });
  });
  S.langit();
  S.hidupkan({
    warga: [{ p: V(-3.1, 0, -1.8), s: 1.5, c: pal.toska }, { p: V(4.3, 0, -1.9), s: 1.45, c: pal.koral }],
    asap: [V(-0.6, 2.9, -3.1), V(3.6, 2.8, -2.7)],
    jemuran: [{ p: V(-1.0, 2.12, -2.65), w: 1.1, h: 0.55, c: [pal.koral, pal.krem, pal.toska] }],
    serpih: { x0: -4, x1: 4, y1: 2.4, z0: -2, z1: 1.2, jumlah: 22, warna: pal.daun },
  });
  S.depan([{ jenis: 'pot', p: [-2.3, 0, 2.4], s: 1.15, w: pal.koral }, { jenis: 'sulur', p: [2.6, 0, 2.5], s: 1.0, w: pal.daun[0] }]);
}

function bawaKotak(S, A, satuTangan = false) {
  const kotak = kotakBawa(S);
  S.gestur.bawa(kotak, satuTangan
    ? { letak: { badan: [-0.22, -0.34, 0.36] }, langkah: [{ t: 0, mulai: -1, ambil: [A, -1], cara: 'jinjing', titik: [0, 0.12, 0.08], r: 0.02 }, { t: 3.7, dari: 2.85, ke: { badan: [-0.16, -0.1, 0.52] }, dekat: true }] }
    : { letak: { badan: [0, -0.14, 0.5] }, langkah: [{ t: 0, mulai: -1, ambil: [A], cara: 'apit', lebar: 0.185 }] });
  return kotak;
}

export default adegan({
  id: 'jalan-pulang-e1', untuk: 'arsy-e1', waktu: 'senja',
  keterangan: 'Jalan pulang senja: Arsy membawa kotak Pip ke kanan menuju rumah berlampu, kucing oranye mengikuti, menghadang, lalu dialihkan dengan satu sepatu.',
  tokoh: { arsy: { dari: 'anak', sebutan: 'Arsy' } },
  lakon: {
    ikuti: {
      lama: 5, set: 'jalan-senja', pelaku: 'arsy', benda: 'kotak-sepatu',
      aset: ['arsy', 'kotak-sepatu', 'kucing-oranye'],
      titik: { 'mata-kucing': 2.8, kontak: 0.4 },
      kamera: { ikuti: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(-1.7, 0.5, halus(t, 0, 5)), 1.25, 3.6), lihat: V(lerp(-1.2, 0.9, halus(t, 0, 5)), 0.75, 0.1), fov: 35 }) } },
      bangun(S) {
        setJalan(S);
        const cat = kucingOranye(S);
        const langkah = jalanKe([-1.9, 0.35], 1.35, [[-1.55, 0.35, 1.35], [-1.2, 0.33, 1.38], [-0.85, 0.33, 1.35], [-0.5, 0.35, 1.35], [-0.15, 0.35, 1.35], [0.2, 0.35, 1.35], [0.55, 0.35, 1.33], [0.9, 0.35, 1.32], [1.25, 0.35, 1.3], [1.6, 0.35, 1.3], [1.9, 0.35, 1.28]], 0.42);
        const A = S.aktor('arsy', { jalan: langkah, emosi: [[0, 'bangga'], [2.6, 'curiga'], [4.2, 'takut']],
          kunci: [[2.7, 0.7, { yaw: -0.55, pitch: 0.1 }], [4.4, 0.7, { yaw: 0.15, condong: 0.18 }]] });
        bawaKotak(S, A);
        return (t) => {
          const u = halus(t, 0, 5);
          cat.set({ p: V(lerp(-2.7, 0.9, u), 0, -0.72 + Math.sin(t * 2.1) * 0.05), hadap: 1.45,
            duduk: 0.05, t, kepala: [0, 0.25] });
        };
      },
    },
    hadang: {
      lama: 4.5, set: 'jalan-senja', pelaku: 'arsy', benda: 'kotak-sepatu',
      aset: ['arsy', 'kotak-sepatu', 'kucing-oranye'],
      titik: { 'perisai-kotak': 1.5, kontak: 0.4 },
      kamera: { rendah: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(1.7, 1.45, halus(t, 0, 4.5)), 0.55, 2.9), lihat: V(0.05, 0.62, 0.25), fov: 36 }) } },
      bangun(S) {
        setJalan(S);
        const cat = kucingOranye(S);
        const langkah = jalanKe([-1.15, 0.35], 1.35, [[-0.8, 0.35, 1.35], [-0.45, 0.35, 1.3], [-0.12, 0.35, 1.2], [-0.08, 0.35, 0.95]], 0.34);
        const A = S.aktor('arsy', { jalan: langkah, emosi: [[0, 'bangga'], [1.1, 'kaget'], [2.2, 'geram']],
          kunci: [[1.5, 0.6, { puntir: 0.5, condong: 0.22, pitch: 0.15 }], [3.4, 0.8, { puntir: 0.35, yaw: 0.4 }]] });
        bawaKotak(S, A);
        return (t) => {
          const lompat = halus(t, 0.55, 1.05);
          cat.set({ p: V(lerp(-0.5, 0.62, lompat), Math.sin(lompat * Math.PI) * 0.32, lerp(-0.72, 0.28, lompat)),
            hadap: lerp(1.45, -1.35, lompat), duduk: halus(t, 1.1, 1.7) * 0.85, t, kepala: [0, -0.15] });
          if (t > 1.0 && t < 1.3) S.info.hentak = [[1.08, 0.45]];
        };
      },
    },
    lempar: {
      lama: 5.5, set: 'jalan-senja', pelaku: 'arsy', benda: 'sepatu-lempar',
      aset: ['arsy', 'kotak-sepatu', 'kucing-oranye', 'sepatu-lempar'],
      titik: { 'sepatu-lepas': 3.0, 'sepatu-mendarat': 3.7, kontak: 2.2 },
      boleh: [{ a: 'sepatu-lempar', b: 'betis', sebab: 'sepatu dilepas dari kaki sendiri', dari: 2.15, sampai: 2.65 }, { a: 'sepatu-lempar', b: 'kaki', sebab: 'sepatu dilepas dari kaki sendiri', dari: 2.15, sampai: 2.65 }, { a: 'sepatu-lempar', b: 'set', sebab: 'ujung sepatu menyeret tanah saat ditarik lepas', dari: 2.2, sampai: 2.45 }, { a: 'sepatu-lempar', b: 'paha', sebab: 'sepatu ditarik melewati kaki sendiri', dari: 2.2, sampai: 2.5 }],
      kamera: { samping: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(-0.2, 0.35, halus(t, 0, 5.5)), 1.15, 3.7), lihat: V(0.35, 0.7, 0.1), fov: 35 }) } },
      bangun(S) {
        setJalan(S);
        const cat = kucingOranye(S);
        const A = S.aktor('arsy', { tempat: V(-0.25, 0, 0.35), hadap: 1.15, emosi: [[0, 'geram'], [2.4, 'curiga'], [3.2, 'bangga'], [4.6, 'senang']],
          kunci: [[1.5, 0.8, { jong: 0.24, condong: 0.62, pitch: 0.5 }], [2.7, 0.55, { jong: 0.02, condong: -0.18, puntir: -0.4, pitch: -0.1 }],
            [3.3, 0.7, { condong: 0.3, puntir: 0.45 }], [4.6, 0.8, { condong: 0.05, yaw: 0.3 }]] });
        bawaKotak(S, A, true);
        const kiri = S.sepatu(A, -1, { nama: 'sepatu-kiri' });
        S.pakai(kiri, A, 'kakiKiri');
        const kanan = S.sepatu(A, 1, { nama: 'sepatu-lempar' });
        S.pakai(kanan, A, 'kakiKanan', { langkah: [
          { t: 2.2, mulai: 1.3, ambil: [A, 1], cara: 'jepit', titik: [0, 0.1, -0.08] },
          { t: 2.55, dari: 2.22, ke: { badan: [0.48, 0.22, 0.3] }, dekat: true },
          { t: 2.95, dari: 2.65, ke: { badan: [0.38, 0.32, 0.05] }, dekat: true },
          { t: 3.0, jatuh: [1.85, 0.08, -0.55], sampai: 3.7, jungkir: 1, putar: [0.4, 0.8, 0.2] }] });
        return (t) => {
          const kejar = halus(t, 3.15, 4.3);
          cat.set({ p: V(lerp(0.62, 1.62, kejar), Math.sin(kejar * Math.PI) * 0.14, lerp(0.28, -0.42, kejar)),
            hadap: lerp(-1.35, 1.15, kejar), duduk: lerp(0.85, 0.05, kejar) + halus(t, 4.5, 5.1) * 0.7, t, kepala: [0, 0.1] });
          if (t > 3.65 && t < 3.95) S.info.hentak = [[3.7, 0.4]];
        };
      },
    },
    pincang: {
      lama: 5, set: 'jalan-senja', pelaku: 'arsy', benda: 'kotak-sepatu',
      aset: ['arsy', 'kotak-sepatu', 'sepatu-lempar', 'kucing-oranye'],
      titik: { 'langkah-pincang': 1.2, kontak: 0.4 },
      kamera: { luas: { ukuran: 'luas', di: (t) => ({ pos: V(lerp(0.4, 1.9, halus(t, 0, 5)), 1.6, 5.2), lihat: V(lerp(0.2, 1.7, halus(t, 0, 5)), 0.8, -0.2), fov: 36 }) } },
      bangun(S) {
        setJalan(S);
        const cat = kucingOranye(S);
        const langkah = jalanKe([-1.0, 0.35], 1.35, [[-0.62, 0.35, 1.35], [-0.24, 0.33, 1.38], [0.14, 0.33, 1.35], [0.52, 0.35, 1.35], [0.9, 0.35, 1.33], [1.28, 0.35, 1.32], [1.66, 0.35, 1.3], [2.0, 0.35, 1.3]], 0.3);
        const A = S.aktor('arsy', { jalan: langkah, emosi: [[0, 'bangga'], [2.2, 'senang'], [4.0, 'lega']],
          kunci: [[1.2, 0.8, { condong: 0.2, pitch: 0.12 }], [3.6, 0.8, { yaw: -0.35 }]] });
        bawaKotak(S, A);
        const kiri = S.sepatu(A, -1, { nama: 'sepatu-kiri' });
        S.pakai(kiri, A, 'kakiKiri');
        const kanan = S.sepatu(A, 1, { nama: 'sepatu-lempar' });
        S.gestur.bawa(kanan, { letak: [-1.35, 0.05, -0.5], putar: [0.4, 0.8, 0.2], langkah: [
          { t: 99, pakai: [A, 'kakiKanan'] }] });
        return (t) => {
          cat.set({ p: V(-1.12, 0, -0.42), hadap: 1.2, duduk: 0.8, t, kepala: [0.15, 0.2] });
        };
      },
    },
  },
});
