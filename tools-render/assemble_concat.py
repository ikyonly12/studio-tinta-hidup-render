#!/usr/bin/env python3
"""Assemble verified segments locally WITHOUT re-encoding video.

Prints (default) or runs (--run) two ffmpeg steps:
  1. concat demuxer, -c copy  -> silent master (segments must share codec
     params: same crf/preset/pix_fmt/fps, bf=0, IDR at each segment start --
     the workflow enforces this; verify_resume.py must pass first)
  2. mux local audio (+ optional soft subtitle) with -c:v copy; only the
     audio is encoded (AAC). Burned-in captions need no subtitle step.
Audio/subtitle stay local: voice files never go to CI (fingerprint lesson).
"""
import argparse, json, os, shlex, subprocess, sys


def commands(plan, directory, audio, subtitle, out):
    lst = os.path.join(directory, "concat.txt")
    lines = [f"file '{os.path.abspath(os.path.join(directory, s['segment']))}'"
             for s in plan["shards"]]
    silent = out.rsplit(".", 1)[0] + "-silent.mp4"
    cmds = [["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0",
             "-i", lst, "-c", "copy", "-movflags", "+faststart", silent]]
    if audio or subtitle:
        cmd = ["ffmpeg", "-v", "error", "-y", "-i", silent]
        if audio:
            cmd += ["-i", audio]
        if subtitle:
            cmd += ["-i", subtitle]
        cmd += ["-map", "0:v:0"]
        if audio:
            cmd += ["-map", "1:a:0", "-c:a", "aac", "-b:a", "192k", "-ar", "48000"]
        if subtitle:
            cmd += ["-map", f"{2 if audio else 1}:s:0", "-c:s", "mov_text"]
        cmd += ["-c:v", "copy", "-movflags", "+faststart", out]  # tanpa opsi potong-terpendek: terbukti memotong video bila audio lebih pendek
        cmds.append(cmd)
    return lst, "\n".join(lines) + "\n", cmds


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("plan")
    ap.add_argument("--dir", required=True)
    ap.add_argument("--audio")
    ap.add_argument("--subtitle")
    ap.add_argument("--out", default="master.mp4")
    ap.add_argument("--run", action="store_true", help="actually run ffmpeg (default: dry-run print)")
    a = ap.parse_args()
    plan = json.load(open(a.plan))
    lst, content, cmds = commands(plan, a.dir, a.audio, a.subtitle, a.out)
    if a.run:
        open(lst, "w").write(content)
        for c in cmds:
            print("+", shlex.join(c), file=sys.stderr)
            subprocess.run(c, check=True)
    else:
        print(f"# {lst} would contain:\n{content}# commands (dry-run):")
        for c in cmds:
            print(shlex.join(c))
    return 0


if __name__ == "__main__":
    sys.exit(main())
