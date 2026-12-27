// Rentang eksplisit [start,end) pipeline shard efisien: batas dari plan, shot lain tidak dirender,
// parameter segmen identik antar shard supaya concat -c copy sah. Diukur di Node tanpa menggambar.
import test from 'node:test'; import assert from 'node:assert/strict';
import { rentangEksplisit, kerjaEpisode, batas, argumenSegmen } from '../../engine/render/bagi.js';

test('rentang sah diteruskan apa adanya, termasuk menyentuh ujung total', () => {
  assert.deepEqual(rentangEksplisit(0, 1811, 1811), [0, 1811]);
  assert.deepEqual(rentangEksplisit(45, 91, 1811), [45, 91]);
  assert.deepEqual(rentangEksplisit(1810, 1811, 1811), [1810, 1811]);
});

test('rentang tidak sah ditolak sebelum Chrome dibuka', () => {
  for (const [s, e, t] of [[-1, 10, 100], [10, 10, 100], [11, 10, 100], [0, 101, 100], [0.5, 10, 100], [0, NaN, 100], [undefined, 10, 100], [0, 10, 0]])
    assert.throws(() => rentangEksplisit(s, e, t), /tidak sah/, `[${s},${e}) total ${t}`);
});

const T = { fps: 24, size: [720, 1280], totalFrames: 180, shots: [
  { id: 's010', scene: 'a', varian: 'pagi', samples: 12, in: 0, out: 72 },
  { id: 's020', scene: 'b', varian: 'malam', samples: 20, in: 72, out: 120, frameLokal: 12 },
  { id: 's030', scene: 'c', varian: 'pagi', samples: 8, in: 120, out: 180 },
] };

test('rentang memotong shot di tengah: hanya shot tumpang tindih yang jadi kerja', () => {
  const [a, b] = rentangEksplisit(60, 132, T.totalFrames), K = kerjaEpisode(T, a, b);
  assert.deepEqual(K.map((k) => [k.scene, k.dari, k.sampai, k.keluar]),
    [['a', 60, 72, 0], ['b', 0, 48, 72], ['c', 0, 12, 120]]);
  assert.equal(K.reduce((s, k) => s + k.sampai - k.dari, 0), b - a); // tepat 72 frame, tidak lebih
  // frame global hasil = f lokal + keluar, berurutan tanpa celah/tumpang
  const global = K.flatMap((k) => Array.from({ length: k.sampai - k.dari }, (_, j) => k.dari + j + k.keluar));
  assert.deepEqual(global, Array.from({ length: b - a }, (_, j) => a + j));
});

test('rentang di dalam satu shot tidak menyentuh shot lain sama sekali', () => {
  const K = kerjaEpisode(T, ...rentangEksplisit(80, 100, T.totalFrames));
  assert.equal(K.length, 1); assert.equal(K[0].scene, 'b');
  assert.deepEqual([K[0].dari, K[0].sampai, K[0].keluar], [8, 28, 72]);
  assert.equal(K[0].props.geser, 12); // waktu adegan shot dipertahankan, gambar sama seperti render utuh
});

test('40 rentang plan berurutan menutup total tepat sekali', () => {
  const total = 1811, batasPlan = Array.from({ length: 41 }, (_, i) => Math.floor((i * total) / 40));
  let tutup = 0;
  for (let i = 0; i < 40; i++) { const [a, b] = rentangEksplisit(batasPlan[i], batasPlan[i + 1], total); assert.equal(a, tutup); tutup = b; }
  assert.equal(tutup, total);
});

test('jalur shard lama tidak berubah (regresi batas i/n)', () => {
  assert.equal(batas(0, 40, 1811), 0); assert.equal(batas(40, 40, 1811), 1811);
  assert.equal(batas(1, 4, 90), 22); assert.equal(batas(2, 4, 90), 45);
});

test('parameter segmen identik antar shard kecuali start/frames/out', () => {
  const s0 = argumenSegmen({ crf: 12, start: 0, frames: 46, dir: 'frames', out: 'seg-000.mp4' });
  const s1 = argumenSegmen({ crf: 12, start: 46, frames: 45, dir: 'frames', out: 'seg-001.mp4' });
  const kunci = (a) => a.filter((x, j) => !['-start_number', '-frames:v'].includes(a[j - 1]) && j !== a.length - 1);
  assert.deepEqual(kunci(s0), kunci(s1));
  for (const wajib of ['libx264', 'medium', 'yuv420p', 'scenecut=0', '24000', 'bt709']) assert.ok(s0.includes(wajib), wajib);
  assert.equal(s0[s0.indexOf('-bf') + 1], '0'); assert.equal(s0[s0.indexOf('-crf') + 1], '12');
  assert.throws(() => argumenSegmen({ crf: 99, start: 0, frames: 1, dir: 'f', out: 'o.mp4' }), /crf/);
  assert.throws(() => argumenSegmen({ crf: 12, start: 0, frames: 0, dir: 'f', out: 'o.mp4' }), /tidak sah/);
});
