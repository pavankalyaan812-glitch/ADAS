(() => {
'use strict';
/* ============================== core helpers ============================== */
const D = window.__DATA__;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const store = {
  get(k, d) { try { const v = localStorage.getItem('cps.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('cps.' + k, JSON.stringify(v)); } catch (e) { /* storage may be unavailable */ } },
  del(k) { try { localStorage.removeItem('cps.' + k); } catch (e) { /* ignore */ } }
};
const P = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  video: '<rect x="3" y="5" width="13" height="14" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v17H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M7 4h4v16H7zM13 4h4v16h-4z"/>',
  back: '<path d="M6 5v14M20 5L9 12l11 7z"/>', fwd: '<path d="M18 5v14M4 5l11 7L4 19z"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>', rec: '<circle cx="12" cy="12" r="6"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12l5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', kb: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 21h4"/>', bellx: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 21h4M3 3l18 18"/>', chev: '<path d="M15 6l-6 6 6 6"/>',
  zone: '<rect x="4" y="5" width="16" height="14" rx="2" stroke-dasharray="3 3"/>', film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>'
};
const ico = (n, s) => `<svg class="i" viewBox="0 0 24 24"${s ? ` style="width:${s}px;height:${s}px"` : ''} aria-hidden="true">${P[n] || ''}</svg>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const fmtT = t => { t = Math.max(0, t || 0); const m = Math.floor(t / 60), s = t - m * 60; return String(m).padStart(2, '0') + ':' + s.toFixed(1).padStart(4, '0'); };
const pct = (v, d = 0) => (100 * v).toFixed(d) + '%';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const download = (name, data, type) => { const b = data instanceof Blob ? data : new Blob([data], { type: type || 'text/plain' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const copyText = async t => { try { await navigator.clipboard.writeText(t); toast('Copied to clipboard', 'good'); } catch (e) { toast('Copy failed: select the text and press Ctrl+C', 'warn'); } };

/* ============================== settings ============================== */
const DEF = { theme: 'system', palette: 'aurora', density: 'comfortable', reduceMotion: false, collapsed: false,
  detector: 'motion', view: 'ground', sens: 22, minBlob: 0.0006, anaFps: 10, alpha: 0.05, gamma: 0.02, stopT: 1.2,
  shield: true, shieldDist: 0.06, showDiscs: true, allH: false, showTrails: true, showBoxes: true, showPaths: true,
  layout: 'both', world: true, gear: 'D', sync: true, camH: 1.2, horizon: 0.45, hfov: 80, showRange: true, shieldM: 2.5 };
const CFG = Object.assign({}, DEF, store.get('settings', {}));
const saveCfg = () => store.set('settings', CFG);

/* ============================== toasts, tooltip, modal ============================== */
function toast(msg, type = '', ms = 3200) {
  const t = document.createElement('div'); t.className = 'toast ' + type;
  t.innerHTML = `<span>${esc(msg)}</span>`; $('#toasts').appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 320); }, ms);
}
const tip = { el: null, show(x, y, html) { const e = this.el || (this.el = $('#tip')); e.innerHTML = html; e.classList.add('on'); const w = e.offsetWidth, h = e.offsetHeight; e.style.left = clamp(x + 14, 6, innerWidth - w - 6) + 'px'; e.style.top = clamp(y + 14, 6, innerHeight - h - 6) + 'px'; }, hide() { (this.el || (this.el = $('#tip'))).classList.remove('on'); } };
document.addEventListener('mouseover', e => { const h = e.target.closest && e.target.closest('[data-tip]'); if (h) tip.show(e.clientX, e.clientY, h.getAttribute('data-tip')); });
document.addEventListener('mousemove', e => { if (tip.el && tip.el.classList.contains('on') && e.target.closest && e.target.closest('[data-tip]')) tip.show(e.clientX, e.clientY, e.target.closest('[data-tip]').getAttribute('data-tip')); });
document.addEventListener('mouseout', e => { if (e.target.closest && e.target.closest('[data-tip]')) tip.hide(); });
let modalOnClose = null;
function openModal(html, onClose) { $('#mbox').innerHTML = html; $('#modal').hidden = false; modalOnClose = onClose || null; }
function closeModal() { if ($('#modal').hidden) return; $('#modal').hidden = true; $('#mbox').innerHTML = ''; if (modalOnClose) { modalOnClose(); modalOnClose = null; } }
$('#modal').addEventListener('mousedown', e => { if (e.target.id === 'modal') closeModal(); });

/* ============================== theme ============================== */
let viewerFrame = null;
function effTheme() { return CFG.theme === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : CFG.theme; }
function applyTheme() {
  const r = document.documentElement; r.dataset.theme = effTheme(); r.dataset.palette = CFG.palette; r.dataset.density = CFG.density;
  r.classList.toggle('rm', !!CFG.reduceMotion);
  $('#themeBtn').innerHTML = ico(effTheme() === 'dark' ? 'sun' : 'moon');
  $('#app').classList.toggle('min', !!CFG.collapsed);
  $('#collapse').innerHTML = ico('chev') + '<span class="l">Collapse</span>';
  syncViewer(); redrawCharts();
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (CFG.theme === 'system') applyTheme(); });
function syncViewer() { try { if (viewerFrame && viewerFrame.contentWindow) { const pj = CFG.proj || {}; viewerFrame.contentWindow.postMessage({ confpark: 1, theme: effTheme(), embed: true, who: [(pj.team || '').split('\n').filter(Boolean).join(', '), pj.guide || '', [pj.college, pj.dept].filter(Boolean).join(' · ')] }, '*'); } } catch (e) { /* ignore */ } }
function cycleTheme() { CFG.theme = effTheme() === 'dark' ? 'light' : 'dark'; saveCfg(); applyTheme(); renderSettings(); }

/* ============================== router / nav ============================== */
const VIEWS = [
  { id: 'home', t: 'Dashboard', s: 'Project overview and quick actions', i: 'home', k: 'G H' },
  { id: 'video', t: 'Video analysis', s: 'Upload a video and get conformal pedestrian risk discs', i: 'video', k: 'G V' },
  { id: 'sim', t: '3D simulation', s: 'Side-by-side replays: no ADAS vs ConfPark', i: 'cube', k: 'G S' },
  { id: 'results', t: 'Results', s: 'Benchmarks, Pareto fronts and scenario suite', i: 'chart', k: 'G R' },
  { id: 'learn', t: 'Learning lab', s: 'Feature selection and model training', i: 'flask', k: 'G L' },
  { id: 'help', t: 'Help & glossary', s: 'Guides, glossary, shortcuts and commands', i: 'book', k: 'G ?' },
  { id: 'safety', t: 'Safety', s: 'Alarms, driver drowsiness monitor and SOS', i: 'shield', k: 'G D' },
  { id: 'present', t: 'Present', s: 'Slides, speaker notes and viva prep for the review', i: 'play', k: 'G P' },
  { id: 'settings', t: 'Settings', s: 'Appearance, defaults and data', i: 'gear', k: 'G ,' }
];
let curView = 'home';
function buildNav() {
  $('#navlist').innerHTML = VIEWS.map(v => `<button class="nv" data-v="${v.id}" title="${v.t}">${ico(v.i)}<span class="l">${v.t}</span><span class="k">${v.k}</span></button>`).join('');
  $$('.nv').forEach(b => b.onclick = () => { go(b.dataset.v); $('#app').classList.remove('open'); });
}
function go(id) { if (!VIEWS.find(v => v.id === id)) id = 'home'; if (location.hash !== '#' + id) location.hash = '#' + id; else show(id); }
function show(id) {
  if (curView === 'video' && id !== 'video') V.pause();
  curView = id;
  $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + id));
  $$('.nv').forEach(b => b.classList.toggle('on', b.dataset.v === id));
  const m = VIEWS.find(v => v.id === id); $('#pageTitle').textContent = m.t; $('#pageSub').textContent = m.s; document.title = m.t + ' · ConfPark Studio';
  $('#views').scrollTop = 0;
  if (id === 'sim') initSim(); if (id === 'results') drawResults(); if (id === 'learn') drawLearn(); if (id === 'home') renderHome();
  if (id === 'video') V.onShow(); if (id === 'present') renderPresent(); if (id === 'safety') renderSafety();
}
addEventListener('hashchange', () => show((location.hash.replace(/^#\/?/, '') || 'home')));

/* ============================== charts ============================== */
function prep(c, h) { const dpr = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth || 600; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.height = h + 'px'; const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); return { g, w, h }; }
function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function hover(c, fn) {
  if (c._h) return; c._h = true;
  c.addEventListener('mousemove', e => { const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const h = (c._hits || []).find(q => q.test(x, y)); if (h) { tip.show(e.clientX, e.clientY, h.html); c.style.cursor = 'pointer'; } else { tip.hide(); c.style.cursor = ''; } });
  c.addEventListener('mouseleave', () => tip.hide());
}
function barH(c, items, o = {}) {
  const rowH = 32, top = 8, h = items.length * rowH + top + 24, { g, w } = prep(c, h); const lab = Math.min(190, w * 0.38), x0 = lab + 10, x1 = w - 56, max = o.max || Math.max(...items.map(i => i.hi != null ? i.hi : i.v)) * 1.1 || 1;
  const X = v => x0 + (x1 - x0) * v / max; c._hits = [];
  g.font = '12.5px ' + css('--sans'); g.textBaseline = 'middle';
  g.strokeStyle = css('--bd'); g.fillStyle = css('--mu'); g.textAlign = 'center';
  const ticks = o.ticks || 4; for (let i = 0; i <= ticks; i++) { const v = max * i / ticks; g.beginPath(); g.moveTo(X(v), top); g.lineTo(X(v), h - 22); g.globalAlpha = .5; g.stroke(); g.globalAlpha = 1; g.fillText((o.fmtAx || (a => a.toFixed(0)))(v), X(v), h - 10); }
  items.forEach((it, i) => {
    const y = top + i * rowH + rowH / 2; g.textAlign = 'right'; g.fillStyle = css('--tx'); g.fillText(it.label, lab, y);
    g.fillStyle = it.color; rr(g, x0, y - 9, Math.max(2, X(it.v) - x0), 18, 5); g.fill();
    if (it.lo != null) { g.strokeStyle = css('--tx'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(it.lo), y); g.lineTo(X(it.hi), y); g.moveTo(X(it.lo), y - 5); g.lineTo(X(it.lo), y + 5); g.moveTo(X(it.hi), y - 5); g.lineTo(X(it.hi), y + 5); g.stroke(); g.lineWidth = 1; }
    g.textAlign = 'left'; g.fillStyle = css('--mu'); g.fillText(it.txt, X(it.hi != null ? it.hi : it.v) + 8, y);
    if (o.line != null && i === 0) { g.strokeStyle = css('--warn'); g.setLineDash([5, 4]); g.beginPath(); g.moveTo(X(o.line), top); g.lineTo(X(o.line), h - 22); g.stroke(); g.setLineDash([]); }
    c._hits.push({ test: (mx, my) => my > y - rowH / 2 && my < y + rowH / 2, html: it.tip || it.label });
  });
  hover(c);
}
function lineChart(c, o) {
  const h = o.h || 280, { g, w } = prep(c, h); const L = 52, R = 16, T = 14, B = 40, xs = o.xs; c._hits = [];
  const all = o.series.flatMap(s => s.ys.filter(v => v != null)); const lo = o.min != null ? o.min : Math.min(...all), hi = o.max != null ? o.max : Math.max(...all);
  const X = (v, i) => L + (w - L - R) * (o.cat ? i / (xs.length - 1) : (v - xs[0]) / (xs[xs.length - 1] - xs[0])), Y = v => T + (h - T - B) * (1 - (v - lo) / (hi - lo || 1));
  g.font = '12px ' + css('--sans'); g.fillStyle = css('--mu'); g.strokeStyle = css('--bd');
  for (let i = 0; i <= 4; i++) { const v = lo + (hi - lo) * i / 4, y = Y(v); g.globalAlpha = .55; g.beginPath(); g.moveTo(L, y); g.lineTo(w - R, y); g.stroke(); g.globalAlpha = 1; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText((o.fmtY || (a => a.toFixed(2)))(v), L - 8, y); }
  g.textAlign = 'center'; g.textBaseline = 'top'; xs.forEach((x, i) => g.fillText((o.fmtX || (a => a))(x), X(x, i), h - B + 8));
  g.fillText(o.xlabel || '', L + (w - L - R) / 2, h - 16);
  g.save(); g.translate(14, T + (h - T - B) / 2); g.rotate(-Math.PI / 2); g.textBaseline = 'middle'; g.fillText(o.ylabel || '', 0, 0); g.restore();
  o.series.forEach(s => {
    g.strokeStyle = s.color; g.fillStyle = s.color; g.lineWidth = 2.2; g.setLineDash(s.dash || []); g.beginPath();
    s.ys.forEach((v, i) => { if (v == null) return; i ? g.lineTo(X(xs[i], i), Y(v)) : g.moveTo(X(xs[i], i), Y(v)); }); g.stroke(); g.setLineDash([]);
    s.ys.forEach((v, i) => { if (v == null) return; g.beginPath(); g.arc(X(xs[i], i), Y(v), 3.6, 0, 7); g.fill(); });
  });
  xs.forEach((x, i) => c._hits.push({ test: mx => Math.abs(mx - X(x, i)) < (w - L - R) / xs.length / 2, html: `<b>${(o.fmtX || (a => a))(x)}</b><br>` + o.series.map(s => `<span style="color:${s.color}">●</span> ${s.name}: ${s.ys[i] == null ? '–' : (o.fmtY || (a => a.toFixed(3)))(s.ys[i])}`).join('<br>') }));
  let lx = L; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '12px ' + css('--sans');
  o.series.forEach(s => { g.fillStyle = s.color; g.fillRect(lx, 6, 14, 3); g.fillStyle = css('--tx'); g.fillText(s.name, lx + 20, 8); lx += 30 + g.measureText(s.name).width; });
  hover(c);
}
const redrawFns = new Set();
function redrawCharts() { redrawFns.forEach(f => { try { f(); } catch (e) { console.error(e); } }); }
new ResizeObserver(() => { if (curView === 'results') drawResults(); if (curView === 'learn') drawLearn(); }).observe($('#views'));

/* ============================== data helpers ============================== */
const MORD = ['none', 'aeb', 'fixed', 'cp', 'aci', 'aci_occ', 'ml_aci', 'ml_aci_occ'];
const MLAB = { none: 'No ADAS', aeb: 'Deterministic AEB', fixed: 'Fixed 0.8 m margin', cp: 'Static conformal', aci: 'ACI conformal', aci_occ: 'ACI + occlusion shield', ml_aci: 'Learned + ACI', ml_aci_occ: 'Learned + ACI + shield' };
const MCOL = { none: '--c8', aeb: '--c2', fixed: '--c3', cp: '--c1', aci: '--c6', aci_occ: '--c5', ml_aci: '--c4', ml_aci_occ: '--c7' };
const HOR = [0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 2.8];
const sum = (cond, m) => D.summary[cond + '|' + m];

/* ============================== HOME ============================== */
function countUp(el, to, dec = 0, suf = '') { if (CFG.reduceMotion) { el.textContent = to.toFixed(dec) + suf; return; } const t0 = performance.now(); const f = n => { const k = clamp((n - t0) / 700, 0, 1), e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toFixed(dec) + suf; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
function renderHome() {
  const n = sum('shift', 'none'), a = sum('shift', 'aci'), s = sum('shift', 'aci_occ'), fx = sum('shift', 'fixed');
  const hist = store.get('history', []);
  $('#v-home').innerHTML = `
  <div class="hero"><span class="chip ac">${ico('shield', 14)} Conformal ADAS · Automated parking</span>
    <h2 style="margin-top:12px">Adaptive conformal risk envelopes and occlusion-aware shielding for automated parking</h2>
    <p>Upload front and rear camera videos to see calibrated pedestrian risk discs, distance bands and a go / slow / brake advisory, replay the 3D simulation, or explore the benchmark results. Everything runs in your browser. Nothing is uploaded.</p>
    <div class="row"><button class="btn pri" data-go="video">${ico('upload')} Analyze a video</button><button class="btn" data-go="sim">${ico('cube')} Open 3D simulation</button><button class="btn" id="homeDemo">${ico('film')} Try the front + rear demos</button><button class="btn" data-go="results">${ico('chart')} See results</button><button class="btn" data-go="present">${ico('play')} Present</button></div></div>
  <div class="grid g4" style="margin-top:16px">
    <div class="kpi"><small>Pedestrian collisions, no ADAS → full shield</small><b><span id="k1">0</span>% → <span id="k2">0</span>%</b><div class="d">erratic pedestrians, ${n.N} paired episodes</div></div>
    <div class="kpi"><small>Parking time with the shield</small><b><span id="k3">0</span> s</b><div class="d">vs ${n.mean_time_success.toFixed(1)} s unassisted</div></div>
    <div class="kpi"><small>Conformal coverage (target 95%)</small><b><span id="k4">0</span>%</b><div class="d">approximate: scores are correlated</div></div>
    <div class="kpi"><small>Tuned fixed margin (honest baseline)</small><b><span id="k5">0</span>% in ${fx.mean_time_success.toFixed(1)} s</b><div class="d">as safe as conformal, so the knob is the point</div></div></div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>How it works</h3><p class="sub">Perception chain, then decision chain. Highlighted blocks are ConfPark's own.</p>
      <div class="flow"><div>Parking lot</div><span>→</span><div>Sensors</div><span>→</span><div>Kalman tracker</div><span>→</span><div class="hl">Learning module</div><span>→</span><div class="hl">Conformal risk discs</div><span>→</span><div class="hl">Shield + AEB</div><span>→</span><div>Planner + tracker</div><span>→</span><div>Vehicle</div></div>
      <p class="sub" style="margin-top:12px">The Video analysis tab runs an image-plane version of the same idea on your front and rear camera footage: track people, draw calibrated discs for 0.4–2.8 s ahead, and compare them with the corridor your vehicle will sweep.</p></div>
    <div class="card"><h3>Recent video sessions</h3><p class="sub">Saved on this device only</p>
      ${hist.length ? `<div class="evl">${hist.map(h => `<div class="ev" data-go="video"><span class="t">${new Date(h.ts).toLocaleDateString()}</span><span>${esc(h.name)} · ${h.brakes} brake, ${h.slows} slow · min TTC ${h.ttc == null ? '–' : h.ttc.toFixed(1) + ' s'}</span></div>`).join('')}</div>` : `<div class="empty">No sessions yet. Analyze a video or the demo clip and a summary appears here.</div>`}</div></div>
  <div class="card" style="margin-top:16px"><h3>Quick tips</h3><div class="grid g3" style="margin-top:8px">
    <div><b>${ico('kb', 15)} Command palette</b><p class="sub">Press <kbd>Ctrl</kbd> <kbd>K</kbd> to jump anywhere or run an action.</p></div>
    <div><b>${ico('video', 15)} Frame-by-frame</b><p class="sub">In Video analysis use <kbd>,</kbd> and <kbd>.</kbd> to step, <kbd>Space</kbd> to play.</p></div>
    <div><b>${ico('zone', 15)} Mark hidden gaps</b><p class="sub">Draw occlusion zones where people could emerge; the shield slows you near your path.</p></div></div></div>`;
  $$('#v-home [data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  $('#homeDemo').onclick = () => { go('video'); setTimeout(() => V.loadDemo(), 50); };
  countUp($('#k1'), 100 * n.collision_rate); countUp($('#k2'), 100 * s.collision_rate); countUp($('#k3'), s.mean_time_success, 0); countUp($('#k4'), 100 * s.coverage, 0); countUp($('#k5'), 100 * fx.collision_rate);
}

/* ============================== 3D SIM ============================== */
let simBuilt = false, viewerHTML = null;
function getViewerHTML() { if (!viewerHTML) { const b = atob(window.__VIEWER__); const u = Uint8Array.from(b, c => c.charCodeAt(0)); viewerHTML = new TextDecoder().decode(u); } return viewerHTML; }
function initSim() {
  const root = $('#v-sim');
  if (!simBuilt) {
    simBuilt = true;
    root.innerHTML = `<div class="row" style="margin-bottom:12px"><span class="chip">${ico('cube', 14)} Real simulated episodes, same pedestrians on both sides</span><span class="sp"></span>
      <button class="btn sm" id="simFull">${ico('full', 14)} Fullscreen</button><button class="btn sm" id="simTab">${ico('ext', 14)} Open in new tab</button><button class="btn sm" id="simDl">${ico('download', 14)} Download viewer</button></div>
      <div id="simWrap"><div class="sk" style="height:min(60vh,520px)"></div></div>
      <div class="callout info" style="margin-top:12px">${ico('shield', 18)}<div><b>Reading the replays.</b> Seeds are chosen so that No ADAS collides and the shield succeeds. They show the failure mode, they are not typical runs. Measured rates are on the Results tab.</div></div>`;
    setTimeout(() => {
      const f = document.createElement('iframe'); f.className = 'simframe'; f.title = '3D simulation viewer'; f.setAttribute('allow', 'fullscreen'); f.srcdoc = getViewerHTML();
      f.onload = () => { viewerFrame = f; syncViewer(); }; $('#simWrap').innerHTML = ''; $('#simWrap').appendChild(f); viewerFrame = f;
    }, 30);
    $('#simFull').onclick = () => { const f = $('.simframe'); if (f && f.requestFullscreen) f.requestFullscreen(); };
    $('#simTab').onclick = () => window.open(URL.createObjectURL(new Blob([getViewerHTML()], { type: 'text/html' })), '_blank');
    $('#simDl').onclick = () => download('confpark_3d.html', getViewerHTML(), 'text/html');
  } else syncViewer();
}

/* ============================== RESULTS ============================== */
let resCond = 'shift', parFam = { fixed: true, cp: true, aci: true, aci_occ: true }, parIdx = 2, sortKey = 'coll', sortDir = 1;
function renderResultsShell() {
  $('#v-results').innerHTML = `
  <div class="row" style="margin-bottom:14px"><div class="seg" id="condSeg"><button data-c="nominal">Normal pedestrians</button><button data-c="shift">Erratic pedestrians</button></div><span class="sp"></span><span class="chip">${sum('shift', 'none').N} paired episodes per cell · 95% Wilson intervals</span>
    <button class="btn sm" id="resCsv">${ico('download', 14)} Export CSV</button></div>
  <div class="grid g2"><div class="card"><h3>Pedestrian collision rate</h3><p class="sub">Lower is better. Whiskers are 95% confidence intervals.</p><canvas class="ch" id="chColl"></canvas></div>
    <div class="card"><h3>Mean parking time (successful runs)</h3><p class="sub">The price of safety: the shield slows the car for about 89% of the run.</p><canvas class="ch" id="chTime"></canvas></div></div>
  <div class="card" style="margin-top:16px"><h3>Methods table</h3><p class="sub">Click a column to sort.</p><div class="tw"><table id="resTbl"></table></div></div>
  <div class="card" style="margin-top:16px"><div class="row"><div><h3>Safety knob explorer</h3><p class="sub" style="margin:0">Collision rate against parking time as you tighten the conformal miss rate α or enlarge the fixed margin. Erratic pedestrians, ${D.pareto.n} episodes per point.</p></div><span class="sp"></span><div class="row" id="famChips"></div></div>
    <canvas class="ch" id="chPar" style="margin-top:10px"></canvas>
    <div class="row" style="margin-top:12px"><label class="f" style="min-width:260px;flex:1"><span class="fl"><span>Miss rate α <span class="help-i" data-tip="α is how often the risk disc may miss the pedestrian. Smaller α means bigger discs, safer and slower.">?</span></span><b id="alphaVal"></b></span><input type="range" id="alphaSl" min="0" max="4" step="1"></label></div>
    <div id="parRead" class="grid g3" style="margin-top:12px"></div></div>
  <div class="card" style="margin-top:16px"><h3>Scenario suite</h3><p class="sub">Collision % (mean parking time in the tooltip). Training and calibration used clear-weather data only, so every scenario except the baseline is a real distribution shift.</p><div class="tw"><table id="scTbl"></table></div></div>
  <div class="callout" style="margin-top:16px">${ico('shield', 18)}<div><b>Honest reading.</b> A tuned fixed margin (0.8 m) is about as safe and as fast as conformal here, so conformal's value is a calibrated, tunable knob and not dominance. With 100 episodes, 2% and 4% are not statistically different. Coverage lands at 0.91–0.96, not exactly 0.95, because scores from one drive are correlated. The shield's benefit depends on the simulator's rule that pedestrians yield to a car moving under 1 m/s within 1.5 m.</div></div>`;
  $$('#condSeg button').forEach(b => b.onclick = () => { resCond = b.dataset.c; drawResults(); });
  $('#alphaSl').value = parIdx; $('#alphaSl').oninput = e => { parIdx = +e.target.value; drawResults(); };
  $('#resCsv').onclick = () => { const rows = ['method,condition,collision_rate,ci_low,ci_high,success_rate,mean_time_s,coverage']; ['nominal', 'shift'].forEach(c => MORD.forEach(m => { const s = sum(c, m); if (s) rows.push([m, c, s.collision_rate, s.collision_ci[0], s.collision_ci[1], s.success_rate, s.mean_time_success, s.coverage == null ? '' : s.coverage].join(',')); })); download('confpark_results.csv', rows.join('\n'), 'text/csv'); toast('Exported results.csv', 'good'); };
}
function drawResults() {
  if (!$('#chColl')) renderResultsShell();
  $$('#condSeg button').forEach(b => b.classList.toggle('on', b.dataset.c === resCond));
  const ms = MORD.filter(m => sum(resCond, m));
  barH($('#chColl'), ms.map(m => { const s = sum(resCond, m); return { label: MLAB[m], v: 100 * s.collision_rate, lo: 100 * s.collision_ci[0], hi: 100 * s.collision_ci[1], color: css(MCOL[m]), txt: pct(s.collision_rate, 0), tip: `<b>${MLAB[m]}</b><br>${pct(s.collision_rate, 1)} collisions<br>95% CI ${pct(s.collision_ci[0], 1)} to ${pct(s.collision_ci[1], 1)}` }; }), { fmtAx: v => v.toFixed(0) + '%' });
  barH($('#chTime'), ms.map(m => { const s = sum(resCond, m); return { label: MLAB[m], v: s.mean_time_success, color: css(MCOL[m]), txt: s.mean_time_success.toFixed(1) + ' s', tip: `<b>${MLAB[m]}</b><br>${s.mean_time_success.toFixed(1)} s mean parking time<br>${s.brake_events.toFixed(2)} brake events per run` }; }), { fmtAx: v => v.toFixed(0) + ' s' });
  const cols = [['m', 'Method'], ['coll', 'Collision %'], ['succ', 'Success %'], ['time', 'Time (s)'], ['clr', 'Min clearance (m)'], ['brk', 'Brakes / run'], ['cov', 'Coverage']];
  const rows = ms.map(m => { const s = sum(resCond, m); return { m, name: MLAB[m], coll: 100 * s.collision_rate, succ: 100 * s.success_rate, time: s.mean_time_success, clr: s.mean_min_clearance, brk: s.brake_events, cov: s.coverage, ci: s.collision_ci }; });
  rows.sort((a, b) => sortKey === 'm' ? sortDir * a.name.localeCompare(b.name) : sortDir * ((a[sortKey] == null ? -1 : a[sortKey]) - (b[sortKey] == null ? -1 : b[sortKey])));
  $('#resTbl').innerHTML = `<thead><tr>${cols.map(([k, t]) => `<th class="s ${k === 'm' ? '' : 'n'}" data-k="${k}">${t}${sortKey === k ? (sortDir > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${css(MCOL[r.m])};margin-right:8px"></span>${r.name}</td><td class="n">${r.coll.toFixed(0)}</td><td class="n">${r.succ.toFixed(0)}</td><td class="n">${r.time.toFixed(1)}</td><td class="n">${r.clr.toFixed(2)}</td><td class="n">${r.brk.toFixed(2)}</td><td class="n">${r.cov == null ? '–' : r.cov.toFixed(2)}</td></tr>`).join('')}</tbody>`;
  $$('#resTbl th.s').forEach(th => th.onclick = () => { if (sortKey === th.dataset.k) sortDir *= -1; else { sortKey = th.dataset.k; sortDir = sortKey === 'm' ? 1 : (sortKey === 'coll' || sortKey === 'time' ? 1 : -1); } drawResults(); });
  drawPareto(); drawScen();
}
const FAM = { fixed: ['Fixed margin (m)', '--c3'], cp: ['Static CP (α)', '--c1'], aci: ['ACI-CP (α)', '--c6'], aci_occ: ['ACI + shield (α)', '--c5'] };
function drawPareto() {
  $('#famChips').innerHTML = Object.entries(FAM).map(([k, [t, c]]) => `<button class="btn sm ${parFam[k] ? 'on' : ''}" data-f="${k}"><i style="width:10px;height:10px;border-radius:3px;background:${css(c)};display:inline-block"></i>${t}</button>`).join('');
  $$('#famChips button').forEach(b => b.onclick = () => { parFam[b.dataset.f] = !parFam[b.dataset.f]; drawPareto(); });
  const c = $('#chPar'), { g, w, h } = prep(c, 340); const L = 52, R = 18, T = 14, B = 42, pts = Object.keys(FAM).filter(k => parFam[k]).flatMap(k => D.pareto[k].map(p => ({ k, p })));
  const xs = pts.map(q => q.p[2]), x0 = Math.floor(Math.min(...xs) - 1), x1 = Math.ceil(Math.max(...xs) + 1), y1 = Math.max(10, ...pts.map(q => q.p[4])) * 1.05;
  const X = v => L + (w - L - R) * (v - x0) / (x1 - x0), Y = v => T + (h - T - B) * (1 - v / y1); c._hits = [];
  g.font = '12px ' + css('--sans'); g.fillStyle = css('--mu'); g.strokeStyle = css('--bd'); g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let i = 0; i <= 5; i++) { const v = y1 * i / 5; g.globalAlpha = .5; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(w - R, Y(v)); g.stroke(); g.globalAlpha = 1; g.fillText(v.toFixed(0) + '%', L - 8, Y(v)); }
  g.textAlign = 'center'; g.textBaseline = 'top'; const st = x1 - x0 > 30 ? 5 : 2; for (let v = Math.ceil(x0 / st) * st; v <= x1; v += st) g.fillText(v + ' s', X(v), h - B + 8); g.fillText('mean parking time of successful runs', L + (w - L - R) / 2, h - 18);
  Object.keys(FAM).filter(k => parFam[k]).forEach(k => {
    const col = css(FAM[k][1]); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2; g.beginPath(); D.pareto[k].forEach((p, i) => i ? g.lineTo(X(p[2]), Y(p[1])) : g.moveTo(X(p[2]), Y(p[1]))); g.stroke();
    D.pareto[k].forEach((p, i) => { g.globalAlpha = .35; g.beginPath(); g.moveTo(X(p[2]), Y(p[3])); g.lineTo(X(p[2]), Y(p[4])); g.stroke(); g.globalAlpha = 1; const sel = k !== 'fixed' && i === parIdx; g.beginPath(); g.arc(X(p[2]), Y(p[1]), sel ? 7 : 4, 0, 7); g.fill(); if (sel) { g.strokeStyle = css('--tx'); g.lineWidth = 2; g.stroke(); g.strokeStyle = col; g.lineWidth = 2; }
      c._hits.push({ test: (mx, my) => Math.hypot(mx - X(p[2]), my - Y(p[1])) < 12, html: `<b>${FAM[k][0].replace(/ \(.*\)/, '')} ${k === 'fixed' ? p[0] + ' m' : 'α = ' + p[0]}</b><br>${p[1]}% collisions (CI ${p[3]}–${p[4]}%)<br>${p[2]} s parking time` }); });
  }); g.lineWidth = 1; hover(c);
  const al = D.pareto.cp[parIdx][0]; $('#alphaVal').textContent = 'α = ' + al + ' (confidence ' + ((1 - al) * 100).toFixed(0) + '%)';
  const rd = ['cp', 'aci', 'aci_occ'].map(k => { const p = D.pareto[k][parIdx]; return `<div class="kpi"><small>${FAM[k][0].replace(/ \(.*\)/, '')} at α = ${al}</small><b>${p[1]}% <span style="font-size:15px;color:var(--mu)">in ${p[2]} s</span></b></div>`; });
  const near = D.pareto.fixed.reduce((a, b) => Math.abs(b[2] - D.pareto.cp[parIdx][2]) < Math.abs(a[2] - D.pareto.cp[parIdx][2]) ? b : a);
  $('#parRead').innerHTML = rd.join('') + `<div class="kpi" style="grid-column:1/-1"><small>Fixed margin closest in time to static CP at this α</small><b>${near[0]} m → ${near[1]}% <span style="font-size:15px;color:var(--mu)">in ${near[2]} s</span></b><div class="d">If a hand-tuned margin lands on the same front, conformal's advantage is the calibrated knob, not extra safety.</div></div>`;
}
function drawScen() {
  const ms = ['none', 'fixed', 'cp', 'aci', 'ml_aci', 'aci_occ'], names = { baseline: 'Baseline', rainy_night: 'Rainy night (noisier sensing)', rush_hour: 'Rush hour (more people, child runners)', tight_slot: 'Tight slot', far_slot: 'Far slot', near_slot: 'Near slot' };
  $('#scTbl').innerHTML = `<thead><tr><th>Scenario</th>${ms.map(m => `<th class="n">${MLAB[m]}</th>`).join('')}</tr></thead><tbody>${Object.keys(D.scen).map(s => `<tr><td>${names[s] || s}</td>${ms.map(m => { const d = D.scen[s][m]; if (!d) return '<td class="n">–</td>'; const v = d.collision_rate; return `<td class="n" data-tip="${MLAB[m]}: ${pct(v)} collisions, ${d.mean_time.toFixed(1)} s" style="background:color-mix(in srgb,var(--bad) ${Math.round(v * 70)}%,transparent);font-weight:${v > .2 ? 700 : 500}">${pct(v)}</td>`; }).join('')}</tr>`).join('')}</tbody>`;
}
redrawFns.add(() => { if (curView === 'results' && $('#chColl')) drawResults(); if (curView === 'learn' && $('#chFeat')) drawLearn(); });

/* ============================== LEARNING LAB ============================== */
const FNOTE = { speed: 'How fast the pedestrian moves', vx: 'Sideways velocity component', vy: 'Forward velocity component', accel: 'Change in speed over the last half second', turn_rate: 'How quickly the direction changes', track_age: 'How long the tracker has followed this person', d_ego: 'Distance to the car', closing_speed: 'How fast the gap to the car is closing', dist_to_mouth: 'Distance to the entrance of the parking row', in_row: 'Whether the person is inside a parking row', vel_cov: 'Tracker uncertainty about the velocity', since_update: 'Time since the last detection', ego_speed: 'Car speed', ttc_proxy: 'Rough time-to-collision estimate', ego_heading: 'Car heading (a proxy for manoeuvre phase)', canary_noise: 'Pure noise column, a control that must be rejected' };
function drawLearn() {
  const m = D.ml, b = m.behavior;
  if (!$('#chFeat')) {
    $('#v-learn').innerHTML = `
    <div class="callout info" style="margin-bottom:16px">${ico('flask', 18)}<div><b>What this does.</b> Each pedestrian is described by 16 measurements. The selector keeps only those that beat shuffled "shadow" copies of themselves by a clear margin, then boosted trees learn how wrong the simple forecast will be, so the risk disc is small for steady walkers and large for erratic ones.</div></div>
    <div class="grid g2"><div class="card"><h3>Shadow-feature stability selection</h3><p class="sub">Share of 14 resampling rounds in which a feature beat the best shadow and a 1% effect floor. Kept if at least 70%.</p><canvas class="ch" id="chFeat"></canvas></div>
    <div class="card"><h3>Held-out forecast error</h3><p class="sub">Mean error of the pedestrian position forecast on unseen drives. Lower is better.</p><canvas class="ch" id="chMae"></canvas></div></div>
    <div class="grid g3" style="margin-top:16px" id="learnKpis"></div>
    <div class="card" style="margin-top:16px"><h3>Training protocol</h3><div class="flow" style="margin-top:8px"><div>Train drives (seeds 20000+)</div><span>·</span><div>Calibration drives (10000+)</div><span>·</span><div>Benchmark drives (1000+)</div><span>·</span><div>15% of drives held out for accuracy</div></div>
      <p class="sub" style="margin-top:10px">All splits are by whole drive, so no drive appears on both sides. The models are depth-2 gradient-boosted trees written in numpy: one corrector per horizon and axis, one difficulty model trained on cross-fitted out-of-fold errors, and one behaviour classifier with its own feature selection and a validation gate.</p></div>
    <div class="callout" style="margin-top:16px">${ico('shield', 18)}<div><b>Honest reading.</b> The learned forecast beats plain Kalman by 9–15% up to 2.0 s and not at all at 2.8 s. Using all 16 features is better at 2.4–2.8 s, so selection trades a little long-range accuracy for a smaller model. The behaviour classifier is weak (AUC ${b.auc.toFixed(2)}) and the closed-loop benefit over plain ACI conformal is not clear.</div></div>`;
  }
  const idx = m.features.map((f, i) => i).sort((a, b2) => m.freq[a] - m.freq[b2]);
  barH($('#chFeat'), idx.map(i => { const f = m.features[i], kept = m.selected.includes(f); return { label: f, v: m.freq[i] * 100, color: kept ? css('--good') : css('--c8'), txt: pct(m.freq[i]) + (kept ? ' · kept' : ''), tip: `<b>${f}</b><br>${FNOTE[f] || ''}<br>${kept ? 'Kept' : 'Rejected'} (hit ${pct(m.freq[i])} of rounds)` }; }), { max: 100, line: 70, fmtAx: v => v.toFixed(0) + '%', ticks: 5 });
  const H = m.horizons;
  lineChart($('#chMae'), { xs: HOR, h: 330, xlabel: 'forecast horizon (s)', ylabel: 'mean error (m)', fmtX: v => v.toFixed(1), fmtY: v => v.toFixed(2) + ' m', series: [{ name: 'Kalman constant velocity', color: css('--c2'), ys: H.map(h => h.mae_cv) }, { name: 'Learned, selected features', color: css('--c5'), ys: H.map(h => h.mae_ml) }, { name: 'Learned, all 16 features (ablation)', color: css('--c8'), ys: H.map(h => h.mae_all), dash: [5, 4] }] });
  $('#learnKpis').innerHTML = `<div class="kpi"><small>Features kept</small><b>${m.selected.length} / ${m.features.length}</b><div class="d">${m.selected.join(', ')}</div></div>
    <div class="kpi"><small>Behaviour classifier AUC</small><b>${b.auc.toFixed(3)}</b><div class="d">all features: ${b.auc_all.toFixed(3)} · chance is 0.5</div></div>
    <div class="kpi"><small>Behaviour Brier vs base rate</small><b>${b.brier.toFixed(3)} <span style="font-size:15px;color:var(--mu)">vs ${b.brier_base.toFixed(3)}</span></b><div class="d"><span class="chip ${b.gated_on ? 'good' : 'bad'}">gate ${b.gated_on ? 'enabled' : 'disabled'}</span> lower Brier is better</div></div>`;
}

/* ============================== HELP ============================== */
const KEYS = [['Ctrl/⌘ K', 'Command palette'], ['?', 'Keyboard shortcuts'], ['T', 'Toggle light / dark'], ['G then H V S R L D P', 'Go to Home, Video, Sim, Results, Learn, Driver safety, Present'], ['← / → / Space', 'Next / previous slide (Present)'], ['N', 'Toggle speaker notes (Present)'], ['Space or K', 'Play / pause (Video)'], ['← / →', 'Seek 2 s (Shift: 10 s)'], [', / .', 'Previous / next frame'], ['[ / ]', 'Slower / faster playback'], ['A', 'Show / hide analysis overlay'], ['D', 'Show / hide risk discs'], ['Z', 'Draw occlusion zone'], ['Delete', 'Remove selected zone'], ['Ctrl/⌘ Z / Y', 'Undo / redo path and zones'], ['F', 'Fullscreen video'], ['S', 'Save snapshot (Video)'], ['Esc', 'Close dialogs']];
const GLOSS = [['ADAS', 'Advanced driver-assistance systems: features that warn or act, such as emergency braking.'], ['Occlusion', 'Something blocks the sensor’s view, such as parked cars hiding a pedestrian.'], ['Kalman filter', 'Blends noisy detections into a smooth estimate of position and velocity.'], ['Conformal prediction', 'Turns past errors into a radius that contains the truth a chosen share of the time, with no assumption about the error’s shape.'], ['Adaptive conformal inference (ACI)', 'Conformal prediction that widens or narrows its radius online when it misses too often or too rarely.'], ['Coverage', 'Share of times the true position fell inside the predicted disc. Target is 1 − α.'], ['α (miss rate)', 'How often the disc is allowed to miss. Smaller α gives larger discs.'], ['Horizon', 'How far ahead a forecast looks, 0.4 s to 2.8 s here.'], ['TTC', 'Time to conflict: how soon a risk disc overlaps your path.'], ['AEB', 'Autonomous emergency braking.'], ['Shield', 'Assume a hidden pedestrian may step out at every occluded gap and cap speed so the car can always stop.'], ['Hybrid A*', 'A path search that respects how a real car turns.'], ['Pure pursuit', 'A steering rule that aims at a point a little ahead on the path.'], ['Gradient-boosted trees', 'Many small decision trees added one after another, each correcting the last.'], ['Permutation importance', 'How much the error grows when a feature’s values are shuffled.'], ['Shadow feature', 'A shuffled copy of a real feature. If a real feature cannot beat its shadows, it carries no signal.'], ['Brier score', 'Mean squared error of predicted probabilities. Lower is better.'], ['AUC', 'Chance a random positive case scores higher than a random negative one. 0.5 is chance.'], ['Distribution shift', 'Test data behave differently from the data used to train and calibrate.'], ['Wilson interval', 'A 95% confidence interval for a rate that stays sensible for small counts.']];
function renderHelp() {
  $('#v-help').innerHTML = `
  <div class="grid g3"><div class="card"><h3>1 · Upload</h3><p class="sub">Open Video analysis, drop a front and a rear camera video, or click “Demos”. Files stay in your browser.</p></div>
    <div class="card"><h3>2 · Mark your path</h3><p class="sub">Drag the corner handles of the translucent path to cover where your car will drive. Add occlusion zones at hidden gaps.</p></div>
    <div class="card"><h3>3 · Play and review</h3><p class="sub">Watch the risk discs, the GO / SLOW / BRAKE advisory and the timeline. Click an event to jump to it, then export.</p></div></div>
  <div class="grid g2" style="margin-top:16px"><div class="card faq"><h3>FAQ</h3>
    <details open><summary>Is my video uploaded anywhere?</summary><p>No. The file is opened with your browser and analysed locally. Only settings and small session summaries are stored on this device.</p></details>
    <details><summary>What does the analysis actually do?</summary><p>It detects moving people, tracks each with a Kalman filter, forecasts 0.4–2.8 s ahead, sizes a disc per horizon from the errors of its own past forecasts (conformal, adapted online with ACI), and checks the discs against your path.</p></details>
    <details><summary>Which detector should I use?</summary><p>“Motion” is offline and works for a static camera. For a moving camera, such as a dashcam, switch to the person detector. It needs internet to load a model and is experimental.</p></details>
    <details><summary>Are distances in metres?</summary><p>Estimated only. In ground-level views the app converts where a person’s feet touch the floor into a distance with a flat-ground pinhole model, using the mounting height, horizon line and field of view you set under Camera geometry. Sizes and speeds in the risk discs stay in image units. Treat distances as ±20% at best until the camera is properly calibrated.</p></details>
    <details><summary>How do the front and rear cameras work together?</summary><p>Each camera runs its own tracker and calibration. The gear switch picks the primary camera (Drive: front, Reverse: rear). A BRAKE on the other camera raises the overall advisory to at least SLOW, because someone is close beside or behind the car.</p></details>
    <details><summary>When does the alarm sound, and can I silence it?</summary><p>The alarm has five levels. It rises at once when a front or rear camera says BRAKE, when a person could reach the path soon, when the driver looks drowsy, or on a crash. It falls only after 1.5 s. Use the bell button in the top bar to mute sounds. The banner and the coloured status chip stay on. Browsers only allow sound after you have clicked or tapped the page once.</p></details>
    <details><summary>How does the SOS work, and does it really text anyone?</summary><p>SOS starts a cancellable countdown (10 s by default). When it ends the app prepares a message with your name, the reason, the time and a map link, and shows Text, WhatsApp and Call 112 buttons. A web page cannot send a text silently, so you tap Send in your messaging app. Pressing "I'm OK" cancels. Contacts are stored only in this browser.</p></details>
    <details><summary>Does the drowsiness monitor use my camera?</summary><p>Only if you press Webcam (beta). The default is a simulated driver. With the webcam on, the video is processed in your browser and never uploaded, but the face model has to be downloaded first, so it needs internet and is experimental.</p></details>
    <details><summary>The car is moving, why are there false detections?</summary><p>The motion detector assumes a fixed camera, so ego-motion makes the whole picture change. It warns when too much of the frame moves. For a moving car use the person detector, or analyse while the car is stopped or creeping.</p></details>
    <details><summary>Why does the car slow down when nobody is visible?</summary><p>That is the occlusion shield: a zone you marked near your path might hide someone, so the advisory is at least SLOW.</p></details>
    <details><summary>Why does it say “calibrating”?</summary><p>Each horizon needs about 40 matured forecasts before its conformal radius is used. Until then a conservative default radius is shown.</p></details>
    <details><summary>My video will not load</summary><p>Browsers decode MP4 (H.264) and WebM most reliably. Re-encode with: <code>ffmpeg -i in.mov -c:v libx264 -pix_fmt yuv420p out.mp4</code></p></details></div>
    <div class="card"><h3>Run the full project locally</h3><p class="sub">Python 3.10+, numpy and matplotlib.</p>
      ${[['Install and test', 'pip install -r requirements.txt\npython -m pytest -q'], ['Quick benchmark (20 s)', 'python confpark.py --episodes 20 --cal 40 --out results'], ['Full pipeline (about 6.5 min)', 'python confpark.py --episodes 100 --cal 120 --ml --suite --pareto --workers 2 --out results'], ['Rebuild this app and the 3D viewer', 'python make_3d.py confpark_3d.html\npython app/build_app.py']].map(([t, c]) => `<p class="sub" style="margin:12px 0 4px"><b>${t}</b></p><pre class="code">${esc(c)}<button class="btn sm copy" data-c="${esc(c)}">${ico('copy', 14)}</button></pre>`).join('')}</div></div>
  <div class="card" style="margin-top:16px"><div class="row"><h3 style="margin:0">Glossary</h3><span class="sp"></span><input type="text" id="glQ" placeholder="Search terms…" aria-label="Search glossary" style="min-width:220px"></div><dl class="gl" id="glList" style="margin-top:12px"></dl></div>
  <div class="card" style="margin-top:16px"><h3>Keyboard shortcuts</h3><div class="sc">${KEYS.map(([k, d]) => `<div><span>${d}</span><kbd>${k}</kbd></div>`).join('')}</div></div>
  <div class="callout" style="margin-top:16px">${ico('shield', 18)}<div><b>Limitations.</b> The simulator is a 2D kinematic model, not CARLA or real sensors. The video tool is an image-plane prototype that detects motion, not identity, and it cannot see people who are still, hidden or when the camera moves. Treat advisories as research output, never as a safety system.</div></div>`;
  const gl = () => { const q = $('#glQ').value.toLowerCase(); $('#glList').innerHTML = GLOSS.filter(([t, d]) => (t + d).toLowerCase().includes(q)).map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('') || '<dd>No match</dd>'; };
  $('#glQ').oninput = gl; gl(); $$('#v-help .copy').forEach(b => b.onclick = () => copyText(b.dataset.c));
}

/* ============================== SETTINGS ============================== */
function renderSettings() {
  const sw = (k, t, d) => `<label class="tg"><span>${t}${d ? `<br><small style="color:var(--mu)">${d}</small>` : ''}</span><span class="sw"><input type="checkbox" data-k="${k}" ${CFG[k] ? 'checked' : ''}><i></i></span></label>`;
  $('#v-settings').innerHTML = `<div class="grid g2"><div class="card"><h3>Appearance</h3><p class="sub">Changes apply instantly and are remembered on this device.</p>
    <div class="f"><span class="fl"><span>Theme</span></span><div class="seg" id="thSeg">${['system', 'light', 'dark'].map(t => `<button data-t="${t}" class="${CFG.theme === t ? 'on' : ''}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div></div>
    <div class="f" style="margin-top:14px"><span class="fl"><span>Accent colours</span></span><div class="swatches">${[['aurora', '#2dd4bf', '#60a5fa'], ['sunset', '#fb923c', '#f472b6'], ['violet', '#a78bfa', '#38bdf8'], ['forest', '#4ade80', '#22d3ee']].map(([n, a, b]) => `<button class="swatch ${CFG.palette === n ? 'on' : ''}" data-p="${n}" title="${n}" aria-label="${n} palette" style="background:linear-gradient(135deg,${a},${b})"></button>`).join('')}</div></div>
    <div class="f" style="margin-top:14px"><span class="fl"><span>Density</span></span><div class="seg" id="dnSeg">${['comfortable', 'compact'].map(t => `<button data-d="${t}" class="${CFG.density === t ? 'on' : ''}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div></div>
    <div style="margin-top:14px">${sw('reduceMotion', 'Reduce motion', 'Turns off animations and count-ups')}</div></div>
    <div class="card"><h3>Video analysis defaults</h3><p class="sub">Used when you open a new video. You can still change them in the side panel.</p>
    <div class="f"><span class="fl"><span>Detector</span></span><select data-k="detector"><option value="motion">Motion (offline, static camera)</option><option value="coco">Person detector (online, experimental)</option></select></div>
    <div class="f" style="margin-top:12px"><span class="fl"><span>Viewpoint</span></span><select data-k="view"><option value="ground">Ground level (use feet position)</option><option value="overhead">Overhead (use centre)</option></select></div>
    <div class="f" style="margin-top:12px"><span class="fl"><span>Miss rate α</span><b id="sA">${CFG.alpha}</b></span><input type="range" min="0.01" max="0.3" step="0.01" value="${CFG.alpha}" data-k="alpha" data-o="sA"></div>
    <div class="f" style="margin-top:12px"><span class="fl"><span>Stop time (s)</span><b id="sT">${CFG.stopT}</b></span><input type="range" min="0.4" max="2.5" step="0.1" value="${CFG.stopT}" data-k="stopT" data-o="sT"></div>
    <div style="margin-top:12px">${sw('shield', 'Occlusion shield on')}</div></div>
    <div class="card"><h3>Project details</h3><p class="sub">Shown on the title slide and the 3D viewer cover. Stored on this device only.</p>
    <div class="f"><span class="fl"><span>Project title</span></span><textarea data-pj="title" rows="3" placeholder="${esc(DEFAULT_TITLE)}"></textarea></div>
    <div class="f" style="margin-top:12px"><span class="fl"><span>Team members (one per line)</span></span><textarea data-pj="team" rows="3" placeholder="Name, register number"></textarea></div>
    <div class="f" style="margin-top:12px"><span class="fl"><span>Guide</span></span><input type="text" data-pj="guide" placeholder="Guide name"></div>
    <div class="f" style="margin-top:12px"><span class="fl"><span>College</span></span><input type="text" data-pj="college" placeholder="College name"></div>
    <div class="f" style="margin-top:12px"><span class="fl"><span>Department</span></span><input type="text" data-pj="dept" placeholder="Department"></div>
    <div class="f" style="margin-top:12px"><span class="fl"><span>Academic year</span></span><input type="text" data-pj="year" placeholder="2026 to 2027"></div></div>
    <div class="card"><h3>Data on this device</h3><p class="sub">Settings, saved paths per video name, and session summaries.</p>
    <div class="row"><button class="btn" id="stExp">${ico('download', 14)} Export settings</button><button class="btn" id="stImp">${ico('upload', 14)} Import settings</button><button class="btn" id="stClr">${ico('trash', 14)} Clear history</button><button class="btn" id="stRst">Reset to defaults</button></div><input type="file" id="stFile" accept="application/json" hidden></div>
    <div class="card"><h3>About</h3><p class="sub">ConfPark Studio v0.2 · single file, no tracking, no network needed (except the optional person detector).</p><p class="sub">Features: drag-and-drop upload, frame stepping, analysis cache and scrubbing, event timeline, editable path and occlusion zones with undo and redo, annotated recording, CSV and JSON export, command palette, themes.</p></div></div>`;
  $$('#thSeg button').forEach(b => b.onclick = () => { CFG.theme = b.dataset.t; saveCfg(); applyTheme(); renderSettings(); });
  $$('#dnSeg button').forEach(b => b.onclick = () => { CFG.density = b.dataset.d; saveCfg(); applyTheme(); renderSettings(); });
  $$('.swatch').forEach(b => b.onclick = () => { CFG.palette = b.dataset.p; saveCfg(); applyTheme(); renderSettings(); });
  $$('#v-settings [data-k]').forEach(el => { const k = el.dataset.k; if (el.tagName === 'SELECT') el.value = CFG[k]; el.oninput = el.onchange = () => { CFG[k] = el.type === 'checkbox' ? el.checked : (el.type === 'range' ? +el.value : el.value); if (el.dataset.o) $('#' + el.dataset.o).textContent = el.value; saveCfg(); if (k === 'reduceMotion') applyTheme(); V.syncControls(); }; });
  $$('#v-settings [data-pj]').forEach(el => { el.value = (CFG.proj || {})[el.dataset.pj] || ''; el.oninput = () => { CFG.proj = CFG.proj || {}; CFG.proj[el.dataset.pj] = el.value; saveCfg(); syncViewer(); }; });
  $('#stExp').onclick = () => download('confpark-settings.json', JSON.stringify(CFG, null, 2), 'application/json');
  $('#stImp').onclick = () => $('#stFile').click();
  $('#stFile').onchange = async e => { try { Object.assign(CFG, JSON.parse(await e.target.files[0].text())); saveCfg(); applyTheme(); renderSettings(); V.syncControls(); toast('Settings imported', 'good'); } catch (er) { toast('That file is not valid settings JSON', 'bad'); } };
  $('#stClr').onclick = () => { store.del('history'); toast('History cleared', 'good'); };
  $('#stRst').onclick = () => { Object.assign(CFG, DEF); saveCfg(); applyTheme(); renderSettings(); V.syncControls(); toast('Defaults restored', 'good'); };
}

/* ============================== CAMERA MODEL & DEMO SCENES ============================== */
const DEMO = { dur: 22, w: 960, h: 540 };
const DEMO_CAL = { camH: 1.2, hor: 0.40, hfov: 90 };
const MINCAL = 40, Q_FALLBACK = HOR.map(h => 0.3 + 0.7 * h);
const STCOL = { GO: '--good', SLOW: '--warn', BRAKE: '--bad' };
const RK = { GO: 0, SLOW: 1, BRAKE: 2 };
const camCal = kind => kind === 'demo' ? DEMO_CAL : { camH: CFG.camH, hor: CFG.horizon, hfov: CFG.hfov };
const fpx = (c, W) => (W / 2) / Math.tan(c.hfov * Math.PI / 360);
const projW = (c, X, Z, Y, W, H) => { const f = fpx(c, W); return [W / 2 + f * X / Z, c.hor * H + f * (c.camH - Y) / Z]; };
function groundRange(c, w, h, fy) { const d = fy - c.hor * h; if (d < 2) return null; const Z = fpx(c, w) * c.camH / d; return Z > 60 ? null : Z; }
function groundPoly(c, W, H) { return [[-1.1, 3], [1.1, 3], [1.1, 14], [-1.1, 14]].map(([X, Z]) => { const p = projW(c, X, Z, 0, W, H); return [clamp(p[0] / W, 0, 1), clamp(p[1] / H, 0.02, 0.99)]; }); }
const SLOT = 3.2, CARL = 2.3, Z0 = 3.5, CARCOL = ['#7f8c9d', '#a15c5c', '#5f7f9f', '#8c7aa8', '#6c8f78', '#b0a07a', '#7d8696'];
const SCENE = {
  front: { peds: [{ col: '#f59e0b', kf: [[2, 4.4, 9.45], [8.5, -4.4, 9.45]] },
    { col: '#3b82f6', kf: [[9.5, -4.4, 6.25], [11.5, -0.5, 6.25], [12.8, -0.5, 6.2], [13.6, -2.2, 6.0], [16, 4.4, 6.4]] },
    { col: '#ec4899', kf: [[17, 4.4, 12.65], [22, -3.5, 11.8]] }],
    zones: [[1.8, 5, 9, 9.9], [-5, -1.8, 5.8, 6.7], [1.8, 5, 12.2, 13.1]] },
  rear: { peds: [{ col: '#f59e0b', kf: [[2, -4.4, 6.25], [6, 0.4, 6.25], [7.5, 0.4, 6.2], [11, -4.4, 6.25]] },
    { col: '#3b82f6', kf: [[9, 0.3, 13], [15, 0, 5.2], [17, -0.1, 5.0]] },
    { col: '#ec4899', kf: [[17.5, 4.4, 9.45], [22, -1, 8.6]] }],
    zones: [[-5, -1.8, 5.8, 6.7], [1.8, 5, 9, 9.9]] }
};
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); return `rgb(${Math.min(255, (n >> 16 & 255) * f) | 0},${Math.min(255, (n >> 8 & 255) * f) | 0},${Math.min(255, (n & 255) * f) | 0})`; }
function poly4(g, pts) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); }
function pedW(p, t) { const k = p.kf; if (t < k[0][0] || t > k[k.length - 1][0]) return null; let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++; const a = k[i], b = k[i + 1], u = (t - a[0]) / (b[0] - a[0]); return { X: a[1] + (b[1] - a[1]) * u, Z: a[2] + (b[2] - a[2]) * u, v: Math.hypot(b[1] - a[1], b[2] - a[2]) / (b[0] - a[0]) }; }
function drawCamDemo(g, W, H, t, role) {
  const c = DEMO_CAL, f = fpx(c, W), hy = c.hor * H, P = (X, Z, Y) => projW(c, X, Z, Y || 0, W, H);
  let gr = g.createLinearGradient(0, 0, 0, hy); gr.addColorStop(0, '#222c44'); gr.addColorStop(1, '#55617b'); g.fillStyle = gr; g.fillRect(0, 0, W, hy + 1);
  gr = g.createLinearGradient(0, hy, 0, H); gr.addColorStop(0, '#5a606c'); gr.addColorStop(1, '#2a2e36'); g.fillStyle = gr; g.fillRect(0, hy, W, H - hy);
  g.strokeStyle = '#a9b1c0'; for (let z = 2; z < 36; z += 2) { const a = P(0, z), b = P(0, z + 1); g.lineWidth = Math.max(1, f * 0.12 / z); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  g.strokeStyle = '#6b7280'; [2.6, -2.6].forEach(X => { const a = P(X, 2), b = P(X, 40); g.lineWidth = 2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
  const objs = [];
  for (let k = 0; k < 9; k++) { const z0 = Z0 + k * SLOT;[1, -1].forEach((s, j) => objs.push({ car: 1, z: z0 + CARL / 2, z0, z1: z0 + CARL, s, col: CARCOL[(k * 2 + j + (role === 'rear' ? 3 : 0)) % 7] })); }
  SCENE[role].peds.forEach((p, i) => { const q = pedW(p, t); if (q) objs.push({ ped: 1, z: q.Z, q, col: p.col, i }); });
  objs.sort((a, b) => b.z - a.z);
  for (const o of objs) {
    if (o.car) {
      const x0 = 2.6 * o.s, x1 = 5 * o.s, H1 = 1.5, e = .1 * o.s;
      g.fillStyle = shade(o.col, .62); poly4(g, [P(x0, o.z0, 0), P(x0, o.z1, 0), P(x0, o.z1, H1), P(x0, o.z0, H1)]);
      g.fillStyle = shade(o.col, .96); poly4(g, [P(x0, o.z0, 0), P(x1, o.z0, 0), P(x1, o.z0, H1), P(x0, o.z0, H1)]);
      g.fillStyle = 'rgba(12,16,26,.6)'; poly4(g, [P(x0 + e, o.z0, .85), P(x1 - e, o.z0, .85), P(x1 - e, o.z0, 1.35), P(x0 + e, o.z0, 1.35)]);
    } else {
      const q = o.q, Z = q.Z, s = f / Z, px = W / 2 + f * q.X / Z, fy = hy + f * c.camH / Z, mv = q.v > 0.2, sw = mv ? Math.sin(t * 8 + o.i) * 0.14 * s : 0, bob = mv ? Math.abs(Math.sin(t * 8 + o.i)) * 0.03 * s : 0;
      g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(px, fy, 0.35 * s, 0.1 * s, 0, 0, 7); g.fill();
      g.strokeStyle = shade(o.col, .5); g.lineWidth = 0.17 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(px - 0.1 * s, fy - 0.85 * s - bob); g.lineTo(px - 0.1 * s + sw, fy); g.moveTo(px + 0.1 * s, fy - 0.85 * s - bob); g.lineTo(px + 0.1 * s - sw, fy); g.stroke(); g.lineCap = 'butt';
      g.fillStyle = o.col; rr(g, px - 0.26 * s, fy - 1.45 * s - bob, 0.52 * s, 0.65 * s, 0.15 * s); g.fill();
      g.fillStyle = '#f0d2b4'; g.beginPath(); g.arc(px, fy - 1.62 * s - bob, 0.12 * s, 0, 7); g.fill();
    }
  }
  const v = g.createRadialGradient(W / 2, H / 2, H * .4, W / 2, H / 2, H * .95); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  if (role === 'rear') { const b = g.createLinearGradient(0, H * .9, 0, H); b.addColorStop(0, 'rgba(10,12,18,0)'); b.addColorStop(1, 'rgba(10,12,18,.92)'); g.fillStyle = b; g.fillRect(0, H * .9, W, H * .1); }
}
function demoZones(role) { return SCENE[role].zones.map(([X0, X1, Z0_, Z1_]) => { const xs = [], ys = [];[X0, X1].forEach(X => [Z0_, Z1_].forEach(Z => [0, 1.7].forEach(Y => { const p = projW(DEMO_CAL, X, Z, Y, DEMO.w, DEMO.h); xs.push(p[0] / DEMO.w); ys.push(p[1] / DEMO.h); }))); const x = Math.min(...xs), y = Math.min(...ys); return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }; }); }
const demoPoly = () => groundPoly(DEMO_CAL, DEMO.w, DEMO.h);

/* ============================== LIVE 3D DEMO (three.js) ============================== */
/* One shared parking lot. The ego vehicle sits at the origin; the front camera looks -Z from the front bumper, the rear camera looks +Z from the rear
   bumper. Scripted pedestrians walk around. Each camera is rendered live, copied into the same canvas the analysis reads, so the detector sees real 3D renders. */
const D3 = { ok: false, failed: false, why: '', az: 0.9, el: 0.62, rad: 26, auto: true, mode: 'orbit' };
const CAR_COL = CARCOL.map(c => parseInt(c.slice(1), 16));
const EGO_Z = 2.0;
const mapW = (role, X, Z) => role === 'front' ? [X, -EGO_Z - Z] : [-X, EGO_Z + Z];
function d3init() {
  if (D3.ok || D3.failed) return D3.ok;
  try {
    const T = window.THREE; if (!T) throw new Error('three.js not loaded');
    const cv = document.createElement('canvas'); cv.width = DEMO.w; cv.height = DEMO.h;
    const r = new T.WebGLRenderer({ canvas: cv, antialias: true }); r.setPixelRatio(1); r.setSize(DEMO.w, DEMO.h, false);
    const sc = new T.Scene(); sc.background = new T.Color(0x2a3552); sc.fog = new T.Fog(0x55617b, 32, 75);
    sc.add(new T.HemisphereLight(0xb4c2e0, 0x30343c, 0.95)); const dl = new T.DirectionalLight(0xffffff, 0.65); dl.position.set(4, 12, 6); sc.add(dl);
    const mat = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o || {})), box = (w, h, d) => new T.BoxGeometry(w, h, d);
    const add = (geo, m, x, y, z, parent) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); (parent || sc).add(o); return o; };
    const ground = new T.Mesh(new T.PlaneGeometry(70, 170), mat(0x4d525e)); ground.rotation.x = -Math.PI / 2; sc.add(ground);
    const paint = mat(0xaeb6c4), dash = box(0.12, 0.02, 1), edge = box(0.08, 0.02, 130), wall = box(46, 7, 1), poleG = new T.CylinderGeometry(0.08, 0.08, 6, 8), lampG = new T.SphereGeometry(0.22, 10, 8), lampM = new T.MeshBasicMaterial({ color: 0xffe9a8 });
    for (let z = -64; z < 64; z += 2) add(dash, paint, 0, 0.012, z + 0.5);
    [2.6, -2.6].forEach(x => add(edge, mat(0x6b7280), x, 0.01, 0));
    [-46, 46].forEach(z => add(wall, mat(0x3b4559), 0, 3.5, z));
    for (let z = -40; z <= 40; z += 12) [-9, 9].forEach(x => { add(poleG, mat(0x20242d), x, 3, z); add(lampG, lampM, x, 6.1, z); });
    // cars
    const bodyG = box(4.4, 0.7, 2.0), cabG = box(2.3, 0.55, 1.8), winG = box(2.0, 0.3, 1.86), wheelG = new T.CylinderGeometry(0.3, 0.3, 0.25, 14), decalG = new T.PlaneGeometry(4.6, 2.2), winM = mat(0x0c101a), wheelM = mat(0x15171c), decalM = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }), cm = {};
    const carMat = c => cm[c] || (cm[c] = mat(c));
    function addCar(x, z, dir, ci) {
      const g = new T.Group(), m = carMat(CAR_COL[ci % CAR_COL.length]);
      add(bodyG, m, 2.2, 0.6, 0, g); add(cabG, m, 2.7, 1.225, 0, g); add(winG, winM, 2.7, 1.25, 0, g);
      [[0.9, 0.95], [0.9, -0.95], [3.5, 0.95], [3.5, -0.95]].forEach(([wx, wz]) => { const w = add(wheelG, wheelM, wx, 0.3, wz, g); w.rotation.x = Math.PI / 2; });
      const d = add(decalG, decalM, 2.2, 0.015, 0, g); d.rotation.x = -Math.PI / 2;
      g.position.set(x, 0, z); g.rotation.y = dir > 0 ? 0 : Math.PI; sc.add(g);
    }
    let ci = 0; const zs = [];
    for (let k = 0; k < 9; k++) { const o = 3.5 + k * SLOT + CARL / 2; zs.push(-(EGO_Z + o), EGO_Z + o); }
    for (let j = 0; j < 3; j++) zs.push(-5.5 + j * SLOT + CARL / 2);
    zs.forEach(z => { addCar(2.6, z, 1, ci++); addCar(-2.6, z, -1, ci++); });
    // ego vehicle (visible only in the world view: layer 1)
    const ego = new T.Group(), em = mat(0x14b8a6);
    add(box(1.85, 0.7, 4.4), em, 0, 0.6, 0, ego); add(box(1.6, 0.55, 2.3), em, 0, 1.225, 0.2, ego); add(box(1.64, 0.3, 2.0), winM, 0, 1.25, 0.2, ego);
    ego.traverse(o => o.layers.set(1)); sc.add(ego);
    // pedestrians
    const skin = mat(0xf0d2b4), legG = new T.CylinderGeometry(0.075, 0.075, 0.85, 8), torG = new T.CylinderGeometry(0.2, 0.23, 0.65, 10), headG = new T.SphereGeometry(0.125, 12, 10), armG = new T.CylinderGeometry(0.05, 0.05, 0.6, 8), shG = new T.CircleGeometry(0.4, 16), shM = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false });
    const peds = { front: [], rear: [] };
    ['front', 'rear'].forEach(role => SCENE[role].peds.forEach((p, i) => {
      const col = parseInt(p.col.slice(1), 16), body = mat(col), pants = mat(0x2b3040), g = new T.Group(), pv = (x, y, geo, m) => { const q = new T.Group(); q.position.set(x, y, 0); const o = new T.Mesh(geo, m); o.position.y = -geo.parameters.height / 2; q.add(o); g.add(q); return q; };
      const legL = pv(-0.1, 0.85, legG, pants), legR = pv(0.1, 0.85, legG, pants), armL = pv(-0.27, 1.4, armG, body), armR = pv(0.27, 1.4, armG, body);
      add(torG, body, 0, 1.125, 0, g); add(headG, skin, 0, 1.62, 0, g); const sh = add(shG, shM, 0, 0.02, 0, g); sh.rotation.x = -Math.PI / 2;
      g.userData = { legL, legR, armL, armR }; if (role === 'front' && i === 2 || role === 'rear' && i === 2) g.scale.setScalar(0.85); g.visible = false; sc.add(g); peds[role].push(g);
    }));
    // cameras
    const vfov = 2 * Math.atan(Math.tan(Math.PI / 4) * DEMO.h / DEMO.w) * 180 / Math.PI;
    const mk = (ry, z) => { const c = new T.PerspectiveCamera(vfov, DEMO.w / DEMO.h, 0.15, 90); c.position.set(0, DEMO_CAL.camH, z); c.rotation.y = ry; c.setViewOffset(DEMO.w, DEMO.h, 0, (0.5 - DEMO_CAL.hor) * DEMO.h, DEMO.w, DEMO.h); return c; };
    const cams = { front: mk(0, -EGO_Z), rear: mk(Math.PI, EGO_Z) };
    const wcam = new T.PerspectiveCamera(42, DEMO.w / DEMO.h, 0.5, 220); wcam.layers.enable(1);
    // world-view overlays (layer 1): corridor, discs, camera frustums
    const ov = {}, L1 = o => { o.layers.set(1); o.traverse && o.traverse(c => c.layers.set(1)); return o; };
    ['front', 'rear'].forEach(role => {
      const pos = new Float32Array(16 * 3), idx = []; for (let i = 1; i < 15; i++) idx.push(0, i, i + 1);
      const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.BufferAttribute(pos, 3)); cg.setIndex(idx);
      const cmat = new T.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide }), corr = L1(new T.Mesh(cg, cmat)); corr.frustumCulled = false; sc.add(corr);
      const lp = new Float32Array(17 * 3), lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lp, 3)); const lmat = new T.LineBasicMaterial({ color: 0x2dd4bf }), line = L1(new T.Line(lg, lmat)); line.frustumCulled = false; sc.add(line);
      const fr = new Float32Array([0, 0.06, 0, -18, 0.06, 18, 0, 0.06, 0, 18, 0.06, 18]); if (role === 'front') { fr[2] = -EGO_Z; fr[8] = -EGO_Z; fr[5] = -EGO_Z - 18; fr[11] = -EGO_Z - 18; } else { fr[2] = EGO_Z; fr[8] = EGO_Z; fr[5] = EGO_Z + 18; fr[11] = EGO_Z + 18; fr[3] = 18; fr[9] = -18; }
      const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fr, 3)); const fl = L1(new T.LineSegments(fg, new T.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.5 }))); fl.frustumCulled = false; sc.add(fl);
      const discs = []; for (let i = 0; i < 6; i++) { const grp = []; for (let h = 0; h < 3; h++) { const m = new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }), d = new T.Mesh(new T.CircleGeometry(1, 40), m); d.rotation.x = -Math.PI / 2; const ring = new T.Mesh(new T.RingGeometry(0.93, 1, 48), new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9, side: T.DoubleSide })); d.add(ring); L1(d); d.visible = false; d.frustumCulled = false; sc.add(d); grp.push(d); }
        const dot = L1(new T.Mesh(new T.SphereGeometry(0.22, 12, 10), new T.MeshBasicMaterial({ color: 0x38bdf8 }))); dot.visible = false; sc.add(dot); discs.push({ grp, dot }); }
      ov[role] = { corr, cg, cmat, line, lg, lmat, discs };
    });
    Object.assign(D3, { ok: true, T, cv, r, sc, cams, wcam, peds, ov });
  } catch (e) { D3.failed = true; D3.why = String(e && e.message || e); console.warn('3D demo unavailable, using 2D fallback:', D3.why); }
  return D3.ok;
}
function pedVel(p, t) { const k = p.kf; let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++; const a = k[i], b = k[i + 1], dt = b[0] - a[0]; return [(b[1] - a[1]) / dt, (b[2] - a[2]) / dt]; }
function d3setPeds(role, t) {
  SCENE[role].peds.forEach((p, i) => {
    const g = D3.peds[role][i], q = pedW(p, t); if (!q) { g.visible = false; return; }
    const [wx, wz] = mapW(role, q.X, q.Z), [vx, vz] = pedVel(p, t), sx = role === 'front' ? vx : -vx, sz = role === 'front' ? -vz : vz, mv = q.v > 0.2, ph = t * 7 + i, sw = mv ? Math.sin(ph) * 0.6 : 0, u = g.userData;
    g.visible = true; g.position.set(wx, mv ? Math.abs(Math.sin(ph)) * 0.025 : 0, wz); g.rotation.y = Math.atan2(sx, sz);
    u.legL.rotation.x = sw; u.legR.rotation.x = -sw; u.armL.rotation.x = -sw * 0.8; u.armR.rotation.x = sw * 0.8;
  });
}
function d3hidePeds(role) { D3.peds[role].forEach(g => { g.visible = false; }); }
function d3drawCam(g, role, t, W, H) {
  d3setPeds(role, t); D3.r.render(D3.sc, D3.cams[role]); g.drawImage(D3.cv, 0, 0, W, H);
  if (role === 'rear') { const b = g.createLinearGradient(0, H * .92, 0, H); b.addColorStop(0, 'rgba(10,12,18,0)'); b.addColorStop(1, 'rgba(10,12,18,.9)'); g.fillStyle = b; g.fillRect(0, H * .92, W, H * .08); }
}
const d3col = (st, tt) => { try { return new D3.T.Color(css(tt != null ? (tt <= CFG.stopT ? '--bad' : '--warn') : (st ? STCOL[st] : '--ac'))); } catch (e) { return new D3.T.Color(0x38bdf8); } };
function d3overlay(role, cam, res) {
  if (!D3.ok) return; const O = D3.ov[role], W = DEMO.w, H = DEMO.h, st = res ? res.state : null;
  const c = (() => { try { return new D3.T.Color(css(st ? STCOL[st] : '--ac')); } catch (e) { return new D3.T.Color(0x2dd4bf); } })(); O.cmat.color.copy(c); O.lmat.color.copy(c);
  const pts = cam.poly.slice(0, 15).map(p => { const Z = groundRange(DEMO_CAL, W, H, p[1] * H); return Z == null ? null : mapW(role, (p[0] - 0.5) * 2 * Z, Z); });
  if (pts.length >= 3 && pts.every(Boolean)) {
    const pa = O.cg.attributes.position.array, la = O.lg.attributes.position.array; pts.forEach((p, i) => { pa[i * 3] = p[0]; pa[i * 3 + 1] = 0.04; pa[i * 3 + 2] = p[1]; la[i * 3] = p[0]; la[i * 3 + 1] = 0.05; la[i * 3 + 2] = p[1]; });
    la[pts.length * 3] = pts[0][0]; la[pts.length * 3 + 1] = 0.05; la[pts.length * 3 + 2] = pts[0][1]; O.cg.attributes.position.needsUpdate = true; O.lg.attributes.position.needsUpdate = true; O.cg.setDrawRange(0, (pts.length - 2) * 3); O.lg.setDrawRange(0, pts.length + 1); O.corr.visible = O.line.visible = true;
  } else O.corr.visible = O.line.visible = false;
  const trs = res ? res.tracks : [];
  O.discs.forEach((d, i) => {
    const tr = trs[i]; if (!tr) { d.dot.visible = false; d.grp.forEach(x => { x.visible = false; }); return; }
    const col = d3col(null, tr.ttc); const Z0 = groundRange(DEMO_CAL, W, H, tr.y * H);
    if (Z0 == null) { d.dot.visible = false; } else { const [wx, wz] = mapW(role, (tr.x - 0.5) * 2 * Z0, Z0); d.dot.position.set(wx, 0.22, wz); d.dot.material.color.copy(col); d.dot.visible = true; }
    [1, 3, 6].forEach((hi, k) => { const m = d.grp[k], q = tr.discs[hi], Z = groundRange(DEMO_CAL, W, H, q[1] * H); if (Z == null) { m.visible = false; return; } const [wx, wz] = mapW(role, (q[0] - 0.5) * 2 * Z, Z); m.position.set(wx, 0.05 + k * 0.004, wz); m.scale.setScalar(Math.max(0.15, q[2] * 2 * Z)); m.material.color.copy(col); m.material.opacity = 0.24 - k * 0.05; m.children[0].material.color.copy(col); m.visible = true; });
  });
}
function d3drawWorld(g, W, H, now) {
  if (!D3.ok) return; ['front', 'rear'].forEach(role => { const on = CAMS[role] && CAMS[role].kind === 'demo'; D3.ov[role].corr.visible = D3.ov[role].line.visible = on && D3.ov[role].corr.visible; if (!on) { d3hidePeds(role); D3.ov[role].discs.forEach(d => { d.dot.visible = false; d.grp.forEach(x => { x.visible = false; }); }); } });
  if (D3.auto && D3.mode === 'orbit') D3.az += 0.0035;
  const w = D3.wcam; let x, y, z;
  if (D3.mode === 'top') { w.position.set(0, 46, 0.01); w.lookAt(0, 0, 0); }
  else if (D3.mode === 'follow') { w.position.set(0, 5.5, 14); w.lookAt(0, 1, -10); }
  else { x = Math.sin(D3.az) * Math.cos(D3.el) * D3.rad; z = Math.cos(D3.az) * Math.cos(D3.el) * D3.rad; y = Math.sin(D3.el) * D3.rad; w.position.set(x, y, z); w.lookAt(0, 0.5, 0); }
  D3.r.render(D3.sc, w); g.drawImage(D3.cv, 0, 0, W, H);
}

