// Antrean render laptop: hanya satu Chrome berat pada satu waktu (RAM 4 GB). RENDER_KUNCI menunjuk kunci bersama bila beberapa folder studio dipakai sekaligus.
// Kunci berisi nomor proses pemiliknya. Kunci dari proses yang sudah mati diambil alih. Kunci yang masih dimiliki proses hidup TIDAK PERNAH dihapus, setua apa pun.
// Kunci tanpa nomor yang bisa dibaca dilaporkan sebagai rusak sesudah beberapa detik; dulu alat ini menunggu selamanya tanpa pesan.
import fs from 'node:fs'; import path from 'node:path'; import { catat } from './_catat.mjs';
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
export const hidup = (p) => { try { process.kill(p, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
export const jalurKunci = () => path.resolve(process.env.RENDER_KUNCI ?? 'cache/render.lock');
export class GalatAntrean extends Error {}
// { ada, pid, umur (dtk), hidup, rusak }
export function bacaKunci(L = jalurKunci()) {
  let isi, umur; try { isi = fs.readFileSync(L, 'utf8').trim(); umur = (Date.now() - fs.statSync(L).mtimeMs) / 1000; } catch (e) { if (e.code === 'ENOENT') return { ada: false }; return { ada: true, rusak: true, umur: 0, sebab: e.code }; }
  const pid = /^\d+$/.test(isi) ? +isi : 0; return { ada: true, pid, umur, rusak: !pid, hidup: pid ? hidup(pid) : false };
}
// Kunci muncul sekaligus dengan isinya, jadi proses lain tidak pernah melihat kunci yang masih kosong.
function pasang(L) {
  const tmp = `${L}.${process.pid}.baru`; fs.writeFileSync(tmp, String(process.pid));
  try { fs.linkSync(tmp, L); return true; } catch (e) { if (e.code === 'EEXIST') return false; try { fs.writeFileSync(L, String(process.pid), { flag: 'wx' }); return true; } catch (x) { if (x.code === 'EEXIST') return false; throw x; } } finally { fs.rmSync(tmp, { force: true }); }
}
// Hanya satu proses yang boleh membuang kunci mati, dan ia membaca ulang isinya dulu. Tanpa ini dua penunggu bisa saling membuang kunci baru.
function buangMati(L, pid) {
  const J = `${L}.ambil`; try { fs.writeFileSync(J, String(process.pid), { flag: 'wx' }); } catch (e) { if (e.code !== 'EEXIST') return; const k = bacaKunci(J); if (k.ada && !k.hidup && k.umur > 10) fs.rmSync(J, { force: true }); return; }
  try { const k = bacaKunci(L); if (k.ada && k.pid === pid && !k.hidup) fs.unlinkSync(L); } catch {} finally { fs.rmSync(J, { force: true }); }
}
export async function antre({ L = jalurKunci(), jeda = 1000, sabarRusak = 8000, kabar = 60000, tulis = console.log } = {}) {
  const t0 = Date.now(); let rusakSejak = 0, terakhir = 0; fs.mkdirSync(path.dirname(L), { recursive: true });
  while (!pasang(L)) {
    const k = bacaKunci(L), kini = Date.now(); if (!k.ada) continue;
    if (k.rusak) { rusakSejak ||= kini; if (kini - rusakSejak > sabarRusak) throw new GalatAntrean(`ANTREAN RUSAK: ${L} tidak berisi nomor proses, jadi pemiliknya tidak bisa dipastikan. Pastikan tidak ada render yang berjalan di folder ini, hapus berkas itu, lalu jalankan perintah yang sama.`); } else rusakSejak = 0;
    if (k.pid && !k.hidup) { buangMati(L, k.pid); await tidur(20 + Math.random() * 60); continue; }
    if (k.pid && kini - terakhir >= kabar) { tulis(`menunggu giliran render: proses ${k.pid} memegang antrean sejak ${Math.round(k.umur / 60)} menit lalu${terakhir ? `; sudah menunggu ${Math.round((kini - t0) / 60000)} menit` : ''}`); terakhir = kini; }
    await tidur(jeda);
  }
  const dapat = Date.now(), tunggu = +((dapat - t0) / 1000).toFixed(1); catat({ apa: 'antre', tunggu });
  process.on('exit', () => { catat({ apa: 'lepas', pegang: +((Date.now() - dapat) / 1000).toFixed(1) }); try { if (bacaKunci(L).pid === process.pid) fs.unlinkSync(L); } catch {} }); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
  return { tunggu };
}
