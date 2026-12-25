// Alat bantu bersama untuk tools/: argumen, Python, dan proses anak.
import { spawnSync } from 'node:child_process';
export const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
export const slug = (s, apa) => { if (!/^[a-z0-9][a-z0-9-]*$/.test(s ?? '')) { console.error(`${apa} harus slug huruf kecil, angka, dan tanda hubung; didapat "${s}"`); process.exit(2); } return s; };
export const jalan = (prog, a, o = {}) => { const r = spawnSync(prog, a, { stdio: 'inherit', ...o }); if (r.error) throw new Error(`${prog} tidak bisa dijalankan: ${r.error.message}`); if (r.status !== 0) throw new Error(`${prog} ${a.slice(0, 3).join(' ')} gagal (kode ${r.status})${r.stderr ? '\n' + r.stderr : ''}`); return r.stdout?.toString(); };
let py; export const python = () => py ??= [process.env.PYTHON, 'python', 'python3'].find((p) => p && spawnSync(p, ['-c', 'import numpy,scipy,soundfile,PIL'], { stdio: 'ignore' }).status === 0) ?? (() => { throw new Error('Python dengan numpy, scipy, soundfile, dan pillow tidak ditemukan. Jalankan: pip install -r requirements.txt, atau isi variabel lingkungan PYTHON.'); })();
// Lapisan teks ucapan untuk ffmpeg: masukan tambahan dan penyaringnya. Kosong bila episode tanpa teks.
export function lapisTeks(timeline, T, dir, w, h) { if (!T.teks?.length) return null; const r = JSON.parse(jalan(python(), ['tools/teks.py', timeline, dir, String(w), String(h)], { stdio: ['ignore', 'pipe', 'inherit'] })); return { masuk: ['-framerate', String(T.fps), '-i', `${dir}/f%05d.png`], y: r.y }; }