/* ============================== VIDEO: shared panel, layout, cameras ============================== */
const COCO = { model: null, loading: null, failed: false };
const CAMS = { front: null, rear: null };
let ACT = null, vBuilt = false, lastCombo = 0, lastWorld = 0, prevNow = 0;
const allCams = fn => ['front', 'rear'].forEach(r => CAMS[r] && fn(CAMS[r]));
const roleName = r => r === 'front' ? 'Front' : 'Rear';
function targets(c) { return CFG.sync && CFG.layout === 'both' && CAMS.front && CAMS.rear && CAMS.front.kind && CAMS.rear.kind ? [CAMS.front, CAMS.rear] : [c]; }

function buildVideoView() {
  $('#v-video').innerHTML = `
  <div class="vgrid"><div>
    <div class="card vtool"><div class="row">
      <div class="seg" id="layoutSeg" role="group" aria-label="Camera layout"><button data-l="front">${ico('video', 14)} Front</button><button data-l="rear">${ico('video', 14)} Rear</button><button data-l="both">Front + Rear</button></div>
      <div class="seg" id="gearSeg" role="group" aria-label="Gear" data-tip="Gear decides which camera drives the overall advisory. In reverse the rear camera is primary."><button data-g="D">Drive</button><button data-g="R">Reverse</button></div>
      <button class="btn sm" id="syncBtn" data-tip="Play, pause, seek and step both cameras together">${ico('play', 14)} <span>Sync</span></button>
      <button class="btn sm" id="worldBtn" data-tip="Show or hide the live 3D world view of the demo lot">${ico('cube', 14)} <span>3D world</span></button><span class="sp"></span><div id="combo" class="row"></div></div></div>
    <div class="card" id="worldCard" hidden style="margin-top:14px"><div class="row"><h3 style="margin:0">${ico('cube', 18)} Live 3D world</h3><span class="chip">digital twin of the demo lot</span><span class="sp"></span><div class="seg" id="worldSeg"><button data-m="orbit">Orbit</button><button data-m="top">Top</button><button data-m="follow">Chase</button></div><button class="btn sm" id="worldAuto">Auto-orbit</button><button class="btn sm" id="worldHide" aria-label="Hide 3D world">${ico('x', 14)}</button></div>
      <div class="stage" style="margin-top:10px"><canvas id="worldCv" width="960" height="540" style="cursor:grab"></canvas></div>
      <div class="legend"><span><i style="background:var(--good)"></i>path GO</span><span><i style="background:var(--warn)"></i>SLOW</span><span><i style="background:var(--bad)"></i>BRAKE</span><span>Discs on the ground are the conformal risk regions at 0.8 s, 1.6 s and 2.8 s, converted from the camera view. Drag to orbit, scroll to zoom.</span></div></div>
    <div class="camgrid" id="camgrid"><section class="cam" data-role="front"></section><section class="cam" data-role="rear"></section></div></div>
    <aside class="panel" id="vPanel">
      <div class="card" style="padding:14px"><div class="row"><b>Source <span id="srcLbl" class="chip ac"></span></b><span class="sp"></span><button class="btn sm" id="pickBtn2">${ico('upload', 14)} Upload</button><button class="btn sm" id="demoBtn2" data-tip="Load synthetic front and rear demo clips">${ico('film', 14)} Demos</button><button class="btn sm" id="rmBtn" title="Remove the active camera's video">${ico('trash', 14)}</button></div>
        <p class="sub" style="margin:8px 0 0">Click a camera to make it active. Drag a video onto a camera to load it there.</p></div>
      <details class="acc" open><summary>${ico('video', 16)} Detection</summary><div class="body">
        <div class="f"><span class="fl"><span>Detector</span></span><select data-s="detector"><option value="motion">Motion (offline, static camera)</option><option value="coco">Person detector (online, experimental)</option></select></div>
        <div class="f"><span class="fl"><span>Viewpoint of uploaded videos <span class="help-i" data-tip="Ground level: front or rear camera, uses the point where the person touches the floor and estimates distance. Overhead: top-down, uses the blob centre.">?</span></span></span><select data-s="view"><option value="ground">Ground level (front / rear camera)</option><option value="overhead">Overhead (top-down)</option></select></div>
        <label class="f"><span class="fl"><span>Motion sensitivity <span class="help-i" data-tip="Pixel brightness change that counts as movement. Lower finds fainter motion but picks up more noise.">?</span></span><b data-o="sens"></b></span><input type="range" min="8" max="60" step="1" data-s="sens"></label>
        <label class="f"><span class="fl"><span>Minimum object size</span><b data-o="minBlob"></b></span><input type="range" min="0.0002" max="0.003" step="0.0001" data-s="minBlob"></label>
        <label class="f"><span class="fl"><span>Analysis rate</span><b data-o="anaFps"></b></span><input type="range" min="5" max="20" step="1" data-s="anaFps"></label></div></details>
      <details class="acc" open><summary>${ico('camera', 16)} Camera geometry</summary><div class="body">
        <label class="f"><span class="fl"><span>Mounting height <span class="help-i" data-tip="Height of the camera above the ground. With the horizon line it lets the app estimate each person's distance (ground-plane model). Demo clips use fixed values.">?</span></span><b data-o="camH"></b></span><input type="range" min="0.5" max="3" step="0.1" data-s="camH"></label>
        <label class="f"><span class="fl"><span>Horizon line <span class="help-i" data-tip="Where the horizon sits in the picture, as a share of image height. Drag until the dotted line matches the real horizon.">?</span></span><b data-o="horizon"></b></span><input type="range" min="0.15" max="0.7" step="0.01" data-s="horizon"></label>
        <label class="f"><span class="fl"><span>Horizontal field of view</span><b data-o="hfov"></b></span><input type="range" min="50" max="130" step="1" data-s="hfov"></label>
        <label class="tg"><span>Range bands and horizon</span><span class="sw"><input type="checkbox" data-s="showRange"><i></i></span></label></div></details>
      <details class="acc" open><summary>${ico('shield', 16)} Conformal risk</summary><div class="body">
        <label class="f"><span class="fl"><span>Miss rate α <span class="help-i" data-tip="How often a risk disc may miss the person. Smaller α means larger discs: safer and more cautious.">?</span></span><b data-o="alpha"></b></span><input type="range" min="0.01" max="0.3" step="0.01" data-s="alpha"></label>
        <label class="f"><span class="fl"><span>ACI step γ <span class="help-i" data-tip="How fast α adapts online. 0 turns adaptation off.">?</span></span><b data-o="gamma"></b></span><input type="range" min="0" max="0.1" step="0.005" data-s="gamma"></label>
        <label class="f"><span class="fl"><span>Stop time <span class="help-i" data-tip="Time your vehicle needs to stop, including reaction delay. A disc reaching your path sooner than this means BRAKE.">?</span></span><b data-o="stopT"></b></span><input type="range" min="0.4" max="2.5" step="0.1" data-s="stopT"></label>
        <label class="tg"><span>Occlusion shield</span><span class="sw"><input type="checkbox" data-s="shield"><i></i></span></label>
        <label class="f"><span class="fl"><span>Shield reach, ground view <span class="help-i" data-tip="How far (in metres, sideways) from your path a hidden gap can be and still arm the shield.">?</span></span><b data-o="shieldM"></b></span><input type="range" min="0.5" max="6" step="0.5" data-s="shieldM"></label>
        <label class="f"><span class="fl"><span>Shield reach, overhead</span><b data-o="shieldDist"></b></span><input type="range" min="0.01" max="0.3" step="0.01" data-s="shieldDist"></label>
        <button class="btn sm" id="resetCal">Reset calibration and analysis</button></div></details>
      <details class="acc"><summary>${ico('camera', 16)} Display</summary><div class="body">
        ${[['showDiscs', 'Risk discs'], ['allH', 'All 7 horizons'], ['showPaths', 'Forecast paths'], ['showTrails', 'Trails'], ['showBoxes', 'Boxes and labels']].map(([k, t]) => `<label class="tg"><span>${t}</span><span class="sw"><input type="checkbox" data-s="${k}"><i></i></span></label>`).join('')}</div></details>
      <details class="acc"><summary>${ico('download', 16)} Export (active camera)</summary><div class="body">
        <button class="btn sm" id="exCsv">${ico('download', 14)} Frame results (CSV)</button><button class="btn sm" id="exJson">${ico('download', 14)} Full analysis (JSON)</button><button class="btn sm" id="exSnap">${ico('camera', 14)} Snapshot (PNG)</button><button class="btn sm" id="exSave">${ico('check', 14)} Save session summary</button></div></details>
      <div class="callout info" style="font-size:12.5px">${ico('shield', 18)}<div><b>Image-plane prototype.</b> Distances come from a flat-ground pinhole model and need the camera height and horizon set correctly. The motion detector needs a stopped or fixed camera: when the car itself is moving, switch to the person detector.</div></div>
    </aside></div>`;
}
const FMT = { sens: v => v, minBlob: v => (v * 320 * 180).toFixed(0) + ' px²', anaFps: v => v + ' fps', alpha: v => v.toFixed(2) + ' (' + ((1 - v) * 100).toFixed(0) + '%)', gamma: v => v.toFixed(3), stopT: v => v.toFixed(1) + ' s', shieldDist: v => (v * 100).toFixed(0) + '%', camH: v => v.toFixed(1) + ' m', horizon: v => (v * 100).toFixed(0) + '%', hfov: v => v + '°', shieldM: v => v.toFixed(1) + ' m' };
function syncPanel() {
  if (!$('#vPanel')) return;
  $$('#vPanel [data-s]').forEach(el => { const k = el.dataset.s; if (el.type === 'checkbox') el.checked = !!CFG[k]; else el.value = CFG[k]; });
  $$('#vPanel [data-o]').forEach(el => { const k = el.dataset.o; el.textContent = FMT[k] ? FMT[k](CFG[k]) : CFG[k]; });
  $$('#layoutSeg button').forEach(b => b.classList.toggle('on', b.dataset.l === CFG.layout));
  $$('#gearSeg button').forEach(b => b.classList.toggle('on', b.dataset.g === CFG.gear));
  const sb = $('#syncBtn'); if (sb) { sb.classList.toggle('on', !!CFG.sync); sb.style.display = CFG.layout === 'both' ? '' : 'none'; $('span', sb).textContent = CFG.sync ? 'Sync on' : 'Sync off'; }
  const sl = $('#srcLbl'); if (sl && ACT) sl.textContent = roleName(ACT.role);
  $$('.cam').forEach(s => s.classList.toggle('act', CFG.layout === 'both' && CAMS[s.dataset.role] === ACT));
  $$('#worldSeg button').forEach(b => b.classList.toggle('on', b.dataset.m === D3.mode)); const wa = $('#worldAuto'); if (wa) wa.classList.toggle('on', D3.auto && D3.mode === 'orbit'); const wb = $('#worldBtn'); if (wb) wb.classList.toggle('on', !!CFG.world);
}
function applyLayout() {
  const g = $('#camgrid'); if (!g) return; g.classList.toggle('both', CFG.layout === 'both');
  ['front', 'rear'].forEach(r => { const sec = $(`.cam[data-role="${r}"]`), vis = CFG.layout === 'both' || CFG.layout === r; sec.hidden = !vis; if (!vis && CAMS[r]) CAMS[r].rawPause(); });
  if (CFG.layout !== 'both') ACT = CAMS[CFG.layout]; else if (!ACT) ACT = CAMS.front;
  syncPanel(); allCams(c => c.kind && c.drawAll());
}
function updateCombo() {
  const el = $('#combo'); if (!el) return; const st = c => { const r = c && c.kind && c.res(c.t); return r ? r.state : null; };
  const f = st(CAMS.front), r = st(CAMS.rear), prim = CFG.gear === 'R' ? 'rear' : 'front', ps = prim === 'front' ? f : r, os = prim === 'front' ? r : f;
  let o = ps; const oe = os === 'BRAKE' ? 'SLOW' : os; if (oe && (!o || RK[oe] > RK[o])) o = oe;
  const pill = (n, s) => `<span class="chip">${n} <span class="state ${s || ''}" style="padding:2px 8px">${s || '–'}</span></span>`;
  const key = [f, r, prim].join('|'); if (el._k === key) return; el._k = key;
  el.innerHTML = pill('Front', f) + pill('Rear', r) + `<span class="chip ac" data-tip="${roleName(prim)} camera is primary (${CFG.gear === 'R' ? 'reverse' : 'drive'}). A BRAKE on the other camera raises the overall advisory to at least SLOW.">Overall <span class="state ${o || ''}" style="padding:2px 8px">${o || 'READY'}</span></span>`;
}
function loadDemos() {
  if (!vBuilt) { VAPI.onShow(); }
  CFG.layout = 'both'; saveCfg(); applyLayout(); allCams(c => c.loadDemo(true)); ACT = CAMS.front; syncPanel();
  toast('Demo clips loaded: front and rear cameras. Press Space to play both.', 'good', 4200);
}
function initVideoUI() {
  buildVideoView();
  CAMS.front = createCam('front', $('.cam[data-role="front"]')); CAMS.rear = createCam('rear', $('.cam[data-role="rear"]')); ACT = CAMS.front;
  allCams(c => c.init());
  $$('.cam').forEach(s => s.addEventListener('pointerdown', () => { const c = CAMS[s.dataset.role]; if (c !== ACT) { ACT = c; syncPanel(); } }, true));
  $$('#layoutSeg button').forEach(b => b.onclick = () => { CFG.layout = b.dataset.l; saveCfg(); applyLayout(); });
  $$('#gearSeg button').forEach(b => b.onclick = () => { CFG.gear = b.dataset.g; saveCfg(); syncPanel(); const e = $('#combo'); if (e) e._k = ''; updateCombo(); });
  $('#syncBtn').onclick = () => { CFG.sync = !CFG.sync; saveCfg(); syncPanel(); };
  $('#pickBtn2').onclick = () => ACT.pickFile(); $('#demoBtn2').onclick = loadDemos; $('#rmBtn').onclick = () => ACT.unload();
  $('#resetCal').onclick = () => { ACT.resetAnalysis(); toast('Analysis reset', 'good'); };
  $('#exSnap').onclick = () => ACT.snapshot(); $('#exCsv').onclick = () => ACT.exportCsv(); $('#exJson').onclick = () => ACT.exportJson(); $('#exSave').onclick = () => ACT.saveSession(true);
  $$('#vPanel [data-s]').forEach(el => { const k = el.dataset.s; el.oninput = el.onchange = () => { CFG[k] = el.type === 'checkbox' ? el.checked : (el.tagName === 'SELECT' ? el.value : +el.value); saveCfg(); syncPanel(); if (k === 'alpha') allCams(c => c.resetAlpha()); if (k === 'detector' && CFG.detector === 'coco') ACT.ensureCoco(); allCams(c => c.kind && c.render()); }; });
  let dragN = 0; const hl = (on, e) => { if (curView !== 'video') return; const s = e && e.target.closest && e.target.closest('.cam'); $$('.cam .drop').forEach(d => d.classList.toggle('over', on && (!s || s.contains(d)))); };
  addEventListener('dragenter', e => { if ([...(e.dataTransfer.types || [])].includes('Files')) { dragN++; hl(true, e); } }); addEventListener('dragleave', () => { dragN = Math.max(0, dragN - 1); if (!dragN) hl(false); });
  addEventListener('dragover', e => { if ([...(e.dataTransfer.types || [])].includes('Files')) e.preventDefault(); });
  addEventListener('drop', e => { dragN = 0; hl(false); const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (!f) return; e.preventDefault(); go('video'); const s = e.target.closest && e.target.closest('.cam'); const c = s ? CAMS[s.dataset.role] : ACT; ACT = c; syncPanel(); c.loadFile(f); });
  const wc = $('#worldCv'); let wd = null;
  wc.onpointerdown = e => { wd = [e.clientX, e.clientY]; wc.setPointerCapture(e.pointerId); wc.style.cursor = 'grabbing'; D3.auto = false; D3.mode = 'orbit'; syncPanel(); };
  wc.onpointermove = e => { if (!wd) return; D3.az -= (e.clientX - wd[0]) * 0.008; D3.el = clamp(D3.el + (e.clientY - wd[1]) * 0.006, 0.12, 1.45); wd = [e.clientX, e.clientY]; };
  wc.onpointerup = () => { wd = null; wc.style.cursor = 'grab'; };
  wc.addEventListener('wheel', e => { e.preventDefault(); D3.rad = clamp(D3.rad * (1 + Math.sign(e.deltaY) * 0.08), 10, 50); }, { passive: false });
  $$('#worldSeg button').forEach(b => b.onclick = () => { D3.mode = b.dataset.m; syncPanel(); });
  $('#worldAuto').onclick = () => { D3.auto = !D3.auto; D3.mode = 'orbit'; syncPanel(); };
  $('#worldHide').onclick = () => { CFG.world = false; saveCfg(); syncPanel(); }; $('#worldBtn').onclick = () => { CFG.world = !CFG.world; saveCfg(); syncPanel(); };
  applyLayout();
}
const VAPI = {
  onShow() { if (!vBuilt) { vBuilt = true; initVideoUI(); } else { syncPanel(); applyLayout(); } allCams(c => c.kind && c.drawAll()); },
  pause() { allCams(c => c.rawPause()); },
  loadDemo() { loadDemos(); },
  syncControls: syncPanel,
  pickFile() { if (!vBuilt) VAPI.onShow(); ACT && ACT.pickFile(); },
  saveSession() { allCams(c => c.saveSession()); }
};
const V = new Proxy(VAPI, { get(t, k) { if (k in t) return t[k]; return ACT ? ACT[k] : undefined; }, set(t, k, v) { if (ACT) ACT[k] = v; return true; } });

