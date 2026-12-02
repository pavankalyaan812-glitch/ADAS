#!/usr/bin/env python3
"""Alert arbitration, SOS messaging, event recorder and trip score for ConfPark.

AlertManager     fuses ADAS advisories (front / rear camera), time-to-collision and driver state into one
                 alert level with hysteresis and an escalation ladder (advisory -> warning -> critical -> emergency).
SosCountdown     cancellable countdown, then dispatch through a pluggable backend.
compose_sos      SMS-sized emergency text with a map link.
BlackBox         rolling pre-event buffer plus post-event capture, exported as an incident report.
trip_score       0-100 summary of how often the system had to intervene.
driver_alpha     couples driver state to the conformal miscoverage rate (smaller alpha -> larger risk discs).

Nothing here sends a real message unless a live backend is configured explicitly. The default is DryRun.
"""
import json
import math
import os
import smtplib
import time
import urllib.parse
import urllib.request
from collections import deque
from email.message import EmailMessage
from enum import IntEnum


class Level(IntEnum):
    NONE = 0
    ADVISORY = 1
    WARNING = 2
    CRITICAL = 3
    EMERGENCY = 4


# alarm patterns: what the speaker / haptics should do at each level (the app renders these with WebAudio)
PATTERNS = {
    Level.NONE: dict(name="none", freq=0, beep_ms=0, gap_ms=0, vibrate=[], voice=None),
    Level.ADVISORY: dict(name="chime", freq=660, beep_ms=140, gap_ms=0, vibrate=[], voice=None),
    Level.WARNING: dict(name="warning", freq=880, beep_ms=180, gap_ms=420, vibrate=[120], voice="Caution"),
    Level.CRITICAL: dict(name="critical", freq=1100, beep_ms=140, gap_ms=110, vibrate=[250, 100, 250], voice="Brake"),
    Level.EMERGENCY: dict(name="siren", freq=1000, beep_ms=300, gap_ms=0, vibrate=[500, 150, 500, 150, 500], voice="Emergency. Sending S O S"),
}


def ttc_level(ttc, stop_time=1.2):
    """Forward-collision warning from time to conflict (s)."""
    if ttc is None or not math.isfinite(ttc):
        return Level.NONE
    if ttc <= stop_time:
        return Level.CRITICAL
    if ttc <= 2.5:
        return Level.WARNING
    if ttc <= 4.0:
        return Level.ADVISORY
    return Level.NONE


