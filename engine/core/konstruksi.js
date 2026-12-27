// Benar sejak konstruksi: hubungan fisik ditulis, koordinat dihitung mesin.
//
// Prinsip (riset: your_files/benar-sejak-konstruksi.md): jangan tulis
// koordinat bebas untuk hal yang punya hubungan fisik. Modul ini murni
// matematika — tanpa THREE, tanpa render, deterministik — supaya bisa
// dipakai saat menulis adegan, di pra-cek (<1 dtk), dan dipindah ke gaya
// lain (Arsy/Paperworld) apa adanya.
//
// Lima lapis:
//  1. Kontrak kontak satu pemilik (pola `bawa` Arsy 1.3.0).
//  2. Zona larangan prop + kapsul tokoh + sapuan jalur.
//  3. Kaki terkunci di pijakan permukaan terdaftar + rencana langkah.
//  4. Kamera dipilih dari kandidat yang lolos uji visibilitas/garis.
//  5. Batas laju gerak sendi/akar (lompat pose mustahil tanpa tanda).
//
// Semua fungsi melempar Error berbahasa Indonesia dengan saran perbaikan
// angka, atau mengembalikan temuan terstruktur { jenis, teks, ... }.
// Tidak ada state global; registri dibuat per adegan oleh pemanggil.

const r2 = (x) => +x.toFixed(2);
const cm = (x) => `${Math.round(Math.abs(x) * 100)} cm`;
const jarak3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const wajibTitik = (p, apa) => {
  if (!Array.isArray(p) || p.length !== 3 || p.some((x) => !Number.isFinite(x)))
    throw new Error(`${apa}: perlu titik [x, y, z] angka`);
  return p;
};

// ---------------------------------------------------------------------------
// 1. Kontrak kontak: satu titik pegang bernama, satu pemilik pada satu waktu.
// ---------------------------------------------------------------------------

// Uji jangkauan saat menulis: bahu ke titik pegang harus <= panjang lengan
// dikurangi margin. Mengembalikan saran geser tokoh (vektor xz) bila gagal.
export function cekJangkauan({ bahu, titik, panjangLengan, margin = 0.05, nama = 'tangan' }) {
  wajibTitik(bahu, 'cekJangkauan bahu'); wajibTitik(titik, 'cekJangkauan titik');
  if (!(panjangLengan > 0)) throw new Error('cekJangkauan: panjangLengan harus > 0');
  if (!(margin >= 0 && margin < panjangLengan)) throw new Error(`cekJangkauan: margin ${margin} tidak sah (0 <= margin < panjangLengan)`);
  const d = jarak3(bahu, titik), batas = panjangLengan - margin;
  if (d <= batas + 1e-9) return { ok: true, jarak: r2(d), sisa: r2(Math.max(0, batas - d)) };
  const dy = titik[1] - bahu[1], dx = titik[0] - bahu[0], dz = titik[2] - bahu[2];
  const dxz = Math.hypot(dx, dz);
  if (Math.abs(dy) >= batas)
    return { ok: false, jarak: r2(d), kurang: r2(d - batas), geser: [0, 0, 0],
      teks: `${nama} tidak akan sampai dengan geser mendatar: beda tinggi ${cm(dy)} sudah melebihi jangkauan aman ${cm(batas)}. Naikkan pijakan tokoh, turunkan bendanya, atau pilih titik pegang lain.` };
  // Jarak xz yang diizinkan sesudah beda tinggi diperhitungkan.
  const xzBoleh = Math.sqrt(batas * batas - dy * dy);
  const perlu = dxz - xzBoleh, l = dxz || 1;
  const ceil2 = (x) => Math.ceil(x * 100) / 100;
  const geser = [ceil2((dx / l) * perlu) * Math.sign(dx || 1), 0, ceil2((dz / l) * perlu) * Math.sign(dz || 1)]
    .map((v) => (Object.is(v, -0) ? 0 : v));
  return { ok: false, jarak: r2(d), kurang: r2(d - batas), geser,
    teks: `${nama} kurang ${cm(d - batas)} dari titik pegang (jarak ${cm(d)}, jangkauan aman ${cm(batas)}). Geser tokoh kira-kira [${geser[0]}, ${geser[2]}] m (x, z), atau pindahkan bendanya ke arah sebaliknya.` };
}

