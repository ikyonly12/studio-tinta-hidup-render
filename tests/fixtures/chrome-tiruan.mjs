// Pengganti Chrome untuk menguji pengawas: berbicara dengan server yang sama seperti halaman asli. node chrome-tiruan.mjs <ragam> <alamat>
const [ragam, u] = process.argv.slice(2), tidur = (ms) => new Promise((r) => setTimeout(r, ms)), kirim = (p, b = '') => fetch(new URL(p, u), { method: 'POST', body: b }), gambar = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]), Buffer.alloc(40)]);
if (ragam === 'mati-awal') process.exit(9); if (ragam === 'tak-muat') { setInterval(() => {}, 1000); await tidur(1e6); }
await fetch(u); await fetch(new URL('/b.js', u)); await kirim('/tahap', JSON.stringify({ varian: 'a', tahap: 'menggambar', frame: 1 }));
if (ragam === 'galat') { await kirim('/gagal', JSON.stringify({ pesan: 'topi is not defined', tumpukan: 'ReferenceError: topi', di: { varian: 'a', tahap: 'menggambar', frame: 1 } })); setInterval(() => {}, 1000); }
else if (ragam === 'macet') { await kirim('/img?n=a-f1', gambar); setInterval(() => {}, 1000); }
else if (ragam === 'mati-tengah') { await kirim('/img?n=a-f1', gambar); process.exit(134); }
else if (ragam === 'rusak') { await kirim('/img?n=a-f1', ''); setInterval(() => {}, 1000); }
else if (ragam === 'hilang') { await kirim('/img?n=a-f1', gambar); await kirim('/done'); setInterval(() => {}, 1000); }
else { for (const f of [1, 2, 3, 4]) { if (ragam === 'lambat') await tidur(450); await kirim(`/img?n=a-f${f}`, gambar); } await kirim('/done'); if (ragam !== 'tutup-sendiri') setInterval(() => {}, 1000); }
