/* Class 7 physics: compare cells in series and parallel in a simple circuit. */
(function () {
  'use strict';

  var cells = [], seriesLinks = [], parallelRails = [], currentDots = [];
  var battery, lampGlass, lampFilament, lampLight, switchLever, switchBase;
  var circuitPath;

  function calc(v) {
    var voltage = v.connection === 'series' ? v.count * 1.5 : 1.5;
    var current = v.closed ? voltage / 10 : 0;
    var power = current * current * 10;
    var brightness = v.closed ? Math.round(Math.min(100, power / 0.225 * 6.25)) : 0;
    return {
      voltage: voltage,
      current: current,
      power: power,
      brightness: brightness,
      label: v.closed ? (brightness > 60 ? 'bright' : 'glowing') : 'off'
    };
  }

  function makeTube(T, points, material, radius) {
    var curve = new T.CatmullRomCurve3(points.map(function (p) {
      return new T.Vector3(p[0], p[1], p[2] || 0);
    }));
    return new T.Mesh(new T.TubeGeometry(curve, 32, radius || 0.025, 8, false), material);
  }

  function makeCell(T, M, root, index) {
    var group = new T.Group();
    var body = new T.Mesh(new T.CylinderGeometry(0.105, 0.105, 0.28, 24), M(0xd7dce3, { metalness: 0.55, roughness: 0.32 }));
    body.rotation.z = -Math.PI / 2;
    group.add(body);
    var negative = new T.Mesh(new T.CylinderGeometry(0.072, 0.072, 0.035, 18), M(0x536273, { metalness: 0.7 }));
    negative.rotation.z = -Math.PI / 2;
    negative.position.x = -0.19;
    group.add(negative);
    var positive = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.065, 18), M(0xd34b3f, { metalness: 0.4 }));
    positive.rotation.z = -Math.PI / 2;
    positive.position.x = 0.205;
    group.add(positive);
    group.userData.index = index;
    root.add(group);
    return group;
  }

  LabKit({
    eyebrow: 'Class 7 · Physics · Electricity',
    title: 'Electric cells and batteries',
    intro: 'An electric cell supplies energy to a circuit; two or more cells connected together make a battery. Compare cells connected in series and in parallel, then open and close the switch to see what happens to the bulb. This simple model assumes identical 1.5 V cells and an ideal battery.',
    tab2: 'Investigate cell combinations',
    ctlTitle: 'Build a simple circuit',
    controls: [
      { id: 'connection', label: 'Cell connection', options: [['series', 'Series'], ['parallel', 'Parallel']], value: 'series' },
      { id: 'count', label: 'Number of cells', min: 1, max: 4, step: 1, value: 2, fmt: function (x) { return x + (x === 1 ? ' cell' : ' cells'); } },
      { id: 'closed', label: 'Circuit switch', options: [[1, 'Closed'], [0, 'Open']], value: 1 }
    ],
    calc: calc,
    readings: [
      ['Battery voltage', function (v, c) { return c.voltage.toFixed(1) + ' V'; }],
      ['Current in circuit', function (v, c) { return Math.round(c.current * 1000) + ' mA'; }],
      ['Bulb brightness', function (v, c) { return c.brightness + ' / 100'; }],
      ['Circuit status', function (v, c) { return v.closed ? 'Complete' : 'Broken'; }]
    ],
    state: function (v, c) {
      return v.closed ? 'The complete circuit lets current flow, so the bulb is ' + c.label + '.' : 'The open switch breaks the circuit. No current flows and the bulb is off.';
    },
    equation: function (v, c) {
      return v.connection === 'series'
        ? 'Series: battery voltage = ' + v.count + ' × 1.5 V = ' + c.voltage.toFixed(1) + ' V'
        : 'Parallel: battery voltage stays at 1.5 V';
    },
    insight: function (v) {
      if (!v.closed) return 'An electric current needs a <strong>complete, closed path</strong>. Opening the switch interrupts the path, even when the cells are connected.';
      return v.connection === 'series'
        ? 'In <strong>series</strong>, the positive terminal of one cell connects to the negative terminal of the next. Their voltages add.'
        : 'In <strong>parallel</strong>, like terminals connect together. Identical cells keep the same voltage as one cell, but can supply energy for longer.';
    },
    presets: {
      one: ['One cell', { connection: 'series', count: 1, closed: 1 }],
      series: ['Three cells in series', { connection: 'series', count: 3, closed: 1 }],
      parallel: ['Three cells in parallel', { connection: 'parallel', count: 3, closed: 1 }],
      open: ['Open switch', { connection: 'series', count: 3, closed: 0 }]
    },
    task: 'Record one cell, then compare three cells in series and three in parallel. Keep the switch closed.',
    columns: [
      ['Connection', function (v) { return v.connection; }],
      ['Cells', function (v) { return v.count; }],
      ['Switch', function (v) { return v.closed ? 'Closed' : 'Open'; }],
      ['Voltage', function (v, c) { return c.voltage.toFixed(1) + ' V'; }],
      ['Current', function (v, c) { return Math.round(c.current * 1000) + ' mA'; }],
      ['Brightness', function (v, c) { return c.brightness; }]
    ],
    chart: ['Recorded bulb brightness (relative)', function (v, c) { return c.brightness; }, 100],
    prompt: 'How does the voltage change when identical cells are connected in series? What stays the same when they are connected in parallel? What happens when the switch is open?',
    aria: 'Three-dimensional model of cells connected to a switch and a bulb',
    hint: 'Tap a label to learn more. Drag to rotate the circuit.',
    scene: function (T, root, K) {
      var M = K.M;
      var floor = new T.Mesh(new T.CylinderGeometry(1.65, 1.65, 0.05, 48), M(0x2b4a6f));
      floor.position.y = -1.03;
      root.add(floor);

      battery = new T.Group();
      root.add(battery);
      var rack = new T.Mesh(new T.BoxGeometry(1.25, 0.12, 0.42), M(0x344b67));
      rack.position.set(-0.62, -0.77, 0);
      battery.add(rack);
      for (var i = 0; i < 4; i++) cells.push(makeCell(T, M, battery, i));

      var linkMaterial = M(0xd28a36, { metalness: 0.55, roughness: 0.3 });
      for (var j = 0; j < 3; j++) {
        var link = new T.Mesh(new T.SphereGeometry(0.045, 12, 10), linkMaterial);
        root.add(link);
        seriesLinks.push(link);
      }
      for (var k = 0; k < 2; k++) {
        var rail = new T.Mesh(new T.BoxGeometry(0.045, 1, 0.045), M(k ? 0xd34b3f : 0x536273, { metalness: 0.45 }));
        rail.position.z = 0.12;
        root.add(rail);
        parallelRails.push(rail);
      }

      var wireRed = M(0xc8473a, { metalness: 0.25, roughness: 0.45 });
      var wireDark = M(0x303d50, { metalness: 0.25, roughness: 0.45 });
      root.add(makeTube(T, [[-0.18, -0.45], [0, -0.45], [0, 0.14]], wireRed));
      root.add(makeTube(T, [[0.25, 0.14], [0.25, 0.78], [0.65, 0.78], [0.68, 0.37]], wireRed));
      root.add(makeTube(T, [[-1.08, -0.45], [-1.25, -0.45], [-1.25, 1.03], [0.98, 1.03], [0.98, 0.37]], wireDark));

      switchBase = new T.Mesh(new T.BoxGeometry(0.45, 0.08, 0.18), M(0x26374d));
      switchBase.position.set(0.12, 0.08, 0.08);
      root.add(switchBase);
      var pivot = new T.Group();
      pivot.position.set(0, 0.15, 0.1);
      root.add(pivot);
      switchLever = new T.Mesh(new T.BoxGeometry(0.28, 0.025, 0.035), M(0xd9e1eb, { metalness: 0.65 }));
      switchLever.position.x = 0.14;
      pivot.add(switchLever);
      switchLever.userData.pivot = pivot;

      var socket = new T.Mesh(new T.CylinderGeometry(0.115, 0.14, 0.16, 24), M(0x9ca9b9, { metalness: 0.65 }));
      socket.position.set(0.82, 0.30, 0);
      root.add(socket);
      lampGlass = new T.Mesh(new T.SphereGeometry(0.19, 24, 18), M(0xffedb5, { transparent: true, opacity: 0.72, emissive: 0xffb52e }));
      lampGlass.position.set(0.82, 0.53, 0);
      root.add(lampGlass);
      lampFilament = new T.Mesh(new T.TorusGeometry(0.055, 0.012, 8, 24), M(0xfff0a0, { emissive: 0xffa51e }));
      lampFilament.position.set(0.82, 0.52, 0.16);
      root.add(lampFilament);
      lampLight = new T.PointLight(0xffc857, 0, 2.4);
      lampLight.position.set(0.82, 0.53, 0.1);
      root.add(lampLight);

      circuitPath = new T.CatmullRomCurve3([
        new T.Vector3(-0.18, -0.45, 0.08), new T.Vector3(0, -0.45, 0.08),
        new T.Vector3(0, 0.15, 0.08), new T.Vector3(0.25, 0.15, 0.08),
        new T.Vector3(0.25, 0.78, 0.08), new T.Vector3(0.68, 0.78, 0.08),
        new T.Vector3(0.68, 0.37, 0.08), new T.Vector3(0.82, 0.53, 0.08),
        new T.Vector3(0.98, 0.37, 0.08), new T.Vector3(0.98, 1.03, 0.08),
        new T.Vector3(-1.25, 1.03, 0.08), new T.Vector3(-1.25, -0.45, 0.08),
        new T.Vector3(-1.08, -0.45, 0.08)
      ], true);
      for (var d = 0; d < 8; d++) {
        var dot = new T.Mesh(new T.SphereGeometry(0.025, 10, 8), M(0xffd15c, { emissive: 0x5b3300 }));
        root.add(dot);
        currentDots.push(dot);
      }
    },
    frame: function (t, v, c, K) {
      var T = K.T;
      var parallel = v.connection === 'parallel';
      var firstCell = null;
      cells.forEach(function (cell, i) {
        cell.visible = i < v.count;
        if (!cell.visible) return;
        if (parallel) {
          cell.position.set(-0.62, -0.38 + (i - (v.count - 1) / 2) * 0.22, 0);
          cell.rotation.z = 0;
        } else {
          cell.position.set(-0.62 + (i - (v.count - 1) / 2) * 0.34, -0.42, 0);
          cell.rotation.z = 0;
        }
        if (!firstCell) firstCell = cell;
      });
      seriesLinks.forEach(function (link, i) {
        link.visible = !parallel && i < v.count - 1;
        if (link.visible) {
          link.position.set(-0.62 + (i + 0.5 - (v.count - 1) / 2) * 0.34, -0.42, 0.02);
        }
      });
      parallelRails.forEach(function (rail, i) {
        rail.visible = parallel && v.count > 1;
        rail.scale.y = Math.max(0.18, (v.count - 1) * 0.22 + 0.2);
        rail.position.set(-0.82 + i * 0.4, -0.38, 0.12);
      });

      var glow = c.brightness / 100;
      lampGlass.material.emissive.setHex(0xffb52e);
      lampGlass.material.emissiveIntensity = glow ? 0.08 + glow * 2.3 : 0;
      lampGlass.material.opacity = 0.45 + glow * 0.45;
      lampFilament.material.emissiveIntensity = glow ? 0.1 + glow * 4 : 0;
      lampLight.intensity = glow * 2.4;
      lampLight.distance = 1.2 + glow * 2;
      switchLever.userData.pivot.rotation.z = v.closed ? 0 : 0.8;
      currentDots.forEach(function (dot, i) {
        dot.visible = !!v.closed;
        if (dot.visible) dot.position.copy(circuitPath.getPointAt((t * (0.12 + c.current * 0.15) + i / currentDots.length) % 1));
      });

      var labels = [
        { text: v.count + ' ' + (v.count === 1 ? 'cell' : 'cells') + ' · ' + v.connection, obj: firstCell || battery, side: 'L', info: 'An electric <b>cell</b> supplies energy. Cells in series add their voltages; identical cells in parallel keep the same voltage but can supply energy for longer.' },
        { text: 'Switch: ' + (v.closed ? 'closed' : 'open'), obj: switchBase, side: 'L', info: 'A closed switch completes the path. An open switch creates a gap, stopping current around the circuit.' },
        { text: 'Bulb: ' + c.label, obj: lampGlass, side: 'R', info: 'The bulb glows when current passes through its filament. This model uses a fixed resistance and shows relative brightness.' },
        { text: c.voltage.toFixed(1) + ' V', obj: battery, side: 'L', info: v.connection === 'series' ? 'For cells in series, add the voltage of each cell. Each ideal cell is modelled as 1.5 V.' : 'For identical cells in parallel, the voltage stays equal to one cell: 1.5 V.' }
      ];
      return { title: c.voltage.toFixed(1) + ' V battery · ' + (v.closed ? 'complete circuit' : 'open circuit'), size: 3.1, labels: labels };
    }
  });
})();
