#!/usr/bin/env python3
"""Driver drowsiness and attention monitor (camera-landmark signals -> driver state).

Input per frame: eye aspect ratio (EAR), optionally mouth aspect ratio (MAR), a head-pitch proxy
and a face-present flag. These come from any face-landmark detector (for example MediaPipe Face
Mesh); see ear_from_landmarks / mar_from_landmarks for the exact landmark geometry.

Method (classical and transparent on purpose, so every alert can be explained):
  * EAR: ratio of eyelid opening to eye width. It falls towards 0 when the eye closes.
  * Personal baseline: the first `calib_s` seconds set the driver's open-eye EAR, and "closed" means EAR below
    `close_ratio` x baseline. Fixed EAR thresholds do not transfer across people, so we do not use one.
  * PERCLOS: share of the last 60 s that the eyes are closed (Wierwille et al., 1994).
  * Blink duration: normal blinks last about 0.1-0.4 s, slow blinks and long closures signal sleepiness.
  * Yawns: MAR above a threshold for at least 1.2 s.  Head nods: pitch drop and recovery.
  * Fused score 0-100 with hard overrides: an eye closure of 1.0 s or more is at least DROWSY,
    2.0 s or more is CRITICAL (micro-sleep). A missing face for 2 s is DISTRACTED, for 6 s CRITICAL.

Honest scope: thresholds are tunable defaults tested on synthetic signals (tests/test_safety.py).
They have NOT been validated on real drivers. PERCLOS alone is known to be unreliable in some real-world
conditions, which is why several cues are fused.  This is a research prototype, not a certified DDAW system.
"""
import math
from collections import deque
from dataclasses import dataclass, field

import numpy as np

# MediaPipe Face Mesh landmark indices (478-point model)
R_EYE = (33, 160, 158, 133, 153, 144)      # p1 outer, p2, p3 upper lid, p4 inner, p5, p6 lower lid
L_EYE = (362, 385, 387, 263, 373, 380)
MOUTH = dict(up=13, lo=14, left=78, right=308)
NOSE, CHIN, FOREHEAD = 1, 152, 10

LEVELS = ("ALERT", "CAUTION", "DROWSY", "CRITICAL")


def _d(a, b):
    return float(np.hypot(a[0] - b[0], a[1] - b[1]))


def ear(p):
    """Eye aspect ratio from six points p1..p6 (Soukupova and Cech, 2016)."""
    return (_d(p[1], p[5]) + _d(p[2], p[4])) / (2.0 * max(_d(p[0], p[3]), 1e-9))


def ear_from_landmarks(lm):
    return 0.5 * (ear([lm[i] for i in R_EYE]) + ear([lm[i] for i in L_EYE]))


def mar_from_landmarks(lm):
    return _d(lm[MOUTH["up"]], lm[MOUTH["lo"]]) / max(_d(lm[MOUTH["left"]], lm[MOUTH["right"]]), 1e-9)


def pitch_proxy_from_landmarks(lm):
    """Nose position between the brow line and the chin: rises when the head droops (nod)."""
    top, bot = lm[FOREHEAD][1], lm[CHIN][1]
    return (lm[NOSE][1] - top) / max(bot - top, 1e-9)


@dataclass
class Params:
    calib_s: float = 20.0          # baseline window (driver should look ahead with eyes open)
    close_ratio: float = 0.5       # closed when EAR < close_ratio x baseline
    perclos_win: float = 60.0
    perclos_full: float = 0.25     # PERCLOS at which its score component saturates
    blink_max: float = 0.8         # closures longer than this are not blinks
    close_drowsy: float = 1.0      # seconds eyes closed -> at least DROWSY
    close_critical: float = 2.0    # seconds eyes closed -> CRITICAL (micro-sleep)
    mar_yawn: float = 0.6
    yawn_min_s: float = 1.2
    yawn_win: float = 300.0
    pitch_nod: float = 0.06        # rise of the pitch proxy over baseline that counts as a nod
    nod_win: float = 120.0
    face_lost_warn: float = 2.0
    face_lost_crit: float = 6.0
    # score bands
    t_caution: float = 25.0
    t_drowsy: float = 50.0
    t_critical: float = 75.0


@dataclass
class DriverState:
    t: float = 0.0
    level: str = "ALERT"
    score: float = 0.0
    perclos: float = 0.0
    blink_rate: float = 0.0        # blinks per minute
    blink_dur: float = 0.0         # mean blink duration (s)
    closure_s: float = 0.0         # current continuous eye closure (s)
    yawns: int = 0
    nods: int = 0
    face_lost_s: float = 0.0
    calibrating: bool = True
    distracted: bool = False
    reasons: list = field(default_factory=list)

    def as_dict(self):
        return dict(self.__dict__)


