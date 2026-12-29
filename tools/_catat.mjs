// Catatan waktu otomatis: tiap alat menulis satu baris saat mulai dan satu saat selesai ke cache/waktu.jsonl. Baris mulai tanpa pasangan = alat mati di tengah jalan.
// Ringkasannya: node tools/waktu.mjs
import fs from 'node:fs'; import os from 'node:os';
export const BERKAS = 'cache/waktu.jsonl';
export function catat(o) { try { fs.mkdirSync('cache', { recursive: true }); fs.appendFileSync(BERKAS, JSON.stringify({ jam: new Date().toISOString(), pid: process.pid, ...o, ramMB: Math.round(os.freemem() / 1048576) }) + '\n'); } catch { /* catatan tidak boleh menggagalkan pekerjaan */ } }
export function catatJalan() { const alat = process.argv[1]?.replaceAll('\\', '/').match(/\/tools\/([\w-]+)\.mjs$/)?.[1]; if (!alat || alat === 'waktu' || globalThis.sudahDicatat) return; globalThis.sudahDicatat = true; const t0 = Date.now(), a = process.argv.slice(2), i = a.indexOf('--episode'); catat({ apa: 'mulai', alat, episode: i < 0 ? undefined : a[i + 1], arg: a.join(' ').slice(0, 300), induk: process.ppid }); process.on('exit', (kode) => catat({ apa: 'selesai', alat, kode, detik: +((Date.now() - t0) / 1000).toFixed(1) })); }
