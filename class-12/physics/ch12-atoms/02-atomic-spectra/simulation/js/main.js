/* Hydrogen spectra from the Bohr levels Eₙ = −13.6/n² eV. The level diagram, the spectrum and the readings
   all use the same initial and final levels. */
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
  const START = 'Run transition', PAUSE = 'Pause';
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
  const buttons = [...document.querySelectorAll('[data-mode]')], TYPES = ['Emission', 'Continuous', 'Absorption'];
  let mode = 0;
  const level = n => -13.6 / (n * n), wavelength = (a, b) => 1239.84 / Math.abs(level(a) - level(b));
  const region = nm => nm < 380 ? 'ultraviolet' : nm > 720 ? 'infrared' : 'visible';
  function solve() {
    const ni = val('s0'), nf = val('s1'), ok = mode === 0 ? ni > nf : mode === 2 ? nf > ni : false;
    return { ni, nf, ok, dE: ok ? Math.abs(level(ni) - level(nf)) : 0, nm: ok ? wavelength(ni, nf) : 0 };
  }
  function colour(nm, k = 1) {
    let r = 0, g = 0, b = 0;
    if (nm < 440) { r = 0.55 * (440 - nm) / 60 + 0.12; b = 0.6 + 0.4 * (nm - 380) / 60; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    return 'rgb(' + [r, g, b].map(c => Math.round(255 * clamp(c, 0, 1) * k)) + ')';
  }
  function draw() {
    if (!W || !H) return;
    const o = solve(), stripB = H - 40, stripT = stripB - clamp(H * 0.11, 40, 64), sx = nm => 24 + (W - 48) * (nm - 380) / 340;
    ctx.clearRect(0, 0, W, H);
    if (mode === 1) {
      const y = (70 + stripT) / 2 - 20;
      const g = ctx.createRadialGradient(W / 2, y, 4, W / 2, y, 70); g.addColorStop(0, '#fff6cf'); g.addColorStop(0.35, '#ffc20e'); g.addColorStop(1, 'rgba(255,194,14,0)');
      ctx.fillStyle = g; ctx.fillRect(W / 2 - 75, y - 75, 150, 150);
      text('Hot, glowing solid (such as a lamp filament)', W / 2, y + 88, 13, '#002147', 'center');
    } else {
      const top = 84, bottom = stripT - 62, lx = W * 0.24, rx = W * 0.66, yOf = n => bottom - (bottom - top) * [0, 0, 0.42, 0.62, 0.77, 0.89, 1][n];
      for (let n = 1; n <= 6; n++) {
        const used = n === o.ni || n === o.nf;
        line(lx, yOf(n), rx, yOf(n), used ? '#0a3a73' : '#9db1c8', used ? 3.5 : 2);
        text('n = ' + n, lx - 8, yOf(n), 12, '#002147', 'right'); text(level(n).toFixed(2) + ' eV', rx + 8, yOf(n), 11.5, '#5a6b84');
      }
      if (o.ok) {
        const x = (lx + rx) / 2, y1 = yOf(o.ni), y2 = yOf(o.nf), dir = Math.sign(y2 - y1), c = region(o.nm) === 'visible' ? colour(o.nm) : '#7a3fb0';
        line(x, y1, x, y2 - dir * 10, '#dc143c', 3); ctx.fillStyle = '#dc143c'; ctx.beginPath(); ctx.moveTo(x, y2 - dir * 2); ctx.lineTo(x - 7, y2 - dir * 14); ctx.lineTo(x + 7, y2 - dir * 14); ctx.fill();
        const cycle = (clock / 3) % 1, jump = clamp((cycle - 0.4) / 0.2, 0, 1); dot(x - 26, y1 + (y2 - y1) * jump, 7, '#0a3a73');
        const flight = mode === 0 ? (cycle - 0.55) / 0.45 : cycle / 0.42;
        if (flight > 0 && flight < 1) {
          const from = mode === 0 ? x + 14 : x + 0.34 * W, to = mode === 0 ? x + 0.34 * W : x + 14, px = from + (to - from) * flight, my = (y1 + y2) / 2;
          ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k <= 34; k++) { const yy = my + 7 * Math.sin(k * 0.75); k ? ctx.lineTo(px + k - 17, yy) : ctx.moveTo(px - 17, yy); } ctx.stroke();
        }
      } else text(mode === 0 ? 'Emission needs ni greater than nf' : 'Absorption needs nf greater than ni', W / 2, 68, 13, '#dc143c', 'center', 700);
      text('level spacing not to scale', (lx + rx) / 2, bottom + 16, 11, '#5a6b84', 'center');
    }
    for (let x = 24; x < W - 24; x++) { ctx.fillStyle = mode === 0 ? '#10131a' : colour(380 + 340 * (x - 24) / (W - 48)); ctx.fillRect(x, stripT, 1.5, stripB - stripT); }
    if (mode !== 1) for (let n = 3; n <= 6; n++) {
      const nm = wavelength(n, 2), chosen = o.ok && Math.min(o.ni, o.nf) === 2 && Math.max(o.ni, o.nf) === n;
      line(sx(nm), stripT, sx(nm), stripB, mode === 0 ? colour(nm, chosen ? 1 : 0.85) : '#10131a', chosen ? 5 : 2);
      if (chosen) { ctx.fillStyle = '#dc143c'; ctx.beginPath(); ctx.moveTo(sx(nm), stripT - 2); ctx.lineTo(sx(nm) - 6, stripT - 11); ctx.lineTo(sx(nm) + 6, stripT - 11); ctx.fill(); }
    }
    for (let nm = 400; nm <= 700; nm += 100) text(nm + ' nm', sx(nm), stripB + 13, 11, '#5a6b84', 'center');
    text(mode === 1 ? 'Continuous spectrum' : 'Hydrogen ' + TYPES[mode].toLowerCase() + ' spectrum (visible part)', 24, stripT - 20, 12.5);
    $('r1').textContent = mode === 1 ? 'Continuous' : o.ok ? TYPES[mode] + ' line, ' + region(o.nm) : 'No ' + TYPES[mode].toLowerCase();
    $('r2').textContent = mode === 1 ? 'All values' : o.ok ? o.dE.toFixed(2) + ' eV' : '—'; $('r3').textContent = mode === 1 ? 'All wavelengths' : o.ok ? o.nm.toFixed(1) + ' nm' : '—';
    $('explain').textContent = mode === 1 ? 'A hot, dense source gives light of every wavelength with no gaps. The levels belong to single hydrogen atoms, so the level sliders are switched off here.'
      : !o.ok ? (mode === 0 ? 'A photon is emitted only when the electron drops to a lower level. Make the initial level higher than the final level.' : 'A photon is absorbed only when the electron jumps to a higher level. Make the final level higher than the initial level.')
      : 'The electron ' + (mode === 0 ? 'drops' : 'jumps') + ' from n = ' + o.ni + ' to n = ' + o.nf + ' and one photon of exactly ' + o.dE.toFixed(2) + ' eV is ' + (mode === 0 ? 'emitted' : 'absorbed') + '. Its wavelength is ' + o.nm.toFixed(1) + ' nm (' + region(o.nm) + ')' + (region(o.nm) === 'visible' ? ', marked on the spectrum.' : ', which lies outside the visible strip.') + (mode === 2 && o.ni === 2 ? ' This needs hot hydrogen, with some atoms already in n = 2.' : '');
  }
  function put(id, v) { $(id).value = v; $(id).dispatchEvent(new Event('input', { bubbles: true })); }
  function setMode(next) {
    mode = next; buttons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.mode) === mode)));
    $('s0').disabled = $('s1').disabled = mode === 1;
    const ni = val('s0'), nf = val('s1');
    if ((mode === 0 && ni < nf) || (mode === 2 && ni > nf)) { put('s0', nf); put('s1', ni); }
    draw();
  }
  buttons.forEach(b => b.addEventListener('click', () => setMode(Number(b.dataset.mode))));
  document.addEventListener('input', draw);
  $('reset').addEventListener('click', () => { setRunning(false); clock = 0; ['s0', 's1', 's3'].forEach(id => put(id, $(id).defaultValue)); setMode(0); });
  setMode(0); new ResizeObserver(resize).observe(canvas);
})();
