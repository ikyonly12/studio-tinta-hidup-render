// teras-arsy — episode "this-is-arsy", shot s150–s250 (satu lakon, 33,0833 dtk).
// Denah: rumah di belakang (dinding z=-1,7, pintu jendela bundar x=-0,55), teras
// berpanggung y=0,34 dengan dua anak tangga di tengah, jalan setapak miring
// turun ke kanan menuju gerbang di depan (z=3,55). Kejadian penting (pintu,
// kunci, serah terima) di dekat (0,1,-1); papan nama ditancap di dekat gerbang
// (0,95,0,2,28) supaya pose akhir besar di depan dengan ibu melambai di pintu
// belakang. Kamera selalu di sisi taman (+z / +x), sisi itu dibiarkan terbuka.
// Depan: pot bunga dan sulur di sudut teras + pagar gerbang; tengah: teras,
// tangga, jalan; belakang: rumah beratap; jauh: rumah tetangga dan langit pagi.
// Arsy keluar membawa tas, pintu mengklik, inventaris gagal, duduk di tangga,
// mencoret ALONE menjadi ASK, mengetuk, ibu menyerahkan kunci + melepas sisir,
// kucing keluar tas, Arsy berjalan ke gerbang, menancap papan THIS IS ARSY,
// pose, tali sepatu lepas, tersandung memegang papan yang miring.
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, clamp, lerp } from '../../engine/core/util.js';
import { lantai, dinding, papan, tangga, pagar, atapMiring, pohon, semak, tiang } from '../../engine/world/perangkat.js';
import { kucing, burung } from '../../engine/world/kehidupan.js';
import { berdiri, susunLangkah, jejakan } from '../../engine/motion/jalan.js';
import { halus } from '../../engine/motion/membal.js';

const LAMA = 794 / 24; // 33,0833
const SHOT = { s150: 0, s160: 4.25, s170: 7.8333, s180: 11.0417, s190: 15.0417, s200: 17.2917, s210: 19.75, s220: 22.375, s230: 25.375, s240: 27.6667, s250: 31.0833 };
const W = {
  klik: 1.55, cobaKnop: 2.75,
  payung: 4.85, tali: 5.5, sendok: 6.1, kaus: 6.65, kucingPop: 7.2,
  tanganKosong: 8.9, coret: 15.85, tulisAsk: 16.35,
  ketuk1: 18.35, ketuk2: 18.8, pintuBuka: 20.15, serahKunci: 20.95, lepasSisir: 21.6,
  tancap: 26.45, taliLepas: 29.6, sandung: 31.35, cakar: 31.75,
};
const seg = (t, a, b) => halus(t, a, b);
const denyut1 = (t, a, b) => seg(t, a, (a + b) / 2) * (1 - seg(t, (a + b) / 2, b));
const kf = (t, L) => {
  if (t <= L[0][0]) return L[0][1].isVector3 ? L[0][1].clone() : L[0][1];
  for (let i = 1; i < L.length; i++) if (t <= L[i][0]) {
    const u = seg(t, L[i - 1][0], L[i][0]);
    return L[i][1].isVector3 ? L[i - 1][1].clone().lerp(L[i][1], u) : lerp(L[i - 1][1], L[i][1], u);
  }
  const z = L[L.length - 1][1]; return z.isVector3 ? z.clone() : z;
};

// ---- Jalur Arsy: tiap titik satu pendaratan kaki (c = tengah badan di lantai) ----
const LANGKAH = [
  ...berdiri(V(-0.55, 0.34, -2.02), 0),
  ...susunLangkah(0.15, [{ dt: 0.35, angkat: 0.06, titik: [
    { c: V(-0.55, 0.34, -1.7), a: 0 }, { c: V(-0.42, 0.34, -1.4), a: 0.05 },
    { c: V(-0.27, 0.34, -1.2), a: 0.1 }, { c: V(-0.25, 0.34, -1.2), a: 0.1 },
  ] }]),
  ...susunLangkah(1.95, [{ dt: 0.35, angkat: 0.04, titik: [
    { c: V(-0.25, 0.34, -1.2), a: 1.15 }, { c: V(-0.25, 0.34, -1.2), a: 2.25 },
    { c: V(-0.25, 0.34, -1.2), a: 3.0 },
  ] }]),
  ...susunLangkah(4.3, [{ dt: 0.3, angkat: 0.04, titik: [
    { c: V(-0.25, 0.34, -1.2), a: 2.0 }, { c: V(-0.25, 0.34, -1.2), a: 1.0 },
    { c: V(-0.25, 0.34, -1.2), a: 0.3 },
  ] }]),
  ...susunLangkah(7.95, [{ dt: 0.35, angkat: 0.04, titik: [
    { c: V(-0.5, 0.34, -1.16), a: 1.6 }, { c: V(-0.46, 0.34, -1.26), a: 2.75 },
  ] }]),
  ...susunLangkah(11.15, [{ dt: 0.35, angkat: 0.06, titik: [
    { c: V(-0.48, 0.34, -1.1), a: 1.4 }, { c: V(-0.48, 0.34, -0.92), a: 0.45 },
    { c: V(-0.47, 0.34, -0.68), a: 0.1 }, { c: V(-0.46, 0.22, -0.44), a: 0.08 },
    { c: V(-0.45, 0.11, -0.2), a: 0.05 },
  ] }]),
  ...susunLangkah(17.45, [{ dt: 0.32, angkat: 0.06, titik: [
    { c: V(-0.46, 0.22, -0.46), a: -0.5 }, { c: V(-0.5, 0.34, -0.76), a: -1.7 },
    { c: V(-0.53, 0.34, -1.24), a: -2.85 }, { c: V(-0.53, 0.34, -1.24), a: -3.0 },
  ] }]),
  ...susunLangkah(19.1, [{ dt: 0.32, angkat: 0.04, titik: [
    { c: V(-0.4, 0.34, -0.98), a: -2.5 }, { c: V(-0.3, 0.34, -0.94), a: -2.25 },
  ] }]),
  ...susunLangkah(22.45, [{ dt: 0.32, angkat: 0.06, titik: [
    { c: V(-0.34, 0.34, -0.9), a: -1.2 }, { c: V(-0.4, 0.34, -0.72), a: -0.15 },
    { c: V(-0.42, 0.22, -0.46), a: 0.02 }, { c: V(-0.4, 0.11, -0.2), a: 0.05 },
    { c: V(-0.31, 0, 0.08), a: 0.12 }, { c: V(-0.17, 0, 0.42), a: 0.2 },
    { c: V(-0.02, 0, 0.78), a: 0.22 }, { c: V(0.12, 0, 1.14), a: 0.22 },
    { c: V(0.25, 0, 1.5), a: 0.2 }, { c: V(0.35, 0, 1.84), a: 0.18 },
    { c: V(0.42, 0, 2.1), a: 0.15 }, { c: V(0.42, 0, 2.1), a: 0.3 },
  ] }]),
  ...susunLangkah(27.55, [{ dt: 0.32, angkat: 0.05, titik: [
    { c: V(0.34, 0, 2.14), a: 0.08 }, { c: V(0.3, 0, 2.16), a: 0.02 },
  ] }]),
  ...susunLangkah(31.05, [{ dt: 0.3, angkat: 0.05, titik: [
    { c: V(0.35, 0, 2.4), a: 0.05 }, { c: V(0.34, 0, 2.36), a: 0.02 },
  ] }]),
];
const LANGKAH_IBU = [
  ...berdiri(V(-1.2, 0.34, -2.25), 0.6),
  ...susunLangkah(19.75, [{ dt: 0.36, angkat: 0.05, titik: [
    { c: V(-0.98, 0.34, -1.98), a: 0.45 }, { c: V(-0.8, 0.34, -1.66), a: 0.35 },
    { c: V(-0.72, 0.34, -1.34), a: 0.3 }, { c: V(-0.68, 0.34, -1.12), a: 0.25 },
  ] }]),
  ...susunLangkah(23.2, [{ dt: 0.4, angkat: 0.05, titik: [
    { c: V(-0.65, 0.34, -1.04), a: 0.2 }, { c: V(-0.64, 0.34, -1.0), a: 0.18 },
  ] }]),
];
const AKAR = [[0, V(-0.55, 0.34, -2.0)], [1.25, V(-0.25, 0.34, -1.2)], [11, V(-0.48, 0.34, -1.2)],
  [12.9, V(-0.45, 0.11, -0.2)], [17.4, V(-0.45, 0.11, -0.2)], [18.7, V(-0.53, 0.34, -1.24)],
  [19.7, V(-0.3, 0.34, -0.94)], [22.4, V(-0.3, 0.34, -0.94)], [23.7, V(-0.4, 0.11, -0.2)],
  [25.7, V(0.42, 0, 2.1)], [28.2, V(0.3, 0, 2.16)], [31.1, V(0.3, 0, 2.16)], [31.7, V(0.35, 0, 2.4)], [LAMA, V(0.34, 0, 2.36)]];