// Benda berkontrak: titik pegang bernama didefinisikan sekali (offset dari
// pusat benda, sumbu dunia saat benda tegak). Pemilik tunggal: ambil()
// menolak bila benda sedang dimiliki tokoh lain; serah() memindahkan
// kepemilikan di satu titik bersama sehingga tidak ada lompatan posisi.
export function buatKontak({ benda, titikPegang = {}, posisi = [0, 0, 0] }) {
  if (!benda) throw new Error('buatKontak: "benda" wajib');
  wajibTitik(posisi, `kontak ${benda} posisi`);
  const pegangan = Object.fromEntries(Object.entries(titikPegang).map(([k, v]) => [k, [...v]]));
  for (const [nama, off] of Object.entries(pegangan)) wajibTitik(off, `kontak ${benda} titikPegang.${nama}`);
  let pemilik = null, pegang = null, pos = [...posisi];
  const titikDunia = (nama) => { const o = pegangan[nama];
    if (!o) throw new Error(`kontak ${benda}: titik pegang "${nama}" tidak terdaftar. Yang ada: ${Object.keys(pegangan).join(', ') || '(tidak ada)'}`);
    return [pos[0] + o[0], pos[1] + o[1], pos[2] + o[2]]; };
  return {
    benda,
    get pemilik() { return pemilik; },
    get posisi() { return [...pos]; },
    titikDunia,
    // Ambil benda: wajib lolos uji jangkauan dari bahu pemilik baru.
    ambil({ oleh, pegangan: nama = 'gagang', bahu, panjangLengan, margin }) {
      if (pemilik && pemilik !== oleh)
        throw new Error(`kontak ${benda}: sedang dimiliki ${pemilik}; ${oleh} tidak bisa mengambil sebelum diserahkan (satu pemilik). Pakai serah() di titik bersama.`);
      const titik = titikDunia(nama);
      if (!bahu || !(panjangLengan > 0))
        throw new Error(`kontak ${benda}: ambil() wajib menyertakan bahu dan panjangLengan ${oleh} supaya uji jangkauan tidak bisa dilewati`);
      const c = cekJangkauan({ bahu, titik, panjangLengan, margin, nama: `tangan ${oleh}` });
      if (!c.ok) throw new Error(`kontak ${benda}: ${c.teks}`);
      pemilik = oleh; pegang = nama;
      return { pemilik, titik };
    },
    // Selama dibawa, posisi benda DIHITUNG dari posisi tangan pemilik:
    // titik pegang menempel persis di tangan, jadi tangan tidak pernah
    // melayang/menembus benda yang dibawanya.
    ikutiTangan(tangan) {
      if (!pemilik) throw new Error(`kontak ${benda}: ikutiTangan tanpa pemilik; ambil() dulu`);
      wajibTitik(tangan, `kontak ${benda} tangan`);
      const o = pegangan[pegang];
      pos = [tangan[0] - o[0], tangan[1] - o[1], tangan[2] - o[2]];
      return [...pos];
    },
    // Serah terima di titik bersama: tangan penerima harus sudah di titik
    // pegang yang sama (dalam toleransi), kepemilikan berpindah, posisi
    // benda tidak berubah sama sekali pada detik serah.
    serah({ ke, tanganPenerima, pegangan: nama, toleransi = 0.03 }) {
      if (!pemilik) throw new Error(`kontak ${benda}: serah() tanpa pemilik`);
      const titik = titikDunia(nama ?? pegang);
      if (!tanganPenerima)
        throw new Error(`kontak ${benda}: serah() wajib menyertakan tanganPenerima ${ke} supaya cek anti-lompat tidak bisa dilewati`);
      wajibTitik(tanganPenerima, `kontak ${benda} tanganPenerima`);
      const d = jarak3(tanganPenerima, titik);
      if (d > toleransi)
        throw new Error(`kontak ${benda}: tangan ${ke} masih ${cm(d)} dari titik bersama saat serah (toleransi ${cm(toleransi)}); benda akan meloncat. Dekatkan tangan penerima ke titik pegang dulu.`);
      const dari = pemilik; pemilik = ke; pegang = nama ?? pegang;
      return { dari, ke, titik, posisi: [...pos] };
    },
    lepas({ di, oleh } = {}) {
      if (!pemilik) throw new Error(`kontak ${benda}: lepas() tanpa pemilik; benda bebas tidak bisa dipindahkan lewat lepas (anti-teleport)`);
      if (oleh && oleh !== pemilik) throw new Error(`kontak ${benda}: hanya pemilik ${pemilik} yang bisa melepas, bukan ${oleh}`);
      if (di) { wajibTitik(di, `kontak ${benda} lepas.di`); pos = [...di]; }
      const dari = pemilik; pemilik = null; pegang = null;
      return { dari, posisi: [...pos] };
    },
  };
}

