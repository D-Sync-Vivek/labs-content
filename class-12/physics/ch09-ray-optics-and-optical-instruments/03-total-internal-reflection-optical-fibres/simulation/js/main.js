/* Total internal reflection in an optical fibre. Side view: the ray travels inside the core and meets the
   core–cladding boundary. Angles are measured from the normal, which is perpendicular to that boundary. */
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
  const RAY = '#dc143c', RAD = Math.PI / 180;
  let showRays = true;

  function solve() {
    const n1 = val('s0'), n2 = val('s1'), i = val('s2');
    const s = n1 / n2 * Math.sin(i * RAD);
    return { n1, n2, i, critical: Math.asin(n2 / n1) / RAD, total: s > 1, r: s > 1 ? null : Math.asin(s) / RAD };
  }
  function arrow(x1, y1, x2, y2, color, width) {
    line(x1, y1, x2, y2, color, width);
    const a = Math.atan2(y2 - y1, x2 - x1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(mx + 9 * Math.cos(a), my + 9 * Math.sin(a));
    ctx.lineTo(mx + 8 * Math.cos(a + 2.5), my + 8 * Math.sin(a + 2.5)); ctx.lineTo(mx + 8 * Math.cos(a - 2.5), my + 8 * Math.sin(a - 2.5)); ctx.fill();
  }
  function draw() {
    if (!W || !H) return;
    const o = solve(), left = 18, right = W - 18, half = clamp(H * 0.15, 48, 96), clad = clamp(H * 0.13, 40, 84);
    const cy = H * 0.55, top = cy - half, bottom = cy + half, px = W * 0.42, a = o.i * RAD;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#e4ebf4'; ctx.fillRect(left, top - clad, right - left, 2 * (half + clad));
    ctx.fillStyle = '#b9d7f5'; ctx.fillRect(left, top, right - left, 2 * half);
    line(left, top, right, top, '#0a3a73', 2); line(left, bottom, right, bottom, '#0a3a73', 2);
    text('Cladding  n₂ = ' + o.n2.toFixed(2), right - 10, top - clad + 14, 12.5, '#0a3a73', 'right');
    line(px, top - clad + 6, px, bottom - 8, '#8a6500', 1.5, [6, 5]);
    text('normal', px + 6, bottom - 14, 11.5, '#8a6500');
    if (showRays) {
      ctx.save(); ctx.beginPath(); ctx.rect(left, top - clad, right - left, 2 * (half + clad)); ctx.clip();
      const back = Math.min(1.7 * half / Math.max(Math.cos(a), 1e-6), a > 0 ? (px - left) / Math.sin(a) : Infinity);
      const sx = px - back * Math.sin(a), sy = top + back * Math.cos(a);
      arrow(sx, sy, px, top, RAY, 3.5); dot(sx, sy, 5, '#ffc20e');
      if (o.total) {
        let x = px, y = top, down = true;
        for (let k = 0; k < 60 && x < right; k++) {
          const nx = x + 2 * half * Math.tan(a), ny = down ? bottom : top;
          const f = Math.min(1, (right - x) / (nx - x)), ex = x + (nx - x) * f, ey = y + (ny - y) * f;
          arrow(x, y, ex, ey, RAY, 3.5); x = nx; y = ny; down = !down;
        }
      } else {
        const r = o.r * RAD, len = Math.min(clad / Math.max(Math.cos(r), 1e-6), W);
        arrow(px, top, px + len * Math.sin(r), top - len * Math.cos(r), RAY, 3.5);
        const back2 = 2 * half / Math.cos(a);
        line(px, top, px + back2 * Math.sin(a), top + back2 * Math.cos(a), 'rgba(220,20,60,.35)', 2, [5, 5]);
      }
      ctx.restore();
      ctx.strokeStyle = '#002147'; ctx.lineWidth = 1.5;
      if (o.i > 0) { ctx.beginPath(); ctx.arc(px, top, 30, Math.PI / 2, Math.PI / 2 + a); ctx.stroke(); }
      /* steep rays: label outside the ray; shallow rays: label in the wedge beside the normal */
      const wide = o.i >= 45, ly = top + (wide ? 58 : 44), lx = wide ? 8 : 44 * Math.tan(a) + 10;
      text('i = ' + o.i + '°', px - lx, ly, 12.5, '#002147', 'right', 700);
      if (o.total) {
        ctx.beginPath(); ctx.arc(px, top, 38, Math.PI / 2 - a, Math.PI / 2); ctx.stroke();
        text('i′ = ' + o.i + '°', px + lx, ly, 12.5, '#002147', 'left', 700);
      } else if (o.r > 0) {
        ctx.beginPath(); ctx.arc(px, top, 24, -Math.PI / 2, -Math.PI / 2 + o.r * RAD); ctx.stroke();
        text('r = ' + o.r.toFixed(1) + '°', px - 10, top - 22, 12.5, '#002147', 'right', 700);
      }
    }
    ctx.fillStyle = 'rgba(185,215,245,.9)'; ctx.fillRect(right - 108, bottom - 25, 104, 22);
    text('Core  n₁ = ' + o.n1.toFixed(2), right - 10, bottom - 14, 12.5, '#0a3a73', 'right');
    $('r0').textContent = o.critical.toFixed(1) + '°'; $('r1').textContent = o.i.toFixed(1) + '°';
    $('r2').textContent = o.total ? 'Total internal reflection' : 'Refracts out';
    $('explain').textContent = o.total
      ? 'The incidence angle (' + o.i + '°) is greater than the critical angle (' + o.critical.toFixed(1) + '°), so no light refracts into the cladding. The ray reflects at an equal angle at every boundary and is guided along the fibre.'
      : 'The incidence angle (' + o.i + '°) is less than the critical angle (' + o.critical.toFixed(1) + '°). Light leaves the core, bending away from the normal (r = ' + o.r.toFixed(1) + '°). The faint dashed ray is the small part that is reflected. Increase i to trap the light.';
  }
  function update() {
    $('v0').textContent = val('s0').toFixed(2); $('v1').textContent = val('s1').toFixed(2); $('v2').textContent = val('s2') + '°';
    draw();
  }
  document.addEventListener('input', update);
  $('toggle').addEventListener('click', () => { showRays = !showRays; $('toggle').textContent = showRays ? 'Hide rays' : 'Show rays'; draw(); });
  $('reset').addEventListener('click', () => {
    ['s0', 's1', 's2'].forEach(id => { $(id).value = $(id).defaultValue; $(id).dispatchEvent(new Event('input', { bubbles: true })); });
    showRays = true; $('toggle').textContent = 'Hide rays'; draw();
  });
  update(); new ResizeObserver(resize).observe(canvas);
})();
