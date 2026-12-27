// dapur-nenek-misi: dapur nenek sore hari, berlapis depan-tengah-belakang.
// Denah: kompor + panci sup beruap kiri-depan, meja teh tengah-kanan (nenek duduk),
// jendela belakang, lemari es kanan, pintu masuk kiri-belakang. Arsy masuk naik vacuum
// dari kiri, kacamata hampir jatuh ke sup, ditangkap, diserahkan, hormat, lalu vacuum
// membawanya pergi ke depan-kiri. Kamera berganti sudut tiap lakon (bukan satu panggung).
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, clamp, lerp } from '../../engine/core/util.js';
import { lantai, dinding, meja, papan, rak, bohlam } from '../../engine/world/perangkat.js';
import { berdiri, susunLangkah, jejakan } from '../../engine/motion/jalan.js';
import { halus } from '../../engine/motion/membal.js';

function kacamata(S, { embun = false } = {}) {
  const { pal } = S;
  return S.benda((k) => {
    for (const s of [-1, 1]) {
      k.tambah(new THREE.TorusGeometry(0.047, 0.009, 10, 28), pal.koral, { p: [s * 0.056, 0, 0], tebal: 3.4, jenis: 'logam' });
      k.tambah(new THREE.CylinderGeometry(0.042, 0.042, 0.004, 24), { a: '#9fd8d2', b: '#7fb4d8' },
        { p: [s * 0.056, 0, -0.002], r: [Math.PI / 2, 0, 0], tebal: 0.6, jenis: 'nyala' });
      k.tambah(new THREE.BoxGeometry(0.01, 0.01, 0.065), pal.koral, { p: [s * 0.104, 0.012, -0.03], tebal: 2.6, jenis: 'logam' });
    }
    k.tambah(new THREE.BoxGeometry(0.035, 0.01, 0.01), pal.koral, { p: [0, 0.018, 0], tebal: 3, jenis: 'logam' });
    if (embun) k.tambah(new THREE.CylinderGeometry(0.04, 0.04, 0.006, 24), { a: '#ffffff', b: '#e8f0ff' },
      { p: [0.056, 0, 0.004], r: [Math.PI / 2, 0, 0], tebal: 0.4, jenis: 'nyala' });
  }, { jari: 0.11, nama: 'kacamata' });
}

function vacuum(S) {
  const { pal } = S;
  return S.benda((k) => {
    k.tambah(new THREE.CylinderGeometry(0.2, 0.21, 0.09, 28), pal.toska, { p: [0, 0, 0], tebal: 3.6, jenis: 'logam' });
    k.tambah(new THREE.CylinderGeometry(0.16, 0.18, 0.035, 28), pal.krem, { p: [0, 0.06, 0], tebal: 3, jenis: 'logam' });
    k.tambah(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 18), pal.koral, { p: [0, 0.09, 0], tebal: 3, jenis: 'logam' });
    k.tambah(new THREE.SphereGeometry(0.028, 14, 10), pal.lampu, { p: [0, 0.02, 0.2], tebal: 2, jenis: 'nyala' });
    for (const s of [-1, 1]) k.tambah(new THREE.SphereGeometry(0.016, 10, 8), pal.jendela, { p: [s * 0.09, 0.055, 0.15], tebal: 1.6, jenis: 'nyala' });
  }, { jari: 0.22, nama: 'vacuum' });
}

function cangkir(S) {
  const { pal } = S;
  return S.benda((k) => {
    k.tambah(new THREE.CylinderGeometry(0.052, 0.04, 0.07, 20), pal.krem, { p: [0, 0, 0], tebal: 3, jenis: 'batu' });
    k.tambah(new THREE.CylinderGeometry(0.046, 0.046, 0.008, 20), { a: '#b8562f', b: '#9a4a34' }, { p: [0, 0.032, 0], tebal: 1, jenis: 'nyala' });
    k.tambah(new THREE.TorusGeometry(0.028, 0.008, 8, 18, Math.PI), pal.koral, { p: [0.055, 0, 0], r: [0, 0, -Math.PI / 2], tebal: 2.4 });
  }, { jari: 0.06, nama: 'cangkir' });
}

