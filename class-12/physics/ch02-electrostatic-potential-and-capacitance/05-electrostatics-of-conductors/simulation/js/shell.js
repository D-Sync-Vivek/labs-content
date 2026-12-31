/*
 * shell.js — page controller for the one-screen 3D labs: tabs, stage, actions, readings, "Why?", data and quests.
 * An experiment is a plain object:
 *   { id, tab, aim, view, fresh(), keep(s), build() -> { group, pose(s, t) -> labels }, controls, actions,
 *     step(s, dt) -> still moving?, caption(s) -> [text, 'good' | 'bad' | ''], cards(s), why(s), data(s) -> html,
 *     quests: [{ title, text, done(s) }] }
 * The picture is redrawn only when something changes or moves.
 */
(function () {
  'use strict';
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }, $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
  const set = (node, html) => { if (node._h !== html) { node._h = html; node.innerHTML = html; } };
  function start(defs) {
    const canvas = $('#gl'), host = $('.stage'); let G = null; try { G = window.Stage3D.Stage(canvas, host); } catch (e) { host.appendChild(el('div', 'nogl', 'This device cannot show 3D pictures. The buttons and readings still work.')); }
    const X = defs.map(d => ({ d, s: d.fresh(), got: new Set() })); let cur = null, raf = 0, last = 0, clock = 0, toastT = 0;
    X.forEach((x, i) => { const b = el('button', 'btn', (i + 1) + ' · ' + x.d.tab); b.type = 'button'; b.setAttribute('role', 'tab'); b.onclick = () => { Sound.click(); open(x); }; $('.tabs').appendChild(b); x.btn = b; });
    function draw() { if (!G) return; if (!cur.scene) cur.scene = cur.d.build(); if (cur.shown !== true) { X.forEach(x => { x.shown = x === cur; }); G.show(cur.scene.group, cur.d.view); G.size(); } G.labels(cur.scene.pose(cur.s, clock)); G.draw(); }
    function panel() {
      const { d, s } = cur, [txt, mood] = d.caption(s), cap = $('#caption'); set(cap, txt); cap.className = 'caption ' + (mood || '');
      const c = d.cards(s); [...$('.cards').children].forEach((n, i) => set(n, '<h3>' + c[i][0] + '</h3><b>' + c[i][1] + '</b><span>' + c[i][2] + '</span>')); const w = d.why(s); set($('#why'), '<h2>' + w.title + '</h2><div class="eq">' + w.eq + '</div><p>' + w.text + '</p>'); set($('#data'), d.data(s));
      cur.acts.forEach(({ a, b }) => { b.disabled = !!(a.off && a.off(s)); const l = typeof a.label === 'function' ? a.label(s) : a.label; if (b.textContent !== l) b.textContent = l; if (a.on) b.setAttribute('aria-pressed', String(!!a.on(s))); }); cur.ctl.forEach(f => f());
      let won = ''; d.quests.forEach((q, i) => { if (!cur.got.has(i) && q.done(s)) { cur.got.add(i); won = q.title; } }); set($('#quests ul'), d.quests.map((q, i) => '<li class="' + (cur.got.has(i) ? 'done' : '') + '"><b>' + q.title + '</b>' + q.text + '</li>').join('')); $$('.count').forEach(n => set(n, cur.got.size + '/' + d.quests.length));
      if (won) { Sound.done(); const t = $('#toast'); t.textContent = 'Quest done: ' + won; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
    }
    function loop(now) { raf = 0; const dt = Math.max(0, Math.min(.05, (now - last) / 1000 || 0)) /* a frame can be stamped earlier than the click that asked for it */; last = now; clock += dt; const moving = cur.d.step(cur.s, dt); panel(); draw(); if (moving) wake(); }
    function wake() { if (!raf && !document.hidden) raf = requestAnimationFrame(loop); }
    function nudge() { if (!raf) last = performance.now(); wake(); }
    function reset() { cur.s = Object.assign(cur.d.fresh(), cur.d.keep ? cur.d.keep(cur.s) : {}); nudge(); }
    function open(x) {
      cur = x; X.forEach(o => o.btn.setAttribute('aria-selected', String(o === x))); const bar = $('.actions'); bar.innerHTML = ''; bar.classList.toggle('four', x.d.actions.length === 3);
      const press = a => { if (a.off && a.off(cur.s)) return; Sound[a.sound || 'click'](); a.run(cur.s); nudge(); }; x.acts = x.d.actions.map(a => { const b = el('button', 'btn ' + (a.kind || '')); b.type = 'button'; b.dataset.act = a.id; b.onclick = () => press(a); bar.appendChild(b); return { a, b }; }); const r = el('button', 'btn', 'Start again'); r.type = 'button'; r.dataset.act = 'reset'; r.onclick = () => { Sound.click(); reset(); }; bar.appendChild(r);
      const box = $('#controls'); box.innerHTML = ''; x.ctl = x.d.controls.map(k => {
        const w = el('div', 'ctl'), id = 'c-' + k.id; box.appendChild(w);
        if (k.type === 'pick') { w.classList.add('pick'); w.appendChild(el('div', 'lab', '<span>' + k.label + '</span>')); const row = el('div', 'picks'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', k.label); w.appendChild(row); const bs = k.options.map(([v, t]) => { const b = el('button', 'btn', t); b.type = 'button'; b.dataset.pick = v; b.onclick = () => { Sound.click(); x.s[k.id] = v; if (k.change) k.change(x.s); nudge(); }; row.appendChild(b); return [v, b]; }); return () => bs.forEach(([v, b]) => b.setAttribute('aria-pressed', String(x.s[k.id] === v))); }
        w.innerHTML = '<label class="lab" for="' + id + '"><span>' + k.label + '</span><output></output></label><input type="range" id="' + id + '" min="' + k.min + '" max="' + k.max + '" step="' + k.step + '">'; const inp = w.querySelector('input'), out = w.querySelector('output'); inp.oninput = () => { x.s[k.id] = +inp.value; if (k.change) k.change(x.s); nudge(); }; return () => { if (+inp.value !== x.s[k.id]) inp.value = x.s[k.id]; const t = k.fmt(x.s[k.id], x.s); if (out.textContent !== t) out.textContent = t; };
      });
      $('#aim').textContent = x.d.aim; go.forEach(f => f()); room(); canvas.setAttribute('aria-label', x.d.aim + ' Drag or use the arrow keys to turn the picture.'); panel(); nudge();
    }
    $$('.dock button').forEach(b => b.onclick = () => { Sound.click(); document.body.dataset.dock = b.dataset.dock; dock(); }); function dock() { $$('.dock button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dock === document.body.dataset.dock))); }
    if (G) {
      const o = G.orb, lim = (v, a, b) => Math.max(a, Math.min(b, v)), turn = (dx, dy) => { o.yaw = lim(o.yaw - dx, -1.2, 1.2); o.pitch = lim(o.pitch + dy, .02, 1.1); moved(); }, zoom = f => { o.zoom = lim(o.zoom * f, .7, 2.4); moved(); }, moved = () => { $('.tools').classList.add('moved'); nudge(); }; let p = null, span = 0; const pts = new Map();
      canvas.onpointerdown = e => { pts.set(e.pointerId, [e.clientX, e.clientY]); span = 0; p = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); }; canvas.onpointermove = e => { if (!p) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size > 1) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (span) zoom(d / span); span = d; p = [e.clientX, e.clientY]; return; } turn((e.clientX - p[0]) * .006, (e.clientY - p[1]) * .005); p = [e.clientX, e.clientY]; }; canvas.onpointerup = canvas.onpointercancel = e => { pts.delete(e.pointerId); span = 0; p = pts.size ? [...pts.values()][0].slice() : null; };
      canvas.onkeydown = e => { const k = { ArrowLeft: [.1, 0], ArrowRight: [-.1, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key]; if (k) { e.preventDefault(); turn(...k); } else if (e.key === '+' || e.key === '=') zoom(1.15); else if (e.key === '-') zoom(1 / 1.15); };
      $('#zin').onclick = () => zoom(1.2); $('#zout').onclick = () => zoom(1 / 1.2); $('#zreset').onclick = () => { G.home(); $('.tools').classList.remove('moved'); nudge(); }; new ResizeObserver(() => { G.size(); draw(); }).observe(host); canvas.addEventListener('webglcontextrestored', nudge);
    }
    /* full screen: the same action buttons and settings move into a floating panel. Where the browser or portal refuses real full screen, the lab fills its own frame */
    const fb = $('#full'), eb = $('#exp'), fdock = $('#fdock'), isFull = () => document.body.classList.contains('full');
    function room() { if (!G) return; const on = isFull(), low = innerHeight <= 520; const side = on && low && innerWidth > 640 && !fdock.hidden; document.body.classList.toggle('split', side); G.side = side ? $('#float').offsetWidth + 8 : 0; G.foot = on && !side ? $('#float').offsetHeight + 14 : 0; G.head = on && (innerWidth <= 640 || low) ? 82 : 0; } /* space the picture must leave free */
    function setFull(on) { if (on === isFull()) return; document.body.classList.toggle('full', on); $('#float').hidden = !on; const acts = $('.actions'), ctl = $('#controls'); if (on) fdock.append(acts, ctl); else $('#do').append(ctl, acts); fb.textContent = on ? 'Exit full screen' : 'Full screen'; fb.setAttribute('aria-pressed', String(on)); room(); if (G) G.size(); nudge(); }
    fb.onclick = () => { Sound.click(); const on = !isFull(); setFull(on); if (on && document.fullscreenEnabled) document.documentElement.requestFullscreen().catch(() => { }); else if (!on && document.fullscreenElement) document.exitFullscreen(); };
    eb.onclick = () => { Sound.click(); fdock.hidden = !fdock.hidden; eb.textContent = fdock.hidden ? 'Perform experiment' : 'Hide controls'; eb.setAttribute('aria-expanded', String(!fdock.hidden)); room(); nudge(); };
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) setFull(false); }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && isFull()) document.fullscreenElement ? document.exitFullscreen() : setFull(false); }); addEventListener('resize', () => { room(); nudge(); });
    /* full screen hides the experiment tabs, so Previous and Next stand beside the panel button */
    const go = [['#prev', -1, 'Previous'], ['#next', 1, 'Next']].map(([q, k, word]) => { const b = $(q), to = () => X[X.indexOf(cur) + k]; b.onclick = () => { Sound.click(); open(to()); }; return () => { const x = to(); b.disabled = !x; b.innerHTML = (k < 0 ? '‹ ' : '') + word + '<span>' + (x ? ': ' + x.d.tab : '') + '</span>' + (k > 0 ? ' ›' : ''); b.setAttribute('aria-label', x ? word + ' experiment: ' + x.d.tab : 'No ' + word.toLowerCase() + ' experiment'); }; });
    const snd = $('#sound'); snd.onclick = () => { Sound.on = !Sound.on; snd.textContent = Sound.on ? 'Sound on' : 'Sound off'; snd.setAttribute('aria-pressed', String(Sound.on)); Sound.click(); }; const dlg = $('dialog'); $('#manual').onclick = () => { Sound.click(); dlg.showModal(); }; dlg.querySelector('.btn').onclick = () => dlg.close();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) nudge(); }); window.Lab.debug = { get cur() { return cur; }, busy: () => !!raf }; dock(); open(X[0]);
  }
  window.Lab = { start };
})();