// ---------------------------------------------------------------------------
// 2. Zona larangan: volume prop + margin, kapsul tokoh, sapuan jalur.
// ---------------------------------------------------------------------------

export const buatZona = (nama, min, max, margin = 0.04) => {
  wajibTitik(min, `zona ${nama} min`); wajibTitik(max, `zona ${nama} max`);
  if (!(margin >= 0)) throw new Error(`zona ${nama}: margin ${margin} tidak sah (wajib >= 0)`);
  for (let i = 0; i < 3; i++) if (min[i] > max[i]) throw new Error(`zona ${nama}: min[${i}]=${min[i]} > max[${i}]=${max[i]}`);
  return { nama, margin,
    min: min.map((v) => v - margin), max: max.map((v) => v + margin),
    inti: { min: [...min], max: [...max] } };
};
export const zonaDariPusat = (nama, pusat, ukuran, margin = 0.04) => {
  wajibTitik(pusat, `zona ${nama} pusat`); wajibTitik(ukuran, `zona ${nama} ukuran`);
  return buatZona(nama, pusat.map((v, i) => v - ukuran[i] / 2), pusat.map((v, i) => v + ukuran[i] / 2), margin);
};

// Celah bertanda kapsul tegak (xz + rentang y) terhadap zona.
// Positif = bebas, negatif = kedalaman masuk zona (termasuk margin).
export function celahKapsulZona([x, z], jari, [y0, y1], zona) {
  if (!(jari > 0)) throw new Error('celahKapsulZona: jari wajib > 0');
  if (y1 <= zona.min[1] || y0 >= zona.max[1]) return null;
  // Kapsul lingkaran: jarak titik ke kotak xz dikurangi jari.
  const cx = Math.max(zona.min[0], Math.min(x, zona.max[0]));
  const cz = Math.max(zona.min[2], Math.min(z, zona.max[2]));
  const luar = Math.hypot(x - cx, z - cz);
  if (luar > 0) return luar - jari;
  // Pusat di dalam kotak: penetrasi = jarak ke tepi terdekat + jari.
  const tepi = Math.min(x - zona.min[0], zona.max[0] - x, z - zona.min[2], zona.max[2] - z);
  return -(tepi + jari);
}

// Vektor dorong keluar terkecil (xz) supaya kapsul bebas dari zona.
export function dorongKeluar([x, z], jari, zona) {
  const pilihan = [
    [zona.min[0] - jari - x, 0], [zona.max[0] + jari - x, 0],
    [0, zona.min[2] - jari - z], [0, zona.max[2] + jari - z],
  ];
  const ceilJauh = (v) => (v === 0 ? 0 : Math.sign(v) * Math.ceil(Math.abs(v) * 100) / 100);
  return pilihan.sort((a, b) => Math.hypot(...a) - Math.hypot(...b))[0].map(ceilJauh);
}

