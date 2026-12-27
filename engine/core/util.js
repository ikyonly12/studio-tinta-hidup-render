import * as THREE from 'three';
export const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Tabung dengan radius berubah. pts: Vector3[], rad: fungsi 0..1 -> radius
export function taper(pts, rad, seg = 24, rs = 10) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const g = new THREE.TubeGeometry(c, seg, 1, rs, false), p = g.attributes.position, P = V(), v = V();
  for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, P); const r = Math.max(rad(i / seg), 1e-4);
    for (let j = 0; j <= rs; j++) { const k = i * (rs + 1) + j; v.fromBufferAttribute(p, k).sub(P).multiplyScalar(r).add(P); p.setXYZ(k, v.x, v.y, v.z); } }
  g.computeVertexNormals(); return g;
}

// Badan parametrik: profil [y, r] diputar, dengan penampang superelips
export class Form {
  constructor({ prof, hx, hy, hz, n = 2 }) {
    Object.assign(this, { hx, hy, hz, n });
    const c = new THREE.CatmullRomCurve3(prof.map(([y, r]) => V(r, y, 0)), false, 'centripetal');
    this.tab = c.getPoints(400).map((p) => [p.y, Math.max(0, p.x)]);
  }
  R(y) { const t = this.tab; if (y <= t[0][0]) return t[0][1]; if (y >= t[t.length - 1][0]) return t[t.length - 1][1];
    let a = 0, b = t.length - 1; while (b - a > 1) { const m = (a + b) >> 1; t[m][0] <= y ? (a = m) : (b = m); }
    return lerp(t[a][1], t[b][1], (y - t[a][0]) / (t[b][0] - t[a][0] || 1)); }
  at(ang, y, off = 0) { const s = Math.sin(ang), c = Math.cos(ang), k = Math.pow(Math.abs(s) ** this.n + Math.abs(c) ** this.n, -1 / this.n), R = this.R(y);
    return V((this.hx * R + off) * k * s, y * this.hy, (this.hz * R + off) * k * c); }
  // titik di permukaan depan untuk koordinat x,y dalam meter
  face(x, y, off = 0) { const f = (x, y) => { const yy = y / this.hy, R = this.R(yy), u = clamp(Math.abs(x / (this.hx * R)), 0, 0.999); return V(x, y, this.hz * R * (1 - u ** this.n) ** (1 / this.n)); };
    const p = f(x, y), e = 0.004, dx = f(x + e, y).sub(f(x - e, y)), dy = f(x, y + e).sub(f(x, y - e)), nrm = dx.cross(dy).normalize();
    return { p: p.addScaledVector(nrm, off), n: nrm }; }
  geo({ y0 = -1, y1 = 1, off = 0, seg = 72, rows = 56, warp, a0 = 0, a1 = Math.PI * 2 } = {}) {
    const pos = [], uv = [], idx = [];
    for (let j = 0; j <= rows; j++) { const t = 0.5 - 0.5 * Math.cos((j / rows) * Math.PI);
      for (let i = 0; i <= seg; i++) { const a = lerp(a0, a1, i / seg), lo = typeof y0 === 'function' ? y0(a) : y0, hi = typeof y1 === 'function' ? y1(a) : y1, y = lerp(lo, hi, t);
        const p = this.at(a, y, typeof off === 'function' ? off(a, t) : off); if (warp) warp(p, a, t); pos.push(p.x, p.y, p.z); uv.push(i / seg, t); } }
    const w = seg + 1; for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const k = j * w + i; idx.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (Math.abs(a1 - a0 - Math.PI * 2) < 1e-6) { const N = g.attributes.normal; for (let j = 0; j <= rows; j++) { const a = j * w, b = a + seg, n = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z); } }
    return g;
  }
}
// Kotak dengan tepi tumpul
export function rbox(w, h, d, r = 0.012, s = 3) {
  const g = new THREE.BoxGeometry(w, h, d, s * 2, s * 2, s * 2), p = g.attributes.position, v = V(), q = V(); r = Math.min(r, w / 2, h / 2, d / 2);
  // pindahkan garis bantu ke dekat tepi supaya lengkung hanya di sudut
  const snap = (x, H) => { const u = Math.round((x / H) * s) , a = Math.abs(u); return a === 0 ? 0 : Math.sign(u) * (a === s ? H : H - r * (1 - (a - 1) / (s - 1)) ); };
  for (let i = 0; i < p.count; i++) { v.set(snap(p.getX(i), w / 2), snap(p.getY(i), h / 2), snap(p.getZ(i), d / 2)); q.set(clamp(v.x, -w / 2 + r, w / 2 - r), clamp(v.y, -h / 2 + r, h / 2 - r), clamp(v.z, -d / 2 + r, d / 2 - r)); v.sub(q); if (v.lengthSq() > 0) v.setLength(r); v.add(q); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
export function ik(S, W, a, b, pole) { const d = W.clone().sub(S), L = clamp(d.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3); d.normalize();
  const x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x)), n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return { elbow: S.clone().addScaledVector(d, x).addScaledVector(n, h), wrist: S.clone().addScaledVector(d, L), reach: W.distanceTo(S) <= a + b }; }
