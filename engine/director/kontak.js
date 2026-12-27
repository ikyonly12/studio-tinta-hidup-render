// Titik kontak yang dihitung dari mesin gerak, bukan diketik. Dipakai sutradara untuk menaruh bunyi tepat saat benda bersentuhan.
import { langkah } from '../motion/langkah.js';
// Cari saat tapak berubah dari melayang ke menapak. Untuk langkah.js bawaan hasilnya k*H (kaki 0 menapak di t = 0).
export function kontakLangkah(opsi = {}, { sampai = 60, geser = 0 } = {}) {
  const G = langkah(opsi), dt = 1 / 240, out = [];
  for (const i of [0, 1]) {
    let tadi = G.kaki(i, -dt).tapak ? -1 : 0, kTadi = G.kaki(i, -dt).k, diam = 0;
    for (let n = 0; n * dt <= sampai && diam < 4 / dt; n++) {
      const t = n * dt, F = G.kaki(i, t), baru = F.tapak && (tadi === 0 || F.k !== kTadi);
      if (baru) { let a = t - dt, b = t; for (let q = 0; q < 24; q++) { const m = (a + b) / 2, M = G.kaki(i, m); M.tapak && M.k === F.k ? (b = m) : (a = m); } out.push({ t: Math.max(0, +b.toFixed(5)), kaki: i, x: +(G.kaki(i, b).s + geser).toFixed(4) }); diam = 0; } else diam++;
      tadi = F.tapak ? -1 : 0; kTadi = F.k;
    }
  }
  return out.sort((p, q) => p.t - q.t);
}
export const lajuLangkah = (opsi = {}) => { const G = langkah(opsi); return (t) => G.S(t); };
// Posisi mendatar di layar: -1 tepi kiri, +1 tepi kanan. geserKamera = perpindahan kamera ke +x dunia (kamera yang mengikuti tokoh).
export function layarX(kam, titik, rasio, geserKamera = 0) {
  const [px, py, pz] = kam.pos, [tx, ty, tz] = kam.target, f = [tx - px, ty - py, tz - pz], L = Math.hypot(...f), d = f.map((v) => v / L), rl = Math.hypot(d[2], d[0]) || 1, r = [-d[2] / rl, 0, d[0] / rl];
  const q = [titik[0] - px - geserKamera, titik[1] - py, titik[2] - pz], z = q[0] * d[0] + q[1] * d[1] + q[2] * d[2], x = q[0] * r[0] + q[2] * r[2];
  return z <= 0 ? 0 : x / (z * Math.tan((kam.fov * Math.PI) / 360) * rasio);
}
