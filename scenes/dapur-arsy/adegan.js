// dapur-arsy — episode "this-is-arsy", shot s090–s120 (satu lakon "sarapan", 13,0 dtk).
// Denah: kejadian penting di tengah dapur kecil pagi. Counter memanjang di dinding belakang (z≈-1,15),
// pemanggang di kiri counter dekat jendela, tas ransel besar di lantai kanan (0,52,0,08) — tujuan roti
// sekaligus jebakan kucing. Arsy mulai di (-0,38,-0,12) menghadap pemanggang, menangkap roti yang
// melompat, berjalan ke tas, menjejalkan roti (remah jatuh), berbalik bangga ke pemanggang; kucing
// mengintip dari balik kotak sereal di counter kanan, turun mengendus remah, melompat masuk tas;
// kepala+ekor menyembul, ritsleting macet di kepala kucing, ekor menggelitik hidung, bersin ditahan.
// Kamera di sisi terbuka (+z, serong kanan), berganti ukuran tiap shot. Depan: pot tanaman kanan,
// sulur gantung kiri atas. Tengah: Arsy, tas, counter. Belakang: jendela pagi, rak, kulkas.
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, lerp, clamp } from '../../engine/core/util.js';
import { lantai, dinding, bohlam } from '../../engine/world/perangkat.js';
import { kucing } from '../../engine/world/kehidupan.js';
import { lariKucing } from '../../engine/motion/lari-kucing.js';
import { halus } from '../../engine/motion/membal.js';
import { berdiri, susunLangkah, jejakan } from '../../engine/motion/jalan.js';

const W = { pop: 0.35, tangkap: 0.95, mendarat: 1.15, jalanTas: 2.3, jejal: 3.55, remah: 4.15,
  endus: 5.0, turun: 5.7, cakar: 8.05, masuk: 8.75, kepala: 9.45, ritsleting: 9.6, ekor: 11.1, bersin: 12.55 };
const TAS = V(0.52, 0, 0.08), MULUT = V(0.52, 0.64, 0.08), PEMANGGANG = V(-1.02, 0.8, -1.14);
const denyut = (t, c, w = 0.16) => Math.exp(-(((t - c) / w) ** 2));
const campur3 = (a, b, u) => a.clone().lerp(b, u);
const LANGKAH = [...berdiri(V(-0.38, 0, -0.12), -0.55),
  ...susunLangkah(W.jalanTas, [{ dt: 0.24, angkat: 0.08, ayun: 0.22, titik: [
    { c: V(-0.16, 0, -0.02), a: 0.15 }, { c: V(0.04, 0, 0.05), a: 0.72 }, { c: V(0.04, 0, 0.05), a: 0.85 }] }]),
  ...susunLangkah(5.2, [{ dt: 0.26, angkat: 0.07, ayun: 0.2, titik: [
    { c: V(-0.14, 0, -0.03), a: -0.3 }, { c: V(-0.14, 0, -0.03), a: -0.58 }] }]),
  ...susunLangkah(8.72, [{ dt: 0.24, angkat: 0.08, ayun: 0.2, titik: [
    { c: V(0.02, 0, 0.04), a: 0.62 }, { c: V(0.02, 0, 0.04), a: 0.82 }] }])];

