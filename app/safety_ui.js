/* ============================== safety: alarms, driver monitor, SOS ============================== */
/* Included into app.js by build_app.py at the SAFETY_UI marker. Logic lives in safety_core.js (shared with Python). */
const SC = window.SafetyCore;
const SDEF = { armed: true, sound: true, vol: 0.5, voice: true, vibrate: true, flash: true, sosSecs: 10, autoUnresp: true, autoCrash: true, motion: false, adaptDriver: true, name: '', vehicle: '',
  contacts: [{ n: '', p: '' }, { n: '', p: '' }, { n: '', p: '' }] };
const SCFG = Object.assign({}, SDEF, store.get('safe', {}));
const saveS = () => store.set('safe', SCFG);
const LNAMES = ['OK', 'ADVISORY', 'WARNING', 'CRITICAL', 'EMERGENCY'];
const LVLCOL = ['--good', '--ac', '--warn', '--bad', '--bad'];
const DRVCOL = { ALERT: '--good', CAUTION: '--ac', DROWSY: '--warn', CRITICAL: '--bad' };
const SAFE = { am: new SC.AlertManager(), mon: new SC.DriverMonitor({ calib_s: 6 }), sim: new SC.SimDriver(), bb: new SC.BlackBox(5, 30, 10), scen: 'alert', src: 'sim', speed: 1,
  t: 0, tSim: 0, tAl: 0, tBB: 0, lastMs: 0, drv: null, samp: null, ear: [], events: [], levels: [], t0: Date.now(), alphaScale: 1, crashUntil: 0, loc: null, locErr: '', sos: null,
  cur: { level: 0, source: '', message: '' }, cam: null, lastUi: 0, built: false, demo: false };
const ASCALE = () => (SCFG.adaptDriver ? SAFE.alphaScale : 1);

/* ---- alarm audio: WebAudio tones, speech, vibration ---- */
const Alarm = {
  ctx: null, master: null, timer: null, lvl: 0, forced: false,
  ensure() { if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return true; } try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; this.ctx = new C(); this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination); return true; } catch (e) { return false; } },
  beep(freq, ms, type, k) { if (!this.ensure()) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime, v = SCFG.vol * (k || 1), d = ms / 1000; o.type = type || 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.setValueAtTime(v, t + Math.max(0.011, d - 0.02)); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + d + 0.03); },
  stop() { clearInterval(this.timer); this.timer = null; this.lvl = 0; try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* ignore */ } },
  set(level) {
    if (this.forced || level === this.lvl) return; this.stop(); this.lvl = level; if (!SCFG.sound || !SCFG.armed || level === 0) return; const p = SC.PATTERNS[level];
    if (level === 1) { this.beep(p.freq, p.beep_ms); setTimeout(() => this.beep(p.freq * 1.26, p.beep_ms), 170); return; }
    if (level === 4) { let hi = false; const go = () => { hi = !hi; this.beep(hi ? 1250 : 800, 300, 'sawtooth', 0.55); }; go(); this.timer = setInterval(go, 300); return; }
    const go = () => this.beep(p.freq, p.beep_ms, level === 3 ? 'square' : 'sine', level === 3 ? 0.55 : 1); go(); this.timer = setInterval(go, p.beep_ms + p.gap_ms);
  },
  test(level) { this.forced = false; this.lvl = -1; this.set(level); this.forced = true; clearTimeout(this._tt); this._tt = setTimeout(() => { this.forced = false; this.stop(); this.set(SAFE.cur.level); }, 2300); },
  speak(text) { if (!SCFG.voice || !SCFG.sound || !text) return; try { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = 1.05; u.volume = SCFG.vol; speechSynthesis.speak(u); } catch (e) { /* ignore */ } },
  vibrate(pat) { try { if (SCFG.vibrate && pat && pat.length && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(pat); } catch (e) { /* ignore */ } }
};

/* ---- one step of the driver monitor ---- */
function drvStep(t, s) {
  const st = SAFE.mon.update(t, s.ear, s.mar, s.pitch, s.face); SAFE.drv = st; SAFE.samp = s; SAFE.ear.push([t, s.face ? s.ear : null]);
  while (SAFE.ear.length && t - SAFE.ear[0][0] > 15) SAFE.ear.shift();
  SAFE.alphaScale = SC.driverAlpha(1, st.calibrating ? 0 : st.score);
}
function camStep(nowMs) {
  const c = SAFE.cam; if (!c || !c.lm || !c.v.videoWidth || nowMs - c.last < 60) return; c.last = nowMs;
  try {
    const r = c.lm.detectForVideo(c.v, nowMs), w = c.v.videoWidth, h = c.v.videoHeight;
    if (r && r.faceLandmarks && r.faceLandmarks.length) { const lm = r.faceLandmarks[0].map(p => ({ x: p.x * w, y: p.y * h })); drvStep(SAFE.t, { ear: SC.earFromLandmarks(lm), mar: SC.marFromLandmarks(lm), pitch: SC.pitchProxy(lm), face: true }); }
    else drvStep(SAFE.t, { ear: null, mar: null, pitch: null, face: false });
  } catch (e) { /* skip a bad frame */ }
}

