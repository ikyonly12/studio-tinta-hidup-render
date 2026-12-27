// Pergelangan tangan sebagai sendi sungguhan. Lengan bawah memuntir lebih dulu, baru pergelangan menekuk dan miring; semuanya berbatas.
// Netral: telapak menghadap ke badan dan ibu jari di sisi siku menekuk, seperti tangan yang hendak berjabat.
import * as THREE from 'three'; import { V } from '../core/util.js';
const R = Math.PI / 180, Y = V(0, 1, 0);
export const BATAS = { puntir: 82 * R, tekuk: 58 * R, tengadah: 52 * R, miring: 22 * R };
// Lunak: tidak berubah sampai 75% batas, lalu mendekati batas tanpa sentakan
export const lunak = (x, maks) => { const a = Math.abs(x), k = 0.75 * maks; return a <= k ? x : Math.sign(x) * (k + (maks - k) * Math.tanh((a - k) / (maks - k))); };
const batasi = ([p, t, m]) => [lunak(p, BATAS.puntir), lunak(t, t > 0 ? BATAS.tekuk : BATAS.tengadah), lunak(m, BATAS.miring)];
// Rangka netral dari lengan: bahu, siku, pergelangan; kutub dipakai saat lengan hampir lurus. s = -1 atau 1.
export function netral(bahu, siku, tgn, kutub, s) { const la = tgn.clone().sub(siku).normalize(), r = tgn.clone().sub(bahu).normalize(), e = siku.clone().sub(bahu); e.addScaledVector(r, -e.dot(r)); const p = kutub.clone().addScaledVector(r, -kutub.dot(r)).normalize(); if (e.length() > 1e-4) p.lerp(e.normalize(), 0.5).normalize();
  const n = p.cross(r).multiplyScalar(s); n.addScaledVector(la, -n.dot(la)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(la.clone().cross(n), la, n)); }
// sudut [puntir, tekuk, miring]: puntir > 0 telapak ke bawah, < 0 menengadah; tekuk > 0 ke arah telapak; miring > 0 ke arah kelingking
export const dariSudut = ([p, t, m], s) => { const w = V(t, 0, m * s), a = w.length(); return new THREE.Quaternion().setFromAxisAngle(Y, p * s).multiply(a > 1e-8 ? new THREE.Quaternion().setFromAxisAngle(w.divideScalar(a), a) : new THREE.Quaternion()); };
export function keSudut(q, s) { if (q.w < 0) q = new THREE.Quaternion(-q.x, -q.y, -q.z, -q.w); const l = Math.hypot(q.y, q.w) || 1, T = new THREE.Quaternion(0, q.y / l, 0, q.w / l), w = T.clone().invert().multiply(q), a = 2 * Math.acos(Math.min(1, Math.abs(w.w))) * Math.sign(w.w || 1), h = Math.hypot(w.x, w.z), k = h > 1e-7 ? a / h : 2; return [2 * Math.atan2(q.y, q.w) * s, w.x * k, w.z * k * s]; }
// Arah tangan akhir. d dan n (arah jari dan telapak) untuk memegang benda; sendi untuk gerak bebas; bebas 0..1 mencampur keduanya.
export function pergelangan(N, s, { d, n, sendi, bebas = sendi ? 1 : 0 }) { if (!sendi) bebas = 0; let S = null, minta = null; // tanpa sudut sendi tidak ada sikap bebas yang bisa dituju
  if (d && bebas < 1) { const z = n.clone().addScaledVector(d, -n.dot(d)).normalize(), H = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(d.clone().cross(z), d, z)); minta = keSudut(N.clone().invert().multiply(H), s); S = batasi(minta); }
  if (sendi) { const B = batasi(sendi); S = S ? S.map((x, i) => x + (B[i] - x) * bebas) : B; }
  const lebih = minta ? Math.max(...minta.map((x, i) => Math.abs(x - batasi(minta)[i]))) * (1 - bebas) / R : 0; return { q: N.clone().multiply(dariSudut(S, s)), sudut: S.map((x) => x / R), minta: minta?.map((x) => x / R), lebih }; }