/* ============================== VIDEO: one camera ============================== */
function createCam(role, root) {
  const $c = s => root.querySelector(s), $$c = s => [...root.querySelectorAll(s)];
  const V = { role, kind: null, el: null, name: '', size: 0, dur: 0, vw: 0, vh: 0, cw: 960, ch: 540, t: 0, playing: false, rate: 1, frameDur: 1 / 30, poly: [], zones: [], sel: -1, tool: 'select', drag: null, hist: [], hi: -1, geoKey: '', url: null, rec: null, recCv: null, cache: new Map(), events: [], evState: 'GO', raw: { s: 'GO', n: 0 }, brakes: 0, slows: 0, minTTC: null, lastMetrics: 0, sessionSaved: false, cc: { last: null, busy: false }, last: null, afterSeek: null };
  const A = { w: 320, h: 180, cv: document.createElement('canvas'), cx: null, g: null, bg: null, df: null, fg: null, dil: null, tmp: null, vis: null, stack: null, lastP: -1, nextId: 1, tracks: [], pool: HOR.map(() => []), sorted: HOR.map(() => null), dirty: HOR.map(() => false), alphaT: HOR.map(() => CFG.alpha), cov: HOR.map(() => ({ n: 0, hit: 0 })), warm: 0, frames: 0, fgFrac: 0, warnedMotion: false };
  V.A = A; V.cal = function () { return camCal(this.kind); }; V.ensureCoco = () => ensureCoco(); V.resetAlpha = () => { A.alphaT = HOR.map(() => CFG.alpha); };
  const front = role === 'front';
  V.build = function () {
    root.innerHTML = `
    <div class="camhead"><b>${front ? 'Front camera' : 'Rear camera'}</b><span class="chip">${front ? 'forward view · driving' : 'reverse view · parking'}</span></div>
    <div id="vEmpty" class="drop" tabindex="0" role="button" aria-label="Upload a ${role} camera video: click or drop a file">
      <div class="dropico">${ico('upload')}</div><h2>${front ? 'Front camera video' : 'Rear camera video'}</h2><p>Drop a video here or click to browse. MP4 (H.264) and WebM work best. It stays in this browser.</p>
      <div class="row" style="justify-content:center"><button class="btn pri" id="pickBtn">${ico('upload', 16)} Choose video</button><button class="btn" id="demoBtn">${ico('film', 16)} Demo clip</button></div></div>
    <div id="vWork" hidden>
      <div class="card fileinfo" id="fileInfo"></div>
      <div class="stage" id="stage"><video id="vid" muted playsinline preload="auto"></video><canvas id="base"></canvas><canvas id="ov"></canvas><div class="stagemsg" id="stageMsg"></div></div>
      <div class="ctrl">
        <button class="ib" id="bPrev" title="Previous frame (,)" aria-label="Previous frame">${ico('back')}</button>
        <button class="ib pri" id="bPlay" title="Play / pause (Space)" aria-label="Play">${ico('play')}</button>
        <button class="ib" id="bNext" title="Next frame (.)" aria-label="Next frame">${ico('fwd')}</button>
        <span class="tc" id="tc">00:00.0 / 00:00.0</span>
        <select id="rate" title="Playback speed ([ and ])" aria-label="Playback speed">${[0.25, 0.5, 1, 2, 4].map(r => `<option value="${r}" ${r === 1 ? 'selected' : ''}>${r}×</option>`).join('')}</select>
        <span class="sp"></span><span class="state GO" id="stPill">GO</span><span class="sp"></span>
        <button class="ib" id="bZone" title="Draw occlusion zone (Z)" aria-label="Draw occlusion zone">${ico('zone')}</button>
        <button class="ib" id="bUndo" title="Undo (Ctrl+Z)" aria-label="Undo">${ico('undo')}</button>
        <button class="ib" id="bRedo" title="Redo (Ctrl+Y)" aria-label="Redo">${ico('redo')}</button>
        <button class="ib" id="bSnap" title="Save snapshot (S)" aria-label="Save snapshot">${ico('camera')}</button>
        <button class="ib rec" id="bRec" title="Record annotated clip" aria-label="Record annotated clip">${ico('rec')}</button>
        <button class="ib" id="bFull" title="Fullscreen (F)" aria-label="Fullscreen">${ico('full')}</button></div>
      <canvas class="tl" id="tl" aria-label="Analysis timeline"></canvas>
      <div class="legend"><span><i style="background:var(--good)"></i>GO</span><span><i style="background:var(--warn)"></i>SLOW (disc reaches path within 2.8 s, or shield)</span><span><i style="background:var(--bad)"></i>BRAKE (within stop time)</span><span><i style="background:var(--bd)"></i>not analysed yet</span><span>Click or drag the timeline to scrub</span></div>
      <div class="mini" style="margin-top:14px" id="mini"></div>
      <div class="grid g2" style="margin-top:14px"><div class="card"><div class="row"><h3 style="margin:0">Events</h3><span class="sp"></span><button class="btn sm" id="evCsv">${ico('download', 14)} CSV</button><button class="btn sm" id="evJson">${ico('download', 14)} JSON</button></div><div class="evl" id="evList" style="margin-top:8px"></div></div>
        <div class="card"><h3>Calibration</h3><p class="sub">Matured forecasts, conformal radius (in object sizes), adaptive α and coverage per horizon.</p><div class="tw"><table id="calTbl"></table></div></div></div>
    </div>`;
  };
  V.init = function () {
    V.build(); const v = V; v.el = $c('#vid'); v.base = $c('#base'); v.ov = $c('#ov'); v.stage = $c('#stage'); v.tl = $c('#tl');
    A.cx = A.cv.getContext('2d', { willReadFrequently: true }); v.recCv = document.createElement('canvas');
    const pick = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'video/*'; i.onchange = () => i.files[0] && v.loadFile(i.files[0]); i.click(); };
    $c('#pickBtn').onclick = e => { e.stopPropagation(); pick(); }; $c('#demoBtn').onclick = e => { e.stopPropagation(); v.loadDemo(); }; v.pickFile = pick;
    const dz = $c('#vEmpty'); dz.onclick = pick; dz.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
    $c('#bPlay').onclick = () => v.toggle(); $c('#bPrev').onclick = () => v.step(-1); $c('#bNext').onclick = () => v.step(1); $c('#rate').onchange = e => v.setRate(+e.target.value);
    $c('#bZone').onclick = () => v.setTool(v.tool === 'zone' ? 'select' : 'zone'); $c('#bUndo').onclick = () => v.undo(); $c('#bRedo').onclick = () => v.redo();
    $c('#bSnap').onclick = () => v.snapshot(); $c('#bRec').onclick = () => v.toggleRec(); $c('#bFull').onclick = () => v.fullscreen();
    $c('#evCsv').onclick = () => v.exportCsv(); $c('#evJson').onclick = () => v.exportJson();
    let scrub = false; const tlSeek = e => { const r = v.tl.getBoundingClientRect(); v.seek(clamp((e.clientX - r.left) / r.width, 0, 1) * v.dur); };
    v.tl.onpointerdown = e => { if (!v.kind) return; scrub = true; v.tl.setPointerCapture(e.pointerId); tlSeek(e); }; v.tl.onpointermove = e => { if (scrub) tlSeek(e); }; v.tl.onpointerup = () => { scrub = false; };
    v.ov.onpointerdown = e => v.ptrDown(e); v.ov.onpointermove = e => v.ptrMove(e); v.ov.onpointerup = e => v.ptrUp(e); v.ov.ondblclick = e => v.dbl(e);
    v.el.addEventListener('seeked', () => { v.afterSeek && v.afterSeek(); v.afterSeek = null; });
    v.el.addEventListener('ended', () => v.onEnded()); v.el.addEventListener('error', () => { if (v.kind === 'video') { toast('This browser cannot decode that video. Try MP4 (H.264) or WebM.', 'bad', 5200); v.unload(); } });
    if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) { let last = null; const cb = (now, md) => { if (last != null) { const d = md.mediaTime - last; if (d > 0.004 && d < 0.2) v.frameDur = v.frameDur * 0.85 + d * 0.15; } last = md.mediaTime; v.el.requestVideoFrameCallback(cb); }; v.el.requestVideoFrameCallback(cb); }
    new ResizeObserver(() => v.drawTimeline()).observe(root); v.renderEmpty();
  };
  V.renderEmpty = function () { $c('#vEmpty').hidden = !!this.kind; $c('#vWork').hidden = !this.kind; };

