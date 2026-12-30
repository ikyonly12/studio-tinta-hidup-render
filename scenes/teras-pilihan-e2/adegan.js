// teras-pilihan-e2: teras rumah Arsy pagi Day 2/10 untuk "arsy-e2".
// Denah: rumah kiri belakang dengan pintu+teras papan, gerbang tengah, gang sempit gelap
// di kiri antara dua rumah (wilayah kucing), lapak pasar ramai di kanan, Bukit Jam jauh tengah.
// Dua papan rute besar ALLEY (kiri, kucing) dan MARKET (kanan, kerumunan) di persimpangan.
// Landmark: Bukit Jam bermuka jam di tengah jauh, terbaca dari teras dan persimpangan.
// Skala: gerbang 1,1 m, lapak 2,2 m. Bahan: papan teras, batu jalan, kain lapak.
// Waktu pagi, cahaya kanan. Kontak: Arsy memeluk kotak label PIP, Bimo memegang paket biji kosong.
// Jejak: jemuran, pot, bangku teras tempat kucing menunggu, keranjang pasar.
// Lapis: depan tiang+pagar teras / aksi Arsy+Bimo+kotak / tengah gerbang+lapak+gang / jauh rumah+Bukit Jam.
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, clamp, lerp } from '../../engine/core/util.js';
import { halus } from '../../engine/motion/membal.js';
import { berdiri, susunLangkah, jejakan } from '../../engine/motion/jalan.js';
import { lantai, dinding, papan, meja, tiang, pohon, semak, rumah, kejauhan, taruh, peti, karung, kabel, rumput, pagar, bangku } from '../../engine/world/perangkat.js';
import { kucing } from '../../engine/world/kehidupan.js';
import { lariKucing } from '../../engine/motion/lari-kucing.js';
const KAYU = { a: '#9a5a3c', b: '#5f447e' }, KAYU2 = { a: '#7a3f3a', b: '#4d3672' };
const ORANYE = { a: '#f08a3c', b: '#c96a7a' }, BELANG = { a: '#c85a2a', b: '#8a4a72' }, TINTA = '#2b1636';
const GLIF = { A: ['010','101','111','101','101'], L: ['100','100','100','100','111'], E: ['111','100','110','100','111'],
  Y: ['101','101','010','010','010'], M: ['101','111','111','101','101'], R: ['110','101','110','101','101'],
  K: ['101','110','100','110','101'], T: ['111','010','010','010','010'], P: ['110','101','110','100','100'],
  I: ['111','010','010','010','111'] };
