/* Class 7 Chemistry · Chapter 5 · Topic 3: Rusting
 * Two top tabs sharing one offline Three.js WebGL scene on a warm oak wooden lab bench
 * with a bright minimal studio backdrop (0xeaf0f7) and Nano Banana PBR textures:
 *   Tab 1 (conditions): 4-slot wooden test-tube rack (Air+Water, Boiled+Oil, Dry CaCl2, Salt+Air) over Days 0..10
 *   Tab 2 (prevent):    3D iron/steel test bar on porcelain display stand under an overhead mist sprayer nozzle
 */
(function () {
  var activeTab = 'conditions';

  // World constants matching Class 6/7 wooden lab bench
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;

  // Tube metadata (NCERT Class 7 Curiosity Ch 5)
  var TUBE_ORDER = ['A', 'B', 'C', 'D'];
  var TUBE_XS = { A: -1.68, B: -0.56, C: 0.56, D: 1.68 };
  var TUBES = {
    A: {
      id: 'A',
      name: 'Tube A — Air + Tap Water',
      short: 'Air + Water',
      env: 'Oxygen + Moisture',
      rustRate: 1.0,
      hasWater: true,
      hasOil: false,
      hasStopper: false,
      hasCaCl2: false,
      isSalty: false,
      verdictDay0: 'Advance days to observe',
      verdictMid: 'Rusting steadily (Fe₂O₃·xH₂O)',
      verdictFull: 'Heavy reddish-brown rust!',
      cls: 'pos',
      note: '<b>Tube A</b> contains both <b>air (oxygen)</b> and <b>tap water (moisture)</b>. Because both essential conditions are present, iron slowly reacts to form flaky reddish-brown <b>rust (hydrated iron(III) oxide)</b>, tinting the water murky orange.'
    },
    B: {
      id: 'B',
      name: 'Tube B — Boiled Water + Oil Layer',
      short: 'Boiled + Oil',
      env: 'Water only (No dissolved O₂)',
      rustRate: 0,
      hasWater: true,
      hasOil: true,
      hasStopper: 'rubber',
      hasCaCl2: false,
      isSalty: false,
      verdictDay0: 'Advance days to observe',
      verdictMid: 'No rust — oil blocks oxygen',
      verdictFull: 'Zero rust! Nail stays shiny silver',
      cls: 'neg',
      note: 'Boiling drives out dissolved oxygen from the water, and the floating <b>golden oil layer</b> plus rubber stopper prevents fresh air from entering. Without <b>oxygen</b>, iron cannot rust even when submerged in water!'
    },
    C: {
      id: 'C',
      name: 'Tube C — Dry Air + Anhydrous CaCl₂',
      short: 'Dry Air + CaCl₂',
      env: 'Air only (Zero moisture)',
      rustRate: 0,
      hasWater: false,
      hasOil: false,
      hasStopper: 'cork',
      hasCaCl2: true,
      isSalty: false,
      verdictDay0: 'Advance days to observe',
      verdictMid: 'No rust — CaCl₂ absorbs moisture',
      verdictFull: 'Zero rust! Nail stays shiny silver',
      cls: 'neg',
      note: '<b>Anhydrous calcium chloride (CaCl₂)</b> is a strong drying agent (desiccant) that absorbs all water vapour inside the sealed tube. Without <b>moisture</b>, dry air alone cannot cause iron to rust!'
    },
    D: {
      id: 'D',
      name: 'Tube D — Salty Water + Air',
      short: 'Salt + Air',
      env: 'Oxygen + Salt Water (Electrolyte)',
      rustRate: 1.55,
      hasWater: true,
      hasOil: false,
      hasStopper: false,
      hasCaCl2: false,
      isSalty: true,
      verdictDay0: 'Advance days to observe',
      verdictMid: 'Rusting rapidly (faster than Tube A!)',
      verdictFull: 'Thickest heavy rust crust & murky water!',
      cls: 'pos',
      note: '<b>Dissolved salt (NaCl)</b> makes water a much better electrical conductor (electrolyte), dramatically speeding up the chemical reaction of rusting! This is why ships, bridges, and vehicles near <b>coastal areas</b> rust much faster.'
    }
  };

  var COAT_ORDER = ['bare', 'oil', 'paint', 'zinc', 'steel'];
  var COATINGS = {
    bare: {
      key: 'bare',
      name: 'Bare Iron (Unprotected)',
      short: 'Bare Iron',
      mech: 'None — directly exposed to O₂ & H₂O',
      protects: false,
      resultText: 'Thick reddish-brown rust flakes!',
      shortResult: 'Rusted heavily',
      cls: 'pos',
      note: 'With no barrier on its surface, <b>bare iron</b> reacts directly with oxygen and water mist droplets to form flaky reddish-brown <b>rust</b> that weakens the metal over time.'
    },
    oil: {
      key: 'oil',
      name: 'Oil / Grease Layer',
      short: 'Oil / Grease',
      mech: 'Water-repellent hydrophobic film',
      protects: true,
      resultText: 'Protected — zero rust!',
      shortResult: 'No rust (Protected)',
      cls: 'neg',
      note: 'A thin film of <b>oil or grease</b> repels water droplets and blocks oxygen from touching the iron surface. Widely used on bicycle chains, tools, and moving machine parts.'
    },
    paint: {
      key: 'paint',
      name: 'Red-Oxide Paint Coat',
      short: 'Red-Oxide Paint',
      mech: 'Sealed protective primer barrier',
      protects: true,
      resultText: 'Protected — zero rust!',
      shortResult: 'No rust (Protected)',
      cls: 'neg',
      note: '<b>Red-oxide primer and paint</b> seals iron gates, railings, bridges, and grills away from moist air so neither water nor oxygen reaches the metal underneath.'
    },
    zinc: {
      key: 'zinc',
      name: 'Zinc Galvanisation',
      short: 'Galvanised (Zn)',
      mech: 'Deposited zinc barrier & sacrificial shield',
      protects: true,
      resultText: 'Protected — zero rust!',
      shortResult: 'No rust (Protected)',
      cls: 'neg',
      note: '<b>Galvanisation</b> deposits a protective crystalline layer of <b>zinc</b> onto iron (used in water pipes, buckets, and roof sheets). Zinc shields the iron even if slightly scratched!'
    },
    steel: {
      key: 'steel',
      name: 'Stainless Steel Alloy',
      short: 'Stainless Steel',
      mech: 'Iron alloyed with Cr, Ni & C (passive oxide)',
      protects: true,
      resultText: 'Protected — bright & rust-free!',
      shortResult: 'No rust (Alloy)',
      cls: 'neg',
      note: '<b>Stainless steel</b> is made by mixing molten iron with carbon and metals like <b>chromium and nickel</b>. Chromium forms an invisible self-healing layer that stops rust completely — ideal for kitchenware and surgical tools.'
    }
  };

  // Camera presets per tab
  var CAM_PRESETS = {
    conditions: { theta: 0.14, phi: 1.18, radius: 8.6, tx: 0, ty: 1.32 },
    prevent:    { theta: 0.24, phi: 1.14, radius: 7.4, tx: 0, ty: 1.24 }
  };

  var state = {
    cond: {
      day: 0,
      running: false,
      selected: 'A',
      focusedTube: null,
      inspected: { A: true },
      ranDays: false
    },
    prev: {
      coat: 'bare',
      day: 0,
      running: false,
      exposed: false,
      testedMap: {},
      log: []
    }
  };

  // Shared 3D engine state
  var initialized3D = false;
  var canvas3d, chipEl, toolsEl;
  var renderer, scene, camera;
  var conditionsGroup, preventGroup;
  var cam = {
    theta: 0.14, phi: 1.18, radius: 8.6, tx: 0, ty: 1.32,
    tTheta: 0.14, tPhi: 1.18, tRadius: 8.6, tTx: 0, tTy: 1.32
  };
  var targetVec = new THREE.Vector3(0, 1.32, 0);

  // Tab 1 3D references
  var tubePickables = []; // { id, group }
  var tubeObjs = {};      // id -> { group, ringMat, nailMat, rustClusters, waterMat, meniscusMat, sedimentMat }
  var hoveredTubeId = null;

  // Tab 2 3D references
  var barMesh, barMat, oilShellMesh, oilShellMat, barRustGroup, barRustMeshes = [];
  var barCanvas, barTex, barBumpCanvas, barBumpTex;
  var plaqueCanvas, plaqueTex;
  var sprayerPickGroup, nozzleGlowMat;
  var hoveredSprayer = false;
  var mistParticles = []; // { mesh, mat, x, y, z, vx, vy, vz, life, maxLife }
  var beadMeshes = [];    // water beads on protected bar
  var beadMat;
  var lastBarPaintKey = '';
  var lastBarRustStep = -1;

  // Pointer & raycaster
  var raycaster = new THREE.Raycaster();
  var pointerNdc = new THREE.Vector2();
  var activePointers = {};
  var pointerMode = null; // 'orbit' | 'pinch' | 'clickCandidate'
  var downPos = { x: 0, y: 0 };
  var lastPtr = { x: 0, y: 0 };
  var pinchDist0 = 0;

  var setDaySlider = null;
  var setTubeSeg = null;
  var setCoatSeg = null;

  function seeded(seed) {
    var v = seed;
    return function () {
      v = (v * 16807) % 2147483647;
      return (v - 1) / 2147483646;
    };
  }

  function setSRGB(tex) {
    if (!tex) return;
    if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    else if ('encoding' in tex && THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ───────────────────────── Nano Banana Texture Loaders + Procedural Fallbacks ───────────────────────── */
  function loadTexturePair(src, fallbackFn, repX, repY) {
    var cAlb = document.createElement('canvas');
    cAlb.width = 512; cAlb.height = 512;
    fallbackFn(cAlb.getContext('2d'), 512, 512);

    var cBump = document.createElement('canvas');
    cBump.width = 256; cBump.height = 256;
    var bCtx = cBump.getContext('2d');
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, 256, 256);

    var tAlb = new THREE.CanvasTexture(cAlb);
    setSRGB(tAlb);
    tAlb.anisotropy = 4;

    var tBump = new THREE.CanvasTexture(cBump);

    if (repX || repY) {
      [tAlb, tBump].forEach(function (t) {
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(repX || 1, repY || 1);
      });
    }

    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function () {
      cAlb.getContext('2d').drawImage(img, 0, 0, 512, 512);
      tAlb.needsUpdate = true;
      bCtx.filter = 'grayscale(100%) contrast(145%)';
      bCtx.drawImage(img, 0, 0, 256, 256);
      bCtx.filter = 'none';
      tBump.needsUpdate = true;
    };
    img.src = src;
    return { albedo: tAlb, bump: tBump };
  }

  function makeFallbackWood(ctx, w, h) {
    ctx.fillStyle = '#8c5c36';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(70503);
    for (var p = 0; p < 5; p++) {
      var py = p * (h / 5);
      ctx.fillStyle = p % 2 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,225,188,0.04)';
      ctx.fillRect(0, py, w, h / 5);
      ctx.fillStyle = 'rgba(42,20,8,0.18)';
      ctx.fillRect(0, py, w, 2);
    }
    for (var i = 0; i < 320; i++) {
      ctx.fillStyle = rand() > 0.4 ? 'rgba(46,22,8,0.08)' : 'rgba(198,144,94,0.08)';
      ctx.fillRect(0, rand() * h, w, 1 + rand() * 2.5);
    }
  }

  function makeFallbackCeramic(ctx, w, h) {
    ctx.fillStyle = '#f6f8fb';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(70533);
    for (var i = 0; i < 160; i++) {
      ctx.fillStyle = 'rgba(148,163,184,0.12)';
      ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
  }

  function makeFallbackWall(ctx, w, h) {
    ctx.fillStyle = '#eaf0f7';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(148,163,184,0.22)';
    for (var x = 128; x < w; x += 128) ctx.fillRect(x, 0, 2, h);
  }

  function makeFloorTexture() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#e7edf4';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 510, 510);
    ctx.beginPath();
    ctx.moveTo(256, 0); ctx.lineTo(256, 512);
    ctx.moveTo(0, 256); ctx.lineTo(512, 256);
    ctx.stroke();
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(12, 12);
    return tex;
  }

  function makeCorkTexture() {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#b98b58';
    ctx.fillRect(0, 0, 256, 256);
    var rand = seeded(9182);
    for (var i = 0; i < 600; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(84,52,24,0.24)' : 'rgba(235,202,158,0.24)';
      ctx.fillRect(rand() * 256, rand() * 256, 2 + rand() * 5, 1 + rand() * 3);
    }
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    return tex;
  }

  /* ───────────────────────── Studio Backdrop & Warm Oak Wooden Bench ───────────────────────── */
  function buildStudioBackdrop(wallPair) {
    var g = new THREE.Group();
    var floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 36),
      new THREE.MeshStandardMaterial({ map: makeFloorTexture(), roughness: 0.86, metalness: 0.02 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FLOOR_Y;
    floor.receiveShadow = true;
    g.add(floor);

    var wallMat = new THREE.MeshStandardMaterial({
      map: wallPair.albedo,
      bumpMap: wallPair.bump,
      bumpScale: 0.006,
      roughness: 0.90,
      metalness: 0.02
    });
    var backWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 12.5), wallMat);
    backWall.position.set(0, FLOOR_Y + 6.25, -5.8);
    backWall.receiveShadow = true;
    g.add(backWall);

    var sideMat = new THREE.MeshStandardMaterial({ color: 0xe6edf4, roughness: 0.92, metalness: 0.01 });
    [-11.8, 11.8].forEach(function (sx) {
      var side = new THREE.Mesh(new THREE.PlaneGeometry(16, 12.5), sideMat);
      side.position.set(sx, FLOOR_Y + 6.25, 1.2);
      side.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      side.receiveShadow = true;
      g.add(side);
    });

    var trimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65, metalness: 0.05 });
    var baseboard = new THREE.Mesh(new THREE.BoxGeometry(24, 0.32, 0.12), trimMat);
    baseboard.position.set(0, FLOOR_Y + 0.16, -5.74);
    baseboard.receiveShadow = true;
    g.add(baseboard);

    var rail = new THREE.Mesh(new THREE.BoxGeometry(24, 0.10, 0.08), trimMat);
    rail.position.set(0, 0.35, -5.76);
    g.add(rail);

    return g;
  }

  function buildWoodenTable(woodPair) {
    var g = new THREE.Group();
    var woodTopMat = new THREE.MeshStandardMaterial({
      map: woodPair.albedo,
      bumpMap: woodPair.bump,
      bumpScale: 0.012,
      roughness: 0.62,
      metalness: 0.04
    });
    var woodLegMat = new THREE.MeshStandardMaterial({
      map: woodPair.albedo,
      color: 0xe2ccb8,
      roughness: 0.72,
      metalness: 0.03
    });
    var apronMat = new THREE.MeshStandardMaterial({ color: 0x6b4224, roughness: 0.76, metalness: 0.03 });

    // Tabletop top surface strictly at y = 0
    var topMesh = new THREE.Mesh(new THREE.BoxGeometry(TABLE_W, TABLE_THICK, TABLE_D), woodTopMat);
    topMesh.position.y = -TABLE_THICK * 0.5;
    topMesh.receiveShadow = true;
    topMesh.castShadow = true;
    g.add(topMesh);

    var apronH = 0.34;
    var insetX = TABLE_W - 0.72;
    var insetZ = TABLE_D - 0.72;
    var apronY = -TABLE_THICK - apronH * 0.5;
    [
      { w: insetX, d: 0.14, x: 0, z: insetZ * 0.5 },
      { w: insetX, d: 0.14, x: 0, z: -insetZ * 0.5 },
      { w: 0.14, d: insetZ, x: insetX * 0.5, z: 0 },
      { w: 0.14, d: insetZ, x: -insetX * 0.5, z: 0 }
    ].forEach(function (r) {
      var rail = new THREE.Mesh(new THREE.BoxGeometry(r.w, apronH, r.d), apronMat);
      rail.position.set(r.x, apronY, r.z);
      rail.castShadow = true;
      rail.receiveShadow = true;
      g.add(rail);
    });

    var legH = Math.abs(FLOOR_Y) - TABLE_THICK;
    var legGeo = new THREE.CylinderGeometry(0.18, 0.13, legH, 16);
    var lx = TABLE_W * 0.5 - 0.52;
    var lz = TABLE_D * 0.5 - 0.52;
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(function (p) {
      var leg = new THREE.Mesh(legGeo, woodLegMat);
      leg.position.set(p[0], -TABLE_THICK - legH * 0.5, p[1]);
      leg.castShadow = true;
      leg.receiveShadow = true;
      g.add(leg);
    });

    return g;
  }

  /* ───────────────────────── Tab 1 Builder: 4-Slot Wooden Test-Tube Rack & 4 Tubes ───────────────────────── */
  function makePerforatedDeckGeometry(w, d, thick, holeXs, holeR) {
    var hw = w * 0.5, hd = d * 0.5, r = 0.08;
    var shape = new THREE.Shape();
    shape.moveTo(-hw + r, -hd);
    shape.lineTo(hw - r, -hd);
    shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
    shape.lineTo(hw, hd - r);
    shape.quadraticCurveTo(hw, hd, hw - r, hd);
    shape.lineTo(-hw + r, hd);
    shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
    shape.lineTo(-hw, -hd + r);
    shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

    holeXs.forEach(function (hx) {
      var hole = new THREE.Path();
      hole.absarc(hx, 0, holeR, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    });

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: thick,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
      curveSegments: 28
    });
    // ExtrudeGeometry extrudes along +Z; rotate so board lies flat in XZ with thickness along +Y
    geo.rotateX(-Math.PI / 2);
    return geo;
  }

  function makeRackFrontLabelTexture() {
    var c = document.createElement('canvas');
    c.width = 1024; c.height = 160;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#0f2744';
    ctx.fillRect(0, 0, 1024, 160);
    ctx.strokeStyle = '#ffc20e';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 1014, 150);

    // Subtle vertical dividers between the 4 tube slots
    ctx.strokeStyle = 'rgba(255, 194, 14, 0.28)';
    ctx.lineWidth = 3;
    [288, 512, 736].forEach(function (dx) {
      ctx.beginPath(); ctx.moveTo(dx, 18); ctx.lineTo(dx, 142); ctx.stroke();
    });

    var labels = [
      { id: 'A', sub: 'AIR + WATER',  x: 175 },
      { id: 'B', sub: 'BOILED + OIL', x: 400 },
      { id: 'C', sub: 'DRY CaCl₂',    x: 624 },
      { id: 'D', sub: 'SALT + AIR',   x: 849 }
    ];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    labels.forEach(function (lb) {
      ctx.fillStyle = '#ffc20e';
      ctx.font = '800 46px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText('TUBE ' + lb.id, lb.x, 54);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 28px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(lb.sub, lb.x, 112);
    });
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.anisotropy = 4;
    return tex;
  }

  function buildIronNail(seedNum, rustRate) {
    var nailGroup = new THREE.Group();
    var nailMat = new THREE.MeshStandardMaterial({
      color: 0xd0d8e2,
      metalness: 0.86,
      roughness: 0.24
    });

    // Nail length ~1.72, local y from -0.82 (sharp tip) to +0.90 (flat circular head)
    var head = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.045, 20), nailMat);
    head.position.y = 0.88;
    head.castShadow = true;
    nailGroup.add(head);

    var collar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.046, 0.07, 16), nailMat);
    collar.position.y = 0.825;
    nailGroup.add(collar);

    var shank = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.043, 1.38, 18), nailMat);
    shank.position.y = 0.10;
    shank.castShadow = true;
    nailGroup.add(shank);

    var tip = new THREE.Mesh(new THREE.ConeGeometry(0.043, 0.23, 16), nailMat);
    tip.rotation.x = Math.PI;
    tip.position.y = -0.705;
    nailGroup.add(tip);

    // 3D flaky reddish-brown rust crust clusters attached around the shank & waterline
    var rustClusters = [];
    if (rustRate > 0) {
      var rand = seeded(seedNum);
      var count = rustRate > 1.2 ? 42 : 28;
      var rustGeo = new THREE.DodecahedronGeometry(0.036, 0);
      for (var i = 0; i < count; i++) {
        // Concentrate clusters near the air-water interface (y around -0.15..+0.42) and along submerged shank
        var yLocal = -0.62 + rand() * 1.32;
        var ang = rand() * Math.PI * 2;
        var rad = 0.042 + rand() * 0.015;
        var colHex = i % 3 === 0 ? 0x9c3214 : (i % 3 === 1 ? 0xb84a1e : 0x73240d);
        var rMat = new THREE.MeshStandardMaterial({
          color: colHex,
          roughness: 0.94,
          metalness: 0.06
        });
        var lump = new THREE.Mesh(rustGeo, rMat);
        lump.position.set(Math.cos(ang) * rad, yLocal, Math.sin(ang) * rad);
        lump.rotation.set(rand() * 3, rand() * 3, rand() * 3);
        var baseScale = (0.55 + rand() * 0.95) * (rustRate > 1.2 ? 1.28 : 1.0);
        lump.scale.set(0.001, 0.001, 0.001);
        lump.visible = false;
        nailGroup.add(lump);
        rustClusters.push({
          mesh: lump,
          baseScale: baseScale,
          threshold: rand() * 0.42 // staggered growth over days
        });
      }
    }

    return { group: nailGroup, mat: nailMat, rustClusters: rustClusters };
  }

  function buildConditionsScene(woodPair) {
    var root = new THREE.Group();
    var rackWoodMat = new THREE.MeshStandardMaterial({
      map: woodPair.albedo,
      color: 0xc99c72,
      roughness: 0.56,
      metalness: 0.04
    });
    var darkWoodMat = new THREE.MeshStandardMaterial({
      map: woodPair.albedo,
      color: 0x966742,
      roughness: 0.62,
      metalness: 0.03
    });

    // 1. Polished 4-slot wooden test-tube rack resting flush at y = 0
    var baseW = 5.36, baseH = 0.16, baseD = 1.26;
    var rackBase = new THREE.Mesh(new THREE.BoxGeometry(baseW, baseH, baseD), rackWoodMat);
    rackBase.position.set(0, baseH * 0.5, 0);
    rackBase.castShadow = true;
    rackBase.receiveShadow = true;
    root.add(rackBase);

    // Tall, angled front nameplate bar cleanly mounted in front of rackBase for crystal-clear readability
    var plaqueBacking = new THREE.Mesh(
      new THREE.BoxGeometry(5.16, 0.66, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0b1c32, roughness: 0.55, metalness: 0.12 })
    );
    plaqueBacking.position.set(0, 0.25, baseD * 0.5 + 0.24);
    plaqueBacking.rotation.x = -0.68;
    plaqueBacking.castShadow = true;
    plaqueBacking.receiveShadow = true;
    root.add(plaqueBacking);

    var frontLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(5.08, 0.60),
      new THREE.MeshStandardMaterial({ map: makeRackFrontLabelTexture(), roughness: 0.36, metalness: 0.04 })
    );
    frontLabel.position.set(0, 0, 0.044);
    plaqueBacking.add(frontLabel);

    // Side vertical posts (x = -2.42 and +2.42), resting cleanly on rackBase (y = 0.16 to 1.72)
    var postH = 1.56;
    [-2.42, 2.42].forEach(function (px) {
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.18, postH, 0.92), darkWoodMat);
      post.position.set(px, baseH + postH * 0.5, 0);
      post.castShadow = true;
      post.receiveShadow = true;
      root.add(post);
    });

    // Two genuine perforated wooden decks (holes radius 0.35 > tube radius 0.29 → zero clipping!)
    var holeXs = [TUBE_XS.A, TUBE_XS.B, TUBE_XS.C, TUBE_XS.D];
    var deckGeo = makePerforatedDeckGeometry(4.78, 0.90, 0.095, holeXs, 0.35);
    var topDeck = new THREE.Mesh(deckGeo, rackWoodMat);
    topDeck.position.set(0, 1.58, 0);
    topDeck.castShadow = true;
    topDeck.receiveShadow = true;
    root.add(topDeck);

    var midDeck = new THREE.Mesh(deckGeo, rackWoodMat);
    midDeck.position.set(0, 0.84, 0);
    midDeck.castShadow = true;
    midDeck.receiveShadow = true;
    root.add(midDeck);

    // Shared borosilicate test-tube LatheGeometry (bottom at y = 0, height = 2.52, outer R = 0.285)
    var tubePts = [];
    for (var k = 0; k <= 12; k++) {
      var a = -Math.PI * 0.5 + (k / 12) * (Math.PI * 0.5);
      tubePts.push(new THREE.Vector2(Math.cos(a) * 0.285, 0.285 + Math.sin(a) * 0.285));
    }
    tubePts.push(new THREE.Vector2(0.285, 2.46));
    tubePts.push(new THREE.Vector2(0.322, 2.52)); // flared glass lip
    tubePts.push(new THREE.Vector2(0.305, 2.53));
    tubePts.push(new THREE.Vector2(0.262, 2.46));
    for (var j = 12; j >= 0; j--) {
      var a2 = -Math.PI * 0.5 + (j / 12) * (Math.PI * 0.5);
      tubePts.push(new THREE.Vector2(Math.cos(a2) * 0.262, 0.285 + Math.sin(a2) * 0.262));
    }
    var tubeGeo = new THREE.LatheGeometry(tubePts, 32);

    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.08,
      metalness: 0.14,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var lipMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.18,
      metalness: 0.22,
      transparent: true,
      opacity: 0.55
    });
    var corkTex = makeCorkTexture();
    var feltMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92 });

    // Build all 4 test tubes
    TUBE_ORDER.forEach(function (id, idx) {
      var cfg = TUBES[id];
      var tx = TUBE_XS[id];
      var tGroup = new THREE.Group();
      tGroup.position.set(tx, baseH + 0.005, 0);
      root.add(tGroup);

      // Dark felt coaster pad on rack base
      var coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.34, 0.014, 28), feltMat);
      coaster.position.y = 0.007;
      coaster.receiveShadow = true;
      tGroup.add(coaster);

      // Selection / hover glowing ring around tube coaster
      var ringMat = new THREE.MeshBasicMaterial({
        color: 0xffc20e,
        transparent: true,
        opacity: id === 'A' ? 0.95 : 0.0
      });
      var selRing = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.026, 12, 32), ringMat);
      selRing.rotation.x = Math.PI / 2;
      selRing.position.y = 0.022;
      tGroup.add(selRing);

      // Glass test tube body
      var glassMesh = new THREE.Mesh(tubeGeo, glassMat);
      glassMesh.position.y = 0.016;
      glassMesh.renderOrder = 5;
      glassMesh.castShadow = true;
      tGroup.add(glassMesh);

      var lipRim = new THREE.Mesh(new THREE.TorusGeometry(0.312, 0.012, 10, 28), lipMat);
      lipRim.rotation.x = Math.PI / 2;
      lipRim.position.y = 2.535;
      tGroup.add(lipRim);

      // Invisible generous raycast hit cylinder so clicking any tube is super responsive
      var hitCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.36, 2.75, 14),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hitCyl.position.y = 1.38;
      hitCyl.userData.tubeId = id;
      tGroup.add(hitCyl);
      tubePickables.push({ id: id, mesh: hitCyl });

      // Nail inside the tube
      var nail = buildIronNail(5001 + idx * 173, cfg.rustRate);
      // In Tube C, nail rests slightly higher above the white CaCl2 desiccant bed & cotton pad
      nail.group.position.set(0.01, cfg.hasCaCl2 ? 1.48 : 1.05, 0);
      nail.group.rotation.z = -0.115; // gentle natural lean inside glass walls without clipping
      tGroup.add(nail.group);

      var waterMat = null;
      var meniscusMat = null;
      var sedimentMat = null;

      // Liquid contents for A, B, D
      if (cfg.hasWater) {
        var liqH = cfg.hasOil ? 1.18 : 1.12;
        var liqPts = [];
        for (var m = 0; m <= 10; m++) {
          var am = -Math.PI * 0.5 + (m / 10) * (Math.PI * 0.5);
          liqPts.push(new THREE.Vector2(Math.cos(am) * 0.252, 0.285 + Math.sin(am) * 0.252));
        }
        liqPts.push(new THREE.Vector2(0.252, liqH));
        liqPts.push(new THREE.Vector2(0.001, liqH));

        var baseWaterCol = cfg.isSalty ? 0xbbe8f8 : (cfg.hasOil ? 0xd9eefc : 0xcce8fa);
        waterMat = new THREE.MeshStandardMaterial({
          color: baseWaterCol,
          roughness: 0.14,
          metalness: 0.04,
          transparent: true,
          opacity: cfg.isSalty ? 0.44 : 0.36,
          depthWrite: false
        });
        var waterMesh = new THREE.Mesh(new THREE.LatheGeometry(liqPts, 28), waterMat);
        waterMesh.position.y = 0.016;
        waterMesh.renderOrder = 3;
        tGroup.add(waterMesh);

        meniscusMat = new THREE.MeshStandardMaterial({
          color: baseWaterCol,
          roughness: 0.08,
          metalness: 0.08,
          transparent: true,
          opacity: 0.58,
          depthWrite: false
        });
        var meniscus = new THREE.Mesh(new THREE.CircleGeometry(0.251, 28), meniscusMat);
        meniscus.rotation.x = -Math.PI / 2;
        meniscus.position.y = 0.016 + liqH;
        meniscus.renderOrder = 3;
        tGroup.add(meniscus);

        // Rust sediment pool at bottom for Tubes A & D (fades in as rust flakes settle)
        if (cfg.rustRate > 0) {
          sedimentMat = new THREE.MeshStandardMaterial({
            color: 0x8f3314,
            roughness: 0.92,
            transparent: true,
            opacity: 0
          });
          var sed = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 12, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), sedimentMat);
          sed.position.y = 0.28;
          tGroup.add(sed);
        }

        // Distinct glossy golden Oil Seal Layer on top of boiled water in Tube B
        if (cfg.hasOil) {
          var oilH = 0.28;
          var oilMat = new THREE.MeshStandardMaterial({
            color: 0xefb118,
            emissive: 0x5c3900,
            emissiveIntensity: 0.16,
            roughness: 0.08,
            metalness: 0.08,
            transparent: true,
            opacity: 0.84
          });
          var oilCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.252, 0.252, oilH, 28), oilMat);
          oilCyl.position.y = 0.016 + liqH + oilH * 0.5;
          oilCyl.renderOrder = 4;
          tGroup.add(oilCyl);

          var oilTop = new THREE.Mesh(
            new THREE.CircleGeometry(0.251, 28),
            new THREE.MeshStandardMaterial({ color: 0xffd147, roughness: 0.05, metalness: 0.12, transparent: true, opacity: 0.92 })
          );
          oilTop.rotation.x = -Math.PI / 2;
          oilTop.position.y = 0.016 + liqH + oilH + 0.002;
          oilTop.renderOrder = 4;
          tGroup.add(oilTop);
        }
      }

      // White crystalline Anhydrous CaCl2 granules + porous cotton pad in Tube C
      if (cfg.hasCaCl2) {
        var caclMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.62, metalness: 0.02 });
        var granGeo = new THREE.IcosahedronGeometry(0.058, 0);
        var randC = seeded(8841);
        for (var g = 0; g < 26; g++) {
          var gr = new THREE.Mesh(granGeo, caclMat);
          var rr = randC() * 0.17;
          var aa = randC() * Math.PI * 2;
          var yy = 0.12 + randC() * 0.30;
          gr.position.set(Math.cos(aa) * rr, yy, Math.sin(aa) * rr);
          gr.rotation.set(randC() * 3, randC() * 3, randC() * 3);
          gr.scale.set(0.75 + randC() * 0.55, 0.65 + randC() * 0.45, 0.75 + randC() * 0.55);
          tGroup.add(gr);
        }
        // Thin white cotton wool separator disc above CaCl2 granules
        var cotton = new THREE.Mesh(
          new THREE.CylinderGeometry(0.248, 0.248, 0.08, 24),
          new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.95 })
        );
        cotton.position.y = 0.54;
        tGroup.add(cotton);
      }

      // Stoppers for Tube B (black rubber) and Tube C (natural cork)
      if (cfg.hasStopper) {
        var stMat = cfg.hasStopper === 'rubber'
          ? new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.68, metalness: 0.06 })
          : new THREE.MeshStandardMaterial({ map: corkTex, roughness: 0.85, metalness: 0.02 });
        var stopper = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.245, 0.36, 24), stMat);
        stopper.position.y = 2.54;
        stopper.castShadow = true;
        tGroup.add(stopper);
      }

      tubeObjs[id] = {
        group: tGroup,
        ringMat: ringMat,
        nailMat: nail.mat,
        rustClusters: nail.rustClusters,
        waterMat: waterMat,
        meniscusMat: meniscusMat,
        sedimentMat: sedimentMat
      };
    });

    return root;
  }

  /* ───────────────────────── Tab 2 Builder: Porcelain Stand, Coated Bar & Mist Sprayer ───────────────────────── */
  function paintBarTexture(coatKey, rustProgress) {
    if (!barCanvas || !barBumpCanvas) return;
    var ctx = barCanvas.getContext('2d');
    var bCtx = barBumpCanvas.getContext('2d');
    var w = barCanvas.width, h = barCanvas.height;

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, barBumpCanvas.width, barBumpCanvas.height);

    if (coatKey === 'bare') {
      // Raw machined iron grey with faint mill lines
      var gBare = ctx.createLinearGradient(0, 0, w, 0);
      gBare.addColorStop(0, '#78828e');
      gBare.addColorStop(0.5, '#8c96a4');
      gBare.addColorStop(1, '#737d89');
      ctx.fillStyle = gBare;
      ctx.fillRect(0, 0, w, h);

      var r0 = seeded(3031);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      for (var i = 0; i < 120; i++) ctx.fillRect(0, r0() * h, w, 1.5);

      // Grow rich mottled reddish-brown rust patches as rustProgress 0..1
      if (rustProgress > 0.01) {
        var r1 = seeded(9099);
        var patches = Math.floor(14 + rustProgress * 150);
        for (var p = 0; p < patches; p++) {
          var px = r1() * w;
          var py = r1() * h;
          var pr = (12 + r1() * 34) * (0.45 + rustProgress * 0.85);
          var rg = ctx.createRadialGradient(px, py, 0, px, py, pr);
          var col = p % 3 === 0 ? 'rgba(138, 42, 14,' : (p % 3 === 1 ? 'rgba(176, 68, 22,' : 'rgba(104, 30, 10,');
          var a = Math.min(0.92, (0.28 + rustProgress * 0.72));
          rg.addColorStop(0, col + a.toFixed(2) + ')');
          rg.addColorStop(0.65, col + (a * 0.65).toFixed(2) + ')');
          rg.addColorStop(1, col + '0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();

          // Rough rust bump spots
          bCtx.fillStyle = 'rgba(235,235,235,' + (0.25 * rustProgress).toFixed(2) + ')';
          bCtx.beginPath();
          bCtx.arc(px * 0.5, py * 0.5, pr * 0.45, 0, Math.PI * 2);
          bCtx.fill();
        }
      }
    } else if (coatKey === 'oil') {
      var gOil = ctx.createLinearGradient(0, 0, w, h);
      gOil.addColorStop(0, '#848d98');
      gOil.addColorStop(0.45, '#9ea7b2');
      gOil.addColorStop(1, '#79838f');
      ctx.fillStyle = gOil;
      ctx.fillRect(0, 0, w, h);
      // Warm golden oil sheen overlay
      ctx.fillStyle = 'rgba(218, 158, 24, 0.24)';
      ctx.fillRect(0, 0, w, h);
    } else if (coatKey === 'paint') {
      // Smooth satin terracotta red-oxide primer paint
      var gPaint = ctx.createLinearGradient(0, 0, 0, h);
      gPaint.addColorStop(0, '#c73a2c');
      gPaint.addColorStop(0.5, '#b62f23');
      gPaint.addColorStop(1, '#9f261b');
      ctx.fillStyle = gPaint;
      ctx.fillRect(0, 0, w, h);
      var rP = seeded(4141);
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      for (var k = 0; k < 180; k++) ctx.fillRect(rP() * w, rP() * h, 4, 2);
    } else if (coatKey === 'zinc') {
      // Authentic crystalline spangle pattern for zinc galvanisation!
      ctx.fillStyle = '#c8d6e4';
      ctx.fillRect(0, 0, w, h);
      var rZ = seeded(5512);
      var shades = ['#dce6f0', '#b7c8da', '#cfdbe8', '#e5eef6', '#a8bcd0'];
      for (var z = 0; z < 110; z++) {
        var cx = rZ() * w, cy = rZ() * h;
        var sides = 5 + Math.floor(rZ() * 3);
        var rad = 18 + rZ() * 34;
        ctx.fillStyle = shades[z % shades.length];
        ctx.beginPath();
        for (var s = 0; s < sides; s++) {
          var ang = (s / sides) * Math.PI * 2 + rZ() * 0.4;
          var rx = cx + Math.cos(ang) * rad;
          var ry = cy + Math.sin(ang) * rad;
          if (s === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    } else if (coatKey === 'steel') {
      // Mirror-brushed stainless steel alloy
      var gSt = ctx.createLinearGradient(0, 0, w, 0);
      gSt.addColorStop(0, '#cfd8e3');
      gSt.addColorStop(0.28, '#eef3f9');
      gSt.addColorStop(0.55, '#d6dfe9');
      gSt.addColorStop(0.8, '#f1f5fa');
      gSt.addColorStop(1, '#cad4df');
      ctx.fillStyle = gSt;
      ctx.fillRect(0, 0, w, h);
      var rS = seeded(7722);
      for (var b = 0; b < 320; b++) {
        ctx.fillStyle = rS() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(100,116,139,0.09)';
        ctx.fillRect(0, rS() * h, w, 1);
      }
    }

    barTex.needsUpdate = true;
    barBumpTex.needsUpdate = true;
  }

  function paintPlaque(coatKey) {
    if (!plaqueCanvas) return;
    var ctx = plaqueCanvas.getContext('2d');
    var w = plaqueCanvas.width, h = plaqueCanvas.height;
    ctx.fillStyle = '#0f2744';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffc20e';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#ffc20e';
    ctx.font = '800 22px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TEST OBJECT', w * 0.5, h * 0.27);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 42px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(COATINGS[coatKey].name.toUpperCase(), w * 0.5, h * 0.66);
    plaqueTex.needsUpdate = true;
  }

  function buildPreventScene(ceramicPair) {
    var root = new THREE.Group();

    // 1. Porcelain Display Stand resting cleanly at y = 0
    var porcelainMat = new THREE.MeshStandardMaterial({
      map: ceramicPair.albedo,
      bumpMap: ceramicPair.bump,
      bumpScale: 0.004,
      color: 0xffffff,
      roughness: 0.22,
      metalness: 0.04
    });

    // Base pedestal (y = 0 to y = 0.20)
    var pedBase = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.20, 2.05), porcelainMat);
    pedBase.position.set(0, 0.10, 0);
    pedBase.castShadow = true;
    pedBase.receiveShadow = true;
    root.add(pedBase);

    // Subtle upper rim trim on pedestal
    var pedTrim = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.04, 1.85), porcelainMat);
    pedTrim.position.set(0, 0.22, 0);
    pedTrim.receiveShadow = true;
    root.add(pedTrim);

    // Two porcelain cradle risers supporting the iron bar cleanly off the base (y = 0.24 to y = 0.56)
    [-1.12, 1.12].forEach(function (cx) {
      var cradle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 1.24), porcelainMat);
      cradle.position.set(cx, 0.40, 0);
      cradle.castShadow = true;
      cradle.receiveShadow = true;
      root.add(cradle);

      // Soft dark rubber grip strips on top of cradles (y = 0.56 to 0.58)
      var pad = new THREE.Mesh(
        new THREE.BoxGeometry(0.30, 0.02, 1.14),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
      );
      pad.position.set(cx, 0.57, 0);
      root.add(pad);
    });

    // Tall, angled dynamic nameplate lectern in front of the porcelain pedestal for crisp readability
    plaqueCanvas = document.createElement('canvas');
    plaqueCanvas.width = 768; plaqueCanvas.height = 168;
    plaqueTex = new THREE.CanvasTexture(plaqueCanvas);
    setSRGB(plaqueTex);
    plaqueTex.anisotropy = 4;
    paintPlaque('bare');

    var plaqueStand = new THREE.Mesh(
      new THREE.BoxGeometry(3.26, 0.72, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0b1c32, roughness: 0.55, metalness: 0.12 })
    );
    plaqueStand.position.set(0, 0.27, 1.28);
    plaqueStand.rotation.x = -0.66;
    plaqueStand.castShadow = true;
    plaqueStand.receiveShadow = true;
    root.add(plaqueStand);

    var plaqueMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.18, 0.66),
      new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35 })
    );
    plaqueMesh.position.set(0, 0, 0.044);
    plaqueStand.add(plaqueMesh);

    // 2. 3D Iron / Steel Test Bar resting flush on cradle pads (bottom at y = 0.58, top at y = 0.88)
    barCanvas = document.createElement('canvas');
    barCanvas.width = 512; barCanvas.height = 256;
    barTex = new THREE.CanvasTexture(barCanvas);
    setSRGB(barTex);
    barTex.anisotropy = 4;

    barBumpCanvas = document.createElement('canvas');
    barBumpCanvas.width = 256; barBumpCanvas.height = 128;
    barBumpTex = new THREE.CanvasTexture(barBumpCanvas);

    paintBarTexture('bare', 0);

    // Beveled iron plate geometry (width 3.04, depth 1.08, height 0.28)
    var barShape = new THREE.Shape();
    var bw = 1.48, bd = 0.50, br = 0.06;
    barShape.moveTo(-bw + br, -bd);
    barShape.lineTo(bw - br, -bd);
    barShape.quadraticCurveTo(bw, -bd, bw, -bd + br);
    barShape.lineTo(bw, bd - br);
    barShape.quadraticCurveTo(bw, bd, bw - br, bd);
    barShape.lineTo(-bw + br, bd);
    barShape.quadraticCurveTo(-bw, bd, -bw, bd - br);
    barShape.lineTo(-bw, -bd + br);
    barShape.quadraticCurveTo(-bw, -bd, -bw + br, -bd);

    var barGeo = new THREE.ExtrudeGeometry(barShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3
    });
    barGeo.rotateX(-Math.PI / 2);
    // Normalize UVs onto [0,1] cleanly so our dynamic canvas maps neatly across the whole bar
    var posAttr = barGeo.attributes.position;
    var uvAttr = barGeo.attributes.uv;
    for (var vi = 0; vi < posAttr.count; vi++) {
      var vx = posAttr.getX(vi), vz = posAttr.getZ(vi);
      uvAttr.setXY(vi, (vx + 1.55) / 3.10, (vz + 0.55) / 1.10);
    }
    uvAttr.needsUpdate = true;

    barMat = new THREE.MeshStandardMaterial({
      map: barTex,
      bumpMap: barBumpTex,
      bumpScale: 0.015,
      metalness: 0.78,
      roughness: 0.36
    });
    barMesh = new THREE.Mesh(barGeo, barMat);
    barMesh.position.set(0, 0.605, 0); // bottom bevel touches 0.58 cleanly
    barMesh.castShadow = true;
    barMesh.receiveShadow = true;
    root.add(barMesh);

    // Glossy translucent golden oil-film shell (shown only for Oil / Grease coating)
    oilShellMat = new THREE.MeshStandardMaterial({
      color: 0xf4b925,
      emissive: 0x472d00,
      emissiveIntensity: 0.14,
      roughness: 0.05,
      metalness: 0.12,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    });
    oilShellMesh = new THREE.Mesh(barGeo, oilShellMat);
    oilShellMesh.position.set(0, 0.605, 0);
    oilShellMesh.scale.set(1.012, 1.05, 1.022);
    oilShellMesh.visible = false;
    oilShellMesh.renderOrder = 4;
    root.add(oilShellMesh);

    // 3D flaky reddish-brown rust crust lumps on the top surface of Bare Iron
    barRustGroup = new THREE.Group();
    barRustGroup.position.set(0, 0.87, 0);
    root.add(barRustGroup);
    var rFlake = seeded(44201);
    var flakeGeo = new THREE.DodecahedronGeometry(0.055, 0);
    for (var fi = 0; fi < 54; fi++) {
      var fx = (rFlake() - 0.5) * 2.75;
      var fz = (rFlake() - 0.5) * 0.86;
      var fCol = fi % 3 === 0 ? 0x993012 : (fi % 3 === 1 ? 0xb8481c : 0x70220b);
      var fMesh = new THREE.Mesh(
        flakeGeo,
        new THREE.MeshStandardMaterial({ color: fCol, roughness: 0.95, metalness: 0.04 })
      );
      fMesh.position.set(fx, 0.004, fz);
      fMesh.rotation.set(rFlake() * 3, rFlake() * 3, rFlake() * 3);
      var sBase = 0.5 + rFlake() * 1.1;
      fMesh.scale.set(0.001, 0.001, 0.001);
      fMesh.visible = false;
      barRustGroup.add(fMesh);
      barRustMeshes.push({ mesh: fMesh, sBase: sBase, thresh: rFlake() * 0.55 });
    }

    // Glistening water beads that settle on protected surfaces during misting
    beadMat = new THREE.MeshStandardMaterial({
      color: 0xd9f2ff,
      roughness: 0.05,
      metalness: 0.12,
      transparent: true,
      opacity: 0
    });
    var beadGeo = new THREE.SphereGeometry(0.028, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
    var rBead = seeded(7711);
    for (var bi = 0; bi < 28; bi++) {
      var bdMesh = new THREE.Mesh(beadGeo, beadMat);
      bdMesh.position.set((rBead() - 0.5) * 2.65, 0.872, (rBead() - 0.5) * 0.82);
      var bs = 0.6 + rBead() * 0.9;
      bdMesh.scale.set(bs, bs * 0.62, bs);
      root.add(bdMesh);
      beadMeshes.push(bdMesh);
    }

    // 3. Laboratory Retort Stand & 3D Overhead Mist Sprayer Nozzle behind the porcelain stand
    var ironStandMat = new THREE.MeshStandardMaterial({ color: 0x263241, roughness: 0.55, metalness: 0.65 });
    var steelRodMat  = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.88 });
    var brassMat     = new THREE.MeshStandardMaterial({ color: 0xd4a43b, roughness: 0.25, metalness: 0.86 });

    // Cast-iron stand base placed cleanly behind the porcelain stand (z = -1.55, clear of pedestal edge at z = -1.025!)
    var standBase = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.11, 0.85), ironStandMat);
    standBase.position.set(0, 0.055, -1.55);
    standBase.castShadow = true;
    standBase.receiveShadow = true;
    root.add(standBase);

    // Vertical stainless steel retort rod (z = -1.68, y = 0.11 to 3.12)
    var vRod = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 3.02, 18), steelRodMat);
    vRod.position.set(0, 1.62, -1.68);
    vRod.castShadow = true;
    root.add(vRod);

    // Bosshead clamp at y = 2.86
    var bosshead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.28), ironStandMat);
    bosshead.position.set(0, 2.86, -1.64);
    bosshead.castShadow = true;
    root.add(bosshead);

    // Horizontal support arm extending cleanly forward from z = -1.64 to z = 0 at y = 2.86
    var hArm = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.68, 14), steelRodMat);
    hArm.rotation.x = Math.PI / 2;
    hArm.position.set(0, 2.86, -0.82);
    hArm.castShadow = true;
    root.add(hArm);

    // Clickable Mist Sprayer Nozzle Assembly centered directly above bar at (0, 2.72, 0)
    sprayerPickGroup = new THREE.Group();
    sprayerPickGroup.position.set(0, 2.86, 0);
    root.add(sprayerPickGroup);

    // Small translucent blue water reservoir canister atop the nozzle head
    var canister = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.17, 0.34, 24),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.22, metalness: 0.15, transparent: true, opacity: 0.78 })
    );
    canister.position.y = 0.20;
    canister.castShadow = true;
    sprayerPickGroup.add(canister);

    var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.08, 20), ironStandMat);
    cap.position.y = 0.40;
    sprayerPickGroup.add(cap);

    // Brass sprayer body & conical mist nozzle pointing straight down (tip at y_world = 2.54)
    var nozzleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.18, 20), brassMat);
    nozzleBody.position.y = -0.04;
    nozzleBody.castShadow = true;
    sprayerPickGroup.add(nozzleBody);

    var nozzleTip = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.052, 0.18, 20), brassMat);
    nozzleTip.position.y = -0.22;
    nozzleTip.castShadow = true;
    sprayerPickGroup.add(nozzleTip);

    // Subtle hover highlight halo around nozzle
    nozzleGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0 });
    var nozzleHalo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 10, 28), nozzleGlowMat);
    nozzleHalo.rotation.x = Math.PI / 2;
    nozzleHalo.position.y = -0.14;
    sprayerPickGroup.add(nozzleHalo);

    // 4. Mist spray droplet pool (56 soft animated droplets)
    var dropGeo = new THREE.SphereGeometry(0.026, 8, 8);
    for (var mi = 0; mi < 56; mi++) {
      var mMat = new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.22,
        roughness: 0.1,
        transparent: true,
        opacity: 0
      });
      var mMesh = new THREE.Mesh(dropGeo, mMat);
      mMesh.visible = false;
      root.add(mMesh);
      mistParticles.push({
        mesh: mMesh, mat: mMat,
        x: 0, y: 2.54, z: 0,
        vx: 0, vy: 0, vz: 0,
        life: 0, maxLife: 0.55
      });
    }

    return root;
  }

  /* ───────────────────────── Visual Updates for Both Tabs ───────────────────────── */
  function updateConditions3D() {
    var day = state.cond.day;
    var norm = LAB.clamp(day / 10, 0, 1);

    TUBE_ORDER.forEach(function (id) {
      var cfg = TUBES[id];
      var obj = tubeObjs[id];
      if (!obj) return;

      // Highlight ring: bright gold for selected, soft sky-blue for hovered
      if (state.cond.selected === id) {
        obj.ringMat.color.setHex(0xffc20e);
        obj.ringMat.opacity = 0.96;
      } else if (hoveredTubeId === id) {
        obj.ringMat.color.setHex(0x38bdf8);
        obj.ringMat.opacity = 0.72;
      } else {
        obj.ringMat.opacity = 0.0;
      }

      // Compute rust extent (Tube D rusts noticeably faster & heavier than Tube A!)
      var r = cfg.rustRate > 0 ? LAB.clamp(Math.pow(norm, cfg.isSalty ? 0.68 : 0.92) * cfg.rustRate, 0, 1.15) : 0;
      var rColor = LAB.clamp(r, 0, 1);

      // Blend nail material from bright polished silver to flaky reddish-brown iron oxide
      var colShiny = new THREE.Color(0xd0d8e2);
      var colRust  = new THREE.Color(cfg.isSalty ? 0x82280c : 0x9c3916);
      obj.nailMat.color.copy(colShiny).lerp(colRust, rColor);
      obj.nailMat.metalness = lerp(0.86, 0.14, rColor);
      obj.nailMat.roughness = lerp(0.24, 0.90, rColor);

      // Grow 3D flaky rust clusters
      obj.rustClusters.forEach(function (c) {
        var g = LAB.clamp((r - c.threshold) / 0.55, 0, 1);
        if (g <= 0.01) {
          c.mesh.visible = false;
        } else {
          c.mesh.visible = true;
          var sc = c.baseScale * g;
          c.mesh.scale.set(sc, sc * 0.85, sc);
        }
      });

      // Tint water murky rusty orange in Tubes A and D
      if (obj.waterMat && cfg.rustRate > 0) {
        var wClear = new THREE.Color(cfg.isSalty ? 0xbbe8f8 : 0xcce8fa);
        var wMurky = new THREE.Color(cfg.isSalty ? 0xb8521c : 0xc96b2c);
        var wAmt = LAB.clamp(r * 0.82, 0, 0.92);
        obj.waterMat.color.copy(wClear).lerp(wMurky, wAmt);
        obj.waterMat.opacity = lerp(0.38, cfg.isSalty ? 0.72 : 0.62, wAmt);
        if (obj.meniscusMat) {
          obj.meniscusMat.color.copy(obj.waterMat.color);
          obj.meniscusMat.opacity = lerp(0.58, 0.82, wAmt);
        }
        if (obj.sedimentMat) {
          obj.sedimentMat.opacity = LAB.clamp((r - 0.25) * 1.15, 0, 0.88);
        }
      }
    });
  }

  function updatePrevent3D(dt, forcePaint) {
    if (!barMat) return;
    var ps = state.prev;
    var coat = COATINGS[ps.coat];
    var norm = LAB.clamp(ps.day / 10, 0, 1);
    var rustAmt = coat.protects ? 0 : norm;

    // Repaint dynamic canvas texture when coating changes or bare rust advances
    var rustStep = Math.round(rustAmt * 25);
    if (forcePaint || lastBarPaintKey !== ps.coat || lastBarRustStep !== rustStep) {
      paintBarTexture(ps.coat, rustAmt);
      paintPlaque(ps.coat);
      lastBarPaintKey = ps.coat;
      lastBarRustStep = rustStep;
    }

    // Material finish per coating
    if (ps.coat === 'bare') {
      barMat.metalness = lerp(0.78, 0.14, rustAmt);
      barMat.roughness = lerp(0.36, 0.92, rustAmt);
      barMat.bumpScale = lerp(0.012, 0.045, rustAmt);
      oilShellMesh.visible = false;
    } else if (ps.coat === 'oil') {
      barMat.metalness = 0.74;
      barMat.roughness = 0.22;
      barMat.bumpScale = 0.006;
      oilShellMesh.visible = true;
    } else if (ps.coat === 'paint') {
      barMat.metalness = 0.08;
      barMat.roughness = 0.30;
      barMat.bumpScale = 0.005;
      oilShellMesh.visible = false;
    } else if (ps.coat === 'zinc') {
      barMat.metalness = 0.86;
      barMat.roughness = 0.24;
      barMat.bumpScale = 0.010;
      oilShellMesh.visible = false;
    } else {
      barMat.metalness = 0.94;
      barMat.roughness = 0.15;
      barMat.bumpScale = 0.004;
      oilShellMesh.visible = false;
    }

    // 3D rust flake crust on top of bare iron bar
    barRustMeshes.forEach(function (item) {
      if (coat.protects || rustAmt <= 0.02) {
        item.mesh.visible = false;
      } else {
        var g = LAB.clamp((rustAmt - item.thresh) / 0.45, 0, 1);
        if (g <= 0.01) {
          item.mesh.visible = false;
        } else {
          item.mesh.visible = true;
          var sc = item.sBase * g;
          item.mesh.scale.set(sc, sc * 0.48, sc);
        }
      }
    });

    // Water beads glisten on protected surfaces when exposed to mist
    var targetBeadOp = (coat.protects && ps.day > 0.2) ? (ps.running ? 0.84 : 0.62) : 0;
    beadMat.opacity += (targetBeadOp - beadMat.opacity) * Math.min(1, (dt || 0.016) * 8);

    // Animate 3D mist spray cone while exposure is running
    if (dt) {
      for (var i = 0; i < mistParticles.length; i++) {
        var p = mistParticles[i];
        if (ps.running) {
          p.life -= dt;
          if (p.life <= 0) {
            p.life = 0.25 + Math.random() * 0.42;
            p.maxLife = p.life;
            p.x = (Math.random() - 0.5) * 0.08;
            p.y = 2.54;
            p.z = (Math.random() - 0.5) * 0.08;
            var ang = Math.random() * Math.PI * 2;
            var spd = 0.35 + Math.random() * 1.45;
            p.vx = Math.cos(ang) * spd;
            p.vz = Math.sin(ang) * spd * 0.52;
            p.vy = -2.4 - Math.random() * 1.5;
            p.mesh.visible = true;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          if (p.y <= 0.88) {
            p.life = 0;
            p.mesh.visible = false;
          } else {
            p.mesh.position.set(p.x, p.y, p.z);
            var frac = p.life / p.maxLife;
            p.mat.opacity = Math.sin(frac * Math.PI) * 0.72;
            var ds = 0.7 + (1 - frac) * 0.9;
            p.mesh.scale.set(ds, ds * 1.35, ds);
          }
        } else {
          if (p.mesh.visible) {
            p.mat.opacity = Math.max(0, p.mat.opacity - dt * 4);
            if (p.mat.opacity <= 0.01) p.mesh.visible = false;
          }
        }
      }
      var glowTgt = hoveredSprayer && !ps.running ? 0.75 : 0;
      nozzleGlowMat.opacity += (glowTgt - nozzleGlowMat.opacity) * Math.min(1, dt * 10);
    }
  }

  /* ───────────────────────── Right-Panel UI Sync ───────────────────────── */
  function updateConditionsUI() {
    var cs = state.cond;
    var cfg = TUBES[cs.selected];
    var dayInt = Math.round(cs.day * 10) / 10;

    LAB.$('cond-name').textContent = cfg.name;
    LAB.$('cond-env').textContent = cfg.env;

    var rustEl = LAB.$('cond-rust');
    var verdEl = LAB.$('cond-verdict');

    if (dayInt < 0.5) {
      rustEl.textContent = 'Shiny silver (Day 0)';
      rustEl.className = '';
      verdEl.textContent = cfg.verdictDay0;
      verdEl.className = '';
    } else if (cfg.rustRate === 0) {
      rustEl.textContent = '100% Shiny silver — no rust';
      rustEl.className = 'neg';
      verdEl.textContent = dayInt >= 7 ? cfg.verdictFull : cfg.verdictMid;
      verdEl.className = 'neg';
    } else {
      var pct = Math.min(100, Math.round((cs.day / 10) * 100 * (cfg.isSalty ? 1.25 : 0.85)));
      if (dayInt < 4) {
        rustEl.textContent = (cfg.isSalty ? 'Noticeable rust patches (' : 'Early orange spots (') + pct + '%)';
      } else {
        rustEl.textContent = (cfg.isSalty ? 'Thick crusty rust flakes (' : 'Heavy reddish-brown crust (') + pct + '%)';
      }
      rustEl.className = 'pos';
      verdEl.textContent = dayInt >= 7 ? cfg.verdictFull : cfg.verdictMid;
      verdEl.className = 'pos';
    }

    LAB.$('cond-explain').innerHTML = cfg.note;

    var runBtn = LAB.$('cond-run');
    if (cs.running) {
      runBtn.textContent = 'Pause simulation';
    } else if (cs.day >= 9.95) {
      runBtn.textContent = 'Replay 10 days';
    } else {
      runBtn.textContent = 'Run 10 days';
    }

    var inspectedCount = Object.keys(cs.inspected).length;
    var stepDone = (cs.ranDays && inspectedCount >= 3) ? 3 : (cs.day > 0.5 ? 2 : 1);
    LAB.steps('cond-steps', stepDone);

    if (activeTab === 'conditions' && chipEl) {
      chipEl.textContent = 'Day ' + Math.round(cs.day) + ' · ' + cfg.name;
    }
  }

  function renderPreventTable() {
    var log = state.prev.log;
    if (!log.length) return '<span class="sub">No coatings tested yet.</span>';
    var rows = log.map(function (r) {
      var cls = r.protects ? 'neg' : 'pos';
      return '<tr><td>' + r.short + '</td><td><b class="' + cls + '">' + r.shortResult + '</b></td></tr>';
    }).join('');
    return '<table><thead><tr><th>Material / Coating</th><th>After 10 Days Mist</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  function updatePreventUI() {
    var ps = state.prev;
    var coat = COATINGS[ps.coat];

    LAB.$('prev-name').textContent = coat.name;
    LAB.$('prev-days').textContent = 'Day ' + Math.round(ps.day) + ' of 10';
    LAB.$('prev-mech').textContent = coat.mech;

    var resEl = LAB.$('prev-result');
    if (ps.running) {
      resEl.textContent = 'Spraying moist air… Day ' + Math.round(ps.day);
      resEl.className = '';
    } else if (ps.exposed) {
      resEl.textContent = coat.resultText;
      resEl.className = coat.cls;
    } else {
      resEl.textContent = 'Ready to spray moist air';
      resEl.className = '';
    }

    LAB.$('prev-table').innerHTML = renderPreventTable();
    LAB.$('prev-explain').innerHTML = coat.note;

    var expBtn = LAB.$('prev-expose');
    expBtn.disabled = ps.running;
    expBtn.textContent = ps.running ? 'Spraying moist air…' : 'Expose to moist air (10 days)';

    var testedBare = !!ps.testedMap.bare;
    var testedProt = Object.keys(ps.testedMap).filter(function (k) { return k !== 'bare'; }).length;
    var step = (testedBare && testedProt >= 2) ? 3 : (ps.exposed ? 2 : 1);
    LAB.steps('prev-steps', step);

    if (activeTab === 'prevent' && chipEl) {
      chipEl.textContent = coat.short + ' · Day ' + Math.round(ps.day) + '/10';
    }
  }

  /* ───────────────────────── Camera, Raycasting & Pointer Controls ───────────────────────── */
  function applyCamPreset(tabKey, immediate) {
    var p = CAM_PRESETS[tabKey] || CAM_PRESETS.conditions;
    cam.tTheta = p.theta;
    cam.tPhi = p.phi;
    cam.tRadius = p.radius;
    cam.tTx = p.tx;
    cam.tTy = p.ty;
    if (immediate) {
      cam.theta = p.theta;
      cam.phi = p.phi;
      cam.radius = p.radius;
      cam.tx = p.tx;
      cam.ty = p.ty;
    }
  }

  function updateCamera(dt) {
    var k = Math.min(1, dt * 10);
    cam.theta  += (cam.tTheta  - cam.theta)  * k;
    cam.phi    += (cam.tPhi    - cam.phi)    * k;
    cam.radius += (cam.tRadius - cam.radius) * k;
    cam.tx     += (cam.tTx     - cam.tx)     * k;
    cam.ty     += (cam.tTy     - cam.ty)     * k;

    targetVec.set(cam.tx, cam.ty, 0);
    var sp = Math.sin(cam.phi);
    camera.position.set(
      cam.tx + cam.radius * sp * Math.sin(cam.theta),
      cam.ty + cam.radius * Math.cos(cam.phi),
      cam.radius * sp * Math.cos(cam.theta)
    );
    camera.lookAt(targetVec);
  }

  function raycastStage(clientX, clientY) {
    if (!canvas3d || !camera) return null;
    var rect = canvas3d.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);

    if (activeTab === 'conditions') {
      var meshes = tubePickables.map(function (t) { return t.mesh; });
      var hits = raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) return { type: 'tube', id: hits[0].object.userData.tubeId };
    } else if (activeTab === 'prevent' && sprayerPickGroup) {
      var sHits = raycaster.intersectObject(sprayerPickGroup, true);
      if (sHits.length > 0) return { type: 'sprayer' };
    }
    return null;
  }

  function selectTube(id, focusCam) {
    if (!TUBES[id]) return;
    state.cond.selected = id;
    state.cond.inspected[id] = true;
    if (setTubeSeg) setTubeSeg(id, true);
    if (focusCam) {
      state.cond.focusedTube = id;
      cam.tTx = TUBE_XS[id] * 0.85;
      cam.tTy = 1.28;
      cam.tRadius = 5.3;
      cam.tPhi = 1.16;
      cam.tTheta = 0.06;
    } else {
      state.cond.focusedTube = null;
    }
    updateConditions3D();
    updateConditionsUI();
  }

  function startExpose() {
    var ps = state.prev;
    if (ps.running) return;
    ps.day = 0;
    ps.exposed = false;
    ps.running = true;
    updatePrevent3D(0, true);
    updatePreventUI();
  }

  function wirePointerControls() {
    canvas3d.addEventListener('pointerdown', function (ev) {
      activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      try { canvas3d.setPointerCapture(ev.pointerId); } catch (e) {}

      var ids = Object.keys(activePointers);
      if (ids.length === 2) {
        var p0 = activePointers[ids[0]], p1 = activePointers[ids[1]];
        pinchDist0 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        pointerMode = 'pinch';
        return;
      }
      downPos.x = ev.clientX;
      downPos.y = ev.clientY;
      lastPtr.x = ev.clientX;
      lastPtr.y = ev.clientY;
      var hit = raycastStage(ev.clientX, ev.clientY);
      pointerMode = hit ? 'clickCandidate' : 'orbit';
    });

    canvas3d.addEventListener('pointermove', function (ev) {
      if (activePointers[ev.pointerId]) {
        activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      }
      var ids = Object.keys(activePointers);
      if (ids.length === 2 && pointerMode === 'pinch') {
        var p0 = activePointers[ids[0]], p1 = activePointers[ids[1]];
        var dist = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        if (pinchDist0 > 0) {
          cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / dist), 4.2, 13.5);
          pinchDist0 = dist;
        }
        return;
      }

      if (pointerMode === 'clickCandidate') {
        if (Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) > 7) {
          pointerMode = 'orbit';
        }
      }

      if (pointerMode === 'orbit') {
        var dx = ev.clientX - lastPtr.x;
        var dy = ev.clientY - lastPtr.y;
        lastPtr.x = ev.clientX;
        lastPtr.y = ev.clientY;
        cam.tTheta = LAB.clamp(cam.tTheta - dx * 0.0075, -1.25, 1.25);
        cam.tPhi   = LAB.clamp(cam.tPhi   - dy * 0.0065,  0.55, 1.48);
        return;
      }

      // Hover feedback
      var hit = raycastStage(ev.clientX, ev.clientY);
      var newTube = (hit && hit.type === 'tube') ? hit.id : null;
      var newSpray = !!(hit && hit.type === 'sprayer');
      if (newTube !== hoveredTubeId) {
        hoveredTubeId = newTube;
        updateConditions3D();
      }
      hoveredSprayer = newSpray;
      canvas3d.style.cursor = hit ? 'pointer' : 'grab';
    });

    function onUp(ev) {
      if (pointerMode === 'clickCandidate') {
        var hit = raycastStage(ev.clientX, ev.clientY);
        if (hit && hit.type === 'tube') {
          if (state.cond.focusedTube === hit.id) {
            state.cond.focusedTube = null;
            applyCamPreset('conditions', false);
          } else {
            selectTube(hit.id, true);
          }
        } else if (hit && hit.type === 'sprayer') {
          startExpose();
        }
      }
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (Object.keys(activePointers).length === 0) pointerMode = null;
    }
    canvas3d.addEventListener('pointerup', onUp);
    canvas3d.addEventListener('pointercancel', onUp);

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.tRadius = LAB.clamp(cam.tRadius + ev.deltaY * 0.0055, 4.2, 13.5);
    }, { passive: false });
  }

  /* ───────────────────────── Shared Renderer Initialization ───────────────────────── */
  function resize3D() {
    if (!canvas3d || !renderer || !camera) return;
    var r = canvas3d.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  }

  function init3DOnce() {
    if (initialized3D) return;
    initialized3D = true;

    canvas3d = LAB.$('c-lab3d');
    chipEl = LAB.$('lab3d-chip');
    toolsEl = LAB.$('lab3d-tools');

    renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    } else if ('outputEncoding' in renderer && THREE.sRGBEncoding) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeaf0f7);
    scene.fog = new THREE.Fog(0xeaf0f7, 16, 30);

    camera = new THREE.PerspectiveCamera(36, 1.35, 0.1, 60);

    // Bright studio 3-point + hemisphere lighting
    var hemi = new THREE.HemisphereLight(0xf8fbff, 0xbfa98e, 0.72);
    scene.add(hemi);

    var key = new THREE.DirectionalLight(0xfff9f0, 1.35);
    key.position.set(4.8, 7.6, 5.4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 24;
    key.shadow.camera.left = -5.5;
    key.shadow.camera.right = 5.5;
    key.shadow.camera.top = 5.5;
    key.shadow.camera.bottom = -4.5;
    key.shadow.bias = -0.0005;
    scene.add(key);

    var fill = new THREE.DirectionalLight(0xd8e8ff, 0.55);
    fill.position.set(-5.2, 4.4, 3.2);
    scene.add(fill);

    var rim = new THREE.DirectionalLight(0xffffff, 0.35);
    rim.position.set(0.5, 4.0, -5.5);
    scene.add(rim);

    // Load Nano Banana PBR textures with clean procedural fallbacks
    var woodPair    = loadTexturePair('textures/wood-albedo.jpg', makeFallbackWood, 2, 1);
    var ceramicPair = loadTexturePair('textures/ceramic-albedo.jpg', makeFallbackCeramic, 1, 1);
    var wallPair    = loadTexturePair('textures/wall-albedo.jpg', makeFallbackWall, 3, 2);

    scene.add(buildStudioBackdrop(wallPair));
    scene.add(buildWoodenTable(woodPair));

    conditionsGroup = buildConditionsScene(woodPair);
    preventGroup    = buildPreventScene(ceramicPair);
    scene.add(conditionsGroup);
    scene.add(preventGroup);

    wirePointerControls();
    LAB.$('btn-reset-view').addEventListener('click', function () {
      state.cond.focusedTube = null;
      applyCamPreset(activeTab, false);
    });

    if (window.ResizeObserver) {
      new ResizeObserver(resize3D).observe(canvas3d);
    } else {
      window.addEventListener('resize', resize3D);
    }

    applyCamPreset('conditions', true);
    updateConditions3D();
    updatePrevent3D(0, true);
    resize3D();
  }

  /* ───────────────────────── Animation Frame Loop ───────────────────────── */
  function step3D(dt) {
    if (!initialized3D) return;

    if (activeTab === 'conditions' && state.cond.running) {
      state.cond.day = Math.min(10, state.cond.day + dt * 2.2);
      state.cond.ranDays = true;
      if (setDaySlider) setDaySlider(state.cond.day);
      if (state.cond.day >= 10) {
        state.cond.running = false;
        updateConditionsUI();
      }
    }

    if (activeTab === 'prevent') {
      var ps = state.prev;
      if (ps.running) {
        ps.day = Math.min(10, ps.day + dt * 2.6);
        if (ps.day >= 10) {
          ps.running = false;
          ps.exposed = true;
          ps.testedMap[ps.coat] = true;
          var coat = COATINGS[ps.coat];
          var exists = ps.log.some(function (r) { return r.key === ps.coat; });
          if (!exists) {
            ps.log.unshift({ key: ps.coat, short: coat.short, protects: coat.protects, shortResult: coat.shortResult });
          }
        }
        updatePreventUI();
      }
      updatePrevent3D(dt, false);
    }

    updateCamera(dt);
    renderer.render(scene, camera);
  }

  /* ───────────────────────── Tab Switching & Wiring ───────────────────────── */
  function activateTab(tabKey) {
    init3DOnce();
    activeTab = tabKey;

    // Reparent shared 3D canvas + overlay chip/tools into active tab's stage
    var stage = LAB.$('stage-' + tabKey);
    if (stage && canvas3d.parentNode !== stage) {
      stage.insertBefore(canvas3d, stage.firstChild);
      stage.appendChild(chipEl);
      stage.appendChild(toolsEl);
    }

    conditionsGroup.visible = (tabKey === 'conditions');
    preventGroup.visible    = (tabKey === 'prevent');

    state.cond.focusedTube = null;
    applyCamPreset(tabKey, false);
    if (tabKey === 'conditions') {
      updateConditions3D();
      updateConditionsUI();
    } else {
      updatePrevent3D(0, true);
      updatePreventUI();
    }
    resize3D();
  }

  function wireConditionsControls() {
    setDaySlider = LAB.range('cond-day', function (v) {
      return 'Day ' + Math.round(v);
    }, function (v) {
      state.cond.day = v;
      if (v > 0.5) state.cond.ranDays = true;
      updateConditions3D();
      updateConditionsUI();
    });

    setTubeSeg = LAB.seg('cond-tube-seg', function (v) {
      selectTube(v, true);
    });

    LAB.$('cond-run').addEventListener('click', function () {
      var cs = state.cond;
      if (cs.running) {
        cs.running = false;
      } else {
        if (cs.day >= 9.95) {
          cs.day = 0;
          if (setDaySlider) setDaySlider(0);
        }
        cs.running = true;
      }
      updateConditionsUI();
    });

    LAB.$('cond-inspect').addEventListener('click', function () {
      var idx = TUBE_ORDER.indexOf(state.cond.selected);
      var nextId = TUBE_ORDER[(idx + 1) % TUBE_ORDER.length];
      selectTube(nextId, true);
    });

    LAB.$('cond-reset').addEventListener('click', function () {
      state.cond.running = false;
      state.cond.day = 0;
      state.cond.selected = 'A';
      state.cond.focusedTube = null;
      state.cond.inspected = { A: true };
      state.cond.ranDays = false;
      if (setDaySlider) setDaySlider(0);
      if (setTubeSeg) setTubeSeg('A', true);
      applyCamPreset('conditions', false);
      updateConditions3D();
      updateConditionsUI();
    });
  }

  function wirePreventControls() {
    setCoatSeg = LAB.seg('prev-coat', function (v) {
      state.prev.coat = v;
      state.prev.running = false;
      state.prev.day = 0;
      state.prev.exposed = false;
      updatePrevent3D(0, true);
      updatePreventUI();
    });

    LAB.$('prev-expose').addEventListener('click', startExpose);

    LAB.$('prev-next').addEventListener('click', function () {
      var idx = COAT_ORDER.indexOf(state.prev.coat);
      var nextKey = COAT_ORDER[(idx + 1) % COAT_ORDER.length];
      if (setCoatSeg) setCoatSeg(nextKey);
    });

    LAB.$('prev-reset').addEventListener('click', function () {
      state.prev.coat = 'bare';
      state.prev.day = 0;
      state.prev.running = false;
      state.prev.exposed = false;
      state.prev.testedMap = {};
      state.prev.log = [];
      if (setCoatSeg) setCoatSeg('bare', true);
      applyCamPreset('prevent', false);
      updatePrevent3D(0, true);
      updatePreventUI();
    });
  }

  /* ───────────────────────── Register 2 Top Tabs with kit main.js ───────────────────────── */
  LAB.register('conditions', {
    init: function () {
      init3DOnce();
      wireConditionsControls();
      updateConditionsUI();
    },
    show: function () {
      activateTab('conditions');
    },
    frame: function (dt) {
      step3D(dt);
    }
  });

  LAB.register('prevent', {
    init: function () {
      init3DOnce();
      wirePreventControls();
      updatePreventUI();
    },
    show: function () {
      activateTab('prevent');
    },
    frame: function (dt) {
      step3D(dt);
    }
  });
})();
