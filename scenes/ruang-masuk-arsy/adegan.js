// ruang-masuk-arsy — episode "this-is-arsy", dibangun dari nol dari naskah-shot.md.
// DENAH (meter, y ke atas, hadap 0 = +z ke kamera, PI/2 = +x):
//   Kejadian terpenting di dekat (0,0,0.3): Arsy + tas di karpet tengah ruang masuk pagi.
//   Dinding belakang z=-1.7: cermin oval kiri (-1.55), jendela cahaya (-0.5), papan gantungan
//   kunci terlihat (0.15, di samping pintu — tanam gag kunci tertinggal), pintu depan toska
//   berjendela bundar (0.45..1.4), rak sepatu kanan (1.95). Dinding samping x=+-2.6,
//   lantai papan sampai z=3.2, kusen+tanaman+gantungan mantel di foreground tepi gambar.
//   Arsy bergerak: tengah -> tas (jepit catatan) -> lempar benda -> pop isi tas -> rak sepatu
//   kanan -> lirik kamera -> cermin kiri (sisir tersangkut). Lakon berangkat: menyeret tas
//   raksasa dari kiri ke gagang pintu, kunci tetap bergoyang di gantungannya.
//   Kamera selalu di sisi +z (sisi terbuka ruangan), sudut berubah tiap shot.
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, clamp, lerp } from '../../engine/core/util.js';
import { lantai, dinding, papan, meja, bangku, rak, bohlam } from '../../engine/world/perangkat.js';
import { berdiri, susunLangkah, jejakan } from '../../engine/motion/jalan.js';
import { halus } from '../../engine/motion/membal.js';

const seg = (t, a, b) => halus(t, a, b);
const denyut = (t, t0, lama = 0.5) => { const u = (t - t0) / lama; return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI) * (1 - u * 0.35); };
const busur = (p0, p1, h, u) => p0.clone().lerp(p1, u).add(V(0, h * 4 * u * (1 - u), 0));

// ---------- huruf geometri sederhana (garis batang) untuk catatan misi ----------
const GARIS_HURUF = {
  O: [[[.18, 0], [.82, 0], [1, .28], [1, .72], [.82, 1], [.18, 1], [0, .72], [0, .28], [.18, 0]]],
  U: [[[0, 1], [0, .22], [.22, 0], [.78, 0], [1, .22], [1, 1]]],
  T: [[[0, 1], [1, 1]], [[.5, 1], [.5, 0]]],
  S: [[[.92, .84], [.62, 1], [.24, .96], [.04, .72], [.18, .56], [.8, .44], [.96, .24], [.72, .02], [.14, .04]]],
  I: [[[.5, 0], [.5, 1]], [[.18, 1], [.82, 1]], [[.18, 0], [.82, 0]]],
  D: [[[.12, 0], [.12, 1]], [[.12, 1], [.58, 1], [.96, .68], [.96, .32], [.58, 0], [.12, 0]]],
  E: [[[.88, 1], [.12, 1], [.12, 0], [.88, 0]], [[.12, .52], [.72, .52]]],
  A: [[[0, 0], [.5, 1], [1, 0]], [[.23, .38], [.77, .38]]],
  L: [[[.16, 1], [.16, 0], [.92, 0]]],
  N: [[[.1, 0], [.1, 1], [.9, 0], [.9, 1]]],
  M: [[[.04, 0], [.04, 1], [.5, .42], [.96, 1], [.96, 0]]],
  '.': [[[.42, .02], [.58, .02], [.58, .16], [.42, .16], [.42, .02]]],
};
function tulisBaris(k, teks, lebar, tinggi, w) {
  const n = teks.length, sel = lebar / n, lw = sel * 0.72, tebal = tinggi * 0.16;
  [...teks].forEach((ch, i) => {
    if (ch === ' ') return;
    const x0 = -lebar / 2 + i * sel + (sel - lw) / 2;
    for (const jalur of GARIS_HURUF[ch] ?? [])
      for (let j = 0; j + 1 < jalur.length; j++) {
        const [ax, ay] = jalur[j], [bx, by] = jalur[j + 1];
        const dx = (bx - ax) * lw, dy = (by - ay) * tinggi, L = Math.hypot(dx, dy);
        if (L < 1e-4) continue;
        k.tambah(new THREE.BoxGeometry(L + tebal * 0.7, tebal, 0.008), w,
          { p: [x0 + (ax * lw + bx * lw) / 2, -tinggi / 2 + (ay + by) / 2 * tinggi, 0],
            r: [0, 0, Math.atan2(dy, dx)], tebal: 0 });
      }
  });
}