export default adegan({
  id: 'dapur-arsy', untuk: 'this-is-arsy',
  keterangan: 'Dapur kecil pagi hari: roti melompat dari pemanggang dan ditangkap Arsy, dijejalkan ke tas hingga remahnya memanggil kucing masuk tas, lalu ritsleting macet dan ekor kucing menggelitik hidungnya.',
  tokoh: { arsy: { dari: 'anak', sebutan: 'Arsy' } },
  lakon: {
    sarapan: {
      lama: 13.0, set: 'dapur-kecil-pagi', pelaku: 'arsy', benda: 'roti-panggang',
      aset: ['arsy', 'roti-panggang', 'tas', 'kucing', 'pemanggang', 'sisir'],
      titik: { pop: W.pop, tangkap: W.tangkap, mendarat: W.mendarat, jejal: W.jejal, remah: W.remah,
        kucingEndus: W.endus, kucingTurun: W.turun, kucingLompat: W.cakar, kucingMasuk: W.masuk,
        kepalaKucing: W.kepala, ritsleting: W.ritsleting, ekorMenggelitik: W.ekor, bersinDitahan: W.bersin },
      langkah: LANGKAH.slice(2),
      posisi: { arsy: [-0.38, 0, -0.12], 'roti-panggang': [-1.02, 0.9, -1.14], tas: [0.52, 0, 0.08], kucing: [1.1, 0.8, -1.3], pemanggang: [-1.02, 0.8, -1.14], sisir: [-0.3, 1.45, -0.2] },
      malam: 0, dalam: true,
      cahaya: { siang: { kota: { langit: ['#fff3cf', '#ffd9a8'] }, kunci: { arah: [-0.5, 0.7, 0.65] }, kabut: { pekat: 0.03 } } },
      bangun(S) {
        const pal = S.pal;
        // Helper ringan (SwiftShader): kotak polos 12 tris, bukan papan/rbox 432 tris; bola/silinder segment kecil.
        // Semua tetap masuk satu Rakit per set/benda (satu draw call). bolaHalus hanya untuk badan tas close-up.
        const bola = (k, p, s, w, o = {}) => k.tambah(new THREE.SphereGeometry(1, 10, 8), w, { p, s, tebal: 3, ...o });
        const bolaHalus = (k, p, s, w, o = {}) => k.tambah(new THREE.SphereGeometry(1, 16, 12), w, { p, s, tebal: 3, ...o });
        const kotak = (k, p, u, w, o = {}) => k.tambah(new THREE.BoxGeometry(u[0], u[1], u[2]), w, { p, tebal: 3, jenis: 'kayu', ...o });
        const silinder = (k, p, r, h, w, { seg = 10, ...o } = {}) => k.tambah(new THREE.CylinderGeometry(r, r, h, seg), w, { p, tebal: 3, ...o });

        // ---------- Set: dapur utuh berlapis ----------
        S.set((k) => {
          lantai(k, { x0: -2.35, x1: 2.35, z0: -1.7, z1: 2.3, w: pal.ubin[0], garis: 0.47, w2: pal.ubin[1] });
          silinder(k, [0.45, 0.008, 0.18], 0.62, 0.016, pal.koral, { jenis: 'kain', tebal: 2.6, seg: 20 });
          silinder(k, [0.45, 0.012, 0.18], 0.46, 0.016, pal.mustar, { jenis: 'kain', tebal: 2, seg: 18 });
          dinding(k, { dari: [-2.35, -1.62], ke: [2.35, -1.62], tinggi: 4.4, w: pal.krem, bingkai: pal.toska,
            bukaan: [{ dari: 0.85, sampai: 1.85, bawah: 1.12, atas: 2.3 }] });
          dinding(k, { dari: [-2.18, 1.8], ke: [-2.18, -1.62], tinggi: 4.4, w: { a: '#f6dfba', b: '#7d86c8' } });
          dinding(k, { dari: [2.18, -1.62], ke: [2.18, 1.0], tinggi: 4.4, w: { a: '#f6dfba', b: '#7d86c8' } });
          // di luar jendela: matahari pagi, atap tetangga
          kotak(k, [-1.0, 1.72, -2.45], [2.4, 1.7, 0.05], pal.awan, { tebal: 0, jenis: 'nyala' });
          bola(k, [-1.28, 2.02, -2.38], [0.17, 0.17, 0.03], pal.surya, { tebal: 1.6, jenis: 'nyala' });
          kotak(k, [-1.45, 1.02, -2.3], [0.85, 0.5, 0.05], pal.rumah[3], { tebal: 1.4 });
          kotak(k, [-0.62, 0.95, -2.34], [0.7, 0.38, 0.05], pal.rumah[0], { tebal: 1.4 });
          k.tambah(new THREE.ConeGeometry(0.55, 0.34, 4), pal.koral, { p: [-1.45, 1.42, -2.3], r: [0, Math.PI / 4, 0], s: [1, 1, 0.25], tebal: 1.6 });
          for (const x of [-1.5, -0.5]) kotak(k, [x, 1.71, -1.58], [0.07, 1.26, 0.09], pal.toska);
          kotak(k, [-1.0, 2.32, -1.58], [1.08, 0.07, 0.09], pal.toska);
          kotak(k, [-1.0, 1.71, -1.6], [0.045, 1.18, 0.05], pal.toska);
          kotak(k, [-1.0, 1.72, -1.6], [1.0, 0.045, 0.05], pal.toska);
          kotak(k, [-1.0, 1.09, -1.5], [1.18, 0.05, 0.2], { a: '#b56d47', b: '#63509a' });
          for (const s of [-1, 1]) { kotak(k, [-1.0 + s * 0.58, 1.78, -1.52], [0.17, 1.15, 0.05], pal.koral, { jenis: 'kain' });
            bola(k, [-1.0 + s * 0.58, 1.32, -1.5], [0.09, 0.16, 0.04], pal.koral, { jenis: 'kain' }); }
          silinder(k, [-0.66, 1.17, -1.5], 0.055, 0.1, pal.mustar);
          for (let i = 0; i < 5; i++) bola(k, [-0.66 + Math.cos(i * 1.7) * 0.045, 1.3 + (i % 2) * 0.05, -1.5 + Math.sin(i * 1.7) * 0.03], [0.035, 0.06, 0.02], pal.daun[i % 3], { r: [0, 0, Math.cos(i * 1.7) * 0.7], jenis: 'daun', tebal: 2 });
          kotak(k, [-0.72, 0.004, -0.55], [0.95, 0.006, 1.15], { a: '#ffe9a8', b: '#8fa0e0' }, { r: [0, 0.32, 0], tebal: 0, jenis: 'nyala' });

          // counter: badan toska, pintu kabinet, gagang, meja kayu, backsplash ubin
          kotak(k, [-0.25, 0.38, -1.14], [3.25, 0.76, 0.52], pal.toska);
          kotak(k, [-0.25, 0.785, -1.12], [3.38, 0.05, 0.6], { a: '#c98a5a', b: '#6b5cb8' });
          for (let i = 0; i < 5; i++) { const x = -1.55 + i * 0.65;
            kotak(k, [x, 0.4, -0.865], [0.54, 0.62, 0.03], { a: '#2c979b', b: '#3a7fb0' });
            silinder(k, [x + 0.18, 0.62, -0.84], 0.014, 0.16, pal.mustar, { r: [0, 0, Math.PI / 2], jenis: 'logam' }); }
          for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++)
            kotak(k, [-1.66 + i * 0.4, 0.9 + j * 0.17, -1.585], [0.385, 0.155, 0.02], (i + j) % 2 ? pal.mustar : { a: '#7fc4bd', b: '#5a86c8' }, { tebal: 1.2, jenis: 'batu' });
          kotak(k, [-1.0, 0.8, -1.14], [0.62, 0.04, 0.4], pal.krem, { jenis: 'batu' });
          kotak(k, [-1.0, 0.795, -1.14], [0.52, 0.045, 0.31], { a: '#9db8b4', b: '#5a6ab8' }, { jenis: 'logam' });
          silinder(k, [-1.0, 0.95, -1.36], 0.022, 0.3, pal.jendela, { jenis: 'logam' });
          k.tambah(new THREE.TorusGeometry(0.11, 0.018, 6, 12, Math.PI), pal.jendela, { p: [-1.0, 1.1, -1.26], r: [0, Math.PI / 2, 0], tebal: 2.4, jenis: 'logam' });
          kotak(k, [-0.28, 0.815, -1.14], [0.55, 0.025, 0.44], pal.jendela, { jenis: 'logam' });
          for (const [dx, dz] of [[-0.13, -0.1], [0.13, -0.1], [-0.13, 0.11], [0.13, 0.11]])
            silinder(k, [-0.28 + dx, 0.832, -1.14 + dz], 0.075, 0.012, { a: '#3a2a4a', b: '#241a4a' }, { jenis: 'logam', tebal: 1.6 });
          bola(k, [-0.4, 0.9, -1.24], [0.085, 0.075, 0.085], pal.koral, { jenis: 'logam' });
          silinder(k, [-0.31, 0.95, -1.24], 0.016, 0.1, pal.koral, { r: [0, 0, -0.8], jenis: 'logam' });
          k.tambah(new THREE.TorusGeometry(0.055, 0.012, 6, 12, Math.PI), pal.jendela, { p: [-0.4, 0.97, -1.24], tebal: 2 });
          bola(k, [0.32, 0.85, -1.2], [0.17, 0.07, 0.17], pal.mustar);
          [[0.24, pal.koral], [0.36, pal.daun[1]], [0.3, pal.mustar]].forEach(([x, w], i) => bola(k, [x, 0.93 + (i === 2 ? 0.07 : 0), -1.2 + (i - 1) * 0.05], [0.055, 0.055, 0.055], w));
          kotak(k, [1.02, 1.0, -1.18], [0.34, 0.42, 0.1], pal.koral);
          kotak(k, [1.02, 1.05, -1.12], [0.26, 0.2, 0.02], pal.krem, { tebal: 1.6 });
          bola(k, [1.02, 1.06, -1.1], [0.07, 0.07, 0.015], pal.mustar, { tebal: 1.6 });
          for (const [x, w] of [[0.68, pal.krem], [0.82, pal.mustar]]) { silinder(k, [x, 0.9, -1.3], 0.055, 0.18, w, { jenis: 'batu' }); silinder(k, [x, 1.0, -1.3], 0.058, 0.03, pal.toska); }
          silinder(k, [0.55, 0.855, -0.98], 0.04, 0.09, pal.koral);
          for (const sx of [-1, 1]) kotak(k, [0.95 + sx * 0.605, 1.93, -1.48], [0.04, 0.62, 0.24], { a: '#b56d47', b: '#63509a' });
          for (const yy of [1.65, 1.94, 2.22]) kotak(k, [0.95, yy, -1.48], [1.25, 0.035, 0.24], { a: '#b56d47', b: '#63509a' });
          [[0.52, pal.koral], [0.78, pal.mustar], [1.08, pal.toska]].forEach(([x, w]) => silinder(k, [x, 1.76, -1.48], 0.06, 0.19, w, { jenis: 'batu' }));
          [[0.6, pal.krem], [0.92, pal.koral], [1.24, pal.mustar]].forEach(([x, w]) => kotak(k, [x, 2.06, -1.48], [0.15, 0.2, 0.14], w));
          for (let i = 0; i < 4; i++) { const x = 0.52 + i * 0.24;
            silinder(k, [x, 1.5, -1.42], 0.008, 0.16, pal.jendela, { jenis: 'logam', tebal: 1.6 });
            bola(k, [x, 1.38, -1.42], [0.045, 0.06, 0.018], pal.mustar, { jenis: 'logam' }); }
          kotak(k, [1.78, 0.95, -1.28], [0.68, 1.9, 0.58], { a: '#a8d8d2', b: '#6a86c8' }, { jenis: 'logam' });
          kotak(k, [1.78, 1.32, -0.98], [0.6, 0.03, 0.02], pal.jendela, { tebal: 1.4 });
          silinder(k, [1.52, 1.18, -0.96], 0.014, 0.3, pal.jendela, { jenis: 'logam' });
          kotak(k, [1.82, 1.55, -0.98], [0.24, 0.3, 0.015], pal.krem, { r: [0, 0, 0.06], tebal: 1.6 });
          for (const [x, y, w] of [[1.62, 1.72, pal.koral], [1.95, 1.66, pal.mustar], [1.7, 1.05, pal.toska]]) bola(k, [x, y, -0.97], [0.025, 0.025, 0.012], w, { tebal: 1.6 });
          silinder(k, [-2.12, 2.05, -0.7], 0.21, 0.025, pal.koral, { r: [0, 0, Math.PI / 2] });
          silinder(k, [-2.1, 2.05, -0.7], 0.19, 0.04, pal.krem, { r: [0, 0, Math.PI / 2] });
          kotak(k, [-2.07, 2.12, -0.7], [0.02, 0.13, 0.025], pal.jendela, { r: [0.5, 0, 0], tebal: 1.4 });
          kotak(k, [-2.07, 2.03, -0.63], [0.02, 0.025, 0.11], pal.jendela, { tebal: 1.4 });
          for (const [z, r] of [[-1.25, 0.14], [-0.95, 0.11]]) { silinder(k, [-2.1, 1.45, z], r, 0.03, pal.jendela, { r: [0, 0, Math.PI / 2], jenis: 'logam' });
            kotak(k, [-2.1, 1.45 + r + 0.07, z], [0.03, 0.16, 0.035], pal.jendela); }
          kotak(k, [1.55, 2.35, -1.58], [0.5, 0.38, 0.03], { a: '#b56d47', b: '#63509a' });
          kotak(k, [1.55, 2.35, -1.56], [0.42, 0.3, 0.02], pal.awan, { tebal: 1.2 });
          bola(k, [1.44, 2.44, -1.54], [0.06, 0.06, 0.012], pal.surya, { tebal: 1.2 });
          kotak(k, [-0.95, 0.11, -0.62], [0.44, 0.05, 0.34], pal.mustar);
          for (const s of [-1, 1]) kotak(k, [-0.95 + s * 0.18, 0.05, -0.62], [0.05, 0.1, 0.3], { a: '#b56d47', b: '#63509a' });
          silinder(k, [1.35, 0.035, -0.35], 0.13, 0.07, pal.toska);
          silinder(k, [1.35, 0.065, -0.35], 0.105, 0.03, pal.mustar);
          silinder(k, [-1.95, 0.75, -1.35], 0.018, 1.5, { a: '#b56d47', b: '#63509a' }, { r: [0, 0, 0.16] });
          kotak(k, [-2.07, 0.12, -1.35], [0.07, 0.26, 0.16], pal.mustar, { jenis: 'kain' });
          bohlam(k, { p: [0.05, 2.42, -0.35], r: 0.055, tali: 1.1, w: pal.toska, nyala: pal.lampu });
          for (const [x, z] of [[1.08, -0.28], [1.0, -0.12], [0.92, 0.03], [0.83, 0.17], [0.73, 0.29]])
            bola(k, [x, 0.016, z], [0.028, 0.017, 0.022], { a: '#8a4a1e', b: '#5a3a6a' }, { tebal: 1.6 });
        });
        S.langit();
        S.depan([{ jenis: 'pot', p: [1.78, 0, 1.35], s: 1.3 }, { jenis: 'sulur', p: [-1.62, 2.75, 1.05], s: 1.0 }]);

        // ---------- Benda cerita ----------
        const pemanggang = S.benda((k) => {
          kotak(k, [0, 0.09, 0], [0.34, 0.18, 0.22], pal.koral, { jenis: 'logam' });
          kotak(k, [0, 0.185, 0], [0.3, 0.025, 0.18], pal.jendela, { jenis: 'logam' });
          kotak(k, [0, 0.19, 0], [0.2, 0.02, 0.045], { a: '#2b1636', b: '#17123f' }, { tebal: 1.4 });
          bola(k, [-0.1, 0.09, 0.115], [0.028, 0.028, 0.014], pal.mustar, { jenis: 'logam' });
          silinder(k, [0.12, 0.07, 0.115], 0.02, 0.03, pal.krem, { r: [Math.PI / 2, 0, 0], jenis: 'logam' });
        }, { jari: 0.2 });
        pemanggang.position.copy(PEMANGGANG);
        const tuas = S.benda((k) => { kotak(k, [0, 0, 0], [0.05, 0.025, 0.03], pal.jendela); kotak(k, [-0.045, 0, 0], [0.05, 0.014, 0.014], pal.jendela); }, { jari: 0.04, penting: false });

        const roti = S.benda((k) => {
          kotak(k, [0, 0, 0], [0.17, 0.16, 0.045], { a: '#c97b3a', b: '#8a5a7a' }, { jenis: 'kain' });
          kotak(k, [0, 0.005, 0.012], [0.135, 0.125, 0.04], { a: '#f6cf86', b: '#c9a0c8' }, { jenis: 'kain' });
          bola(k, [0, 0.085, 0], [0.085, 0.045, 0.024], { a: '#c97b3a', b: '#8a5a7a' }, { jenis: 'kain' });
          bola(k, [0, 0.082, 0.012], [0.065, 0.034, 0.02], { a: '#f6cf86', b: '#c9a0c8' }, { jenis: 'kain' });
        }, { jari: 0.11 });
        const uap = [0, 1].map(() => S.benda((k) => bola(k, [0, 0, 0], [0.03, 0.045, 0.02], pal.awan, { tebal: 1.2 }), { jari: 0.05, penting: false }));

        const tas = S.benda((k) => {
          bolaHalus(k, [0, 0.32, 0], [0.27, 0.34, 0.2], { a: '#e8694a', b: '#d9506a' }, { jenis: 'kain' });
          bolaHalus(k, [0, 0.24, 0.16], [0.17, 0.2, 0.09], pal.mustar, { jenis: 'kain' });
          kotak(k, [0, 0.36, 0.245], [0.2, 0.035, 0.02], pal.jendela, { tebal: 1.8 });
          bolaHalus(k, [0, 0.6, 0.01], [0.2, 0.07, 0.15], { a: '#7a2f4a', b: '#3b2f78' }, { jenis: 'kain' });
          k.tambah(new THREE.TorusGeometry(0.19, 0.032, 8, 20), pal.toska, { p: [0, 0.63, 0.01], r: [Math.PI / 2 - 0.18, 0, 0], s: [1, 0.78, 1], tebal: 3.2, jenis: 'kain' });
          for (const s of [-1, 1]) k.tambah(new THREE.TorusGeometry(0.16, 0.028, 6, 14, Math.PI), pal.toska,
            { p: [s * 0.2, 0.42, -0.1], r: [0.25, s * 0.5, s * 1.25], tebal: 3, jenis: 'kain' });
          kotak(k, [0, 0.672, 0.185], [0.4, 0.022, 0.035], pal.jendela, { r: [0.1, 0, 0], tebal: 1.8 });
          for (let i = 0; i < 7; i++) kotak(k, [-0.18 + i * 0.06, 0.675, 0.187], [0.03, 0.03, 0.04], pal.krem, { tebal: 1 });
          bola(k, [-0.14, 0.48, 0.19], [0.045, 0.045, 0.02], pal.toska, { jenis: 'kain' });
        }, { jari: 0.34 });
        tas.position.copy(TAS);
        const ritsleting = S.benda((k) => {
          kotak(k, [0, 0, 0], [0.08, 0.05, 0.055], pal.mustar, { jenis: 'logam' });
          k.tambah(new THREE.TorusGeometry(0.04, 0.012, 6, 12), pal.jendela, { p: [0.01, -0.062, 0.025], r: [0.5, 0, 0.4], tebal: 2, jenis: 'logam' });
        }, { jari: 0.06 });

        const sisir = S.benda((k) => {
          kotak(k, [0, 0.035, 0], [0.16, 0.035, 0.018], pal.mustar, { jenis: 'logam' });
          for (let i = 0; i < 6; i++) kotak(k, [-0.066 + i * 0.026, -0.018, 0], [0.013, 0.075, 0.012], pal.mustar, { tebal: 1.6, jenis: 'logam' });
        }, { jari: 0.09 });

        const boot = S.benda((k) => {
          kotak(k, [0, 0.038, 0.04], [0.135, 0.076, 0.23], { a: '#d63a2e', b: '#c23a5e' }, { jenis: 'kain' });
          silinder(k, [0, 0.14, -0.02], 0.068, 0.18, { a: '#d63a2e', b: '#c23a5e' }, { jenis: 'kain' });
          kotak(k, [0, 0.012, 0.04], [0.14, 0.024, 0.24], pal.krem, { tebal: 2 });
        }, { jari: 0.1, penting: false });
        const sneaker = S.benda((k) => {
          kotak(k, [0, 0.036, 0.04], [0.135, 0.072, 0.23], pal.toska, { jenis: 'kain' });
          kotak(k, [0, 0.012, 0.04], [0.142, 0.026, 0.24], pal.krem, { tebal: 2 });
          for (let i = 0; i < 3; i++) kotak(k, [0, 0.068, 0.005 + i * 0.04], [0.06, 0.012, 0.018], pal.krem, { tebal: 1.2 });
        }, { jari: 0.1, penting: false });

        const remahJatuh = Array.from({ length: 8 }, (_, i) => ({
          g: S.benda((k) => bola(k, [0, 0, 0], [0.026, 0.018, 0.021], { a: '#8a4a1e', b: '#5a3a6a' }, { tebal: 1.4 }), { jari: 0.04, penting: false }),
          dari: V(0.42 + (i % 3) * 0.08, 0.7, 0.3), ke: V(0.38 + ((i * 37) % 38) / 100, 0.02, 0.52 + ((i * 53) % 26) / 100),
          t0: W.remah + i * 0.07 }));

        const ekor = Array.from({ length: 13 }, () => S.benda((k) =>
          bola(k, [0, 0, 0], [0.044, 0.044, 0.044], { a: '#fbeed2', b: '#aebcff' }), { jari: 0.05, penting: false }));
        const ekorUjung = S.benda((k) => bola(k, [0, 0, 0], [0.042, 0.042, 0.042], pal.koral), { jari: 0.05, penting: false });

        // ---------- Arsy ----------
        const loncat = (t) => { const u = clamp((t - 0.55) / 0.6); return (t > 0.55 && t < 1.15) ? 0.17 * 4 * u * (1 - u)
          : 0.045 * denyut(t, W.kepala + 0.05, 0.11); };
        const O = S.aktor('arsy', {
          jalan: jejakan(LANGKAH, { jarak: 0.075 }), loncat, bentur: [[W.mendarat, 0.07], [W.bersin, 0.05]],
          emosi: [[0, 'curiga'], [0.42, 'kaget'], [1.25, 'bangga'], [3.2, 'curiga'], [4.42, 'kaget'], [4.85, 'bangga'],
            [5.5, 'bangga'], [8.85, 'kaget'], [9.6, 'geram'], [11.15, 'kaget'], [11.8, 'cemberut'], [12.58, 'kaget'], [12.85, 'cemberut']],
          kunci: [[0, 0.3, { gy: 0.35, pitch: -0.16, yaw: -0.22, jong: 0.055, condong: 0.06 }],
            [0.55, 0.4, { gy: 0.5, pitch: -0.3, jong: -0.02, condong: -0.08 }],
            [W.mendarat, 0.3, { gy: -0.12, pitch: 0.14, jong: 0.1, condong: 0.16, yaw: -0.05 }],
            [1.65, 0.5, { gy: 0.05, pitch: -0.06, jong: 0, condong: -0.05, yaw: 0.18 }],
            [3.15, 0.45, { gy: -0.5, pitch: 0.34, condong: 0.3, jong: 0.07, yaw: 0 }],
            [4.38, 0.22, { pitch: 0.2, condong: 0.16, gy: -0.35 }],
            [4.68, 0.3, { pitch: 0.4, condong: 0.34, jong: 0.09, gy: -0.55 }],
            [5.25, 0.5, { gy: 0.22, pitch: -0.1, condong: -0.04, jong: 0, yaw: -0.28 }],
            [8.8, 0.35, { gy: -0.32, pitch: 0.26, condong: 0.16, yaw: 0.22, jong: 0.04 }],
            [9.55, 0.5, { gy: -0.48, pitch: 0.38, condong: 0.32, jong: 0.15, yaw: 0.05 }],
            [11.12, 0.38, { gy: 0.12, pitch: -0.14, condong: -0.07, jong: 0.02, yaw: 0 }],
            [11.75, 0.65, { gy: -0.18, pitch: -0.24, condong: -0.11, roll: 0.07 }],
            [W.bersin, 0.16, { pitch: 0.32, condong: 0.24, jong: 0.11, gy: -0.42, roll: 0 }],
            [12.82, 0.18, { pitch: 0.04, condong: 0.02, jong: 0.02, gy: -0.05 }]] });

        // ---------- Kucing (engine kehidupan + jalur lari) ----------
        const K = kucing(S.T, { a: '#fbeed2', b: '#aebcff' }, { a: '#e8694a', b: '#7a63b8' });
        K.g.scale.setScalar(1.5); S.tambah(K);
        const jalur = lariKucing([
          { t: 0, p: V(1.1, 0.8, -1.32), duduk: 1, a: 0.15, lihat: V(0.5, 0.7, 0.1) },
          { t: W.endus, p: V(1.1, 0.8, -1.32), duduk: 1, lihat: V(0.5, 0.7, 0.1) },
          { t: W.turun, p: V(1.26, 0.8, -1.1), duduk: 0, lihat: V(0.9, 0.05, -0.4) },
          { t: 6.35, p: V(1.0, 0, -0.44), loncat: 0.3, lihat: V(0.87, 0.02, -0.27) },
          { t: 7.05, p: V(0.9, 0, -0.14), lihat: V(0.84, 0.02, 0.06) },
          { t: 7.6, p: V(0.84, 0, 0.08), lihat: V(0.62, 0.35, 0.08) },
          { t: W.cakar, p: V(0.8, 0, 0.12), lihat: MULUT },
          { t: W.masuk, p: V(0.52, 0.5, 0.04), loncat: 0.3, lihat: MULUT }], { skala: 1.5 });

        // ---------- Gerak benda & tangan (satu sumber waktu W) ----------
        const tangkapDi = V(-0.52, 1.2, 0.0);
        let cacheT = NaN, cachePos = {};
        const sekali = (nama, f) => (t) => { if (t !== cacheT) { cacheT = t; cachePos = {}; } return cachePos[nama] ??= f(t); };
        const rotiPos = sekali('roti', (t) => {
          if (t < W.pop) return V(PEMANGGANG.x + (t > 0.18 ? 0.006 * Math.sin(t * 90) : 0), 0.93, PEMANGGANG.z);
          if (t < W.tangkap) { const u = (t - W.pop) / (W.tangkap - W.pop);
            const p = campur3(V(PEMANGGANG.x, 0.98, PEMANGGANG.z), tangkapDi, u); p.y += 0.52 * 4 * u * (1 - u) * 0.62; return p; }
          const pegangDi = O.gantung(t, [0, 0.0, 0.36]);
          if (t < 1.25) return campur3(tangkapDi, pegangDi, halus(t, W.tangkap, 1.25));
          if (t < W.jejal) return pegangDi;
          let p = campur3(pegangDi, V(MULUT.x, 0.72, MULUT.z), halus(t, W.jejal, 4.05));
          if (t >= 4.05) {
            const y = t < 4.35 ? lerp(0.72, 0.56, halus(t, 4.05, 4.35))
              : t < 4.62 ? lerp(0.56, 0.74, halus(t, 4.35, 4.58))
              : lerp(0.74, 0.685, halus(t, 4.62, 4.98));
            p = V(MULUT.x - 0.09, y + 0.012 * Math.sin(t * 7) * halus(t, 9.4, 10), MULUT.z + 0.03); }
          return p;
        });
        const ritsPos = sekali('rits', (t) => { const u = halus(t, W.ritsleting, 11.05);
          return V(lerp(0.3, 0.455, u) + 0.008 * Math.sin(t * 26) * halus(t, 10.6, 11) * (1 - halus(t, 11.05, 11.3)),
            0.69 + 0.02 * u, 0.25); });
        const hidung = sekali('hidung', (t) => O.gantung(t, [0.0, 0.115, 0.28]));

        O.tangan = [-1, 1].map((s) => (t) => {
          const bangga = t > 5.2 && t < 8.7;
          const bebas = O.bebas(t, s, { tangan: bangga ? 'kepal' : 'terbuka',
            lengan: bangga ? [-0.15, 2.15, 0.85] : undefined });
          let h = bebas;
          const wRoti = halus(t, 0.45, 0.9) * (1 - halus(t, 4.98, 5.28));
          if (wRoti > 0.001) { const tekan = halus(t, 4.3, 4.65);
            h = S.campurTangan(h, S.pegang(O, t, s, { p: S.geser(O, t, rotiPos(t), s * lerp(0.09, 0.045, tekan), lerp(0, 0.1, tekan), 0.01),
              r: 0.02, dari: [-s, 0.15, 0.1], arah: [0, 0.35, 1], lekuk: 0.75, buka: 0.25 }), wRoti); }
          const wTas = halus(t, 9.3, 9.62) * (1 - halus(t, W.ekor, 11.42));
          if (wTas > 0.001) h = S.campurTangan(h, s > 0
            ? S.pegang(O, t, s, { p: ritsPos(t), r: 0.018, dari: [0, 1, 0.25], arah: [0.7, 0.1, 0.6], lekuk: 1.0, buka: 0.1 })
            : S.pegang(O, t, s, { p: V(0.31, 0.6, 0.22), r: 0.05, dari: [-0.4, 0.6, 0.4], arah: [0.4, -0.2, 0.8], lekuk: 0.7, buka: 0.35 }), wTas);
          const wMuka = halus(t, 11.42, 11.85);
          if (wMuka > 0.001) h = S.campurTangan(h, S.pegang(O, t, s, { p: O.gantung(t, [s * 0.055, 0.2, 0.24]), r: 0.015,
            dari: [-s * 0.6, 0.3, 0.5], arah: [0, 1, 0.35], lekuk: 1.15, buka: 0.05 }), wMuka);
          return h;
        });

        const ANGIN = V(0.12, 0, 0.04), SOROT = V(0, 0.8, 0);
        const LAMPU = [{ p: V(0.05, 2.36, 0.15), warna: '#ffd98a', kuat: 0.75 }];
        const HENTAK = [[W.pop, 0.5], [W.mendarat, 0.7], [W.masuk, 0.8], [W.bersin, 0.6]];
        return (t) => {
          S.info.angin = ANGIN; S.info.mendung = 0.05;
          S.T.sorot(SOROT);
          S.T.lampuTetap(LAMPU);
          S.info.hentak = HENTAK;
          tuas.position.set(PEMANGGANG.x + 0.2, PEMANGGANG.y + lerp(0.05, 0.13, halus(t, W.pop, W.pop + 0.08)), PEMANGGANG.z + 0.02);
          pemanggang.rotation.z = 0.02 * Math.sin(t * 70) * denyut(t, W.pop + 0.05, 0.12);
          const rp = rotiPos(t); roti.position.copy(rp);
          const terbang = halus(t, W.pop, W.pop + 0.05) * (1 - halus(t, W.tangkap - 0.08, W.tangkap + 0.15));
          roti.rotation.set(terbang * (t - W.pop) * 9, lerp(0, O.P(t).hadap, halus(t, W.tangkap, 1.3)) + (t > 4.05 ? 0.5 : 0),
            terbang * 0.6 * Math.sin((t - W.pop) * 12) + (t > 4.05 ? 0.35 : 0.06 * Math.sin(t * 3)));
          uap.forEach((g, i) => { const u = ((t * 0.55 + i / 2) % 1), hidupUap = halus(t, 0.9, 1.3) * (1 - halus(t, 3.9, 4.3)) + 0.5 * halus(t, 9.5, 10.2);
            g.position.set(rp.x + 0.03 * Math.sin(t * 4 + i * 2.1), rp.y + 0.12 + u * 0.22, rp.z);
            g.scale.setScalar(Math.max(0.001, hidupUap * (0.6 + u))); g.visible = hidupUap > 0.03; });
          const q = 0.9 * denyut(t, 4.3, 0.14) + 0.7 * denyut(t, 4.95, 0.14) + 1.1 * denyut(t, W.masuk + 0.08, 0.18) + 0.8 * denyut(t, W.kepala, 0.16);
          tas.scale.set(1 + 0.05 * q, 1 - 0.08 * q, 1 + 0.05 * q);
          tas.rotation.z = 0.05 * Math.sin((t - W.masuk) * 16) * Math.exp(-Math.max(0, t - W.masuk) * 2.2) * halus(t, W.masuk, W.masuk + 0.05)
            + 0.03 * Math.sin((t - W.kepala) * 18) * Math.exp(-Math.max(0, t - W.kepala) * 2.5) * halus(t, W.kepala, W.kepala + 0.05);
          ritsleting.position.copy(ritsPos(t)); ritsleting.rotation.z = -0.25 * halus(t, W.ritsleting, 11);
          sisir.position.copy(O.gantung(t, [0.1, 0.4, -0.06]));
          sisir.rotation.set(-0.35, O.P(t).hadap + 0.5, 0.55 + 0.08 * Math.sin(t * 5) * denyut(t, W.mendarat, 0.3));
          const kaki = O.Jl.kaki(t);
          [[boot, kaki[0]], [sneaker, kaki[1]]].forEach(([g, f]) => {
            g.position.set(f.p.x, f.p.y + loncat(t) + 0.004, f.p.z); g.rotation.y = f.arah; });
          for (const r of remahJatuh) { const u = clamp((t - r.t0) / 0.45);
            r.g.position.copy(campur3(r.dari, r.ke, u)); r.g.position.y = lerp(r.dari.y, r.ke.y, u * u);
            r.g.visible = t >= r.t0; }
          if (t <= W.masuk) { const d = jalur.di(t);
            if (t > 6.3 && t < 7.95) d.kepala = [d.kepala[0], d.kepala[1] + 0.32 + 0.13 * Math.sin(t * 11)];
            if (t > W.cakar - 0.22 && t <= W.cakar) d.p.y -= 0.035 * halus(t, W.cakar - 0.22, W.cakar);
            K.set(d);
          } else { const tenggelam = halus(t, W.masuk, 8.98), sembul = halus(t, 9.05, W.kepala);
            const y = lerp(0.5, 0.14, tenggelam) + 0.2 * sembul + 0.012 * Math.sin(t * 6) * sembul;
            K.set({ p: V(TAS.x + 0.03, y, TAS.z - 0.05), hadap: 0.55 + 0.14 * Math.sin(t * 1.7) * sembul,
              duduk: sembul, kepala: [0.35 * Math.sin(t * 2.3) * sembul,
                -0.12 + 0.3 * denyut(t, 10.2, 0.5) + 0.18 * Math.sin(t * 9) * halus(t, 9.6, 10.4) * (1 - halus(t, 11.4, 12))], t }); }
          const ekorKeluar = halus(t, 10.35, W.ekor);
          const pangkal = V(TAS.x + 0.2, 0.58, TAS.z + 0.05);
          const ujung = campur3(pangkal.clone().add(V(0.05, -0.05, 0.05)),
            hidung(t).clone().add(V(0.015 * Math.sin(t * 13), 0.012 * Math.sin(t * 17), 0.02)), ekorKeluar);
          ekor.forEach((g, i) => { const u = (i + 1) / (ekor.length + 1);
            const p = campur3(pangkal, ujung, u); p.y += Math.sin(u * Math.PI) * 0.17 * ekorKeluar + 0.02 * Math.sin(t * 9 - i);
            p.x += Math.sin(u * Math.PI) * 0.1 * ekorKeluar;
            g.position.copy(p); g.scale.setScalar(Math.max(0.001, ekorKeluar * (1 - u * 0.25))); g.visible = ekorKeluar > 0.02; });
          ekorUjung.position.copy(ujung); ekorUjung.visible = ekorKeluar > 0.02;
          ekorUjung.scale.setScalar(Math.max(0.001, ekorKeluar));
        };
      },
      kamera: {
        s090: { ukuran: 'sedang', dalam: [0, 3.0], aset: ['arsy', 'roti-panggang', 'pemanggang', 'tas', 'sisir'],
          di: () => ({ pos: V(0.85, 1.5, 3.4), lihat: V(-0.3, 0.92, -0.5), fov: 35 }) },
        s100: { ukuran: 'dekat', dalam: [3.0, 5.0], aset: ['arsy', 'roti-panggang', 'tas'],
          di: () => ({ pos: V(1.42, 1.18, 1.95), lihat: V(0.3, 0.62, 0.02), fov: 34 }) },
        s110: { ukuran: 'luas', dalam: [5.0, 9.0], aset: ['arsy', 'tas', 'kucing', 'roti-panggang'],
          di: () => ({ pos: V(-0.35, 1.62, 3.65), lihat: V(0.32, 0.68, -0.55), fov: 36 }) },
        s120: { ukuran: 'dekat', dalam: [9.0, 13.0], aset: ['arsy', 'tas', 'kucing', 'roti-panggang'],
          di: () => ({ pos: V(1.58, 1.1, 2.12), lihat: V(0.3, 0.72, 0.05), fov: 34 }) } } } }
});
