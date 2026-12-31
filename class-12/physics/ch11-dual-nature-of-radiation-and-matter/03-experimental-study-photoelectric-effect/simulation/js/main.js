/* Photoelectric effect. Explore: potassium emitter, φ = 2.30 eV. Measure: an unknown metal; the student finds V₀ and h. eV₀ = hν − φ; the saturation current depends only on
   the photon rate. Electrons leave with a spread of energies up to Kmax, and that same spread gives the current. */
(() => {
  'use strict';
  const canvas = document.getElementById('lab'), ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  const val = id => Number($(id).value);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  let W = 0, H = 0;
  function resize() {
    const box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    W = box.width; H = box.height;
    if (!W || !H) return;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  function line(x1, y1, x2, y2, color, width = 2, dash = []) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]);
  }
  function text(str, x, y, size = 13, color = '#002147', align = 'left', weight = 600) {
    ctx.fillStyle = color; ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y);
  }
  function dot(x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  const START = 'Start experiment', PAUSE = 'Pause experiment';
  const h = 4.1357e-15, VMAX = 3, STEP = 0.05;
  const METALS = [['caesium', 2.14], ['potassium', 2.30], ['sodium', 2.75], ['calcium', 3.20]];
  let view = 'explore', secret = Math.floor(Math.random() * METALS.length), seen = [], seenKey = '', graph = null;
  const phi = () => view === 'measure' ? METALS[secret][1] : 2.30;
  /* one animation loop only: it runs while the experiment is running and stops completely when paused */
  let running = false, frame = 0, last = 0, clock = 0;
  function tick(now) {
    frame = 0;
    if (!running) return;
    clock += Math.min(0.05, (now - last) / 1000) * val('s3') / 5; last = now;
    draw(); frame = requestAnimationFrame(tick);
  }
  function setRunning(on) {
    running = on; $('toggle').textContent = on ? PAUSE : START;
    if (on && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  $('toggle').addEventListener('click', () => setRunning(!running));
  const buttons = [...document.querySelectorAll('[data-mode]')];
  function solve() {
    const E = h * val('s0') * 1e14, V0 = E - phi(), emits = V0 > 0, V = val('s2');
    const sat = emits ? 0.2 * val('s1') : 0;
    return { E, V0: emits ? V0 : 0, emits, V, sat, I: sat * share(V, V0) };
  }
  /* fraction of the emitted electrons with energy above eV */
  const share = (V, V0) => V0 > 0 && V < V0 ? (1 - V / V0) ** 2 : 0;
  const zero = o => (o.I * 1000).toFixed(1) === '0.0';
  const amps = I => view === 'measure' ? (I * 1000).toFixed(1) + ' nA' : I.toFixed(2) + ' µA';
  function draw() {
    if (!W || !H) return;
    const measure = view === 'measure', o = solve(), n = val('s1'), tubeT = W < 500 ? 36 : 76, tubeB = H * (W < 500 ? 0.46 : 0.50), x0 = W * 0.16, x1 = W * 0.84, my = (tubeT + tubeB) / 2, gap = x1 - x0 - 12;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#eaf2fb'; ctx.strokeStyle = '#8fa8c4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(W * 0.07, tubeT, W * 0.86, tubeB - tubeT, 30); ctx.fill(); ctx.stroke();
    text('evacuated tube', W * 0.5, tubeB - 13, 11.5, '#5a6b84', 'center');
    for (let k = 0; k < n; k++) {
      const ty = tubeT + 24 + (tubeB - tubeT - 48) * (k + 0.5) / n, p = (clock * 0.5 + k * 0.37) % 1, fx = x0 + W * 0.30, fy = ty - 46;
      line(fx, fy, x0 + 7, ty, 'rgba(255,194,14,.45)', 1.5); dot(fx + (x0 + 7 - fx) * p, fy + (ty - fy) * p, 4, '#e0a400');
    }
    line(x0, tubeT + 16, x0, tubeB - 16, '#7f8c9a', 12); line(x1, tubeT + 16, x1, tubeB - 16, '#0a3a73', 10);
    if (o.emits) for (let k = 0; k < 2 * n; k++) {
      const K = Math.max(0.03, o.V0 * (1 - Math.sqrt((k + 0.5) / (2 * n)))), v = Math.sqrt(K);
      /* v² = K − V·x with the plate separation taken as 1 */
      const arrives = K > o.V, flight = arrives ? (o.V > 0 ? 2 * (v - Math.sqrt(K - o.V)) / o.V : 1 / v) : 4 * v / o.V;
      const t = (clock * 0.9 + k * 0.618 * flight) % flight, x = v * t - o.V * t * t / 4;
      dot(x0 + 6 + gap * clamp(x, 0, 1), tubeT + 26 + (tubeB - tubeT - 52) * ((k * 0.618) % 1), 4.5, arrives ? '#dc143c' : '#e88b9d');
    }
    const by = tubeB + 24;
    line(x0, tubeB - 16, x0, by, '#002147', 2); line(x1, tubeB - 16, x1, by, '#002147', 2); line(x0, by, x1, by, '#002147', 2);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#002147'; ctx.beginPath(); ctx.roundRect(W * 0.5 - 92, by - 13, 184, 26, 9); ctx.fill(); ctx.stroke();
    text((o.V > 0 ? '−' : '') + o.V.toFixed(2) + ' V    ' + amps(o.I), W * 0.5, by, 12.5, '#002147', 'center', 700);
    text('Emitter (K)', x0, tubeT - 11, 12, '#002147', 'center'); text('Collector', x1, tubeT - 11, 12, '#002147', 'center');
    const gL = 58, gR = W - 26, gT = by + 40, gB = H - 40, gx = V => gR - (gR - gL) * V / VMAX, gy = I => gB - (gB - gT) * I / 2.1;
    line(gL, gB, gR, gB, '#002147', 1.6); line(gR, gT, gR, gB, '#002147', 1.6);
    for (let V = 0; V <= VMAX; V++) { line(gx(V), gB, gx(V), gB + 4, '#002147', 1.4); text(V ? '−' + V : '0', gx(V), gB + 13, 11, '#5a6b84', 'center'); }
    text('Collector potential / V', (gL + gR) / 2, gB + 28, 11.5, '#002147', 'center'); text('Photocurrent / µA', gR - 6, gT - 10, 11.5, '#002147', 'right');
    graph = { gL, gR, gT, gB };
    if (measure) {
      const key = val('s0') + '|' + n; if (key !== seenKey) { seenKey = key; seen = []; }
      if (!seen.some(p => p[0] === o.V)) seen.push([o.V, o.I]);
      seen.forEach(p => dot(gx(p[0]), gy(p[1]), 3.5, '#7f9cc0'));
    } else if (o.emits) {
      ctx.strokeStyle = '#14508f'; ctx.lineWidth = 2.4; ctx.beginPath();
      for (let k = 0; k <= 90; k++) { const V = VMAX * k / 90; k ? ctx.lineTo(gx(V), gy(o.sat * share(V, o.V0))) : ctx.moveTo(gx(0), gy(o.sat)); } ctx.stroke();
      line(gx(o.V0), gB - 18, gx(o.V0), gB, '#8a6500', 2); text('V₀', gx(o.V0), gB - 27, 12, '#8a6500', 'center', 700);
    } else text('Below the threshold frequency: no photoelectrons', (gL + gR) / 2, (gT + gB) / 2, 12.5, '#dc143c', 'center');
    ctx.strokeStyle = 'rgba(220,20,60,.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(gx(o.V), gy(o.I), 11, 0, Math.PI * 2); ctx.stroke();
    dot(gx(o.V), gy(o.I), 7, '#dc143c');
    $('r0').textContent = measure ? 'Find it' : o.E.toFixed(2) + ' eV'; $('r1').textContent = measure ? 'Find it' : o.emits ? o.V0.toFixed(2) + ' V' : 'No emission';
    $('r2').textContent = amps(o.sat); $('r3').textContent = amps(o.I);
    $('explain').textContent = measure ? (!o.emits ? 'No current at any voltage: this frequency is below the threshold of the unknown metal.' : zero(o) ? 'The current is zero. If it only just became zero, this voltage is V₀. Record it.' : 'Raise the retarding voltage until the current only just becomes zero. That voltage is V₀.')
      : !o.emits
      ? 'Each photon carries ' + o.E.toFixed(2) + ' eV, less than the ' + phi().toFixed(2) + ' eV work function of potassium. No electrons are emitted, however bright the light. Raise the frequency above 5.6 × 10¹⁴ Hz.'
      : o.V >= o.V0 ? 'The retarding potential has reached the stopping potential (' + o.V0.toFixed(2) + ' V). Even the fastest electrons turn back, so the current is zero. Changing the intensity does not change V₀.'
      : 'Electrons leave with energies up to ' + o.V0.toFixed(2) + ' eV. Slower ones (pale) turn back before the collector. Raise the intensity: the current grows but V₀ stays the same. Raise the frequency: V₀ grows.';
  }
  const FREQ = '×10¹⁴ Hz';
  const explore = LabKit.investigation($('inv-explore'), {
    question: 'You make the light <b>brighter</b> but keep its frequency the same. What happens to the stopping potential V₀?',
    options: [['up', 'It increases'], ['same', 'It stays the same'], ['down', 'It decreases']], answer: 'same',
    task: 'Record one reading. Change only the intensity and record again. Then try changing only the frequency.',
    columns: ['Frequency (' + FREQ + ')', 'Intensity', 'V₀', 'Saturation current'],
    row() { const o = solve(); return o.emits ? [val('s0').toFixed(1), String(val('s1')), o.V0.toFixed(2) + ' V', o.sat.toFixed(2) + ' µA'] : { error: 'No electrons are emitted at this frequency. Raise it above 5.6 ' + FREQ + '.' }; },
    ready: r => !!match(r), missing: r => r.length ? 'Now change the intensity, keep the frequency at ' + r[r.length - 1][0] + ', and record again.' : 'Record two readings at the same frequency with different intensities.',
    conclude: r => { const p = match(r); return 'At ' + p[0][0] + ' ' + FREQ + ', changing the intensity from ' + p[0][1] + ' to ' + p[1][1] + ' changed the current from ' + p[0][3] + ' to ' + p[1][3] + ', but V₀ stayed at ' + p[0][2] + '. Brighter light brings more photons, not more energetic ones.'; }
  });
  function match(r) { for (const a of r) for (const b of r) if (a[0] === b[0] && a[1] !== b[1]) return [a, b]; return null; }
  function fit(r) {
    const n = r.length, x = r.map(p => +p[0]), y = r.map(p => parseFloat(p[1])), mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
    const sxx = x.reduce((a, v) => a + (v - mx) ** 2, 0); if (sxx < 1e-6) return null;
    const slope = x.reduce((a, v, i) => a + (v - mx) * (y[i] - my), 0) / sxx; return { slope, cut: my - slope * mx, span: Math.max(...x) - Math.min(...x) };
  }
  const different = r => new Set(r.map(p => p[0])).size;
  const measured = LabKit.investigation($('inv-measure'), {
    question: 'You plot V₀ against frequency for this metal. What will the graph look like?',
    options: [['origin', 'A straight line through the origin'], ['threshold', 'A straight line that starts at a threshold frequency'], ['flat', 'A horizontal line']], answer: 'threshold',
    task: 'Choose a frequency. Raise the retarding voltage until the current only just reaches 0.0 nA: that is V₀. Record it, then repeat for at least four frequencies spread over 3 ' + FREQ + ' or more.',
    columns: ['Frequency (' + FREQ + ')', 'V₀'], button: 'Record V₀', max: 10, plotLabel: 'Recorded stopping potential against frequency, with the best straight line',
    row() {
      const o = solve(); if (!o.emits) return { error: 'There is no current at any voltage here, so there is no V₀ to measure. Raise the frequency.' };
      if (!zero(o)) return { error: 'The current is still ' + amps(o.I) + '. Raise the retarding voltage until it reaches zero.' };
      if (o.V >= o.V0 + STEP) return { error: 'You have gone past V₀. Lower the voltage until a current appears, then go back one step.' };
      return [val('s0').toFixed(1), o.V.toFixed(2) + ' V'];
    },
    ready: r => different(r) >= 4 && fit(r).span >= 3,
    missing: r => { const d = different(r); return d < 4 ? (4 - d) + ' more ' + (4 - d === 1 ? 'frequency' : 'frequencies') + ' needed.' : 'Your frequencies are close together. Record one much higher or lower, so the slope is reliable.'; },
    conclude: r => {
      const f = fit(r), plancks = f.slope * 1.602, work = -f.cut, near = METALS.slice().sort((a, b) => Math.abs(a[1] - work) - Math.abs(b[1] - work))[0];
      /* slope is in V per 10¹⁴ Hz, so h = slope × 10⁻¹⁴ × 1.602 × 10⁻¹⁹ J s */
      return 'The slope of your line is h/e, which gives <b>h = ' + (plancks * 10).toFixed(1) + ' × 10⁻³⁴ J s</b> (accepted value 6.6 × 10⁻³⁴ J s). The line meets the frequency axis at the threshold, ' + (work / f.slope).toFixed(1) + ' ' + FREQ + ', and gives a work function of ' + work.toFixed(2) + ' eV. That is closest to ' + near[0] + ' (' + near[1].toFixed(2) + ' eV).';
    },
    plot(canvas, r) {
      const d = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      canvas.width = w * d; canvas.height = h * d; const g = canvas.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      const L = 40, R = w - 12, T = 12, B = h - 36, X = v => L + (R - L) * (v - 3) / 9, Y = v => B - (B - T) * v / 3;
      g.font = '600 11px system-ui'; g.lineWidth = 1; g.textBaseline = 'middle';
      for (let v = 0; v <= 3; v++) { g.strokeStyle = '#e2e8f0'; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(R, Y(v)); g.stroke(); g.fillStyle = '#40536b'; g.textAlign = 'right'; g.fillText(v, L - 6, Y(v)); }
      g.textAlign = 'center'; for (let v = 3; v <= 12; v += 3) g.fillText(v, X(v), B + 11);
      g.fillText('Frequency / ' + FREQ, (L + R) / 2, B + 27); g.save(); g.translate(11, (T + B) / 2); g.rotate(-Math.PI / 2); g.fillText('V₀ / V', 0, 0); g.restore();
      g.strokeStyle = '#002147'; g.beginPath(); g.moveTo(L, T); g.lineTo(L, B); g.lineTo(R, B); g.stroke();
      const f = different(r) > 1 && fit(r); if (f && f.slope > 0) { const x0 = Math.max(3, -f.cut / f.slope); g.strokeStyle = '#14508f'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(x0), Y(f.slope * x0 + f.cut)); g.lineTo(X(12), Y(f.slope * 12 + f.cut)); g.stroke(); }
      g.fillStyle = '#dc143c'; r.forEach(p => { g.beginPath(); g.arc(X(+p[0]), Y(parseFloat(p[1])), 4.5, 0, Math.PI * 2); g.fill(); });
    }
  });
  function setView(next) {
    view = next; const m = view === 'measure'; seenKey = '';
    document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    $('inv-explore').hidden = m; $('inv-measure').hidden = !m; $('metal').hidden = !m;
    $('metal-name').textContent = m ? ' · unknown metal' : ' · potassium, φ = 2.30 eV'; draw();
  }
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  $('metal').addEventListener('click', () => { secret = (secret + 1 + Math.floor(Math.random() * (METALS.length - 1))) % METALS.length; seenKey = ''; measured.clear(); put('s2', 0); });
  /* drag the point on the current–voltage graph (the slider does the same from the keyboard) */
  let dragging = false;
  function dragTo(e) { const x = e.clientX - canvas.getBoundingClientRect().left; put('s2', clamp(Math.round((graph.gR - x) / (graph.gR - graph.gL) * VMAX / STEP) * STEP, 0, VMAX)); }
  const onGraph = e => { const b = canvas.getBoundingClientRect(), y = e.clientY - b.top; return graph && y > graph.gT - 16 && y < graph.gB + 24; };
  canvas.addEventListener('pointerdown', e => { if (!onGraph(e)) return; dragging = true; try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ } dragTo(e); });
  canvas.addEventListener('pointermove', e => { canvas.style.cursor = onGraph(e) ? 'ew-resize' : ''; if (dragging) dragTo(e); });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { dragging = false; });
  function sync() { buttons.forEach(b => b.setAttribute('aria-pressed', String((val('s1') <= 5) === (b.dataset.mode === '0')))); draw(); }
  function put(id, v) { $(id).value = v; $(id).dispatchEvent(new Event('input', { bubbles: true })); }
  buttons.forEach(b => b.addEventListener('click', () => put('s1', b.dataset.mode === '0' ? 3 : 9)));
  document.addEventListener('input', sync);
  $('reset').addEventListener('click', () => { setRunning(false); clock = 0; ['s0', 's1', 's2', 's3'].forEach(id => put(id, $(id).defaultValue)); });
  setView('explore'); sync(); LabKit.fitStage('.act>.stage'); new ResizeObserver(resize).observe(canvas);
})();
