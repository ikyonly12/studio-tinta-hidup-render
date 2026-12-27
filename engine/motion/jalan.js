// Jalan, lari, dan naik tangga dari satu daftar pendaratan kaki. Kaki tidak pernah bergeser saat menapak karena badan mengikuti kaki, bukan sebaliknya.
import * as THREE from 'three'; import gsap from 'gsap'; import { V, clamp } from '../core/util.js'; import { tabel } from './pegas.js'; import { pijak } from './membal.js';
// Kunci gerak lewat GSAP: trek({nilai awal}, [[detik, lama, {tujuan}, ease?], ...], sampai detik)
export function trek(awal, L, lama) { const P = { ...awal }, tl = gsap.timeline({ paused: true }).set(P, {}, 0); for (const [t, d, o, e = 'sine.inOut'] of L) tl.to(P, { ...o, duration: Math.max(d, 1e-3), ease: e }, t); tl.set({}, {}, lama + 1); return tabel((s) => { tl.time(0).time(clamp(s, 0, lama + 1)); return { ...P }; }, -0.8, lama + 1); }
// L: [{ t, c: Vector3, a: arah hadap, ayun?, angkat?, tb? }]. Dua isi pertama adalah berdiri awal. Kaki bergantian mulai dari `mulai` (-1 kiri, 1 kanan).
export function jejakan(L, { jarak = 0.09, mulai = -1, ayun = 0.16, angkat = 0.07, sepatu = 0.12, putar = 0 } = {}) {
  const N = L.length - 1, sisi = (n) => (n % 2 ? -mulai : mulai), kakiDi = (x, n) => ({ ...x, p: x.c.clone().add(V(Math.cos(x.a), 0, -Math.sin(x.a)).multiplyScalar(sisi(n) * jarak)) }), J = [-1, 1].map((s) => L.map(kakiDi).filter((_, n) => sisi(n) === s));
  const tb = L.map((x) => x.tb ?? x.t); // waktu badan; berbeda dari waktu kaki saat dua kaki mendarat bersamaan
  const fase = (t) => { let n = 1; while (n < N && t >= tb[n + 1]) n++; if (n >= N) return N; const g = tb[n + 1] - Math.max(tb[n], -8), d = Math.min(g, 0.34); return n + clamp((t - (tb[n + 1] - d)) / d); };
  const di = (f) => { const x = clamp(f, 0, N), i = Math.min(N - 1, Math.floor(x)), u = x - i; return [L[i], L[i + 1], u]; }, rata = (f, a, b, amb) => { let s = 0; for (let i = 0; i < 9; i++) { const [p, q, u] = di(f + a + ((b - a) * (i + 0.5)) / 9); s += amb(p) + (amb(q) - amb(p)) * u; } return s / 9; };
  const akar = (t) => { const f = fase(t); return V(rata(f, -1, 0, (p) => p.c.x), rata(f, -1.25, -0.25, (p) => p.c.y), rata(f, -1, 0, (p) => p.c.z)); };
  return { L, J, fase, akar, hadap: (t) => rata(fase(t), -1, 0, (p) => p.a), laju: (t) => akar(t + 0.05).distanceTo(akar(t - 0.05)) / 0.1, tapak: L.slice(2).map((x) => x.t),
    kaki: (t) => J.map((j) => { const q = pijak(j, t, { ayun, angkat, sepatu }); let k = 0; while (k < j.length - 1 && t >= j[k + 1].t) k++; const A = j[k], B = j[k + 1] ?? A, u = B === A || q.diam ? 0 : clamp((t - (B.t - 0.16)) / 0.16); return { ...q, arah: A.a + (B.a - A.a) * u }; }) };
}
// Deretan pendaratan: garis lurus n langkah, atau satu tangga penuh satu anak tangga per langkah
export const berdiri = (c, a) => [{ t: -9, c, a }, { t: -9, c, a }];
export function susunLangkah(mulai, bagian) { let t = mulai; const o = []; for (const b of bagian) for (const x of b.titik) { t += x.dt ?? b.dt; o.push({ t, c: x.c, a: x.a, ayun: x.ayun ?? b.ayun, angkat: x.angkat ?? b.angkat }); } return o; }