/* ---- main tick (runs on every page) ---- */
function safeTick(nowMs) {
  const dt = (nowMs - SAFE.lastMs) / 1000; SAFE.lastMs = nowMs; if (!(dt > 0) || dt > 1) return;
  SAFE.t += dt * (SAFE.src === 'sim' ? SAFE.speed : 1);
  if (SAFE.src === 'sim') { let n = 0; while (SAFE.tSim + 1 / 15 <= SAFE.t && n++ < 200) { SAFE.tSim += 1 / 15; drvStep(SAFE.tSim, SAFE.sim.sample(SAFE.tSim)); } }
  else camStep(nowMs);
  if (SAFE.t - SAFE.tAl >= 0.1) {
    SAFE.tAl = SAFE.t;
    if (!SCFG.armed) { if (SAFE.cur.level) onAlert({ level: 0, source: '', message: '' }); }
    else {
      const live = k => { const c = CAMS[k]; return c && c.kind && c.playing ? c.res(c.t) : null; }, f = live('front'), r = live('rear'), pr = CFG.gear === 'R' ? r : f;
      const drv = SAFE.drv && (!SAFE.drv.calibrating || SAFE.drv.level !== 'ALERT') ? SAFE.drv.level : null;
      onAlert(SAFE.am.update(SAFE.t, { front: f ? f.state : 'GO', rear: r ? r.state : 'GO', gear: CFG.gear, ttc: pr && pr.ttc != null ? pr.ttc : null, driver: drv, crash: SAFE.t < SAFE.crashUntil }));
    }
  }
  if (SAFE.t - SAFE.tBB >= 0.2 && SAFE.drv) { SAFE.tBB = SAFE.t; SAFE.bb.record(SAFE.t, { ear: SAFE.samp && SAFE.samp.ear != null ? +SAFE.samp.ear.toFixed(3) : null, score: +SAFE.drv.score.toFixed(1), driver: SAFE.drv.level, alert: SAFE.cur.level, why: SAFE.cur.source, gear: CFG.gear }); }
  if (SAFE.sos) sosTick();
  if (curView === 'safety' && nowMs - SAFE.lastUi > 120) { SAFE.lastUi = nowMs; safeUI(nowMs); }
}

function onAlert(a) {
  const prev = SAFE.cur; if (a.level === prev.level && a.message === prev.message) return; SAFE.cur = { level: a.level, source: a.source, message: a.message };
  if (a.level > prev.level) {
    SAFE.events.unshift({ at: Date.now(), level: a.level, src: a.source, msg: a.message }); if (SAFE.events.length > 200) SAFE.events.pop(); SAFE.levels.push(a.level);
    if (a.level >= 3) SAFE.bb.trigger(SAFE.t, a.message, LNAMES[a.level].toLowerCase());
    const p = SC.PATTERNS[a.level]; Alarm.vibrate(p.vibrate);
    if (a.level >= 2) Alarm.speak(a.source === 'driver' && a.level < 4 ? 'Driver alert. Please take a break.' : p.voice);
    if (a.level === 4 && !SAFE.sos && ((a.source === 'driver' && SCFG.autoUnresp) || (a.source === 'crash' && SCFG.autoCrash))) startSos(a.message, true);
  }
  if (a.level !== prev.level) Alarm.set(a.level);
  paintAlert();
}
function paintAlert() {
  const a = SAFE.cur, bar = $('#alertBar'), chip = $('#safeChip'); if (!bar) return;
  document.body.dataset.alert = a.level;
  chip.className = 'chip ' + (a.level >= 3 ? 'bad' : a.level === 2 ? 'warn' : a.level === 1 ? 'ac' : 'good'); chip.innerHTML = `${ico('shield', 14)}<span>${SCFG.armed ? (a.level ? LNAMES[a.level] : 'Safety OK') : 'Safety off'}</span>`;
  $('#muteBtn').innerHTML = ico(SCFG.sound ? 'bell' : 'bellx', 18); $('#muteBtn').title = SCFG.sound ? 'Mute alarm sounds' : 'Unmute alarm sounds';
  if (a.level < 2) { bar.hidden = true; return; }
  const drv = a.source === 'driver' && a.level < 4;
  bar.hidden = false; bar.className = 'alertbar L' + a.level + (SCFG.flash && !CFG.reduceMotion ? ' flash' : '');
  bar.innerHTML = `<b>${LNAMES[a.level]}</b><span>${esc(a.message)}</span><span class="sp"></span>${drv ? '<button class="btn sm" id="abAck">I\'m awake</button>' : ''}${a.level === 4 ? '<button class="btn sm" id="abOk">I\'m OK: cancel</button>' : ''}<button class="btn sm" id="abSos">SOS</button>`;
  const ack = $('#abAck'); if (ack) ack.onclick = ackDriver; const ok = $('#abOk'); if (ok) ok.onclick = cancelAll; $('#abSos').onclick = () => startSos('Manual SOS', false);
}
function ackDriver() { SAFE.am.acknowledge(SAFE.t); toast('Acknowledged. Escalation timer restarted.', 'good'); }
function cancelAll() { SAFE.crashUntil = 0; SAFE.am.acknowledge(SAFE.t); if (SAFE.sos) cancelSos(); toast('Cancelled. Stay safe.', 'good'); }