// ---------- set ruang masuk pagi (dipakai dua lakon, dibangun baru tiap lakon) ----------
function bangunSet(S) {
  const pal = S.pal;
  const dindingW = { a: '#f6d7ae', b: '#7d86c8' }, panelW = { a: '#eeb98a', b: '#6670b8' };
  const kayu = { a: '#a05c38', b: '#4c4478' }, kayuTua = { a: '#7c452a', b: '#3c3666' };
  const langitPagi = { a: '#fff0c2', b: '#ffd98a' }, kaca = { a: '#ffe9b8', b: '#8fa0e0' };
  S.langit();
  S.set((k) => {
    lantai(k, { x0: -2.7, x1: 2.7, z0: -1.8, z1: 3.4, w: pal.ubin[0], garis: 0.42, w2: kayu });
    for (let i = 0; i < 7; i++) papan(k, { p: [-2.7 + i * 0.42, 0.002, 0.8], u: [0.02, 0.004, 5.2], w: kayu, jenis: 'kayu' });
    k.tambah(new THREE.CylinderGeometry(1, 1, 0.018, 12), pal.koral, { p: [0.05, 0.009, 0.45], s: [1.25, 1, 0.85], tebal: 2.2, jenis: 'kain' });
    k.tambah(new THREE.CylinderGeometry(1, 1, 0.02, 12), pal.mustar, { p: [0.05, 0.011, 0.45], s: [1.02, 1, 0.66], tebal: 1.6, jenis: 'kain' });
    k.tambah(new THREE.CylinderGeometry(1, 1, 0.022, 12), { a: '#fbeed2', b: '#8fa0e0' }, { p: [0.05, 0.013, 0.45], s: [0.8, 1, 0.5], tebal: 1.4, jenis: 'kain' });
    papan(k, { p: [-0.15, 0.016, -0.55], u: [0.95, 0.006, 1.9], r: [0, 0.32, 0], w: { a: '#ffedb0', b: '#5b57b5' }, jenis: 'nyala' });

    dinding(k, { dari: [-2.7, -1.7], ke: [2.7, -1.7], tinggi: 4.4, w: dindingW, bingkai: pal.toska,
      bukaan: [{ dari: 1.85, sampai: 2.55, bawah: 0.95, atas: 2.4 }, { dari: 3.15, sampai: 4.1, bawah: 0, atas: 2.18 }] });
    dinding(k, { dari: [-2.7, -1.7], ke: [-2.7, 3.0], tinggi: 4.4, w: panelW });
    dinding(k, { dari: [2.7, -1.7], ke: [2.7, 3.0], tinggi: 4.4, w: panelW });
    for (const [cx, cw] of [[-1.125, 3.15], [2.05, 1.3]]) {
      papan(k, { p: [cx, 0.42, -1.63], u: [cw, 0.84, 0.04], w: pal.toska, jenis: 'kayu' });
      papan(k, { p: [cx, 0.86, -1.615], u: [cw, 0.05, 0.06], w: pal.mustar, jenis: 'kayu' });
      papan(k, { p: [cx, 0.05, -1.615], u: [cw, 0.1, 0.06], w: kayuTua, jenis: 'kayu' });
    }
    for (const x of [-2.15, -1.55, 1.95]) papan(k, { p: [x, 2.85, -1.64], u: [0.72, 0.95, 0.03], w: panelW, jenis: 'batu' });
    papan(k, { p: [0, 3.28, -0.4], u: [5.5, 0.16, 0.2], w: kayuTua, jenis: 'kayu' });
    papan(k, { p: [0, 3.28, 1.5], u: [5.5, 0.16, 0.2], w: kayuTua, jenis: 'kayu' });

    // jendela cahaya pagi
    papan(k, { p: [-0.5, 1.675, -1.86], u: [0.78, 1.52, 0.03], w: langitPagi, jenis: 'nyala' });
    k.tambah(new THREE.CircleGeometry(0.17, 24), pal.surya, { p: [-0.68, 2.05, -1.84], tebal: 0, jenis: 'nyala' });
    k.tambah(new THREE.SphereGeometry(0.55, 14, 10), pal.daun[1], { p: [-0.85, 0.78, -1.85], s: [1.3, 0.55, 0.2], tebal: 1.4, jenis: 'daun' });
    k.tambah(new THREE.SphereGeometry(0.45, 14, 10), pal.daun[0], { p: [-0.1, 0.72, -1.85], s: [1.2, 0.5, 0.2], tebal: 1.4, jenis: 'daun' });
    papan(k, { p: [-0.5, 1.675, -1.7], u: [0.05, 1.45, 0.05], w: kayu, jenis: 'kayu' });
    papan(k, { p: [-0.5, 1.675, -1.7], u: [0.7, 0.05, 0.05], w: kayu, jenis: 'kayu' });
    for (const s of [-1, 1]) {
      papan(k, { p: [-0.5 + s * 0.44, 1.78, -1.58], u: [0.17, 1.35, 0.05], r: [0, 0, s * 0.06], w: pal.koral, jenis: 'kain' });
      papan(k, { p: [-0.5 + s * 0.44, 1.2, -1.56], u: [0.19, 0.07, 0.06], w: pal.mustar, jenis: 'kain' });
    }
    k.tambah(new THREE.CylinderGeometry(0.008, 0.008, 1.15, 8), kayuTua, { p: [-0.5, 2.5, -1.56], r: [0, 0, Math.PI / 2], tebal: 1.6 });
    meja(k, { p: [-0.5, 0, -1.45], u: [0.85, 0.06, 0.22], w: kayu, w2: kayuTua });
    k.tambah(new THREE.CylinderGeometry(0.07, 0.055, 0.11, 12), pal.koral, { p: [-0.72, 1.0, -1.45], tebal: 2.4 });
    k.tambah(new THREE.SphereGeometry(0.11, 12, 9), pal.daun[0], { p: [-0.72, 1.14, -1.45], s: [1, 0.8, 1], tebal: 2.2, jenis: 'daun' });

    // pintu depan toska + jendela bundar + gagang
    const pintuX = 0.925;
    papan(k, { p: [pintuX, 1.09, -1.72], u: [0.95, 2.18, 0.07], w: pal.toska, jenis: 'kayu' });
    papan(k, { p: [pintuX, 1.09, -1.675], u: [0.99, 2.22, 0.02], w: { a: '#1f6f6d', b: '#2c5f96' }, jenis: 'kayu' });
    for (const [py, ph] of [[0.52, 0.78], [1.28, 0.42]]) {
      papan(k, { p: [pintuX, py, -1.655], u: [0.66, ph, 0.025], w: { a: '#35a3a0', b: '#478fc0' }, jenis: 'kayu' });
      papan(k, { p: [pintuX, py, -1.64], u: [0.54, ph - 0.14, 0.02], w: pal.toska, jenis: 'kayu' });
    }
    k.tambah(new THREE.TorusGeometry(0.21, 0.035, 8, 22), pal.mustar, { p: [pintuX, 1.72, -1.64], tebal: 2.8, jenis: 'kayu' });
    k.tambah(new THREE.CircleGeometry(0.2, 24), kaca, { p: [pintuX, 1.72, -1.665], tebal: 0, jenis: 'nyala' });
    papan(k, { p: [pintuX, 1.72, -1.65], u: [0.4, 0.03, 0.02], w: pal.mustar, jenis: 'kayu' });
    papan(k, { p: [pintuX, 1.72, -1.65], u: [0.03, 0.4, 0.02], w: pal.mustar, jenis: 'kayu' });
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2;
      k.tambah(new THREE.SphereGeometry(0.045, 9, 7), pal.daun[i % 3],
        { p: [pintuX + Math.cos(a) * 0.27, 1.72 + Math.sin(a) * 0.27, -1.62], s: [1, 0.75, 0.6], tebal: 1.8, jenis: 'daun' }); }
    k.tambah(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12), pal.mustar, { p: [0.58, 1.02, -1.63], r: [Math.PI / 2, 0, 0], tebal: 2.4, jenis: 'logam' });
    papan(k, { p: [0.66, 1.02, -1.6], u: [0.17, 0.032, 0.032], r: [0, 0, -0.1], w: pal.mustar, jenis: 'logam' });
    k.tambah(new THREE.SphereGeometry(0.026, 12, 9), pal.mustar, { p: [0.58, 0.9, -1.63], tebal: 2, jenis: 'logam' });
    for (const hy of [0.35, 1.05, 1.85]) papan(k, { p: [1.38, hy, -1.64], u: [0.05, 0.14, 0.03], w: kayuTua, jenis: 'logam' });
    papan(k, { p: [pintuX, 0.24, -1.645], u: [0.4, 0.07, 0.025], w: pal.mustar, jenis: 'logam' });
    papan(k, { p: [pintuX, 0.012, -1.28], u: [1.05, 0.024, 0.5], w: { a: '#8a5a3a', b: '#4c4478' }, jenis: 'kain' });
    papan(k, { p: [pintuX, 0.026, -1.28], u: [0.9, 0.006, 0.36], w: pal.koral, jenis: 'kain' });

    // papan gantungan kunci DI SAMPING pintu (kunci utama = benda bergerak)
    papan(k, { p: [0.15, 1.52, -1.63], u: [0.44, 0.34, 0.04], w: kayu, jenis: 'kayu' });
    papan(k, { p: [0.15, 1.52, -1.605], u: [0.38, 0.28, 0.02], w: pal.krem, jenis: 'kayu' });
    papan(k, { p: [0.15, 1.635, -1.59], u: [0.2, 0.045, 0.015], w: pal.koral, jenis: 'kayu' });
    papan(k, { p: [0.15, 1.575, -1.59], u: [0.13, 0.08, 0.015], w: pal.mustar, jenis: 'kayu' });
    for (const hx of [0.0, 0.15, 0.3]) {
      k.tambah(new THREE.CylinderGeometry(0.011, 0.011, 0.09, 8), kayuTua, { p: [hx, 1.46, -1.56], r: [1.1, 0, 0], tebal: 1.8, jenis: 'logam' });
      k.tambah(new THREE.SphereGeometry(0.02, 10, 8), pal.koral, { p: [hx, 1.435, -1.525], tebal: 1.8 });
    }
    for (const [hx, w] of [[0.0, { a: '#7a8a86', b: '#4c5a96' }], [0.3, { a: '#9a7a6a', b: '#5c5486' }]]) {
      k.tambah(new THREE.TorusGeometry(0.032, 0.008, 8, 20), w, { p: [hx, 1.4, -1.55], tebal: 1.8, jenis: 'logam' });
      papan(k, { p: [hx, 1.3, -1.55], u: [0.022, 0.13, 0.012], w, jenis: 'logam' });
      papan(k, { p: [hx + 0.02, 1.26, -1.55], u: [0.035, 0.02, 0.012], w, jenis: 'logam' });
    }

    // cermin oval + konsol
    k.tambah(new THREE.TorusGeometry(0.34, 0.04, 8, 22), pal.mustar, { p: [-1.55, 1.5, -1.62], s: [0.82, 1.18, 1], tebal: 2.8, jenis: 'kayu' });
    k.tambah(new THREE.CircleGeometry(0.33, 24), { a: '#cfe8dd', b: '#5b6fc0' }, { p: [-1.55, 1.5, -1.645], s: [0.82, 1.18, 1], tebal: 0, jenis: 'logam' });
    papan(k, { p: [-1.66, 1.62, -1.63], u: [0.07, 0.55, 0.012], r: [0, 0, 0.5], w: { a: '#fff6de', b: '#8fa0e0' }, jenis: 'nyala' });
    papan(k, { p: [-1.42, 1.34, -1.63], u: [0.05, 0.4, 0.012], r: [0, 0, 0.5], w: { a: '#fff6de', b: '#8fa0e0' }, jenis: 'nyala' });
    meja(k, { p: [-1.55, 0, -1.42], u: [0.95, 0.62, 0.34], w: kayu, w2: kayuTua });
    k.tambah(new THREE.CylinderGeometry(0.11, 0.07, 0.06, 12), pal.toska, { p: [-1.78, 0.65, -1.42], tebal: 2.4 });
    papan(k, { p: [-1.36, 0.635, -1.4], u: [0.24, 0.015, 0.16], r: [0, 0.3, 0], w: pal.krem, jenis: 'kain' });
    papan(k, { p: [-1.34, 0.65, -1.41], u: [0.22, 0.015, 0.15], r: [0, -0.15, 0], w: pal.mustar, jenis: 'kain' });
    k.tambah(new THREE.CylinderGeometry(0.045, 0.06, 0.17, 12), pal.koral, { p: [-1.12, 0.71, -1.45], tebal: 2.4 });
    for (let i = 0; i < 5; i++) k.tambah(new THREE.SphereGeometry(0.04, 9, 7), i % 2 ? pal.koral : pal.mustar,
      { p: [-1.12 + Math.cos(i * 1.7) * 0.07, 0.86 + (i % 3) * 0.05, -1.45 + Math.sin(i * 1.7) * 0.05], tebal: 1.8, jenis: 'daun' });

    // rak sepatu + pasangan diam + bangku
    rak(k, { p: [2.02, 0, -1.42], u: [0.95, 0.78, 0.34], tingkat: 3, w: kayu, isi: [], benih: 7 });
    const sepatuDiam = (x, y, w, boot = false) => { for (const s of [-1, 1]) {
      papan(k, { p: [x + s * 0.075, y + 0.02, -1.4], u: [0.11, 0.04, 0.27], w: pal.krem, jenis: 'kain' });
      papan(k, { p: [x + s * 0.075, y + 0.075, -1.42], u: [0.105, 0.075, 0.24], w, jenis: 'kain' });
      if (boot) k.tambah(new THREE.CylinderGeometry(0.055, 0.06, 0.17, 12), w, { p: [x + s * 0.075, y + 0.17, -1.5], tebal: 2.4, jenis: 'kain' });
    } };
    sepatuDiam(1.82, 0.56, pal.mustar); sepatuDiam(2.24, 0.56, pal.koral, true);
    sepatuDiam(1.82, 0.3, pal.toska); sepatuDiam(2.24, 0.3, { a: '#7a4a8c', b: '#4c4478' });
    sepatuDiam(2.24, 0.045, pal.koral);
    bangku(k, { p: [2.38, 0, 0.95], panjang: 0.62, tinggi: 0.34, lebar: 0.3, w: kayu, r: 1.35 });

    // gantungan topi/mantel dinding kiri, ember payung, lukisan, jam, bendera, lampu
    papan(k, { p: [-2.62, 1.72, -0.5], u: [0.05, 0.09, 1.5], w: kayu, jenis: 'kayu' });
    for (const [hz, w, r] of [[-1.05, pal.koral, 0.16], [-0.55, pal.mustar, 0.13], [-0.05, pal.toska, 0.15]]) {
      k.tambah(new THREE.CylinderGeometry(r, r * 1.05, 0.035, 12), w, { p: [-2.52, 1.6, hz], r: [0.25, 0, 0.35], tebal: 2.2, jenis: 'kain' });
      k.tambah(new THREE.SphereGeometry(r * 0.62, 14, 10), w, { p: [-2.52, 1.65, hz], s: [1, 0.65, 1], tebal: 2.2, jenis: 'kain' });
    }
    papan(k, { p: [-2.55, 1.22, 0.42], u: [0.07, 0.85, 0.3], r: [0, 0, 0.05], w: pal.koral, jenis: 'kain' });
    papan(k, { p: [-2.55, 0.82, 0.42], u: [0.07, 0.1, 0.34], w: pal.mustar, jenis: 'kain' });
    k.tambah(new THREE.CylinderGeometry(0.14, 0.11, 0.42, 12, 1, true), pal.toska, { p: [-2.28, 0.21, -1.35], tebal: 2.4, jenis: 'logam' });
    k.tambah(new THREE.ConeGeometry(0.07, 0.62, 12), pal.mustar, { p: [-2.3, 0.68, -1.37], r: [0.1, 0, 0.12], tebal: 2.4, jenis: 'kain' });
    k.tambah(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8), kayuTua, { p: [-2.22, 0.72, -1.3], r: [-0.14, 0, -0.1], tebal: 1.8 });
    for (const [x, y, w] of [[-2.15, 2.85, pal.toska], [1.95, 2.85, pal.koral]]) {
      papan(k, { p: [x, y, -1.62], u: [0.56, 0.72, 0.03], w: kayuTua, jenis: 'kayu' });
      papan(k, { p: [x, y, -1.6], u: [0.46, 0.62, 0.02], w: pal.krem, jenis: 'kain' });
      k.tambah(new THREE.CircleGeometry(0.11, 20), pal.surya, { p: [x - 0.1, y + 0.16, -1.585], tebal: 0, jenis: 'nyala' });
      k.tambah(new THREE.SphereGeometry(0.2, 14, 10), w, { p: [x + 0.05, y - 0.22, -1.585], s: [1.3, 0.55, 0.15], tebal: 1.4, jenis: 'daun' });
    }
    k.tambah(new THREE.TorusGeometry(0.17, 0.028, 8, 22), kayuTua, { p: [-1.55, 2.72, -1.62], tebal: 2.4, jenis: 'kayu' });
    k.tambah(new THREE.CircleGeometry(0.165, 24), pal.krem, { p: [-1.55, 2.72, -1.635], tebal: 0 });
    papan(k, { p: [-1.55, 2.78, -1.615], u: [0.018, 0.13, 0.012], r: [0, 0, -0.5], w: kayuTua });
    papan(k, { p: [-1.5, 2.7, -1.615], u: [0.018, 0.1, 0.012], r: [0, 0, 1.9], w: kayuTua });
    for (let i = 0; i < 9; i++) { const x = -2.2 + i * 0.55, y = 3.02 - Math.sin(i / 8 * Math.PI) * 0.16;
      k.tambah(new THREE.ConeGeometry(0.11, 0.24, 4), [pal.koral, pal.mustar, pal.toska][i % 3],
        { p: [x, y - 0.1, -1.58], r: [Math.PI, Math.PI / 4, 0], s: [1, 1, 0.25], tebal: 1.6, jenis: 'kain' }); }
    bohlam(k, { p: [0.1, 2.62, 0.35], r: 0.055, tali: 0.55, w: pal.toska, nyala: pal.lampu });

    // foreground tepi gambar
    papan(k, { p: [-2.5, 1.5, 2.45], u: [0.16, 3.0, 0.14], w: kayuTua, jenis: 'kayu' });
    papan(k, { p: [2.5, 1.5, 2.45], u: [0.16, 3.0, 0.14], w: kayuTua, jenis: 'kayu' });
    papan(k, { p: [0, 3.02, 2.45], u: [5.2, 0.18, 0.14], w: kayuTua, jenis: 'kayu' });
    k.tambah(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 12), pal.koral, { p: [-2.15, 0.17, 2.1], tebal: 2.6 });
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2;
      k.tambah(new THREE.SphereGeometry(0.17, 11, 8), pal.daun[i % 3],
        { p: [-2.15 + Math.cos(a) * 0.2, 0.62 + (i % 3) * 0.16, 2.1 + Math.sin(a) * 0.16], s: [0.55, 1.25, 0.55], r: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5], tebal: 2.2, jenis: 'daun' }); }
    k.tambah(new THREE.CylinderGeometry(0.035, 0.05, 1.85, 12), kayuTua, { p: [2.28, 0.925, 2.05], tebal: 2.6, jenis: 'kayu' });
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4;
      k.tambah(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8), kayuTua,
        { p: [2.28 + Math.cos(a) * 0.13, 1.72, 2.05 + Math.sin(a) * 0.13], r: [Math.sin(a) * 1.05, 0, -Math.cos(a) * 1.05], tebal: 1.8, jenis: 'kayu' }); }
    papan(k, { p: [2.14, 1.28, 2.18], u: [0.3, 0.72, 0.07], r: [0, 0.4, 0.06], w: pal.mustar, jenis: 'kain' });
  });
}

