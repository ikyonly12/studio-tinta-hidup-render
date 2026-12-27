// Waktu lakon dan waktu shot dipisah. Gerak ditulis dalam detik LAKON seolah berjalan biasa; tempo memetakan detik SHOT ke detik lakon:
// berhenti sekejap di benturan (beku), melambat (laju < 1), atau dipercepat (laju > 1). Fungsi murni, selalu maju, dan bisa dibalik.
// tempo([{ t: 2.1, beku: 3 }, { dari: 1.2, sampai: 1.8, laju: 0.4, halus: 0.15 }]) -> { ke, dari, lama, goyang, beku }
//   t, dari, sampai, halus = detik lakon. beku = jumlah frame (2 sampai 4 sudah terasa). halus = lama peralihan laju di tiap ujung, di dalam rentangnya.
//   T.ke(detikShot) -> detik lakon, dipakai pose. T.dari(detikLakon) -> detik shot, dipakai suara, teks, dan potongan. T.ke(T.dari(p)) === p.
import { FPS } from '../core/waktu.js';
// Integral smoothstep 0..x, dan jendela berujung halus: 0 di luar rentang, 1 di tengah
const luas = (u) => (u <= 0 ? 0 : u >= 1 ? u - 0.5 : u * u * u * (1 - u / 2)), jendela = (p, { dari, sampai, halus: h }) => { const x = Math.min(p, sampai) - dari; if (x <= 0) return 0; if (!h) return x; const l = sampai - dari, naik = (y) => h * luas(y / h); return naik(x) - naik(Math.max(0, x - (l - h))); };
export function tempo(L = [], { fps = FPS } = {}) {
  const K = L.filter((x) => x.beku != null || x.laju == null).map((x) => ({ goyang: 1, ...x, beku: x.beku ?? 3 })).sort((a, b) => a.t - b.t), R = L.filter((x) => x.laju != null).map((x) => ({ halus: 0.15, ...x })).sort((a, b) => a.dari - b.dari);
  for (const k of K) if (!Number.isFinite(k.t) || !(k.beku >= 0)) throw new Error(`tempo: beku butuh t dan jumlah frame, dapat ${JSON.stringify(k)}`);
  R.forEach((r, i) => { if (!(r.sampai > r.dari) || !(r.laju > 0)) throw new Error(`tempo: rentang ${r.dari} sampai ${r.sampai} dengan laju ${r.laju} tidak sah`); if (i && r.dari < R[i - 1].sampai - 1e-9) throw new Error(`tempo: rentang ${r.dari} bertumpuk dengan rentang sebelumnya`); r.halus = Math.min(r.halus, (r.sampai - r.dari) / 2); });
  // Detik shot tanpa beku, lalu ditambah semua beku yang sudah lewat. Beku tepat di p belum dihitung, jadi dari(t) = awal beku.
  const lurus = (p) => R.reduce((s, r) => s + (1 / r.laju - 1) * jendela(p, r), p), beku = K.map((k) => ({ ...k, lama: k.beku / fps })), sebelum = (p, ikut) => beku.reduce((s, k) => s + (k.t < p - 1e-9 || (ikut && k.t <= p + 1e-9) ? k.lama : 0), 0);
  const dari = (p) => lurus(p) + sebelum(p), balik = (s) => { let a = -1, b = 1; while (lurus(a) > s) a *= 2; while (lurus(b) < s) b *= 2; for (let i = 0; i < 80 && b - a > 1e-13; i++) { const m = (a + b) / 2; lurus(m) < s ? (a = m) : (b = m); } return (a + b) / 2; };
  beku.forEach((k) => (k.mulai = dari(k.t))); for (let i = 1; i < beku.length; i++) if (beku[i].t - beku[i - 1].t < 1e-9) beku[i].mulai = beku[i - 1].mulai + beku[i - 1].lama;
  const di = (s) => beku.find((k) => s >= k.mulai - 1e-9 && s < k.mulai + k.lama - 1e-9), T = {
    ke: (s) => { let geser = 0; for (const k of beku) { if (s < k.mulai) break; if (s < k.mulai + k.lama) return k.t; geser += k.lama; } return R.length ? balik(s - geser) : s - geser; },
    dari, lama: (p) => lurus(p) + sebelum(p, true), laju: (s) => (T.ke(s + 1e-4) - T.ke(s - 1e-4)) / 2e-4,
    // Keadaan beku pada detik shot: frame keberapa (0, 1, ...) dan sisanya. null bila waktu sedang berjalan.
    beku: (s) => { const k = di(s); return k ? { ...k, frame: Math.floor((s - k.mulai) * fps + 1e-6), u: (s - k.mulai) / k.lama } : null; },
    // Getar kecil selama beku supaya terbaca sebagai pukulan, bukan gambar macet. Berganti arah tiap frame, mengecil. Satuan meter untuk kuat 1.
    goyang: (s) => { const k = di(s); if (!k || !k.goyang) return { x: 0, y: 0 }; const f = Math.floor((s - k.mulai) * fps + 1e-6), a = 0.018 * k.goyang * (1 - f / (k.beku + 1)), z = f % 2 ? -1 : 1; return { x: z * a, y: -z * a * 0.45 }; }, daftar: [...beku, ...R] }; return T;
}
