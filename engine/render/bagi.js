// Pembagian frame ke shard. Tanpa bobot: rumus lama floor(i*total/n). Dengan bobot (sampel per frame): tiap shard mendapat beban serupa.
export function batas(i, n, total, bobot) {
  if (!bobot) return Math.floor((i * total) / n);
  const jumlah = bobot.reduce((a, b) => a + b, 0), target = (jumlah * i) / n; if (i >= n) return total;
  let s = 0, f = 0; while (f < total && s + bobot[f] / 2 <= target) s += bobot[f++]; return Math.min(Math.max(f, i), total - (n - i)); // tiap shard minimal satu frame
}
export const bobotEpisode = (T) => T.shots.flatMap((s) => Array(s.out - s.in).fill(s.samples));
// Rentang eksplisit [start,end) untuk shard pipeline efisien: batas dari plan, bukan tebakan i/n di alat ini.
// Hanya frame di dalam rentang yang dirender (kerjaEpisode memotong shot di batasnya); shot lain tidak disentuh.
export function rentangEksplisit(start, end, total) {
  if (![start, end, total].every(Number.isInteger) || total <= 0 || start < 0 || end <= start || end > total)
    throw new Error(`rentang [${start},${end}) tidak sah untuk total ${total} frame; wajib bilangan bulat 0 <= start < end <= total`);
  return [start, end];
}
// Parameter encode segmen terkunci: identik di semua shard supaya concat -c copy sah (tanpa B-frame menyeberang
// batas, tanpa scenecut, timescale dan tag warna dipin). Satu-satunya yang boleh beda antar segmen: start/frames/out.
export function argumenSegmen({ fps = 24, crf = 12, start, frames, dir, out }) {
  if (!Number.isInteger(crf) || crf < 0 || crf > 51) throw new Error(`crf segmen "${crf}" tidak sah; wajib bilangan bulat 0..51`);
  if (!Number.isInteger(start) || start < 0 || !Number.isInteger(frames) || frames <= 0) throw new Error(`segmen start=${start} frames=${frames} tidak sah`);
  return ['-v', 'error', '-y', '-framerate', String(fps), '-start_number', String(start), '-i', `${dir}/f%05d.png`,
    '-frames:v', String(frames), '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf), '-bf', '0',
    '-x264-params', 'scenecut=0', '-pix_fmt', 'yuv420p', '-r', String(fps), '-video_track_timescale', String(fps * 1000),
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', out];
}
// Potongan kerja: rentang frame berurutan dengan adegan dan setelan yang sama
export const kerjaEpisode = (T, a, b) => T.shots.filter((s) => s.out > a && s.in < b).map((s) => ({ scene: s.scene, dari: Math.max(a, s.in) - s.in, sampai: Math.min(b, s.out) - s.in, keluar: s.in, props: { scene: s.scene, variant: s.varian, samples: s.samples, timpa: s.timpa, geser: s.frameLokal, total: s.out - s.in, fps: T.fps, lebar: T.size[0], tinggi: T.size[1] } }));
// Hanya shot tertentu, dirapatkan dari frame 0. Gambar tiap shot tidak berubah karena waktu adegannya (frameLokal) tetap.
export function saring(T, daftar) { if (!daftar?.length) return T; const asing = daftar.filter((d) => !T.shots.some((s) => s.id === d)); if (asing.length) throw new Error(`shot tidak ada: ${asing.join(', ')}. Yang ada: ${T.shots.map((s) => s.id).join(', ')}`); let f = 0; const shots = T.shots.filter((s) => daftar.includes(s.id)).map((s) => { const n = s.out - s.in, o = { ...s, in: f, out: f + n }; f += n; return o; }); return { ...T, shots, totalFrames: f }; }
export const daftarShot = (x) => (x ? x.split(',').map((s) => s.trim()).filter(Boolean) : []);
// Tingkat mutu: batas sampel cahaya per frame. Jumlah frame, resolusi, dan gerak tidak berubah, jadi ritme bisa dinilai di semua tingkat.
export const MUTU = { draf: 6, benchmark: 10, final: Infinity };
export function mutu(T, nama) { const m = nama || 'final'; if (!(m in MUTU)) throw new Error(`mutu "${m}" tidak ada. Pilih: ${Object.keys(MUTU).join(', ')}`); return { ...T, shots: T.shots.map((s) => ({ ...s, samples: Math.min(s.samples, MUTU[m]) })) }; }
