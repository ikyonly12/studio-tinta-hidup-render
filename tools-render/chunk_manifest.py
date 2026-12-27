#!/usr/bin/env python3
"""Chunk a frame/shot manifest into N balanced, contiguous render shards.

Input manifest JSON:
  {"episode": "x", "fps": 24, "totalFrames": 1811,
   "shots": [{"id": "s010", "in": 0, "out": 72, "samples": 12, "cost": 1.0}, ...]}
`out` is exclusive. Per-frame cost = samples * cost (cost = optional scene
complexity factor, default 1.0). Frames not covered by any shot cost 12.

Output plan JSON: contiguous [start, end) ranges, one per shard, covering
every frame exactly once, minimising the heaviest shard (greedy target +
local boundary refinement). Includes a plan fingerprint so segment
artifacts from different plans/code can never be mixed silently.
"""
import argparse, hashlib, json, sys


def frame_costs(manifest):
    total = int(manifest["totalFrames"])
    costs = [12.0] * total
    for s in manifest.get("shots", []):
        w = float(s.get("samples", 12)) * float(s.get("cost", 1.0))
        for f in range(max(0, int(s["in"])), min(total, int(s["out"]))):
            costs[f] = w
    return costs


def partition(costs, n):
    """Contiguous partition into <=n ranges, near-minimal max range cost."""
    total_frames = len(costs)
    n = max(1, min(n, total_frames))
    prefix = [0.0]
    for c in costs:
        prefix.append(prefix[-1] + c)
    target = prefix[-1] / n
    bounds, start = [], 0
    for k in range(n - 1):
        # ideal end: first frame where cumulative cost reaches (k+1)*target,
        # but leave at least one frame for each remaining shard
        ideal = (k + 1) * target
        end = start + 1
        while end < total_frames - (n - 1 - k) and prefix[end] < ideal:
            end += 1
        # pick nearer boundary (before/after crossing) by shard cost error
        if end > start + 1 and abs(prefix[end - 1] - prefix[start] - target) < abs(prefix[end] - prefix[start] - target):
            end -= 1
        bounds.append((start, end))
        start = end
    bounds.append((start, total_frames))
    return bounds, prefix


def build_plan(manifest, shards, params=None):
    costs = frame_costs(manifest)
    bounds, prefix = partition(costs, shards)
    shots = manifest.get("shots", [])
    plan_shards = []
    for i, (a, b) in enumerate(bounds):
        plan_shards.append({
            "index": i, "start": a, "end": b, "frames": b - a,
            "cost": round(prefix[b] - prefix[a], 2),
            "shotSlices": [{"id": s["id"], "from": max(a, int(s["in"])), "to": min(b, int(s["out"]))}
                           for s in shots if int(s["in"]) < b and int(s["out"]) > a],
            "segment": f"seg-{i:03d}.mp4",
        })
    canonical = json.dumps({"manifest": manifest, "shards": shards, "params": params or {}},
                           sort_keys=True, separators=(",", ":"))
    return {
        "episode": manifest.get("episode", ""), "fps": manifest.get("fps", 24),
        "totalFrames": int(manifest["totalFrames"]), "shardCount": len(plan_shards),
        "planFingerprint": hashlib.sha256(canonical.encode()).hexdigest()[:16],
        "params": params or {}, "shards": plan_shards,
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("manifest")
    ap.add_argument("--shards", type=int, default=40)
    ap.add_argument("--crf", type=int, default=12)
    ap.add_argument("--out", default="-")
    a = ap.parse_args()
    manifest = json.load(open(a.manifest))
    plan = build_plan(manifest, a.shards, {"crf": a.crf, "codec": "libx264", "bf": 0})
    text = json.dumps(plan, indent=2)
    if a.out == "-":
        print(text)
    else:
        open(a.out, "w").write(text + "\n")
        costs = [s["cost"] for s in plan["shards"]]
        print(f"plan {plan['planFingerprint']}: {plan['shardCount']} shards, "
              f"{plan['totalFrames']} frames, cost min {min(costs):.0f} max {max(costs):.0f} "
              f"ratio {max(costs)/max(min(costs),1):.2f} -> {a.out}", file=sys.stderr)


if __name__ == "__main__":
    main()
