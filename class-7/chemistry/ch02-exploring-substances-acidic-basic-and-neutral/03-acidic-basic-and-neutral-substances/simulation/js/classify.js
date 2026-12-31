/* Activity 2.3: Acidic, Basic and Neutral Substances — 3D Litmus Test & Classification
 * Reuses the Class 6 wooden lab bench, minimal studio lab backdrop, Nano Banana PBR textures,
 * display glass beaker, porcelain litmus plate with clean radial-gradient colour bloom, and
 * clickable steady 3D glass eye dropper (no text, no bobbing) from Lab 2.
 */
(function () {
  var ITEMS = [
    { name: 'Lemon juice',          short: 'LEMON JUICE',  type: 'acid',    liqHex: '#f6d55c', dropHex: '#e8bc28', alpha: 0.64, clue: 'Sour taste · contains citric acid' },
    { name: 'Soap solution',        short: 'SOAP SOLUTION',type: 'base',    liqHex: '#9ecff5', dropHex: '#6cb5ee', alpha: 0.60, clue: 'Soapy to touch · bitter taste' },
    { name: 'Sugar solution',       short: 'SUGAR SOLUTION',type: 'neutral',liqHex: '#e6eef5', dropHex: '#d0dfe9', alpha: 0.44, clue: 'Sweet taste · neither acidic nor basic' },
    { name: 'Vinegar',              short: 'VINEGAR',      type: 'acid',    liqHex: '#dde7ef', dropHex: '#c4d6e6', alpha: 0.44, clue: 'Sour taste · contains acetic acid' },
    { name: 'Baking soda solution', short: 'BAKING SODA',  type: 'base',    liqHex: '#dff0fa', dropHex: '#bcd9ef', alpha: 0.54, clue: 'Bitter taste · feels soapy when rubbed' },
    { name: 'Common salt solution', short: 'SALT SOLUTION',type: 'neutral', liqHex: '#e0ebf3', dropHex: '#c6dae8', alpha: 0.44, clue: 'Salty taste · no effect on litmus' },
    { name: 'Amla juice',           short: 'AMLA JUICE',   type: 'acid',    liqHex: '#cfe089', dropHex: '#b4cc59', alpha: 0.66, clue: 'Sour taste · rich in ascorbic acid (Vitamin C)' },
    { name: 'Lime water',           short: 'LIME WATER',   type: 'base',    liqHex: '#e6eff6', dropHex: '#cddfed', alpha: 0.52, clue: 'Calcium hydroxide solution · feels soapy' },
    { name: 'Tamarind water',       short: 'TAMARIND',     type: 'acid',    liqHex: '#c48f58', dropHex: '#a87038', alpha: 0.76, clue: 'Sour taste · contains tartaric acid' }
  ];

  var GROUP_LABEL = {
    acid:    { group: 'Group A (Acidic)',  cls: 'pos', litmus: 'Blue → Red', blueCol: '#d92648', redCol: '#d92648' },
    base:    { group: 'Group B (Basic)',   cls: 'neg', litmus: 'Red → Blue', blueCol: '#2474d6', redCol: '#2474d6' },
    neutral: { group: 'Group C (Neutral)', cls: '',    litmus: 'No change',  blueCol: '#2474d6', redCol: '#d92648' }
  };

  // World constants matching Class 6 wooden lab bench & Lab 2 assets
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;

  // Tabletop layout: Display glass beaker on the left, porcelain litmus plate + dropper on the right-center
  var BEAKER_X = -2.65;
  var PLATE_CENTER_X = 0.85;
  var LITMUS_BLUE_X = PLATE_CENTER_X - 1.08;
  var LITMUS_RED_X  = PLATE_CENTER_X + 1.08;
  var PLATE_TOP_Y   = 0.14;
  var DROPPER_REST_Y = 2.92;
  var DROPPER_TIP_OFFSET = 1.03;

  // Activity state
  var idx = 0;
  var phase = 'idle'; // 'idle' | 'dropping' | 'tested' | 'classified'
  var mixBlue = 0;
  var mixRed  = 0;
  var results = [];   // { name, type, picked, correct }

  // 3D engine references
  var initialized3D = false;
  var canvas3d, renderer, scene, camera;
  var dropperGroup, bulbGroup, dropperLiquidMat, dropperMeniscusMat, dropperHighlightMat;
  var beakerLiquidMat, beakerMeniscusMat, beakerLabelCanvas, beakerLabelTex;
  var blueStripCanvas, blueStripTex, redStripCanvas, redStripTex;
  var paperImg = null;
  var hoveredDropper = false;

  // Droplet & squeeze animation state
  var sharedDropGeo = null;
  var activeDrops = [];
  var anim = {
    busy: false,
    step: 'idle', // 'idle' | 'moveBlue' | 'squeezeBlue' | 'moveRed' | 'squeezeRed' | 'returnCenter'
    t: 0,
    x: PLATE_CENTER_X,
    fromX: PLATE_CENTER_X,
    toX: PLATE_CENTER_X,
    squeeze: 0,
    dropsFired: 0
  };

  // Orbit camera framed cleanly above the bottom classify dock
  var DEFAULT_CAM = { theta: 0.14, phi: 1.08, radius: 11.2, ty: 1.25 };
  var targetVec = new THREE.Vector3(-0.22, DEFAULT_CAM.ty, 0);
  var cam = {
    theta: DEFAULT_CAM.theta, phi: DEFAULT_CAM.phi, radius: DEFAULT_CAM.radius, ty: DEFAULT_CAM.ty,
    tTheta: DEFAULT_CAM.theta, tPhi: DEFAULT_CAM.phi, tRadius: DEFAULT_CAM.radius, tTy: DEFAULT_CAM.ty
  };

  // Pointer & raycaster state
  var raycaster = new THREE.Raycaster();
  var pointerNdc = new THREE.Vector2();
  var activePointers = {};
  var pointerMode = null; // 'orbit' | 'pinch' | 'dropperCandidate' | null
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

  function easeInOutCubic(u) {
    u = LAB.clamp(u, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }

  function hexToRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbaStr(rgb, a) {
    return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + LAB.clamp(a, 0, 1).toFixed(3) + ')';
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
    var rand = seeded(7032026);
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
    var rand = seeded(70333);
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

  /* ───────────────────────── Dynamic Paper Strip Textures (Smooth Radial Gradient) ───────────────────────── */
  function paintPaperStrip(canvas, tex, baseHex, stainHex, mixAmt, labelTxt) {
    var ctx = canvas.getContext('2d');
    var w = canvas.width, h = canvas.height;

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);

    if (paperImg) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.85;
      ctx.drawImage(paperImg, 0, 0, w, h);
      ctx.restore();
    } else {
      var rand = seeded(54321);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (var i = 0; i < 200; i++) ctx.fillRect(rand() * w, rand() * h, 6, 1.5);
    }

    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    if (mixAmt > 0.01) {
      var u = 1 - Math.pow(1 - LAB.clamp(mixAmt, 0, 1), 3);
      var cx = w * 0.5, cy = h * 0.5;
      var rx = w * (0.09 + 0.25 * u);
      var ry = h * (0.16 + 0.30 * u);
      var unchanged = stainHex.toLowerCase() === baseHex.toLowerCase();
      var rgb = hexToRgb(stainHex);
      if (unchanged) {
        rgb = { r: Math.round(rgb.r * 0.84), g: Math.round(rgb.g * 0.84), b: Math.round(rgb.b * 0.84) };
      }
      var maxAlpha = unchanged ? (0.30 * u) : (0.96 * Math.min(1, u * 1.15));

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      var grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      grad.addColorStop(0.00, rgbaStr(rgb, maxAlpha));
      grad.addColorStop(0.45, rgbaStr(rgb, maxAlpha * 0.90));
      grad.addColorStop(0.76, rgbaStr(rgb, maxAlpha * 0.42));
      grad.addColorStop(1.00, rgbaStr(rgb, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (paperImg) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.22;
        ctx.drawImage(paperImg, 0, 0, w, h);
        ctx.restore();
      }
    }

    if (labelTxt) {
      ctx.save();
      ctx.font = '800 22px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillText(labelTxt, 20, h * 0.5);
      ctx.restore();
    }

    tex.needsUpdate = true;
  }

  function refreshStripTextures() {
    if (!blueStripCanvas || !redStripCanvas) return;
    var g = GROUP_LABEL[ITEMS[idx].type];
    paintPaperStrip(blueStripCanvas, blueStripTex, '#2474d6', g.blueCol, mixBlue, 'BLUE');
    paintPaperStrip(redStripCanvas,  redStripTex,  '#d92648', g.redCol,  mixRed,  'RED');
  }

  /* ───────────────────────── Display Beaker & Dropper Sync ───────────────────────── */
  function paintBeakerLabel(labelText) {
    if (!beakerLabelCanvas) return;
    var ctx = beakerLabelCanvas.getContext('2d');
    var w = beakerLabelCanvas.width, h = beakerLabelCanvas.height;
    ctx.clearRect(0, 0, w, h);

    var frontX = w * 0.25;
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 3;
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    [
      { y: h * 0.28, txt: '200 mL' },
      { y: h * 0.46, txt: '150 mL' },
      { y: h * 0.64, txt: '100 mL' },
      { y: h * 0.80, txt: '50 mL' }
    ].forEach(function (m) {
      ctx.beginPath();
      ctx.moveTo(frontX + 80, m.y);
      ctx.lineTo(frontX + 108, m.y);
      ctx.stroke();
      ctx.fillText(m.txt, frontX + 114, m.y);
    });

    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    LAB.roundRect(ctx, frontX - 104, h * 0.42, 174, 62, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,33,71,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#002147';
    ctx.textAlign = 'center';
    ctx.font = '800 17px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(labelText, frontX - 17, h * 0.51);
    ctx.fillStyle = '#64748b';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText('SAMPLE ' + (idx + 1) + ' OF ' + ITEMS.length, frontX - 17, h * 0.64);

    beakerLabelTex.needsUpdate = true;
  }

  function syncSampleVisuals() {
    var item = ITEMS[idx];
    if (beakerLiquidMat) {
      beakerLiquidMat.color.set(item.liqHex);
      beakerLiquidMat.opacity = Math.max(0.58, item.alpha);
      beakerMeniscusMat.color.set(item.liqHex);
      paintBeakerLabel(item.short);
    }
    if (dropperLiquidMat) {
      dropperLiquidMat.color.set(item.dropHex);
      dropperLiquidMat.opacity = Math.max(0.68, item.alpha + 0.16);
      if (dropperMeniscusMat) dropperMeniscusMat.color.set(item.dropHex);
    }
  }

  /* ───────────────────────── 3D Builders (Reused from Class 6 & Class 7 Lab 2) ───────────────────────── */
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
    var backWall = new THREE.Mesh(new THREE.PlaneGeometry(26, 12.5), wallMat);
    backWall.position.set(0, FLOOR_Y + 6.25, -5.8);
    backWall.receiveShadow = true;
    g.add(backWall);

    var sideMat = new THREE.MeshStandardMaterial({ color: 0xe6edf4, roughness: 0.92, metalness: 0.01 });
    [-12.5, 12.5].forEach(function (sx) {
      var side = new THREE.Mesh(new THREE.PlaneGeometry(16, 12.5), sideMat);
      side.position.set(sx, FLOOR_Y + 6.25, 1.2);
      side.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      side.receiveShadow = true;
      g.add(side);
    });

    var trimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65, metalness: 0.05 });
    var baseboard = new THREE.Mesh(new THREE.BoxGeometry(26, 0.32, 0.12), trimMat);
    baseboard.position.set(0, FLOOR_Y + 0.16, -5.74);
    g.add(baseboard);

    var rail = new THREE.Mesh(new THREE.BoxGeometry(26, 0.10, 0.08), trimMat);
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

  function buildDisplayBeaker() {
    var g = new THREE.Group();

    var pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.02, 1.06, 0.05, 36),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72, metalness: 0.04 })
    );
    pad.position.y = 0.025;
    pad.receiveShadow = true;
    g.add(pad);

    var beakerPts = [
      new THREE.Vector2(0.001, 0.05),
      new THREE.Vector2(0.76,  0.05),
      new THREE.Vector2(0.82,  0.12),
      new THREE.Vector2(0.84,  1.56),
      new THREE.Vector2(0.90,  1.66),
      new THREE.Vector2(0.85,  1.68),
      new THREE.Vector2(0.78,  1.56),
      new THREE.Vector2(0.76,  0.14),
      new THREE.Vector2(0.001, 0.14)
    ];
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.08,
      metalness: 0.10,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var beakerMesh = new THREE.Mesh(new THREE.LatheGeometry(beakerPts, 36), glassMat);
    beakerMesh.castShadow = true;
    beakerMesh.renderOrder = 4;
    g.add(beakerMesh);

    beakerLiquidMat = new THREE.MeshStandardMaterial({
      color: 0xf6d55c,
      roughness: 0.14,
      metalness: 0.04,
      transparent: true,
      opacity: 0.68
    });
    var liqMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.74, 0.88, 32), beakerLiquidMat);
    liqMesh.position.y = 0.58;
    liqMesh.renderOrder = 2;
    g.add(liqMesh);

    beakerMeniscusMat = new THREE.MeshStandardMaterial({
      color: 0xf6d55c,
      roughness: 0.08,
      metalness: 0.06,
      transparent: true,
      opacity: 0.86
    });
    var meniscus = new THREE.Mesh(new THREE.CircleGeometry(0.75, 32), beakerMeniscusMat);
    meniscus.rotation.x = -Math.PI / 2;
    meniscus.position.y = 1.023;
    meniscus.renderOrder = 3;
    g.add(meniscus);

    beakerLabelCanvas = document.createElement('canvas');
    beakerLabelCanvas.width = 1024;
    beakerLabelCanvas.height = 384;
    beakerLabelTex = new THREE.CanvasTexture(beakerLabelCanvas);
    setSRGB(beakerLabelTex);
    beakerLabelTex.anisotropy = 4;

    var decal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.845, 0.838, 1.32, 36, 1, true),
      new THREE.MeshBasicMaterial({ map: beakerLabelTex, transparent: true, depthWrite: false })
    );
    decal.position.y = 0.86;
    decal.rotation.y = -Math.PI * 0.5;
    decal.renderOrder = 5;
    g.add(decal);

    g.position.set(BEAKER_X, 0, 0.05);
    return g;
  }

  function buildLitmusPlate(ceramicPair) {
    var g = new THREE.Group();
    var w = 4.25, d = 2.25;
    var mat = new THREE.MeshStandardMaterial({
      map: ceramicPair.albedo,
      bumpMap: ceramicPair.bump,
      bumpScale: 0.004,
      roughness: 0.24,
      metalness: 0.06
    });

    var base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), mat);
    base.position.y = 0.06;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    var rimH = 0.04, rimT = 0.10;
    [
      { rw: w, rd: rimT, x: 0, z: d / 2 - rimT / 2 },
      { rw: w, rd: rimT, x: 0, z: -d / 2 + rimT / 2 },
      { rw: rimT, rd: d - rimT * 2, x: w / 2 - rimT / 2, z: 0 },
      { rw: rimT, rd: d - rimT * 2, x: -w / 2 + rimT / 2, z: 0 }
    ].forEach(function (r) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(r.rw, rimH, r.rd), mat);
      m.position.set(r.x, 0.12 + rimH / 2, r.z);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    });

    blueStripCanvas = document.createElement('canvas'); blueStripCanvas.width = 512; blueStripCanvas.height = 192;
    blueStripTex = new THREE.CanvasTexture(blueStripCanvas); setSRGB(blueStripTex); blueStripTex.anisotropy = 4;

    redStripCanvas = document.createElement('canvas'); redStripCanvas.width = 512; redStripCanvas.height = 192;
    redStripTex = new THREE.CanvasTexture(redStripCanvas); setSRGB(redStripTex); redStripTex.anisotropy = 4;

    var stripGeo = new THREE.BoxGeometry(1.72, 0.028, 0.66);
    var blueStrip = new THREE.Mesh(stripGeo, new THREE.MeshStandardMaterial({ map: blueStripTex, roughness: 0.86, metalness: 0.02 }));
    blueStrip.position.set(-1.08, 0.136, 0);
    blueStrip.castShadow = true;
    blueStrip.receiveShadow = true;
    g.add(blueStrip);

    var redStrip = new THREE.Mesh(stripGeo, new THREE.MeshStandardMaterial({ map: redStripTex, roughness: 0.86, metalness: 0.02 }));
    redStrip.position.set(1.08, 0.136, 0);
    redStrip.castShadow = true;
    redStrip.receiveShadow = true;
    g.add(redStrip);

    g.position.set(PLATE_CENTER_X, 0, 0);
    return g;
  }

  function buildEyeDropper() {
    var root = new THREE.Group();

    var glassPts = [
      new THREE.Vector2(0.024, -1.03),
      new THREE.Vector2(0.036, -1.03),
      new THREE.Vector2(0.046, -0.68),
      new THREE.Vector2(0.068, -0.56),
      new THREE.Vector2(0.112, -0.46),
      new THREE.Vector2(0.138, -0.36),
      new THREE.Vector2(0.138,  0.58),
      new THREE.Vector2(0.114,  0.58),
      new THREE.Vector2(0.114, -0.35),
      new THREE.Vector2(0.032, -0.68),
      new THREE.Vector2(0.024, -1.03)
    ];
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.08,
      metalness: 0.14,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var glassTube = new THREE.Mesh(new THREE.LatheGeometry(glassPts, 32), glassMat);
    glassTube.castShadow = true;
    glassTube.renderOrder = 3;
    root.add(glassTube);

    var edgeGlassMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.18,
      metalness: 0.25,
      transparent: true,
      opacity: 0.55
    });
    var tipRim = new THREE.Mesh(new THREE.TorusGeometry(0.030, 0.006, 10, 20), edgeGlassMat);
    tipRim.rotation.x = Math.PI / 2;
    tipRim.position.y = -1.03;
    root.add(tipRim);

    var liqPts = [
      new THREE.Vector2(0.001, -0.96),
      new THREE.Vector2(0.022, -0.96),
      new THREE.Vector2(0.030, -0.68),
      new THREE.Vector2(0.056, -0.55),
      new THREE.Vector2(0.098, -0.45),
      new THREE.Vector2(0.110, -0.35),
      new THREE.Vector2(0.110,  0.18),
      new THREE.Vector2(0.001,  0.18)
    ];
    dropperLiquidMat = new THREE.MeshStandardMaterial({
      color: 0xe8bc28,
      roughness: 0.14,
      metalness: 0.04,
      transparent: true,
      opacity: 0.84
    });
    var innerLiq = new THREE.Mesh(new THREE.LatheGeometry(liqPts, 28), dropperLiquidMat);
    innerLiq.renderOrder = 2;
    root.add(innerLiq);

    dropperMeniscusMat = new THREE.MeshStandardMaterial({
      color: 0xe8bc28,
      roughness: 0.10,
      metalness: 0.06,
      transparent: true,
      opacity: 0.92
    });
    var liqTop = new THREE.Mesh(new THREE.CircleGeometry(0.110, 24), dropperMeniscusMat);
    liqTop.rotation.x = -Math.PI / 2;
    liqTop.position.y = 0.181;
    liqTop.renderOrder = 2;
    root.add(liqTop);

    bulbGroup = new THREE.Group();
    bulbGroup.position.y = 0.54;
    root.add(bulbGroup);

    var bulbPts = [
      new THREE.Vector2(0.140, -0.02),
      new THREE.Vector2(0.215, -0.02),
      new THREE.Vector2(0.222,  0.03),
      new THREE.Vector2(0.208,  0.07),
      new THREE.Vector2(0.186,  0.10),
      new THREE.Vector2(0.172,  0.34),
      new THREE.Vector2(0.156,  0.54),
      new THREE.Vector2(0.132,  0.63),
      new THREE.Vector2(0.086,  0.685),
      new THREE.Vector2(0.001,  0.705)
    ];
    var rubberMat = new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: 0.44, metalness: 0.10 });
    var bulbMesh = new THREE.Mesh(new THREE.LatheGeometry(bulbPts, 32), rubberMat);
    bulbMesh.castShadow = true;
    bulbMesh.receiveShadow = true;
    bulbGroup.add(bulbMesh);

    var recessMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.136, 0.210, 28),
      new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.85, side: THREE.DoubleSide })
    );
    recessMesh.rotation.x = Math.PI / 2;
    recessMesh.position.y = -0.022;
    bulbGroup.add(recessMesh);

    var ridgeGeo = new THREE.CylinderGeometry(0.011, 0.013, 0.42, 8);
    for (var k = 0; k < 6; k++) {
      var ang = (k / 6) * Math.PI * 2;
      var ridge = new THREE.Mesh(ridgeGeo, rubberMat);
      ridge.position.set(Math.cos(ang) * 0.165, 0.34, Math.sin(ang) * 0.165);
      ridge.rotation.z = Math.cos(ang) * 0.06;
      ridge.rotation.x = -Math.sin(ang) * 0.06;
      bulbGroup.add(ridge);
    }

    dropperHighlightMat = new THREE.MeshBasicMaterial({
      color: 0xffc20e,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide
    });
    var glowRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.30, 32), dropperHighlightMat);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.01;
    bulbGroup.add(glowRing);

    var hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.28, 2.38, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.y = 0.12;
    root.add(hitMesh);

    root.position.set(PLATE_CENTER_X, DROPPER_REST_Y, 0);
    return root;
  }

  /* ───────────────────────── Droplet Physics & Interaction Logic ───────────────────────── */
  function spawnDroplet(x, startY, targetY, hexCol, onHit) {
    if (!sharedDropGeo) sharedDropGeo = new THREE.SphereGeometry(0.052, 14, 14);
    var mat = new THREE.MeshStandardMaterial({
      color: hexCol,
      roughness: 0.12,
      metalness: 0.04,
      transparent: true,
      opacity: 0.90
    });
    var m = new THREE.Mesh(sharedDropGeo, mat);
    m.scale.set(0.85, 1.35, 0.85);
    m.position.set(x, startY, 0);
    m.castShadow = true;
    scene.add(m);
    activeDrops.push({ mesh: m, mat: mat, x: x, y: startY, vy: -1.1, targetY: targetY, onHit: onHit });
  }

  function clearActiveDrops() {
    activeDrops.forEach(function (d) {
      scene.remove(d.mesh);
      d.mat.dispose();
    });
    activeDrops = [];
  }

  function setChoicesState(enabled, pickedChoice, correctType) {
    ['cl-acid', 'cl-base', 'cl-neutral'].forEach(function (id) {
      var btn = LAB.$(id);
      var ch = btn.getAttribute('data-choice');
      btn.disabled = !enabled;
      btn.classList.remove('picked-ok', 'picked-wrong');
      if (pickedChoice) {
        if (ch === correctType) btn.classList.add('picked-ok');
        else if (ch === pickedChoice) btn.classList.add('picked-wrong');
      }
    });
  }

  function startTest() {
    if (anim.busy || phase === 'dropping' || phase === 'tested' || phase === 'classified') return;
    phase = 'dropping';
    mixBlue = 0;
    mixRed = 0;
    refreshStripTextures();
    setChoicesState(false);

    anim.busy = true;
    anim.step = 'moveBlue';
    anim.t = 0;
    anim.fromX = anim.x;
    anim.toX = LITMUS_BLUE_X;
    anim.dropsFired = 0;
    updateUI();
  }

  function pickChoice(choice) {
    if (phase !== 'tested') return;
    var item = ITEMS[idx];
    var ok = choice === item.type;
    results.push({ name: item.name, type: item.type, picked: choice, correct: ok });
    phase = 'classified';
    setChoicesState(false, choice, item.type);

    var fb = LAB.$('cl-feedback');
    var info = GROUP_LABEL[item.type];
    if (ok) {
      fb.textContent = '✓ Correct! ' + item.name + ' is ' + info.group;
      fb.className = 'badge-fb ok';
    } else {
      fb.textContent = '✗ ' + item.name + ' is ' + info.group + ' (' + info.litmus + ')';
      fb.className = 'badge-fb err';
    }
    updateUI();
  }

  function nextItem() {
    if (idx >= ITEMS.length - 1) return;
    idx += 1;
    phase = 'idle';
    mixBlue = 0;
    mixRed = 0;
    clearActiveDrops();
    anim.busy = false;
    anim.step = 'idle';
    anim.x = PLATE_CENTER_X;
    anim.squeeze = 0;

    setChoicesState(false);
    var fb = LAB.$('cl-feedback');
    fb.textContent = 'Test ' + ITEMS[idx].name + ' with litmus first';
    fb.className = 'badge-fb';

    syncSampleVisuals();
    refreshStripTextures();
    updateUI();
  }

  function resetAll() {
    idx = 0;
    phase = 'idle';
    mixBlue = 0;
    mixRed = 0;
    results = [];
    clearActiveDrops();
    anim.busy = false;
    anim.step = 'idle';
    anim.x = PLATE_CENTER_X;
    anim.squeeze = 0;

    setChoicesState(false);
    var fb = LAB.$('cl-feedback');
    fb.textContent = 'Test with litmus first';
    fb.className = 'badge-fb';

    syncSampleVisuals();
    refreshStripTextures();
    updateUI();
  }

  function updateUI() {
    var item = ITEMS[idx];
    var isLast = idx >= ITEMS.length - 1;

    LAB.$('cl-cur').textContent = item.name + ' (' + (idx + 1) + ' / ' + ITEMS.length + ')';

    var correctCount = results.filter(function (r) { return r.correct; }).length;
    LAB.$('cl-score').textContent = correctCount + ' / ' + results.length;

    // Disable & hide Next substance once the list is over, showing only Start over
    var nextBtn = LAB.$('cl-next');
    var navRow  = LAB.$('cl-nav-row');
    nextBtn.disabled = isLast;
    nextBtn.hidden   = isLast;
    navRow.classList.toggle('single', isLast);

    LAB.$('cl-test').disabled = (phase === 'dropping' || phase === 'tested' || phase === 'classified');

    var stepDone = phase === 'idle' || phase === 'dropping' ? 0 : (phase === 'tested' ? 1 : (results.length >= ITEMS.length ? 3 : 2));
    LAB.steps('cl-steps', stepDone);

    var tbl = LAB.$('cl-table');
    if (!results.length) {
      tbl.innerHTML = '<span class="sub">No substances classified yet.</span>';
    } else {
      var rows = results.slice(-6).reverse().map(function (r) {
        var g = GROUP_LABEL[r.type];
        var mark = r.correct ? '✓' : '✗';
        return '<tr><td>' + r.name + '</td><td>' + g.litmus + '</td><td class="' + g.cls + '"><b>' + g.group + '</b> ' + mark + '</td></tr>';
      }).join('');
      tbl.innerHTML = '<table><thead><tr><th>Substance</th><th>Litmus</th><th>Group</th></tr></thead><tbody>' + rows + '</tbody></table>';
    }

    var note = '';
    if (phase === 'idle' || phase === 'dropping') {
      note = 'In a chemistry lab, we <b>never taste unknown substances</b> — we test them with indicators. Click the <b>3D eye dropper</b> or press <b>Test with litmus</b> to test <b>' + item.name + '</b>.';
    } else if (phase === 'tested') {
      var g = GROUP_LABEL[item.type];
      note = 'Observe the two litmus strips: <b>' + g.litmus + '</b>. Remember: <b>Acids</b> turn blue litmus red, <b>Bases</b> turn red litmus blue, and <b>Neutral</b> substances change neither. Pick the matching group below the scene!';
    } else {
      var g2 = GROUP_LABEL[item.type];
      if (isLast) {
        note = '<b>' + item.name + '</b> is in <b>' + g2.group + '</b> (' + item.clue + '). You finished all <b>' + ITEMS.length + ' substances</b> with <b>' + correctCount + ' / ' + results.length + '</b> correct — press <b>Start over</b> to try again!';
      } else {
        note = '<b>' + item.name + '</b> is in <b>' + g2.group + '</b> (' + item.clue + '). Press <b>Next substance</b> to load the next solution into the glass and dropper.';
      }
    }
    LAB.$('classify-explain').innerHTML = note;
  }

  /* ───────────────────────── Camera, Raycasting & Pointer Controls ───────────────────────── */
  function updateCamera(dt) {
    var k = Math.min(1, dt * 11);
    cam.theta  += (cam.tTheta  - cam.theta)  * k;
    cam.phi    += (cam.tPhi    - cam.phi)    * k;
    cam.radius += (cam.tRadius - cam.radius) * k;
    cam.ty     += (cam.tTy     - cam.ty)     * k;

    targetVec.set(-0.22, cam.ty, 0);
    var sp = Math.sin(cam.phi);
    camera.position.set(
      targetVec.x + cam.radius * sp * Math.sin(cam.theta),
      targetVec.y + cam.radius * Math.cos(cam.phi),
      targetVec.z + cam.radius * sp * Math.cos(cam.theta)
    );
    camera.lookAt(targetVec);
  }

  function resetCamera() {
    cam.tTheta = DEFAULT_CAM.theta;
    cam.tPhi = DEFAULT_CAM.phi;
    cam.tRadius = DEFAULT_CAM.radius;
    cam.tTy = DEFAULT_CAM.ty;
  }

  function hitTestsDropper(clientX, clientY) {
    if (!canvas3d || !camera || !dropperGroup) return false;
    var rect = canvas3d.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    return raycaster.intersectObject(dropperGroup, true).length > 0;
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

  function init3D() {
    if (initialized3D) return;
    initialized3D = true;

    canvas3d = LAB.$('c-classify');
    renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    else if ('outputEncoding' in renderer && THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeaf0f7);
    scene.fog = new THREE.Fog(0xeaf0f7, 17, 32);

    camera = new THREE.PerspectiveCamera(38, 1.35, 0.1, 60);

    scene.add(new THREE.HemisphereLight(0xf8fbff, 0xcbd5e1, 0.92));

    var keyLight = new THREE.DirectionalLight(0xfffaf2, 1.05);
    keyLight.position.set(4.5, 9.2, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.camera.left = -7;
    keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -7;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    var fillLight = new THREE.DirectionalLight(0xdbeafe, 0.45);
    fillLight.position.set(-5.5, 5.0, 4.0);
    scene.add(fillLight);

    var rimLight = new THREE.DirectionalLight(0xffffff, 0.30);
    rimLight.position.set(0, 6.0, -5.0);
    scene.add(rimLight);

    var woodPair    = loadTexturePair('textures/wood-albedo.jpg',    makeFallbackWood,    1, 1);
    var ceramicPair = loadTexturePair('textures/ceramic-albedo.jpg', makeFallbackCeramic, 1, 1);
    var wallPair    = loadTexturePair('textures/wall-albedo.jpg',    makeFallbackWall,    4, 2);

    var pImg = new Image();
    pImg.crossOrigin = 'anonymous';
    pImg.onload = function () {
      paperImg = pImg;
      refreshStripTextures();
    };
    pImg.src = 'textures/paper-albedo.jpg';

    scene.add(buildStudioBackdrop(wallPair));
    scene.add(buildWoodenTable(woodPair));
    scene.add(buildDisplayBeaker());
    scene.add(buildLitmusPlate(ceramicPair));

    dropperGroup = buildEyeDropper();
    scene.add(dropperGroup);

    syncSampleVisuals();
    refreshStripTextures();

    canvas3d.addEventListener('pointerdown', function (ev) {
      activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      canvas3d.setPointerCapture(ev.pointerId);
      var ids = Object.keys(activePointers);
      if (ids.length === 2) {
        pointerMode = 'pinch';
        var p0 = activePointers[ids[0]], p1 = activePointers[ids[1]];
        pinchDist0 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        return;
      }
      downPos.x = lastPtr.x = ev.clientX;
      downPos.y = lastPtr.y = ev.clientY;
      pointerMode = hitTestsDropper(ev.clientX, ev.clientY) ? 'dropperCandidate' : 'orbit';
    });

    canvas3d.addEventListener('pointermove', function (ev) {
      if (activePointers[ev.pointerId]) activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(activePointers);
      if (pointerMode === 'pinch' && ids.length === 2) {
        var p0 = activePointers[ids[0]], p1 = activePointers[ids[1]];
        var d = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        if (pinchDist0 > 0) {
          cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / d), 5.6, 15.0);
          pinchDist0 = d;
        }
        return;
      }
      if (pointerMode === 'dropperCandidate' && Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) >= 8) {
        pointerMode = 'orbit';
      }
      if (pointerMode === 'orbit') {
        var dx = ev.clientX - lastPtr.x;
        var dy = ev.clientY - lastPtr.y;
        lastPtr.x = ev.clientX;
        lastPtr.y = ev.clientY;
        cam.tTheta = LAB.clamp(cam.tTheta - dx * 0.0075, -1.15, 1.15);
        cam.tPhi   = LAB.clamp(cam.tPhi   - dy * 0.0068,  0.38, 1.38);
      } else if (!pointerMode) {
        hoveredDropper = hitTestsDropper(ev.clientX, ev.clientY) && phase === 'idle';
        canvas3d.style.cursor = hoveredDropper ? 'pointer' : 'grab';
      }
    });

    function endPtr(ev) {
      var wasDropperClick = pointerMode === 'dropperCandidate' &&
        Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) < 8;
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (Object.keys(activePointers).length === 0) pointerMode = null;
      if (wasDropperClick) startTest();
    }
    canvas3d.addEventListener('pointerup', endPtr);
    canvas3d.addEventListener('pointercancel', endPtr);
    canvas3d.addEventListener('pointerleave', function () {
      if (!pointerMode) { hoveredDropper = false; canvas3d.style.cursor = 'grab'; }
    });

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.tRadius = LAB.clamp(cam.tRadius * (1 + Math.sign(ev.deltaY) * 0.08), 5.6, 15.0);
    }, { passive: false });

    LAB.$('cl-reset-view').addEventListener('click', resetCamera);

    if (window.ResizeObserver) new ResizeObserver(resize3D).observe(canvas3d);
    else window.addEventListener('resize', resize3D);
    resize3D();
    updateCamera(1);
  }

  /* ───────────────────────── Per-Frame Animation Loop ───────────────────────── */
  function step3D(dt) {
    if (!initialized3D || !renderer) return;

    if (anim.busy) {
      anim.t += dt;
      if (anim.step === 'moveBlue' || anim.step === 'moveRed' || anim.step === 'returnCenter') {
        var dur = 0.34;
        var u = easeInOutCubic(anim.t / dur);
        anim.x = anim.fromX + (anim.toX - anim.fromX) * u;
        if (anim.t >= dur) {
          anim.x = anim.toX;
          anim.t = 0;
          anim.dropsFired = 0;
          if (anim.step === 'moveBlue') anim.step = 'squeezeBlue';
          else if (anim.step === 'moveRed') anim.step = 'squeezeRed';
          else { anim.step = 'idle'; anim.busy = false; }
        }
      } else if (anim.step === 'squeezeBlue' || anim.step === 'squeezeRed') {
        var isBlue = anim.step === 'squeezeBlue';
        var item = ITEMS[idx];
        anim.squeeze = Math.sin(Math.min(1, anim.t / 0.42) * Math.PI);
        if (anim.dropsFired === 0 && anim.t >= 0.10) {
          anim.dropsFired = 1;
          spawnDroplet(anim.x, DROPPER_REST_Y - DROPPER_TIP_OFFSET, PLATE_TOP_Y, item.dropHex, function () {
            if (isBlue) mixBlue = Math.max(mixBlue, 0.05);
            else        mixRed  = Math.max(mixRed,  0.05);
          });
        } else if (anim.dropsFired === 1 && anim.t >= 0.25) {
          anim.dropsFired = 2;
          spawnDroplet(anim.x, DROPPER_REST_Y - DROPPER_TIP_OFFSET, PLATE_TOP_Y, item.dropHex, function () {
            if (!isBlue) {
              phase = 'tested';
              setChoicesState(true);
              var fb = LAB.$('cl-feedback');
              fb.textContent = 'Pick the matching group for ' + ITEMS[idx].name;
              fb.className = 'badge-fb';
              updateUI();
            }
          });
        }
        if (anim.t >= 0.56) {
          anim.squeeze = 0;
          anim.t = 0;
          anim.fromX = anim.x;
          if (isBlue) {
            anim.toX = LITMUS_RED_X;
            anim.step = 'moveRed';
          } else {
            anim.toX = PLATE_CENTER_X;
            anim.step = 'returnCenter';
          }
        }
      }
    } else {
      anim.squeeze += (0 - anim.squeeze) * Math.min(1, dt * 12);
    }

    // Falling droplets physics
    for (var i = activeDrops.length - 1; i >= 0; i--) {
      var d = activeDrops[i];
      d.vy -= 14.5 * dt;
      d.y += d.vy * dt;
      d.mesh.position.y = d.y;
      if (d.y <= d.targetY) {
        scene.remove(d.mesh);
        d.mat.dispose();
        activeDrops.splice(i, 1);
        if (d.onHit) d.onHit();
      }
    }

    // Smooth radial gradient bloom on both litmus strips
    var dirty = false;
    if (mixBlue > 0 && mixBlue < 1) { mixBlue = Math.min(1, mixBlue + dt * 1.9); dirty = true; }
    if (mixRed  > 0 && mixRed  < 1) { mixRed  = Math.min(1, mixRed  + dt * 1.9); dirty = true; }
    if (dirty) refreshStripTextures();

    // Steady eye dropper (no bobbing) + rubber bulb pinch on squeeze
    dropperGroup.position.set(anim.x, DROPPER_REST_Y, 0);
    var sq = anim.squeeze;
    if (bulbGroup) bulbGroup.scale.set(1 - sq * 0.24, 1 + sq * 0.04, 1 - sq * 0.24);
    var targetGlow = hoveredDropper && !anim.busy && phase === 'idle' ? 0.62 : 0.0;
    dropperHighlightMat.opacity += (targetGlow - dropperHighlightMat.opacity) * Math.min(1, dt * 12);

    updateCamera(dt);
    renderer.render(scene, camera);
  }

  LAB.register('classify', {
    init: function () {
      init3D();
      LAB.$('cl-test').addEventListener('click', startTest);
      LAB.$('cl-next').addEventListener('click', nextItem);
      LAB.$('cl-reset').addEventListener('click', resetAll);

      ['cl-acid', 'cl-base', 'cl-neutral'].forEach(function (id) {
        var btn = LAB.$(id);
        btn.addEventListener('click', function () {
          pickChoice(btn.getAttribute('data-choice'));
        });
      });

      updateUI();
    },
    frame: function (dt) { step3D(dt); },
    show: function () { resize3D(); }
  });
})();
