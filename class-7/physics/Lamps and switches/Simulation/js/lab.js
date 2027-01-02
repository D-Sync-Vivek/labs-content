/* Class 7 physics: see how a switch and lamp connections affect a simple circuit. */
(function () {
  'use strict';

  var lamps = [], networks = { series: [], parallel: [] }, paths = { series: [], parallel: [] };
  var battery, switchBase, switchPivot, currentDots = [];

  function calc(v) {
    var resistance = 10;
    var current = 0;
    var lampVoltage = 0;
    var brightness = 0;

    if (v.closed) {
      if (v.arrangement === 'series') {
        lampVoltage = 1.5 / v.count;
        current = 1.5 / (resistance * v.count);
      } else {
        lampVoltage = 1.5;
        current = v.count * 1.5 / resistance;
      }
      brightness = Math.round(Math.min(100, (lampVoltage * lampVoltage / resistance) / (1.5 * 1.5 / resistance) * 100));
    }

    return {
      voltage: lampVoltage,
      current: current,
      brightness: brightness,
      lit: v.closed ? v.count : 0
    };
  }

  function makeTube(T, points, material) {
    var curve = new T.CatmullRomCurve3(points.map(function (p) {
      return new T.Vector3(p[0], p[1], p[2] || 0);
    }));
    return new T.Mesh(new T.TubeGeometry(curve, 24, 0.022, 7, false), material);
  }

  function addWire(T, group, points, material) {
    group.add(makeTube(T, points, material));
  }

  function seriesCenters(count) {
    if (count === 1) return [0.62];
    if (count === 2) return [0.32, 0.92];
    return [0.02, 0.62, 1.22];
  }

  function parallelHeights(count) {
    if (count === 1) return [0.05];
    if (count === 2) return [0.35, -0.25];
    return [0.65, 0.05, -0.55];
  }

  function makeLamp(T, M, root) {
    var group = new T.Group();
    var socket = new T.Mesh(new T.CylinderGeometry(0.115, 0.13, 0.16, 20), M(0x9ca9b9, { metalness: 0.65 }));
    socket.rotation.z = -Math.PI / 2;
    socket.position.x = -0.13;
    group.add(socket);

    var glass = new T.Mesh(new T.SphereGeometry(0.17, 22, 16), M(0xffedb5, { transparent: true, opacity: 0.75, emissive: 0xffb52e }));
    glass.position.x = 0.075;
    group.add(glass);
    var filament = new T.Mesh(new T.TorusGeometry(0.052, 0.011, 8, 20), M(0xfff0a0, { emissive: 0xffa51e }));
    filament.position.set(0.075, 0, 0.15);
    group.add(filament);
    var light = new T.PointLight(0xffc857, 0, 1.5);
    light.position.set(0.075, 0, 0.12);
    group.add(light);

    group.userData.glass = glass;
    group.userData.filament = filament;
    group.userData.light = light;
    root.add(group);
    return group;
  }

  LabKit({
    eyebrow: 'Class 7 · Physics · Electricity',
    title: 'Lamps and switches',
    intro: 'A closed switch completes a circuit so current can flow and lamps can glow. Compare lamps connected in series and in parallel, change how many lamps are in the circuit, and open the switch to interrupt the current. This ideal model uses a 1.5 V cell and identical 10 Ω lamps.',
    tab2: 'Investigate lamp circuits',
    ctlTitle: 'Change the circuit',
    controls: [
      { id: 'arrangement', label: 'Lamp arrangement', options: [['series', 'Series'], ['parallel', 'Parallel']], value: 'series' },
      { id: 'count', label: 'Number of lamps', min: 1, max: 3, step: 1, value: 1, fmt: function (x) { return x + (x === 1 ? ' lamp' : ' lamps'); } },
      { id: 'closed', label: 'Switch', options: [[1, 'Closed'], [0, 'Open']], value: 1 }
    ],
    calc: calc,
    readings: [
      ['Voltage across each lamp', function (v, c) { return c.voltage.toFixed(2) + ' V'; }],
      ['Total circuit current', function (v, c) { return Math.round(c.current * 1000) + ' mA'; }],
      ['Brightness of each lamp', function (v, c) { return c.brightness + ' / 100'; }],
      ['Lamps glowing', function (v, c) { return c.lit + ' of ' + v.count; }]
    ],
    state: function (v, c) {
      if (!v.closed) return 'The open switch breaks the circuit: no current flows and all lamps are off.';
      return v.arrangement === 'series'
        ? 'The closed circuit lights every lamp. Adding series lamps makes each one dimmer.'
        : 'Each parallel lamp gets the full cell voltage, so adding another branch does not dim the others.';
    },
    equation: function (v, c) {
      if (!v.closed) return 'Open switch → broken path → no current';
      return v.arrangement === 'series'
        ? 'Series: voltage per lamp = 1.5 V ÷ ' + v.count + ' = ' + c.voltage.toFixed(2) + ' V'
        : 'Parallel: each lamp gets the full 1.5 V cell voltage';
    },
    insight: function (v) {
      if (!v.closed) return 'A switch controls current by opening or closing the circuit path. <strong>An open switch turns all the lamps off.</strong>';
      return v.arrangement === 'series'
        ? 'In <strong>series</strong>, lamps share the cell voltage. If one lamp is removed, the single path is broken and all lamps go out.'
        : 'In <strong>parallel</strong>, each lamp has its own branch. If one branch is removed, the other lamps can stay on.';
    },
    presets: {
      one: ['One lamp in series', { arrangement: 'series', count: 1, closed: 1 }],
      series: ['Three lamps in series', { arrangement: 'series', count: 3, closed: 1 }],
      parallel: ['Three lamps in parallel', { arrangement: 'parallel', count: 3, closed: 1 }],
      open: ['Open switch', { arrangement: 'series', count: 2, closed: 0 }]
    },
    task: 'Record one lamp, then three lamps in series and three in parallel. Keep the switch closed for each comparison.',
    columns: [
      ['Arrangement', function (v) { return v.arrangement; }],
      ['Lamps', function (v) { return v.count; }],
      ['Switch', function (v) { return v.closed ? 'Closed' : 'Open'; }],
      ['Voltage/lamp', function (v, c) { return c.voltage.toFixed(2) + ' V'; }],
      ['Total current', function (v, c) { return Math.round(c.current * 1000) + ' mA'; }],
      ['Brightness/lamp', function (v, c) { return c.brightness; }]
    ],
    chart: ['Recorded brightness of each lamp (relative)', function (v, c) { return c.brightness; }, 100],
    prompt: 'What happens to each lamp’s brightness when more lamps are added in series? How does this compare with parallel branches? What does opening the switch do?',
    aria: 'Three-dimensional circuit with a cell, switch and lamps',
    hint: 'Tap a label to learn more. Drag to rotate the circuit.',
    scene: function (T, root, K) {
      var M = K.M;
      var platform = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, 0.05, 48), M(0x2b4a6f));
      platform.position.y = -1.03;
      root.add(platform);

      battery = new T.Group();
      battery.position.set(-1, -0.55, 0);
      root.add(battery);
      var cell = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.43, 24), M(0xd7dce3, { metalness: 0.55, roughness: 0.32 }));
      cell.rotation.z = -Math.PI / 2;
      battery.add(cell);
      var negative = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.04, 18), M(0x536273, { metalness: 0.7 }));
      negative.rotation.z = -Math.PI / 2;
      negative.position.x = -0.235;
      battery.add(negative);
      var positive = new T.Mesh(new T.CylinderGeometry(0.052, 0.052, 0.065, 18), M(0xd34b3f, { metalness: 0.4 }));
      positive.rotation.z = -Math.PI / 2;
      positive.position.x = 0.24;
      battery.add(positive);

      var red = M(0xc8473a, { metalness: 0.25, roughness: 0.45 });
      var dark = M(0x303d50, { metalness: 0.25, roughness: 0.45 });
      switchBase = new T.Mesh(new T.BoxGeometry(0.42, 0.08, 0.16), M(0x26374d));
      switchBase.position.set(-0.25, -0.55, 0.08);
      root.add(switchBase);
      var leftContact = new T.Mesh(new T.SphereGeometry(0.045, 12, 10), M(0xd9e1eb, { metalness: 0.65 }));
      leftContact.position.set(-0.37, -0.55, 0.13);
      root.add(leftContact);
      var rightContact = new T.Mesh(new T.SphereGeometry(0.045, 12, 10), M(0xd9e1eb, { metalness: 0.65 }));
      rightContact.position.set(-0.13, -0.55, 0.13);
      root.add(rightContact);
      switchPivot = new T.Group();
      switchPivot.position.set(-0.37, -0.55, 0.16);
      root.add(switchPivot);
      var lever = new T.Mesh(new T.BoxGeometry(0.25, 0.025, 0.03), M(0xd9e1eb, { metalness: 0.65 }));
      lever.position.x = 0.125;
      switchPivot.add(lever);

      for (var i = 0; i < 3; i++) lamps.push(makeLamp(T, M, root));

      var positiveLead = new T.Group();
      root.add(positiveLead);
      addWire(T, positiveLead, [[-0.76, -0.55, 0.02], [-0.37, -0.55, 0.02]], red);
      var returnLead = new T.Group();
      root.add(returnLead);
      addWire(T, returnLead, [[-1.235, -0.55, -0.04], [-1.4, -0.55, -0.04]], dark);

      for (var n = 1; n <= 3; n++) {
        var series = new T.Group();
        root.add(series);
        var sx = seriesCenters(n);
        addWire(T, series, [[-0.13, -0.55], [-0.13, 0.5], [sx[0] - 0.22, 0.5]], red);
        for (var s = 0; s < sx.length - 1; s++) addWire(T, series, [[sx[s] + 0.22, 0.5], [sx[s + 1] - 0.22, 0.5]], red);
        addWire(T, series, [[sx[sx.length - 1] + 0.22, 0.5], [1.45, 0.5], [1.45, -0.55], [-1.4, -0.55]], dark);
        networks.series.push(series);
        paths.series.push(new T.CatmullRomCurve3([
          new T.Vector3(-0.76, -0.55, 0.05), new T.Vector3(-0.37, -0.55, 0.05),
          new T.Vector3(-0.13, -0.55, 0.05), new T.Vector3(-0.13, 0.5, 0.05),
          new T.Vector3(sx[0], 0.5, 0.05), new T.Vector3(sx[sx.length - 1], 0.5, 0.05),
          new T.Vector3(1.45, 0.5, 0.05), new T.Vector3(1.45, -0.55, 0.05),
          new T.Vector3(-1.4, -0.55, 0.05), new T.Vector3(-1.235, -0.55, 0.05)
        ], true));

        var parallel = new T.Group();
        root.add(parallel);
        var py = parallelHeights(n);
        var top = py[0] + 0.2, bottom = py[py.length - 1] - 0.2;
        addWire(T, parallel, [[-0.13, -0.55], [-0.13, bottom], [-0.13, top]], red);
        addWire(T, parallel, [[1.05, top], [1.05, bottom], [1.05, -0.55], [-1.4, -0.55]], dark);
        py.forEach(function (y) {
          addWire(T, parallel, [[-0.13, y], [0.22, y]], red);
          addWire(T, parallel, [[0.68, y], [1.05, y]], dark);
        });
        networks.parallel.push(parallel);
        paths.parallel.push(new T.CatmullRomCurve3([
          new T.Vector3(-0.76, -0.55, 0.05), new T.Vector3(-0.37, -0.55, 0.05),
          new T.Vector3(-0.13, -0.55, 0.05), new T.Vector3(-0.13, py[0], 0.05),
          new T.Vector3(0.45, py[0], 0.05), new T.Vector3(1.05, py[0], 0.05),
          new T.Vector3(1.05, -0.55, 0.05), new T.Vector3(-1.4, -0.55, 0.05),
          new T.Vector3(-1.235, -0.55, 0.05)
        ], true));
      }

      for (var d = 0; d < 8; d++) {
        var dot = new T.Mesh(new T.SphereGeometry(0.022, 10, 8), M(0xffd15c, { emissive: 0x5b3300 }));
        root.add(dot);
        currentDots.push(dot);
      }
    },
    frame: function (t, v, c, K) {
      var parallel = v.arrangement === 'parallel';
      var centers = parallel ? parallelHeights(v.count) : seriesCenters(v.count);
      networks.series.forEach(function (group, i) { group.visible = !parallel && i === v.count - 1; });
      networks.parallel.forEach(function (group, i) { group.visible = parallel && i === v.count - 1; });
      switchPivot.rotation.z = v.closed ? 0 : 0.9;

      lamps.forEach(function (lamp, i) {
        lamp.visible = i < v.count;
        if (!lamp.visible) return;
        lamp.position.set(parallel ? 0.45 : centers[i], parallel ? centers[i] : 0.5, 0.04);
        var glow = c.brightness / 100;
        lamp.userData.glass.material.emissiveIntensity = glow ? 0.08 + glow * 2.2 : 0;
        lamp.userData.glass.material.opacity = 0.45 + glow * 0.45;
        lamp.userData.filament.material.emissiveIntensity = glow ? 0.1 + glow * 3.5 : 0;
        lamp.userData.light.intensity = glow * 1.2;
        lamp.userData.light.distance = 1 + glow * 1.6;
      });

      var path = paths[v.arrangement][v.count - 1];
      currentDots.forEach(function (dot, i) {
        dot.visible = !!v.closed;
        if (dot.visible) dot.position.copy(path.getPointAt((t * (0.12 + c.current * 0.12) + i / currentDots.length) % 1));
      });

      var firstLamp = lamps[0];
      var labels = [
        { text: '1.5 V cell', obj: battery, side: 'L', info: 'The cell supplies electrical energy to the circuit. This model uses a 1.5 V cell.' },
        { text: 'Switch: ' + (v.closed ? 'closed' : 'open'), obj: switchBase, side: 'L', info: 'A closed switch completes the path. An open switch creates a gap, stopping current through the circuit.' },
        { text: v.count + ' lamp' + (v.count === 1 ? '' : 's') + ' · ' + v.arrangement, obj: firstLamp, side: 'R', info: v.arrangement === 'series' ? 'Series lamps share the cell voltage. More identical lamps in series means less voltage and less brightness per lamp.' : 'Parallel lamps each receive the full cell voltage. In this ideal model, adding another branch does not change the brightness of the existing lamps.' }
      ];
      return { title: c.lit + ' of ' + v.count + ' lamps glowing · ' + (v.closed ? 'circuit complete' : 'switch open'), size: 3.2, labels: labels };
    }
  });
})();