/* ---- SOS ---- */
function getLoc() { try { if (!navigator.geolocation) { SAFE.locErr = 'not supported'; return; } navigator.geolocation.getCurrentPosition(p => { SAFE.loc = { lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy, at: Date.now() }; SAFE.locErr = ''; }, e => { SAFE.locErr = e.message || 'denied'; }, { timeout: 5000, maximumAge: 60000 }); } catch (e) { SAFE.locErr = 'unavailable'; } }
const sosText = reason => SC.composeSos({ reason, name: SCFG.name || 'Driver', vehicle: SCFG.vehicle, lat: SAFE.loc ? SAFE.loc.lat : null, lon: SAFE.loc ? SAFE.loc.lon : null, driver_state: SAFE.drv && !SAFE.drv.calibrating ? SAFE.drv.level : '' });
const sosContacts = () => SCFG.contacts.filter(c => c.p.trim());
function startSos(reason, auto) {
  if (SAFE.sos && SAFE.sos.state === 'pending') return; getLoc(); Alarm.ensure();
  SAFE.sos = { state: 'pending', t0: performance.now(), secs: SCFG.sosSecs, reason, auto: !!auto };
  SAFE.bb.trigger(SAFE.t, 'SOS: ' + reason, 'emergency'); SAFE.events.unshift({ at: Date.now(), level: 4, src: 'sos', msg: 'SOS countdown started: ' + reason });
  if (!Alarm.forced) { Alarm.lvl = -1; Alarm.set(4); }
  $('#sosOv').hidden = false; sosPaint(); const cb = $('#sosCancel'); if (cb) cb.focus();
}
function sosTick() { const s = SAFE.sos; if (s.state === 'pending') { if (performance.now() - s.t0 >= s.secs * 1000) sosFinish(); else sosPaint(); } }
function sosPaint() {
  const s = SAFE.sos; if (!s || s.state !== 'pending') return; const box = $('#sosBox'), rem = Math.max(0, s.secs - (performance.now() - s.t0) / 1000), n = sosContacts().length;
  $('#sosNum').textContent = Math.ceil(rem);
  if (box.dataset.mode !== 'pending') {                       // build the buttons once, so a click is never lost to a re-render
    box.dataset.mode = 'pending'; box.className = 'sosbox pending'; $('#sosSub').textContent = n ? `Preparing the message for ${n} contact${n > 1 ? 's' : ''} unless you cancel.` : 'No emergency contacts are saved. You can still call 112 when the countdown ends.';
    $('#sosMsg').textContent = sosText(s.reason); $('#sosBtns').innerHTML = `<button class="btn pri big" id="sosCancel">I'm OK: cancel</button><button class="btn big" id="sosNow">Send now</button>`; $('#sosCancel').onclick = cancelSos; $('#sosNow').onclick = sosFinish;
  }
}
function sosFinish() {
  const s = SAFE.sos; if (!s || s.state !== 'pending') return; s.state = 'ready'; $('#sosBox').dataset.mode = 'ready'; Alarm.stop(); const text = sosText(s.reason), cs = sosContacts();
  SAFE.events.unshift({ at: Date.now(), level: 4, src: 'sos', msg: `SOS message prepared for ${cs.length} contact(s)` });
  const links = cs.map(c => { const L = SC.sosLinks(text, c.p, ''); return `<div class="row"><b style="min-width:90px">${esc(c.n || c.p)}</b><a class="btn sm" href="${L.sms}">Text</a><a class="btn sm" href="${L.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></div>`; }).join('');
  $('#sosNum').textContent = '✓'; $('#sosSub').innerHTML = 'Your browser cannot send a text by itself. Tap a button to open the message, then press Send.'; $('#sosMsg').textContent = text; $('#sosBox').className = 'sosbox ready';
  $('#sosBtns').innerHTML = `${links || '<p class="sub">No contacts saved.</p>'}<div class="row" style="margin-top:8px"><a class="btn pri big" href="tel:112">Call 112</a>${navigator.share ? '<button class="btn" id="sosShare">Share…</button>' : ''}<button class="btn" id="sosCopy">Copy message</button><button class="btn" id="sosClose">Close</button></div>`;
  $('#sosCopy').onclick = () => copyText(text); const sh = $('#sosShare'); if (sh) sh.onclick = () => navigator.share({ text }).catch(() => { }); $('#sosClose').onclick = closeSos;
}
function endDemo() { if (!SAFE.demo) return; SAFE.demo = false; SAFE.scen = 'alert'; SAFE.sim.set('alert'); SAFE.mon.softReset(); SAFE.speed = 1; SAFE.ear = []; safeBuildState(); }
function cancelSos() { const s = SAFE.sos; if (!s) return; endDemo(); s.state = 'cancelled'; SAFE.events.unshift({ at: Date.now(), level: 0, src: 'sos', msg: 'SOS cancelled by the driver' }); SAFE.crashUntil = 0; SAFE.am.acknowledge(SAFE.t); closeSos(); }
function closeSos() { $('#sosBox').dataset.mode = ''; endDemo(); SAFE.am.acknowledge(SAFE.t); SAFE.sos = null; $('#sosOv').hidden = true; Alarm.forced = false; Alarm.stop(); Alarm.set(SAFE.cur.level); }

