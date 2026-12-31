/*
 * lab.js — one-screen page shell for the 3D chemistry labs. An experiment is a plain object, as in the Class 11 labs:
 *   { id, tab, aim, fresh(), keep(s), controls, actions, step(s, dt) -> still moving?, cards(s), banner(s), table(s),
 *     hint(s), quests: [{ title, text, done(s) }],
 *     box: [width, height, middle height] the view must contain, build(stage) -> parts, sync(parts, s, stage) }
 * The 3D view is drawn only when something changes or moves.
 */
(function () {
  'use strict';
  const L = window.LAB3D, el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }, $ = q => document.querySelector(q);
  const set = (n, html) => { if (n._h === html) return false; n._h = html; n.innerHTML = html; return true; };

  /* The kit prints white scale marks, which vanish on a light background. These are dark, and not squashed. */
  L.M.grad = function (vessel, o) {
    const h = o.y1 - o.y0, r = L.M.interp(o.prof, (o.y0 + o.y1) / 2) + .004, arc = Math.min(1.5, .26 / r), W = 200, H = Math.min(2048, Math.round(W * h / (r * arc))), n = o.n || 10, f = Math.min(46, H / n * .72), pad = Math.ceil(f * .6);
    const tex = L.canvasTex(W, H, c => { c.strokeStyle = c.fillStyle = '#0b2a4a'; c.font = '700 ' + f + 'px "Segoe UI",system-ui,sans-serif'; c.textBaseline = 'middle'; for (let i = 0; i <= n * 5; i++) { const y = H - pad - (H - 2 * pad) * i / (n * 5), big = i % 5 === 0; c.lineWidth = big ? 5 : 2.5; c.beginPath(); c.moveTo(10, y); c.lineTo(big ? 74 : 44, y); c.stroke(); if (big && o.labels && i) c.fillText(o.labels(i / 5), 84, y); } });
    const k = h / (H - 2 * pad) * H, m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, k, 24, 1, true, -arc / 2, arc), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
    m.position.y = o.y0 + h / 2; m.renderOrder = 6; vessel.add(m); return m;
  };

  /* clear glass also vanishes on a light background, so its edges are drawn darker, as real glass looks */
  const glass = L.MAT.glass; L.MAT.glass = o => { const m = glass(o); m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n float edge = pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.2); gl_FragColor = mix(gl_FragColor, vec4(.10, .20, .33, .92), edge * .7);'); }; return m; };

  function start(def) {
    const X = def.experiments.map(d => ({ d, s: d.fresh(), got: new Set(), live: false })); let cur = null, raf = 0, last = 0, sec = 'setup', labelsOn = true, near = false, cheer = 0;
    const body = document.body, stage = $('#stage'), side = $('.side'), secs = [...document.querySelectorAll('.secs button')];
    X.forEach((x, i) => { const b = el('button', 'tab', (i + 1) + ' · ' + x.d.tab); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.tab = x.d.id; b.onclick = () => { Sound.click(); open(x); }; $('.tabs').appendChild(b); x.btn = b; });
    $('.tabs').onkeydown = e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; const x = X[(X.indexOf(cur) + k + X.length) % X.length]; open(x); x.btn.focus(); };

    /* ---------- layout: everything visible, or tabs with a dot on whatever changed ---------- */
    function showSec(id) { if (id) sec = id; const s = sec === 'read' && !body.classList.contains('phone') ? 'setup' : sec; document.querySelectorAll('.panel').forEach(p => p.classList.toggle('open', p.id === s)); secs.forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.sec === s)); if (b.dataset.sec === s) b.classList.remove('dot'); }); }
    const ping = id => { const b = secs.find(b => b.dataset.sec === id); if (b && b.getAttribute('aria-pressed') !== 'true') b.classList.add('dot'); };
    const crowded = () => { if (!body.classList.contains('tabbed') && side.scrollHeight > side.clientHeight + 1) { body.classList.add('tabbed'); showSec(); } };
    function fit() { const land = innerHeight < 520 && innerWidth > innerHeight, phone = innerWidth < 900 || land; /* land: a phone held sideways */ body.classList.toggle('phone', phone); body.classList.toggle('land', land); body.classList.toggle('tiny', phone && (innerWidth < 350 || (land && innerWidth < 720))); if (!phone && near) toGraph(false); body.classList.toggle('short', phone && innerHeight < 740); body.classList.toggle('tabbed', phone); crowded(); showSec(); body.classList.remove('snug'); const box = $('#setup'); if (body.classList.contains('short') && box.scrollHeight > box.clientHeight + 1) body.classList.add('snug'); /* too many controls: put names beside them */ frameView(true); nudge(); }
    secs.forEach(b => { b.onclick = () => { Sound.click(); showSec(b.dataset.sec); }; });

    /* on a phone a graph board (parts.bd) is too small to read, so a button brings it close; the way back sits beside it */
    const gb = el('button', '', 'Graph'); gb.type = 'button'; gb.id = 'graph'; $('.view-tools').prepend(gb); gb.onclick = () => { Sound.click(); toGraph(!near); frameView(false); nudge(); };
    function toGraph(on) { near = on; stage.classList.toggle('near', on); gb.textContent = on ? 'Back' : 'Graph'; gb.setAttribute('aria-pressed', String(on)); gb.hidden = !(cur && cur.parts && cur.parts.bd); if (cur && cur.st) cur.st.labelsOn = labelsOn && !on; }
    function boardView(bd, a, t) { const [w, h] = bd.size, r = bd.rotation.y, d = Math.max(h / 2 / t, w / 2 / (t * a)) * 1.03, side = Math.max(0, d * t * a - w / 2 - .03); return { target: [bd.position.x + Math.cos(r) * side, bd.position.y, bd.position.z - Math.sin(r) * side], dist: d, theta: r, phi: Math.PI / 2 }; }

    /* the camera stands back far enough for the whole apparatus, whatever the shape of the stage */
    function frameView(snap) {
      if (!cur || !cur.st) return; const w = stage.clientWidth, h = stage.clientHeight, st = cur.st; if (!w || !h) return; const b = cur.d.box, a = w / h, t = Math.tan(st.camera.fov * Math.PI / 360), shrink = a < .95 ? Math.min(1.6, .95 / a) : 1;
      const low = body.classList.contains('phone') ? 46 / h * b[1] : 0; /* keep clear of the view buttons on a phone */ st.home.target = [b[3] || 0, b[2] - low, 0]; st.home.dist = Math.max((b[1] / 2 + low) / t, b[0] / 2 / (t * a)) / shrink + .5; if (body.classList.contains('full')) { const pad = $('#float').offsetHeight + 16, x = Math.max(b[1] / 2 / t * h / (h - pad), b[0] / 2 / (t * a)); stage.style.setProperty('--pad', pad + 'px'); st.home.dist = x / shrink + .5; st.home.target[1] = b[2] - pad / h * x * t; } /* centre the apparatus above the floating panel */ st.home.minDist = 1; st.home.maxDist = st.home.dist * (body.classList.contains('phone') ? 1.3 : 2); if (near) return st.setView(boardView(cur.parts.bd, a, t), snap); const z = cur.d.view && cur.d.view(cur.s, cur.parts); if (z && low) z.target[0] += .2; /* leaves room for labels */ st.setView(z || st.home, snap);
    }

    function panel() {
      const { d, s } = cur, c = d.cards(s), b = d.banner(s); [...$('.cards').children].forEach((n, i) => set(n, '<h3>' + c[i][0] + '</h3><b>' + c[i][1] + '</b><span>' + (c[i][2] || '') + '</span>') && cur.live && ping('read'));
      set($('.banner'), '<h2>' + b.title + '</h2>' + (b.eq ? '<div class="eq">' + b.eq + '</div>' : '') + '<p>' + b.text + '</p>');
      const t = d.table(s); if (set($('#data'), '<h2>' + t.title + '</h2><table><thead><tr>' + t.head.map(h => '<th scope="col">' + h + '</th>').join('') + '</tr></thead><tbody>' + t.rows.map(r => '<tr>' + r.map((v, i) => i ? '<td>' + v + '</td>' : '<th scope="row">' + v + '</th>').join('') + '</tr>').join('') + '</tbody></table>' + (t.note ? '<p class="note">' + t.note + '</p>' : ''))) { if (cur.live) ping('data'); crowded(); }
      const want = d.next && d.next(s); cur.acts.forEach(({ a, b }) => { b.disabled = !!(a.off && a.off(s)); const l = typeof a.label === 'function' ? a.label(s) : a.label; if (b.textContent !== l) b.textContent = l; if (a.on) b.setAttribute('aria-pressed', String(!!a.on(s))); b.classList.toggle('next', want === a.id); }); cur.ctl.forEach(f => f());
      let won = null; d.quests.forEach((q, i) => { if (!cur.got.has(i) && q.done(s)) { cur.got.add(i); won = q; } });
      set($('.quests'), d.quests.map((q, i) => '<li class="' + (cur.got.has(i) ? 'done' : '') + '"><b>' + q.title + '.</b> ' + q.text + '</li>').join('')); set($('#count'), cur.got.size + ' of ' + d.quests.length + ' done');
      if (won && cur.live) { Sound.done(); ping('quests'); cheer = performance.now() + 2600; $('#say').textContent = 'Quest complete: ' + won.title; $('#hint').classList.add('good'); set($('#hint'), 'Quest complete: ' + won.title); setTimeout(hint, 2650); } hint();
    }
    function hint() { if (performance.now() < cheer) return; $('#hint').classList.remove('good'); set($('#hint'), cur.d.hint(cur.s)); }

    /* ---------- drawing ---------- */
    function gliding() { const c = cur.st.cur, g = cur.st.goal; return Math.abs(c.dist - g.dist) > .003 || Math.abs(c.theta - g.theta) > .001 || Math.abs(c.phi - g.phi) > .001 || c.target.distanceTo(g.target) > .002; }
    function loop(now) { raf = 0; const dt = Math.min(.05, Math.max(0, (now - last) / 1000) || 0); last = now; const moving = cur.d.step(cur.s, dt); if (cur.st) { cur.d.sync(cur.parts, cur.s, cur.st); if (cur.zoomKey !== zoomKey()) { cur.zoomKey = zoomKey(); frameView(false); } cur.st.labels.forEach(l => { l.view = l.prio < 3 && body.classList.contains('phone') ? 'wide' : ''; }); cur.st.render(dt, ''); } /* a phone shows only the labels that matter most */ panel(); if (moving || (cur.st && gliding())) wake(); }
    const zoomKey = () => cur.d.view && cur.d.view(cur.s, cur.parts) ? 1 : 0;
    function wake() { if (!raf && !document.hidden) raf = requestAnimationFrame(loop); }
    function nudge() { if (!cur) return; if (!raf) last = performance.now(); wake(); }
    const act = a => { if (a.off && a.off(cur.s)) return; cur.live = true; Sound[typeof a.sound === 'function' ? a.sound(cur.s) : a.sound || 'click'](); a.run(cur.s); nudge(); };

    function open(x) {
      if (cur && cur.vis) cur.vis.hidden = true; cur = x; X.forEach(o => { o.btn.setAttribute('aria-selected', String(o === x)); o.btn.tabIndex = o === x ? 0 : -1; }); const { d } = x;
      if (!x.vis && L.renderer) {
        x.vis = el('div', 'vis'); x.vis.append(el('i', 'transport'), el('i', 'viewbar')); stage.prepend(x.vis); x.vis.appendChild(L.renderer().domElement);
        const st = x.st = new L.Stage(x.vis, { fov: 30, view: { theta: 0, phi: 1.36, minPhi: .5, maxPhi: 1.5 } }); st.labelsOn = labelsOn;
        st.room = window.Room(st);
        x.parts = d.build(st); ['pointerdown', 'pointermove', 'wheel'].forEach(e => x.vis.addEventListener(e, v => { if (e !== 'pointermove' || v.buttons) nudge(); }, { passive: true }));
      }
      if (x.vis) { x.vis.hidden = false; const cv = L.renderer().domElement; x.vis.prepend(cv); cv.tabIndex = 0; cv.setAttribute('aria-hidden', 'false'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', d.aim + ' Drag or use the arrow keys to turn the view.'); x.st.labelsOn = labelsOn; }
      toGraph(false);
      const bar = $('.actions'); bar.innerHTML = ''; x.acts = d.actions.map(a => { const b = el('button', 'btn ' + (a.kind || '')); b.type = 'button'; b.dataset.act = a.id; b.onclick = () => act(a); bar.appendChild(b); return { a, b }; }); const r = el('button', 'btn last', 'Start again'); r.type = 'button'; r.dataset.act = 'reset'; r.onclick = () => { x.live = true; Sound.click(); x.s = Object.assign(d.fresh(), d.keep(x.s)); nudge(); }; bar.appendChild(r);
      const host = $('#controls'); host.innerHTML = ''; x.ctl = d.controls.map(k => {
        const w = el('div', 'ctl'), change = v => { x.live = true; x.s[k.id] = v; if (k.change) k.change(x.s); nudge(); }; host.appendChild(w);
        if (k.type === 'pick') { w.appendChild(el('div', 'name', k.label)); const row = el('div', 'picks'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', k.label); w.appendChild(row); const bs = k.options.map(([id, t]) => { const b = el('button', 'btn', t); b.type = 'button'; b.dataset.pick = id; b.onclick = () => { Sound.click(); change(id); }; row.appendChild(b); return [id, b]; }); return () => { const no = !!(k.off && k.off(x.s)); bs.forEach(([id, b]) => { b.setAttribute('aria-pressed', String(x.s[k.id] === id)); b.disabled = no; }); }; }
        const id = 'c-' + k.id; w.innerHTML = '<label class="name" for="' + id + '"><span></span><output></output></label><input type="range" id="' + id + '" min="' + k.min + '" max="' + k.max + '" step="' + k.step + '">'; const inp = w.querySelector('input'), out = w.querySelector('output'), nm = w.querySelector('span'); inp.oninput = () => change(+inp.value);
        return () => { if (+inp.value !== x.s[k.id]) inp.value = x.s[k.id]; nm.textContent = typeof k.label === 'function' ? k.label(x.s) : k.label; out.textContent = k.fmt(x.s[k.id], x.s); inp.disabled = !!(k.off && k.off(x.s)); };
      });
      $('#aim').textContent = d.aim; go.forEach(f => f()); cheer = 0; sec = 'setup'; secs.forEach(b => b.classList.remove('dot')); panel(); x.zoomKey = zoomKey(); fit();
    }

    /* full screen: the same action buttons and settings move into a floating panel. Where the browser or portal refuses real full screen, the lab fills its own frame */
    const fb = $('#full'), eb = $('#exp'), dock = $('#dock'), isFull = () => body.classList.contains('full');
    function setFull(on) { if (on === isFull()) return; body.classList.toggle('full', on); $('#float').hidden = !on; if (on) dock.append($('.actions'), $('#controls')); else { stage.after($('.actions')); $('#setup').append($('#controls')); } fb.textContent = on ? 'Exit full screen' : 'Full screen'; fb.setAttribute('aria-pressed', String(on)); fit(); }
    fb.onclick = () => { Sound.click(); const on = !isFull(); setFull(on); if (on && document.fullscreenEnabled) document.documentElement.requestFullscreen().catch(() => { }); else if (!on && document.fullscreenElement) document.exitFullscreen(); };
    /* full screen hides the experiment tabs, so Previous and Next stand beside the panel button */
    const go = [['#prev', -1, 'Previous'], ['#next', 1, 'Next']].map(([q, k, word]) => { const b = $(q), to = () => X[X.indexOf(cur) + k]; b.onclick = () => { Sound.click(); open(to()); }; return () => { const x = to(); b.disabled = !x; b.innerHTML = (k < 0 ? '‹ ' : '') + word + '<span>' + (x ? ': ' + x.d.tab : '') + '</span>' + (k > 0 ? ' ›' : ''); b.setAttribute('aria-label', x ? word + ' experiment: ' + x.d.tab : 'No ' + word.toLowerCase() + ' experiment'); }; });
    eb.onclick = () => { Sound.click(); dock.hidden = !dock.hidden; eb.textContent = dock.hidden ? 'Perform experiment' : 'Hide controls'; eb.setAttribute('aria-expanded', String(!dock.hidden)); frameView(false); nudge(); };
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) setFull(false); }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && isFull()) document.fullscreenElement ? document.exitFullscreen() : setFull(false); });

    const snd = $('#sound'); snd.onclick = () => { Sound.on = !Sound.on; snd.textContent = Sound.on ? 'Sound on' : 'Sound off'; snd.setAttribute('aria-pressed', String(Sound.on)); Sound.click(); };
    const dlg = $('dialog'); $('#manual').onclick = () => { Sound.click(); dlg.showModal(); }; dlg.querySelector('.btn').onclick = () => dlg.close();
    $('#labels').onclick = e => { labelsOn = !labelsOn; cur.st.labelsOn = labelsOn; e.currentTarget.setAttribute('aria-pressed', String(labelsOn)); nudge(); }; $('#zin').onclick = () => { cur.st.zoom(.8); nudge(); }; $('#zout').onclick = () => { cur.st.zoom(1.25); nudge(); }; $('#home').onclick = () => { frameView(false); nudge(); };
    stage.addEventListener('keydown', e => { const g = cur.st.goal, k = { ArrowLeft: () => { g.theta -= .12; }, ArrowRight: () => { g.theta += .12; }, ArrowUp: () => { g.phi = Math.max(.5, g.phi - .08); }, ArrowDown: () => { g.phi = Math.min(1.5, g.phi + .08); } }[e.key]; if (k && e.target.tagName === 'CANVAS') { e.preventDefault(); k(); nudge(); } });
    try { L.renderer(); } catch (err) { const m = $('#msg'); m.hidden = false; m.textContent = 'This lab needs WebGL to draw in 3D. Turn on hardware acceleration in your browser settings, or open it in a recent version of Chrome, Edge, Firefox or Safari.'; return; }
    L.renderer().domElement.addEventListener('webglcontextrestored', nudge); document.addEventListener('visibilitychange', () => { if (!document.hidden) nudge(); });
    window.Lab.debug = { X, get cur() { return cur; }, nudge, busy: () => !!raf, frames: () => L.renderer().info.render.frame }; open(X[0]);
    new ResizeObserver(() => { frameView(true); nudge(); }).observe(stage); addEventListener('resize', fit);
  }
  window.Lab = { start };
})();
