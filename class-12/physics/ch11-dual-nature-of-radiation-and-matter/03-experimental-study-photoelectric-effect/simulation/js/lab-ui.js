(function () {
  var readout = document.querySelector('.card.readout');
  var stage = document.querySelector('.stage');

  function updateRange(input) {
    var min = Number(input.min) || 0;
    var max = Number(input.max) || 100;
    var value = Number(input.value);
    var percent = max === min ? 0 : ((value - min) / (max - min)) * 100;
    input.style.setProperty('--pct', percent + '%');
    var output = input.parentElement.querySelector('output');
    if (output) output.textContent = input.value + (input.dataset.unit || '');
  }

  document.querySelectorAll('input[type="range"]').forEach(updateRange);
  document.addEventListener('input', function (event) {
    if (event.target.matches('input[type="range"]')) updateRange(event.target);
  });

  if (stage) {
    stage.addEventListener('pointerdown', function () {
      stage.classList.add('used');
    });
  }

  if (!readout || readout.dataset.record === 'off') return;  // this lab records readings in its own investigation card

  var rows = Array.prototype.slice.call(readout.querySelectorAll('.row'));
  var history = [];
  var historyBox = document.createElement('div');
  historyBox.className = 'formula trial-history';
  historyBox.hidden = true;
  var historyStatus = document.createElement('p');
  historyStatus.className = 'sub history-status';
  historyStatus.setAttribute('aria-live', 'polite');

  function renderHistory() {
    historyBox.replaceChildren();
    if (!history.length) {
      historyBox.hidden = true;
      return;
    }
    historyBox.hidden = false;

    var table = document.createElement('table');
    var head = document.createElement('tr');
    var trialHeading = document.createElement('th');
    trialHeading.textContent = 'Trial';
    head.appendChild(trialHeading);

    rows.forEach(function (row) {
      var heading = document.createElement('th');
      heading.textContent = row.querySelector('span').textContent;
      head.appendChild(heading);
    });

    var thead = document.createElement('thead');
    thead.appendChild(head);
    table.appendChild(thead);

    var tbody = document.createElement('tbody');
    history.forEach(function (trial, index) {
      var tr = document.createElement('tr');
      var number = document.createElement('td');
      number.textContent = String(index + 1);
      tr.appendChild(number);

      trial.forEach(function (value) {
        var cell = document.createElement('td');
        cell.textContent = value;
        tr.appendChild(cell);
      });

      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    historyBox.appendChild(table);
  }

  var actions = document.createElement('div');
  actions.className = 'btns';

  var recordButton = document.createElement('button');
  recordButton.type = 'button';
  recordButton.className = 'primary';
  recordButton.textContent = 'Record reading';
  recordButton.addEventListener('click', function () {
    history.push(rows.map(function (row) {
      return row.querySelector('b').textContent;
    }));
    if (history.length > 5) history.shift();
    historyStatus.textContent = 'Saved trial ' + history.length + '.';
    renderHistory();
  });

  var clearButton = document.createElement('button');
  clearButton.type = 'button';
  clearButton.className = 'ghost';
  clearButton.textContent = 'Clear readings';
  clearButton.addEventListener('click', function () {
    history = [];
    historyStatus.textContent = 'Readings cleared.';
    renderHistory();
  });

  actions.appendChild(recordButton);
  actions.appendChild(clearButton);
  readout.appendChild(actions);
  readout.appendChild(historyStatus);
  readout.appendChild(historyBox);
})();

/* Full screen: the control card moves into a floating panel that can be hidden. Where the browser or portal refuses
   real full screen, the lab fills its own frame. A lab with two activities also gets Previous and Next. */
(function () {
  var stage = document.querySelector('.stage'), panel = document.querySelector('.panel'), card = panel && panel.querySelector('.card');
  if (!stage || !card) return;
  var full = document.createElement('button'), float = document.createElement('div');
  full.type = 'button'; full.id = 'full'; full.className = 'fbtn'; full.textContent = 'Full screen'; full.setAttribute('aria-pressed', 'false');
  float.className = 'float'; float.hidden = true;
  float.innerHTML = '<div class="fnav" role="group" aria-label="Experiments"><button class="fbtn prev" type="button">‹ Previous</button><button class="fbtn exp" type="button" aria-expanded="true">Hide controls</button><button class="fbtn next-exp" type="button">Next ›</button></div><div class="fdock"></div>';
  stage.appendChild(full); stage.appendChild(float);
  var dock = float.querySelector('.fdock'), exp = float.querySelector('.exp'), prev = float.querySelector('.prev'), next = float.querySelector('.next-exp');
  var views = Array.prototype.slice.call(card.querySelectorAll('[data-view]'));

  function at() { return views.findIndex(function (b) { return b.getAttribute('aria-pressed') === 'true'; }); }
  function room() { /* the picture takes the space the panel leaves free */
    var on = !float.hidden, split = on && innerHeight <= 520 && innerWidth > 640 && !dock.hidden;
    document.body.classList.toggle('split', split);
    stage.style.setProperty('--side', (split ? float.offsetWidth + 10 : 0) + 'px');
    stage.style.setProperty('--foot', (on && !split ? float.offsetHeight + 14 : 0) + 'px');
    prev.hidden = next.hidden = !views.length; prev.disabled = at() <= 0; next.disabled = at() >= views.length - 1;
  }
  function setFull(on) {
    if (on === !float.hidden) return;
    document.body.classList.toggle('full', on); float.hidden = !on;
    if (on) dock.appendChild(card); else panel.insertBefore(card, panel.firstChild);
    full.textContent = on ? 'Exit full screen' : 'Full screen'; full.setAttribute('aria-pressed', String(on)); room();
  }
  full.addEventListener('click', function () {
    var on = float.hidden; setFull(on);
    if (on && document.fullscreenEnabled) document.documentElement.requestFullscreen().catch(function () {});
    else if (!on && document.fullscreenElement) document.exitFullscreen();
  });
  exp.addEventListener('click', function () { dock.hidden = !dock.hidden; exp.textContent = dock.hidden ? 'Perform experiment' : 'Hide controls'; exp.setAttribute('aria-expanded', String(!dock.hidden)); room(); });
  prev.addEventListener('click', function () { views[at() - 1].click(); room(); });
  next.addEventListener('click', function () { views[at() + 1].click(); room(); });
  views.forEach(function (b) { b.addEventListener('click', function () { setTimeout(room); }); });
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) setFull(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !float.hidden) { if (document.fullscreenElement) document.exitFullscreen(); else setFull(false); } });
  new ResizeObserver(room).observe(float); addEventListener('resize', room);
})();