/* ---- webcam driver source (experimental: needs internet for the face model) ---- */
async function camStart() {
  const btn = $('#camBtn'); if (btn) btn.disabled = true;
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('camera API unavailable');
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } }), v = $('#camV'); v.srcObject = stream; await v.play();
    toast('Loading the face model (needs internet, about 4 MB)…'); const B = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
    const vision = await import(B + '/vision_bundle.mjs'), fs = await vision.FilesetResolver.forVisionTasks(B + '/wasm');
    const lm = await vision.FaceLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task' }, runningMode: 'VIDEO', numFaces: 1 });
    SAFE.cam = { v, lm, stream, last: 0 }; SAFE.src = 'cam'; SAFE.mon = new SC.DriverMonitor({ calib_s: 20 }); SAFE.drv = null; SAFE.ear = []; toast('Camera on. Look straight ahead with eyes open for 20 s to calibrate.', 'good', 5000);
  } catch (e) { camStop(true); toast('Webcam mode unavailable here: ' + (e.message || e) + '. Using the simulated driver.', 'warn', 5000); }
  if (btn) btn.disabled = false; safeBuildState();
}
function camStop(quiet) { const c = SAFE.cam; if (c && c.stream) c.stream.getTracks().forEach(t => t.stop()); const v = $('#camV'); if (v) v.srcObject = null; SAFE.cam = null; if (SAFE.src === 'cam' || !quiet) { SAFE.src = 'sim'; SAFE.mon = new SC.DriverMonitor({ calib_s: 6 }); SAFE.tSim = SAFE.t; SAFE.drv = null; SAFE.ear = []; SAFE.sim.set(SAFE.scen); } safeBuildState(); }

/* ---- phone crash detection (experimental, off by default) ---- */
let motionH = null;
async function motionSet(on) {
  if (motionH) { removeEventListener('devicemotion', motionH); motionH = null; }
  if (!on) return;
  try { if (window.DeviceMotionEvent && DeviceMotionEvent.requestPermission) { const r = await DeviceMotionEvent.requestPermission(); if (r !== 'granted') throw new Error('permission denied'); } if (!('DeviceMotionEvent' in window)) throw new Error('no motion sensor'); } catch (e) { SCFG.motion = false; saveS(); toast('Crash detection unavailable: ' + e.message, 'warn'); safeBuildState(); return; }
  motionH = e => { const a = e.accelerationIncludingGravity; if (!a) return; const g = Math.hypot(a.x || 0, a.y || 0, a.z || 0) / 9.81; if (g > 4) SAFE.crashUntil = SAFE.t + 3; }; addEventListener('devicemotion', motionH);
}

