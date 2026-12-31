/* Chapter 4 Topic 2: Reactions of Metals with Air and Water — 3D Chemistry Workbench
 * Two top tabs sharing one offline Three.js WebGLRenderer & Scene on a Class 6 wooden bench
 * with minimal studio backdrop and Nano Banana PBR textures:
 *   Tab 1 (air):   Bunsen burner (static layered teardrop flame) + steel tongs holding Mg ribbon
 *                  + porcelain watch dish + porcelain plate with Blue/Red litmus + classic 3D eye dropper
 *   Tab 2 (water): Wooden test-tube rack with 3 labelled glass test tubes (Air+Water, Boiled+Oil, Dry+CaCl2)
 *                  demonstrating progressive flaky rust ONLY in Tube A across Day 0..Day 7
 */
(function () {
  var activeTab = 'air';

  // World constants matching Class 6 wooden bench
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;

  // Tab 1 spatial constants
  var BURNER_X = -2.35;
  var DISH_X = -0.82;
  var DISH_Z = 0.28;
  var PLATE_X = 1.78;
  var LITMUS_BLUE_X = PLATE_X - 0.68;
  var LITMUS_RED_X  = PLATE_X + 0.68;
  var PLATE_TOP_Y = 0.14;
  var DROPPER_REST_Y = 2.74;
  var DROPPER_TIP_OFFSET = 1.03;

  /* ───────────────────────── Per-Tab State ───────────────────────── */
  var state = {
    air: {
      stage: 'ready',  // 'ready' | 'burning' | 'burned' | 'testing' | 'tested'
      t: 0,
      phase: 'idle',   // 'toFlame' | 'burn' | 'toDish' | 'dropAsh' | 'dissolve' | 'moveBlue' | 'squeezeBlue' | 'moveRed' | 'squeezeRed' | 'returnCenter'
      dropperX: PLATE_X,
      dropperFromX: PLATE_X,
      dropperToX: PLATE_X,
      squeeze: 0,
      dropsFired: 0,
      ashProgress: 0,  // 0..1
      dissolved: 0,    // 0..1
      mixBlue: 0,      // 0..1
      mixRed: 0        // 0..1
    },
    water: {
      day: 0,          // 0..7
      fastForward: false
    }
  };

  /* ───────────────────────── Shared 3D References ───────────────────────── */
  var initialized3D = false;
  var canvas3d, chipEl, toolsEl;
  var renderer, scene, camera;
  var airGroup, waterGroup;

  // Tab 1 (Air / Burning Mg) 3D refs
  var tongsGroup, mgRibbonMesh, mgRibbonMat;
  var mgFlareGroup, mgFlareCoreMat, mgFlareHaloMat, mgFlashLight;
  var mgSparks = [];
  var ashGroup, ashMoundMesh, dishWaterMesh, dishWaterMat;
  var dropperGroup, bulbGroup, dropperLiquidMat, dropperMeniscusMat, dropperHighlightMat;
  var blueStripCanvas, blueStripTex, redStripCanvas, redStripTex;
  var paperImg = null;
  var sharedDropGeo = null;
  var activeDrops = [];

  // Tab 2 (Water / Rusting) 3D refs
  var tubeANailMat, tubeARustFlakes = [], tubeAWaterMat, tubeAMeniscusMat;
  var rustSliderSetter = null;

  // Orbit camera
  var DEFAULT_CAM = { theta: 0.14, phi: 1.12, radius: 9.2, ty: 1.44 };
  var targetVec = new THREE.Vector3(0, DEFAULT_CAM.ty, 0);
  var cam = {
    theta: DEFAULT_CAM.theta, phi: DEFAULT_CAM.phi, radius: DEFAULT_CAM.radius, ty: DEFAULT_CAM.ty,
    tTheta: DEFAULT_CAM.theta, tPhi: DEFAULT_CAM.phi, tRadius: DEFAULT_CAM.radius, tTy: DEFAULT_CAM.ty
  };

  // Pointer & raycaster
  var raycaster = new THREE.Raycaster();
  var pointerNdc = new THREE.Vector2();
  var activePointers = {};
  var pointerMode = null;
  var downPos = { x: 0, y: 0 };
  var lastPtr = { x: 0, y: 0 };
  var pinchDist0 = 0;
  var hoveredObj = null;

  /* ───────────────────────── Helpers ───────────────────────── */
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

  function lerpColorHex(hexA, hexB, u) {
    var a = hexToRgb(hexA), b = hexToRgb(hexB);
    u = LAB.clamp(u, 0, 1);
    var r = Math.round(a.r + (b.r - a.r) * u);
    var g = Math.round(a.g + (b.g - a.g) * u);
    var bl = Math.round(a.b + (b.b - a.b) * u);
    return (r << 16) | (g << 8) | bl;
  }

  /* ───────────────────────── Nano Banana Texture Loaders + Fallbacks ───────────────────────── */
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
    var rand = seeded(704201);
    for (var p = 0; p < 5; p++) {
      var py = p * (h / 5);
      ctx.fillStyle = p % 2 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,225,188,0.04)';
      ctx.fillRect(0, py, w, h / 5);
      ctx.fillStyle = 'rgba(42,20,8,0.20)';
      ctx.fillRect(0, py, w, 2);
    }
    for (var i = 0; i < 300; i++) {
      ctx.fillStyle = rand() > 0.4 ? 'rgba(46,22,8,0.09)' : 'rgba(196,142,92,0.08)';
      ctx.fillRect(0, rand() * h, w, 1 + rand() * 2.5);
    }
  }

  function makeFallbackCeramic(ctx, w, h) {
    ctx.fillStyle = '#f6f8fb';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(704202);
    for (var i = 0; i < 160; i++) {
      ctx.fillStyle = 'rgba(148,163,184,0.12)';
      ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
  }

  function makeFallbackWall(ctx, w, h) {
    ctx.fillStyle = '#eaf0f6';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(148,163,184,0.26)';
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

  /* ───────────────────────── Clean Litmus Strip Radial Gradients ───────────────────────── */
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
      var rand = seeded(40219);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (var i = 0; i < 180; i++) ctx.fillRect(rand() * w, rand() * h, 6, 1.5);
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
      ctx.fillStyle = 'rgba(255,255,255,0.74)';
      ctx.fillText(labelTxt, 20, h * 0.5);
      ctx.restore();
    }

    tex.needsUpdate = true;
  }

  function refreshLitmusStrips() {
    if (!blueStripCanvas || !redStripCanvas) return;
    // Mg(OH)2 is basic: Blue litmus stays Blue, Red litmus turns Blue!
    paintPaperStrip(blueStripCanvas, blueStripTex, '#2474d6', '#2474d6', state.air.mixBlue, 'BLUE');
    paintPaperStrip(redStripCanvas,  redStripTex,  '#d92648', '#2474d6', state.air.mixRed,  'RED');
  }

  /* ───────────────────────── Shared Studio Backdrop & Class 6 Wooden Bench ───────────────────────── */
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

  /* ───────────────────────── TAB 1: Bunsen Burner (Static 3D Flame), Tongs, Mg Ribbon, Watch Dish, Litmus + Eye Dropper ───────────────────────── */
  function makeFlameLathe(height, maxR) {
    var pts = [];
    var segs = 22;
    for (var i = 0; i <= segs; i++) {
      var u = i / segs;
      var y = u * height;
      var r;
      if (u < 0.28) {
        var t1 = u / 0.28;
        r = maxR * (0.44 + 0.56 * Math.sin(t1 * Math.PI * 0.5));
      } else {
        var t2 = (u - 0.28) / 0.72;
        r = maxR * Math.pow(1 - t2, 1.38);
      }
      pts.push(new THREE.Vector2(Math.max(0.001, r), y));
    }
    return new THREE.LatheGeometry(pts, 28);
  }

  function buildBunsenBurner() {
    var g = new THREE.Group();

    var baseMat = new THREE.MeshStandardMaterial({ color: 0x253243, metalness: 0.42, roughness: 0.50 });
    var barrelMat = new THREE.MeshStandardMaterial({ color: 0xc2ccd8, metalness: 0.52, roughness: 0.34 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xc89a43, metalness: 0.50, roughness: 0.36 });
    var darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, metalness: 0.1 });

    // Sculpted cast-iron circular foot (resting cleanly on y = 0)
    var basePts = [
      new THREE.Vector2(0.001, 0.00),
      new THREE.Vector2(0.62,  0.00),
      new THREE.Vector2(0.63,  0.045),
      new THREE.Vector2(0.56,  0.09),
      new THREE.Vector2(0.32,  0.13),
      new THREE.Vector2(0.22,  0.18),
      new THREE.Vector2(0.17,  0.22),
      new THREE.Vector2(0.001, 0.22)
    ];
    var baseMesh = new THREE.Mesh(new THREE.LatheGeometry(basePts, 32), baseMat);
    baseMesh.castShadow = true; baseMesh.receiveShadow = true;
    g.add(baseMesh);

    // Vertical burner barrel / chimney
    var barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.126, 0.96, 28), barrelMat);
    barrel.position.y = 0.68;
    barrel.castShadow = true; barrel.receiveShadow = true;
    g.add(barrel);

    var nozzleLip = new THREE.Mesh(new THREE.CylinderGeometry(0.140, 0.126, 0.048, 28), barrelMat);
    nozzleLip.position.y = 1.16;
    nozzleLip.castShadow = true;
    g.add(nozzleLip);

    var bore = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.014, 20), darkMat);
    bore.position.y = 1.182;
    g.add(bore);

    // Brass air-regulator collar sleeve + ports
    var collar = new THREE.Mesh(new THREE.CylinderGeometry(0.158, 0.158, 0.22, 28), brassMat);
    collar.position.y = 0.36;
    collar.castShadow = true;
    g.add(collar);

    [0.255, 0.465].forEach(function (ry) {
      var ring = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.168, 0.022, 28), brassMat);
      ring.position.y = ry;
      g.add(ring);
    });

    [-1, 1].forEach(function (dir) {
      var hole = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.025, 16), darkMat);
      hole.rotation.x = Math.PI / 2;
      hole.position.set(0, 0.36, dir * 0.152);
      g.add(hole);
    });

    // Side horizontal gas inlet arm + ribbed hose barb
    var inletArm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.42, 16), brassMat);
    inletArm.rotation.z = Math.PI / 2;
    inletArm.position.set(-0.32, 0.23, 0);
    inletArm.castShadow = true;
    g.add(inletArm);

    for (var b = 0; b < 3; b++) {
      var barb = new THREE.Mesh(new THREE.ConeGeometry(0.064 - b * 0.004, 0.055, 16), brassMat);
      barb.rotation.z = Math.PI / 2;
      barb.position.set(-0.45 - b * 0.052, 0.23, 0);
      g.add(barb);
    }

    // Static 3D volumetric layered teardrop flame (ZERO wobble or flicker!)
    var flameGroup = new THREE.Group();
    flameGroup.position.y = 1.175;

    var innerCore = new THREE.Mesh(
      makeFlameLathe(0.32, 0.090),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 })
    );
    innerCore.renderOrder = 4;
    flameGroup.add(innerCore);

    var midBody = new THREE.Mesh(
      makeFlameLathe(0.50, 0.145),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.68, depthWrite: false })
    );
    midBody.renderOrder = 5;
    flameGroup.add(midBody);

    var outerShell = new THREE.Mesh(
      makeFlameLathe(0.68, 0.198),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.42, depthWrite: false })
    );
    outerShell.renderOrder = 6;
    flameGroup.add(outerShell);

    g.add(flameGroup);

    var burnerLight = new THREE.PointLight(0xff8c2b, 0.55, 4.2, 1.5);
    burnerLight.position.set(0, 1.62, 0);
    g.add(burnerLight);

    return g;
  }

  function buildClassicEyeDropper() {
    var root = new THREE.Group();

    // Classic laboratory glass eye dropper: ZERO text, ZERO bobbing, clicking pinches only rubber bulb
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

    var tipRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.030, 0.006, 10, 20),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.18, metalness: 0.25, transparent: true, opacity: 0.55 })
    );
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
      color: 0xdbeafe,
      roughness: 0.14,
      metalness: 0.04,
      transparent: true,
      opacity: 0.42
    });
    var innerLiq = new THREE.Mesh(new THREE.LatheGeometry(liqPts, 28), dropperLiquidMat);
    innerLiq.renderOrder = 2;
    root.add(innerLiq);

    dropperMeniscusMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.10,
      metalness: 0.06,
      transparent: true,
      opacity: 0.52
    });
    var liqTop = new THREE.Mesh(new THREE.CircleGeometry(0.110, 24), dropperMeniscusMat);
    liqTop.rotation.x = -Math.PI / 2;
    liqTop.position.y = 0.181;
    liqTop.renderOrder = 2;
    root.add(liqTop);

    // Black rubber squeeze bulb with 6 vertical grip ridges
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
    bulbMesh.castShadow = true; bulbMesh.receiveShadow = true;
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

    dropperHighlightMat = new THREE.MeshBasicMaterial({ color: 0xffc20e, transparent: true, opacity: 0, side: THREE.DoubleSide });
    var glowRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.30, 32), dropperHighlightMat);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.01;
    bulbGroup.add(glowRing);

    var hitMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 2.40, 16), new THREE.MeshBasicMaterial({ visible: false }));
    hitMesh.position.y = 0.12;
    root.add(hitMesh);

    root.traverse(function (o) { o.userData.interactive = 'dropper'; });
    root.position.set(PLATE_X, DROPPER_REST_Y, 0);
    return root;
  }

  function makePorcelainPlate(ceramicPair, w, d) {
    var g = new THREE.Group();
    var mat = new THREE.MeshStandardMaterial({
      map: ceramicPair.albedo,
      bumpMap: ceramicPair.bump,
      bumpScale: 0.004,
      roughness: 0.24,
      metalness: 0.06
    });
    var base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), mat);
    base.position.y = 0.06;
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);

    var rimH = 0.04, rimT = 0.09;
    [
      { rw: w, rd: rimT, x: 0, z: d / 2 - rimT / 2 },
      { rw: w, rd: rimT, x: 0, z: -d / 2 + rimT / 2 },
      { rw: rimT, rd: d - rimT * 2, x: w / 2 - rimT / 2, z: 0 },
      { rw: rimT, rd: d - rimT * 2, x: -w / 2 + rimT / 2, z: 0 }
    ].forEach(function (r) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(r.rw, rimH, r.rd), mat);
      m.position.set(r.x, 0.12 + rimH / 2, r.z);
      m.castShadow = true; m.receiveShadow = true;
      g.add(m);
    });
    return g;
  }

  function buildAirApparatus(ceramicPair) {
    var g = new THREE.Group();

    // 1. Static-flame Bunsen burner on the left
    var burner = buildBunsenBurner();
    burner.position.set(BURNER_X, 0, 0);
    g.add(burner);

    // 2. White porcelain watch dish resting below the Mg ribbon at (DISH_X, 0, DISH_Z)
    var dishMat = new THREE.MeshStandardMaterial({
      map: ceramicPair.albedo,
      bumpMap: ceramicPair.bump,
      bumpScale: 0.004,
      roughness: 0.22,
      metalness: 0.05,
      side: THREE.DoubleSide
    });
    var dishPts = [
      new THREE.Vector2(0.001, 0.00),
      new THREE.Vector2(0.46,  0.00),
      new THREE.Vector2(0.68,  0.10),
      new THREE.Vector2(0.76,  0.22),
      new THREE.Vector2(0.72,  0.24),
      new THREE.Vector2(0.64,  0.13),
      new THREE.Vector2(0.42,  0.05),
      new THREE.Vector2(0.001, 0.05)
    ];
    var dishMesh = new THREE.Mesh(new THREE.LatheGeometry(dishPts, 36), dishMat);
    dishMesh.position.set(DISH_X, 0, DISH_Z);
    dishMesh.castShadow = true; dishMesh.receiveShadow = true;
    g.add(dishMesh);

    // White powdery MgO ash mound & granules collecting inside the porcelain watch dish
    ashGroup = new THREE.Group();
    ashGroup.position.set(DISH_X, 0.055, DISH_Z);
    var ashMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.96, metalness: 0.01 });
    ashMoundMesh = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.14, 24), ashMat);
    ashMoundMesh.position.y = 0.06;
    ashGroup.add(ashMoundMesh);

    var rand = seeded(42111);
    for (var a = 0; a < 18; a++) {
      var ang = rand() * Math.PI * 2;
      var rad = rand() * 0.34;
      var gran = new THREE.Mesh(new THREE.DodecahedronGeometry(0.024 + rand() * 0.026, 0), ashMat);
      gran.position.set(Math.cos(ang) * rad, 0.025 + rand() * 0.04, Math.sin(ang) * rad);
      ashGroup.add(gran);
    }
    ashGroup.scale.setScalar(0.001);
    ashGroup.visible = false;
    g.add(ashGroup);

    // Dissolved milky Mg(OH)2 water pool inside watch dish
    dishWaterMat = new THREE.MeshStandardMaterial({
      color: 0xe6f2fc,
      roughness: 0.12,
      metalness: 0.06,
      transparent: true,
      opacity: 0
    });
    dishWaterMesh = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32), dishWaterMat);
    dishWaterMesh.rotation.x = -Math.PI / 2;
    dishWaterMesh.position.set(DISH_X, 0.145, DISH_Z);
    dishWaterMesh.visible = false;
    g.add(dishWaterMesh);

    // 3. 3D Steel laboratory tongs holding shiny Magnesium ribbon (Mg)
    tongsGroup = new THREE.Group();
    tongsGroup.position.set(DISH_X, 1.85, DISH_Z);

    var steelMat = new THREE.MeshStandardMaterial({ color: 0xbac5d2, metalness: 0.72, roughness: 0.28 });
    // Two slender crossed tong arms extending to the right-back (+X, +Y)
    [-0.032, 0.032].forEach(function (dz) {
      var arm = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.042, 0.024), steelMat);
      arm.position.set(0.76, 0.18, dz);
      arm.rotation.z = 0.20;
      arm.castShadow = true;
      tongsGroup.add(arm);
    });
    // Pivot rivet
    var rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.10, 14), steelMat);
    rivet.rotation.x = Math.PI / 2;
    rivet.position.set(0.55, 0.13, 0);
    tongsGroup.add(rivet);
    // Finger loops at back end of tongs
    [-0.09, 0.09].forEach(function (dy) {
      var loop = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 10, 22), steelMat);
      loop.position.set(1.55, 0.34 + dy, 0);
      tongsGroup.add(loop);
    });

    // Shiny metallic Magnesium ribbon held downward from tong jaws at local (0, 0, 0)
    mgRibbonMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.85,
      roughness: 0.18,
      emissive: 0xffffff,
      emissiveIntensity: 0
    });
    mgRibbonMesh = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.72, 0.018), mgRibbonMat);
    mgRibbonMesh.position.set(-0.04, -0.34, 0);
    mgRibbonMesh.rotation.z = -0.14;
    mgRibbonMesh.castShadow = true;
    tongsGroup.add(mgRibbonMesh);

    // Dazzling white burning magnesium flare attached to lower tip of Mg ribbon
    mgFlareGroup = new THREE.Group();
    mgFlareGroup.position.set(-0.10, -0.56, 0);
    mgFlareGroup.visible = false;

    mgFlareCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var flareCore = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), mgFlareCoreMat);
    mgFlareGroup.add(flareCore);

    mgFlareHaloMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    });
    var flareHalo = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), mgFlareHaloMat);
    flareHalo.renderOrder = 6;
    mgFlareGroup.add(flareHalo);

    mgFlashLight = new THREE.PointLight(0xf0f9ff, 0, 10.5, 1.3);
    mgFlareGroup.add(mgFlashLight);
    tongsGroup.add(mgFlareGroup);

    var tongHit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.1, 0.5), new THREE.MeshBasicMaterial({ visible: false }));
    tongHit.position.set(0.6, 0, 0);
    tongsGroup.add(tongHit);
    tongsGroup.traverse(function (o) { o.userData.interactive = 'tongs'; });
    g.add(tongsGroup);

    // Incandescent falling Mg burning sparks
    var spGeo = new THREE.SphereGeometry(0.026, 8, 8);
    var spMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (var s = 0; s < 14; s++) {
      var sm = new THREE.Mesh(spGeo, spMat);
      sm.visible = false;
      g.add(sm);
      mgSparks.push({ mesh: sm, vx: 0, vy: 0, vz: 0, life: 0 });
    }

    // 4. Right side porcelain plate holding Blue & Red litmus strips + Classic 3D Eye Dropper
    var plate = makePorcelainPlate(ceramicPair, 2.95, 2.15);
    plate.position.set(PLATE_X, 0, 0);
    g.add(plate);

    blueStripCanvas = document.createElement('canvas'); blueStripCanvas.width = 512; blueStripCanvas.height = 192;
    blueStripTex = new THREE.CanvasTexture(blueStripCanvas); setSRGB(blueStripTex); blueStripTex.anisotropy = 4;

    redStripCanvas = document.createElement('canvas'); redStripCanvas.width = 512; redStripCanvas.height = 192;
    redStripTex = new THREE.CanvasTexture(redStripCanvas); setSRGB(redStripTex); redStripTex.anisotropy = 4;

    var stripGeo = new THREE.BoxGeometry(1.16, 0.028, 0.62);
    var blueStrip = new THREE.Mesh(stripGeo, new THREE.MeshStandardMaterial({ map: blueStripTex, roughness: 0.86, metalness: 0.02 }));
    blueStrip.position.set(LITMUS_BLUE_X, 0.136, 0);
    blueStrip.castShadow = true; blueStrip.receiveShadow = true;
    g.add(blueStrip);

    var redStrip = new THREE.Mesh(stripGeo, new THREE.MeshStandardMaterial({ map: redStripTex, roughness: 0.86, metalness: 0.02 }));
    redStrip.position.set(LITMUS_RED_X, 0.136, 0);
    redStrip.castShadow = true; redStrip.receiveShadow = true;
    g.add(redStrip);

    dropperGroup = buildClassicEyeDropper();
    g.add(dropperGroup);

    return g;
  }

  /* ───────────────────────── TAB 2: 3-Tube Wooden Rack & Progressive Rusting Iron Nails ───────────────────────── */
  function makeRackPlaqueTex() {
    var c = document.createElement('canvas');
    c.width = 1024; c.height = 192;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 1024, 192);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 1018, 186);

    var cols = [
      { x: 176, title: 'TUBE A', sub: 'Air + Water',        accent: '#dc143c' },
      { x: 512, title: 'TUBE B', sub: 'Boiled Water + Oil', accent: '#d97706' },
      { x: 848, title: 'TUBE C', sub: 'Dry Air + CaCl₂',    accent: '#0284c7' }
    ];
    cols.forEach(function (col) {
      ctx.fillStyle = col.accent;
      ctx.fillRect(col.x - 120, 18, 240, 10);
      ctx.fillStyle = '#002147';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 42px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(col.title, col.x, 78);
      ctx.fillStyle = '#334155';
      ctx.font = '700 28px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(col.sub, col.x, 134);
    });

    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.anisotropy = 4;
    return tex;
  }

  function makeGlassTestTube() {
    var pts = [];
    // Hemispherical rounded bottom + tall cylindrical wall + flared mouth lip
    var rOut = 0.34, rIn = 0.31;
    for (var i = 0; i <= 10; i++) {
      var a = -Math.PI / 2 + (i / 10) * (Math.PI / 2);
      pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * rOut), 0.34 + Math.sin(a) * rOut));
    }
    pts.push(new THREE.Vector2(rOut, 2.52));
    pts.push(new THREE.Vector2(rOut + 0.055, 2.60));
    pts.push(new THREE.Vector2(rIn + 0.03, 2.61));
    pts.push(new THREE.Vector2(rIn, 2.52));
    for (var j = 10; j >= 0; j--) {
      var b = -Math.PI / 2 + (j / 10) * (Math.PI / 2);
      pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(b) * rIn), 0.34 + Math.sin(b) * rIn));
    }
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.08,
      metalness: 0.12,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var m = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), glassMat);
    m.renderOrder = 4;
    m.castShadow = true;
    return m;
  }

  function makeIronNail(mat, withRustFlakes) {
    var g = new THREE.Group();
    // Flat nail head at top (y = +0.74)
    var head = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.048, 18), mat);
    head.position.y = 0.74;
    head.castShadow = true;
    g.add(head);

    // Cylindrical shaft (y = -0.44 .. +0.72)
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.044, 1.16, 16), mat);
    shaft.position.y = 0.14;
    shaft.castShadow = true;
    g.add(shaft);

    // Sharp conical point at bottom (y = -0.62 .. -0.44)
    var tip = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.18, 16), mat);
    tip.rotation.x = Math.PI;
    tip.position.y = -0.53;
    tip.castShadow = true;
    g.add(tip);

    // Flaky reddish-brown rust nodules/crusts that emerge progressively on Tube A's nail
    if (withRustFlakes) {
      var rand = seeded(77421);
      var flakeMat = new THREE.MeshStandardMaterial({ color: 0x8f3218, roughness: 0.94, metalness: 0.04 });
      var flakeMat2 = new THREE.MeshStandardMaterial({ color: 0xb24a24, roughness: 0.92, metalness: 0.04 });
      for (var k = 0; k < 24; k++) {
        var ang = rand() * Math.PI * 2;
        var ny = -0.48 + rand() * 1.18;
        var fm = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.026 + rand() * 0.024, 0),
          k % 2 === 0 ? flakeMat : flakeMat2
        );
        fm.position.set(Math.cos(ang) * 0.044, ny, Math.sin(ang) * 0.044);
        fm.scale.set(0.001, 0.001, 0.001);
        g.add(fm);
        tubeARustFlakes.push({
          mesh: fm,
          sx: 0.8 + rand() * 0.8,
          sy: 0.7 + rand() * 1.1,
          sz: 0.8 + rand() * 0.8,
          threshold: rand() * 0.45
        });
      }
    }

    return g;
  }

  function buildWaterApparatus(woodPair) {
    var g = new THREE.Group();

    var rackWood = new THREE.MeshStandardMaterial({
      map: woodPair.albedo,
      bumpMap: woodPair.bump,
      bumpScale: 0.010,
      color: 0xd9bfa0,
      roughness: 0.62,
      metalness: 0.04
    });

    // 1. Sturdy wooden 3-tube test-tube rack sitting cleanly on bench y = 0
    var baseBoard = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.20, 1.48), rackWood);
    baseBoard.position.y = 0.10;
    baseBoard.castShadow = true; baseBoard.receiveShadow = true;
    g.add(baseBoard);

    // Side end uprights
    [-2.58, 2.58].forEach(function (px) {
      var pillar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.48, 1.24), rackWood);
      pillar.position.set(px, 0.84, 0);
      pillar.castShadow = true; pillar.receiveShadow = true;
      g.add(pillar);
    });

    // Upper support rails flanking the test tubes (front + back rails + collar rings)
    [-0.44, 0.44].forEach(function (rz) {
      var rail = new THREE.Mesh(new THREE.BoxGeometry(5.38, 0.16, 0.24), rackWood);
      rail.position.set(0, 1.46, rz);
      rail.castShadow = true;
      g.add(rail);
    });

    var tubeXs = [-1.65, 0.0, 1.65];
    tubeXs.forEach(function (tx) {
      var collar = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.05, 12, 28), rackWood);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(tx, 1.46, 0);
      g.add(collar);

      var cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.40, 0.04, 24),
        new THREE.MeshStandardMaterial({ color: 0x6b4224, roughness: 0.8 })
      );
      cup.position.set(tx, 0.21, 0);
      g.add(cup);
    });

    // Crisp front label plaque angled cleanly on the front base of the wooden rack
    var plaque = new THREE.Mesh(
      new THREE.BoxGeometry(5.20, 0.72, 0.05),
      new THREE.MeshStandardMaterial({ map: makeRackPlaqueTex(), roughness: 0.45, metalness: 0.04 })
    );
    plaque.position.set(0, 0.36, 0.78);
    plaque.rotation.x = -0.32;
    plaque.castShadow = true;
    g.add(plaque);

    var shinyNailMat = new THREE.MeshStandardMaterial({ color: 0xbac4d0, metalness: 0.80, roughness: 0.24 });

    // 2. TUBE A (x = -1.65): Air + Water (open top, half water, progressive rusting nail)
    var tubeAGroup = new THREE.Group();
    tubeAGroup.position.set(tubeXs[0], 0.20, 0);
    tubeAGroup.add(makeGlassTestTube());

    tubeAWaterMat = new THREE.MeshStandardMaterial({
      color: 0xbfe2f7,
      roughness: 0.12,
      metalness: 0.04,
      transparent: true,
      opacity: 0.56
    });
    var waterA = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.285, 0.96, 28), tubeAWaterMat);
    waterA.position.y = 0.76;
    waterA.renderOrder = 2;
    tubeAGroup.add(waterA);

    var waterABot = new THREE.Mesh(new THREE.SphereGeometry(0.29, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), tubeAWaterMat);
    waterABot.position.y = 0.33;
    waterABot.renderOrder = 2;
    tubeAGroup.add(waterABot);

    tubeAMeniscusMat = new THREE.MeshStandardMaterial({ color: 0xcbe8fa, roughness: 0.08, transparent: true, opacity: 0.75 });
    var menA = new THREE.Mesh(new THREE.CircleGeometry(0.295, 28), tubeAMeniscusMat);
    menA.rotation.x = -Math.PI / 2;
    menA.position.y = 1.242;
    menA.renderOrder = 3;
    tubeAGroup.add(menA);

    tubeANailMat = new THREE.MeshStandardMaterial({ color: 0xbac4d0, metalness: 0.80, roughness: 0.24 });
    var nailA = makeIronNail(tubeANailMat, true);
    nailA.position.set(0.02, 0.86, 0);
    nailA.rotation.z = 0.20;
    tubeAGroup.add(nailA);
    g.add(tubeAGroup);

    // 3. TUBE B (x = 0.0): Boiled Water + Golden Oil Layer (blocks air/oxygen -> stays shiny!)
    var tubeBGroup = new THREE.Group();
    tubeBGroup.position.set(tubeXs[1], 0.20, 0);
    tubeBGroup.add(makeGlassTestTube());

    var waterBMat = new THREE.MeshStandardMaterial({ color: 0xc8e7f8, roughness: 0.12, transparent: true, opacity: 0.50 });
    var waterB = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.285, 1.12, 28), waterBMat);
    waterB.position.y = 0.84;
    waterB.renderOrder = 2;
    tubeBGroup.add(waterB);

    var waterBBot = new THREE.Mesh(new THREE.SphereGeometry(0.29, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), waterBMat);
    waterBBot.position.y = 0.33;
    waterBBot.renderOrder = 2;
    tubeBGroup.add(waterBBot);

    // Distinct golden oil layer floating neatly on top of boiled water
    var oilMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.10, metalness: 0.08, transparent: true, opacity: 0.86 });
    var oilLayer = new THREE.Mesh(new THREE.CylinderGeometry(0.298, 0.298, 0.28, 28), oilMat);
    oilLayer.position.y = 1.54;
    oilLayer.renderOrder = 3;
    tubeBGroup.add(oilLayer);

    var oilTop = new THREE.Mesh(new THREE.CircleGeometry(0.298, 28), oilMat);
    oilTop.rotation.x = -Math.PI / 2;
    oilTop.position.y = 1.682;
    oilTop.renderOrder = 3;
    tubeBGroup.add(oilTop);

    // Shiny nail completely submerged beneath the oil seal
    var nailB = makeIronNail(shinyNailMat, false);
    nailB.position.set(0.02, 0.72, 0);
    nailB.rotation.z = 0.22;
    nailB.scale.setScalar(0.86);
    tubeBGroup.add(nailB);
    g.add(tubeBGroup);

    // 4. TUBE C (x = +1.65): Dry Air + White Anhydrous CaCl2 Granules + Rubber Stopper (stays shiny!)
    var tubeCGroup = new THREE.Group();
    tubeCGroup.position.set(tubeXs[2], 0.20, 0);
    tubeCGroup.add(makeGlassTestTube());

    // Bed of white crystalline CaCl2 drying pellets at bottom
    var caclMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78, metalness: 0.02 });
    var randC = seeded(90321);
    for (var p = 0; p < 20; p++) {
      var pa = randC() * Math.PI * 2;
      var pr = randC() * 0.20;
      var py = 0.16 + randC() * 0.30;
      var pel = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065 + randC() * 0.028, 0), caclMat);
      pel.position.set(Math.cos(pa) * pr, py, Math.sin(pa) * pr);
      tubeCGroup.add(pel);
    }

    // Thin cotton wool separator pad above CaCl2 granules
    var cotton = new THREE.Mesh(
      new THREE.CylinderGeometry(0.292, 0.292, 0.12, 24),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.96 })
    );
    cotton.position.y = 0.54;
    tubeCGroup.add(cotton);

    // Shiny iron nail resting cleanly in dry air above cotton pad
    var nailC = makeIronNail(shinyNailMat, false);
    nailC.position.set(0.02, 1.24, 0);
    nailC.rotation.z = 0.20;
    tubeCGroup.add(nailC);

    // Dark tapered rubber stopper sealing Tube C from outside moisture
    var stopper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.29, 0.36, 26),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.62, metalness: 0.06 })
    );
    stopper.position.y = 2.60;
    stopper.castShadow = true;
    tubeCGroup.add(stopper);
    g.add(tubeCGroup);

    // Invisible click hit area across rack to launch fast-forward on click if at Day 0
    var rackHit = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.8, 1.2), new THREE.MeshBasicMaterial({ visible: false }));
    rackHit.position.set(0, 1.4, 0);
    rackHit.userData.interactive = 'tubes';
    g.add(rackHit);

    return g;
  }

  /* ───────────────────────── Tab 1 (Air) Sequences & Droplets ───────────────────────── */
  function spawnDroplet(x, startY, targetY, hexCol, onHit) {
    if (!sharedDropGeo) sharedDropGeo = new THREE.SphereGeometry(0.052, 14, 14);
    var mat = new THREE.MeshStandardMaterial({
      color: hexCol,
      roughness: 0.12,
      metalness: 0.04,
      transparent: true,
      opacity: 0.88
    });
    var m = new THREE.Mesh(sharedDropGeo, mat);
    m.scale.set(0.85, 1.35, 0.85);
    m.position.set(x, startY, 0);
    m.castShadow = true;
    scene.add(m);
    activeDrops.push({ mesh: m, mat: mat, y: startY, vy: -1.1, targetY: targetY, onHit: onHit });
  }

  function clearActiveDrops() {
    activeDrops.forEach(function (d) { scene.remove(d.mesh); d.mat.dispose(); });
    activeDrops = [];
  }

  function startBurnMagnesium() {
    var s = state.air;
    if (s.stage === 'burning' || s.stage === 'testing') return;
    resetAirState(false);
    s.stage = 'burning';
    s.phase = 'toFlame';
    s.t = 0;
    updateAirUI();
  }

  function startDissolveAndTest() {
    var s = state.air;
    if (s.stage === 'burning' || s.stage === 'testing') return;
    if (s.stage === 'ready') {
      // Prompt student cleanly by starting burn first if they haven't burned Mg yet
      startBurnMagnesium();
      return;
    }
    s.stage = 'testing';
    s.phase = 'dissolve';
    s.t = 0;
    s.mixBlue = 0;
    s.mixRed = 0;
    s.dropsFired = 0;
    refreshLitmusStrips();
    updateAirUI();
  }

  function resetAirState(updateUI) {
    clearActiveDrops();
    var s = state.air;
    s.stage = 'ready';
    s.phase = 'idle';
    s.t = 0;
    s.dropperX = PLATE_X;
    s.squeeze = 0;
    s.dropsFired = 0;
    s.ashProgress = 0;
    s.dissolved = 0;
    s.mixBlue = 0;
    s.mixRed = 0;

    if (tongsGroup) {
      tongsGroup.position.set(DISH_X, 1.85, DISH_Z);
      tongsGroup.rotation.z = 0;
    }
    if (mgRibbonMesh) {
      mgRibbonMesh.visible = true;
      mgRibbonMesh.scale.set(1, 1, 1);
      mgRibbonMesh.position.set(-0.04, -0.34, 0);
      mgRibbonMat.emissiveIntensity = 0;
    }
    if (mgFlareGroup) {
      mgFlareGroup.visible = false;
      mgFlashLight.intensity = 0;
    }
    mgSparks.forEach(function (sp) { sp.life = 0; sp.mesh.visible = false; });
    if (ashGroup) {
      ashGroup.visible = false;
      ashGroup.scale.setScalar(0.001);
    }
    if (dishWaterMesh) {
      dishWaterMesh.visible = false;
      dishWaterMat.opacity = 0;
    }
    if (dropperLiquidMat) {
      dropperLiquidMat.color.setHex(0xdbeafe);
      dropperLiquidMat.opacity = 0.42;
      dropperMeniscusMat.color.setHex(0xdbeafe);
      dropperMeniscusMat.opacity = 0.52;
    }
    refreshLitmusStrips();
    if (updateUI !== false) updateAirUI();
  }

  function updateAirUI() {
    var s = state.air;
    var burnBtn = LAB.$('air-burn');
    var testBtn = LAB.$('air-test');

    burnBtn.disabled = (s.stage === 'burning' || s.stage === 'testing');
    testBtn.disabled = (s.stage === 'ready' || s.stage === 'burning' || s.stage === 'testing');

    if (s.stage === 'ready') {
      LAB.$('air-mg').textContent = 'Shiny silver strip';
      LAB.$('air-ash').textContent = 'None yet';
      LAB.$('air-blue').textContent = 'Unchanged (Blue)'; LAB.$('air-blue').className = '';
      LAB.$('air-red').textContent = 'Unchanged (Red)';   LAB.$('air-red').className = '';
      LAB.$('air-nature').textContent = 'Burn & test to conclude'; LAB.$('air-nature').className = '';
      LAB.$('air-eq').innerHTML = '<span class="eq">2Mg + O<sub>2</sub> → 2MgO</span><br><span class="sub">Burn magnesium ribbon in air to produce white MgO ash.</span>';
      LAB.$('air-explain').innerHTML = 'Clean magnesium ribbon is a shiny metal. Press <b>Burn Mg ribbon</b> to hold it in the Bunsen burner flame and see how it reacts with oxygen in the air.';
      LAB.steps('air-steps', 0);
      if (activeTab === 'air' && chipEl) chipEl.textContent = 'Press Burn Mg ribbon (or click tongs)';
    } else if (s.stage === 'burning') {
      LAB.$('air-mg').textContent = 'Burning with dazzling white flame!';
      LAB.$('air-ash').textContent = 'Collecting white MgO powder…';
      LAB.steps('air-steps', 1);
      if (activeTab === 'air' && chipEl) chipEl.textContent = 'Magnesium burning brightly in air…';
    } else if (s.stage === 'burned') {
      LAB.$('air-mg').textContent = 'Burned completely';
      LAB.$('air-ash').textContent = 'White Magnesium oxide (MgO)';
      LAB.$('air-nature').textContent = 'Ready to test with litmus'; LAB.$('air-nature').className = '';
      LAB.$('air-eq').innerHTML = '<span class="eq">2Mg + O<sub>2</sub> → 2MgO</span><br><span class="sub">White MgO ash collected! Now dissolve in water &amp; test litmus.</span>';
      LAB.$('air-explain').innerHTML = 'Magnesium burned with a <b>dazzling white flame</b>, combining with oxygen in air to form white powdery <b>magnesium oxide (MgO)</b>. Now click the <b>3D eye dropper</b> (or press Dissolve &amp; test litmus) to find whether this metal oxide is acidic or basic.';
      LAB.steps('air-steps', 2);
      if (activeTab === 'air' && chipEl) chipEl.textContent = 'Click 3D eye dropper to test MgO on litmus!';
    } else if (s.stage === 'testing') {
      LAB.$('air-ash').textContent = 'Dissolved in water → Mg(OH)₂';
      LAB.steps('air-steps', 2);
      if (activeTab === 'air' && chipEl) chipEl.textContent = 'Dripping Mg(OH)₂ onto litmus strips…';
    } else if (s.stage === 'tested') {
      LAB.$('air-mg').textContent = 'Burned completely';
      LAB.$('air-ash').textContent = 'Mg(OH)₂ solution (basic)';
      LAB.$('air-blue').textContent = 'Stays Blue'; LAB.$('air-blue').className = '';
      LAB.$('air-red').textContent = 'Turned Blue!'; LAB.$('air-red').className = 'neg';
      LAB.$('air-nature').textContent = 'Basic (Metal oxide)'; LAB.$('air-nature').className = 'neg';
      LAB.$('air-eq').innerHTML = '<span class="eq">2Mg + O<sub>2</sub> → 2MgO</span><br><span class="eq">MgO + H<sub>2</sub>O → Mg(OH)<sub>2</sub></span><br><span class="sub">Red litmus turns Blue → <b>Metal oxides are basic!</b></span>';
      LAB.$('air-explain').innerHTML = 'Dissolving magnesium oxide in water forms <b>magnesium hydroxide [Mg(OH)<sub>2</sub>]</b>, which turns <b class="neg">red litmus paper blue</b> while blue litmus stays unchanged. This proves that <b>metallic oxides are basic in nature</b>!';
      LAB.steps('air-steps', 3);
      if (activeTab === 'air' && chipEl) chipEl.textContent = 'Red litmus turned Blue — Basic oxide!';
    }
  }

  /* ───────────────────────── Tab 2 (Water / Rusting) Sync & UI ───────────────────────── */
  function syncRustVisual() {
    if (!tubeANailMat) return;
    var u = LAB.clamp(state.water.day / 7, 0, 1);

    // Smoothly transition Tube A nail from bright metallic steel to flaky reddish-brown rust (#8f3218)
    tubeANailMat.color.setHex(lerpColorHex('#bac4d0', '#8f3218', Math.pow(u, 0.78)));
    tubeANailMat.metalness = 0.80 * (1 - u * 0.90);
    tubeANailMat.roughness = 0.24 + u * 0.70;

    // Grow flaky rust crust nodules progressively along Tube A nail
    tubeARustFlakes.forEach(function (f) {
      var fu = LAB.clamp((u - f.threshold) / (1 - f.threshold), 0, 1);
      if (fu <= 0.01) {
        f.mesh.visible = false;
      } else {
        f.mesh.visible = true;
        var s = Math.pow(fu, 0.75);
        f.mesh.scale.set(f.sx * s, f.sy * s, f.sz * s);
      }
    });

    // Subtle rusty tint developing in Tube A water as rust flakes shed
    var waterCol = lerpColorHex('#bfe2f7', '#c88d65', u * 0.62);
    tubeAWaterMat.color.setHex(waterCol);
    tubeAWaterMat.opacity = 0.56 + u * 0.14;
    tubeAMeniscusMat.color.setHex(lerpColorHex('#cbe8fa', '#d39f7b', u * 0.58));
  }

  function updateRustUI() {
    var d = state.water.day;
    var dayStr = (Math.abs(d - Math.round(d)) < 0.05) ? ('Day ' + Math.round(d)) : ('Day ' + d.toFixed(1));
    LAB.$('rust-time').textContent = dayStr;

    var aEl = LAB.$('rust-a');
    var bEl = LAB.$('rust-b');
    var cEl = LAB.$('rust-c');
    var resEl = LAB.$('rust-result');

    if (d < 0.5) {
      aEl.textContent = 'Bright metallic'; aEl.className = '';
      bEl.textContent = 'Bright metallic'; bEl.className = '';
      cEl.textContent = 'Bright metallic'; cEl.className = '';
      resEl.textContent = 'Advance days to observe'; resEl.className = '';
      LAB.$('rust-explain').innerHTML = 'All three test tubes hold identical shiny iron nails on <b>Day 0</b>. Press <b>Fast-forward 7 days</b> or slide the time control to discover which conditions cause iron to rust.';
      LAB.steps('rust-steps', 1);
      if (activeTab === 'water' && chipEl) chipEl.textContent = 'Day 0 — Slide time or click Fast-forward';
    } else if (d < 4.0) {
      aEl.textContent = 'Rust spots forming…'; aEl.className = 'pos';
      bEl.textContent = 'No rust (oil blocks air)'; bEl.className = '';
      cEl.textContent = 'No rust (CaCl₂ absorbs water)'; cEl.className = '';
      resEl.textContent = 'Only Tube A is rusting!'; resEl.className = 'pos';
      LAB.$('rust-explain').innerHTML = 'By <b>' + dayStr + '</b>, reddish-brown rust spots are already appearing on the nail in <b>Tube A (Air + Water)</b>, while Tubes B and C remain completely clean and shiny.';
      LAB.steps('rust-steps', 2);
      if (activeTab === 'water' && chipEl) chipEl.textContent = dayStr + ' — Rust starting in Tube A';
    } else {
      aEl.textContent = 'Heavy reddish-brown rust!'; aEl.className = 'pos';
      bEl.textContent = 'Bright — no rust (no O₂)'; bEl.className = 'neg';
      cEl.textContent = 'Bright — no rust (no water)'; cEl.className = 'neg';
      resEl.textContent = 'Needs BOTH Air & Water'; resEl.className = 'pos';
      LAB.$('rust-explain').innerHTML = 'After <b>' + dayStr + '</b>, <b>only Tube A</b> has flaky reddish-brown rust! Tube B had water but the <b>oil layer blocked air (oxygen)</b>; Tube C had air but <b>CaCl<sub>2</sub> removed all moisture</b>. Therefore, rusting requires <b>both air and water</b>.';
      LAB.steps('rust-steps', 3);
      if (activeTab === 'water' && chipEl) chipEl.textContent = dayStr + ' — Only Tube A (Air + Water) rusted!';
    }
  }

  /* ───────────────────────── Camera, Raycasting & Pointer Controls ───────────────────────── */
  function updateCamera(dt) {
    var k = Math.min(1, dt * 11);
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

  function hitTestInteractive(clientX, clientY) {
    if (!canvas3d || !camera) return null;
    var rect = canvas3d.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);

    var grp = activeTab === 'air' ? airGroup : waterGroup;
    if (!grp) return null;
    var hits = raycaster.intersectObject(grp, true);
    for (var i = 0; i < hits.length; i++) {
      if (hits[i].object.userData && hits[i].object.userData.interactive) {
        return hits[i].object.userData.interactive;
      }
    }
    return null;
  }

  function resize3D() {
    if (!canvas3d || !renderer || !camera) return;
    var r = canvas3d.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  }

  function init3DOnce() {
    if (initialized3D) return;
    initialized3D = true;

    canvas3d = LAB.$('c-lab3d');
    chipEl   = LAB.$('lab3d-chip');
    toolsEl  = LAB.$('lab3d-tools');

    renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    else if ('outputEncoding' in renderer && THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeaf0f7);
    scene.fog = new THREE.Fog(0xeaf0f7, 16, 30);

    camera = new THREE.PerspectiveCamera(38, 1.35, 0.1, 60);

    // Clean bright lab studio lighting
    scene.add(new THREE.HemisphereLight(0xf8fbff, 0xcbd5e1, 0.94));

    var keyLight = new THREE.DirectionalLight(0xfffaf2, 1.08);
    keyLight.position.set(4.6, 9.4, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 6.5;
    keyLight.shadow.camera.bottom = -6.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    var fillLight = new THREE.DirectionalLight(0xdbeafe, 0.45);
    fillLight.position.set(-5.6, 5.2, 4.2);
    scene.add(fillLight);

    var rimLight = new THREE.DirectionalLight(0xffffff, 0.28);
    rimLight.position.set(0, 5.8, -5.0);
    scene.add(rimLight);

    // Nano Banana textures with immediate procedural fallbacks
    var woodPair    = loadTexturePair('textures/wood-albedo.jpg',    makeFallbackWood,    1, 1);
    var ceramicPair = loadTexturePair('textures/ceramic-albedo.jpg', makeFallbackCeramic, 1, 1);
    var wallPair    = loadTexturePair('textures/wall-albedo.jpg',    makeFallbackWall,    4, 2);

    var pImg = new Image();
    pImg.crossOrigin = 'anonymous';
    pImg.onload = function () {
      paperImg = pImg;
      refreshLitmusStrips();
    };
    pImg.src = 'textures/paper-albedo.jpg';

    scene.add(buildStudioBackdrop(wallPair));
    scene.add(buildWoodenTable(woodPair));

    airGroup   = buildAirApparatus(ceramicPair);
    waterGroup = buildWaterApparatus(woodPair);
    scene.add(airGroup);
    scene.add(waterGroup);

    refreshLitmusStrips();
    syncRustVisual();

    // Pointer interaction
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
      var hit = hitTestInteractive(ev.clientX, ev.clientY);
      pointerMode = hit ? ('hit:' + hit) : 'orbit';
    });

    canvas3d.addEventListener('pointermove', function (ev) {
      if (activePointers[ev.pointerId]) {
        activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      }
      var ids = Object.keys(activePointers);
      if (pointerMode === 'pinch' && ids.length === 2) {
        var p0 = activePointers[ids[0]], p1 = activePointers[ids[1]];
        var d = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        if (pinchDist0 > 0) {
          cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / d), 5.0, 13.5);
          pinchDist0 = d;
        }
        return;
      }
      if (pointerMode && pointerMode.indexOf('hit:') === 0) {
        if (Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) >= 8) {
          pointerMode = 'orbit';
        }
      }
      if (pointerMode === 'orbit') {
        var dx = ev.clientX - lastPtr.x;
        var dy = ev.clientY - lastPtr.y;
        lastPtr.x = ev.clientX;
        lastPtr.y = ev.clientY;
        cam.tTheta = LAB.clamp(cam.tTheta - dx * 0.0075, -1.18, 1.18);
        cam.tPhi   = LAB.clamp(cam.tPhi   - dy * 0.0068,  0.38, 1.38);
      } else if (!pointerMode) {
        hoveredObj = hitTestInteractive(ev.clientX, ev.clientY);
        var clickable = (hoveredObj === 'dropper' && (state.air.stage === 'burned' || state.air.stage === 'tested')) ||
                        (hoveredObj === 'tongs' && state.air.stage === 'ready') ||
                        (hoveredObj === 'tubes' && state.water.day < 0.2);
        canvas3d.style.cursor = clickable ? 'pointer' : 'grab';
      }
    });

    function endPtr(ev) {
      var clickedHit = (pointerMode && pointerMode.indexOf('hit:') === 0 &&
        Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) < 8)
        ? pointerMode.slice(4) : null;
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (Object.keys(activePointers).length === 0) pointerMode = null;

      if (clickedHit === 'tongs' && state.air.stage === 'ready') startBurnMagnesium();
      else if (clickedHit === 'dropper') {
        if (state.air.stage === 'burned' || state.air.stage === 'tested') startDissolveAndTest();
      } else if (clickedHit === 'tubes' && state.water.day < 0.2) {
        state.water.fastForward = true;
      }
    }

    canvas3d.addEventListener('pointerup', endPtr);
    canvas3d.addEventListener('pointercancel', endPtr);
    canvas3d.addEventListener('pointerleave', function () {
      if (!pointerMode) { hoveredObj = null; canvas3d.style.cursor = 'grab'; }
    });

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.tRadius = LAB.clamp(cam.tRadius * (1 + Math.sign(ev.deltaY) * 0.08), 5.0, 13.5);
    }, { passive: false });

    LAB.$('btn-reset-view').addEventListener('click', resetCamera);

    if (window.ResizeObserver) new ResizeObserver(resize3D).observe(canvas3d);
    else window.addEventListener('resize', resize3D);
    resize3D();
    updateCamera(1);
  }

  /* ───────────────────────── Per-Frame Animation Loop ───────────────────────── */
  function step3D(dt) {
    if (!initialized3D || !renderer) return;

    // ── TAB 1: BURNING MG + LITMUS TEST ANIMATION ──
    if (activeTab === 'air') {
      var s = state.air;

      if (s.stage === 'burning') {
        s.t += dt;
        if (s.phase === 'toFlame') {
          var u = easeInOutCubic(s.t / 0.55);
          tongsGroup.position.set(
            DISH_X + (BURNER_X + 0.14 - DISH_X) * u,
            1.85 + (2.15 - 1.85) * u,
            DISH_Z * (1 - u)
          );
          if (s.t >= 0.55) { s.phase = 'burn'; s.t = 0; }
        } else if (s.phase === 'burn') {
          var bu = LAB.clamp(s.t / 1.55, 0, 1);
          // Dazzling bright white flash + pulsing halo
          var flashEnv = Math.sin(bu * Math.PI);
          var pulse = 0.88 + 0.12 * Math.sin(s.t * 42);
          mgFlareGroup.visible = true;
          mgFlareGroup.scale.setScalar(0.55 + 0.95 * flashEnv * pulse);
          mgFlareHaloMat.opacity = 0.72 * flashEnv;
          mgFlashLight.intensity = 6.2 * flashEnv * pulse;
          mgRibbonMat.emissiveIntensity = 2.8 * flashEnv;

          // Ribbon progressively shortens as it burns into oxide ash
          var rem = Math.max(0.18, 1 - bu * 0.82);
          mgRibbonMesh.scale.y = rem;
          mgRibbonMesh.position.y = -0.34 * rem;
          mgFlareGroup.position.y = -0.62 * rem;

          // Emit bright incandescent white sparks
          for (var k = 0; k < mgSparks.length; k++) {
            var sp = mgSparks[k];
            if (sp.life <= 0 && Math.random() < dt * 16) {
              sp.mesh.position.set(BURNER_X + (Math.random() - 0.5) * 0.16, 1.58, (Math.random() - 0.5) * 0.16);
              sp.vx = (Math.random() - 0.5) * 2.2;
              sp.vy = 0.8 + Math.random() * 1.8;
              sp.vz = (Math.random() - 0.5) * 2.2;
              sp.life = 0.45 + Math.random() * 0.25;
              sp.mesh.visible = true;
            }
          }

          if (s.t >= 1.55) {
            mgFlareGroup.visible = false;
            mgFlashLight.intensity = 0;
            mgRibbonMat.emissiveIntensity = 0;
            s.phase = 'toDish';
            s.t = 0;
          }
        } else if (s.phase === 'toDish') {
          var du = easeInOutCubic(s.t / 0.52);
          tongsGroup.position.set(
            (BURNER_X + 0.14) + (DISH_X - (BURNER_X + 0.14)) * du,
            2.15 + (1.28 - 2.15) * du,
            DISH_Z * du
          );
          if (s.t >= 0.52) { s.phase = 'dropAsh'; s.t = 0; ashGroup.visible = true; }
        } else if (s.phase === 'dropAsh') {
          var au = LAB.clamp(s.t / 0.55, 0, 1);
          s.ashProgress = au;
          tongsGroup.rotation.z = Math.sin(au * Math.PI * 4) * 0.08 * (1 - au);
          ashGroup.scale.setScalar(0.05 + 0.95 * easeInOutCubic(au));
          if (au > 0.6) mgRibbonMesh.visible = false;
          if (s.t >= 0.55) {
            tongsGroup.position.set(DISH_X, 1.85, DISH_Z);
            tongsGroup.rotation.z = 0;
            s.stage = 'burned';
            s.phase = 'idle';
            updateAirUI();
          }
        }
      } else if (s.stage === 'testing') {
        s.t += dt;
        if (s.phase === 'dissolve') {
          var wu = LAB.clamp(s.t / 0.55, 0, 1);
          s.dissolved = wu;
          dishWaterMesh.visible = true;
          dishWaterMat.opacity = 0.72 * wu;
          // Ash mound settles smoothly as it dissolves into milky Mg(OH)2 suspension
          ashMoundMesh.scale.y = 1 - 0.55 * wu;
          // Fill dropper barrel with milky-clear Mg(OH)2 solution
          dropperLiquidMat.color.setHex(0xdceefa);
          dropperLiquidMat.opacity = 0.42 + 0.44 * wu;
          dropperMeniscusMat.color.setHex(0xdceefa);
          dropperMeniscusMat.opacity = 0.52 + 0.38 * wu;

          if (s.t >= 0.55) {
            s.phase = 'moveBlue';
            s.t = 0;
            s.dropperFromX = s.dropperX;
            s.dropperToX = LITMUS_BLUE_X;
          }
        } else if (s.phase === 'moveBlue' || s.phase === 'moveRed' || s.phase === 'returnCenter') {
          var mu = easeInOutCubic(s.t / 0.32);
          s.dropperX = s.dropperFromX + (s.dropperToX - s.dropperFromX) * mu;
          if (s.t >= 0.32) {
            s.dropperX = s.dropperToX;
            s.t = 0;
            s.dropsFired = 0;
            if (s.phase === 'moveBlue') s.phase = 'squeezeBlue';
            else if (s.phase === 'moveRed') s.phase = 'squeezeRed';
            else { s.phase = 'idle'; s.stage = 'tested'; updateAirUI(); }
          }
        } else if (s.phase === 'squeezeBlue' || s.phase === 'squeezeRed') {
          var isBlue = s.phase === 'squeezeBlue';
          s.squeeze = Math.sin(Math.min(1, s.t / 0.40) * Math.PI);
          if (s.dropsFired === 0 && s.t >= 0.10) {
            s.dropsFired = 1;
            spawnDroplet(s.dropperX, DROPPER_REST_Y - DROPPER_TIP_OFFSET, PLATE_TOP_Y, '#dceefa', function () {
              if (isBlue) s.mixBlue = Math.max(s.mixBlue, 0.06);
              else        s.mixRed  = Math.max(s.mixRed,  0.06);
            });
          } else if (s.dropsFired === 1 && s.t >= 0.25) {
            s.dropsFired = 2;
            spawnDroplet(s.dropperX, DROPPER_REST_Y - DROPPER_TIP_OFFSET, PLATE_TOP_Y, '#dceefa', null);
          }
          if (s.t >= 0.54) {
            s.squeeze = 0;
            s.t = 0;
            s.dropperFromX = s.dropperX;
            if (isBlue) { s.dropperToX = LITMUS_RED_X; s.phase = 'moveRed'; }
            else        { s.dropperToX = PLATE_X;      s.phase = 'returnCenter'; }
          }
        }
      } else {
        s.squeeze += (0 - s.squeeze) * Math.min(1, dt * 12);
      }

      // Update sparks
      mgSparks.forEach(function (sp) {
        if (sp.life <= 0) return;
        sp.life -= dt;
        sp.vy -= 8.8 * dt;
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y += sp.vy * dt;
        sp.mesh.position.z += sp.vz * dt;
        if (sp.mesh.position.y < 0.04) { sp.mesh.position.y = 0.04; sp.vy = 0; sp.vx *= 0.4; sp.vz *= 0.4; }
        sp.mesh.scale.setScalar(Math.max(0.01, sp.life * 2.0));
        if (sp.life <= 0) sp.mesh.visible = false;
      });

      // Update falling droplets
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

      // Smoothly expand clean radial litmus stains
      var dirty = false;
      if (s.mixBlue > 0 && s.mixBlue < 1) { s.mixBlue = Math.min(1, s.mixBlue + dt * 1.9); dirty = true; }
      if (s.mixRed  > 0 && s.mixRed  < 1) { s.mixRed  = Math.min(1, s.mixRed  + dt * 1.9); dirty = true; }
      if (dirty) refreshLitmusStrips();

      // Steady dropper (ZERO idle bobbing), rubber bulb pinch only
      dropperGroup.position.set(s.dropperX, DROPPER_REST_Y, 0);
      var sq = s.squeeze;
      if (bulbGroup) bulbGroup.scale.set(1 - sq * 0.24, 1 + sq * 0.04, 1 - sq * 0.24);

      var glowTgt = (hoveredObj === 'dropper' && (s.stage === 'burned' || s.stage === 'tested')) ? 0.65 : 0;
      dropperHighlightMat.opacity += (glowTgt - dropperHighlightMat.opacity) * Math.min(1, dt * 12);
    }

    // ── TAB 2: RUSTING 7-DAY FAST-FORWARD ──
    if (activeTab === 'water') {
      var ws = state.water;
      if (ws.fastForward) {
        ws.day = Math.min(7, ws.day + dt * 2.6);
        if (rustSliderSetter) rustSliderSetter(Number(ws.day.toFixed(1)));
        syncRustVisual();
        updateRustUI();
        if (ws.day >= 7) {
          ws.day = 7;
          ws.fastForward = false;
        }
      }
    }

    updateCamera(dt);
    renderer.render(scene, camera);
  }

  /* ───────────────────────── Tab Switching & Mounting Shared 3D Stage ───────────────────────── */
  function activateTab(tabKey) {
    init3DOnce();
    activeTab = tabKey;

    var stage = LAB.$('stage-' + tabKey);
    if (stage && canvas3d.parentNode !== stage) {
      stage.insertBefore(canvas3d, stage.firstChild);
      stage.appendChild(chipEl);
      stage.appendChild(toolsEl);
    }

    airGroup.visible   = (tabKey === 'air');
    waterGroup.visible = (tabKey === 'water');

    if (tabKey === 'air') updateAirUI();
    else { syncRustVisual(); updateRustUI(); }

    resize3D();
  }

  /* ───────────────────────── Register 2 Top Tabs with Kit main.js ───────────────────────── */
  LAB.register('air', {
    init: function () {
      init3DOnce();
      LAB.$('air-burn').addEventListener('click', startBurnMagnesium);
      LAB.$('air-test').addEventListener('click', startDissolveAndTest);
      LAB.$('air-reset').addEventListener('click', function () { resetAirState(true); });
      updateAirUI();
    },
    show: function () { activateTab('air'); },
    frame: step3D
  });

  LAB.register('water', {
    init: function () {
      init3DOnce();
      rustSliderSetter = LAB.range('rust-day', function (v) {
        return Math.abs(v - Math.round(v)) < 0.05 ? ('Day ' + Math.round(v)) : ('Day ' + v.toFixed(1));
      }, function (v) {
        state.water.day = v;
        syncRustVisual();
        updateRustUI();
      });
      LAB.$('rust-ff').addEventListener('click', function () {
        if (state.water.day >= 6.9) {
          state.water.day = 0;
          if (rustSliderSetter) rustSliderSetter(0);
        }
        state.water.fastForward = true;
      });
      LAB.$('rust-reset').addEventListener('click', function () {
        state.water.fastForward = false;
        state.water.day = 0;
        if (rustSliderSetter) rustSliderSetter(0);
        syncRustVisual();
        updateRustUI();
      });
      syncRustVisual();
      updateRustUI();
    },
    show: function () { activateTab('water'); },
    frame: step3D
  });
})();
