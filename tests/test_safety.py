import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import drowsiness as dz
import safety as sf


def _first(states, level, after=0.0):
    for s in states:
        if s.t >= after and dz.LEVELS.index(s.level) >= dz.LEVELS.index(level) and not s.calibrating:
            return s.t
    return None


def test_ear_open_greater_than_closed():
    open_eye = [(0, 0), (1, -0.35), (2, -0.35), (3, 0), (2, 0.35), (1, 0.35)]
    closed = [(0, 0), (1, -0.05), (2, -0.05), (3, 0), (2, 0.05), (1, 0.05)]
    assert abs(dz.ear(open_eye) - 1.4 / 6) < 1e-9 and abs(dz.ear(closed) - 0.2 / 6) < 1e-9
    assert dz.ear(open_eye) > 6 * dz.ear(closed)


def test_alert_driver_never_flagged_drowsy():
    """No DROWSY or CRITICAL, and no CAUTION, on 10 different 3-minute alert drivers (false-alarm check)."""
    for seed in range(10):
        S = dz.run_trace(dz.synth_driver("alert", seed=seed))
        assert max(s.score for s in S) < 25.0, seed


def test_drowsy_driver_detected_before_microsleep_levels():
    lat = []
    for seed in range(8):
        S = dz.run_trace(dz.synth_driver("drowsy", seed=seed, onset=40.0))
        d, c = _first(S, "DROWSY", 40.0), _first(S, "CRITICAL", 40.0)
        assert d is not None and c is not None and d < c
        lat.append(d - 40.0)
    assert np.median(lat) < 50.0


def test_microsleep_reaches_critical_within_two_and_a_half_seconds():
    for seed in range(5):
        S = dz.run_trace(dz.synth_driver("microsleep", seed=seed, onset=40.0))
        d, c = _first(S, "DROWSY", 40.0), _first(S, "CRITICAL", 40.0)
        assert d - 40.0 <= 1.3 and c - 40.0 <= 2.5


def test_driver_looking_away_then_absent():
    S = dz.run_trace(dz.synth_driver("away", onset=40.0))
    assert 1.9 <= _first(S, "CAUTION", 40.0) - 40.0 <= 2.5
    assert 5.9 <= _first(S, "CRITICAL", 40.0) - 40.0 <= 6.5


def test_personal_baseline_makes_detection_scale_free():
    """A driver with smaller eyes (EAR scaled by 0.7) must give the same levels: thresholds are relative."""
    a = dz.run_trace(dz.synth_driver("microsleep", seed=3))
    t, e, m, pt, face = dz.synth_driver("microsleep", seed=3)
    b = dz.run_trace((t, e * 0.7, m, pt, face))
    assert [s.level for s in a] == [s.level for s in b]


def test_landmark_geometry_round_trip():
    lm = np.zeros((478, 2))
    for idx, base in ((dz.R_EYE, 0.0), (dz.L_EYE, 10.0)):
        pts = [(0, 0), (1, -0.3), (2, -0.3), (3, 0), (2, 0.3), (1, 0.3)]
        for i, p in zip(idx, pts):
            lm[i] = (p[0] + base, p[1])
    assert abs(dz.ear_from_landmarks(lm) - 0.2) < 1e-6
    lm[13], lm[14], lm[78], lm[308] = (0, 0), (0, 1.2), (-1, 0.6), (1, 0.6)
    assert abs(dz.mar_from_landmarks(lm) - 0.6) < 1e-6


def test_alert_manager_priority_and_hysteresis():
    am = sf.AlertManager(hold=1.5)
    assert am.update(0.0, front="GO")[0] == sf.Level.NONE
    assert am.update(0.1, front="BRAKE")[0] == sf.Level.CRITICAL        # rises immediately
    assert am.update(0.5, front="GO")[0] == sf.Level.CRITICAL           # held, no flicker
    assert am.update(2.2, front="GO")[0] == sf.Level.NONE               # released after the hold time


def test_gear_decides_primary_camera():
    am = sf.AlertManager()
    assert am.update(0.0, front="BRAKE", rear="GO", gear="R")[0] == sf.Level.ADVISORY   # front is secondary in reverse
    am = sf.AlertManager()
    lvl, src, _ = am.update(0.0, front="GO", rear="BRAKE", gear="R")
    assert lvl == sf.Level.CRITICAL and "rear" in src


