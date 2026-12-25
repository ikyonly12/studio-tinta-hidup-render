// Baca kepala WAV saja: jumlah sampel per kanal, laju, kanal.
import fs from 'node:fs';
export function infoWav(p) {
  const fd = fs.openSync(p, 'r'), b = Buffer.alloc(65536), n = fs.readSync(fd, b, 0, 65536, 0), ukuran = fs.fstatSync(fd).size; fs.closeSync(fd);
  if (n < 44 || b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WAVE') throw new Error(`${p}: bukan WAV RIFF`);
  let o = 12, f = null; while (o + 8 <= n) { const id = b.toString('latin1', o, o + 4), sz = b.readUInt32LE(o + 4); if (id === 'fmt ') f = { kanal: b.readUInt16LE(o + 10), laju: b.readUInt32LE(o + 12), blok: b.readUInt16LE(o + 20) }; if (id === 'data') { if (!f) throw new Error(`${p}: data mendahului fmt`); return { ...f, sampel: Math.floor(Math.min(sz, ukuran - o - 8) / f.blok) }; } o += 8 + sz + (sz & 1); }
  throw new Error(`${p}: potongan data tidak ditemukan`);
}
