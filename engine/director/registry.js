// Registry adegan: satu berkas JSON per adegan di engine/director/registry/. Menambah adegan = menambah berkas, tanpa mengubah kode.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { TRANSISI } from './transisi.js';
const DIR = path.dirname(fileURLToPath(import.meta.url)), AKAR = path.resolve(DIR, '../..');
const wajib = (o, nama, bidang) => { for (const b of bidang) if (o[b] === undefined) throw new Error(`registry ${nama}: bidang "${b}" belum ada`); };
export function periksaAdegan(a, nama = a.id, akar = AKAR) {
  wajib(a, nama, ['id', 'stage', 'varian', 'gaya', 'kamera', 'aksi', 'tampilan']);
  for (const [k, c] of Object.entries(a.kamera)) { wajib(c, `${nama} kamera ${k}`, ['pos', 'target', 'fov']); }
  for (const [v, t] of Object.entries(a.tampilan)) { wajib(t, `${nama} tampilan ${v}`, ['set', 'camera', 'aksi']); if (!a.kamera[t.camera]) throw new Error(`registry ${nama}: tampilan "${v}" memakai kamera "${t.camera}" yang tidak didaftarkan`); if (!a.aksi[t.aksi]) throw new Error(`registry ${nama}: tampilan "${v}" memakai aksi "${t.aksi}" yang tidak didaftarkan`); }
  for (const [k, x] of Object.entries(a.aksi)) if (!(x.durasi > 0) && !(x.perEkspresi > 0)) throw new Error(`registry ${nama}: aksi "${k}" perlu durasi atau perEkspresi dalam detik`);
  for (const p of [a.stage, a.varian]) if (!fs.existsSync(path.join(akar, p))) throw new Error(`registry ${nama}: berkas ${p} tidak ada`);
  return a;
}
// Bunyi dari bank earshot (assets/shared/bunyi). puncak = detik aksen versi pertama; dipakai bunyi transisi.
export function bankBunyi() { const p = path.join(DIR, '../../assets/shared/bunyi/bank.json'); if (!fs.existsSync(p)) return {}; const B = JSON.parse(fs.readFileSync(p, 'utf8')); return { ...Object.fromEntries(Object.entries(B.efek ?? {}).map(([k, v]) => [k, { stem: v.stem, jenis: 'sekali', gainDb: v.gainDb, puncak: v.versi[0].puncak, deskripsi: v.deskripsi }])), ...Object.fromEntries(Object.entries(B.alas ?? {}).map(([k, v]) => [k, { stem: 'ambience', jenis: 'ulang', gainDb: v.gainDb, deskripsi: v.deskripsi }])) }; }
export async function muatRegistry(dir = path.join(DIR, 'registry')) {
  const adegan = {}; for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) { const a = periksaAdegan(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), f); if (adegan[a.id]) throw new Error(`registry: id adegan ganda "${a.id}" di ${f}`); adegan[a.id] = a; }
  const { EKSPRESI } = await import('../characters/ekspresi.js'), katalog = JSON.parse(fs.readFileSync(path.join(DIR, '../audio/katalog.json'), 'utf8'));
  const profil = JSON.parse(fs.readFileSync(path.join(DIR, '../characters/profil.json'), 'utf8')); for (const a of Object.values(adegan)) for (const [k, x] of Object.entries(a.profil ?? {})) { const l = profil.tokoh[k]; if (l && (l.gender !== x.gender || l.umur !== x.umur)) throw new Error(`registry: rig "${k}" di ${a.id} berbeda gender atau umur dari yang sudah terdaftar; beri nama tokoh lain`); profil.tokoh[k] = l ?? x; }
  return { adegan, ekspresi: Object.keys(EKSPRESI), suara: { ...bankBunyi(), ...katalog.suara }, transisi: TRANSISI, profil, akar: AKAR };
}
