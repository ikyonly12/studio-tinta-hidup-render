// pintu-malam-e1: kamar Arsy malam hari untuk episode "arsy-e1" (Day 1/10).
// Denah: dinding belakang z=-1.6 berjendela ke Bukit Jam; pintu di dinding kanan x=1.85
// dengan celah bawah 7 cm; kotak Pip di karpet tengah, Arsy di sampingnya, matras di kiri.
// Landmark: jendela+Bukit Jam dan peta sepuluh titik di dinding. Skala: pintu 1,9 m.
// Bahan utama: papan lantai, kain karpet, karton kotak. Waktu: malam, lampu gantung hangat.
// Kontak: tangan Arsy merapikan kain di sekeliling Pip; cakar kucing menyelinap di celah pintu.
// Jejak pemakai: peta misi, toples di rak, pot tanaman, sepatu tersisa dekat pintu.
// Lapis: depan karpet+kotak / aksi Arsy+Pip / tengah meja+rak+peta / jauh jendela+Bukit Jam.
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, clamp, lerp } from '../../engine/core/util.js';
import { halus } from '../../engine/motion/membal.js';
import { lantai, dinding, papan, meja, rak, bohlam, potTinta, jendela } from '../../engine/world/perangkat.js';
import { kucing } from '../../engine/world/kehidupan.js';

const KAYU = { a: '#9a5a3c', b: '#5f447e' }, KAYU2 = { a: '#7a3f3a', b: '#4d3672' };
const ORANYE = { a: '#f08a3c', b: '#c96a7a' }, BELANG = { a: '#c85a2a', b: '#8a4a72' };

function pipKecil(S) {
  return S.benda((k) => {
    const gelap = { a: '#8a5a2a', b: '#5a4a8a' };
    k.tambah(new THREE.SphereGeometry(1, 18, 14).scale(0.045, 0.05, 0.055), S.pal.mustar, { p: [0, 0.005, 0], tebal: 3.4, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(1, 16, 12).scale(0.036, 0.034, 0.034), { a: '#f6cf86', b: '#d9a0b8' }, { p: [0, 0.045, 0.028], tebal: 3.2, jenis: 'kain' });
    k.tambah(new THREE.ConeGeometry(0.011, 0.032, 10).rotateX(Math.PI / 2), S.pal.koral, { p: [0, 0.04, 0.068], tebal: 2.2 });
    for (const s of [-1, 1]) {
      k.tambah(new THREE.SphereGeometry(0.006, 8, 8), '#2b1636', { p: [s * 0.02, 0.056, 0.052], tebal: 0 });
      const terkilir = s > 0;
      k.tambah(new THREE.SphereGeometry(1, 14, 10).scale(0.014, 0.04, 0.05), gelap,
        { p: [s * 0.048, terkilir ? -0.018 : 0.012, -0.004], r: [terkilir ? 0.5 : -0.15, 0, s * (terkilir ? 0.55 : 0.25)], tebal: 2.6, jenis: 'kain' });
    }
    k.tambah(new THREE.ConeGeometry(0.02, 0.055, 8).rotateX(-Math.PI / 2.4), gelap, { p: [0, 0.012, -0.07], tebal: 2.4, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(1, 10, 8).scale(0.012, 0.02, 0.012), S.pal.koral, { p: [0, 0.082, 0.02], r: [0.4, 0, 0.2], tebal: 2 });
  }, { jari: 0.06, nama: 'pip' });
}

function kotakMalam(S) {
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
  }, { jari: 0.19, nama: 'kotak-sepatu' });
}

