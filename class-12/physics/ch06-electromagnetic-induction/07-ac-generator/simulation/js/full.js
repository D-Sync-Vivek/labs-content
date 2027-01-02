/* full.js: full screen for labs of the studio kit (engine.js and app.js stay unchanged). Load it after app.js.
   The picture fills the page; the control card (and the readings, where there is room) floats over it in a panel that can be hidden.
   Previous and Next move between the experiments. Where the browser or portal refuses real full screen, the lab fills its own frame. */
(function () {
  const A = LAB.app, E = LAB.engine, $ = q => document.querySelector(q), stage = $('#stage'), tools = $('.view-tools'), cap = $('.caption'), tabs = $('#tabs'); if (!E.camera) return;
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.view-tools #home,.view-tools #full{min-width:0;padding:0 10px;font-size:12px}.visual .note{max-width:calc(100% - 312px)}
.float{position:fixed;z-index:30;left:0;right:0;bottom:8px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0 10px;pointer-events:none}.float>*{pointer-events:auto}.float[hidden],.fdock[hidden]{display:none}
.fnav{display:flex;justify-content:center;gap:8px;max-width:100%}.fnav .btn{box-shadow:0 4px 14px #0006}.fnav .btn:disabled{opacity:.6;cursor:default}.fnav .exp{background:var(--navy);border-color:#ffffff70;color:#fff}
.fdock{width:100%;max-width:1180px;max-height:52vh;overflow:auto;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:0 18px;padding:9px 13px;border:1px solid var(--line);border-radius:13px;background:#fffffff5;box-shadow:0 6px 24px #0006}
.full{overflow:hidden;background:#061a33}.full .hero,.full .tabs,.full .info,.full .note{display:none!important}.full main{padding:0;max-width:none}.full .visual{position:fixed;inset:0 var(--side,0px) 0 0;z-index:20;width:auto!important;height:auto;min-height:0;border:0;border-radius:0;box-shadow:none}
.full .view-tools{top:10px;bottom:auto}.full .visual .caption{max-width:calc(100% - 330px)}
.fdock .card{border:0;box-shadow:none;background:none;padding:0;border-radius:0;width:auto;height:auto;overflow:visible}.fdock h2{display:none}.fdock .ctl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px 16px;align-items:end}.fdock .ctl .action{grid-column:1/-1;margin:0;display:flex;gap:6px}.fdock .ctl .action .btn{flex:1 1 auto}.fdock .ctl .control{margin:0}.fdock .control-head{font-size:13px}.fdock .seg{margin-top:2px;gap:5px}.fdock .seg .btn{padding:5px 4px;font-size:13px}.fdock input[type=range]{height:26px;display:block}
.fdock .live{display:block}.fdock .live .equation{padding:7px}.fdock .live .verdict-text{height:auto;min-height:2.8em;margin:5px 0!important;font-size:13px;line-height:1.4}.fdock .live .readings{margin:8px 0 0;gap:6px}.fdock .reading{padding:5px 9px}.fdock .live .pips{margin:0 0 6px}
@media(max-width:1000px){.fdock{grid-template-columns:minmax(0,1fr)}.fdock .live{display:none}}
/* phones: smaller buttons that still take a finger (the invisible ::before keeps the touch area 44 px high) */
@media(max-width:640px),(max-height:520px){
.visual .view-tools button,.fnav .btn,.fdock .btn{position:relative;min-height:38px;height:38px;font-size:12.5px;padding:3px 9px}.visual .view-tools button{min-width:38px}.view-tools button::before,.fnav .btn::before,.fdock .btn::before{content:"";position:absolute;inset:-3px 0}.view-tools{gap:5px}
.fnav{gap:6px}.fnav span{display:none}.fdock{padding:8px 10px}.fdock .ctl{gap:5px 12px}.fdock .control.wide2{grid-column:1/-1}.fdock .seg{flex-wrap:nowrap}.fdock .seg .btn{padding:3px 2px;min-width:0}.fdock .control-head{font-size:12px;line-height:1.25}
.full .view-tools{top:6px;left:6px;right:6px}.full .view-tools #full{margin-left:auto}.full .visual .caption{top:50px;left:6px;right:auto;max-width:calc(100% - 12px)}
}
/* phone held sideways: the panel stands beside the picture */
@media(max-height:520px) and (min-width:641px){.split .float{left:auto;right:6px;top:6px;bottom:6px;width:49%;padding:0}.split .fdock{max-height:none;flex:0 1 auto}}
` }));
  const el = (t, c, h) => Object.assign(document.createElement(t), { className: c || '', innerHTML: h || '' }), full = el('button', '', 'Full screen'), float = el('div', 'float', '<div class="fnav" role="group" aria-label="Experiments"><button class="btn prev" type="button"></button><button class="btn exp" type="button" aria-expanded="true">Hide controls</button><button class="btn next" type="button"></button></div><div class="fdock"></div>');
  full.type = 'button'; full.id = 'full'; full.setAttribute('aria-pressed', 'false'); tools.append(full); float.hidden = true; document.body.append(float); const dock = float.querySelector('.fdock'), exp = float.querySelector('.exp'); let on = false, side = 0, foot = 0, own = null;
  const page = () => $('main > .lab:not([hidden])'), low = () => innerHeight <= 520, phone = () => innerWidth <= 640 || low();
  /* The camera keeps the apparatus inside the part of the picture that the panel leaves free */
  const cam = E.camera, shift = cam.setViewOffset.bind(cam); cam.setViewOffset = (W, H, x, y, w, h) => shift(W, H, x, on ? (foot - head()) / 2 : y, w, h);
  const head = () => phone() ? 84 : 56;
  function fit(sim) { if (!sim) return; if (own && own.sim !== sim) { own.sim.cam = own.cam; own = null; } if (!on) { if (own) { sim.cam = own.cam; own = null; } return; } if (!own) own = { sim, cam: sim.cam }; const H = stage.clientHeight || innerHeight, free = Math.max(.3, (H - head() - foot) / Math.max(1, H - 90)); sim.cam = Object.assign({}, own.cam, { h: own.cam.h / free }); }
  function room() {
    const split = on && low() && innerWidth > 640 && !dock.hidden; document.body.classList.toggle('split', split); side = split ? float.offsetWidth + 10 : 0; foot = on && !split ? float.offsetHeight + 12 : 0; stage.style.setProperty('--side', side + 'px');
    /* labels keep clear of the top bar and the panel */
    E.obs = on ? [{ get offsetLeft() { return 0; }, get offsetWidth() { return stage.clientWidth; }, get offsetTop() { return 0; }, get offsetHeight() { return Math.max(tools.offsetTop + tools.offsetHeight, cap.offsetTop + cap.offsetHeight); } }, { get offsetLeft() { return split ? 0 : 0; }, get offsetWidth() { return split ? 0 : stage.clientWidth; }, get offsetTop() { return innerHeight - foot; }, get offsetHeight() { return foot; } }] : null;
    fit(A.sim); E.resize(); E.home(true); E.dirty = true; E.render();
  }
  const back = () => { const s = page(), c = dock.querySelector('.ctl'), l = dock.querySelector('.live'); if (c) s.querySelector('.panel').prepend(c); if (l) s.querySelector('.left').append(l); };
  const pick = () => { const s = page(), n = A.i, T = LAB.tabs; dock.append(s.querySelector('.ctl'), s.querySelector('.live')); dock.querySelectorAll('.control').forEach(c => c.classList.toggle('wide2', c.querySelectorAll('.seg .btn').length > 2)); [['.prev', -1, 'Previous'], ['.next', 1, 'Next']].forEach(([q, k, w]) => { const b = float.querySelector(q), t = T[n + k]; b.disabled = !t; b.innerHTML = (k < 0 ? '‹ ' : '') + w + '<span>' + (t ? ': ' + t.nav : '') + '</span>' + (k > 0 ? ' ›' : ''); b.setAttribute('aria-label', t ? w + ' experiment: ' + t.nav : 'No ' + w.toLowerCase() + ' experiment'); b.onclick = () => A.select(n + k); }); };
  const select = A.select; A.select = i => { if (i === A.i) return; if (on) back(); fit(null); select(i); if (on) { pick(); room(); } };
  function set(v) { if (v === on) return; on = v; document.body.classList.toggle('full', on); float.hidden = !on; if (on) pick(); else back(); full.textContent = on ? 'Exit full screen' : 'Full screen'; full.setAttribute('aria-pressed', String(on)); room(); }
  full.onclick = () => { const v = !on; set(v); if (v && document.fullscreenEnabled) document.documentElement.requestFullscreen().catch(() => { }); else if (!v && document.fullscreenElement) document.exitFullscreen(); };
  exp.onclick = () => { dock.hidden = !dock.hidden; exp.textContent = dock.hidden ? 'Perform experiment' : 'Hide controls'; exp.setAttribute('aria-expanded', String(!dock.hidden)); room(); };
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) set(false); }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && on) document.fullscreenElement ? document.exitFullscreen() : set(false); });
  addEventListener('resize', () => { if (on) room(); }); let last = 0; new ResizeObserver(() => { if (on && Math.abs(float.offsetHeight - last) > 2) { last = float.offsetHeight; room(); } }).observe(float);
})();
