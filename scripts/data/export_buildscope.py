"""Compact the BuildScope dashboard API responses for the portfolio's lab bench.

Input: the JSON returned by /dashboard/api/insights and /dashboard/api/predictions of a
BuildScope server started on its own demo history:

    python -m buildscope.demo seed --database data/demo.db
    buildscope serve --database data/demo.db --model data/demo-model

Nothing is recomputed here; fields are only renamed and rounded.
"""
import json, sys
ins, pred, commit, out = sys.argv[1:5]
d = json.load(open(ins)); p = json.load(open(pred))
short = lambda c: c[:7]
data = {
  "source": {"repository": "liltaya/buildscope-ai", "commit": commit, "pipeline": f"{d['pipeline_name']} v{d['version']}",
             "command": "python -m buildscope.demo seed && buildscope serve",
             "endpoints": ["/dashboard/api/insights", "/dashboard/api/predictions"]},
  "summary": {"runs": d["summary"]["runs"], "pass_rate": d["summary"]["pass_rate"],
              "open_regressions": d["summary"]["open_regressions"], "flaky_tests": d["summary"]["flaky_tests"],
              "test_identities": d["test_identities"]},
  "stages": [{"name": s["name"], "depends_on": s["depends_on"], "command": " ".join(s["command"]),
              "retries": s["retry_count"], "timeout": s["timeout_seconds"], "failure_rate": s["failure_rate"]} for s in d["stages"]],
  "runs": [{"id": c["run_id"][:8], "status": c["status"], "commit": short(c["commit"]), "subject": c["subject"],
            "queued_at": c["queued_at"]} for c in d["matrix"]["columns"]],
  "cells": [[{"s": c["status"], "d": None if c["duration_seconds"] is None else round(c["duration_seconds"], 1),
              "a": [a["status"] for a in c["attempts"]]} if c else None for c in r["cells"]] for r in d["matrix"]["rows"]],
  "regressions": [{"open": r["open"], "last_good": {"run": r["last_good"]["run_id"][:8], "commit": short(r["last_good"]["commit"]), "subject": r["last_good"]["subject"]},
                   "first_bad": {"run": r["first_bad"]["run_id"][:8], "commit": short(r["first_bad"]["commit"]), "subject": r["first_bad"]["subject"]}} for r in d["regressions"]],
  "flaky": [{"name": f["name"].split(" / ")[-1], "stage": f["stage"], "classification": f["classification"],
             "failure_rate": round(f["failure_rate"], 3), "observations": f["observations"], "retry_recoveries": f["retry_recoveries"],
             "history": [h["outcome"] for h in f["history"]]} for f in d["flaky_tests"]],
  "benchmark": {"stage": d["benchmarks"][0]["stage"], "points": [
      {"commit": short(b["commit"]), "subject": b["subject"], "median": b["median_seconds"], "mad": b["mad_seconds"], "samples": b["samples"],
       "slowdown_percent": (b["comparison"] or {}).get("slowdown_percent"), "slowdown": bool((b["comparison"] or {}).get("slowdown"))}
      for b in d["benchmarks"][0]["points"]]},
  "model": {"name": p["model"], "calibrated": p["calibrated"], "threshold": p["threshold"], "holdout_rows": p["holdout"]["rows"],
            "roc_auc": p["holdout"]["roc_auc"], "scores": [{"stage": s["stage"], "score": round(s["score"], 3), "flagged": s["flagged"]} for s in p["predictions"]]},
}
json.dump(data, open(out, "w"), separators=(",", ":"))
print(out, len(json.dumps(data)))
