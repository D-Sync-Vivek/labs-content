/* Class 7 physics: compare heat conduction through solid materials. */
(function () {
  'use strict';

  var MATERIALS = {
    copper: ['Copper', 'good conductor', 1, 0xb86f43],
    aluminium: ['Aluminium', 'good conductor', 0.82, 0xb6c1cb],
    iron: ['Iron', 'conductor', 0.32, 0x697786],
    glass: ['Glass', 'poor conductor', 0.045, 0x79aabb],
    wood: ['Wood', 'insulator', 0.018, 0x9a7049]
  };
  var rows = [], sourceGlow;
  var HEAT_COLORS = { hot: 0xf05a36 };

  function heatFraction(materialKey, minutes, position) {
    var rate = MATERIALS[materialKey][2];
    var farEndResponse = 1 - Math.exp(-minutes * rate * 0.15);
    return farEndResponse * (1 - position * 0.38);
  }

  function calc(v) {
    var material = MATERIALS[v.material];
    var fraction = heatFraction(v.material, v.minutes, 1);
    return {
      material: material,
      fraction: fraction,
      heatAtEnd: Math.round(fraction * 100),
      minutes: v.minutes,
      warm: fraction > 0.55 ? 'Warm' : fraction > 0.15 ? 'Slightly warm' : 'Still cool'
    };
  }

  function tube(T, points, material, radius) {
    var curve = new T.CatmullRomCurve3(points.map(function (p) {
      return new T.Vector3(p[0], p[1], p[2] || 0);
    }));
    return new T.Mesh(new T.TubeGeometry(curve, 24, radius || 0.025, 8, false), material);
  }

  function setHeatColor(material, baseHex, amount, selected) {
    var base = new THREE.Color(baseHex);
    var hot = new THREE.Color(HEAT_COLORS.hot);
    base.lerp(hot, Math.min(0.58, amount * 0.58));
    material.color.copy(base);
    material.emissive.copy(hot).multiplyScalar(amount * (selected ? 0.62 : 0.28));
  }

  LabKit({
    eyebrow: 'Class 7 · Physics · Heat',
    title: 'Conduction of heat',
    intro: 'Heat energy moves through a solid from its hot end towards its cooler end. Compare how quickly heat travels along equal rods of copper, aluminium, iron, glass and wood. The relative values are illustrative, not measured temperatures.',
    tab2: 'Investigate materials',
    ctlTitle: 'Heat one end of the rods',
    controls: [
      { id: 'material', label: 'Material to investigate', options: Object.keys(MATERIALS).map(function (k) { return [k, MATERIALS[k][0]]; }), value: 'copper' },
      { id: 'minutes', label: 'Heating time', min: 0, max: 8, step: 1, value: 4, fmt: function (x) { return x + ' min'; } }
    ],
    calc: calc,
    readings: [
      ['Material', function (v, c) { return c.material[0]; }],
      ['Type', function (v, c) { return c.material[1]; }],
      ['Relative heat at far end', function (v, c) { return c.heatAtEnd + ' / 100'; }],
      ['Far end', function (v, c) { return c.warm; }]
    ],
    state: function (v, c) {
      return v.minutes === 0
        ? 'The rods have just started heating. No heat has reached their far ends yet.'
        : 'After ' + v.minutes + ' minutes, the ' + c.material[0].toLowerCase() + ' rod far end is ' + c.warm.toLowerCase() + ' in this illustrative model.';
    },
    equation: function (v, c) {
      return 'More heating time + better conductor → more heat reaches the far end';
    },
    insight: function (v, c) {
      return '<strong>Conduction</strong> transfers energy through particles in a solid. The particles vibrate and pass energy to nearby particles; in metals, mobile electrons also help transfer energy.';
    },
    presets: {
      copper: ['Copper · 4 min', { material: 'copper', minutes: 4 }],
      iron: ['Iron · 4 min', { material: 'iron', minutes: 4 }],
      glass: ['Glass · 4 min', { material: 'glass', minutes: 4 }],
      wood: ['Wood · 4 min', { material: 'wood', minutes: 4 }]
    },
    task: 'Keep heating time the same. Record copper, iron, glass and wood, then compare how much heat reaches the far end.',
    columns: [
      ['Material', function (v, c) { return c.material[0]; }],
      ['Type', function (v, c) { return c.material[1]; }],
      ['Heating time', function (v) { return v.minutes + ' min'; }],
      ['Heat at far end', function (v, c) { return c.heatAtEnd; }],
      ['Condition', function (v, c) { return c.warm; }]
    ],
    chart: ['Relative heat reaching the far end', function (v, c) { return c.heatAtEnd; }, 100],
    prompt: 'Which material transfers heat to the far end fastest? Which materials are poor conductors? Why are saucepan handles often made from wood or plastic?',
    aria: 'Five material samples held in a heat-conduction test bench',
    hint: 'Tap a material label to compare it. Heat moves from the heated plate along each sample.',
    scene: function (T, root, K) {
      var M = K.M;
      var chassis = M(0x465a70, { roughness: 0.38, metalness: 0.55 });
      var trim = M(0x8292a5, { roughness: 0.28, metalness: 0.72 });
      var ceramic = M(0xe4e9ef, { roughness: 0.34, metalness: 0.08 });
      var deck = new T.Mesh(new T.BoxGeometry(3.8, 0.12, 1.45), M(0x485c71, { roughness: 0.38, metalness: 0.5 }));
      deck.position.y = -0.91;
      root.add(deck);
      var lowerDeck = new T.Mesh(new T.BoxGeometry(3.62, 0.12, 1.28), chassis);
      lowerDeck.position.y = -1.035;
      root.add(lowerDeck);

      [-1.52, 1.52].forEach(function (x) {
        [-0.48, 0.48].forEach(function (z) {
          var foot = new T.Mesh(new T.BoxGeometry(0.24, 0.12, 0.2), M(0x182535, { roughness: 0.5, metalness: 0.35 }));
          foot.position.set(x, -1.15, z);
          root.add(foot);
        });
      });

      [-0.63, 0.63].forEach(function (z) {
        var rail = new T.Mesh(new T.BoxGeometry(3.48, 0.035, 0.045), trim);
        rail.position.set(0, -0.824, z);
        root.add(rail);
      });

      var rowYs = [0.58, 0.29, 0, -0.29, -0.58];
      var startX = -1.14;
      var endX = 0.88;
      var segments = 24;

      [-0.18, 0.18].forEach(function (x) {
        var upright = new T.Mesh(new T.BoxGeometry(0.075, 1.48, 0.09), chassis);
        upright.position.set(x, -0.09, -0.16);
        root.add(upright);
      });

      var heater = new T.Group();
      heater.position.set(-1.34, 0, 0);
      root.add(heater);
      var heaterBody = new T.Mesh(new T.BoxGeometry(0.42, 1.66, 0.72), chassis);
      heater.add(heaterBody);
      var hotPlateMaterial = M(0x9c4938, { roughness: 0.27, metalness: 0.48, emissive: 0x541708, emissiveIntensity: 0.55 });
      var hotPlate = new T.Mesh(new T.BoxGeometry(0.075, 1.52, 0.57), hotPlateMaterial);
      hotPlate.position.x = 0.225;
      heater.add(hotPlate);
      var heaterFace = new T.Mesh(new T.BoxGeometry(0.025, 1.36, 0.5), M(0xc16a43, { roughness: 0.32, metalness: 0.64 }));
      heaterFace.position.set(0.27, 0, 0);
      heater.add(heaterFace);
      rowYs.forEach(function (y) {
        var contact = new T.Mesh(new T.CylinderGeometry(0.105, 0.105, 0.055, 24), M(0xd38c55, { roughness: 0.22, metalness: 0.8 }));
        contact.rotation.z = Math.PI / 2;
        contact.position.set(0.31, y, 0);
        heater.add(contact);
      });
      sourceGlow = new T.PointLight(0xff713b, 1.4, 2.2);
      sourceGlow.position.set(0.02, -0.44, 0.25);
      heater.add(sourceGlow);

      var sensorRail = new T.Mesh(new T.BoxGeometry(0.18, 1.62, 0.58), chassis);
      sensorRail.position.set(1.09, 0, -0.16);
      root.add(sensorRail);
      var railCap = new T.Mesh(new T.BoxGeometry(0.22, 0.08, 0.65), trim);
      railCap.position.set(1.09, 0.84, -0.16);
      root.add(railCap);
      var sensorBase = new T.Mesh(new T.BoxGeometry(0.22, 0.08, 0.65), trim);
      sensorBase.position.set(1.09, -0.84, -0.16);
      root.add(sensorBase);

      Object.keys(MATERIALS).forEach(function (key, rowIndex) {
        var group = new T.Group();
        group.position.y = rowYs[rowIndex];
        root.add(group);

        var radius = 0.067;
        var isGlass = key === 'glass';
        var isMetal = key === 'copper' || key === 'aluminium' || key === 'iron';
        var pieces = [];
        var pieceCount = isGlass ? 1 : segments;
        var pieceStep = (endX - startX) / pieceCount;
        for (var i = 0; i < pieceCount; i++) {
          var rodMaterial = M(MATERIALS[key][3], {
            roughness: isGlass ? 0.12 : key === 'wood' ? 0.64 : 0.27,
            metalness: isMetal ? 0.78 : 0.04,
            transparent: isGlass,
            opacity: isGlass ? 0.58 : 1,
            emissive: 0x000000
          });
          var segment = new T.Mesh(new T.CylinderGeometry(radius, radius, pieceStep + 0.003, 24), rodMaterial);
          segment.rotation.z = Math.PI / 2;
          segment.position.set(startX + (i + 0.5) * pieceStep, 0, 0);
          group.add(segment);
          pieces.push({ mesh: segment, material: rodMaterial, index: i });
        }

        var collarMaterial = M(key === 'copper' ? 0xe7a461 : 0xb9c5d0, { roughness: 0.24, metalness: 0.82 });
        [startX + 0.11, endX - 0.11].forEach(function (x) {
          var collar = new T.Mesh(new T.TorusGeometry(radius * 0.94, 0.012, 8, 24), collarMaterial);
          collar.rotation.y = Math.PI / 2;
          collar.position.set(x, 0, 0);
          group.add(collar);
        });

        if (key === 'wood') {
          [-0.023, 0.023].forEach(function (y) {
            var grain = tube(T, [
              [startX + 0.16, y, 0.058],
              [startX + 0.72, y + 0.006, 0.062],
              [startX + 1.34, y - 0.004, 0.062],
              [endX - 0.12, y, 0.058]
            ], M(0x684323, { roughness: 0.7 }), 0.004);
            group.add(grain);
          });
        }
        if (isGlass) {
          [-0.027, 0.027].forEach(function (y) {
            var glint = tube(T, [[startX + 0.12, y, 0.052], [0, y, 0.062], [endX - 0.12, y, 0.052]],
              M(0xd8f7ff, { roughness: 0.12, transparent: true, opacity: 0.66 }), 0.006);
            group.add(glint);
          });
        }

        var clampMaterial = M(0x35485d, { roughness: 0.32, metalness: 0.62 });
        [-0.18, 0.18].forEach(function (x) {
          var clamp = new T.Mesh(new T.BoxGeometry(0.12, 0.11, 0.22), clampMaterial);
          clamp.position.set(x, -0.095, 0);
          group.add(clamp);
          var saddle = new T.Mesh(new T.BoxGeometry(0.17, 0.035, 0.25), ceramic);
          saddle.position.set(x, -0.056, 0);
          group.add(saddle);
        });

        var sensorMaterial = M(0x4c83a5, { roughness: 0.25, metalness: 0.18, emissive: 0x000000 });
        var sensor = new T.Mesh(new T.SphereGeometry(0.078, 20, 16), sensorMaterial);
        sensor.position.set(endX + 0.055, 0, 0);
        group.add(sensor);
        var sensorRing = new T.Mesh(new T.TorusGeometry(0.086, 0.012, 8, 24), trim);
        sensorRing.position.copy(sensor.position);
        group.add(sensorRing);

        var labelAnchor = new T.Object3D();
        labelAnchor.position.set(endX + 0.055, 0.02, 0.08);
        group.add(labelAnchor);

        var dots = [];
        for (var d = 0; d < 3; d++) {
          var dotMaterial = M(0xffc45b, { emissive: 0xff6d20, emissiveIntensity: 1.4 });
          var dot = new T.Mesh(new T.SphereGeometry(0.027, 14, 12), dotMaterial);
          group.add(dot);
          dots.push(dot);
        }

        rows.push({ key: key, group: group, pieces: pieces, sensor: sensor, dots: dots, label: labelAnchor });
      });

      var sourceLabel = new T.Object3D();
      sourceLabel.position.set(-1.06, 0.8, 0.08);
      root.add(sourceLabel);
      K.sourceLabel = sourceLabel;
      K.heatRange = { startX: startX, endX: endX, length: endX - startX };
    },
    frame: function (t, v, c, K) {
      var range = K.heatRange;
      var materialLabels = [];
      rows.forEach(function (row) {
        var selected = row.key === v.material;
        row.group.position.z = selected ? 0.1 : 0;
        row.pieces.forEach(function (piece) {
          var distance = row.pieces.length > 1 ? piece.index / (row.pieces.length - 1) : 1;
          var amount = heatFraction(row.key, v.minutes, distance);
          setHeatColor(piece.material, MATERIALS[row.key][3], amount, selected);
        });
        var farEndHeat = heatFraction(row.key, v.minutes, 1);
        row.sensor.material.color.setHex(farEndHeat > 0.45 ? 0xe75a37 : farEndHeat > 0.14 ? 0xe8a04a : 0x4c83a5);
        row.sensor.material.emissive.setHex(farEndHeat > 0.14 ? 0x9b3014 : 0x000000);
        row.sensor.scale.setScalar(selected ? 1.2 : 1);
        row.dots.forEach(function (dot, i) {
          var rate = MATERIALS[row.key][2];
          var reach = Math.min(0.96, (1 - Math.exp(-v.minutes * rate * 0.15)) * 1.35);
          var progress = v.minutes === 0 ? -1 : ((t * rate * 0.38 + i / row.dots.length) % 1) * reach;
          dot.visible = progress >= 0;
          if (dot.visible) dot.position.set(range.startX + progress * range.length, 0.012, 0.078);
          dot.scale.setScalar(selected ? 1.2 : 0.9);
        });
        materialLabels.push({
          text: MATERIALS[row.key][0] + (selected ? ' · selected' : ''),
          obj: row.label,
          side: 'R',
          info: MATERIALS[row.key][1] + '. Heat conducts through this solid from the hot end towards the cool end.'
        });
      });
      sourceGlow.intensity = 0.7 + 0.4 * (0.5 + 0.5 * Math.sin(t * 3));

      return {
        title: 'Five-material conduction test bench · ' + v.minutes + ' min',
        size: 4.15,
        labels: [{ text: 'Heated copper plate', obj: K.sourceLabel, side: 'L', info: 'The heated plate touches one end of all five equal samples. Energy flows from this hot end towards each cool end.' }]
          .concat(materialLabels)
      };
    }
  });
})();
