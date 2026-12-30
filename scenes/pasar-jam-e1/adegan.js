// pasar-jam-e1: pasar sore di kaki Bukit Jam, khusus episode "arsy-e1" (Day 1/10).
// Denah: gerobak jeruk di (-0.85,-0.55) jadi pusat; Pip di kolong depannya (-0.55,-0.18);
// Arsy datang dari kanan depan, kucing merayap dari kanan belakang gerobak; kamera selalu di sisi +z.
// Landmark: Bukit Jam jauh kanan belakang + gerobak jeruk beratap kain garis.
// Skala: gerobak setinggi pinggang dewasa, roda 0.68 m. Bahan utama: kayu gerobak + batu plaza.
// Waktu: sore, cahaya kiri atas. Kontak: telapak menyendok Pip, jari menyentuh sayap, tangan di bibir kotak.
// Jejak pemakai: jeruk tumpuk, karung, keranjang anyaman, papan sepuluh titik misi di tiang lapak.
// Lapis: depan peti jeruk tepi kanan / aksi gerobak+tokoh / tengah lapak+rumah+pohon / jauh kampung+Bukit Jam.
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, clamp, lerp } from '../../engine/core/util.js';
import { halus } from '../../engine/motion/membal.js';
import { berdiri, susunLangkah, jejakan } from '../../engine/motion/jalan.js';
import { lantai, dinding, tiang, papan, meja, pohon, semak, rumah, kejauhan, taruh, peti, karung, ember, kabel, papanTanda, rumput } from '../../engine/world/perangkat.js';
import { kucing } from '../../engine/world/kehidupan.js';
import { lariKucing } from '../../engine/motion/lari-kucing.js';

const KAYU = { a: '#a8623f', b: '#6a4a8a' }, KAYU2 = { a: '#7a3f3a', b: '#4d3672' };
const ORANYE = { a: '#f08a3c', b: '#c96a7a' }, BELANG = { a: '#c85a2a', b: '#8a4a72' };

