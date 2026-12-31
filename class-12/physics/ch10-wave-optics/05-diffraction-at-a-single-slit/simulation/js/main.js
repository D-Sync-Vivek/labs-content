/* Fraunhofer diffraction at a single slit: I = I₀ (sin β / β)², β = π a sin θ / λ. The pattern on the screen,
   the intensity curve and the readings all come from this one calculation. */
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
  const START = 'Start waves', PAUSE = 'Pause waves', HALF_MM = 40;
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
  const setup = () => ({ a: val('s0') * 1e-6, lam: val('s1') * 1e-9, D: val('s2') });
  function intensity(y, o) {
    const beta = Math.PI * o.a * y / Math.hypot(y, o.D) / o.lam;
    return Math.abs(beta) < 1e-9 ? 1 : (Math.sin(beta) / beta) ** 2;
  }
  function firstMinimum(o) { const s = o.lam / o.a; return { theta: Math.asin(s) * 180 / Math.PI, y: o.D * s / Math.sqrt(1 - s * s) * 1000 }; }
  function colour(nm) {
    let r = 0, g = 0, b = 0;
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    return [r, g, b].map(c => Math.round(255 * clamp(c, 0, 1)));
  }
  function draw() {
    if (!W || !H) return;
    const o = setup(), min = firstMinimum(o), rgb = colour(o.lam * 1e9), css = 'rgb(' + rgb + ')';
    const cy = H * 0.56, span = H * 0.33, mm = span / HALF_MM, slitX = W * 0.24, curve = W * 0.16;
    const farX = W - curve - 44, screenX = slitX + (farX - slitX) * (0.4 + 0.6 * (o.D - 0.5) / 1.5);
    const gap = 5 + o.a * 1e6 / 200 * 22;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(' + rgb + ',.10)'; ctx.beginPath(); ctx.moveTo(slitX, cy - gap / 2);
    ctx.lineTo(screenX, cy - min.y * mm); ctx.lineTo(screenX, cy + min.y * mm); ctx.lineTo(slitX, cy + gap / 2); ctx.fill();
    const wave = 9 + (o.lam * 1e9 - 400) / 300 * 9, shift = (clock * 30) % wave;
    for (let x = 14 + shift; x < slitX - 5; x += wave) line(x, cy - 60, x, cy + 60, css, 1.6);
    const spread = Math.atan2(Math.min(span, min.y * mm), screenX - slitX);
    for (let r = shift + 6; r < screenX - slitX; r += wave) {
      ctx.strokeStyle = css; ctx.lineWidth = 1.4; ctx.globalAlpha = 0.65; ctx.beginPath(); ctx.arc(slitX, cy, r, -spread, spread); ctx.stroke(); ctx.globalAlpha = 1;
    }
    line(slitX, cy - span, slitX, cy - gap / 2, '#002147', 7); line(slitX, cy + gap / 2, slitX, cy + span, '#002147', 7);
    for (let py = -span; py < span; py++) {
      const b = Math.sqrt(intensity((py + 0.5) / mm / 1000, o));
      ctx.fillStyle = 'rgb(' + rgb.map(c => Math.round(14 + (c - 14) * b)) + ')'; ctx.fillRect(screenX, cy + py, 18, 1.5);
    }
    ctx.strokeStyle = '#002147'; ctx.lineWidth = 1.8; ctx.beginPath();
    for (let py = -span; py <= span; py++) { const x = screenX + 24 + curve * intensity(py / mm / 1000, o); py === -span ? ctx.moveTo(x, cy + py) : ctx.lineTo(x, cy + py); }
    ctx.stroke();
    for (const sign of [-1, 1]) if (min.y <= HALF_MM) line(screenX - 8, cy + sign * min.y * mm, screenX + 24 + curve * 0.5, cy + sign * min.y * mm, '#8a6500', 1.4, [4, 4]);
    if (min.y <= HALF_MM) text('first minimum', screenX - 12, cy - min.y * mm - 9, 11.5, '#8a6500', 'right');
    text('Slit', slitX, cy + span + 16, 12.5, '#002147', 'center'); text('Screen (±40 mm)', screenX + 10, cy + span + 16, 12.5, '#002147', 'center');
    text('Intensity', screenX + 26, cy - span - 12, 11.5);
    $('r1').textContent = val('s0') + ' µm'; $('r2').textContent = (2 * min.y).toFixed(1) + ' mm';
    $('r3').textContent = '±' + min.theta.toFixed(2) + '° (±' + min.y.toFixed(1) + ' mm)';
    $('explain').textContent = 'The central maximum lies between the first minima, where a sin θ = λ. Its width is about 2λD/a = ' + (2 * min.y).toFixed(1) + ' mm. A narrower slit, a longer wavelength or a more distant screen makes it wider. The side maxima are much fainter; they are brightened a little on the screen here so you can see them.';
  }
  function sync() { buttons.forEach(b => b.setAttribute('aria-pressed', String((val('s0') < 100) === (b.dataset.mode === '0')))); draw(); }
  function put(id, v) { $(id).value = v; $(id).dispatchEvent(new Event('input', { bubbles: true })); }
  buttons.forEach(b => b.addEventListener('click', () => put('s0', b.dataset.mode === '0' ? 50 : 150)));
  document.addEventListener('input', sync);
  $('reset').addEventListener('click', () => { setRunning(false); clock = 0; ['s0', 's1', 's2', 's3'].forEach(id => put(id, $(id).defaultValue)); });
  sync(); new ResizeObserver(resize).observe(canvas);
})();