class DriverMonitor:
    def __init__(self, params=None):
        self.p = params or Params()
        self.reset()

    def reset(self):
        self.t0 = None
        self.base_ear = None
        self.base_pitch = None
        self._cal = []
        self._cal_p = []
        self.hist = deque()                 # (t, closed)
        self.blinks = deque()               # (t_end, duration)
        self.yawn_ev = deque()
        self.nod_ev = deque()
        self._closed_since = None
        self._yawn_since = None
        self._yawn_counted = False
        self._nod_state = False
        self._face_lost_since = None
        self.last = DriverState()

    # --------------------------------------------------------------------- update
    def update(self, t, ear_v=None, mar_v=None, pitch=None, face=True):
        p = self.p
        if self.t0 is None:
            self.t0 = t
        s = DriverState(t=t)
        reasons = s.reasons

        # ---- face presence
        if not face or ear_v is None:
            if self._face_lost_since is None:
                self._face_lost_since = t
            s.face_lost_s = t - self._face_lost_since
            self._closed_since = None
            ear_v = None
        else:
            self._face_lost_since = None

        # ---- baseline calibration (only from frames with a face)
        s.calibrating = self.base_ear is None
        if ear_v is not None and self.base_ear is None:
            self._cal.append(ear_v)
            if pitch is not None:
                self._cal_p.append(pitch)
            if t - self.t0 >= p.calib_s and len(self._cal) >= 10:
                self.base_ear = float(np.percentile(self._cal, 75))     # robust to the blinks inside the window
                self.base_pitch = float(np.median(self._cal_p)) if self._cal_p else None
                s.calibrating = False

        closed = False
        if ear_v is not None and self.base_ear is not None:
            closed = ear_v < p.close_ratio * self.base_ear
            if closed:
                if self._closed_since is None:
                    self._closed_since = t
            elif self._closed_since is not None:
                dur = t - self._closed_since
                if 0.05 <= dur <= p.blink_max:
                    self.blinks.append((t, dur))
                self._closed_since = None
            s.closure_s = (t - self._closed_since) if self._closed_since is not None else 0.0
            self.hist.append((t, closed))
        while self.hist and t - self.hist[0][0] > p.perclos_win:
            self.hist.popleft()
        while self.blinks and t - self.blinks[0][0] > p.perclos_win:
            self.blinks.popleft()

        # ---- yawns
        if mar_v is not None and ear_v is not None:
            if mar_v > p.mar_yawn:
                if self._yawn_since is None:
                    self._yawn_since = t
                if not self._yawn_counted and t - self._yawn_since >= p.yawn_min_s:
                    self.yawn_ev.append(t)
                    self._yawn_counted = True
            else:
                self._yawn_since, self._yawn_counted = None, False
        while self.yawn_ev and t - self.yawn_ev[0] > p.yawn_win:
            self.yawn_ev.popleft()

        # ---- head nods (pitch proxy rises above baseline, then recovers)
        if pitch is not None and self.base_pitch is not None and ear_v is not None:
            dropped = pitch - self.base_pitch > p.pitch_nod
            if dropped and not self._nod_state:
                self.nod_ev.append(t)
            self._nod_state = dropped
        while self.nod_ev and t - self.nod_ev[0] > p.nod_win:
            self.nod_ev.popleft()

        # ---- metrics
        if self.hist:
            span = max(self.hist[-1][0] - self.hist[0][0], 1e-6)
            nclosed = sum(1 for _, c in self.hist if c)
            s.perclos = nclosed / len(self.hist)
            win = min(span, p.perclos_win)
        else:
            win = 0.0
        if self.blinks:
            s.blink_dur = float(np.mean([d for _, d in self.blinks]))
            s.blink_rate = len(self.blinks) * 60.0 / max(min(win, p.perclos_win), 10.0)
        s.yawns, s.nods = len(self.yawn_ev), len(self.nod_ev)

        # ---- fused score
        conf_p = min(1.0, win / 20.0)                       # PERCLOS needs history before it is trusted
        conf_b = min(1.0, len(self.blinks) / 4.0)           # mean blink duration needs several blinks
        c_p = conf_p * min(1.0, s.perclos / p.perclos_full)
        c_d = conf_b * min(1.0, max(0.0, (s.blink_dur - 0.25) / 0.3))
        c_y = min(1.0, s.yawns / 3.0)
        c_h = min(1.0, s.nods / 3.0)
        score = 100.0 * (0.5 * c_p + 0.2 * c_d + 0.15 * c_y + 0.15 * c_h)
        if c_p > 0.2:
            reasons.append(f"PERCLOS {100*s.perclos:.0f}%")
        if c_d > 0.3:
            reasons.append(f"slow blinks ({s.blink_dur:.2f} s)")
        if s.yawns:
            reasons.append(f"{s.yawns} yawn(s)")
        if s.nods:
            reasons.append(f"{s.nods} head nod(s)")

        # ---- hard overrides
        floor = 0.0
        if s.closure_s >= p.close_critical:
            floor = p.t_critical
            reasons.append(f"eyes closed {s.closure_s:.1f} s (micro-sleep)")
        elif s.closure_s >= p.close_drowsy:
            floor = p.t_drowsy
            reasons.append(f"eyes closed {s.closure_s:.1f} s")
        score = max(score, floor)
        if s.face_lost_s >= p.face_lost_crit:
            score = max(score, p.t_critical)
            reasons.append(f"no driver visible for {s.face_lost_s:.0f} s")
        elif s.face_lost_s >= p.face_lost_warn:
            s.distracted = True
            score = max(score, p.t_caution + 1)
            reasons.append(f"driver not looking ahead ({s.face_lost_s:.0f} s)")
        if s.calibrating:
            score = 0.0
            reasons.clear()
            if s.face_lost_s >= p.face_lost_warn:
                s.distracted = True
                score = p.t_caution + 1
                reasons.append(f"driver not looking ahead ({s.face_lost_s:.0f} s)")
            if s.face_lost_s >= p.face_lost_crit:
                score = p.t_critical
        s.score = float(min(100.0, score))
        s.level = ("CRITICAL" if s.score >= p.t_critical else "DROWSY" if s.score >= p.t_drowsy
                   else "CAUTION" if s.score >= p.t_caution else "ALERT")
        self.last = s
        return s


