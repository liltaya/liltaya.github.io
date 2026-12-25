"""Record experiment 001 from the FORGE engine for the portfolio's lab player.

Runs the scenario file from liltaya/forge next to its healthy twin with the
repository's own forge.experiment.compare, then writes one-minute trailing means
(the same window the experiment uses) every 30 s for a handful of signals.
"""
import json, sys, subprocess
from pathlib import Path
import numpy as np
from forge.actions import Scenario
from forge.experiment import compare, _trailing_mean
from forge.registry import SIGNALS, SIGNAL_INDEX, ENGINE_VERSION

repo = Path(sys.argv[1]); out = Path(sys.argv[2])
scenario = Scenario.model_validate_json((repo / "examples/scenarios/pump-motor-overheats.json").read_text())
healthy, faulty, departures = compare(scenario)
keep = ["P-401.winding_temp", "P-401.power", "P-401.flow", "PR-301.die_temp", "HPU-301.oil_temp",
        "CT-401.fan_speed", "T-401.temp", "CELL.throughput", "CELL.belt_queue", "CELL.power"]
stride = 30
def series(result, sid):
    i = SIGNAL_INDEX[sid]
    mean = _trailing_mean(result.samples.measured)[:, i]
    v = mean[::stride]
    return [None if not np.isfinite(x) else round(float(x), 3) for x in v]
time = [round(float(t)) for t in healthy.samples.time[::stride]]
sig = {s.id: s for s in SIGNALS}
data = {
    "source": {
        "repository": "liltaya/forge",
        "commit": subprocess.check_output(["git", "-C", str(repo), "rev-parse", "--short", "HEAD"], text=True).strip(),
        "engine": ENGINE_VERSION,
        "scenario": "examples/scenarios/pump-motor-overheats.json",
        "command": "forge run examples/scenarios/pump-motor-overheats.json",
        "sampling": "one-minute trailing mean of the one-per-second sensor readings, every 30 s",
    },
    "scenario": {"name": scenario.name, "seed": scenario.seed, "duration": scenario.duration, "fault_at": 600, "ramp": 60},
    "time": time,
    "signals": [
        {"id": k, "equipment": sig[k].equipment, "name": sig[k].name, "unit": sig[k].unit,
         "high_warning": sig[k].high_warning, "high_alarm": sig[k].high_alarm,
         "healthy": series(healthy, k), "faulty": series(faulty, k)} for k in keep],
    "departures": [{"signal": d.signal, "equipment": d.equipment, "minutes": round(d.time / 60, 1),
                    "change": None if d.change is None else round(d.change, 3)} for d in departures],
    "alarms": [{"t": round(float(e.time)), "level": getattr(e.level, "value", str(e.level)), "signal": e.signal} for e in faulty.alarms][:60],
    "summary": {"healthy": {k: round(v, 4) for k, v in healthy.summary.items() if "." not in k},
                "faulty": {k: round(v, 4) for k, v in faulty.summary.items() if "." not in k}},
}
out.write_text(json.dumps(data, separators=(",", ":")))
print(out, out.stat().st_size, "bytes")
print(json.dumps(data["summary"], indent=1)); print(data["departures"][:14]); print(data["alarms"][:10])
