#!/usr/bin/env python3
"""End-to-end safety scenario on synthetic signals (no camera, no network, nothing is sent).

  driver gets drowsy -> early caution -> warning -> unacknowledged -> escalation -> driver unresponsive
  -> emergency -> SOS countdown -> dry-run dispatch, with a black-box incident report.

Run:  python safety_demo.py [--out results]
"""
import argparse
import json
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

import drowsiness as dz
import safety as sf


def run(out="results", seed=1):
    os.makedirs(out, exist_ok=True)
    fps = 15
    # a driver who becomes progressively drowsier and never reacts to the alarms
    t, e, m, pt, face = dz.synth_driver("drowsy", dur=200, fps=fps, seed=seed, onset=30)
    mon, am, bb = dz.DriverMonitor(), sf.AlertManager(), sf.BlackBox(hz=5, pre_s=30, post_s=10)
    sos = None
    be = sf.DryRun(os.path.join(out, "sos_dryrun.jsonl"))
    if os.path.exists(be.path):
        os.remove(be.path)
    rows, events = [], []
    for k in range(len(t)):
        st = mon.update(float(t[k]), float(e[k]), float(m[k]), float(pt[k]), bool(face[k]))
        front = "BRAKE" if 80 <= t[k] < 83 else "GO"                 # one real pedestrian conflict mid-drive
        lvl, src, msg = am.update(float(t[k]), front=front, driver=None if st.calibrating else st.level)
        if lvl == sf.Level.EMERGENCY and sos is None:
            text = sf.compose_sos("Driver unresponsive, possible medical emergency", when="(demo)", lat=13.0827, lon=80.2707, name="Demo driver", driver_state=st.level)
            sos = sf.SosCountdown(text, ["+91-00000-00001", "+91-00000-00002"], be, seconds=10.0)
            sos.start(float(t[k]))
            bb.trigger(float(t[k]), msg, "emergency")
            events.append((float(t[k]), "SOS countdown started"))
        if sos is not None:
            sos.tick(float(t[k]))
            if sos.state == "sent" and not any(x[1] == "SOS sent (dry-run)" for x in events):
                events.append((float(t[k]), "SOS sent (dry-run)"))
        if k % 3 == 0:
            snap = dict(ear=round(float(e[k]), 3), score=round(st.score, 1), level=st.level, alert=int(lvl), src=src)
            bb.record(float(t[k]), snap)
        rows.append((float(t[k]), float(e[k]), st.perclos, st.score, int(lvl), st.level))

    R = np.array([r[:5] for r in rows])
    fig, ax = plt.subplots(3, 1, figsize=(9, 7), sharex=True)
    ax[0].plot(R[:, 0], R[:, 1], lw=0.8, color="#333")
    ax[0].axhline(0.5 * mon.base_ear, color="#c0392b", ls="--", lw=1, label="closed threshold (personal)")
    ax[0].set_ylabel("EAR"); ax[0].legend(loc="upper right", fontsize=8)
    ax[1].plot(R[:, 0], R[:, 3], color="#1f4e79", label="drowsiness score")
    ax[1].plot(R[:, 0], 100 * R[:, 2], color="#7f7f7f", lw=1, label="PERCLOS %")
    for y, c in ((25, "#999"), (50, "#999"), (75, "#999")):
        ax[1].axhline(y, color=c, lw=0.6, ls=":")
    ax[1].set_ylabel("score / %"); ax[1].legend(loc="upper left", fontsize=8)
    ax[2].step(R[:, 0], R[:, 4], where="post", color="#c0392b")
    ax[2].set_yticks(range(5)); ax[2].set_yticklabels(["none", "advisory", "warning", "critical", "emergency"])
    ax[2].set_xlabel("time (s)"); ax[2].set_ylabel("alarm level")
    for x, lab in events:
        ax[2].axvline(x, color="#333", lw=0.8); ax[2].text(x + 1, 3.6, lab, fontsize=8)
    ax[2].axvspan(80, 83, color="#f1c40f", alpha=0.3); ax[2].text(80.5, 0.2, "pedestrian\nBRAKE", fontsize=8)
    fig.tight_layout()
    fig.savefig(os.path.join(out, "fig_safety_demo.png"), dpi=130)
    plt.close(fig)

    ladder = [(a, sf.Level(b).name, c, d) for a, b, c, d in am.log]
    res = dict(baseline_ear=round(mon.base_ear, 3), alarm_log=ladder, events=events, sos_state=sos.state if sos else "never", sos_results=sos.results if sos else [],
               sos_text=sos.text if sos else "", incident_pre_samples=len(bb.report()["incidents"][0]["pre"]) if bb.report()["incidents"] else 0,
               trip_score=sf.trip_score([x[1] for x in am.log], 200 / 60))
    json.dump(res, open(os.path.join(out, "safety_demo.json"), "w"), indent=1)
    json.dump(bb.report(), open(os.path.join(out, "incident_report_demo.json"), "w"))
    return res


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="results")
    a = ap.parse_args()
    r = run(a.out)
    print("personal baseline EAR:", r["baseline_ear"])
    for x in r["alarm_log"]:
        print(f"  t={x[0]:7.1f}s  {x[1]:9s}  {x[2]:8s}  {x[3]}")
    for x in r["events"]:
        print(f"  t={x[0]:7.1f}s  {x[1]}")
    print("SOS:", r["sos_state"], "| trip score", round(r["trip_score"], 1), "\n", r["sos_text"])
