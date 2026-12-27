#!/usr/bin/env python3
"""Sintesis TTS bawaan per baris, paralel. Suara lock Arsy + casting nenek."""
import concurrent.futures, json, subprocess, sys
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE / "audio-src"; OUT.mkdir(exist_ok=True)
VOICES = {
    "narrator": ("avocado_v2:MAI_01", 100),                      # Aria, lock
    "arsy": ("avocado_v2:vd2_r8_rep1k_a128_v068_28k_g5k", 108),  # Boisterous Rosette, lock
    "grandma": ("avocado_v2:myrtle", 92),                        # Homespun Basket
}
LINES = [
    ("l01", "arsy", 108, "Agent Arsy. First mission."),
    ("l02", "narrator", 100, "Grandma's glasses were in the living room. Grandma, and her tea, were in the kitchen."),
    ("l03", "arsy", 108, "Deliver them before the tea goes cold. Easy."),
    ("l04", "narrator", 100, "Then the hallway deployed... a laser."),
    ("l05", "arsy", 108, "Sunbeam. Classic."),
    ("l06", "narrator", 100, "The sofa had a guard."),
    ("l07", "arsy", 108, "Nice kitty. Official business."),
    ("l08", "narrator", 100, "The guard disagreed."),
    ("l09", "arsy", 108, "Okay. Plan B!"),
    ("l10", "narrator", 100, "Plan B woke the vacuum."),
    ("l11", "arsy", 108, "Hey! This is not a taxi!"),
    ("l12", "narrator", 100, "It was, however, going to the kitchen."),
    ("l13", "arsy", 108, "No, no, no, not the soup!"),
    ("l14", "narrator", 100, "One lens fogged. The tea was still warm."),
    ("l15", "grandma", 92, "Mission complete, Agent Arsy."),
    ("l16", "arsy", 104, "Thank you, Grandma."),
    ("l17", "narrator", 100, "The agent departed exactly as planned."),
    ("l18", "arsy", 108, "Totally planned!"),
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
