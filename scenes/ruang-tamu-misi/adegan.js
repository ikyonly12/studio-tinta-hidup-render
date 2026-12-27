// ruang-tamu-misi: ruang tamu nenek sore hari. Denah: meja samping kiri (kacamata),
// sofa tengah (kucing penjaga di sandaran tangan kanan), jendela kiri-belakang menembakkan
// sinar matahari miring melintasi lantai, pintu dapur bercahaya hangat di kanan-belakang.
// Arsy bergerak kiri -> kanan menuju pintu; kamera di sisi depan (z+) dibiarkan terbuka.
// Benda cerita: kacamata koral nenek, satu pemilik lewat S.gestur.bawa di tiap lakon.
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, clamp, lerp } from '../../engine/core/util.js';
import { lantai, dinding, meja, papan, rak, bohlam } from '../../engine/world/perangkat.js';
import { kucing } from '../../engine/world/kehidupan.js';
import { berdiri, susunLangkah, jejakan } from '../../engine/motion/jalan.js';
import { halus } from '../../engine/motion/membal.js';

const KANAN = 1.15;

function kacamata(S, { embun = false } = {}) {
  const { pal } = S;
  return S.benda((k) => {
    for (const s of [-1, 1]) {
      k.tambah(new THREE.TorusGeometry(0.047, 0.009, 10, 28), pal.koral, { p: [s * 0.056, 0, 0], tebal: 3.4, jenis: 'logam' });
      k.tambah(new THREE.CylinderGeometry(0.042, 0.042, 0.004, 24), { a: '#dff2ee', b: '#b9d4e8' },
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

function setRuang(S) {
  const { pal } = S;
  S.set((k) => {
    lantai(k, { x0: -3.4, x1: 3.4, z0: -2.4, z1: 2.8, w: pal.ubin[0], w2: pal.ubin[1], garis: 0.85 });
    k.tambah(new THREE.CylinderGeometry(1.05, 1.05, 0.018, 36).scale(1.25, 1, 0.78), pal.koral, { p: [0.1, 0.009, 0.35], tebal: 2.6, jenis: 'kain' });
    k.tambah(new THREE.CylinderGeometry(0.78, 0.78, 0.022, 36).scale(1.25, 1, 0.78), pal.mustar, { p: [0.1, 0.011, 0.35], tebal: 2, jenis: 'kain' });
    dinding(k, { dari: [-3.4, -2.4], ke: [3.4, -2.4], tinggi: 4.4, w: pal.krem, bingkai: pal.toska,
      bukaan: [{ dari: 0.7, sampai: 2.1, bawah: 1.05, atas: 2.75 }, { dari: 5.15, sampai: 6.15, bawah: 0, atas: 2.25 }] });
    dinding(k, { dari: [-3.4, -2.4], ke: [-3.4, 2.8], tinggi: 4.4, w: pal.tembok, bingkai: pal.toska });
    k.tambah(new THREE.BoxGeometry(1.5, 2.6, 0.06), { a: '#ffd98a', b: '#ffca70' }, { p: [2.25, 1.3, -3.1], tebal: 0, jenis: 'nyala' });
    bohlam(k, { p: [2.25, 2.0, -2.85], r: 0.07, tali: 0.5, w: pal.koral, nyala: pal.lampu });
    for (const s of [-1, 1]) papan(k, { p: [-2.0 + s * 0.82, 1.95, -2.28], u: [0.3, 1.95, 0.05], w: pal.toska, jenis: 'kain' });
    for (let i = 0; i < 4; i++) papan(k, { p: [-1.55 + i * 0.52, 0.012, -0.95 + i * 0.34], u: [0.34, 0.012, 2.3], r: [0, 0.62, 0], w: { a: '#fff0a0', b: '#ffe9a8' }, jenis: 'nyala' });
    const sofa = (x, z, w) => {
      papan(k, { p: [x, 0.3, z], u: [1.9, 0.42, 0.82], w, jenis: 'kain' });
      papan(k, { p: [x, 0.78, z - 0.34], u: [1.9, 0.72, 0.2], w, jenis: 'kain' });
      for (const s of [-1, 1]) papan(k, { p: [x + s * 0.88, 0.52, z], u: [0.24, 0.62, 0.86], w, jenis: 'kain' });
      for (const s of [-1, 1]) papan(k, { p: [x + s * 0.44, 0.55, z + 0.06], u: [0.8, 0.14, 0.62], w: pal.krem, jenis: 'kain' });
      papan(k, { p: [x - 0.55, 0.78, z - 0.18], u: [0.42, 0.42, 0.13], r: [-0.16, 0.1, 0.06], w: pal.mustar, jenis: 'kain' });
    };
    sofa(-0.55, -1.15, pal.toska);
    meja(k, { p: [-1.85, 0, 0.55], u: [0.62, 0.78, 0.5], w: pal.mustar, w2: pal.koral });
    bohlam(k, { p: [-2.02, 1.24, 0.42], r: 0.055, tali: 0.42, w: pal.koral, nyala: pal.lampu });
    papan(k, { p: [-2.02, 0.99, 0.42], u: [0.05, 0.44, 0.05], w: pal.jendela });
    papan(k, { p: [-1.68, 0.8, 0.68], u: [0.3, 0.045, 0.22], r: [0, 0.35, 0], w: pal.toska });
    papan(k, { p: [-1.68, 0.845, 0.68], u: [0.26, 0.04, 0.19], r: [0, 0.18, 0], w: pal.krem });
    rak(k, { p: [0.95, 0, -2.18], u: [0.95, 1.85, 0.3], tingkat: 3, w: pal.mustar, isi: [pal.koral, pal.toska, pal.krem, pal.mustar], benih: 7 });
    papan(k, { p: [-0.35, 2.35, -2.32], u: [0.62, 0.48, 0.05], w: pal.koral });
    papan(k, { p: [-0.35, 2.35, -2.28], u: [0.5, 0.36, 0.03], w: pal.krem });
    k.tambah(new THREE.TorusGeometry(0.21, 0.035, 10, 30), pal.toska, { p: [1.95, 2.75, -2.34], tebal: 3 });
    k.tambah(new THREE.CylinderGeometry(0.19, 0.19, 0.03, 28), pal.krem, { p: [1.95, 2.75, -2.35], r: [Math.PI / 2, 0, 0], tebal: 2 });
    papan(k, { p: [1.95, 2.83, -2.31], u: [0.025, 0.16, 0.02], w: pal.jendela });
    papan(k, { p: [2.03, 2.72, -2.31], u: [0.13, 0.025, 0.02], r: [0, 0, -0.5], w: pal.jendela });
    k.tambah(new THREE.CylinderGeometry(0.17, 0.13, 0.3, 16), pal.koral, { p: [-2.85, 0.15, 0.9], tebal: 3, jenis: 'batu' });
    for (let i = 0; i < 6; i++) k.tambah(new THREE.SphereGeometry(0.16, 10, 8), pal.daun[i % 3],
      { p: [-2.85 + 0.17 * Math.cos(i * 1.05), 0.55 + 0.13 * (i % 3), 0.9 + 0.17 * Math.sin(i * 1.05)], s: [1, 0.8, 1], tebal: 2.6, jenis: 'daun' });
    papan(k, { p: [-2.35, 0.07, 1.55], u: [0.14, 0.14, 0.14], r: [0, 0.4, 0], w: pal.mustar });
    papan(k, { p: [-2.16, 0.07, 1.62], u: [0.14, 0.14, 0.14], r: [0, -0.2, 0], w: pal.toska });
  });
  S.langit();
  S.info.angin = V(0.08, 0, 0.03);
}

function penjaga(S, pos) {
  const cat = kucing(S.T, { a: '#fbeed2', b: '#d8dcf5' }, { a: '#e8694a', b: '#c45a7a' },
    { syal: { warna: S.pal.mustar, cara: 'leher', panjang: 0.22 } });
  cat.g.scale.setScalar(1.55);
  S.tambah(cat);
  S.tiap((t) => { const q = pos(t); cat.set({ p: q.p, hadap: q.hadap ?? 0.25, duduk: q.duduk ?? 1, kepala: q.kepala ?? [0, 0], t }); });
  return cat;
}

const jalanKe = (x0, z0, x1, z1, hadap, mulai, dt, n) => jejakan(
  [...berdiri(V(x0, 0, z0), hadap),
   ...susunLangkah(mulai, [{ dt, angkat: 0.075, ayun: 0.2,
     titik: Array.from({ length: n }, (_, i) => {
       const u = Math.min(1, (i + 1) / (n - 1));
       return { c: V(lerp(x0, x1, u), 0, lerp(z0, z1, u)), a: hadap };
     }) }])], { jarak: 0.066 });

const kam = (x, y, z, lx, ly, lz, fov, ukuran) => ({ ukuran, di: () => ({ pos: V(x, y, z), lihat: V(lx, ly, lz), fov }) });

export default adegan({
  id: 'ruang-tamu-misi', untuk: 'arsy-first-mission',
  keterangan: 'Ruang tamu nenek: Arsy mengambil kacamata dan menyeberang ke pintu dapur melewati sinar matahari, kucing penjaga sofa, dan robot vacuum.',
  tokoh: { arsy: { dari: 'anak', sebutan: 'Arsy' } },
  lakon: {
    ambil: { lama: 3.75, set: 'ruang-tamu-sore', pelaku: 'arsy', benda: 'kacamata',
      aset: ['kuas-arsy', 'kacamata'], titik: { sambar: 0.95, angkat: 1.75, tatap: 2.2 },
      posisi: { kacamata: [-1.6, 0.92, 0.58] }, dalam: true,
      bangun(S) {
        setRuang(S);
        const g = kacamata(S);
        const O = S.aktor('arsy', { tempat: V(-1.24, 0, 0.42), hadap: -0.85,
          emosi: [[0, 'curiga'], [0.7, 'kaget'], [1.5, 'bangga']],
          kunci: [[0.1, 0.4, { gy: -0.5, pitch: 0.22, condong: 0.1 }], [1.2, 0.5, { gy: 0.1, pitch: -0.05, condong: 0, yaw: 0.55 }]] });
        S.gestur.bawa(g, { letak: [-1.6, 0.92, 0.58], putar: [0, 0.3, 0], langkah: [
          { t: 0.95, mulai: 0.05, ambil: [O, 1], cara: 'jepit', titik: [0, 0.055, 0] },
          { t: 1.75, dari: 1.05, ke: { badan: [0.18, 0.26, 0.42] } }] });
        penjaga(S, () => ({ p: V(0.33, 0.83, -1.12), duduk: 1, kepala: [0, 0.5] }));
        return () => S.T.sorot(V(-1.3, 0.85, -0.2));
      },
      kamera: { dekat: kam(-0.55, 1.28, 1.75, -1.35, 0.92, -0.3, 33, 'dekat'),
                sedang: kam(0.15, 1.42, 2.9, -1.25, 0.85, -0.3, 34, 'sedang') } },
    peta: { lama: 6.5, set: 'ruang-tamu-sore', pelaku: 'arsy', benda: 'kacamata',
      aset: ['kuas-arsy', 'kacamata'], titik: { tunjuk: 2.2, pintu: 3.6 },
      posisi: { kacamata: [-0.9, 1.0, 0.35] }, dalam: true,
      bangun(S) {
        setRuang(S);
        const g = kacamata(S);
        const O = S.aktor('arsy', { tempat: V(-1.05, 0, 0.25), hadap: 0.35,
          emosi: [[0, 'bangga'], [2.4, 'curiga'], [4.2, 'bangga']],
          kunci: [[0.4, 0.6, { gx: 0.4, yaw: 0.3 }], [2.2, 0.7, { gx: 0.75, yaw: 0.72, pitch: -0.04 }],
                  [4.0, 0.6, { gx: -0.2, yaw: -0.25, condong: 0.08 }]] });
        S.gestur.bawa(g, { letak: { badan: [0.15, 0.1, 0.3] }, langkah: [
          { t: 0, mulai: -1, ambil: [O, 1], cara: 'jepit', titik: [0, 0.055, 0] },
          { t: 2.2, dari: 1.5, ke: { badan: [0.16, 0.3, 0.36] } },
          { t: 4.6, dari: 3.9, ke: { badan: [0.14, 0.08, 0.3] } }] });
        penjaga(S, (t) => ({ p: V(0.33, 0.83 + 0.006 * Math.sin(t * 1.7), -1.12), duduk: 1, kepala: [0, 0.55] }));
        return () => S.T.sorot(V(-0.6, 0.9, 0));
      },
      kamera: { luas: kam(0.55, 1.75, 5.9, 0.05, 1.0, -0.7, 37, 'luas'),
                sedang: kam(0.35, 1.45, 3.4, -0.75, 0.92, 0.1, 34, 'sedang') } },
    berangkat: { lama: 4.0, set: 'ruang-tamu-sore', pelaku: 'arsy', benda: 'kacamata',
      aset: ['kuas-arsy', 'kacamata'], titik: { langkah: 0.5, berhenti: 2.9 },
      posisi: { kacamata: [-0.8, 1.0, 0.35] }, dalam: true,
      bangun(S) {
        setRuang(S);
        const g = kacamata(S);
        const O = S.aktor('arsy', { jalan: jalanKe(-1.05, 0.3, -0.05, 0.42, KANAN, 0.25, 0.3, 6),
          emosi: [[0, 'bangga'], [2.2, 'curiga']],
          kunci: [[0, 0.5, { condong: 0.14, pitch: -0.08 }], [2.3, 0.5, { condong: 0.3, pitch: 0.22, gy: -0.4 }]] });
        S.gestur.bawa(g, { letak: { badan: [0.15, 0.12, 0.3] }, langkah: [
          { t: 0, mulai: -1, ambil: [O, 1], cara: 'jepit', titik: [0, 0.055, 0] }] });
        penjaga(S, () => ({ p: V(0.33, 0.83, -1.12), duduk: 1, kepala: [0, 0.5] }));
        return () => S.T.sorot(V(-0.4, 0.85, 0.3));
      },
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(0.15, 0.95, halus(t, 0.3, 3)), 1.42, 3.35), lihat: V(lerp(-0.85, -0.05, halus(t, 0.3, 3)), 0.88, 0.25), fov: 34 }) },
                luas: kam(0.55, 1.75, 5.9, 0.05, 1.0, -0.7, 37, 'luas') } },
    laser: { lama: 6.75, set: 'ruang-tamu-sore', pelaku: 'arsy', benda: 'kacamata',
      aset: ['kuas-arsy', 'kacamata', 'laser'], titik: { beku: 0.9, limbo: 2.6, lolos: 4.6 },
      posisi: { kacamata: [0.1, 1.0, 0.45] }, dalam: true,
      bangun(S) {
        setRuang(S);
        const g = kacamata(S);
        const beam = S.benda((k) => k.tambah(new THREE.BoxGeometry(3.1, 0.035, 0.5), { a: '#fff3a6', b: '#ffe9a8' },
          { tebal: 0.8, jenis: 'nyala' }), { jari: 0.3, nama: 'laser', terbang: true, penting: false });
        beam.position.set(-0.85, 1.32, -0.18); beam.rotation.z = -0.52;
        const O = S.aktor('arsy', { jalan: jalanKe(-0.05, 0.42, 0.85, 0.5, KANAN, 1.7, 0.42, 6),
          emosi: [[0, 'curiga'], [0.9, 'kaget'], [2.4, 'takut'], [4.8, 'bangga']],
          kunci: [[0.5, 0.4, { pitch: 0.34, gy: -0.55, condong: 0.3 }],
                  [2.0, 0.9, { condong: -0.42, pitch: -0.3, jong: 0.1 }],
                  [4.4, 0.6, { condong: 0.05, pitch: -0.06, roll: 0.12 }]] });
        S.gestur.bawa(g, { letak: { badan: [0.15, 0.12, 0.3] }, langkah: [
          { t: 0, mulai: -1, ambil: [O, 1], cara: 'jepit', titik: [0, 0.055, 0] },
          { t: 2.6, dari: 1.9, ke: { badan: [0.1, 0.34, 0.28] } },
          { t: 4.9, dari: 4.3, ke: { badan: [0.15, 0.14, 0.3] } }] });
        penjaga(S, (t) => ({ p: V(0.33, 0.83, -1.12), duduk: 1, kepala: [0.3 * halus(t, 3.6, 4.6), 0.5 - 0.45 * halus(t, 3.6, 4.6)] }));
        return () => S.T.sorot(V(0.3, 0.85, 0.3));
      },
      kamera: { luas: kam(0.75, 1.7, 5.4, -0.1, 1.0, -0.5, 37, 'luas'),
                dekat: { ukuran: 'dekat', di: (t) => ({ pos: V(lerp(1.15, 1.85, halus(t, 2, 5)), 1.3, 2.15), lihat: V(lerp(0.05, 0.8, halus(t, 2, 5)), 0.92, 0.35), fov: 33 }) } } },
    penjaga: { lama: 5.5, set: 'ruang-tamu-sore', pelaku: 'arsy', benda: 'kacamata',
      aset: ['kuas-arsy', 'kacamata'], titik: { bangun: 1.1, bisik: 2.6 },
      posisi: { kacamata: [0.9, 1.0, 0.5] }, dalam: true,
      bangun(S) {
        setRuang(S);
        const g = kacamata(S);
        const O = S.aktor('arsy', { jalan: jalanKe(0.55, 0.55, 1.15, 0.35, KANAN, 0.5, 0.46, 5),
          emosi: [[0, 'curiga'], [1.2, 'kaget'], [2.4, 'malu']],
          kunci: [[0.6, 0.5, { gx: -0.55, yaw: -0.5, condong: 0.24 }], [2.6, 0.6, { gx: -0.3, yaw: -0.3, pitch: 0.12 }]] });
        S.gestur.bawa(g, { letak: { badan: [0.15, 0.1, 0.3] }, langkah: [
          { t: 0, mulai: -1, ambil: [O, 1], cara: 'jepit', titik: [0, 0.055, 0] }] });
        const lama = O.tangan[0];
        O.tangan[0] = (t) => { const u = halus(t, 2.2, 2.8) * (1 - halus(t, 4.6, 5.2));
          return u <= 0 ? lama(t) : S.campurTangan(lama(t), O.bebas(t, -1, { lengan: [0.9, 0.5, 0.7], tangan: 'terbuka' }), u); };
        penjaga(S, (t) => ({ p: V(0.33, 0.83, -1.12), duduk: 1 - 0.55 * halus(t, 1.0, 1.7),
          kepala: [0.55 * halus(t, 1.0, 1.8), 0.05] }));
        return () => S.T.sorot(V(0.8, 0.9, 0));
      },
      kamera: { sedang: kam(1.75, 1.45, 3.3, 0.55, 0.92, -0.35, 35, 'sedang'),
                dekat: kam(2.0, 1.3, 2.1, 1.05, 0.95, 0.2, 33, 'dekat') } },
    cakar: { lama: 5.25, set: 'ruang-tamu-sore', pelaku: 'arsy', benda: 'kacamata',
      aset: ['kuas-arsy', 'kacamata', 'bantal', 'vacuum'], titik: { sapu: 0.85, bantal: 1.25, planb: 3.1 },
      posisi: { kacamata: [1.2, 1.0, 0.4], vacuum: [2.35, 0.05, 0.75] }, dalam: true,
      bangun(S) {
        setRuang(S);
        const g = kacamata(S), vac = vacuum(S);
        vac.position.set(2.35, 0.055, 0.75); vac.rotation.y = -0.7;
        const bantal = S.benda((k) => papan(k, { p: [0, 0, 0], u: [0.42, 0.42, 0.13], w: S.pal.koral, jenis: 'kain' }),
          { jari: 0.24, nama: 'bantal' });
        S.gestur.bawa(bantal, { letak: [0.33, 0.9, -0.85], putar: [Math.PI / 2 - 0.1, 0, 0], langkah: [
          { t: 0.95, jatuh: [0.72, 0.095, -0.05], sampai: 1.55, putar: [Math.PI / 2, 0, 0], jungkir: 0.5 }] });
        const O = S.aktor('arsy', { jalan: jalanKe(1.15, 0.35, 1.62, 0.62, KANAN, 0.75, 0.3, 4),
          emosi: [[0, 'malu'], [0.85, 'kaget'], [2.2, 'geram'], [3.1, 'bangga']],
          kunci: [[0.7, 0.35, { condong: -0.3, roll: -0.22, pitch: -0.12 }],
                  [2.4, 0.5, { condong: 0.12, gx: 0.6, yaw: 0.55 }]],
          loncat: (t) => { const u = clamp((t - 0.8) / 0.55); return 0.17 * 4 * u * (1 - u); } });
        S.gestur.bawa(g, { letak: { badan: [0.15, 0.1, 0.3] }, langkah: [
          { t: 0, mulai: -1, ambil: [O, 1], cara: 'jepit', titik: [0, 0.055, 0] },
          { t: 1.1, dari: 0.8, ke: { badan: [0.08, 0.36, 0.28] } },
          { t: 2.6, dari: 2.1, ke: { badan: [0.15, 0.12, 0.3] } }] });
        S.gestur.tunjuk(O, -1, [2.35, 0.18, 0.75], { mulai: 2.9, sampai: 3.4, lepas: 4.5, habis: 5.0 });
        penjaga(S, (t) => { const u = halus(t, 0.7, 1.15), v = halus(t, 1.5, 2.3);
          return { p: V(lerp(0.33, 0.95, u), lerp(0.83, 0.62, u) + 0.22 * Math.sin(Math.PI * u) - 0.1 * v, lerp(-1.12, -0.45, u)),
            duduk: 0.35, hadap: 0.7, kepala: [0.4, -0.1] }; });
        return () => S.T.sorot(V(1.1, 0.9, 0.1));
      },
      kamera: { sedang: kam(2.35, 1.5, 3.6, 0.95, 0.85, -0.2, 36, 'sedang'),
                dekat: kam(2.55, 1.32, 2.5, 1.6, 0.95, 0.45, 33, 'dekat') } },
    vacuum: { lama: 6.0, set: 'ruang-tamu-sore', pelaku: 'arsy', benda: 'kacamata',
      aset: ['kuas-arsy', 'kacamata', 'vacuum'], titik: { nyala: 0.8, lompat: 2.3, naik: 3.0 },
      posisi: { kacamata: [1.7, 1.05, 0.65], vacuum: [2.35, 0.05, 0.75] }, dalam: true,
      bangun(S) {
        setRuang(S);
        const g = kacamata(S), vac = vacuum(S);
        const jalur = (t) => { const u = halus(t, 1.3, 3.0); return V(lerp(2.35, 1.74, u), 0.055, lerp(0.75, 0.6, u)); };
        const O = S.aktor('arsy', { jalan: jalanKe(1.62, 0.62, 1.78, 0.6, 0.5, 1.9, 0.34, 4),
          emosi: [[0, 'bangga'], [1.2, 'kaget'], [2.6, 'takut'], [4.2, 'geram']],
          kunci: [[1.0, 0.4, { pitch: 0.4, gy: -0.6, condong: 0.32 }],
                  [3.2, 0.6, { condong: -0.14, roll: 0.16, pitch: -0.1 }]],
          loncat: (t) => { const u = clamp((t - 2.0) / 0.6); return t < 2.6 ? 0.26 * 4 * u * (1 - u) + 0.24 * halus(t, 2.35, 2.6) : 0.24 + 0.01 * Math.sin(t * 9); } });
        S.gestur.bawa(g, { letak: { badan: [0.16, 0.14, 0.36] }, langkah: [
          { t: 0, mulai: -1, ambil: [O, 1], cara: 'jepit', titik: [0, 0.075, 0] },
          { t: 3.0, dari: 2.4, ke: { badan: [0.13, 0.36, 0.36] } }] });
        S.tiap((t) => { const a = O.Jl.akar(t), u = halus(t, 2.7, 3.2);
          vac.position.copy(jalur(t).lerp(V(a.x, 0.055, a.z), u));
          vac.rotation.y = -0.7 + 0.9 * halus(t, 1.1, 2.2) + 0.05 * Math.sin(t * 7) * halus(t, 1.1, 1.6); });
        penjaga(S, () => ({ p: V(0.95, 0.52, -0.45), duduk: 0.8, hadap: 0.8, kepala: [0.5, 0] }));
        return () => S.T.sorot(V(1.8, 0.9, 0.5));
      },
      kamera: { sedang: kam(3.1, 1.5, 3.5, 1.75, 0.85, 0.4, 35, 'sedang'),
                dekat: kam(3.15, 1.5, 2.9, 1.78, 0.78, 0.58, 36, 'dekat') } },
    tumpangan: { lama: 4.25, set: 'ruang-tamu-sore', pelaku: 'arsy', benda: 'kacamata',
      aset: ['kuas-arsy', 'kacamata', 'vacuum'], titik: { jalan: 0.4, pintu: 3.2 },
      posisi: { kacamata: [1.8, 1.2, 0.6], vacuum: [1.72, 0.05, 0.62] }, dalam: true,
      bangun(S) {
        setRuang(S);
        const g = kacamata(S), vac = vacuum(S);

        const O = S.aktor('arsy', { jalan: jalanKe(1.78, 0.6, 2.3, -0.5, 2.55, 0.35, 0.55, 7),
          emosi: [[0, 'geram'], [1.6, 'kaget'], [2.8, 'bangga']],
          kunci: [[0.4, 0.6, { roll: -0.06, condong: -0.1 }], [2.4, 0.7, { roll: 0.03, pitch: -0.14, gx: 0.4 }]],
          loncat: (t) => 0.24 + 0.01 * Math.sin(t * 9) });
        O.tangan[1] = (t) => O.bebas(t, 1, { lengan: [0.25, 0.55, 0.95], tangan: 'terbuka' });
        S.gestur.bawa(g, { letak: { badan: [-0.18, 0.22, 0.4] }, langkah: [
          { t: 0, mulai: -1, ambil: [O, -1], cara: 'jepit', titik: [0, 0.075, 0] }] });
        S.tiap((t) => { const a = O.Jl.akar(t); vac.position.set(a.x, 0.055, a.z);
          vac.rotation.y = lerp(0.25, 2.75, halus(t, 0.25, 1.4)) + 0.04 * Math.sin(t * 8); });
        penjaga(S, (t) => ({ p: V(0.95, 0.52, -0.45), duduk: 0.9, hadap: 0.9, kepala: [0.45 + 0.25 * Math.sin(t * 1.3), 0] }));
        return () => S.T.sorot(V(2.0, 0.95, 0));
      },
      kamera: { luas: { ukuran: 'luas', di: (t) => ({ pos: V(lerp(0.7, 1.5, halus(t, 0.3, 3.6)), 1.8, 5.6), lihat: V(lerp(0.7, 1.9, halus(t, 0.3, 3.6)), 1.0, -0.5), fov: 37 }) },
                sedang: kam(3.3, 1.55, 3.2, 2.0, 0.95, -0.1, 35, 'sedang') } },
  },
});
