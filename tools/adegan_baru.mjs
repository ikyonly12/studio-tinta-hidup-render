// Kerangka adegan kosong untuk satu episode. Tidak berisi set, tokoh, blocking, atau kamera: semuanya ditulis dari hasil pembedahan naskah.
// node tools/adegan_baru.mjs --id <nama-tempat> --episode <episode>
import fs from 'node:fs'; import { arg, slug } from './_umum.mjs';
const id = slug(arg('id'), 'id'), ep = slug(arg('episode'), 'episode'), d = `scenes/${id}`; if (fs.existsSync(d)) { console.error(`${d} sudah ada`); process.exit(1); } if (!fs.existsSync(`episodes/${ep}/pembedahan.json`)) { console.error(`episodes/${ep}/pembedahan.json belum ada. Bedah naskah dulu: node tools/bedah_naskah.mjs --episode ${ep} --naskah <berkas.txt>`); process.exit(1); } fs.mkdirSync(d, { recursive: true });
fs.writeFileSync(`${d}/stage.js`, `import { panggung } from '../../engine/panggung/panggung.js'; import A from './adegan.js';\nexport const createStage = panggung(A);\n`);
fs.writeFileSync(`${d}/varian.js`, `import G from '../../styles/style-03/style.json'; import { susunVarian } from '../../engine/panggung/daftar.js'; import A from './adegan.js';\nexport const variants = susunVarian(A, G);\n`);
fs.writeFileSync(`${d}/adegan.js`, `// ${id}: dibuat khusus untuk episode "${ep}". Panduan: docs/ADEGAN-DARI-NOL.md. Daftar fungsi: docs/API.md.
// Isi dari pembedahan naskah episode ini. Jangan menyalin susunan adegan lain.
// Denah:
// Landmark:      Skala:      Bahan utama:
// Waktu dan arah cahaya:      Kontak:      Jejak pemakai:
// Lapis depan / aksi / tengah / jauh:
import { adegan } from '../../engine/panggung/daftar.js'; import { V } from '../../engine/core/util.js';
export default adegan({
  id: '${id}', untuk: '${ep}',
  keterangan: '', // tempat apa ini dan kejadian apa yang berlangsung, satu kalimat
  waktu: 'sore',  // pagi | siang | sore | senja | mendung; malam diatur di lakon
  tokoh: {},      // nama: 'anak' | { dari, sosok, siang, malam, gender, umur, sebutan }
  lakon: {},      // kejadian: { lama, set, pelaku, benda, aset, titik, langkah, posisi, malam, dalam, bangun(S), kamera }
});
`); console.log(`${d}/ dibuat, masih kosong. Isi adegan.js, lalu: node tools/daftar_adegan.mjs --id ${id}`);
