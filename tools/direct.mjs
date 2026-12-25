// Validasi episode lalu tulis timeline.json. node tools/direct.mjs --episode uji-netral [--periksa 1]
import fs from 'node:fs'; import path from 'node:path'; import { bacaJson } from '../engine/director/baca.js'; import { periksaNaskah } from '../engine/director/naskah.js'; import { muatRegistry } from '../engine/director/registry.js'; import { kompilasi, geseran, GalatEpisode } from '../engine/director/sutradara.js';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, id = arg('episode'); if (!/^[a-z0-9][a-z0-9-]*$/.test(id ?? '')) { console.error('pakai: node tools/direct.mjs --episode <slug>'); process.exit(2); }
const folder = path.resolve('episodes', id), tl = path.join(folder, 'timeline.json');
try {
  const ep = bacaJson(path.join(folder, 'episode.json')), T = kompilasi(ep, await muatRegistry(), { folder });
  if (T.episode !== id) throw new Error(`episode.json bernama "${T.episode}", foldernya "${id}"`);
  for (const s of T.shots) console.log(`${s.id}  [${s.in}, ${s.out})  ${(s.frames / T.fps).toFixed(2)} dtk  ${s.scene}/${s.varian}  aksi ${s.aksi[0].id} [${s.aksi[0].in}, ${s.aksi[0].out})${s.frameLokal > 0 ? `  dibuka di ${(s.frameLokal / T.fps).toFixed(2)} dtk` : ''}${s.masuk ? `  masuk lewat ${s.masuk.jenis} [${s.masuk.dari}, ${s.masuk.sampai})` : ''}`);
  console.log(`total ${T.totalFrames} frame = ${T.totalSampel} sampel; ${T.cues.length} cue, ${T.lines.length} ucapan`); for (const p of T.peringatan) console.log('PERINGATAN', p); for (const c of periksaNaskah(T, ep.format).catatan) console.log('NASKAH', c);
  if (T.shots.some((s) => s.sambung || s.masuk)) { const k = T.shots.slice(1).filter((s) => !s.sambung).map((s) => s.id); if (k.length) console.log(`SAMBUNGAN ${k.join(', ')} belum berisi link`); console.log(`SAMBUNGAN periksa dengan: node tools/uji_sambungan.mjs --episode ${id}`); }
  if (fs.existsSync(tl)) { const g = geseran(JSON.parse(fs.readFileSync(tl, 'utf8')), T); if (g.total || g.cut.some((c) => c.in || c.out)) console.log('GESERAN dari timeline lama:', JSON.stringify(g)); }
  if (!arg('periksa')) { fs.writeFileSync(tl, JSON.stringify(T, null, 1)); console.log('ditulis', path.relative('.', tl)); }
} catch (e) { console.error(e instanceof GalatEpisode ? `EPISODE DITOLAK, ${e.daftar.length} masalah:\n${e.message}` : e.message); process.exit(1); }