// Uap: tiga lengkung pale yang naik-turun pelan (fungsi murni t).
function uap(S, x, y, z, skala = 1) {
  const g = S.benda((k) => {
    for (let i = 0; i < 3; i++) k.tambah(new THREE.TorusGeometry(0.07 + i * 0.025, 0.016, 8, 20, Math.PI * 1.15),
      { a: '#ffffff', b: '#dfe6ff' }, { p: [(i - 1) * 0.07, i * 0.11, 0], r: [0, 0.4 * i, 0.5], tebal: 0.7, jenis: 'nyala' });
  }, { jari: 0.16, nama: 'uap', terbang: true, penting: false });
  g.scale.setScalar(skala);
  S.tiap((t) => { g.position.set(x + 0.02 * Math.sin(t * 1.6), y + 0.035 * Math.sin(t * 2.1), z); g.rotation.y = 0.25 * Math.sin(t * 0.9); });
  return g;
}

function setDapur(S) {
  const { pal } = S;
  S.set((k) => {
    lantai(k, { x0: -3.4, x1: 3.4, z0: -2.6, z1: 3.0, w: pal.ubin[1], w2: pal.ubin[0], garis: 0.68 });
    k.tambah(new THREE.CylinderGeometry(0.95, 0.95, 0.018, 36).scale(1.3, 1, 0.8), pal.toska, { p: [0.55, 0.009, 0.55], tebal: 2.6, jenis: 'kain' });
    dinding(k, { dari: [-3.4, -2.6], ke: [3.4, -2.6], tinggi: 4.4, w: { a: '#f6dfba', b: '#8d94cc' }, bingkai: pal.koral,
      bukaan: [{ dari: 2.6, sampai: 4.1, bawah: 1.15, atas: 2.7 }, { dari: 0.35, sampai: 1.3, bawah: 0, atas: 2.25 }] });
    dinding(k, { dari: [3.4, -2.6], ke: [3.4, 3.0], tinggi: 4.4, w: pal.tembok, bingkai: pal.koral });
    for (const s of [-1, 1]) papan(k, { p: [-0.05 + s * 0.92, 2.0, -2.48], u: [0.32, 1.8, 0.05], w: pal.koral, jenis: 'kain' });
    // kabinet + kompor kiri-belakang, panci sup di atasnya
    papan(k, { p: [-1.95, 0.45, -2.25], u: [2.1, 0.9, 0.62], w: pal.toska });
    papan(k, { p: [-1.95, 0.93, -2.25], u: [2.2, 0.06, 0.7], w: pal.krem });
    for (let i = 0; i < 3; i++) papan(k, { p: [-2.62 + i * 0.67, 0.45, -1.92], u: [0.56, 0.72, 0.03], w: pal.jendela });
    papan(k, { p: [-2.35, 0.97, -2.25], u: [0.78, 0.03, 0.55], w: pal.jendela, jenis: 'logam' });
    k.tambah(new THREE.CylinderGeometry(0.27, 0.24, 0.3, 26), pal.koral, { p: [-2.35, 1.14, -2.25], tebal: 3.8, jenis: 'logam' });
    k.tambah(new THREE.CylinderGeometry(0.24, 0.24, 0.025, 26), { a: '#f0a63a', b: '#d98a4a' }, { p: [-2.35, 1.3, -2.25], tebal: 1.4, jenis: 'nyala' });
    for (const s of [-1, 1]) k.tambah(new THREE.TorusGeometry(0.06, 0.014, 8, 18, Math.PI), pal.jendela,
      { p: [-2.35 + s * 0.28, 1.18, -2.25], r: [0, 0, s * Math.PI / 2], tebal: 2.6, jenis: 'logam' });
    // rak toples di dinding + lemari es kanan + jam
    rak(k, { p: [1.65, 1.35, -2.42], u: [1.15, 0.85, 0.26], tingkat: 2, w: pal.mustar, isi: [pal.koral, pal.toska, pal.krem], benih: 11 });
    papan(k, { p: [2.85, 0.95, -1.7], u: [0.85, 1.9, 0.75], w: pal.krem, jenis: 'logam' });
    papan(k, { p: [2.85, 1.32, -1.3], u: [0.7, 0.04, 0.03], w: pal.toska });
    papan(k, { p: [2.6, 1.62, -1.29], u: [0.16, 0.2, 0.02], r: [0, 0, 0.12], w: pal.mustar });
    papan(k, { p: [2.88, 1.45, -1.29], u: [0.14, 0.17, 0.02], r: [0, 0, -0.1], w: pal.koral });
    // meja teh tengah-kanan + kursi nenek + kursi kosong + teko
    meja(k, { p: [0.7, 0, -0.55], u: [1.1, 0.74, 0.9], w: pal.mustar, w2: pal.koral });
    papan(k, { p: [0.7, 0.755, -0.55], u: [0.95, 0.025, 0.72], w: pal.krem, jenis: 'kain' });
    const kursi = (x, z, r) => {
      papan(k, { p: [x, 0.45, z], u: [0.4, 0.05, 0.4], r: [0, r, 0], w: pal.toska });
      papan(k, { p: [x - Math.sin(r) * 0.3, 0.82, z - Math.cos(r) * 0.3], u: [0.42, 0.62, 0.05], r: [-0.1, r, 0], w: pal.toska });
      for (const i of [-1, 1]) for (const j of [-1, 1])
        papan(k, { p: [x + i * 0.19 * Math.cos(r) + j * 0.18 * Math.sin(r), 0.22, z - i * 0.19 * Math.sin(r) + j * 0.18 * Math.cos(r)], u: [0.045, 0.44, 0.045], w: pal.koral });
    };
    kursi(1.7, -0.48, -0.72);
    kursi(0.35, -0.5, Math.PI / 2 - 0.2);
    k.tambah(new THREE.SphereGeometry(0.11, 20, 14).scale(1, 0.85, 1), pal.toska, { p: [1.15, 0.86, -0.78], tebal: 3.4, jenis: 'logam' });
    k.tambah(new THREE.CylinderGeometry(0.014, 0.026, 0.13, 10), pal.toska, { p: [1.02, 0.92, -0.78], r: [0, 0, 0.85], tebal: 2.6, jenis: 'logam' });
    k.tambah(new THREE.SphereGeometry(0.028, 12, 8), pal.mustar, { p: [1.15, 0.97, -0.78], tebal: 2.2 });
    bohlam(k, { p: [0.95, 2.25, -0.55], r: 0.075, tali: 0.75, w: pal.koral, nyala: pal.lampu });
    // panci sup kedua di meja depan-kiri (lapisan depan untuk shot sup)
    meja(k, { p: [-1.7, 0, 1.05], u: [1.15, 0.72, 0.8], w: pal.toska, w2: pal.mustar });
    k.tambah(new THREE.CylinderGeometry(0.3, 0.26, 0.32, 26), pal.mustar, { p: [-1.7, 0.9, 1.05], tebal: 3.8, jenis: 'logam' });
    k.tambah(new THREE.CylinderGeometry(0.27, 0.27, 0.025, 26), { a: '#f0a63a', b: '#d98a4a' }, { p: [-1.7, 1.07, 1.05], tebal: 1.4, jenis: 'nyala' });
    for (let i = 0; i < 5; i++) k.tambah(new THREE.SphereGeometry(0.035, 10, 8), i % 2 ? pal.koral : pal.daun[0],
      { p: [-1.7 + 0.15 * Math.cos(i * 1.7), 1.09, 1.05 + 0.15 * Math.sin(i * 1.7)], tebal: 1.6 });
    // tanaman jendela + keranjang sayur depan kanan
    k.tambah(new THREE.CylinderGeometry(0.13, 0.1, 0.22, 14), pal.koral, { p: [-0.62, 1.26, -2.45], tebal: 3, jenis: 'batu' });
    for (let i = 0; i < 5; i++) k.tambah(new THREE.SphereGeometry(0.11, 10, 8), pal.daun[i % 3],
      { p: [-0.62 + 0.1 * Math.cos(i * 1.3), 1.48 + 0.07 * (i % 2), -2.45 + 0.08 * Math.sin(i * 1.3)], tebal: 2.4, jenis: 'daun' });
    k.tambah(new THREE.CylinderGeometry(0.3, 0.23, 0.26, 18), pal.mustar, { p: [2.45, 0.13, 1.35], tebal: 3, jenis: 'kayu' });
    for (let i = 0; i < 4; i++) k.tambah(new THREE.SphereGeometry(0.085, 12, 9), i % 2 ? pal.koral : pal.daun[1],
      { p: [2.45 + 0.13 * Math.cos(i * 1.6), 0.3, 1.35 + 0.13 * Math.sin(i * 1.6)], tebal: 2.4 });
  });
  S.langit();
  S.info.angin = V(0.05, 0, 0.04);
}

