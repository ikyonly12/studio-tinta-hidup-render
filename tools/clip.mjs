// Render rentang frame ke PNG. Penggabungan ke MP4 dilakukan tools/gabung.mjs, supaya shard bisa berjalan terpisah.
// node tools/clip.mjs --bundle cache/bundle-xxx --v malam --s 20 --total 90 --shard 0/40 --out out/frames
// --adegan <id> : folder lain di scenes/. --timeline episodes/x/timeline.json : seluruh episode; varian, sampel, dan ukuran diambil dari timeline. --shot s030,s060 : hanya shot itu. --mutu draf|benchmark|final.
// --start S --end E : rentang eksplisit [S,E) dari plan shard (pipeline efisien); menggantikan --shard, tidak boleh digabung dengannya.
// --segmen out.mp4 [--crf 12] [--hapus-png 1] : sesudah render, encode rentang itu jadi satu segmen parameter terkunci (argumenSegmen) untuk concat -c copy; PNG hanya hidup di shard ini.
import { renderFrames, openBrowser, selectComposition } from '@remotion/renderer'; import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { opsi } from './_chrome.mjs'; import { batas, bobotEpisode, kerjaEpisode, saring, daftarShot, mutu, rentangEksplisit, argumenSegmen } from '../engine/render/bagi.js';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const serveUrl = path.resolve(arg('bundle')), T = arg('timeline') ? mutu(saring(JSON.parse(fs.readFileSync(arg('timeline'), 'utf8')), daftarShot(arg('shot', ''))), arg('mutu')) : null, total = T ? T.totalFrames : +arg('total', '90'), [i, n] = arg('shard', '0/1').split('/').map(Number), out = arg('out', 'out/frames'), o = opsi(arg('gl')), scene = arg('adegan', 'uji-mesin'), bobot = T && bobotEpisode(T);
const eksplisit = arg('start') !== undefined || arg('end') !== undefined;
if (eksplisit && arg('shard') !== undefined) throw new Error('--start/--end dan --shard tidak boleh digabung; pilih satu sumber batas rentang');
const [a, b] = eksplisit ? rentangEksplisit(+arg('start'), +arg('end'), total) : [batas(i, n, total, bobot), batas(i + 1, n, total, bobot)];
fs.mkdirSync(out, { recursive: true }); console.log(eksplisit ? `rentang [${a},${b}): ${b - a} frame` : `shard ${i}/${n}: frame ${a}..${b - 1}`);
const kerja = T ? kerjaEpisode(T, a, b) : b > a ? [{ scene, dari: a, sampai: b, keluar: 0, props: { scene, variant: arg('v', 'malam'), samples: +arg('s', '20'), total: Math.max(180, total) } }] : [];
if (kerja.length) { const browser = await openBrowser('chrome', o), t0 = Date.now(); let galat = 0, jadi = 0;
  try { for (const K of kerja) { const composition = await selectComposition({ serveUrl, id: K.scene, inputProps: K.props, puppeteerInstance: browser, ...o });
    // Satu halaman untuk semua frame: adegan dan shader dibangun sekali per potongan, bukan sekali per frame. render(t) tidak menyimpan state, jadi gambarnya sama.
    await renderFrames({ composition, serveUrl, inputProps: K.props, frameRange: [K.dari, K.sampai - 1], concurrency: 1, imageFormat: 'png', outputDir: null, muted: true, puppeteerInstance: browser, onStart: () => {}, onFrameUpdate: () => {},
      onFrameBuffer: (buf, f) => { fs.writeFileSync(path.join(out, `f${String(f + K.keluar).padStart(5, '0')}.png`), buf); jadi++; console.log('frame', f + K.keluar, ((Date.now() - t0) / 1000).toFixed(0) + 's'); },
      onBrowserLog: (m) => { if (m.type === 'error') { galat++; console.log(m.text.slice(0, 800)); } if (m.text.startsWith('INFO')) console.log(m.text.slice(0, 700)); }, ...o }); }
  } finally { await new Promise((r) => setTimeout(r, 500)); /* renderFrames menutup tabnya di latar belakang */ await browser.close({ silent: true }); } if (galat || jadi !== b - a) { console.error(`galat browser: ${galat}; frame jadi ${jadi} dari ${b - a}`); process.exit(1); } }
if (arg('segmen')) { const seg = arg('segmen'), crf = +arg('crf', '12'), t0 = Date.now(); fs.mkdirSync(path.dirname(path.resolve(seg)), { recursive: true });
  const r = spawnSync('ffmpeg', argumenSegmen({ fps: T ? T.fps : 24, crf, start: a, frames: b - a, dir: out, out: seg }), { stdio: 'inherit' });
  if (r.status) { console.error(`encode segmen gagal: ffmpeg keluar ${r.status}`); process.exit(r.status ?? 1); }
  console.log(`segmen ${seg}: ${b - a} frame crf ${crf}, ${fs.statSync(seg).size} byte, encode ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  if (arg('hapus-png')) for (let f = a; f < b; f++) fs.rmSync(path.join(out, `f${String(f).padStart(5, '0')}.png`), { force: true }); }
