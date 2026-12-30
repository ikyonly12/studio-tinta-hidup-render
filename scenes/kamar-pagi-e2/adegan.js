// kamar-pagi-e2: kamar Arsy pagi Day 2/10 untuk "arsy-e2".
// Denah: dinding belakang z=-1.8: jendela kiri ke Bukit Jam, kalender DAY 2/10 tengah,
// pintu kanan bercelah bawah 7 cm tempat cakar kucing masuk. Kotak Pip di karpet (0.24,0.45),
// Arsy berlutut di kirinya, meja remah bawah kalender, matras dinding kiri.
// Landmark: Bukit Jam bermuka jam besar luar jendela + kalender DAY 2/10. Skala: pintu 2,0 m.
// Bahan: papan lantai, karton kotak, kain karpet. Waktu pagi, cahaya jendela kiri.
// Kontak: jari sayap Pip, jepit remah, pita kuncir melilit sayap, pensil menulis label PIP.
// Jejak: kalender misi, satu sepatu dekat pintu, ransel, pot tepi depan.
// Lapis: depan pot+karpet / aksi Arsy+kotak+Pip / tengah meja+matras+pintu / jauh jendela+Bukit Jam.
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, clamp, lerp } from '../../engine/core/util.js';
import { halus } from '../../engine/motion/membal.js';
import { lantai, dinding, papan, meja, rak, bohlam, potTinta, jendela, tiang } from '../../engine/world/perangkat.js';
const KAYU = { a: '#9a5a3c', b: '#5f447e' }, KAYU2 = { a: '#7a3f3a', b: '#4d3672' };
const ORANYE = { a: '#f08a3c', b: '#c96a7a' }, BELANG = { a: '#c85a2a', b: '#8a4a72' }, TINTA = '#2b1636';
const GLIF = { D: ['110','101','101','101','110'], A: ['010','101','111','101','101'], Y: ['101','101','010','010','010'],
  P: ['110','101','110','100','100'], I: ['111','010','010','010','111'], '2': ['110','001','010','100','111'],
  '1': ['010','110','010','010','111'], '0': ['111','101','101','101','111'], '/': ['001','001','010','100','100'], ' ': ['000','000','000','000','000'] };
