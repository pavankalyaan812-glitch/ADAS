"""The Studio app runs app/safety_core.js. This test replays Python-generated traces through it and requires identical output."""
import json
import os
import shutil
import subprocess
import sys

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import drowsiness as dz
import safety as sf

pytestmark = pytest.mark.skipif(shutil.which("node") is None, reason="node not installed")


def test_js_port_matches_python(tmp_path):
    traces, py = {}, {}
    for kind, seed in (("alert", 1), ("drowsy", 2), ("microsleep", 3), ("yawning", 4), ("away", 5)):
        t, e, m, pt, face = dz.synth_driver(kind, dur=150, seed=seed, onset=40.0)
        traces[kind] = dict(t=t.tolist(), ear=e.tolist(), mar=m.tolist(), pitch=pt.tolist(), face=face.tolist())
        py[kind] = [(s.score, s.level, s.perclos) for s in dz.run_trace((t, e, m, pt, face))]
    steps = [dict(t=0.0, o={}), dict(t=0.5, o=dict(front="BRAKE")), dict(t=1.0, o=dict(front="GO")), dict(t=3.0, o=dict(front="GO")),
             dict(t=4.0, o=dict(rear="BRAKE", gear="R")), dict(t=4.5, o=dict(ttc=2.0, driver="DROWSY")), dict(t=14.0, o=dict(driver="DROWSY")),
             dict(t=20.0, o=dict(driver="CRITICAL")), dict(t=31.0, o=dict(driver="CRITICAL")), dict(t=33.0, o=dict(crash=True))]
    am = sf.AlertManager()
    pa = []
    for s in steps:
        o = dict(s["o"])
        lv, src, msg = am.update(s["t"], front=o.get("front", "GO"), rear=o.get("rear", "GO"), gear=o.get("gear", "D"), ttc=o.get("ttc"), driver=o.get("driver"), crash=o.get("crash", False))
        pa.append([int(lv), src, msg])
    sos_args = dict(reason="Possible crash detected", when="2026-12-02 13:00", lat=13.0827, lon=80.2707, name="Krithikesh", vehicle="TN 01 AB 1234", driver_state="CRITICAL")
    py_sos = sf.compose_sos(sos_args["reason"], sos_args["when"], 13.0827, 80.2707, "Krithikesh", "TN 01 AB 1234", "CRITICAL")
    inp = dict(traces=traces, alert_steps=steps, sos_args=sos_args, trip=dict(events=[1, 1, 2, 3], minutes=20))
    f = tmp_path / "in.json"
    f.write_text(json.dumps(inp))
    out = json.loads(subprocess.check_output(["node", os.path.join(os.path.dirname(__file__), "parity_node.js"), str(f)], text=True))
    for k in py:
        assert len(out["traces"][k]) == len(py[k])
        for (js, pv) in zip(out["traces"][k], py[k]):
            assert js[1] == pv[1] and abs(js[0] - pv[0]) < 1e-6 and abs(js[2] - pv[2]) < 1e-9, k
    assert out["alerts"] == pa
    assert out["sos"] == py_sos
    assert abs(out["misc"]["trip"] - sf.trip_score([1, 1, 2, 3], 20)) < 1e-9
    assert all(abs(a - sf.driver_alpha(0.05, s)) < 1e-12 for a, s in zip(out["misc"]["alpha"], (0, 25, 50, 75, 100)))
    assert out["misc"]["ttc"] == [int(sf.ttc_level(x)) for x in (0.5, 1.2, 2, 3.9, 8)]
