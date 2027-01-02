/* Class 7 physics: realistic tabletop 3D series and parallel circuit models. */
(function () {
  'use strict';

  function calc(v) {
    var count = v.lamps;
    var closed = v.switchState === 'closed';
    var voltagePerLamp = 0;
    var current = 0;
    var brightness = 0;
    if (closed) {
      if (v.arrangement === 'series') {
        voltagePerLamp = 3 / count;
        current = 3 / (10 * count);
      } else {
        voltagePerLamp = 3;
        current = count * 3 / 10;
      }
      brightness = Math.round(Math.min(100, voltagePerLamp * voltagePerLamp / 9 * 100));
    }
    return {
      closed: closed,
      voltagePerLamp: voltagePerLamp,
      current: current,
      brightness: brightness,
      status: closed ? 'Complete circuit' : 'Broken circuit',
      lampsOn: closed ? count : 0
    };
  }

  // Smooth insulated 3D wire with subtle metallic copper tips at ends
  function makeWire(T, points, colorHex, M, radius) {
    var r = radius || 0.022;
    var vecs = points.map(function (p) {
      return new T.Vector3(p[0], p[1], p[2]);
    });
    var curve = new T.CatmullRomCurve3(vecs, false, 'catmullrom', 0.18);
    var group = new T.Group();

    var jacketMat = M(colorHex, { roughness: 0.42, metalness: 0.08 });
    var wireMesh = new T.Mesh(new T.TubeGeometry(curve, 44, r, 10, false), jacketMat);
    group.add(wireMesh);

    // Stripped copper ends where wire meets terminals
    var copperMat = M(0xd9823b, { roughness: 0.25, metalness: 0.85 });
    [vecs[0], vecs[vecs.length - 1]].forEach(function (pt) {
      var tip = new T.Mesh(new T.CylinderGeometry(r * 0.72, r * 0.72, 0.04, 8), copperMat);
      tip.position.copy(pt);
      group.add(tip);
    });

    group.userData.curve = curve;
    return group;
  }

  // Brass binding post (screw terminal)
  function makeBindingPost(T, M, brassMat, collarColor) {
    var post = new T.Group();
    var collar = new T.Mesh(
      new T.CylinderGeometry(0.032, 0.036, 0.028, 14),
      M(collarColor || 0x22272e, { roughness: 0.4 })
    );
    collar.position.y = 0.014;
    post.add(collar);

    var stud = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.055, 12), brassMat);
    stud.position.y = 0.042;
    post.add(stud);

    var nut = new T.Mesh(new T.CylinderGeometry(0.028, 0.028, 0.022, 6), brassMat);
    nut.position.y = 0.048;
    post.add(nut);

    return post;
  }

  // Realistic 2x AA 3V Battery Holder with detailed cells & springs
  function makeBatteryHolder(T, M) {
    var holder = new T.Group();
    var plasticMat = M(0x1f262e, { roughness: 0.55, metalness: 0.1 });
    var brassMat = M(0xd4a843, { roughness: 0.25, metalness: 0.85 });
    var steelMat = M(0xcfd6de, { roughness: 0.22, metalness: 0.88 });

    // Tray base & side walls
    var floor = new T.Mesh(new T.BoxGeometry(0.84, 0.04, 0.54), plasticMat);
    floor.position.y = 0.02;
    holder.add(floor);

    var wallL = new T.Mesh(new T.BoxGeometry(0.05, 0.24, 0.54), plasticMat);
    wallL.position.set(-0.395, 0.14, 0);
    holder.add(wallL);

    var wallR = new T.Mesh(new T.BoxGeometry(0.05, 0.24, 0.54), plasticMat);
    wallR.position.set(0.395, 0.14, 0);
    holder.add(wallR);

    var divider = new T.Mesh(new T.BoxGeometry(0.76, 0.14, 0.025), plasticMat);
    divider.position.set(0, 0.09, 0);
    holder.add(divider);

    // Two realistic AA 1.5V cells side by side
    var zOffsets = [-0.135, 0.135];
    var copperMat = M(0xc86d2d, { roughness: 0.28, metalness: 0.72 });
    var bodyMat = M(0x181c22, { roughness: 0.35, metalness: 0.45 });

    zOffsets.forEach(function (zPos, idx) {
      var cell = new T.Group();
      cell.position.set(0, 0.145, zPos);

      // Black main body
      var mainCyl = new T.Mesh(new T.CylinderGeometry(0.105, 0.105, 0.48, 24), bodyMat);
      mainCyl.rotation.z = -Math.PI / 2;
      mainCyl.position.x = -0.08;
      cell.add(mainCyl);

      // Copper top band (+ end on right)
      var copperCyl = new T.Mesh(new T.CylinderGeometry(0.106, 0.106, 0.18, 24), copperMat);
      copperCyl.rotation.z = -Math.PI / 2;
      copperCyl.position.x = 0.23;
      cell.add(copperCyl);

      // Positive button nub
      var nub = new T.Mesh(new T.CylinderGeometry(0.042, 0.042, 0.035, 16), steelMat);
      nub.rotation.z = -Math.PI / 2;
      nub.position.x = 0.335;
      cell.add(nub);

      // Negative flat cap & spring on left
      var negCap = new T.Mesh(new T.CylinderGeometry(0.098, 0.098, 0.015, 20), steelMat);
      negCap.rotation.z = -Math.PI / 2;
      negCap.position.x = -0.325;
      cell.add(negCap);

      var spring = new T.Mesh(new T.TorusGeometry(0.045, 0.008, 8, 16), steelMat);
      spring.rotation.y = Math.PI / 2;
      spring.position.x = -0.35;
      cell.add(spring);

      holder.add(cell);
    });

    // External binding posts: Negative (-) on back-left, Positive (+) on front-right
    var negPost = makeBindingPost(T, M, brassMat, 0x1e64a8);
    negPost.position.set(-0.46, 0, -0.14);
    holder.add(negPost);

    var posPost = makeBindingPost(T, M, brassMat, 0xb82937);
    posPost.position.set(0.46, 0, 0.14);
    holder.add(posPost);

    // Polarity badge plates
    var plusSign = new T.Mesh(new T.BoxGeometry(0.06, 0.01, 0.06), M(0xc9303e));
    plusSign.position.set(0.395, 0.265, 0.14);
    holder.add(plusSign);

    var minusSign = new T.Mesh(new T.BoxGeometry(0.06, 0.01, 0.06), M(0x2879bd));
    minusSign.position.set(-0.395, 0.265, -0.14);
    holder.add(minusSign);

    return holder;
  }

  // Realistic Porcelain & Brass Knife Switch
  function makeKnifeSwitch(T, M) {
    var sw = new T.Group();
    var baseMat = M(0xf2f4f7, { roughness: 0.25, metalness: 0.05 });
    var brassMat = M(0xd6aa42, { roughness: 0.22, metalness: 0.88 });
    var woodMat = M(0x7a4422, { roughness: 0.55 });

    // Insulated porcelain base
    var base = new T.Mesh(new T.BoxGeometry(0.56, 0.055, 0.30), baseMat);
    base.position.y = 0.0275;
    sw.add(base);

    // Left & Right binding posts
    var postL = makeBindingPost(T, M, brassMat, 0x22272e);
    postL.position.set(-0.21, 0.055, 0);
    sw.add(postL);

    var postR = makeBindingPost(T, M, brassMat, 0x22272e);
    postR.position.set(0.21, 0.055, 0);
    sw.add(postR);

    // Pivot hinge bracket (left)
    var hingeBracket = new T.Mesh(new T.BoxGeometry(0.05, 0.075, 0.06), brassMat);
    hingeBracket.position.set(-0.13, 0.09, 0);
    sw.add(hingeBracket);

    // Contact jaw clips (right)
    [-0.024, 0.024].forEach(function (zOff) {
      var jaw = new T.Mesh(new T.BoxGeometry(0.055, 0.085, 0.014), brassMat);
      jaw.position.set(0.13, 0.095, zOff);
      sw.add(jaw);
    });

    // Pivoting knife blade + wooden insulated handle
    var pivot = new T.Group();
    pivot.position.set(-0.13, 0.105, 0);
    sw.add(pivot);

    var blade = new T.Mesh(new T.BoxGeometry(0.29, 0.032, 0.016), brassMat);
    blade.position.set(0.145, 0, 0);
    pivot.add(blade);

    var handle = new T.Mesh(new T.CylinderGeometry(0.026, 0.02, 0.13, 14), woodMat);
    handle.rotation.z = -Math.PI / 2;
    handle.position.set(0.34, 0.005, 0);
    pivot.add(handle);

    sw.userData.pivot = pivot;
    return sw;
  }

  // Realistic Miniature Screw-Bulb Lamp Holder
  function makeLamp(T, M) {
    var lamp = new T.Group();
    var bakeliteMat = M(0x232a32, { roughness: 0.45, metalness: 0.12 });
    var brassMat = M(0xd6aa42, { roughness: 0.24, metalness: 0.86 });

    // Circular base
    var base = new T.Mesh(new T.CylinderGeometry(0.20, 0.22, 0.055, 28), bakeliteMat);
    base.position.y = 0.0275;
    lamp.add(base);

    // Brass screw socket
    var socket = new T.Mesh(new T.CylinderGeometry(0.088, 0.098, 0.09, 24), brassMat);
    socket.position.y = 0.095;
    lamp.add(socket);

    var rim = new T.Mesh(new T.TorusGeometry(0.09, 0.01, 10, 24), brassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.14;
    lamp.add(rim);

    // Left and right brass binding posts on the base
    var postL = makeBindingPost(T, M, brassMat, 0xb82937);
    postL.position.set(-0.145, 0.055, 0);
    lamp.add(postL);

    var postR = makeBindingPost(T, M, brassMat, 0x1e64a8);
    postR.position.set(0.145, 0.055, 0);
    lamp.add(postR);

    // Glass bulb envelope
    var glassMat = M(0xfff4cc, {
      transparent: true,
      opacity: 0.36,
      roughness: 0.08,
      metalness: 0.05,
      emissive: 0xffaa22,
      emissiveIntensity: 0
    });
    var glass = new T.Mesh(new T.SphereGeometry(0.145, 28, 20), glassMat);
    glass.scale.set(0.92, 1.16, 0.92);
    glass.position.y = 0.29;
    lamp.add(glass);

    // Glass neck collar
    var neck = new T.Mesh(new T.CylinderGeometry(0.078, 0.082, 0.06, 20), glassMat);
    neck.position.y = 0.165;
    lamp.add(neck);

    // Internal glass stem & tungsten filament
    var stem = new T.Mesh(
      new T.CylinderGeometry(0.014, 0.022, 0.11, 10),
      M(0xdde8f0, { transparent: true, opacity: 0.55, roughness: 0.1 })
    );
    stem.position.y = 0.20;
    lamp.add(stem);

    var filamentMat = M(0xffd27d, { emissive: 0xff8800, emissiveIntensity: 0.1 });
    var filament = new T.Mesh(new T.TorusGeometry(0.036, 0.0055, 8, 24, Math.PI * 1.35), filamentMat);
    filament.rotation.z = -Math.PI * 0.175;
    filament.position.y = 0.285;
    lamp.add(filament);

    // Warm inner glow halo sphere
    var haloMat = M(0xffcf6e, {
      transparent: true,
      opacity: 0,
      roughness: 1,
      emissive: 0xffb732,
      emissiveIntensity: 1.2
    });
    var halo = new T.Mesh(new T.SphereGeometry(0.085, 16, 12), haloMat);
    halo.position.y = 0.29;
    lamp.add(halo);

    // Real point light to illuminate surrounding board & components
    var light = new T.PointLight(0xffcf70, 0, 1.8);
    light.position.set(0, 0.34, 0.05);
    lamp.add(light);

    lamp.userData.glass = glass;
    lamp.userData.filament = filament;
    lamp.userData.halo = halo;
    lamp.userData.light = light;
    return lamp;
  }

  LabKit({
    eyebrow: 'Class 7 · Physics · Electricity',
    title: 'Electric circuits',
    intro: 'Build a complete or broken circuit with a 3 V battery, switch and identical lamps. In series, lamps share one path. In parallel, every lamp is connected between the same two wires.',
    tab2: 'Investigate circuit arrangement',
    ctlTitle: 'Build an electric circuit',
    controls: [
      { id: 'arrangement', label: 'Circuit arrangement', options: [['series', 'Series'], ['parallel', 'Parallel']], value: 'series' },
      { id: 'lamps', label: 'Number of lamps', min: 1, max: 3, step: 1, value: 2, fmt: function (x) { return x + (x === 1 ? ' lamp' : ' lamps'); } },
      { id: 'switchState', label: 'Switch', options: [['closed', 'Closed'], ['open', 'Open']], value: 'closed' }
    ],
    calc: calc,
    readings: [
      ['Circuit status', function (v, c) { return c.status; }],
      ['Voltage per lamp', function (v, c) { return c.voltagePerLamp.toFixed(2) + ' V'; }],
      ['Circuit current', function (v, c) { return Math.round(c.current * 1000) + ' mA'; }],
      ['Lamps glowing', function (v, c) { return c.lampsOn + ' of ' + v.lamps; }]
    ],
    state: function (v, c) {
      if (!c.closed) return 'The open switch leaves a gap in the circuit. No current flows and all lamps are off.';
      return v.arrangement === 'series'
        ? 'The lamps share one path. Adding a lamp in series divides the voltage and makes each lamp dimmer.'
        : 'The lamps are all connected across the same two wires. Each lamp receives the full 3 V.';
    },
    equation: function (v, c) {
      if (!c.closed) return 'Open switch → broken circuit → I = 0';
      return v.arrangement === 'series'
        ? 'Series: I = 3 V ÷ (' + v.lamps + ' × 10 Ω) = ' + (c.current * 1000).toFixed(0) + ' mA'
        : 'Parallel: each lamp gets 3 V; I = ' + (c.current * 1000).toFixed(0) + ' mA';
    },
    insight: function (v, c) {
      if (!c.closed) return 'A circuit must form a <strong>closed loop</strong>. An open switch interrupts the loop.';
      return v.arrangement === 'series'
        ? 'In series there is only <strong>one path</strong>. A break anywhere stops current through every lamp.'
        : 'In parallel each lamp is between the <strong>same two rails</strong>. A break in one lamp branch does not stop the other branches.';
    },
    presets: {
      series: ['Two lamps in series', { arrangement: 'series', lamps: 2, switchState: 'closed' }],
      parallel: ['Two lamps in parallel', { arrangement: 'parallel', lamps: 2, switchState: 'closed' }],
      open: ['Open switch', { arrangement: 'series', lamps: 2, switchState: 'open' }]
    },
    task: 'Compare two lamps in series and parallel with the switch closed. Then open the switch.',
    columns: [
      ['Arrangement', function (v) { return v.arrangement; }],
      ['Lamps', function (v) { return v.lamps; }],
      ['Switch', function (v) { return v.switchState; }],
      ['Voltage/lamp', function (v, c) { return c.voltagePerLamp.toFixed(2) + ' V'; }],
      ['Current', function (v, c) { return Math.round(c.current * 1000) + ' mA'; }],
      ['Glowing', function (v, c) { return c.lampsOn; }]
    ],
    chart: ['Recorded lamps glowing', function (v, c) { return c.lampsOn; }, 3],
    prompt: 'How are the lamps physically joined in each arrangement? Which arrangement gives each lamp the full supply voltage?',
    aria: 'Realistic series and parallel electric circuit',
    hint: 'Tap a label to learn more. Drag to rotate the circuit.',
    scene: function (T, root, K) {
      var M = K.M;
      var boardY = -0.68;

      // 1. Realistic wooden lab workbench with beveled trim and rubber feet
      var woodMat = M(0x6e472b, { roughness: 0.62, metalness: 0.05 });
      var trimMat = M(0x4a2e1b, { roughness: 0.68, metalness: 0.05 });
      var board = new T.Mesh(new T.BoxGeometry(3.25, 0.09, 1.95), woodMat);
      board.position.y = boardY - 0.045;
      root.add(board);

      var trim = new T.Mesh(new T.BoxGeometry(3.29, 0.04, 1.99), trimMat);
      trim.position.y = boardY - 0.07;
      root.add(trim);

      // Rubber corner feet
      var footMat = M(0x1a1d21, { roughness: 0.85 });
      [[-1.48, -0.86], [1.48, -0.86], [-1.48, 0.86], [1.48, 0.86]].forEach(function (pos) {
        var foot = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 0.03, 14), footMat);
        foot.position.set(pos[0], boardY - 0.105, pos[1]);
        root.add(foot);
      });

      // 2. Battery Holder (left-back of workbench)
      var batX = -1.02;
      var batZ = -0.34;
      var holder = makeBatteryHolder(T, M);
      holder.position.set(batX, boardY, batZ);
      root.add(holder);

      // Exact terminal world coordinates on battery
      var batPosTerm = [batX + 0.46, boardY + 0.05, batZ + 0.14]; // Red (+)
      var batNegTerm = [batX - 0.46, boardY + 0.05, batZ - 0.14]; // Blue (-)

      // 3. Knife Switch (left-front of workbench)
      var swX = -0.96;
      var swZ = 0.44;
      var switchObj = makeKnifeSwitch(T, M);
      switchObj.position.set(swX, boardY, swZ);
      root.add(switchObj);

      var swLeftTerm = [swX - 0.21, boardY + 0.105, swZ];
      var swRightTerm = [swX + 0.21, boardY + 0.105, swZ];

      // 4. Three Miniature Lamps (mounted neatly on right half of workbench)
      var lamps = [];
      for (var l = 0; l < 3; l++) {
        var lamp = makeLamp(T, M);
        root.add(lamp);
        lamps.push(lamp);
      }

      function lampPositions(count) {
        if (count === 1) return [[0.62, 0.02]];
        if (count === 2) return [[0.22, -0.24], [0.92, 0.26]];
        return [[0.08, -0.36], [0.64, 0.02], [1.18, 0.40]];
      }

      var redColor = 0xc92a38;
      var blueColor = 0x1f6fb8;

      var seriesGroup = new T.Group();
      var parallelGroup = new T.Group();
      root.add(seriesGroup);
      root.add(parallelGroup);

      // Store flow curves per configuration for realistic electron/current dots
      var flowCurves = { series: {}, parallel: {} };

      // Build Series Wiring (n = 1, 2, 3) - every wire terminates squarely on brass posts
      for (var n = 1; n <= 3; n++) {
        var sg = new T.Group();
        sg.userData.count = n;
        var pts = lampPositions(n);
        var curves = [];

        // Battery (+) -> Switch Left
        var w1 = makeWire(T, [
          batPosTerm,
          [-0.56, boardY + 0.03, 0.02],
          [-1.24, boardY + 0.03, 0.26],
          swLeftTerm
        ], redColor, M);
        sg.add(w1);
        curves.push(w1.userData.curve);

        // Switch Right -> First Lamp Left Terminal
        var firstL = [pts[0][0] - 0.145, boardY + 0.105, pts[0][1]];
        var w2 = makeWire(T, [
          swRightTerm,
          [-0.48, boardY + 0.03, 0.44],
          [-0.25, boardY + 0.03, pts[0][1] + 0.16],
          firstL
        ], redColor, M);
        sg.add(w2);
        curves.push(w2.userData.curve);

        // Jumper wires between consecutive lamps in series
        for (var s = 0; s < pts.length - 1; s++) {
          var currR = [pts[s][0] + 0.145, boardY + 0.105, pts[s][1]];
          var nextL = [pts[s + 1][0] - 0.145, boardY + 0.105, pts[s + 1][1]];
          var midX = (currR[0] + nextL[0]) * 0.5;
          var midZ = (currR[2] + nextL[2]) * 0.5 + 0.14;
          var jumper = makeWire(T, [
            currR,
            [midX, boardY + 0.03, midZ],
            nextL
          ], redColor, M);
          sg.add(jumper);
          curves.push(jumper.userData.curve);
        }

        // Last Lamp Right Terminal -> Battery (-) along back rail
        var lastR = [pts[pts.length - 1][0] + 0.145, boardY + 0.105, pts[pts.length - 1][1]];
        var wReturn = makeWire(T, [
          lastR,
          [1.42, boardY + 0.03, pts[pts.length - 1][1]],
          [1.42, boardY + 0.03, -0.76],
          [-1.50, boardY + 0.03, -0.76],
          [-1.50, boardY + 0.03, -0.48],
          batNegTerm
        ], blueColor, M);
        sg.add(wReturn);
        curves.push(wReturn.userData.curve);

        flowCurves.series[n] = curves;
        seriesGroup.add(sg);
      }

      // Build Parallel Wiring (p = 1, 2, 3) - clean positive (front) and negative (back) bus rails
      for (var p = 1; p <= 3; p++) {
        var pg = new T.Group();
        pg.userData.count = p;
        var pPts = [
          [0.05, 0.02],
          [0.62, 0.02],
          [1.19, 0.02]
        ].slice(0, p);
        var pCurves = [];

        // Battery (+) -> Switch Left
        var pw1 = makeWire(T, [
          batPosTerm,
          [-0.56, boardY + 0.03, 0.02],
          [-1.24, boardY + 0.03, 0.26],
          swLeftTerm
        ], redColor, M);
        pg.add(pw1);
        pCurves.push(pw1.userData.curve);

        // Positive Bus Rail (front z = 0.56)
        var posRailZ = 0.56;
        var endRailX = pPts[pPts.length - 1][0] - 0.145;
        var pwRail = makeWire(T, [
          swRightTerm,
          [-0.45, boardY + 0.03, posRailZ],
          [endRailX, boardY + 0.03, posRailZ]
        ], redColor, M);
        pg.add(pwRail);
        pCurves.push(pwRail.userData.curve);

        // Negative Bus Rail (back z = -0.58)
        var negRailZ = -0.58;
        var startNegX = pPts[pPts.length - 1][0] + 0.145;
        var nwRail = makeWire(T, [
          [startNegX, boardY + 0.03, negRailZ],
          [-1.48, boardY + 0.03, negRailZ],
          [-1.50, boardY + 0.03, -0.48],
          batNegTerm
        ], blueColor, M);
        pg.add(nwRail);

        // Individual branch drops to each lamp
        pPts.forEach(function (pos) {
          var lTerm = [pos[0] - 0.145, boardY + 0.105, pos[1]];
          var rTerm = [pos[0] + 0.145, boardY + 0.105, pos[1]];

          var dropPos = makeWire(T, [
            [lTerm[0], boardY + 0.03, posRailZ],
            [lTerm[0], boardY + 0.03, 0.28],
            lTerm
          ], redColor, M, 0.019);
          pg.add(dropPos);
          pCurves.push(dropPos.userData.curve);

          var dropNeg = makeWire(T, [
            rTerm,
            [rTerm[0], boardY + 0.03, -0.28],
            [rTerm[0], boardY + 0.03, negRailZ]
          ], blueColor, M, 0.019);
          pg.add(dropNeg);
          pCurves.push(dropNeg.userData.curve);
        });

        pCurves.push(nwRail.userData.curve);
        flowCurves.parallel[p] = pCurves;
        parallelGroup.add(pg);
      }

      // Current flow indicator particles riding along the active wires
      var currentDots = [];
      for (var d = 0; d < 18; d++) {
        var dot = new T.Mesh(
          new T.SphereGeometry(0.022, 10, 8),
          M(0xffe066, { emissive: 0xffaa00, emissiveIntensity: 1.4 })
        );
        root.add(dot);
        currentDots.push(dot);
      }

      K.sceneInfo = {
        boardY: boardY,
        holder: holder,
        switchObj: switchObj,
        switchRef: switchObj.userData.pivot,
        lamps: lamps,
        seriesGroup: seriesGroup,
        parallelGroup: parallelGroup,
        flowCurves: flowCurves,
        currentDots: currentDots,
        lampPositions: lampPositions
      };
    },
    frame: function (t, v, c, K) {
      var info = K.sceneInfo;
      if (!info) return { title: c.status, size: 3.3 };

      var parallel = v.arrangement === 'parallel';

      // Smoothly animate knife switch blade
      var targetAngle = v.switchState === 'closed' ? 0 : 0.78;
      info.switchRef.rotation.z += (targetAngle - info.switchRef.rotation.z) * 0.25;

      // Toggle wiring harness matching arrangement & lamp count
      info.seriesGroup.children.forEach(function (g) {
        g.visible = !parallel && g.userData.count === v.lamps;
      });
      info.parallelGroup.children.forEach(function (g) {
        g.visible = parallel && g.userData.count === v.lamps;
      });

      // Position lamps neatly on the board
      var positions = parallel
        ? [[0.05, 0.02], [0.62, 0.02], [1.19, 0.02]]
        : info.lampPositions(v.lamps);

      info.lamps.forEach(function (lamp, i) {
        lamp.visible = i < v.lamps;
        if (lamp.visible) {
          lamp.position.set(positions[i][0], info.boardY, positions[i][1]);
        }
        var glow = c.closed ? c.brightness / 100 : 0;
        lamp.userData.glass.material.emissiveIntensity = glow ? 0.22 + glow * 2.4 : 0;
        lamp.userData.glass.material.opacity = 0.34 + glow * 0.45;
        lamp.userData.filament.material.emissiveIntensity = glow ? 0.4 + glow * 4.5 : 0;
        lamp.userData.halo.material.opacity = glow * 0.55;
        lamp.userData.light.intensity = glow * 2.2;
      });

      // Animate glowing current dots along active wire curves when circuit is closed
      var activeCurves = parallel
        ? info.flowCurves.parallel[v.lamps]
        : info.flowCurves.series[v.lamps];

      info.currentDots.forEach(function (dot, i) {
        if (!c.closed || !activeCurves || !activeCurves.length) {
          dot.visible = false;
          return;
        }
        dot.visible = true;
        var curveIdx = i % activeCurves.length;
        var curve = activeCurves[curveIdx];
        var speed = 0.22 + c.current * 0.35;
        var u = (t * speed + Math.floor(i / activeCurves.length) * 0.33 + curveIdx * 0.17) % 1;
        dot.position.copy(curve.getPointAt(u));
      });

      return {
        title: c.status + ' · ' + v.lamps + ' lamp' + (v.lamps === 1 ? '' : 's') + ' ' + v.arrangement,
        size: 3.3,
        labels: [
          { text: '3 V battery', obj: info.holder, side: 'L', info: 'Two 1.5 V AA cells in series supply 3 V to the circuit.' },
          { text: 'Switch: ' + v.switchState, obj: info.switchObj, side: 'L', info: 'Closed completes the loop; open creates a visible air gap.' },
          { text: v.lamps + ' lamp' + (v.lamps === 1 ? '' : 's') + ' · ' + v.arrangement, obj: info.lamps[0], side: 'R', info: parallel ? 'All lamps connect across the same positive and negative rails.' : 'All lamps are connected end-to-end on one continuous path.' }
        ]
      };
    }
  });

})();