const akarArsy = (t) => kf(t, AKAR);

// ---- Huruf geometri (garis tebal dari kotak tipis), kotak satuan 0..1 ----
const HURUF = {
  A: [[[0, 0], [0.5, 1], [1, 0]], [[0.22, 0.38], [0.78, 0.38]]],
  C: [[[0.9, 0.82], [0.55, 1], [0.15, 0.85], [0.05, 0.5], [0.15, 0.15], [0.55, 0], [0.9, 0.18]]],
  D: [[[0.1, 0], [0.1, 1], [0.55, 0.95], [0.9, 0.65], [0.9, 0.35], [0.55, 0.05], [0.1, 0]]],
  E: [[[0.85, 1], [0.1, 1], [0.1, 0], [0.85, 0]], [[0.1, 0.52], [0.7, 0.52]]],
  H: [[[0.1, 0], [0.1, 1]], [[0.9, 0], [0.9, 1]], [[0.1, 0.5], [0.9, 0.5]]],
  I: [[[0.5, 0], [0.5, 1]], [[0.15, 1], [0.85, 1]], [[0.15, 0], [0.85, 0]]],
  K: [[[0.1, 0], [0.1, 1]], [[0.85, 1], [0.15, 0.45], [0.9, 0]]],
  L: [[[0.15, 1], [0.15, 0], [0.85, 0]]],
  M: [[[0.05, 0], [0.05, 1], [0.5, 0.35], [0.95, 1], [0.95, 0]]],
  N: [[[0.1, 0], [0.1, 1], [0.9, 0], [0.9, 1]]],
  O: [[[0.5, 1], [0.12, 0.85], [0.05, 0.5], [0.12, 0.15], [0.5, 0], [0.88, 0.15], [0.95, 0.5], [0.88, 0.85], [0.5, 1]]],
  R: [[[0.1, 0], [0.1, 1], [0.65, 0.95], [0.88, 0.72], [0.65, 0.48], [0.1, 0.48]], [[0.55, 0.48], [0.92, 0]]],
  S: [[[0.88, 0.85], [0.5, 1], [0.12, 0.82], [0.15, 0.58], [0.85, 0.42], [0.88, 0.18], [0.5, 0], [0.12, 0.15]]],
  T: [[[0.05, 1], [0.95, 1]], [[0.5, 1], [0.5, 0]]],
  U: [[[0.1, 1], [0.12, 0.25], [0.5, 0], [0.88, 0.25], [0.9, 1]]],
  Y: [[[0.05, 1], [0.5, 0.45], [0.95, 1]], [[0.5, 0.45], [0.5, 0]]],
  ' ': [],
};
function tulis(k, teks, cx, cy, h, w, g, z = 0) {
  const lw = h * 0.72, total = teks.length * lw + (teks.length - 1) * h * 0.22;
  let x = cx - total / 2;
  for (const ch of teks) {
    for (const gores of HURUF[ch] ?? []) for (let i = 1; i < gores.length; i++) {
      const [ax, ay] = gores[i - 1], [bx, by] = gores[i];
      const dx = (bx - ax) * lw, dy = (by - ay) * h, len = Math.hypot(dx, dy);
      if (len < 1e-4) continue;
      k.tambah(new THREE.BoxGeometry(len + g, g, g * 0.7), w, {
        p: [x + ((ax + bx) / 2) * lw, cy - h / 2 + ((ay + by) / 2) * h, z],
        r: [0, 0, Math.atan2(dy, dx)], tebal: 0,
      });
    }
    x += lw + h * 0.22;
  }
  return total;
}

