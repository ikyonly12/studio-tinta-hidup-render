#!/usr/bin/env python3
"""Verify downloaded shard segments against a plan; emit the resume list.

Layout expected in --dir (flat, e.g. after downloading all seg-* artifacts):
  seg-000.mp4, seg-000.json   (json: {"index":0,"frames":46,"sha256":"...",
                                      "planFingerprint":"..."})
A shard is OK only if: file exists, sidecar exists, fingerprint matches the
plan, frame count matches the plan, and sha256 of the file matches sidecar.
Anything else lands in the resume list (re-dispatch only those shards).

Exit 0 = all OK, 2 = resume needed, 1 = usage/plan error.
--write-checksums: (re)create sidecars from files present (shard-side use,
with --frames-from-plan). Never use it locally to bless a corrupt download:
locally the sidecar must come from the shard that rendered the segment.
"""
import argparse, hashlib, json, os, sys


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def verify(plan, directory):
    ok, resume = [], []
    for s in plan["shards"]:
        seg = os.path.join(directory, s["segment"])
        side = os.path.join(directory, s["segment"].rsplit(".", 1)[0] + ".json")
        reason = None
        if not os.path.exists(seg):
            reason = "missing segment"
        elif not os.path.exists(side):
            reason = "missing sidecar"
        else:
            meta = json.load(open(side, encoding="utf-8"))
            if meta.get("planFingerprint") != plan["planFingerprint"]:
                reason = "fingerprint mismatch (stale/other plan)"
            elif meta.get("frames") != s["frames"]:
                reason = f"frame count {meta.get('frames')} != plan {s['frames']}"
            elif meta.get("sha256") != sha256(seg):
                reason = "sha256 mismatch (corrupt/truncated download)"
        (resume if reason else ok).append({"index": s["index"], "reason": reason} if reason else s["index"])
    return ok, resume


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("plan")
    ap.add_argument("--dir", required=True)
    ap.add_argument("--write-checksums", action="store_true",
                    help="shard-side: write sidecars for segments present")
    a = ap.parse_args()
    plan = json.load(open(a.plan))
    if a.write_checksums:
        for s in plan["shards"]:
            seg = os.path.join(a.dir, s["segment"])
            if os.path.exists(seg):
                meta = {"index": s["index"], "frames": s["frames"],
                        "planFingerprint": plan["planFingerprint"], "sha256": sha256(seg)}
                json.dump(meta, open(os.path.join(a.dir, f"seg-{s['index']:03d}.json"), "w"), indent=2)
        print("sidecars written")
        return 0
    ok, resume = verify(plan, a.dir)
    print(json.dumps({"planFingerprint": plan["planFingerprint"],
                      "ok": ok, "resume": resume,
                      "resumeIndices": ",".join(str(r["index"]) for r in resume)}, indent=2))
    return 0 if not resume else 2


if __name__ == "__main__":
    sys.exit(main())