class AlertManager:
    """Highest level wins. Levels rise immediately and fall only after `hold` seconds (no flicker).
       Driver drowsiness that is not acknowledged escalates: DROWSY -> CRITICAL after `drowsy_escalate` s,
       CRITICAL (driver) -> EMERGENCY after `critical_escalate` s. Pressing acknowledge resets the escalation clock."""

    ADV = {"GO": Level.NONE, "SLOW": Level.ADVISORY, "BRAKE": Level.CRITICAL}
    DRV = {"ALERT": Level.NONE, "CAUTION": Level.ADVISORY, "DROWSY": Level.WARNING, "CRITICAL": Level.CRITICAL}

    def __init__(self, hold=1.5, drowsy_escalate=8.0, critical_escalate=10.0, stop_time=1.2):
        self.hold, self.drowsy_escalate, self.critical_escalate, self.stop_time = hold, drowsy_escalate, critical_escalate, stop_time
        self.level, self.source, self.message = Level.NONE, "", ""
        self._since = {}            # driver level -> time first seen at that level
        self._lowered_at = None
        self._ack_t = -1e9
        self.log = []

    def acknowledge(self, t):
        self._ack_t = t
        self._since.clear()

    def _driver_level(self, t, drv):
        if drv is None:
            return Level.NONE, ""
        base = self.DRV[drv]
        for k in list(self._since):
            if k != drv:
                del self._since[k]
        if base >= Level.WARNING:
            t0 = self._since.setdefault(drv, max(t, self._ack_t))
            held = t - max(t0, self._ack_t)
            if drv == "DROWSY" and held >= self.drowsy_escalate:
                return Level.CRITICAL, f"driver drowsy and not responding for {held:.0f} s"
            if drv == "CRITICAL" and held >= self.critical_escalate:
                return Level.EMERGENCY, f"driver unresponsive for {held:.0f} s"
        else:
            self._since.clear()
        msg = {"CAUTION": "Early signs of fatigue", "DROWSY": "Driver drowsy: take a break", "CRITICAL": "Driver asleep or absent"}.get(drv, "")
        return base, msg

    def update(self, t, front="GO", rear="GO", gear="D", ttc=None, driver=None, crash=False):
        cands = []
        prim, other = (front, rear) if gear != "R" else (rear, front)
        lp = self.ADV[prim]
        if lp:
            cands.append((lp, "rear cross-traffic" if gear == "R" else "forward", f"{'Rear' if gear == 'R' else 'Front'}: {prim}"))
        lo = min(self.ADV[other], Level.ADVISORY) if other == "BRAKE" else self.ADV[other]
        if lo:
            cands.append((lo, "side/rear" if gear != "R" else "front", f"{'Front' if gear == 'R' else 'Rear'}: {other}"))
        lt = ttc_level(ttc, self.stop_time)
        if lt:
            cands.append((lt, "ttc", f"Conflict in {ttc:.1f} s"))
        ld, md = self._driver_level(t, driver)
        if ld:
            cands.append((ld, "driver", md))
        if crash:
            cands.append((Level.EMERGENCY, "crash", "Impact detected"))
        new, src, msg = max(cands, key=lambda c: c[0]) if cands else (Level.NONE, "", "")
        if new >= self.level:
            self._lowered_at = None
            if new > self.level or src != self.source:
                self.log.append((round(t, 2), int(new), src, msg))
            self.level, self.source, self.message = new, src, msg
        else:
            if self._lowered_at is None:
                self._lowered_at = t
            if t - self._lowered_at >= self.hold:
                self.level, self.source, self.message = new, src, msg
                self._lowered_at = None
                self.log.append((round(t, 2), int(new), src, msg))
        return self.level, self.source, self.message

    def pattern(self):
        return PATTERNS[self.level]


# ----------------------------------------------------------------------------- SOS
def map_link(lat, lon):
    return f"https://maps.google.com/?q={lat:.5f},{lon:.5f}"


def compose_sos(reason, when=None, lat=None, lon=None, name="Driver", vehicle="", driver_state=None, max_len=320):
    """SMS-sized text. Always readable without the link; the link is added when a fix is available."""
    when = when or time.strftime("%Y-%m-%d %H:%M", time.localtime())
    loc = map_link(lat, lon) if lat is not None and lon is not None else "location unavailable"
    parts = [f"SOS from {name}.", f"{reason}.", f"Time {when}."]
    if vehicle:
        parts.append(f"Vehicle {vehicle}.")
    if driver_state:
        parts.append(f"Driver state: {driver_state}.")
    parts += [f"Location: {loc}", "Please call or send help. Emergency number: 112."]
    text = " ".join(parts)
    if len(text) > max_len:                                   # trim the optional parts first, never the location
        text = " ".join([parts[0], parts[1], parts[2], parts[-2], parts[-1]])
    return text


def sos_links(text, phone="", email=""):
    q = urllib.parse.quote(text)
    digits = "".join(ch for ch in phone if ch.isdigit())
    return dict(sms=f"sms:{phone}?body={q}", whatsapp=f"https://wa.me/{digits}?text={q}", mailto=f"mailto:{email}?subject=SOS&body={q}", call="tel:112")


class DryRun:
    name = "dry-run"

    def __init__(self, path=None):
        self.path, self.sent = path, []

    def send(self, contact, text):
        rec = dict(to=contact, text=text, at=time.time(), backend=self.name)
        self.sent.append(rec)
        if self.path:
            with open(self.path, "a", encoding="utf-8") as f:
                f.write(json.dumps(rec) + "\n")
        return True


class Webhook:
    """POST {to, text} as JSON to any URL (n8n, Zapier, your own server)."""
    name = "webhook"

    def __init__(self, url, timeout=8):
        self.url, self.timeout = url, timeout

    def send(self, contact, text):
        req = urllib.request.Request(self.url, data=json.dumps(dict(to=contact, text=text)).encode(), headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=self.timeout) as r:
            return 200 <= r.status < 300


