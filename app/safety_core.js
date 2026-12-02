/* ConfPark safety core: driver monitor, alert manager, SOS, black box, trip score.
   Pure logic, no DOM. A line-by-line port of drowsiness.py and safety.py; tests/test_parity.py checks both give the same output.
   Loaded before app.js in the app, and require()-able from Node. */
(function (root) {
'use strict';
const LEVELS = ['ALERT', 'CAUTION', 'DROWSY', 'CRITICAL'];
const L = { NONE: 0, ADVISORY: 1, WARNING: 2, CRITICAL: 3, EMERGENCY: 4 };
const LNAME = ['NONE', 'ADVISORY', 'WARNING', 'CRITICAL', 'EMERGENCY'];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function percentile(a, q) { const s = a.slice().sort((x, y) => x - y), k = (s.length - 1) * q / 100, f = Math.floor(k), c = Math.min(f + 1, s.length - 1); return s[f] + (s[c] - s[f]) * (k - f); }
function median(a) { return percentile(a, 50); }

const PARAMS = { calib_s: 20, close_ratio: 0.5, perclos_win: 60, perclos_full: 0.25, blink_max: 0.8, close_drowsy: 1.0, close_critical: 2.0,
  mar_yawn: 0.6, yawn_min_s: 1.2, yawn_win: 300, pitch_nod: 0.06, nod_win: 120, face_lost_warn: 2, face_lost_crit: 6, t_caution: 25, t_drowsy: 50, t_critical: 75 };

/* ---- landmark geometry (MediaPipe Face Mesh, 478 points; lm[i] = {x, y}) ---- */
const R_EYE = [33, 160, 158, 133, 153, 144], L_EYE = [362, 385, 387, 263, 373, 380];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const earOf = p => (dist(p[1], p[5]) + dist(p[2], p[4])) / (2 * Math.max(dist(p[0], p[3]), 1e-9));
const earFromLandmarks = lm => 0.5 * (earOf(R_EYE.map(i => lm[i])) + earOf(L_EYE.map(i => lm[i])));
const marFromLandmarks = lm => dist(lm[13], lm[14]) / Math.max(dist(lm[78], lm[308]), 1e-9);
const pitchProxy = lm => (lm[1].y - lm[10].y) / Math.max(lm[152].y - lm[10].y, 1e-9);

class DriverMonitor {
  constructor(params) { this.p = Object.assign({}, PARAMS, params || {}); this.reset(); }
  reset() { this.t0 = null; this.base_ear = null; this.base_pitch = null; this._cal = []; this._calp = []; this.hist = []; this.blinks = []; this.yawn_ev = []; this.nod_ev = [];
    this._closed_since = null; this._yawn_since = null; this._yawn_counted = false; this._nod_state = false; this._face_lost_since = null; this.last = null; }
  softReset() { const b = this.base_ear, bp = this.base_pitch; this.reset(); this.base_ear = b; this.base_pitch = bp; }   // keep the personal baseline, clear the history (UI only)
  update(t, ear, mar, pitch, face) {
    const p = this.p; if (face === undefined) face = true; if (mar === undefined) mar = null; if (pitch === undefined) pitch = null;
    if (this.t0 === null) this.t0 = t;
    const s = { t, level: 'ALERT', score: 0, perclos: 0, blink_rate: 0, blink_dur: 0, closure_s: 0, yawns: 0, nods: 0, face_lost_s: 0, calibrating: true, distracted: false, reasons: [] };
    const R = s.reasons;
    if (!face || ear === null || ear === undefined) { if (this._face_lost_since === null) this._face_lost_since = t; s.face_lost_s = t - this._face_lost_since; this._closed_since = null; ear = null; }
    else this._face_lost_since = null;
    s.calibrating = this.base_ear === null;
    if (ear !== null && this.base_ear === null) {
      this._cal.push(ear); if (pitch !== null) this._calp.push(pitch);
      if (t - this.t0 >= p.calib_s && this._cal.length >= 10) { this.base_ear = percentile(this._cal, 75); this.base_pitch = this._calp.length ? median(this._calp) : null; s.calibrating = false; }
    }
    let closed = false;
    if (ear !== null && this.base_ear !== null) {
      closed = ear < p.close_ratio * this.base_ear;
      if (closed) { if (this._closed_since === null) this._closed_since = t; }
      else if (this._closed_since !== null) { const d = t - this._closed_since; if (d >= 0.05 && d <= p.blink_max) this.blinks.push([t, d]); this._closed_since = null; }
      s.closure_s = this._closed_since !== null ? t - this._closed_since : 0;
      this.hist.push([t, closed]);
    }
    while (this.hist.length && t - this.hist[0][0] > p.perclos_win) this.hist.shift();
    while (this.blinks.length && t - this.blinks[0][0] > p.perclos_win) this.blinks.shift();
    if (mar !== null && ear !== null) {
      if (mar > p.mar_yawn) { if (this._yawn_since === null) this._yawn_since = t; if (!this._yawn_counted && t - this._yawn_since >= p.yawn_min_s) { this.yawn_ev.push(t); this._yawn_counted = true; } }
      else { this._yawn_since = null; this._yawn_counted = false; }
    }
    while (this.yawn_ev.length && t - this.yawn_ev[0] > p.yawn_win) this.yawn_ev.shift();
    if (pitch !== null && this.base_pitch !== null && ear !== null) { const dropped = pitch - this.base_pitch > p.pitch_nod; if (dropped && !this._nod_state) this.nod_ev.push(t); this._nod_state = dropped; }
    while (this.nod_ev.length && t - this.nod_ev[0] > p.nod_win) this.nod_ev.shift();
    let win = 0;
    if (this.hist.length) { const span = Math.max(this.hist[this.hist.length - 1][0] - this.hist[0][0], 1e-6); let nc = 0; for (const h of this.hist) if (h[1]) nc++; s.perclos = nc / this.hist.length; win = Math.min(span, p.perclos_win); }
    if (this.blinks.length) { s.blink_dur = this.blinks.reduce((a, b) => a + b[1], 0) / this.blinks.length; s.blink_rate = this.blinks.length * 60 / Math.max(Math.min(win, p.perclos_win), 10); }
    s.yawns = this.yawn_ev.length; s.nods = this.nod_ev.length;
    const conf_p = Math.min(1, win / 20), conf_b = Math.min(1, this.blinks.length / 4);
    const c_p = conf_p * Math.min(1, s.perclos / p.perclos_full), c_d = conf_b * Math.min(1, Math.max(0, (s.blink_dur - 0.25) / 0.3));
    const c_y = Math.min(1, s.yawns / 3), c_h = Math.min(1, s.nods / 3);
    let score = 100 * (0.5 * c_p + 0.2 * c_d + 0.15 * c_y + 0.15 * c_h);
    if (c_p > 0.2) R.push('PERCLOS ' + Math.round(100 * s.perclos) + '%');
    if (c_d > 0.3) R.push('slow blinks (' + s.blink_dur.toFixed(2) + ' s)');
    if (s.yawns) R.push(s.yawns + ' yawn(s)'); if (s.nods) R.push(s.nods + ' head nod(s)');
    let floor = 0;
    if (s.closure_s >= p.close_critical) { floor = p.t_critical; R.push('eyes closed ' + s.closure_s.toFixed(1) + ' s (micro-sleep)'); }
    else if (s.closure_s >= p.close_drowsy) { floor = p.t_drowsy; R.push('eyes closed ' + s.closure_s.toFixed(1) + ' s'); }
    score = Math.max(score, floor);
    if (s.face_lost_s >= p.face_lost_crit) { score = Math.max(score, p.t_critical); R.push('no driver visible for ' + Math.round(s.face_lost_s) + ' s'); }
    else if (s.face_lost_s >= p.face_lost_warn) { s.distracted = true; score = Math.max(score, p.t_caution + 1); R.push('driver not looking ahead (' + Math.round(s.face_lost_s) + ' s)'); }
    if (s.calibrating) { score = 0; R.length = 0; if (s.face_lost_s >= p.face_lost_warn) { s.distracted = true; score = p.t_caution + 1; R.push('driver not looking ahead (' + Math.round(s.face_lost_s) + ' s)'); } if (s.face_lost_s >= p.face_lost_crit) score = p.t_critical; }
    s.score = Math.min(100, score);
    s.level = s.score >= p.t_critical ? 'CRITICAL' : s.score >= p.t_drowsy ? 'DROWSY' : s.score >= p.t_caution ? 'CAUTION' : 'ALERT';
    this.last = s; return s;
  }
}

/* ---- alarm patterns and manager ---- */
const PATTERNS = [
  { name: 'none', freq: 0, beep_ms: 0, gap_ms: 0, vibrate: [], voice: null },
  { name: 'chime', freq: 660, beep_ms: 140, gap_ms: 0, vibrate: [], voice: null },
  { name: 'warning', freq: 880, beep_ms: 180, gap_ms: 420, vibrate: [120], voice: 'Caution' },
  { name: 'critical', freq: 1100, beep_ms: 140, gap_ms: 110, vibrate: [250, 100, 250], voice: 'Brake' },
  { name: 'siren', freq: 1000, beep_ms: 300, gap_ms: 0, vibrate: [500, 150, 500, 150, 500], voice: 'Emergency. Sending S O S' }];
function ttcLevel(ttc, stop) { if (stop === undefined) stop = 1.2; if (ttc === null || ttc === undefined || !isFinite(ttc)) return L.NONE; if (ttc <= stop) return L.CRITICAL; if (ttc <= 2.5) return L.WARNING; if (ttc <= 4) return L.ADVISORY; return L.NONE; }
const ADV = { GO: L.NONE, SLOW: L.ADVISORY, BRAKE: L.CRITICAL }, DRV = { ALERT: L.NONE, CAUTION: L.ADVISORY, DROWSY: L.WARNING, CRITICAL: L.CRITICAL };
class AlertManager {
  constructor(o) { o = o || {}; this.hold = o.hold ?? 1.5; this.drowsy_escalate = o.drowsy_escalate ?? 8; this.critical_escalate = o.critical_escalate ?? 10; this.stop_time = o.stop_time ?? 1.2;
    this.level = L.NONE; this.source = ''; this.message = ''; this._since = {}; this._lowered = null; this._ack = -1e9; this.log = []; }
  acknowledge(t) { this._ack = t; this._since = {}; }
  _driver(t, drv) {
    if (!drv) return [L.NONE, '']; const base = DRV[drv];
    for (const k of Object.keys(this._since)) if (k !== drv) delete this._since[k];
    if (base >= L.WARNING) {
      if (!(drv in this._since)) this._since[drv] = Math.max(t, this._ack);
      const held = t - Math.max(this._since[drv], this._ack);
      if (drv === 'DROWSY' && held >= this.drowsy_escalate) return [L.CRITICAL, 'driver drowsy and not responding for ' + Math.round(held) + ' s'];
      if (drv === 'CRITICAL' && held >= this.critical_escalate) return [L.EMERGENCY, 'driver unresponsive for ' + Math.round(held) + ' s'];
    } else this._since = {};
    return [base, { CAUTION: 'Early signs of fatigue', DROWSY: 'Driver drowsy: take a break', CRITICAL: 'Driver asleep or absent' }[drv] || ''];
  }
  update(t, o) {
    o = o || {}; const front = o.front || 'GO', rear = o.rear || 'GO', gear = o.gear || 'D', ttc = o.ttc ?? null, driver = o.driver || null, crash = !!o.crash;
    const c = [], prim = gear !== 'R' ? front : rear, other = gear !== 'R' ? rear : front, lp = ADV[prim];
    if (lp) c.push([lp, gear === 'R' ? 'rear cross-traffic' : 'forward', (gear === 'R' ? 'Rear' : 'Front') + ': ' + prim]);
    const lo = other === 'BRAKE' ? Math.min(ADV[other], L.ADVISORY) : ADV[other]; if (lo) c.push([lo, gear !== 'R' ? 'side/rear' : 'front', (gear === 'R' ? 'Front' : 'Rear') + ': ' + other]);
    const lt = ttcLevel(ttc, this.stop_time); if (lt) c.push([lt, 'ttc', 'Conflict in ' + ttc.toFixed(1) + ' s']);
    const [ld, md] = this._driver(t, driver); if (ld) c.push([ld, 'driver', md]);
    if (crash) c.push([L.EMERGENCY, 'crash', 'Impact detected']);
    let nw = c.length ? c[0] : [L.NONE, '', '']; for (const x of c) if (x[0] > nw[0]) nw = x;
    if (nw[0] >= this.level) { this._lowered = null; if (nw[0] > this.level || nw[1] !== this.source) this.log.push([Math.round(t * 100) / 100, nw[0], nw[1], nw[2]]); this.level = nw[0]; this.source = nw[1]; this.message = nw[2]; }
    else { if (this._lowered === null) this._lowered = t; if (t - this._lowered >= this.hold) { this.level = nw[0]; this.source = nw[1]; this.message = nw[2]; this._lowered = null; this.log.push([Math.round(t * 100) / 100, nw[0], nw[1], nw[2]]); } }
    return { level: this.level, source: this.source, message: this.message };
  }
  pattern() { return PATTERNS[this.level]; }
}

/* ---- SOS ---- */
const mapLink = (lat, lon) => 'https://maps.google.com/?q=' + lat.toFixed(5) + ',' + lon.toFixed(5);
function composeSos(o) {
  const when = o.when || new Date().toLocaleString('sv').slice(0, 16), name = o.name || 'Driver', max = o.max_len || 320;
  const loc = o.lat != null && o.lon != null ? mapLink(o.lat, o.lon) : 'location unavailable';
  const parts = ['SOS from ' + name + '.', o.reason + '.', 'Time ' + when + '.']; if (o.vehicle) parts.push('Vehicle ' + o.vehicle + '.'); if (o.driver_state) parts.push('Driver state: ' + o.driver_state + '.');
  parts.push('Location: ' + loc, 'Please call or send help. Emergency number: 112.');
  let text = parts.join(' '); if (text.length > max) text = [parts[0], parts[1], parts[2], parts[parts.length - 2], parts[parts.length - 1]].join(' ');
  return text;
}
function sosLinks(text, phone, email) { const q = encodeURIComponent(text), d = (phone || '').replace(/\D/g, ''); return { sms: 'sms:' + (phone || '') + '?body=' + q, whatsapp: 'https://wa.me/' + d + '?text=' + q, mailto: 'mailto:' + (email || '') + '?subject=SOS&body=' + q, call: 'tel:112' }; }

/* ---- black box, score, adaptive alpha ---- */
class BlackBox {
  constructor(hz, pre, post) { this.hz = hz || 5; this.pre_s = pre || 30; this.post_s = post || 10; this.buf = []; this.incidents = []; this._a = null; }
  record(t, snap) { const row = Object.assign({ t: Math.round(t * 100) / 100 }, snap); this.buf.push(row); if (this.buf.length > this.hz * this.pre_s) this.buf.shift();
    if (this._a) { this._a.post.push(row); if (t - this._a.t >= this.post_s) { this.incidents.push(this._a); this._a = null; } } }
  trigger(t, reason, severity) { if (!this._a) this._a = { t, reason, severity: severity || 'critical', pre: this.buf.slice(), post: [] }; return this._a; }
  report() { return { version: 1, pre_s: this.pre_s, post_s: this.post_s, incidents: this.incidents.concat(this._a ? [this._a] : []) }; }
}
function tripScore(events, minutes) { const w = [0, 0.5, 2, 6, 25]; let pen = 0; for (const e of events) pen += w[e] || 0; return clamp(100 - pen * 10 / Math.max(minutes, 1), 0, 100); }
function driverAlpha(alpha, drowsiness, floor) { if (floor === undefined) floor = 0.2; return alpha * (1 - (1 - floor) * clamp(drowsiness, 0, 100) / 100); }

/* ---- simulated driver (used by the demo when there is no camera) ---- */
class SimDriver {
  constructor(seed) { this.s = seed || 7; this.set('alert'); }
  rnd() { this.s = (this.s * 1664525 + 1013904223) >>> 0; return this.s / 4294967296; }
  set(kind) { this.kind = kind; this.t0 = null; this.blinkAt = 3; this.blinkUntil = -1; this.base = 0.30; this.yawnAt = -1; }
  sample(t) {
    if (this.t0 === null) this.t0 = t; const k = this.kind, el = t - this.t0, noise = (this.rnd() - 0.5) * 0.016;
    let ear = this.base + noise, mar = 0.12 + (this.rnd() - 0.5) * 0.02, pitch = 0.5 + (this.rnd() - 0.5) * 0.008, face = true;
    const fat = k === 'drowsy' ? clamp(el / 60, 0, 1) : 0;
    if (t >= this.blinkAt) { const d = k === 'drowsy' ? 0.3 + 0.7 * fat + this.rnd() * 0.15 : 0.15 + this.rnd() * 0.15; this.blinkUntil = t + d; this.blinkAt = t + d + 1 + (-Math.log(1 - this.rnd()) * (k === 'drowsy' ? 3.5 - 2 * fat : 4)); }
    if (t < this.blinkUntil) ear = this.base * 0.25 + noise * 0.4;
    if (k === 'drowsy' && fat > 0.3 && Math.sin(el * 0.21) > 0.93) pitch = 0.6;
    if (k === 'drowsy' && fat > 0.2 && (el % 23) < 2.4) mar = 0.75;
    if (k === 'microsleep' && el % 14 > 2 && el % 14 < 4.8) ear = this.base * 0.2 + noise * 0.3;
    if (k === 'yawning') { if (this.yawnAt < 0 || t > this.yawnAt + 5) this.yawnAt = t + 1; if (t > this.yawnAt && t < this.yawnAt + 2.4) mar = 0.75; }
    if (k === 'away') face = false;
    return { ear: Math.max(0.02, ear), mar: Math.max(0.02, mar), pitch, face };
  }
}

const api = { PARAMS, LEVELS, L, LNAME, PATTERNS, DriverMonitor, AlertManager, ttcLevel, composeSos, sosLinks, mapLink, BlackBox, tripScore, driverAlpha, SimDriver, earFromLandmarks, marFromLandmarks, pitchProxy, percentile };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SafetyCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