// Sapuan jalur: kapsul tokoh disampel sepanjang poligaris jalur terhadap
// semua zona. kontak: nama zona yang memang disentuh terdaftar (memegang,
// menginjak, duduk) — zona itu dilewati untuk tokoh ini.
export function sapuanJalur({ tokoh = 'tokoh', jalur, jari = 0.17, tinggi = 1.75, y = 0, zona = [], kontak = [], sampel = 0.02 }) {
  if (!Array.isArray(jalur) || !jalur.length) throw new Error('sapuanJalur: jalur wajib [[x,z],...]');
  if (!(jari > 0) || !(tinggi > 0)) throw new Error('sapuanJalur: jari dan tinggi wajib > 0');
  for (const p of jalur) if (!Array.isArray(p) || p.length !== 2 || p.some((v) => !Number.isFinite(v)))
    throw new Error(`sapuanJalur: titik jalur ${JSON.stringify(p)} tidak sah, wajib [x, z] angka`);
  const titik = [];
  for (let i = 0; i < jalur.length; i++) {
    if (i === 0) { titik.push(jalur[0]); continue; }
    const [ax, az] = jalur[i - 1], [bx, bz] = jalur[i];
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / sampel));
    for (let k = 1; k <= n; k++) titik.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  const terburuk = new Map();
  for (const p of titik) zona.forEach((z, zi) => {
    if (kontak.includes(z.nama)) return;
    const celah = celahKapsulZona(p, jari, [y, y + tinggi], z);
    if (celah === null || celah >= -1e-9) return;
    const lama = terburuk.get(zi);
    if (!lama || celah < lama.celah) terburuk.set(zi, { celah, p });
  });
  return [...terburuk.entries()].map(([zi, { celah, p }]) => {
    const z = zona[zi], nama = z.nama, dorong = dorongKeluar(p, jari, z);
    return { jenis: 'konstruksi-zona', tokoh, objek: nama, celah: r2(celah), di: p.map(r2), dorong,
      teks: `jalur ${tokoh} masuk zona larangan ${nama} sedalam ${cm(celah)} di [${r2(p[0])}, ${r2(p[1])}] (termasuk margin ${cm(z.margin)}). Geser jalur kira-kira [${dorong[0]}, ${dorong[1]}] m, atau daftarkan kontak bila memang menyentuh.` };
  }).sort((a, b) => a.celah - b.celah);
}

// ---------------------------------------------------------------------------
// 3. Kaki: pijakan dari permukaan terdaftar, kaki terkunci, rencana langkah.
// ---------------------------------------------------------------------------

// Registri permukaan pijak per adegan. Tinggi kaki diambil dari permukaan
// tertinggi yang memuat titik xz itu; tanpa permukaan = lantai dasar.
export function buatPermukaan({ lantai = 0 } = {}) {
  const daftar = [];
  return {
    daftar(nama, min, max, tinggi) {
      wajibTitik(min, `permukaan ${nama} min`); wajibTitik(max, `permukaan ${nama} max`);
      if (!Number.isFinite(tinggi)) throw new Error(`permukaan ${nama}: tinggi wajib angka`);
      daftar.push({ nama, min, max, tinggi });
      return this;
    },
    tinggiDi(x, z) {
      // Permukaan terdaftar yang memuat titik menang atas lantai dasar
      // (termasuk cekungan di bawah lantai); di antara yang bertumpuk,
      // yang tertinggi menang.
      let hasil = null;
      for (const p of daftar)
        if (x >= p.min[0] && x <= p.max[0] && z >= p.min[2] && z <= p.max[2] && (!hasil || p.tinggi > hasil.tinggi))
          hasil = { nama: p.nama, tinggi: p.tinggi };
      return hasil ?? { nama: 'lantai', tinggi: lantai };
    },
    get jumlah() { return daftar.length; },
  };
}

