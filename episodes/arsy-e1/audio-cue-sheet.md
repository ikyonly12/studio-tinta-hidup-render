# Arsy E1 — cue sheet & resep mix audio-final.wav

Peta emosi: pasar hangat-penasaran (0-41) -> janji/pulang pincang (41-59) -> payoff hangat (59.6-66) -> cliffhanger cakar (71-76.5).
VO 18 beat di start_s_rencana manifest; gain per penutur narrator +2, arsy +5.5, market_woman +3.5 dB (dinamika antar-beat dipertahankan).
Musik Komiku "Home" CC0 (centroid 1.3-2.4kHz, RMS asli -20.2): lowpass 6kHz, gain dasar -6.5dB, loop crossfade 3s di 63s, ducking sidechain VO -6.5dB attack 100ms/release 400ms + lookahead 100ms; dip -6dB sebelum janji 41.436, silence -11dB 59.15-59.7 sebelum payoff, lift +1.5dB payoff, drop -9dB cliffhanger 72.4.
Ambience pasar loop crossfade 1.5s, RMS -30.4 dBFS, 0-41.4s fade keluar; angin-atap RMS -36 dBFS 42-76.5s.
Master: gain ke loudnorm, limiter lookahead ceiling -1.30 dBFS. Hasil loudnorm I=-14.01 LUFS TP=-1.12 LRA=5.0; ebur128 I=-13.9 TP=-1.1 LRA=4.9. 76.500s 48kHz stereo 24-bit.

## SFX (onset file terukur -> kontak)
| cue | kontak s | mulai file s | onset di file s | gain dB | peak dBFS | catatan |
|---|---|---|---|---|---|---|
| ciap-awal | 5.792 | 5.762 | 0.03 | -12 | -16.3 | s020 ciap-pertama f139 |
| cakar-dekat | 7.583 | 7.533 | 0.05 | 1 | -15.5 | s020 cakar-dekat f182 |
| cakar-sambar | 12.25 | 12.15 | 1.4 | 0.5 | -7.6 | s030 cakar-sambar f294 |
| ciap-sayap | 18.083 | 18.063 | 1.32 | -15 | -17.1 | s040 ciap f434, lembut |
| kotak-buka | 30.417 | 30.267 | 0.3 | -11 | -12.2 | s070 buka-kotak f730 |
| kotak-tutup | 33.55 | 33.41 | 0.14 | -13 | -13.4 | sesudah pip-masuk-kotak 33.083 |
| sepatu-lepas | 53.5 | 53.4 | 0.15 | -8 | -13.5 | s110 sepatu-lepas f1284 |
| sepatu-mendarat | 54.208 | 54.108 | 1.15 | -8 | -14.3 | s110 sepatu-mendarat f1301 |
| panggilan-induk | 56.95 | 56.85 | 1.65 | 7 | -9.6 | gap beat15, sebelum payoff 59.646 |
| ciap-jawab | 59.15 | 59.12 | 0.03 | -16 | -21.6 | jawaban Pip, lalu silence payoff |
| induk-gema | 62.583 | 62.513 | 2.32 | 0 | -25.4 | s130 panggilan-induk f1502, gema jauh |
| cakar-bawah-pintu | 73.417 | 73.277 | 0.14 | 2.5 | -12.0 | s150 cakar-masuk f1762 cliffhanger |

## Footfall 29 (stem audio-stem-footfall.wav, deteksi flux energi 3ms)
Ubin pasar = langkah-batu-b0/b1/b2 (tile) peak -16; tanah bersepatu = a1-a4 lowpass 2.2kHz + lapisan transient peak -18; tanah telanjang = a* lowpass 800Hz peak -21. Pan kiri -0.15/kanan +0.15. Ekor trim 0.34s decay tau 0.20.
| t s | shot | kaki | permukaan | varian | err onset ms |
|---|---|---|---|---|---|
| 9.75 | s030 | kiri | ubin(tile b) | langkah-batu-b0 | -3.0 |
| 10.0 | s030 | kanan | ubin(tile b) | langkah-batu-b1 | 18.0 |
| 10.2917 | s030 | kiri | ubin(tile b) | langkah-batu-b2 | -0.0 |
| 10.5417 | s030 | kanan | ubin(tile b) | langkah-batu-b0 | 6.0 |
| 29.9167 | s070 | kiri | ubin(tile b) | langkah-batu-b1 | -3.0 |
| 30.3333 | s070 | kanan | ubin(tile b) | langkah-batu-b2 | -3.0 |
| 41.4167 | s090 | kiri | tanah bersepatu(dark) | langkah-batu-a1 | -3.0 |
| 41.8333 | s090 | kanan | tanah bersepatu(dark) | langkah-batu-a2 | -3.0 |
| 42.25 | s090 | kiri | tanah bersepatu(dark) | langkah-batu-a3 | -3.0 |
| 42.6667 | s090 | kanan | tanah bersepatu(dark) | langkah-batu-a4 | -3.0 |
| 43.0833 | s090 | kiri | tanah bersepatu(dark) | langkah-batu-a1 | -3.0 |
| 43.5 | s090 | kanan | tanah bersepatu(dark) | langkah-batu-a2 | -3.0 |
| 43.9583 | s090 | kiri | tanah bersepatu(dark) | langkah-batu-a3 | -3.0 |
| 44.375 | s090 | kanan | tanah bersepatu(dark) | langkah-batu-a4 | -3.0 |
| 44.7917 | s090 | kiri | tanah bersepatu(dark) | langkah-batu-a1 | -3.0 |
| 45.2083 | s090 | kanan | tanah bersepatu(dark) | langkah-batu-a2 | -3.0 |
| 45.625 | s090 | kiri | tanah bersepatu(dark) | langkah-batu-a3 | -3.0 |
| 46.3333 | s100 | kiri | tanah bersepatu(dark) | langkah-batu-a4 | -3.0 |
| 46.6667 | s100 | kanan | tanah bersepatu(dark) | langkah-batu-a1 | 9.0 |
| 47.0 | s100 | kiri | tanah bersepatu(dark) | langkah-batu-a2 | -3.0 |
| 47.375 | s100 | kanan | tanah bersepatu(dark) | langkah-batu-a3 | -3.0 |
| 56.2917 | s120 | kiri | tanah bersepatu(dark) | langkah-batu-a4 | -3.0 |
| 56.5833 | s120 | kanan | tanah telanjang(dark) | langkah-batu-a2 | -0.0 |
| 56.9167 | s120 | kiri | tanah bersepatu(dark) | langkah-batu-a1 | 9.0 |
| 57.2083 | s120 | kanan | tanah telanjang(dark) | langkah-batu-a3 | -3.0 |
| 57.5 | s120 | kiri | tanah bersepatu(dark) | langkah-batu-a2 | 0.0 |
| 57.7917 | s120 | kanan | tanah telanjang(dark) | langkah-batu-a4 | -0.0 |
| 58.0833 | s120 | kiri | tanah bersepatu(dark) | langkah-batu-a3 | 9.0 |
| 58.4167 | s120 | kanan | tanah telanjang(dark) | langkah-batu-a1 | -3.0 |

Err onset maks 18 ms (toleransi 40).
