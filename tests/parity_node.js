// Run by tests/test_parity.py: replays Python-generated traces through the JS port and prints results as JSON.
const S = require('../app/safety_core.js'), fs = require('fs');
const inp = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), out = { traces: {}, alerts: [], sos: null, misc: null };
for (const [k, tr] of Object.entries(inp.traces)) {
  const m = new S.DriverMonitor(); const rows = [];
  for (let i = 0; i < tr.t.length; i++) { const s = m.update(tr.t[i], tr.ear[i], tr.mar[i], tr.pitch[i], tr.face[i]); rows.push([s.score, s.level, s.perclos]); }
  out.traces[k] = rows;
}
const am = new S.AlertManager();
for (const st of inp.alert_steps) { const r = am.update(st.t, st.o); out.alerts.push([r.level, r.source, r.message]); }
out.sos = S.composeSos(inp.sos_args);
out.misc = { trip: S.tripScore(inp.trip.events, inp.trip.minutes), alpha: [0, 25, 50, 75, 100].map(x => S.driverAlpha(0.05, x)), ttc: [0.5, 1.2, 2, 3.9, 8].map(x => S.ttcLevel(x)) };
console.log(JSON.stringify(out));
