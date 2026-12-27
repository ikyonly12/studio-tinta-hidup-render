import fs from 'node:fs'; import path from 'node:path';
// Urutan: CHROME_PATH, lalu tempat pemasangan umum per OS, lalu PATH. Di Windows urutan lama dipertahankan: Chrome dulu, baru Edge.
const E = process.env, W = process.platform === 'win32', umum = {
  win32: ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', E.LOCALAPPDATA && path.join(E.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe')],
  darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'],
  linux: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium'] }[process.platform] ?? [];
const diPath = W ? [] : (E.PATH ?? '').split(path.delimiter).flatMap((d) => ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome'].map((n) => path.join(d, n)));
if (E.CHROME_PATH && !fs.existsSync(E.CHROME_PATH)) throw new Error(`CHROME_PATH menunjuk berkas yang tidak ada: ${E.CHROME_PATH}`);
export const exe = [E.CHROME_PATH, ...umum, ...diPath].find((p) => p && fs.existsSync(p));
export const wajibChrome = () => { if (!exe) throw new Error('Chrome, Chromium, atau Edge tidak ditemukan. Pasang salah satunya, atau isi variabel lingkungan CHROME_PATH dengan jalur lengkap ke programnya.'); return exe; };
// Remotion: GL=swangle untuk mesin tanpa GPU
export const opsi = (gl) => ({ browserExecutable: wajibChrome(), chromeMode: 'chrome-for-testing', chromiumOptions: { gl: gl ?? E.GL ?? (process.platform === 'linux' ? 'swangle' : 'angle') }, timeoutInMilliseconds: 1200000 });
// Draft: Chrome dipanggil langsung. swangle/swiftshader = renderer perangkat lunak, jalan di mana pun tetapi lambat.
export const benderaDraft = (gl) => { const g = gl ?? E.GL ?? { win32: 'd3d11', darwin: 'metal' }[process.platform] ?? 'swangle', lunak = ['swangle', 'swiftshader'].includes(g);
  return ['--gpu-program-cache-size-kb=32768', '--gpu-disk-cache-size-kb=131072', ...(lunak ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [`--use-angle=${g === 'angle' ? 'd3d11' : g}`]), ...(process.getuid?.() === 0 ? ['--no-sandbox'] : [])]; };
