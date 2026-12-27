// Transisi dan sambungan antar shot. Daftar jenis, panjang, dan bunyinya ada di transisi.json; gambarnya dibuat tools/transisi.py.
// Potongan tidak pernah bergeser: frame potong F adalah frame pertama yang tengahnya, u = (i + 0.5) / n, sudah mencapai `tutup`. n1 frame sebelum F masih milik A; mulai F, tools/transisi.py meminta gambar B.
import fs from 'node:fs';
export const TRANSISI = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(new URL('./transisi.json', import.meta.url), 'utf8'))).filter(([, x]) => x && typeof x === 'object'));
// Nama bidang di naskah -> nama opsi di tools/transisi.py
export const OPSI = { direction: 'arah', at: 'pusat', to: 'pusatB', radius: 'jari', toRadius: 'jariB', color: 'warna' }, ARAH = ['kanan', 'kiri', 'atas', 'bawah'], AWAL_PALING_DINI = -0.75; // detik; panggung hanya dijamin benar sejak titik ini
export const SAMBUNG = { action: 'gerak yang sama berlanjut', look: 'memperlihatkan yang sedang dilihat', place: 'pindah tempat', time: 'pindah waktu', cause: 'akibat dari kejadian sebelumnya' };
export const frameSebelum = (n, tutup) => Math.ceil(n * tutup - 0.5 - 1e-9);
const bulat = Number.isInteger, angka = (x, a, b) => typeof x === 'number' && x >= a && x <= b, objek = (x) => x && typeof x === 'object' && !Array.isArray(x);
export const bacaTransisi = (s) => (typeof s.transition === 'string' ? { type: s.transition } : s.transition ?? { type: 'cut' });
export function periksaTransisi(s, i, j, { R, salah, usul, asing, lalu }) {
  if (s.transition === undefined) return; const q = `${j}.transition`; if (typeof s.transition !== 'string' && !objek(s.transition)) return salah('BENTUK_SALAH', q, 'harus nama transisi, atau objek seperti { "type": "kuas", "frames": 12 }');
  const t = bacaTransisi(s), X = Object.hasOwn(R, t.type ?? '') ? R[t.type] : null; if (!X) return salah('TRANSISI_TAK_DIKENAL', q, `transition "${t.type}". ${usul(t.type, Object.keys(R))}`); asing(t, 'transition', q);
  if (!i && t.type !== 'cut') salah('TRANSISI_TIDAK_MUAT', q, 'shot pertama tidak punya shot sebelumnya; hapus transition');
  // Aturan pengguna (2026-12-25): overlay hanya saat ganti set. Gerak yang bersambung (match on action) selalu potong langsung.
  if (i && t.type !== 'cut' && lalu) { if (s.link?.kind === 'action') salah('OVERLAY_DI_GERAK_BERSAMBUNG', q, `"${t.type}" dipakai pada match on action. Hapus transition; potong langsung di tengah gerak`); else if (s.scene === lalu.scene && s.set === lalu.set) salah('OVERLAY_TANPA_GANTI_SET', q, `"${t.type}" dipakai padahal set tetap "${s.set}". Overlay hanya untuk ganti set; hapus transition`); }
  const boleh = X.opsi ?? []; for (const [k, o] of Object.entries(OPSI)) if (t[k] !== undefined && !boleh.includes(o)) salah('TRANSISI_OPSI', `${q}.${k}`, `tidak dipakai oleh "${t.type}". Yang dipakai: ${Object.keys(OPSI).filter((n) => boleh.includes(OPSI[n])).join(', ') || '(tidak ada)'}`);
  const [a, , b] = X.frames; if (t.frames !== undefined && !(bulat(t.frames) && t.frames >= a && t.frames <= b)) salah('SATUAN', `${q}.frames`, `${JSON.stringify(t.frames)} harus bilangan bulat ${a} sampai ${b} untuk "${t.type}"`);
  if (t.direction !== undefined && !ARAH.includes(t.direction)) salah('SATUAN', `${q}.direction`, `"${t.direction}". ${usul(t.direction, ARAH)}`);
  for (const k of ['at', 'to']) if (t[k] !== undefined && !(Array.isArray(t[k]) && t[k].length === 2 && t[k].every((x) => angka(x, 0, 1)))) salah('SATUAN', `${q}.${k}`, 'harus [x, y] di layar, masing-masing 0 sampai 1 dari kiri atas');
  for (const k of ['radius', 'toRadius']) if (t[k] !== undefined && !angka(t[k], 0.01, 1)) salah('SATUAN', `${q}.${k}`, `${JSON.stringify(t[k])} harus angka 0.01 sampai 1`);
  if (t.color !== undefined && !/^#[0-9a-f]{6}$/i.test(t.color)) salah('SATUAN', `${q}.color`, `"${t.color}" harus seperti #17123f`); if (t.sound !== undefined && typeof t.sound !== 'boolean') salah('SATUAN', `${q}.sound`, 'harus true atau false tanpa tanda kutip'); if (t.seed !== undefined && !(bulat(t.seed) && t.seed >= 0)) salah('SATUAN', `${q}.seed`, 'harus bilangan bulat, tidak negatif');
}
export function periksaSambung(s, i, j, { salah, usul, asing }) {
  if (s.link === undefined) return; const q = `${j}.link`; if (!objek(s.link)) return salah('BENTUK_SALAH', q, 'harus objek seperti { "kind": "action", "why": "..." }'); asing(s.link, 'link', q);
  if (!i) salah('SAMBUNGAN_TAK_SAH', q, 'shot pertama tidak menyambung ke mana pun; hapus link'); if (!Object.hasOwn(SAMBUNG, s.link.kind ?? '')) salah('SAMBUNGAN_TAK_SAH', `${q}.kind`, `"${s.link.kind ?? ''}". ${usul(s.link.kind ?? '', Object.keys(SAMBUNG))}`);
  if (String(s.link.why ?? '').trim().split(/\s+/).filter(Boolean).length < 3) salah('SAMBUNGAN_TAK_SAH', `${q}.why`, 'tulis dalam satu kalimat pendek apa yang membawa mata penonton ke shot ini'); if (s.link.flip !== undefined && typeof s.link.flip !== 'boolean') salah('SATUAN', `${q}.flip`, 'harus true atau false tanpa tanda kutip');
}
// Jendela transisi tiap shot. S: shot jadi di timeline (in, out, frameLokal). Mengisi S[i].masuk.
export function pasangTransisi(ep, S, { R, salah, fps }) {
  ep.shots.forEach((s, i) => { const t = bacaTransisi(s); if (!i || t.type === 'cut') return; const X = R[t.type], n = t.frames ?? X.frames[1], n1 = frameSebelum(n, X.tutup), B = S[i], A = S[i - 1], F = B.in, j = `shots[${i}] ${s.id}.transition`, m = { jenis: t.type, opsi: Object.fromEntries(Object.entries(OPSI).filter(([k]) => t[k] !== undefined).map(([k, o]) => [o, t[k]])), benih: t.seed ?? ep.seed + i * 100 + 77, frames: n, dari: F - n1, sampai: F - n1 + n, gagangA: X.butuhDua ? n - n1 : 0, gagangB: X.butuhDua ? n1 : 0 };
    if (m.dari < A.in) salah('TRANSISI_TIDAK_MUAT', j, `perlu ${n1} frame sebelum potongan, tetapi ${A.id} hanya ${A.out - A.in} frame`); else if (A.masuk && m.dari < A.masuk.sampai) salah('TRANSISI_BERTUMPUK', j, `mulai di frame ${m.dari}, padahal transisi masuk ${A.id} baru selesai di frame ${A.masuk.sampai}. Perpanjang ${A.id} atau kurangi frames`);
    if (m.sampai > B.out) salah('TRANSISI_TIDAK_MUAT', j, `perlu ${n - n1} frame sesudah potongan, tetapi ${B.id} hanya ${B.out - B.in} frame`);
    if (m.gagangB && B.frameLokal - m.gagangB < AWAL_PALING_DINI * fps) salah('TRANSISI_TIDAK_MUAT', j, `perlu gambar ${B.id} dari ${((B.frameLokal - m.gagangB) / fps).toFixed(2)} dtk, padahal adegan hanya siap sejak ${AWAL_PALING_DINI} dtk. Kurangi frames, atau mulai gerak lebih lanjut dengan from`); B.masuk = m; });
}
// Frame tambahan di luar potongan yang ikut digambar karena transisi memerlukan dua gambar sekaligus
export const gagang = (T, i) => ({ awal: T.shots[i].masuk?.gagangB ?? 0, akhir: T.shots[i + 1]?.masuk?.gagangA ?? 0 });
// Masukan tools/transisi.py. gambar(S, f) -> berkas gambar shot S di frame f sejak awal shot (boleh negatif atau lewat akhir); keluar(g) -> berkas hasil untuk frame episode g.
export const rencanaTransisi = (T, gambar, keluar) => ({ tugas: T.shots.flatMap((B, i) => { const m = B.masuk, A = T.shots[i - 1]; if (!m) return []; const pA = A.out - A.in; return [{ jenis: m.jenis, opsi: m.opsi, benih: m.benih, frames: Array.from({ length: m.frames }, (_, k) => { const f = m.dari + k - B.in; return { u: +((k + 0.5) / m.frames).toFixed(6), a: f < m.gagangA ? gambar(A, pA + f) : null, b: f >= -m.gagangB ? gambar(B, f) : null, keluar: keluar(m.dari + k) }; }) }]; }) });
