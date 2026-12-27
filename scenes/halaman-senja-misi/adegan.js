// halaman-senja-misi: ARSY AND THE LAST LIGHT. Satu set halaman-senja (luar ruang),
// perjalanan kedalaman depan->belakang. Depan-kiri tiang jemuran + seprai, tengah pagar
// diagonal + bangku, belakang teras bertangga + kardus pindahan + dinding berjendela
// gelap + tali lentera padam melintang, kanan pohon + semak + pot.
// Angin selalu dari kiri (+x): terbaca dari seprai jemuran, api lentera, syal kucing.
// Api lentera = meter taruhan, fungsi murni t per lakon (rebah saat lari, percik,
// tegak di belakang tembok Bimo, menyambar). Kucing selalu berpijak rel pagar
// (telapak y=0,90) atau dudukan bangku (y=0,42); satu lompatan pagar->bangku di tampar.
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, clamp, lerp, rng } from '../../engine/core/util.js';
import { lantai, dinding, papan, bangku, pagar, tiang, tangga, pohon, semak, atapMiring } from '../../engine/world/perangkat.js';
import { jemuran, potDi } from '../../engine/world/kota.js';
import { kucing } from '../../engine/world/kehidupan.js';
import { berdiri, susunLangkah, jejakan } from '../../engine/motion/jalan.js';
import { halus } from '../../engine/motion/membal.js';

// Titik tetap geografi (meter). Rel atas pagar: tinggi 0,875 + tebal rel 0,05/2 = 0,90.
const REL = 0.90, DUDUK = 0.42;
const PAGAR_A = [-2.6, 0.9], PAGAR_B = [1.3, -1.7];
const diPagar = (x) => { const u = (x - PAGAR_A[0]) / (PAGAR_B[0] - PAGAR_A[0]); return [x, REL, lerp(PAGAR_A[1], PAGAR_B[1], u)]; };
const BANGKU_KUCING = [0.35, DUDUK, -0.48];        // di atas dudukan bangku, garis tengahnya
const BANGKU_UJUNG = [-0.2, 0.445, 0.02];         // ujung kiri bangku (sobekan/ikat mendarat)
const SOBEKAN_PAGAR = [-0.869, 1.05, -0.12];       // sobekan ditepuk ke rel pagar
const TALI_A = [-2.9, 2.6, -2.0], TALI_B = [2.9, 2.75, -1.75];
const diTali = (u) => [lerp(TALI_A[0], TALI_B[0], u), lerp(TALI_A[1], TALI_B[1], u) - 0.38 * Math.sin(Math.PI * u), lerp(TALI_A[2], TALI_B[2], u)];

// ---------- benda cerita ----------
// Lentera jinjing: titik nol = genggaman gagang di atas, badan menggantung ke bawah.
// Api dan rumbai Arsy benda terpisah (terbang, tidak penting) supaya skala/kemiringan/
// putarannya fungsi murni t; dipasang sesudah kepemilikan lewat S.info.sesudah.
function lenteraApi(S, { warna, nama, kaca, rumbaiLepas = false }) {
  const { pal } = S;
  const g = S.benda((k) => {
    k.tambah(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 10), pal.jendela, { p: [0, 0, 0], r: [0, 0, Math.PI / 2], tebal: 3, jenis: 'logam' });
    for (const s of [-1, 1]) k.tambah(new THREE.CylinderGeometry(0.007, 0.007, 0.17, 8), pal.jendela, { p: [s * 0.095, -0.09, 0], tebal: 2.4, jenis: 'logam' });
    k.tambah(new THREE.ConeGeometry(0.095, 0.075, 18), warna, { p: [0, -0.195, 0], tebal: 3.4, jenis: 'logam' });
    k.tambah(new THREE.TorusGeometry(0.064, 0.007, 8, 22), kaca, { p: [0, -0.235, 0], r: [Math.PI / 2, 0, 0], tebal: 1.4, jenis: 'nyala' });
    k.tambah(new THREE.TorusGeometry(0.06, 0.007, 8, 22), kaca, { p: [0, -0.36, 0], r: [Math.PI / 2, 0, 0], tebal: 1.4, jenis: 'nyala' });
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.4;
      k.tambah(new THREE.CylinderGeometry(0.006, 0.006, 0.15, 6), warna, { p: [0.066 * Math.cos(a), -0.295, 0.066 * Math.sin(a)], tebal: 2.2, jenis: 'logam' }); }
    k.tambah(new THREE.CylinderGeometry(0.072, 0.06, 0.035, 18), warna, { p: [0, -0.38, 0], tebal: 3.4, jenis: 'logam' });
    if (!rumbaiLepas) rumbai(k, pal, warna);
  }, { jari: 0.2, nama });
  const api = S.benda((k) => {
    k.tambah(new THREE.ConeGeometry(0.034, 0.115, 14), { a: '#ff9a3c', b: '#ff9a3c' }, { p: [0, 0.057, 0], tebal: 0.8, jenis: 'api' });
    k.tambah(new THREE.SphereGeometry(0.021, 12, 10), { a: '#ffe9a8', b: '#ffe9a8' }, { p: [0, 0.032, 0], tebal: 0.5, jenis: 'api' });
  }, { jari: 0.07, nama: `api-${nama}`, terbang: true, penting: false });
  let rmb = null;
  if (rumbaiLepas) rmb = S.benda((k) => rumbai(k, pal, warna, true),
    { jari: 0.09, nama: 'rumbaiLentera', terbang: true, penting: false });
  return { g, api, rmb };
}
function rumbai(k, pal, warna, dariNol = false) {
  const y = dariNol ? 0 : -0.4;
  k.tambah(new THREE.CylinderGeometry(0.005, 0.005, 0.07, 6), pal.jendela, { p: [0, y - 0.035, 0], tebal: 1.8 });
  k.tambah(new THREE.SphereGeometry(0.029, 12, 10), pal.mustar, { p: [0, y - 0.085, 0], tebal: 2.6, jenis: 'kain' });
  k.tambah(new THREE.ConeGeometry(0.037, 0.095, 12), warna, { p: [0, y - 0.155, 0], r: [Math.PI, 0, 0], tebal: 2.6, jenis: 'kain' });
}

// Meter api: fn(t) -> { s: skala 0..1, miring: radian condong ke +x, miringZ }
const apiTetap = (s, miring) => (t) => ({ s: s * (1 + 0.06 * Math.sin(t * 11) + 0.04 * Math.sin(t * 17 + 1)),
  miring: miring + 0.07 * Math.sin(t * 2.7) + 0.04 * Math.sin(t * 6.1), miringZ: 0.05 * Math.sin(t * 3.3) });
const apiUbah = (s0, s1, m0, m1, a, b) => (t) => { const u = halus(t, a, b), f = apiTetap(lerp(s0, s1, u), lerp(m0, m1, u))(t); return f; };

// Dua lentera, satu pemilik tiap lentera sepanjang lakon. Default jinjing sejak frame
// pertama (ambil t=0 mulai=-1); gantung menaruhnya di tali sejak awal lakon.
function lenteraDua(S, A, B, { apiA, apiB, badanA = [0.24, 0.08, 0.38], badanB = [-0.24, 0.08, 0.38],
  keA = [], keB = [], sisiA = 1, sisiB = -1, gantung = false, putarRumbai = (t) => 0.18 * Math.sin(t * 2.1) } = {}) {
  const LA = lenteraApi(S, { warna: S.pal.koral, nama: 'lenteraApi', kaca: { a: '#ffe2a8', b: '#ffc98a' }, rumbaiLepas: true });
  const LB = lenteraApi(S, { warna: S.pal.toska, nama: 'lenteraApiBimo', kaca: { a: '#8d94b8', b: '#5d6494' } });
  if (gantung) {
    S.gestur.bawa(LA.g, { letak: diTali(0.36), langkah: [] });
    S.gestur.bawa(LB.g, { letak: diTali(0.64), langkah: [] });
  } else {
    S.gestur.bawa(LA.g, { letak: { badan: badanA }, langkah: [{ t: 0, mulai: -1, ambil: [A, sisiA], cara: 'jinjing', titik: [0, 0.04, 0], r: 0.045 }, ...keA] });
    S.gestur.bawa(LB.g, { letak: { badan: badanB }, langkah: [{ t: 0, mulai: -1, ambil: [B, sisiB], cara: 'jinjing', titik: [0, 0.04, 0], r: 0.045 }, ...keB] });
  }
  const pasang = (L, meter, t) => { const m = meter(t), p = V(0, -0.355, 0).applyMatrix4(L.g.matrixWorld);
    L.api.position.copy(p); L.api.rotation.set(m.miringZ ?? 0, 0, -(m.miring ?? 0));
    const s = Math.max(0.001, m.s); L.api.scale.set(s, s * (1.15 - 0.35 * Math.abs(m.miring ?? 0)), s); };
  S.info.sesudah = (t) => { LA.g.updateWorldMatrix(true, false); LB.g.updateWorldMatrix(true, false);
    pasang(LA, apiA, t); pasang(LB, apiB, t);
    if (LA.rmb) { LA.rmb.position.copy(V(0, -0.4, 0).applyMatrix4(LA.g.matrixWorld));
      LA.rmb.rotation.set(0.12 * Math.sin(t * 2.4), putarRumbai(t), 0.1 * Math.sin(t * 1.9 + 1)); } };
  return { LA, LB };
}