// Rencana langkah dari A ke B: pijakan bergantian kiri/kanan, tiap kaki
// TERKUNCI di pijakannya sampai giliran melangkah — kaki meluncur mustahil
// secara konstruksi. y tiap pijakan dari permukaan terdaftar, jadi kaki
// terbenam/melayang hilang. Penulis menulis tujuan, mesin menaruh langkah.
export function rencanaLangkah({ dari, ke, permukaan, panjangLangkah = 0.55, lebar = 0.09, yaw }) {
  if (!(panjangLangkah > 0)) throw new Error(`rencanaLangkah: panjangLangkah ${panjangLangkah} tidak sah (wajib > 0)`);
  if (!(lebar >= 0)) throw new Error(`rencanaLangkah: lebar ${lebar} tidak sah (wajib >= 0)`);
  const [ax, az] = dari, [bx, bz] = ke;
  const D = Math.hypot(bx - ax, bz - az);
  const arah = yaw ?? (D > 1e-6 ? Math.atan2(bx - ax, bz - az) : 0);
  const ux = D > 1e-6 ? (bx - ax) / D : Math.sin(arah), uz = D > 1e-6 ? (bz - az) / D : Math.cos(arah);
  const px = uz, pz = -ux; // tegak lurus arah jalan
  const n = D <= 0.02 ? 0 : Math.max(1, Math.round(D / panjangLangkah));
  const pijakan = [];
  const taruh = (kaki, f, terangkat = false) => {
    const sisi = kaki === 'kiri' ? 1 : -1;
    const x = r2(ax + (bx - ax) * f + px * lebar * sisi);
    const z = r2(az + (bz - az) * f + pz * lebar * sisi);
    const s = permukaan ? permukaan.tinggiDi(x, z) : { nama: 'lantai', tinggi: 0 };
    return { kaki, x, y: s.tinggi, z, permukaan: s.nama, terkunci: true, ...(terangkat && { terangkat: true }) };
  };
  pijakan.push(taruh('kiri', 0), taruh('kanan', 0));
  for (let i = 1; i <= n; i++) pijakan.push(taruh(i % 2 ? 'kanan' : 'kiri', i / (n + 0.5), true));
  if (n > 0) pijakan.push(taruh(n % 2 ? 'kiri' : 'kanan', 1, true));
  return { jarak: r2(D), langkah: n, yaw: r2(arah), pijakan };
}

// Verifikasi urutan pijakan: kaki yang sama tidak boleh berpindah tanpa
// terangkat (seluncuran), dan y harus sama dengan permukaan di bawahnya.
export function cekPijakan(pijakan, permukaan, { toleransiY = 0.005 } = {}) {
  const temuan = [], terakhir = {}, jangkar = {};
  for (const p of pijakan) {
    if (permukaan) {
      const s = permukaan.tinggiDi(p.x, p.z);
      if (Math.abs(p.y - s.tinggi) > toleransiY)
        temuan.push({ jenis: 'konstruksi-pijakan', kaki: p.kaki,
          teks: `kaki ${p.kaki} di [${p.x}, ${p.z}] y=${p.y} tetapi permukaan ${s.nama} tingginya ${s.tinggi} (selisih ${cm(p.y - s.tinggi)}). Ambil y dari permukaan terdaftar, jangan tulis manual.` });
    }
    const q = terakhir[p.kaki];
    if (p.terangkat === true || !jangkar[p.kaki]) jangkar[p.kaki] = p;
    else if (Math.hypot(p.x - jangkar[p.kaki].x, p.z - jangkar[p.kaki].z) > 0.02)
      temuan.push({ jenis: 'konstruksi-kaki-meluncur', kaki: p.kaki,
        teks: `kaki ${p.kaki} berpindah ${cm(Math.hypot(p.x - jangkar[p.kaki].x, p.z - jangkar[p.kaki].z))} dari pijakan terkunci tanpa terangkat. Pakai rencanaLangkah atau tandai langkahnya.` });
    terakhir[p.kaki] = p;
  }
  return temuan;
}

// ---------------------------------------------------------------------------
// 4. Kamera dari kandidat: penulis menulis maksud, mesin memilih kamera.
// ---------------------------------------------------------------------------

const kurang = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const normal = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };

// Proyeksi titik dunia ke layar 0..1 (x kanan, y atas) untuk kamera
// pos/lihat/lensa vertikal derajat, bingkai potret 9:16.
export function proyeksi({ pos, lihat, lensa = 34 }, titik, aspek = 9 / 16) {
  wajibTitik(pos, 'proyeksi pos'); wajibTitik(lihat, 'proyeksi lihat'); wajibTitik(titik, 'proyeksi titik');
  if (!(lensa > 0 && lensa < 180)) throw new Error(`proyeksi: lensa ${lensa} tidak sah (0..180 derajat)`);
  if (!(aspek > 0)) throw new Error(`proyeksi: aspek ${aspek} tidak sah`);
  if (jarak3(pos, lihat) < 1e-9) throw new Error('proyeksi: pos dan lihat sama, arah pandang tidak terdefinisi');
  const maju = normal(kurang(lihat, pos));
  // Bidikan tegak lurus (atas/bawah): sumbu atas dunia sejajar arah pandang,
  // pakai -z dunia sebagai acuan supaya basis tidak runtuh.
  const acuan = Math.abs(maju[1]) > 0.99 ? [0, 0, -1] : [0, 1, 0];
  const kanan = normal(silang(maju, acuan));
  const atas = silang(kanan, maju);
  const d = kurang(titik, pos), z = dot(d, maju);
  if (z <= 0.01) return null; // di belakang kamera
  const tanV = Math.tan((lensa * Math.PI) / 360);
  return { x: 0.5 + dot(d, kanan) / (2 * z * tanV * aspek), y: 0.5 + dot(d, atas) / (2 * z * tanV), z: r2(z) };
}

// Sinar kamera->titik menembus kotak penghalang? (slab test AABB)
export function terhalangKotak(pos, titik, kotak) {
  wajibTitik(pos, 'terhalangKotak pos'); wajibTitik(titik, 'terhalangKotak titik');
  const d = kurang(titik, pos), panjang = Math.hypot(...d) || 1;
  // Jendela dalam meter, bukan fraksi: abaikan 5 cm di depan kamera dan
  // 1 cm tepat di sasaran; benda 2 cm di depan wajah tetap terdeteksi.
  let t0 = 0.05 / panjang, t1 = 1 - 0.01 / panjang;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) { if (pos[i] < kotak.min[i] || pos[i] > kotak.max[i]) return false; continue; }
    let a = (kotak.min[i] - pos[i]) / d[i], b = (kotak.max[i] - pos[i]) / d[i];
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    if (t0 > t1) return false;
  }
  return true;
}