// Bayangan induk di luar jendela: siluet pipih gelap melintas.
function bayanganInduk(S) {
  const gelap = { a: '#3a2a55', b: '#241a40' };
  return S.benda((k) => {
    k.tambah(new THREE.SphereGeometry(1, 16, 12).scale(0.16, 0.07, 0.05), gelap, { tebal: 1.2 });
    for (const s of [-1, 1])
      k.tambah(new THREE.SphereGeometry(1, 14, 10).scale(0.34, 0.035, 0.11), gelap, { p: [s * 0.36, 0.03, -0.02], r: [0, 0, s * 0.22], tebal: 1.2 });
    k.tambah(new THREE.ConeGeometry(0.05, 0.16, 8).rotateZ(Math.PI / 2), gelap, { p: [-0.22, 0, 0], tebal: 1.2 });
  }, { jari: 0.55, nama: 'bayangan-induk', terbang: true });
}

// Cakar oranye: lengan pipih, telapak, tiga cakar kerucut, meluncur di lantai.
function cakarKucing(S) {
  return S.benda((k) => {
    k.tambah(new THREE.CapsuleGeometry(0.032, 0.3, 6, 12).rotateZ(Math.PI / 2), ORANYE, { p: [0.2, 0, 0], tebal: 3 });
    k.tambah(new THREE.SphereGeometry(1, 14, 10).scale(0.055, 0.028, 0.05), ORANYE, { p: [0, -0.004, 0], tebal: 3.2 });
    for (const dz of [-0.032, 0, 0.032]) {
      k.tambah(new THREE.SphereGeometry(1, 10, 8).scale(0.028, 0.02, 0.016), BELANG, { p: [-0.05, -0.008, dz], tebal: 2.6 });
      k.tambah(new THREE.ConeGeometry(0.007, 0.035, 8).rotateZ(Math.PI / 2), S.pal.krem, { p: [-0.085, -0.012, dz], tebal: 1.6 });
    }
  }, { jari: 0.09, nama: 'cakar-kucing' });
}