/* ---- loading ---- */
V.reset = function (keepGeo) {
  this.pause(); this.cache.clear(); this.events = []; this.evState = 'GO'; this.raw = { s: 'GO', n: 0 }; this.brakes = 0; this.slows = 0; this.minTTC = null; this.t = 0; this.sessionSaved = false;
  resetTracks(); resetBG(); resetCalib(); A.frames = 0; this.sel = -1; this.tool = 'select'; this.stopRec();
};
V.setup = function (kind, name, dur, vw, vh, size) {
  this.reset(); this.kind = kind; this.name = name; this.dur = dur; this.vw = vw; this.vh = vh; this.size = size || 0;
  this.cw = Math.min(960, vw); this.ch = Math.round(this.cw * vh / vw);
  for (const c of [this.base, this.ov, this.recCv]) { c.width = this.cw; c.height = this.ch; }
  this.stage.style.aspectRatio = this.cw + ' / ' + this.ch;
  A.w = 320; A.h = Math.max(120, Math.round(320 * vh / vw)); A.cv.width = A.w; A.cv.height = A.h;
  const n = A.w * A.h; A.g = new Float32Array(n); A.df = new Float32Array(n); A.fg = new Uint8Array(n); A.dil = new Uint8Array(n); A.tmp = new Uint8Array(n); A.vis = new Uint8Array(n); A.stack = new Int32Array(n);
  this.geoKey = 'geo.' + this.role + '.' + name + '.' + this.size; const g = store.get(this.geoKey, null);
  if (g && g.poly) { this.poly = g.poly; this.zones = g.zones || []; } else if (kind === 'demo') { this.poly = demoPoly(); this.zones = demoZones(this.role); } else { this.poly = groundPoly(this.cal(), this.cw, this.ch); this.zones = []; }
  this.hist = []; this.hi = -1; this.pushHist();
  if (kind === 'demo') { CFG.detector = 'motion'; } syncPanel();
  this.renderEmpty(); this.updateInfo(); this.updatePlayBtn(); this.setTool('select'); this.render(); this.updateMini(); this.renderEvents(); this.renderCal();
  requestAnimationFrame(() => { this.drawTimeline(); });
};
V.loadDemo = function (quiet) { this.setup('demo', role === 'front' ? 'Live 3D demo: front camera' : 'Live 3D demo: rear camera', DEMO.dur, DEMO.w, DEMO.h, 0); if (!quiet) toast('Demo clip loaded. Press Space to play.', 'good'); };
V.loadFile = async function (file) {
  
  if (!(file.type || '').startsWith('video/') && !/\.(mp4|webm|mov|m4v|mkv|ogv|avi)$/i.test(file.name)) { toast('Please choose a video file (MP4 or WebM).', 'bad'); return; }
  if (this.url) URL.revokeObjectURL(this.url);
  this.pause(); this.url = URL.createObjectURL(file); const el = this.el; el.src = this.url;
  const ok = await new Promise(res => { const done = v => { el.removeEventListener('loadeddata', a); el.removeEventListener('error', b); res(v); }; const a = () => done(true), b = () => done(false); el.addEventListener('loadeddata', a); el.addEventListener('error', b); setTimeout(() => done(el.readyState >= 2), 12000); });
  if (!ok || !el.videoWidth) { toast('Could not read that video. Try MP4 (H.264) or WebM.', 'bad', 5200); this.url && URL.revokeObjectURL(this.url); this.url = null; return; }
  if (!isFinite(el.duration)) { toast('This video has no duration metadata, so scrubbing may be limited.', 'warn', 4500); }
  this.setup('video', file.name, isFinite(el.duration) ? el.duration : 0, el.videoWidth, el.videoHeight, file.size);
  toast('Loaded ' + file.name, 'good');
};
V.unload = function () { this.reset(); this.kind = null; if (this.url) { URL.revokeObjectURL(this.url); this.url = null; } this.el.removeAttribute('src'); this.el.load(); this.renderEmpty(); };
V.updateInfo = function () {
  const mb = this.size ? (this.size / 1048576).toFixed(1) + ' MB' : 'live 3D render';
  $c('#fileInfo').innerHTML = `${ico('film', 20)}<b title="${esc(this.name)}">${esc(this.name)}</b><span class="chip">${this.vw}×${this.vh}</span><span class="chip">${fmtT(this.dur)}</span><span class="chip">${mb}</span><span class="chip">${roleName(V.role)} camera</span><span class="chip ac">${ico('shield', 13)} processed locally</span><span class="sp"></span><span class="chip" id="calChip"></span>`;
};