// Bangkitkan kandidat di sisi garis aksi yang benar, nilai tiap kandidat:
// semua wajah + benda bukti di dalam bingkai dengan margin tepi, tidak
// terhalang penghalang, ukuran bidikan sesuai maksud. Kembalikan terurut.
export function kandidatKamera({
  wajah = [], bendaBukti = null, ukuran = 'sedang', // dekat|sedang|luas
  garis = null, // { a:[x,z], b:[x,z], sisi: 1|-1 } sisi yang benar
  penghalang = [], lensa = 34, marginTepi = 0.12,
}) {
  const sasaran = [...wajah, ...(bendaBukti ? [bendaBukti] : [])];
  if (!sasaran.length) throw new Error('kandidatKamera: perlu wajah dan/atau bendaBukti');
  sasaran.forEach((p, i) => wajibTitik(p, `kandidatKamera sasaran ${i + 1}`));
  if (!(lensa > 0 && lensa < 180)) throw new Error(`kandidatKamera: lensa ${lensa} tidak sah`);
  if (!(marginTepi >= 0 && marginTepi < 0.5)) throw new Error(`kandidatKamera: marginTepi ${marginTepi} tidak sah`);
  if (garis) {
    if (!Array.isArray(garis.a) || !Array.isArray(garis.b) || garis.a.some((v) => !Number.isFinite(v)) || garis.b.some((v) => !Number.isFinite(v)))
      throw new Error('kandidatKamera: garis.a dan garis.b wajib [x, z] angka');
    if (Math.hypot(garis.b[0] - garis.a[0], garis.b[1] - garis.a[1]) < 1e-6)
      throw new Error('kandidatKamera: garis aksi degenerat (a == b), sisi tidak terdefinisi');
    if (garis.sisi !== 1 && garis.sisi !== -1)
      throw new Error(`kandidatKamera: garis.sisi ${garis.sisi} tidak sah (wajib 1 atau -1)`);
  }
  const pusat = sasaran.reduce((a, p) => [a[0] + p[0] / sasaran.length, a[1] + p[1] / sasaran.length, a[2] + p[2] / sasaran.length], [0, 0, 0]);
  const jarakDasar = { dekat: 1.6, sedang: 2.8, luas: 4.6 }[ukuran];
  if (!jarakDasar) throw new Error(`kandidatKamera: ukuran "${ukuran}" tidak dikenal (dekat|sedang|luas)`);
  const sisiGaris = (p) => garis ? Math.sign((garis.b[0] - garis.a[0]) * (p[1] - garis.a[1]) - (garis.b[1] - garis.a[1]) * (p[0] - garis.a[0])) : 0;
  const hasil = [];
  for (const sudut of [0, 25, -25, 50, -50, 80, -80, 120, -120, 160, -160, 180])
    for (const skalaJarak of [0.85, 1.15])
      for (const naik of [0.05, 0.35]) {
        const rad = (sudut * Math.PI) / 180, d = jarakDasar * skalaJarak;
        const pos = [pusat[0] + Math.sin(rad) * d, pusat[1] + naik, pusat[2] + Math.cos(rad) * d];
        if (garis && sisiGaris([pos[0], pos[2]]) !== garis.sisi) continue;
        const kam = { pos: pos.map(r2), lihat: pusat.map(r2), lensa };
        let skor = 100; const alasan = [], proyeksiWajah = [];
        for (const [i, p] of sasaran.entries()) {
          const nama = i < wajah.length ? `wajah ${i + 1}` : 'benda bukti';
          const pr = proyeksi(kam, p);
          if (!pr) { skor -= 60; alasan.push(`${nama} di belakang kamera`); continue; }
          if (i < wajah.length) proyeksiWajah.push(pr);
          const tepi = Math.min(pr.x, 1 - pr.x, pr.y, 1 - pr.y);
          if (tepi < 0) { skor -= 60; alasan.push(`${nama} di luar bingkai`); }
          else if (tepi < marginTepi) { skor -= 25; alasan.push(`${nama} mepet tepi (${r2(tepi)})`); }
          else skor -= Math.abs(pr.x - 0.5) * 10;
          for (const k of penghalang) if (terhalangKotak(pos, p, k)) { skor -= 50; alasan.push(`${nama} terhalang ${k.nama}`); break; }
        }
        // Wajah bertumpuk segaris pandang bukan bidikan bagus: penalti
        // pemisahan layar antar wajah di bawah 0,25 lebar bingkai.
        for (let i = 0; i < proyeksiWajah.length; i++) for (let j = i + 1; j < proyeksiWajah.length; j++) {
          const pisah = Math.hypot(proyeksiWajah[i].x - proyeksiWajah[j].x, proyeksiWajah[i].y - proyeksiWajah[j].y);
          if (pisah < 0.25) { skor -= (0.25 - pisah) * 160; alasan.push(`wajah ${i + 1} dan ${j + 1} bertumpuk di layar (pisah ${r2(pisah)})`); }
        }
        hasil.push({ ...kam, sudut, skor: r2(skor), layak: alasan.length === 0, alasan });
      }
  if (!hasil.length)
    throw new Error('kandidatKamera: tidak ada kandidat di sisi garis yang diminta; periksa garis aksi dan posisi sasaran');
  return hasil.sort((a, b) => b.skor - a.skor);
}

// ---------------------------------------------------------------------------
// 5. Batas laju gerak: pose tidak bisa melompat tanpa tanda pukulan/lemparan.
// ---------------------------------------------------------------------------

