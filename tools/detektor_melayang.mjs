// Detektor melayang berbasis geometri pose dan proyeksi layar, bukan deklarasi status.
// Untuk benda yang diam di permukaan: sampel tapak bawah benda, tembak sinar tegak ke bawah
// ke mesh set; benda dianggap ditopang hanya bila >=80% tapaknya punya permukaan dalam 6 mm
// di bawah alasnya. Satu titik dekat permukaan (aturan lama) tidak cukup: benda yang menggantung
// di luar tepi meja tertangkap di sini. Celah layar = jarak piksel proyeksi alas benda ke titik
// permukaan tepat di bawah pusatnya. Kontak tangan = jarak kapsul telapak/jari ke kotak benda.
// node tools/detektor_melayang.mjs --adegan klip-uji --lakon ambil --benda kotak-misi --diam 0,1,2 --pegang 3.4,4.8
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import * as THREE from 'three'; import { arg, slug } from './_umum.mjs';
const id = slug(arg('adegan', 'klip-uji'), 'adegan'), lakon = arg('lakon', 'ambil'), nama = arg('benda', 'kotak-misi');
const diam = (arg('diam', '0,1,2')).split(',').map(Number), pegang = (arg('pegang', '') || '').split(',').filter(Boolean).map(Number);
const teks = Object.fromEntries(['png', 'jpg', 'ttf', 'woff2', 'glsl'].map((x) => [`.${x}`, x === 'glsl' ? 'text' : 'dataurl']));
const f = path.resolve('cache', `detektor-${process.pid}.mjs`); fs.mkdirSync('cache', { recursive: true });
await build({ stdin: { contents: `export { createStage } from './scenes/${id}/stage.js'; export { variants } from './scenes/${id}/varian.js';`, resolveDir: path.resolve('.') }, bundle: true, format: 'esm', outfile: f, loader: { '.json': 'json', ...teks }, logLevel: 'error' });
const M = await import(pathToFileURL(f).href); fs.rmSync(f, { force: true });
const { kanvas } = await import('./_gl_palsu.mjs');
const varian = Object.keys(M.variants).find((k) => k.startsWith(`${lakon}-`));
const W = 720, H = 1280, S = M.createStage(kanvas(), M.variants[varian], W, H);
const layar = (cam, p) => { const s = p.clone().project(cam); return [(s.x + 1) / 2 * W, (1 - s.y) / 2 * H]; };
let gagal = 0;
for (const t of [...diam.map((x) => [x, 'diam']), ...pegang.map((x) => [x, 'pegang'])]) {
  S.interaksi(t[0]); const { scene, cam, benda, orang } = S.mentah();
  const b = benda.find((x) => x.nama === nama); if (!b) { console.error(`benda "${nama}" tidak ada`); process.exit(1); }
  scene.updateMatrixWorld(true);
  const kotak = new THREE.Box3().setFromObject(b.g), c = kotak.getCenter(new THREE.Vector3());
  const set = []; scene.traverse((o) => { if (o.isMesh && ['kota', 'kamar'].includes(o.name)) set.push(o); });
  // Sampel tapak bawah 9x9, sinar ke bawah dari sedikit di atas alas.
  const sinar = new THREE.Raycaster(); let topang = 0, total = 0, celahPusat = null;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
    const x = kotak.min.x + (kotak.max.x - kotak.min.x) * (i + 0.5) / 9, z = kotak.min.z + (kotak.max.z - kotak.min.z) * (j + 0.5) / 9;
    sinar.set(new THREE.Vector3(x, kotak.min.y + 0.002, z), new THREE.Vector3(0, -1, 0)); sinar.far = 2;
    const kena = sinar.intersectObjects(set, false)[0]; total++;
    if (kena && kena.distance - 0.002 <= 0.006) topang++;
    if (i === 4 && j === 4 && kena) { const a = layar(cam, new THREE.Vector3(c.x, kotak.min.y, c.z)), d = layar(cam, kena.point); celahPusat = Math.hypot(a[0] - d[0], a[1] - d[1]); }
  }
  const cakupan = topang / total;
  // Kontak tangan: jarak terdekat kapsul telapak/jari ke permukaan kotak benda.
  let jarakTangan = 1e9;
  for (const O of Object.values(orang)) for (const k of O.O.kapsul()) {
    if (!['telapak', 'jari'].includes(k.bagian)) continue;
    for (let i = 0; i <= 4; i++) { const p = k.a.clone().lerp(k.b, i / 4), q = p.clone().clamp(kotak.min, kotak.max); jarakTangan = Math.min(jarakTangan, p.distanceTo(q) - k.r); }
  }
  if (t[1] === 'diam') {
    const ok = cakupan >= 0.8 && (celahPusat ?? 99) <= 3;
    if (!ok) gagal++;
    console.log(`${ok ? 'LOLOS' : 'MELAYANG'} t=${t[0]}s tapak ditopang ${(cakupan * 100).toFixed(0)}% (syarat >=80%), celah layar pusat ${celahPusat === null ? 'tidak ada permukaan di bawah pusat' : celahPusat.toFixed(1) + 'px'}, alas y=${kotak.min.y.toFixed(3)}, pusat x=${c.x.toFixed(3)} z=${c.z.toFixed(3)}`);
  } else {
    const ok = jarakTangan <= 0.022;
    if (!ok) gagal++;
    console.log(`${ok ? 'LOLOS' : 'TANGAN LEPAS'} t=${t[0]}s jarak tangan ke benda ${(jarakTangan * 100).toFixed(1)}cm (syarat <=2.2cm), pusat benda y=${c.y.toFixed(3)}`);
  }
}
S.dispose?.();
console.log(gagal ? `DETEKTOR: ${gagal} frame bermasalah` : 'DETEKTOR: semua frame bersih');
process.exitCode = gagal ? 1 : 0;
