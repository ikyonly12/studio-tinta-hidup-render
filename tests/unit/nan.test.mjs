import test from 'node:test'; import assert from 'node:assert/strict';
import { pindaiNaN } from '../../tools/_nan.mjs';
import { Rakit } from '../../engine/core/bentuk.js';
import * as THREE from 'three';

// Regresi NaN jalan-pulang-e1 (2026-12-30): kabel() menerima V() padahal API-nya
// array [x,y,z]; 816 vertex set "kota" jadi NaN dan lolos sampai render shard.
const adeganPalsu = (objek) => ({ traverse: (f) => objek.forEach(f) });
const meshPalsu = (nama, attrs, extra = {}) => ({
  name: nama, type: 'Mesh', isMesh: true,
  position: { x: 0, y: 0, z: 0 }, scale: { x: 1, y: 1, z: 1 }, quaternion: { x: 0, y: 0, z: 0, w: 1 },
  geometry: { uuid: nama + '-uuid', attributes: Object.fromEntries(Object.entries(attrs).map(([k, a]) => [k, { array: new Float32Array(a), version: 0 }])), index: null },
  ...extra,
});

test('pindaiNaN menangkap NaN atribut dan transform, bersih bila finite', () => {
  const bersih = meshPalsu('kota', { position: [0, 0, 0, 1, 2, 3], normal: [0, 1, 0, 0, 1, 0] });
  assert.deepEqual(pindaiNaN(adeganPalsu([bersih])).masalah, []);
  const kotor = meshPalsu('kota', { position: [0, NaN, 0, Infinity, 2, 3], halus: [NaN, NaN, NaN, 0, 1, 0] });
  const hasil = pindaiNaN(adeganPalsu([kotor]));
  assert.deepEqual(hasil.masalah.map((m) => [m.nama, m.attr, m.jumlah]), [['kota', 'position', 2], ['kota', 'halus', 3]]);
  const miring = meshPalsu('arsy', { position: [0, 0, 0] }, { position: { x: NaN, y: 0, z: 0 } });
  assert.deepEqual(pindaiNaN(adeganPalsu([miring])).masalah.map((m) => m.attr), ['position']);
});

test('pindaiNaN: geometri statis sekali, dinamis dipindai ulang saat versi naik', () => {
  const m = meshPalsu('jemuran', { position: [0, 0, 0] });
  const sudah = new Map();
  assert.equal(pindaiNaN(adeganPalsu([m]), sudah).geometriDipindai, 1);
  assert.equal(pindaiNaN(adeganPalsu([m]), sudah).geometriDipindai, 0);
  m.geometry.attributes.position.array[0] = NaN;
  m.geometry.attributes.position.version++;
  const hasil = pindaiNaN(adeganPalsu([m]), sudah);
  assert.equal(hasil.geometriDipindai, 1);
  assert.equal(hasil.masalah.length, 1);
});

test('Rakit.tambah menolak geometri/transform NaN di sumber (fail-closed)', () => {
  const g = new THREE.BoxGeometry(1, 1, 1);
  g.attributes.position.setX(0, NaN);
  assert.throws(() => new Rakit().tambah(g, '#ffffff'), /NaN/);
  assert.throws(() => new Rakit().tambah(new THREE.BoxGeometry(1, 1, 1), '#ffffff', { p: [NaN, 0, 0] }), /NaN/);
  assert.doesNotThrow(() => new Rakit().tambah(new THREE.BoxGeometry(1, 1, 1), '#ffffff', { p: [1, 2, 3] }).jadi());
});
