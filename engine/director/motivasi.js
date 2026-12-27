// Motivasi: tidak ada shot, kamera, gerak kamera, atau benda yang muncul tanpa alasan cerita.
// Yang bisa dibuktikan dari data diperiksa mesin; sisanya wajib tertulis, supaya bisa dinilai orang.
//   "intent": informasi baru yang didapat penonton
//   "motivation": { "because": "awal" | "<shot sebelumnya>" | "<shot sebelumnya>.<acuan>", "action": "...", "set": "...",
//                   "camera": { "reason": "reaksi", "on": "pengantar", "why": "...", "move": "..." }, "elements": { "lentera": "taruhan: ..." } }
export const ALASAN = {
  kenalkan: 'memberi tahu tempat; hanya untuk shot pertama di sebuah tempat', ungkap: 'memperlihatkan hal yang belum ada di shot sebelumnya', ikuti: 'kamera bergerak karena tokoh bergerak', pandang: 'memperlihatkan yang sedang dilihat tokoh',
  reaksi: 'muka tokoh menjawab kejadian sebelumnya', tekan: 'ruang menyempit atau ancaman mendekat', kecilkan: 'tokoh tampak kecil di hadapan tempatnya', detail: 'satu benda atau tangan yang menentukan cerita', lega: 'ketegangan dilepas sesudah puncak' };
