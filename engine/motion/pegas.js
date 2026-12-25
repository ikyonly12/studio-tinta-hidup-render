// Gerak susulan. Nilai yang mengikuti sasaran lewat pegas teredam: terlambat sedikit, lewat sedikit, lalu tenang.
// Dihitung sebagai rata-rata berbobot dari sasaran di masa lalu (konvolusi dengan tanggapan pegas), jadi tanpa state antar-frame
// dan aman untuk render acak, motion blur, maupun shard.
const inti = new Map();
export function kernel(hz, redam, n) { const k = `${hz}|${redam}|${n}`; if (inti.has(k)) return inti.get(k); const w = 2 * Math.PI * hz, z = Math.min(redam, 0.999), wd = w * Math.sqrt(1 - z * z), T = 4.2 / (z * w), L = []; let s = 0;
  for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n) * T, h = Math.exp(-z * w * u) * Math.sin(wd * u); L.push([u, h]); s += h; } for (const q of L) q[1] /= s; inti.set(k, L); return L; }
const tambah = (o, v, k) => { if (typeof v === 'number') return (o ?? 0) + v * k; o ??= Array.isArray(v) ? v.map(() => 0) : {}; for (const n of Object.keys(v)) o[n] = tambah(o[n], v[n], k); return o; };
// f(t) boleh mengembalikan angka, daftar angka, atau objek berisi keduanya. hz kecil = berat; redam < 1 = ada ayunan sisa.
export const pegas = (f, t, { hz = 2.4, redam = 0.55, n = 18 } = {}) => { let o; for (const [u, h] of kernel(hz, redam, n)) o = tambah(o, f(t - u), h); return o; };
// Rekam fungsi mahal ke tabel rapat lalu baca dengan sisipan kubik. Tabel hanya bergantung pada rentangnya, bukan urutan render.
export function tabel(f, a, b, dt = 1 / 96) { const n = Math.ceil((b - a) / dt) + 1, L = Array.from({ length: n }, (_, i) => f(a + i * dt)), K = Object.keys(L[0]); return (t) => { const x = Math.min(n - 1.001, Math.max(0, (t - a) / dt)), i = Math.floor(x), u = x - i, p = L[Math.max(0, i - 1)], q = L[i], r = L[i + 1], s = L[Math.min(n - 1, i + 2)], o = {}; for (const k of K) o[k] = q[k] + 0.5 * u * (r[k] - p[k] + u * (2 * p[k] - 5 * q[k] + 4 * r[k] - s[k] + u * (3 * (q[k] - r[k]) + s[k] - p[k]))); return o; }; }
// Getaran halus tak berulang, -1..1, dari jumlah sinus dengan perbandingan irasional. Dipakai supaya tokoh tidak pernah benar-benar beku.
export const hidup = (t, benih = 0, laju = 1) => { const x = t * laju; return 0.5 * Math.sin(x * 1.13 + benih * 2.1) + 0.31 * Math.sin(x * 2.37 + benih * 4.7 + 1) + 0.19 * Math.sin(x * 4.19 + benih * 1.3 + 2); };
// Lapisan untuk pose yang sudah jadi: kepala menyusul lewat pegas, ditambah gerak mikro. Badan, tangan, dan kaki tidak disentuh supaya kontak benda tetap.
export function susulKepala(fP, t, { benih = 0, mikro = 1, hz = 3.2, redam = 0.6 } = {}) { const P = fP(t), k = pegas((s) => { const p = fP(s); return [p.yaw, p.pitch, p.roll]; }, t, { hz, redam, n: 12 }); P.yaw = k[0] + 0.022 * mikro * hidup(t, benih, 1.1); P.pitch = k[1] + 0.014 * mikro * hidup(t, benih + 3, 1.3); P.roll = k[2] + 0.014 * mikro * hidup(t, benih + 7, 0.9); return P; }