const jalanKe = (x0, z0, x1, z1, hadap, mulai, dt, n) => jejakan(
  [...berdiri(V(x0, 0, z0), hadap),
   ...susunLangkah(mulai, [{ dt, angkat: 0.075, ayun: 0.2,
     titik: Array.from({ length: n }, (_, i) => {
       const u = Math.min(1, (i + 1) / (n - 1));
       return { c: V(lerp(x0, x1, u), 0, lerp(z0, z1, u)), a: hadap };
     }) }])], { jarak: 0.066 });

const jalanDua = (x0, z0, x1, z1, x2, z2, hadap, mulai, dt, n, mulai2) => jejakan(
  [...berdiri(V(x0, 0, z0), hadap),
   ...susunLangkah(mulai, [{ dt, angkat: 0.075, ayun: 0.2,
     titik: Array.from({ length: n }, (_, i) => {
       const u = Math.min(1, (i + 1) / (n - 1));
       return { c: V(lerp(x0, x1, u), 0, lerp(z0, z1, u)), a: hadap }; }) }]),
   ...susunLangkah(mulai2, [{ dt: 0.3, angkat: 0.06, ayun: 0.15,
     titik: Array.from({ length: 3 }, (_, i) => {
       const u = Math.min(1, (i + 1) / 2);
       return { c: V(lerp(x1, x2, u), 0, lerp(z1, z2, u)), a: hadap }; }) }])], { jarak: 0.066 });

