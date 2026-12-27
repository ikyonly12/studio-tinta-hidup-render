// Kepala dewasa beranatomi wajar: tempurung ke belakang, tulang pipi titik terlebar, rahang menyempit, dagu maju. Antarmukanya sama dengan Form (at, face, geo).
import * as THREE from 'three'; import { V, Form, lerp, clamp } from '../core/util.js';
const kurva = (L, k) => { const c = new THREE.CatmullRomCurve3(L.map((q) => V(q[k], q[0], 0)), false, 'centripetal'); return c.getPoints(500).map((p) => [p.y, Math.max(0, p.x)]); };
const baca = (t, y) => { if (y <= t[0][0]) return t[0][1]; if (y >= t[t.length - 1][0]) return t[t.length - 1][1]; let a = 0, b = t.length - 1; while (b - a > 1) { const m = (a + b) >> 1; t[m][0] <= y ? (a = m) : (b = m); } return lerp(t[a][1], t[b][1], (y - t[a][0]) / (t[b][0] - t[a][0] || 1)); };
// y (-1 dagu, 1 ubun-ubun), lebar, depan, belakang: bagian dari hx, hz, hzb
const RANGKA = [[-1, 0, 0, 0], [-0.985, 0.25, 0.34, 0.3], [-0.93, 0.43, 0.56, 0.5], [-0.8, 0.66, 0.7, 0.62], [-0.55, 0.85, 0.86, 0.68], [-0.25, 0.95, 0.92, 0.8], [0, 1, 0.93, 0.96], [0.25, 0.99, 0.97, 1.03], [0.5, 0.89, 0.95, 0.98], [0.75, 0.7, 0.75, 0.78], [0.92, 0.42, 0.44, 0.48], [0.985, 0.18, 0.19, 0.2], [1, 0, 0, 0]];
// Relief kecil (meter): sudut, tinggi, sebaran sudut, sebaran tinggi, tonjolan. Dicerminkan ke dua sisi.
const RELIEF = [[0.78, -0.12, 0.26, 0.13, 0.005], [0.42, 0.0, 0.2, 0.12, -0.003], [0.4, 0.21, 0.26, 0.07, 0.004], [0, -0.88, 0.32, 0.09, 0.011], [0, -0.73, 0.4, 0.05, -0.004], [0, -0.55, 0.3, 0.055, 0.0085], [0, -0.645, 0.24, 0.045, 0.006], [0.95, -0.45, 0.25, 0.16, -0.005], [1.25, 0.3, 0.25, 0.2, -0.003]];
export class Tengkorak extends Form {
  constructor(o) { super({ ...o, prof: RANGKA.map((q) => [q[0], q[1]]) }); this.hzb = o.hzb ?? o.hz * 1.1; this.maju = o.maju ?? 0.055; this.W = kurva(RANGKA, 1); this.F = kurva(RANGKA, 2); this.B = kurva(RANGKA, 3); }
  at(a, y, off = 0) { const s = Math.sin(a), c = Math.cos(a), n = this.n, k = Math.pow(Math.abs(s) ** n + Math.abs(c) ** n, -1 / n), w = this.hx * baca(this.W, y), d = c > 0 ? this.hz * baca(this.F, y) : this.hzb * baca(this.B, y), t = Math.abs(Math.atan2(s, c)); let r = 0;
    for (const [ra, ry, sa, sy, h] of RELIEF) r += h * Math.exp(-(((t - ra) / sa) ** 2) - ((y - ry) / sy) ** 2); r *= clamp((1 - Math.abs(y)) / 0.06);
    return V((w + off + r) * k * s, y * this.hy, (d + off + r) * k * c + this.maju * THREE.MathUtils.smoothstep(-y, 0.4, 1)); }
  face(x, y, off = 0) { const f = (x, y) => { const yy = clamp(y / this.hy, -0.999, 0.999); let a = -Math.PI / 2, b = Math.PI / 2; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; this.at(m, yy).x < x ? (a = m) : (b = m); } return this.at((a + b) / 2, yy); }, p = f(x, y), e = 0.004, n = f(x + e, y).sub(f(x - e, y)).cross(f(x, y + e).sub(f(x, y - e))).normalize(); return { p: p.addScaledVector(n, off), n }; }
}