/* ---- transport ---- */
V.updatePlayBtn = function () { const b = $c('#bPlay'); if (b) { b.innerHTML = ico(this.playing ? 'pause' : 'play'); b.setAttribute('aria-label', this.playing ? 'Pause' : 'Play'); } };
V.play = function () { if (!this.kind) return; if (this.t >= this.dur - 0.05) this.seek(0); this.playing = true; if (this.kind === 'video') { this.el.playbackRate = this.rate; this.el.play().catch(() => { this.playing = false; this.updatePlayBtn(); }); } this.updatePlayBtn(); this.prevNow = performance.now(); };
V.pause = function () { if (!this.kind && !this.playing) return; this.playing = false; if (this.kind === 'video' && this.el) this.el.pause(); this.updatePlayBtn(); };
V.toggle = function () { this.playing ? this.pause() : this.play(); };
V.setRate = function (r) { this.rate = r; if (this.kind === 'video') this.el.playbackRate = r; $c('#rate').value = String(r); };
V.seek = function (t) {
  if (!this.kind) return; t = clamp(t, 0, Math.max(0, this.dur - 0.001));
  this.t = t; if (this.kind === 'video') this.el.currentTime = t; this.render();
};
V.step = function (d) {
  if (!this.kind) return; this.pause(); const t = clamp(this.t + d * this.frameDur, 0, this.dur);
  if (this.kind === 'video') { this.afterSeek = () => { this.t = this.el.currentTime; this.render(); if (d > 0 && this.t - A.lastP < 1.2) analyze(this.t, true); this.render(); }; this.el.currentTime = t; this.t = t; }
  else { this.t = t; this.render(); if (d > 0 && this.t - A.lastP < 1.2) analyze(this.t, true); this.render(); }
};
V.onEnded = function () { if (!this.playing) return; this.pause(); this.t = this.dur; toast('Analysis complete: ' + this.brakes + ' brake and ' + this.slows + ' slow event(s).', 'good'); this.saveSession(); };
V.fullscreen = function () { const s = this.stage; if (document.fullscreenElement) document.exitFullscreen(); else if (s.requestFullscreen) s.requestFullscreen(); };
V.setTool = function (t) { this.tool = t; const b = $c('#bZone'); if (b) b.classList.toggle('on', t === 'zone'); if (this.ov) this.ov.style.cursor = t === 'zone' ? 'crosshair' : 'default'; this.stageMsg(t === 'zone' ? 'Drag on the video to draw an occlusion zone' : ''); };
V.stageMsg = function (m) { const e = $c('#stageMsg'); if (e) { e.textContent = m; e.style.display = m ? 'block' : 'none'; } };

