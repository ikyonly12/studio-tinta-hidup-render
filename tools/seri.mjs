// Buku seri Arsy: misi tiap episode, kartu yang tidak dipilih, dan akibat yang belum dibayar. Berkasnya seri.json di akar.
// node tools/seri.mjs                              ringkasan dan hutang akibat
// node tools/seri.mjs --tambah <id>                tambah lembar kosong untuk episode itu, diisi tangan
// node tools/seri.mjs --periksa <id>               banding dengan episode sebelumnya. Dijalankan juga oleh periksa_pembedahan
import fs from 'node:fs'; import { arg, slug } from './_umum.mjs'; import { tulisUtuh } from './_halaman.mjs'; import { bacaJson } from '../engine/director/baca.js'; import { periksaSeri, hutang, UNSUR } from '../engine/director/cerita.js';
export const SERI = 'seri.json', KOSONG = { tokoh: 'Arsy', sifat: ['terlalu percaya diri', 'menganggap hal kecil sangat serius', 'tidak mau mengaku sedih atau butuh bantuan', 'membetulkan kuncir sebelum mulai', 'menulis misi di sobekan kertas'], episode: [] };
export const bacaSeri = () => (fs.existsSync(SERI) ? bacaJson(SERI) : null);
if (process.argv[1]?.replaceAll('\\', '/').endsWith('tools/seri.mjs')) {
  const S = bacaSeri() ?? structuredClone(KOSONG);
  if (arg('tambah')) { const id = slug(arg('tambah'), 'tambah'); if (S.episode.some((e) => e.id === id)) { console.error(`${id} sudah ada di ${SERI}`); process.exit(1); } S.episode.push({ id, misi: '', premis: '', rasa: '', unsur: Object.fromEntries(UNSUR.map((k) => [k, ''])), bayar: hutang(S).slice(-2).map((h) => ({ kartu: h.kartu, jenis: '', shot: '' })), kartu: [] }); tulisUtuh(SERI, JSON.stringify(S, null, 1) + '\n'); console.log(`${SERI}: ${id} ditambahkan. Isi misi, premis, rasa, unsur, bayar, dan kartu (judul, tingkat wait|soon|now, dipilih).`); }
  if (arg('periksa')) { const G = periksaSeri(S, slug(arg('periksa'), 'periksa')); if (G.length) { console.error(G.map((g) => `[${g.kode}] ${g.pesan}`).join('\n')); process.exit(1); } console.log('LULUS: berbeda dari episode sebelumnya, dan akibatnya terbayar.'); }
  if (!arg('tambah') && !arg('periksa')) { for (const e of S.episode) console.log(`${e.id}: ${e.misi || '(misi kosong)'} · rasa ${e.rasa || '-'} · akhir ${e.unsur?.akhir || '-'}`); const H = hutang(S); console.log(H.length ? `Akibat belum dibayar:\n${H.map((h) => `  ${h.kartu.replace('\n', ' ')} (${h.tingkat}, dari ${h.dari})`).join('\n')}` : 'Tidak ada akibat yang tertunda.'); } }