# ----------------------------------------------------------------------------- synthetic driver signals
def synth_driver(kind, dur=180.0, fps=15, seed=0, base=0.30, onset=40.0):
    """Deterministic synthetic EAR / MAR / pitch / face traces for tests, demos and parity checks.
       kinds: alert, drowsy (progressive), microsleep (one 2.5 s closure), yawning, away (face lost 8 s)."""
    rng = np.random.default_rng(seed)
    n = int(dur * fps)
    t = np.arange(n) / fps
    e = np.full(n, base) + rng.normal(0, 0.008, n)
    m = np.full(n, 0.12) + rng.normal(0, 0.01, n)
    pt = np.full(n, 0.50) + rng.normal(0, 0.004, n)
    face = np.ones(n, bool)

    def blink(t0, d):
        i0, i1 = int(t0 * fps), int((t0 + d) * fps) + 1
        e[i0:i1] = base * 0.25 + rng.normal(0, 0.006, max(i1 - i0, 0))

    # normal blinking: about 15/min, 0.15-0.3 s
    tt = 3.0
    while tt < dur - 1:
        blink(tt, rng.uniform(0.15, 0.30))
        tt += rng.exponential(4.0) + 1.0
    if kind == "drowsy":
        tt = onset
        while tt < dur - 3:
            frac = min(1.0, (tt - onset) / 70.0)
            blink(tt, rng.uniform(0.3, 0.45) + 0.55 * frac)                 # slow blinks lengthen with fatigue
            tt += max(1.8, rng.exponential(4.0 - 2.2 * frac) + 1.0)
        for y0 in (onset + 25, onset + 55, onset + 85):
            if y0 + 3 < dur:
                i0, i1 = int(y0 * fps), int((y0 + 2.5) * fps)
                m[i0:i1] = 0.75
        for n0 in (onset + 50, onset + 70, onset + 95):
            if n0 + 2 < dur:
                i0, i1 = int(n0 * fps), int((n0 + 1.2) * fps)
                pt[i0:i1] = 0.50 + 0.10
    elif kind == "microsleep":
        blink(onset, 2.5)
    elif kind == "yawning":
        for y0 in (onset, onset + 12, onset + 25):
            i0, i1 = int(y0 * fps), int((y0 + 2.5) * fps)
            m[i0:i1] = 0.75
    elif kind == "away":
        i0, i1 = int(onset * fps), int((onset + 8.0) * fps)
        face[i0:i1] = False
    elif kind != "alert":
        raise ValueError(kind)
    return t, np.clip(e, 0.02, None), np.clip(m, 0.02, None), pt, face


def run_trace(trace, params=None):
    mon = DriverMonitor(params)
    t, e, m, pt, face = trace
    return [mon.update(float(ti), float(ei), float(mi), float(pi), bool(fi)) for ti, ei, mi, pi, fi in zip(t, e, m, pt, face)]