export const PERAN = { pelaku: 'yang bertindak', pemicu: 'penyebab kejadian', lawan: 'yang menghalangi', taruhan: 'yang bisa hilang', petunjuk: 'yang memberi tahu penonton', tempat: 'yang menjelaskan di mana mereka', tanam: 'diperlihatkan sekarang karena akan penting nanti', bayar: 'melunasi benda yang tadi ditanam' };
const HIAS = /\b(keren|sinematik|cinematic|estetik|aesthetic|cantik|indah|bagus|variasi|biar ramai|dekorasi|hiasan|pemanis|epik|dramatis saja|supaya menarik|biar menarik)\b/i;
const kata = (s) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length, rapi = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export const BIDANG_MOTIVASI = { motivation: ['because', 'action', 'set', 'camera', 'elements'], 'motivation.camera': ['reason', 'on', 'why', 'move', 'cover', 'dark'] };
// Ciri gambar: dari tampilan bila diukur per kombinasi, selain itu dari kameranya
export const ciri = (A, s, v) => ({ ...A.kamera[s.camera]?.ciri, ...A.tampilan[v]?.ciri });
export function periksaMotivasi(ep, reg, tampilan) {
  const G = [], salah = (kode, jalur, pesan) => G.push({ kode, jalur, pesan }), daftar = (o) => Object.entries(o).map(([k, v]) => `${k} (${v})`).join('; '), pakai = new Map(), shots = ep.shots ?? [], peran = [];
  const alasan = (teks, jalur, apa) => { if (kata(teks) < 3) { salah('MOTIVASI_KOSONG', jalur, `${apa} belum dijelaskan. Tulis alasannya dalam satu kalimat pendek`); return; } const h = String(teks).match(HIAS); if (h) salah('MOTIVASI_HIASAN', jalur, `"${h[0]}" menjelaskan selera, bukan cerita. Sebut apa yang dirasakan tokoh atau diketahui penonton; bila tidak ada, buang unsur itu`); const r = rapi(teks); if (pakai.has(r)) salah('MOTIVASI_KOSONG', jalur, `alasan ini sama persis dengan ${pakai.get(r)}; tiap unsur perlu alasannya sendiri`); else pakai.set(r, jalur); };
  shots.forEach((s, i) => {
    const j = `shots[${i}] ${s.id}`, q = `${j}.motivation`, m = s.motivation, A = reg.adegan[s.scene], lalu = shots.slice(0, i), sblm = shots[i - 1]; if (!A) return; const v = tampilan(A, s); if (!v) return; const aset = A.tampilan[v].aset ?? s.assets ?? [], C = ciri(A, s, v); peran[i] = {};
    alasan(s.intent, `${j}.intent`, 'informasi baru di shot ini'); if (!m || typeof m !== 'object' || Array.isArray(m)) { salah('MOTIVASI_KOSONG', q, `shot tanpa motivasi. Isi because, action, camera { reason, on, why }, dan elements untuk: ${aset.join(', ')}`); return; }
    for (const [n, o] of [['motivation', m], ['motivation.camera', m.camera]]) if (o && typeof o === 'object') for (const k of Object.keys(o)) if (!BIDANG_MOTIVASI[n].includes(k)) salah('BIDANG_TAK_DIKENAL', `${j}.${n}.${k}`, `Yang tersedia: ${BIDANG_MOTIVASI[n].join(', ')}`);
    // Sebab: shot pertama "awal"; sesudahnya selalu menunjuk kejadian yang sudah dilihat penonton
    if (!i) { if (m.because !== 'awal') salah('SEBAB_TIDAK_SAH', `${q}.because`, 'shot pertama harus "awal"'); } else { const [id, ...t] = String(m.because ?? '').split('.'), S = lalu.find((x) => x.id === id); if (!S) salah('SEBAB_TIDAK_SAH', `${q}.because`, `"${m.because ?? ''}" harus menunjuk shot sebelum ini: ${lalu.map((x) => x.id).join(', ')}`); else if (t.length) { const X = reg.adegan[S.scene]?.aksi[S.motion?.[0]], ada = [...Object.keys(X?.titik ?? {}), ...(S.expressions ?? []), 'start', 'end']; if (!ada.includes(t.join('.'))) salah('SEBAB_TIDAK_SAH', `${q}.because`, `"${t.join('.')}" tidak terjadi di ${id}. Yang terjadi: ${ada.join(', ')}`); } }
    alasan(m.action, `${q}.action`, 'kenapa tokoh melakukan ini sekarang'); if (!sblm || sblm.set !== s.set) alasan(m.set, `${q}.set`, `kenapa tempat, waktu, atau cuacanya "${s.set}"`);
    const c = m.camera ?? {}; if (!ALASAN[c.reason]) salah('MOTIVASI_KOSONG', `${q}.camera.reason`, `"${c.reason ?? ''}" tidak dikenal. Pilih: ${daftar(ALASAN)}`); if (!aset.includes(c.on)) salah('MOTIVASI_TIDAK_TERBUKTI', `${q}.camera.on`, `"${c.on ?? ''}" tidak ada di frame. Yang ada: ${aset.join(', ')}`); alasan(c.why, `${q}.camera.why`, 'kenapa kamera berada di sini'); if (C.gerak > 0.12) alasan(c.move, `${q}.camera.move`, `kamera "${s.camera}" bergerak ${C.gerak} m; gerakan itu`); else if (c.move) salah('MOTIVASI_TIDAK_TERBUKTI', `${q}.camera.move`, `kamera "${s.camera}" tidak bergerak`);
    for (const x of ['cover', 'dark']) if (c[x] !== undefined) alasan(c[x], `${q}.camera.${x}`, x === 'dark' ? 'kenapa muka sengaja gelap' : 'kenapa muka sengaja tertutup');
    const bukti = (ok, pesan) => { if (!ok) salah('MOTIVASI_TIDAK_TERBUKTI', `${q}.camera.reason`, `"${c.reason}" tidak terbukti: ${pesan}`); }, orang = A.rig?.includes(c.on);
    if (c.reason === 'kenalkan') bukti(!lalu.some((x) => x.set === s.set && x.scene === s.scene), `tempat "${s.set}" sudah diperlihatkan`);
    if (c.reason === 'ikuti') bukti(C.gerak > 0.12, `kamera "${s.camera}" diam`);
    if (c.reason === 'reaksi') { bukti(i > 0, 'belum ada kejadian yang bisa ditanggapi'); if (C.muka) bukti(!orang || (C.muka[c.on] ?? 0) >= 0.6, `muka ${c.on} tidak cukup terlihat dari kamera "${s.camera}"`); }
    if (c.reason === 'kecilkan' && C.ukuran) bukti(C.ukuran === 'luas', `kamera "${s.camera}" berukuran ${C.ukuran}, tokohnya tampak besar`);
    if (c.reason === 'detail' && C.ukuran) bukti(C.ukuran !== 'luas', `kamera "${s.camera}" terlalu jauh untuk detail`);
    if (c.reason === 'lega' || c.reason === 'pandang') bukti(i > 0, 'perlu shot sebelumnya');
    if (c.reason === 'ungkap') bukti(!sblm || sblm.set !== s.set || sblm.camera !== s.camera || !(sblm.assets ?? []).includes(c.on), `${c.on} sudah terlihat sama persis di shot sebelumnya`);
    const E = m.elements ?? {}; for (const a of Object.keys(E)) if (!aset.includes(a)) salah('MOTIVASI_TIDAK_TERBUKTI', `${q}.elements.${a}`, `tidak ada di frame. Yang ada: ${aset.join(', ')}`);
    for (const a of aset) { const x = String(E[a] ?? ''), n = x.indexOf(':'), p = x.slice(0, n).trim(); if (n < 0 || !PERAN[p]) { salah('MOTIVASI_KOSONG', `${q}.elements.${a}`, `"${x}" harus berbentuk "peran: alasan". Peran: ${daftar(PERAN)}`); continue; } peran[i][a] = p; alasan(x.slice(n + 1), `${q}.elements.${a}`, `kenapa ${a} ada di frame`); }
  });
  // Yang ditanam harus dibayar, dan yang dibayar pernah ditanam
  peran.forEach((P, i) => { for (const [a, p] of Object.entries(P ?? {})) { if (p === 'tanam' && !peran.slice(i + 1).some((Q) => Q?.[a] === 'bayar')) salah('TANAM_TANPA_BAYAR', `shots[${i}] ${shots[i].id}.motivation.elements.${a}`, `${a} ditanam tetapi tidak pernah dibayar di shot sesudahnya`); if (p === 'bayar' && !peran.slice(0, i).some((Q) => Q?.[a] === 'tanam')) salah('TANAM_TANPA_BAYAR', `shots[${i}] ${shots[i].id}.motivation.elements.${a}`, `${a} dibayar tetapi belum pernah ditanam`); } });
  return G;
}
