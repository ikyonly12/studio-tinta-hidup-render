// Pemindai NaN/Inf geometri + transform untuk gerbang pra-render (fail-closed).
// Geometri statis dipindai sekali; geometri dinamis dipindai ulang tiap versi
// atributnya berubah (needsUpdate menaikkan version), jadi Tabung/jemuran yang
// berubah tiap frame tetap tertangkap tanpa memindai set statis 100k+ vertex
// di setiap frame. Transform (position/quaternion/scale) dicek tiap panggilan.
// Panggil sekali per frame dengan Map yang sama selama satu shot:
//   const sudah = new Map(); ... const hasil = pindaiNaN(scene, sudah);
export function pindaiNaN(scene, sudah = new Map()) {
  const masalah = [];
  let mesh = 0, geometriDipindai = 0, nilaiDipindai = 0;
  scene.traverse((o) => {
    const nama = o.name || o.type || '?';
    for (const [kind, v, kunci] of [['position', o.position, ['x', 'y', 'z']], ['scale', o.scale, ['x', 'y', 'z']], ['quaternion', o.quaternion, ['x', 'y', 'z', 'w']]]) {
      if (v && !kunci.every((k) => Number.isFinite(v[k])))
        masalah.push({ nama, attr: kind, jumlah: kunci.filter((k) => !Number.isFinite(v[k])).length, pertama: -1 });
    }
    if (!(o.isMesh || o.isLine || o.isPoints) || !o.geometry) return;
    mesh++;
    const g = o.geometry, attrs = Object.entries(g.attributes || {});
    const tanda = attrs.map(([, a]) => a.version ?? 0).join(',');
    if (sudah.get(g.uuid) === tanda) return;
    sudah.set(g.uuid, tanda);
    geometriDipindai++;
    for (const [an, attr] of attrs) {
      const arr = attr.array;
      if (!arr || typeof arr.length !== 'number') continue;
      nilaiDipindai += arr.length;
      let jumlah = 0, pertama = -1;
      for (let i = 0; i < arr.length; i++) if (!Number.isFinite(arr[i])) { jumlah++; if (pertama < 0) pertama = i; }
      if (jumlah) masalah.push({ nama, attr: an, jumlah, pertama, total: arr.length });
    }
    if (g.index?.array) {
      const arr = g.index.array;
      let jumlah = 0;
      for (let i = 0; i < arr.length; i++) if (!Number.isFinite(arr[i])) jumlah++;
      if (jumlah) masalah.push({ nama, attr: 'index', jumlah, pertama: -1, total: arr.length });
    }
  });
  return { masalah, mesh, geometriDipindai, nilaiDipindai };
}
