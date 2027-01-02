/* Class 7 Chemistry · Ch 5 Topic 1: Physical Changes — 3D Chemistry Workbench
 * Three top tabs sharing one offline Three.js WebGL scene on a warm oak lab bench:
 *   Tab 1 (ice):      Ice & Boiling — hotplate/cooler, glass beaker, ice cubes, thermometer, angled watch glass & condensation
 *   Tab 2 (dissolve): Dissolving & Salt — tripod, burner, beaker, glass stirring rod, porcelain boat with salt/sugar crystals
 *   Tab 3 (shape):    Paper Folding — porcelain tray with articulated 3D origami paper boat folding & unfolding
 */
(function () {
  var activeTab = 'ice';

  // World constants matching Class 6/7 oak wooden bench
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;

  var TAB_CAMS = {
    ice:      { theta: 0.22, phi: 1.12, radius: 8.8, ty: 1.62 },
    dissolve: { theta: 0.24, phi: 1.12, radius: 8.8, ty: 1.62 },
    shape:    { theta: 0.14, phi: 0.96, radius: 7.8, ty: 0.92 }
  };

  var targetVec = new THREE.Vector3(0, TAB_CAMS.ice.ty, 0);
  var cam = {
    theta: TAB_CAMS.ice.theta, phi: TAB_CAMS.ice.phi, radius: TAB_CAMS.ice.radius, ty: TAB_CAMS.ice.ty,
    tTheta: TAB_CAMS.ice.theta, tPhi: TAB_CAMS.ice.phi, tRadius: TAB_CAMS.ice.radius, tTy: TAB_CAMS.ice.ty
  };

  // Shared 3D engine state
  var initialized3D = false;
  var canvas3d, chipEl, toolsEl;
  var renderer, scene, camera;
  var iceGroup, dissolveGroup, shapeGroup;
  var texWood, texCeramic, texWall;
  var paperImg = null;
  var elapsed = 0;

  // Pointer orbit / zoom state
  var activePointers = {};
  var pointerMode = null;
  var lastPtr = { x: 0, y: 0 };
  var pinchDist0 = 0;

  /* ───────────────────────── Per-Tab State ───────────────────────── */
  var iceState = {
    targetTemp: -10,
    temp: -10,
    iceFrac: 1.0,      // 1 = solid ice cubes, 0 = all melted
    waterVol: 0.04,    // 0.04..1.0 liquid level
    condense: 0.0,     // 0..1 droplets on watch glass
    cycleMode: false,
    cycleStage: 0,     // 0: melt, 1: boil+condense, 2: cool to water
    cycleTimer: 0,
    sawMelt: false,
    sawBoil: false,
    sawRefreeze: false,
    rippleT: -1,
    dripTimer: 0
  };

  var disState = {
    solute: 'salt',    // 'salt' | 'sugar'
    phase: 'ready',    // 'ready' | 'pouring' | 'stirring' | 'dissolved' | 'evaporating' | 'recovered'
    phaseT: 0,
    dissolvedFrac: 0,  // 0..1
    waterFrac: 1.0,    // 1..0.03
    crystalPile: 0.0,  // 0..1 recrystallized crust
    sawDissolve: false,
    sawRecover: false
  };

  var shpState = {
    foldTarget: 0.0,   // 0..1
    fold: 0.0,
    sawPaper: false,
    sawUnfold: false
  };

  // UI setter references
  var setIceTempUI = null;
  var setIcePresetUI = null;
  var setShpFoldUI = null;

  /* ───────────────────────── 3D Object Handles ───────────────────────── */
  var iceObjs = {};
  var disObjs = {};
  var shpObjs = {};

  /* ───────────────────────── Utility Helpers ───────────────────────── */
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

  function easeInOut(u) {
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

  function fmtTemp(t) {
    var r = Math.round(t);
    return (r < 0 ? '−' + Math.abs(r) : String(r)) + ' °C';
  }

  /* ───────────────────────── Texture Loaders + Fallbacks ───────────────────────── */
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
    img.onload = function () {
      cAlb.getContext('2d').drawImage(img, 0, 0, 512, 512);
      tAlb.needsUpdate = true;
      bCtx.filter = 'grayscale(100%) contrast(140%)';
      bCtx.drawImage(img, 0, 0, 256, 256);
      bCtx.filter = 'none';
      tBump.needsUpdate = true;
    };
    img.src = src;
    return { albedo: tAlb, bump: tBump };
  }

  function makeFallbackWood(ctx, w, h) {
    ctx.fillStyle = '#8d5b34';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(70511);
    for (var p = 0; p < 5; p++) {
      var py = p * (h / 5);
      ctx.fillStyle = p % 2 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,225,188,0.04)';
      ctx.fillRect(0, py, w, h / 5);
      ctx.fillStyle = 'rgba(42,20,8,0.18)';
      ctx.fillRect(0, py, w, 2);
    }
    for (var i = 0; i < 320; i++) {
      ctx.fillStyle = rand() > 0.4 ? 'rgba(46,22,8,0.09)' : 'rgba(196,142,92,0.08)';
      ctx.fillRect(0, rand() * h, w, 1 + rand() * 2.5);
    }
  }

  function makeFallbackCeramic(ctx, w, h) {
    ctx.fillStyle = '#f5f8fb';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(70512);
    for (var i = 0; i < 160; i++) {
      ctx.fillStyle = 'rgba(148,163,184,0.10)';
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
    ctx.strokeStyle = 'rgba(148,163,184,0.24)';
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

  function makeLiquidGradientTextures(startHex, endHex) {
    var sideCanvas = document.createElement('canvas');
    sideCanvas.width = 128; sideCanvas.height = 256;
    var menCanvas = document.createElement('canvas');
    menCanvas.width = 128; menCanvas.height = 128;

    var sideTex = new THREE.CanvasTexture(sideCanvas);
    setSRGB(sideTex);
    var menTex = new THREE.CanvasTexture(menCanvas);
    setSRGB(menTex);

    var bundle = { sideCanvas: sideCanvas, sideTex: sideTex, menCanvas: menCanvas, menTex: menTex };
    paintLiquidGradient(bundle, startHex, endHex, 0);
    return bundle;
  }

  function paintLiquidGradient(bundle, startHex, targetHex, mixAmt) {
    var u = LAB.clamp(mixAmt, 0, 1);
    var sRgb = hexToRgb(startHex);
    var tRgb = hexToRgb(targetHex);

    // 1. Smooth top-to-bottom linear gradient on cylinder wall
    var ctx = bundle.sideCanvas.getContext('2d');
    var w = bundle.sideCanvas.width, h = bundle.sideCanvas.height;
    ctx.fillStyle = startHex;
    ctx.fillRect(0, 0, w, h);

    // Subtle natural vertical depth shading + smooth chemical/thermal gradient sweep
    var depthGrad = ctx.createLinearGradient(0, 0, 0, h);
    depthGrad.addColorStop(0, 'rgba(255,255,255,0.16)');
    depthGrad.addColorStop(0.5, 'rgba(255,255,255,0.0)');
    depthGrad.addColorStop(1, 'rgba(10,35,65,0.14)');
    ctx.fillStyle = depthGrad;
    ctx.fillRect(0, 0, w, h);

    if (u > 0.005) {
      var front = u * 1.32;
      var stop0 = LAB.clamp(front - 0.58, 0, 1);
      var stop1 = LAB.clamp(front, 0.05, 1);
      var grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, rgbaStr(tRgb, Math.min(1, u * 1.65)));
      if (stop0 > 0 && stop0 < stop1) {
        grad.addColorStop(stop0, rgbaStr(tRgb, Math.min(1, u * 1.35)));
      }
      grad.addColorStop(stop1, rgbaStr(tRgb, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
    bundle.sideTex.needsUpdate = true;

    // 2. Smooth radial gradient across top meniscus disc
    var mctx = bundle.menCanvas.getContext('2d');
    var mw = bundle.menCanvas.width, mh = bundle.menCanvas.height;
    mctx.fillStyle = startHex;
    mctx.fillRect(0, 0, mw, mh);

    var rimGrad = mctx.createRadialGradient(mw * 0.5, mh * 0.5, mw * 0.12, mw * 0.5, mh * 0.5, mw * 0.5);
    rimGrad.addColorStop(0, rgbaStr(sRgb, 0.1));
    rimGrad.addColorStop(0.84, 'rgba(255,255,255,0.18)');
    rimGrad.addColorStop(1, 'rgba(255,255,255,0.42)');
    mctx.fillStyle = rimGrad;
    mctx.fillRect(0, 0, mw, mh);

    if (u > 0.005) {
      var r = mw * (0.16 + 0.56 * Math.min(1, u * 1.3));
      var mg = mctx.createRadialGradient(mw * 0.5, mh * 0.5, 0, mw * 0.5, mh * 0.5, r);
      var ma = Math.min(1, u * 1.55);
      mg.addColorStop(0.0, rgbaStr(tRgb, ma));
      mg.addColorStop(0.62, rgbaStr(tRgb, ma * 0.85));
      mg.addColorStop(1.0, rgbaStr(tRgb, 0));
      mctx.fillStyle = mg;
      mctx.fillRect(0, 0, mw, mh);
    }
    bundle.menTex.needsUpdate = true;
  }

  function makeBeakerScaleTexture(labelText) {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);

    var frontX = 128;
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.lineWidth = 3;
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    [
      { y: 58, txt: '200 mL' },
      { y: 102, txt: '150 mL' },
      { y: 146, txt: '100 mL' },
      { y: 190, txt: '50 mL' }
    ].forEach(function (m) {
      ctx.beginPath();
      ctx.moveTo(frontX + 66, m.y);
      ctx.lineTo(frontX + 94, m.y);
      ctx.stroke();
      ctx.fillText(m.txt, frontX + 100, m.y);
    });

    if (labelText) {
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      LAB.roundRect(ctx, frontX - 88, 108, 140, 42, 9);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,33,71,0.32)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#002147';
      ctx.textAlign = 'center';
      ctx.font = '800 16px system-ui, sans-serif';
      ctx.fillText(labelText, frontX - 18, 130);
    }

    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    return tex;
  }

  /* ───────────────────────── Shared Studio & Oak Bench ───────────────────────── */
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
      bumpScale: 0.005,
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

  function buildGlassBeaker(outerR, innerR, height, labelText) {
    var g = new THREE.Group();
    var pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(outerR - 0.06, 0.0),
      new THREE.Vector2(outerR, 0.06),
      new THREE.Vector2(outerR, height - 0.06),
      new THREE.Vector2(outerR + 0.06, height),
      new THREE.Vector2(innerR + 0.02, height),
      new THREE.Vector2(innerR, height - 0.06),
      new THREE.Vector2(innerR, 0.065),
      new THREE.Vector2(0.0, 0.065)
    ];
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4faff,
      roughness: 0.07,
      metalness: 0.12,
      transparent: true,
      opacity: 0.30,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var body = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), glassMat);
    body.castShadow = true;
    body.renderOrder = 4;
    g.add(body);

    // Subtle crisp glass rim highlight
    var rim = new THREE.Mesh(
      new THREE.TorusGeometry(outerR + 0.02, 0.022, 12, 40),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12, metalness: 0.2, transparent: true, opacity: 0.58 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = height - 0.005;
    rim.renderOrder = 5;
    g.add(rim);

    // Graduated scale decal on outer cylinder
    var scaleTex = makeBeakerScaleTexture(labelText);
    var decal = new THREE.Mesh(
      new THREE.CylinderGeometry(outerR + 0.006, outerR + 0.006, height * 0.84, 36, 1, true),
      new THREE.MeshBasicMaterial({ map: scaleTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
    );
    decal.position.y = height * 0.48;
    decal.renderOrder = 6;
    g.add(decal);
    return g;
  }

  /* ───────────────────────── TAB 1: ICE & BOILING ───────────────────────── */
  function buildIceScene() {
    var g = new THREE.Group();

    // 1. Laboratory Hotplate / Peltier Cooler Pad centered at (0, 0, 0)
    var padBaseMat = new THREE.MeshStandardMaterial({ color: 0x263241, roughness: 0.42, metalness: 0.35 });
    var padBody = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.24, 2.25), padBaseMat);
    padBody.position.set(0, 0.12, 0);
    padBody.castShadow = true;
    padBody.receiveShadow = true;
    g.add(padBody);

    // Front control bezel & thermal indicator LED
    var bezel = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.16, 0.10),
      new THREE.MeshStandardMaterial({ color: 0x16202c, roughness: 0.5, metalness: 0.2 })
    );
    bezel.position.set(0, 0.12, 1.13);
    g.add(bezel);

    var ledMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9, roughness: 0.25 });
    var led = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), ledMat);
    led.position.set(-0.85, 0.13, 1.18);
    g.add(led);

    // Control dial knob
    var knob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.065, 0.08, 18),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.65 })
    );
    knob.rotation.x = Math.PI / 2;
    knob.position.set(0.82, 0.13, 1.19);
    g.add(knob);

    // Ceramic heating/cooling top plate (top at y = 0.30)
    var plateMat = new THREE.MeshStandardMaterial({
      map: texCeramic.albedo,
      color: 0xe6eff8,
      emissive: 0x000000,
      emissiveIntensity: 0.0,
      roughness: 0.34,
      metalness: 0.08
    });
    var plate = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.98, 0.06, 36), plateMat);
    plate.position.set(0, 0.27, 0);
    plate.receiveShadow = true;
    g.add(plate);

    // Subtle thermal ring around ceramic plate
    var ringMat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x2563eb,
      emissiveIntensity: 0.6,
      roughness: 0.3
    });
    var thermalRing = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.02, 10, 40), ringMat);
    thermalRing.rotation.x = Math.PI / 2;
    thermalRing.position.y = 0.302;
    g.add(thermalRing);

    // 2. Glass Beaker sitting cleanly at y = 0.30 (inner bottom y = 0.365, rim y = 2.22)
    var beakerY = 0.30;
    var beaker = buildGlassBeaker(0.78, 0.73, 1.92, 'WATER (H₂O)');
    beaker.position.y = beakerY;
    g.add(beaker);

    // 3. Liquid Water inside beaker (smooth linear + meniscus CanvasTexture)
    var liqBundle = makeLiquidGradientTextures('#9ad8f8', '#bce6fd');
    var liqCylMat = new THREE.MeshStandardMaterial({
      map: liqBundle.sideTex,
      roughness: 0.14,
      metalness: 0.05,
      transparent: true,
      opacity: 0.62,
      depthWrite: false
    });
    var liqMenMat = new THREE.MeshStandardMaterial({
      map: liqBundle.menTex,
      roughness: 0.10,
      metalness: 0.08,
      transparent: true,
      opacity: 0.74,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    var liqCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.715, 0.715, 1.0, 36, 1, true), liqCylMat);
    liqCyl.position.y = beakerY + 0.068 + 0.5;
    liqCyl.renderOrder = 2;
    g.add(liqCyl);

    var liqMen = new THREE.Mesh(new THREE.CircleGeometry(0.715, 36), liqMenMat);
    liqMen.rotation.x = -Math.PI / 2;
    liqMen.position.y = beakerY + 0.068 + 1.0;
    liqMen.renderOrder = 3;
    g.add(liqMen);

    // Meniscus drip ripple ring
    var rippleMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    var rippleMesh = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.065, 28), rippleMat);
    rippleMesh.rotation.x = -Math.PI / 2;
    rippleMesh.position.set(0.32, beakerY + 1.0, 0);
    rippleMesh.renderOrder = 4;
    g.add(rippleMesh);

    // 4. Translucent Crystalline Ice Cubes inside beaker (7 cubes cleanly inside r <= 0.60)
    var iceMat = new THREE.MeshStandardMaterial({
      color: 0xdff5ff,
      emissive: 0x1e40af,
      emissiveIntensity: 0.08,
      roughness: 0.12,
      metalness: 0.08,
      transparent: true,
      opacity: 0.80
    });
    var iceWireMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.22 });
    var iceCubes = [];
    var cubeSpecs = [
      { x: -0.26, y: 0.56, z:  0.14, s: 0.34, rx: 0.18, ry: 0.42, rz: 0.10 },
      { x:  0.20, y: 0.56, z:  0.20, s: 0.32, rx: -0.12, ry: 0.95, rz: 0.16 },
      { x: -0.14, y: 0.55, z: -0.26, s: 0.33, rx: 0.15, ry: 1.50, rz: -0.14 },
      { x:  0.24, y: 0.55, z: -0.22, s: 0.31, rx: -0.14, ry: 2.10, rz: 0.08 },
      { x: -0.20, y: 0.88, z: -0.04, s: 0.31, rx: 0.30, ry: 0.72, rz: -0.22 },
      { x:  0.16, y: 0.87, z: -0.02, s: 0.30, rx: -0.24, ry: 1.32, rz: 0.26 },
      { x: -0.02, y: 1.14, z:  0.04, s: 0.28, rx: 0.35, ry: 0.28, rz: 0.19 }
    ];
    cubeSpecs.forEach(function (sp) {
      var cg = new THREE.Group();
      var box = new THREE.Mesh(new THREE.BoxGeometry(sp.s, sp.s * 0.92, sp.s), iceMat);
      box.castShadow = true;
      cg.add(box);
      var edge = new THREE.Mesh(new THREE.BoxGeometry(sp.s * 1.01, sp.s * 0.93, sp.s * 1.01), iceWireMat);
      cg.add(edge);
      cg.position.set(sp.x, sp.y, sp.z);
      cg.rotation.set(sp.rx, sp.ry, sp.rz);
      cg.userData = { baseX: sp.x, baseY: sp.y, baseZ: sp.z, phase: sp.ry * 2.1 };
      g.add(cg);
      iceCubes.push(cg);
    });

    // 5. Boiling Bubbles pool (26 bubbles)
    var bubbles = [];
    var bubGeo = new THREE.SphereGeometry(0.032, 10, 8);
    var bubMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.72 });
    var randB = seeded(7051);
    for (var b = 0; b < 26; b++) {
      var bm = new THREE.Mesh(bubGeo, bubMat);
      bm.visible = false;
      var ang = randB() * Math.PI * 2;
      var rad = Math.sqrt(randB()) * 0.56;
      bm.userData = {
        x: Math.cos(ang) * rad,
        z: Math.sin(ang) * rad,
        t: randB(),
        speed: 0.8 + randB() * 0.85,
        sc: 0.55 + randB() * 0.95
      };
      g.add(bm);
      bubbles.push(bm);
    }

    // 6. Rising 3D Steam Puffs pool (18 puffs)
    var steamPuffs = [];
    var puffGeo = new THREE.SphereGeometry(0.16, 12, 10);
    for (var s = 0; s < 18; s++) {
      var pm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0.0, transparent: true, opacity: 0, depthWrite: false });
      var puff = new THREE.Mesh(puffGeo, pm);
      puff.visible = false;
      puff.renderOrder = 7;
      puff.userData = {
        t: s / 18,
        dx: (randB() - 0.5) * 0.55,
        dz: (randB() - 0.5) * 0.45,
        speed: 0.42 + randB() * 0.25
      };
      g.add(puff);
      steamPuffs.push(puff);
    }

    // 7. Retort Clamp Stand (left) + Angled Cool Watch Glass above beaker
    var metalDark = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.68 });
    var steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.82 });

    var standBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.10, 1.35), metalDark);
    standBase.position.set(-2.05, 0.05, -0.35);
    standBase.castShadow = true;
    standBase.receiveShadow = true;
    g.add(standBase);

    var standRod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.65, 16), steelMat);
    standRod.position.set(-2.15, 1.875, -0.35);
    standRod.castShadow = true;
    g.add(standRod);

    // Clamp bosshead & horizontal arm reaching cleanly to watch glass rim
    var boss = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 0.20), metalDark);
    boss.position.set(-2.15, 3.16, -0.35);
    g.add(boss);

    var clampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.48, 12), steelMat);
    clampArm.rotation.z = Math.PI / 2;
    clampArm.position.set(-1.42, 3.16, -0.35);
    g.add(clampArm);

    var clampJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.38, 12), steelMat);
    clampJoint.rotation.x = Math.PI / 2;
    clampJoint.position.set(-0.72, 3.16, -0.18);
    g.add(clampJoint);

    // Angled Watch Glass Pivot Group centered cleanly above beaker at (0.04, 3.00, 0)
    var watchPivot = new THREE.Group();
    watchPivot.position.set(0.02, 3.02, 0);
    watchPivot.rotation.z = -0.26; // angled downward toward +x so condensed drops roll & drip back in!
    g.add(watchPivot);

    // Shallow curved watch glass via LatheGeometry
    var wgPts = [];
    for (var wi = 0; wi <= 14; wi++) {
      var wr = (wi / 14) * 0.88;
      var wy = 0.16 * (wr * wr) / (0.88 * 0.88);
      wgPts.push(new THREE.Vector2(wr, wy));
    }
    var watchMat = new THREE.MeshStandardMaterial({
      color: 0xe6f4ff,
      roughness: 0.08,
      metalness: 0.14,
      transparent: true,
      opacity: 0.44,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    var watchMesh = new THREE.Mesh(new THREE.LatheGeometry(wgPts, 36), watchMat);
    watchMesh.renderOrder = 6;
    watchPivot.add(watchMesh);

    var wgRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.018, 10, 36),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15, metalness: 0.25, transparent: true, opacity: 0.65 })
    );
    wgRim.rotation.x = Math.PI / 2;
    wgRim.position.y = 0.16;
    watchPivot.add(wgRim);

    // Small rubber grip holding watch glass rim at left edge (-0.88, 0.16, 0)
    var wgGrip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.16), metalDark);
    wgGrip.position.set(-0.84, 0.16, 0);
    watchPivot.add(wgGrip);

    // Condensation droplets clinging to underside of watch glass
    var condDrops = [];
    var dropMat = new THREE.MeshStandardMaterial({ color: 0xbfe8ff, roughness: 0.06, metalness: 0.12, transparent: true, opacity: 0.86 });
    var dropGeo = new THREE.SphereGeometry(0.042, 12, 10);
    [
      [-0.45, 0.02, -0.20], [-0.20, -0.01, 0.24], [0.02, -0.02, -0.16],
      [0.22, -0.01, 0.18], [0.42, 0.02, -0.10], [0.55, 0.05, 0.12],
      [-0.32, 0.00, 0.10], [0.12, -0.02, 0.02], [0.34, 0.01, -0.22], [0.64, 0.07, 0.0]
    ].forEach(function (dp) {
      var dm = new THREE.Mesh(dropGeo, dropMat);
      dm.position.set(dp[0], dp[1], dp[2]);
      dm.scale.set(0.001, 0.001, 0.001);
      dm.visible = false;
      watchPivot.add(dm);
      condDrops.push(dm);
    });

    // Falling condensed water droplets dripping back into the beaker
    var fallingDrips = [];
    for (var fd = 0; fd < 4; fd++) {
      var fdm = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), dropMat);
      fdm.scale.set(0.85, 1.35, 0.85);
      fdm.visible = false;
      g.add(fdm);
      fallingDrips.push({ mesh: fdm, active: false, y: 0, vy: 0 });
    }

    // 8. 3D Laboratory Thermometer clipped cleanly on the right front rim of the beaker
    var thermGroup = new THREE.Group();
    // Clip sits at beaker rim (x = 0.56, y = 2.22, z = 0.36); tilted cleanly outward so zero clash with watch glass
    thermGroup.position.set(0.46, 0.62, 0.28);
    thermGroup.rotation.z = -0.20;
    g.add(thermGroup);

    // Outer glass stem
    var tStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 2.28, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.44, depthWrite: false })
    );
    tStem.position.y = 1.14;
    tStem.renderOrder = 6;
    thermGroup.add(tStem);

    // White backing scale strip inside thermometer
    var tBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.046, 1.98, 0.012),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
    );
    tBack.position.set(0, 1.18, -0.014);
    thermGroup.add(tBack);

    // Crimson alcohol bulb at bottom
    var alcoholMat = new THREE.MeshStandardMaterial({ color: 0xdc143c, roughness: 0.2, metalness: 0.05 });
    var tBulb = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12), alcoholMat);
    tBulb.position.y = 0.0;
    thermGroup.add(tBulb);

    // Animated crimson alcohol column (pivot at bulb y = 0.04)
    var tCol = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.0, 12), alcoholMat);
    tCol.position.set(0, 0.54, 0.008);
    thermGroup.add(tCol);

    // Top cap
    var tCap = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 10), new THREE.MeshStandardMaterial({ color: 0xdc143c, roughness: 0.35 }));
    tCap.position.y = 2.28;
    thermGroup.add(tCap);

    // Small brass clip gripping beaker rim cleanly
    var tClip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.10, 14),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.32, metalness: 0.72 })
    );
    tClip.position.y = 1.62;
    thermGroup.add(tClip);

    iceObjs = {
      beakerY: beakerY,
      ledMat: ledMat,
      plateMat: plateMat,
      ringMat: ringMat,
      liqBundle: liqBundle,
      liqCyl: liqCyl,
      liqCylMat: liqCylMat,
      liqMen: liqMen,
      liqMenMat: liqMenMat,
      rippleMesh: rippleMesh,
      rippleMat: rippleMat,
      iceCubes: iceCubes,
      bubbles: bubbles,
      steamPuffs: steamPuffs,
      condDrops: condDrops,
      fallingDrips: fallingDrips,
      tCol: tCol
    };

    return g;
  }

  /* ───────────────────────── TAB 2: DISSOLVING & SALT ───────────────────────── */
  function buildDissolveScene() {
    var g = new THREE.Group();

    // 1. Dark Iron Laboratory Tripod Stand (top ring at y = 1.18)
    var ironMat = new THREE.MeshStandardMaterial({ color: 0x2a3340, roughness: 0.50, metalness: 0.65 });
    var topRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.042, 12, 36), ironMat);
    topRing.rotation.x = Math.PI / 2;
    topRing.position.y = 1.18;
    topRing.castShadow = true;
    g.add(topRing);

    for (var li = 0; li < 3; li++) {
      var la = (li * Math.PI * 2) / 3 + Math.PI / 6;
      var topPt = new THREE.Vector3(Math.cos(la) * 0.84, 1.18, Math.sin(la) * 0.84);
      var botPt = new THREE.Vector3(Math.cos(la) * 1.06, 0.0, Math.sin(la) * 1.06);
      var dir = new THREE.Vector3().subVectors(botPt, topPt);
      var len = dir.length();
      var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, len, 12), ironMat);
      leg.position.copy(topPt).add(botPt).multiplyScalar(0.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      leg.castShadow = true;
      g.add(leg);
    }

    // Wire gauze mat with ceramic center sitting on tripod ring (top at y = 1.23)
    var gauze = new THREE.Mesh(
      new THREE.BoxGeometry(1.76, 0.025, 1.76),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.58, metalness: 0.62 })
    );
    gauze.position.y = 1.215;
    gauze.receiveShadow = true;
    g.add(gauze);

    var gauzeCenter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.56, 0.03, 28),
      new THREE.MeshStandardMaterial({ map: texCeramic.albedo, color: 0xeff3f8, roughness: 0.82 })
    );
    gauzeCenter.position.y = 1.218;
    g.add(gauzeCenter);

    // 2. Gentle Lab Bunsen Burner underneath tripod (y = 0 .. 0.78)
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xc29340, roughness: 0.28, metalness: 0.78 });
    var bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.50, 0.12, 24), ironMat);
    bBase.position.y = 0.06;
    bBase.castShadow = true;
    g.add(bBase);

    var bCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.14, 18), brassMat);
    bCollar.position.y = 0.19;
    g.add(bCollar);

    var bBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.54, 18), brassMat);
    bBarrel.position.y = 0.51;
    bBarrel.castShadow = true;
    g.add(bBarrel);

    // Animated blue burner flame (hidden until evaporating)
    var flameGroup = new THREE.Group();
    flameGroup.position.set(0, 0.78, 0);
    flameGroup.visible = false;
    g.add(flameGroup);

    var outerFlameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.62, depthWrite: false });
    var outerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 18), outerFlameMat);
    outerFlame.position.y = 0.20;
    flameGroup.add(outerFlame);

    var innerFlameMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.90, depthWrite: false });
    var innerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 14), innerFlameMat);
    innerFlame.position.y = 0.12;
    flameGroup.add(innerFlame);

    var flameLight = new THREE.PointLight(0x38bdf8, 0, 3.2);
    flameLight.position.set(0, 0.98, 0);
    g.add(flameLight);

    // 3. Glass Beaker sitting cleanly on wire gauze at y = 1.235 (rim at y = 3.055)
    var beakerY = 1.235;
    var beaker = buildGlassBeaker(0.78, 0.73, 1.82, 'WATER');
    beaker.position.y = beakerY;
    g.add(beaker);

    // Smooth gradient liquid water inside beaker
    var liqBundle = makeLiquidGradientTextures('#a6dcf9', '#d2ecf9');
    var liqCylMat = new THREE.MeshStandardMaterial({
      map: liqBundle.sideTex,
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.54,
      depthWrite: false
    });
    var liqMenMat = new THREE.MeshStandardMaterial({
      map: liqBundle.menTex,
      roughness: 0.10,
      metalness: 0.08,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    var liqCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.715, 0.715, 1.0, 36, 1, true), liqCylMat);
    liqCyl.renderOrder = 2;
    g.add(liqCyl);

    var liqMen = new THREE.Mesh(new THREE.CircleGeometry(0.715, 36), liqMenMat);
    liqMen.rotation.x = -Math.PI / 2;
    liqMen.renderOrder = 3;
    g.add(liqMen);

    // Recrystallized white sparkling salt/sugar crust at beaker bottom (y = beakerY + 0.07)
    var crustGroup = new THREE.Group();
    crustGroup.position.y = beakerY + 0.07;
    crustGroup.visible = false;
    g.add(crustGroup);

    var crustMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.12 });
    var crustDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.69, 0.06, 28), crustMat);
    crustDisc.position.y = 0.03;
    crustGroup.add(crustDisc);

    var randC = seeded(7052);
    for (var ci = 0; ci < 36; ci++) {
      var ca = randC() * Math.PI * 2;
      var cr = Math.sqrt(randC()) * 0.62;
      var cs = 0.045 + randC() * 0.055;
      var speck = new THREE.Mesh(new THREE.BoxGeometry(cs, cs * 0.85, cs), crustMat);
      speck.position.set(Math.cos(ca) * cr, 0.06 + randC() * 0.04, Math.sin(ca) * cr);
      speck.rotation.set(randC() * 2, randC() * 2, randC() * 2);
      crustGroup.add(speck);
    }

    // 4. Porcelain Boat resting on bench right (x = 2.15, y = 0, z = 0.22)
    var boatGroup = new THREE.Group();
    boatGroup.position.set(2.15, 0.0, 0.22);
    g.add(boatGroup);

    var ceramicMat = new THREE.MeshStandardMaterial({
      map: texCeramic.albedo,
      bumpMap: texCeramic.bump,
      bumpScale: 0.005,
      color: 0xffffff,
      roughness: 0.22,
      metalness: 0.04
    });
    var boatPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.42, 0.0),
      new THREE.Vector2(0.66, 0.16),
      new THREE.Vector2(0.70, 0.28),
      new THREE.Vector2(0.63, 0.28),
      new THREE.Vector2(0.56, 0.15),
      new THREE.Vector2(0.36, 0.05),
      new THREE.Vector2(0.0, 0.05)
    ];
    var boatMesh = new THREE.Mesh(new THREE.LatheGeometry(boatPts, 32), ceramicMat);
    boatMesh.scale.set(1.22, 1.0, 0.78);
    boatMesh.castShadow = true;
    boatMesh.receiveShadow = true;
    boatGroup.add(boatMesh);

    // Mound of crystalline salt or sugar in the porcelain boat
    var moundGroup = new THREE.Group();
    moundGroup.position.y = 0.06;
    boatGroup.add(moundGroup);

    var moundMat = new THREE.MeshStandardMaterial({ color: 0xfefefe, roughness: 0.30, metalness: 0.12 });
    var moundCone = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.26, 22), moundMat);
    moundCone.scale.set(1.15, 1.0, 0.75);
    moundCone.position.y = 0.13;
    moundGroup.add(moundCone);

    for (var mi = 0; mi < 18; mi++) {
      var ma = randC() * Math.PI * 2;
      var mr = randC() * 0.38;
      var gr = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.055), moundMat);
      gr.position.set(Math.cos(ma) * mr * 1.1, 0.08 + (1 - mr / 0.42) * 0.14, Math.sin(ma) * mr * 0.7);
      gr.rotation.set(randC() * 3, randC() * 3, randC() * 3);
      moundGroup.add(gr);
    }

    // 5. Tumbling / swirling 3D crystal granules (28 crystals)
    var crystals = [];
    var cryGeo = new THREE.BoxGeometry(0.052, 0.052, 0.052);
    for (var k = 0; k < 28; k++) {
      var cm = new THREE.Mesh(cryGeo, moundMat);
      cm.visible = false;
      cm.userData = {
        angle: (k / 28) * Math.PI * 2,
        rad: 0.10 + (k % 5) * 0.11,
        delay: (k / 28) * 0.55,
        rotSpeed: 2.5 + (k % 4) * 1.2
      };
      g.add(cm);
      crystals.push(cm);
    }

    // 6. Glass Stirring Rod + Porcelain Rest on left of bench (x = -2.05, y = 0, z = 0.25)
    var rodRest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.85), ceramicMat);
    rodRest.position.set(-2.05, 0.07, 0.25);
    rodRest.castShadow = true;
    rodRest.receiveShadow = true;
    g.add(rodRest);

    var rodMat = new THREE.MeshStandardMaterial({
      color: 0xe8f5ff,
      roughness: 0.06,
      metalness: 0.16,
      transparent: true,
      opacity: 0.68
    });
    var stirRod = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 2.55, 16), rodMat);
    stirRod.position.set(-2.05, 0.178, 0.25);
    stirRod.rotation.x = Math.PI / 2;
    stirRod.castShadow = true;
    g.add(stirRod);

    // 7. Evaporation steam puffs & gentle simmer bubbles
    var evapSteam = [];
    var sGeo = new THREE.SphereGeometry(0.15, 12, 10);
    for (var es = 0; es < 14; es++) {
      var esm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, transparent: true, opacity: 0, depthWrite: false });
      var esp = new THREE.Mesh(sGeo, esm);
      esp.visible = false;
      esp.renderOrder = 7;
      esp.userData = { t: es / 14, dx: (randC() - 0.5) * 0.5, dz: (randC() - 0.5) * 0.4, speed: 0.45 + randC() * 0.25 };
      g.add(esp);
      evapSteam.push(esp);
    }

    var evapBubbles = [];
    var ebGeo = new THREE.SphereGeometry(0.028, 10, 8);
    var ebMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, transparent: true, opacity: 0.68 });
    for (var eb = 0; eb < 16; eb++) {
      var ebm = new THREE.Mesh(ebGeo, ebMat);
      ebm.visible = false;
      var ea = randC() * Math.PI * 2;
      var er = Math.sqrt(randC()) * 0.54;
      ebm.userData = { x: Math.cos(ea) * er, z: Math.sin(ea) * er, t: randC(), speed: 0.8 + randC() * 0.7 };
      g.add(ebm);
      evapBubbles.push(ebm);
    }

    disObjs = {
      beakerY: beakerY,
      flameGroup: flameGroup,
      outerFlame: outerFlame,
      innerFlame: innerFlame,
      flameLight: flameLight,
      liqBundle: liqBundle,
      liqCyl: liqCyl,
      liqCylMat: liqCylMat,
      liqMen: liqMen,
      liqMenMat: liqMenMat,
      crustGroup: crustGroup,
      crustMat: crustMat,
      boatGroup: boatGroup,
      moundGroup: moundGroup,
      moundMat: moundMat,
      crystals: crystals,
      stirRod: stirRod,
      evapSteam: evapSteam,
      evapBubbles: evapBubbles
    };

    return g;
  }

  /* ───────────────────────── TAB 3: PAPER FOLDING ───────────────────────── */
  function makeOrigamiPaperTextures() {
    function buildSide(baseHex, lineHex) {
      var c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      var ctx = c.getContext('2d');
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, 512, 512);
      if (paperImg) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.72;
        ctx.drawImage(paperImg, 0, 0, 512, 512);
        ctx.restore();
      }
      // Subtle crisp origami crease guide lines
      ctx.strokeStyle = lineHex;
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(0, 256); ctx.lineTo(512, 256);
      ctx.moveTo(256, 0); ctx.lineTo(256, 512);
      ctx.moveTo(256, 256); ctx.lineTo(0, 512);
      ctx.moveTo(256, 256); ctx.lineTo(512, 512);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(0,33,71,0.18)';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, 506, 506);

      var tex = new THREE.CanvasTexture(c);
      setSRGB(tex);
      return { canvas: c, tex: tex };
    }
    return {
      front: buildSide('#68b5f5', 'rgba(0,33,71,0.22)'),
      back:  buildSide('#f7f4ec', 'rgba(0,33,71,0.16)')
    };
  }

  function makeTriGeometry(pts2d) {
    // Creates a crisp 2-sided thin triangle mesh in the XZ plane (y = 0)
    var geom = new THREE.BufferGeometry();
    var verts = new Float32Array([
      pts2d[0][0], 0, pts2d[0][1],
      pts2d[1][0], 0, pts2d[1][1],
      pts2d[2][0], 0, pts2d[2][1]
    ]);
    var uvs = new Float32Array([
      (pts2d[0][0] + 1.2) / 2.4, (pts2d[0][1] + 1.2) / 2.4,
      (pts2d[1][0] + 1.2) / 2.4, (pts2d[1][1] + 1.2) / 2.4,
      (pts2d[2][0] + 1.2) / 2.4, (pts2d[2][1] + 1.2) / 2.4
    ]);
    geom.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geom.computeVertexNormals();
    return geom;
  }

  function buildShapeScene() {
    var g = new THREE.Group();

    // 1. Wide Glazed Porcelain Lab Tray centered at (0, 0, 0) (interior floor at y = 0.08)
    var trayMat = new THREE.MeshStandardMaterial({
      map: texCeramic.albedo,
      bumpMap: texCeramic.bump,
      bumpScale: 0.005,
      color: 0xffffff,
      roughness: 0.24,
      metalness: 0.04
    });

    var trayFloor = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 3.1), trayMat);
    trayFloor.position.y = 0.04;
    trayFloor.receiveShadow = true;
    trayFloor.castShadow = true;
    g.add(trayFloor);

    // 4 raised tray rims
    [
      { w: 4.6, d: 0.14, x: 0, z:  1.48 },
      { w: 4.6, d: 0.14, x: 0, z: -1.48 },
      { w: 0.14, d: 3.1, x:  2.23, z: 0 },
      { w: 0.14, d: 3.1, x: -2.23, z: 0 }
    ].forEach(function (r) {
      var rim = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.14, r.d), trayMat);
      rim.position.set(r.x, 0.09, r.z);
      rim.castShadow = true;
      rim.receiveShadow = true;
      g.add(rim);
    });

    // 2. MODE A: Articulated 3D Origami Paper Sheet -> Boat
    var paperGroup = new THREE.Group();
    paperGroup.position.set(0, 0.11, 0);
    g.add(paperGroup);

    var pTex = makeOrigamiPaperTextures();
    var matTop = new THREE.MeshStandardMaterial({ map: pTex.front.tex, roughness: 0.78, metalness: 0.02, side: THREE.FrontSide });
    var matBot = new THREE.MeshStandardMaterial({ map: pTex.back.tex, roughness: 0.82, metalness: 0.02, side: THREE.BackSide });

    function makeTwoSidedMesh(geo) {
      var grp = new THREE.Group();
      var m1 = new THREE.Mesh(geo, matTop);
      m1.castShadow = true;
      m1.receiveShadow = true;
      var m2 = new THREE.Mesh(geo, matBot);
      grp.add(m1);
      grp.add(m2);
      return grp;
    }

    // Flat sheet dimensions: width 2.2 (x: -1.1..+1.1), depth 2.2 (z: -1.1..+1.1)
    // Lower half stays anchored (z: 0..+1.1) with front brim strip (z: 0.78..1.10) hinged to fold up.
    // Upper half (z: -1.1..0) hinges along z = 0 to fold smoothly down over the lower half!
    var sheetRoot = new THREE.Group();
    paperGroup.add(sheetRoot);

    // Lower center trapezoid (z: 0..0.78)
    var lowerCenterGeo = new THREE.PlaneGeometry(2.2, 0.78);
    lowerCenterGeo.rotateX(-Math.PI / 2);
    lowerCenterGeo.translate(0, 0, 0.39);
    var lowerCenter = makeTwoSidedMesh(lowerCenterGeo);
    sheetRoot.add(lowerCenter);

    // Lower front brim flap (hinges along z = 0.78)
    var frontBrimPivot = new THREE.Group();
    frontBrimPivot.position.set(0, 0.004, 0.78);
    sheetRoot.add(frontBrimPivot);
    var frontBrimGeo = new THREE.PlaneGeometry(2.2, 0.32);
    frontBrimGeo.rotateX(-Math.PI / 2);
    frontBrimGeo.translate(0, 0, 0.16);
    frontBrimPivot.add(makeTwoSidedMesh(frontBrimGeo));

    // Upper half hinged along z = 0 (folds down over lower half in Stage 1)
    var upperHalfPivot = new THREE.Group();
    upperHalfPivot.position.set(0, 0.006, 0);
    sheetRoot.add(upperHalfPivot);

    // Center diamond/triangle core of upper half (always visible as the central mast/sail!)
    var centerPeakGeo = makeTriGeometry([
      [0, 0],
      [-0.78, -0.78],
      [0.78, -0.78]
    ]);
    upperHalfPivot.add(makeTwoSidedMesh(centerPeakGeo));

    // Back brim strip attached to upper half (z: -0.78..-1.10)
    var backBrimPivot = new THREE.Group();
    backBrimPivot.position.set(0, 0.003, -0.78);
    upperHalfPivot.add(backBrimPivot);
    var backBrimGeo = new THREE.PlaneGeometry(2.2, 0.32);
    backBrimGeo.rotateX(-Math.PI / 2);
    backBrimGeo.translate(0, 0, -0.16);
    backBrimPivot.add(makeTwoSidedMesh(backBrimGeo));

    // Left triangular wing hinged along diagonal from (0,0) to (-0.78,-0.78) -> simplified clean hinge at x = -0.55
    var leftFlapPivot = new THREE.Group();
    leftFlapPivot.position.set(-0.39, 0.004, -0.39);
    upperHalfPivot.add(leftFlapPivot);
    // Relative to (-0.39, -0.39), corners are: (0.39, 0.39) -> (0,0), (-0.71, 0.39) -> (-1.1,0), (-0.71, -0.39) -> (-1.1,-0.78), (-0.39, -0.39) -> (-0.78,-0.78)
    var lf1 = makeTriGeometry([[0.39, 0.39], [-0.71, 0.39], [-0.39, -0.39]]);
    var lf2 = makeTriGeometry([[-0.71, 0.39], [-0.71, -0.39], [-0.39, -0.39]]);
    leftFlapPivot.add(makeTwoSidedMesh(lf1));
    leftFlapPivot.add(makeTwoSidedMesh(lf2));

    // Right triangular wing mirror
    var rightFlapPivot = new THREE.Group();
    rightFlapPivot.position.set(0.39, 0.004, -0.39);
    upperHalfPivot.add(rightFlapPivot);
    var rf1 = makeTriGeometry([[-0.39, 0.39], [0.39, -0.39], [0.71, 0.39]]);
    var rf2 = makeTriGeometry([[0.71, 0.39], [0.39, -0.39], [0.71, -0.39]]);
    rightFlapPivot.add(makeTwoSidedMesh(rf1));
    rightFlapPivot.add(makeTwoSidedMesh(rf2));

    // Sculptural 3D Origami Paper Boat that smoothly blooms into full 3D standing hull during Stage 3 (0.68..1.0)
    var boat3D = new THREE.Group();
    boat3D.position.set(0, 0.02, 0);
    boat3D.visible = false;
    paperGroup.add(boat3D);

    var boatBlueMat = new THREE.MeshStandardMaterial({ map: pTex.front.tex, roughness: 0.72, metalness: 0.02, side: THREE.DoubleSide });
    var boatCreamMat = new THREE.MeshStandardMaterial({ map: pTex.back.tex, roughness: 0.78, metalness: 0.02, side: THREE.DoubleSide });

    // Boat hull sides (left & right angled walls)
    function makeQuad(p0, p1, p2, p3, mat) {
      var geo = new THREE.BufferGeometry();
      var v = new Float32Array([
        p0[0], p0[1], p0[2],  p1[0], p1[1], p1[2],  p2[0], p2[1], p2[2],
        p0[0], p0[1], p0[2],  p2[0], p2[1], p2[2],  p3[0], p3[1], p3[2]
      ]);
      var uv = new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]);
      geo.setAttribute('position', new THREE.BufferAttribute(v, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.computeVertexNormals();
      var m = new THREE.Mesh(geo, mat);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    }

    // Crisp origami boat geometry (keel along X from -0.78..+0.78, bow/stern peaks at +-1.15, central mast pyramid at y = 0.92)
    // Front outer hull wall
    boat3D.add(makeQuad([-0.74, 0.0, 0.14], [0.74, 0.0, 0.14], [1.14, 0.44, 0.0], [-1.14, 0.44, 0.0], boatBlueMat));
    // Back outer hull wall
    boat3D.add(makeQuad([0.74, 0.0, -0.14], [-0.74, 0.0, -0.14], [-1.14, 0.44, 0.0], [1.14, 0.44, 0.0], boatBlueMat));
    // Hull flat keel bottom
    boat3D.add(makeQuad([-0.74, 0.0, -0.14], [0.74, 0.0, -0.14], [0.74, 0.0, 0.14], [-0.74, 0.0, 0.14], boatCreamMat));
    // Front & back inner hull slopes
    boat3D.add(makeQuad([-0.74, 0.04, 0.10], [0.74, 0.04, 0.10], [0.98, 0.40, 0.24], [-0.98, 0.40, 0.24], boatCreamMat));
    boat3D.add(makeQuad([0.74, 0.04, -0.10], [-0.74, 0.04, -0.10], [-0.98, 0.40, -0.24], [0.98, 0.40, -0.24], boatCreamMat));
    // Outer flared gunwales (signature folded paper boat rims)
    boat3D.add(makeQuad([-1.14, 0.44, 0.0], [1.14, 0.44, 0.0], [0.98, 0.40, 0.24], [-0.98, 0.40, 0.24], boatBlueMat));
    boat3D.add(makeQuad([1.14, 0.44, 0.0], [-1.14, 0.44, 0.0], [-0.98, 0.40, -0.24], [0.98, 0.40, -0.24], boatBlueMat));
    // Central triangular sail/cabin pyramid
    var sailGeo = new THREE.ConeGeometry(0.46, 0.86, 4);
    sailGeo.rotateY(Math.PI / 4);
    var sail = new THREE.Mesh(sailGeo, boatCreamMat);
    sail.scale.set(1.25, 1.0, 0.62);
    sail.position.set(0, 0.50, 0);
    sail.castShadow = true;
    boat3D.add(sail);

    // Sail pyramid finished; Tab 3 focuses purely on origami paper folding
    shpObjs = {
      paperGroup: paperGroup,
      sheetRoot: sheetRoot,
      upperHalfPivot: upperHalfPivot,
      frontBrimPivot: frontBrimPivot,
      backBrimPivot: backBrimPivot,
      leftFlapPivot: leftFlapPivot,
      rightFlapPivot: rightFlapPivot,
      boat3D: boat3D,
      pTex: pTex
    };

    return g;
  }

  /* ───────────────────────── Init Shared 3D Renderer & Orbit Camera ───────────────────────── */
  function init3DOnce() {
    if (initialized3D) return;
    initialized3D = true;

    canvas3d = LAB.$('c-lab3d');
    chipEl = LAB.$('lab3d-chip');
    toolsEl = LAB.$('lab3d-tools');

    renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    else if ('outputEncoding' in renderer && THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeaf0f7);
    scene.fog = new THREE.Fog(0xeaf0f7, 16, 30);

    camera = new THREE.PerspectiveCamera(36, 1.4, 0.1, 60);

    // Bright balanced studio lighting
    scene.add(new THREE.HemisphereLight(0xf8fbff, 0xc8d2de, 0.85));
    var key = new THREE.DirectionalLight(0xfff9f0, 1.25);
    key.position.set(5.5, 9.2, 6.4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 24;
    key.shadow.camera.left = -5.5;
    key.shadow.camera.right = 5.5;
    key.shadow.camera.top = 5.5;
    key.shadow.camera.bottom = -4.5;
    key.shadow.bias = -0.0005;
    scene.add(key);

    var fill = new THREE.DirectionalLight(0xdbeafe, 0.45);
    fill.position.set(-5.8, 4.5, 3.8);
    scene.add(fill);

    // Load Nano Banana textures with procedural fallbacks
    texWood = loadTexturePair('textures/wood-albedo.jpg', makeFallbackWood, 2, 1);
    texCeramic = loadTexturePair('textures/ceramic-albedo.jpg', makeFallbackCeramic, 1, 1);
    texWall = loadTexturePair('textures/wall-albedo.jpg', makeFallbackWall, 3, 2);

    var pImg = new Image();
    pImg.onload = function () {
      paperImg = pImg;
      if (shpObjs.pTex) {
        var rebuilt = makeOrigamiPaperTextures();
        shpObjs.pTex.front.canvas.getContext('2d').drawImage(rebuilt.front.canvas, 0, 0);
        shpObjs.pTex.front.tex.needsUpdate = true;
        shpObjs.pTex.back.canvas.getContext('2d').drawImage(rebuilt.back.canvas, 0, 0);
        shpObjs.pTex.back.tex.needsUpdate = true;
      }
    };
    pImg.src = 'textures/paper-albedo.jpg';

    scene.add(buildStudioBackdrop(texWall));
    scene.add(buildWoodenTable(texWood));

    iceGroup = buildIceScene();
    dissolveGroup = buildDissolveScene();
    shapeGroup = buildShapeScene();
    dissolveGroup.visible = false;
    shapeGroup.visible = false;

    scene.add(iceGroup);
    scene.add(dissolveGroup);
    scene.add(shapeGroup);

    wireOrbitControls();
    LAB.$('btn-reset-view').addEventListener('click', function () {
      var d = TAB_CAMS[activeTab] || TAB_CAMS.ice;
      cam.tTheta = d.theta;
      cam.tPhi = d.phi;
      cam.tRadius = d.radius;
      cam.tTy = d.ty;
    });

    if (window.ResizeObserver) new ResizeObserver(resize3D).observe(canvas3d);
    window.addEventListener('resize', resize3D);
    resize3D();
  }

  function resize3D() {
    if (!renderer || !canvas3d) return;
    var r = canvas3d.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  }

  function wireOrbitControls() {
    canvas3d.addEventListener('pointerdown', function (ev) {
      activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      try { canvas3d.setPointerCapture(ev.pointerId); } catch (e) {}
      var ids = Object.keys(activePointers);
      if (ids.length === 2) {
        pointerMode = 'pinch';
        var a = activePointers[ids[0]], b = activePointers[ids[1]];
        pinchDist0 = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      } else {
        pointerMode = 'orbit';
        lastPtr = { x: ev.clientX, y: ev.clientY };
      }
      ev.preventDefault();
    });

    canvas3d.addEventListener('pointermove', function (ev) {
      if (!activePointers[ev.pointerId]) return;
      activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(activePointers);
      if (pointerMode === 'pinch' && ids.length >= 2) {
        var a = activePointers[ids[0]], b = activePointers[ids[1]];
        var dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / dist), 5.0, 14.5);
        pinchDist0 = dist;
      } else if (pointerMode === 'orbit') {
        var dx = ev.clientX - lastPtr.x;
        var dy = ev.clientY - lastPtr.y;
        lastPtr = { x: ev.clientX, y: ev.clientY };
        cam.tTheta -= dx * 0.0072;
        cam.tPhi = LAB.clamp(cam.tPhi - dy * 0.0062, 0.42, 1.44);
      }
    });

    function onUp(ev) {
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      var ids = Object.keys(activePointers);
      if (ids.length === 1) {
        pointerMode = 'orbit';
        lastPtr = { x: activePointers[ids[0]].x, y: activePointers[ids[0]].y };
      } else if (ids.length === 0) {
        pointerMode = null;
      }
    }
    canvas3d.addEventListener('pointerup', onUp);
    canvas3d.addEventListener('pointercancel', onUp);

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.tRadius = LAB.clamp(cam.tRadius + ev.deltaY * 0.0045, 5.0, 14.5);
    }, { passive: false });
  }

  function updateCamera(dt) {
    var k = Math.min(1, dt * 10);
    cam.theta += (cam.tTheta - cam.theta) * k;
    cam.phi += (cam.tPhi - cam.phi) * k;
    cam.radius += (cam.tRadius - cam.radius) * k;
    cam.ty += (cam.tTy - cam.ty) * k;
    targetVec.set(0, cam.ty, 0);
    camera.position.set(
      targetVec.x + cam.radius * Math.sin(cam.phi) * Math.sin(cam.theta),
      targetVec.y + cam.radius * Math.cos(cam.phi),
      targetVec.z + cam.radius * Math.sin(cam.phi) * Math.cos(cam.theta)
    );
    camera.lookAt(targetVec);
  }

  /* ───────────────────────── Per-Frame Simulation Updates ───────────────────────── */
  function stepIce(dt) {
    var st = iceState;

    // Guided full-cycle sequencer: Ice -> Water -> Boiling Steam + Condensation -> Liquid Water
    if (st.cycleMode) {
      st.cycleTimer += dt;
      if (st.cycleStage === 0) {
        st.targetTemp = 28;
        if (st.iceFrac <= 0.03 && st.temp >= 22) {
          st.cycleStage = 1;
          st.cycleTimer = 0;
        }
      } else if (st.cycleStage === 1) {
        st.targetTemp = 102;
        if (st.condense >= 0.92 && st.cycleTimer > 5.0) {
          st.cycleStage = 2;
          st.cycleTimer = 0;
        }
      } else if (st.cycleStage === 2) {
        st.targetTemp = 25;
        if (st.temp <= 32 && st.cycleTimer > 2.2) {
          st.cycleMode = false;
        }
      }
      if (setIceTempUI) setIceTempUI(Math.round(st.targetTemp));
    }

    // Smooth thermal approach
    st.temp += (st.targetTemp - st.temp) * Math.min(1, dt * 1.9);

    // Melting / Freezing physics
    if (st.temp > 2) {
      var meltRate = (0.14 + (st.temp - 2) * 0.0085) * dt;
      st.iceFrac = Math.max(0, st.iceFrac - meltRate);
      if (st.iceFrac < 0.7) st.sawMelt = true;
    } else if (st.temp < -1) {
      var freezeRate = (0.16 + Math.abs(st.temp) * 0.018) * dt;
      st.iceFrac = Math.min(1, st.iceFrac + freezeRate);
      if (st.sawMelt && st.iceFrac > 0.75) st.sawRefreeze = true;
    }

    // Boiling & condensation on cool watch glass
    var boiling = st.iceFrac < 0.08 && st.temp >= 94;
    if (boiling) {
      st.sawBoil = true;
      st.condense = Math.min(1, st.condense + dt * 0.24);
    } else {
      st.condense = Math.max(0, st.condense - dt * 0.09);
    }

    // Liquid water volume: grows as ice melts, lowers slightly as steam fills airspace, refills as condensed drops fall
    var targetVol = (1 - st.iceFrac) * 0.96 + 0.04;
    if (boiling) targetVol -= 0.14 * st.condense;
    st.waterVol += (targetVol - st.waterVol) * Math.min(1, dt * 3.0);

    // Update 3D Hotplate / Cooler visuals
    var hotFrac = LAB.clamp((st.temp - 35) / 70, 0, 1);
    var coldFrac = LAB.clamp((5 - st.temp) / 15, 0, 1);
    if (coldFrac > 0.05) {
      iceObjs.ledMat.color.setHex(0x38bdf8);
      iceObjs.ledMat.emissive.setHex(0x0284c7);
      iceObjs.ringMat.color.setHex(0x7dd3fc);
      iceObjs.ringMat.emissive.setHex(0x0ea5e9);
      iceObjs.ringMat.emissiveIntensity = 0.4 + 0.6 * coldFrac;
      iceObjs.plateMat.emissive.setHex(0x0c4a6e);
      iceObjs.plateMat.emissiveIntensity = 0.16 * coldFrac;
    } else if (hotFrac > 0.05) {
      iceObjs.ledMat.color.setHex(0xfb7185);
      iceObjs.ledMat.emissive.setHex(0xe11d48);
      iceObjs.ringMat.color.setHex(0xf97316);
      iceObjs.ringMat.emissive.setHex(0xea580c);
      iceObjs.ringMat.emissiveIntensity = 0.5 + 1.1 * hotFrac;
      iceObjs.plateMat.emissive.setHex(0x9a3412);
      iceObjs.plateMat.emissiveIntensity = 0.42 * hotFrac;
    } else {
      iceObjs.ledMat.color.setHex(0x4ade80);
      iceObjs.ledMat.emissive.setHex(0x16a34a);
      iceObjs.ringMat.color.setHex(0x94a3b8);
      iceObjs.ringMat.emissive.setHex(0x334155);
      iceObjs.ringMat.emissiveIntensity = 0.15;
      iceObjs.plateMat.emissive.setHex(0x000000);
      iceObjs.plateMat.emissiveIntensity = 0;
    }

    // Update Liquid Water height + subtle thermal gradient
    var baseLiqY = iceObjs.beakerY + 0.068;
    var liqH = 0.02 + st.waterVol * 1.10;
    iceObjs.liqCyl.visible = st.waterVol > 0.05;
    iceObjs.liqMen.visible = st.waterVol > 0.05;
    iceObjs.liqCyl.scale.set(1, liqH, 1);
    iceObjs.liqCyl.position.y = baseLiqY + liqH * 0.5;
    iceObjs.liqMen.position.y = baseLiqY + liqH;
    paintLiquidGradient(iceObjs.liqBundle, '#9cd8f9', '#d2f0ff', hotFrac);

    // Update Ice Cubes (shrink & float naturally at rising water line)
    var waterTopY = baseLiqY + liqH;
    iceObjs.iceCubes.forEach(function (cube, i) {
      if (st.iceFrac <= 0.015) {
        cube.visible = false;
        return;
      }
      cube.visible = true;
      var sc = Math.pow(st.iceFrac, 0.58);
      cube.scale.set(sc, sc, sc);
      var floatY = Math.max(cube.userData.baseY - (1 - sc) * 0.16, waterTopY - 0.10 * sc);
      if (st.iceFrac < 0.72) {
        floatY = waterTopY - 0.04 * sc + Math.sin(elapsed * 2.4 + cube.userData.phase) * 0.022;
      }
      cube.position.y = Math.max(baseLiqY + 0.14 * sc, floatY);
      cube.rotation.y += dt * (1 - st.iceFrac) * 0.35 * (i % 2 === 0 ? 1 : -1);
    });

    // Update Boiling Bubbles
    var boilIntensity = LAB.clamp((st.temp - 88) / 14, 0, 1) * (1 - st.iceFrac);
    iceObjs.bubbles.forEach(function (b) {
      if (boilIntensity <= 0.05) {
        b.visible = false;
        return;
      }
      b.visible = true;
      b.userData.t += dt * b.userData.speed * (0.6 + boilIntensity);
      if (b.userData.t > 1) b.userData.t -= 1;
      var u = b.userData.t;
      b.position.set(
        b.userData.x + Math.sin(elapsed * 6 + u * 8) * 0.025,
        baseLiqY + 0.04 + u * (liqH - 0.06),
        b.userData.z + Math.cos(elapsed * 5 + u * 7) * 0.025
      );
      var s = b.userData.sc * (0.5 + 0.8 * u) * boilIntensity;
      b.scale.set(s, s, s);
    });

    // Update Rising Steam Puffs up toward angled watch glass (y = 2.95)
    var steamIntensity = LAB.clamp((st.temp - 72) / 28, 0, 1) * (1 - st.iceFrac);
    iceObjs.steamPuffs.forEach(function (p) {
      if (steamIntensity <= 0.04) {
        p.visible = false;
        return;
      }
      p.visible = true;
      p.userData.t += dt * p.userData.speed * (0.65 + 0.6 * steamIntensity);
      if (p.userData.t > 1) p.userData.t -= 1;
      var u = p.userData.t;
      var py = waterTopY + 0.08 + u * (2.94 - waterTopY);
      p.position.set(
        p.userData.dx * (0.45 + u * 0.9) + Math.sin(elapsed * 2 + u * 5) * 0.07,
        py,
        p.userData.dz * (0.45 + u * 0.85)
      );
      var sc = (0.55 + u * 1.45) * (0.6 + 0.5 * steamIntensity);
      p.scale.set(sc, sc * 0.78, sc);
      p.material.opacity = Math.sin(u * Math.PI) * 0.34 * steamIntensity;
    });

    // Update Condensation Droplets on underside of watch glass
    iceObjs.condDrops.forEach(function (dm, idx) {
      var thr = idx * 0.07;
      var grow = LAB.clamp((st.condense - thr) / 0.45, 0, 1);
      if (grow <= 0.02) {
        dm.visible = false;
      } else {
        dm.visible = true;
        var s = 0.25 + grow * 0.95;
        dm.scale.set(s, s * 1.15, s);
      }
    });

    // Periodic condensed water drip from lowest watch glass edge back into beaker
    if (st.condense > 0.45) {
      st.dripTimer += dt;
      if (st.dripTimer > 1.15) {
        st.dripTimer = 0;
        for (var fi = 0; fi < iceObjs.fallingDrips.length; fi++) {
          if (!iceObjs.fallingDrips[fi].active) {
            var d = iceObjs.fallingDrips[fi];
            d.active = true;
            d.y = 2.80;
            d.vy = -0.35;
            d.mesh.position.set(0.36, d.y, 0.02);
            d.mesh.visible = true;
            break;
          }
        }
      }
    }
    iceObjs.fallingDrips.forEach(function (d) {
      if (!d.active) return;
      d.vy -= 9.8 * dt;
      d.y += d.vy * dt;
      d.mesh.position.y = d.y;
      if (d.y <= waterTopY) {
        d.active = false;
        d.mesh.visible = false;
        st.rippleT = 0;
        iceObjs.rippleMesh.position.set(0.36, waterTopY + 0.008, 0.02);
      }
    });

    if (st.rippleT >= 0) {
      st.rippleT += dt * 2.4;
      if (st.rippleT >= 1) {
        st.rippleT = -1;
        iceObjs.rippleMat.opacity = 0;
      } else {
        var rsc = 0.6 + st.rippleT * 4.5;
        iceObjs.rippleMesh.scale.set(rsc, rsc, 1);
        iceObjs.rippleMat.opacity = (1 - st.rippleT) * 0.68;
      }
    }

    // Update 3D Thermometer Crimson Alcohol Column (-10..105 °C -> height 0.22..1.92)
    var tNorm = LAB.clamp((st.temp + 10) / 115, 0, 1);
    var colH = 0.22 + tNorm * 1.72;
    iceObjs.tCol.scale.set(1, colH, 1);
    iceObjs.tCol.position.y = 0.04 + colH * 0.5;

    updateIceUI();
  }

  function stepDissolve(dt) {
    var st = disState;
    var baseLiqY = disObjs.beakerY + 0.068;

    // Solute visual tint (Salt = crisp matte white; Sugar = warm sparkling off-white)
    var isSugar = st.solute === 'sugar';
    disObjs.moundMat.color.setHex(isSugar ? 0xfffcf2 : 0xffffff);
    disObjs.crustMat.color.setHex(isSugar ? 0xfff7e0 : 0xffffff);

    // Phase state machine
    if (st.phase === 'pouring') {
      st.phaseT += dt;
      var u = LAB.clamp(st.phaseT / 2.2, 0, 1);
      // Boat glides up to beaker rim (0..0.38), tilts to pour (0.38..0.72), returns (0.72..1.0)
      var bx = 2.15, by = 0.0, bz = 0.22, rz = 0;
      if (u < 0.35) {
        var a = easeInOut(u / 0.35);
        bx = 2.15 + (0.98 - 2.15) * a;
        by = 3.36 * a;
        bz = 0.22 * (1 - a);
      } else if (u < 0.72) {
        var b = (u - 0.35) / 0.37;
        bx = 0.98;
        by = 3.36;
        bz = 0;
        rz = 0.88 * Math.sin(b * Math.PI);
        disObjs.moundGroup.scale.setScalar(Math.max(0.01, 1 - b));
      } else {
        var c = easeInOut((u - 0.72) / 0.28);
        bx = 0.98 + (2.15 - 0.98) * c;
        by = 3.36 * (1 - c);
        bz = 0.22 * c;
        disObjs.moundGroup.scale.setScalar(0.01);
        disObjs.moundGroup.visible = false;
      }
      disObjs.boatGroup.position.set(bx, by, bz);
      disObjs.boatGroup.rotation.z = rz;

      // Animate falling crystal granules from boat spout into beaker water
      disObjs.crystals.forEach(function (cr) {
        var cu = (u - 0.36 - cr.userData.delay * 0.45) / 0.32;
        if (cu <= 0) {
          cr.visible = false;
        } else if (cu < 1) {
          cr.visible = true;
          var fallY = 3.32 - (3.32 - (baseLiqY + 0.08)) * (cu * cu);
          cr.position.set(
            0.35 * (1 - cu) + Math.cos(cr.userData.angle) * cr.userData.rad * cu,
            fallY,
            Math.sin(cr.userData.angle) * cr.userData.rad * cu
          );
          cr.rotation.x += dt * cr.userData.rotSpeed;
          cr.rotation.y += dt * cr.userData.rotSpeed;
          cr.scale.setScalar(1.0);
        } else {
          cr.visible = true;
          cr.position.set(
            Math.cos(cr.userData.angle) * cr.userData.rad,
            baseLiqY + 0.06,
            Math.sin(cr.userData.angle) * cr.userData.rad
          );
        }
      });

      if (u >= 1) {
        st.phase = 'stirring';
        st.phaseT = 0;
        disObjs.boatGroup.position.set(2.15, 0.0, 0.22);
        disObjs.boatGroup.rotation.z = 0;
      }
    } else if (st.phase === 'stirring') {
      st.phaseT += dt;
      var su = LAB.clamp(st.phaseT / 3.0, 0, 1);
      // Stirring rod moves in (0..0.2), swirls cleanly inside beaker (0.2..0.85), returns to rest (0.85..1.0)
      if (su < 0.2) {
        var p = easeInOut(su / 0.2);
        disObjs.stirRod.position.set(-2.05 * (1 - p) + 0.32 * p, 0.178 * (1 - p) + 2.66 * p, 0.25 * (1 - p));
        disObjs.stirRod.rotation.set((Math.PI / 2) * (1 - p), 0, -0.14 * p);
      } else if (su < 0.85) {
        var swirlU = (su - 0.2) / 0.65;
        var ang = swirlU * Math.PI * 8;
        disObjs.stirRod.position.set(Math.cos(ang) * 0.34, 2.66, Math.sin(ang) * 0.34);
        disObjs.stirRod.rotation.set(Math.sin(ang) * 0.12, 0, -Math.cos(ang) * 0.12);

        st.dissolvedFrac = easeInOut(swirlU);
        // Crystals swirl and shrink smoothly to 0
        disObjs.crystals.forEach(function (cr) {
          var scale = Math.max(0.001, 1 - swirlU * 1.12);
          cr.visible = scale > 0.02;
          var ca = cr.userData.angle + ang * 0.72;
          var crR = cr.userData.rad * (0.7 + 0.3 * Math.sin(ang + cr.userData.angle));
          cr.position.set(
            Math.cos(ca) * crR,
            baseLiqY + 0.06 + swirlU * 0.38 * (1 - scale * 0.5),
            Math.sin(ca) * crR
          );
          cr.scale.setScalar(scale);
        });
      } else {
        var q = easeInOut((su - 0.85) / 0.15);
        disObjs.stirRod.position.set(0.34 * (1 - q) + (-2.05) * q, 2.66 * (1 - q) + 0.178 * q, 0.25 * q);
        disObjs.stirRod.rotation.set((Math.PI / 2) * q, 0, 0);
        disObjs.crystals.forEach(function (cr) { cr.visible = false; });
      }

      if (su >= 1) {
        st.phase = 'dissolved';
        st.dissolvedFrac = 1.0;
        st.sawDissolve = true;
        disObjs.stirRod.position.set(-2.05, 0.178, 0.25);
        disObjs.stirRod.rotation.set(Math.PI / 2, 0, 0);
      }
    } else if (st.phase === 'evaporating') {
      st.phaseT += dt;
      var eu = LAB.clamp(st.phaseT / 4.2, 0, 1);
      st.waterFrac = Math.max(0.02, 1.0 - easeInOut(eu) * 0.98);
      st.crystalPile = LAB.clamp((eu - 0.38) / 0.58, 0, 1);
      if (eu >= 1) {
        st.phase = 'recovered';
        st.waterFrac = 0.0;
        st.crystalPile = 1.0;
        st.sawRecover = true;
      }
    }

    // Update Burner Flame during evaporation
    var burnerOn = st.phase === 'evaporating';
    disObjs.flameGroup.visible = burnerOn;
    disObjs.flameLight.intensity = burnerOn ? (1.1 + Math.sin(elapsed * 22) * 0.18) : 0;
    if (burnerOn) {
      var flk = 1 + Math.sin(elapsed * 28) * 0.08;
      disObjs.outerFlame.scale.set(1 + Math.sin(elapsed * 19) * 0.05, flk, 1 + Math.cos(elapsed * 21) * 0.05);
      disObjs.innerFlame.scale.set(1, 0.95 + Math.cos(elapsed * 32) * 0.08, 1);
    }

    // Update Liquid Water height & smooth gradient sheen
    var liqH = st.waterFrac * 1.08;
    disObjs.liqCyl.visible = st.waterFrac > 0.025;
    disObjs.liqMen.visible = st.waterFrac > 0.025;
    disObjs.liqCyl.scale.set(1, Math.max(0.01, liqH), 1);
    disObjs.liqCyl.position.y = baseLiqY + liqH * 0.5;
    disObjs.liqMen.position.y = baseLiqY + liqH;
    var targetTint = isSugar ? '#edf3dc' : '#dcecf7';
    paintLiquidGradient(disObjs.liqBundle, '#a6dcf9', targetTint, st.dissolvedFrac);
    disObjs.liqCylMat.opacity = 0.54 + 0.12 * st.dissolvedFrac;

    // Update Recrystallized Crust at beaker bottom
    disObjs.crustGroup.visible = st.crystalPile > 0.02;
    if (disObjs.crustGroup.visible) {
      var cs = 0.25 + 0.75 * easeInOut(st.crystalPile);
      disObjs.crustGroup.scale.set(cs, easeInOut(st.crystalPile), cs);
    }

    // Evaporation steam & simmer bubbles
    var waterTopY = baseLiqY + liqH;
    disObjs.evapSteam.forEach(function (p) {
      if (!burnerOn || st.waterFrac < 0.04) { p.visible = false; return; }
      p.visible = true;
      p.userData.t += dt * p.userData.speed;
      if (p.userData.t > 1) p.userData.t -= 1;
      var u = p.userData.t;
      p.position.set(p.userData.dx * (0.4 + u), waterTopY + 0.1 + u * 1.45, p.userData.dz * (0.4 + u));
      var sc = 0.5 + u * 1.3;
      p.scale.set(sc, sc * 0.8, sc);
      p.material.opacity = Math.sin(u * Math.PI) * 0.34;
    });

    disObjs.evapBubbles.forEach(function (b) {
      if (!burnerOn || st.waterFrac < 0.12) { b.visible = false; return; }
      b.visible = true;
      b.userData.t += dt * b.userData.speed;
      if (b.userData.t > 1) b.userData.t -= 1;
      var u = b.userData.t;
      b.position.set(b.userData.x, baseLiqY + 0.04 + u * (liqH - 0.06), b.userData.z);
    });

    updateDissolveUI();
  }

  function stepShape(dt) {
    var st = shpState;
    shpObjs.paperGroup.visible = true;

    // Smoothly approach target fold progress (0..1)
    st.fold += (st.foldTarget - st.fold) * Math.min(1, dt * 4.5);
    if (Math.abs(st.foldTarget - st.fold) < 0.002) st.fold = st.foldTarget;
    if (st.fold > 0.85) st.sawPaper = true;
    if (st.sawPaper && st.fold < 0.08) st.sawUnfold = true;

    var f = st.fold;
    // Stage 1 (0..0.38): Upper half folds forward 0 -> 176 deg onto lower half
    var s1 = easeInOut(LAB.clamp(f / 0.38, 0, 1));
    // Stage 2 (0.34..0.70): Left & right flaps fold inward + front/back brims fold up
    var s2 = easeInOut(LAB.clamp((f - 0.34) / 0.36, 0, 1));
    // Stage 3 (0.66..1.0): Folded hat smoothly morphs/stands into full 3D Origami Paper Boat
    var s3 = easeInOut(LAB.clamp((f - 0.66) / 0.34, 0, 1));

    shpObjs.upperHalfPivot.rotation.x = s1 * Math.PI * 0.985;
    shpObjs.leftFlapPivot.rotation.z = s2 * Math.PI * 0.92;
    shpObjs.rightFlapPivot.rotation.z = -s2 * Math.PI * 0.92;
    shpObjs.frontBrimPivot.rotation.x = -s2 * Math.PI * 0.85;
    shpObjs.backBrimPivot.rotation.x = -s2 * Math.PI * 0.85;

    var sheetScale = Math.max(0.001, 1 - s3);
    shpObjs.sheetRoot.visible = sheetScale > 0.02;
    shpObjs.sheetRoot.scale.set(sheetScale, 1, sheetScale);
    shpObjs.sheetRoot.position.y = 0.01 + s2 * 0.04;

    shpObjs.boat3D.visible = s3 > 0.02;
    shpObjs.boat3D.scale.set(0.35 + 0.65 * s3, Math.max(0.02, s3), 0.35 + 0.65 * s3);
    shpObjs.boat3D.rotation.y = (1 - s3) * 0.45 + Math.sin(elapsed * 1.4) * 0.03 * s3;

    updateShapeUI();
  }

  /* ───────────────────────── Panel Readouts & Guided Steps ───────────────────────── */
  function updateIceUI() {
    var st = iceState;
    LAB.$('ice-rd-temp').textContent = fmtTemp(st.temp);

    var stateTxt = 'Solid (Ice)';
    var chipTxt = 'Ice cubes at ' + fmtTemp(st.temp);
    var explain = 'Below 0 °C, water molecules stay locked in crystalline <b>solid ice</b>. Raise the temperature to melt it!';

    if (st.iceFrac > 0.08 && st.iceFrac < 0.94) {
      stateTxt = 'Melting / Freezing (Ice + Water)';
      chipTxt = 'Ice melting into liquid water (' + fmtTemp(st.temp) + ')';
      explain = 'The solid <b>ice cubes are changing state into liquid water</b> (or refreezing back). Only the physical state changes — every molecule is still <b>water (H₂O)</b>!';
    } else if (st.iceFrac <= 0.08 && st.temp < 94) {
      stateTxt = 'Liquid (Water)';
      chipTxt = 'Liquid water at ' + fmtTemp(st.temp);
      explain = 'All the ice has melted into <b>liquid water</b>. Heat it to <b>100 °C</b> to watch boiling steam condense on the cool watch glass and drip right back!';
    } else if (st.iceFrac <= 0.08 && st.temp >= 94) {
      stateTxt = 'Boiling (Liquid ⇌ Steam)';
      chipTxt = 'Boiling at ' + fmtTemp(st.temp) + ' — steam condensing';
      explain = 'At <b>100 °C</b>, water boils into invisible <b>water vapour (steam)</b>, then cools on the angled watch glass and <b>condenses right back into liquid water droplets</b> — proving no new substance was created!';
    }

    LAB.$('ice-rd-state').textContent = stateTxt;
    LAB.$('ice-rd-cond').textContent = st.condense < 0.1 ? 'None' : st.condense < 0.55 ? 'Misting droplets forming' : 'Droplets dripping back into beaker';
    LAB.$('ice-rd-sub').textContent = 'Water (H₂O) — unchanged';
    LAB.$('ice-explain').innerHTML = explain;
    if (activeTab === 'ice' && chipEl) chipEl.textContent = chipTxt;

    var stepIdx = 0;
    if (st.sawMelt) stepIdx = 1;
    if (st.sawBoil) stepIdx = 2;
    if (st.sawMelt && st.sawBoil && st.sawRefreeze) stepIdx = 3;
    LAB.steps('ice-steps', stepIdx);
  }

  function updateDissolveUI() {
    var st = disState;
    var label = st.solute === 'salt' ? 'Common Salt' : 'Sugar Crystals';
    var shortName = st.solute === 'salt' ? 'Salt' : 'Sugar';
    LAB.$('dis-rd-solute').textContent = label;
    LAB.$('dis-rd-water').textContent = Math.round(st.waterFrac * 100) + '%';
    LAB.$('dis-formula').textContent = shortName + ' (solid) + Water ⇌ ' + shortName + ' solution';

    var stageTxt = 'Ready in porcelain boat';
    var chipTxt = label + ' ready in porcelain boat';
    var explain = 'Click <b>Add &amp; stir crystals</b> to pour <b>' + label.toLowerCase() + '</b> into water and stir until the crystals disappear evenly throughout the liquid.';

    if (st.phase === 'pouring') {
      stageTxt = 'Pouring crystals into water…';
      chipTxt = 'Pouring ' + shortName.toLowerCase() + ' into beaker';
      explain = 'The solid <b>' + shortName.toLowerCase() + ' crystals</b> tumble into the clear water.';
    } else if (st.phase === 'stirring') {
      stageTxt = 'Stirring & dissolving…';
      chipTxt = 'Glass rod stirring — crystals dissolving';
      explain = 'The glass rod swirls the liquid so <b>' + shortName.toLowerCase() + '</b> spreads evenly between water particles, forming a clear solution.';
    } else if (st.phase === 'dissolved') {
      stageTxt = 'Dissolved (clear solution)';
      chipTxt = shortName + ' completely dissolved in water';
      explain = 'The crystals vanished from sight, yet the <b>' + shortName.toLowerCase() + ' is still there</b>! Click <b>Evaporate water</b> to heat the beaker and recover it.';
    } else if (st.phase === 'evaporating') {
      stageTxt = 'Evaporating water on burner…';
      chipTxt = 'Heating beaker — water evaporating as steam';
      explain = 'Gentle heat turns liquid water into rising steam while leaving the dissolved <b>' + shortName.toLowerCase() + '</b> behind in the beaker.';
    } else if (st.phase === 'recovered') {
      stageTxt = 'Solid crystals recovered!';
      chipTxt = shortName + ' crystals recovered at beaker bottom';
      explain = 'All the water evaporated and the exact same white <b>' + shortName.toLowerCase() + ' crystals</b> appeared back at the bottom! Dissolving is a <b>reversible physical change</b> with no new substance formed.';
    }

    LAB.$('dis-rd-stage').textContent = stageTxt;
    LAB.$('dis-rd-new').textContent = 'No — physical change';
    LAB.$('dis-explain').innerHTML = explain;
    if (activeTab === 'dissolve' && chipEl) chipEl.textContent = chipTxt;

    // Button enabled states
    LAB.$('dis-add').disabled = (st.phase !== 'ready');
    LAB.$('dis-evap').disabled = (st.phase !== 'dissolved');

    var stepIdx = 0;
    if (st.phase === 'pouring' || st.phase === 'stirring') stepIdx = 1;
    if (st.sawDissolve) stepIdx = 2;
    if (st.sawRecover) stepIdx = 3;
    LAB.steps('dis-steps', stepIdx);
  }

  function updateShapeUI() {
    var st = shpState;
    var foldWrap = LAB.$('shp-fold-wrap');
    var actBtn = LAB.$('shp-action');
    var revBtn = LAB.$('shp-reverse');

    foldWrap.hidden = false;
    var pct = Math.round(st.fold * 100);
    LAB.$('shp-rd-obj').textContent = 'Origami paper sheet';
    LAB.$('shp-rd-rev').textContent = 'Easily reversible';
    LAB.$('shp-rd-id').textContent = 'Still paper — no new substance';
    LAB.$('shp-formula').textContent = 'Flat paper sheet ⇌ Folded paper boat (same paper)';

    actBtn.textContent = st.foldTarget >= 0.5 ? 'Paper boat folded ✓' : 'Fold into paper boat';
    actBtn.disabled = (st.foldTarget >= 0.99 && st.fold >= 0.98);
    revBtn.textContent = 'Unfold flat';
    revBtn.disabled = (st.foldTarget <= 0.01 && st.fold <= 0.02);

    if (pct < 8) {
      LAB.$('shp-rd-prop').textContent = 'None yet (flat square)';
      LAB.$('shp-explain').innerHTML = 'Start with a flat square sheet of paper. Click <b>Fold into paper boat</b> or drag the slider to change its 3D shape!';
      if (activeTab === 'shape' && chipEl) chipEl.textContent = 'Flat origami paper sheet (0%)';
    } else if (pct < 92) {
      LAB.$('shp-rd-prop').textContent = 'Shape folding (' + pct + '%)';
      LAB.$('shp-explain').innerHTML = 'Creasing and folding changes only the <b>3D shape</b> of the sheet — the paper fibers remain chemically identical.';
      if (activeTab === 'shape' && chipEl) chipEl.textContent = 'Folding origami paper (' + pct + '%)';
    } else {
      LAB.$('shp-rd-prop').textContent = 'Shape changed (3D paper boat)';
      LAB.$('shp-explain').innerHTML = 'The flat square became a standing <b>3D paper boat</b>! Click <b>Unfold flat</b> to return to the exact same sheet — proving folding is a <b>physical change</b>.';
      if (activeTab === 'shape' && chipEl) chipEl.textContent = 'Folded 3D origami paper boat (100%)';
    }

    var stepIdx = 0;
    if (st.fold > 0.1) stepIdx = 1;
    if (st.sawPaper) stepIdx = 2;
    if (st.sawPaper && st.sawUnfold) stepIdx = 3;
    LAB.steps('shp-steps', stepIdx);
  }

  /* ───────────────────────── Reset Helpers ───────────────────────── */
  function resetIce() {
    iceState.cycleMode = false;
    iceState.targetTemp = -10;
    iceState.temp = -10;
    iceState.iceFrac = 1.0;
    iceState.waterVol = 0.04;
    iceState.condense = 0.0;
    iceState.rippleT = -1;
    iceState.dripTimer = 0;
    iceObjs.fallingDrips.forEach(function (d) { d.active = false; d.mesh.visible = false; });
    if (setIcePresetUI) setIcePresetUI('-10', true);
    if (setIceTempUI) setIceTempUI(-10);
    updateIceUI();
  }

  function resetDissolve() {
    disState.phase = 'ready';
    disState.phaseT = 0;
    disState.dissolvedFrac = 0;
    disState.waterFrac = 1.0;
    disState.crystalPile = 0;
    disObjs.boatGroup.position.set(2.15, 0.0, 0.22);
    disObjs.boatGroup.rotation.set(0, 0, 0);
    disObjs.moundGroup.visible = true;
    disObjs.moundGroup.scale.setScalar(1.0);
    disObjs.stirRod.position.set(-2.05, 0.178, 0.25);
    disObjs.stirRod.rotation.set(Math.PI / 2, 0, 0);
    disObjs.crystals.forEach(function (cr) { cr.visible = false; });
    disObjs.crustGroup.visible = false;
    disObjs.flameGroup.visible = false;
    updateDissolveUI();
  }

  function resetShape() {
    shpState.foldTarget = 0;
    shpState.fold = 0;
    if (setShpFoldUI) setShpFoldUI(0);
    updateShapeUI();
  }

  /* ───────────────────────── Main Frame & Tab Mounting ───────────────────────── */
  function step3D(dt) {
    elapsed += dt;
    if (activeTab === 'ice') stepIce(dt);
    else if (activeTab === 'dissolve') stepDissolve(dt);
    else if (activeTab === 'shape') stepShape(dt);
    updateCamera(dt);
    renderer.render(scene, camera);
  }

  function activateTab(tabKey) {
    init3DOnce();
    activeTab = tabKey;

    var stage = LAB.$('stage-' + tabKey);
    if (stage && canvas3d.parentNode !== stage) {
      stage.insertBefore(canvas3d, stage.firstChild);
      stage.appendChild(chipEl);
      stage.appendChild(toolsEl);
    }

    iceGroup.visible = (tabKey === 'ice');
    dissolveGroup.visible = (tabKey === 'dissolve');
    shapeGroup.visible = (tabKey === 'shape');

    var d = TAB_CAMS[tabKey] || TAB_CAMS.ice;
    cam.tTheta = d.theta;
    cam.tPhi = d.phi;
    cam.tRadius = d.radius;
    cam.tTy = d.ty;

    if (tabKey === 'ice') updateIceUI();
    else if (tabKey === 'dissolve') updateDissolveUI();
    else updateShapeUI();

    resize3D();
  }

  /* ───────────────────────── Wire Controls & Register 3 Activities ───────────────────────── */
  LAB.register('ice', {
    init: function () {
      init3DOnce();
      setIcePresetUI = LAB.seg('ice-preset', function (v) {
        iceState.cycleMode = false;
        iceState.targetTemp = +v;
        if (setIceTempUI) setIceTempUI(+v);
      });
      setIceTempUI = LAB.range('ice-temp', function (v) { return fmtTemp(v); }, function (v) {
        iceState.targetTemp = v;
        if (setIcePresetUI) {
          var match = (v <= -5) ? '-10' : (v >= 95 ? '100' : (v >= 15 && v <= 40 ? '25' : ''));
          setIcePresetUI(match, true);
        }
      });
      ['pointerdown', 'keydown'].forEach(function (evName) {
        LAB.$('ice-temp').addEventListener(evName, function () { iceState.cycleMode = false; });
      });
      LAB.$('ice-cycle').addEventListener('click', function () {
        resetIce();
        iceState.cycleMode = true;
        iceState.cycleStage = 0;
        iceState.cycleTimer = 0;
      });
      LAB.$('ice-cool').addEventListener('click', function () {
        iceState.cycleMode = false;
        iceState.targetTemp = -10;
        if (setIceTempUI) setIceTempUI(-10);
        if (setIcePresetUI) setIcePresetUI('-10', true);
      });
      LAB.$('ice-reset').addEventListener('click', resetIce);
      updateIceUI();
    },
    show: function () { activateTab('ice'); },
    frame: function (dt) { step3D(dt); }
  });

  LAB.register('dissolve', {
    init: function () {
      init3DOnce();
      LAB.seg('dis-solute', function (v) {
        disState.solute = v;
        resetDissolve();
      });
      LAB.$('dis-add').addEventListener('click', function () {
        if (disState.phase !== 'ready') return;
        disState.phase = 'pouring';
        disState.phaseT = 0;
        updateDissolveUI();
      });
      LAB.$('dis-evap').addEventListener('click', function () {
        if (disState.phase !== 'dissolved') return;
        disState.phase = 'evaporating';
        disState.phaseT = 0;
        updateDissolveUI();
      });
      LAB.$('dis-reset').addEventListener('click', resetDissolve);
      updateDissolveUI();
    },
    show: function () { activateTab('dissolve'); },
    frame: function (dt) { step3D(dt); }
  });

  LAB.register('shape', {
    init: function () {
      init3DOnce();
      setShpFoldUI = LAB.range('shp-fold', function (v) {
        var tag = v < 8 ? 'Flat sheet' : (v < 92 ? 'Folding' : 'Paper boat');
        return v + '% (' + tag + ')';
      }, function (v) {
        shpState.foldTarget = v / 100;
      });
      LAB.$('shp-action').addEventListener('click', function () {
        shpState.foldTarget = 1.0;
        if (setShpFoldUI) setShpFoldUI(100);
        updateShapeUI();
      });
      LAB.$('shp-reverse').addEventListener('click', function () {
        shpState.foldTarget = 0.0;
        if (setShpFoldUI) setShpFoldUI(0);
        updateShapeUI();
      });
      LAB.$('shp-reset').addEventListener('click', resetShape);
      updateShapeUI();
    },
    show: function () { activateTab('shape'); },
    frame: function (dt) { step3D(dt); }
  });
})();
