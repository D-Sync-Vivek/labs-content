/* Class 7 physics: connect standard symbols to the components in a circuit. */
(function () {
  'use strict';

  var sourceGroup, sourceCells = [], switchGroup, switchPivot, lampGroup, lampGlass, lampLight, wireGroup, currentDots = [], currentPath;
  var SYMBOLS = {
    wire: ['Connecting wire', 'A straight line represents a wire joining components in a circuit diagram.'],
    source: ['Electric cell / battery', 'A long and a short parallel line represent one cell. Repeated pairs represent a battery made from cells.'],
    lamp: ['Electric lamp', 'A circle with a cross inside represents a lamp in a circuit diagram.'],
    switch: ['Open / closed switch', 'A gap with a movable lever represents an open switch; a connected lever represents a closed switch.']
  };

  function calc(v) {
    var voltage = v.source === 'battery' ? 3 : 1.5;
    var closed = v.switchState === 'closed';
    return {
      voltage: voltage,
      current: closed ? voltage / 10 : 0,
      closed: closed,
      lamp: closed ? 'Glowing' : 'Off',
      symbol: SYMBOLS[v.focus][0]
    };
  }

  function tube(T, points, material, radius) {
    var curve = new T.CatmullRomCurve3(points.map(function (p) {
      return new T.Vector3(p[0], p[1], p[2] || 0);
    }));
    return new T.Mesh(new T.TubeGeometry(curve, 24, radius || 0.024, 7, false), material);
  }

  function diagramMarkup(source, switchState, focus) {
    var highlight = function (part) { return focus === part ? ' active' : ''; };
    var plates = source === 'cell'
      ? '<path d="M285 218 V272 M320 230 V260"/><text x="285" y="205">+</text><text x="320" y="205">−</text>'
      : '<path d="M265 218 V272 M285 230 V260 M325 218 V272 M345 230 V260"/><text x="265" y="205">+</text><text x="345" y="205">−</text>';
    var sourceWire = source === 'cell'
      ? '<path d="M70 245 H275 M330 245 H570"/>'
      : '<path d="M70 245 H255 M355 245 H570"/>';
    var lever = switchState === 'closed' ? 'M250 55 H290' : 'M250 55 L283 28';
    return '<svg class="schematic-svg" viewBox="0 0 640 300" role="img" aria-label="Circuit diagram showing a ' +
      (source === 'cell' ? 'cell' : 'battery') + ', a ' + switchState + ' switch and a lamp">' +
      '<g class="diagram-wire' + highlight('wire') + '"><path d="M70 55 H240 M300 55 H570 M70 55 V245 M570 55 V108 M570 192 V245"/>' + sourceWire + '</g>' +
      '<g class="diagram-switch' + highlight('switch') + '"><path d="M240 55 H250 M290 55 H300 ' + lever + '"/><circle cx="250" cy="55" r="5"/><circle cx="290" cy="55" r="5"/></g>' +
      '<g class="diagram-source' + highlight('source') + '">' + plates + '</g>' +
      '<g class="diagram-lamp' + highlight('lamp') + '"><circle cx="570" cy="150" r="42"/><path d="M545 125 L595 175 M595 125 L545 175"/></g>' +
      '<text x="300" y="290">' + (source === 'cell' ? 'CELL' : 'BATTERY') + '</text><text x="270" y="25">SWITCH</text><text x="570" y="215">LAMP</text></svg>';
  }

  var K = LabKit({
    eyebrow: 'Class 7 · Physics · Electricity',
    title: 'Circuit diagrams and symbols',
    intro: 'Circuit diagrams use standard symbols instead of pictures of real components. Explore the symbols for a connecting wire, an electric cell or battery, a lamp and a switch. Change the source and switch, then match the diagram to the 3D circuit.',
    tab2: 'Read and record a diagram',
    ctlTitle: 'Choose circuit parts',
    controls: [
      { id: 'source', label: 'Power source', options: [['cell', 'One electric cell'], ['battery', 'Battery (two cells)']], value: 'cell' },
      { id: 'switchState', label: 'Switch symbol', options: [['closed', 'Closed switch'], ['open', 'Open switch']], value: 'closed' },
      { id: 'focus', label: 'Highlight a symbol', options: [['wire', 'Connecting wire'], ['source', 'Cell / battery'], ['lamp', 'Lamp'], ['switch', 'Switch']], value: 'source' }
    ],
    calc: calc,
    readings: [
      ['Selected standard symbol', function (v, c) { return c.symbol; }],
      ['Source voltage', function (v, c) { return c.voltage.toFixed(1) + ' V'; }],
      ['Current in circuit', function (v, c) { return Math.round(c.current * 1000) + ' mA'; }],
      ['Lamp state', function (v, c) { return c.lamp; }]
    ],
    state: function (v, c) {
      return c.closed ? 'The switch closes the loop, so current can flow and the lamp glows.' : 'The open switch leaves a gap. The circuit is incomplete, so no current flows and the lamp is off.';
    },
    equation: function (v, c) {
      return c.closed ? 'Closed path → current flows → lamp on' : 'Open switch → broken path → no current';
    },
    insight: function (v) {
      return '<strong>' + SYMBOLS[v.focus][0] + ':</strong> ' + SYMBOLS[v.focus][1];
    },
    presets: {
      cell: ['Cell and closed switch', { source: 'cell', switchState: 'closed', focus: 'source' }],
      battery: ['Battery and closed switch', { source: 'battery', switchState: 'closed', focus: 'source' }],
      open: ['Open switch', { source: 'cell', switchState: 'open', focus: 'switch' }]
    },
    task: 'Record a cell circuit, then a two-cell battery circuit. Finally open the switch and compare the current and lamp state.',
    columns: [
      ['Source', function (v) { return v.source === 'cell' ? 'Cell' : 'Battery'; }],
      ['Switch', function (v) { return v.switchState; }],
      ['Highlighted symbol', function (v, c) { return c.symbol; }],
      ['Voltage', function (v, c) { return c.voltage.toFixed(1) + ' V'; }],
      ['Current', function (v, c) { return Math.round(c.current * 1000) + ' mA'; }],
      ['Lamp', function (v, c) { return c.lamp; }]
    ],
    chart: ['Recorded circuit completion', function (v, c) { return c.closed ? 100 : 0; }, 100],
    prompt: 'Which mark is the cell symbol? How can you tell a battery from one cell in a diagram? What does the switch symbol look like when the circuit is open?',
    aria: 'Three-dimensional circuit with standard symbol diagram',
    hint: 'Tap a label to learn more. Drag to rotate the circuit.',
    scene: function (T, root, K) {
      var M = K.M;
      var base = new T.Mesh(new T.CylinderGeometry(1.55, 1.55, 0.05, 48), M(0x2b4a6f));
      base.position.y = -1.02;
      root.add(base);

      sourceGroup = new T.Group();
      sourceGroup.position.set(-0.65, -0.52, 0);
      root.add(sourceGroup);
      for (var i = 0; i < 2; i++) {
        var cell = new T.Group();
        var body = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.38, 22), M(0xd7dce3, { metalness: 0.55, roughness: 0.32 }));
        body.rotation.z = -Math.PI / 2;
        cell.add(body);
        var negative = new T.Mesh(new T.CylinderGeometry(0.065, 0.065, 0.035, 16), M(0x536273, { metalness: 0.7 }));
        negative.rotation.z = -Math.PI / 2;
        negative.position.x = -0.2;
        cell.add(negative);
        var positive = new T.Mesh(new T.CylinderGeometry(0.048, 0.048, 0.06, 16), M(0xd34b3f, { metalness: 0.4 }));
        positive.rotation.z = -Math.PI / 2;
        positive.position.x = 0.2;
        cell.add(positive);
        cell.position.x = (i - 0.5) * 0.48;
        sourceGroup.add(cell);
        sourceCells.push(cell);
      }

      var red = M(0xc8473a, { metalness: 0.25, roughness: 0.45 });
      var dark = M(0x303d50, { metalness: 0.25, roughness: 0.45 });
      wireGroup = new T.Group();
      root.add(wireGroup);
      wireGroup.add(tube(T, [[-0.42, -0.52], [-0.2, -0.52], [-0.2, 0.58], [-0.1, 0.58]], red));
      wireGroup.add(tube(T, [[0.1, 0.58], [0.72, 0.58], [0.95, 0.12]], red));
      wireGroup.add(tube(T, [[1.12, 0.12], [1.32, -0.52], [-0.88, -0.52]], dark));

      switchGroup = new T.Group();
      switchGroup.position.set(0, 0.58, 0.08);
      root.add(switchGroup);
      var switchBoard = new T.Mesh(new T.BoxGeometry(0.42, 0.07, 0.14), M(0x26374d));
      switchGroup.add(switchBoard);
      switchPivot = new T.Group();
      switchPivot.position.set(-0.1, 0, 0.08);
      switchGroup.add(switchPivot);
      var lever = new T.Mesh(new T.BoxGeometry(0.2, 0.022, 0.025), M(0xd9e1eb, { metalness: 0.65 }));
      lever.position.x = 0.1;
      switchPivot.add(lever);

      lampGroup = new T.Group();
      lampGroup.position.set(0.95, 0.12, 0);
      root.add(lampGroup);
      var socket = new T.Mesh(new T.CylinderGeometry(0.1, 0.12, 0.14, 20), M(0x9ca9b9, { metalness: 0.65 }));
      socket.position.y = -0.17;
      lampGroup.add(socket);
      lampGlass = new T.Mesh(new T.SphereGeometry(0.18, 22, 16), M(0xffedb5, { transparent: true, opacity: 0.7, emissive: 0xffb52e }));
      lampGlass.position.y = 0.04;
      lampGroup.add(lampGlass);
      var filament = new T.Mesh(new T.TorusGeometry(0.055, 0.01, 8, 20), M(0xfff0a0, { emissive: 0xffa51e }));
      filament.position.set(0, 0.04, 0.16);
      lampGroup.add(filament);
      lampLight = new T.PointLight(0xffc857, 0, 2);
      lampLight.position.set(0, 0.04, 0.1);
      lampGroup.add(lampLight);

      for (var d = 0; d < 7; d++) {
        var dot = new T.Mesh(new T.SphereGeometry(0.022, 10, 8), M(0xffd15c, { emissive: 0x5b3300 }));
        root.add(dot);
        currentDots.push(dot);
      }
      currentPath = new T.CatmullRomCurve3([
        new T.Vector3(-0.42, -0.52, 0.1), new T.Vector3(-0.2, -0.52, 0.1),
        new T.Vector3(-0.2, 0.58, 0.1), new T.Vector3(0, 0.58, 0.1),
        new T.Vector3(0.72, 0.58, 0.1), new T.Vector3(0.95, 0.12, 0.1),
        new T.Vector3(1.32, -0.52, 0.1), new T.Vector3(-0.88, -0.52, 0.1)
      ], true);
    },
    frame: function (t, v, c, K) {
      var useBattery = v.source === 'battery';
      sourceCells.forEach(function (cell, i) {
        cell.visible = useBattery || i === 1;
        cell.position.x = useBattery ? (i - 0.5) * 0.48 : 0;
      });
      switchPivot.rotation.z = v.switchState === 'closed' ? 0 : 0.85;
      var glow = c.closed ? 1 : 0;
      lampGlass.material.emissiveIntensity = glow ? 1.2 : 0;
      lampGlass.material.opacity = glow ? 0.9 : 0.45;
      lampLight.intensity = glow * 2;
      currentDots.forEach(function (dot, i) {
        dot.visible = c.closed;
        if (dot.visible) dot.position.copy(currentPath.getPointAt((t * 0.16 + i / currentDots.length) % 1));
      });
      var selected = SYMBOLS[v.focus][0];
      return {
        title: selected + ' · ' + (c.closed ? 'closed circuit' : 'open circuit'),
        size: 2.8,
        labels: [
          { text: v.source === 'cell' ? 'Cell symbol' : 'Battery symbol', obj: sourceGroup, side: 'L', info: SYMBOLS.source[1] },
          { text: 'Switch: ' + v.switchState, obj: switchGroup, side: 'L', info: SYMBOLS.switch[1] },
          { text: 'Lamp: ' + c.lamp.toLowerCase(), obj: lampGroup, side: 'R', info: SYMBOLS.lamp[1] },
          { text: 'Connecting wire', obj: wireGroup, side: 'R', info: SYMBOLS.wire[1] }
        ]
      };
    }
  });

  function updateDiagrams() {
    ['', 'i'].forEach(function (prefix, index) {
      var source = document.getElementById(prefix + 'source').value;
      var state = document.getElementById(prefix + 'switchState').value;
      var focus = document.getElementById(prefix + 'focus').value;
      var host = document.getElementById(index ? 'diagram-investigate' : 'diagram-explore');
      host.innerHTML = diagramMarkup(source, state, focus);
      host.nextElementSibling.textContent = SYMBOLS[focus][0] + ': ' + SYMBOLS[focus][1];
    });
  }

  ['', 'i'].forEach(function (prefix) {
    ['source', 'switchState', 'focus'].forEach(function (id) {
      var control = document.getElementById(prefix + id);
      control.addEventListener('change', updateDiagrams);
      control.addEventListener('input', updateDiagrams);
    });
  });
  document.getElementById('preset').addEventListener('change', updateDiagrams);

  document.querySelectorAll('.lab').forEach(function (panel, index) {
    var card = document.createElement('section');
    card.className = 'card wide symbol-card';
    card.innerHTML = '<h2>Standard circuit diagram</h2><p>Compare the real components in the model with their circuit symbols.</p><div class="schematic" id="diagram-' +
      (index ? 'investigate' : 'explore') + '"></div><p class="diagram-caption"></p>';
    panel.querySelector('.panel').appendChild(card);
  });
  updateDiagrams();
})();
