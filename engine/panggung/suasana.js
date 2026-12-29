// Waktu dan cuaca siang hari. Tinta, kertas, dan pigmen kota tetap milik gaya; yang berubah hanya arah dan warna cahaya, warna bayangan, langit, dan udara.
// Dipilih per adegan atau per lakon: waktu: 'sore'. cahaya.siang di adegan tetap menang atas pilihan ini. Malam diatur lewat `malam`, bukan di sini.
export const SUASANA = {
  sore: {}, // tampilan dasar yang sudah diterima
  pagi: { kunci: { arah: [0.86, 0.5, 0.55], warna: '#fff0cf' }, teduh: [0.56, 0.58, 0.80], tepi: { arah: [-0.9, 0.25, -0.5], warna: '#fff3c9' }, kabut: { warna: '#cfe3d6', mulai: 4.4, pekat: 0.09 }, kota: { langit: ['#bfe0dc', '#ffe9c2'], awan: '#fffaf0' }, pantul: { lantai: [0.10, 0.10, 0.06], dinding: [0.10, 0.09, 0.05] } },
  siang: { kunci: { arah: [-0.42, 0.95, 0.5], warna: '#fffaf0' }, teduh: [0.54, 0.52, 0.80], tepi: { warna: '#fff8e0' }, kabut: { warna: '#a9d6d8', mulai: 6.5, pekat: 0.06 }, kota: { langit: ['#5fb7c4', '#d8efdf'], awan: '#fffdf4' } },
  senja: { kunci: { arah: [-0.93, 0.36, 0.42], warna: '#ffd0a0' }, teduh: [0.52, 0.40, 0.74], tepi: { warna: '#ffb98c' }, kabut: { warna: '#c987a8', mulai: 5, pekat: 0.08 }, kota: { langit: ['#7a5aa6', '#ff9f7a'], awan: '#ffc7a0', surya: '#fff0c0' } },
  mendung: { kunci: { arah: [-0.3, 0.95, 0.5], warna: '#eceaf2', kuat: 0.82 }, teduh: [0.68, 0.64, 0.80], tepi: { warna: '#e6e8f4', kuat: 0.7 }, kabut: { warna: '#b9bccb', mulai: 4, pekat: 0.10 }, kota: { langit: ['#a9aec4', '#d9d6d8'], awan: '#c4c6d6', surya: '#e9e6e4' } },
};
export const suasana = (n = 'sore', di = '') => { const S = SUASANA[n]; if (!S) throw new Error(`${di}waktu "${n}" tidak ada. Yang ada: ${Object.keys(SUASANA).join(', ')}`); return S; };
