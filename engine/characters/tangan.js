// Pose tangan gaya tinta. lekuk = lengkung telunjuk, tengah, kelingking (0 lurus, 2.2 mengepal); jempol = [lipat, buka].
import { clamp } from '../core/util.js';
export const TANGAN = {
  santai: { lekuk: [0.42, 0.46, 0.5], buka: 0.16 },
  terbuka: { lekuk: [0.06, 0.04, 0.1], buka: 0.95, jempol: [0.25, 1] },
  tunjuk: { lekuk: [0.03, 2.1, 2.1], panjang: [1.42, 1, 1], buka: 0.08, jempol: [1.6, -0.3] },
  kepal: { lekuk: [2.1, 2.1, 2.1], buka: 0.02, jempol: [1.7, -0.35] },
  genggam: { lekuk: [1.15, 1.15, 1.15], buka: 0.1, jempol: [1.1, 0.15] },
  cubit: { lekuk: [1.05, 0.55, 0.35], buka: 0.3, jempol: [1.0, -0.1] } };
export const pose = (n, s = 1) => { const q = TANGAN[n] ?? TANGAN.santai; return { ...q, lekuk: s < 0 ? [...q.lekuk].reverse() : q.lekuk, panjang: q.panjang && (s < 0 ? [...q.panjang].reverse() : q.panjang) }; }; // jari disimpan dari sisi jempol
export const campurPose = (a, b, u) => ({ lekuk: a.lekuk.map((x, i) => x + (b.lekuk[i] - x) * u), buka: a.buka + (b.buka - a.buka) * u, jempol: (a.jempol ?? [0.9, a.buka]).map((x, i) => x + ((b.jempol ?? [0.9, b.buka])[i] - x) * u) });
// Titik pada lengkung jari: pangkal a, arah lurus d, arah telapak n, panjang L, lekuk lk
export const jariDi = (a, d, n, L, lk, u) => { const q = lk * 1.5, k = Math.abs(q) < 0.05 ? 0.05 : q; return a.clone().addScaledVector(d, (L * Math.sin(k * u)) / k).addScaledVector(n, (L * (1 - Math.cos(k * u))) / k); };
// Jarak titik ke permukaan benda. bola { p, r }; silinder { p, r, sumbu }
const keBenda = (q, B) => { const v = q.clone().sub(B.p); if (B.sumbu) v.addScaledVector(B.sumbu, -v.dot(B.sumbu)); return v.length() - B.r; };
// Lekuk terbesar yang belum menembus benda: jari menutup sampai menyentuh, lalu berhenti
export function lekukSampai(a, d, n, L, tebal, B, maks = 2) { const aman = (lk) => { for (let i = 2; i <= 6; i++) if (keBenda(jariDi(a, d, n, L, lk, i / 6), B) < tebal * 0.72) return false; return true; }; let lo = 0; if (!aman(0)) return 0; for (let lk = 0.08; lk <= maks; lk += 0.08) { if (!aman(lk)) break; lo = lk; } return clamp(lo, 0, maks); }
// Sama, tetapi menurut bentuk bendanya sendiri: uji(titik) = jarak ke permukaan, negatif di dalam. Jari yang lurus pun sudah menembus akan direntang ke belakang; bila tetap tidak ada yang aman, dipilih yang paling sedikit menembus.
export function lekukBentuk(a, d, n, L, tebal, uji, maks) { const sela = (lk) => { let m = 1e9; for (let i = 1; i <= 6; i++) m = Math.min(m, uji(jariDi(a, d, n, L, lk, i / 6))); return m; }; let baik = null, terbaik = [-1e9, 0]; for (let lk = -0.4; lk <= maks + 1e-6; lk += 0.08) { const m = sela(lk); if (m > terbaik[0]) terbaik = [m, lk]; if (m >= tebal * 0.72) baik = lk; else if (baik !== null) break; } return baik ?? terbaik[1]; }
// Letak pergelangan supaya telapak menempel pada benda. n = arah telapak menghadap (ke benda), d = arah jari
export const genggamDi = (B, n, d, sz) => B.p.clone().addScaledVector(n, -(B.r + 0.021 * sz)).addScaledVector(d, -0.05 * sz);