function tulis(k, teks, cx, cy, z, s, w) {
  const lebar = teks.length * 4 * s - s;
  [...teks].forEach((ch, n) => (GLIF[ch] ?? GLIF.I).forEach((baris, r) => [...baris].forEach((bit, c) => {
    if (bit === '1') papan(k, { p: [cx - lebar / 2 + (n * 4 + c) * s, cy + (2 - r) * s, z], u: [s * 0.92, s * 0.92, 0.016], w });
  })));
}
// Kotak yang dibawa: Pip menyembul, pita koral di sayap, label PIP di depan.
function kotakBawa(S) {
  return S.benda((k) => {
    const karton = { a: '#e8b06a', b: '#a87ab8' };
    papan(k, { p: [0, -0.082, 0], u: [0.36, 0.016, 0.26], w: karton });
    papan(k, { p: [0, -0.02, 0.122], u: [0.36, 0.11, 0.016], w: karton });
    papan(k, { p: [0, 0, -0.122], u: [0.36, 0.15, 0.016], w: karton });
    for (const s of [-1, 1]) papan(k, { p: [s * 0.172, -0.01, 0], u: [0.016, 0.13, 0.26], w: karton });
    papan(k, { p: [0, 0.038, 0.122], u: [0.37, 0.02, 0.032], w: S.pal.koral });
    papan(k, { p: [0, -0.03, 0], u: [0.31, 0.07, 0.21], w: S.pal.toska, jenis: 'kain' });
    papan(k, { p: [0, -0.018, 0.134], u: [0.25, 0.095, 0.008], w: S.pal.krem, jenis: 'kain' });
    tulis(k, 'PIP', 0, -0.018, 0.142, 0.0145, TINTA);
    k.tambah(new THREE.SphereGeometry(1, 16, 12).scale(0.058, 0.062, 0.066), S.pal.mustar, { p: [0.02, 0.075, 0.01], tebal: 3.2, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(1, 16, 12).scale(0.048, 0.046, 0.046), { a: '#f6cf86', b: '#d9a0b8' }, { p: [0.02, 0.14, 0.04], tebal: 3.2, jenis: 'kain' });
    k.tambah(new THREE.ConeGeometry(0.015, 0.042, 10).rotateX(Math.PI / 2), S.pal.koral, { p: [0.02, 0.132, 0.09], tebal: 2.2 });
    for (const s of [-1, 1]) k.tambah(new THREE.SphereGeometry(0.0065, 8, 8), TINTA, { p: [0.02 + s * 0.027, 0.152, 0.075], tebal: 0 });
    k.tambah(new THREE.TorusGeometry(0.042, 0.016, 8, 20), S.pal.koral, { p: [0.085, 0.075, 0.02], r: [0.4, 0.3, 0.9], tebal: 2.6, jenis: 'kain' });
    for (const s of [-1, 1]) k.tambah(new THREE.ConeGeometry(0.023, 0.062, 8), S.pal.koral, { p: [0.085 + s * 0.036, 0.125, 0.03], r: [0, 0, s * 1.9], tebal: 2.4, jenis: 'kain' });
  }, { jari: 0.2, nama: 'kotak-sepatu' });
}
function buatKendur(S) {
  return S.benda((k) => {
    for (let i = 0; i < 3; i++) k.tambah(new THREE.CapsuleGeometry(0.016 - i * 0.003, 0.16, 5, 10), { a: '#3a1f45', b: '#2c1a4a' },
      { p: [i * 0.035, -0.09, -i * 0.02], r: [0.25, 0, 0.35 + i * 0.22], tebal: 2.6, jenis: 'kain' });
  }, { jari: 0.09, nama: 'kuncir-kendur' });
}
function buatPaket(S) {
  return S.benda((k) => {
    papan(k, { p: [0, 0, 0], u: [0.17, 0.23, 0.035], w: { a: '#8fbf6a', b: '#5a7ab8' }, jenis: 'kain' });
    papan(k, { p: [0, 0.085, 0.02], u: [0.17, 0.05, 0.01], w: S.pal.mustar, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(1, 12, 10).scale(0.045, 0.055, 0.014), S.pal.krem, { p: [0, -0.03, 0.022], tebal: 2 });
    k.tambah(new THREE.ConeGeometry(0.02, 0.06, 8), { a: '#4a7a3a', b: '#3a5a8a' }, { p: [0, -0.025, 0.032], tebal: 1.8, jenis: 'daun' });
  }, { jari: 0.12, nama: 'paket-biji' });
}
function papanRute(k, pal, x, z, teks, wPapan) {
  tiang(k, { p: [x, 0, z], tinggi: 1.85, r: 0.04, w: KAYU2 });
  papan(k, { p: [x, 1.62, z], u: [1.18, 0.46, 0.045], w: wPapan, jenis: 'kain' });
  papan(k, { p: [x, 1.62, z + 0.028], u: [1.08, 0.37, 0.012], w: pal.krem, jenis: 'kain' });
  tulis(k, teks, x, 1.62, z + 0.04, 0.042, TINTA);
}
function setTeras(S) {
  const pal = S.pal;
  S.set((k) => {
    lantai(k, { x0: -8, x1: 8, z0: -7, z1: 5, w: pal.ubin[0], w2: pal.ubin[1] });
    // Rumah Arsy kiri belakang + teras papan + pintu terbuka.
    taruh(k, (q) => rumah(q, { u: [3.0, 2.6, 2.5], pal, benih: 17, penghuni: 'umum', rinci: 0.8 }), { p: [-3.1, 0, -3.1], ry: 0.18 });
    papan(k, { p: [-1.55, 0.09, -1.35], u: [2.4, 0.18, 1.15], w: KAYU });
    papan(k, { p: [-1.55, 0.045, -0.62], u: [2.4, 0.09, 0.32], w: KAYU2 });
    for (const x of [-2.65, -0.45]) tiang(k, { p: [x, 0.18, -0.95], tinggi: 2.15, r: 0.045, w: KAYU2 });
    papan(k, { p: [-1.55, 2.42, -1.25], u: [2.7, 0.05, 1.25], r: [0.18, 0, 0], w: pal.toska, jenis: 'kain' });
    bangku(k, { p: [-2.35, 0.18, -1.15], panjang: 1.05, tinggi: 0.42, lebar: 0.36, w: KAYU, sandaran: true });
    pagar(k, { dari: [-2.9, -0.35], ke: [-0.75, -0.35], tinggi: 0.85, w: KAYU, w2: KAYU2 });
    pagar(k, { dari: [0.75, -0.35], ke: [2.9, -0.35], tinggi: 0.85, w: KAYU, w2: KAYU2 });
    // Gang kiri: dua dinding rumah rapat, mulut gelap, peti dan kabel di atasnya.
    taruh(k, (q) => rumah(q, { u: [2.6, 2.9, 2.4], pal, benih: 29, penghuni: 'penjahit', rinci: 0.6 }), { p: [-4.6, 0, -4.6], ry: 0.55 });
    dinding(k, { dari: [-2.55, -2.2], ke: [-2.15, -5.2], tinggi: 3.1, tebal: 0.14, w: { a: '#8a6a72', b: '#4d447e' }, wKaki: KAYU2, kaki: 0.2 });
    dinding(k, { dari: [-1.15, -2.5], ke: [-1.35, -5.4], tinggi: 2.8, tebal: 0.14, w: { a: '#7a5a68', b: '#443a72' }, wKaki: KAYU2, kaki: 0.2 });
    papan(k, { p: [-1.78, 0.02, -3.6], u: [1.05, 0.04, 3.2], w: { a: '#5a4a62', b: '#332a55' } });
    taruh(k, (q) => peti(q, { p: [0, 0, 0], u: [0.55, 0.42, 0.45], w: KAYU2, w2: KAYU }), { p: [-2.35, 0, -2.7], ry: 0.4 });
    taruh(k, (q) => peti(q, { p: [0, 0, 0], u: [0.45, 0.36, 0.4], w: KAYU, w2: KAYU2, terbuka: true }), { p: [-1.25, 0, -3.15], ry: -0.3 });
    kabel(k, { dari: [-2.6, 3.0, -2.6], ke: [-1.2, 2.75, -3.4], lendut: 0.3, w: KAYU2 });
    kabel(k, { dari: [-2.4, 2.8, -3.8], ke: [-1.3, 3.05, -4.6], lendut: 0.26, w: KAYU2 });
    // Pasar kanan: dua lapak berawning, peti, karung, toples.
    for (const [lx, lz, warna] of [[2.75, -2.6, pal.koral], [4.35, -3.5, pal.toska]]) {
      meja(k, { p: [lx, 0, lz], u: [1.9, 0.78, 0.85], w: KAYU, w2: KAYU2, r: -0.1 });
      for (const s of [-1, 1]) tiang(k, { p: [lx + s * 0.95, 0, lz - 0.3], tinggi: 2.35, r: 0.04, w: KAYU2 });
      for (let i = 0; i < 5; i++) papan(k, { p: [lx - 0.88 + i * 0.44, 2.38 - i * 0.015, lz], u: [0.44, 0.03, 1.25], r: [0.2, 0, 0], w: i % 2 ? pal.krem : warna, jenis: 'kain' });
      for (let i = 0; i < 5; i++) k.tambah(new THREE.CylinderGeometry(0.09, 0.075, 0.25, 14), [pal.koral, pal.mustar, pal.krem, pal.toska, pal.koral][i],
        { p: [lx - 0.64 + i * 0.32, 0.93, lz], tebal: 2.6 });
    }
    taruh(k, (q) => peti(q, { p: [0, 0, 0], u: [0.6, 0.42, 0.45], w: KAYU, w2: KAYU2, terbuka: true }), { p: [1.85, 0, -1.55], ry: 0.3 });
    karung(k, { p: [3.6, 0, -1.7], s: 0.3, w: pal.mustar, tali: pal.koral });
    karung(k, { p: [3.95, 0, -1.35], s: 0.24, w: pal.toska, tali: pal.krem });
    pohon(k, { p: [-3.6, 0, -0.9], tinggi: 3.3, w: KAYU2, daun: pal.daun, bentuk: 'payung', benih: 6 });
    pohon(k, { p: [5.2, 0, -1.6], tinggi: 3.0, w: KAYU2, daun: pal.daun, bentuk: 'bulat', benih: 11 });
    semak(k, { p: [-0.95, 0, -0.55], s: 0.4, daun: pal.daun, benih: 3, bunga: pal.koral });
    taruh(k, (q) => peti(q, { p: [0, 0, 0], u: [0.62, 0.55, 0.52], w: KAYU, w2: KAYU2, terbuka: true }), { p: [-0.82, 0, 0.66], ry: 0.25 });
    semak(k, { p: [1.05, 0, -0.6], s: 0.36, daun: pal.daun, benih: 8 });
    rumput(k, { dari: [-3.2, -0.5], ke: [-1.1, -0.5], daun: pal.daun, benih: 4 });
    // Dua papan rute di persimpangan: kartu pilihan penonton yang nyata.
    papanRute(k, pal, -1.32, -1.95, 'ALLEY', { a: '#4a3a62', b: '#332a55' });
    papanRute(k, pal, 1.42, -1.95, 'MARKET', pal.koral);
    // Bukit Jam tengah jauh + kampung.
    const bx = 0.15, bz = -10.5;
    k.tambah(new THREE.SphereGeometry(1, 24, 16).scale(3.6, 2.2, 1.7), pal.daun[2], { p: [bx, -0.45, bz], tebal: 1.8, jenis: 'daun' });
    papan(k, { p: [bx, 2.35, bz], u: [0.72, 2.1, 0.72], w: pal.tembok });
    k.tambah(new THREE.ConeGeometry(0.68, 0.85, 4), pal.koral, { p: [bx, 3.8, bz], r: [0, Math.PI / 4, 0], tebal: 2 });
    k.tambah(new THREE.CylinderGeometry(0.33, 0.33, 0.07, 26).rotateX(Math.PI / 2), pal.krem, { p: [bx, 2.85, bz + 0.4], tebal: 1.8 });
    papan(k, { p: [bx, 2.94, bz + 0.46], u: [0.045, 0.22, 0.02], r: [0, 0, -0.5], w: TINTA });
    papan(k, { p: [bx + 0.07, 2.8, bz + 0.46], u: [0.045, 0.17, 0.02], r: [0, 0, 1.2], w: TINTA });
    kejauhan(k, { jenis: 'kampung', pal, benih: 23, x0: -9, x1: 9, z0: -11, lapis: 3 });
  });
  S.langit(); S.info.angin = V(0.22, 0, 0.08);
  S.hidupkan({
    warga: [{ p: V(2.2, 0, -2.05), s: 1.55, c: pal.toska }, { p: V(3.35, 0, -2.15), s: 1.5, c: pal.koral },
      { p: V(4.15, 0, -2.9), s: 1.45, c: pal.mustar }, { p: V(2.85, 0, -1.35), s: 1.4, c: pal.krem }],
    jemuran: [{ p: V(-2.9, 2.3, -2.2), w: 1.15, h: 0.55, c: [pal.koral, pal.krem, pal.toska] }],
    serpih: { x0: -3.5, x1: 4, y1: 2.8, z0: -3, z1: 1, jumlah: 26, warna: pal.daun },
  });
  S.depan([{ jenis: 'tiang', p: [-2.15, 0, 2.45], s: 1.0, w: KAYU2 }, { jenis: 'pot', p: [2.3, 0, 2.5], s: 0.95, w: pal.toska }]);
}
const jalanKe = (dari, hadap, titik, dt = 0.3) => jejakan(
  [...berdiri(V(dari[0], 0, dari[1]), hadap), ...susunLangkah(0, [{ dt, angkat: 0.085, ayun: 0.15, titik: titik.map(([x, z, a]) => ({ c: V(x, 0, z), a })) }])],
  { jarak: 0.062 });
function arsyBawa(S, { emosi, kunci, tempat, hadap, jalan }) {
  const A = S.aktor('arsy', jalan ? { jalan, emosi, kunci } : { tempat, hadap, emosi, kunci });
  S.pakai(S.sepatu(A, -1, { nama: 'sepatu-kiri' }), A, 'kakiKiri');
  S.pakai(buatKendur(S), A, 'kepala', { p: [0.15, 0.13, -0.12], r: [0, 0.3, 0.2] });
  S.gestur.bawa(kotakBawa(S), { letak: { badan: [0, -0.16, 0.49] }, langkah: [{ t: 0, mulai: -1, ambil: [A], cara: 'apit', lebar: 0.2, titik: [0, -0.02, 0] }] });
  return A;
}
function kucingBaru(S, skala = 1.9) { const c = kucing(S.T, ORANYE, BELANG); c.g.scale.setScalar(skala); S.tambah(c); return c; }
function tanganKe(S, A, sisi, titik, a, b, c, d, r = 0.045) {
  const bebas = A.tangan[sisi > 0 ? 1 : 0];
  A.tangan[sisi > 0 ? 1 : 0] = (t) => {
    const u = halus(t, a, b) * (1 - halus(t, c, d));
    if (u <= 0) return bebas(t);
    return S.raih(bebas(t), S.pegang(A, t, sisi, { p: typeof titik === 'function' ? titik(t) : titik, r, lekuk: 0.55, buka: 0.4 }), clamp(u));
  };
}
export default adegan({
  id: 'teras-pilihan-e2', untuk: 'arsy-e2', waktu: 'pagi',
  keterangan: 'Teras dan persimpangan pagi Day 2/10: Bimo menyebut biji Nenek Sari, kucing menunggu mengikuti bau kotak, Arsy menawarkan pilihan gang atau pasar.',
  tokoh: {
    arsy: { dari: 'anak', sebutan: 'Arsy' },
    bimo: { dari: 'bocah', sebutan: 'Bimo', skala: 0.92, sosok: { dari: 'bocah', rambut: 'jabrik' },
      siang: { jaket: '#3f8f7a', saku: '#5cab95', rambut: '#2c1a30' }, malam: { jaket: '#3a7a8a', saku: '#4c8a9a', rambut: '#241a40' } },
  },
  lakon: {
    keluar: { lama: 1.5833333, set: 'teras-pagi', pelaku: 'arsy', benda: 'kotak-sepatu',
      boleh: [{ a: 'kotak-sepatu', b: 'lengan', sebab: 'Arsy memeluk kotak Pip dengan dua lengan' }, { a: 'kotak-sepatu', b: 'jari', sebab: 'jari Arsy mengapit sisi kotak Pip' }],
      aset: ['arsy', 'kotak-sepatu', 'kuncir-kendur'],
      titik: { 'turun-teras': 0.9, kontak: 0.4 },
      kamera: { luas: { ukuran: 'luas', di: (t) => ({ pos: V(lerp(1.9, 1.55, halus(t, 0, 2)), 1.65, 4.9), lihat: V(-0.7, 0.95, -1.0), fov: 40 }) } },
      bangun(S) { setTeras(S);
        arsyBawa(S, { emosi: [[0, 'bangga'], [1.4, 'curiga']],
          jalan: jalanKe([-0.12, -0.55], 0.3, [[-0.08, -0.2, 0.4], [0.0, 0.14, 0.48], [0.08, 0.42, 0.5]], 0.34),
          kunci: [[0.6, 0.7, { condong: 0.14, pitch: 0.18 }]] });
        return () => {}; } },
    bimo: { lama: 3.5, set: 'teras-pagi', pelaku: 'bimo', benda: 'paket-biji',
      boleh: [{ a: 'kotak-sepatu', b: 'lengan', sebab: 'Arsy memeluk kotak Pip dengan dua lengan' }, { a: 'kotak-sepatu', b: 'jari', sebab: 'jari Arsy mengapit sisi kotak Pip' }, { a: 'paket-biji', b: 'lengan', sebab: 'paket biji dipegang tangan Bimo sepanjang shot' }],
      aset: ['arsy', 'bimo', 'kotak-sepatu', 'paket-biji', 'kuncir-kendur'],
      titik: { 'paket-kosong': 1.5, 'tunjuk-kebun': 2.7, kontak: 1.5 },
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(-1.95, -1.65, halus(t, 0, 4.25)), 1.3, 3.35), lihat: V(0.15, 0.85, -0.35), fov: 36 }) } },
      bangun(S) { setTeras(S);
        arsyBawa(S, { emosi: [[0, 'curiga'], [2.4, 'kaget'], [3.6, 'bangga']], tempat: V(-0.62, 0, 0.05), hadap: 0.95,
          kunci: [[0.6, 0.8, { condong: 0.12, pitch: 0.12, yaw: 0.3 }], [3.0, 0.8, { condong: 0.2, pitch: 0.3 }]] });
        const B = S.aktor('bimo', { tempat: V(0.45, 0, -0.35), hadap: -0.85, emosi: [[0, 'senang'], [1.8, 'curiga'], [3.2, 'lega']],
          kunci: [[0.7, 0.8, { condong: 0.16, pitch: 0.14 }], [2.6, 0.8, { yaw: 0.65, pitch: -0.08 }]] });
        S.gestur.bawa(buatPaket(S), { letak: { badan: [0.12, -0.28, 0.38] }, langkah: [
          { t: 0, mulai: -1, ambil: [B, 1], cara: 'jepit', titik: [0, 0.12, 0.02] },
          { t: 1.5, dari: 0.8, ke: [0.12, 0.9, 0.08], dekat: true },
          { t: 3.35, dari: 2.8, ke: { badan: [0.16, -0.34, 0.34] } }] });
        S.gestur.tunjuk(B, -1, [2.2, 1.6, -3.0], { mulai: 2.35, sampai: 2.75, lepas: 3.15, habis: 3.45 });
        return () => {}; } },
    pergi: { lama: 2.25, set: 'teras-pagi', pelaku: 'arsy', benda: 'kotak-sepatu',
      boleh: [{ a: 'kotak-sepatu', b: 'lengan', sebab: 'Arsy memeluk kotak Pip dengan dua lengan' }, { a: 'kotak-sepatu', b: 'jari', sebab: 'jari Arsy mengapit sisi kotak Pip' }, { a: 'sepatu-kiri', b: 'betis', sebab: 'sepatu dipakai di kaki kiri Arsy saat melangkah' }],
      aset: ['arsy', 'bimo', 'kotak-sepatu', 'kuncir-kendur'],
      titik: { 'langkah-pergi': 0.8, kontak: 0.5 },
      kamera: { dekat: { ukuran: 'dekat', di: (t) => ({ pos: V(lerp(1.85, 2.1, halus(t, 0, 2.75)), 1.22, 3.65), lihat: V(-0.3, 0.8, -0.1), fov: 35 }) } },
      bangun(S) { setTeras(S);
        arsyBawa(S, { emosi: [[0, 'bangga'], [1.6, 'senang']],
          jalan: jalanKe([-0.62, 0.05], 0.75, [[-0.62, 0.05, 0.75], [-0.42, -0.08, 0.35], [-0.18, -0.22, 0.1], [0.08, -0.34, -0.05]], 0.36),
          kunci: [[0.5, 0.7, { condong: 0.16, pitch: 0.22 }]] });
        S.aktor('bimo', { tempat: V(0.72, 0, -0.5), hadap: -0.9, emosi: [[0, 'lega'], [1.8, 'senang']],
          kunci: [[0.8, 0.8, { yaw: -0.3, pitch: 0.1 }]] });
        return () => {}; } },
    tunggu: { lama: 2.75, set: 'teras-pagi', pelaku: 'arsy', benda: 'kotak-sepatu',
      boleh: [{ a: 'kotak-sepatu', b: 'lengan', sebab: 'Arsy memeluk kotak Pip dengan dua lengan' }, { a: 'kotak-sepatu', b: 'jari', sebab: 'jari Arsy mengapit sisi kotak Pip' }],
      aset: ['arsy', 'kotak-sepatu', 'kucing-oranye', 'kuncir-kendur'],
      titik: { 'kucing-mencium': 1.1, 'mata-kucing': 1.9, kontak: 0.5 },
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(0.78, 0.45, halus(t, 0, 3)), 0.82, 2.75), lihat: V(-0.28, 0.58, -0.45), fov: 48 }) } },
      bangun(S) { setTeras(S);
        arsyBawa(S, { emosi: [[0, 'bangga'], [2.2, 'curiga']],
          jalan: jalanKe([0.08, -0.34], 0.15, [[0.08, -0.34, 0.15], [0.1, -0.62, 0.05], [0.1, -0.9, -0.02]], 0.42),
          kunci: [[1.8, 0.8, { yaw: -0.55, pitch: 0.2 }]] });
        const cat = kucingBaru(S);
        const jalur = lariKucing([{ t: 0, p: V(-0.62, 0.56, 0.55), duduk: 0.85, kepala: [0.6, 0.2] },
          { t: 0.85, p: V(-0.6, 0.56, 0.52), duduk: 0.2 },
          { t: 1.3, p: V(-0.5, 0, 0.18), loncat: 0.22 },
          { t: 2.95, p: V(-0.32, 0, -0.5), duduk: 0.35 },
          { t: 3.4, p: V(-0.3, 0, -0.62), duduk: 0.7 }], { skala: 1.9, langkah: 0.5 });
        return (t) => { cat.set(jalur.di(t)); }; } },
    gang: { lama: 3.5, set: 'teras-pagi', pelaku: 'arsy', benda: 'kotak-sepatu',
      boleh: [{ a: 'kotak-sepatu', b: 'lengan', sebab: 'Arsy memeluk kotak Pip dengan dua lengan' }, { a: 'kotak-sepatu', b: 'jari', sebab: 'jari Arsy mengapit sisi kotak Pip' }],
      aset: ['arsy', 'kotak-sepatu', 'kucing-oranye', 'kuncir-kendur'],
      titik: { 'tunjuk-gang': 1.6, 'kucing-di-gang': 2.4, kontak: 1.6 },
      kamera: { luas: { ukuran: 'luas', di: (t) => ({ pos: V(lerp(1.95, 1.65, halus(t, 0, 4.25)), 1.55, 4.0), lihat: V(-0.62, 0.92, -1.25), fov: 45 }) } },
      bangun(S) { setTeras(S);
        const A = arsyBawa(S, { emosi: [[0, 'curiga'], [2.2, 'takut'], [3.4, 'bangga']], tempat: V(0.1, 0, -0.9), hadap: -0.5,
          kunci: [[0.7, 0.8, { yaw: -0.55, pitch: 0.08 }], [2.8, 0.8, { yaw: 0.25, pitch: 0.25 }]] });
        const cat = kucingBaru(S);
        const jalur = lariKucing([{ t: 0, p: V(-0.72, 0, -0.5), duduk: 0.55, a: -2.45 },
          { t: 0.8, p: V(-0.72, 0, -0.5), duduk: 0.1, a: -2.6 },
          { t: 2.3, p: V(-0.55, 0, -0.58), a: -2.85 },
          { t: 3.5, p: V(-0.55, 0, -0.58), duduk: 0.8, a: 0.35 }], { skala: 1.9 });
        return (t) => { cat.set(jalur.di(t)); void A; }; } },
    pasar: { lama: 3.5, set: 'teras-pagi', pelaku: 'arsy', benda: 'kotak-sepatu',
      boleh: [{ a: 'kotak-sepatu', b: 'lengan', sebab: 'Arsy memeluk kotak Pip dengan dua lengan' }, { a: 'kotak-sepatu', b: 'jari', sebab: 'jari Arsy mengapit sisi kotak Pip' }],
      aset: ['arsy', 'kotak-sepatu', 'kuncir-kendur'],
      titik: { 'tutup-kotak': 1.7, 'pasar-ramai': 2.5, kontak: 1.7 },
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(-1.55, -1.3, halus(t, 0, 4)), 1.35, 3.25), lihat: V(0.65, 0.92, -1.1), fov: 39 }) } },
      bangun(S) { setTeras(S);
        arsyBawa(S, { emosi: [[0, 'curiga'], [2.0, 'takut'], [3.3, 'cemberut']], tempat: V(0.1, 0, -0.9), hadap: 0.75,
          kunci: [[0.6, 0.8, { yaw: 0.5, pitch: -0.05 }], [2.2, 0.9, { jong: 0.1, condong: 0.24, pitch: 0.34 }]] });
        return () => {}; } },
    pilih: { lama: 3.75, set: 'teras-pagi', pelaku: 'arsy', benda: 'kotak-sepatu',
      boleh: [{ a: 'kotak-sepatu', b: 'lengan', sebab: 'Arsy memeluk kotak Pip dengan dua lengan' }, { a: 'kotak-sepatu', b: 'jari', sebab: 'jari Arsy mengapit sisi kotak Pip' }],
      aset: ['arsy', 'kotak-sepatu', 'kucing-oranye', 'kuncir-kendur'],
      titik: { 'lihat-gang': 1.2, 'lihat-pasar': 2.3, 'tanya-penonton': 3.2, kontak: 3.2 },
      kamera: { dekat: { ukuran: 'dekat', di: (t) => ({ pos: V(lerp(0.55, 0.3, halus(t, 0, 4.25)), 1.18, 3.05), lihat: V(0.05, 0.88, -0.9), fov: 34 }) } },
      bangun(S) { setTeras(S);
        arsyBawa(S, { emosi: [[0, 'curiga'], [2.6, 'bangga']], tempat: V(0.05, 0, -0.95), hadap: 0.05,
          kunci: [[0.7, 0.55, { yaw: -0.7, pitch: 0.05 }], [1.7, 0.55, { yaw: 0.75, pitch: 0.02 }], [2.9, 0.8, { yaw: 0, pitch: 0.3, gy: 0.35 }]] });
        const cat = kucingBaru(S);
        return (t) => { cat.set({ p: V(-0.42, 0, 0.05), hadap: 0.55, duduk: 0.85, t, kepala: [0.1, Math.sin(t * 1.6) * 0.14] }); }; } },
    kartu: { lama: 6.25, set: 'teras-pagi', pelaku: 'arsy', benda: 'kotak-sepatu',
      boleh: [{ a: 'kotak-sepatu', b: 'lengan', sebab: 'Arsy memeluk kotak Pip dengan dua lengan' }, { a: 'kotak-sepatu', b: 'jari', sebab: 'jari Arsy mengapit sisi kotak Pip' }],
      aset: ['arsy', 'kotak-sepatu', 'kucing-oranye', 'kuncir-kendur'],
      titik: { 'kartu-rute': 1.0, 'kucing-menunggu': 3.4, kontak: 1.0 },
      kamera: { luas: { ukuran: 'luas', di: (t) => ({ pos: V(lerp(-0.85, 0.22, halus(t, 0, 7)), lerp(1.6, 1.28, halus(t, 0, 7)), lerp(6.9, 5.65, halus(t, 0, 7))), lihat: V(0.05, 1.0, -1.25), fov: 46 }) } },
      bangun(S) { setTeras(S);
        arsyBawa(S, { emosi: [[0, 'bangga'], [3.6, 'curiga'], [5.8, 'bangga']],
          jalan: jalanKe([0.05, -1.05], 0.02, [[0.05, -1.02, 0.02], [0.05, -0.92, 0.02], [0.05, -0.84, 0.02]], 1.15),
          kunci: [[1.2, 0.9, { yaw: -0.45, pitch: 0.12 }], [3.0, 0.9, { yaw: 0.5, pitch: 0.08 }], [5.0, 1.0, { yaw: 0, pitch: 0.28 }]] });
        const cat = kucingBaru(S);
        const jalur = lariKucing([{ t: 0, p: V(-0.42, 0, 0.05), duduk: 0.85, a: 0.55 },
          { t: 2.6, p: V(-0.42, 0, 0.05), duduk: 0.85, a: 0.55 },
          { t: 3.2, p: V(-0.4, 0, -0.22), a: 1.5 },
          { t: 5.4, p: V(0.55, 0, -0.18), a: 1.55 },
          { t: 6.0, p: V(0.78, 0, -0.3), duduk: 0.4, a: -0.7 },
          { t: 6.9, p: V(0.78, 0, -0.3), duduk: 0.85, a: -0.7 }], { skala: 1.9, langkah: 0.85 });
        return (t) => { cat.set(jalur.di(t)); }; } },
  },
});
