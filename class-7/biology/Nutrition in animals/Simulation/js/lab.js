/* Nutrition in Animals (NCERT Class 7): High-Detail 3D Alimentary Canal with Peristalsis, Ruminant 4-Chamber Stomach, and Amoeba Pseudopodia */
(function () {
  'use strict';

  var SYSTEM_MODE = {
    human: ['1. Human Digestive System (Alimentary Canal)', 'Buccal Cavity → Stomach → Small & Large Intestine', '360° Human Alimentary Canal'],
    ruminant: ['2. Grass-Eating Ruminant (Cow 4-Chamber Stomach)', 'Rumen · Reticulum · Omasum · Abomasum', 'Cud Chewing (Rumination)'],
    amoeba: ['3. Amoeba (Pseudopodia & Food Vacuole)', 'Pseudopodia Engulfing → Food Vacuole', 'Single-Cell Digestion']
  };

  var MEAL_TYPE = {
    balanced: ['Roti-Dal-Ghee Meal (Carbs + Protein + Fat)', 1.0, 1.0],
    starchy: ['Bread / Rice Meal (Saliva Starch Breakdown)', 1.2, 0.9],
    grass: ['Raw Cellulose Grass (Ruminant Specialty)', 0.14, 1.15]
  };

  function calc(v) {
    var sys = SYSTEM_MODE[v.system];
    var meal = MEAL_TYPE[v.meal];
    var enz = v.enzyme / 100;
    var isGrassHuman = v.system === 'human' && v.meal === 'grass';
    var eff = isGrassHuman ? 12 : Math.min(100, Math.round(meal[1] * (0.35 + enz * 0.65) * 100));
    var absorbed = Math.round(eff * 0.92);
    var p = v.stage;
    var step = p < 18 ? '1. Ingestion (Mouth / Engulfing)'
      : p < 55 ? '2. Digestion (Enzymes & Acids)'
      : p < 80 ? '3. Absorption (Villi / Cytoplasm)'
      : p < 93 ? '4. Assimilation (Energy & Growth)'
      : '5. Egestion (Waste Removal)';

    return {
      organSummary: sys[1],
      modeTitle: sys[2],
      eff: eff,
      absorbed: absorbed,
      step: step,
      isGrassHuman: isGrassHuman
    };
  }

  var humanGroup, ruminantGroup, amoebaGroup;
  var foodBolus, esoMesh, stomachMesh, liverMesh, gallBladder, pancreasMesh, siMesh, liMesh;
  var cowBody, rumenMesh, reticulumMesh, omasumMesh, abomasumMesh;
  var amoebaGeo, amoebaBasePos, amoebaMesh, nucleusMesh, foodVacuole;
  var nutrientDots = [], enzymeDots = [];
  var a1, a2, a3, a4, legendBox;

  // High-detail procedural tissue texture (vascular veins + mucosal folds)
  function createTissueTexture(T, baseHex, veinHex, repeatX, repeatY) {
    var w = 512, h = 512;
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);

    // Soft organic mottling
    for (var i = 0; i < 420; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(60,10,15,0.09)';
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 6 + Math.random() * 18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine capillary / fold lines
    ctx.strokeStyle = veinHex;
    ctx.lineWidth = 1.4;
    for (var j = 0; j < 70; j++) {
      ctx.beginPath();
      var x = Math.random() * w, y = Math.random() * h;
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + 25, y + 15, x - 20, y + 40, x + 15, y + 65);
      ctx.stroke();
    }

    var tex = new T.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repeatX || 3, repeatY || 3);
    return tex;
  }

  function ensureLegend() {
    var host = document.getElementById('rp3');
    if (!host || document.getElementById('nutriLegend')) return;
    legendBox = document.createElement('div');
    legendBox.id = 'nutriLegend';
    legendBox.style.cssText = 'position:absolute;left:10px;bottom:62px;z-index:4;background:rgba(10,26,48,0.88);border:1px solid rgba(255,255,255,0.22);border-radius:10px;padding:7px 10px;color:#fff;font:600 12px/1.45 system-ui;pointer-events:none;backdrop-filter:blur(4px);';
    host.appendChild(legendBox);
  }

  LabKit({
    eyebrow: 'Class 7 · Biology · Nutrition in Animals',
    title: 'Nutrition in animals (Realistic 3D Digestive Lab)',
    intro: 'Watch how food travels and breaks down in <b>5 steps (Ingestion → Digestion → Absorption → Assimilation → Egestion)</b>. Rotate 360° around a <b>Human Alimentary Canal</b> with live peristalsis, a <b>Cow’s 4-Chamber Ruminant Stomach</b>, and a live morphing <b>Amoeba</b>.',
    tab2: 'Compare digestive systems',
    ctlTitle: 'Organism & Digestion Controls',
    controls: [
      { id: 'system', label: 'Organism Model', options: Object.keys(SYSTEM_MODE).map(function (k) { return [k, SYSTEM_MODE[k][0]]; }), value: 'human' },
      { id: 'meal', label: 'Food / Diet Type', options: Object.keys(MEAL_TYPE).map(function (k) { return [k, MEAL_TYPE[k][0]]; }), value: 'balanced' },
      { id: 'stage', label: 'Step-by-Step Food Journey', min: 0, max: 100, step: 1, value: 42, fmt: function (x) { return x + '% along tract'; } },
      { id: 'enzyme', label: 'Digestive Juices & Enzymes', min: 10, max: 100, step: 5, value: 85, fmt: function (x) { return x + '%'; } }
    ],
    calc: calc,
    readings: [
      ['Current stage', function (v, c) { return c.step; }],
      ['Digestion efficiency', function (v, c) { return c.eff + '%'; }],
      ['Nutrients absorbed', function (v, c) { return c.absorbed + '%'; }],
      ['Active system', function (v, c) { return c.modeTitle; }]
    ],
    state: function (v, c) {
      if (c.isGrassHuman) return 'Humans lack cellulose-digesting bacteria in a rumen — raw grass cannot be digested!';
      if (v.system === 'ruminant') return 'Cow swallows grass into the Rumen → bacteria form Cud → Cud returns to mouth for chewing → digested in Abomasum.';
      if (v.system === 'amoeba') return 'Amoeba stretches pseudopodia around food → traps it in a Food Vacuole → enzymes digest it inside the cell.';
      return 'Saliva starts starch digestion in mouth → Stomach acid & juices digest proteins → Liver bile & Pancreas complete digestion in Small Intestine.';
    },
    equation: function () {
      return 'Complex Food (Gold Bolus) ──(Digestive Juices & Enzymes: Green)──▶ Simple Soluble Nutrients (Cyan-Blue)';
    },
    insight: function (v) {
      return v.system === 'human'
        ? '<strong>Why Small Intestine is Coiled (6 m):</strong> Its huge length and thousands of finger-like <strong>villi</strong> give maximum surface area to absorb digested nutrients into the bloodstream.'
        : v.system === 'ruminant'
        ? '<strong>Rumination (Jugali):</strong> Grass is rich in tough <strong>cellulose</strong>. Rumen bacteria partially ferment it into <em>cud</em>, which comes back to the mouth to be chewed thoroughly.'
        : '<strong>No Mouth, No Stomach:</strong> <strong>Amoeba</strong> constantly changes shape using <strong>pseudopodia</strong> to engulf food particles into a temporary <strong>food vacuole</strong>.';
    },
    presets: {
      human: ['Human: Complete Digestion', { system: 'human', meal: 'balanced', stage: 54, enzyme: 90 }],
      humanGrass: ['Human Eating Grass (Cellulose limit)', { system: 'human', meal: 'grass', stage: 60, enzyme: 85 }],
      cowRumen: ['Cow: Ruminant Cud Chewing', { system: 'ruminant', meal: 'grass', stage: 44, enzyme: 90 }],
      amoebaVacuole: ['Amoeba: Pseudopodia & Food Vacuole', { system: 'amoeba', meal: 'balanced', stage: 48, enzyme: 85 }]
    },
    task: 'Compare "Human: Complete Digestion" with "Cow: Ruminant Cud Chewing" and "Amoeba: Pseudopodia & Food Vacuole" across the 5 nutrition steps.',
    columns: [
      ['Organism', function (v) { return v.system === 'human' ? 'Human' : v.system === 'ruminant' ? 'Cow (Ruminant)' : 'Amoeba'; }],
      ['Diet', function (v) { return v.meal === 'balanced' ? 'Balanced Meal' : v.meal === 'starchy' ? 'Starchy Meal' : 'Cellulose Grass'; }],
      ['Juices', function (v) { return v.enzyme + '%'; }],
      ['Digestion', function (v, c) { return c.eff + '%'; }],
      ['Absorbed', function (v, c) { return c.absorbed + '%'; }]
    ],
    chart: ['Nutrient absorption efficiency (%)', function (v, c) { return c.absorbed; }, 100],
    prompt: 'Explain the role of <strong>Saliva, Liver (Bile), Pancreas, and Villi</strong> in human digestion. How does a <strong>cow</strong> digest grass, and how does an <strong>Amoeba</strong> feed?',
    aria: 'Realistic 3D models of human digestive system, cow ruminant stomach, and amoeba pseudopodia digestion',

    scene: function (T, root, K) {
      var M = K.M;
      ensureLegend();

      var mucosaTex = createTissueTexture(T, '#e57373', 'rgba(136,14,79,0.22)', 4, 4);
      var liverTex = createTissueTexture(T, '#7f241e', 'rgba(45,8,8,0.28)', 3, 2);
      var colonTex = createTissueTexture(T, '#d87a6b', 'rgba(120,40,35,0.25)', 6, 2);
      var rumenTex = createTissueTexture(T, '#c97b63', 'rgba(85,35,25,0.28)', 5, 4);

      // =========================================================
      // 1. REALISTIC HUMAN BODY SILHOUETTE + ALIMENTARY CANAL
      // =========================================================
      humanGroup = new T.Group();
      root.add(humanGroup);

      // Translucent Glass-like Human Head, Neck & Torso Shell for anatomical scale
      var bodyMat = new T.MeshPhysicalMaterial({
        color: 0x90caf9, roughness: 0.25, metalness: 0.05,
        transparent: true, opacity: 0.14, depthWrite: false, side: T.DoubleSide
      });
      var headShell = new T.Mesh(new T.SphereGeometry(0.21, 28, 22), bodyMat);
      headShell.scale.set(0.88, 1.15, 0.95);
      headShell.position.set(0, 0.95, 0.02);
      humanGroup.add(headShell);

      var neckShell = new T.Mesh(new T.CylinderGeometry(0.095, 0.11, 0.18, 20), bodyMat);
      neckShell.position.set(0, 0.72, 0.0);
      humanGroup.add(neckShell);

      var torsoShell = new T.Mesh(new T.CylinderGeometry(0.36, 0.31, 1.32, 32, 1, true), bodyMat);
      torsoShell.scale.set(1.12, 1.0, 0.68);
      torsoShell.position.set(0, -0.02, 0.01);
      humanGroup.add(torsoShell);

      // Buccal Cavity (Mouth) + Tongue + 3 Pairs of Salivary Glands
      var mouthCavity = new T.Mesh(new T.SphereGeometry(0.085, 20, 16), M(0xef5350, {
        transparent: true, opacity: 0.52, depthWrite: false, side: T.DoubleSide
      }));
      mouthCavity.scale.set(0.95, 0.72, 1.35);
      mouthCavity.position.set(0, 0.89, 0.11);
      humanGroup.add(mouthCavity);

      var tongue = new T.Mesh(new T.SphereGeometry(0.052, 16, 12), M(0xd32f2f, { roughness: 0.4 }));
      tongue.scale.set(0.85, 0.42, 1.45);
      tongue.position.set(0, 0.86, 0.12);
      humanGroup.add(tongue);

      [-1, 1].forEach(function (side) {
        var parotid = new T.Mesh(new T.SphereGeometry(0.036, 14, 12), M(0xffe082, { roughness: 0.3 }));
        parotid.scale.set(0.7, 1.25, 0.9);
        parotid.position.set(side * 0.11, 0.89, 0.04);
        humanGroup.add(parotid);

        var submand = new T.Mesh(new T.SphereGeometry(0.028, 12, 10), M(0xffd54f, { roughness: 0.3 }));
        submand.position.set(side * 0.065, 0.81, 0.09);
        humanGroup.add(submand);
      });

      // Esophagus (Muscular Food Pipe)
      var esoCurve = new T.CatmullRomCurve3([
        new T.Vector3(0, 0.86, 0.04),
        new T.Vector3(0, 0.72, -0.01),
        new T.Vector3(0, 0.54, -0.01),
        new T.Vector3(0.02, 0.39, 0.0)
      ]);
      esoMesh = new T.Mesh(new T.TubeGeometry(esoCurve, 32, 0.028, 18, false), M(0xf06292, {
        map: mucosaTex, transparent: true, opacity: 0.55, depthWrite: false, roughness: 0.3
      }));
      humanGroup.add(esoMesh);

      // Anatomical J-Shaped Stomach (Lathe/Variable-radius sculpted pouch)
      var stomPts = [];
      for (var st = 0; st <= 24; st++) {
        var u = st / 24;
        var sx = 0.02 + Math.sin(u * Math.PI * 0.92) * 0.16;
        var sy = 0.39 - u * 0.29;
        var sz = Math.sin(u * Math.PI) * 0.045;
        stomPts.push(new T.Vector3(sx, sy, sz));
      }
      var stomCurve = new T.CatmullRomCurve3(stomPts);
      var stomGeo = new T.TubeGeometry(stomCurve, 36, 0.092, 24, false);
      // Sculpt fundus (upper bulge) and pylorus (narrow exit)
      var sPos = stomGeo.attributes.position;
      for (var k = 0; k < sPos.count; k++) {
        var vy = sPos.getY(k);
        var vx = sPos.getX(k);
        var vz = sPos.getZ(k);
        var tY = Math.max(0, Math.min(1, (0.39 - vy) / 0.29));
        var bulge = tY < 0.2 ? 0.55 + tY * 3.0 : tY < 0.65 ? 1.18 : 1.18 - (tY - 0.65) * 1.85;
        var cx = 0.02 + Math.sin(tY * Math.PI * 0.92) * 0.16;
        sPos.setX(k, cx + (vx - cx) * bulge);
        sPos.setZ(k, vz * bulge * 0.85);
      }
      stomGeo.computeVertexNormals();
      stomachMesh = new T.Mesh(stomGeo, M(0xec407a, {
        map: mucosaTex, bumpMap: mucosaTex, bumpScale: 0.006,
        transparent: true, opacity: 0.48, depthWrite: false, roughness: 0.28, side: T.DoubleSide
      }));
      humanGroup.add(stomachMesh);

      // Multi-Lobed Anatomical Liver + Pear-shaped Green Gallbladder + Bile Duct
      liverMesh = new T.Group();
      var rightLobe = new T.Mesh(new T.SphereGeometry(0.19, 28, 22), M(0x7f241e, {
        map: liverTex, roughness: 0.28, transparent: true, opacity: 0.82
      }));
      rightLobe.scale.set(1.15, 0.72, 0.78);
      rightLobe.rotation.z = -0.25;
      rightLobe.position.set(-0.15, 0.34, 0.04);
      liverMesh.add(rightLobe);

      var leftLobe = new T.Mesh(new T.SphereGeometry(0.13, 24, 18), M(0x8e2b24, {
        map: liverTex, roughness: 0.28, transparent: true, opacity: 0.82
      }));
      leftLobe.scale.set(1.35, 0.48, 0.62);
      leftLobe.rotation.z = -0.18;
      leftLobe.position.set(-0.02, 0.37, 0.05);
      liverMesh.add(leftLobe);
      humanGroup.add(liverMesh);

      gallBladder = new T.Mesh(new T.SphereGeometry(0.032, 16, 14), M(0x2e7d32, { roughness: 0.22 }));
      gallBladder.scale.set(0.75, 1.55, 0.75);
      gallBladder.rotation.z = 0.35;
      gallBladder.position.set(-0.11, 0.23, 0.08);
      humanGroup.add(gallBladder);

      // Leaf-Shaped Pancreas + Duodenum C-loop
      pancreasMesh = new T.Mesh(new T.SphereGeometry(0.045, 18, 14), M(0xffb74d, {
        map: mucosaTex, roughness: 0.35
      }));
      pancreasMesh.scale.set(2.9, 0.58, 0.55);
      pancreasMesh.rotation.z = 0.14;
      pancreasMesh.position.set(0.06, 0.09, -0.02);
      humanGroup.add(pancreasMesh);

      // Coiled Small Intestine (Dense natural loops inside abdominal frame)
      var siPts = [];
      for (var s = 0; s <= 90; s++) {
        var uS = s / 90;
        var sy = 0.06 - uS * 0.46;
        var sx = Math.sin(uS * Math.PI * 11) * 0.155 + Math.cos(uS * Math.PI * 5) * 0.03;
        var sz = Math.cos(uS * Math.PI * 9) * 0.075;
        siPts.push(new T.Vector3(sx, sy, sz));
      }
      var siCurve = new T.CatmullRomCurve3(siPts);
      siMesh = new T.Mesh(new T.TubeGeometry(siCurve, 120, 0.028, 16, false), M(0xff8a80, {
        map: mucosaTex, transparent: true, opacity: 0.58, depthWrite: false, roughness: 0.28
      }));
      humanGroup.add(siMesh);

      // Segmented Large Intestine (Haustra pouches along Ascending, Transverse, Descending Colon + Rectum)
      var liCurve = new T.CatmullRomCurve3([
        new T.Vector3(-0.22, -0.42, 0.02),
        new T.Vector3(-0.24, -0.18, 0.03),
        new T.Vector3(-0.22, 0.03, 0.03),
        new T.Vector3(0.0, 0.05, 0.05),
        new T.Vector3(0.22, 0.03, 0.03),
        new T.Vector3(0.24, -0.22, 0.03),
        new T.Vector3(0.21, -0.45, 0.02),
        new T.Vector3(0.04, -0.56, 0.0),
        new T.Vector3(0.0, -0.72, -0.01)
      ]);
      var liGeo = new T.TubeGeometry(liCurve, 80, 0.052, 20, false);
      var lPos = liGeo.attributes.position;
      for (var m = 0; m < lPos.count; m++) {
        var lx = lPos.getX(m), ly = lPos.getY(m), lz = lPos.getZ(m);
        var ripple = 1.0 + 0.12 * Math.sin((lx + ly) * 58.0);
        lPos.setX(m, lx * (0.96 + 0.04 * ripple));
        lPos.setZ(m, lz * ripple);
      }
      liGeo.computeVertexNormals();
      liMesh = new T.Mesh(liGeo, M(0xd87a6b, {
        map: colonTex, bumpMap: colonTex, bumpScale: 0.005,
        transparent: true, opacity: 0.46, depthWrite: false, roughness: 0.34
      }));
      humanGroup.add(liMesh);

      // =========================================================
      // 2. REALISTIC COW SILHOUETTE + 4-CHAMBER RUMINANT STOMACH
      // =========================================================
      ruminantGroup = new T.Group();
      root.add(ruminantGroup);

      // Translucent Cow Trunk + Neck + Head Outline so student sees organ placement
      var cowTrunk = new T.Mesh(new T.CylinderGeometry(0.44, 0.42, 1.38, 32, 1, true), bodyMat);
      cowTrunk.rotation.z = Math.PI / 2;
      cowTrunk.scale.set(1.05, 1.0, 0.78);
      cowTrunk.position.set(0.08, 0.02, 0.0);
      ruminantGroup.add(cowTrunk);

      var cowNeck = new T.Mesh(new T.CylinderGeometry(0.18, 0.28, 0.56, 24), bodyMat);
      cowNeck.rotation.z = 0.78;
      cowNeck.position.set(-0.66, 0.34, 0.0);
      ruminantGroup.add(cowNeck);

      var cowHead = new T.Mesh(new T.SphereGeometry(0.20, 24, 18), bodyMat);
      cowHead.scale.set(1.45, 0.85, 0.82);
      cowHead.rotation.z = 0.25;
      cowHead.position.set(-0.92, 0.54, 0.0);
      ruminantGroup.add(cowHead);

      var rumMat = M(0xd9826c, {
        map: rumenTex, bumpMap: rumenTex, bumpScale: 0.006,
        transparent: true, opacity: 0.46, depthWrite: false, roughness: 0.32, side: T.DoubleSide
      });

      // Two-way Esophagus (Mouth <-> Rumen for Cud Chewing)
      var cowEso = new T.CatmullRomCurve3([
        new T.Vector3(-0.92, 0.52, 0.0),
        new T.Vector3(-0.58, 0.34, 0.0),
        new T.Vector3(-0.22, 0.20, 0.0)
      ]);
      ruminantGroup.add(new T.Mesh(new T.TubeGeometry(cowEso, 28, 0.036, 16, false), rumMat));

      // Chamber 1: Massive Rumen (Dorsal + Ventral sacs)
      rumenMesh = new T.Mesh(new T.SphereGeometry(0.35, 36, 28), rumMat);
      rumenMesh.scale.set(1.32, 0.94, 0.86);
      rumenMesh.position.set(0.16, 0.12, -0.04);
      ruminantGroup.add(rumenMesh);

      // Chamber 2: Honeycomb Reticulum
      reticulumMesh = new T.Mesh(new T.SphereGeometry(0.16, 26, 20), M(0xe57373, {
        map: rumenTex, transparent: true, opacity: 0.52, depthWrite: false
      }));
      reticulumMesh.position.set(-0.25, -0.02, 0.08);
      ruminantGroup.add(reticulumMesh);

      // Chamber 3: Manyplies Omasum
      omasumMesh = new T.Mesh(new T.SphereGeometry(0.145, 26, 20), M(0xff8a65, {
        map: mucosaTex, transparent: true, opacity: 0.54, depthWrite: false
      }));
      omasumMesh.position.set(-0.02, -0.14, 0.13);
      ruminantGroup.add(omasumMesh);

      // Chamber 4: True Stomach Abomasum + Intestine start
      var aboCurve = new T.CatmullRomCurve3([
        new T.Vector3(0.05, -0.18, 0.11),
        new T.Vector3(0.28, -0.30, 0.07),
        new T.Vector3(0.62, -0.32, 0.01)
      ]);
      abomasumMesh = new T.Mesh(new T.TubeGeometry(aboCurve, 26, 0.088, 18, false), rumMat);
      ruminantGroup.add(abomasumMesh);

      // =========================================================
      // 3. LIVE MORPHING AMOEBA WITH PSEUDOPODIA & CYTOPLASM
      // =========================================================
      amoebaGroup = new T.Group();
      root.add(amoebaGroup);

      amoebaGeo = new T.SphereGeometry(0.56, 56, 42);
      amoebaBasePos = new Float32Array(amoebaGeo.attributes.position.array);
      amoebaMesh = new T.Mesh(amoebaGeo, new T.MeshPhysicalMaterial({
        color: 0x4dd0e1, roughness: 0.16, metalness: 0.02,
        transparent: true, opacity: 0.36, depthWrite: false, side: T.DoubleSide
      }));
      amoebaGroup.add(amoebaMesh);

      // Granular Endoplasm + Dark Red Nucleus + Contractile Vacuole
      nucleusMesh = new T.Mesh(new T.SphereGeometry(0.11, 24, 18), M(0xc62828, {
        map: mucosaTex, roughness: 0.35
      }));
      nucleusMesh.scale.set(1.15, 0.62, 0.95);
      nucleusMesh.position.set(-0.20, 0.01, -0.12);
      amoebaGroup.add(nucleusMesh);

      var contVac = new T.Mesh(new T.SphereGeometry(0.075, 18, 16), M(0xe0f7fa, {
        transparent: true, opacity: 0.65
      }));
      contVac.position.set(-0.24, 0.02, 0.16);
      amoebaGroup.add(contVac);

      foodVacuole = new T.Mesh(new T.SphereGeometry(0.13, 24, 18), M(0xfff59d, {
        transparent: true, opacity: 0.45, depthWrite: false
      }));
      amoebaGroup.add(foodVacuole);

      // =========================================================
      // FOOD BOLUS + DIGESTIVE JUICES (GREEN) + NUTRIENTS (CYAN)
      // =========================================================
      foodBolus = new T.Mesh(new T.SphereGeometry(0.044, 18, 16), new T.MeshStandardMaterial({
        color: 0xffca28, emissive: 0xff8f00, emissiveIntensity: 0.35, roughness: 0.3
      }));
      root.add(foodBolus);

      for (var i = 0; i < 18; i++) {
        var nd = new T.Mesh(new T.SphereGeometry(0.014, 10, 8), new T.MeshBasicMaterial({ color: 0x00e5ff }));
        root.add(nd); nutrientDots.push(nd);

        var ed = new T.Mesh(new T.SphereGeometry(0.013, 8, 8), new T.MeshBasicMaterial({ color: 0x76ff03 }));
        root.add(ed); enzymeDots.push(ed);
      }

      a1 = new T.Object3D(); root.add(a1);
      a2 = new T.Object3D(); root.add(a2);
      a3 = new T.Object3D(); root.add(a3);
      a4 = new T.Object3D(); root.add(a4);
    },

    frame: function (t, v, c) {
      var L = [];
      var sys = v.system;
      humanGroup.visible = sys === 'human';
      ruminantGroup.visible = sys === 'ruminant';
      amoebaGroup.visible = sys === 'amoeba';

      ensureLegend();
      if (legendBox) {
        legendBox.innerHTML =
          '<div style="font-weight:800;margin-bottom:3px;color:#ffd957;font-size:11px;letter-spacing:.04em;text-transform:uppercase">3D Digestion Color Key</div>' +
          '<div><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#ffca28;margin-right:6px"></span><b>Gold Bolus = Food</b> (shrinks as it digests)</div>' +
          '<div><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#76ff03;margin-right:6px"></span><b>Green Dots = Saliva, Bile & Enzymes</b></div>' +
          '<div><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#00e5ff;margin-right:6px"></span><b>Cyan-Blue Dots = Nutrients Absorbed</b></div>';
      }

      var prog = v.stage / 100;
      var enzFrac = v.enzyme / 100;

      if (sys === 'human') {
        foodBolus.visible = true;
        foodBolus.scale.setScalar(Math.max(0.42, 1.0 - prog * 0.48));

        // Gentle stomach churning pulse
        stomachMesh.scale.set(1 + Math.sin(t * 3.0) * 0.03, 1 + Math.cos(t * 3.0) * 0.025, 1);

        if (prog < 0.22) {
          var u1 = prog / 0.22;
          foodBolus.position.set(0, 0.88 - u1 * 0.49, (1 - u1) * 0.12);
        } else if (prog < 0.45) {
          var u2 = (prog - 0.22) / 0.23;
          foodBolus.position.set(0.02 + Math.sin(u2 * Math.PI * 0.92) * 0.16, 0.39 - u2 * 0.29, Math.sin(u2 * Math.PI) * 0.045);
        } else if (prog < 0.78) {
          var u3 = (prog - 0.45) / 0.33;
          foodBolus.position.set(
            Math.sin(u3 * Math.PI * 11) * 0.155 + Math.cos(u3 * Math.PI * 5) * 0.03,
            0.06 - u3 * 0.46,
            Math.cos(u3 * Math.PI * 9) * 0.075
          );
        } else {
          var u4 = (prog - 0.78) / 0.22;
          foodBolus.position.set(-0.22 + u4 * 0.22, -0.42 - u4 * 0.30, 0.02);
        }

        // Digestive juices flowing from Salivary Glands, Liver/Gallbladder, Pancreas & Stomach
        enzymeDots.forEach(function (m, i) {
          m.visible = enzFrac > 0.1;
          if (!m.visible) return;
          var u = (t * 0.38 + i / 18) % 1;
          if (i < 4) {
            // Saliva in mouth
            m.position.set((i % 2 === 0 ? -0.09 : 0.09) * (1 - u), 0.88, 0.06 + u * 0.06);
          } else if (i < 10) {
            // Bile from Liver & Gallbladder into duodenum
            m.position.set(-0.11 + u * 0.15, 0.23 - u * 0.16, 0.07);
          } else if (i < 14) {
            // Pancreatic juice
            m.position.set(0.06 - u * 0.04, 0.09 - u * 0.05, -0.02 + u * 0.04);
          } else {
            // Stomach gastric juice
            m.position.set(0.14 + Math.sin(i) * 0.04, 0.34 - u * 0.20, 0.03);
          }
        });

        // Absorbed nutrients radiating out from Small Intestine villi into bloodstream
        nutrientDots.forEach(function (m, i) {
          m.visible = c.absorbed > 15 && prog > 0.42;
          if (!m.visible) return;
          var u = (t * 0.34 + i / 18) % 1;
          var ang = i * 2.05;
          var sy = 0.02 - (i % 6) * 0.072;
          var rad = 0.09 + u * 0.28;
          m.position.set(Math.cos(ang) * rad, sy, Math.sin(ang) * rad * 0.65);
        });

        a1.position.set(-0.22, 0.36, 0.08);
        a2.position.set(0.19, 0.24, 0.06);
        a3.position.set(0.16, -0.18, 0.09);
        a4.position.set(-0.25, -0.22, 0.06);
        L.push({ text: 'Liver & Gallbladder (Bile)', obj: a1, side: 'L', info: '<b>Liver</b> secretes <b>bile juice</b> (stored in the green gallbladder) to break down fats into tiny droplets.' });
        L.push({ text: 'Stomach (HCl Acid + Juices)', obj: a2, side: 'R', info: 'Muscular <b>stomach</b> churns food with hydrochloric acid and digestive juices to break down proteins.' });
        L.push({ text: 'Small intestine & Villi (' + c.absorbed + '% absorbed)', obj: a3, side: 'R', info: 'Digestion finishes in the <b>small intestine</b>; thousands of finger-like <b>villi</b> absorb nutrients (blue) into blood.' });
        L.push({ text: 'Large intestine (Water absorption)', obj: a4, side: 'L', info: '<b>Large intestine</b> absorbs water and salts from undigested food before egestion.' });
      }

      if (sys === 'ruminant') {
        var chewWave = Math.sin(t * 2.3);
        foodBolus.visible = true;
        if (prog < 0.35) {
          var uR = prog / 0.35;
          foodBolus.position.set(-0.92 + uR * 1.05, 0.52 - uR * 0.38, 0);
        } else if (prog < 0.68) {
          // Cud travels back and forth between Rumen and Cow's Mouth (Rumination!)
          var cudU = (chewWave + 1) * 0.5;
          foodBolus.position.set(0.12 - cudU * 1.02, 0.14 + cudU * 0.38, 0.01);
        } else {
          var uA = (prog - 0.68) / 0.32;
          foodBolus.position.set(-0.22 + uA * 0.80, -0.04 - uA * 0.28, 0.10 - uA * 0.08);
        }

        enzymeDots.forEach(function (m, i) {
          m.visible = true;
          var u = (t * 0.35 + i / 18) % 1;
          var ang = i * 2.1;
          m.position.set(0.16 + Math.cos(ang + t) * 0.24, 0.12 + Math.sin(u * Math.PI * 2) * 0.16, Math.sin(ang + t) * 0.18);
        });

        nutrientDots.forEach(function (m, i) {
          m.visible = prog > 0.65;
          if (!m.visible) return;
          var u = (t * 0.35 + i / 18) % 1;
          m.position.set(0.28 + (i % 5) * 0.08, -0.30 - u * 0.24, 0.05);
        });

        a1.position.set(0.24, 0.36, 0.06);
        a2.position.set(-0.88, 0.64, 0.04);
        a3.position.set(-0.26, -0.14, 0.12);
        a4.position.set(0.32, -0.34, 0.08);
        L.push({ text: '1. Rumen (Cellulose fermentation)', obj: a1, side: 'R', info: 'Largest chamber where helpful bacteria break down tough plant <b>cellulose</b> into partially digested <b>cud</b>.' });
        L.push({ text: 'Cud returns to mouth (Rumination)', obj: a2, side: 'L', info: 'Cud returns to the cow’s mouth in small lumps and is re-chewed thoroughly — called <b>rumination</b>.' });
        L.push({ text: '2 & 3. Reticulum & Omasum', obj: a3, side: 'L', info: 'Re-chewed food passes through the honeycomb <b>reticulum</b> and water-absorbing <b>omasum</b>.' });
        L.push({ text: '4. Abomasum (True stomach)', obj: a4, side: 'R', info: 'The <b>abomasum</b> secretes acidic digestive juices just like a human stomach.' });
      }

      if (sys === 'amoeba') {
        // Real-time organic vertex deformation so Pseudopodia physically extend & wrap around food!
        var wrap = Math.min(1, prog / 0.46);
        var pos = amoebaGeo.attributes.position;
        for (var j = 0; j < pos.count; j++) {
          var bx = amoebaBasePos[j * 3];
          var by = amoebaBasePos[j * 3 + 1];
          var bz = amoebaBasePos[j * 3 + 2];

          // Flatten vertically like a microscopic amoeba on a slide
          var ny = by * 0.44 + Math.sin(bx * 6 + t * 2) * 0.015;
          var nx = bx * 1.18;
          var nz = bz * 1.05;

          // Extend two finger-like Pseudopodia arms on the +X side to engulf food!
          if (bx > 0.12) {
            var armFactor = (bx - 0.12) / 0.44;
            var isUpperArm = bz > 0.04;
            var isLowerArm = bz < -0.04;
            if (isUpperArm || isLowerArm) {
              nx += armFactor * (0.34 + wrap * 0.18);
              var pinch = wrap * armFactor * 0.14;
              nz += isUpperArm ? -pinch : pinch;
            } else {
              // Cup-shaped pocket between pseudopodia
              nx -= armFactor * 0.12;
            }
          }
          // Gentle amoeboid cytoplasmic streaming wave
          nx += Math.sin(bz * 5 + t * 1.6) * 0.025;
          nz += Math.cos(bx * 5 + t * 1.4) * 0.025;

          pos.setXYZ(j, nx, ny, nz);
        }
        pos.needsUpdate = true;
        amoebaGeo.computeVertexNormals();

        foodBolus.visible = prog < 0.88;
        foodVacuole.visible = prog >= 0.34 && prog < 0.90;

        if (prog < 0.46) {
          var uIn = prog / 0.46;
          foodBolus.position.set(0.76 - uIn * 0.38, 0, 0);
          foodVacuole.position.copy(foodBolus.position);
          foodVacuole.scale.setScalar(0.55 + uIn * 0.55);
        } else {
          var uCell = (prog - 0.46) / 0.54;
          foodBolus.position.set(0.38 - uCell * 0.54, 0.01, Math.sin(uCell * Math.PI) * 0.14);
          foodVacuole.position.copy(foodBolus.position);
          foodBolus.scale.setScalar(Math.max(0.24, 1.0 - uCell * 0.76));
        }

        enzymeDots.forEach(function (m, i) {
          m.visible = prog >= 0.36 && prog < 0.88;
          if (!m.visible) return;
          var u = (t * 0.4 + i / 18) % 1;
          var ang = i * 2.1;
          var rad = (1 - u) * 0.25;
          m.position.set(foodVacuole.position.x + Math.cos(ang) * rad, 0.01, foodVacuole.position.z + Math.sin(ang) * rad);
        });

        nutrientDots.forEach(function (m, i) {
          m.visible = prog >= 0.50 && prog < 0.92;
          if (!m.visible) return;
          var u = (t * 0.35 + i / 18) % 1;
          var ang = i * 2.3;
          var rad = 0.08 + u * 0.34;
          m.position.set(foodVacuole.position.x + Math.cos(ang) * rad, 0.01, foodVacuole.position.z + Math.sin(ang) * rad);
        });

        a1.position.set(0.68, 0.05, 0.24);
        a2.position.set(foodVacuole.position.x, 0.15, foodVacuole.position.z);
        a3.position.set(-0.20, 0.14, -0.12);
        L.push({ text: 'Pseudopodia ("False feet")', obj: a1, side: 'R', info: 'Amoeba stretches finger-like <b>pseudopodia</b> around a food particle to engulf it.' });
        L.push({ text: 'Food vacuole (Enzyme digestion)', obj: a2, side: 'R', info: 'Trapped food enters a <b>food vacuole</b>, where digestive juices (green) break it into soluble nutrients (blue).' });
        L.push({ text: 'Nucleus & Cytoplasm', obj: a3, side: 'L', info: 'Absorbed nutrients diffuse into the <b>cytoplasm</b> for growth and energy, while waste is expelled at the surface.' });
      }

      return {
        title: SYSTEM_MODE[sys][0].split(' (')[0] + ' · ' + c.step.split(' (')[0],
        size: 2.25,
        labels: L
      };
    }
  });
})();
