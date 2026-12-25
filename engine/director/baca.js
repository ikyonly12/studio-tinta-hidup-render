// Baca JSON buatan orang atau chat: menerima BOM, UTF-16 (PowerShell), dan pagar ```json. Selain itu, galatnya menyebut baris dan perbaikannya.
import fs from 'node:fs'; import path from 'node:path';
export function teksDari(b) { const t = b[0] === 0xff && b[1] === 0xfe ? new TextDecoder('utf-16le').decode(b) : b[0] === 0xfe && b[1] === 0xff ? new TextDecoder('utf-16be').decode(b) : b.toString('utf8'); const s = t.replace(/^\uFEFF/, ''), m = s.match(/^\s*```[a-z]*\s*\n([\s\S]*?)\n\s*```\s*$/i); return m ? m[1] : s; }
export function bacaJson(p) {
  const n = path.basename(p); let b; try { b = fs.readFileSync(p); } catch (e) { throw new Error(e.code === 'ENOENT' ? `${path.relative('.', p).replaceAll('\\', '/')} tidak ditemukan. Simpan berkasnya di situ; nama folder harus sama dengan nilai "episode".` : e.message); }
  const t = teksDari(b); if (!t.trim()) throw new Error(`${n} kosong`);
  try { return JSON.parse(t); } catch (e) {
    const pos = +(e.message.match(/position (\d+)/)?.[1] ?? NaN), koma = t.match(/,(\s*[\]}])/), letak = koma ? koma.index : pos, br = Number.isFinite(letak) ? t.slice(0, letak).split('\n').length : null, miring = /[“”]/.test(t);
    throw new Error(`${n} bukan JSON yang sah${br ? `, periksa baris ${br}` : ''}. ${koma ? 'Ada koma sebelum kurung tutup; hapus koma itu.' : miring ? 'Ada kutip miring (“ ”); ganti dengan kutip lurus (").' : /^\s*[^{\s]/.test(t) ? 'Isi berkas harus dimulai dengan { tanpa tulisan lain.' : 'Mungkin ada bagian yang terpotong; salin ulang seluruh blok kode.'} (${e.message.replace(/\s+/g, ' ').slice(0, 120)})`); } }