// ---------- benda cerita ----------
function buatTas(S) {
  const pal = S.pal;
  return S.benda((k) => {
    k.tambah(new THREE.SphereGeometry(0.5, 14, 10), { a: '#e8694a', b: '#d9506a' }, { p: [0, 0.3, 0], s: [0.62, 0.62, 0.5], tebal: 3.2, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(0.5, 14, 10), { a: '#f0b23e', b: '#c98a5a' }, { p: [0, 0.42, 0.17], s: [0.42, 0.4, 0.24], tebal: 2.6, jenis: 'kain' });
    papan(k, { p: [0, 0.55, 0.2], u: [0.34, 0.05, 0.04], w: pal.toska, jenis: 'kain' });
    for (let i = 0; i < 9; i++) papan(k, { p: [-0.15 + i * 0.037, 0.55, 0.225], u: [0.018, 0.035, 0.015], w: pal.krem, jenis: 'logam' });
    k.tambah(new THREE.TorusGeometry(0.17, 0.032, 8, 22), pal.toska, { p: [0, 0.62, 0], r: [0.35, 0, 0], s: [1, 0.62, 1], tebal: 2.8, jenis: 'kain' });
    k.tambah(new THREE.CircleGeometry(0.155, 24), { a: '#5e2a44', b: '#241a55' }, { p: [0, 0.615, 0.01], r: [-Math.PI / 2 + 0.35, 0, 0], s: [1, 0.68, 1], tebal: 0 });
    for (const s of [-1, 1]) {
      k.tambah(new THREE.TorusGeometry(0.19, 0.028, 8, 22, Math.PI), pal.toska, { p: [s * 0.14, 0.55, -0.12], r: [0, 0.25 * s, 0], tebal: 2.6, jenis: 'kain' });
    }
    k.tambah(new THREE.TorusGeometry(0.09, 0.024, 8, 22, Math.PI), pal.mustar, { p: [0, 0.6, -0.05], tebal: 2.6, jenis: 'kain' });
    papan(k, { p: [0, 0.7, -0.26], u: [0.34, 0.24, 0.03], r: [-1.15, 0, 0], w: { a: '#c24e34', b: '#a03a5e' }, jenis: 'kain' }); // tutup tas terbuka ke belakang
    for (const s of [-1, 1]) papan(k, { p: [s * 0.17, 0.34, 0.245], u: [0.055, 0.5, 0.025], r: [0.12, 0, s * 0.08], w: pal.toska, jenis: 'kain' }); // tali depan
    papan(k, { p: [0, 0.1, 0.22], u: [0.44, 0.09, 0.06], w: { a: '#c24e34', b: '#a03a5e' }, jenis: 'kain' }); // alas tas
    k.tambah(new THREE.CircleGeometry(0.07, 20), pal.krem, { p: [-0.16, 0.34, 0.255], tebal: 1.6, jenis: 'kain' });
    k.tambah(new THREE.ConeGeometry(0.045, 0.1, 5), pal.toska, { p: [-0.16, 0.34, 0.265], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.35], tebal: 1.6, jenis: 'kain' });
  }, { jari: 0.42 });
}
function buatCatatan(S) {
  const pal = S.pal, tinta = { a: '#2b1636', b: '#17123f' };
  const kertas = S.benda((k) => {
    papan(k, { p: [0.012, -0.012, -0.012], u: [0.4, 0.32, 0.008], r: [0, 0, 0.05], w: pal.koral, jenis: 'kain' });
    papan(k, { p: [0, 0, 0], u: [0.4, 0.32, 0.01], w: pal.krem, jenis: 'kain' });
    papan(k, { p: [0, 0.145, 0.008], u: [0.4, 0.03, 0.006], w: pal.mustar, jenis: 'kain' });
    k.tambah(new THREE.TorusGeometry(0.028, 0.009, 8, 20), pal.toska, { p: [0.13, 0.17, 0.01], tebal: 2, jenis: 'logam' });
    papan(k, { p: [0.13, 0.145, 0.012], u: [0.05, 0.045, 0.014], w: pal.toska, jenis: 'logam' });
  }, { jari: 0.24 });
  const baris = ['OUTSIDE.', 'ALONE.', 'ONE MINUTE.'].map((teks) =>
    S.benda((k) => tulisBaris(k, teks, 0.34, 0.062, tinta), { jari: 0.2, penting: false }));
  return { kertas, baris };
}
function buatBendaKecil(S) {
  const pal = S.pal;
  const pensil = S.benda((k) => {
    k.tambah(new THREE.CylinderGeometry(0.013, 0.013, 0.17, 6), pal.mustar, { p: [0, 0.085, 0], tebal: 2 });
    k.tambah(new THREE.ConeGeometry(0.013, 0.04, 10), pal.krem, { p: [0, -0.02, 0], r: [Math.PI, 0, 0], tebal: 2 });
    k.tambah(new THREE.ConeGeometry(0.006, 0.018, 8), { a: '#2b1636', b: '#17123f' }, { p: [0, -0.045, 0], r: [Math.PI, 0, 0], tebal: 1.6 });
    k.tambah(new THREE.CylinderGeometry(0.014, 0.014, 0.025, 10), pal.koral, { p: [0, 0.18, 0], tebal: 2 });
  }, { jari: 0.1 });
  const payung = S.benda((k) => {
    k.tambah(new THREE.ConeGeometry(0.075, 0.52, 12), pal.koral, { p: [0, 0.3, 0], tebal: 2.8, jenis: 'kain' });
    k.tambah(new THREE.TorusGeometry(0.075, 0.014, 8, 20), pal.mustar, { p: [0, 0.1, 0], r: [Math.PI / 2, 0, 0], tebal: 2, jenis: 'kain' });
    k.tambah(new THREE.CylinderGeometry(0.011, 0.011, 0.2, 8), { a: '#7c452a', b: '#3c3666' }, { p: [0, -0.06, 0], tebal: 1.8, jenis: 'kayu' });
    k.tambah(new THREE.TorusGeometry(0.045, 0.012, 8, 18, Math.PI), pal.toska, { p: [0.045, -0.16, 0], r: [0, 0, Math.PI], tebal: 2, jenis: 'kayu' });
    k.tambah(new THREE.ConeGeometry(0.02, 0.09, 10), pal.mustar, { p: [0, 0.6, 0], tebal: 2, jenis: 'logam' });
  }, { jari: 0.3 });
  const tali = S.benda((k) => {
    for (let i = 0; i < 3; i++) k.tambah(new THREE.TorusGeometry(0.11 - i * 0.012, 0.026, 8, 22),
      { a: '#c98a4a', b: '#8a6a9a' }, { p: [0, 0.05 + i * 0.05, 0], r: [Math.PI / 2 + (i - 1) * 0.16, i * 0.5, 0], tebal: 2.6, jenis: 'kain' });
    k.tambah(new THREE.CylinderGeometry(0.022, 0.022, 0.3, 9), { a: '#c98a4a', b: '#8a6a9a' }, { p: [0.15, 0.16, 0.04], r: [0, 0, -0.7], tebal: 2.4, jenis: 'kain' });
  }, { jari: 0.16 });
  const sendok = S.benda((k) => {
    k.tambah(new THREE.CylinderGeometry(0.013, 0.017, 0.3, 10), { a: '#b9c8cc', b: '#8fa0e0' }, { p: [0, 0.12, 0], tebal: 2.2, jenis: 'logam' });
    k.tambah(new THREE.SphereGeometry(0.055, 14, 10), { a: '#d5e2e4', b: '#aebcff' }, { p: [0, 0.32, 0], s: [0.78, 1.25, 0.32], tebal: 2.4, jenis: 'logam' });
  }, { jari: 0.18 });
  const kausKaki = S.benda((k) => {
    k.tambah(new THREE.CylinderGeometry(0.055, 0.06, 0.24, 12), pal.toska, { p: [0, 0.16, 0], tebal: 2.6, jenis: 'kain' });
    papan(k, { p: [0.055, 0.035, 0], u: [0.19, 0.075, 0.095], w: pal.toska, jenis: 'kain' });
    k.tambah(new THREE.TorusGeometry(0.057, 0.016, 8, 20), pal.koral, { p: [0, 0.27, 0], r: [Math.PI / 2, 0, 0], tebal: 2, jenis: 'kain' });
    k.tambah(new THREE.TorusGeometry(0.058, 0.013, 8, 20), pal.mustar, { p: [0, 0.21, 0], r: [Math.PI / 2, 0, 0], tebal: 2, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(0.05, 12, 9), pal.koral, { p: [0.145, 0.035, 0], s: [1, 0.75, 0.95], tebal: 2.2, jenis: 'kain' });
  }, { jari: 0.16 });
  const sisir = S.benda((k) => {
    papan(k, { p: [0, 0.05, 0], u: [0.2, 0.045, 0.02], w: pal.koral, jenis: 'logam' });
    for (let i = 0; i < 9; i++) papan(k, { p: [-0.085 + i * 0.021, -0.015, 0], u: [0.011, 0.085, 0.014], w: pal.mustar, jenis: 'logam' });
    k.tambah(new THREE.CircleGeometry(0.026, 16), pal.krem, { p: [-0.07, 0.05, 0.012], tebal: 1.4 });
  }, { jari: 0.13 });
  const kunci = S.benda((k) => {
    k.tambah(new THREE.TorusGeometry(0.042, 0.01, 8, 22), pal.mustar, { p: [0, -0.055, 0], tebal: 2.2, jenis: 'logam' });
    k.tambah(new THREE.TorusGeometry(0.05, 0.016, 8, 22), pal.mustar, { p: [0, -0.16, 0], tebal: 2.6, jenis: 'logam' });
    papan(k, { p: [0, -0.3, 0], u: [0.032, 0.19, 0.016], w: pal.mustar, jenis: 'logam' });
    papan(k, { p: [0.032, -0.35, 0], u: [0.05, 0.028, 0.016], w: pal.mustar, jenis: 'logam' });
    papan(k, { p: [0.026, -0.41, 0], u: [0.04, 0.028, 0.016], w: pal.mustar, jenis: 'logam' });
    k.tambah(new THREE.TorusGeometry(0.03, 0.011, 8, 18), pal.koral, { p: [0.055, -0.1, 0], r: [0, 0.5, 0], tebal: 2, jenis: 'kain' });
  }, { jari: 0.16 });
  kunci.position.set(0.15, 1.45, -1.54);
  const terbang = [
    S.benda((k) => { papan(k, { p: [0, 0, 0], u: [0.2, 0.27, 0.05], w: pal.toska }); papan(k, { p: [0.012, 0, 0.028], u: [0.17, 0.24, 0.012], w: pal.krem }); }, { jari: 0.16 }),
    S.benda((k) => { k.tambah(new THREE.CylinderGeometry(0.055, 0.06, 0.24, 12), pal.mustar, { p: [0, 0, 0], tebal: 2.6 }); k.tambah(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 10), pal.koral, { p: [0, 0.15, 0], tebal: 2.2 }); }, { jari: 0.14 }),
    S.benda((k) => { k.tambah(new THREE.SphereGeometry(0.11, 14, 10), pal.koral, { p: [0, 0, 0], tebal: 2.8, jenis: 'kain' }); k.tambah(new THREE.TorusGeometry(0.11, 0.018, 8, 22), pal.krem, { p: [0, 0, 0], r: [0.7, 0.4, 0], tebal: 2, jenis: 'kain' }); }, { jari: 0.13 }),
    S.benda((k) => { papan(k, { p: [0, 0, 0], u: [0.24, 0.17, 0.17], w: { a: '#c98a4a', b: '#8a6a9a' } }); papan(k, { p: [0, 0.09, 0], u: [0.25, 0.03, 0.18], w: pal.koral }); }, { jari: 0.16 }),
    S.benda((k) => { k.tambah(new THREE.TorusGeometry(0.13, 0.045, 8, 22), pal.toska, { p: [0, 0, 0], r: [1.2, 0.3, 0], tebal: 2.6, jenis: 'kain' }); papan(k, { p: [0.12, -0.12, 0.03], u: [0.09, 0.24, 0.03], r: [0, 0, 0.4], w: pal.mustar, jenis: 'kain' }); }, { jari: 0.16 }),
    S.benda((k) => { k.tambah(new THREE.CylinderGeometry(0.15, 0.16, 0.035, 12), pal.mustar, { p: [0, 0, 0], tebal: 2.4, jenis: 'kain' }); k.tambah(new THREE.SphereGeometry(0.1, 14, 10), pal.mustar, { p: [0, 0.04, 0], s: [1, 0.7, 1], tebal: 2.4, jenis: 'kain' }); }, { jari: 0.16 }),
  ];
  return { pensil, payung, tali, sendok, kausKaki, sisir, kunci, terbang };
}
function buatSepatuBeda(S) {
  const pal = S.pal;
  const boot = S.benda((k) => {
    papan(k, { p: [0, 0.022, 0.01], u: [0.125, 0.045, 0.3], w: { a: '#5e2a44', b: '#241a55' }, jenis: 'kain' });
    papan(k, { p: [0, 0.075, 0.03], u: [0.12, 0.07, 0.26], w: { a: '#d93a2e', b: '#d9506a' }, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(0.062, 14, 10), { a: '#d93a2e', b: '#d9506a' }, { p: [0, 0.07, 0.15], s: [0.95, 0.72, 1], tebal: 2.6, jenis: 'kain' });
    k.tambah(new THREE.CylinderGeometry(0.068, 0.075, 0.24, 12), { a: '#e8483a', b: '#d9506a' }, { p: [0, 0.2, -0.055], tebal: 2.8, jenis: 'kain' });
    k.tambah(new THREE.TorusGeometry(0.07, 0.018, 8, 20), pal.mustar, { p: [0, 0.315, -0.055], r: [Math.PI / 2, 0, 0], tebal: 2.2, jenis: 'kain' });
    papan(k, { p: [0, 0.03, -0.13], u: [0.11, 0.06, 0.05], w: { a: '#5e2a44', b: '#241a55' }, jenis: 'kain' });
  }, { jari: 0.17 });
  const sneaker = S.benda((k) => {
    papan(k, { p: [0, 0.02, 0.01], u: [0.125, 0.04, 0.3], w: pal.krem, jenis: 'kain' });
    papan(k, { p: [0, 0.07, 0.02], u: [0.118, 0.065, 0.26], w: pal.toska, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(0.06, 14, 10), pal.krem, { p: [0, 0.062, 0.15], s: [0.95, 0.68, 1], tebal: 2.6, jenis: 'kain' });
    papan(k, { p: [0, 0.115, -0.03], u: [0.09, 0.05, 0.14], r: [0.35, 0, 0], w: { a: '#35a3a0', b: '#478fc0' }, jenis: 'kain' });
    for (let i = 0; i < 4; i++) papan(k, { p: [0, 0.1 + i * 0.018, 0.045 - i * 0.038], u: [0.085, 0.014, 0.02], r: [0.35, 0, i % 2 ? 0.35 : -0.35], w: pal.koral, jenis: 'kain' });
    papan(k, { p: [0, 0.1, -0.115], u: [0.1, 0.09, 0.04], w: pal.koral, jenis: 'kain' });
  }, { jari: 0.17 });
  return { boot, sneaker };
}

function buatKucingTas(S) {
  const pal = S.pal, bulu = { a: '#e8913a', b: '#c97a5a' }, belang = { a: '#8a4a2a', b: '#5c4478' };
  const ekor = S.benda((k) => {
    let p = [0, 0, 0];
    for (let i = 0; i < 5; i++) {
      const q = [Math.sin(i * 0.75) * 0.09, i * 0.085, -i * 0.012];
      k.tambah(new THREE.SphereGeometry(0.045 - i * 0.004, 10, 8), i % 2 ? belang : bulu, { p: q, s: [0.85, 1.25, 0.85], tebal: 2.4, jenis: 'kain' });
      p = q;
    }
    k.tambah(new THREE.SphereGeometry(0.05, 10, 8), pal.krem, { p: [p[0], p[1] + 0.07, p[2]], s: [0.85, 1.1, 0.85], tebal: 2.4, jenis: 'kain' });
  }, { jari: 0.18 });
  const cakar = S.benda((k) => {
    k.tambah(new THREE.CylinderGeometry(0.04, 0.05, 0.3, 10), bulu, { p: [0, 0.13, 0], tebal: 2.6, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(0.062, 12, 9), pal.krem, { p: [0, 0.31, 0.01], s: [1, 0.85, 1], tebal: 2.6, jenis: 'kain' });
    for (let i = -1; i <= 1; i++) k.tambah(new THREE.SphereGeometry(0.022, 8, 6), { a: '#e88aa0', b: '#c96a8a' }, { p: [i * 0.038, 0.36, 0.045], tebal: 1.8, jenis: 'kain' });
  }, { jari: 0.14 });
  return { ekor, cakar };
}

function tanganDari(S, O, t, s, segs) {
  let h = O.bebas(t, s);
  for (const g of segs) {
    const u = seg(t, g.a, g.a + (g.masuk ?? 0.3)) * (g.b ? 1 - seg(t, g.b - 0.3, g.b) : 1);
    if (u <= 0.001) continue;
    const target = g.bebas ? O.bebas(t, s, g.bebas)
      : S.pegang(O, t, s, { p: g.p(t), r: g.r ?? 0.03, dari: g.dari ?? [-s, 0.1, 0.1], arah: g.arah ?? [0, 0.2, 1], lekuk: g.lekuk ?? 0.95, buka: g.buka ?? 0.12, siku: g.siku });
    h = S.campurTangan(h, target, u);
  }
  return h;
}
function pasangSepatu(O, t, sepatu, u, lantaiPos) {
  const kaki = O.Jl.kaki(t);
  [sepatu.boot, sepatu.sneaker].forEach((g, i) => {
    const f = kaki[i], maju = V(Math.sin(f.arah), 0, Math.cos(f.arah));
    const diKaki = f.p.clone().addScaledVector(maju, 0.035); diKaki.y = Math.max(0, f.p.y);
    const L = lantaiPos[i];
    g.position.copy(L.p.clone().lerp(diKaki, u));
    g.rotation.set((f.jinjit ?? 0) * 0.75 * u, lerp(L.a, f.arah, u), 0, 'YXZ');
  });
}
function letakCatatan(cat, pos, rotY, rotX, goyang, ungkap, tampil = true) {
  cat.kertas.visible = tampil;
  const e = new THREE.Euler(rotX, rotY, goyang, 'YXZ');
  cat.kertas.position.copy(pos); cat.kertas.rotation.copy(e);
  cat.baris.forEach((b, i) => {
    const off = V(0, 0.085 - i * 0.085, 0.012).applyEuler(e);
    b.position.copy(pos).add(off); b.rotation.copy(e);
    const u = tampil ? (ungkap ? ungkap[i] : 1) : 0;
    b.visible = u > 0.02; b.scale.set(Math.max(0.02, u), 1, 1);
    if (u < 1) b.position.add(V(-(1 - u) * 0.17, 0, 0).applyEuler(e));
  });
}

const LANGKAH_PERSIAPAN = [
          ...berdiri(V(-0.28, 0, 0.18), 0.18),
          ...susunLangkah(6.35, [{ dt: 0.34, angkat: 0.06, ayun: 0.18, titik: [
            { c: V(-0.16, 0, 0.27), a: 0.35 }, { c: V(-0.08, 0, 0.3), a: 0.32 }] }]),
          ...susunLangkah(9.75, [{ dt: 0.34, angkat: 0.06, ayun: 0.18, titik: [
            { c: V(-0.18, 0, 0.2), a: 0.2 }, { c: V(-0.36, 0, 0.08), a: 0.15 }] }]),
          ...susunLangkah(13.85, [{ dt: 0.32, angkat: 0.06, ayun: 0.18, titik: [
            { c: V(-0.04, 0, 0.3), a: 0.35 }, { c: V(0.14, 0, 0.38), a: 0.42 }] }]),
          ...susunLangkah(17.8, [{ dt: 0.3, angkat: 0.07, ayun: 0.17, titik: [
            { c: V(0.35, 0, 0.18), a: 1.15 }, { c: V(0.75, 0, -0.08), a: 1.3 },
            { c: V(1.12, 0, -0.38), a: 1.15 }, { c: V(1.42, 0, -0.66), a: 0.8 },
            { c: V(1.56, 0, -0.84), a: 0.55 }, { c: V(1.56, 0, -0.84), a: 0.5 }] }]),
          ...susunLangkah(19.85, [{ dt: 0.3, angkat: 0.09, ayun: 0.2, titik: [
            { c: V(1.54, 0, -0.6), a: 0.35 }, { c: V(1.52, 0, -0.5), a: 0.25 }] }]),
          ...susunLangkah(20.85, [{ dt: 0.32, angkat: 0.07, ayun: 0.18, titik: [
            { c: V(1.36, 0, -0.32), a: 0.05 }, { c: V(1.18, 0, -0.14), a: -0.12 }] }]),
          ...susunLangkah(21.45, [{ dt: 0.27, angkat: 0.045, ayun: 0.15, titik: [
            { c: V(1.18, 0, -0.14), a: -0.12 }, { c: V(1.18, 0, -0.14), a: -0.12 },
            { c: V(1.18, 0, -0.14), a: -0.12 }, { c: V(1.18, 0, -0.14), a: -0.12 }] }]),
          ...susunLangkah(22.9, [{ dt: 0.25, angkat: 0.075, ayun: 0.15, titik: [
            { c: V(0.78, 0, -0.3), a: -1.15 }, { c: V(0.36, 0, -0.44), a: -1.35 },
            { c: V(-0.08, 0, -0.56), a: -1.5 }, { c: V(-0.55, 0, -0.68), a: -1.65 },
            { c: V(-1.0, 0, -0.8), a: -1.85 }, { c: V(-1.38, 0, -0.9), a: -2.02 },
            { c: V(-1.42, 0, -0.92), a: -1.98 }] }]),
        ];
const LANGKAH_BERANGKAT = [
          ...berdiri(V(-0.95, 0, -0.05), 1.5),
          ...susunLangkah(0.12, [{ dt: 0.37, angkat: 0.07, ayun: 0.16, titik: [
            { c: V(-0.56, 0, -0.28), a: 1.62 }, { c: V(-0.16, 0, -0.5), a: 1.82 },
            { c: V(0.22, 0, -0.72), a: 2.05 }, { c: V(0.48, 0, -0.98), a: 2.35 },
            { c: V(0.6, 0, -1.16), a: 2.52 }, { c: V(0.62, 0, -1.2), a: 2.55 }] }]),
        ];
const ASET_PERSIAPAN = ['arsy', 'tas', 'catatan', 'pensil', 'payung', 'tali', 'sendok', 'kaus-kaki', 'sepatu-beda', 'sisir', 'kunci'];
const ASET_BERANGKAT = ['arsy', 'tas', 'catatan', 'sepatu-beda', 'sisir', 'kunci', 'kucing'];

export default adegan({
  id: 'ruang-masuk-arsy', untuk: 'this-is-arsy',
  keterangan: 'Ruang masuk pagi: Arsy menyiapkan misi keluar sendirian satu menit, lalu menyeret tas raksasa ke pintu depan.',
  tokoh: { arsy: { dari: 'anak', sebutan: 'Arsy' } },
  cahaya: { siang: { kota: { langit: ['#fff3d0', '#ffd9a8'] }, kabut: { pekat: 0.03 } } },
  lakon: {
    persiapan: {
      lama: 616 / 24, set: 'ruang-masuk-pagi', pelaku: 'arsy', benda: 'tas', dalam: true, malam: 0,
      aset: ASET_PERSIAPAN,
      posisi: { arsy: [-0.25, 0, 0.15], tas: [0.36, 0, 0.6], catatan: [0.31, 0.45, 0.88], kunci: [0.15, 1.45, -1.54], sisir: [-1.3, 0.66, -1.38] },
      titik: { kuncir: 1.2, tulis: 5.2, jepit: 6.7, hormat: 8.2, lempar: 11.0, tasPenuh: 13.8,
        popPayung: 14.7, popTali: 15.5, popSendok: 16.3, kausKakiKepala: 17.1, sepatu: 20.1, lirik: 21.5, sisirSangkut: 24.95 },
      langkah: LANGKAH_PERSIAPAN.slice(2),
      bangun(S) {
        bangunSet(S);
        const tas = buatTas(S), cat = buatCatatan(S), B = buatBendaKecil(S), sepatu = buatSepatuBeda(S);
        const TAS = V(0.42, 0, 0.3);
        const LANGKAH = LANGKAH_PERSIAPAN;
        const O = S.aktor('arsy', {
          jalan: jejakan(LANGKAH, { jarak: 0.075 }),
          emosi: [[0, 'bangga'], [4.08, 'cemberut'], [7.13, 'bangga'], [10.08, 'senang'], [14.17, 'bangga'],
            [17.79, 'senang'], [21.04, 'bangga'], [22.96, 'cemberut'], [24.95, 'kaget'], [25.25, 'bangga']],
          kunci: [
            [0, 0.4, { gx: 0.5, gy: 0.2, yaw: 0.38, pitch: -0.24, condong: -0.07 }],
            [3.9, 0.35, { gx: 0.1, gy: -0.45, yaw: 0.08, pitch: 0.34, condong: 0.1 }],
            [6.3, 0.4, { gx: 0.3, gy: -0.5, yaw: 0.25, pitch: 0.42, condong: 0.34, jong: 0.1 }],
            [7.5, 0.4, { gx: 0.15, gy: -0.1, yaw: 0.1, pitch: 0.05, condong: 0.05, jong: 0 }],
            [9.8, 0.4, { gx: -0.5, gy: 0.1, yaw: -0.45, pitch: -0.05, condong: 0 }],
            [13.9, 0.4, { gx: 0.45, gy: -0.5, yaw: 0.4, pitch: 0.4, condong: 0.16 }],
            [16.95, 0.25, { gx: 0, gy: 0.4, yaw: 0, pitch: -0.3, condong: -0.05 }],
            [17.55, 0.35, { gx: 0.5, gy: -0.3, yaw: 0.45, pitch: 0.25, condong: 0.12 }],
            [19.6, 0.35, { gx: 0.1, gy: -0.6, yaw: 0.05, pitch: 0.55, condong: 0.42, jong: 0.14 }],
            [20.6, 0.35, { gx: 0, gy: -0.2, yaw: 0, pitch: 0.15, condong: 0.08, jong: 0 }],
            [21.1, 0.3, { gx: 0, gy: 0.1, yaw: 0, pitch: 0.32, condong: 0.3, jong: 0.06 }],
            [22.7, 0.35, { gx: -0.4, gy: -0.1, yaw: -0.4, pitch: 0.1, condong: 0.14, jong: 0 }],
            [24.35, 0.3, { gx: 0.35, gy: 0.15, yaw: 0.6, pitch: -0.05, condong: 0.04 }],
            [24.95, 0.18, { roll: 0.22, pitch: 0.08 }],
            [25.3, 0.3, { roll: 0.1, pitch: -0.14, condong: -0.05 }],
          ],
        });
        const skalaTas = (t) => 0.82 + 0.55 * seg(t, 10.6, 13.9);
        const mulutTas = (t) => TAS.clone().add(V(0, 0.62 * skalaTas(t), 0.02));
        const posCatatan = (t) => {
          const diTangan = O.gantung(t, [-0.05, -0.24, 0.36]);
          const diTas = TAS.clone().add(V(-0.05, 0.45 * skalaTas(t), 0.3 * skalaTas(t)));
          return diTangan.lerp(diTas, seg(t, 6.35, 6.95));
        };
        const ungkap = (t) => [seg(t, 4.55, 5.15), seg(t, 5.25, 5.8), seg(t, 5.9, 6.5)];
        const LEMPAR = [10.55, 11.1, 11.65, 12.2, 12.75, 13.3];
        const POP = { payung: 14.55, tali: 15.35, sendok: 16.15, kaus: 16.9 };
        const sepatuLantai = [{ p: V(1.42, 0, -0.42), a: 0.3 }, { p: V(1.66, 0, -0.46), a: 0.15 }];
        const kiri = [
          { a: 0.35, b: 2.6, p: (t) => O.gantung(t, [-0.2, 0.45, -0.02]), r: 0.05, dari: [0.55, -0.35, 0.6], arah: [-0.1, 0.9, 0.2], lekuk: 0.55 },
          { a: 4.0, b: 6.95, p: (t) => posCatatan(t).add(V(-0.17, -0.05, 0.02)), r: 0.02, dari: [0.2, 0, -1], arah: [0.2, 0.9, 0.2], lekuk: 0.35, buka: 0.3 },
          { a: 10.35, b: 13.75, p: (t) => { const f = (t - 10.35) / 0.55 % 2; return O.gantung(t, [-0.34, 0.05 + 0.3 * Math.max(0, Math.sin(f * Math.PI)), 0.12]); }, r: 0.05, lekuk: 0.7 },
          { a: 14.3, b: 17.5, bebas: { lengan: [0.85, 0.35, 0.25], tangan: 'terbuka' } },
          { a: 19.55, b: 20.55, p: (t) => O.gantung(t, [-0.17, -0.58, 0.2]), r: 0.06, dari: [0, 1, 0.2], arah: [0, -0.4, 1], lekuk: 0.4 },
          { a: 21.15, b: 22.75, bebas: { lengan: [-0.35, 1.5, 0.55], tangan: 'kepal' } },
          { a: 24.4, b: 25.66, bebas: { lengan: [-0.4, 1.55, 0.6], tangan: 'kepal' } },
        ];
        const kanan = [
          { a: 0.5, b: 2.75, p: (t) => O.gantung(t, [0.2, 0.46, -0.02]), r: 0.05, dari: [-0.55, -0.35, 0.6], arah: [0.1, 0.9, 0.2], lekuk: 0.55 },
          { a: 4.0, b: 6.9, p: (t) => { const c = posCatatan(t); const barisY = t < 5.2 ? 0.085 : t < 5.9 ? 0 : -0.085;
              const ketuk = [5.15, 5.8, 6.45].some((x) => Math.abs(t - x) < 0.09) ? -0.035 : 0;
              return c.add(V(-0.1 + 0.22 * ((t * 1.4) % 1), barisY + 0.03, 0.07 + ketuk)); },
            r: 0.014, dari: [-0.2, 0.55, 0.7], arah: [0.1, -0.35, -0.6], lekuk: 0.75, buka: 0.1 },
          { a: 7.55, b: 9.75, p: (t) => O.gantung(t, [0.21, 0.42, 0.12]), r: 0.02, dari: [0, -1, 0.25], arah: [-0.75, 0.3, 0.35], lekuk: 0.12, buka: 0.04 },
          { a: 10.6, b: 13.9, p: (t) => { const f = (t - 10.6) / 0.55 % 2; return O.gantung(t, [0.34, 0.05 + 0.32 * Math.max(0, Math.sin(f * Math.PI)), 0.12]); }, r: 0.05, lekuk: 0.7 },
          { a: 14.35, b: 16.85, bebas: { lengan: [1.0, 0.2, 0.3], tangan: 'tunjuk' } },
          { a: 16.95, b: 17.45, p: (t) => O.gantung(t, [0.05, 0.48, 0.05]), r: 0.05, dari: [0.3, 0.8, 0.4], arah: [-0.5, 0.2, 0.6], lekuk: 0.8 },
          { a: 17.4, b: 17.85, p: (t) => mulutTas(t).add(V(0.05, 0.1, 0)), r: 0.05, dari: [0, 0.6, 0.6], arah: [0, -0.8, 0.4], lekuk: 0.6 },
          { a: 19.55, b: 20.55, p: (t) => O.gantung(t, [0.17, -0.58, 0.2]), r: 0.06, dari: [0, 1, 0.2], arah: [0, -0.4, 1], lekuk: 0.4 },
          { a: 21.15, b: 22.75, p: (t) => O.gantung(t, [0.3, -0.42, 0.28]), r: 0.02, dari: [-0.2, 0.7, 0.4], arah: [0, -0.7, 0.5], lekuk: 0.15, buka: 0.25 },
          { a: 24.3, b: 25.5, p: (t) => { const sikat = t < 24.95 ? Math.sin((t - 24.3) * 14) * 0.07 : 0.13 * denyut(t, 25.0, 0.3) + 0.08 * denyut(t, 25.32, 0.25);
              return O.gantung(t, [0.28 + sikat * 0.4, 0.4 + sikat, 0.02]); },
            r: 0.025, dari: [-0.8, 0.2, 0.3], arah: [-0.2, 0.9, 0.3], lekuk: 0.85 },
        ];
        O.tangan = [(t) => tanganDari(S, O, t, -1, kiri), (t) => tanganDari(S, O, t, 1, kanan)];
        return (t) => {
          S.T.sorot(V(0, 0.8, 0));
          S.T.lampuTetap([{ p: V(0.1, 2.55, 0.35), warna: '#ffd9a0', kuat: 0.55 }]);
          B.kunci.rotation.z = 0.1 * Math.sin(t * 1.7) + 0.05 * Math.sin(t * 4.3);
          const sk = skalaTas(t), goyang = LEMPAR.reduce((a, x) => a + denyut(t, x + 0.5, 0.55), 0);
          tas.position.copy(TAS); tas.scale.set(sk * (1 + 0.05 * goyang), sk * (1 - 0.04 * goyang), sk * (1 + 0.05 * goyang));
          tas.rotation.z = 0.03 * goyang * Math.sin(t * 22);
          const jepit = seg(t, 6.35, 6.95);
          letakCatatan(cat, posCatatan(t), lerp(0.18, 0.12, jepit), lerp(-0.28, -0.1, jepit),
            lerp(-0.04, 0.05, jepit) + 0.02 * goyang, ungkap(t), t > 3.85);
          const tulis = seg(t, 3.95, 4.2) * (1 - seg(t, 6.9, 7.2));
          B.pensil.visible = t < 7.25;
          if (B.pensil.visible) {
            const c = posCatatan(t), barisY = t < 5.2 ? 0.085 : t < 5.9 ? 0 : -0.085;
            B.pensil.position.copy(c).add(V(-0.1 + 0.22 * ((t * 1.4) % 1), barisY + 0.055, 0.075));
            B.pensil.rotation.set(0.75, 0.15, -0.65);
            B.pensil.scale.setScalar(Math.max(0.001, tulis));
          }
          B.terbang.forEach((g, i) => {
            const t0 = LEMPAR[i], u = (t - t0) / 0.52;
            g.visible = u >= 0 && u <= 1.02;
            if (!g.visible) return;
            const sisi = i % 2 ? 1 : -1;
            const awal = O.gantung(t0, [sisi * 0.36, 0.28, 0.14]);
            g.position.copy(busur(awal, mulutTas(t), 0.55, clamp(u)));
            g.rotation.set(u * 5 * sisi, u * 4, u * 3);
            g.scale.setScalar(1 - 0.75 * seg(u, 0.82, 1));
          });
          const pop = (g, t0, miring) => {
            const u = (t - t0) / 0.72, naik = Math.sin(clamp(u) * Math.PI);
            g.visible = u >= 0 && u <= 1;
            if (!g.visible) return;
            g.position.copy(mulutTas(t)).add(V(0, -0.12 + 0.42 * naik, 0));
            g.rotation.set(miring * naik, t0, miring * 0.7 * naik);
            const s = 0.55 + 0.55 * denyut(t, t0, 0.4) + 0.45 * seg(t, t0, t0 + 0.18);
            g.scale.setScalar(Math.min(1.35, s * 1.2) * (1 - 0.4 * seg(u, 0.8, 1)));
          };
          pop(B.payung, POP.payung, 0.35); pop(B.tali, POP.tali, -0.3); pop(B.sendok, POP.sendok, 0.45);
          { const t0 = POP.kaus;
            if (t < t0 || t > 17.9) B.kausKaki.visible = false;
            else {
              B.kausKaki.visible = true;
              const kepala = O.gantung(t, [0.1, 0.56, 0.08]);
              if (t < 17.05) B.kausKaki.position.copy(busur(mulutTas(t0), kepala, 0.5, seg(t, t0, 17.05)));
              else if (t < 17.42) B.kausKaki.position.copy(kepala);
              else B.kausKaki.position.copy(busur(kepala, mulutTas(t), 0.22, seg(t, 17.42, 17.85)));
              B.kausKaki.rotation.set(2.6, 0.4, 0.5 * Math.sin(t * 9));
              B.kausKaki.scale.setScalar(1 - 0.55 * seg(t, 17.7, 17.9));
            } }
          pasangSepatu(O, t, sepatu, seg(t, 19.95, 20.3), sepatuLantai);
          const rakSisir = V(-1.3, 0.68, -1.36);
          if (t < 24.3) { B.sisir.position.copy(rakSisir); B.sisir.rotation.set(-1.2, 0.3, 0.2); }
          else if (t < 24.95) {
            const sikat = Math.sin((t - 24.3) * 14) * 0.07;
            B.sisir.position.copy(O.gantung(t, [0.28 + sikat * 0.4, 0.44 + sikat, 0.02]));
            B.sisir.rotation.set(0.2, O.P(t).hadap, -0.7 + sikat * 2);
          } else {
          B.sisir.position.copy(O.gantung(t, [0.24, 0.46, -0.03]));
            B.sisir.rotation.set(0.3, O.P(t).hadap + 0.55, -0.62 + 0.12 * Math.sin(t * 7) * Math.exp(-(t - 24.95) * 2.2)); B.sisir.scale.setScalar(1.4);
          }
        };
      },
      kamera: {
        s010: { ukuran: 'luas', dalam: [0, 4.0833], aset: ['arsy', 'tas', 'kunci'],
          di: () => ({ pos: V(-1.32, 1.44, 4.1), lihat: V(0.02, 0.86, -0.5), fov: 36 }) },
        s020: { ukuran: 'sedang', dalam: [4.0833, 7.125], aset: ['arsy', 'catatan', 'pensil', 'tas'],
          di: () => ({ pos: V(-1.3, 1.32, 3.15), lihat: V(-0.05, 0.76, 0.3), fov: 34 }) },
        s030: { ukuran: 'dekat', dalam: [7.125, 10.0833], aset: ['catatan', 'arsy', 'tas'],
          di: () => ({ pos: V(-0.78, 1.1, 3.1), lihat: V(0.2, 0.74, 0.4), fov: 34 }) },
        s040: { ukuran: 'sedang', dalam: [10.0833, 14.1667], aset: ['arsy', 'tas'],
          di: () => ({ pos: V(-2.18, 1.46, 3.85), lihat: V(0.14, 0.72, 0.0), fov: 35 }) },
        s050: { ukuran: 'sedang', dalam: [14.1667, 17.7917], aset: ['arsy', 'tas', 'payung', 'tali', 'sendok', 'kaus-kaki'],
          di: () => ({ pos: V(-1.18, 1.32, 3.75), lihat: V(0.24, 0.78, 0.25), fov: 35 }) },
        s060: { ukuran: 'sedang', dalam: [17.7917, 21.0417], aset: ['arsy', 'sepatu-beda'],
          di: () => ({ pos: V(2.58, 0.78, 2.35), lihat: V(1.44, 0.5, -0.72), fov: 36 }) },
        s070: { ukuran: 'dekat', dalam: [21.0417, 22.9583], aset: ['arsy', 'sepatu-beda'],
          di: () => ({ pos: V(1.48, 0.92, 2.75), lihat: V(1.14, 0.6, -0.12), fov: 36 }) },
        s080: { ukuran: 'sedang', dalam: [22.9583, 25.6667], aset: ['arsy', 'sisir'],
          di: () => ({ pos: V(-2.2, 1.32, 1.62), lihat: V(-1.4, 0.95, -0.9), fov: 34 }) },
      },
    },
    berangkat: {
      lama: 131 / 24, set: 'ruang-masuk-pagi', pelaku: 'arsy', benda: 'tas', dalam: true, malam: 0,
      aset: ASET_BERANGKAT,
      posisi: { arsy: [-0.95, 0, -0.05], tas: [-1.35, 0, 0.25], catatan: [-1.3, 0.68, 0.62], kunci: [0.15, 1.45, -1.54] },
      titik: { seret: 0.4, sampaiPintu: 2.3, gagang: 3.1, napas: 4.1 },
      langkah: LANGKAH_BERANGKAT.slice(2),
      bangun(S) {
        bangunSet(S);
        const tas = buatTas(S), cat = buatCatatan(S), B = buatBendaKecil(S), sepatu = buatSepatuBeda(S), kucing = buatKucingTas(S);
        B.pensil.visible = B.payung.visible = B.tali.visible = B.sendok.visible = B.kausKaki.visible = false;
        B.terbang.forEach((g) => { g.visible = false; });
        const LANGKAH = LANGKAH_BERANGKAT;
        const O = S.aktor('arsy', {
          jalan: jejakan(LANGKAH, { jarak: 0.075 }),
          emosi: [[0, 'bangga'], [2.58, 'bangga']],
          kunci: [
            [0, 0.3, { gx: 0.35, gy: 0.05, yaw: 0.35, pitch: 0.02, condong: 0.32, jong: 0.05 }],
            [2.45, 0.45, { gx: 0.25, gy: -0.1, yaw: 0.3, pitch: 0.02, condong: 0.05 }],
            [3.5, 0.7, { gx: 0.1, gy: 0.25, yaw: 0.12, pitch: -0.26, condong: -0.16, jong: -0.04 }],
            [4.7, 0.5, { gx: -0.35, gy: 0.05, yaw: -0.4, pitch: -0.08, condong: -0.04 }],
          ],
        });
        const GAGANG = V(0.64, 1.02, -1.58);
        const posTas = (t) => {
          const akar = O.Jl.akar(Math.max(0, t - 0.5));
          const seret = V(akar.x - 0.44, 0, akar.z + 0.4);
          const parkir = V(-0.18, 0, -0.98);
          const p = seret.lerp(parkir, seg(t, 2.35, 2.95));
          p.y = 0.035 * Math.abs(Math.sin(t * 8.5)) * (1 - seg(t, 2.3, 2.9));
          return p;
        };
        const strapTas = (t) => posTas(t).add(V(0.18, 0.78, 0.05));
        const kiri = [
          { a: 0, b: 2.5, bebas: { lengan: [0.7, 0.45, 0.5], tangan: 'kepal' } },
          { a: 2.7, b: 5.46, bebas: { lengan: [-0.42, 1.55, 0.62], tangan: 'kepal' } },
        ];
        const kanan = [
          { a: 0, b: 2.62, p: (t) => strapTas(t), r: 0.035, dari: [-0.6, 0.5, 0.3], arah: [0.2, 0.6, -0.7], lekuk: 1.05 },
          { a: 2.72, b: 5.46, p: () => GAGANG.clone(), r: 0.028, dari: [-0.3, 0.75, 0.45], arah: [0.85, -0.1, -0.3], lekuk: 1.15 },
        ];
        O.tangan = [(t) => tanganDari(S, O, t, -1, kiri), (t) => tanganDari(S, O, t, 1, kanan)];
        const sepatuLantai = [{ p: V(0, 0, 0), a: 0 }, { p: V(0, 0, 0), a: 0 }];
        return (t) => {
          S.T.sorot(V(0.3, 0.8, -0.6));
          S.T.lampuTetap([{ p: V(0.1, 2.55, 0.35), warna: '#ffd9a0', kuat: 0.55 }]);
          B.kunci.rotation.z = 0.12 * Math.sin(t * 1.9 + 1) + 0.04 * Math.sin(t * 5.1);
          const p = posTas(t), miring = 1 - seg(t, 2.35, 2.95);
          tas.position.copy(p); tas.scale.setScalar(1.37);
          tas.rotation.set(-0.3 * miring, 0.35 * miring + 0.1, 0.06 * Math.sin(t * 8.5) * miring);
          const kibar = 0.16 * Math.sin(t * 11) * miring + 0.03 * Math.sin(t * 3);
          letakCatatan(cat, p.clone().add(V(-0.02, 0.68, 0.44)), 0.14, -0.12, 0.05 + kibar, null);
          pasangSepatu(O, t, sepatu, 1, sepatuLantai);
          // ekor kucing keluar tas bergoyang; cakar ikut hormat di s140
          kucing.ekor.position.copy(p).add(V(-0.22, 0.72, -0.12));
          kucing.ekor.rotation.set(0.25 * miring, 0.3, 0.45 + 0.3 * Math.sin(t * 5.2));
          const hormat = seg(t, 3.3, 3.9);
          kucing.cakar.position.copy(p).add(V(0.24, 0.66 + 0.22 * hormat, 0.08));
          kucing.cakar.rotation.set(-0.5 * miring - 0.35 * hormat, 0.2, -0.55 * hormat + 0.12 * Math.sin(t * 6));
          B.sisir.position.copy(O.gantung(t, [0.24, 0.46, -0.03]));
          B.sisir.rotation.set(0.3, O.P(t).hadap + 0.55, -0.62 + 0.08 * Math.sin(t * 6) * miring); B.sisir.scale.setScalar(1.4);
        };
      },
      kamera: {
        s130: { ukuran: 'sedang', dalam: [0, 2.5833], aset: ['arsy', 'tas', 'catatan', 'sepatu-beda', 'sisir', 'kunci', 'kucing'],
          di: (t) => { const u = seg(t, 0, 2.5833);
            return { pos: V(lerp(-1.95, -0.75, u), 1.5, 4.35), lihat: V(lerp(-0.7, 0.42, u), 0.75, -0.5), fov: 35 }; } },
        s140: { ukuran: 'sedang', dalam: [2.5833, 5.4583], aset: ['arsy', 'tas', 'catatan', 'kunci', 'kucing'],
          di: () => ({ pos: V(-1.25, 1.34, 2.8), lihat: V(0.55, 0.92, -1.1), fov: 34 }) },
      },
    },
  },
});
