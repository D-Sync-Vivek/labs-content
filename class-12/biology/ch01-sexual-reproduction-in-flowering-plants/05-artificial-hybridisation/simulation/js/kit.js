/*
 * kit.js — learning tools shared by the labs. No dependencies; works in 3D and 2D labs.
 *   LabKit.investigation(host, cfg)  "Predict → Try it → Record → Compare" card
 *   LabKit.fitStage(selector)        keeps the experiment and its buttons inside the first screen
 *
 * investigation cfg: { question, options:[[id,label]], answer, task, columns:[..], button,
 *   row():[..]|{error}, ready(rows):bool, missing(rows):text, conclude(rows):html, plot(canvas,rows), max }
 * Nothing is marked right or wrong until the student's own readings can settle the question.
 */
(function () {
  'use strict';
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function investigation(host, cfg) {
    var rows = [], choice = null, message = '', last = '';
    host.classList.add('kit-inv');
    host.appendChild(el('h2', '', cfg.title || 'Your investigation'));
    var list = el('ol', 'kit-steps'), li = ['Predict', 'Try it', 'Record', 'Compare'].map(function (name) {
      var item = el('li', '', '<h3>' + name + '</h3>'), body = el('div', 'kit-body'); item.appendChild(body); list.appendChild(item); return { item: item, body: body };
    });
    host.appendChild(list);
    li[0].body.appendChild(el('p', '', cfg.question));
    var opts = el('div', 'kit-opts'); opts.setAttribute('role', 'group'); opts.setAttribute('aria-label', 'Your prediction');
    cfg.options.forEach(function (o) {
      var b = el('button', 'btn', o[1]); b.type = 'button'; b.dataset.id = o[0]; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { choice = o[0]; update(); }); opts.appendChild(b);
    });
    li[0].body.appendChild(opts);
    li[1].body.appendChild(el('p', '', cfg.task));
    var bar = el('div', 'kit-bar'), rec = el('button', 'btn primary', cfg.button || 'Record reading'), clr = el('button', 'btn', 'Clear');
    rec.type = clr.type = 'button'; bar.appendChild(rec); bar.appendChild(clr); li[2].body.appendChild(bar);
    var note = el('p', 'kit-note'); note.setAttribute('aria-live', 'polite'); li[2].body.appendChild(note);
    var wrap = el('div', 'kit-table'); wrap.tabIndex = 0; wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', 'Recorded readings'); li[2].body.appendChild(wrap);
    var canvas = null;
    if (cfg.plot) { canvas = el('canvas', 'kit-plot'); canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', cfg.plotLabel || 'Graph of recorded readings'); li[2].body.appendChild(canvas); }
    var result = el('div', 'kit-result'); result.setAttribute('aria-live', 'polite'); li[3].body.appendChild(result);
    rec.addEventListener('click', function () {
      var r = cfg.row();
      if (r && r.error) message = r.error;
      else { rows.push(r); if (rows.length > (cfg.max || 8)) rows.shift(); message = 'Reading ' + rows.length + ' recorded.'; }
      update();
    });
    clr.addEventListener('click', function () { rows = []; message = 'Readings cleared.'; update(); });
    function update() {
      var ready = cfg.ready(rows);
      [].forEach.call(opts.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.id === choice)); b.disabled = ready && choice !== null; });
      li[0].item.classList.toggle('done', choice !== null); li[1].item.classList.toggle('done', rows.length > 0);
      li[2].item.classList.toggle('done', ready); li[3].item.classList.toggle('done', ready && choice !== null);
      clr.hidden = !rows.length; note.textContent = message;
      var html = rows.length ? '<table><thead><tr>' + cfg.columns.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (r) { return '<tr>' + r.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' : '';
      if (html !== last) { last = html; wrap.innerHTML = html; }
      wrap.hidden = !rows.length;
      if (canvas) { canvas.hidden = !rows.length; if (rows.length) cfg.plot(canvas, rows); }
      var text = !ready ? '<p>' + cfg.missing(rows) + '</p>'
        : (choice === null ? '<p>You have enough evidence. Choose your prediction in step 1 to compare.</p>'
          : '<p class="' + (choice === cfg.answer ? 'match' : 'differ') + '">' + (choice === cfg.answer ? 'Your readings support your prediction.' : 'Your readings do not match your prediction.') + '</p><p>' + cfg.conclude(rows) + '</p>');
      if (result._t !== text) { result._t = text; result.innerHTML = text; }
    }
    if (canvas && window.ResizeObserver) new ResizeObserver(function () { if (rows.length) cfg.plot(canvas, rows); }).observe(host);
    update();
    return { update: update, rows: function () { return rows; }, clear: function () { rows = []; message = ''; update(); } };
  }
  function fitStage(selector) {
    function fit() {
      var s = [].filter.call(document.querySelectorAll(selector), function (e) { return e.offsetParent; })[0]; if (!s) return;
      document.documentElement.style.setProperty('--kit-top', Math.round(s.parentNode.getBoundingClientRect().top + window.scrollY) + 'px');
    }
    fit(); window.addEventListener('resize', fit); window.addEventListener('load', fit); return fit;
  }
  window.LabKit = { investigation: investigation, fitStage: fitStage };
})();
