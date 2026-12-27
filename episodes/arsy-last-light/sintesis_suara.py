#!/usr/bin/env python3
"""Sintesis TTS bawaan per baris, paralel. Narator+Arsy terkunci; Bimo casting 2026-12-27
(Affable Sled, dipilih dari metadata katalog; telinga user final sebelum dikunci)."""
import concurrent.futures, json, subprocess
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE / "audio-src"; OUT.mkdir(exist_ok=True)
VOICES = {
    "narrator": ("avocado_v2:MAI_01", 100),                      # Aria, lock
    "arsy": ("avocado_v2:vd2_r8_rep1k_a128_v068_28k_g5k", 108),  # Boisterous Rosette, lock
    "bimo": ("avocado_v2:qvd_01522", 106),                       # Affable Sled, High Friendly
}
LINES = [
    ("l01", "arsy", 108, "One flame. Two lanterns. Easy."),
    ("l02", "arsy", 108, "Mission: light Bimo's lantern. Alone."),
    ("l03", "narrator", 100, "The wind had other plans."),
    ("l04", "bimo", 106, "Mine's still dark."),
    ("l05", "arsy", 108, "Then we run."),
    ("l06", "narrator", 100, "Running makes its own wind."),
    ("l07", "arsy", 108, "Fine. Backwards. Like a professional."),
    ("l08", "bimo", 110, "Sheet!"),
    ("l09", "arsy", 108, "I meant to wear that."),
    ("l10", "narrator", 100, "The cat had waited all day for that tassel."),
    ("l11", "arsy", 112, "Hey! Not a toy!"),
    ("l12", "bimo", 100, "It's my first night here."),
    ("l13", "arsy", 104, "Please stay."),
    ("l14", "arsy", 104, "Bimo... I can't do this alone."),
    ("l15", "bimo", 106, "What do I do?"),
    ("l16", "arsy", 108, "Stand there. Be a wall."),
    ("l17", "bimo", 108, "It caught!"),
    ("l18", "arsy", 104, "One flame. Two lanterns. Easy."),
    ("l19", "arsy", 108, "Tomorrow: the sleepy shoe, the missing salt, or the blanket thief? You pick."),
]

def one(line):
    lid, who, speed, text = line
    voice, _ = VOICES[who]
    out = OUT / f"{lid}-{who}.mp3"
    if out.exists() and out.stat().st_size > 2000:
        return lid, "cached"
    r = subprocess.run(["/opt/hatch/bin/tts", "speak", "--voice", voice, "--language", "en",
                        "--speed", str(speed), "--output", str(out), "--text-stdin"],
                       input=text, capture_output=True, text=True, timeout=180)
    if r.returncode != 0 or not out.exists():
        return lid, f"FAIL {r.returncode} {r.stdout[-300:]} {r.stderr[-300:]}"
    return lid, r.stdout.strip()[-200:]

if __name__ == "__main__":
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
        for lid, msg in ex.map(one, LINES):
            print(lid, msg, flush=True)
    # ukur durasi
    durs = {}
    for lid, who, speed, text in LINES:
        f = OUT / f"{lid}-{who}.mp3"
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                            "-of", "csv=p=0", str(f)], capture_output=True, text=True)
        durs[lid] = {"speaker": who, "speed": speed, "text": text,
                     "voice": VOICES[who][0], "file": f.name,
                     "durationSec": round(float(r.stdout.strip()), 3)}
    (HERE / "suara.json").write_text(json.dumps(durs, indent=1))
    print(json.dumps({k: v["durationSec"] for k, v in durs.items()}, indent=1))
    print("total speech", round(sum(v["durationSec"] for v in durs.values()), 2))