function setKamar(S) {
  const pal = S.pal;
  S.set((k) => {
    lantai(k, { x0: -3.2, x1: 3.4, z0: -2.2, z1: 3.2, w: KAYU, w2: KAYU2, pola: 'papan' });
    // Dinding belakang dengan bukaan jendela di kiri
    dinding(k, { dari: [-3.2, -1.6], ke: [3.4, -1.6], tinggi: 3.0, tebal: 0.12, w: pal.tembok, wKaki: KAYU2, kaki: 0.18,
      bukaan: [{ dari: 1.55, sampai: 2.75, bawah: 1.05, atas: 2.25 }] });
    jendela(k, { p: [-1.05, 1.65, -1.58], w: 1.15, h: 1.15, pal, warna: KAYU, nyala: 0.15 });
    // Dinding kanan dengan bukaan pintu; daun pintu menyisakan celah bawah 7 cm
    dinding(k, { dari: [1.85, -1.6], ke: [1.85, 2.6], tinggi: 3.0, tebal: 0.12, w: pal.tembok, wKaki: KAYU2, kaki: 0.18,
      bukaan: [{ dari: 1.25, sampai: 2.2, bawah: 0, atas: 1.95 }] });
    papan(k, { p: [1.85, 1.01, 0.125], u: [0.05, 1.88, 0.92], w: { a: '#b06a4a', b: '#6a4a8a' } });
    papan(k, { p: [1.82, 1.35, 0.125], u: [0.03, 0.7, 0.62], w: KAYU2 });
    papan(k, { p: [1.82, 0.55, 0.125], u: [0.03, 0.62, 0.62], w: KAYU2 });
    k.tambah(new THREE.SphereGeometry(0.035, 12, 10), pal.mustar, { p: [1.79, 1.0, 0.48], tebal: 2, jenis: 'logam' });
    // Dinding kiri sebagian
    dinding(k, { dari: [-2.4, -1.6], ke: [-2.4, 2.6], tinggi: 3.0, tebal: 0.12, w: pal.tembok, wKaki: KAYU2, kaki: 0.18 });
    // Karpet tengah tempat kotak Pip
    papan(k, { p: [0.05, 0.012, 0.3], u: [1.9, 0.024, 1.35], w: { a: '#c9506a', b: '#7a3a6e' }, jenis: 'kain' });
    papan(k, { p: [0.05, 0.026, 0.3], u: [1.65, 0.006, 1.12], w: { a: '#e8b06a', b: '#a87ab8' }, jenis: 'kain' });
    // Matras tidur Arsy di kiri
    papan(k, { p: [-1.55, 0.07, 0.55], u: [0.85, 0.14, 1.7], w: pal.toska, jenis: 'kain' });
    papan(k, { p: [-1.55, 0.16, -0.12], u: [0.6, 0.1, 0.4], w: pal.krem, jenis: 'kain' });
    papan(k, { p: [-1.5, 0.15, 0.95], u: [0.78, 0.05, 0.95], r: [0, 0.12, 0], w: pal.koral, jenis: 'kain' });
    // Meja kecil + rak toples di belakang kanan
    meja(k, { p: [1.15, 0, -1.15], u: [0.95, 0.62, 0.55], w: KAYU, w2: KAYU2, r: -0.05 });
    rak(k, { p: [-2.05, 0, -1.25], u: [0.62, 1.5, 0.3], tingkat: 3, w: KAYU, isi: [pal.koral, pal.mustar, pal.toska, pal.krem], benih: 8 });
    potTinta(k, { p: [-1.95, 0, 1.65], s: 1.0, w: pal.koral, daun: pal.daun, benih: 12 });
    // Peta misi sepuluh titik di dinding belakang; titik pertama dicap koral
    papan(k, { p: [0.72, 1.78, -1.52], u: [1.05, 0.72, 0.025], w: pal.krem, jenis: 'kain' });
    for (let i = 0; i < 10; i++) {
      const x = 0.32 + (i % 5) * 0.2, y = 1.95 - Math.floor(i / 5) * 0.34;
      k.tambah(new THREE.CylinderGeometry(i === 0 ? 0.045 : 0.03, i === 0 ? 0.045 : 0.03, 0.012, 16).rotateX(Math.PI / 2),
        i === 0 ? pal.koral : KAYU2, { p: [x, y, -1.5], tebal: 1.4 });
    }
    // Lampu gantung hangat di tengah kamar
    bohlam(k, { p: [0.1, 2.25, 0.45], r: 0.09, tali: 0.55, w: KAYU2, nyala: pal.lampu });
    // Bukit Jam dan bulan di luar jendela
    const bx = -1.35, bz = -6.5;
    k.tambah(new THREE.SphereGeometry(1, 20, 14).scale(2.2, 1.3, 1.4), pal.daun[1], { p: [bx, -0.3, bz], tebal: 2 });
    papan(k, { p: [bx, 1.45, bz], u: [0.55, 1.8, 0.55], w: pal.tembok });
    k.tambah(new THREE.ConeGeometry(0.5, 0.65, 4), pal.koral, { p: [bx, 2.65, bz], r: [0, Math.PI / 4, 0], tebal: 2.4 });
    k.tambah(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 24).rotateX(Math.PI / 2), pal.krem, { p: [bx, 2.0, bz + 0.3], tebal: 1.8 });
    k.tambah(new THREE.SphereGeometry(0.32, 20, 16), pal.lampu, { p: [0.9, 3.1, -7.5], tebal: 1.2, jenis: 'nyala' });
  });
  S.langit();
  S.T.lampuTetap({ p: V(0.1, 2.25, 0.45), r: 3.2, kuat: 1 });
}

// Kotak + Pip di karpet; Pip bisa bergetar kecil lewat fungsi gerak lakon.
function kotakDanPip(S) {
  const kotak = kotakMalam(S);
  S.gestur.bawa(kotak, { letak: [0.12, 0.112, 0.28], langkah: [] });
  const pip = pipKecil(S);
  pip.position.set(0.14, 0.2, 0.3);
  return { kotak, pip };
}