/* ---- geometry editing ---- */
V.snap = function () { return JSON.stringify({ poly: this.poly, zones: this.zones }); };
V.pushHist = function () { const s = this.snap(); if (this.hist[this.hi] === s) return; this.hist = this.hist.slice(0, this.hi + 1); this.hist.push(s); if (this.hist.length > 60) this.hist.shift(); this.hi = this.hist.length - 1; store.set(this.geoKey, { poly: this.poly, zones: this.zones }); this.updUndo(); };
V.applyHist = function () { const s = JSON.parse(this.hist[this.hi]); this.poly = s.poly; this.zones = s.zones; this.sel = -1; store.set(this.geoKey, s); this.updUndo(); this.render(); };
V.undo = function () { if (this.hi > 0) { this.hi--; this.applyHist(); } }; V.redo = function () { if (this.hi < this.hist.length - 1) { this.hi++; this.applyHist(); } };
V.updUndo = function () { const u = $c('#bUndo'), r = $c('#bRedo'); if (u) { u.style.opacity = this.hi > 0 ? 1 : .4; r.style.opacity = this.hi < this.hist.length - 1 ? 1 : .4; } };
V.np = function (e) { const r = this.ov.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, r }; };
V.hitV = function (p) { for (let i = 0; i < this.poly.length; i++) if (Math.hypot((this.poly[i][0] - p.x) * p.r.width, (this.poly[i][1] - p.y) * p.r.height) < 14) return i; return -1; };
V.hitZ = function (p) { for (let i = this.zones.length - 1; i >= 0; i--) { const z = this.zones[i]; if (p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) return i; } return -1; };
V.ptrDown = function (e) {
  if (!this.kind) return; const p = this.np(e); this.ov.setPointerCapture(e.pointerId);
  if (this.tool === 'zone') { this.drag = { t: 'new', x0: p.x, y0: p.y, x1: p.x, y1: p.y }; return; }
  const vi = this.hitV(p); if (vi >= 0) { this.drag = { t: 'v', i: vi, moved: false }; return; }
  const zi = this.hitZ(p); if (zi >= 0) { this.sel = zi; const z = this.zones[zi]; this.drag = { t: 'z', i: zi, dx: p.x - z.x, dy: p.y - z.y, moved: false }; } else this.sel = -1; this.render();
};
V.ptrMove = function (e) {
  if (!this.kind) return; const p = this.np(e), d = this.drag;
  if (!d) { if (this.tool !== 'zone') this.ov.style.cursor = this.hitV(p) >= 0 ? 'grab' : this.hitZ(p) >= 0 ? 'move' : 'default'; return; }
  if (d.t === 'new') { d.x1 = clamp(p.x, 0, 1); d.y1 = clamp(p.y, 0, 1); }
  else if (d.t === 'v') { this.poly[d.i] = [clamp(p.x, 0, 1), clamp(p.y, 0, 1)]; d.moved = true; }
  else if (d.t === 'z') { const z = this.zones[d.i]; z.x = clamp(p.x - d.dx, 0, 1 - z.w); z.y = clamp(p.y - d.dy, 0, 1 - z.h); d.moved = true; }
  this.render();
};
V.ptrUp = function () {
  const d = this.drag; this.drag = null; if (!d) return;
  if (d.t === 'new') { const x = Math.min(d.x0, d.x1), y = Math.min(d.y0, d.y1), w = Math.abs(d.x1 - d.x0), h = Math.abs(d.y1 - d.y0); if (w > 0.01 && h > 0.01) { this.zones.push({ x, y, w, h }); this.sel = this.zones.length - 1; this.pushHist(); toast('Occlusion zone added. Press Delete to remove the selected zone.', 'good'); } this.setTool('select'); }
  else if (d.moved) this.pushHist();
  this.render();
};
V.dbl = function (e) {
  if (!this.kind) return; const p = this.np(e), vi = this.hitV(p);
  if (vi >= 0) { if (this.poly.length > 3) { this.poly.splice(vi, 1); this.pushHist(); this.render(); } else toast('A path needs at least 3 corners', 'warn'); return; }
  let best = -1, bd = 14; for (let i = 0; i < this.poly.length; i++) { const a = this.poly[i], b = this.poly[(i + 1) % this.poly.length]; const d = segDist(p.x * p.r.width, p.y * p.r.height, a[0] * p.r.width, a[1] * p.r.height, b[0] * p.r.width, b[1] * p.r.height); if (d < bd) { bd = d; best = i; } }
  if (best >= 0) { this.poly.splice(best + 1, 0, [p.x, p.y]); this.pushHist(); this.render(); }
};
V.delSel = function () { if (this.sel >= 0 && this.zones[this.sel]) { this.zones.splice(this.sel, 1); this.sel = -1; this.pushHist(); this.render(); } };

/* ---- analysis core ---- */
function resetBG() { A.bg = null; A.warm = 0; }
function resetTracks() { A.tracks = []; A.lastP = -1; V.raw = { s: 'GO', n: 0 }; }
function resetCalib() { A.pool = HOR.map(() => []); A.sorted = HOR.map(() => null); A.dirty = HOR.map(() => false); A.alphaT = HOR.map(() => CFG.alpha); A.cov = HOR.map(() => ({ n: 0, hit: 0 })); A.nextId = 1; }
V.resetAnalysis = function () { const t = this.t; this.cache.clear(); this.events = []; this.evState = 'GO'; this.brakes = 0; this.slows = 0; this.minTTC = null; resetTracks(); resetBG(); resetCalib(); A.frames = 0; this.renderEvents(); this.renderCal(); this.updateMini(); this.render(); this.seek(0); };
function truncateFrom(t) { const b = Math.round(t * 10); for (const k of [...V.cache.keys()]) if (k >= b) V.cache.delete(k); V.events = V.events.filter(e => e.t < t - 0.01); V.evState = V.events.length ? (V.events[V.events.length - 1].kind === 'emerge' ? (V.events.filter(e => e.kind !== 'emerge').pop() || { kind: 'GO' }).kind : V.events[V.events.length - 1].kind) : 'GO'; V.renderEvents(); }
function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = clamp(t, 0, 1); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
function inPoly(x, y, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function circPoly(x, y, r, poly) { if (inPoly(x, y, poly)) return true; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; if (segDist(x, y, a[0], a[1], b[0], b[1]) <= r) return true; } return false; }
function polyDist(x, y, poly) { if (inPoly(x, y, poly)) return 0; let m = 1e9; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; m = Math.min(m, segDist(x, y, a[0], a[1], b[0], b[1])); } return m; }
function qOf(hi) { const p = A.pool[hi], n = p.length; if (n < MINCAL) return Q_FALLBACK[hi]; if (A.dirty[hi] || !A.sorted[hi]) { A.sorted[hi] = Float32Array.from(p).sort(); A.dirty[hi] = false; } const lvl = 1 - A.alphaT[hi] * ASCALE(), k = clamp(Math.ceil((n + 1) * lvl) - 1, 0, n - 1); return Math.max(0.2, A.sorted[hi][k]); }
function radAt(T, size, qs) { const ks = [[0, 0.5]].concat(HOR.map((h, i) => [h, qs[i]])); if (T >= ks[ks.length - 1][0]) return ks[ks.length - 1][1] * size; for (let i = 0; i < ks.length - 1; i++) if (T <= ks[i + 1][0]) { const u = (T - ks[i][0]) / (ks[i + 1][0] - ks[i][0]); return (ks[i][1] + (ks[i + 1][1] - ks[i][1]) * u) * size; } return ks[0][1] * size; }
function kfNew(p, v0) { return { p, v: v0 || 0, a: 100, b: 0, d: 900 }; }
function kfPred(k, dt, sa) { k.p += k.v * dt; const q = sa * sa; const a = k.a + dt * (2 * k.b + dt * k.d) + q * dt * dt * dt * dt / 4, b = k.b + dt * k.d + q * dt * dt * dt / 2, d = k.d + q * dt * dt; k.a = a; k.b = b; k.d = d; }
function kfUpd(k, z, r) { const s = k.a + r, k0 = k.a / s, k1 = k.b / s, y = z - k.p; k.p += k0 * y; k.v += k1 * y; const a = (1 - k0) * k.a, b = (1 - k0) * k.b, d = k.d - k1 * k.b; k.a = a; k.b = b; k.d = d; }
function findBlobs(mask, w, h, minA, maxA) {
  const vis = A.vis, st = A.stack, out = []; vis.fill(0);
  for (let i = 0; i < w * h; i++) {
    if (!mask[i] || vis[i]) continue; let sp = 0; st[sp++] = i; vis[i] = 1; let x0 = w, x1 = 0, y0 = h, y1 = 0, area = 0, sx = 0, sy = 0;
    while (sp) { const q = st[--sp], x = q % w, y = (q - x) / w; area++; sx += x; sy += y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x > 0 && mask[q - 1] && !vis[q - 1]) { vis[q - 1] = 1; st[sp++] = q - 1; } if (x < w - 1 && mask[q + 1] && !vis[q + 1]) { vis[q + 1] = 1; st[sp++] = q + 1; }
      if (y > 0 && mask[q - w] && !vis[q - w]) { vis[q - w] = 1; st[sp++] = q - w; } if (y < h - 1 && mask[q + w] && !vis[q + w]) { vis[q + w] = 1; st[sp++] = q + w; } }
    if (area >= minA && area <= maxA) { const bw = x1 - x0 + 1, bh = y1 - y0 + 1; if (bw / bh < 8 && bh / bw < 8) out.push({ x0, x1, y0, y1, area, cx: sx / area, cy: sy / area }); }
  } return out;
}
function motionDetect() {
  const w = A.w, h = A.h, n = w * h; A.cx.drawImage(V.base, 0, 0, w, h); const d = A.cx.getImageData(0, 0, w, h).data, g = A.g;
  for (let i = 0, j = 0; i < n; i++, j += 4) g[i] = 0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2];
  if (!A.bg) { A.bg = Float32Array.from(g); A.warm = 0; return null; }
  let md = 0; for (let i = 0; i < n; i++) { const e = g[i] - A.bg[i]; A.df[i] = e; md += e; } md /= n;
  let fgN = 0; const th = CFG.sens; for (let i = 0; i < n; i++) { const f = Math.abs(A.df[i] - md) > th ? 1 : 0; A.fg[i] = f; fgN += f; }
  const warm = A.warm < 10; for (let i = 0; i < n; i++) { const a = warm ? 0.2 : (A.fg[i] ? 0.01 : 0.04); A.bg[i] += a * (g[i] - A.bg[i]); } A.warm++;
  A.fgFrac = fgN / n; if (warm) return [];
  if (A.fgFrac > 0.35 && !A.warnedMotion) { A.warnedMotion = true; toast('Large moving area: the camera may be moving. Try the person detector in the side panel.', 'warn', 6000); }
  if (A.fgFrac > 0.5) return [];
  const r = 2, tmp = A.tmp, dil = A.dil; for (let y = 0; y < h; y++) { let c = 0; const o = y * w; for (let x = 0; x < w + r; x++) { if (x < w) c += A.fg[o + x]; if (x - 2 * r - 1 >= 0) c -= A.fg[o + x - 2 * r - 1]; if (x - r >= 0 && x - r < w) tmp[o + x - r] = c > 0 ? 1 : 0; } }
  for (let x = 0; x < w; x++) { let c = 0; for (let y = 0; y < h + r; y++) { if (y < h) c += tmp[y * w + x]; if (y - 2 * r - 1 >= 0) c -= tmp[(y - 2 * r - 1) * w + x]; if (y - r >= 0 && y - r < h) dil[(y - r) * w + x] = c > 0 ? 1 : 0; } }
  return findBlobs(dil, w, h, Math.max(6, CFG.minBlob * n), 0.3 * n);
}
async function ensureCoco() {
  if (COCO.model || COCO.failed) return COCO.model; if (COCO.loading) return COCO.loading; toast('Loading person detector (needs internet)…', '', 2600);
  const ls = u => new Promise((res, rej) => { const s = document.createElement('script'); s.src = u; s.onload = res; s.onerror = () => rej(new Error('load ' + u)); document.head.appendChild(s); });
  COCO.loading = (async () => { try { await ls('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js'); await ls('https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js'); COCO.model = await window.cocoSsd.load({ base: 'lite_mobilenet_v2' }); toast('Person detector ready', 'good'); return COCO.model; } catch (e) { COCO.failed = true; CFG.detector = 'motion'; saveCfg(); syncPanel(); toast('Person detector could not load (offline?). Using motion detection.', 'warn', 5000); return null; } })();
  return COCO.loading;
}
function cocoDetect() {
  if (!COCO.model) { ensureCoco(); return null; }
  if (!V.cc.busy) { V.cc.busy = true; const t0 = V.t; COCO.model.detect(V.base, 20, 0.35).then(r => { V.cc.last = { t: t0, d: r.filter(o => o.class === 'person').map(o => ({ x0: o.bbox[0] / V.cw, y0: o.bbox[1] / V.ch, x1: (o.bbox[0] + o.bbox[2]) / V.cw, y1: (o.bbox[1] + o.bbox[3]) / V.ch })) }; V.cc.busy = false; }).catch(() => { V.cc.busy = false; }); }
  if (!V.cc.last) return []; const w = A.w, h = A.h;
  return V.cc.last.d.map(o => ({ x0: o.x0 * w, x1: o.x1 * w, y0: o.y0 * h, y1: o.y1 * h, area: (o.x1 - o.x0) * w * (o.y1 - o.y0) * h, cx: (o.x0 + o.x1) / 2 * w, cy: (o.y0 + o.y1) / 2 * h }));
}
function analyze(t, force) {
  const w = A.w, h = A.h; let dt = A.lastP < 0 ? 1 / CFG.anaFps : t - A.lastP;
  if (A.lastP >= 0 && (dt < -0.001 || dt > 1.2)) { truncateFrom(t); resetTracks(); dt = 1 / CFG.anaFps; }
  if (dt < 0.005) return; dt = Math.max(dt, 0.01);
  const blobs = CFG.detector === 'coco' ? cocoDetect() : motionDetect(); A.lastP = t;
  if (blobs == null) { return; }
  const ov = V.kind === 'video' && CFG.view === 'overhead'; const cl = V.cal();
  const dets = blobs.map(b => ({ fx: ov ? b.cx : (b.x0 + b.x1) / 2, fy: ov ? b.cy : b.y1, size: Math.max(8, (b.x1 - b.x0 + 1 + b.y1 - b.y0 + 1) / 2), bx: b.x0, by: b.y0, bw: b.x1 - b.x0 + 1, bh: b.y1 - b.y0 + 1 }));
  for (const tr of A.tracks) { const sa = 3 * tr.size; kfPred(tr.kx, dt, sa); kfPred(tr.ky, dt, sa); }
  const pairs = []; A.tracks.forEach((tr, i) => dets.forEach((d, j) => { const dd = Math.hypot(d.fx - tr.kx.p, d.fy - tr.ky.p), gate = Math.max(24, tr.size * 2.5) + Math.hypot(tr.kx.v, tr.ky.v) * dt * 0.5; if (dd < gate) pairs.push([dd, i, j]); }));
  pairs.sort((a, b) => a[0] - b[0]); const ut = new Set(), ud = new Set();
  for (const [, i, j] of pairs) { if (ut.has(i) || ud.has(j)) continue; ut.add(i); ud.add(j); const tr = A.tracks[i], d = dets[j];
    if (tr.conf) evalForecasts(tr, t, d, dt);
    const r = Math.pow(0.15 * d.size, 2) + 1; kfUpd(tr.kx, d.fx, r); kfUpd(tr.ky, d.fy, r);
    tr.size = 0.7 * tr.size + 0.3 * d.size; tr.hits++; tr.miss = 0; tr.box = d; tr.trail.push([tr.kx.p / w, tr.ky.p / h]); if (tr.trail.length > 40) tr.trail.shift();
    if (!tr.conf && tr.hits >= 3) { tr.conf = true; const inz = V.zones.some(z => tr.first[0] / w >= z.x - 0.015 && tr.first[0] / w <= z.x + z.w + 0.015 && tr.first[1] / h >= z.y - 0.015 && tr.first[1] / h <= z.y + z.h + 0.015); if (inz) addEvent(t, 'emerge', `Person #${tr.id} emerged from a marked hidden zone`); } }
  A.tracks.forEach((tr, i) => { if (!ut.has(i)) tr.miss++; }); A.tracks = A.tracks.filter(tr => tr.miss <= 8 && !(tr.miss > 2 && !tr.conf));
  dets.forEach((d, j) => { if (ud.has(j)) return; const tr = { id: A.nextId++, kx: kfNew(d.fx), ky: kfNew(d.fy), size: d.size, hits: 1, miss: 0, conf: false, fc: [], trail: [[d.fx / w, d.fy / h]], first: [d.fx, d.fy], box: d }; A.tracks.push(tr); });
  const qs = HOR.map((_, i) => qOf(i)), poly = V.poly.map(p => [p[0] * w, p[1] * h]);
  const out = []; let ttcMin = Infinity, who = null;
  for (const tr of A.tracks) {
    if (!tr.conf) continue; const x = tr.kx.p, y = tr.ky.p, vx = tr.kx.v, vy = tr.ky.v, sz = tr.size;
    for (let hi = 0; hi < HOR.length; hi++) tr.fc.push({ tm: t + HOR[hi], hi, px: x + vx * HOR[hi], py: y + vy * HOR[hi], sz, rn: qs[hi] }); if (tr.fc.length > 320) tr.fc.splice(0, tr.fc.length - 320);
    let ttc = Infinity; for (let s = 0; s <= 14; s++) { const T = s * 0.2; if (circPoly(x + vx * T, y + vy * T, radAt(T, sz, qs), poly)) { ttc = T; break; } }
    if (ttc < ttcMin) { ttcMin = ttc; who = tr.id; }
    out.push({ id: tr.id, rng: ov ? null : groundRange(cl, w, h, y), x: x / w, y: y / h, vx: vx / w, vy: vy / h, sz: sz / w, ttc: isFinite(ttc) ? ttc : null, discs: HOR.map((T, i) => [(x + vx * T) / w, (y + vy * T) / h, qs[i] * sz / w]), box: tr.box ? [tr.box.bx / w, tr.box.by / h, tr.box.bw / w, tr.box.bh / h] : null, trail: tr.trail.slice() });
  }
  let state = 'GO', reason = 'Path clear', armed = false;
  if (isFinite(ttcMin)) { state = ttcMin <= CFG.stopT ? 'BRAKE' : 'SLOW'; { const wt = out.find(o => o.id === who); reason = `Person #${who} reaches the path in ${ttcMin.toFixed(1)} s` + (wt && wt.rng != null ? ` (about ${wt.rng.toFixed(1)} m away)` : ''); } }
  if (CFG.shield && V.zones.length) { const toW = (px, py) => { const Z = groundRange(cl, w, h, py); return Z == null ? null : [(px - w / 2) * Z / fpx(cl, w), Z]; };
    const polyW = ov ? null : poly.map(p => toW(p[0], p[1])), okW = polyW && polyW.every(Boolean), sdPx = CFG.shieldDist * w;
    for (const z of V.zones) {
      let near = false;
      if (okW) near = [[z.x, z.y + z.h], [z.x + z.w / 2, z.y + z.h], [z.x + z.w, z.y + z.h]].some(p => { const q = toW(p[0] * w, p[1] * h); return q && polyDist(q[0], q[1], polyW) <= CFG.shieldM; });
      else { const pts = [[z.x, z.y], [z.x + z.w, z.y], [z.x, z.y + z.h], [z.x + z.w, z.y + z.h], [z.x + z.w / 2, z.y + z.h / 2], [z.x + z.w / 2, z.y], [z.x + z.w / 2, z.y + z.h], [z.x, z.y + z.h / 2], [z.x + z.w, z.y + z.h / 2]]; near = pts.some(p => polyDist(p[0] * w, p[1] * h, poly) <= sdPx); }
      if (near) { armed = true; break; }
    }
    if (armed && state === 'GO') { state = 'SLOW'; reason = 'Shield: a hidden gap is next to the path'; } }
  const calibrating = Math.min(...A.pool.map(p => p.length)) < MINCAL;
  const res = { t, state, reason, ttc: isFinite(ttcMin) ? ttcMin : null, tracks: out, calibrating, shield: armed, blobs: dets.length };
  V.cache.set(Math.round(t * 10), res); A.frames++;
  if (res.ttc != null && (V.minTTC == null || res.ttc < V.minTTC)) V.minTTC = res.ttc;
  if (state === V.raw.s) V.raw.n++; else V.raw = { s: state, n: 1 };
  if (V.raw.n >= 2 && V.evState !== state) { V.evState = state; if (state === 'BRAKE') V.brakes++; if (state === 'SLOW') V.slows++; addEvent(t, state, state === 'GO' ? 'Path clear again' : reason); }
  V.last = res;
}
function evalForecasts(tr, t, d, dt) {
  const keep = [];
  for (const f of tr.fc) { if (f.tm > t + dt * 0.5) { keep.push(f); continue; } if (Math.abs(t - f.tm) <= dt * 0.5 + 1e-6) { const e = Math.hypot(d.fx - f.px, d.fy - f.py) / Math.max(8, f.sz); const p = A.pool[f.hi]; p.push(e); if (p.length > 1500) p.shift(); A.dirty[f.hi] = true; const miss = e > f.rn; A.cov[f.hi].n++; if (!miss) A.cov[f.hi].hit++; A.alphaT[f.hi] = clamp(A.alphaT[f.hi] + CFG.gamma * (CFG.alpha - (miss ? 1 : 0)), 0.005, 0.5); } }
  tr.fc = keep;
}
function addEvent(t, kind, text) { V.events.push({ t, kind, text }); V.renderEvents(); }

