// Perancang bunyi: membaca niat, motivasi, titik gerak, dan panjang tiap shot, lalu mencetak lembar cue dan draf `score`.
// node tools/rancang_bunyi.mjs --episode uji-kejar [--tulis 1 (hanya bila naskah belum punya score)]
import fs from 'node:fs'; import { rancangSkor, bisu, KOSA } from '../engine/director/bunyi.js';
const A = process.argv, arg = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, id = arg('episode'); if (!id || !/^[a-z0-9-]+$/.test(id)) { console.error('Pakai: node tools/rancang_bunyi.mjs --episode <id> [--tulis 1]'); process.exit(2); }
const pe = `episodes/${id}/episode.json`, pt = `episodes/${id}/timeline.json`; for (const p of [pe, pt]) if (!fs.existsSync(p)) { console.error(`${p} belum ada${p === pt ? `. Jalankan: node tools/direct.mjs --episode ${id}` : ''}`); process.exit(1); }
const ep = JSON.parse(fs.readFileSync(pe, 'utf8')), T = JSON.parse(fs.readFileSync(pt, 'utf8')), draf = rancangSkor(ep, T), dtk = (f) => (f / T.fps).toFixed(2).padStart(6);
console.log(`LEMBAR CUE  ${id}  ${T.totalFrames} frame, ${(T.totalFrames / T.fps).toFixed(1)} dtk\n`);
const babak = (f) => { const b = (T.skor?.babak ?? []).filter((x) => x.inSampel <= f * T.sampelPerFrame).at(-1); return b ? `${b.rasa} ${b.tenaga.join('>')}` : ''; };
for (const s of T.shots) { const t = Object.entries(s.titik ?? {}).filter(([, f]) => f >= s.in && f < s.out).map(([k, f]) => `${k}@${dtk(f).trim()}`), c = [...new Set(T.cues.filter((x) => x.shot === s.id).map((x) => x.sound))], v = T.lines.filter((l) => l.in < s.out && l.out > s.in).map((l) => `"${l.text}"`); console.log(`${s.id} ${dtk(s.in)}-${dtk(s.out)}  ${s.intent}\n      musik: ${babak(s.in) || '-'} | titik: ${t.join(', ') || '-'} | efek: ${c.join(', ') || 'TIDAK ADA'}${v.length ? ` | ucapan: ${v.join(' ')}` : ''}`); }
const B = bisu(T); if (B.length) console.log(`\nTERLIHAT TETAPI BISU\n${B.map((b) => `  ${b.shot}: ${b.titik.join(', ') || 'tidak ada satu pun efek'}`).join('\n')}`);
const P = T.peringatan.filter((p) => p.startsWith('skor:')); if (P.length) console.log(`\nPERINGATAN\n  ${P.join('\n  ')}`);
if (ep.score && arg('draf') !== '1') console.log('\nNaskah sudah punya score; draf otomatis tidak dicetak (--draf 1 untuk melihatnya).');
else { console.log(`\nDRAF SCORE (sunting sebelum dipakai; rasa yang ada: ${Object.keys(KOSA.rasa).join(', ')})\n${JSON.stringify(draf, null, 1)}`); if (arg('tulis') === '1' && !ep.score) { delete ep.music; ep.score = draf; fs.writeFileSync(pe, JSON.stringify(ep, null, 1)); console.log(`\nditulis ke ${pe}`); } }
