// Gerak luwes bawaan untuk aksi yang posenya ditulis per waktu: bagian yang ringan menyusul bagian yang berat, dan tidak ada yang berhenti serentak.
// Semuanya fungsi murni dari t (lihat pegas.js), jadi aman untuk render acak, motion blur, dan shard.
import { pegas, hidup } from './pegas.js';
// f(t) -> [yaw, pitch, roll] sasaran. Hasilnya terlambat sedikit, lewat sedikit, lalu tetap hidup.
export function kepalaLuwes(f, t, { benih = 0, mikro = 1, hz = 3.2, redam = 0.6 } = {}) { const k = pegas(f, t, { hz, redam, n: 28 }); return { yaw: k[0] + 0.022 * mikro * hidup(t, benih, 1.1), pitch: k[1] + 0.014 * mikro * hidup(t, benih + 3, 1.3), roll: k[2] + 0.014 * mikro * hidup(t, benih + 7, 0.9) }; }
// Lengan saat jalan: bandul yang masih berayun sesudah kaki berhenti; telapak telat dari pergelangan; jari telat dari telapak, kelingking terakhir.
export function lenganJalan(J, t, ayunan, { turun = 0, geser = 0 } = {}) { const g = (s) => pegas(ayunan, s, { hz: 2.6, redam: 0.32, n: 16 }), a0 = g(t), b0 = g(t - 0.075), jari = [0, 1, 2, 3].map((i) => g(t - 0.1 - i * 0.022));
  return [-1, 1].map((s) => { const k = s < 0 ? 0.94 : 1, a = s * a0 * k, b = s * b0 * k; return { a, wrist: [s * 0.262 + geser, 0.705 + turun + 0.035 * a * a + (a > 0 ? 0.02 * a : 0), -0.35 + 0.15 * a], dir: [s * 0.05, -1, 0.1 + 0.36 * b + 0.5 * (b - a) * 0.36], palm: [-s, 0, 0.15], curl: [0.62, 0.68, 0.74, 0.82].map((q, i) => q + 0.13 * s * jari[i]), thumb: 0.45, spread: 0.25 }; }); }
// Jari susul-menyusul untuk pose tangan [pergelangan, arah, telapak, lipatan jari[4], ibu jari, bukaan]; ambil(t) mengembalikan daftar tangan pada waktu t. Kecilkan telat menjadi 0 saat tangan mendarat, supaya jari tidak menembus badan.
export function jariSusul(tangan, ambil, t, telat = 0.028) { const L = [1, 2, 3].map((i) => ambil(t - i * telat)); return tangan.map((T, j) => { const o = [...T]; o[3] = T[3].map((c, i) => (i ? L[i - 1][j][3][i] : c)); return o; }); }