// Pip: anak burung kecil, sayap kanan (sisi +x) terkilir menggantung lebih rendah.
function buatPip(S, nama = 'pip') {
  return S.benda((k) => {
    const badan = S.pal.mustar, gelap = { a: '#8a5a2a', b: '#5a4a8a' };
    k.tambah(new THREE.SphereGeometry(1, 18, 14).scale(0.04, 0.05, 0.055), badan, { p: [0, 0.005, 0], tebal: 3.4, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(1, 16, 12).scale(0.036, 0.034, 0.034), { a: '#f6cf86', b: '#d9a0b8' }, { p: [0, 0.045, 0.028], tebal: 3.2, jenis: 'kain' });
    k.tambah(new THREE.ConeGeometry(0.011, 0.032, 10).rotateX(Math.PI / 2), S.pal.koral, { p: [0, 0.04, 0.068], tebal: 2.2 });
    for (const s of [-1, 1]) {
      k.tambah(new THREE.SphereGeometry(0.006, 8, 8), '#2b1636', { p: [s * 0.02, 0.056, 0.052], tebal: 0 });
      const terkilir = s > 0;
      k.tambah(new THREE.SphereGeometry(1, 14, 10).scale(0.01, 0.04, 0.05), gelap,
        { p: [s * 0.042, terkilir ? -0.018 : 0.012, -0.004], r: [terkilir ? 0.5 : -0.15, 0, s * (terkilir ? 0.55 : 0.25)], tebal: 2.6, jenis: 'kain' });
    }
    k.tambah(new THREE.ConeGeometry(0.02, 0.055, 8).rotateX(-Math.PI / 2.4), gelap, { p: [0, 0.012, -0.07], tebal: 2.4, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(1, 10, 8).scale(0.012, 0.02, 0.012), S.pal.koral, { p: [0, 0.082, 0.02], r: [0.4, 0, 0.2], tebal: 2 });
  }, { jari: 0.06, nama });
}

// Kotak sepatu terbuka beralas kain; tutupnya bersandar di dinding belakang kotak.
// denganPip: kepala Pip menyembul dari dalam (dipakai saat kotak dibawa, satu benda utuh).
function buatKotak(S, denganPip = false) {
  return S.benda((k) => {
    const karton = { a: '#e8b06a', b: '#a87ab8' }, tepi = S.pal.koral;
    papan(k, { p: [0, -0.052, 0], u: [0.34, 0.016, 0.24], w: karton });
    papan(k, { p: [0, -0.015, 0.112], u: [0.34, 0.09, 0.016], w: karton });
    papan(k, { p: [0, 0, -0.112], u: [0.34, 0.12, 0.016], w: karton });
    for (const s of [-1, 1]) papan(k, { p: [s * 0.162, 0, 0], u: [0.016, 0.12, 0.24], w: karton });
    papan(k, { p: [0, 0.033, 0.112], u: [0.35, 0.02, 0.03], w: tepi });
    papan(k, { p: [0, -0.01, 0], u: [0.3, 0.06, 0.2], w: S.pal.toska, jenis: 'kain' });
    k.tambah(new THREE.CylinderGeometry(0.035, 0.035, 0.006, 18).rotateX(Math.PI / 2), tepi, { p: [0, 0.01, 0.124], tebal: 1.6 });
    if (denganPip) {
      k.tambah(new THREE.SphereGeometry(1, 16, 12).scale(0.04, 0.042, 0.045), S.pal.mustar, { p: [0.02, 0.055, 0.01], tebal: 3.2, jenis: 'kain' });
      k.tambah(new THREE.SphereGeometry(1, 16, 12).scale(0.034, 0.032, 0.032), { a: '#f6cf86', b: '#d9a0b8' }, { p: [0.02, 0.1, 0.035], tebal: 3.2, jenis: 'kain' });
      k.tambah(new THREE.ConeGeometry(0.01, 0.03, 10).rotateX(Math.PI / 2), S.pal.koral, { p: [0.02, 0.095, 0.072], tebal: 2.2 });
      for (const s of [-1, 1]) k.tambah(new THREE.SphereGeometry(0.006, 8, 8), '#2b1636', { p: [0.02 + s * 0.019, 0.11, 0.058], tebal: 0 });
    }
  }, { jari: 0.19, nama: 'kotak-sepatu' });
}

function buatKucing(S) {
  const c = kucing(S.T, ORANYE, BELANG);
  c.g.scale.setScalar(1.3);
  S.tambah(c);
  return c;
}

// Set pasar yang sama untuk semua lakon pasar; yang berubah blocking dan kamera.
function setPasar(S) {
  const pal = S.pal;
  S.set((k) => {
    lantai(k, { x0: -7, x1: 7, z0: -6, z1: 4.5, w: pal.ubin[0], w2: pal.ubin[1] });
    // Gerobak jeruk: bak, roda besar, gagang, tiang dan atap kain garis
    const gx = -0.85, gz = -0.55;
    papan(k, { p: [gx, 0.64, gz], u: [1.7, 0.07, 0.85], w: KAYU });
    papan(k, { p: [gx, 0.78, gz + 0.41], u: [1.7, 0.22, 0.04], w: KAYU2 });
    papan(k, { p: [gx, 0.78, gz - 0.41], u: [1.7, 0.22, 0.04], w: KAYU2 });
    for (const s of [-1, 1]) {
      papan(k, { p: [gx + s * 0.83, 0.78, gz], u: [0.04, 0.22, 0.85], w: KAYU2 });
      k.tambah(new THREE.TorusGeometry(0.33, 0.035, 10, 26), KAYU2, { p: [gx + s * 0.78, 0.34, gz], tebal: 3 });
      k.tambah(new THREE.CylinderGeometry(0.05, 0.05, 0.09, 12).rotateX(Math.PI / 2), KAYU, { p: [gx + s * 0.78, 0.34, gz], tebal: 2.6 });
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; papan(k, { p: [gx + s * 0.78, 0.34, gz], u: [0.035, 0.62, 0.03], r: [0, 0, a], w: KAYU }); }
      tiang(k, { p: [gx + s * 0.78, 0.66, gz - 0.36], tinggi: 1.25, r: 0.028, w: KAYU2 });
      tiang(k, { p: [gx + s * 0.78, 0.66, gz + 0.36], tinggi: 1.05, r: 0.028, w: KAYU2 });
      papan(k, { p: [gx + s * 0.55, 0.3, gz - 0.62], u: [0.05, 0.05, 0.55], r: [-0.5, 0, 0], w: KAYU });
    }
    for (let i = 0; i < 6; i++) papan(k, { p: [gx - 0.75 + i * 0.3, 1.98 - i * 0.012, gz], u: [0.3, 0.025, 1.15], r: [0.16, 0, 0], w: i % 2 ? pal.krem : pal.koral, jenis: 'kain' });
    // Jeruk tumpuk di bak gerobak dan peti di tanah
    const jeruk = (x, y, z, n, r0) => { for (let i = 0; i < n; i++) { const a = i * 2.4, rr = r0 * (0.4 + 0.6 * ((i * 37) % 10) / 10); k.tambah(new THREE.SphereGeometry(0.055, 12, 10), i % 3 ? pal.mustar : pal.koral, { p: [x + Math.cos(a) * rr, y + 0.02 * (i % 3), z + Math.sin(a) * rr * 0.7], tebal: 2.2 }); } };
    jeruk(gx - 0.45, 0.74, gz, 14, 0.34); jeruk(gx + 0.42, 0.74, gz - 0.05, 12, 0.3);
    taruh(k, (q) => peti(q, { p: [0, 0, 0], u: [0.55, 0.36, 0.42], w: KAYU, w2: KAYU2, terbuka: true }), { p: [0.55, 0, -1.15], ry: 0.3 });
    jeruk(0.55, 0.4, -1.15, 8, 0.18);
    taruh(k, (q) => peti(q, { p: [0, 0, 0], u: [0.6, 0.4, 0.45], w: KAYU2, w2: KAYU }), { p: [1.95, 0, 1.35], ry: -0.4 });
    taruh(k, (q) => peti(q, { p: [0, 0, 0], u: [0.5, 0.34, 0.4], w: KAYU, w2: KAYU2 }), { p: [1.9, 0.4, 1.3], ry: -0.15 });
    taruh(k, (q) => peti(q, { p: [0, 0, 0], u: [0.44, 0.4, 0.34], w: KAYU, w2: KAYU2, terbuka: true }), { p: [-0.45, 0, 0.0], ry: 0.08 });
    papan(k, { p: [-0.45, 0.395, 0.04], u: [0.44, 0.02, 0.3], w: KAYU });
    meja(k, { p: [0, 0, 1.3], u: [1.1, 0.5, 0.5], w: KAYU, w2: KAYU2 });
    papan(k, { p: [0.22, 0.57, 1.14], u: [0.014, 0.24, 0.27], r: [0, 0, -0.62], w: KAYU });
    karung(k, { p: [-2.05, 0, -0.2], s: 0.3, w: pal.mustar, tali: pal.koral });
    karung(k, { p: [-1.75, 0, 0.25], s: 0.24, w: pal.toska, tali: pal.krem });
    ember(k, { p: [1.25, 0, -0.5], s: 0.9, w: pal.toska, w2: pal.krem });
    // Lapak kanan belakang: meja, awning, toples, papan sepuluh titik misi
    meja(k, { p: [2.35, 0, -2.1], u: [1.9, 0.78, 0.8], w: KAYU, w2: KAYU2, r: -0.12 });
    for (const s of [-1, 1]) tiang(k, { p: [2.35 + s * 0.95, 0, -2.35], tinggi: 2.3, r: 0.04, w: KAYU2 });
    papan(k, { p: [2.35, 2.32, -2.15], u: [2.2, 0.04, 1.15], r: [0.22, 0, 0], w: pal.toska, jenis: 'kain' });
    for (let i = 0; i < 5; i++) k.tambah(new THREE.CylinderGeometry(0.09, 0.075, 0.24, 14), [pal.koral, pal.mustar, pal.krem, pal.toska, pal.koral][i], { p: [1.7 + i * 0.32, 0.92, -2.15], tebal: 2.6 });
    tiang(k, { p: [1.3, 0, -1.35], tinggi: 1.75, r: 0.035, w: KAYU2 });
    papan(k, { p: [1.3, 1.42, -1.32], u: [0.62, 0.4, 0.03], w: pal.krem });
    for (let i = 0; i < 10; i++) k.tambah(new THREE.CylinderGeometry(i ? 0.018 : 0.03, i ? 0.018 : 0.03, 0.012, 14).rotateX(Math.PI / 2),
      i ? { a: '#8a7a6a', b: '#6a6ab8' } : pal.koral, { p: [1.06 + (i % 5) * 0.12, 1.5 - Math.floor(i / 5) * 0.16, -1.3], tebal: 1.2 });
    papanTanda(k, { p: [-2.5, 1.55, -1.7], w: pal.krem, w2: pal.koral, lambang: 'bulat', s: 0.9 });
    tiang(k, { p: [-2.5, 0, -1.72], tinggi: 1.45, r: 0.035, w: KAYU2 });
    // Lapis tengah dan jauh
    taruh(k, (q) => rumah(q, { u: [3.1, 2.7, 2.6], pal, benih: 21, penghuni: 'pekebun', rinci: 0.6 }), { p: [-3.9, 0, -3.6], ry: 0.42 });
    taruh(k, (q) => rumah(q, { u: [2.8, 2.5, 2.4], pal, benih: 34, penghuni: 'penjahit', rinci: 0.6 }), { p: [4.1, 0, -4.0], ry: -0.35 });
    pohon(k, { p: [-3.0, 0, -1.5], tinggi: 3.4, w: KAYU2, daun: pal.daun, bentuk: 'payung', benih: 7 });
    pohon(k, { p: [3.4, 0, -1.2], tinggi: 2.9, w: KAYU2, daun: pal.daun, bentuk: 'bulat', benih: 12 });
    semak(k, { p: [-2.3, 0, 0.9], s: 0.42, daun: pal.daun, benih: 4, bunga: pal.koral });
    semak(k, { p: [2.9, 0, 0.4], s: 0.36, daun: pal.daun, benih: 9 });
    rumput(k, { dari: [-3.4, -2.6], ke: [-1.8, -2.6], daun: pal.daun, benih: 3 });
    kabel(k, { dari: [-2.9, 2.7, -1.6], ke: [1.3, 1.78, -1.35], lendut: 0.22, w: KAYU2 });
    for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, x = lerp(-2.9, 1.3, u), y = lerp(2.7, 1.78, u) - 0.22 * 4 * u * (1 - u); papan(k, { p: [x, y - 0.11, -1.6 + u * 0.25], u: [0.16, 0.22, 0.012], r: [0, 0.2, 0.08 * Math.sin(i * 2)], w: [pal.koral, pal.mustar, pal.toska][i % 3], jenis: 'kain' }); }
    // Bukit Jam jauh: bukit, menara, muka jam
    k.tambah(new THREE.SphereGeometry(1, 24, 16).scale(3.4, 2.1, 1.6), pal.daun[2], { p: [5.6, -0.4, -9.5], tebal: 1.6, jenis: 'daun' });
    papan(k, { p: [5.6, 2.2, -9.3], u: [0.55, 1.5, 0.55], w: pal.krem });
    k.tambah(new THREE.ConeGeometry(0.55, 0.7, 4), pal.koral, { p: [5.6, 3.3, -9.3], r: [0, Math.PI / 4, 0], tebal: 1.8 });
    k.tambah(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 20).rotateX(Math.PI / 2), pal.krem, { p: [5.6, 2.55, -9.0], tebal: 1.6 });
    kejauhan(k, { jenis: 'kampung', pal, benih: 18, z0: -10.5, y: 0.7, lapis: 3 });
  });
  S.langit();
  S.hidupkan({
    warga: [{ p: V(-2.6, 0, -2.4), s: 1.55, c: pal.toska }, { p: V(3.1, 0, -3.0), s: 1.5, c: pal.koral }, { p: V(-3.4, 0, -0.9), s: 1.45, c: pal.mustar }],
    serpih: { x0: -3, x1: 3, y1: 2.6, z0: -2, z1: 1, jumlah: 26, warna: pal.daun },
  });
  S.depan([{ jenis: 'pot', p: [-1.55, 0, 2.3], s: 1.1, w: pal.koral }]);
}

