// Pemutar jejak mulut di sisi render: fungsi murni dari waktu, aman untuk render acak. Hasilnya langsung masuk ke P.mulut (mulut.js).
export function mulutPada(jejak, detik) {
  const f = Math.floor(detik * jejak.fps + 1e-6); if (f < 0 || f >= jejak.frames) return null;
  return Object.fromEntries(jejak.kunci.map((k, i) => [k, jejak.nilai[f][i]]));
}
const LEBUR = 0.12, halus = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
// Mulut satu tokoh pada detik t adegan: { m: bentuk, k: 0..1 }, atau null bila ia diam. k = 1 selama ucapan; di luar itu melebur 0,12 detik supaya mulut tidak melompat. ucapan diisi sutradara lewat timeline.json.
export function bicara(ucapan, rig, t) {
  let R = null; for (const U of ucapan ?? []) { if (U.rig !== rig) continue; const d = t - U.mulai / U.fpsAdegan, akhir = U.frames / U.fps, k = d < -1e-6 ? halus(1 + d / LEBUR) : d >= akhir - 1e-6 ? halus(1 - (d - akhir + 1 / U.fps) / LEBUR) : 1;
    if (k > (R?.k ?? 0)) R = { k, m: mulutPada(U, Math.min(Math.max(d, 0), (U.frames - 1) / U.fps)) }; } return R;
}
export const dariMouth = (v) => { const L = (a, b) => a + (b - a) * v; return { w: L(0.0282, 0.0225), up: L(0.0086, 0.0274), dn: L(0.0086, 0.0274), lidah: v }; }; // mulut sederhana 0..1 untuk aksi tanpa ekspresi
// Gabungkan ucapan ke mulut dasar (ekspresi). Tanpa ucapan, dasar dikembalikan apa adanya.
export function ucapkan(dasar, mouth, ucap) { if (!ucap) return dasar; const D = dasar ?? dariMouth(mouth), H = { ...D }; for (const [n, v] of Object.entries(ucap.m)) H[n] = (D[n] ?? 0) * (1 - ucap.k) + v * ucap.k; return H; }
// Orang yang berteriak membuka mulut lebih lebar daripada orang yang berbicara. k = 1 biasa; penutupan bibir (M, B, P) tetap tertutup.
export function lantang(ucap, k = 1.9) { if (!ucap || k === 1) return ucap; const T = 0.0035, b = (x, maks) => (x <= T ? x : Math.min(maks, T + (x - T) * k)); return { ...ucap, m: { ...ucap.m, up: b(ucap.m.up, 0.022), dn: b(ucap.m.dn, 0.05), w: ucap.m.w * (1 + 0.12 * (k - 1)) } }; }
