/* Ch 4 Topic 4: Uses of Metals and Non-Metals — 3D Everyday Materials Showcase
 * Single focused 3D lab on a Class 6 wooden lab bench + minimal studio backdrop.
 * A center-elevated circular porcelain/wood display turntable pedestal presents 8 detailed
 * 3D everyday NCERT Class 7 applications above a frosted bottom classify dock.
 */
(function () {
  var ITEMS = [
    {
      id: 'wire',
      name: 'Electrical Wire',
      material: 'Copper',
      type: 'metal',
      typeLabel: 'Metal',
      clue: 'Ductile (drawn into thin wires) & excellent electrical conductor',
      detail: '<b>Copper</b> is a <b>metal</b> that is both <b>ductile</b> (can be stretched into long thin wires without snapping) and an excellent <b>conductor of electricity</b>, making it ideal for household electrical wiring.'
    },
    {
      id: 'foil',
      name: 'Food Wrapping Foil',
      material: 'Aluminium',
      type: 'metal',
      typeLabel: 'Metal',
      clue: 'Highly malleable (beaten into super-thin sheets) & lightweight',
      detail: '<b>Aluminium</b> is a lightweight <b>metal</b> with very high <b>malleability</b> — it can be rolled into paper-thin sheets (foil) that keep food fresh, clean, and warm.'
    },
    {
      id: 'bell',
      name: 'School Bell',
      material: 'Brass / Metal',
      type: 'metal',
      typeLabel: 'Metal',
      clue: 'Sonorous — produces a loud, clear ringing sound when struck',
      detail: '<b>Brass</b> (a copper–zinc metal alloy) is strongly <b>sonorous</b>: when the clapper strikes the dome, the metal vibrates freely to create a loud, clear ringing sound heard across the school.'
    },
    {
      id: 'pan',
      name: 'Cooking Pan',
      material: 'Iron / Aluminium',
      type: 'metal',
      typeLabel: 'Metal',
      clue: 'Good conductor of heat with a high melting point',
      detail: '<b>Iron</b> and <b>aluminium</b> are <b>metals</b> that conduct heat quickly and evenly from the stove to food, while the non-metal plastic/wood handle stays cool enough to hold safely.'
    },
    {
      id: 'oxygen',
      name: 'Hospital Oxygen Cylinder',
      material: 'Oxygen',
      type: 'nonmetal',
      typeLabel: 'Non-metal',
      clue: 'Essential gas for breathing, respiration, and medical life support',
      detail: '<b>Oxygen (O₂)</b> is a vital <b>non-metal</b> gas needed by all living beings for respiration. Hospitals store purified oxygen in pressurized cylinders to help patients breathe.'
    },
    {
      id: 'water',
      name: 'Water Purification Tank',
      material: 'Chlorine',
      type: 'nonmetal',
      typeLabel: 'Non-metal',
      clue: 'Disinfects drinking water by killing harmful germs and bacteria',
      detail: '<b>Chlorine</b> is a <b>non-metal</b> widely used in municipal water purification plants and tablets to kill harmful disease-causing germs and make drinking water safe.'
    },
    {
      id: 'fertilizer',
      name: 'Farm Fertilizer Sack',
      material: 'Nitrogen & Phosphorus',
      type: 'nonmetal',
      typeLabel: 'Non-metal',
      clue: 'Key plant nutrients (NPK) that boost healthy crop growth',
      detail: '<b>Nitrogen</b> and <b>Phosphorus</b> are essential <b>non-metals</b> added to agricultural fertilizers (like NPK) to enrich soil nutrients and help farmers grow healthy, abundant crops.'
    },
    {
      id: 'pencil',
      name: 'Drawing Pencil',
      material: 'Graphite (Carbon)',
      type: 'nonmetal',
      typeLabel: 'Non-metal',
      clue: 'Soft, slippery layers leave clean dark marks on paper',
      detail: '<b>Graphite</b> is a soft crystalline form of <b>carbon (a non-metal)</b>. Its microscopic layers slide off easily onto paper, leaving crisp dark marks for writing and sketching.'
    }
  ];

  // Exact Class 6 wooden lab bench constants
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;
  var PEDESTAL_TOP_Y = 0.56;

  // Logical state
  var idx = 0;
  var inspected = false;
  var answers = {}; // idx -> { choice, correct }

  // 3D engine state
  var initialized3D = false;
  var canvas3d, renderer, scene, camera;
  var turntableGroup, objectHolder, pedRingMat, pedGlowLight;
  var itemModels = {};
  var animRefs = {}; // per-model animated parts (clapper, waveRing, bubbles, sparks, heatGlow)
  var hoveredObject = false;
  var clockTime = 0;
  var popScale = 1;

  // Camera framing: keeps rotating object elevated neatly above the frosted bottom dock
  var DEFAULT_CAM = { theta: 0.26, phi: 1.12, radius: 7.45, ty: 1.02 };
  var INSPECT_CAM = { theta: 0.22, phi: 1.08, radius: 5.55, ty: 1.24 };
  var targetVec = new THREE.Vector3(0, DEFAULT_CAM.ty, 0);
  var cam = {
    theta: DEFAULT_CAM.theta, phi: DEFAULT_CAM.phi, radius: DEFAULT_CAM.radius, ty: DEFAULT_CAM.ty,
    tTheta: DEFAULT_CAM.theta, tPhi: DEFAULT_CAM.phi, tRadius: DEFAULT_CAM.radius, tTy: DEFAULT_CAM.ty
  };

  // Pointer & raycaster
  var raycaster = new THREE.Raycaster();
  var pointerNdc = new THREE.Vector2();
  var activePointers = {};
  var pointerMode = null; // 'orbit' | 'pinch' | 'objCandidate' | null
  var downPos = { x: 0, y: 0 };
  var lastPtr = { x: 0, y: 0 };
  var pinchDist0 = 0;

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
    ctx.fillStyle = '#875732';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(4042026);
    for (var p = 0; p < 5; p++) {
      var py = p * (h / 5);
      ctx.fillStyle = p % 2 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,225,188,0.04)';
      ctx.fillRect(0, py, w, h / 5);
      ctx.fillStyle = 'rgba(42,20,8,0.20)';
      ctx.fillRect(0, py, w, 2);
    }
    for (var i = 0; i < 320; i++) {
      ctx.fillStyle = rand() > 0.4 ? 'rgba(46,22,8,0.09)' : 'rgba(196,142,92,0.08)';
      ctx.fillRect(0, rand() * h, w, 1 + rand() * 2.5);
    }
  }

  function makeFallbackCeramic(ctx, w, h) {
    ctx.fillStyle = '#f6f8fb';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(40433);
    for (var i = 0; i < 160; i++) {
      ctx.fillStyle = 'rgba(148,163,184,0.12)';
      ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
  }

  function makeFallbackWall(ctx, w, h) {
    ctx.fillStyle = '#eaf0f6';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(148,163,184,0.28)';
    for (var x = 128; x < w; x += 128) ctx.fillRect(x, 0, 2, h);
  }

  function makeFallbackPaper(ctx, w, h) {
    ctx.fillStyle = '#fbfaf5';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(40455);
    for (var i = 0; i < 200; i++) {
      ctx.fillStyle = 'rgba(148,163,184,0.09)';
      ctx.fillRect(rand() * w, rand() * h, 6, 1.5);
    }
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

  /* ───────────────────────── Shared Studio Backdrop, Wooden Bench & Turntable Pedestal ───────────────────────── */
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
      rail.castShadow = true; rail.receiveShadow = true;
      g.add(rail);
    });

    var legH = Math.abs(FLOOR_Y) - TABLE_THICK;
    var legGeo = new THREE.CylinderGeometry(0.18, 0.13, legH, 16);
    var lx = TABLE_W * 0.5 - 0.52;
    var lz = TABLE_D * 0.5 - 0.52;
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(function (p) {
      var leg = new THREE.Mesh(legGeo, woodLegMat);
      leg.position.set(p[0], -TABLE_THICK - legH * 0.5, p[1]);
      leg.castShadow = true; leg.receiveShadow = true;
      g.add(leg);
    });

    return g;
  }

  function buildPedestal(ceramicPair, woodPair) {
    var root = new THREE.Group();

    // Sleek dark-oxford & walnut elevated pedestal base so 3D object sits clearly above bottom dock
    var plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.78, 1.94, 0.24, 48),
      new THREE.MeshStandardMaterial({ color: 0x0f2b4c, roughness: 0.42, metalness: 0.18 })
    );
    plinth.position.y = 0.12;
    plinth.castShadow = true; plinth.receiveShadow = true;
    root.add(plinth);

    // Warm wood mid-tier collar
    var mid = new THREE.Mesh(
      new THREE.CylinderGeometry(1.66, 1.72, 0.18, 48),
      new THREE.MeshStandardMaterial({ map: woodPair.albedo, color: 0xd9b898, roughness: 0.52, metalness: 0.06 })
    );
    mid.position.y = 0.33;
    mid.castShadow = true; mid.receiveShadow = true;
    root.add(mid);

    // Smooth porcelain rotating turntable platter (top at y = PEDESTAL_TOP_Y = 0.56)
    turntableGroup = new THREE.Group();
    turntableGroup.position.y = 0.42;
    root.add(turntableGroup);

    var platter = new THREE.Mesh(
      new THREE.CylinderGeometry(1.62, 1.66, 0.14, 48),
      new THREE.MeshStandardMaterial({
        map: ceramicPair.albedo,
        bumpMap: ceramicPair.bump,
        bumpScale: 0.004,
        roughness: 0.22,
        metalness: 0.08
      })
    );
    platter.position.y = 0.07;
    platter.castShadow = true; platter.receiveShadow = true;
    turntableGroup.add(platter);

    // Accent golden inspection rim around platter edge
    pedRingMat = new THREE.MeshStandardMaterial({
      color: 0xffc20e,
      emissive: 0xffb703,
      emissiveIntensity: 0.12,
      roughness: 0.28,
      metalness: 0.72
    });
    var rim = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.032, 14, 64), pedRingMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.135;
    turntableGroup.add(rim);

    pedGlowLight = new THREE.PointLight(0xffd24c, 0, 5.0);
    pedGlowLight.position.set(0, 1.25, 0);
    root.add(pedGlowLight);

    // Object mount sitting flush on platter top (local y = 0.14 -> world y = 0.56)
    objectHolder = new THREE.Group();
    objectHolder.position.y = 0.14;
    turntableGroup.add(objectHolder);

    return root;
  }

  /* ───────────────────────── 8 Detailed 3D Everyday Object Builders ───────────────────────── */
  function buildElectricalWire() {
    var g = new THREE.Group();
    var jacketMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.42, metalness: 0.06 });
    var copperMat = new THREE.MeshStandardMaterial({ color: 0xd9753b, roughness: 0.22, metalness: 0.88 });
    var collarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });

    // Thick coiled insulated cable loop resting cleanly on pedestal
    var coilPts = [];
    for (var i = 0; i <= 48; i++) {
      var u = i / 48;
      var ang = -0.35 + u * Math.PI * 3.15;
      var rad = 0.72 + Math.sin(u * Math.PI) * 0.10;
      var y = 0.14 + u * 0.38;
      coilPts.push(new THREE.Vector3(Math.cos(ang) * rad, y, Math.sin(ang) * rad));
    }
    var jacketCurve = new THREE.CatmullRomCurve3(coilPts);
    var jacketMesh = new THREE.Mesh(new THREE.TubeGeometry(jacketCurve, 72, 0.105, 14, false), jacketMat);
    jacketMesh.castShadow = true; jacketMesh.receiveShadow = true;
    g.add(jacketMesh);

    // Stripped gleaming braided copper wire strands fanning out from the upper lead end!
    var endPt = coilPts[coilPts.length - 1];
    var sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.12, 18), collarMat);
    sleeve.position.copy(endPt);
    sleeve.rotation.set(0.3, 0.2, -0.65);
    g.add(sleeve);

    var sparks = [];
    var sparkMat = new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.0 });
    for (var s = 0; s < 7; s++) {
      var a = (s / 7) * Math.PI * 2;
      var rOff = s === 0 ? 0 : 0.048;
      var sp0 = endPt.clone().add(new THREE.Vector3(Math.cos(a) * rOff, Math.sin(a) * rOff, 0));
      var sp1 = sp0.clone().add(new THREE.Vector3(0.42 + Math.cos(a) * 0.08, 0.32 + Math.sin(a) * 0.08, 0.22));
      var sp2 = sp1.clone().add(new THREE.Vector3(0.32 + Math.cos(a) * 0.18, 0.10 + Math.sin(a) * 0.16, 0.24));
      var strand = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3([sp0, sp1, sp2]), 18, 0.022, 8, false),
        copperMat
      );
      strand.castShadow = true;
      g.add(strand);
    }

    // Animated golden electron pulses gliding along cable when inspected
    for (var e = 0; e < 5; e++) {
      var dot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), sparkMat);
      g.add(dot);
      sparks.push({ mesh: dot, phase: e / 5 });
    }
    animRefs.wire = { curve: jacketCurve, sparks: sparks, sparkMat: sparkMat };
    return g;
  }

  function buildFoodFoil() {
    var g = new THREE.Group();
    var foilMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0, roughness: 0.18, metalness: 0.90, side: THREE.DoubleSide
    });
    var cardMat = new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.85, metalness: 0.02 });

    // Foil roll sitting slightly back on pedestal
    var rollGroup = new THREE.Group();
    rollGroup.position.set(0, 0.32, -0.46);
    g.add(rollGroup);

    var foilCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 1.85, 36), foilMat);
    foilCyl.rotation.z = Math.PI / 2;
    foilCyl.castShadow = true; foilCyl.receiveShadow = true;
    rollGroup.add(foilCyl);

    // Cardboard inner hollow tube peeking from both ends
    var core = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.98, 24), cardMat);
    core.rotation.z = Math.PI / 2;
    rollGroup.add(core);
    var holeMat = new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.9 });
    [-0.995, 0.995].forEach(function (ex) {
      var hole = new THREE.Mesh(new THREE.CircleGeometry(0.115, 20), holeMat);
      hole.rotation.y = ex > 0 ? Math.PI / 2 : -Math.PI / 2;
      hole.position.x = ex;
      rollGroup.add(hole);
    });

    // Unfurled gleaming metallic foil sheet curving forward with gentle crinkle waves
    var sheetGeo = new THREE.PlaneGeometry(1.78, 1.32, 26, 20);
    var pos = sheetGeo.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i);
      var y = pos.getY(i); // -0.66 (front) .. +0.66 (roll)
      var crinkle = Math.sin(x * 7.5 + y * 5.2) * 0.018 + Math.cos(x * 13.0 - y * 9.0) * 0.010;
      var lift = Math.max(0, (y + 0.25)) * 0.14;
      pos.setZ(i, crinkle + lift);
    }
    sheetGeo.computeVertexNormals();
    var sheet = new THREE.Mesh(sheetGeo, foilMat);
    sheet.rotation.x = -Math.PI / 2;
    sheet.position.set(0, 0.05, 0.28);
    sheet.castShadow = true; sheet.receiveShadow = true;
    g.add(sheet);

    return g;
  }

  function buildSchoolBell() {
    var g = new THREE.Group();
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xe6b843, roughness: 0.22, metalness: 0.88 });
    var ironMat  = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.55 });
    var woodMat  = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.62, metalness: 0.05 });

    // Wooden stand base + arched iron yoke frame holding the suspended brass school bell
    var standBase = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.14, 0.66), woodMat);
    standBase.position.y = 0.07;
    standBase.castShadow = true; standBase.receiveShadow = true;
    g.add(standBase);

    [-0.64, 0.64].forEach(function (px) {
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 1.56, 16), ironMat);
      post.position.set(px, 0.86, 0);
      post.castShadow = true;
      g.add(post);
    });
    var crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.38, 16), ironMat);
    crossBar.rotation.z = Math.PI / 2;
    crossBar.position.y = 1.62;
    crossBar.castShadow = true;
    g.add(crossBar);

    // Classic golden brass bell dome (LatheGeometry)
    var bellPivot = new THREE.Group();
    bellPivot.position.set(0, 1.56, 0);
    g.add(bellPivot);

    var bellPts = [
      new THREE.Vector2(0.001,  0.00),
      new THREE.Vector2(0.16,  -0.02),
      new THREE.Vector2(0.28,  -0.16),
      new THREE.Vector2(0.34,  -0.52),
      new THREE.Vector2(0.42,  -0.78),
      new THREE.Vector2(0.56,  -0.96),
      new THREE.Vector2(0.58,  -1.00),
      new THREE.Vector2(0.51,  -1.00),
      new THREE.Vector2(0.36,  -0.74),
      new THREE.Vector2(0.24,  -0.18),
      new THREE.Vector2(0.001, -0.10)
    ];
    var bellMesh = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 40), brassMat);
    bellMesh.castShadow = true; bellMesh.receiveShadow = true;
    bellPivot.add(bellMesh);

    // Swinging clapper rod & brass ball inside bell
    var clapper = new THREE.Group();
    clapper.position.y = -0.16;
    var cRod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.86, 12), ironMat);
    cRod.position.y = -0.43;
    clapper.add(cRod);
    var cBall = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), brassMat);
    cBall.position.y = -0.88;
    clapper.add(cBall);
    bellPivot.add(clapper);

    // Golden sound wave rings emitted when inspected
    var waveMat = new THREE.MeshBasicMaterial({
      color: 0xffc20e, transparent: true, opacity: 0.0, side: THREE.DoubleSide
    });
    var waveRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.69, 36), waveMat);
    waveRing.rotation.x = Math.PI / 2;
    waveRing.position.y = 0.60;
    g.add(waveRing);

    animRefs.bell = { bellPivot: bellPivot, clapper: clapper, waveRing: waveRing, waveMat: waveMat };
    return g;
  }

  function buildCookingPan() {
    var g = new THREE.Group();
    var metalExtMat = new THREE.MeshStandardMaterial({ color: 0xb8c4d0, roughness: 0.24, metalness: 0.86 });
    var panDarkMat  = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.65 });
    var handleMat   = new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: 0.72, metalness: 0.06 });
    var rivetMat    = new THREE.MeshStandardMaterial({ color: 0xd9a838, roughness: 0.25, metalness: 0.82 });

    var panGroup = new THREE.Group();
    panGroup.position.set(-0.26, 0.04, 0);
    g.add(panGroup);

    // Flared skillet bowl (LatheGeometry)
    var panPts = [
      new THREE.Vector2(0.001, 0.00),
      new THREE.Vector2(0.76,  0.00),
      new THREE.Vector2(0.84,  0.06),
      new THREE.Vector2(0.98,  0.34),
      new THREE.Vector2(1.02,  0.36),
      new THREE.Vector2(0.94,  0.36),
      new THREE.Vector2(0.80,  0.10),
      new THREE.Vector2(0.001, 0.08)
    ];
    var panBody = new THREE.Mesh(new THREE.LatheGeometry(panPts, 44), metalExtMat);
    panBody.castShadow = true; panBody.receiveShadow = true;
    panGroup.add(panBody);

    // Inner dark seasoned cooking floor
    var innerFloor = new THREE.Mesh(new THREE.CircleGeometry(0.78, 36), panDarkMat);
    innerFloor.rotation.x = -Math.PI / 2;
    innerFloor.position.y = 0.086;
    panGroup.add(innerFloor);

    // Insulated dark phenolic handle extending right (+X)
    var neck = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.16), metalExtMat);
    neck.position.set(1.04, 0.36, 0);
    neck.rotation.z = 0.22;
    panGroup.add(neck);

    var grip = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.092, 1.05, 18), handleMat);
    grip.rotation.z = Math.PI / 2 - 0.18;
    grip.scale.set(1, 1, 0.72);
    grip.position.set(1.56, 0.48, 0);
    grip.castShadow = true;
    panGroup.add(grip);

    // Two brass rivets on pan interior wall
    [-0.045, 0.045].forEach(function (rz) {
      var riv = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), rivetMat);
      riv.position.set(0.92, 0.31, rz);
      panGroup.add(riv);
    });

    // Subtle warm thermal conduction glow disk underneath pan when inspected
    var heatMat = new THREE.MeshBasicMaterial({
      color: 0xf97316, transparent: true, opacity: 0.0, side: THREE.DoubleSide
    });
    var heatGlow = new THREE.Mesh(new THREE.CircleGeometry(0.84, 36), heatMat);
    heatGlow.rotation.x = -Math.PI / 2;
    heatGlow.position.set(-0.26, 0.02, 0);
    g.add(heatGlow);

    animRefs.pan = { heatMat: heatMat };
    return g;
  }

  function buildOxygenCylinder() {
    var g = new THREE.Group();
    var bodyMat  = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.30, metalness: 0.36 });
    var whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.14 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a838, roughness: 0.26, metalness: 0.80 });
    var darkMat  = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.50 });

    // Lower cylindrical teal medical body
    var cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.25, 36), bodyMat);
    cyl.position.y = 0.625;
    cyl.castShadow = true; cyl.receiveShadow = true;
    g.add(cyl);

    // Crisp hospital-white shoulder dome (standard medical O2 colour code!)
    var shoulder = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
      whiteMat
    );
    shoulder.position.y = 1.25;
    shoulder.castShadow = true;
    g.add(shoulder);

    // Crisp O2 band decal around cylinder
    var c = document.createElement('canvas');
    c.width = 512; c.height = 192;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(0, 0, 512, 192);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 24, 512, 144);
    ctx.fillStyle = '#002147';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 76px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('O₂', 128, 86);
    ctx.fillText('O₂', 384, 86);
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillStyle = '#0f766e';
    ctx.fillText('MEDICAL OXYGEN', 128, 142);
    ctx.fillText('MEDICAL OXYGEN', 384, 142);
    var lblTex = new THREE.CanvasTexture(c);
    setSRGB(lblTex);
    var band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.425, 0.425, 0.46, 36, 1, true),
      new THREE.MeshStandardMaterial({ map: lblTex, roughness: 0.35 })
    );
    band.position.y = 0.78;
    g.add(band);

    // Brass valve neck + top handwheel + pressure gauge dial
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.24, 20), brassMat);
    neck.position.y = 1.76;
    neck.castShadow = true;
    g.add(neck);

    var valve = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 10, 24), darkMat);
    valve.rotation.x = Math.PI / 2;
    valve.position.y = 1.92;
    g.add(valve);

    var gaugeStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.22, 12), brassMat);
    gaugeStem.rotation.z = Math.PI / 2;
    gaugeStem.position.set(0.18, 1.78, 0);
    g.add(gaugeStem);

    var gaugeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.07, 24), brassMat);
    gaugeBody.rotation.x = Math.PI / 2;
    gaugeBody.position.set(0.32, 1.78, 0);
    g.add(gaugeBody);

    var dial = new THREE.Mesh(new THREE.CircleGeometry(0.105, 20), whiteMat);
    dial.position.set(0.32, 1.78, 0.038);
    g.add(dial);

    return g;
  }

  function buildWaterPurificationTank() {
    var g = new THREE.Group();
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf0f9ff, roughness: 0.08, metalness: 0.12, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide
    });
    var waterMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.62
    });
    var steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.72 });
    var tabMat   = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });

    // Base ring & stainless lid
    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.16, 36), steelMat);
    base.position.y = 0.08;
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);

    // Clear cylindrical water jar
    var tank = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 1.48, 36, 1, true), glassMat);
    tank.position.y = 0.90;
    tank.renderOrder = 4;
    g.add(tank);

    // Sparkling clean blue water volume inside
    var water = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.18, 32), waterMat);
    water.position.y = 0.76;
    water.renderOrder = 2;
    g.add(water);

    var lid = new THREE.Mesh(new THREE.CylinderGeometry(0.70, 0.70, 0.10, 36), steelMat);
    lid.position.y = 1.66;
    lid.castShadow = true;
    g.add(lid);
    var knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 14), steelMat);
    knob.position.y = 1.76;
    g.add(knob);

    // Front tap spigot
    var tap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.30, 14), steelMat);
    tap.rotation.x = Math.PI / 2;
    tap.position.set(0, 0.32, 0.76);
    g.add(tap);
    var nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.16, 12), steelMat);
    nozzle.position.set(0, 0.24, 0.88);
    g.add(nozzle);

    // White chlorine disinfecting tablet resting near bottom + rising purifying bubbles
    var tablet = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 20), tabMat);
    tablet.position.set(0.12, 0.20, 0.08);
    g.add(tablet);

    var bubbles = [];
    var bMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.1, transparent: true, opacity: 0.82 });
    for (var b = 0; b < 8; b++) {
      var bm = new THREE.Mesh(new THREE.SphereGeometry(0.032 + (b % 3) * 0.012, 10, 10), bMat);
      var ba = (b / 8) * Math.PI * 2;
      bm.position.set(0.12 + Math.cos(ba) * 0.16, 0.28 + (b / 8) * 1.0, 0.08 + Math.sin(ba) * 0.16);
      bm.renderOrder = 3;
      g.add(bm);
      bubbles.push({ mesh: bm, phase: b / 8, x: bm.position.x, z: bm.position.z });
    }
    animRefs.water = { bubbles: bubbles };
    return g;
  }

  function buildFertilizerSack() {
    var g = new THREE.Group();

    // Custom woven burlap canvas texture with crisp "N · P · K" fertilizer print
    var c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#e7dec8';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(138, 114, 78, 0.16)';
    ctx.lineWidth = 2;
    for (var k = 0; k < 512; k += 12) {
      ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, k); ctx.lineTo(512, k); ctx.stroke();
    }
    // Green agriculture stripe + NPK text repeated around front/back
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 168, 512, 146);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 52px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('N · P · K', 128, 224);
    ctx.fillText('N · P · K', 384, 224);
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillStyle = '#dcfce7';
    ctx.fillText('FERTILIZER', 128, 278);
    ctx.fillText('FERTILIZER', 384, 278);

    var sackTex = new THREE.CanvasTexture(c);
    setSRGB(sackTex);
    var sackMat = new THREE.MeshStandardMaterial({ map: sackTex, roughness: 0.88, metalness: 0.02 });
    var ropeMat = new THREE.MeshStandardMaterial({ color: 0x9a6b3e, roughness: 0.85 });

    // Plump sculpted fertilizer sack (LatheGeometry)
    var pts = [
      new THREE.Vector2(0.001, 0.00),
      new THREE.Vector2(0.56,  0.00),
      new THREE.Vector2(0.66,  0.22),
      new THREE.Vector2(0.62,  0.74),
      new THREE.Vector2(0.42,  1.12),
      new THREE.Vector2(0.22,  1.24),
      new THREE.Vector2(0.32,  1.42),
      new THREE.Vector2(0.001, 1.40)
    ];
    var sack = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), sackMat);
    sack.scale.set(1.05, 1.0, 0.82);
    sack.position.set(-0.20, 0, 0);
    sack.castShadow = true; sack.receiveShadow = true;
    g.add(sack);

    var tie = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.032, 10, 24), ropeMat);
    tie.rotation.x = Math.PI / 2;
    tie.scale.set(1.05, 0.84, 1);
    tie.position.set(-0.20, 1.24, 0);
    g.add(tie);

    // Vibrant green healthy crop sprout growing in a tiny soil mound beside sack
    var soilMat = new THREE.MeshStandardMaterial({ color: 0x5c3d24, roughness: 0.94 });
    var leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.48, metalness: 0.04 });

    var mound = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), soilMat);
    mound.scale.set(1, 0.48, 1);
    mound.position.set(0.76, 0, 0.14);
    mound.receiveShadow = true;
    g.add(mound);

    var sprout = new THREE.Group();
    sprout.position.set(0.76, 0.12, 0.14);
    g.add(sprout);

    var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.036, 0.62, 12), leafMat);
    stem.position.y = 0.31;
    stem.castShadow = true;
    sprout.add(stem);

    [-1, 1].forEach(function (side) {
      var leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), leafMat);
      leaf.scale.set(1.35, 0.22, 0.62);
      leaf.position.set(side * 0.20, 0.56, 0);
      leaf.rotation.z = side * 0.42;
      leaf.castShadow = true;
      sprout.add(leaf);
    });
    var topLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), leafMat);
    topLeaf.scale.set(0.65, 1.35, 0.26);
    topLeaf.position.set(0, 0.72, 0);
    sprout.add(topLeaf);

    animRefs.fertilizer = { sprout: sprout };
    return g;
  }

  function buildDrawingPencil(paperPair) {
    var g = new THREE.Group();

    // Sheet of white sketch paper resting on pedestal with a neat dark graphite stroke
    var pCanvas = document.createElement('canvas');
    pCanvas.width = 512; pCanvas.height = 384;
    var ctx = pCanvas.getContext('2d');
    ctx.fillStyle = '#fbfaf5';
    ctx.fillRect(0, 0, 512, 384);
    ctx.strokeStyle = 'rgba(0,33,71,0.12)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 364);
    // Clean graphite sketch wave line
    ctx.strokeStyle = '#333a45';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(86, 250);
    ctx.bezierCurveTo(160, 110, 260, 310, 340, 160);
    ctx.quadraticCurveTo(390, 90, 426, 210);
    ctx.stroke();

    var sketchTex = new THREE.CanvasTexture(pCanvas);
    setSRGB(sketchTex);
    var sheet = new THREE.Mesh(
      new THREE.BoxGeometry(1.95, 0.024, 1.42),
      new THREE.MeshStandardMaterial({ map: sketchTex, bumpMap: paperPair.bump, bumpScale: 0.004, roughness: 0.86 })
    );
    sheet.position.y = 0.014;
    sheet.castShadow = true; sheet.receiveShadow = true;
    g.add(sheet);

    // Classic hexagonal yellow wooden pencil angled gracefully above the sketch stroke
    var pencil = new THREE.Group();
    pencil.position.set(0.04, 0.56, 0.06);
    pencil.rotation.set(0.18, 0.25, -0.58);
    g.add(pencil);

    var yellowMat  = new THREE.MeshStandardMaterial({ color: 0xf5b81d, roughness: 0.36, metalness: 0.08 });
    var woodMat    = new THREE.MeshStandardMaterial({ color: 0xe2b98a, roughness: 0.72 });
    var graphMat   = new THREE.MeshStandardMaterial({ color: 0x2c323b, roughness: 0.35, metalness: 0.40 });
    var ferruleMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.26, metalness: 0.82 });
    var eraserMat  = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.75 });

    // Hexagonal yellow shaft (6 radial segments!)
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 1.45, 6), yellowMat);
    shaft.castShadow = true;
    pencil.add(shaft);

    // Sharpened wooden cone + dark graphite core tip at bottom (-Y)
    var cone = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.34, 18), woodMat);
    cone.rotation.x = Math.PI;
    cone.position.y = -0.895;
    cone.castShadow = true;
    pencil.add(cone);

    var tip = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.15, 14), graphMat);
    tip.rotation.x = Math.PI;
    tip.position.y = -1.03;
    pencil.add(tip);

    // Silver ferrule + pink eraser at top (+Y)
    var ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.20, 20), ferruleMat);
    ferrule.position.y = 0.82;
    pencil.add(ferrule);

    var eraser = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.18, 20), eraserMat);
    eraser.position.y = 0.99;
    pencil.add(eraser);

    animRefs.pencil = { pencil: pencil };
    return g;
  }

  /* ───────────────────────── Game Flow, UI & Dock Sync ───────────────────────── */
  function showItem(newIdx) {
    idx = LAB.clamp(newIdx, 0, ITEMS.length - 1);
    inspected = false;
    popScale = 0.05;
    resetCamera();

    ITEMS.forEach(function (it, i) {
      if (itemModels[it.id]) itemModels[it.id].visible = (i === idx);
    });

    updateUI();
  }

  function toggleInspect() {
    inspected = !inspected;
    if (inspected) {
      cam.tTheta = INSPECT_CAM.theta;
      cam.tPhi = INSPECT_CAM.phi;
      cam.tRadius = INSPECT_CAM.radius;
      cam.tTy = INSPECT_CAM.ty;
    } else {
      resetCamera();
    }
    updateUI();
  }

  function classify(choice) {
    if (answers[idx]) return;
    var item = ITEMS[idx];
    var correct = (choice === item.type);
    answers[idx] = { choice: choice, correct: correct };
    updateUI();
  }

  function resetAll() {
    answers = {};
    showItem(0);
  }

  function updateUI() {
    var item = ITEMS[idx];
    var ans = answers[idx];
    var isLast = idx === ITEMS.length - 1;

    // Bottom frosted dock
    LAB.$('u-dock-title').textContent = item.name;
    LAB.$('u-dock-step').textContent = (idx + 1) + ' of ' + ITEMS.length;

    var btnM = LAB.$('u-btn-metal');
    var btnN = LAB.$('u-btn-nonmetal');
    var fbEl = LAB.$('u-feedback');

    btnM.className = 'dock-btn';
    btnN.className = 'dock-btn';
    btnM.disabled = !!ans;
    btnN.disabled = !!ans;

    if (ans) {
      if (ans.choice === 'metal') btnM.classList.add(ans.correct ? 'chosen-ok' : 'chosen-bad');
      else btnN.classList.add(ans.correct ? 'chosen-ok' : 'chosen-bad');
      if (!ans.correct) {
        if (item.type === 'metal') btnM.classList.add('reveal-ok');
        else btnN.classList.add('reveal-ok');
      }
      fbEl.hidden = false;
      fbEl.className = 'dock-feedback ' + (ans.correct ? 'ok' : 'bad');
      fbEl.textContent = (ans.correct ? '✓ Correct! ' : '✗ Not quite — ') +
        item.material + ' is a ' + item.typeLabel + ' — ' + item.clue;
    } else {
      fbEl.hidden = true;
      fbEl.textContent = '';
    }

    // Floating property clue pill
    var pill = LAB.$('u-clue-pill');
    if (inspected || ans) {
      pill.hidden = false;
      pill.textContent = 'Property clue: ' + item.clue;
    } else {
      pill.hidden = true;
    }

    // Right panel buttons: disable AND hide Next on last item so ONLY Start over is shown full width
    var inspectBtn = LAB.$('u-inspect');
    inspectBtn.textContent = inspected ? 'Hide property zoom' : 'Inspect property clue';

    var nextBtn = LAB.$('u-next');
    var pairBox = LAB.$('u-nav-pair');
    nextBtn.disabled = isLast;
    nextBtn.hidden = isLast;
    pairBox.classList.toggle('only-reset', isLast);

    // Readouts
    LAB.$('u-cur-obj').textContent = (idx + 1) + ' / ' + ITEMS.length + ' · ' + item.name;
    LAB.$('u-clue-val').textContent = (inspected || ans) ? item.clue : 'Press Inspect to reveal';

    var testedCount = 0, correctCount = 0;
    var rows = [];
    for (var i = 0; i < ITEMS.length; i++) {
      if (answers[i]) {
        testedCount++;
        if (answers[i].correct) correctCount++;
        var it = ITEMS[i];
        var mark = answers[i].correct ? '✓' : '✗';
        var cls = answers[i].correct ? 'neg' : 'pos';
        rows.push(
          '<tr><td>' + it.name + '</td><td>' + it.material + '</td>' +
          '<td><b class="' + cls + '">' + it.typeLabel + ' ' + mark + '</b></td></tr>'
        );
      }
    }

    var scoreEl = LAB.$('u-score');
    scoreEl.textContent = correctCount + ' / ' + testedCount;
    scoreEl.className = testedCount > 0 && correctCount === testedCount ? 'neg' : '';

    if (!rows.length) {
      LAB.$('u-table').innerHTML = '<span class="sub">No applications classified yet.</span>';
    } else {
      LAB.$('u-table').innerHTML =
        '<table><thead><tr><th>Application</th><th>Material</th><th>Type</th></tr></thead><tbody>' +
        rows.join('') + '</tbody></table>';
    }

    // Dynamic "What's happening?" note
    var expEl = LAB.$('u-explain');
    if (ans) {
      var doneMsg = testedCount === ITEMS.length
        ? ' <b>All 8 everyday applications classified!</b> Score: <b>' + correctCount + ' / ' + ITEMS.length + '</b>.'
        : '';
      expEl.innerHTML = item.detail + doneMsg;
    } else if (inspected) {
      expEl.innerHTML = '<b>Property clue:</b> ' + item.clue + '. Based on this property, decide whether <b>' + item.name + '</b> relies on a <b>Metal</b> or a <b>Non-metal</b> in the bottom dock!';
    } else {
      expEl.innerHTML = 'Inspect the rotating 3D <b>' + item.name + '</b> on the pedestal. Think about which material property makes it work in everyday life, or press <b>Inspect property clue</b> for a hint!';
    }

    LAB.steps('u-steps', testedCount === ITEMS.length ? 3 : (ans || inspected ? 2 : 1));
  }

  /* ───────────────────────── Camera, Raycasting & Pointer Controls ───────────────────────── */
  function updateCamera(dt) {
    var k = Math.min(1, dt * 10);
    cam.theta  += (cam.tTheta  - cam.theta)  * k;
    cam.phi    += (cam.tPhi    - cam.phi)    * k;
    cam.radius += (cam.tRadius - cam.radius) * k;
    cam.ty     += (cam.tTy     - cam.ty)     * k;

    targetVec.set(0, cam.ty, 0);
    var sp = Math.sin(cam.phi);
    camera.position.set(
      cam.radius * sp * Math.sin(cam.theta),
      cam.ty + cam.radius * Math.cos(cam.phi),
      cam.radius * sp * Math.cos(cam.theta)
    );
    camera.lookAt(targetVec);
  }

  function resetCamera() {
    cam.tTheta = DEFAULT_CAM.theta;
    cam.tPhi = DEFAULT_CAM.phi;
    cam.tRadius = DEFAULT_CAM.radius;
    cam.tTy = DEFAULT_CAM.ty;
  }

  function hitTestsObject(clientX, clientY) {
    if (!canvas3d || !camera || !objectHolder) return false;
    var rect = canvas3d.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    var activeModel = itemModels[ITEMS[idx].id];
    if (!activeModel) return false;
    return raycaster.intersectObject(activeModel, true).length > 0;
  }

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

    canvas3d = LAB.$('c-uses-3d');

    renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    else if ('outputEncoding' in renderer && THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeaf0f7);
    scene.fog = new THREE.Fog(0xeaf0f7, 16, 30);

    camera = new THREE.PerspectiveCamera(38, 1.35, 0.1, 60);

    scene.add(new THREE.HemisphereLight(0xf8fbff, 0xcbd5e1, 0.96));
    var keyLight = new THREE.DirectionalLight(0xfffaf2, 1.12);
    keyLight.position.set(4.5, 9.0, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.camera.left = -6.0;
    keyLight.shadow.camera.right = 6.0;
    keyLight.shadow.camera.top = 6.0;
    keyLight.shadow.camera.bottom = -6.0;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    var fillLight = new THREE.DirectionalLight(0xdbeafe, 0.50);
    fillLight.position.set(-5.5, 5.2, 4.0);
    scene.add(fillLight);

    var rimLight = new THREE.DirectionalLight(0xffffff, 0.34);
    rimLight.position.set(0, 6.2, -5.0);
    scene.add(rimLight);

    var woodPair    = loadTexturePair('textures/wood-albedo.jpg',    makeFallbackWood,    1, 1);
    var ceramicPair = loadTexturePair('textures/ceramic-albedo.jpg', makeFallbackCeramic, 1, 1);
    var wallPair    = loadTexturePair('textures/wall-albedo.jpg',    makeFallbackWall,    4, 2);
    var paperPair   = loadTexturePair('textures/paper-albedo.jpg',   makeFallbackPaper,   1, 1);

    scene.add(buildStudioBackdrop(wallPair));
    scene.add(buildWoodenTable(woodPair));
    scene.add(buildPedestal(ceramicPair, woodPair));

    // Build all 8 3D everyday application models onto turntable holder
    itemModels.wire       = buildElectricalWire();
    itemModels.foil       = buildFoodFoil();
    itemModels.bell       = buildSchoolBell();
    itemModels.pan        = buildCookingPan();
    itemModels.oxygen     = buildOxygenCylinder();
    itemModels.water      = buildWaterPurificationTank();
    itemModels.fertilizer = buildFertilizerSack();
    itemModels.pencil     = buildDrawingPencil(paperPair);

    ITEMS.forEach(function (it, i) {
      var m = itemModels[it.id];
      m.visible = (i === 0);
      objectHolder.add(m);
    });

    // Pointer listeners: click 3D object -> inspect; drag -> orbit; wheel/pinch -> zoom
    canvas3d.addEventListener('pointerdown', function (ev) {
      activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      try { canvas3d.setPointerCapture(ev.pointerId); } catch (e) {}
      var ids = Object.keys(activePointers);
      if (ids.length === 2) {
        pointerMode = 'pinch';
        var p0 = activePointers[ids[0]], p1 = activePointers[ids[1]];
        pinchDist0 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        return;
      }
      downPos.x = lastPtr.x = ev.clientX;
      downPos.y = lastPtr.y = ev.clientY;
      pointerMode = hitTestsObject(ev.clientX, ev.clientY) ? 'objCandidate' : 'orbit';
    });

    canvas3d.addEventListener('pointermove', function (ev) {
      if (activePointers[ev.pointerId]) activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(activePointers);
      if (pointerMode === 'pinch' && ids.length === 2) {
        var p0 = activePointers[ids[0]], p1 = activePointers[ids[1]];
        var d = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        if (pinchDist0 > 0) {
          cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / d), 4.2, 12.5);
          pinchDist0 = d;
        }
        return;
      }
      if (pointerMode === 'objCandidate') {
        if (Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) >= 8) pointerMode = 'orbit';
      }
      if (pointerMode === 'orbit') {
        var dx = ev.clientX - lastPtr.x;
        var dy = ev.clientY - lastPtr.y;
        lastPtr.x = ev.clientX; lastPtr.y = ev.clientY;
        cam.tTheta = LAB.clamp(cam.tTheta - dx * 0.008, -2.4, 2.4);
        cam.tPhi   = LAB.clamp(cam.tPhi   - dy * 0.007,  0.38, 1.38);
      } else if (!pointerMode) {
        hoveredObject = hitTestsObject(ev.clientX, ev.clientY);
        canvas3d.style.cursor = hoveredObject ? 'pointer' : 'grab';
      }
    });

    function endPtr(ev) {
      var wasClick = pointerMode === 'objCandidate' &&
        Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) < 8;
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (Object.keys(activePointers).length === 0) pointerMode = null;
      if (wasClick) toggleInspect();
    }
    canvas3d.addEventListener('pointerup', endPtr);
    canvas3d.addEventListener('pointercancel', endPtr);
    canvas3d.addEventListener('pointerleave', function () {
      if (!pointerMode) { hoveredObject = false; canvas3d.style.cursor = 'grab'; }
    });

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.tRadius = LAB.clamp(cam.tRadius * (1 + Math.sign(ev.deltaY) * 0.08), 4.2, 12.5);
    }, { passive: false });

    LAB.$('u-reset-view').addEventListener('click', function () {
      inspected = false;
      resetCamera();
      updateUI();
    });

    if (window.ResizeObserver) new ResizeObserver(resize3D).observe(canvas3d);
    else window.addEventListener('resize', resize3D);
    resize3D();
    updateCamera(1);
  }

  /* ───────────────────────── Per-Frame Turntable & Property Clue Animations ───────────────────────── */
  function step3D(dt) {
    if (!initialized3D || !renderer) return;
    clockTime += dt;

    // Gentle turntable rotation + smooth entrance pop
    if (turntableGroup) {
      turntableGroup.rotation.y += dt * (inspected ? 0.52 : 0.28);
    }
    if (popScale < 1) {
      popScale = Math.min(1, popScale + dt * 4.5);
      var s = 1 - Math.pow(1 - popScale, 3);
      objectHolder.scale.setScalar(0.72 + 0.28 * s);
    }

    // Golden pedestal accent glow when Inspect property clue is active
    var tgtRing = inspected ? (0.85 + 0.35 * Math.sin(clockTime * 4.5)) : (hoveredObject ? 0.42 : 0.12);
    pedRingMat.emissiveIntensity += (tgtRing - pedRingMat.emissiveIntensity) * Math.min(1, dt * 8);
    var tgtLight = inspected ? 1.15 : 0.0;
    pedGlowLight.intensity += (tgtLight - pedGlowLight.intensity) * Math.min(1, dt * 8);

    // Subtle per-object live property visuals
    var curId = ITEMS[idx].id;
    if (curId === 'wire' && animRefs.wire) {
      var w = animRefs.wire;
      w.sparkMat.opacity += ((inspected ? 0.92 : 0.0) - w.sparkMat.opacity) * Math.min(1, dt * 8);
      if (w.sparkMat.opacity > 0.02) {
        w.sparks.forEach(function (sp) {
          var u = (sp.phase + clockTime * 0.42) % 1;
          sp.mesh.position.copy(w.curve.getPointAt(u));
        });
      }
    } else if (curId === 'bell' && animRefs.bell) {
      var b = animRefs.bell;
      var amp = inspected ? 0.28 : 0.04;
      b.clapper.rotation.z = Math.sin(clockTime * 7.5) * amp;
      b.bellPivot.rotation.z = Math.sin(clockTime * 7.5 - 0.6) * (amp * 0.28);
      if (inspected) {
        var wu = (clockTime * 1.15) % 1;
        var ws = 0.8 + wu * 1.5;
        b.waveRing.scale.set(ws, ws, 1);
        b.waveMat.opacity = (1 - wu) * 0.72;
      } else {
        b.waveMat.opacity = 0;
      }
    } else if (curId === 'pan' && animRefs.pan) {
      var tgtHeat = inspected ? (0.48 + 0.18 * Math.sin(clockTime * 5.0)) : 0.0;
      animRefs.pan.heatMat.opacity += (tgtHeat - animRefs.pan.heatMat.opacity) * Math.min(1, dt * 8);
    } else if (curId === 'water' && animRefs.water) {
      var spd = inspected ? 0.55 : 0.24;
      animRefs.water.bubbles.forEach(function (bb) {
        var u = (bb.phase + clockTime * spd) % 1;
        bb.mesh.position.y = 0.22 + u * 1.08;
        bb.mesh.position.x = bb.x + Math.sin(clockTime * 3 + bb.phase * 10) * 0.03;
      });
    } else if (curId === 'fertilizer' && animRefs.fertilizer) {
      animRefs.fertilizer.sprout.rotation.z = Math.sin(clockTime * 2.2) * (inspected ? 0.09 : 0.03);
    } else if (curId === 'pencil' && animRefs.pencil) {
      animRefs.pencil.pencil.position.y = 0.56 + Math.sin(clockTime * 2.4) * (inspected ? 0.06 : 0.02);
    }

    updateCamera(dt);
    renderer.render(scene, camera);
  }

  /* ───────────────────────── Register Single Focused Activity with kit main.js ───────────────────────── */
  LAB.register('uses', {
    init: function () {
      init3DOnce();
      LAB.$('u-btn-metal').addEventListener('click', function () { classify('metal'); });
      LAB.$('u-btn-nonmetal').addEventListener('click', function () { classify('nonmetal'); });
      LAB.$('u-inspect').addEventListener('click', toggleInspect);
      LAB.$('u-next').addEventListener('click', function () {
        if (idx < ITEMS.length - 1) showItem(idx + 1);
      });
      LAB.$('u-reset').addEventListener('click', resetAll);
      showItem(0);
    },
    show: function () {
      resize3D();
    },
    frame: function (dt) {
      step3D(dt);
    }
  });
})();
