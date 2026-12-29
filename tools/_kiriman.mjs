// Buku kiriman dan unggahan satu episode: episodes/<id>/produksi.json. Hanya fakta yang tidak bisa dihitung ulang (nomor run, izin tayang, alamat unggahan). Tidak ikut sidik gambar.
import fs from 'node:fs'; import { tulisUtuh } from './_halaman.mjs';
export const jalurProduksi = (id, akar = 'episodes') => `${akar}/${id}/produksi.json`;
export function bacaProduksi(p) { if (!fs.existsSync(p)) return { kiriman: [], unggahan: [], izinTayang: null }; try { return { kiriman: [], unggahan: [], izinTayang: null, ...JSON.parse(fs.readFileSync(p, 'utf8')) }; } catch { throw new Error(`${p} rusak. Betulkan atau pindahkan dulu; isinya nomor run dan alamat unggahan, jangan ditimpa.`); } }
export const simpanProduksi = (p, o) => tulisUtuh(p, JSON.stringify(o, null, 1) + '\n');
// "origin/gaya/style-04" -> "gaya/style-04". Tanpa ini GitHub merender cabang bawaan, bukan cabang yang sedang dikerjakan.
export const cabangHulu = (s) => { const t = String(s ?? '').trim(), i = t.indexOf('/'); return i > 0 && !/\s/.test(t) ? t.slice(i + 1) : null; };
const sama = (a, b) => ['commit', 'shot', 'mutu'].every((k) => (a[k] ?? '') === (b[k] ?? ''));
// Dicatat SEBELUM dikirim. Sesi yang terputus di antara keduanya terlihat sebagai "belum pasti", bukan dikirim lagi diam-diam.
export function kirimSekali(p, isi, { kirim, cariRun, ulang = false, jam = () => new Date().toISOString() }) {
  const P = bacaProduksi(p), lama = P.kiriman.findLast((k) => sama(k, isi) && k.status !== 'batal'); if (lama && !ulang) throw new Error(`Isi yang sama sudah ${lama.status === 'dikirim' ? 'dikirim' : 'dicoba dikirim, hasilnya belum pasti'} pada ${lama.jam}${lama.runId ? ` (run ${lama.runId})` : ''}. ${lama.runId ? `Ambil hasilnya: --ambil ${lama.runId}.` : 'Periksa dulu: gh run list --workflow render.yml.'} Memang mau mengirim lagi: --kirim-ulang 1.`);
  const k = { jam: jam(), ...isi, status: 'memulai', runId: null }; P.kiriman.push(k); simpanProduksi(p, P);
  try { kirim(); } catch (e) { k.status = 'batal'; k.sebab = String(e.message).slice(0, 200); simpanProduksi(p, P); throw e; } k.status = 'dikirim'; simpanProduksi(p, P);
  try { k.runId = cariRun(k) ?? null; } catch {} simpanProduksi(p, P); return k; }
export function catatUnggah(p, { layanan, alamat, sha256, jam = new Date().toISOString() }) { const P = bacaProduksi(p); if (!P.izinTayang) throw new Error('Pengguna belum mengizinkan penayangan. Catat izinnya dulu: --izin-tayang "kata-kata pengguna".'); const l = P.unggahan.find((u) => u.layanan === layanan && u.sha256 === sha256); if (l) throw new Error(`Berkas yang sama sudah diunggah ke ${layanan} pada ${l.jam}: ${l.alamat}`); P.unggahan.push({ layanan, alamat, sha256, jam }); simpanProduksi(p, P); }