export default adegan({
  id: 'pintu-malam-e1', untuk: 'arsy-e1', waktu: 'senja',
  keterangan: 'Kamar Arsy malam hari: panggilan induk di luar jendela, Pip diselimuti di kotak sepatu, lalu cakar kucing oranye menyelinap di bawah pintu.',
  tokoh: { arsy: { dari: 'anak', sebutan: 'Arsy' } },
  lakon: {
    panggilan: {
      lama: 5, set: 'kamar-malam', pelaku: 'arsy', benda: 'pip', malam: 1, dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'bayangan-induk'],
      titik: { 'panggilan-induk': 1.6, kontak: 0.8 },
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(1.35, 1.1, halus(t, 0, 5)), 1.3, 3.4), lihat: V(-0.25, 0.85, -0.2), fov: 35 }) } },
      bangun(S) {
        setKamar(S);
        const { pip } = kotakDanPip(S);
        const bayangan = bayanganInduk(S);
        const A = S.aktor('arsy', { tempat: V(-0.55, 0, 0.55), hadap: 0.75, emosi: [[0, 'lega'], [1.7, 'kaget'], [3.2, 'senang']],
          kunci: [[0.8, 0.8, { jong: 0.18, condong: 0.3, pitch: 0.3 }], [2.0, 0.7, { jong: 0.14, condong: 0.1, pitch: -0.35, yaw: -0.5 }],
            [3.8, 0.8, { jong: 0.18, condong: 0.28, pitch: 0.25, yaw: 0.1 }]] });
        const bebasKanan = A.tangan[1];
        A.tangan[1] = (t) => {
          const u = halus(t, 0.5, 1.1) * (1 - halus(t, 4.2, 4.8));
          if (u <= 0) return bebasKanan(t);
          return S.raih(bebasKanan(t), S.pegang(A, t, 1, { p: V(0.24, 0.24, 0.4), r: 0.05, lekuk: 0.5, buka: 0.45 }), clamp(u));
        };
        return (t) => {
          const u = halus(t, 1.2, 3.4);
          bayangan.position.set(lerp(-2.6, 0.4, u), 1.85 + Math.sin(u * Math.PI) * 0.25, -2.6);
          bayangan.rotation.set(0, 0.15, Math.sin(t * 2.2) * 0.08);
          const jawab = halus(t, 1.7, 2.1) * (1 - halus(t, 3.6, 4.2));
          pip.position.set(0.14, 0.2 + jawab * 0.008 + Math.sin(t * 9) * 0.002, 0.3);
          pip.rotation.set(-jawab * 0.35, -0.3 - jawab * 0.4, 0);
        };
      },
    },
    selimut: {
      lama: 5, set: 'kamar-malam', pelaku: 'arsy', benda: 'kotak-sepatu', malam: 1, dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu'],
      titik: { 'selimut-pip': 2.0, kontak: 0.6 },
      kamera: { dekat: { ukuran: 'dekat', di: (t) => ({ pos: V(lerp(1.35, 1.15, halus(t, 0, 5)), 1.18, 2.95), lihat: V(-0.22, 0.72, 0.28), fov: 34 }) } },
      bangun(S) {
        setKamar(S);
        const { pip } = kotakDanPip(S);
        const A = S.aktor('arsy', { tempat: V(-0.55, 0, 0.55), hadap: 0.75, emosi: [[0, 'senang'], [2.6, 'lega'], [4.2, 'lelah']],
          kunci: [[0.7, 0.8, { jong: 0.18, condong: 0.34, pitch: 0.38 }], [3.4, 0.9, { jong: 0.2, condong: 0.3, pitch: 0.55, gy: 0.4 }]] });
        const bebasKanan = A.tangan[1], bebasKiri = A.tangan[0];
        A.tangan[1] = (t) => {
          const u = halus(t, 0.4, 1.0) * (1 - halus(t, 4.3, 4.9));
          if (u <= 0) return bebasKanan(t);
          const tuck = V(0.24 + Math.sin(t * 2.4) * 0.035, 0.23 + Math.cos(t * 2.4) * 0.012, 0.4 + Math.cos(t * 1.7) * 0.03);
          return S.raih(bebasKanan(t), S.pegang(A, t, 1, { p: tuck, r: 0.05, lekuk: 0.65, buka: 0.35 }), clamp(u));
        };
        A.tangan[0] = (t) => {
          const u = halus(t, 0.6, 1.2) * (1 - halus(t, 4.3, 4.9));
          if (u <= 0) return bebasKiri(t);
          return S.raih(bebasKiri(t), S.pegang(A, t, -1, { p: V(-0.02, 0.2, 0.42), r: 0.05, lekuk: 0.5, buka: 0.45 }), clamp(u));
        };
        return (t) => {
          pip.position.set(0.14, 0.2 + Math.sin(t * 2.6) * 0.003, 0.3);
          pip.rotation.set(0.12 + halus(t, 2.5, 4.5) * 0.18, -0.25, 0);
        };
      },
    },
    cakar: {
      lama: 5.5, set: 'kamar-malam', pelaku: 'arsy', benda: 'kotak-sepatu', malam: 1, dalam: true,
      aset: ['arsy', 'pip', 'kotak-sepatu', 'kucing-oranye', 'cakar-kucing'],
      titik: { 'cakar-masuk': 2.4, kontak: 2.4 },
      kamera: { rendah: { ukuran: 'sedang',
        di: (t) => ({ pos: V(lerp(-0.45, -0.2, halus(t, 0, 5.5)), 0.95, 4.6), lihat: V(0.25, 0.55, 0.18), fov: 42 }) } },
      bangun(S) {
        setKamar(S);
        const { kotak, pip } = kotakDanPip(S);
        const cat = kucing(S.T, ORANYE, BELANG);
        cat.g.scale.setScalar(1.3);
        S.tambah(cat);
        const cakar = cakarKucing(S);
        const A = S.aktor('arsy', { tempat: V(-0.55, 0, 0.7), hadap: 0.35, emosi: [[0, 'lelah'], [4.6, 'lelah']],
          kunci: [[0.6, 0.9, { jong: 0.24, condong: 0.42, pitch: 0.62, gy: 0.5 }]] });
        const bebasKanan = A.tangan[1];
        A.tangan[1] = (t) => {
          const u = halus(t, 0.3, 0.9);
          if (u <= 0) return bebasKanan(t);
          return S.raih(bebasKanan(t), S.pegang(A, t, 1, { p: V(-0.08, 0.18, 0.48), r: 0.05, lekuk: 0.55, buka: 0.4 }), clamp(u));
        };
        return (t) => {
          const masuk = halus(t, 1.9, 3.1) * (1 - halus(t, 4.6, 5.3) * 0.55);
          cakar.position.set(lerp(1.75, 1.12, masuk), 0.038, 0.14 + Math.sin(t * 3.1) * 0.012 * masuk);
          cakar.rotation.set(0, Math.sin(t * 2.3) * 0.1 * masuk, 0);
          cat.set({ p: V(2.05, 0, 0.14), hadap: -1.57, duduk: 0.25, t, kepala: [0.2, 0] });
          const getar = halus(t, 2.5, 3.0) * (1 - halus(t, 4.4, 5.2));
          kotak.position.set(0.12 + Math.sin(t * 26) * 0.006 * getar, 0.112, 0.28);
          pip.position.set(0.14 + Math.sin(t * 26) * 0.006 * getar, 0.2 + getar * 0.006, 0.3);
          pip.rotation.set(-getar * 0.2, -0.5 * getar, 0);
          if (t > 2.35 && t < 2.65) S.info.hentak = [[2.45, 0.35]];
        };
      },
    },
  },
});