export default adegan({
  id: 'teras-arsy', untuk: 'this-is-arsy',
  keterangan: 'Teras dan gerbang rumah pagi hari: Arsy terkunci di luar, meminta tolong ibu, lalu menancap papan namanya di gerbang.',
  tokoh: {
    arsy: { dari: 'anak', sebutan: 'Arsy' },
    ibu: { dari: 'ibu', sebutan: 'Ibu' },
  },
  lakon: {
    teras: {
      lama: LAMA, set: 'teras-gerbang-pagi', pelaku: 'arsy', benda: 'kunci',
      aset: ['arsy', 'ibu', 'pintu', 'kunci', 'tas', 'catatan', 'sisir', 'papan-nama', 'kucing',
        'payung', 'tali', 'sendok', 'kaus-kaki', 'pensil', 'tali-sepatu'],
      titik: {
        'klik-pintu': W.klik, 'coba-knop': W.cobaKnop, 'kucing-pop': W.kucingPop,
        'tangan-kosong': W.tanganKosong, 'coret-alone': W.coret, 'tulis-ask': W.tulisAsk,
        'ketuk-satu': W.ketuk1, 'ketuk-dua': W.ketuk2, 'serah-kunci': W.serahKunci,
        'lepas-sisir': W.lepasSisir, 'tancap-papan': W.tancap, 'tersandung': W.sandung,
      },
      langkah: LANGKAH.slice(2),
      posisi: { arsy: [-0.52, 0.34, -1.13], ibu: [-0.73, 0.34, -1.4], kunci: [-0.42, 1.55, -1.82], tas: [-0.02, 0.34, -1.0], 'papan-nama': [1.05, 0, 2.28] },
      malam: 0, dalam: false,
      cahaya: { siang: { kota: { langit: ['#fff3cf', '#ffd9a8'] }, kunci: { arah: [-0.55, 0.68, 0.55] }, kabut: { pekat: 0.045 } } },
      bangun(S) {
        const pal = S.pal;
        const tinta = { a: '#2b1636', b: '#17123f' };
        const emas = { a: '#ffc93f', b: '#ffd76a' };

        // ---------- SET ----------
        S.set((k) => {
          lantai(k, { x0: -4.2, x1: 4.2, z0: -1.7, z1: 5.2, y: 0, w: pal.daun[1] });
          lantai(k, { x0: -4.2, x1: 4.2, z0: 3.55, z1: 5.2, y: -0.01, w: pal.ubin[1] });
          const batuJalan = [[-0.42, -0.05], [-0.34, 0.32], [-0.2, 0.68], [-0.04, 1.04], [0.1, 1.4], [0.22, 1.76], [0.32, 2.12], [0.42, 2.5], [0.5, 2.9], [0.55, 3.3]];
          batuJalan.forEach(([x, z], i) => k.tambah(new THREE.CylinderGeometry(0.3, 0.34, 0.045, 7), pal.ubin[i % 2],
            { p: [x, 0.012, z], r: [0, i * 0.7, 0], s: [1.15, 1, 0.82], tebal: 2.2, jenis: 'batu' }));
          dinding(k, { dari: [-3.1, -1.7], ke: [2.2, -1.7], tinggi: 3.1, tebal: 0.16, w: pal.rumah[2], bingkai: pal.toska,
            bukaan: [{ dari: 2.08, sampai: 3.02, bawah: 0.34, atas: 2.46 }] });
          dinding(k, { dari: [2.2, -1.7], ke: [2.2, -3.4], tinggi: 3.1, tebal: 0.16, w: pal.rumah[6] });
          dinding(k, { dari: [-3.1, -1.7], ke: [-3.1, -3.4], tinggi: 3.1, tebal: 0.16, w: pal.rumah[6] });
          lantai(k, { x0: -3.0, x1: 2.1, z0: -3.4, z1: -1.62, y: 0.34, w: pal.ubin[0] });
          dinding(k, { dari: [-3.0, -2.85], ke: [2.1, -2.85], y: 0.34, tinggi: 2.5, tebal: 0.1, w: { a: '#f6cf86', b: '#5a55ae' } });
          papan(k, { p: [-0.42, 1.62, -1.86], u: [0.34, 0.42, 0.04], w: pal.toska });
          k.tambah(new THREE.CylinderGeometry(0.014, 0.014, 0.09, 7), emas, { p: [-0.42, 1.72, -1.8], r: [Math.PI / 2.4, 0, 0], tebal: 2, jenis: 'logam' });
          papan(k, { p: [-1.55, 1.75, -2.78], u: [0.55, 0.7, 0.04], w: pal.koral });
          papan(k, { p: [-1.55, 1.75, -2.75], u: [0.44, 0.59, 0.02], w: pal.krem });
          k.tambah(new THREE.SphereGeometry(0.13, 7, 5), pal.mustar, { p: [-1.55, 1.88, -2.72], s: [1, 1, 0.25], tebal: 1.6 });
          atapMiring(k, { x0: -3.35, x1: 2.45, z0: -3.55, z1: -1.45, y0: 3.75, y1: 3.05, w: pal.koral, alur: 0.48, w2: pal.rumah[4] });
          atapMiring(k, { x0: -2.05, x1: 1.05, z0: -1.78, z1: -0.28, y0: 2.92, y1: 2.62, w: pal.toska });
          for (const x of [-1.9, 0.9]) tiang(k, { p: [x, 0.34, -0.42], tinggi: 2.3, r: 0.055, w: pal.krem });
          for (const [x, y, wdt] of [[-2.05, 1.85, 0.78], [1.15, 1.8, 0.92], [-2.05, 0.95, 0.6]]) {
            papan(k, { p: [x, y, -1.66], u: [wdt + 0.12, 0.98, 0.07], w: pal.krem });
            papan(k, { p: [x, y, -1.62], u: [wdt, 0.86, 0.04], w: { a: '#bfe3dd', b: '#ffd76a' }, jenis: 'logam' });
            papan(k, { p: [x, y, -1.59], u: [0.035, 0.86, 0.03], w: pal.krem });
            papan(k, { p: [x, y, -1.59], u: [wdt, 0.035, 0.03], w: pal.krem });
            for (const s of [-1, 1]) papan(k, { p: [x + s * (wdt / 2 + 0.17), y, -1.64], u: [0.26, 0.9, 0.035], r: [0, s * -0.22, 0], w: pal.toska });
            papan(k, { p: [x, y - 0.58, -1.55], u: [wdt + 0.1, 0.14, 0.2], w: pal.koral });
            for (let i = 0; i < 3; i++) k.tambah(new THREE.SphereGeometry(0.055, 7, 5), [pal.koral, pal.mustar, pal.daun[0]][i % 3],
              { p: [x - wdt / 2 + 0.12 + i * (wdt - 0.24) / 2, y - 0.46, -1.53], tebal: 2, jenis: 'daun' });
          }
          k.tambah(new THREE.ConeGeometry(0.11, 0.09, 9), pal.koral, { p: [0.28, 2.28, -1.52], tebal: 2.6, jenis: 'logam' });
          k.tambah(new THREE.SphereGeometry(0.055, 7, 5), pal.lampu, { p: [0.28, 2.2, -1.52], tebal: 1.8, jenis: 'nyala' });
          papan(k, { p: [-0.55, 0.355, -1.28], u: [0.95, 0.03, 0.5], w: pal.mustar, jenis: 'kain' });
          papan(k, { p: [-0.55, 0.362, -1.28], u: [0.8, 0.012, 0.36], w: pal.koral, jenis: 'kain' });
          lantai(k, { x0: -2.0, x1: 1.0, z0: -1.7, z1: -0.5, y: 0.34, tebal: 0.34, w: pal.ubin[0] });
          tangga(k, { p: [-0.45, 0, -0.5], arah: 0, anak: 2, naik: 0.11, maju: 0.26, lebar: 1.15, w: pal.ubin[1] });
          pagar(k, { dari: [-1.95, -0.52], ke: [-1.08, -0.52], y: 0.34, tinggi: 0.52, w: pal.krem, w2: pal.toska });
          pagar(k, { dari: [0.18, -0.52], ke: [0.95, -0.52], y: 0.34, tinggi: 0.52, w: pal.krem, w2: pal.toska });
          papan(k, { p: [0.62, 0.62, -1.38], u: [0.72, 0.06, 0.34], w: pal.toska });
          for (const s of [-1, 1]) papan(k, { p: [0.62 + s * 0.3, 0.47, -1.38], u: [0.06, 0.26, 0.3], w: pal.krem });
          const pot = (x, y, z, s, w) => {
            k.tambah(new THREE.CylinderGeometry(0.13 * s, 0.09 * s, 0.22 * s, 8), w, { p: [x, y + 0.11 * s, z], tebal: 2.8, jenis: 'batu' });
            for (let i = 0; i < 5; i++) { const a = i * 1.26; k.tambah(new THREE.SphereGeometry(1, 7, 5), pal.daun[i % 3],
              { p: [x + Math.cos(a) * 0.08 * s, y + (0.3 + 0.08 * Math.sin(i * 2.1)) * s, z + Math.sin(a) * 0.08 * s], r: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5], s: [0.045 * s, 0.15 * s, 0.025 * s], tebal: 2.2, jenis: 'daun' }); }
            for (let i = 0; i < 3; i++) k.tambah(new THREE.SphereGeometry(0.035 * s, 7, 5), i % 2 ? pal.mustar : pal.koral,
              { p: [x + Math.cos(i * 1.7) * 0.1 * s, y + 0.4 * s, z + Math.sin(i * 1.7) * 0.1 * s], tebal: 2 });
          };
          pot(-1.68, 0.34, -0.78, 1.25, pal.koral); pot(0.78, 0.34, -0.72, 1.0, pal.toska);
          pot(-1.35, 0, 0.55, 1.5, pal.mustar); pot(1.55, 0, 2.95, 1.35, pal.koral); pot(-0.85, 0, 3.15, 1.15, pal.toska);
          k.tambah(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 8), pal.toska, { p: [-1.45, 0.46, -1.35], tebal: 2.6, jenis: 'logam' });
          k.tambah(new THREE.CylinderGeometry(0.02, 0.035, 0.3, 7), pal.toska, { p: [-1.6, 0.52, -1.35], r: [0, 0, 0.9], tebal: 2.2, jenis: 'logam' });
          semak(k, { p: [-2.35, 0, -0.9], s: 0.55, daun: pal.daun, benih: 7 });
          semak(k, { p: [1.85, 0, -1.15], s: 0.48, daun: pal.daun, benih: 11 });
          semak(k, { p: [2.15, 0, 1.35], s: 0.5, daun: pal.daun, benih: 23 });
          pohon(k, { p: [2.65, 0, -0.35], tinggi: 3.4, w: { a: '#8a5a3c', b: '#4d3f78' }, daun: pal.daun, benih: 5, condong: -0.08 });
          pohon(k, { p: [-3.15, 0, 1.15], tinggi: 2.9, w: { a: '#8a5a3c', b: '#4d3f78' }, daun: pal.daun, benih: 9, condong: 0.12 });
          for (let i = 0; i < 12; i++) {
            const x = -2.5 + (i * 0.83) % 5.2, z = 0.35 + ((i * 1.37) % 2.9);
            if (Math.abs(x - (0.32 * z - 0.45)) < 0.55) continue;
            k.tambah(new THREE.CylinderGeometry(0.008, 0.01, 0.16, 7), pal.daun[2], { p: [x, 0.08, z], tebal: 1.2, jenis: 'daun' });
            k.tambah(new THREE.SphereGeometry(0.038, 7, 5), [pal.koral, pal.mustar, pal.krem][i % 3], { p: [x, 0.19, z], s: [1, 0.75, 1], tebal: 1.8 });
          }
          pagar(k, { dari: [-3.4, 3.55], ke: [0.02, 3.55], y: 0, tinggi: 0.82, jarak: 0.38, w: pal.krem, w2: pal.toska });
          pagar(k, { dari: [1.18, 3.55], ke: [3.4, 3.55], y: 0, tinggi: 0.82, jarak: 0.38, w: pal.krem, w2: pal.toska });
          pagar(k, { dari: [-3.4, 3.55], ke: [-3.4, -0.4], y: 0, tinggi: 0.82, jarak: 0.5, w: pal.krem, w2: pal.toska });
          pagar(k, { dari: [3.4, 3.55], ke: [3.4, -0.4], y: 0, tinggi: 0.82, jarak: 0.5, w: pal.krem, w2: pal.toska });
          for (const x of [0.02, 1.18]) { tiang(k, { p: [x, 0, 3.55], tinggi: 1.02, r: 0.06, w: pal.toska }); k.tambah(new THREE.SphereGeometry(0.085, 7, 5), pal.mustar, { p: [x, 1.08, 3.55], tebal: 2.4 }); }
          // Daun gerbang dibuka rata menempel pagar kanan (sejajar z=3,55, ke +x dari engsel 1,18):
          // tidak menjorok ke jalan, jadi tidak jadi foreground yang menutup papan/wajah di s230–s250.
          for (let i = 0; i < 5; i++) { const u = i / 4, x = 1.24 + u * 1.0, z = 3.49;
            papan(k, { p: [x, 0.42, z], u: [0.045, 0.78, 0.045], w: pal.koral }); }
          for (const y of [0.72, 0.2]) papan(k, { p: [1.74, y, 3.49], u: [1.1, 0.055, 0.05], w: pal.koral });
          for (const [x, z, wdt, hgt, c] of [[-4.6, -1.4, 1.9, 2.7, pal.rumah[3]], [4.7, -1.2, 2.0, 3.0, pal.rumah[1]]]) {
            papan(k, { p: [x, hgt / 2, z], u: [wdt, hgt, 1.4], w: c, jenis: 'batu' });
            atapMiring(k, { x0: x - wdt / 2 - 0.12, x1: x + wdt / 2 + 0.12, z0: z - 0.8, z1: z + 0.85, y0: hgt + 0.55, y1: hgt + 0.02, w: pal.koral });
            papan(k, { p: [x - wdt * 0.22, hgt * 0.55, z + 0.72], u: [0.34, 0.44, 0.04], w: pal.jendela });
            papan(k, { p: [x + wdt * 0.24, hgt * 0.55, z + 0.72], u: [0.34, 0.44, 0.04], w: pal.jendela });
          }
        });
        S.langit();
        S.depan([
          { jenis: 'sulur', p: [-1.92, 2.62, -0.35], s: 1.1 },
          { jenis: 'sulur', p: [0.94, 2.62, -0.35], s: 0.9 },
          { jenis: 'pot', p: [-1.75, 0, 3.3], s: 1.2, w: pal.koral },
        ]);
        const burungPagi = burung(S.T, pal.jendela, 5, 4); S.tambah(burungPagi);

        // ---------- PINTU berengsel, jendela bundar berlubang sungguhan ----------
        const sudutPintu = (t) => kf(t, [[0, 1.85], [0.85, 1.85], [W.klik, 0], [19.85, 0], [W.pintuBuka + 0.35, 1.72], [LAMA, 1.72]]);
        const pintu = S.benda((k) => {
          const bentuk = new THREE.Shape();
          bentuk.moveTo(0, 0); bentuk.lineTo(0.94, 0); bentuk.lineTo(0.94, 2.1); bentuk.lineTo(0, 2.1); bentuk.closePath();
          const lubang = new THREE.Path(); lubang.absarc(0.47, 1.31, 0.295, 0, Math.PI * 2, true); bentuk.holes.push(lubang);
          k.tambah(new THREE.ExtrudeGeometry(bentuk, { depth: 0.06, bevelEnabled: false, curveSegments: 20 }), pal.toska, { p: [0, 0, -0.03], tebal: 3.4, jenis: 'kayu' });
          k.tambah(new THREE.TorusGeometry(0.305, 0.032, 6, 24), pal.mustar, { p: [0.47, 1.31, 0.035], tebal: 3, jenis: 'kayu' });
          k.tambah(new THREE.TorusGeometry(0.305, 0.026, 6, 24), pal.krem, { p: [0.47, 1.31, -0.035], tebal: 2.6, jenis: 'kayu' });
          papan(k, { p: [0.47, 0.42, 0.045], u: [0.68, 0.62, 0.03], w: pal.rumah[3] });
          papan(k, { p: [0.47, 0.42, 0.062], u: [0.54, 0.48, 0.015], w: pal.toska });
          papan(k, { p: [0.47, 0.88, 0.045], u: [0.8, 0.05, 0.03], w: pal.mustar });
          papan(k, { p: [0.84, 1.02, 0.04], u: [0.07, 0.24, 0.025], w: emas, jenis: 'logam' });
          k.tambah(new THREE.SphereGeometry(0.045, 7, 5), emas, { p: [0.84, 1.05, 0.1], tebal: 2.6, jenis: 'logam' });
          k.tambah(new THREE.SphereGeometry(0.045, 7, 5), emas, { p: [0.84, 1.05, -0.1], tebal: 2.6, jenis: 'logam' });
          k.tambah(new THREE.CylinderGeometry(0.016, 0.016, 0.2, 7), emas, { p: [0.84, 1.05, 0], r: [Math.PI / 2, 0, 0], tebal: 2, jenis: 'logam' });
        }, { jari: 0.55 });
        const engsel = V(-1.02, 0.35, -1.68);
        const titikPintu = (t, lx, ly, lz) => { const a = sudutPintu(t); return V(engsel.x + lx * Math.cos(a) + lz * Math.sin(a), engsel.y + ly, engsel.z - lx * Math.sin(a) + lz * Math.cos(a)); };

        // ---------- BENDA CERITA ----------
        const tas = S.benda((k) => {
          k.tambah(new THREE.SphereGeometry(1, 9, 7), pal.koral, { p: [0, 0.3, 0], s: [0.27, 0.31, 0.2], tebal: 3.6, jenis: 'kain' });
          k.tambah(new THREE.SphereGeometry(1, 8, 5), { a: '#7a2f4a', b: '#40306f' }, { p: [0, 0.56, 0], s: [0.19, 0.07, 0.13], tebal: 2.6, jenis: 'kain' });
          k.tambah(new THREE.TorusGeometry(0.17, 0.028, 6, 14), pal.mustar, { p: [0, 0.57, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.72, 1], tebal: 3, jenis: 'kain' });
          papan(k, { p: [0, 0.28, 0.19], u: [0.3, 0.26, 0.05], w: pal.mustar, jenis: 'kain' });
          papan(k, { p: [0, 0.4, 0.215], u: [0.3, 0.045, 0.02], w: pal.toska, jenis: 'kain' });
          for (const s of [-1, 1]) k.tambah(new THREE.TorusGeometry(0.11, 0.02, 6, 12, Math.PI), pal.toska,
            { p: [s * 0.13, 0.55, 0], tebal: 3, jenis: 'kain' });
          k.tambah(new THREE.SphereGeometry(0.07, 7, 5), pal.krem, { p: [0.2, 0.48, 0.1], s: [1, 0.8, 0.7], tebal: 2.4, jenis: 'kain' });
        }, { jari: 0.34 });
        const posTas = (t) => kf(t, [
          [0, V(-0.28, 0.34, -1.8)], [1.25, V(-0.02, 0.34, -1.02)], [11.2, V(-0.02, 0.34, -1.02)],
          [12.7, V(0.04, 0.11, -0.22)], [23.0, V(0.04, 0.11, -0.22)],
          [23.6, V(-0.72, 0.16, -0.05)], [24.6, V(-0.3, 0.16, 0.9)], [25.6, V(-0.02, 0.1, 1.95)],
          [26.2, V(0.02, 0, 2.32)], [LAMA, V(0.02, 0, 2.32)],
        ]);
        const mulutTas = (t) => posTas(t).add(V(0, 0.58, 0));
        const peganganTas = (t) => posTas(t).add(V(0, 0.68, 0));

        const payung = S.benda((k) => {
          k.tambah(new THREE.ConeGeometry(0.085, 0.42, 8), pal.toska, { p: [0, 0.24, 0], tebal: 3, jenis: 'kain' });
          k.tambah(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 7), tinta, { p: [0, -0.05, 0], tebal: 2.4, jenis: 'logam' });
          k.tambah(new THREE.TorusGeometry(0.045, 0.013, 6, 12, Math.PI), pal.koral, { p: [0.045, -0.2, 0], r: [0, 0, Math.PI], tebal: 2.6, jenis: 'kayu' });
        }, { jari: 0.16 });
        const tali = S.benda((k) => {
          for (let i = 0; i < 3; i++) k.tambah(new THREE.TorusGeometry(0.085 - i * 0.012, 0.02, 6, 14), pal.mustar,
            { p: [0, i * 0.035, 0], r: [Math.PI / 2, 0, i * 0.4], tebal: 2.8, jenis: 'kain' });
          k.tambah(new THREE.CylinderGeometry(0.016, 0.016, 0.22, 7), pal.mustar, { p: [0.1, -0.08, 0.02], r: [0.2, 0, 0.5], tebal: 2.4, jenis: 'kain' });
        }, { jari: 0.12 });
        const sendok = S.benda((k) => {
          k.tambah(new THREE.CylinderGeometry(0.014, 0.017, 0.3, 7), { a: '#d9dee6', b: '#aebcff' }, { p: [0, -0.05, 0], tebal: 2.6, jenis: 'logam' });
          k.tambah(new THREE.SphereGeometry(1, 7, 5), { a: '#eef2f8', b: '#c9d2ff' }, { p: [0, 0.16, 0], s: [0.05, 0.075, 0.018], tebal: 2.8, jenis: 'logam' });
        }, { jari: 0.1 });
        const kaus = S.benda((k) => {
          papan(k, { p: [0, 0.08, 0], u: [0.09, 0.24, 0.045], w: pal.krem, jenis: 'kain' });
          papan(k, { p: [0.055, -0.05, 0], u: [0.17, 0.085, 0.045], w: pal.krem, jenis: 'kain' });
          papan(k, { p: [0, 0.19, 0.026], u: [0.092, 0.045, 0.01], w: pal.koral, jenis: 'kain' });
          papan(k, { p: [0.12, -0.05, 0.026], u: [0.05, 0.087, 0.01], w: pal.toska, jenis: 'kain' });
        }, { jari: 0.11 });
        const lintasanItem = (t, t0) => {
          const naik = denyut1(t, t0 - 0.28, t0 + 0.62);
          const p = mulutTas(t).add(V(0, -0.12, 0));
          return p.lerp(V(-0.3, 1.62, -0.82), naik).add(V(0, Math.sin(clamp(naik) * Math.PI) * 0.12, 0));
        };

        const kunci = S.benda((k) => {
          k.tambah(new THREE.TorusGeometry(0.052, 0.014, 6, 14), emas, { p: [0, 0.1, 0], tebal: 3, jenis: 'logam' });
          k.tambah(new THREE.CylinderGeometry(0.016, 0.016, 0.17, 7), emas, { p: [0, -0.03, 0], tebal: 3, jenis: 'logam' });
          papan(k, { p: [0.035, -0.09, 0], u: [0.055, 0.035, 0.026], w: emas, jenis: 'logam' });
          papan(k, { p: [0.03, -0.135, 0], u: [0.045, 0.032, 0.026], w: emas, jenis: 'logam' });
        }, { jari: 0.11 });
        const kalung = S.benda((k) => {
          k.tambah(new THREE.TorusGeometry(0.13, 0.011, 6, 17), pal.koral, { r: [0.35, 0, 0], s: [0.85, 1.15, 1], tebal: 2.4, jenis: 'kain' });
        }, { jari: 0.13 });
        const gantungan = V(-0.42, 1.56, -1.8);
        const posKunci = (t) => {
          if (t < 19.9) {
            const goyang = Math.exp(-Math.max(0, t - W.klik) * 0.55) * Math.sin((t - W.klik) * 5.2) * (t > W.klik ? 1 : 0.25);
            return gantungan.clone().add(V(Math.sin(goyang) * 0.05, -Math.abs(Math.cos(goyang)) * 0.01, 0));
          }
          const dada = akarArsy(t).add(V(0.02, 0.92, 0.17));
          return kf(t, [[19.9, gantungan.clone()], [20.55, V(-0.58, 1.46, -1.14)], [W.serahKunci, V(-0.42, 1.3, -1.0)],
            [21.45, dada], [LAMA, dada]]);
        };

        const sisir = S.benda((k) => {
          papan(k, { p: [0, 0.045, 0], u: [0.19, 0.035, 0.022], w: pal.mustar, jenis: 'kayu' });
          for (let i = 0; i < 8; i++) papan(k, { p: [-0.082 + i * 0.0235, -0.015, 0], u: [0.011, 0.085, 0.016], w: pal.mustar, jenis: 'kayu' });
          k.tambah(new THREE.SphereGeometry(0.028, 7, 5), pal.koral, { p: [0.11, 0.045, 0], tebal: 2.4 });
        }, { jari: 0.1 });

        const catatan = S.benda((k) => {
          papan(k, { p: [0, 0, -0.008], u: [0.42, 0.34, 0.014], w: pal.krem, jenis: 'kain' });
          papan(k, { p: [0, 0.155, 0.002], u: [0.42, 0.03, 0.006], w: pal.mustar, jenis: 'kain' });
          tulis(k, 'OUTSIDE', 0, 0.085, 0.062, tinta, 0.011, 0.004);
          tulis(k, 'ALONE', 0, -0.005, 0.062, tinta, 0.011, 0.004);
          tulis(k, 'ONE MINUTE', 0, -0.095, 0.042, tinta, 0.008, 0.004);
        }, { jari: 0.22 });
        const coretan = S.benda((k) => {
          papan(k, { p: [0, 0, 0], u: [0.3, 0.02, 0.012], w: pal.koral, jenis: 'kain' });
        }, { jari: 0.15, penting: false });
        const kataAsk = S.benda((k) => {
          tulis(k, 'ASK', 0, 0.02, 0.085, pal.koral, 0.016, 0);
          papan(k, { p: [0, -0.045, 0], u: [0.26, 0.014, 0.01], w: pal.koral, jenis: 'kain' });
          papan(k, { p: [0, -0.068, 0], u: [0.26, 0.014, 0.01], w: pal.koral, jenis: 'kain' });
        }, { jari: 0.14, penting: false });
        const posCatatan = (t) => kf(t, [
          [0, posTas(0).add(V(0, 0.34, 0.24))], [11.2, posTas(11.2).add(V(0, 0.34, 0.24))],
          [12.7, posTas(12.7).add(V(0, 0.34, 0.24))], [14.9, posTas(14.9).add(V(0, 0.34, 0.24))],
          [15.5, V(-0.44, 0.62, 0.05)], [17.15, V(-0.44, 0.62, 0.05)],
          [17.7, posTas(17.7).add(V(0, 0.34, 0.24))], [LAMA, posTas(LAMA).add(V(0, 0.34, 0.24))],
        ]);
        const pensil = S.benda((k) => {
          k.tambah(new THREE.CylinderGeometry(0.013, 0.013, 0.2, 7), pal.mustar, { tebal: 2.6, jenis: 'kayu' });
          k.tambah(new THREE.ConeGeometry(0.013, 0.045, 8), tinta, { p: [0, -0.12, 0], r: [Math.PI, 0, 0], tebal: 2.4 });
          k.tambah(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 7), pal.koral, { p: [0, 0.11, 0], tebal: 2.4, jenis: 'kain' });
        }, { jari: 0.08 });
        const posPensil = (t) => {
          if (t < 15.1 || t > 17.5) return mulutTas(t).add(V(0.08, -0.05, 0.05));
          const coretU = seg(t, W.coret, W.coret + 0.4), askU = seg(t, W.tulisAsk, W.tulisAsk + 0.55);
          const dasar = V(-0.56, 0.64, 0.11);
          if (t < W.tulisAsk) return dasar.add(V(coretU * 0.26, 0.015 - coretU * 0.03, 0));
          return dasar.add(V(Math.sin(askU * Math.PI * 3) * 0.07 + askU * 0.08, 0.1 + Math.abs(Math.sin(askU * Math.PI * 3)) * 0.02, 0));
        };

        const papanNama = S.benda((k) => {
          papan(k, { p: [0, 0.32, -0.02], u: [0.09, 0.72, 0.07], w: { a: '#8a5a3c', b: '#4d3f78' }, jenis: 'kayu' });
          papan(k, { p: [0, 0.82, 0], u: [0.92, 0.56, 0.055], w: pal.krem, jenis: 'kayu' });
          papan(k, { p: [0, 0.82, 0.032], u: [0.84, 0.48, 0.012], w: { a: '#fff6de', b: '#aebcff' }, jenis: 'kayu' });
          papan(k, { p: [0, 1.085, 0.02], u: [0.92, 0.05, 0.07], w: pal.koral, jenis: 'kayu' });
          tulis(k, 'THIS', 0.04, 0.955, 0.13, tinta, 0.024, 0.045);
          tulis(k, 'IS ARSY', 0.06, 0.72, 0.115, tinta, 0.023, 0.045);
          for (const s of [-1, 1]) k.tambah(new THREE.SphereGeometry(0.028, 7, 5), emas, { p: [s * 0.4, 1.02, 0.045], tebal: 2.2, jenis: 'logam' });
        }, { jari: 0.5 });
        const posPapan = (t) => kf(t, [
          [0, V(1.15, 0.02, 3.0)], [25.7, V(1.15, 0.02, 3.0)],
          [26.15, V(1.12, 0.16, 2.52)], [W.tancap, V(1.05, 0.05, 2.28)],
          [26.7, V(1.05, -0.045, 2.28)], [LAMA, V(1.05, -0.045, 2.28)],
        ]);
        const miringPapan = (t) => kf(t, [[0, 0.22], [25.7, 0.22], [26.15, 0.05], [W.tancap, 0], [31.2, 0], [W.sandung + 0.18, -0.13], [32.1, -0.1], [LAMA, -0.1]]);

        const boot = S.benda((k) => {
          papan(k, { p: [0, 0.035, 0.03], u: [0.13, 0.07, 0.26], w: pal.koral, jenis: 'kain' });
          k.tambah(new THREE.CylinderGeometry(0.062, 0.068, 0.17, 8), pal.koral, { p: [0, 0.13, -0.02], tebal: 3, jenis: 'kain' });
          papan(k, { p: [0, 0.012, 0.03], u: [0.14, 0.025, 0.27], w: tinta, jenis: 'kain' });
        }, { jari: 0.13, penting: false });
        const sneaker = S.benda((k) => {
          papan(k, { p: [0, 0.04, 0.03], u: [0.13, 0.08, 0.26], w: pal.toska, jenis: 'kain' });
          papan(k, { p: [0, 0.012, 0.03], u: [0.14, 0.025, 0.27], w: pal.krem, jenis: 'kain' });
          for (let i = 0; i < 3; i++) papan(k, { p: [0, 0.085, -0.02 + i * 0.055], u: [0.085, 0.014, 0.02], w: pal.krem, jenis: 'kain' });
        }, { jari: 0.13, penting: false });
        const taliSepatu = S.benda((k) => {
          for (const s of [-1, 1]) k.tambah(new THREE.TorusGeometry(0.045, 0.011, 6, 12), pal.krem,
            { p: [s * 0.05, 0.02, 0], r: [0.5, s * 0.5, s * 0.4], tebal: 2.4, jenis: 'kain' });
          k.tambah(new THREE.CylinderGeometry(0.011, 0.011, 0.24, 7), pal.krem, { p: [0.08, -0.08, 0.08], r: [0.7, 0, -0.45], tebal: 2.4, jenis: 'kain' });
          k.tambah(new THREE.SphereGeometry(0.018, 7, 5), pal.koral, { p: [0.14, -0.15, 0.15], tebal: 2 });
        }, { jari: 0.14 });

        const kucingO = kucing(S.T, { a: '#fbeed2', b: '#aebcff' }, { a: '#e8694a', b: '#7a63b8' });
        S.tambah(kucingO); kucingO.g.scale.setScalar(1.35);
        const posKucing = (t) => {
          if (t < 21.25) { const pop = denyut1(t, W.kucingPop - 0.25, W.kucingPop + 0.75);
            return posTas(t).add(V(0.02, 0.3 + pop * 0.34, 0.02)); }
          return kf(t, [[21.25, posTas(21.25).add(V(0.02, 0.3, 0.02))], [21.7, V(0.28, 0.85, -0.45)],
            [22.05, V(0.42, 0.34, -0.78)], [27.8, V(0.42, 0.34, -0.78)],
            [28.8, V(0.05, 0, 0.55)], [29.9, V(0.3, 0, 1.55)], [30.9, V(1.01, 0, 2.62)], [LAMA, V(1.03, 0, 2.6)]]);
        };
        const cakar = S.benda((k) => {
          k.tambah(new THREE.CylinderGeometry(0.026, 0.032, 0.3, 7), pal.krem, { r: [0, 0, Math.PI / 2], tebal: 3, jenis: 'kain' });
          k.tambah(new THREE.SphereGeometry(0.045, 7, 5), pal.krem, { p: [0.17, 0, 0], s: [1.15, 0.75, 1], tebal: 3 });
          for (let i = 0; i < 3; i++) papan(k, { p: [0.21, 0.012, -0.025 + i * 0.025], u: [0.03, 0.012, 0.012], w: pal.koral });
        }, { jari: 0.12, penting: false });

        // ---------- TOKOH ----------
        const A = S.aktor('arsy', {
          jalan: jejakan(LANGKAH, { jarak: 0.066 }),
          emosi: [[0, 'bangga'], [1.62, 'kaget'], [2.4, 'curiga'], [4.6, 'cemberut'], [7.3, 'kaget'],
            [8.2, 'sedih'], [12.8, 'sedih'], [15.2, 'curiga'], [16.9, 'lega'], [18.1, 'curiga'],
            [19.9, 'lega'], [21.2, 'senang'], [22.6, 'bangga'], [25.6, 'bangga'], [29.8, 'bangga'],
            [31.3, 'kaget'], [31.85, 'senang']],
          kunci: [
            [0, 0.5, { gy: 0.1, pitch: -0.06, condong: 0.04 }],
            [1.55, 0.25, { gy: -0.5, yaw: 0.55, pitch: 0.12, jong: 0.03 }],
            [2.7, 0.6, { gy: -0.35, yaw: 0.1, pitch: 0.05 }],
            [4.5, 0.7, { gy: 0.55, pitch: 0.34, condong: 0.22, jong: 0.05 }],
            [7.25, 0.4, { gy: 0.1, pitch: 0.05, condong: 0.08 }],
            [8.6, 0.7, { gy: -0.45, pitch: -0.05, condong: 0.02, jong: 0 }],
            [11.2, 0.8, { gy: 0.5, pitch: 0.38, condong: 0.18 }],
            [12.6, 0.7, { jong: 0.3, condong: 0.3, pitch: 0.42, gy: 0.45, yaw: 0.15, roll: 0.12 }],
            [14.6, 0.8, { yaw: -0.35, gy: -0.1, pitch: 0.18, roll: 0.05 }],
            [15.3, 0.6, { yaw: 0.1, gy: 0.55, pitch: 0.45, condong: 0.36 }],
            [17.0, 0.6, { jong: 0.3, condong: 0.12, pitch: 0.05, gy: -0.2, yaw: 0, roll: 0 }],
            [17.55, 0.55, { jong: 0, condong: 0.05, pitch: -0.02 }],
            [18.2, 0.5, { gy: -0.3, pitch: -0.08, condong: 0.1 }],
            [19.3, 0.6, { gy: -0.15, pitch: 0.02, condong: 0.02, berat: 0.25 }],
            [20.4, 0.6, { gy: -0.4, pitch: -0.12, yaw: -0.2, berat: 0 }],
            [21.7, 0.6, { gy: 0.15, pitch: 0.1, condong: 0.06 }],
            [22.8, 0.7, { gy: 0.05, pitch: -0.05, condong: 0.08, yaw: 0 }],
            [24.2, 0.6, { yaw: -0.55, gy: -0.2 }],
            [25.2, 0.6, { yaw: 0.25, gy: 0.3, pitch: 0.15 }],
            [25.95, 0.55, { jong: 0.16, condong: 0.34, pitch: 0.3, gy: 0.5 }],
            [26.85, 0.5, { jong: 0, condong: -0.04, pitch: -0.12, gy: -0.25, yaw: -0.3 }],
            [28.4, 0.7, { condong: -0.06, pitch: -0.14, gy: -0.3, yaw: -0.15, berat: 0.35 }],
            [31.25, 0.22, { jong: 0.1, condong: 0.42, pitch: 0.3, gy: 0.5, yaw: 0.3, roll: -0.18 }],
            [31.9, 0.55, { jong: 0.02, condong: 0.14, pitch: 0.02, gy: -0.25, yaw: -0.25, roll: -0.06, berat: 0.2 }],
          ],
        });
        const I = S.aktor('ibu', {
          jalan: jejakan(LANGKAH_IBU, { jarak: 0.08 }),
          emosi: [[0, 'netral'], [19.9, 'senang'], [21.6, 'lega'], [23, 'senang']],
          kunci: [
            [0, 0.5, { gy: 0.1 }], [20.2, 0.6, { gy: 0.35, pitch: 0.22, condong: 0.12 }],
            [21.5, 0.6, { gy: 0.45, pitch: 0.3, condong: 0.2, yaw: 0.15 }],
            [22.6, 0.7, { gy: 0.05, pitch: 0.02, condong: 0.02, yaw: 0 }],
            [24, 0.8, { yaw: -0.2, gy: -0.1, pitch: -0.04 }],
          ],
        });

        // ---------- TANGAN ----------
        const jadwal = (O, s, jendela) => (t) => {
          let h = O.bebas(t, s);
          for (const j of jendela) {
            const u = seg(t, j.a, j.a + (j.masuk ?? 0.28)) * (1 - seg(t, j.b - (j.keluar ?? 0.28), j.b));
            if (u > 0.001) h = S.campurTangan(h, S.pegang(O, t, s, {
              p: j.p(t), r: j.r ?? 0.03, dari: j.dari ?? [-s, 0.15, 0.1], arah: j.arah ?? [0, 0.15, 1],
              lekuk: j.lekuk ?? 1.0, buka: j.buka ?? 0.18,
            }), u);
          }
          return h;
        };
        const bebasJadwal = (O, s, jendela) => (t) => {
          let h = O.bebas(t, s);
          for (const j of jendela) {
            const u = seg(t, j.a, j.a + 0.3) * (1 - seg(t, j.b - 0.3, j.b));
            if (u > 0.001) h = S.campurTangan(h, O.bebas(t, s, { lengan: j.lengan(t), tangan: j.tangan ?? 'terbuka' }), u);
          }
          return h;
        };
        const kananPegang = jadwal(A, 1, [
          { a: 0, b: 1.45, p: (t) => peganganTas(t), r: 0.02, lekuk: 1.2, masuk: 0.01, keluar: 0.35 },
          { a: 2.45, b: 3.6, p: (t) => titikPintu(t, 0.84, 1.05, 0.12).add(V(0, Math.sin(t * 22) * 0.008 * denyut1(t, 2.9, 3.5), 0)), r: 0.045, lekuk: 1.25 },
          { a: 4.45, b: 5.35, p: (t) => lintasanItem(t, W.payung).add(V(0, -0.12, 0)), r: 0.016, lekuk: 1.3 },
          { a: 5.15, b: 6.0, p: (t) => lintasanItem(t, W.tali), r: 0.07, lekuk: 1.1 },
          { a: 5.8, b: 6.55, p: (t) => lintasanItem(t, W.sendok).add(V(0, -0.06, 0)), r: 0.016, lekuk: 1.25 },
          { a: 6.35, b: 7.25, p: (t) => lintasanItem(t, W.kaus).add(V(0, 0.05, 0)), r: 0.045, lekuk: 1.1 },
          { a: 12.8, b: 14.9, p: () => V(-0.28, 0.52, 0.06), r: 0.05, lekuk: 0.5, dari: [0, -1, 0.25], arah: [0, 0.1, 1] },
          { a: 15.25, b: 17.35, p: (t) => posPensil(t).add(V(0, 0.07, -0.01)), r: 0.014, lekuk: 1.35, dari: [-0.6, 0.3, 0.4], arah: [0.2, -0.5, 0.8] },
          { a: 18.05, b: 19.05, p: (t) => titikPintu(t, 0.55, 0.85, 0.09).add(V(0, 0, Math.max(0, Math.sin((t - 18.05) * 10.5)) * 0.07 * (t < 18.95 ? 1 : 0))), r: 0.04, lekuk: 1.45, buka: 0.05, arah: [0, 0.4, -1], dari: [0.3, 0.8, 0.2] },
          { a: 19.25, b: 20.15, p: () => V(-0.38, 1.02, -0.72), r: 0.04, lekuk: 0.7, dari: [0, -0.6, 0.6] },
          { a: 20.45, b: 21.5, p: (t) => posKunci(t).add(V(0, 0.02, 0.01)), r: 0.035, lekuk: 1.1 },
          { a: 21.55, b: 22.25, p: () => V(-0.2, 1.28, -0.72), r: 0.05, lekuk: 0.55, dari: [0, -0.4, 0.8] },
          { a: 25.8, b: 26.85, p: (t) => posPapan(t).add(V(-0.36, 0.94, 0.06)), r: 0.04, lekuk: 0.85, dari: [0.5, -0.7, 0.4] },
          { a: 26.9, b: 27.45, p: (t) => posPapan(t).add(V(-0.38, 0.9, 0.09)).add(V(0, Math.abs(Math.sin((t - 26.9) * 9)) * 0.035, 0)), r: 0.05, lekuk: 0.25, buka: 0.5, dari: [0, -0.2, 1] },
          { a: 27.8, b: 31.15, p: () => V(0.52, 0.82, 2.24), r: 0.06, lekuk: 0.65, dari: [1, -0.3, 0.2], arah: [0, -0.4, 0.6] },
          { a: 31.2, b: LAMA, p: (t) => posPapan(t).add(V(-0.33, 0.82, 0.07)), r: 0.045, lekuk: 1.15, masuk: 0.16, keluar: 0.01 },
        ]);
        const kananBebas = bebasJadwal(A, 1, [
          { a: 7.15, b: 7.95, lengan: () => [0.9, 0.7, 0.7], tangan: 'terbuka' },
          { a: 23.55, b: 25.35, lengan: (t) => [2.55, 0.35 + Math.sin(t * 9) * 0.38, 0.55], tangan: 'terbuka' },
        ]);
        A.tangan[1] = (t) => {
          const bebasU = Math.max(denyut1(t, 7.15, 7.95), denyut1(t, 23.55, 25.35));
          return bebasU > 0.02 ? S.campurTangan(kananPegang(t), kananBebas(t), bebasU) : kananPegang(t);
        };
        A.tangan[0] = jadwal(A, -1, [
          { a: 4.4, b: 7.9, p: (t) => mulutTas(t).add(V(-0.16, -0.04, 0.08)), r: 0.035, lekuk: 0.9 },
          { a: 8.45, b: 10.85, p: () => V(-0.38, 1.52, -1.42), r: 0.03, lekuk: 0.08, buka: 0.95, dari: [0, 0.25, 1], arah: [0, 1, 0.15] },
          { a: 12.8, b: 14.9, p: () => V(-0.62, 0.52, 0.06), r: 0.05, lekuk: 0.5, dari: [0, -1, 0.25], arah: [0, 0.1, 1] },
          { a: 15.2, b: 17.35, p: (t) => posCatatan(t).add(V(-0.19, -0.05, 0.01)), r: 0.02, lekuk: 0.9, dari: [-0.7, 0, 0.5] },
          { a: 19.25, b: 20.15, p: () => V(-0.3, 0.98, -0.74), r: 0.04, lekuk: 0.7, dari: [0, -0.6, 0.6] },
          { a: 22.95, b: 26.1, p: (t) => peganganTas(t), r: 0.02, lekuk: 1.25 },
          { a: 25.8, b: 26.8, p: (t) => posPapan(t).add(V(-0.44, 0.78, 0.06)), r: 0.04, lekuk: 0.85, dari: [-0.5, -0.7, 0.4] },
          { a: 27.8, b: 31.15, p: () => V(0.08, 0.82, 2.24), r: 0.06, lekuk: 0.65, dari: [-1, -0.3, 0.2], arah: [0, -0.4, 0.6] },
        ]);
        function posSisir(t) {
          if (t < 21.25) { // menempel pangkal kuncir: gantung hanya ikut hadap, jadi bungkuk/jongkok (s180 duduk) dikompensasi manual agar kepala tidak tertinggal
            const k = A.P(t), condong = Math.max(0, k.condong ?? 0), jong = Math.max(0, (k.jongkok ?? 0) - 0.05);
            return A.gantung(t, [0.19, 0.58 - 0.35 * condong - 0.2 * jong, -0.06 + 0.35 * condong]);
          }
          return kf(t, [[21.25, V(-0.35, 1.53, -0.78)], [W.lepasSisir, V(-0.42, 1.74, -0.86)],
            [22.3, V(-0.55, 1.35, -0.92)], [22.75, V(-0.84, 1.18, -0.98)], [LAMA, V(-0.84, 1.18, -0.98)]]);
        }
        const ibuKananPegang = jadwal(I, 1, [
          { a: 19.9, b: 21.25, p: (t) => posKunci(t).add(V(-0.01, 0.1, -0.01)), r: 0.03, lekuk: 1.05, dari: [0.4, 0.5, 0.6] },
          { a: 21.25, b: 22.6, p: (t) => posSisir(t), r: 0.025, lekuk: 1.0, dari: [0.4, 0.4, 0.6] },
        ]);
        const ibuKananBebas = bebasJadwal(I, 1, [
          { a: 22.7, b: LAMA, lengan: (t) => [2.7, 0.3 + Math.sin(t * 7.5) * 0.42, 0.5], tangan: 'terbuka' },
        ]);
        I.tangan[1] = (t) => t < 22.55 ? ibuKananPegang(t) : ibuKananBebas(t);
        I.tangan[0] = jadwal(I, -1, [
          { a: 22.35, b: LAMA, p: (t) => posSisir(t), r: 0.025, lekuk: 1.0, dari: [-0.4, 0.4, 0.6], keluar: 0.01 },
        ]);

        return (t) => {
          S.info.angin = V(0.22, 0, 0.1);
          S.info.hentak = [[W.klik, 0.55], [W.tancap, 0.4], [W.sandung + 0.12, 0.45]];
          S.T.sorot(akarArsy(t).add(V(0, 0.7, 0)));
          burungPagi.set(t, V(-3.4 + Math.max(0, t - 22) * 0.55, 3.6, -3.2), 1);
          const ibuTampak = t > 19.4; I.O.akar.visible = ibuTampak; I.O.dunia.visible = ibuTampak; // ibu di dalam rumah sebelum s210: jangan digambar

          pintu.position.copy(engsel); pintu.rotation.set(0, sudutPintu(t), 0);
          tas.position.copy(posTas(t));
          tas.rotation.set(0, kf(t, [[0, 0.2], [12.7, -0.15], [23.4, 0.4], [26.2, -0.3], [LAMA, -0.3]]), 0);
          const goyangTas = 1 + 0.05 * Math.sin(t * 7) * denyut1(t, W.kucingPop - 0.2, W.kucingPop + 0.8);
          tas.scale.set(goyangTas, 2 - goyangTas, goyangTas);

          const item = (obj, t0, putar) => {
            obj.position.copy(lintasanItem(t, t0));
            obj.rotation.set(putar[0] * denyut1(t, t0 - 0.28, t0 + 0.62), putar[1], putar[2]);
            obj.visible = t > t0 - 0.42 && t < t0 + 0.78;
          };
          item(payung, W.payung, [0.15, 0.4, -0.35]);
          item(tali, W.tali, [0.7, 0.2, 0.3]);
          item(sendok, W.sendok, [-0.2, 0.3, 0.5]);
          item(kaus, W.kaus, [0.1, -0.3, 0.45]);

          kunci.position.copy(posKunci(t));
          const ayunKunci = t < 19.9 ? Math.exp(-Math.max(0, t - W.klik) * 0.55) * Math.sin((t - W.klik) * 5.2) * 0.4 : 0;
          kunci.rotation.set(0, kf(t, [[0, 0.15], [20.5, 0.5], [21.5, 0.1], [LAMA, 0.1]]),
            ayunKunci + (t > 22.4 ? Math.sin(t * 6.5) * 0.14 * clamp(25.6 - t) : 0));
          const kalungU = seg(t, 21.15, 21.6);
          kalung.visible = kalungU > 0.02;
          kalung.position.copy(akarArsy(t).add(V(0.02, 1.06, 0.1)));
          kalung.scale.setScalar(Math.max(0.01, kalungU));

          sisir.position.copy(posSisir(t));
          sisir.scale.setScalar(0.8); // bukan sisir raksasa: selebar ~0,14, seukuran jepit kuncir / genggaman Ibu
          const sedihU = seg(t, 11.8, 13) * (1 - seg(t, 16.8, 17.6));
          sisir.rotation.set(0.25, A.P(Math.min(t, 21.25)).hadap + 0.5, -0.55 - sedihU * 0.4 + (t > 21.25 ? seg(t, 21.25, 22.3) * 0.9 : 0));

          catatan.position.copy(posCatatan(t));
          const catatanTegak = seg(t, 14.9, 15.5) * (1 - seg(t, 17.15, 17.7));
          catatan.rotation.set(lerp(-0.12, -0.42, catatanTegak), lerp(-0.1, 0.06, catatanTegak), lerp(0.06, -0.04, catatanTegak));
          const coretU = seg(t, W.coret, W.coret + 0.4);
          coretan.visible = coretU > 0.02;
          coretan.position.copy(posCatatan(t)).add(V(lerp(-0.15, 0, coretU), -0.005, 0.028));
          coretan.rotation.copy(catatan.rotation); coretan.scale.set(Math.max(0.02, coretU), 1, 1);
          const askU = seg(t, W.tulisAsk, W.tulisAsk + 0.55);
          kataAsk.visible = askU > 0.02;
          kataAsk.position.copy(posCatatan(t)).add(V(0.02, 0.055, 0.03));
          kataAsk.rotation.copy(catatan.rotation);
          kataAsk.scale.setScalar(0.35 + 0.65 * askU);
          pensil.position.copy(posPensil(t));
          pensil.rotation.set(0.9, 0.2, 0.55);
          pensil.visible = t > 14.85 && t < 17.65;

          papanNama.position.copy(posPapan(t));
          papanNama.rotation.set(kf(t, [[0, -0.2], [25.7, -0.2], [26.15, -0.05], [W.tancap, 0], [LAMA, 0]]),
            kf(t, [[0, -0.5], [25.7, -0.5], [26.2, -0.06], [LAMA, -0.06]]), miringPapan(t));

          const kaki = A.Jl.kaki(t);
          boot.position.copy(kaki[0].p).add(V(0, 0.005, 0)); boot.rotation.set(0, kaki[0].arah, 0);
          sneaker.position.copy(kaki[1].p).add(V(0, 0.005, 0)); sneaker.rotation.set(0, kaki[1].arah, 0);
          const lepasU = seg(t, W.taliLepas, W.taliLepas + 1.1);
          taliSepatu.visible = lepasU > 0.02;
          taliSepatu.position.copy(kaki[1].p).add(V(Math.sin(kaki[1].arah) * 0.05, 0.16, Math.cos(kaki[1].arah) * 0.05));
          taliSepatu.rotation.set(0, kaki[1].arah + 0.3, lepasU * 0.5);
          taliSepatu.scale.setScalar(0.3 + 0.7 * lepasU);

          const pk = posKucing(t);
          const dudukK = t < 21.25 ? 0.85 : kf(t, [[21.25, 0.4], [21.7, 0], [22.05, 1], [27.8, 1], [28.3, 0.15], [30.9, 0.15], [31.5, 0.9], [LAMA, 0.9]]);
          kucingO.set({ p: pk, hadap: kf(t, [[0, 0.25], [21.7, 0.5], [22.1, 0.15], [28.3, 0.35], [30.9, -0.7], [LAMA, -0.85]]),
            duduk: dudukK, loncat: denyut1(t, 21.25, 22.05) * 0.8, kepala: [Math.sin(t * 1.7) * 0.16, t < 21.25 ? -0.25 : 0.08], t });
          const cakarU = seg(t, W.cakar, W.cakar + 0.35);
          cakar.visible = cakarU > 0.02;
          cakar.position.copy(V(0.97, 0.1, 2.6)).lerp(V(0.91, 0.06, 2.57), cakarU);
          cakar.rotation.set(0, 3.0, -0.15);
        };
      },
      kamera: {
        s150: { ukuran: 'sedang', dalam: [SHOT.s150, SHOT.s160], aset: ['arsy', 'pintu', 'kunci', 'tas', 'sisir'],
          di: () => ({ pos: V(1.3, 1.62, 1.5), lihat: V(-0.52, 1.28, -1.35), fov: 37 }) },
        s160: { ukuran: 'sedang', dalam: [SHOT.s160, SHOT.s170], aset: ['arsy', 'tas', 'payung', 'tali', 'sendok', 'kaus-kaki', 'kucing', 'sisir'],
          di: () => ({ pos: V(0.95, 1.55, 0.62), lihat: V(-0.36, 1.18, -1.02), fov: 36 }) },
        s170: { ukuran: 'dekat', dalam: [SHOT.s170, SHOT.s180], aset: ['arsy', 'pintu', 'kunci'],
          di: () => ({ pos: V(0.62, 1.78, -0.05), lihat: V(-0.46, 1.52, -1.5), fov: 34 }) },
        s180: { ukuran: 'sedang', dalam: [SHOT.s180, SHOT.s190], aset: ['arsy', 'tas', 'sisir', 'kucing'],
          di: () => ({ pos: V(1.05, 1.3, 1.3), lihat: V(-0.42, 0.82, -0.4), fov: 36 }) },
        s190: { ukuran: 'dekat', dalam: [SHOT.s190, SHOT.s200], aset: ['arsy', 'catatan', 'pensil'],
          di: () => ({ pos: V(0.22, 1.02, 1.02), lihat: V(-0.43, 0.62, 0.0), fov: 33 }) },
        s200: { ukuran: 'sedang', dalam: [SHOT.s200, SHOT.s210], aset: ['arsy', 'pintu', 'kunci'],
          di: () => ({ pos: V(1.15, 1.66, 0.5), lihat: V(-0.52, 1.3, -1.35), fov: 36 }) },
        s210: { ukuran: 'sedang', dalam: [SHOT.s210, SHOT.s220], aset: ['arsy', 'ibu', 'pintu', 'kunci', 'sisir', 'kucing', 'tas'],
          di: () => ({ pos: V(1.35, 1.72, 0.85), lihat: V(-0.48, 1.28, -1.12), fov: 37 }) },
        s220: { ukuran: 'luas', dalam: [SHOT.s220, SHOT.s230], aset: ['arsy', 'ibu', 'tas', 'kunci', 'kucing'],
          di: (t) => { const a = akarArsy(t); return { pos: a.clone().add(V(2.05, 1.35, 1.75)), lihat: a.clone().add(V(-0.35, 0.72, -0.45)), fov: 38 }; } },
        // s230–s250: kamera kiri (x≈0,3) menoleh kanan lewat bukaan gerbang — paralaks membuang tiang 1,18 ke luar frame kanan,
        // fov 47 + jarak ~3,5 m supaya Arsy + papan THIS IS ARSY (x 0,59–1,51, digeser kanan agar "IS" tidak tertutup kepala) utuh tanpa foreground gerbang.
        s230: { ukuran: 'sedang', dalam: [SHOT.s230, SHOT.s240], aset: ['arsy', 'papan-nama', 'tas', 'kunci'],
          di: () => ({ pos: V(0.32, 1.74, 5.8), lihat: V(0.78, 0.82, 2.25), fov: 47 }) },
        s240: { ukuran: 'sedang', dalam: [SHOT.s240, SHOT.s250], aset: ['arsy', 'papan-nama', 'tali-sepatu', 'kunci', 'ibu', 'kucing'],
          di: () => ({ pos: V(0.3, 1.7, 5.7), lihat: V(0.77, 0.8, 2.22), fov: 47 }) },
        s250: { ukuran: 'sedang', dalam: [SHOT.s250, LAMA], aset: ['arsy', 'papan-nama', 'tali-sepatu', 'kucing'],
          di: () => ({ pos: V(0.3, 1.66, 5.6), lihat: V(0.77, 0.78, 2.3), fov: 47 }) },
      },
    },
  },
});