export const LAJU_BAKU = {
  akar: 2.8,        // m/dtk perpindahan badan (lari)
  tangan: 3.5,      // m/dtk tangan biasa; pukulan/lemparan ditandai kecuali
  pinggul: 1.2,     // m/dtk turun/naik pinggul
  putar: 1.9,       // rad/dtk (~110 derajat/dtk)
};

// Periksa deret kunci { t, pos:[x,y,z] } atau { t, nilai } terhadap batas.
// kecuali: daftar [t0, t1] jendela pukulan/lemparan yang ditandai penulis.
// sudut: true bila nilai adalah sudut radian ternormalisasi [-pi, pi]
// (selisih diambil jalan terpendek, bukan lompatan wrap).
const jarakKunci = (a, b, sudut) => {
  if (a.pos && b.pos) return jarak3(a.pos, b.pos);
  if (Number.isFinite(a.nilai) && Number.isFinite(b.nilai)) {
    let d = Math.abs(b.nilai - a.nilai);
    if (sudut) d = Math.min(d, Math.abs(2 * Math.PI - d));
    return d;
  }
  throw new Error('deret kunci: tiap kunci wajib { t, pos:[x,y,z] } atau { t, nilai } angka, tidak dicampur');
};
const ceil2 = (x) => Math.ceil(x * 100) / 100; // saran/waktu tidak boleh membulat ke bawah
export function cekLaju(deret, { maks, kecuali = [], nama = 'gerak', sudut = false } = {}) {
  if (!(maks > 0)) throw new Error('cekLaju: maks wajib > 0');
  const temuan = [];
  for (let i = 1; i < deret.length; i++) {
    const a = deret[i - 1], b = deret[i], dt = b.t - a.t;
    if (!(dt > 0)) { temuan.push({ jenis: 'konstruksi-laju', teks: `${nama}: waktu kunci ke-${i + 1} tidak menaik` }); continue; }
    const d = jarakKunci(a, b, sudut);
    const laju = d / dt;
    if (laju <= maks) continue;
    if (kecuali.some(([t0, t1]) => a.t >= t0 && b.t <= t1)) continue;
    temuan.push({ jenis: 'konstruksi-laju', di: r2(b.t), laju: r2(laju), maks,
      teks: `${nama} bergerak ${r2(laju)}/dtk di ${r2(b.t)} dtk (batas ${maks}); pose diganti tanpa gerak perantara. Beri waktu paling sedikit ${ceil2(d / maks)} dtk, atau tandai jendela pukulan/lemparan.` });
  }
  return temuan;
}

// Perbaiki deret kunci dengan meregangkan waktu ruas yang melanggar batas
// (bentuk gerak sama, hanya lebih lama) — hasil dijamin lolos cekLaju
// dengan kecuali yang sama (jendela kecuali ikut bergeser bersama ruasnya).
export function batasiLaju(deret, { maks, kecuali = [], sudut = false } = {}) {
  if (!(maks > 0)) throw new Error('batasiLaju: maks wajib > 0');
  const o = deret.map((k) => ({ ...k }));
  const jendela = kecuali.map(([t0, t1]) => [t0, t1]);
  for (let i = 1; i < o.length; i++) {
    const a = o[i - 1], b = o[i];
    const d = jarakKunci(a, b, sudut);
    const perlu = Math.max(d / maks, 0.01), ada = b.t - a.t;
    const dikecualikan = jendela.some(([t0, t1]) => a.t >= t0 && b.t <= t1);
    if (!dikecualikan && ada < perlu) {
      const geser = +(ceil2(a.t + perlu) - b.t).toFixed(4);
      for (let j = i; j < o.length; j++) o[j].t = +(o[j].t + geser).toFixed(4);
      for (const w of jendela) if (w[0] >= a.t) { w[0] = +(w[0] + geser).toFixed(4); w[1] = +(w[1] + geser).toFixed(4); }
    }
  }
  return o;
}