function tulis(k, teks, cx, cy, z, s, w) {
  const lebar = teks.length * 4 * s - s;
  [...teks].forEach((ch, n) => (GLIF[ch] ?? GLIF[' ']).forEach((baris, r) => [...baris].forEach((bit, c) => {
    if (bit === '1') papan(k, { p: [cx - lebar / 2 + (n * 4 + c) * s, cy + (2 - r) * s, z], u: [s * 0.92, s * 0.92, 0.014], w });
  })));
}
function buatPip(S, { pita = false, turun = true } = {}) {
  return S.benda((k) => {
    const gelap = { a: '#8a5a2a', b: '#5a4a8a' };
    k.tambah(new THREE.SphereGeometry(1, 18, 14).scale(0.046, 0.052, 0.056), S.pal.mustar, { p: [0, 0.006, 0], tebal: 3.4, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(1, 16, 12).scale(0.037, 0.035, 0.035), { a: '#f6cf86', b: '#d9a0b8' }, { p: [0, 0.048, 0.03], tebal: 3.2, jenis: 'kain' });
    k.tambah(new THREE.ConeGeometry(0.012, 0.034, 10).rotateX(Math.PI / 2), S.pal.koral, { p: [0, 0.042, 0.072], tebal: 2.2 });
    for (const s of [-1, 1]) {
      k.tambah(new THREE.SphereGeometry(0.0065, 8, 8), TINTA, { p: [s * 0.021, 0.06, 0.055], tebal: 0 });
      const c = s > 0 && turun;
      k.tambah(new THREE.SphereGeometry(1, 14, 10).scale(0.015, 0.042, 0.052), gelap,
        { p: [s * 0.05, c ? -0.02 : 0.014, -0.004], r: [c ? 0.55 : -0.15, 0, s * (c ? 0.6 : 0.25)], tebal: 2.6, jenis: 'kain' });
    }
    if (pita) {
      k.tambah(new THREE.TorusGeometry(0.032, 0.011, 8, 20), S.pal.koral, { p: [0.052, 0.002, 0.002], r: [0.4, 0.3, 0.9], tebal: 2.6, jenis: 'kain' });
      for (const s of [-1, 1]) k.tambah(new THREE.ConeGeometry(0.016, 0.045, 8), S.pal.koral, { p: [0.052 + s * 0.026, 0.04, 0.012], r: [0, 0, s * 1.9], tebal: 2.4, jenis: 'kain' });
    }
    k.tambah(new THREE.ConeGeometry(0.021, 0.058, 8).rotateX(-Math.PI / 2.4), gelap, { p: [0, 0.014, -0.072], tebal: 2.4, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(1, 10, 8).scale(0.013, 0.021, 0.013), S.pal.koral, { p: [0, 0.086, 0.02], r: [0.4, 0, 0.2], tebal: 2 });
  }, { jari: 0.065, nama: 'pip' });
}
function buatKotak(S) {
  return S.benda((k) => {
    const karton = { a: '#e8b06a', b: '#a87ab8' };
    papan(k, { p: [0, -0.082, 0], u: [0.36, 0.016, 0.26], w: karton });
    papan(k, { p: [0, -0.02, 0.122], u: [0.36, 0.11, 0.016], w: karton });
    papan(k, { p: [0, 0, -0.122], u: [0.36, 0.15, 0.016], w: karton });
    for (const s of [-1, 1]) papan(k, { p: [s * 0.172, -0.01, 0], u: [0.016, 0.13, 0.26], w: karton });
    papan(k, { p: [0, 0.038, 0.122], u: [0.37, 0.02, 0.032], w: S.pal.koral });
    papan(k, { p: [0, -0.03, 0], u: [0.31, 0.07, 0.185], w: S.pal.toska, jenis: 'kain' });
    papan(k, { p: [0, 0.09, -0.2], u: [0.3, 0.26, 0.014], r: [-0.7, 0, 0], w: karton });
    papan(k, { p: [0, -0.018, 0.134], u: [0.24, 0.085, 0.008], w: S.pal.krem, jenis: 'kain' });
  }, { jari: 0.2, nama: 'kotak-sepatu' });
}
function buatPita(S) {
  return S.benda((k) => {
    for (const s of [-1, 1]) k.tambah(new THREE.ConeGeometry(0.028, 0.075, 10), S.pal.koral, { p: [s * 0.04, 0.01, 0], r: [0, 0, s * 1.75], tebal: 2.8, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(0.018, 12, 10), { a: '#c94a38', b: '#a03a5a' }, { tebal: 2.8, jenis: 'kain' });
    k.tambah(new THREE.TorusGeometry(0.03, 0.009, 8, 18), S.pal.koral, { p: [0, -0.035, 0], r: [0.5, 0, 0], tebal: 2.4, jenis: 'kain' });
  }, { jari: 0.055, nama: 'pita-koral' });
}
function buatKendur(S) {
  return S.benda((k) => {
    for (let i = 0; i < 3; i++) k.tambah(new THREE.CapsuleGeometry(0.016 - i * 0.003, 0.16, 5, 10), { a: '#3a1f45', b: '#2c1a4a' },
      { p: [i * 0.035, -0.09, -i * 0.02], r: [0.25, 0, 0.35 + i * 0.22], tebal: 2.6, jenis: 'kain' });
  }, { jari: 0.09, nama: 'kuncir-kendur' });
}
function buatCakar(S) {
  return S.benda((k) => {
    k.tambah(new THREE.CapsuleGeometry(0.034, 0.34, 6, 12).rotateZ(Math.PI / 2), ORANYE, { p: [0.22, 0, 0], tebal: 3 });
    k.tambah(new THREE.SphereGeometry(1, 14, 10).scale(0.06, 0.03, 0.055), ORANYE, { p: [0, -0.004, 0], tebal: 3.2 });
    for (const dz of [-0.035, 0, 0.035]) {
      k.tambah(new THREE.SphereGeometry(1, 10, 8).scale(0.03, 0.021, 0.017), BELANG, { p: [-0.055, -0.009, dz], tebal: 2.6 });
      k.tambah(new THREE.ConeGeometry(0.0075, 0.038, 8).rotateZ(Math.PI / 2), S.pal.krem, { p: [-0.095, -0.013, dz], tebal: 1.6 });
    }
  }, { jari: 0.1, nama: 'cakar-kucing' });
}
function buatRemah(S) {
  return S.benda((k) => {
    for (let i = 0; i < 4; i++) k.tambah(new THREE.SphereGeometry(0.016 - i * 0.002, 9, 8), { a: '#d99a4a', b: '#8a6ab8' },
      { p: [(i % 2) * 0.02 - 0.01, Math.floor(i / 2) * 0.016, (i % 3) * 0.012 - 0.012], tebal: 1.8 });
  }, { jari: 0.035, nama: 'remah' });
}
function setKamar(S) {
  const pal = S.pal;
  S.set((k) => {
    lantai(k, { x0: -3.4, x1: 3.6, z0: -2.4, z1: 3.4, w: KAYU, w2: KAYU2, pola: 'papan' });
    dinding(k, { dari: [-3.4, -1.8], ke: [3.6, -1.8], tinggi: 3.2, tebal: 0.12, w: pal.tembok, wKaki: KAYU2, kaki: 0.18,
      bukaan: [{ dari: 1.7, sampai: 2.85, bawah: 1.02, atas: 2.32 }, { dari: 4.72, sampai: 5.48, bawah: 0, atas: 2.02 }] });
    jendela(k, { p: [-1.12, 1.67, -1.78], w: 1.12, h: 1.26, pal, warna: KAYU, nyala: 0.35, buka: 0.5 });
    papan(k, { p: [1.7, 1.045, -1.8], u: [0.74, 1.95, 0.05], w: { a: '#b06a4a', b: '#6a4a8a' } });
    papan(k, { p: [1.7, 1.45, -1.76], u: [0.52, 0.72, 0.03], w: KAYU2 });
    papan(k, { p: [1.7, 0.55, -1.76], u: [0.52, 0.66, 0.03], w: KAYU2 });
    k.tambah(new THREE.SphereGeometry(0.036, 12, 10), pal.mustar, { p: [1.42, 1.02, -1.72], tebal: 2, jenis: 'logam' });
    dinding(k, { dari: [-2.35, -1.8], ke: [-2.35, 2.8], tinggi: 3.2, tebal: 0.12, w: pal.tembok, wKaki: KAYU2, kaki: 0.18 });
    dinding(k, { dari: [2.55, -1.8], ke: [2.55, 2.8], tinggi: 3.2, tebal: 0.12, w: pal.tembok, wKaki: KAYU2, kaki: 0.18 });
    papan(k, { p: [0.55, 1.92, -1.72], u: [1.3, 0.72, 0.03], w: pal.krem, jenis: 'kain' });
    papan(k, { p: [0.55, 2.3, -1.72], u: [1.3, 0.07, 0.035], w: pal.koral, jenis: 'kain' });
    tulis(k, 'DAY 2/10', 0.55, 2.02, -1.7, 0.034, TINTA);
    for (let i = 0; i < 10; i++) k.tambah(new THREE.CylinderGeometry(i < 2 ? 0.04 : 0.026, i < 2 ? 0.04 : 0.026, 0.014, 16).rotateX(Math.PI / 2),
      i < 2 ? pal.koral : KAYU2, { p: [0.13 + (i % 5) * 0.185, 1.68, -1.7], tebal: 1.4 });
    papan(k, { p: [0.1, 0.012, 0.45], u: [2.1, 0.024, 1.5], w: { a: '#c9506a', b: '#7a3a6e' }, jenis: 'kain' });
    papan(k, { p: [0.1, 0.027, 0.45], u: [1.8, 0.006, 1.22], w: { a: '#e8b06a', b: '#a87ab8' }, jenis: 'kain' });
    papan(k, { p: [-1.75, 0.07, 0.35], u: [0.9, 0.14, 1.85], w: pal.toska, jenis: 'kain' });
    papan(k, { p: [-1.75, 0.17, -0.32], u: [0.62, 0.11, 0.42], w: pal.krem, jenis: 'kain' });
    papan(k, { p: [-1.68, 0.16, 0.78], u: [0.8, 0.05, 0.95], r: [0, -0.1, 0], w: pal.mustar, jenis: 'kain' });
    meja(k, { p: [0.55, 0, -1.32], u: [1.05, 0.58, 0.55], w: KAYU, w2: KAYU2 });
    k.tambah(new THREE.CylinderGeometry(0.16, 0.12, 0.03, 20), pal.krem, { p: [0.35, 0.6, -1.3], tebal: 2.2 });
    for (let i = 0; i < 7; i++) { const a = i * 2.3; k.tambah(new THREE.SphereGeometry(0.02, 8, 8), { a: '#d99a4a', b: '#8a6ab8' },
      { p: [0.35 + Math.cos(a) * 0.07, 0.625, -1.3 + Math.sin(a) * 0.05], tebal: 1.6 }); }
    k.tambah(new THREE.CylinderGeometry(0.055, 0.045, 0.13, 14), pal.toska, { p: [0.85, 0.65, -1.38], tebal: 2.2 });
    rak(k, { p: [2.2, 0, -0.7], u: [0.5, 1.45, 0.34], tingkat: 3, w: KAYU, isi: [pal.koral, pal.mustar, pal.toska, pal.krem], benih: 5 });
    potTinta(k, { p: [-1.95, 0, 1.85], s: 1.15, w: pal.koral, daun: pal.daun, benih: 9 });
    potTinta(k, { p: [2.15, 0, 1.5], s: 0.85, w: pal.toska, daun: pal.daun, benih: 14 });
    k.tambah(new THREE.CylinderGeometry(0.11, 0.085, 0.025, 20), pal.krem, { p: [-0.18, 0.045, 0.62], tebal: 2.2 });
    for (let i = 0; i < 5; i++) { const a = i * 2.5; k.tambah(new THREE.SphereGeometry(0.018, 8, 8), { a: '#d99a4a', b: '#8a6ab8' }, { p: [-0.18 + Math.cos(a) * 0.05, 0.07, 0.62 + Math.sin(a) * 0.04], tebal: 1.6 }); }
    papan(k, { p: [1.25, 0.035, -1.25], u: [0.11, 0.07, 0.27], r: [0, 0.5, 0], w: pal.mustar });
    papan(k, { p: [1.25, 0.012, -1.25], u: [0.12, 0.024, 0.29], r: [0, 0.5, 0], w: { a: '#b8562f', b: '#6a4a8a' } });
    papan(k, { p: [-2.05, 0.32, -1.35], u: [0.36, 0.55, 0.24], r: [0, 0.25, 0], w: pal.koral, jenis: 'kain' });
    bohlam(k, { p: [0.3, 2.5, 0.5], r: 0.085, tali: 0.5, w: KAYU2, nyala: pal.lampu });
    tiang(k, { p: [-2.2, 0, 2.3], tinggi: 2.6, r: 0.05, w: KAYU2 });
    const bx = -1.15, bz = -6.2;
    k.tambah(new THREE.SphereGeometry(1, 22, 15).scale(2.3, 1.45, 1.4), pal.daun[1], { p: [bx, -0.35, bz], tebal: 2, jenis: 'daun' });
    papan(k, { p: [bx, 1.6, bz], u: [0.62, 2.0, 0.62], w: pal.tembok });
    k.tambah(new THREE.ConeGeometry(0.58, 0.75, 4), pal.koral, { p: [bx, 2.95, bz], r: [0, Math.PI / 4, 0], tebal: 2.4 });
    k.tambah(new THREE.CylinderGeometry(0.27, 0.27, 0.06, 26).rotateX(Math.PI / 2), pal.krem, { p: [bx, 2.15, bz + 0.34], tebal: 2 });
    papan(k, { p: [bx, 2.22, bz + 0.39], u: [0.035, 0.17, 0.02], r: [0, 0, -0.5], w: TINTA });
    papan(k, { p: [bx + 0.05, 2.12, bz + 0.39], u: [0.035, 0.13, 0.02], r: [0, 0, 1.2], w: TINTA });
    k.tambah(new THREE.SphereGeometry(0.3, 18, 14), pal.lampu, { p: [1.6, 3.0, -7.2], tebal: 1.2, jenis: 'nyala' });
  });
  S.langit(); S.info.angin = V(0.18, 0, 0.06);
  S.depan([{ jenis: 'pot', p: [-1.7, 0, 2.5], s: 1.0, w: S.pal.koral }]);
}
function tanganKe(S, A, sisi, titik, a, b, c, d, r = 0.045) {
  const bebas = A.tangan[sisi > 0 ? 1 : 0];
  A.tangan[sisi > 0 ? 1 : 0] = (t) => {
    const u = halus(t, a, b) * (1 - halus(t, c, d));
    if (u <= 0) return bebas(t);
    return S.raih(bebas(t), S.pegang(A, t, sisi, { p: typeof titik === 'function' ? titik(t) : titik, r, lekuk: 0.55, buka: 0.4 }), clamp(u));
  };
}
// Panggung bersama: Arsy berlutut kiri kotak, satu sepatu kiri, pita/kendur sesuai fase.
function panggung(S, { emosi, kunci, hadap = 0.55, fase = 'pita', pipOpsi = {}, geserKotak = 0 }) {
  setKamar(S);
  const kotak = buatKotak(S);
  S.gestur.bawa(kotak, { letak: [0.24 + geserKotak, 0.118, 0.45], langkah: [] });
  const pip = buatPip(S, pipOpsi);
  pip.position.set(0.26 + geserKotak, 0.185, 0.47);
  const A = S.aktor('arsy', { tempat: V(-0.42, 0, 0.42), hadap, emosi, kunci });
  S.pakai(S.sepatu(A, -1, { nama: 'sepatu-kiri' }), A, 'kakiKiri');
  if (fase === 'pita') S.pakai(buatPita(S), A, 'kepala', { p: [0.17, 0.16, -0.1], r: [0, 0.4, 0.3] });
  if (fase === 'kendur') S.pakai(buatKendur(S), A, 'kepala', { p: [0.15, 0.13, -0.12], r: [0, 0.3, 0.2] });
  return { A, pip, kotak };
}
const LUTUT = (pitch, yaw = 0) => [[0.4, 0.9, { jong: 0.24, condong: 0.4, pitch, yaw, gy: 0.45 }]];
export default adegan({
  id: 'kamar-pagi-e2', untuk: 'arsy-e2', waktu: 'pagi',
  keterangan: 'Kamar Arsy pagi Day 2/10: kotak Pip bergetar, cakar kucing di celah pintu, sayap dibalut pita kuncir Arsy, label PIP ditulis.',
  tokoh: { arsy: { dari: 'anak', sebutan: 'Arsy' } },
  lakon: {
    hook: { lama: 1.75, set: 'kamar-pagi', pelaku: 'arsy', benda: 'kotak-sepatu', dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'cakar-kucing', 'pita-koral'],
      titik: { 'kotak-bergetar': 0.1, 'cakar-masuk': 0.35, kontak: 0.8 },
      kamera: { dekat: { ukuran: 'dekat', di: (t) => ({ pos: V(lerp(1.3, 1.0, halus(t, 0, 1.75)), 1.05, 5.05), lihat: V(0.32, 0.72, -0.3), fov: 48 }) } },
      bangun(S) { const { A, pip, kotak } = panggung(S, { emosi: [[0, 'kaget'], [1.6, 'takut']], hadap: 0.35,
          kunci: [[0.2, 0.6, { jong: 0.26, condong: 0.38, pitch: 0.42, yaw: 0.45 }], [1.5, 0.7, { jong: 0.24, condong: 0.3, pitch: 0.3, yaw: 0.7 }]] });
        const cakar = buatCakar(S); tanganKe(S, A, 1, V(0.08, 0.2, 0.64), 0.3, 0.9, 2.2, 2.5);
        return (t) => { const g = Math.sin(t * 27) * 0.007;
          kotak.position.set(0.24 + g, 0.118, 0.45);
          pip.position.set(0.26 + g, 0.185 + Math.abs(Math.sin(t * 13)) * 0.006, 0.47);
          pip.rotation.set(-0.15, -0.45, 0.08 * Math.sin(t * 17));
          const m = halus(t, 0.15, 0.9);
          cakar.position.set(lerp(1.95, 1.05, m), 0.045, -1.02); cakar.scale.setScalar(1.35);
          cakar.rotation.set(0, Math.PI + Math.sin(t * 3.4) * 0.14 * m, 0); }; } },
    dengar: { lama: 3.0, set: 'kamar-pagi', pelaku: 'arsy', benda: 'cakar-kucing', dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'cakar-kucing', 'pita-koral'],
      titik: { 'cakar-pergi': 1.4, 'menahan-kotak': 0.9, kontak: 0.9 },
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(-1.85, -1.55, halus(t, 0, 3.75)), 1.25, 3.3), lihat: V(0.35, 0.7, -0.3), fov: 38 }) } },
      bangun(S) { const { A, pip, kotak } = panggung(S, { emosi: [[0, 'takut'], [2.2, 'curiga'], [3.2, 'lega']], hadap: 0.7,
          kunci: [[0.3, 0.8, { jong: 0.24, condong: 0.34, pitch: 0.3, yaw: 0.65 }], [2.4, 0.9, { jong: 0.22, condong: 0.28, pitch: 0.42, yaw: 0.1 }]] });
        const cakar = buatCakar(S);
        tanganKe(S, A, 1, V(0.1, 0.18, 0.64), 0.2, 0.9, 3.3, 3.75);
        tanganKe(S, A, -1, V(-0.04, 0.18, 0.62), 0.4, 1.1, 3.3, 3.75);
        return (t) => { const g = Math.sin(t * 24) * 0.005 * (1 - halus(t, 1.2, 2.4));
          kotak.position.set(0.24 + g, 0.118, 0.45); pip.position.set(0.26 + g, 0.185, 0.47);
          pip.rotation.set(-0.1, -0.6 + halus(t, 2.2, 3.4) * 0.5, 0);
          const p = halus(t, 1.1, 2.1);
          cakar.position.set(lerp(1.05, 2.05, p), 0.045, -1.02 + Math.sin(t * 4) * 0.01 * (1 - p));
          cakar.rotation.set(0, Math.PI + Math.sin(t * 3) * 0.12 * (1 - p), 0); }; } },
    sayap: { lama: 3.5, set: 'kamar-pagi', pelaku: 'arsy', benda: 'pip', dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'pita-koral'],
      titik: { 'sentuh-sayap': 1.5, 'sayap-terkulai': 2.2, kontak: 1.5 },
      kamera: { dekat: { ukuran: 'dekat', di: (t) => ({ pos: V(lerp(1.6, 1.4, halus(t, 0, 4.25)), 1.45, 3.35), lihat: V(-0.05, 0.55, 0.4), fov: 36 }) } },
      bangun(S) { const { A, pip } = panggung(S, { emosi: [[0, 'curiga'], [1.8, 'sedih'], [3.4, 'takut']], hadap: 0.6, kunci: LUTUT(0.5) });
        tanganKe(S, A, 1, (t) => V(0.32, 0.2 - halus(t, 1.8, 2.6) * 0.03, 0.52), 0.7, 1.5, 3.6, 4.25, 0.025);
        return (t) => { const d = halus(t, 1.8, 2.8);
          pip.position.set(0.26, 0.185 - d * 0.012 + Math.sin(t * 5) * 0.002, 0.47);
          pip.rotation.set(0.1 + d * 0.22, -0.25, -d * 0.18); }; } },
    perut: { lama: 1.5, set: 'kamar-pagi', pelaku: 'arsy', benda: 'pip', dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'pita-koral'],
      titik: { 'perut-bunyi': 0.7, 'pip-meniru': 1.05, kontak: 0.7 }, boleh: [{ a: 'pip', b: 'udara', sebab: 'Pip terangkat sesaat meniru bunyi lapar', dari: 0.9, sampai: 1.6 }],
      kamera: { dekat: { ukuran: 'dekat', di: () => ({ pos: V(-0.3, 2.3, 3.15), lihat: V(-0.1, 0.5, 0.42), fov: 38 }) } },
      bangun(S) { const { A, pip } = panggung(S, { emosi: [[0, 'sedih'], [0.8, 'kaget'], [1.6, 'senang']], hadap: 0.45,
          kunci: [[0.5, 0.5, { jong: 0.24, condong: 0.3, pitch: 0.55, gy: 0.5 }], [1.4, 0.6, { jong: 0.22, condong: 0.24, pitch: 0.3, yaw: 0.3 }]] });
        tanganKe(S, A, -1, (t) => A.gantung(t, [-0.05, -0.42, 0.24]), 0.25, 0.7, 1.9, 2.25, 0.05);
        return (t) => { const u = halus(t, 0.95, 1.25) * (1 - halus(t, 1.8, 2.2));
          pip.position.set(0.26, 0.185 + u * 0.014, 0.47); pip.rotation.set(-u * 0.5, -0.55, 0);
          if (t > 0.62 && t < 0.92) S.info.hentak = [[0.7, 0.22]]; }; } },
    remah: { lama: 4.25, set: 'kamar-pagi', pelaku: 'arsy', benda: 'remah', dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'remah', 'pita-koral'],
      titik: { 'jepit-remah': 1.1, 'remah-di-paruh': 2.6, 'pip-menolak': 3.4, kontak: 1.1 },
      kamera: { dekat: { ukuran: 'dekat', di: (t) => ({ pos: V(lerp(-1.95, -1.65, halus(t, 0, 4.75)), 1.15, 3.45), lihat: V(-0.06, 0.5, 0.42), fov: 34 }) } },
      bangun(S) { const { A, pip } = panggung(S, { emosi: [[0, 'senang'], [2.8, 'curiga'], [3.8, 'sedih']], hadap: 0.6, kunci: [[0.4, 0.9, { jong: 0.26, condong: 0.52, pitch: 0.48, gy: 0.45 }]] });
        S.gestur.bawa(buatRemah(S), { letak: [-0.18, 0.085, 0.62], langkah: [
          { t: 1.1, mulai: 0.45, ambil: [A, 1], cara: 'jepit', titik: [0, 0.01, 0] },
          { t: 2.0, dari: 1.5, ke: [0.1, 0.34, 0.66], dekat: true },
          { t: 2.6, dari: 2.1, ke: [0.31, 0.3, 0.6], dekat: true },
          { t: 3.95, dari: 3.55, ke: [0.06, 0.22, 0.62], dekat: true },
          { t: 4.1, dari: 3.95, taruh: [0.06, 0.19, 0.58] }] });
        tanganKe(S, A, -1, V(-0.3, 0.3, 0.66), 0.2, 0.8, 4.4, 5.0, 0.04);
        return (t) => { const u = halus(t, 3.1, 3.7);
          pip.position.set(0.26 - u * 0.03, 0.185, 0.47 - u * 0.02);
          pip.rotation.set(0.08, -0.2 - u * 1.15, u * 0.15); }; } },
    tolak: { lama: 4.0, set: 'kamar-pagi', pelaku: 'arsy', benda: 'remah', dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'remah', 'pita-koral'],
      titik: { 'remah-utuh': 1.2, 'tangan-mundur': 2.4, kontak: 2.4 },
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(1.9, 1.65, halus(t, 0, 4.5)), 1.5, 2.9), lihat: V(-0.05, 0.6, 0.3), fov: 40 }) } },
      bangun(S) { const { A, pip } = panggung(S, { emosi: [[0, 'sedih'], [2.6, 'curiga'], [3.8, 'bangga']], hadap: 0.55,
          kunci: [[0.4, 0.9, { jong: 0.26, condong: 0.36, pitch: 0.52, gy: 0.5 }], [3.2, 0.9, { jong: 0.2, condong: 0.18, pitch: 0.15, yaw: -0.35 }]] });
        S.gestur.bawa(buatRemah(S), { letak: [0.06, 0.19, 0.58], langkah: [] });
        tanganKe(S, A, 1, V(0.06, 0.4, 0.74), 0.2, 0.8, 2.2, 3.1, 0.03);
        tanganKe(S, A, -1, V(-0.3, 0.3, 0.66), 0.2, 0.8, 3.8, 4.5, 0.04);
        return (t) => { pip.position.set(0.23, 0.185 + Math.sin(t * 2.4) * 0.002, 0.45);
          pip.rotation.set(0.12, -1.3 + halus(t, 3.2, 4.3) * 0.45, 0.1); }; } },
    keputusan: { lama: 1.4166667, set: 'kamar-pagi', pelaku: 'arsy', benda: 'pita-koral', dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'pita-koral'],
      titik: { 'sentuh-pita': 0.75, kontak: 0.75 },
      kamera: { dekat: { ukuran: 'dekat', di: () => ({ pos: V(-1.75, 1.32, 3.05), lihat: V(-0.25, 0.75, 0.42), fov: 32 }) } },
      bangun(S) { const { A, pip } = panggung(S, { emosi: [[0, 'curiga'], [1.1, 'bangga']], hadap: 0.4,
          kunci: [[0.4, 0.7, { jong: 0.22, condong: 0.2, pitch: 0.1, yaw: -0.4 }], [1.4, 0.5, { jong: 0.2, condong: 0.3, pitch: 0.35, yaw: 0.35 }]] });
        tanganKe(S, A, 1, (t) => A.gantung(t, [0.2, 0.32, -0.05]), 0.25, 0.8, 1.55, 2.0, 0.03);
        return (t) => { pip.rotation.set(0.1, -0.8 + Math.sin(t * 2) * 0.08, 0); }; } },
    tahan: { lama: 3.5, set: 'kamar-pagi', pelaku: 'arsy', benda: 'pip', dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'pita-koral'],
      titik: { 'tahan-sayap': 1.3, 'pip-tenang': 2.6, kontak: 1.3 },
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(0.5, 0.78, halus(t, 0, 3.75)), 0.78, 3.95), lihat: V(0.0, 0.58, 0.42), fov: 39 }) } },
      bangun(S) { const { A, pip } = panggung(S, { emosi: [[0, 'bangga'], [2.4, 'lega']], hadap: 0.62, kunci: LUTUT(0.5) });
        tanganKe(S, A, -1, V(0.2, 0.22, 0.54), 0.5, 1.3, 3.3, 3.75, 0.03);
        tanganKe(S, A, 1, V(0.34, 0.19, 0.5), 0.7, 1.5, 3.3, 3.75, 0.025);
        return (t) => { const u = halus(t, 1.6, 2.8);
          pip.position.set(0.26, 0.185 + Math.sin(t * (7 - u * 4)) * 0.003 * (1 - u * 0.7), 0.47);
          pip.rotation.set(0.14 - u * 0.1, -0.7 + u * 0.4, -0.12 + u * 0.1); }; } },
    balut: { lama: 6.0, set: 'kamar-pagi', pelaku: 'arsy', benda: 'pita-koral', dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'pita-koral', 'kuncir-kendur'],
      titik: { 'lepas-pita': 1.7, 'pita-ke-sayap': 3.6, 'simpul-jadi': 5.2, kontak: 1.7 },
      boleh: [{ a: 'pita-koral', b: 'kepala', sebab: 'pita dilepas dari kuncir Arsy sendiri', dari: 0, sampai: 2.2 },
        { a: 'kuncir-kendur', b: 'kepala', sebab: 'untaian kuncir kendur menempel di kepala Arsy', dari: 0, sampai: 6.75 },
        { a: 'pita-koral', b: 'lengan', sebab: 'tangan Arsy memegang pita saat melilit sayap Pip', dari: 1.5, sampai: 5.3 },
        { a: 'pita-koral', b: 'jari', sebab: 'jari Arsy menjepit pita saat menyimpul balutan', dari: 1.5, sampai: 5.3 },
        { a: 'kuncir-kendur', b: 'lengan', sebab: 'untaian rambut kendur tersentuh lengan saat pita dilepas', dari: 1.2, sampai: 2.4 },
        { a: 'pita-koral', b: 'pip', sebab: 'pita melilit sayap Pip sebagai balutan luka', dari: 5.2, sampai: 6.0 }],
      kamera: { dekat: { ukuran: 'dekat', di: (t) => ({ pos: V(lerp(-2.15, -1.75, halus(t, 0, 6.75)), 1.22, 3.45), lihat: V(0.0, 0.6, 0.42), fov: 36 }) } },
      bangun(S) { const { A, pip } = panggung(S, { emosi: [[0, 'curiga'], [2.2, 'sedih'], [4.6, 'lega'], [5.8, 'senang']], hadap: 0.55, fase: 'balut', geserKotak: -0.1,
          kunci: [[0.5, 0.8, { jong: 0.22, condong: 0.2, pitch: 0.08, yaw: -0.35 }], [2.6, 1.1, { jong: 0.26, condong: 0.56, pitch: 0.52, gy: 0.45 }],
            [5.4, 0.9, { jong: 0.24, condong: 0.46, pitch: 0.35 }]] });
        S.pakai(buatPita(S), A, 'kepala', { p: [0.17, 0.16, -0.1], r: [0, 0.4, 0.3], langkah: [
          { t: 1.7, mulai: 0.8, ambil: [A, 1], cara: 'jepit', titik: [0, 0.01, 0] },
          { t: 3.6, dari: 2.3, ke: [0.17, 0.37, 0.58], dekat: true },
          { t: 5.2, dari: 4.2, taruh: [0.15, 0.28, 0.56] }] });
        S.pakai(buatKendur(S), A, 'kepala', { p: [0.15, 0.13, -0.12], r: [0, 0.3, 0.2] });
        tanganKe(S, A, -1, V(0.05, 0.26, 0.6), 2.4, 3.2, 6.2, 6.75, 0.03);
        tanganKe(S, A, 1, V(-0.05, 0.38, 0.7), 5.3, 5.8, 6.4, 6.75, 0.04);
        return (t) => { const u = halus(t, 3.8, 5.4);
          pip.position.set(0.16, 0.185 + Math.sin(t * 3) * 0.002, 0.47);
          pip.rotation.set(0.08 - u * 0.06, -0.45 + u * 0.25, -0.08 + u * 0.06); }; } },
    kuat: { lama: 3.5, set: 'kamar-pagi', pelaku: 'arsy', benda: 'pip', dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'kuncir-kendur'],
      titik: { 'kepak-kuat': 1.6, kontak: 1.0 }, boleh: [{ a: 'pip', b: 'udara', sebab: 'Pip mengepak kuat sampai terangkat dari kain kotak', dari: 1.2, sampai: 3.5 }],
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(1.75, 1.45, halus(t, 0, 4)), 1.7, 2.85), lihat: V(0.0, 0.55, 0.4), fov: 39 }) } },
      bangun(S) { const { A, pip } = panggung(S, { emosi: [[0, 'lega'], [1.8, 'senang'], [3.2, 'bangga']], hadap: 0.6, fase: 'kendur',
          pipOpsi: { pita: true, turun: false }, kunci: LUTUT(0.42) });
        tanganKe(S, A, -1, V(0.08, 0.18, 0.64), 0.3, 1.0, 3.5, 4.0);
        return (t) => { const u = halus(t, 1.2, 1.7) * (1 - halus(t, 2.9, 3.6));
          pip.position.set(0.26, 0.185 + u * (0.03 + Math.abs(Math.sin(t * 16)) * 0.02), 0.47);
          pip.rotation.set(-u * 0.3, -0.3, Math.sin(t * 16) * 0.14 * u); }; } },
    tenang: { lama: 2.25, set: 'kamar-pagi', pelaku: 'arsy', benda: 'pip', dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'kuncir-kendur'],
      titik: { 'pita-bertahan': 0.9, kontak: 0.9 },
      kamera: { dekat: { ukuran: 'dekat', di: () => ({ pos: V(1.3, 0.82, 3.2), lihat: V(-0.05, 0.56, 0.45), fov: 33 }) } },
      bangun(S) { const { A, pip } = panggung(S, { emosi: [[0, 'senang'], [1.6, 'lega']], hadap: 0.62, fase: 'kendur',
          pipOpsi: { pita: true, turun: false }, kunci: LUTUT(0.48) });
        tanganKe(S, A, 1, V(0.33, 0.24, 0.54), 0.2, 0.9, 2.1, 2.5, 0.025);
        return (t) => { pip.position.set(0.26, 0.185 + Math.sin(t * 2.6) * 0.0025, 0.47);
          pip.rotation.set(0.04, -0.35 + Math.sin(t * 1.8) * 0.07, 0); }; } },
    lompat: { lama: 2.5, set: 'kamar-pagi', pelaku: 'arsy', benda: 'pip', dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'kuncir-kendur'],
      titik: { 'pip-melompat': 1.1, kontak: 1.1 }, boleh: [{ a: 'pip', b: 'udara', sebab: 'Pip melompat kecil dua kali di dalam kotak', dari: 0.8, sampai: 2.5 }],
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(-2.45, -2.15, halus(t, 0, 3)), 1.02, 3.95), lihat: V(0.1, 0.6, 0.4), fov: 42 }) } },
      bangun(S) { const { A, pip } = panggung(S, { emosi: [[0, 'senang'], [1.3, 'kaget'], [2.2, 'tertawa']], hadap: 0.55, fase: 'kendur',
          pipOpsi: { pita: true, turun: false },
          kunci: [[0.6, 0.7, { jong: 0.22, condong: 0.3, pitch: 0.35 }], [1.8, 0.7, { jong: 0.16, condong: 0.12, pitch: -0.05 }]] });
        tanganKe(S, A, -1, V(0.06, 0.18, 0.64), 0.3, 0.9, 2.6, 3.0);
        tanganKe(S, A, 1, V(0.42, 0.18, 0.64), 0.3, 0.9, 2.6, 3.0);
        return (t) => { const hop = Math.max(0, Math.sin(clamp((t - 0.8) / 1.4) * Math.PI * 2)) * halus(t, 0.8, 1.0) * (1 - halus(t, 2.2, 2.7));
          pip.position.set(0.26, 0.185 + hop * 0.07, 0.47);
          pip.rotation.set(-hop * 0.35, -0.3 + hop * 0.3, hop * 0.12); }; } },
    label: { lama: 5.75, set: 'kamar-pagi', pelaku: 'arsy', benda: 'label-pip', dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'label-pip', 'pensil', 'kuncir-kendur'],
      titik: { 'tulis-label': 1.6, 'label-terbalik': 4.3, 'pip-terbaca': 4.9, kontak: 1.6 }, boleh: [{ a: 'pip', b: 'udara', sebab: 'Pip terangkat sesaat saat menciap namanya', dari: 4.8, sampai: 5.75 }],
      kamera: { dekat: { ukuran: 'dekat', di: (t) => ({ pos: V(lerp(1.65, 1.25, halus(t, 0, 6.25)), lerp(1.48, 1.08, halus(t, 0, 6.25)), lerp(3.85, 3.25, halus(t, 0, 6.25))), lihat: V(0.02, 0.52, 0.44), fov: 37 }) } },
      bangun(S) { const { A, pip } = panggung(S, { emosi: [[0, 'senang'], [3.4, 'curiga'], [4.8, 'bangga']], hadap: 0.58, fase: 'kendur', geserKotak: -0.1,
          pipOpsi: { pita: true, turun: false },
          kunci: [[0.5, 1.0, { jong: 0.26, condong: 0.54, pitch: 0.52, gy: 0.5 }], [4.4, 0.9, { jong: 0.22, condong: 0.42, pitch: 0.32, yaw: 0.25 }]] });
        const label = S.benda((k) => {
          papan(k, { p: [0, 0, 0], u: [0.25, 0.095, 0.008], w: S.pal.krem, jenis: 'kain' });
          tulis(k, 'PIP', 0, 0, 0.008, 0.0145, TINTA);
          papan(k, { p: [0, 0.052, 0], u: [0.25, 0.012, 0.01], w: S.pal.koral, jenis: 'kain' });
        }, { jari: 0.13, nama: 'label-pip' });
        const pensil = S.benda((k) => {
          k.tambah(new THREE.CylinderGeometry(0.011, 0.011, 0.17, 10), S.pal.mustar, { tebal: 2 });
          k.tambah(new THREE.ConeGeometry(0.011, 0.035, 10), { a: '#e8c898', b: '#a87ab8' }, { p: [0, -0.1, 0], r: [Math.PI, 0, 0], tebal: 1.8 });
        }, { jari: 0.09, nama: 'pensil' });
        S.gestur.bawa(label, { letak: { badan: [-0.08, 0.02, 0.42] }, putar: [0, Math.PI, 0], langkah: [
          { t: 0, mulai: -1, ambil: [A, -1], cara: 'jepit', titik: [0, 0, 0.06] },
          { t: 1.2, dari: 0.6, ke: [-0.16, 0.3, 0.84], dekat: true },
          { t: 4.3, mulai: 3.9, oper: [A, 1], cara: 'jepit', titik: [0, 0, 0.06], lepas: 4.55 },
          { t: 4.85, dari: 4.55, ke: [0.1, 0.42, 0.82], dekat: true },
          { t: 5.0, jatuh: [0.1, 0.21, 0.66], putar: [-0.35, 0, 0], sampai: 5.3 }] });
        S.gestur.bawa(pensil, { letak: { badan: [0.18, -0.05, 0.38] }, langkah: [
          { t: 0, mulai: -1, ambil: [A, 1], cara: 'jepit', titik: [0, 0.03, 0] },
          { t: 1.6, dari: 1.15, ke: [0.0, 0.38, 0.92], dekat: true },
          { t: 2.5, dari: 1.9, ke: [-0.08, 0.38, 0.92], dekat: true },
          { t: 3.1, dari: 2.65, ke: [-0.02, 0.36, 0.88], dekat: true },
          { t: 3.25, jatuh: [-0.08, 0.05, 0.84], putar: [Math.PI / 2, 0, 0.4], sampai: 3.5 }] });
        tanganKe(S, A, 1, V(-0.05, 0.44, 0.82), 3.5, 3.85, 3.9, 4.15, 0.04);
        tanganKe(S, A, -1, V(-0.32, 0.48, 0.72), 5.05, 5.35, 6.0, 6.25, 0.04);
        return (t) => { const u = halus(t, 4.8, 5.15) * (1 - halus(t, 5.7, 6.15));
          pip.position.set(0.16, 0.185 + u * 0.02, 0.47); pip.rotation.set(-u * 0.45, -0.3, 0); }; } },
  },
});