def test_ttc_levels():
    assert sf.ttc_level(1.0) == sf.Level.CRITICAL and sf.ttc_level(2.0) == sf.Level.WARNING
    assert sf.ttc_level(3.5) == sf.Level.ADVISORY and sf.ttc_level(9) == sf.Level.NONE and sf.ttc_level(None) == sf.Level.NONE


def test_unacknowledged_drowsiness_escalates_and_ack_resets():
    am = sf.AlertManager(drowsy_escalate=8.0)
    t = 0.0
    while t < 7.5:
        assert am.update(t, driver="DROWSY")[0] == sf.Level.WARNING
        t += 0.5
    assert am.update(8.5, driver="DROWSY")[0] == sf.Level.CRITICAL
    am2 = sf.AlertManager(drowsy_escalate=8.0)
    for t in np.arange(0, 6, 0.5):
        am2.update(float(t), driver="DROWSY")
    am2.acknowledge(6.0)
    assert am2.update(12.0, driver="DROWSY")[0] == sf.Level.WARNING     # clock restarted at 6 s, 6 s < 8 s


def test_unresponsive_driver_reaches_emergency():
    am = sf.AlertManager(critical_escalate=10.0)
    lv = [am.update(float(t), driver="CRITICAL")[0] for t in range(0, 12)]
    assert lv[0] == sf.Level.CRITICAL and lv[-1] == sf.Level.EMERGENCY


def test_sos_message_contents_and_length():
    m = sf.compose_sos("Possible crash detected", when="2026-12-02 13:00", lat=13.0827, lon=80.2707, name="Krithikesh", vehicle="TN 01 AB 1234", driver_state="CRITICAL")
    assert "13.08270,80.27070" in m and "112" in m and "Possible crash detected" in m and len(m) <= 320
    assert "location unavailable" in sf.compose_sos("test")
    long = sf.compose_sos("x" * 50, name="N" * 60, vehicle="V" * 80, driver_state="D" * 60, lat=1, lon=2)
    assert "maps.google.com" in long
    L = sf.sos_links("hi there", "+91 98765 43210", "a@b.c")
    assert L["sms"].startswith("sms:+91 98765 43210?body=hi%20there") and "wa.me/919876543210" in L["whatsapp"] and L["call"] == "tel:112"


def test_sos_countdown_cancel_and_send(tmp_path):
    be = sf.DryRun(str(tmp_path / "sos.jsonl"))
    c = sf.SosCountdown("help", ["+911", "+912"], be, seconds=10)
    c.start(0.0)
    assert c.remaining(4.0) == 6.0 and c.tick(9.9) == "pending"
    assert c.cancel() == "cancelled" and c.tick(20.0) == "cancelled" and not be.sent
    c2 = sf.SosCountdown("help", ["+911", "+912"], be, seconds=10)
    c2.start(0.0)
    assert c2.tick(10.0) == "sent" and len(be.sent) == 2
    assert len((tmp_path / "sos.jsonl").read_text().strip().splitlines()) == 2


def test_failed_contact_does_not_block_others():
    class Flaky:
        def send(self, contact, text):
            if contact == "bad":
                raise RuntimeError("net")
            return True
    c = sf.SosCountdown("x", ["bad", "good"], Flaky(), seconds=1)
    c.start(0.0)
    c.tick(2.0)
    assert c.results == [("bad", False), ("good", True)]


def test_black_box_keeps_pre_event_window_and_records_post():
    bb = sf.BlackBox(hz=5, pre_s=10, post_s=4)
    for i in range(200):
        t = i / 5
        bb.record(t, dict(v=i))
        if abs(t - 30.0) < 1e-9:
            bb.trigger(t, "test")
    rep = bb.report()
    inc = rep["incidents"][0]
    assert len(inc["pre"]) == 50 and inc["pre"][-1]["v"] == 150 and len(inc["post"]) >= 20
    json.dumps(rep)


def test_trip_score_bounds_and_order():
    assert sf.trip_score([], 30) == 100.0
    a = sf.trip_score([sf.Level.ADVISORY] * 5, 30)
    b = sf.trip_score([sf.Level.CRITICAL] * 5, 30)
    assert 0 <= b < a < 100 and sf.trip_score([sf.Level.EMERGENCY] * 50, 5) == 0.0


def test_driver_alpha_monotone_and_bounded():
    xs = [sf.driver_alpha(0.05, s) for s in (0, 25, 50, 75, 100)]
    assert xs == sorted(xs, reverse=True) and xs[0] == 0.05 and abs(xs[-1] - 0.01) < 1e-9
