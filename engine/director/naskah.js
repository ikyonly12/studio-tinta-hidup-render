// Naskah: teks ucapan di layar dan pemeriksaan ritme bercerita. Hasilnya catatan, bukan penolakan: buktinya dari sedikit video.
import fs from 'node:fs';
export const FORMAT = JSON.parse(fs.readFileSync(new URL('./format.json', import.meta.url), 'utf8')).format;
const kata = (s) => String(s ?? '').trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
// Potong ucapan menjadi frasa pendek. Batasnya tanda baca atau panjang; satu kata terakhir tidak dibiarkan sendirian.
export function frasa(teks, maks = 22, maksKata = 99) {
  const K = String(teks ?? '').trim().split(/\s+/).filter(Boolean), o = []; let b = [];
  const tutup = () => { if (b.length) o.push(b.join(' ')); b = []; };
  for (const w of K) { if (b.length && ([...b, w].join(' ').length > maks || b.length >= maksKata)) tutup(); b.push(w); if (/[.!?…,;:—]["'”’)]*$/.test(w)) tutup(); }
  tutup(); for (let i = o.length - 1; i > 0; i--) if (o[i-1].split(' ').length < maksKata && !o[i].includes(' ') && !/[.!?…,;:—]["'”’)]*$/.test(o[i - 1]) && `${o[i - 1]} ${o[i]}`.length <= maks + 8) o.splice(i - 1, 2, `${o[i - 1]} ${o[i]}`);
  return o; }
// Waktu tiap frasa dibagi menurut jumlah huruf. Ini perkiraan, bukan hasil mendengar rekaman.
// Teks yang ditahan harus sempat terbaca (20 frame) sebelum set berganti; di set yang sama boleh melewati potongan.
export const tahanPindahSet = (a, b, frame, habis) => !!(a && b) && (a.set !== b.set || a.scene !== b.scene) && frame + 20 > habis;
export function teksLayar(baris, setelan, total = Infinity) {
  if (setelan?.mode === 'off') return [];
  return baris.flatMap((l, i) => { const P = frasa(l.text, 22, setelan?.maksKata ?? 99), B = P.map((p) => [...p].length + 2), n = B.reduce((a, b) => a + b, 0), akhir = Math.min(l.out, baris[i + 1]?.in ?? Infinity), pj = Math.max(akhir - l.in, 0); let s = 0;
    const o = P.map((text, q) => { const a = l.in + Math.round((pj * s) / n); s += B[q]; return { in: a, out: l.in + Math.round((pj * s) / n), text, baris: l.id, suara: l.diLuar ? 'narator' : 'tokoh' }; }).filter((x) => x.out > x.in);
    // AR-051: cue maksKata tidak boleh berkedip <0,8 dtk (20 frame @24fps). Gabung cue pendek
    // dengan tetangga bila jumlah kata tetap <= maksKata, lalu geser batas dari cue panjang
    // dalam baris yang sama. Kata suara tidak berubah, hanya pengelompokan dan batas tampil.
    if (setelan?.maksKata) { const MIN = 20, kataN = (x) => x.text.split(/\s+/).filter(Boolean).length;
      for (let q = 0; q < o.length; q++) { if (o[q].out - o[q].in >= MIN) continue;
        const j = [q - 1, q + 1].filter((k) => o[k] && kataN(o[q]) + kataN(o[k]) <= setelan.maksKata)
          .sort((a, b) => (o[a].out - o[a].in) - (o[b].out - o[b].in))[0];
        if (j === undefined) continue; const a = Math.min(q, j);
        o.splice(a, 2, { ...o[a], out: o[a + 1].out, text: `${o[a].text} ${o[a + 1].text}` }); q = Math.max(-1, a - 1); }
      const totalF = o.length ? o.at(-1).out - o[0].in : 0;
      if (o.length > 1 && totalF >= MIN * o.length) { let d = o.map((x) => x.out - x.in);
        for (let it = 0; it < 8; it++) { const kurang = d.map((v, q) => [MIN - v, q]).filter(([v]) => v > 0);
          if (!kurang.length) break; let perlu = kurang.reduce((a, [v]) => a + v, 0);
          const donor = d.map((v, q) => [v - MIN, q]).filter(([v]) => v > 0), sedia = donor.reduce((a, [v]) => a + v, 0);
          if (!sedia) break; const ambil = Math.min(perlu, sedia);
          for (const [v, q] of kurang) d[q] += Math.round((v / perlu) * ambil);
          for (const [v, q] of donor) d[q] -= Math.round((v / sedia) * ambil); }
        let t = o[0].in; o.forEach((x, q) => { x.in = t; t += q === o.length - 1 ? o.at(-1).out - t : d[q]; x.out = t; }); } }
    // Frasa berisi kata kejutan menunggu; sebelum itu layarnya kosong, bukan memperlihatkan jawabannya
    if (l.tahan) { const q = o.findIndex((x) => x.text.toLowerCase().includes(l.tahan.kata.toLowerCase())), m = q < 0 ? o.findIndex((x, i) => i && `${o[i - 1].text} ${x.text}`.toLowerCase().includes(l.tahan.kata.toLowerCase())) - 1 : q; for (let i = Math.max(0, m); i < o.length; i++) { const lama = o[i].out - o[i].in, a = Math.max(o[i].in, i > Math.max(0, m) ? o[i - 1].out : l.tahan.frame); if (a > o[i].in) { o[i].in = a; o[i].out = Math.min(total, a + Math.max(lama, 20)); } } }
    return o.filter((x) => x.out > x.in); }).sort((a, b) => a.in - b.in).map((x, i, A) => (A[i + 1] && A[i + 1].in < x.out ? { ...x, out: A[i + 1].in } : x)).filter((x) => x.out > x.in); }
export function ukurNaskah(T) {
  const L = T.lines, f = T.fps; if (!L.length) return null; const n = L.map((l) => kata(l.text).length), jumlah = n.reduce((a, b) => a + b, 0), kalimat = kata(L[0].text.split(/(?<=[.!?…])\s/)[0]).length;
  const jeda = L.slice(1).map((l, i) => ({ detik: (l.in - L[i].out) / f, sebelum: l.id })).sort((a, b) => b.detik - a.detik)[0] ?? { detik: 0, sebelum: null };
  const diam = L.slice(1).reduce((a, l, i) => a + Math.max(0, (l.in - L[i].out) / f - 2), 0); // jeda sengaja di atas 2 detik tidak dihitung sebagai bicara lambat
  let beruntun = 0, r = 0; L.forEach((l, i) => { r = i && l.speaker === L[i - 1].speaker ? r + n[i] : n[i]; beruntun = Math.max(beruntun, r); });
  return { detik: +(T.totalFrames / f).toFixed(1), kata: jumlah, kataPerDetik: +(jumlah / ((L.at(-1).out - L[0].in) / f - diam)).toFixed(2), tempo: (([a, b]) => ({ lambat: a, cepat: b }))(((v) => [Math.min(...v), Math.max(...v)])(L.map((l, i) => [n[i], (l.out - l.in) / f]).filter(([k]) => k >= 3).map(([k, d]) => +(k / d).toFixed(2)).concat(L.some((l, i) => n[i] >= 3) ? [] : [0]))), mulaiBicara: +(L[0].in / f).toFixed(2), kataKalimatAwal: kalimat, porsiNarator: +(n.reduce((a, b, i) => a + (L[i].diLuar ? b : 0), 0) / jumlah).toFixed(2), gantiSuara: L.filter((l, i) => i && l.speaker !== L[i - 1].speaker).length, kataBeruntunMaks: beruntun, jedaTerpanjang: { detik: +jeda.detik.toFixed(1), sebelum: jeda.sebelum }, ekorTanpaKata: +((T.totalFrames - L.at(-1).out) / f).toFixed(1), suara: [...new Set(L.map((l) => l.speaker))] }; }
const POLA = [[/^\s*(hi|hello|hey (guys|everyone)|welcome|in this video|today (we|i)('ll| will| are|'re)?|did you know|halo|hai|selamat datang|di video ini)\b/i, 'awal', 'pembuka memakai basa-basi; mulai dari tindakan aneh atau ucapan tokoh yang sedang dalam masalah'], [/\b(the (moral|lesson)( of| is|:)|moral of the story|so remember|pesan moral|pelajarannya)\b/i, 'semua', 'menjelaskan pesan moral; berhentilah di gambar atau kalimat yang membuka jawabannya'], [/\b(subscribe|like and share|follow for more|jangan lupa (like|subscribe|follow))\b/i, 'semua', 'ajakan berlangganan di dalam cerita memutus akhir']];
export function periksaNaskah(T, nama) {
  const u = ukurNaskah(T), C = []; if (!u) return { ukuran: null, catatan: [] }; const F = FORMAT[nama], c = (s) => C.push(s);
  if (nama && !F) c(`format "${nama}" tidak dikenal. Yang ada: ${Object.keys(FORMAT).join(', ')}`);
  if (u.mulaiBicara > 1) c(`ucapan pertama baru terdengar di detik ${u.mulaiBicara}; di 20 Shorts yang diukur tepat, paling lambat 1,2 detik`);
  for (const [p, di, pesan] of POLA) for (const l of di === 'awal' ? T.lines.slice(0, 1) : T.lines) if (p.test(l.text)) c(`${l.id}: ${pesan}`);
  if (T.lines.filter((l) => /^you see\b/i.test(l.text) || /[.!?]\s+you see,/i.test(l.text)).length) c('"You see," adalah ciri khas channel lain; pakai kalimat sambung sendiri');
  if (F) { const [a, b] = F.kataPerDetik, [p, q] = F.detik; if (u.kataPerDetik < a || u.kataPerDetik > b) c(`${u.kataPerDetik} kata per detik; patokan ${nama} ${a} sampai ${b}`); if (u.detik < p || u.detik > q) c(`${u.detik} detik; patokan ${nama} ${p} sampai ${q}`); if (u.kataKalimatAwal > F.kataAwalMaks) c(`kalimat pertama ${u.kataKalimatAwal} kata; patokan paling banyak ${F.kataAwalMaks}`);
    if (F.penyela && u.suara.length < 2) c('format ini perlu sedikitnya dua suara'); if (F.penyela && u.kataBeruntunMaks > 45) c(`${u.kataBeruntunMaks} kata beruntun dari satu suara tanpa disela; beri pertanyaan atau bantahan sebelum itu`); if (nama === 'narator-dan-tokoh' && T.lines.length > 5 && u.tempo.cepat < u.tempo.lambat * 1.3) c(`semua kalimat hampir sama cepat (${u.tempo.lambat} sampai ${u.tempo.cepat} kata per detik); percepat saat genting, perlambat saat berat`); if (nama === 'narator-dan-tokoh' && u.porsiNarator > 0.7) c(`narator memegang ${Math.round(u.porsiNarator * 100)}% kata; pindahkan sebagian ke tokoh`); }
  if (u.suara.length > 1 && u.jedaTerpanjang.detik < 1.2 && u.ekorTanpaKata < 1.2) c('tidak ada satu pun momen tanpa kata; beri diam sedikitnya 1,2 detik di kejadian terbesar');
  return { ukuran: u, catatan: C }; }
// Channel: tiap channel harus punya wajah, cara bercerita, dan suara sendiri
export const BIDANG_CHANNEL = ['id', 'label', 'status', 'style', 'format', 'language', 'narrator', 'opening', 'ending', 'topic', 'captions', 'avoid'];
export function periksaChannel(D) {
  const G = []; for (const c of D) { for (const k of Object.keys(c)) if (!BIDANG_CHANNEL.includes(k)) G.push(`${c.id}: bidang "${k}" tidak dikenal`); for (const k of ['id', 'label', 'style', 'format', 'language', 'narrator', 'opening', 'ending']) if (!c[k]) G.push(`${c.id ?? '?'}: "${k}" belum diisi`); if (c.format && !FORMAT[c.format]) G.push(`${c.id}: format "${c.format}" tidak dikenal`); }
  const sama = (a, b) => String(a ?? '').toLowerCase().trim() === String(b ?? '').toLowerCase().trim();
  D.forEach((a, i) => D.slice(i + 1).forEach((b) => { if (a.id === b.id) G.push(`id channel ganda: ${a.id}`); if (sama(a.style, b.style)) G.push(`${a.id} dan ${b.id} memakai gaya gambar yang sama`); const k = ['format', 'narrator', 'opening', 'ending'].filter((x) => sama(a[x], b[x])); if (k.length > 1) G.push(`${a.id} dan ${b.id} terlalu mirip: ${k.join(', ')} sama`); }));
  return G; }