/* ---- Safety view ---- */
const SCEN = [['alert', 'Alert'], ['drowsy', 'Getting drowsy'], ['microsleep', 'Micro-sleep'], ['yawning', 'Yawning'], ['away', 'Looks away']];
const LADDER = [[1, 'Advisory', 'One soft chime. SLOW advisory, a conflict within 4 s, or early signs of fatigue.'], [2, 'Warning', 'Beeps and a voice prompt. Conflict within 2.5 s, or a drowsy driver.'], [3, 'Critical', 'Fast beeps, voice and vibration. BRAKE advisory, conflict within the stop time, or a drowsy driver who does not respond.'], [4, 'Emergency', 'Siren, then the SOS countdown. A crash, or a driver who stays unresponsive.']];
function renderSafety() {
  const v = $('#v-safety'); if (SAFE.built) { safeBuildState(); safeUI(performance.now(), true); return; } SAFE.built = true;
  const pa = (D.pareto && D.pareto.aci) || [], a5 = pa.find(r => r[0] === 0.05), a1 = pa.find(r => r[0] === 0.01);
  v.innerHTML = `
  <div class="grid g4" id="sKpis"><div class="kpi"><small>Alarm level</small><b id="kLvl">OK</b><div class="d" id="kLvlD">All clear</div></div><div class="kpi"><small>Driver state</small><b id="kDrv">–</b><div class="d" id="kDrvD"></div></div><div class="kpi"><small>Trip safety score</small><b id="kTrip">100</b><div class="d" id="kTripD"></div></div><div class="kpi"><small>Alerts this trip</small><b id="kEv">0</b><div class="d" id="kEvD"></div></div></div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card" id="drvCard"><div class="row"><h3>Driver monitor</h3><span class="sp"></span><span class="chip" id="drvSrc"></span></div>
      <p class="sub">Watches eyes, yawns, head nods and whether a face is visible. Thresholds adapt to the driver's own open-eye baseline.</p>
      <div class="drvwrap"><canvas id="faceCv"></canvas><video id="camV" muted playsinline hidden></video></div>
      <div class="row" style="margin:10px 0"><div class="seg" id="scenSeg" role="group" aria-label="Simulated driver behaviour">${SCEN.map(s => `<button data-s="${s[0]}">${s[1]}</button>`).join('')}</div></div>
      <div class="row"><span class="sub" style="margin:0">Demo speed</span><div class="seg" id="spdSeg">${[1, 3, 6].map(x => `<button data-x="${x}">×${x}</button>`).join('')}</div><span class="sp"></span><button class="btn sm" id="camBtn" data-tip="Uses your webcam and a face-landmark model. Video never leaves your device. Needs internet to fetch the model and is experimental.">${ico('camera', 15)} Webcam (beta)</button><button class="btn sm pri" id="demoBtn">${ico('play', 15)} Emergency demo</button></div>
      <canvas id="earCv" style="width:100%;margin-top:12px"></canvas>
      <div class="meter" id="meter"><i></i></div><div class="meterl"><span>Alert</span><span>Caution</span><span>Drowsy</span><span>Critical</span></div>
      <div class="metrics" id="drvMetrics"></div><div class="sub" id="drvWhy" style="margin-top:8px"></div></div>
    <div class="card" id="alarmCard"><div class="row"><h3>Alarm system</h3><span class="sp"></span><label class="row" style="gap:8px"><span class="sub" style="margin:0">Armed</span><span class="sw"><input type="checkbox" data-a="armed"><i></i></span></label></div>
      <p class="sub">One alarm combines the front and rear camera advisories, time to conflict and the driver state. The highest level wins and drops only after 1.5 s, so it never flickers.</p>
      <div id="ladder">${LADDER.map(l => `<div class="lad" data-l="${l[0]}"><i style="background:var(${LVLCOL[l[0]]})"></i><div><b>${l[1]}</b><span>${l[2]}</span></div><button class="btn sm" data-test="${l[0]}">Test</button></div>`).join('')}</div>
      <div class="grid g2" style="margin-top:12px;gap:10px"><label class="f"><span class="fl"><span>Volume</span><b id="volV"></b></span><input type="range" min="0.05" max="1" step="0.05" data-a="vol"></label>
        <div class="f"><label class="row" style="gap:8px;justify-content:space-between"><span>Sound</span><span class="sw"><input type="checkbox" data-a="sound"><i></i></span></label><label class="row" style="gap:8px;justify-content:space-between"><span>Voice prompts</span><span class="sw"><input type="checkbox" data-a="voice"><i></i></span></label><label class="row" style="gap:8px;justify-content:space-between"><span>Vibration</span><span class="sw"><input type="checkbox" data-a="vibrate"><i></i></span></label><label class="row" style="gap:8px;justify-content:space-between"><span>Screen flash</span><span class="sw"><input type="checkbox" data-a="flash"><i></i></span></label></div></div>
      <div class="callout" style="margin-top:12px"><div><b>Escalation.</b> A drowsy driver who does not press <i>I'm awake</i> within 8 s moves to CRITICAL. An unresponsive driver moves to EMERGENCY after 10 s and the SOS countdown starts. Pressing the button restarts the clock.</div></div></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card" id="sosCard"><div class="row"><h3>SOS and emergency contacts</h3><span class="sp"></span><span class="chip" id="locChip"></span></div>
      <p class="sub">A 10 s countdown with a cancel button comes first, so a false alarm costs nothing. The message carries your name, the reason, the time and a map link.</p>
      <div class="grid g2" style="gap:10px"><label class="f"><span class="fl"><span>Your name</span></span><input type="text" data-p="name" placeholder="Name"></label><label class="f"><span class="fl"><span>Vehicle (optional)</span></span><input type="text" data-p="vehicle" placeholder="Make, colour, number"></label></div>
      <div id="contacts" style="margin-top:10px">${[0, 1, 2].map(i => `<div class="row ct"><input type="text" data-c="${i}n" placeholder="Contact ${i + 1} name" style="flex:1"><input type="tel" data-c="${i}p" placeholder="+91 98765 43210" style="flex:1"></div>`).join('')}</div>
      <div class="grid g2" style="margin-top:12px;gap:10px"><div class="f"><label class="row" style="justify-content:space-between"><span>Auto-SOS if driver unresponsive</span><span class="sw"><input type="checkbox" data-a="autoUnresp"><i></i></span></label><label class="row" style="justify-content:space-between"><span>Auto-SOS on crash</span><span class="sw"><input type="checkbox" data-a="autoCrash"><i></i></span></label><label class="row" style="justify-content:space-between"><span data-tip="Phone accelerometer above 4 g starts the SOS countdown. Experimental, can false-trigger on drops. The countdown always lets you cancel.">Phone crash detection (beta)</span><span class="sw"><input type="checkbox" data-a="motion"><i></i></span></label></div>
        <label class="f"><span class="fl"><span>Countdown</span><b id="secV"></b></span><input type="range" min="5" max="30" step="1" data-a="sosSecs"></label></div>
      <div class="row" style="margin-top:12px"><button class="btn sm" id="locBtn">${ico('zone', 15)} Get my location</button><button class="btn sm" id="crashBtn">Simulate crash</button><button class="btn sm" id="sosTest">Preview SOS</button><span class="sp"></span><button class="btn sm pri" id="sosBtn" style="background:var(--bad);color:#fff">SOS now</button></div>
      <pre class="sosprev" id="sosPrev"></pre>
      <p class="sub" style="margin-top:8px">A web page cannot send a text by itself: the buttons open your phone's messaging app with the text filled in. For fully automatic delivery use the Python backend (<code>safety.py</code>: webhook, Twilio or SMTP).</p></div>
    <div class="card"><div class="row"><h3>Event log and black box</h3><span class="sp"></span><button class="btn sm" id="bbExp">${ico('download', 15)} Incident report</button><button class="btn sm" id="evClr">${ico('trash', 15)} Clear</button></div>
      <p class="sub">Every alert is logged. Level 3 and above also freeze the last 30 s of driver and alarm data plus 10 s afterwards, like an aircraft flight recorder.</p>
      <div style="max-height:300px;overflow:auto"><table id="evTbl"></table></div></div>
  </div>
  <div class="card" id="envCard" style="margin-top:16px"><h3>Driver-aware risk envelope</h3>
    <p class="sub">When the driver is tired, reaction time grows, so the system widens its pedestrian risk discs. It does this by lowering the miss rate α that the conformal predictor targets, so the same calibration data gives larger radii.</p>
    <div class="row"><label class="row" style="gap:8px"><span class="sw"><input type="checkbox" data-a="adaptDriver"><i></i></span><span>Adapt the envelope to driver state</span></label><span class="sp"></span><div class="kpi" style="padding:10px 16px"><small>Miss rate α now</small><b id="envA" style="font-size:22px"></b></div></div>
    <p class="sub" style="margin-top:10px" id="envRef">${a5 && a1 ? `Reference from the benchmark sweep (no shield, ${D.pareto.n} episodes): α = 0.05 gave ${a5[1]}% collisions in ${a5[2]} s; α = 0.01 gave ${a1[1]}% in ${a1[2]} s. The collision gap is inside the confidence interval, so the clear effect is the cost: about ${(a1[2] - a5[2]).toFixed(1)} s more parking time. Whether this protects a real tired driver has not been tested.` : ''}</p></div>
  <details class="card" style="margin-top:16px"><summary><b>How the drowsiness detector works, and what it cannot do</b></summary>
    <p class="sub" style="margin-top:10px"><b>Eye aspect ratio (EAR)</b> is eyelid opening divided by eye width. It falls towards zero when the eye closes. <b>PERCLOS</b> is the share of the last minute with the eyes closed, and is the best-studied camera measure of sleepiness. The detector also tracks slow blinks (a normal blink lasts 0.1 to 0.4 s), yawns (mouth open for 1.2 s or more) and head nods. The first seconds set <b>your own</b> open-eye baseline, because one fixed EAR threshold does not fit every face. The cues are fused into a 0 to 100 score. Closing the eyes for 1 s forces at least DROWSY and 2 s forces CRITICAL. A missing face is DISTRACTED after 2 s and CRITICAL after 6 s.</p>
    <p class="sub"><b>Limits.</b> The thresholds are sensible defaults tested on synthetic signals, not validated on real drivers. Sunglasses, glare, a face turned away and night driving all hurt accuracy, and PERCLOS alone is known to miss some real-world drowsiness. The browser demo uses a simulated driver unless you enable the experimental webcam mode. It is a research prototype and not a certified driver monitoring system.</p></details>`;
  safeWire(); safeBuildState(); safeUI(performance.now(), true);
}
function safeWire() {
  const v = $('#v-safety');
  $$('[data-a]', v).forEach(el => { el.onchange = el.oninput = async () => { const k = el.dataset.a; SCFG[k] = el.type === 'checkbox' ? el.checked : +el.value; saveS(); if (k === 'motion') await motionSet(SCFG.motion); if (k === 'sound' || k === 'armed') { Alarm.lvl = -1; Alarm.set(SAFE.cur.level); } paintAlert(); safeBuildState(); }; });
  $$('[data-p]', v).forEach(el => { el.oninput = () => { SCFG[el.dataset.p] = el.value; saveS(); safePrev(); }; });
  $$('[data-c]', v).forEach(el => { el.oninput = () => { const k = el.dataset.c, i = +k[0], f = k[1]; SCFG.contacts[i][f] = el.value; saveS(); }; });
  $$('[data-s]', v).forEach(b => b.onclick = () => { if (SAFE.src !== 'sim' || (SAFE.drv && SAFE.drv.calibrating)) return; SAFE.demo = false; SAFE.scen = b.dataset.s; SAFE.sim.set(SAFE.scen); SAFE.mon.softReset(); SAFE.ear = []; safeBuildState(); });
  $$('[data-x]', v).forEach(b => b.onclick = () => { SAFE.speed = +b.dataset.x; safeBuildState(); });
  $$('[data-test]', v).forEach(b => b.onclick = () => { Alarm.ensure(); Alarm.test(+b.dataset.test); if (+b.dataset.test >= 2) Alarm.speak(SC.PATTERNS[+b.dataset.test].voice); });
  $('#camBtn').onclick = () => SAFE.cam ? camStop() : camStart(); $('#demoBtn').onclick = runDemo;
  $('#locBtn').onclick = () => { getLoc(); toast('Requesting your location…'); }; $('#crashBtn').onclick = () => { Alarm.ensure(); SAFE.crashUntil = SAFE.t + 3; toast('Simulated impact', 'warn'); };
  $('#sosTest').onclick = () => { openModal(`<div style="padding:18px 20px"><h3 style="margin:0 0 8px">SOS message preview</h3><pre class="sosprev">${esc(sosText('Test message (preview only)'))}</pre><p class="sub">${sosContacts().length} contact(s) saved. Nothing is sent from this preview.</p></div>`); };
  $('#sosBtn').onclick = () => startSos('Manual SOS', false);
  $('#bbExp').onclick = () => { const r = SAFE.bb.report(); r.events = SAFE.events.map(e => ({ time: new Date(e.at).toISOString(), level: LNAMES[e.level], source: e.src, message: e.msg })); r.trip_score = tripNow(); r.note = 'ConfPark prototype incident report. Driver signals are simulated unless webcam mode was on.'; download('confpark-incident-report.json', JSON.stringify(r, null, 1), 'application/json'); toast('Incident report exported', 'good'); };
  $('#evClr').onclick = () => { SAFE.events = []; SAFE.levels = []; SAFE.t0 = Date.now(); SAFE.bb = new SC.BlackBox(5, 30, 10); safeUI(performance.now(), true); };
}
function safeBuildState() {
  const v = $('#v-safety'); if (!v || !SAFE.built) return;
  $$('[data-a]', v).forEach(el => { const k = el.dataset.a; if (el.type === 'checkbox') el.checked = !!SCFG[k]; else el.value = SCFG[k]; });
  $$('[data-p]', v).forEach(el => { el.value = SCFG[el.dataset.p] || ''; }); $$('[data-c]', v).forEach(el => { const k = el.dataset.c; el.value = SCFG.contacts[+k[0]][k[1]] || ''; });
  $$('[data-s]', v).forEach(b => b.classList.toggle('on', b.dataset.s === SAFE.scen)); $$('[data-x]', v).forEach(b => b.classList.toggle('on', +b.dataset.x === SAFE.speed));
  $('#scenSeg').style.opacity = SAFE.src === 'sim' ? 1 : 0.4; $('#spdSeg').style.opacity = SAFE.src === 'sim' ? 1 : 0.4;
  $('#drvSrc').textContent = SAFE.src === 'cam' ? 'Webcam (live)' : 'Simulated driver'; $('#drvSrc').className = 'chip ' + (SAFE.src === 'cam' ? 'good' : 'ac');
  $('#camBtn').innerHTML = `${ico('camera', 15)} ${SAFE.cam ? 'Stop webcam' : 'Webcam (beta)'}`; $('#camV').hidden = !SAFE.cam; $('#faceCv').style.display = SAFE.cam ? 'none' : '';
  $('#volV').textContent = Math.round(SCFG.vol * 100) + '%'; $('#secV').textContent = SCFG.sosSecs + ' s'; safePrev();
}
function safePrev() { const e = $('#sosPrev'); if (e) e.textContent = sosText('Possible crash or driver emergency'); }
const tripNow = () => SC.tripScore(SAFE.levels, (Date.now() - SAFE.t0) / 60000);
function runDemo() {
  if (SAFE.src !== 'sim') { toast('Switch off the webcam first.', 'warn'); return; } Alarm.ensure(); SAFE.am.acknowledge(SAFE.t); SAFE.scen = 'drowsy'; SAFE.sim.set('drowsy'); SAFE.mon.softReset(); SAFE.ear = []; SAFE.speed = 6; SAFE.demo = true; SAFE.sos = null; SCFG.autoUnresp = true;
  safeBuildState(); toast('Demo: the driver gets drowsy and never responds. Watch the alarm level climb to SOS. Press Cancel in the SOS window to stop.', '', 6000);
}
function drawFace(c) {
  const { g, w, h } = prep(c, 230), st = SAFE.drv, s = SAFE.samp || { ear: 0.3, mar: 0.12, pitch: 0.5, face: true }, lv = st ? st.level : 'ALERT', col = css(DRVCOL[lv] || '--good'), tx = css('--tx');
  const cx = w / 2, cy = h / 2 + 4 + clamp((s.pitch - 0.5) * 220, -8, 34), base = SAFE.mon.base_ear || 0.30; g.lineWidth = 2.5; g.strokeStyle = col; g.fillStyle = css('--pn2');
  const ell = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, 7); };
  if (!s.face) { g.setLineDash([6, 6]); ell(w / 2, h / 2, 76, 96); g.stroke(); g.setLineDash([]); g.fillStyle = css('--mu'); g.font = '600 14px ' + css('--sans'); g.textAlign = 'center'; g.fillText('No face detected', w / 2, h / 2 + 4); return; }
  ell(cx, cy, 76, 96); g.fill(); g.stroke(); g.lineWidth = 2; g.strokeStyle = tx;
  const open = clamp(s.ear / base, 0, 1.15);
  for (const ex of [cx - 32, cx + 32]) { ell(ex, cy - 14, 19, Math.max(1.5, 10 * open)); g.stroke(); if (open > 0.4) { g.fillStyle = tx; g.beginPath(); g.arc(ex, cy - 14, 4.5, 0, 7); g.fill(); } g.beginPath(); g.moveTo(ex - 19, cy - 36 + (lv === 'DROWSY' || lv === 'CRITICAL' ? 5 : 0)); g.lineTo(ex + 19, cy - 36 + (lv === 'DROWSY' || lv === 'CRITICAL' ? 3 : 0)); g.stroke(); }
  g.beginPath(); g.moveTo(cx, cy - 6); g.lineTo(cx - 5, cy + 18); g.lineTo(cx + 5, cy + 18); g.stroke(); const mo = clamp((s.mar - 0.1) / 0.7, 0, 1); ell(cx, cy + 46, 22, 3 + mo * 22); g.strokeStyle = col; g.stroke();
}
function drawEar(c) {
  const { g, w, h } = prep(c, 90), d = SAFE.ear; g.fillStyle = css('--mu'); g.font = '11px ' + css('--sans'); g.fillText('Eye aspect ratio, last 15 s', 4, 11); if (d.length < 2) return;
  const t1 = d[d.length - 1][0], base = SAFE.mon.base_ear, top = 0.42, X = t => 8 + (w - 16) * (1 - (t1 - t) / 15), Y = v => h - 6 - (h - 22) * clamp(v / top, 0, 1);
  if (base) { g.strokeStyle = css('--bad'); g.setLineDash([5, 4]); g.beginPath(); g.moveTo(8, Y(0.5 * base)); g.lineTo(w - 8, Y(0.5 * base)); g.stroke(); g.setLineDash([]); g.fillStyle = css('--bad'); g.fillText('closed below this', w - 100, Y(0.5 * base) - 3); }
  g.strokeStyle = css('--ac'); g.lineWidth = 1.6; g.beginPath(); let pen = false; for (const [t, e] of d) { if (e == null) { pen = false; continue; } pen ? g.lineTo(X(t), Y(e)) : g.moveTo(X(t), Y(e)); pen = true; } g.stroke();
}
function safeUI(now, force) {
  if (!SAFE.built) return; const a = SAFE.cur, st = SAFE.drv;
  $('#kLvl').textContent = SCFG.armed ? LNAMES[a.level] : 'OFF'; $('#kLvl').style.color = `var(${LVLCOL[a.level]})`; $('#kLvlD').textContent = a.message || (SCFG.armed ? 'All clear' : 'Safety system is switched off');
  $('#kDrv').textContent = st ? (st.calibrating ? 'CALIBRATING' : st.level) : '–'; $('#kDrv').style.color = st && !st.calibrating ? `var(${DRVCOL[st.level]})` : ''; $('#kDrvD').textContent = st ? (st.calibrating ? 'Learning your open-eye baseline' : `Score ${st.score.toFixed(0)} / 100`) : '';
  const ts = tripNow(); $('#kTrip').textContent = ts.toFixed(0); $('#kTripD').textContent = SAFE.levels.length ? 'Lower with every alert' : 'No alerts yet'; $('#kEv').textContent = SAFE.levels.length; const cnt = n => SAFE.levels.filter(l => l === n).length; $('#kEvD').textContent = `${cnt(1)} adv · ${cnt(2)} warn · ${cnt(3)} crit · ${cnt(4)} emerg`;
  $$('#ladder .lad').forEach(r => r.classList.toggle('on', +r.dataset.l === a.level)); $('#envA').textContent = SC.driverAlpha(CFG.alpha, SCFG.adaptDriver && st && !st.calibrating ? st.score : 0).toFixed(3) + (SCFG.adaptDriver && st && st.score > 0 ? ` (base ${CFG.alpha})` : '');
  if (!SAFE.cam) drawFace($('#faceCv')); drawEar($('#earCv'));
  if (st) { $('#meter i').style.left = clamp(st.score, 0, 100) + '%'; const m = [['PERCLOS', (100 * st.perclos).toFixed(0) + '%'], ['Blinks / min', st.blink_rate.toFixed(0)], ['Blink length', st.blink_dur ? st.blink_dur.toFixed(2) + ' s' : '–'], ['Eyes closed now', st.closure_s.toFixed(1) + ' s'], ['Yawns (5 min)', st.yawns], ['Head nods (2 min)', st.nods], ['Face lost', st.face_lost_s.toFixed(0) + ' s'], ['Baseline EAR', SAFE.mon.base_ear ? SAFE.mon.base_ear.toFixed(2) : '–']];
    $('#drvMetrics').innerHTML = m.map(x => `<div><small>${x[0]}</small><b>${x[1]}</b></div>`).join(''); $('#drvWhy').textContent = st.reasons.length ? 'Why: ' + st.reasons.join(' · ') : (st.calibrating ? 'Look straight ahead with your eyes open while the baseline is learned.' : 'No fatigue cues.'); }
  if (force || SAFE.evN !== SAFE.events.length) { SAFE.evN = SAFE.events.length; $('#evTbl').innerHTML = `<thead><tr><th>Time</th><th>Level</th><th>Source</th><th>Detail</th></tr></thead><tbody>${SAFE.events.slice(0, 40).map(e => `<tr><td>${new Date(e.at).toLocaleTimeString()}</td><td><span class="chip ${e.level >= 3 ? 'bad' : e.level === 2 ? 'warn' : 'ac'}">${LNAMES[e.level]}</span></td><td>${esc(e.src)}</td><td>${esc(e.msg)}</td></tr>`).join('') || '<tr><td colspan="4" class="sub">No alerts yet. Try Run emergency demo.</td></tr>'}</tbody>`; }
  const lc = $('#locChip'); lc.className = 'chip ' + (SAFE.loc ? 'good' : 'warn'); lc.textContent = SAFE.loc ? `Location ±${Math.round(SAFE.loc.acc)} m` : (SAFE.locErr ? 'No location: ' + SAFE.locErr : 'Location not shared');
  $$('[data-s]').forEach(b => { b.disabled = SAFE.src !== 'sim' || !!(st && st.calibrating); });
}
function safeInit() {
  $('#sosFab').onclick = () => startSos('Manual SOS', false); $('#safeChip').onclick = () => go('safety'); $('#muteBtn').onclick = () => { SCFG.sound = !SCFG.sound; saveS(); Alarm.lvl = -1; Alarm.set(SAFE.cur.level); paintAlert(); safeBuildState(); };
  addEventListener('pointerdown', () => Alarm.ensure(), { once: true }); addEventListener('keydown', e => { if (e.key === 'Escape' && SAFE.sos && SAFE.sos.state === 'pending') cancelSos(); });
  if (SCFG.motion) motionSet(true); SAFE.lastMs = performance.now(); paintAlert();
}