const jalanKe = (dari, hadap, titik, dt = 0.2) => jejakan(
  [...berdiri(V(dari[0], 0, dari[1]), hadap), ...susunLangkah(0, [{ dt, angkat: 0.09, ayun: 0.15, titik: titik.map(([x, z, a]) => ({ c: V(x, 0, z), a })) }])],
  { jarak: 0.062 });

export default adegan({
  id: 'pasar-jam-e1', untuk: 'arsy-e1', waktu: 'sore',
  keterangan: 'Pasar sore kaki Bukit Jam: bayangan induk, Pip di kolong gerobak jeruk, kucing oranye, keranjang ditolak, kotak sepatu, janji Arsy.',
  tokoh: {
    arsy: { dari: 'anak', sebutan: 'Arsy' },
    'market-woman': { dari: 'ibu', sebutan: 'Penjual jeruk', skala: 0.98,
      siang: { jaket: '#d95a45', rok: '#2a8c8a', rambut: '#241430' }, malam: { jaket: '#c9506a', rok: '#3a7fb0', rambut: '#1c1d55' } },
  },
  lakon: {
    bayangan: {
      lama: 5, set: 'pasar-sore', pelaku: 'arsy', benda: 'bayangan-induk', boleh: [{ a: 'bayangan-induk', b: 'kaki', sebab: 'bayangan induk melintas di tanah tepat di bawah kaki tokoh', dari: 0, sampai: 5 }, { a: 'bayangan-induk', b: 'betis', sebab: 'bayangan induk melintas di tanah tepat di bawah kaki tokoh', dari: 0, sampai: 5 }],
      aset: ['arsy', 'market-woman', 'bayangan-induk', 'gerobak'],
      titik: { 'bayangan-lewat': 1.7, menunduk: 1.5, menengadah: 2.2 },
      kamera: { luas: { ukuran: 'luas', di: () => ({ pos: V(0.45, 1.65, 6.0), lihat: V(0.05, 0.95, -0.6), fov: 36 }) } },
      bangun(S) {
        setPasar(S);
        const bayang = S.benda((k) => {
          const gelap = { a: '#3a2450', b: '#241a4a' };
          k.tambah(new THREE.SphereGeometry(1, 20, 12).scale(0.42, 0.006, 0.85), gelap, { tebal: 0 });
          for (const s of [-1, 1]) k.tambah(new THREE.SphereGeometry(1, 18, 10).scale(1.15, 0.006, 0.34), gelap, { p: [s * 1.05, 0, -0.1], r: [0, s * -0.28, 0], tebal: 0 });
          k.tambah(new THREE.ConeGeometry(0.16, 0.5, 10).rotateX(Math.PI / 2), gelap, { p: [0, 0, 1.0], tebal: 0 });
        }, { jari: 1.4, nama: 'bayangan-induk', terbang: true });
        const A = S.aktor('arsy', { tempat: V(0.78, 0, 0.5), hadap: 0.1, emosi: [[0, 'senang'], [1.3, 'kaget'], [2.4, 'curiga']],
          kunci: [[1.1, 0.35, { pitch: -0.55, gy: -0.5 }], [3.4, 0.8, { pitch: -0.3, yaw: 0.35 }]] });
        S.aktor('market-woman', { tempat: V(-0.55, 0, -1.78), hadap: 0.1, emosi: [[0, 'senang'], [1.4, 'takut'], [3.2, 'lega']],
          kunci: [[1.15, 0.3, { jong: 0.16, condong: 0.4, pitch: 0.4 }], [2.9, 0.7, { jong: 0, condong: 0.05, pitch: 0 }]] });
        void A;
        return (t) => {
          const u = halus(t, 0.4, 3.4);
          bayang.position.set(lerp(-2.6, 2.8, u), 0.02, lerp(1.0, 0.45, u));
          bayang.rotation.y = -0.42;
          const s = 0.5 + 0.3 * Math.sin(Math.PI * clamp(u));
          bayang.scale.set(s, 1, s);
          S.info.angin = V(0.35, 0, -0.1);
        };
      },
    },
    ciap: {
      lama: 4.5, set: 'pasar-sore', pelaku: 'arsy', benda: 'pip',
      aset: ['arsy', 'pip', 'kucing-oranye', 'gerobak'],
      titik: { 'ciap-pertama': 0.8, 'cakar-dekat': 2.6, jongkok: 1.6 },
      kamera: { rendah: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(0.55, 0.35, halus(t, 0, 4.5)), 0.95, 3.6), lihat: V(0.34, 0.42, 0), fov: 37 }) } },
      bangun(S) {
        setPasar(S);
        const pip = buatPip(S);
        const cat = buatKucing(S);
        const jalurCiap = lariKucing([{ t: 0, p: V(0.95, 0, -0.78), duduk: 0.1, kepala: [0.15, 0.42] }, { t: 0.6, p: V(0.85, 0, -0.7) }, { t: 3.6, p: V(0.05, 0, -0.22), a: -1.25 }, { t: 4.6, p: V(0.02, 0, -0.2), duduk: 0.35, a: -1.25 }], { skala: 1.3, langkah: 0.34 });
        S.aktor('arsy', { tempat: V(0.72, 0, 0.62), hadap: -0.35, emosi: [[0, 'curiga'], [0.9, 'kaget'], [2.2, 'takut']],
          kunci: [[0.7, 0.9, { jong: 0.2, condong: 0.55, pitch: 0.5, gy: 0.45 }], [3.4, 0.6, { jong: 0.16, condong: 0.48, yaw: -0.3 }]] });
        return (t) => {
          const getar = Math.sin(t * 26) * 0.004 * (0.4 + halus(t, 2.2, 3.2));
          pip.position.set(-0.22 + getar, 0.46, 0.13);
          pip.rotation.y = 0.7 + Math.sin(t * 3.1) * 0.12;
          cat.set(jalurCiap.di(t));
        };
      },
    },
    selamat: {
      lama: 5.5, set: 'pasar-sore', pelaku: 'arsy', benda: 'pip', boleh: [{ a: 'pip', b: 'lengan', sebab: 'kedua lengan mengapit badan Pip saat mengangkatnya dari peti', dari: 2.25, sampai: 2.45 }],
      aset: ['arsy', 'pip', 'kucing-oranye', 'gerobak'],
      titik: { 'tangkap-pip': 2.6, 'cakar-sambar': 2.75, bangkit: 3.9 },
      kamera: { samping: { ukuran: 'sedang', di: (t) => ({ pos: V(-2.1, 1.2, 4.4), lihat: V(lerp(0.55, -0.05, halus(t, 0, 5.5)), 0.7, 0.1), fov: 35 }) } },
      bangun(S) {
        setPasar(S);
        const pip = buatPip(S);
        const cat = buatKucing(S);
        const jalurMundur = lariKucing([{ t: 0, p: V(-0.02, 0, -0.38), duduk: 0.1, kepala: [0, 0.4] }, { t: 2.7, p: V(-0.02, 0, -0.38), a: -1.9 }, { t: 2.95, p: V(-0.02, 0, -0.38), a: 2.12 }, { t: 4.3, p: V(0.75, 0, -0.85), a: 2.12 }, { t: 5.5, p: V(0.78, 0, -0.87), duduk: 0.75, a: -0.4 }], { skala: 1.3, langkah: 0.34 });
        const langkah = jalanKe([0.88, 0.78], -0.7, [[0.5, 0.58, -0.9], [0.18, 0.48, -1.1], [-0.08, 0.38, -1.35], [-0.08, 0.38, -1.15]], 0.26);
        const A = S.aktor('arsy', { jalan: langkah, emosi: [[0, 'takut'], [1.2, 'geram'], [2.7, 'kaget'], [3.6, 'lega']],
          kunci: [[1.5, 0.7, { jong: 0.08, condong: 0.35, pitch: 0.4 }], [2.85, 0.75, { jong: 0.02, condong: 0.1, pitch: 0.1 }]] });
        S.gestur.bawa(pip, { letak: [-0.45, 0.46, 0.13], langkah: [
          { t: 2.65, mulai: 2.2, ambil: [A], cara: 'apit', lebar: 0.09, titik: [0, 0.02, 0] },
          { t: 3.35, dari: 2.8, ke: [-0.3, 0.72, 0.58], dekat: true },
          { t: 4.15, dari: 3.5, ke: { badan: [0.12, -0.14, 0.42] } }] });
        return (t) => {
          cat.set(jalurMundur.di(t));
          if (t > 2.6 && t < 2.95) S.info.hentak = [[2.68, 0.5]];
        };
      },
    },
    sayap: {
      lama: 5, set: 'pasar-sore', pelaku: 'arsy', benda: 'pip',
      aset: ['arsy', 'pip'],
      titik: { 'sentuh-sayap': 2.2, ciap: 3.1 },
      kamera: { dekat: { ukuran: 'dekat', di: (t) => ({ pos: V(lerp(0.8, 0.65, halus(t, 0, 5)), 1.15, 3.1), lihat: V(0.02, 0.78, 0.2), fov: 34 }) } },
      bangun(S) {
        setPasar(S);
        const pip = buatPip(S);
        const cat = buatKucing(S);
        const jalurShoo = lariKucing([{ t: 0, p: V(0.62, 0, -0.35), duduk: 0.3, kepala: [0, 0.2] }, { t: 3.7, p: V(0.62, 0, -0.35), a: -1.2 }, { t: 3.9, p: V(0.62, 0, -0.35), a: 2.25 }, { t: 5.0, p: V(1.05, 0, -0.7), duduk: 0.6, a: 2.25 }], { skala: 1.3, langkah: 0.34 });
        const A = S.aktor('arsy', { tempat: V(-0.12, 0, 0.28), hadap: 0.18, emosi: [[0, 'curiga'], [1.6, 'sedih'], [3.4, 'lega']],
          kunci: [[0.4, 0.8, { pitch: 0.42, gy: 0.5, condong: 0.18 }], [3.6, 0.9, { pitch: 0.2, yaw: 0.25 }]] });
        S.gestur.bawa(pip, { letak: { badan: [-0.07, -0.04, 0.37] }, langkah: [
          { t: 0, mulai: -1, ambil: [A, -1], cara: 'telapak' },
          { t: 3.1, dari: 2.9, ke: { badan: [-0.07, 0.0, 0.37] } },
          { t: 3.7, dari: 3.35, ke: { badan: [-0.07, -0.04, 0.37] } }] });
        const bebasKanan = A.tangan[1];
        A.tangan[1] = (t) => {
          const u = halus(t, 1.5, 2.2) * (1 - halus(t, 3.0, 3.7));
          if (u <= 0) return bebasKanan(t);
          const titikSayap = A.gantung(t, [0.005, -0.015, 0.4]);
          return S.raih(bebasKanan(t), S.pegang(A, t, 1, { p: titikSayap, r: 0.02, lekuk: 0.5, buka: 0.35 }), u);
        };
        return (t) => { cat.set(jalurShoo.di(t)); };
      },
    },
    keranjang: {
      lama: 5, set: 'pasar-sore', pelaku: 'market-woman', benda: 'keranjang',
      aset: ['arsy', 'market-woman', 'keranjang', 'pip'],
      titik: { 'keranjang-ulur': 1.8, 'arsy-menatap': 2.4 },
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(0.15, lerp(1.35, 1.6, halus(t, 0, 5)), 4.8), lihat: V(0.05, lerp(0.85, 1.05, halus(t, 0, 5)), -0.1), fov: 35 }) } },
      bangun(S) {
        setPasar(S);
        const pip = buatPip(S);
        const keranjang = S.benda((k) => {
          const anyam = { a: '#c98a4a', b: '#8a6ab8' };
          for (const [ry, rr] of [[-0.26, 0.2], [-0.34, 0.18], [-0.42, 0.16]]) k.tambah(new THREE.TorusGeometry(rr, 0.016, 8, 24).rotateX(Math.PI / 2), anyam, { p: [0, ry, 0], tebal: 2.6, jenis: 'kayu' });
          k.tambah(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 18), anyam, { p: [0, -0.46, 0], tebal: 2.6, jenis: 'kayu' });
          k.tambah(new THREE.TorusGeometry(0.21, 0.018, 8, 24).rotateX(Math.PI / 2), KAYU2, { p: [0, -0.22, 0], tebal: 2.8 });
          k.tambah(new THREE.TorusGeometry(0.17, 0.014, 8, 22, Math.PI), KAYU2, { p: [0, -0.22, 0], tebal: 2.8 });
          for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; papan(k, { p: [Math.cos(a) * 0.185, -0.34, Math.sin(a) * 0.185], u: [0.03, 0.24, 0.012], r: [0, -a, 0], w: KAYU }); }
        }, { jari: 0.22, nama: 'keranjang' });
        const A = S.aktor('arsy', { tempat: V(-0.42, 0, 0.32), hadap: 0.72, emosi: [[0, 'curiga'], [2.2, 'cemberut']],
          kunci: [[0.6, 0.8, { yaw: 0.3, pitch: 0.15 }]] });
        const W = S.aktor('market-woman', { tempat: V(0.68, 0, -0.42), hadap: -0.8, emosi: [[0, 'senang'], [2.6, 'curiga']],
          kunci: [[0.8, 0.9, { condong: 0.32, pitch: 0.2 }]] });
        S.gestur.bawa(pip, { letak: { badan: [0, -0.02, 0.42] }, langkah: [{ t: 0, mulai: -1, ambil: [A, -1], cara: 'telapak' }] });
        S.gestur.bawa(keranjang, { letak: { badan: [0.1, -0.3, 0.4] }, putar: [0, 1.2, 0], langkah: [
          { t: 0, mulai: -1, ambil: [W, 1], cara: 'jinjing', titik: [0, -0.05, 0], r: 0.02 },
          { t: 1.8, dari: 0.9, ke: [0.2, 1.05, 0.0] }] });
        return () => {};
      },
    },
    tolak: {
      lama: 4.5, set: 'pasar-sore', pelaku: 'arsy', benda: 'pip',
      aset: ['arsy', 'market-woman', 'keranjang', 'pip'],
      titik: { geleng: 1.4, 'keranjang-turun': 2.6 },
      kamera: { dekat: { ukuran: 'dekat', di: () => ({ pos: V(-0.25, 1.3, 4.5), lihat: V(-0.18, 0.85, 0), fov: 34 }) } },
      bangun(S) {
        setPasar(S);
        const pip = buatPip(S);
        const keranjang = S.benda((k) => {
          const anyam = { a: '#c98a4a', b: '#8a6ab8' };
          for (const [ry, rr] of [[-0.26, 0.2], [-0.34, 0.18], [-0.42, 0.16]]) k.tambah(new THREE.TorusGeometry(rr, 0.016, 8, 24).rotateX(Math.PI / 2), anyam, { p: [0, ry, 0], tebal: 2.6, jenis: 'kayu' });
          k.tambah(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 18), anyam, { p: [0, -0.46, 0], tebal: 2.6, jenis: 'kayu' });
          k.tambah(new THREE.TorusGeometry(0.21, 0.018, 8, 24).rotateX(Math.PI / 2), KAYU2, { p: [0, -0.22, 0], tebal: 2.8 });
          k.tambah(new THREE.TorusGeometry(0.17, 0.014, 8, 22, Math.PI), KAYU2, { p: [0, -0.22, 0], tebal: 2.8 });
        }, { jari: 0.22, nama: 'keranjang' });
        const A = S.aktor('arsy', { tempat: V(-0.42, 0, 0.32), hadap: 0.72, emosi: [[0, 'geram'], [3.0, 'bangga']],
          kunci: [[0.9, 0.22, { yaw: -0.55 }], [1.15, 0.22, { yaw: 0.5 }], [1.4, 0.22, { yaw: -0.45 }], [1.65, 0.5, { yaw: 0, puntir: -0.25, pitch: -0.12 }]] });
        const W = S.aktor('market-woman', { tempat: V(0.68, 0, -0.42), hadap: -0.8, emosi: [[0, 'senang'], [1.8, 'kaget'], [3.2, 'sedih']],
          kunci: [[1.9, 0.8, { condong: 0.05, pitch: 0.25 }]] });
        S.gestur.bawa(pip, { letak: { badan: [-0.07, -0.18, 0.5] }, langkah: [
          { t: 0, mulai: -1, ambil: [A, -1], cara: 'telapak' },
          { t: 2.1, dari: 1.6, ke: { badan: [-0.07, -0.12, 0.44] } }] });
        S.gestur.bawa(keranjang, { letak: { badan: [0.1, -0.3, 0.4] }, putar: [0, 1.2, 0], langkah: [
          { t: 0, mulai: -1, ambil: [W, 1], cara: 'jinjing', titik: [0, -0.05, 0], r: 0.02 },
          { t: 0.55, dari: 0.05, ke: [0.2, 1.05, 0.0] },
          { t: 2.6, dari: 1.9, ke: { badan: [0.18, -0.42, 0.34] } }] });
        return () => {};
      },
    },
    kotak: {
      lama: 6, set: 'pasar-sore', pelaku: 'arsy', benda: 'kotak-sepatu', boleh: [{ a: 'kotak-sepatu', b: 'jari', sebab: 'jari menurunkan Pip melewati bibir kotak dan menyentuh dindingnya', dari: 3.05, sampai: 3.85 }, { a: 'kotak-sepatu', b: 'lengan', sebab: 'lengan masuk ke mulut kotak saat meletakkan Pip di alas kain', dari: 3.45, sampai: 3.8 }],
      aset: ['arsy', 'pip', 'kotak-sepatu'],
      titik: { 'buka-kotak': 0.9, 'pip-masuk-kotak': 3.6, 'pegang-kotak': 5.2 },
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(0.7, 0.45, halus(t, 0, 6)), 1.15, 3.8), lihat: V(-0.15, 0.68, 0.9), fov: 35 }) } },
      bangun(S) {
        setPasar(S);
        const pip = buatPip(S);
        const kotak = buatKotak(S);
        void kotak;
        const langkah = jalanKe([-0.02, 0.05], 0.1, [[-0.12, 0.39, 0.12], [-0.2, 0.75, 0.1]], 0.42);
        const A = S.aktor('arsy', { jalan: langkah, emosi: [[0, 'curiga'], [2.4, 'senang'], [4.4, 'bangga']],
          kunci: [[0.5, 0.9, { jong: 0.05, condong: 0.25, pitch: 0.35 }], [4.6, 0.9, { jong: 0.02, condong: 0.15, pitch: 0.2 }]] });
        S.gestur.bawa(pip, { letak: { badan: [0, -0.22, 0.24] }, langkah: [
          { t: 0, mulai: -1, ambil: [A], cara: 'tadah', lebar: 0.09, titik: [0, 0.02, 0], lekuk: 0.15, buka: 0.7 },
          { t: 3.4, dari: 3.0, ke: [-0.2, 0.87, 1.1], dekat: true },
          { t: 3.6, dari: 3.25, taruh: [-0.2, 0.63, 1.1] }] });
        S.gestur.bawa(kotak, { letak: [-0.2, 0.56, 1.14], langkah: [] });
        return () => {};
      },
    },
    janji: {
      lama: 5.5, set: 'pasar-sore', pelaku: 'arsy', benda: 'kotak-sepatu', boleh: [{ a: 'kotak-sepatu', b: 'lengan', sebab: 'kedua lengan mengapit sisi kotak Pip saat Arsy mengucapkan janji', dari: 2.0, sampai: 5.5 }, { a: 'kotak-sepatu', b: 'jari', sebab: 'jari mengapit sisi kotak saat mulai mengangkatnya dari meja', dari: 1.15, sampai: 1.35 }],
      aset: ['arsy', 'kotak-sepatu', 'market-woman', 'gerobak'],
      titik: { 'betulkan-kuncir': 0.8, 'angkat-kotak': 1.6, janji: 2.6 },
      kamera: { luas: { ukuran: 'luas', di: (t) => ({ pos: V(lerp(0.7, 0.35, halus(t, 0, 5.5)), 1.55, 5.1), lihat: V(-0.1, 0.9, -0.2), fov: 36 }) } },
      bangun(S) {
        setPasar(S);
        const kotak = buatKotak(S, true);
        const A = S.aktor('arsy', { tempat: V(-0.2, 0, 0.76), hadap: 0.1, emosi: [[0, 'curiga'], [1.4, 'bangga'], [4.2, 'senang']],
          kunci: [[0.7, 0.7, { jong: 0.1, condong: 0.18, pitch: 0.25 }], [1.7, 0.8, { jong: 0, condong: 0.02, pitch: -0.14 }]] });
        S.aktor('market-woman', { tempat: V(0.95, 0, -0.65), hadap: -0.7, emosi: [[0, 'curiga'], [2.8, 'kaget'], [4.4, 'senang']],
          kunci: [[2.4, 0.8, { condong: 0.12, yaw: -0.2 }]] });
        S.gestur.bawa(kotak, { letak: [-0.2, 0.56, 1.14], langkah: [
          { t: 1.6, mulai: 1.05, ambil: [A], cara: 'apit', lebar: 0.182, titik: [0, 0.02, 0] },
          { t: 2.2, dari: 1.6, ke: { badan: [0, 0.09, 0.55] }, dekat: true }] });
        const bebasKanan = A.tangan[1];
        A.tangan[1] = (t) => {
          const u = halus(t, 0.25, 0.8) * (1 - halus(t, 0.95, 1.25));
          if (u <= 0) return bebasKanan(t);
          const kuncir = A.gantung(t, [0.17, 0.34, -0.05]);
          return S.raih(bebasKanan(t), S.pegang(A, t, 1, { p: kuncir, r: 0.03, lekuk: 0.9, buka: 0.2 }), u);
        };
        return () => {};
      },
    },
  },
});