/* ---- rendering ---- */
V.res = function (t) { const b = Math.round(t * 10); for (let k = 0; k <= 2; k++) { const r = this.cache.get(b - k) || (k ? this.cache.get(b + k) : null); if (r) return r; } return null; };
V.render = function () {
  if (!this.kind || !this.base) return; const g = this.base.getContext('2d'), W = this.cw, H = this.ch;
  if (this.kind === 'video') { if (this.el.readyState >= 2) g.drawImage(this.el, 0, 0, W, H); } else if (d3init()) { d3drawCam(g, this.role, this.t, W, H); d3overlay(this.role, this, this.res(this.t)); } else drawCamDemo(g, W, H, this.t, this.role);
  this.drawOverlay(); this.updateTC();
  if (this.rec) { const r = this.recCv.getContext('2d'); r.drawImage(this.base, 0, 0); r.drawImage(this.ov, 0, 0); }
};

V.drawOverlay = function (forExport) {
  const g = this.ov.getContext('2d'), W = this.cw, H = this.ch; g.clearRect(0, 0, W, H); const lw = Math.max(1.5, W / 640);
  const res = this.res(this.t), st = res ? res.state : null, col = n => css(n);
  if (CFG.showRange && !(this.kind === 'video' && CFG.view === 'overhead')) {
    const cl = this.cal(), hy = cl.hor * H, fp = fpx(cl, W); g.setLineDash([3 * lw, 7 * lw]); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = lw; g.beginPath(); g.moveTo(0, hy); g.lineTo(W, hy); g.stroke(); g.setLineDash([]);
    g.font = `600 ${10.5 * lw}px ${css('--mono')}`; [[2, '--bad'], [4, '--bad'], [6, '--warn'], [9, '--good'], [13, '--good']].forEach(([Z, cn]) => { const y = hy + fp * cl.camH / Z; if (y > H - 2 || y < hy + 3) return; g.strokeStyle = hexA(col(cn), .45); g.lineWidth = lw; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.fillStyle = hexA(col(cn), .95); g.fillText(Z + ' m', 8 * lw, y - 3 * lw); });
  }
  // corridor
  g.beginPath(); this.poly.forEach((p, i) => i ? g.lineTo(p[0] * W, p[1] * H) : g.moveTo(p[0] * W, p[1] * H)); g.closePath();
  const pc = st ? col(STCOL[st]) : col('--ac'); g.fillStyle = hexA(pc, 0.16); g.fill(); g.strokeStyle = pc; g.lineWidth = 2 * lw; g.setLineDash([]); g.stroke();
  // zones
  this.zones.forEach((z, i) => { g.setLineDash([8 * lw, 6 * lw]); g.fillStyle = hexA(col('--warn'), .12); g.strokeStyle = col('--warn'); g.lineWidth = (i === this.sel ? 3 : 1.6) * lw; g.fillRect(z.x * W, z.y * H, z.w * W, z.h * H); g.strokeRect(z.x * W, z.y * H, z.w * W, z.h * H); g.setLineDash([]); g.fillStyle = col('--warn'); g.font = `600 ${11 * lw}px ${css('--sans')}`; g.fillText('hidden gap', z.x * W + 4, z.y * H - 5 * lw); });
  const d = this.drag; if (d && d.t === 'new') { g.setLineDash([6, 4]); g.strokeStyle = col('--warn'); g.lineWidth = 2; g.strokeRect(Math.min(d.x0, d.x1) * W, Math.min(d.y0, d.y1) * H, Math.abs(d.x1 - d.x0) * W, Math.abs(d.y1 - d.y0) * H); g.setLineDash([]); }
  // tracks
  if (res) for (const tr of res.tracks) {
    const c = tr.ttc != null ? (tr.ttc <= CFG.stopT ? col('--bad') : col('--warn')) : col('--ac2'), x = tr.x * W, y = tr.y * H;
    if (CFG.showTrails && tr.trail.length > 1) { g.strokeStyle = hexA(c, .55); g.lineWidth = 2 * lw; g.beginPath(); tr.trail.forEach((p, i) => i ? g.lineTo(p[0] * W, p[1] * H) : g.moveTo(p[0] * W, p[1] * H)); g.stroke(); }
    if (CFG.showDiscs) { const idx = CFG.allH ? [0, 1, 2, 3, 4, 5, 6] : [1, 3, 6]; if (CFG.showPaths) { g.strokeStyle = hexA(c, .5); g.setLineDash([4 * lw, 4 * lw]); g.lineWidth = 1.4 * lw; g.beginPath(); g.moveTo(x, y); tr.discs.forEach(q => g.lineTo(q[0] * W, q[1] * H)); g.stroke(); g.setLineDash([]); }
      idx.forEach((i, k) => { const q = tr.discs[i]; g.fillStyle = hexA(c, .07 + .03 * (idx.length - k)); g.strokeStyle = hexA(c, .85 - .12 * k); g.lineWidth = 1.6 * lw; g.beginPath(); g.arc(q[0] * W, q[1] * H, Math.max(3, q[2] * W), 0, 7); g.fill(); g.stroke(); if (i === 6 || (!CFG.allH && k === idx.length - 1)) { g.fillStyle = g.strokeStyle; g.font = `600 ${10 * lw}px ${css('--mono')}`; g.fillText(HOR[i].toFixed(1) + 's', q[0] * W + 4, q[1] * H - Math.max(3, q[2] * W) - 3); } }); }
    if (CFG.showBoxes && tr.box) { g.strokeStyle = c; g.lineWidth = 1.6 * lw; g.strokeRect(tr.box[0] * W, tr.box[1] * H, tr.box[2] * W, tr.box[3] * H); g.fillStyle = c; g.font = `700 ${11 * lw}px ${css('--sans')}`; g.fillText('#' + tr.id + (tr.rng != null ? ' ' + tr.rng.toFixed(1) + ' m' : '') + (tr.ttc != null ? '  ' + tr.ttc.toFixed(1) + ' s' : ''), tr.box[0] * W, tr.box[1] * H - 5 * lw); }
    g.fillStyle = c; g.beginPath(); g.arc(x, y, 3.5 * lw, 0, 7); g.fill();
  }
  // handles
  if (!forExport && !this.rec) this.poly.forEach(p => { g.fillStyle = css('--pn'); g.strokeStyle = pc; g.lineWidth = 2.5 * lw; g.beginPath(); g.arc(p[0] * W, p[1] * H, 6.5 * lw, 0, 7); g.fill(); g.stroke(); });
  // HUD
  const label = st || 'READY', hc = st ? col(STCOL[st]) : col('--mu'); g.font = `800 ${15 * lw}px ${css('--sans')}`; const tw = g.measureText(label).width + 26 * lw;
  g.fillStyle = 'rgba(6,10,20,.78)'; rr(g, 12 * lw, 12 * lw, tw + (res ? g.measureText(res.reason).width * .74 + 14 * lw : 0), 30 * lw, 10 * lw); g.fill(); g.fillStyle = hc; g.beginPath(); g.arc(26 * lw, 27 * lw, 6 * lw, 0, 7); g.fill(); g.fillText(label, 38 * lw, 33 * lw);
  if (res) { g.fillStyle = '#c9d4ee'; g.font = `500 ${12 * lw}px ${css('--sans')}`; g.fillText(res.reason, tw + 18 * lw, 32 * lw); }
  const info = res ? (res.calibrating ? 'calibrating' : 'calibrated') : 'not analysed yet'; g.font = `600 ${11.5 * lw}px ${css('--mono')}`; const tx = fmtT(this.t) + ' · ' + info; const m = g.measureText(tx).width;
  g.fillStyle = 'rgba(6,10,20,.78)'; rr(g, W - m - 28 * lw, 12 * lw, m + 16 * lw, 26 * lw, 9 * lw); g.fill(); g.fillStyle = '#c9d4ee'; g.fillText(tx, W - m - 20 * lw, 30 * lw);
  if (!res && this.kind && !this.playing) this.stageMsg(this.tool === 'zone' ? 'Drag on the video to draw an occlusion zone' : 'Not analysed at this time. Press Space to play and analyse.'); else if (this.tool !== 'zone') this.stageMsg('');
  g.font = `700 ${11 * lw}px ${css('--sans')}`; { const tg = roleName(this.role).toUpperCase() + ' CAM', tw2 = g.measureText(tg).width; g.fillStyle = 'rgba(6,10,20,.78)'; rr(g, W - tw2 - 30 * lw, H - 34 * lw, tw2 + 18 * lw, 24 * lw, 8 * lw); g.fill(); g.fillStyle = '#c9d4ee'; g.fillText(tg, W - tw2 - 21 * lw, H - 17.5 * lw); }
  const pill = $c('#stPill'); if (pill) { pill.textContent = st || 'READY'; pill.className = 'state ' + (st || ''); }
};
function hexA(c, a) { if (c.startsWith('#')) { const n = parseInt(c.slice(1).length === 3 ? c.slice(1).replace(/./g, m => m + m) : c.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; } return c.replace(/^rgb\(/, 'rgba(').replace(')', ',' + a + ')'); }
V.updateTC = function () { const e = $c('#tc'); if (e) e.textContent = fmtT(this.t) + ' / ' + fmtT(this.dur); };
V.drawTimeline = function () {
  const c = this.tl; if (!c || !this.kind) return; const { g, w, h } = prep(c, 44), dur = Math.max(this.dur, 0.1);
  g.fillStyle = css('--pn2'); g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x++) { const t = x / w * dur, r = this.cache.get(Math.round(t * 10)) || this.cache.get(Math.round(t * 10) - 1) || this.cache.get(Math.round(t * 10) + 1); if (!r) continue; g.fillStyle = css(STCOL[r.state]); g.globalAlpha = r.state === 'GO' ? .45 : .9; g.fillRect(x, 12, 1.2, h - 20); g.globalAlpha = 1; }
  this.events.forEach(e => { g.fillStyle = e.kind === 'emerge' ? css('--c5') : css(STCOL[e.kind] || '--tx'); const x = e.t / dur * w; g.beginPath(); g.moveTo(x, 2); g.lineTo(x - 4, 9); g.lineTo(x + 4, 9); g.fill(); });
  const px = this.t / dur * w; g.fillStyle = css('--tx'); g.fillRect(px - 1, 0, 2, h); g.beginPath(); g.arc(px, 6, 4, 0, 7); g.fill();
};
V.renderEvents = function () {
  const e = $c('#evList'); if (!e) return;
  e.innerHTML = this.events.length ? this.events.slice().reverse().map((ev, i) => `<div class="ev" data-t="${ev.t}"><span class="t">${fmtT(ev.t)}</span><span class="state ${ev.kind === 'emerge' ? '' : ev.kind}" style="${ev.kind === 'emerge' ? 'background:color-mix(in srgb,var(--c5) 22%,transparent);color:var(--c5)' : ''}">${ev.kind === 'emerge' ? 'EMERGE' : ev.kind}</span><span>${esc(ev.text)}</span></div>`).join('') : '<div class="empty">No events yet. Play the video to analyse it.</div>';
  $$c('.ev[data-t]', e).forEach(r => r.onclick = () => { this.pause(); this.seek(+r.dataset.t); });
};
V.renderCal = function () {
  const t = $c('#calTbl'); if (!t) return; const qs = HOR.map((_, i) => qOf(i));
  t.innerHTML = `<thead><tr><th>Horizon</th><th class="n">Samples</th><th class="n">Radius (sizes)</th><th class="n">Adaptive α</th><th class="n">Coverage</th></tr></thead><tbody>${HOR.map((h, i) => { const n = A.pool[i].length, c = A.cov[i]; return `<tr><td>${h.toFixed(1)} s</td><td class="n">${n}${n < MINCAL ? ' <span class="chip warn">calibrating</span>' : ''}</td><td class="n">${qs[i].toFixed(2)}</td><td class="n">${A.alphaT[i].toFixed(3)}</td><td class="n">${c.n ? pct(c.hit / c.n) : '–'}</td></tr>`; }).join('')}</tbody>`;
};
V.updateMini = function () {
  const m = $c('#mini'); if (!m) return; const live = this.last && this.cache.size ? this.last : null;
  m.innerHTML = `<div><small>Frames analysed</small><b>${A.frames}</b></div><div><small>BRAKE / SLOW events</small><b>${this.brakes} / ${this.slows}</b></div><div><small>Min time to conflict</small><b>${this.minTTC == null ? '–' : this.minTTC.toFixed(1) + ' s'}</b></div><div><small>People tracked now</small><b>${this.res(this.t) ? this.res(this.t).tracks.length : 0}</b></div>`;
  const ch = $c('#calChip'); if (ch) { const n = Math.min(...A.pool.map(p => p.length)); ch.className = 'chip ' + (n >= MINCAL ? 'good' : 'warn'); ch.textContent = n >= MINCAL ? 'calibrated' : 'calibrating ' + n + '/' + MINCAL; }
};
V.drawAll = function () { this.render(); this.drawTimeline(); };

/* ---- export / record ---- */
V.exportCsv = function () { if (!this.cache.size) { toast('Nothing to export yet. Play the video first.', 'warn'); return; } const rows = ['time_s,state,reason,time_to_conflict_s,people,calibrating,shield']; [...this.cache.keys()].sort((a, b) => a - b).forEach(k => { const r = this.cache.get(k); rows.push([r.t.toFixed(2), r.state, '"' + r.reason + '"', r.ttc == null ? '' : r.ttc.toFixed(2), r.tracks.length, r.calibrating ? 1 : 0, r.shield ? 1 : 0].join(',')); }); download('confpark-frames.csv', rows.join('\n'), 'text/csv'); toast('Exported frame results', 'good'); };
V.exportJson = function () { if (!this.cache.size) { toast('Nothing to export yet. Play the video first.', 'warn'); return; } const o = { video: this.name, size: [this.vw, this.vh], duration: this.dur, settings: CFG, path: this.poly, zones: this.zones, events: this.events, calibration: HOR.map((h, i) => ({ horizon: h, samples: A.pool[i].length, radius_in_sizes: qOf(i), alpha_t: A.alphaT[i], coverage: A.cov[i].n ? A.cov[i].hit / A.cov[i].n : null })), frames: [...this.cache.keys()].sort((a, b) => a - b).map(k => this.cache.get(k)) }; download('confpark-analysis.json', JSON.stringify(o), 'application/json'); toast('Exported full analysis', 'good'); };
V.snapshot = function () { if (!this.kind) return; const r = this.recCv.getContext('2d'); this.drawOverlay(true); r.drawImage(this.base, 0, 0); r.drawImage(this.ov, 0, 0); this.recCv.toBlob(b => { download('confpark-snapshot-' + fmtT(this.t).replace(':', 'm') + '.png', b); toast('Snapshot saved', 'good'); }); this.drawOverlay(); };
V.toggleRec = function () {
  if (!this.kind) return; if (this.rec) { this.stopRec(); return; }
  try { const stream = this.recCv.captureStream(30); const types = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']; const mt = types.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)); if (!mt) throw new Error('no recorder'); const mr = new MediaRecorder(stream, { mimeType: mt, videoBitsPerSecond: 4e6 }); const ch = []; mr.ondataavailable = e => e.data.size && ch.push(e.data); mr.onstop = () => { download('confpark-annotated.webm', new Blob(ch, { type: 'video/webm' })); toast('Annotated clip saved (WebM)', 'good'); }; mr.start(250); this.rec = mr; $c('#bRec').classList.add('on'); toast('Recording annotated video. Press play, then stop with the red button.', '', 4200); if (!this.playing) this.play(); } catch (e) { toast('Recording is not supported in this browser.', 'bad'); }
};
V.stopRec = function () { if (this.rec) { try { this.rec.stop(); } catch (e) { /* ignore */ } this.rec = null; const b = $c('#bRec'); if (b) b.classList.remove('on'); } };
V.saveSession = function (manual) {
  if (!this.kind || (!A.frames && !manual)) return; if (this.sessionSaved && !manual) return; this.sessionSaved = true;
  const h = store.get('history', []); h.unshift({ ts: Date.now(), name: roleName(this.role) + ' · ' + this.name, brakes: this.brakes, slows: this.slows, ttc: this.minTTC, frames: A.frames }); store.set('history', h.slice(0, 8)); if (manual) toast('Session summary saved', 'good');
};



  const R = { seek: V.seek, step: V.step, setRate: V.setRate, play: V.play, pause: V.pause };
  V.rawSeek = t => R.seek.call(V, t); V.rawStep = d => R.step.call(V, d); V.rawSetRate = r => R.setRate.call(V, r); V.rawPlay = () => R.play.call(V); V.rawPause = () => R.pause.call(V);
  V.seek = function (t) { targets(V).forEach(c => c === V ? R.seek.call(V, t) : c.rawSeek(t)); };
  V.step = function (d) { targets(V).forEach(c => c === V ? R.step.call(V, d) : c.rawStep(d)); };
  V.setRate = function (r) { targets(V).forEach(c => c === V ? R.setRate.call(V, r) : c.rawSetRate(r)); };
  V.toggle = function () { const on = !V.playing; targets(V).forEach(c => on ? c.rawPlay() : c.rawPause()); };
  V.tick = function (now, dtms) {
    if (!V.kind) return;
    if (V.playing) { if (V.kind === 'demo') { V.t = Math.min(V.dur, V.t + dtms / 1000 * V.rate); if (V.t >= V.dur) V.onEnded(); } else { V.t = V.el.currentTime; if (V.el.ended) V.onEnded(); } }
    else if (V.kind === 'video' && !V.afterSeek) V.t = V.el.currentTime;
    if (V.kind === 'video' && V.el.readyState >= 2 || V.kind === 'demo') { V.render(); if (V.playing && (V.t - A.lastP >= 1 / CFG.anaFps - 1e-6 || V.t < A.lastP)) analyze(V.t); }
    V.drawTimeline();
    if (now - V.lastMetrics > 250) { V.lastMetrics = now; V.updateMini(); V.renderCal(); }
  };
  return V;
}
function loop(now) {
  const dtms = Math.min(100, now - (prevNow || now)); prevNow = now;
  if (curView === 'video' && vBuilt) { allCams(c => { if (CFG.layout === 'both' || CFG.layout === c.role) c.tick(now, dtms); }); if (now - lastCombo > 200) { lastCombo = now; updateCombo(); }
    const wcard = $('#worldCard'), demoOn = CFG.world && ['front', 'rear'].some(r => CAMS[r] && CAMS[r].kind === 'demo') && (D3.ok || d3init());
    if (wcard) { wcard.hidden = !demoOn; if (demoOn && now - lastWorld > 30) { lastWorld = now; d3drawWorld($('#worldCv').getContext('2d'), DEMO.w, DEMO.h, now); } } }
  safeTick(now);
  if (curView === 'present' && now - PS.lastTick > 500) { PS.lastTick = now; updTimer(); }
  requestAnimationFrame(loop);
}


/* ============================== PRESENT: slides, Q&A, checklist ============================== */
const RV = D.review, DEFAULT_TITLE = 'ConfPark: Adaptive Conformal Risk Envelopes and Occlusion-Aware Shielding for Automated Parking with ADAS-Grade Emergency Intervention';
const PS = { i: 0, tab: 'slides', notes: true, t0: null, built: false, lastTick: 0 };
CFG.proj = CFG.proj || {};
function fillTok(s) {
  const n = sum('shift', 'none'), f = sum('shift', 'fixed'), sh = sum('shift', 'aci_occ'), m = D.ml;
  const map = { cov: sh.coverage.toFixed(2), nfeat: m.features.length, kept_n: m.selected.length, kept: m.selected.join(', '), coll_none: pct(n.collision_rate), coll_fixed: pct(f.collision_rate), coll_shield: pct(sh.collision_rate), t_none: n.mean_time_success.toFixed(1), t_fixed: f.mean_time_success.toFixed(1), t_shield: sh.mean_time_success.toFixed(0), n_eps: n.N };
  return s.replace(/\{\{(\w+)\}\}/g, (_, k) => map[k] != null ? map[k] : '');
}
function reviewMarkdown() {
  const pj = CFG.proj || {}, L = [`# Review guide: ${pj.title || DEFAULT_TITLE}`, ''];
  if (pj.team || pj.guide) L.push(`Team: ${(pj.team || '').split('\n').filter(Boolean).join(', ')}  `, `Guide: ${pj.guide || ''}`, '');
  L.push(`## Run of show (${RV.target_minutes} minutes)`, '', '| Time | Slide | What to do |', '| --- | --- | --- |', ...RV.run_of_show.map(r => `| ${r.join(' | ')} |`), '', '## Speaker notes', '');
  RV.slides.forEach((s, i) => L.push(`### ${i + 1}. ${s.title || s.name}`, '', fillTok(s.notes), ''));
  L.push('## Likely questions and honest answers', '', ...RV.qa.flatMap(q => [`**${q.q}**`, '', fillTok(q.a), '']), '## Before the review', '', ...RV.checklist.map(c => `- [ ] ${c}`), '');
  return L.join('\n');
}
function slideHTML(s) {
  const pj = CFG.proj || {};
  if (s.type === 'title') {
    const team = (pj.team || '').trim(), has = team || pj.guide || pj.college || pj.dept;
    return `<span class="s-k">Final-year project review</span><h1>${esc(pj.title || DEFAULT_TITLE)}</h1>${has ? `<div class="s-who">${team ? esc(team) : ''}${pj.guide ? `\nGuide: ${esc(pj.guide)}` : ''}</div><div class="s-meta">${esc([pj.dept, pj.college, pj.year].filter(Boolean).join(' · '))}</div>` : '<div class="s-hint">Add team members, guide and college under Settings, then Project details.</div>'}`;
  }
  const li = (s.bullets || []).map(b => `<li>${esc(fillTok(b))}</li>`).join('');
  const flow = s.flow ? `<div class="s-flow">${s.flow.map((f, k) => `${k ? '<i>→</i>' : ''}<span class="${f.endsWith('*') ? 'hl' : ''}">${esc(f.replace(/\*$/, ''))}</span>`).join('')}</div>` : '';
  const head = `<span class="s-k">${esc(s.kicker || '')}</span><h2>${esc(s.title)}</h2>`;
  if (s.type === 'results') return head + `<div class="s-charts"><div><h4>Pedestrian collisions (95% CI)</h4><canvas id="sCh1"></canvas></div><div><h4>Mean parking time</h4><canvas id="sCh2"></canvas></div></div>`;
  if (s.type === 'safety') return head + `<ul>${li}</ul><div class="s-btns"><button class="btn pri" id="sSafe">${ico('shield', 18)} Open Safety tab</button></div>`;
  if (s.type === 'demo') return head + `<ul>${li}</ul><div class="s-btns"><button class="btn pri" id="sDemo">${ico('play', 18)} Start live demo</button><button class="btn" id="sReplay">${ico('cube', 18)} Open 3D replay</button></div>`;
  return head + `<ul>${li}</ul>` + flow;
}
function drawSlide() {
  const s = RV.slides[PS.i], el = $('#slide'); if (!el) return;
  el.innerHTML = slideHTML(s);
  if (!CFG.reduceMotion) el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
  if (s.type === 'results') {
    const ms = ['none', 'aeb', 'fixed', 'aci', 'aci_occ'];
    barH($('#sCh1'), ms.map(m => { const d = sum('shift', m); return { label: MLAB[m], v: 100 * d.collision_rate, lo: 100 * d.collision_ci[0], hi: 100 * d.collision_ci[1], color: css(MCOL[m]), txt: pct(d.collision_rate, 0), tip: MLAB[m] }; }), { fmtAx: v => v.toFixed(0) + '%' });
    barH($('#sCh2'), ms.map(m => { const d = sum('shift', m); return { label: MLAB[m], v: d.mean_time_success, color: css(MCOL[m]), txt: d.mean_time_success.toFixed(1) + ' s', tip: MLAB[m] }; }), { fmtAx: v => v.toFixed(0) + ' s' });
  }
  if (s.type === 'safety') $('#sSafe').onclick = () => go('safety');
  if (s.type === 'demo') { $('#sDemo').onclick = startLiveDemo; $('#sReplay').onclick = () => go('sim'); }
  $('#pDots') && $$('#pDots button').forEach((b, k) => b.classList.toggle('on', k === PS.i));
  const nx = RV.slides[PS.i + 1]; if ($('#pNotes')) $('#pNotes').innerHTML = `<div class="row"><h3 style="margin:0">Speaker notes · slide ${PS.i + 1} of ${RV.slides.length}</h3></div><p style="margin:10px 0;line-height:1.6">${esc(fillTok(s.notes))}</p><p class="sub" style="margin:0">${nx ? 'Next: ' + esc(nx.title || nx.name) : 'End of slides.'}</p>`;
  const pv = $('#pPrev'), nv = $('#pNext'); if (pv) { pv.disabled = PS.i === 0; nv.disabled = PS.i === RV.slides.length - 1; }
}
function pgo(i) { PS.i = clamp(i, 0, RV.slides.length - 1); if (!PS.t0) PS.t0 = Date.now(); drawSlide(); }
function startLiveDemo() { go('video'); setTimeout(() => { loadDemos(); setTimeout(() => { CFG.sync = true; syncPanel(); ACT = CAMS.front; ACT.toggle(); }, 400); }, 120); }
function pfull() { const s = $('#pstage'); if (!s) return; if (document.fullscreenElement) document.exitFullscreen(); else if (s.requestFullscreen) s.requestFullscreen().catch(() => toast('Fullscreen was blocked by the browser', 'warn')); }
function renderPresent() {
  const root = $('#v-present'), tabs = [['slides', 'Slides'], ['qa', 'Run of show and Q&A'], ['check', 'Review checklist']];
  root.innerHTML = `<div class="row" style="margin-bottom:14px"><div class="seg" id="pTabs">${tabs.map(([k, t]) => `<button data-t="${k}" class="${PS.tab === k ? 'on' : ''}">${t}</button>`).join('')}</div><span class="sp"></span><span class="chip" id="pTimer" data-tip="Elapsed talk time. It starts when you move to the next slide. Click to reset.">${ico('play', 13)} <span>0:00 / ${RV.target_minutes}:00</span></span></div><div id="pBody"></div>`;
  $$('#pTabs button').forEach(b => b.onclick = () => { PS.tab = b.dataset.t; renderPresent(); });
  $('#pTimer').onclick = () => { PS.t0 = null; updTimer(); toast('Timer reset', 'good'); };
  const body = $('#pBody');
  if (PS.tab === 'slides') {
    body.innerHTML = `<div class="pstage" id="pstage"><div class="slide" id="slide"></div></div>
    <div class="row pctl"><button class="btn" id="pPrev">${ico('back', 14)} Back</button><div class="dots" id="pDots">${RV.slides.map((s, k) => `<button aria-label="Go to slide ${k + 1}: ${esc(s.name || s.title)}" title="${esc(s.name || s.title)}"></button>`).join('')}</div><button class="btn pri" id="pNext">Next ${ico('fwd', 14)}</button><span class="sp"></span><button class="btn sm" id="pNotesBtn">Notes</button><button class="btn sm" id="pFull">${ico('full', 14)} Fullscreen</button><button class="btn sm" id="pCopy">${ico('copy', 14)} Copy notes</button><button class="btn sm" id="pDl">${ico('download', 14)} Review guide</button></div>
    <div class="card" id="pNotes"></div>`;
    $('#pPrev').onclick = () => pgo(PS.i - 1); $('#pNext').onclick = () => pgo(PS.i + 1); $('#pFull').onclick = pfull;
    $$('#pDots button').forEach((b, k) => b.onclick = () => pgo(k));
    $('#pNotesBtn').onclick = () => { PS.notes = !PS.notes; $('#pNotes').hidden = !PS.notes; };
    $('#pCopy').onclick = () => copyText(RV.slides.map((s, i) => `${i + 1}. ${s.title || s.name}\n${fillTok(s.notes)}`).join('\n\n'));
    $('#pDl').onclick = () => { download('REVIEW_GUIDE.md', reviewMarkdown(), 'text/markdown'); toast('Review guide saved', 'good'); };
    $('#pNotes').hidden = !PS.notes; drawSlide();
  } else if (PS.tab === 'qa') {
    body.innerHTML = `<div class="card"><h3>Run of show · ${RV.target_minutes} minutes</h3><div class="tw"><table><thead><tr><th>Time</th><th>Slide</th><th>What to do</th></tr></thead><tbody>${RV.run_of_show.map(r => `<tr><td class="n" style="text-align:left">${r[0]}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="card faq" style="margin-top:16px"><div class="row"><h3 style="margin:0">Likely questions, with honest answers</h3><span class="sp"></span><input type="text" id="qaQ" placeholder="Filter questions…" aria-label="Filter questions" style="min-width:220px"><button class="btn sm" id="qaAll">Expand all</button></div><div id="qaList" style="margin-top:10px"></div></div>`;
    const draw = () => { const q = $('#qaQ').value.toLowerCase(); $('#qaList').innerHTML = RV.qa.filter(x => (x.q + x.a).toLowerCase().includes(q)).map(x => `<details><summary>${esc(x.q)}</summary><p>${esc(fillTok(x.a))}</p></details>`).join('') || '<div class="empty">No matching question</div>'; };
    $('#qaQ').oninput = draw; draw(); let open = false; $('#qaAll').onclick = () => { open = !open; $$('#qaList details').forEach(d => { d.open = open; }); $('#qaAll').textContent = open ? 'Collapse all' : 'Expand all'; };
  } else {
    const st = store.get('check', {}), done = RV.checklist.filter((_, i) => st[i]).length;
    body.innerHTML = `<div class="card"><div class="row"><h3 style="margin:0">Before the review</h3><span class="sp"></span><span class="chip ${done === RV.checklist.length ? 'good' : ''}">${done} of ${RV.checklist.length} done</span></div><div class="bar" style="margin:12px 0"><i style="width:${100 * done / RV.checklist.length}%"></i></div>${RV.checklist.map((c, i) => `<label class="ck ${st[i] ? 'done' : ''}"><input type="checkbox" data-i="${i}" ${st[i] ? 'checked' : ''}><span>${esc(c)}</span></label>`).join('')}<div class="row" style="margin-top:14px"><button class="btn sm" id="ckReset">Clear ticks</button></div></div>`;
    $$('.ck input').forEach(cb => cb.onchange = () => { const s2 = store.get('check', {}); s2[cb.dataset.i] = cb.checked; store.set('check', s2); renderPresent(); });
    $('#ckReset').onclick = () => { store.del('check'); renderPresent(); };
  }
}
function updTimer() { const e = $('#pTimer span'); if (!e) return; const s = PS.t0 ? Math.floor((Date.now() - PS.t0) / 1000) : 0; e.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' / ' + RV.target_minutes + ':00'; $('#pTimer').classList.toggle('warn', s > RV.target_minutes * 60); }
function presentKey(e) {
  if (PS.tab !== 'slides') return false; const k = e.key, kl = k.toLowerCase();
  if (k === 'ArrowRight' || k === 'PageDown' || k === ' ') { e.preventDefault(); pgo(PS.i + 1); } else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); pgo(PS.i - 1); } else if (k === 'Home') pgo(0); else if (k === 'End') pgo(RV.slides.length - 1);
  else if (kl === 'n') { PS.notes = !PS.notes; const n = $('#pNotes'); if (n) n.hidden = !PS.notes; } else if (kl === 'f') pfull(); else return false;
  return true;
}

/* ============================== command palette & keyboard ============================== */
function cmds() {
  const c = VIEWS.map(v => ({ t: 'Go to ' + v.t, h: v.k, i: v.i, run: () => go(v.id) }));
  c.push({ t: 'Upload a video…', h: 'U', i: 'upload', run: () => { go('video'); setTimeout(() => V.pickFile ? V.pickFile() : (V.onShow(), V.pickFile && V.pickFile()), 80); } });
  c.push({ t: 'Load the demo clips (front + rear)', i: 'film', run: () => { go('video'); setTimeout(() => V.loadDemo(), 50); } });
  c.push({ t: 'Camera layout: front', i: 'video', run: () => { CFG.layout = 'front'; saveCfg(); go('video'); setTimeout(() => V.onShow(), 30); } });
  c.push({ t: 'Camera layout: rear', i: 'video', run: () => { CFG.layout = 'rear'; saveCfg(); go('video'); setTimeout(() => V.onShow(), 30); } });
  c.push({ t: 'Camera layout: front + rear', i: 'video', run: () => { CFG.layout = 'both'; saveCfg(); go('video'); setTimeout(() => V.onShow(), 30); } });
  c.push({ t: 'Toggle light / dark theme', h: 'T', i: 'sun', run: cycleTheme });
  ['aurora', 'sunset', 'violet', 'forest'].forEach(p => c.push({ t: 'Accent colours: ' + p, i: 'gear', run: () => { CFG.palette = p; saveCfg(); applyTheme(); renderSettings(); } }));
  c.push({ t: 'Start presentation', i: 'play', run: () => { PS.tab = 'slides'; PS.i = 0; go('present'); } });
  c.push({ t: 'Start the live 3D demo', i: 'film', run: startLiveDemo });
  c.push({ t: 'Safety: run the emergency demo (drowsy driver to SOS)', i: 'shield', run: () => { go('safety'); setTimeout(runDemo, 120); } });
  c.push({ t: 'Safety: test the alarm (critical)', i: 'shield', run: () => { Alarm.ensure(); Alarm.test(3); } });
  c.push({ t: 'Safety: simulate a crash (SOS countdown)', i: 'shield', run: () => { Alarm.ensure(); SAFE.crashUntil = SAFE.t + 3; } });
  c.push({ t: SCFG.sound ? 'Safety: mute alarm sounds' : 'Safety: unmute alarm sounds', i: 'shield', run: () => $('#muteBtn').click() });
  c.push({ t: 'Download review guide (markdown)', i: 'download', run: () => download('REVIEW_GUIDE.md', reviewMarkdown(), 'text/markdown') });
  c.push({ t: 'Show keyboard shortcuts', h: '?', i: 'kb', run: showKeys });
  c.push({ t: 'Export results as CSV', i: 'download', run: () => { go('results'); setTimeout(() => $('#resCsv') && $('#resCsv').click(), 80); } });
  c.push({ t: 'Copy: run the full pipeline', i: 'copy', run: () => copyText('python confpark.py --episodes 100 --cal 120 --ml --suite --pareto --workers 2 --out results') });
  c.push({ t: 'Toggle sidebar', i: 'menu', run: () => { CFG.collapsed = !CFG.collapsed; saveCfg(); applyTheme(); } });
  if (V.kind) { c.push({ t: 'Video: play / pause', h: 'Space', i: 'play', run: () => { go('video'); V.toggle(); } }); c.push({ t: 'Video: reset calibration and analysis', i: 'trash', run: () => V.resetAnalysis() }); c.push({ t: 'Video: export frames (CSV)', i: 'download', run: () => V.exportCsv() }); c.push({ t: 'Video: export analysis (JSON)', i: 'download', run: () => V.exportJson() }); c.push({ t: 'Video: save snapshot', h: 'S', i: 'camera', run: () => V.snapshot() }); }
  return c;
}
function openPalette() {
  const all = cmds(); let list = all, sel = 0;
  openModal(`<input id="cq" type="text" placeholder="Type a command or page…" aria-label="Command search" autocomplete="off"><div class="cl" id="cl"></div>`);
  const draw = () => { $('#cl').innerHTML = list.length ? list.map((c, i) => `<div class="ci ${i === sel ? 'sel' : ''}" data-i="${i}">${ico(c.i)}<span>${esc(c.t)}</span>${c.h ? `<small>${esc(c.h)}</small>` : ''}</div>`).join('') : '<div class="empty">No matching commands</div>'; $$('#cl .ci').forEach(el => { el.onclick = () => run(+el.dataset.i); el.onmousemove = () => { sel = +el.dataset.i; $$('#cl .ci').forEach((x, j) => x.classList.toggle('sel', j === sel)); }; }); const s = $('#cl .sel'); if (s) s.scrollIntoView({ block: 'nearest' }); };
  const run = i => { const c = list[i]; closeModal(); if (c) c.run(); };
  const q = $('#cq'); q.focus(); draw();
  q.oninput = () => { const t = q.value.toLowerCase().split(/\s+/).filter(Boolean); list = all.filter(c => t.every(w => c.t.toLowerCase().includes(w))); sel = 0; draw(); };
  q.onkeydown = e => { if (e.key === 'ArrowDown') { sel = Math.min(list.length - 1, sel + 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } else if (e.key === 'Enter') { run(sel); } };
}
function showKeys() { openModal(`<div style="padding:18px 20px 4px"><h3 style="margin:0">Keyboard shortcuts</h3></div><div class="sc">${KEYS.map(([k, d]) => `<div><span>${d}</span><kbd>${k}</kbd></div>`).join('')}</div>`); }
let gPending = 0;
addEventListener('keydown', e => {
  const inField = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#modal').hidden ? openPalette() : closeModal(); return; }
  if (e.key === 'Escape') { if (!$('#modal').hidden) { closeModal(); return; } if (V.tool === 'zone') V.setTool('select'); return; }
  if (!$('#modal').hidden || inField) return;
  if ((e.ctrlKey || e.metaKey) && curView === 'video' && V.kind) { const k = e.key.toLowerCase(); if (k === 'z') { e.preventDefault(); e.shiftKey ? V.redo() : V.undo(); } else if (k === 'y') { e.preventDefault(); V.redo(); } return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (gPending && Date.now() - gPending < 1200) { gPending = 0; const m = { h: 'home', v: 'video', s: 'sim', r: 'results', l: 'learn', p: 'present', d: 'safety', '?': 'help', ',': 'settings' }[k.toLowerCase()]; if (m) { e.preventDefault(); go(m); return; } }
  if (k === 'g') { gPending = Date.now(); return; }
  if (curView === 'present' && presentKey(e)) return;
  if (k === '?') { e.preventDefault(); showKeys(); return; }
  if (k.toLowerCase() === 't') { cycleTheme(); return; }
  if (curView !== 'video' || !V.kind) return;
  const kl = k.toLowerCase();
  if (k === ' ' || kl === 'k') { e.preventDefault(); V.toggle(); } else if (k === 'ArrowLeft') { e.preventDefault(); V.seek(V.t - (e.shiftKey ? 10 : 2)); } else if (k === 'ArrowRight') { e.preventDefault(); V.seek(V.t + (e.shiftKey ? 10 : 2)); }
  else if (k === ',') V.step(-1); else if (k === '.') V.step(1);
  else if (k === '[' || k === ']') { const rs = [0.25, 0.5, 1, 2, 4], i = clamp(rs.indexOf(V.rate) + (k === ']' ? 1 : -1), 0, 4); V.setRate(rs[i]); }
  else if (kl === 'a') { CFG.showDiscs = !CFG.showDiscs; CFG.showBoxes = CFG.showDiscs; CFG.showTrails = CFG.showDiscs; saveCfg(); V.syncControls(); V.render(); } else if (kl === 'd') { CFG.showDiscs = !CFG.showDiscs; saveCfg(); V.syncControls(); V.render(); }
  else if (kl === 'z') V.setTool(V.tool === 'zone' ? 'select' : 'zone'); else if (k === 'Delete' || k === 'Backspace') V.delSel(); else if (kl === 'f') V.fullscreen(); else if (kl === 's') V.snapshot();
});

//@@SAFETY_UI@@

/* ============================== boot ============================== */
function init() {
  $('#menuBtn').innerHTML = ico('menu'); $('#cmdBtn').innerHTML = `${ico('search')}<span>Search or jump…</span><kbd>Ctrl K</kbd>`;
  $('#cmdBtn').onclick = openPalette; $('#themeBtn').onclick = cycleTheme; $('#helpBtn').onclick = showKeys;
  $('#menuBtn').onclick = () => $('#app').classList.toggle('open'); $('#collapse').onclick = () => { CFG.collapsed = !CFG.collapsed; saveCfg(); applyTheme(); };
  buildNav(); renderHelp(); renderSettings(); applyTheme(); safeInit();
  window.addEventListener('beforeunload', () => V.saveSession());
  show((location.hash.replace(/^#\/?/, '') || 'home')); requestAnimationFrame(loop);
  window.__app = { CAMS, V, CFG, go, DATA: D, SAFE, SCFG, Alarm, startSos };
}
init();
})();