const kam = (x, y, z, lx, ly, lz, fov, ukuran) => ({ ukuran, di: () => ({ pos: V(x, y, z), lihat: V(lx, ly, lz), fov }) });
// Nenek duduk di kursi meja teh, menghadap Arsy (kiri-depan).
const nenekDuduk = (S, emosi, kunci = []) => { const N = S.aktor('nenek', {
  ...S.gestur.duduk('nenek', { kursi: [1.7, 0.45, -0.48], hadap: -0.72, tepi: 0.2 }),
  emosi, kunci });
  N.tangan = [-1, 1].map((sd) => (t) => N.bebas(t, sd, { lengan: [0.5, 0.75, 0.5], tangan: 'santai' }));
  return N; };

export default adegan({
  id: 'dapur-nenek-misi', untuk: 'arsy-first-mission',
  keterangan: 'Dapur nenek: Arsy tiba naik vacuum, kacamata hampir jatuh ke sup, diserahkan ke nenek, hormat, lalu vacuum membawanya pergi.',
  tokoh: { arsy: { dari: 'anak', sebutan: 'Arsy' }, nenek: { dari: 'nenek', sebutan: 'Grandma' } },
  lakon: {
    // Sup: masuk naik vacuum dari kiri, oleng di atas panci depan, kacamata lepas-jatuh-ditangkap tangan kiri.
    sup: { lama: 3.75, set: 'dapur-sore', pelaku: 'arsy', benda: 'kacamata',
      aset: ['kuas-arsy', 'kacamata', 'vacuum', 'kuas-nenek'], titik: { oleng: 1.0, lepas: 1.55, tangkap: 2.15 },
      posisi: { kacamata: [-1.5, 1.45, 0.7], vacuum: [-1.55, 0.05, 0.35] }, dalam: true,
      bangun(S) {
        setDapur(S); uap(S, -1.7, 1.18, 1.05, 1.15); uap(S, -2.35, 1.42, -2.25, 0.9);
        const g = kacamata(S), vac = vacuum(S);

        const O = S.aktor('arsy', { jalan: jalanKe(-2.1, -0.05, -0.85, 0.35, 1.05, 0.15, 0.5, 8),
          emosi: [[0, 'bangga'], [1.0, 'kaget'], [1.6, 'takut'], [2.4, 'lega']],
          kunci: [[0.8, 0.5, { roll: 0.3, condong: 0.22, pitch: 0.3 }], [2.2, 0.6, { roll: -0.12, pitch: 0.1 }]],
          loncat: (t) => 0.24 + 0.01 * Math.sin(t * 9) });
        O.tangan[1] = (t) => t < 1.4 ? O.bebas(t, 1, { lengan: [0.25, 0.55, 0.95], tangan: 'terbuka' }) : O.bebas(t, 1, { lengan: [0.1, 0.9, 1.1], tangan: 'terbuka' });
        S.gestur.bawa(g, { letak: { badan: [0.06, 0.4, 0.26] }, langkah: [
          { t: 0, mulai: -1, ambil: [O, 1], cara: 'jepit', titik: [0, 0.055, 0] },
          { t: 1.55, jatuh: [-1.44, 1.22, 0.7], sampai: 2.05, putar: [0, 0.2, 0], jungkir: 0.5 },
          { t: 2.05, mulai: 1.8, ambil: [O, -1], cara: 'jepit', titik: [0, 0.075, 0] },
          { t: 3.0, dari: 2.4, ke: { badan: [-0.18, 0.3, 0.42] } }] });
        S.tiap((t) => { const a = O.Jl.akar(t); vac.position.set(a.x, 0.055, a.z);
          vac.rotation.y = lerp(1.2, 0.55, halus(t, 0.1, 2)) + 0.06 * Math.sin(t * 9); });
        nenekDuduk(S, [[0, 'netral'], [1.2, 'kaget'], [2.6, 'senang']],
          [[0.8, 0.6, { gx: -0.6, yaw: -0.45, pitch: 0.1 }]]);
        return (t) => { S.T.sorot(V(-1.2, 1.0, 0.5)); S.T.lampuTetap([{ p: V(0.95, 2.2, -0.55), warna: '#ffb060', kuat: 1.1 }]); };
      },
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(-0.35, 0.45, halus(t, 0.2, 3.2)), 1.5, 3.55), lihat: V(lerp(-1.75, -1.05, halus(t, 0.2, 3.2)), 0.95, 0.35), fov: 36 }) },
                luas: kam(0.4, 1.85, 5.8, -0.2, 1.0, -0.6, 37, 'luas') } },
    // Embun: dekat, kacamata berembun diangkat, teh beruap di meja, nenek menanti.
    embun: { lama: 4.5, set: 'dapur-sore', pelaku: 'arsy', benda: 'kacamata',
      aset: ['kuas-arsy', 'kacamata', 'kuas-nenek', 'cangkir'], titik: { angkat: 1.2, teh: 2.6 },
      posisi: { kacamata: [-0.35, 1.25, 0.75], cangkir: [1.24, 0.81, -0.3] }, dalam: true,
      bangun(S) {
        setDapur(S); uap(S, 1.16, 0.92, -0.32, 0.55); uap(S, -1.7, 1.18, 1.05, 1.0);
        const g = kacamata(S, { embun: true }), cup = cangkir(S);
        S.gestur.bawa(cup, { letak: [1.05, 0.805, -0.3], langkah: [] });
        const O = S.aktor('arsy', { tempat: V(-0.35, 0, 0.55), hadap: 0.55,
          emosi: [[0, 'lega'], [1.8, 'bangga']],
          kunci: [[0.6, 0.7, { pitch: -0.12, gx: 0.35, yaw: 0.3 }], [2.6, 0.7, { gx: 0.65, yaw: 0.6 }]] });
        O.tangan[1] = (t) => O.bebas(t, 1, { lengan: [0.25, 0.55, 0.95], tangan: 'terbuka' });
        S.gestur.bawa(g, { putar: [0, 1.2, 0], letak: { badan: [-0.18, 0.3, 0.42] }, langkah: [
          { t: 0, mulai: -1, ambil: [O, -1], cara: 'jepit', titik: [0, 0.075, 0] },
          { t: 1.4, dari: 0.7, ke: { badan: [-0.1, 0.44, 0.42] } }] });
        nenekDuduk(S, [[0, 'senang']], [[0.5, 0.8, { gx: -0.5, yaw: -0.4 }]]);
        return () => { S.T.sorot(V(-0.2, 1.05, 0.4)); S.T.lampuTetap([{ p: V(0.95, 2.2, -0.55), warna: '#ffb060', kuat: 1.1 }]); };
      },
      kamera: { dekat: kam(0.55, 1.42, 2.35, -0.3, 1.12, 0.45, 33, 'dekat'),
                sedang: kam(1.15, 1.55, 3.6, 0.1, 1.0, -0.2, 35, 'sedang') } },
    // Serah: Arsy berjalan ke meja, oper kacamata ke tangan nenek.
    serah: { lama: 3.25, set: 'dapur-sore', pelaku: 'arsy', benda: 'kacamata',
      aset: ['kuas-arsy', 'kacamata', 'kuas-nenek'], titik: { oper: 2.0, terima: 2.5 },
      posisi: { kacamata: [0.1, 1.2, 0.4] }, dalam: true,
      bangun(S) {
        setDapur(S); uap(S, 1.16, 0.92, -0.32, 0.55);
        const g = kacamata(S, { embun: true });
        const O = S.aktor('arsy', { jalan: jalanDua(-0.35, 0.55, 0.94, 0.3, 0.76, 0.44, 1.35, 0.2, 0.32, 5, 2.0),
          emosi: [[0, 'bangga'], [2.0, 'senang']],
          kunci: [[1.2, 0.6, { condong: 0.18, pitch: 0.08, gx: 0.4, yaw: 0.35 }]] });
        O.tangan[0] = (t) => O.bebas(t, -1, { lengan: t < 1.95 ? [0.2, 0.8, 0.95] : [0.05, 0.95, 1.15], tangan: 'terbuka' });
        const N = nenekDuduk(S, [[0, 'senang'], [2.2, 'lega']], [[1.0, 0.7, { gx: -0.55, yaw: -0.45, condong: 0.42 }]]);
        S.gestur.bawa(g, { letak: { badan: [-0.1, 0.3, 0.3] }, langkah: [
          { t: 0, mulai: -1, ambil: [O, -1], cara: 'jepit', titik: [0, 0.055, 0] },
          { t: 1.85, dari: 1.2, ke: [1.72, 1.08, -0.32] },
          { t: 2.05, mulai: 1.3, oper: [N, 1], cara: 'jepit', titik: [0, 0.075, 0], lepas: 2.35 },
          { t: 2.6, dari: 2.1, ke: { badan: [0.2, 0.22, 0.5] } }] });
        return () => { S.T.sorot(V(0.7, 1.0, -0.1)); S.T.lampuTetap([{ p: V(0.95, 2.2, -0.55), warna: '#ffb060', kuat: 1.1 }]); };
      },
      kamera: { sedang: kam(-0.15, 1.55, 3.8, 0.95, 1.05, -0.2, 36, 'sedang'),
                dekat: kam(-0.5, 1.35, 2.2, 0.8, 1.05, -0.3, 33, 'dekat') } },
    // Pakai: potongan ke kacamata sudah di wajah nenek (satu lensa berembun), nenek tersenyum.
    pakai: { lama: 4.25, set: 'dapur-sore', pelaku: 'nenek', benda: 'kacamata',
      aset: ['kuas-nenek', 'kacamata', 'kuas-arsy', 'cangkir'], titik: { senyum: 1.4 },
      posisi: { kacamata: [1.45, 1.25, -0.35], cangkir: [1.24, 0.81, -0.3] }, dalam: true,
      bangun(S) {
        setDapur(S); uap(S, 1.16, 0.92, -0.32, 0.55);
        const g = kacamata(S, { embun: true }), cup = cangkir(S);
        S.gestur.bawa(cup, { letak: [1.05, 0.805, -0.3], langkah: [] });
        const N = nenekDuduk(S, [[0, 'lega'], [1.2, 'senang'], [2.6, 'tertawa']],
          [[0.6, 0.8, { gx: -0.45, yaw: -0.38, pitch: -0.05 }], [2.8, 0.7, { pitch: 0.14, gy: -0.3 }]]);
        g.scale.setScalar(0.82); S.pakai(g, N, 'kepala', { p: [0, 0.045, 0.145], r: [0, 0, 0] });
        const O = S.aktor('arsy', { tempat: V(0.32, 0, 0.38), hadap: 1.35,
          emosi: [[0, 'senang'], [2.4, 'bangga']],
          kunci: [[0.8, 0.7, { pitch: -0.1, condong: -0.05 }]] });
        void O;
        return () => { S.T.sorot(V(1.1, 1.1, -0.3)); S.T.lampuTetap([{ p: V(0.95, 2.2, -0.55), warna: '#ffb060', kuat: 1.2 }]); };
      },
      kamera: { dekat: kam(0.62, 1.52, 2.35, 1.5, 1.15, -0.45, 33, 'dekat'),
                sedang: kam(-0.25, 1.55, 3.4, 0.85, 1.05, -0.3, 35, 'sedang') } },
    // Hormat: Arsy hormat, nenek mengangkat cangkir teh yang masih hangat.
    hormat: { lama: 2.75, set: 'dapur-sore', pelaku: 'arsy', benda: 'cangkir',
      aset: ['kuas-arsy', 'kuas-nenek', 'kacamata', 'cangkir'], titik: { hormat: 0.7, teguk: 1.8 },
      posisi: { cangkir: [1.24, 0.81, -0.3] }, dalam: true,
      bangun(S) {
        setDapur(S); uap(S, 1.16, 0.95, -0.32, 0.5);
        const g = kacamata(S, { embun: true }), cup = cangkir(S);
        const N = nenekDuduk(S, [[0, 'senang']], [[0.6, 0.7, { gx: -0.45, yaw: -0.38 }]]);
        g.scale.setScalar(0.82); S.pakai(g, N, 'kepala', { p: [0, 0.045, 0.145], r: [0, 0, 0] });
        S.gestur.bawa(cup, { letak: { badan: [0.08, 0.05, 0.34] }, langkah: [
          { t: 0, mulai: -1, ambil: [N, 1], cara: 'telapak' },
          { t: 2.0, dari: 1.2, ke: { badan: [0.02, 0.34, 0.36] } }] });
        const O = S.aktor('arsy', { tempat: V(0.32, 0, 0.38), hadap: 1.1,
          emosi: [[0, 'bangga'], [1.6, 'senang']],
          kunci: [[0.4, 0.5, { pitch: -0.12, condong: -0.06 }]] });
        const lama = O.tangan[1];
        O.tangan[1] = (t) => { const u = halus(t, 0.45, 0.85) * (1 - halus(t, 2.35, 2.7));
          return u <= 0 ? lama(t) : S.campurTangan(lama(t),
            S.pegang(O, t, 1, { p: O.gantung(t, [0.16, 0.34, 0.14]), r: 0.03, lekuk: 0.08, buka: 0.55 }), u); };
        return () => { S.T.sorot(V(0.9, 1.05, -0.2)); S.T.lampuTetap([{ p: V(0.95, 2.2, -0.55), warna: '#ffb060', kuat: 1.2 }]); };
      },
      kamera: { sedang: kam(-0.55, 1.6, 3.55, 0.9, 1.02, -0.3, 35, 'sedang'),
                dekat: kam(0.1, 1.42, 2.25, 0.75, 1.1, -0.25, 33, 'dekat') } },
    // Pergi: vacuum menyenggol Arsy, membawanya mundur ke depan-kiri sambil melambai; nenek melambai balik.
    pergi: { lama: 5.75, set: 'dapur-sore', pelaku: 'arsy', benda: 'vacuum',
      aset: ['kuas-arsy', 'vacuum', 'kuas-nenek', 'kacamata'], titik: { senggol: 1.15, lambai: 3.85 },
      posisi: { vacuum: [-0.5, 0.05, 0.75] }, dalam: true,
      bangun(S) {
        setDapur(S); uap(S, 1.16, 0.92, -0.32, 0.5);
        const g = kacamata(S, { embun: true }), vac = vacuum(S);
        const jalur = (t) => { const u = halus(t, 0.35, 5.2); return V(lerp(-0.55, 0.32, halus(t, 0.35, 1.65)) - 1.2 * halus(t, 1.7, 5.2), 0.055,
          lerp(0.95, 0.62, halus(t, 0.35, 1.65)) + 1.0 * halus(t, 1.7, 5.2)); };
        S.tiap((t) => { const a = O.Jl.akar(t), u = halus(t, 1.8, 2.3);
          vac.position.copy(jalur(t).lerp(V(a.x, 0.055, a.z), u));
          vac.rotation.y = lerp(2.6, -2.2, halus(t, 1.4, 2.6)) + 0.05 * Math.sin(t * 8); });
        const N = nenekDuduk(S, [[0, 'senang'], [2.2, 'kaget'], [3.4, 'tertawa']],
          [[1.6, 0.7, { gx: -0.6, yaw: -0.5 }]]);
        g.scale.setScalar(0.82); S.pakai(g, N, 'kepala', { p: [0, 0.045, 0.145], r: [0, 0, 0] });
        const lamaN = N.tangan[1];
        N.tangan[1] = (t) => { const u = halus(t, 3.65, 4.25);
          return u <= 0 ? lamaN(t) : S.campurTangan(lamaN(t),
            N.bebas(t, 1, { lengan: [2.15 + 0.3 * Math.sin(t * 7), 0.5, 1.05], tangan: 'terbuka' }), u); };
        const O = S.aktor('arsy', { jalan: jalanKe(0.32, 0.38, -0.85, 1.6, -0.35, 1.55, 0.52, 8),
          emosi: [[0, 'senang'], [1.25, 'kaget'], [3.2, 'bangga']],
          kunci: [[1.1, 0.45, { roll: 0.26, condong: -0.18 }], [3.0, 0.7, { roll: -0.08, pitch: -0.1 }]],
          loncat: (t) => { const u = clamp((t - 1.2) / 0.55); return t < 1.75 ? 0.22 * 4 * u * (1 - u) + 0.24 * halus(t, 1.5, 1.75) : 0.24 + 0.01 * Math.sin(t * 9); } });
        const lama = O.tangan[1];
        O.tangan[1] = (t) => { const u = halus(t, 3.55, 4.15);
          return u <= 0 ? lama(t) : S.campurTangan(lama(t),
            O.bebas(t, 1, { lengan: [2.15 + 0.35 * Math.sin(t * 8), 0.5, 1.1], tangan: 'terbuka' }), u); };
        return () => { S.T.sorot(V(0.2, 1.0, 0.2)); S.T.lampuTetap([{ p: V(0.95, 2.2, -0.55), warna: '#ffb060', kuat: 1.1 }]); };
      },
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(1.5, 0.35, halus(t, 1.5, 5)), 1.55, lerp(3.7, 4.3, halus(t, 1.5, 5))), lihat: V(lerp(0.75, -0.75, halus(t, 1.5, 5)), 1.0, 0.15), fov: 36 }) },
                dekat: kam(1.35, 1.4, 2.6, 0.1, 1.05, 0.35, 33, 'dekat') } },
  },
});
