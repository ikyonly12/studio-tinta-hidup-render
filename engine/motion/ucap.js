// Muka yang ikut berbicara. Mulut saja tidak cukup: di suku kata yang ditekan alis, mata, pipi, dan kepala ikut bergerak.
// Fungsi murni dari t. Mengembalikan P baru; P asli tidak diubah, jadi aman walau pose dihitung berulang.
import { bicara, ucapkan, lantang } from '../audio/mulut.mjs';
const LEBAR = 0.15, jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// Tekanan ucapan 0..1 pada detik t: bukaan mulut yang dihaluskan, dibanding bukaan terbesar di kalimat itu. Naik sedikit lebih awal daripada mulutnya.
export function tekanan(ucapan, rig, t) {
  let R = 0; for (const U of ucapan ?? []) { if (U.rig !== rig) continue; const d = t + 0.04 - U.mulai / U.fpsAdegan, n = U.frames, iu = U.kunci.indexOf('up'), id = U.kunci.indexOf('dn'); if (d < -LEBAR || d > n / U.fps + LEBAR) continue;
    let puncak = 0.012, s = 0, w = 0; for (const v of U.nilai) puncak = Math.max(puncak, v[iu] + v[id]);
    for (let f = Math.floor((d - LEBAR) * U.fps) - 1; f <= (d + LEBAR) * U.fps + 1; f++) { const x = Math.abs((f + 0.5) / U.fps - d) / LEBAR; if (x >= 1) continue; const g = 0.5 + 0.5 * Math.cos(Math.PI * x); w += g; if (f >= 0 && f < n) s += g * (U.nilai[f][iu] + U.nilai[f][id]); }
    if (w) R = Math.max(R, jepit((s / w / puncak - 0.18) / 0.6)); } return R;
}
// k: lantangnya mulut (1 biasa, 2 berteriak). kepala: 0 bila badan tokoh sedang kaku dan hanya muka yang hidup.
export function berucap(P, ucapan, rig, t, { k = 1.35, kepala = 1 } = {}) {
  const u = lantang(bicara(ucapan, rig, t), k); if (!u) return { P, ucap: null };
  const a = tekanan(ucapan, rig, t), kuat = 0.8 + 0.35 * (k - 1), A = P.alis ?? [[P.browL ?? 0, 0.12 * (P.browL ?? 0)], [P.browR ?? 0, 0.16 * (P.browR ?? 0)]], b = P.buka ?? [P.wide ?? 1, P.wide ?? 1];
  // Alis meneruskan emosi yang sudah ada: yang mengerut makin mengerut, yang lain terangkat
  const alis = A.map(([n, r]) => (r < -0.08 ? [n - 0.45 * a * kuat, r - 0.12 * a * kuat] : [n + 0.6 * a * kuat, r]));
  return { ucap: u, P: { ...P, mulut: ucapkan(P.mulut, P.mouth ?? 0, u), alis, buka: b.map((x) => x + 0.09 * a * kuat), pipi: a, pitch: (P.pitch ?? 0) + 0.05 * a * kuat * kepala } };
}
