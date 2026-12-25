// Pembagian frame ke shard. Tanpa bobot: rumus lama floor(i*total/n). Dengan bobot (sampel per frame): tiap shard mendapat beban serupa.
export function batas(i, n, total, bobot) {
  if (!bobot) return Math.floor((i * total) / n);
  const jumlah = bobot.reduce((a, b) => a + b, 0), target = (jumlah * i) / n; if (i >= n) return total;
  let s = 0, f = 0; while (f < total && s + bobot[f] / 2 <= target) s += bobot[f++]; return Math.min(Math.max(f, i), total - (n - i)); // tiap shard minimal satu frame
}
export const bobotEpisode = (T) => T.shots.flatMap((s) => Array(s.out - s.in).fill(s.samples));
// Potongan kerja: rentang frame berurutan dengan adegan dan setelan yang sama
export const kerjaEpisode = (T, a, b) => T.shots.filter((s) => s.out > a && s.in < b).map((s) => ({ scene: s.scene, dari: Math.max(a, s.in) - s.in, sampai: Math.min(b, s.out) - s.in, keluar: s.in, props: { scene: s.scene, variant: s.varian, samples: s.samples, timpa: s.timpa, geser: s.frameLokal, total: s.out - s.in, fps: T.fps, lebar: T.size[0], tinggi: T.size[1] } }));
// Hanya shot tertentu, dirapatkan dari frame 0. Gambar tiap shot tidak berubah karena waktu adegannya (frameLokal) tetap.
export function saring(T, daftar) { if (!daftar?.length) return T; const asing = daftar.filter((d) => !T.shots.some((s) => s.id === d)); if (asing.length) throw new Error(`shot tidak ada: ${asing.join(', ')}. Yang ada: ${T.shots.map((s) => s.id).join(', ')}`); let f = 0; const shots = T.shots.filter((s) => daftar.includes(s.id)).map((s) => { const n = s.out - s.in, o = { ...s, in: f, out: f + n }; f += n; return o; }); return { ...T, shots, totalFrames: f }; }
export const daftarShot = (x) => (x ? x.split(',').map((s) => s.trim()).filter(Boolean) : []);
// Tingkat mutu: batas sampel cahaya per frame. Jumlah frame, resolusi, dan gerak tidak berubah, jadi ritme bisa dinilai di semua tingkat.
export const MUTU = { draf: 6, benchmark: 10, final: Infinity };
export function mutu(T, nama) { const m = nama || 'final'; if (!(m in MUTU)) throw new Error(`mutu "${m}" tidak ada. Pilih: ${Object.keys(MUTU).join(', ')}`); return { ...T, shots: T.shots.map((s) => ({ ...s, samples: Math.min(s.samples, MUTU[m]) })) }; }
