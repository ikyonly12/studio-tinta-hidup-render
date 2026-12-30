// Gerbang pra-render gaya Arsy (anti-ulang verdict user 2026-12-30):
// 1) safe-zone: seluruh kapsul tubuh Arsy di dalam margin layar tiap shot.
// 2) lip-sync: bukaan mulut (up+dn) berkorelasi dengan envelope RMS take asli per frame; mulut menutup di jeda.
// 3) gait kucing: saat badan bergerak, telapak yang menapak tanah tidak meluncur (kecepatan dunia kecil), kaki bergantian terangkat.
// 4) subtitle: teks maks 3 kata + style kertas sobek terkunci (krem/eggplant/merah) di tools/kertas.py.
// 5) NaN geometry: semua atribut geometri + transform finite tiap frame (fail-closed; utang E1 jalan-pulang).
// node tools/gate_arsy.mjs --episode arsy-e1
import fs from 'node:fs'; import path from 'node:path'; import { build } from 'esbuild'; import { pathToFileURL } from 'node:url';
import { arg, slug } from './_umum.mjs'; import { pindaiNaN } from './_nan.mjs';
const id = slug(arg('episode', 'arsy-e1'), 'episode'), f = `episodes/${id}`;
const T = JSON.parse(fs.readFileSync(`${f}/timeline.json`, 'utf8'));
const ep = JSON.parse(fs.readFileSync(`${f}/episode.json`, 'utf8'));
const gagal = [], lapor = [];
const ekspor = { lip_sync: [], safe_zone: [], gait: [], nan_geometry: [], subtitle: null };
// subtitle terkunci
const kertas = fs.readFileSync('tools/kertas.py', 'utf8');
if (!kertas.includes("KERTAS={'narator':(255,243,214),'tokoh':(255,236,190)}; TINTA=(43,22,54); TEPI=(240,86,63)")) gagal.push('style subtitle kertas berubah dari standar terkunci');
if (ep.captions?.maksKata !== 3) gagal.push('captions.maksKata harus 3');
const maksKata = Math.max(...T.teks.map((x) => x.text.split(/\s+/).length));
if (maksKata > 3) gagal.push(`teks layar ${maksKata} kata > 3`);
lapor.push(`subtitle: kertas sobek terkunci, maks ${maksKata} kata, ${T.teks.length} cue`);
ekspor.subtitle = { maks_kata: maksKata, cue: T.teks.length };
// lip-sync
const corr = (a, b) => { const n = a.length, ma = a.reduce((x, y) => x + y) / n, mb = b.reduce((x, y) => x + y) / n; let s = 0, sa = 0, sb = 0; for (let i = 0; i < n; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return s / Math.sqrt(sa * sb || 1); };
function rmsWav(p, fps) { const b = fs.readFileSync(p); let o = 12, data = null, sr = 48000, bits = 24, ch = 1;
  while (o < b.length - 8) { const tag = b.toString('ascii', o, o + 4), sz = b.readUInt32LE(o + 4); if (tag === 'fmt ') { ch = b.readUInt16LE(o + 10); sr = b.readUInt32LE(o + 12); bits = b.readUInt16LE(o + 22); } if (tag === 'data') data = [o + 8, sz]; o += 8 + sz + (sz % 2); }
  const [off, sz] = data, bps = bits / 8, n = Math.floor(sz / bps / ch), per = Math.floor(sr / fps), out = [];
  for (let i = 0; i * per < n; i++) { let s = 0, c = 0; for (let j = i * per; j < Math.min(n, (i + 1) * per); j += 4) { const q = off + (j * ch) * bps; let v = bits === 24 ? (b[q] | b[q + 1] << 8 | b[q + 2] << 16) : b.readInt16LE(q) << 8; if (v & 0x800000) v -= 0x1000000; s += (v / 8388608) ** 2; c++; } out.push(Math.sqrt(s / c)); } return out; }
let lipMin = 1, lipN = 0;
for (const l of T.lines) { if (l.diLuar) continue;
  const u = T.shots.flatMap((s) => s.timpa?.ucapan ?? []).find((x) => x.baris === l.id);
  if (!u) { gagal.push(`lip-sync ${l.id}: tidak ada jejak mulut di timeline`); continue; }
  const iu = u.kunci.indexOf('up'), idn = u.kunci.indexOf('dn');
  const buka = u.nilai.map((v) => v[iu] + v[idn]);
  const rms = rmsWav(`${f}/${l.take.berkas}`, u.fps);
  const n = Math.min(buka.length, rms.length), c = corr(buka.slice(0, n), rms.slice(0, n));
  lipMin = Math.min(lipMin, c); lipN++;
  const jeda = buka.filter((v, i) => rms[i] < 0.01), tutup = jeda.length ? jeda.filter((v) => v < 0.012).length / jeda.length : 1;
  lapor.push(`lip-sync ${l.id} ${l.speaker}: korelasi ${c.toFixed(3)}, mulut tutup di jeda ${(tutup * 100).toFixed(0)}%`);
  ekspor.lip_sync.push({ baris: l.id, korelasi: +c.toFixed(3), tutup_jeda: +tutup.toFixed(3) });
  if (c < 0.55) gagal.push(`lip-sync ${l.id}: korelasi ${c.toFixed(3)} < 0.55`);
  if (tutup < 0.7) gagal.push(`lip-sync ${l.id}: mulut tidak menutup di jeda (${(tutup * 100).toFixed(0)}%)`); }
// safe-zone + gait per shot
const teksLoader = Object.fromEntries(['png', 'jpg', 'ttf', 'woff2', 'glsl'].map((x) => [`.${x}`, x === 'glsl' ? 'text' : 'dataurl']));
const { kanvas } = await import('./_gl_palsu.mjs');
for (const [scene, shots] of Object.entries(Object.groupBy(T.shots, (s) => s.scene))) {
  const berkas = path.resolve('cache', `gate-${scene}-${process.pid}.mjs`); fs.mkdirSync('cache', { recursive: true });
  await build({ stdin: { contents: `export { createStage } from './scenes/${scene}/stage.js'; export { variants } from './scenes/${scene}/varian.js';`, resolveDir: path.resolve('.') }, bundle: true, format: 'esm', outfile: berkas, loader: { '.json': 'json', ...teksLoader }, logLevel: 'error' });
  const M = await import(pathToFileURL(berkas).href); fs.rmSync(berkas, { force: true });
  for (const s of shots) {
    const S = M.createStage(kanvas(), { ...M.variants[s.varian], ...s.timpa }, 720, 1280);
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9, glide = [], angkat = [0, 0, 0, 0], gerak = 0, prev = null, prevP = null;
    const nanSudah = new Map(), nanMasalah = new Map(); let nanGeometri = 0, nanNilai = 0;
    const n = s.out - s.in;
    for (let q = 0; q < n; q += 1) { const t = (s.frameLokal + q) / T.fps; S.render(t, { ukur: 'ringan' }); const { cam, orang, benda, scene } = S.mentah();
      const nan = pindaiNaN(scene, nanSudah); nanGeometri += nan.geometriDipindai; nanNilai += nan.nilaiDipindai;
      for (const m of nan.masalah) { const k = `${m.nama}|${m.attr}`; if (!nanMasalah.has(k)) nanMasalah.set(k, { ...m, frame: q }); }
      const A = Object.values(orang).find((o) => o.n === 'arsy');
      if (A) { const hd = A.O.K.head.children[0].getWorldPosition(new cam.position.constructor());
        const titik = [[hd, 0.14], [A.O.puncak(), 0.07], ...A.O.kakiDunia().filter((p) => p.every(Number.isFinite)).map((p) => [new cam.position.constructor(p[0], p[1], p[2]), 0.06])];
        for (const [p, r] of titik) { const v = p.clone().project(cam); if (v.z > 1 || p.distanceTo(cam.position) < 0.6) continue;
          const rr = r / p.distanceTo(cam.position) / Math.tan(cam.fov * Math.PI / 360);
          x0 = Math.min(x0, 0.5 + 0.5 * v.x - rr / cam.aspect / 2); x1 = Math.max(x1, 0.5 + 0.5 * v.x + rr / cam.aspect / 2);
          y0 = Math.min(y0, 0.5 - 0.5 * v.y - rr / 2); y1 = Math.max(y1, 0.5 - 0.5 * v.y + rr / 2); } }
      let catG = null; scene.traverse((o) => { if (o.userData?.telapakDunia) catG = o; });
      if (catG) { const paw = catG.userData.telapakDunia(), pos = catG.position.clone();
        if (prev) { const dt = 1 / T.fps, vBadan = pos.distanceTo(prev) / dt;
          if (vBadan > 0.25 && vBadan < 0.9 && pos.y < 0.05) { gerak++; paw.forEach((p, i) => { if (p.y > 0.04) angkat[i]++; else if (prevP) glide.push(p.distanceTo(prevP[i]) / dt); }); } }
        prev = pos; prevP = paw; } }
    S.dispose?.();
    const aman = x0 >= 0.03 && x1 <= 0.97 && y0 >= 0.02 && y1 <= 0.98;
    lapor.push(`safe-zone ${s.id}: x ${x0.toFixed(2)}-${x1.toFixed(2)} y ${y0.toFixed(2)}-${y1.toFixed(2)} ${aman ? 'aman' : 'TERPOTONG'}`);
    ekspor.safe_zone.push({ shot: s.id, x0: +x0.toFixed(3), x1: +x1.toFixed(3), y0: +y0.toFixed(3), y1: +y1.toFixed(3) });
    if (!aman) gagal.push(`safe-zone ${s.id}: tubuh Arsy x ${x0.toFixed(2)}-${x1.toFixed(2)} y ${y0.toFixed(2)}-${y1.toFixed(2)} keluar margin`);
    ekspor.nan_geometry.push({ shot: s.id, masalah: nanMasalah.size });
    lapor.push(`nan-geometry ${s.id}: ${nanMasalah.size} masalah, ${nanGeometri} geometri dipindai (${nanNilai} nilai) di ${n} frame`);
    for (const m of nanMasalah.values()) gagal.push(`nan-geometry ${s.id}: mesh "${m.nama}" atribut ${m.attr} ${m.jumlah} nilai NaN/Inf (pertama indeks ${m.pertama}, frame ${m.frame})`);
    if (gerak > 10) { const med = glide.sort((a, b) => a - b)[Math.floor(glide.length / 2)] ?? 0;
      lapor.push(`gait kucing ${s.id}: frame bergerak ${gerak}, glide telapak menapak median ${med.toFixed(3)} m/dtk, kaki terangkat ${angkat.join('/')}`);
      ekspor.gait.push({ shot: s.id, glide_median: +med.toFixed(3), kaki_terangkat: [...angkat] });
      if (med > 0.22) gagal.push(`gait kucing ${s.id}: telapak menapak meluncur median ${med.toFixed(3)} m/dtk`);
      if (angkat.filter((a) => a > 1).length < 3) gagal.push(`gait kucing ${s.id}: kaki tidak bergantian terangkat (${angkat.join('/')})`); } } }
const jsonOut = arg('json-out', '');
if (jsonOut) { fs.writeFileSync(jsonOut, JSON.stringify(ekspor, null, 2) + '\n'); lapor.push(`ekspor angka gate: ${jsonOut}`); }
console.log(lapor.join('\n'));
if (gagal.length) { console.error(`\nGATE ARSY GAGAL (${gagal.length}):\n  ${gagal.join('\n  ')}`); process.exit(1); }
console.log(`\nGATE ARSY LOLOS: safe-zone, lip-sync (korelasi min ${lipMin.toFixed(3)}, ${lipN} baris), gait kucing, subtitle terkunci, nan-geometry nol.`);