function sobekan(S) {
  return S.benda((k) => {
    papan(k, { p: [0, 0, 0], u: [0.24, 0.31, 0.012], w: S.pal.krem, jenis: 'kain' });
    for (let i = 0; i < 3; i++) papan(k, { p: [-0.02 + i * 0.015, 0.1 - i * 0.085, 0.009], u: [0.2 - i * 0.035, 0.018, 0.004], w: S.pal.jendela, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(0.032, 10, 8), { a: '#ff9a3c', b: '#ff9a3c' }, { p: [0.085, -0.12, 0.01], s: [1, 1.35, 0.4], tebal: 1, jenis: 'nyala' });
  }, { jari: 0.2, nama: 'sobekan' });
}
function jubahSeprai(S) {
  return S.benda((k) => {
    papan(k, { p: [0, -0.24, 0], u: [0.5, 0.7, 0.03], w: S.pal.krem, jenis: 'kain' });
    papan(k, { p: [0, -0.52, -0.02], u: [0.5, 0.09, 0.012], w: S.pal.toska, jenis: 'kain' });
    papan(k, { p: [0, -0.02, -0.02], u: [0.5, 0.07, 0.012], w: S.pal.koral, jenis: 'kain' });
  }, { jari: 0.34, nama: 'jubahSeprai' });
}
function ikatKuncir(S) {
  return S.benda((k) => {
    k.tambah(new THREE.TorusGeometry(0.052, 0.02, 10, 22), S.pal.koral, { tebal: 3, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(0.026, 10, 8), S.pal.mustar, { p: [0.055, 0.02, 0], tebal: 2.4, jenis: 'kain' });
  }, { jari: 0.08, nama: 'ikatKuncir' });
}
// sobekan: 'pagar' | 'bangku' | null (diurus lakon sendiri); ikat: 'kepala'|'bangku'|'jatuh'
function bendaKecil(S, A, { sob = 'pagar', jubah = false, ikat = 'kepala' } = {}) {
  if (sob === 'pagar') S.gestur.bawa(sobekan(S), { letak: SOBEKAN_PAGAR, putar: [-0.12, 0.588, 0.05], langkah: [] });
  else if (sob === 'bangku') S.gestur.bawa(sobekan(S), { letak: [-0.34, 0.435, -0.06], putar: [-Math.PI / 2 + 0.12, 0, 0.59], langkah: [] });
  let jub = null; if (jubah) { jub = jubahSeprai(S); S.pakai(jub, A, 'badan', { p: [0, 0.3, -0.22], r: [0.14, 0, 0] }); }
  const ik = ikatKuncir(S);
  if (ikat === 'bangku') S.gestur.bawa(ik, { letak: BANGKU_UJUNG, putar: [Math.PI / 2, 0, 0.4], langkah: [] });
  else S.pakai(ik, A, 'kepala', { p: [0.15, 0.19, -0.07], r: [0.5, 0, 0.6],
    langkah: ikat === 'jatuh' ? [{ t: 1.7, jatuh: BANGKU_UJUNG, sampai: 2.25, putar: [Math.PI / 2, 0, 0.4], jungkir: 0.5 }] : [] });
  return { jubah: jub };
}

// ---------- set halaman-senja ----------
function setHalaman(S, { seprai = true, kartu = false, tali = () => 0, anginKuat = 1 } = {}) {
  const { pal } = S;
  S.set((k) => {
    lantai(k, { x0: -3.8, x1: 3.8, z0: -2.6, z1: 3.4, w: pal.ubin[1], w2: pal.ubin[0], garis: 0.95 });
    for (let i = 0; i < 5; i++) k.tambah(new THREE.CylinderGeometry(0.3, 0.34, 0.025, 18), pal.krem,
      { p: [1.05 - i * 0.12, 0.013, 1.5 - i * 0.62], s: [1.25, 1, 0.8], tebal: 2.2, jenis: 'batu' });
    // rumah belakang: dinding, jendela gelap, pintu, atap
    dinding(k, { dari: [-3.8, -2.6], ke: [3.8, -2.6], tinggi: 3.8, w: { a: '#f2d9b8', b: '#7d7fc0' }, bingkai: pal.toska,
      bukaan: [{ dari: 4.7, sampai: 6.0, bawah: 1.1, atas: 2.4 }, { dari: 0.9, sampai: 1.8, bawah: 0, atas: 2.25 }] });
    dinding(k, { dari: [3.8, -2.6], ke: [3.8, 1.6], tinggi: 3.8, w: pal.tembok, bingkai: pal.toska });
    papan(k, { p: [1.55, 1.75, -2.72], u: [1.3, 1.3, 0.05], w: { a: '#454a78', b: '#2b2f5c' }, jenis: 'nyala' });
    papan(k, { p: [1.55, 1.75, -2.64], u: [0.05, 1.3, 0.04], w: pal.toska });
    papan(k, { p: [1.55, 1.75, -2.64], u: [1.3, 0.05, 0.04], w: pal.toska });
    papan(k, { p: [-2.45, 1.12, -2.58], u: [0.9, 2.25, 0.07], w: pal.toska });
    k.tambah(new THREE.SphereGeometry(0.04, 10, 8), pal.mustar, { p: [-2.12, 1.05, -2.5], tebal: 2.4, jenis: 'logam' });
    atapMiring(k, { x0: -3.95, x1: 3.95, z0: -3.7, z1: -2.05, y0: 4.65, y1: 3.82, w: pal.koral, alur: 0.42, w2: pal.mustar });
    // teras bertangga + kardus pindahan
    papan(k, { p: [1.7, 0.2, -2.32], u: [1.7, 0.4, 0.55], w: pal.mustar });
    tangga(k, { p: [1.7, 0, -1.45], arah: Math.PI, anak: 3, naik: 0.14, maju: 0.27, lebar: 1.15, w: pal.krem });
    const kardus = (x, y, z, a, h, c, r) => { papan(k, { p: [x, y, z], u: [a, h, c], r: [0, r, 0], w: { a: '#d9a86c', b: '#a8849a' } });
      papan(k, { p: [x, y + h / 2 + 0.004, z], u: [a * 0.96, 0.012, 0.09], r: [0, r, 0], w: pal.krem, jenis: 'kain' });
      papan(k, { p: [x + Math.sin(r) * (c / 2 + 0.006), y + 0.05, z + Math.cos(r) * (c / 2 + 0.006)], u: [0.18, 0.13, 0.012], r: [0, r, 0.06], w: pal.koral, jenis: 'kain' }); };
    kardus(0.5, 0.3, -2.18, 0.62, 0.6, 0.55, 0.1); kardus(0.46, 0.82, -2.2, 0.5, 0.44, 0.48, -0.14);
    kardus(2.82, 0.26, -2.12, 0.55, 0.52, 0.5, -0.08); kardus(-1.55, 0.24, -2.22, 0.58, 0.48, 0.5, 0.18);
    // pagar diagonal + bangku (permukaan kucing: rel y0,90, dudukan y0,42)
    pagar(k, { dari: PAGAR_A, ke: PAGAR_B, tinggi: 0.875, jarak: 0.24, w: pal.mustar, w2: pal.krem });
    bangku(k, { p: [0.15, 0, -0.35], panjang: 1.3, tinggi: DUDUK, lebar: 0.34, w: pal.toska, r: 0.59 });
    papan(k, { p: [-0.86, 0.86, -0.08], u: [0.18, 0.04, 0.06], r: [0, 0.588, 0], w: pal.koral }); // jepit sobekan di rel
    // tiang jemuran depan-kiri
    tiang(k, { p: [-2.35, 0, 0.95], tinggi: 2.0, r: 0.04, w: pal.jendela });
    tiang(k, { p: [-1.05, 0, 0.95], tinggi: 2.0, r: 0.04, w: pal.jendela });
    k.tambah(new THREE.CylinderGeometry(0.008, 0.008, 1.3, 6), pal.jendela, { p: [-1.7, 1.96, 0.95], r: [0, 0, Math.PI / 2], tebal: 1.6 });
    // tali lentera padam melintang di atas belakang
    for (let i = 0; i < 16; i++) { const a = diTali(i / 16), b = diTali((i + 1) / 16);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      k.tambah(new THREE.CylinderGeometry(0.008, 0.008, len, 6), pal.jendela,
        { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2], tebal: 1.6 }); }
    for (let i = 0; i < 7; i++) { const p = diTali(0.05 + i * 0.125);
      k.tambah(new THREE.CylinderGeometry(0.006, 0.006, 0.1, 6), pal.jendela, { p: [p[0], p[1] - 0.05, p[2]], tebal: 1.6 });
      k.tambah(new THREE.ConeGeometry(0.075, 0.06, 14), i % 2 ? pal.toska : pal.koral, { p: [p[0], p[1] - 0.12, p[2]], tebal: 2.8, jenis: 'logam' });
    }
    if (kartu) [[0.38, pal.krem, pal.toska, -0.07], [0.5, pal.mustar, pal.mustar, 0.05], [0.62, pal.koral, pal.koral, -0.04]]
      .forEach(([u, w, jepit, mir]) => { const p = diTali(u);
        papan(k, { p: [p[0], p[1] - 0.34, p[2] + 0.03], u: [0.37, 0.47, 0.015], r: [0.04, 0, mir], w, jenis: 'kain' });
        papan(k, { p: [p[0], p[1] - 0.09, p[2] + 0.03], u: [0.09, 0.07, 0.04], r: [0, 0, mir], w: jepit }); });
    // pohon, semak, pot kanan; semak kiri-belakang
    pohon(k, { p: [2.92, 0, -1.35], tinggi: 3.1, w: { a: '#7a4a3a', b: '#4a3a68' }, daun: pal.daun, benih: 5, condong: -0.05 });
    semak(k, { p: [2.35, 0, -0.55], s: 0.45, daun: pal.daun, benih: 3 });
    semak(k, { p: [-3.05, 0, -1.7], s: 0.5, daun: pal.daun, benih: 7 });
    semak(k, { p: [3.18, 0, 0.6], s: 0.38, daun: pal.daun, benih: 11 });
    potDi(k, rng(4), pal, 2.55, 0, 0.78, 1.5, pal.koral, 8);
    potDi(k, rng(9), pal, -2.95, 0, 1.6, 1.7, pal.toska, 9);
    for (const [x, z, s] of [[-2.2, -0.9, 0.16], [1.9, 0.9, 0.14], [-0.9, 1.7, 0.15], [2.9, -2.2, 0.18], [-3.2, 0.2, 0.15]])
      semak(k, { p: [x, 0, z], s, daun: pal.daun, benih: Math.round(x * 10 + z) });
  });
  S.langit();
  // jemuran berkibar mengikuti angin (fungsi murni t)
  const kain = [];
  if (seprai) kain.push({ p: V(-1.7, 1.94, 0.95), w: 1.2, h: 1.05, c: pal.krem });
  kain.push({ p: V(-2.18, 1.92, 1.0), w: 0.4, h: 0.55, c: pal.toska });
  if (!seprai) kain.push({ p: V(-1.38, 1.92, 0.97), w: 0.42, h: 0.5, c: pal.mustar });
  const jem = jemuran(S.T, kain); S.tambah(jem);
  // bola nyala tali: skala menyala satu-satu menurut tali(t) 0..1
  const nyala = [];
  for (let i = 0; i < 7; i++) { const p = diTali(0.05 + i * 0.125);
    const gelap = S.benda((k) => k.tambah(new THREE.SphereGeometry(0.055, 14, 10), { a: '#4a4468', b: '#37315c' }, { tebal: 1.6 }),
      { jari: 0.07, nama: `taliGelap${i}`, terbang: true, penting: false });
    gelap.position.set(p[0], p[1] - 0.21, p[2]);
    const g = S.benda((k) => k.tambah(new THREE.SphereGeometry(0.062, 14, 10), pal.lampu, { tebal: 0.6, jenis: 'nyala' }),
      { jari: 0.08, nama: `taliNyala${i}`, terbang: true, penting: false });
    g.position.set(p[0], p[1] - 0.21, p[2]); g.visible = false; nyala.push([gelap, g]); }
  S.tiap((t) => { const kuat = anginKuat * (0.8 + 0.3 * Math.sin(t * 1.9) + 0.15 * Math.sin(t * 4.7));
    jem.set(t, V(0.85 * kuat, 0, 0.28 * kuat));
    const u = tali(t) * 7; nyala.forEach(([gelap, g], i) => { const q = clamp(u - i); g.visible = q > 0.02; gelap.visible = q <= 0.02; g.scale.setScalar(1 + 0.18 * q); }); });
  return jem;
}

// Kucing bersyal mustar; pos(t) -> { p: titik telapak di permukaan, hadap, duduk, kepala, loncat }
const SKALA_KUCING = 1.4;
function kucingDi(S, pos) {
  const cat = kucing(S.T, { a: '#fbeed2', b: '#d8dcf5' }, { a: '#e8694a', b: '#c45a7a' },
    { syal: { warna: S.pal.mustar, cara: 'leher', panjang: 0.24 } });
  cat.g.scale.setScalar(SKALA_KUCING);
  S.tambah(cat);
  S.tiap((t) => { const q = pos(t);
    cat.set({ p: V(q.p[0], q.p[1] - 0.012 * SKALA_KUCING, q.p[2]), hadap: q.hadap ?? 0.4,
      duduk: q.duduk ?? 1, kepala: q.kepala ?? [0, 0], loncat: q.loncat ?? 0, t }); });
  return cat;
}
const kucingRel = (x, hadap = 0.55, kepala = [0.3, 0.15]) => () => ({ p: diPagar(x), hadap, duduk: 1, kepala });
const kucingBangku = (hadap = -0.5, kepala = [-0.3, 0.1]) => () => ({ p: BANGKU_KUCING, hadap, duduk: 1, kepala });

// ---------- gerak tokoh ----------
const jalanKe = (x0, z0, x1, z1, hadap, mulai, dt, n, angkat = 0.075, ayun = 0.2) => jejakan(
  [...berdiri(V(x0, 0, z0), hadap),
   ...susunLangkah(mulai, [{ dt, angkat, ayun,
     titik: Array.from({ length: n }, (_, i) => { const u = Math.min(1, (i + 1) / (n - 1));
       return { c: V(lerp(x0, x1, u), 0, lerp(z0, z1, u)), a: hadap }; }) }])], { jarak: 0.066 });
const kam = (x, y, z, lx, ly, lz, fov, ukuran) => ({ ukuran, di: () => ({ pos: V(x, y, z), lihat: V(lx, ly, lz), fov }) });
const kamGerak = (x0, x1, y, z, lx0, lx1, ly, lz, fov, ukuran, a, b) => ({ ukuran,
  di: (t) => { const u = halus(t, a, b); return { pos: V(lerp(x0, x1, u), y, z), lihat: V(lerp(lx0, lx1, u), ly, lz), fov }; } });
// gerak(t) tiap lakon: angin + sorot + lampu api
const gerakDasar = (S, sorot, lampu) => (t) => {
  S.info.angin = V(0.55 + 0.18 * Math.sin(t * 1.9), 0, 0.16);
  S.T.sorot(V(...sorot));
  if (lampu) S.T.lampuTetap([{ p: V(lampu[0], lampu[1], lampu[2]), warna: '#ffb060', kuat: lampu[3] ?? 0.9 }]);
};
const ASET = ['arsy', 'bimo', 'lenteraApi', 'lenteraApiBimo', 'sobekan', 'ikatKuncir'];
const ASET_JUBAH = [...ASET, 'jubahSeprai'];

export default adegan({
  id: 'halaman-senja-misi', untuk: 'arsy-last-light',
  keterangan: 'Halaman senja berangin: Arsy menyalakan lentera Bimo, tetangga baru, dengan satu-satunya api; lari, jalan mundur, seprai jemuran, dan kucing hampir memadamkannya sampai Arsy meminta tolong dan Bimo menjadi tembok angin.',
  tokoh: { arsy: { dari: 'anak', sebutan: 'Arsy' },
    bimo: { dari: 'bocah', sebutan: 'Bimo',
      siang: { jaket: '#3f8f6c', saku: '#55a87f', aksen: '#f0563f' },
      malam: { jaket: '#3a9a8c', saku: '#4db3a4', aksen: '#f0563f' } } },
  lakon: {
    // s010 nyala: hook — satu api miring ditiup angin vs lentera Bimo gelap, kardus di belakang.
    nyala: { lama: 3.5, set: 'halaman-senja', pelaku: 'arsy', benda: 'lenteraApi', malam: 0.55, dalam: false,
      aset: ASET, titik: { easy: 1.2 }, posisi: { lenteraApi: [-0.15, 1.05, 0.75], lenteraApiBimo: [0.3, 1.0, 0.55] },
      bangun(S) {
        setHalaman(S);
        const A = S.aktor('arsy', { tempat: V(-0.42, 0, 0.35), hadap: 0.35, emosi: [[0, 'bangga']],
          kunci: [[0.2, 0.6, { pitch: -0.06, condong: -0.04 }]] });
        const B = S.aktor('bimo', { tempat: V(0.52, 0, 0.15), hadap: -0.3, emosi: [[0, 'curiga'], [1.6, 'netral']],
          kunci: [[0.4, 0.7, { gx: -0.45, yaw: -0.4, pitch: 0.12 }]] });
        lenteraDua(S, A, B, { apiA: apiTetap(1.0, 0.5), apiB: apiTetap(0, 0),
          badanA: [0.26, 0.14, 0.4], badanB: [-0.26, 0.1, 0.4] });
        bendaKecil(S, A, { sob: 'bangku' });
        kucingDi(S, kucingRel(-1.15, 0.6, [0.45, 0.1]));
        return gerakDasar(S, [-0.1, 1.0, 0.4], [-0.15, 1.05, 0.75, 1.0]);
      },
      kamera: { dekat: kam(0.05, 1.36, 3.85, 0.02, 0.82, 0.1, 38, 'dekat') } },
    // s020 tulis: betulkan kuncir, sobekan misi di bangku, ditepuk ke pagar.
    tulis: { lama: 3.5, set: 'halaman-senja', pelaku: 'arsy', benda: 'lenteraApi', malam: 0.56, dalam: false,
      aset: ASET, titik: { tulis: 0.9, tepuk: 2.9 },
      boleh: [{ a: 'sobekan', b: 'jari arsy', sebab: 'jari menjepit tepi sobekan kertas misi' },
              { a: 'sobekan', b: 'lengan arsy', sebab: 'sobekan menyapu lengan saat ditepuk ke pagar', dari: 2.4, sampai: 3.5 },
              { a: 'sobekan', b: 'lengan atas arsy', sebab: 'sobekan menyapu lengan saat ditepuk ke pagar', dari: 2.4, sampai: 3.5 },
              { a: 'sobekan', b: 'kepala arsy', sebab: 'sobekan menyapu dekat kepala saat ditepuk', dari: 2.7, sampai: 3.2 },
              { a: 'lengan arsy', b: 'set', sebab: 'lengan melewati rel pagar saat menepuk sobekan', dari: 2.75, sampai: 2.95 }], posisi: { lenteraApi: [-0.8, 0.95, 0.6], sobekan: [-0.24, 0.435, -0.06] },
      bangun(S) {
        setHalaman(S);
        const A = S.aktor('arsy', { jalan: jejakan([...berdiri(V(-0.66, 0, 0.32), 0.45),
          ...susunLangkah(1.7, [{ dt: 0.38, angkat: 0.05, ayun: 0.12, titik: [{ c: V(-0.74, 0, 0.2), a: -0.2 }, { c: V(-0.8, 0, 0.16), a: -0.9 }, { c: V(-0.84, 0, 0.24), a: -1.3 }] }])], { jarak: 0.066 }), emosi: [[0, 'bangga'], [2.6, 'senang']],
          kunci: [[0.5, 0.6, { pitch: 0.22, gy: -0.3 }]] });
        const lama = A.tangan[0];
        A.tangan[0] = (t) => { const u = halus(t, 0.05, 0.35) * (1 - halus(t, 0.55, 0.85));
          return u <= 0 ? lama(t) : S.campurTangan(lama(t),
            A.bebas(t, -1, { lengan: [2.25, 0.65, 0.95], tangan: 'terbuka' }), u); };
        const B = S.aktor('bimo', { tempat: V(0.62, 0, -0.05), hadap: -0.55, emosi: [[0, 'netral'], [1.4, 'curiga']],
          kunci: [[0.6, 0.7, { gx: -0.5, yaw: -0.45 }]] });
        lenteraDua(S, A, B, { apiA: apiTetap(0.95, 0.45), apiB: apiTetap(0, 0),
          badanA: [0.28, 0.16, 0.36], badanB: [-0.24, 0.04, 0.38] });
        const sob = sobekan(S);
        S.gestur.bawa(sob, { letak: { badan: [-0.26, 0.18, 0.42] }, langkah: [
          { t: 0, mulai: -1, ambil: [A, -1], cara: 'jepit', titik: [0, 0.05, 0], r: 0.035 },
          { t: 1.4, dari: 0.55, ke: { badan: [-0.38, 0.32, 0.54] } },
          { t: 2.75, dari: 2.2, ke: { badan: [-0.21, 0.08, 0.11] } },
          { t: 3.0, dari: 2.75, ke: [-0.869, 1.2, -0.06] },
          { t: 3.12, dari: 3.0, ke: SOBEKAN_PAGAR },
          { t: 3.2, taruh: SOBEKAN_PAGAR, putar: [-0.12, 0.588, 0.05] }] });
        bendaKecil(S, A, { sob: null });
        kucingDi(S, kucingRel(-1.3, 0.55, [0.4, 0.2]));
        return gerakDasar(S, [-0.3, 0.95, 0.3], [-0.8, 0.95, 0.6, 0.9]);
      },
      kamera: { dekat: kam(-0.12, 1.32, 3.65, -0.08, 0.82, 0.05, 39, 'dekat') } },
    // s030 peta: geografi halaman + angin terbaca dari seprai, api, syal kucing.
    peta: { lama: 4, set: 'halaman-senja', pelaku: 'arsy', benda: 'lenteraApi', malam: 0.58, dalam: false,
      aset: ASET, titik: { angin: 1.4 }, posisi: { lenteraApi: [-0.2, 1.0, 0.8] },
      bangun(S) {
        setHalaman(S, { anginKuat: 1.25 });
        const A = S.aktor('arsy', { tempat: V(-0.5, 0, 0.45), hadap: 0.5, emosi: [[0, 'bangga'], [2.2, 'curiga']],
          kunci: [[1.0, 0.8, { gx: 0.55, yaw: 0.5, pitch: -0.1 }]] });
        const lamaP = A.tangan[0]; A.tangan[0] = (t) => { const u = halus(t, 0.9, 1.5) * (1 - halus(t, 2.9, 3.5)); return u <= 0 ? lamaP(t) : S.campurTangan(lamaP(t), A.bebas(t, -1, { lengan: [1.85, 0.3, 0.9], tangan: 'tunjuk' }), u); };
        const B = S.aktor('bimo', { tempat: V(0.55, 0, 0.1), hadap: -0.4, emosi: [[0, 'netral']],
          kunci: [[1.2, 0.8, { gx: -0.4, yaw: -0.35, pitch: 0.1 }]] });
        lenteraDua(S, A, B, { apiA: apiTetap(0.95, 0.62), apiB: apiTetap(0, 0) });
        bendaKecil(S, A, {});
        kucingDi(S, kucingRel(-1.3, 0.8, [0.5, 0.05]));
        return gerakDasar(S, [0, 1.0, 0.2], [-0.2, 1.0, 0.8, 0.9]);
      },
      kamera: { luas: kam(0.2, 2.35, 6.5, 0, 1.05, -0.7, 37, 'luas') } },
    // s040 gelap: Bimo mengangkat lentera gelapnya; jendela rumahnya gelap di belakang.
    gelap: { lama: 4, set: 'halaman-senja', pelaku: 'bimo', benda: 'lenteraApi', malam: 0.6, dalam: false,
      aset: ASET, titik: { angkat: 1.2 }, posisi: { lenteraApiBimo: [0.25, 1.15, 0.65] },
      bangun(S) {
        setHalaman(S);
        const A = S.aktor('arsy', { jalan: jalanKe(-0.85, 0.6, -0.48, 0.45, 0.75, 0.5, 0.38, 4),
          emosi: [[0, 'bangga'], [2.4, 'curiga']], kunci: [[1.8, 0.7, { gx: 0.5, yaw: 0.45, pitch: 0.14 }]] });
        const B = S.aktor('bimo', { tempat: V(0.38, 0, 0.3), hadap: -0.28, emosi: [[0, 'sedih'], [2.6, 'netral']],
          kunci: [[0.8, 0.8, { pitch: 0.18, condong: 0.1 }]] });
        lenteraDua(S, A, B, { apiA: apiTetap(0.92, 0.48), apiB: apiTetap(0, 0),
          badanB: [-0.2, 0.02, 0.38], keB: [{ t: 1.6, dari: 0.9, ke: { badan: [-0.12, 0.3, 0.44] } }] });
        bendaKecil(S, A, {});
        kucingDi(S, kucingRel(-1.6, 0.65, [0.45, 0.12]));
        return gerakDasar(S, [0, 1.0, 0.35], [-0.2, 1.0, 0.8, 0.9]);
      },
      kamera: { dekat: kam(-0.55, 1.42, 4.55, 0.08, 0.85, 0.15, 38, 'dekat') } },
    // s050+s060 lari: lari ke teras (sedang), api rebah, rem dan menangkup (dekat, continue).
    lari: { lama: 7, set: 'halaman-senja', pelaku: 'arsy', benda: 'lenteraApi', malam: 0.61, dalam: false,
      aset: ASET, titik: { run: 0.35, rem: 4.2, tangkup: 5.1 }, posisi: { lenteraApi: [0.72, 1.05, 1.0] },
      bangun(S) {
        setHalaman(S);
        const A = S.aktor('arsy', { jalan: jejakan([...berdiri(V(-0.75, 0, 0.72), 1.32),
            ...susunLangkah(0.3, [{ dt: 0.24, angkat: 0.11, ayun: 0.3, titik: Array.from({ length: 9 }, (_, i) => { const u = Math.min(1, (i + 1) / 8); return { c: V(lerp(-0.75, 0.55, u), 0, 0.72), a: 1.32 }; }) }]),
            ...susunLangkah(3.6, [{ dt: 0.34, angkat: 0.09, ayun: 0.24, titik: Array.from({ length: 4 }, (_, i) => { const u = Math.min(1, (i + 1) / 3); return { c: V(lerp(0.55, 0.92, u), 0, lerp(0.72, 0.68, u)), a: 1.15 }; }) }])], { jarak: 0.066 }),
          emosi: [[0, 'bangga'], [2.6, 'kaget'], [4.7, 'takut'], [6.3, 'lega']],
          kunci: [[0.3, 0.6, { condong: 0.3, pitch: -0.08 }], [3.9, 0.5, { condong: -0.28, roll: 0.14, pitch: 0.24 }],
                  [5.1, 0.8, { condong: 0.32, pitch: 0.3, gy: -0.4 }]] });
        const lama = A.tangan[0];
        A.tangan[0] = (t) => { const u = halus(t, 4.8, 5.4);
          return u <= 0 ? lama(t) : S.campurTangan(lama(t), A.bebas(t, -1, { lengan: [0.65, 0.85, 0.6], tangan: 'terbuka' }), u); };
        const B = S.aktor('bimo', { jalan: jejakan([...berdiri(V(-1.35, 0, 0.3), 1.05),
            ...susunLangkah(0.9, [{ dt: 0.34, angkat: 0.075, ayun: 0.2, titik: Array.from({ length: 5 }, (_, i) => { const u = Math.min(1, (i + 1) / 4); return { c: V(lerp(-1.35, -0.95, u), 0, lerp(0.3, 0.33, u)), a: 1.05 }; }) }]),
            ...susunLangkah(4.1, [{ dt: 0.32, angkat: 0.075, ayun: 0.2, titik: Array.from({ length: 7 }, (_, i) => { const u = Math.min(1, (i + 1) / 6); return { c: V(lerp(-0.95, 0.08, u), 0, lerp(0.33, 0.36, u)), a: 1.0 }; }) }])], { jarak: 0.066 }),
          emosi: [[0, 'kaget'], [2.0, 'curiga'], [5.7, 'takut']], kunci: [[0.6, 0.6, { condong: 0.18 }], [4.9, 0.7, { condong: 0.24, pitch: 0.2 }]] });
        lenteraDua(S, A, B, { apiA: (t) => t < 3.5 ? apiUbah(0.95, 0.68, 0.45, -0.85, 0.4, 3.2)(t)
            : apiTetap(lerp(0.45, 0.62, halus(t, 4.7, 6.5)), lerp(-0.95, 0.3, halus(t, 4.4, 6.1)))(t),
          apiB: apiTetap(0, 0), badanA: [0.26, 0.1, 0.4], badanB: [-0.3, 0.08, 0.44],
          keA: [{ t: 0.05, dari: 0.01, ke: (t) => A.gantung(t, [0.26 + 0.07 * Math.sin(t * 9) * (1 - halus(t, 3.4, 4.2)), 0.1 + 0.05 * Math.sin(t * 18) * (1 - halus(t, 3.4, 4.2)), 0.4]) },
                { t: 5.4, dari: 4.8, ke: { badan: [0.1, 0.2, 0.44] } }] });
        bendaKecil(S, A, {});
        kucingDi(S, kucingBangku(-0.85, [-0.5, 0.05]));
        return gerakDasar(S, [0.1, 0.95, 0.6], [0.3, 1.0, 1.05, 0.9]);
      },
      kamera: { sedang: { ukuran: 'sedang', dalam: [0, 3.5], di: (t) => ({ pos: V(-0.6 + 1.3 * halus(t, 0.3, 3.3), 1.42, 4.15), lihat: V(-0.8 + 1.15 * halus(t, 0.3, 3.3), 0.82, 0.45), fov: 35 }) },
                dekat: { ukuran: 'dekat', dalam: [3.5, 7], di: (t) => ({ pos: V(0.65 + 0.25 * halus(t, 3.6, 5.7), 1.34, 4.45), lihat: V(0.55 + 0.2 * halus(t, 3.6, 5.7), 0.84, 0.45), fov: 38 }) } } },
    // s070 mundur: jalan mundur pelan, badan perisai, api tegak kecil; Bimo mengikuti ragu.
    mundur: { lama: 4, set: 'halaman-senja', pelaku: 'arsy', benda: 'lenteraApi', malam: 0.64, dalam: false,
      aset: ASET, titik: { mundur: 0.6 }, posisi: { lenteraApi: [0.6, 1.0, 0.95] },
      bangun(S) {
        setHalaman(S);
        const A = S.aktor('arsy', { jalan: jalanKe(0.35, 0.68, -0.72, 0.78, 1.0, 0.5, 0.44, 7, 0.055, 0.14),
          emosi: [[0, 'bangga'], [3.0, 'curiga']], kunci: [[0.5, 0.8, { condong: -0.08, pitch: 0.16, gy: -0.35 }]] });
        const B = S.aktor('bimo', { jalan: jalanKe(0.85, 0.25, 0.35, 0.35, -1.0, 1.1, 0.46, 4, 0.06, 0.15),
          emosi: [[0, 'curiga'], [2.6, 'netral']], kunci: [[1.2, 0.8, { gx: -0.45, yaw: -0.4 }]] });
        lenteraDua(S, A, B, { apiA: apiTetap(0.66, 0.16), apiB: apiTetap(0, 0), badanA: [0.22, 0.1, 0.36] });
        bendaKecil(S, A, {});
        kucingDi(S, kucingRel(-1.3, 0.6, [0.45, 0.12]));
        return gerakDasar(S, [-0.15, 0.95, 0.5], [0.2, 1.0, 0.95, 0.85]);
      },
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(0.35 - 0.8 * halus(t, 0.5, 3.8), 1.44, 4.9), lihat: V(0.35 - 0.8 * halus(t, 0.5, 3.8), 0.82, 0.4), fov: 38 }) } } },
    // s080+s090 seprai: punggung menyentuh seprai (sedang), muncul berjubah seprai (dekat).
    seprai: { lama: 7, set: 'halaman-senja', pelaku: 'arsy', benda: 'lenteraApi', malam: 0.65, dalam: false,
      aset: ASET_JUBAH, titik: { sentuh: 1.5, teriak: 1.7, bangga: 4.4 }, posisi: { lenteraApi: [-0.85, 1.1, 1.15] },
      bangun(S) {
        const jem = setHalaman(S, { anginKuat: 1.35 });
        S.tiap((t) => { jem.root.children[0].visible = t < 3.55; });
        const A = S.aktor('arsy', { jalan: jejakan([...berdiri(V(-0.72, 0, 0.55), 1.0),
            ...susunLangkah(0.2, [{ dt: 0.46, angkat: 0.055, ayun: 0.14, titik: Array.from({ length: 4 }, (_, i) => { const u = Math.min(1, (i + 1) / 3); return { c: V(lerp(-0.72, -1.36, u), 0, lerp(0.55, 0.58, u)), a: 1.0 }; }) }]),
            ...susunLangkah(3.7, [{ dt: 0.4, angkat: 0.06, ayun: 0.16, titik: Array.from({ length: 4 }, (_, i) => { const u = Math.min(1, (i + 1) / 3); return { c: V(lerp(-1.36, -0.8, u), 0, lerp(0.58, 0.52, u)), a: lerp(1.0, 0.45, u) }; }) }])], { jarak: 0.066 }),
          emosi: [[0, 'bangga'], [1.6, 'kaget'], [2.8, 'malu'], [4.4, 'bangga']],
          kunci: [[1.4, 0.6, { condong: -0.34, roll: -0.2, pitch: -0.14 }], [2.6, 0.7, { roll: 0.16, pitch: 0.1 }],
                  [4.2, 0.7, { condong: -0.1, pitch: -0.16, roll: 0.08 }]] });
        const B = S.aktor('bimo', { jalan: jejakan([...berdiri(V(0.08, 0, 0.28), -1.05),
            ...susunLangkah(3.8, [{ dt: 0.42, angkat: 0.06, ayun: 0.15, titik: Array.from({ length: 3 }, (_, i) => { const u = Math.min(1, (i + 1) / 2); return { c: V(lerp(0.08, 0.42, u), 0, lerp(0.28, 0.3, u)), a: lerp(-1.05, -0.6, u) }; }) }])], { jarak: 0.066 }),
          emosi: [[0, 'netral'], [1.55, 'teriak'], [2.8, 'kaget'], [4.7, 'tertawa'], [6.3, 'senang']],
          kunci: [[1.4, 0.5, { condong: 0.3, pitch: -0.1 }], [4.6, 0.7, { pitch: 0.16, condong: 0.14 }]] });
        S.gestur.tunjuk(B, 1, [-1.7, 1.5, 0.95], { mulai: 1.45, sampai: 1.75, lepas: 2.9, habis: 3.4 });
        lenteraDua(S, A, B, { apiA: (t) => t < 3.5 ? apiUbah(0.66, 0.5, 0.16, 0.7, 1.4, 2.4)(t) : apiTetap(0.54, 0.5)(t),
          apiB: apiTetap(0, 0), badanA: [0.22, 0.1, 0.36],
          keA: [{ t: 2.1, dari: 1.5, ke: { badan: [0.32, 0.26, 0.44] } },
                { t: 4.4, dari: 3.9, ke: { badan: [0.26, 0.14, 0.42] } }] });
        const { jubah } = bendaKecil(S, A, { jubah: true });
        S.tiap((t) => { jubah.visible = t >= 3.55; });
        kucingDi(S, kucingRel(-0.55, 0.35, [0.2, 0.25]));
        return gerakDasar(S, [-0.5, 0.95, 0.55], [-0.7, 1.1, 1.05, 0.8]);
      },
      kamera: { sedang: { ...kam(-0.5, 1.42, 4.6, -0.55, 0.84, 0.4, 36, 'sedang'), dalam: [0, 3.5] },
                dekat: { ...kam(-0.32, 1.34, 3.8, -0.28, 0.84, 0.4, 38, 'dekat'), dalam: [3.5, 7] } } },
    // s100+s110 kucing: menatap rumbai di rel (sedang), menepuk, lentera berputar, lompat ke bangku (dekat).
    kucing: { lama: 6.5, set: 'halaman-senja', pelaku: 'arsy', benda: 'lenteraApi', malam: 0.68, dalam: false,
      aset: ASET_JUBAH, titik: { tatap: 1.0, tepuk: 4.7, lompat: 5.35, mendarat: 6.05 }, posisi: { lenteraApi: [-0.35, 1.15, 0.45] },
      bangun(S) {
        setHalaman(S, { seprai: false });
        const A = S.aktor('arsy', { tempat: V(-0.7, 0, 0.2), hadap: 0.5,
          emosi: [[0, 'bangga'], [2.2, 'curiga'], [4.75, 'kaget'], [5.9, 'geram']],
          kunci: [[1.2, 0.8, { gx: -0.35, yaw: -0.3, pitch: 0.14 }],
                  [4.65, 0.5, { condong: -0.22, roll: -0.16, pitch: 0.12 }], [5.7, 0.7, { condong: 0.26, pitch: 0.26, gy: -0.35 }]] });
        const lama = A.tangan[0];
        A.tangan[0] = (t) => { const u = halus(t, 4.85, 5.4);
          return u <= 0 ? lama(t) : S.campurTangan(lama(t), A.bebas(t, -1, { lengan: [0.65, 0.85, 0.6], tangan: 'terbuka' }), u); };
        const B = S.aktor('bimo', { tempat: V(0.5, 0, 0.35), hadap: -0.7,
          emosi: [[0, 'netral'], [2.4, 'curiga'], [4.8, 'kaget'], [6.0, 'tertawa']],
          kunci: [[1.6, 0.8, { gx: -0.5, yaw: -0.45 }], [4.8, 0.6, { condong: 0.2, pitch: 0.14 }]] });
        lenteraDua(S, A, B, { apiA: (t) => { if (t < 3.5) return apiTetap(0.56, 0.42)(t);
            const tt = t - 3.5, u = halus(tt, 1.2, 1.7), f = apiTetap(lerp(0.56, 0.44, u), 0.42)(t);
            const putar = tt < 1.2 ? 0 : 9 * (1 - Math.exp(-(tt - 1.2) * 1.1));
            return { ...f, miring: f.miring * Math.cos(putar), miringZ: 0.42 * Math.sin(putar) }; },
          apiB: apiTetap(0, 0), badanA: [0.28, 0.22, 0.4],
          putarRumbai: (t) => t < 4.7 ? 0.55 * Math.sin(t * 2.6)
            : 0.55 * Math.sin(4.7 * 2.6) + 13 * (1 - Math.exp(-(t - 4.7) * 1.15)) });
        bendaKecil(S, A, { jubah: true });
        const dari = diPagar(-0.95), ke = BANGKU_KUCING;
        kucingDi(S, (t) => { if (t < 3.5) return { p: dari, hadap: 0.75, duduk: 1,
            kepala: [0.55 + 0.3 * Math.sin(t * 2.6 - 0.4), 0.32 + 0.1 * Math.sin(t * 5.2)] };
          const tt = t - 3.5, u = halus(tt, 1.85, 2.55);
          if (u <= 0) return { p: dari, hadap: 0.75, duduk: 1 - 0.5 * halus(tt, 1.0, 1.25),
            kepala: [0.55, 0.32 + 0.35 * halus(tt, 1.05, 1.25) - 0.3 * halus(tt, 1.35, 1.7)] };
          if (u >= 1) return { p: ke, hadap: -0.85, duduk: 0.45 + 0.55 * halus(tt, 2.55, 2.9), kepala: [-0.45, 0.15] };
          return { p: [lerp(dari[0], ke[0], u), lerp(dari[1], ke[1], u) + 0.34 * Math.sin(Math.PI * u), lerp(dari[2], ke[2], u)],
            hadap: lerp(0.75, -0.85, u), duduk: 0.3, loncat: Math.sin(Math.PI * u), kepala: [0, 0.1] }; });
        return gerakDasar(S, [-0.35, 0.95, 0.25], [-0.35, 1.15, 0.45, 0.8]);
      },
      kamera: { sedang: { ...kam(-0.12, 1.46, 4.35, -0.14, 0.86, 0.05, 35, 'sedang'), dalam: [0, 3.5] },
                dekat: { ...kam(-0.3, 1.38, 3.85, -0.28, 0.86, 0.08, 38, 'dekat'), dalam: [3.5, 6.5] } } },
    // s120 percik: api tinggal percik berdenyut; dua wajah mendekat; tanpa ucapan.
    percik: { lama: 4, set: 'halaman-senja', pelaku: 'arsy', benda: 'lenteraApi', malam: 0.71, dalam: false,
      aset: ASET_JUBAH, titik: { percik: 1.6 }, posisi: { lenteraApi: [-0.1, 1.1, 0.75] },
      bangun(S) {
        setHalaman(S, { seprai: false, anginKuat: 0.8 });
        const A = S.aktor('arsy', { tempat: V(-0.54, 0, 0.4), hadap: 0.55, emosi: [[0, 'takut'], [2.2, 'sedih']],
          kunci: [[0.6, 1.0, { condong: 0.34, pitch: 0.34, gy: -0.45 }]] });
        const lama = A.tangan[0];
        A.tangan[0] = (t) => S.campurTangan(lama(t), A.bebas(t, -1, { lengan: [0.7, 0.8, 0.62], tangan: 'terbuka' }), halus(t, 0.3, 1.0));
        const B = S.aktor('bimo', { tempat: V(0.58, 0, 0.28), hadap: -0.52, emosi: [[0, 'takut'], [2.4, 'sedih']],
          kunci: [[0.8, 1.0, { condong: 0.3, pitch: 0.3, gx: -0.3 }]] });
        lenteraDua(S, A, B, { apiA: (t) => ({ s: 0.17 + 0.07 * Math.sin(t * 5.5) + 0.03 * Math.sin(t * 13),
            miring: 0.3 + 0.16 * Math.sin(t * 2.9), miringZ: 0.1 * Math.sin(t * 4.1) }),
          apiB: apiTetap(0, 0), badanA: [0.12, 0.2, 0.46], badanB: [-0.12, 0.14, 0.44] });
        bendaKecil(S, A, { jubah: true });
        kucingDi(S, kucingBangku(-0.7, [-0.4, 0.35]));
        return gerakDasar(S, [0, 1.0, 0.4], [-0.1, 1.1, 0.75, 0.55]);
      },
      kamera: { dekat: kam(0.04, 1.32, 3.65, 0, 0.86, 0.25, 38, 'dekat') } },
    // s130 malam: Bimo memegang lentera gelap erat; kardus + rumah gelap di belakang bahunya.
    'malam-pertama': { lama: 3.5, set: 'halaman-senja', pelaku: 'bimo', benda: 'lenteraApi', malam: 0.72, dalam: false,
      aset: ASET_JUBAH, titik: { firstNight: 1.4 }, posisi: { lenteraApiBimo: [0.22, 1.12, 0.68] },
      bangun(S) {
        setHalaman(S, { seprai: false, anginKuat: 0.75 });
        const A = S.aktor('arsy', { tempat: V(-0.62, 0, 0.45), hadap: 0.75, emosi: [[0, 'sedih'], [2.4, 'netral']],
          kunci: [[1.0, 0.9, { gx: 0.5, yaw: 0.45, pitch: 0.14 }]] });
        const B = S.aktor('bimo', { tempat: V(0.32, 0, 0.3), hadap: -0.32, emosi: [[0, 'sedih']],
          kunci: [[0.6, 0.9, { condong: 0.2, pitch: 0.24 }]] });
        const lamaB = B.tangan[1];
        B.tangan[1] = (t) => S.campurTangan(lamaB(t), B.bebas(t, 1, { lengan: [0.65, 0.9, 0.55], tangan: 'terbuka' }), halus(t, 0.4, 1.2));
        lenteraDua(S, A, B, { apiA: apiTetap(0.22, 0.3), apiB: apiTetap(0, 0),
          badanA: [0.2, 0.1, 0.4], badanB: [-0.08, 0.2, 0.44] });
        bendaKecil(S, A, { jubah: true });
        kucingDi(S, kucingBangku(-0.75, [-0.35, 0.3]));
        return gerakDasar(S, [-0.1, 1.0, 0.4], [-0.35, 1.05, 0.8, 0.55]);
      },
      kamera: { dekat: kam(-0.52, 1.38, 3.8, -0.04, 0.86, 0.15, 38, 'dekat') } },
    // s140+s150 diam: menangkup percik, ikat jatuh (dekat); halaman gelap, Arsy menoleh ke Bimo (luas).
    diam: { lama: 8, set: 'halaman-senja', pelaku: 'arsy', benda: 'lenteraApi', malam: 0.74, dalam: false,
      aset: ASET_JUBAH, titik: { bisik: 1.2, ikatJatuh: 1.7, menoleh: 6.6 },
      boleh: [{ a: 'ikatKuncir', b: 'kepala arsy', sebab: 'ikat kuncir melorot dari rambut Arsy', dari: 1.6, sampai: 1.95 }], posisi: { lenteraApi: [-0.15, 1.08, 0.65] },
      bangun(S) {
        setHalaman(S, { seprai: false, anginKuat: 0.62 });
        const A = S.aktor('arsy', { tempat: V(-0.4, 0, 0.38), hadap: 0.42,
          emosi: [[0, 'sedih'], [6.8, 'netral']],
          kunci: [[0.8, 1.2, { condong: 0.36, pitch: 0.42, gy: -0.5 }],
                  [6.6, 0.9, { gx: 0.65, yaw: 0.6, pitch: 0.05, condong: 0.12 }]] });
        const lama = A.tangan[0];
        A.tangan[0] = (t) => S.campurTangan(lama(t), A.bebas(t, -1, { lengan: [0.7, 0.8, 0.62], tangan: 'terbuka' }), halus(t, 0.2, 0.9));
        const B = S.aktor('bimo', { jalan: jejakan([...berdiri(V(0.68, 0, 0.32), -0.58),
            ...susunLangkah(5.4, [{ dt: 0.5, angkat: 0.05, ayun: 0.12, titik: Array.from({ length: 3 }, (_, i) => { const u = Math.min(1, (i + 1) / 2); return { c: V(lerp(0.68, 0.5, u), 0, lerp(0.32, 0.24, u)), a: -0.62 }; }) }])], { jarak: 0.066 }),
          emosi: [[0, 'sedih'], [2.8, 'netral'], [7.0, 'netral']],
          kunci: [[1.2, 1.0, { condong: 0.16, pitch: 0.2, gx: -0.4 }], [5.6, 1.0, { condong: 0.14, pitch: 0.16 }]] });
        lenteraDua(S, A, B, { apiA: (t) => ({ s: 0.16 + 0.05 * Math.sin(t * 4.2),
            miring: 0.27 + 0.14 * Math.sin(t * 2.5), miringZ: 0.08 * Math.sin(t * 3.6) }),
          apiB: apiTetap(0, 0), badanA: [0.06, 0.2, 0.44], badanB: [-0.18, 0.1, 0.42] });
        bendaKecil(S, A, { jubah: true, ikat: 'jatuh' });
        kucingDi(S, kucingBangku(-0.78, [-0.4, 0.38]));
        return gerakDasar(S, [0, 0.98, 0.35], [-0.15, 1.08, 0.65, 0.5]);
      },
      kamera: { dekat: { ...kam(-0.2, 1.34, 4.45, -0.15, 0.84, 0.15, 38, 'dekat'), dalam: [0, 4] },
                luas: { ...kam(0.15, 2.2, 6.3, 0.05, 0.98, -0.5, 37, 'luas'), dalam: [4, 8] } } },
    // s160 tolong: Arsy menatap Bimo, bahu turun; Bimo tegak siap melangkah masuk tengah.
    tolong: { lama: 4, set: 'halaman-senja', pelaku: 'arsy', benda: 'lenteraApi', malam: 0.77, dalam: false,
      aset: ASET_JUBAH, titik: { mengaku: 1.5, siap: 2.8 }, posisi: { lenteraApi: [-0.15, 1.05, 0.7] },
      bangun(S) {
        setHalaman(S, { seprai: false, anginKuat: 0.8 });
        const A = S.aktor('arsy', { tempat: V(-0.44, 0, 0.46), hadap: 0.85, emosi: [[0, 'sedih'], [2.0, 'malu'], [3.2, 'netral']],
          kunci: [[0.8, 1.0, { condong: 0.24, pitch: 0.3 }], [2.2, 0.9, { condong: 0.06, pitch: 0.02, gx: 0.4, yaw: 0.35 }]] });
        const B = S.aktor('bimo', { jalan: jalanKe(0.72, 0.12, 0.46, 0.26, -0.82, 2.5, 0.42, 3, 0.06, 0.14),
          emosi: [[0, 'netral'], [1.8, 'kaget'], [3.0, 'bangga']],
          kunci: [[1.8, 0.7, { condong: -0.06, pitch: -0.08 }]] });
        lenteraDua(S, A, B, { apiA: apiUbah(0.2, 0.3, 0.3, 0.26, 2.0, 3.6), apiB: apiTetap(0, 0),
          badanA: [0.1, 0.16, 0.44], badanB: [-0.2, 0.08, 0.4] });
        bendaKecil(S, A, { jubah: true, ikat: 'bangku' });
        kucingDi(S, kucingBangku(-0.7, [-0.35, 0.2]));
        return gerakDasar(S, [0, 0.98, 0.35], [-0.15, 1.05, 0.7, 0.6]);
      },
      kamera: { sedang: kam(0.02, 1.44, 4.95, 0, 0.84, 0.25, 36, 'sedang') } },
    // s170 tembok: Bimo menyebar tangan jadi tembok angin; bergeser beriringan; api tegak membesar.
    // Jarak pusat 0,91 m (dx 0,84 + dz 0,36): Bimo di depan-kiri sisi angin (z 0,54),
    // Arsy di belakang kantong tenang (z 0,18) — ujung lengan bentang Bimo (~0,60 m dari
    // pusatnya) berhenti ~0,24 m sebelum pusat Arsy dan lewat di depannya, tidak menembus.
    // Keduanya mulai bergeser bersamaan (1,65) supaya jarak tidak menyusut di tengah langkah.
    tembok: { lama: 4, set: 'halaman-senja', pelaku: 'arsy', benda: 'lenteraApi', malam: 0.79, dalam: false,
      aset: ASET_JUBAH, titik: { tembok: 0.9, tegak: 2.4 }, posisi: { lenteraApi: [0.49, 1.05, 0.54] },
      bangun(S) {
        setHalaman(S, { seprai: false, anginKuat: 1.2 });
        const B = S.aktor('bimo', { jalan: jalanKe(-0.6, 0.54, -0.3, 0.54, 0.12, 1.65, 0.5, 4, 0.045, 0.1),
          emosi: [[0, 'bangga'], [2.6, 'senang']], kunci: [[0.5, 0.8, { condong: -0.05, pitch: -0.1, roll: 0.05 }]] });
        const lamaB = B.tangan[1];
        B.tangan[1] = (t) => S.campurTangan(lamaB(t), B.bebas(t, 1, { lengan: [0.15, 0.12, 1.4], tangan: 'terbuka' }), halus(t, 0.4, 1.0));
        const A = S.aktor('arsy', { jalan: jalanKe(0.24, 0.18, 0.54, 0.18, 0.3, 1.65, 0.5, 4, 0.045, 0.1),
          emosi: [[0, 'curiga'], [1.8, 'kaget'], [3.0, 'senang']],
          kunci: [[0.8, 0.9, { condong: 0.22, pitch: 0.24 }], [2.8, 0.8, { condong: 0.05, pitch: -0.04 }]] });
        lenteraDua(S, A, B, { apiA: apiUbah(0.32, 0.88, 0.34, 0.05, 1.0, 3.2), apiB: apiTetap(0, 0),
          badanA: [0.14, 0.18, 0.44], badanB: [-0.24, 0.06, 0.38],
          keB: [{ t: 1.0, dari: 0.4, ke: { badan: [-0.46, 0.2, 0.24] } }] });
        bendaKecil(S, A, { jubah: true, ikat: 'bangku' });
        kucingDi(S, (t) => { const u = halus(t, 1.6, 3.6);
          return { p: [lerp(0.08, 0.45, u), DUDUK, lerp(-0.33, -0.53, u)], hadap: -0.65, duduk: 0.65,
            kepala: [-0.3, 0.15 + 0.05 * Math.sin(t * 6)] }; });
        return gerakDasar(S, [0, 0.98, 0.37], [0.54, 1.05, 0.52, 0.85]);
      },
      // Kamera mundur (z 5,5, fov 37) + pan mengikuti pasangan supaya bentang tembok dan
      // lentera Arsy tetap utuh di safe-zone portrait meski jarak antartokoh dilebarkan.
      kamera: { sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(-0.18 + 0.26 * halus(t, 1.6, 3.8), 1.44, 5.5), lihat: V(-0.18 + 0.26 * halus(t, 1.6, 3.8), 0.84, 0.32), fov: 37 }) } } },
    // s180 sambung: dua lentera dipertemukan; diam; api menyambar ke lentera Bimo.
    sambung: { lama: 4, set: 'halaman-senja', pelaku: 'arsy', benda: 'lenteraApi', malam: 0.8, dalam: false,
      aset: ASET_JUBAH, titik: { temu: 1.4, sambung: 2.6 }, posisi: { lenteraApi: [-0.05, 1.12, 0.75], lenteraApiBimo: [0.12, 1.12, 0.7] },
      bangun(S) {
        setHalaman(S, { seprai: false, anginKuat: 0.7 });
        const A = S.aktor('arsy', { tempat: V(-0.58, 0, 0.42), hadap: 0.7, emosi: [[0, 'curiga'], [2.7, 'kaget'], [3.3, 'senang']],
          kunci: [[0.8, 1.0, { condong: 0.28, pitch: 0.28, gx: 0.4 }], [3.0, 0.7, { condong: 0.05, pitch: -0.06 }]] });
        const B = S.aktor('bimo', { tempat: V(0.58, 0, 0.34), hadap: -0.7, emosi: [[0, 'curiga'], [2.7, 'kaget'], [3.3, 'tertawa']],
          kunci: [[0.8, 1.0, { condong: 0.28, pitch: 0.28, gx: -0.4 }], [3.0, 0.7, { condong: 0.05, pitch: -0.06 }]] });
        lenteraDua(S, A, B, { apiA: apiTetap(0.9, 0.08),
          apiB: (t) => apiTetap(0.92 * halus(t, 2.6, 3.15), 0.08)(t),
          badanA: [0.16, 0.14, 0.44], badanB: [-0.16, 0.14, 0.44],
          keA: [{ t: 1.5, dari: 0.7, ke: { badan: [0.28, 0.24, 0.48] } }],
          keB: [{ t: 1.5, dari: 0.7, ke: { badan: [-0.28, 0.24, 0.48] } }] });
        bendaKecil(S, A, { jubah: true, ikat: 'bangku' });
        kucingDi(S, kucingBangku(-0.7, [-0.35, 0.18]));
        return gerakDasar(S, [0, 1.02, 0.4], [0.03, 1.12, 0.72, 1.0]);
      },
      kamera: { dekat: kam(0.02, 1.34, 3.7, 0, 0.86, 0.3, 38, 'dekat') } },
    // s190 gantung: kedua lentera tergantung di tali; tali menyala satu-satu; jubah berkibar.
    gantung: { lama: 4, set: 'halaman-senja', pelaku: 'arsy', benda: 'lenteraApi', malam: 0.82, dalam: false,
      aset: ASET_JUBAH, titik: { taliNyala: 1.2, coret: 2.8 }, posisi: { lenteraApi: diTali(0.36), lenteraApiBimo: diTali(0.64) },
      bangun(S) {
        setHalaman(S, { seprai: false, anginKuat: 0.9, tali: (t) => halus(t, 0.5, 3.3) });
        const A = S.aktor('arsy', { tempat: V(-0.5, 0, 0.34), hadap: 0.42, emosi: [[0, 'senang'], [2.4, 'bangga']],
          kunci: [[0.6, 0.9, { pitch: -0.38, condong: -0.06 }], [2.8, 0.8, { gx: -0.5, yaw: -0.45, pitch: 0.05 }]] });
        const lamaG = A.tangan[0]; A.tangan[0] = (t) => { const u = halus(t, 0.8, 1.4) * (1 - halus(t, 2.5, 3.1)); return u <= 0 ? lamaG(t) : S.campurTangan(lamaG(t), A.bebas(t, -1, { lengan: [2.0, 0.3, 0.9], tangan: 'tunjuk' }), u); };
        const B = S.aktor('bimo', { tempat: V(0.56, 0, 0.05), hadap: -0.42, emosi: [[0, 'senang'], [2.6, 'tertawa']],
          kunci: [[0.6, 0.9, { pitch: -0.38, condong: -0.06 }]] });
        lenteraDua(S, A, B, { apiA: apiTetap(0.95, 0.22), apiB: apiTetap(0.95, 0.22), gantung: true });
        bendaKecil(S, A, { jubah: true, ikat: 'bangku' });
        kucingDi(S, kucingBangku(-0.65, [-0.3, -0.25]));
        return gerakDasar(S, [0.03, 1.2, -0.4], [0, 1.9, -1.6, 1.0]);
      },
      kamera: { luas: kam(0.1, 1.98, 6.2, 0.02, 1.02, -0.6, 37, 'luas') } },
    // s200 pilih: tiga kartu misi di tali menyala; Arsy lirik kamera; Bimo memegang lenteranya menyala.
    pilih: { lama: 8, set: 'halaman-senja', pelaku: 'arsy', benda: 'lenteraApi', malam: 0.85, dalam: false,
      aset: ASET_JUBAH, titik: { kartu1: 1.6, kartu2: 3.4, kartu3: 5.2, ajak: 6.6 },
      posisi: { lenteraApi: [-0.2, 1.05, 0.72], lenteraApiBimo: [0.32, 1.05, 0.6] },
      bangun(S) {
        setHalaman(S, { seprai: false, kartu: true, anginKuat: 0.85, tali: () => 1 });
        const A = S.aktor('arsy', { tempat: V(-0.5, 0, 0.46), hadap: 0.18,
          emosi: [[0, 'senang'], [5.4, 'bangga'], [6.8, 'senang']],
          kunci: [[1.2, 0.9, { gx: 0.3, yaw: 0.28, pitch: -0.3 }], [3.2, 0.9, { gx: -0.15, yaw: -0.12, pitch: -0.34 }],
                  [5.2, 0.9, { gx: -0.5, yaw: -0.45, pitch: -0.3 }], [6.8, 0.9, { gx: 0.05, yaw: 0.05, pitch: -0.04 }]] });
        const lamaPi = A.tangan[0]; A.tangan[0] = (t) => { const u = halus(t, 1.2, 1.7) * (1 - halus(t, 2.6, 3.1)); return u <= 0 ? lamaPi(t) : S.campurTangan(lamaPi(t), A.bebas(t, -1, { lengan: [2.0, 0.3, 0.9], tangan: 'tunjuk' }), u); };
        const B = S.aktor('bimo', { tempat: V(0.6, 0, 0.22), hadap: -0.38, emosi: [[0, 'senang'], [6.6, 'netral']],
          kunci: [[1.4, 1.0, { pitch: -0.32, gx: -0.3 }], [6.6, 0.9, { gx: -0.45, yaw: -0.4, pitch: 0.02 }]] });
        lenteraDua(S, A, B, { apiA: apiTetap(0.95, 0.28), apiB: apiTetap(0.95, 0.28),
          badanA: [0.24, 0.1, 0.4], badanB: [-0.24, 0.12, 0.42] });
        bendaKecil(S, A, { jubah: true, ikat: 'bangku' });
        kucingDi(S, kucingBangku(-0.6, [-0.25, -0.2]));
        return gerakDasar(S, [0.05, 1.05, 0.3], [0.05, 1.1, 0.65, 1.0]);
      },
      kamera: { sedang: kam(0.05, 1.52, 5.35, 0.03, 0.9, 0.1, 36, 'sedang') } },
  },
});