class Twilio:
    """SMS through Twilio's REST API. Credentials come from TWILIO_SID, TWILIO_TOKEN, TWILIO_FROM.
       Not exercised by the test suite (needs a paid account and network)."""
    name = "twilio"

    def __init__(self, sid=None, token=None, sender=None):
        self.sid, self.token, self.sender = sid or os.environ["TWILIO_SID"], token or os.environ["TWILIO_TOKEN"], sender or os.environ["TWILIO_FROM"]

    def send(self, contact, text):
        url = f"https://api.twilio.com/2010-04-01/Accounts/{self.sid}/Messages.json"
        data = urllib.parse.urlencode(dict(To=contact, From=self.sender, Body=text)).encode()
        mgr = urllib.request.HTTPPasswordMgrWithDefaultRealm()
        mgr.add_password(None, url, self.sid, self.token)
        op = urllib.request.build_opener(urllib.request.HTTPBasicAuthHandler(mgr))
        with op.open(urllib.request.Request(url, data=data), timeout=10) as r:
            return 200 <= r.status < 300


class Smtp:
    name = "smtp"

    def __init__(self, host, port, user, password, sender):
        self.cfg = (host, port, user, password, sender)

    def send(self, contact, text):
        host, port, user, pw, sender = self.cfg
        m = EmailMessage()
        m["Subject"], m["From"], m["To"] = "SOS", sender, contact
        m.set_content(text)
        with smtplib.SMTP_SSL(host, port, timeout=10) as s:
            s.login(user, pw)
            s.send_message(m)
        return True


class SosCountdown:
    """Pending -> (cancel) -> cancelled, or pending -> sent when the countdown ends. `tick(t)` drives it."""

    def __init__(self, text, contacts, backend=None, seconds=10.0):
        self.text, self.contacts, self.backend = text, list(contacts), backend or DryRun()
        self.seconds, self.t0, self.state, self.results = seconds, None, "idle", []

    def start(self, t):
        self.t0, self.state = t, "pending"

    def remaining(self, t):
        return max(0.0, self.seconds - (t - self.t0)) if self.state == "pending" else 0.0

    def cancel(self):
        if self.state == "pending":
            self.state = "cancelled"
        return self.state

    def tick(self, t):
        if self.state == "pending" and t - self.t0 >= self.seconds:
            for c in self.contacts:
                try:
                    self.results.append((c, bool(self.backend.send(c, self.text))))
                except Exception as e:                       # one failed contact must not block the others
                    self.results.append((c, False))
            self.state = "sent"
        return self.state


# ----------------------------------------------------------------------------- recorder and score
class BlackBox:
    """Rolling buffer of state snapshots. trigger() freezes the pre-event window and keeps recording for post_s."""

    def __init__(self, hz=5, pre_s=30, post_s=10):
        self.hz, self.pre_s, self.post_s = hz, pre_s, post_s
        self.buf = deque(maxlen=int(hz * pre_s))
        self.incidents = []
        self._active = None

    def record(self, t, snap):
        row = dict(t=round(t, 2), **snap)
        self.buf.append(row)
        if self._active is not None:
            self._active["post"].append(row)
            if t - self._active["t"] >= self.post_s:
                self.incidents.append(self._active)
                self._active = None

    def trigger(self, t, reason, severity="critical"):
        if self._active is None:
            self._active = dict(t=t, reason=reason, severity=severity, pre=list(self.buf), post=[])
        return self._active

    def report(self):
        done = list(self.incidents) + ([self._active] if self._active else [])
        return dict(version=1, pre_s=self.pre_s, post_s=self.post_s, incidents=done)


def trip_score(events, minutes):
    """100 minus weighted interventions per 10 minutes, clamped to [0, 100].
       events: iterable of Level values (or ints) raised during the trip."""
    w = {Level.ADVISORY: 0.5, Level.WARNING: 2.0, Level.CRITICAL: 6.0, Level.EMERGENCY: 25.0}
    pen = sum(w.get(Level(int(e)), 0.0) for e in events)
    return float(max(0.0, min(100.0, 100.0 - pen * 10.0 / max(minutes, 1.0))))


def driver_alpha(alpha, drowsiness, floor=0.2):
    """Miscoverage target adapted to driver state: score 0 -> alpha, score 100 -> floor x alpha.
       Smaller alpha means larger conformal risk discs and earlier advisories."""
    k = 1.0 - (1.0 - floor) * min(max(drowsiness, 0.0), 100.0) / 100.0
    return alpha * k
