/* Class 7 physics: test materials in a simple series circuit. */
(function () {
  'use strict';

  var MATERIALS = {
    copper: ['Copper', 'conductor', 0.1, 0xc9783c, 'Copper offers very little resistance, so the lamp glows brightly.'],
    aluminium: ['Aluminium', 'conductor', 0.2, 0xb9c2ce, 'Aluminium is a good conductor and lets current flow easily.'],
    iron: ['Iron', 'conductor', 1, 0x778392, 'Iron conducts electricity, though this model gives it more resistance than copper.'],
    graphite: ['Graphite', 'conductor', 8, 0x424957, 'Graphite conducts electricity, but its higher resistance makes the lamp dimmer in this model.'],
    rubber: ['Rubber', 'insulator', 1000000, 0x343b46, 'Rubber has very high resistance, so almost no current flows.'],
    plastic: ['Plastic', 'insulator', 1000000, 0x3c76a5, 'Plastic has very high resistance and is often used to cover wires for safety.'],
    glass: ['Glass', 'insulator', 1000000, 0x9ac4d8, 'Dry glass is an insulator: it does not let enough current pass to light the lamp.'],
    wood: ['Dry wood', 'insulator', 1000000, 0x9a6d43, 'Dry wood is an insulator. Wet or damp wood can behave differently.']
  };
  var sampleGroup, sampleMaterial, sampleTint, battery, switchPivot, lampGlass, lampFilament, lampLight, currentDots = [], currentPath;

  function calc(v) {
    var m = MATERIALS[v.material];
    var resistance = m[2];
    var current = v.closed ? 3 / (10 + resistance) : 0;
    var brightness = Math.round(Math.min(100, (current * current * 10) / 0.9 * 100));
    return {
      material: m,
      voltage: 3,
      resistance: resistance,
      current: current,
      brightness: brightness,
      lit: v.closed && brightness > 0
    };
  }

  function resistanceText(r) {
    return r >= 1000000 ? '1 MΩ (very high)' : (r < 1 ? r.toFixed(1) : r.toFixed(0)) + ' Ω';
  }

  function currentText(a) {
    if (a === 0) return '0 mA';
    return a < 0.001 ? (a * 1000000).toFixed(1) + ' µA' : Math.round(a * 1000) + ' mA';
  }

  function tube(T, points, material, radius) {
    var curve = new T.CatmullRomCurve3(points.map(function (p) {
      return new T.Vector3(p[0], p[1], p[2] || 0);
    }));
    return new T.Mesh(new T.TubeGeometry(curve, 28, radius || 0.025, 8, false), material);
  }

  function movementPath(T, coordinates) {
    var points = coordinates.map(function (p) { return new T.Vector3(p[0], p[1], p[2] || 0); });
    var lengths = [], total = 0;
    for (var i = 0; i < points.length; i++) {
      var length = points[i].distanceTo(points[(i + 1) % points.length]);
      lengths.push(length);
      total += length;
    }
    return function (progress) {
      var distance = ((progress % 1) + 1) % 1 * total;
      for (var j = 0; j < points.length; j++) {
        if (distance <= lengths[j]) {
          var fraction = lengths[j] ? distance / lengths[j] : 0;
          return points[j].clone().lerp(points[(j + 1) % points.length], fraction);
        }
        distance -= lengths[j];
      }
      return points[0].clone();
    };
  }

  LabKit({
    eyebrow: 'Class 7 · Physics · Electricity',
    title: 'Conductors and insulators',
    intro: 'Place different materials in a simple circuit and see whether the lamp glows. Conductors let electric current flow; insulators strongly resist it. Values in this model are simplified comparisons for equal-sized samples—real resistance also depends on length, thickness, temperature and contacts.',
    tab2: 'Investigate test materials',
    ctlTitle: 'Choose a test sample',
    controls: [
      { id: 'material', label: 'Material between the clips', options: Object.keys(MATERIALS).map(function (k) { return [k, MATERIALS[k][0]]; }), value: 'copper' },
      { id: 'closed', label: 'Circuit switch', options: [[1, 'Closed'], [0, 'Open']], value: 1 }
    ],
    calc: calc,
    readings: [
      ['Material type', function (v, c) { return c.material[1]; }],
      ['Sample resistance', function (v, c) { return resistanceText(c.resistance); }],
      ['Circuit current', function (v, c) { return currentText(c.current); }],
      ['Lamp brightness', function (v, c) { return c.brightness + ' / 100'; }]
    ],
    state: function (v, c) {
      if (!v.closed) return 'The open switch breaks the circuit, so the lamp is off whatever sample is selected.';
      return c.lit ? 'This sample lets current flow, so the lamp glows.' : 'This sample resists current so strongly that the lamp stays off.';
    },
    equation: function (v, c) {
      return v.closed
        ? 'Current = 3 V ÷ (10 Ω lamp + ' + resistanceText(c.resistance) + ') ≈ ' + currentText(c.current)
        : 'Open switch → broken path → no current';
    },
    insight: function (v, c) {
      return '<strong>' + c.material[0] + ' is ' + (c.material[1] === 'insulator' ? 'an insulator' : 'a conductor') + '.</strong> ' + c.material[4];
    },
    presets: {
      copper: ['Copper sample', { material: 'copper', closed: 1 }],
      graphite: ['Graphite sample', { material: 'graphite', closed: 1 }],
      rubber: ['Rubber sample', { material: 'rubber', closed: 1 }],
      open: ['Open switch', { material: 'copper', closed: 0 }]
    },
    task: 'Keep the switch closed. Record copper, graphite and rubber, then compare their current and lamp brightness.',
    columns: [
      ['Sample', function (v, c) { return c.material[0]; }],
      ['Type', function (v, c) { return c.material[1]; }],
      ['Resistance', function (v, c) { return resistanceText(c.resistance); }],
      ['Switch', function (v) { return v.closed ? 'Closed' : 'Open'; }],
      ['Current', function (v, c) { return currentText(c.current); }],
      ['Brightness', function (v, c) { return c.brightness; }]
    ],
    chart: ['Recorded lamp brightness (relative)', function (v, c) { return c.brightness; }, 100],
    prompt: 'Which samples let enough current flow to light the lamp? Why are wires made of conductors but covered with insulators? Why should damp or wet materials be kept away from electricity?',
    aria: 'Three-dimensional circuit with a test material between two contacts',
    hint: 'Tap a label to learn more. Drag to rotate the circuit.',
    scene: function (T, root, K) {
      var M = K.M;
      var platform = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, 0.05, 48), M(0x2b4a6f));
      platform.position.y = -1.03;
      root.add(platform);

      battery = new T.Group();
      root.add(battery);
      for (var i = 0; i < 2; i++) {
        var cell = new T.Group();
        var body = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.3, 22), M(0xd7dce3, { metalness: 0.55, roughness: 0.32 }));
        body.rotation.z = -Math.PI / 2;
        cell.add(body);
        var negative = new T.Mesh(new T.CylinderGeometry(0.065, 0.065, 0.035, 16), M(0x536273, { metalness: 0.7 }));
        negative.rotation.z = -Math.PI / 2;
        negative.position.x = -0.16;
        cell.add(negative);
        var positive = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.055, 16), M(0xd34b3f, { metalness: 0.4 }));
        positive.rotation.z = -Math.PI / 2;
        positive.position.x = 0.17;
        cell.add(positive);
        cell.position.set(-1.06 + i * 0.36, -0.58, 0);
        battery.add(cell);
      }

      var red = M(0xc8473a, { metalness: 0.25, roughness: 0.45 });
      var dark = M(0x303d50, { metalness: 0.25, roughness: 0.45 });
      root.add(tube(T, [[-0.55, -0.58], [-0.38, -0.58], [-0.38, 0.62]], red));
      root.add(tube(T, [[-0.18, 0.62], [-0.18, -0.02], [-0.37, -0.02]], red));
      root.add(tube(T, [[0.37, -0.02], [0.68, -0.02], [0.85, 0.14, 0.12]], red));
      root.add(tube(T, [[1.07, 0.14, 0.12], [1.32, -0.58], [-1.25, -0.58]], dark));

      switchPivot = new T.Group();
      switchPivot.position.set(-0.38, 0.62, 0.1);
      root.add(switchPivot);
      var switchBase = new T.Mesh(new T.BoxGeometry(0.42, 0.07, 0.14), M(0x26374d));
      switchBase.position.x = 0.12;
      root.add(switchBase);
      var lever = new T.Mesh(new T.BoxGeometry(0.2, 0.022, 0.025), M(0xd9e1eb, { metalness: 0.65 }));
      lever.position.x = 0.1;
      switchPivot.add(lever);

      sampleGroup = new T.Group();
      sampleGroup.position.set(0, -0.02, 0);
      root.add(sampleGroup);
      var clipMaterial = M(0xb8c3d0, { metalness: 0.55 });
      [-0.37, 0.37].forEach(function (x) {
        var clip = new T.Mesh(new T.BoxGeometry(0.1, 0.2, 0.22), clipMaterial);
        clip.position.set(x, 0, 0);
        sampleGroup.add(clip);
      });
      sampleMaterial = M(0xc9783c, { metalness: 0.45, roughness: 0.35, emissive: 0x000000 });
      sampleTint = new T.Mesh(new T.BoxGeometry(0.64, 0.1, 0.14), sampleMaterial);
      sampleGroup.add(sampleTint);

      var socket = new T.Mesh(new T.CylinderGeometry(0.11, 0.13, 0.15, 20), M(0x9ca9b9, { metalness: 0.65 }));
      socket.position.set(0.96, 0.22, 0);
      root.add(socket);
      var lampContactMaterial = M(0xd9e1eb, { metalness: 0.7 });
      [-0.11, 0.11].forEach(function (x) {
        var contact = new T.Mesh(new T.SphereGeometry(0.04, 12, 10), lampContactMaterial);
        contact.position.set(0.96 + x, 0.14, 0.12);
        root.add(contact);
      });
      lampGlass = new T.Mesh(new T.SphereGeometry(0.18, 22, 16), M(0xffedb5, { transparent: true, opacity: 0.72, emissive: 0xffb52e }));
      lampGlass.position.set(0.96, 0.43, 0);
      root.add(lampGlass);
      lampFilament = new T.Mesh(new T.TorusGeometry(0.052, 0.01, 8, 20), M(0xfff0a0, { emissive: 0xffa51e }));
      lampFilament.position.set(0.96, 0.43, 0.15);
      root.add(lampFilament);
      lampLight = new T.PointLight(0xffc857, 0, 2.3);
      lampLight.position.set(0.96, 0.43, 0.1);
      root.add(lampLight);

      currentPath = movementPath(T, [
        [-0.55, -0.58, 0.08], [-0.38, -0.58, 0.08], [-0.38, 0.62, 0.08],
        [-0.18, 0.62, 0.08], [-0.18, -0.02, 0.08], [-0.37, -0.02, 0.08],
        [-0.32, -0.02, 0.08], [0.32, -0.02, 0.08], [0.37, -0.02, 0.08],
        [0.68, -0.02, 0.08], [0.85, 0.14, 0.12], [0.96, 0.43, 0.12],
        [1.07, 0.14, 0.12], [1.32, -0.58, 0.08], [-1.25, -0.58, 0.08]
      ]);
      for (var d = 0; d < 8; d++) {
        var dot = new T.Mesh(new T.SphereGeometry(0.022, 10, 8), M(0xffd15c, { emissive: 0x5b3300 }));
        root.add(dot);
        currentDots.push(dot);
      }
    },
    frame: function (t, v, c, K) {
      var color = c.material[3];
      sampleMaterial.color.setHex(color);
      sampleMaterial.emissive.setHex(c.lit ? color : 0x000000);
      sampleMaterial.emissiveIntensity = c.lit ? 0.08 : 0;
      lampGlass.material.emissiveIntensity = c.brightness ? 0.08 + c.brightness / 100 * 2.2 : 0;
      lampGlass.material.opacity = 0.45 + c.brightness / 100 * 0.45;
      lampFilament.material.emissiveIntensity = c.brightness ? 0.1 + c.brightness / 100 * 3.5 : 0;
      lampLight.intensity = c.brightness / 100 * 2.3;
      lampLight.distance = 1.2 + c.brightness / 100 * 2;
      switchPivot.rotation.z = v.closed ? 0 : 0.85;
      currentDots.forEach(function (dot, i) {
        dot.visible = !!v.closed && c.current > 0.00001;
        if (dot.visible) dot.position.copy(currentPath((t * 0.16 + i / currentDots.length) % 1));
      });

      return {
        title: c.material[0] + ' · ' + c.material[1] + (c.lit ? ' · lamp glowing' : ' · lamp off'),
        size: 3.1,
        labels: [
          { text: '3 V battery', obj: battery, side: 'L', info: 'Two electric cells supply 3 V to this simple test circuit.' },
          { text: c.material[0] + ' sample', obj: sampleGroup, side: 'L', info: c.material[4] },
          { text: 'Switch: ' + (v.closed ? 'closed' : 'open'), obj: switchPivot, side: 'L', info: 'The switch must be closed for current to flow through the test sample.' },
          { text: 'Lamp: ' + (c.lit ? 'on' : 'off'), obj: lampGlass, side: 'R', info: 'The lamp glows when enough current passes through its filament.' }
        ]
      };
    }
  });
})();
