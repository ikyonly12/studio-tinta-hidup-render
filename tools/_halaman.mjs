// Menjalankan satu halaman di Chrome sampai selesai, atau berhenti SECEPATNYA dengan sebab yang jelas. Dipakai draft.mjs; diuji dengan Chrome tiruan di tests/unit/halaman.test.mjs.
// Lima akhir yang dibedakan: selesai, galat halaman, Chrome mati, tidak ada kemajuan, batas waktu total. Selesai hanya bila semua gambar yang diminta benar-benar diterima.
import fs from 'node:fs'; import http from 'node:http'; import net from 'node:net'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process';
export const KODE = { halaman: 1, chrome: 3, macet: 4, waktu: 5, antrean: 6 };
export class GalatHalaman extends Error { constructor(jenis, pesan, x = {}) { super(pesan); this.jenis = jenis; this.kode = KODE[jenis] ?? 1; Object.assign(this, x); } }
const tidur = (ms) => new Promise((r) => setTimeout(r, ms)), PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
// Tulis ke berkas sementara lalu ganti nama: proses yang mati di tengah tidak meninggalkan gambar setengah jadi yang dikira selesai.
export function tulisUtuh(p, b) { const t = `${p}.${process.pid}.tmp`; fs.writeFileSync(t, b); for (let i = 0; ; i++) try { fs.renameSync(t, p); return; } catch (e) { if (i > 20) { fs.rmSync(t, { force: true }); throw e; } Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50); } }
const alamat = (profil) => { try { const [port, jalur] = fs.readFileSync(path.join(profil, 'DevToolsActivePort'), 'utf8').trim().split('\n'); return +port ? { port: +port, jalur } : null; } catch { return null; } };
const terbuka = (port) => new Promise((r) => { const s = net.connect(port, '127.0.0.1'), z = (v) => { s.destroy(); r(v); }; s.setTimeout(700, () => z(false)); s.on('connect', () => z(true)); s.on('error', () => z(false)); });
// Tutup lewat protokol supaya cache shader sempat ditulis ke disk
const mintaTutup = (profil) => new Promise((r) => { const a = alamat(profil); if (!a) return r(false); let ws; try { ws = new WebSocket(`ws://127.0.0.1:${a.port}${a.jalur}`); } catch { return r(false); } const z = setTimeout(() => r(false), 2000); ws.onopen = () => { ws.send(JSON.stringify({ id: 1, method: 'Browser.close' })); clearTimeout(z); r(true); }; ws.onerror = () => { clearTimeout(z); r(false); }; });
// Chrome yatim di profil ini berasal dari draft yang mati paksa. Dipanggil sesudah giliran didapat, jadi tidak ada draft lain yang sedang memakainya.
export async function bersihkanSisa(profil) { const a = alamat(profil); if (!a) return false; if (!(await terbuka(a.port))) { fs.rmSync(path.join(profil, 'DevToolsActivePort'), { force: true }); return false; } if (!(await mintaTutup(profil))) return false; for (let i = 0; i < 40 && (await terbuka(a.port)); i++) await tidur(100); return true; }
const matikan = (c) => { if (!c?.pid || c.exitCode !== null || c.signalCode) return; if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(c.pid), '/T', '/F'], { stdio: 'ignore' }); else c.kill('SIGKILL'); };
// perintah(alamat) -> [program, ...argumen]. harap: nama gambar yang diminta. batas dalam detik.
// Galat saat berkas adegan baru dimuat (misalnya adegan() menolak isinya) terjadi sebelum penangkap galat milik skrip terpasang, jadi ditangkap di sini.
const HALAMAN = `<!doctype html><meta charset=utf8><body></body><script>addEventListener('error',e=>{fetch('/gagal',{method:'POST',body:JSON.stringify({pesan:String(e.error?.message??e.message).slice(0,1500),tumpukan:String(e.error?.stack??'').slice(0,3000)})})})</script><script src=/b.js></script>`;
export async function halaman({ js, perintah, profil, out, harap = [], batas = {}, saatGambar = () => {}, saatLog = () => {}, kabar = () => {} }) {
  const B = { muat: 120, macet: 600, total: 150, kabar: 60, tutup: 8, ...batas }, t0 = Date.now(), dtk = (t) => ((Date.now() - t) / 1000).toFixed(0), datang = new Set();
  let chrome, maju = t0, muat = false, di = null, kabarAkhir = t0, selesai, pertama = null; const janji = new Promise((ok, no) => { let sudah = false; selesai = (e) => { if (sudah) return; sudah = true; e ? no(e) : ok(); }; });
  const posisi = () => (di ? ` Terakhir mengerjakan ${di.varian}${di.frame === undefined ? '' : ` frame ${di.frame}`} (${di.tahap}).` : ''), jumlah = () => `${datang.size} dari ${harap.length} gambar sudah tersimpan.`, gagal = (jenis, pesan, x) => selesai(new GalatHalaman(jenis, `${pesan}${posisi()} ${jumlah()}`, { di, jadi: datang.size, ...x }));
  const terima = (u, b) => { maju = Date.now(); const n = u.searchParams.get('n');
    if (u.pathname === '/img') { if (!b.subarray(0, 4).equals(PNG)) return gagal('halaman', `gambar ${n} kosong atau rusak (${b.length} byte); biasanya memori kartu grafis habis.`); tulisUtuh(path.join(out, `${n}.png`), b); datang.add(n); pertama ??= (Date.now() - t0) / 1000; saatGambar(n, b, datang.size); }
    else if (u.pathname === '/ukur') tulisUtuh(path.join(out, `${n}-ukur.json`), b);
    else if (u.pathname === '/tahap') di = JSON.parse(b);
    else if (u.pathname === '/gagal') { const g = JSON.parse(b); di = g.di ?? di; gagal('halaman', `galat halaman: ${g.pesan}`, { tumpukan: g.tumpukan }); }
    else if (u.pathname === '/done') { const h = harap.filter((x) => !datang.has(x)); h.length ? gagal('halaman', `halaman mengaku selesai, tetapi ${h.length} gambar tidak pernah datang: ${h.slice(0, 5).join(', ')}.`) : selesai(); }
    else if (u.pathname === '/log') saatLog(b.toString()); };
  const srv = http.createServer((q, r) => { if (q.method === 'GET') { if (q.url === '/b.js') { muat = true; maju = Date.now(); } r.setHeader('content-type', q.url === '/b.js' ? 'text/javascript' : 'text/html'); return r.end(q.url === '/b.js' ? js : HALAMAN); } const d = []; q.on('data', (x) => d.push(x)); q.on('end', () => { r.end(); try { terima(new URL(q.url, 'http://x'), Buffer.concat(d)); } catch (e) { gagal('halaman', `hasil halaman tidak bisa disimpan: ${e.message}.`); } }); });
  await new Promise((r, no) => { srv.on('error', no); srv.listen(0, '127.0.0.1', r); });
  // Yang diawasi kemajuan, bukan lamanya: pekerjaan yang lambat tetapi terus maju tidak dihentikan
  const jaga = setInterval(() => { const kini = Date.now(), diam = (kini - maju) / 1000; if ((kini - t0) / 1000 > B.total) return gagal('waktu', `batas waktu total ${B.total} dtk habis (--max); terakhir ada kemajuan ${diam.toFixed(0)} dtk lalu.`); if (!muat) { if (diam > B.muat) gagal('macet', `Chrome terbuka tetapi tidak memuat halaman dalam ${B.muat} dtk.`); return; } if (diam > B.macet) return gagal('macet', `tidak ada kemajuan selama ${B.macet} dtk (--macet).`); if (diam > B.kabar && (kini - kabarAkhir) / 1000 > B.kabar) { kabarAkhir = kini; kabar(`masih bekerja, ${diam.toFixed(0)} dtk sejak kemajuan terakhir.${posisi()} ${jumlah()}`); } }, Math.max(20, Math.min(1000, 250 * Math.min(B.macet, B.muat, B.total))));
  const bereskan = () => matikan(chrome); process.on('exit', bereskan);
  try {
    const [prog, ...a] = perintah(`http://127.0.0.1:${srv.address().port}/`); chrome = spawn(prog, a, { stdio: 'ignore' }); chrome.on('error', (e) => gagal('chrome', `Chrome tidak bisa dibuka: ${e.message}.`));
    chrome.on('exit', async (kode, sinyal) => { const p = profil && alamat(profil); await tidur(300); /* /done yang masih di jalan */ if (p && (await terbuka(p.port))) return; /* pekerjaan diteruskan Chrome lain di profil yang sama; pengawas kemajuan tetap jalan */ gagal('chrome', `Chrome berhenti sebelum selesai (${sinyal ? `sinyal ${sinyal}` : `kode ${kode}`}, sesudah ${dtk(t0)} dtk).${kode ? ' Sering terjadi bila memori habis; tutup program lain lalu jalankan perintah yang sama.' : ''}`); });
    await janji; return { gambar: datang.size, detik: (Date.now() - t0) / 1000, gambarPertama: pertama };
  } finally {
    clearInterval(jaga); srv.close(); srv.closeAllConnections(); const mati = () => !chrome?.pid || chrome.exitCode !== null || chrome.signalCode !== null; const sukses = datang.size === harap.length && !mati(); if (sukses && profil) await mintaTutup(profil); for (let i = 0; i < (sukses ? B.tutup * 10 : 0) && !mati(); i++) await tidur(100); matikan(chrome); for (let i = 0; i < 30 && !mati(); i++) await tidur(100); process.off('exit', bereskan);
  }
}
