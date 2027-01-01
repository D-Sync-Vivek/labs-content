/* Class 7 Chemistry · Ch 5 Topic 2: Chemical Changes — 3D Chemistry Workbench
 * Three top tabs sharing one offline Three.js WebGL scene on a warm oak lab bench:
 *   Tab 1 (gas):    Vinegar + Baking Soda — Erlenmeyer flask + rubber balloon inflating with CO₂ gas + fizzing foam
 *   Tab 2 (lime):   Lime Water CO₂ Test — reaction flask + arched glass delivery tube + test tube of Ca(OH)₂ turning milky white
 *   Tab 3 (copper): Copper Sulfate + Iron — blue CuSO₄ beaker + suspended iron nail coating in reddish-brown copper + clean reference nail
 */
(function () {
  var activeTab = 'gas';

  // World constants matching Class 6/7 oak wooden bench
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;

  var TAB_CAMS = {
    gas:    { theta: 0.18, phi: 1.12, radius: 9.0, ty: 1.85 },
    lime:   { theta: 0.10, phi: 1.16, radius: 9.4, ty: 1.62 },
    copper: { theta: 0.20, phi: 1.10, radius: 8.6, ty: 1.38 }
  };

  var targetVec = new THREE.Vector3(0, TAB_CAMS.gas.ty, 0);
  var cam = {
    theta: TAB_CAMS.gas.theta, phi: TAB_CAMS.gas.phi, radius: TAB_CAMS.gas.radius, ty: TAB_CAMS.gas.ty,
    tTheta: TAB_CAMS.gas.theta, tPhi: TAB_CAMS.gas.phi, tRadius: TAB_CAMS.gas.radius, tTy: TAB_CAMS.gas.ty
  };

  // Shared 3D engine state
  var initialized3D = false;
  var canvas3d, chipEl, toolsEl;
  var renderer, scene, camera;
  var gasGroup, limeGroup, copperGroup;
  var texWood, texCeramic, texWall;
  var elapsed = 0;

  // Pointer orbit, zoom & raycasting state
  var raycaster = new THREE.Raycaster();
  var pointerNdc = new THREE.Vector2();
  var activePointers = {};
  var pointerMode = null; // 'orbit' | 'pinch' | 'clickCandidate'
  var downPos = { x: 0, y: 0 };
  var lastPtr = { x: 0, y: 0 };
  var pinchDist0 = 0;
  var hoveredFlask = false;

  /* ───────────────────────── Per-Tab State ───────────────────────── */
  var gasState = {
    phase: 'ready',     // 'ready' | 'pouring' | 'reacting' | 'done'
    t: 0,
    inflation: 0,       // 0..1
    foamLevel: 0,       // 0..1
    fizzStrength: 0,    // 0..1
    sawReaction: false
  };

  var limeState = {
    running: false,
    progress: 0,        // 0..1 milkiness
    tubePhase: 0,
    sawMilky: false
  };

  var cuState = {
    dipped: false,
    inspectLift: false,
    autoReact: false,
    timeMin: 0,         // 0..30 min
    nailY: 1.72,        // raised above liquid vs submerged at 0.34
    sawReaction: false
  };

  var setCuTimeUI = null;

  /* ───────────────────────── 3D Object Handles ───────────────────────── */
  var gasObjs = {};
  var limeObjs = {};
  var cuObjs = {};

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

  function lerpRgb(c1, c2, t) {
    return {
      r: Math.round(c1.r + (c2.r - c1.r) * t),
      g: Math.round(c1.g + (c2.g - c1.g) * t),
      b: Math.round(c1.b + (c2.b - c1.b) * t)
    };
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
    var rand = seeded(70521);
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
    var rand = seeded(70522);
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

  /* ───────────────────────── Smooth Linear + Radial Meniscus Liquid Gradients ───────────────────────── */
  function makeLiquidGradientTextures(startHex, endHex, midHex) {
    var sideCanvas = document.createElement('canvas');
    sideCanvas.width = 128; sideCanvas.height = 256;
    var menCanvas = document.createElement('canvas');
    menCanvas.width = 128; menCanvas.height = 128;

    var sideTex = new THREE.CanvasTexture(sideCanvas);
    setSRGB(sideTex);
    var menTex = new THREE.CanvasTexture(menCanvas);
    setSRGB(menTex);

    var bundle = { sideCanvas: sideCanvas, sideTex: sideTex, menCanvas: menCanvas, menTex: menTex, midHex: midHex || null };
    paintLiquidGradient(bundle, startHex, endHex, 0);
    return bundle;
  }

  function paintLiquidGradient(bundle, startHex, targetHex, mixAmt) {
    var u = LAB.clamp(mixAmt, 0, 1);
    var sRgb = hexToRgb(startHex);
    var tRgb = hexToRgb(targetHex);
    var mRgb = bundle.midHex ? hexToRgb(bundle.midHex) : lerpRgb(sRgb, tRgb, 0.5);

    // Effective blend colour at current reaction stage
    var activeRgb = u < 0.5
      ? lerpRgb(sRgb, mRgb, u * 2)
      : lerpRgb(mRgb, tRgb, (u - 0.5) * 2);

    // 1. Smooth top-to-bottom linear gradient sweeping through liquid column
    var ctx = bundle.sideCanvas.getContext('2d');
    var w = bundle.sideCanvas.width, h = bundle.sideCanvas.height;
    var baseGrad = ctx.createLinearGradient(0, 0, 0, h);
    var topCol = lerpRgb(sRgb, activeRgb, Math.min(1, u * 1.45));
    var midCol = lerpRgb(sRgb, activeRgb, Math.min(1, u * 1.12));
    var botCol = lerpRgb(sRgb, activeRgb, LAB.clamp(u * 1.25 - 0.16, 0, 1));
    baseGrad.addColorStop(0.0, rgbaStr(topCol, 1));
    baseGrad.addColorStop(0.52, rgbaStr(midCol, 1));
    baseGrad.addColorStop(1.0, rgbaStr(botCol, 1));
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    // Gentle optical highlight near top meniscus & subtle depth at bottom
    var depthGrad = ctx.createLinearGradient(0, 0, 0, h);
    depthGrad.addColorStop(0.0, 'rgba(255,255,255,0.22)');
    depthGrad.addColorStop(0.28, 'rgba(255,255,255,0.0)');
    depthGrad.addColorStop(1.0, 'rgba(8,25,52,0.14)');
    ctx.fillStyle = depthGrad;
    ctx.fillRect(0, 0, w, h);
    bundle.sideTex.needsUpdate = true;

    // 2. Smooth radial meniscus gradient expanding across liquid top surface
    var mctx = bundle.menCanvas.getContext('2d');
    var mw = bundle.menCanvas.width, mh = bundle.menCanvas.height;
    mctx.fillStyle = rgbaStr(botCol, 1);
    mctx.fillRect(0, 0, mw, mh);

    var r = mw * (0.20 + 0.52 * Math.min(1, u * 1.25));
    var radGrad = mctx.createRadialGradient(mw * 0.5, mh * 0.5, 0, mw * 0.5, mh * 0.5, r);
    radGrad.addColorStop(0.0, rgbaStr(topCol, 1));
    radGrad.addColorStop(0.65, rgbaStr(midCol, 0.92));
    radGrad.addColorStop(1.0, rgbaStr(botCol, 0.0));
    mctx.fillStyle = radGrad;
    mctx.fillRect(0, 0, mw, mh);

    var rimGrad = mctx.createRadialGradient(mw * 0.5, mh * 0.5, mw * 0.25, mw * 0.5, mh * 0.5, mw * 0.5);
    rimGrad.addColorStop(0.0, 'rgba(255,255,255,0)');
    rimGrad.addColorStop(0.84, 'rgba(255,255,255,0.16)');
    rimGrad.addColorStop(1.0, 'rgba(255,255,255,0.44)');
    mctx.fillStyle = rimGrad;
    mctx.fillRect(0, 0, mw, mh);
    bundle.menTex.needsUpdate = true;
  }

  function makeLabelCanvasTexture(topText, subText, bandHex) {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);

    var cx = 128;
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    LAB.roundRect(ctx, cx - 86, 86, 172, 76, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,33,71,0.30)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = bandHex || '#002147';
    ctx.fillRect(cx - 86, 86, 172, 12);

    ctx.fillStyle = '#002147';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillText(topText, cx, 122);
    if (subText) {
      ctx.fillStyle = '#5a6b84';
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.fillText(subText, cx, 146);
    }

    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    return tex;
  }

  function makeBeakerScaleTexture(labelText, subText) {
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
      { y: 56, txt: '200 mL' },
      { y: 100, txt: '150 mL' },
      { y: 144, txt: '100 mL' },
      { y: 188, txt: '50 mL' }
    ].forEach(function (m) {
      ctx.beginPath();
      ctx.moveTo(frontX + 66, m.y);
      ctx.lineTo(frontX + 94, m.y);
      ctx.stroke();
      ctx.fillText(m.txt, frontX + 100, m.y);
    });

    if (labelText) {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      LAB.roundRect(ctx, frontX - 96, 102, 152, 54, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,33,71,0.34)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#002147';
      ctx.textAlign = 'center';
      ctx.font = '800 17px system-ui, sans-serif';
      ctx.fillText(labelText, frontX - 20, 122);
      if (subText) {
        ctx.fillStyle = '#5a6b84';
        ctx.font = '700 12.5px system-ui, sans-serif';
        ctx.fillText(subText, frontX - 20, 142);
      }
    }

    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    return tex;
  }

  function makeCenteredWrapLabelTexture(topText, subText, bandHex) {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 192;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 192);

    var cx = 256;
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    LAB.roundRect(ctx, cx - 108, 42, 216, 108, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(15,39,68,0.42)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = bandHex || '#0f2744';
    ctx.fillRect(cx - 108, 42, 216, 16);

    ctx.fillStyle = '#0f2744';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 22px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(topText, cx, 92);
    if (subText) {
      ctx.fillStyle = '#475569';
      ctx.font = '700 16px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(subText, cx, 124);
    }

    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.anisotropy = 4;
    return tex;
  }

  function makeStationPlaqueTexture(title, subText, accentHex) {
    var c = document.createElement('canvas');
    c.width = 640; c.height = 152;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#0f2744';
    ctx.fillRect(0, 0, 640, 152);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 628, 140);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 42px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(title, 320, 56);
    ctx.fillStyle = accentHex;
    ctx.font = '700 25px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(subText, 320, 110);
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.anisotropy = 4;
    return tex;
  }

  function buildStationPlaque(x, z, w, title, subText, accentHex) {
    var stand = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.54, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0b1c32, roughness: 0.55, metalness: 0.12 })
    );
    stand.position.set(x, 0.22, z);
    stand.rotation.x = -0.68;
    stand.castShadow = true;
    stand.receiveShadow = true;

    var face = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 0.08, 0.48),
      new THREE.MeshStandardMaterial({
        map: makeStationPlaqueTexture(title, subText, accentHex),
        roughness: 0.35
      })
    );
    face.position.set(0, 0, 0.044);
    stand.add(face);
    return stand;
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

  function buildErlenmeyerFlask(baseR, neckR, shoulderY, totalH) {
    var g = new THREE.Group();
    // Lift outer glass bottom cleanly by 0.018 above tabletop (y = 0) so coplanar wood/glass Z-fighting never occurs
    var pts = [
      new THREE.Vector2(0.0, 0.018),
      new THREE.Vector2(baseR - 0.08, 0.018),
      new THREE.Vector2(baseR, 0.12),
      new THREE.Vector2(neckR, shoulderY),
      new THREE.Vector2(neckR, totalH - 0.05),
      new THREE.Vector2(neckR + 0.055, totalH),
      new THREE.Vector2(neckR - 0.025, totalH),
      new THREE.Vector2(neckR - 0.04, totalH - 0.05),
      new THREE.Vector2(neckR - 0.04, shoulderY - 0.02),
      new THREE.Vector2(baseR - 0.055, 0.12),
      new THREE.Vector2(baseR - 0.12, 0.075),
      new THREE.Vector2(0.0, 0.075)
    ];
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4faff,
      roughness: 0.07,
      metalness: 0.12,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    var body = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), glassMat);
    body.castShadow = true;
    body.renderOrder = 4;
    g.add(body);

    var rim = new THREE.Mesh(
      new THREE.TorusGeometry(neckR + 0.015, 0.02, 10, 32),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15, metalness: 0.22, transparent: true, opacity: 0.56 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = totalH - 0.005;
    rim.renderOrder = 5;
    g.add(rim);
    return g;
  }

  /* ───────────────────────── TAB 1: VINEGAR + BAKING SODA ───────────────────────── */
  function buildGasScene() {
    var g = new THREE.Group();

    // Interactive click target group (Erlenmeyer flask + rubber balloon)
    var clickTarget = new THREE.Group();
    g.add(clickTarget);

    // 1. Erlenmeyer Conical Flask at (0, 0, 0): baseR 1.05, neckR 0.28, shoulderY 1.78, totalH 2.38
    var flask = buildErlenmeyerFlask(1.05, 0.28, 1.78, 2.38);
    clickTarget.add(flask);

    // Translucent conical vinegar liquid inside flask (y = 0.06..0.82)
    var vinBundle = makeLiquidGradientTextures('#ebe6d2', '#f7f8fb');
    var vinTopR = 1.05 + (0.28 - 1.05) * ((0.82 - 0.12) / (1.78 - 0.12)) - 0.06;
    var vinBotR = 0.96;
    var vinMat = new THREE.MeshStandardMaterial({
      map: vinBundle.sideTex,
      roughness: 0.14,
      metalness: 0.04,
      transparent: true,
      opacity: 0.56,
      depthWrite: false
    });
    var vinMesh = new THREE.Mesh(new THREE.CylinderGeometry(vinTopR, vinBotR, 0.76, 36, 1, true), vinMat);
    vinMesh.position.y = 0.06 + 0.38;
    vinMesh.renderOrder = 2;
    clickTarget.add(vinMesh);

    var vinMenMat = new THREE.MeshStandardMaterial({
      map: vinBundle.menTex,
      roughness: 0.10,
      metalness: 0.06,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var vinMen = new THREE.Mesh(new THREE.CircleGeometry(vinTopR, 36), vinMenMat);
    vinMen.rotation.x = -Math.PI / 2;
    vinMen.position.y = 0.82;
    vinMen.renderOrder = 3;
    clickTarget.add(vinMen);

    // 2. Rising Effervescent CO₂ Foam Layer inside flask
    var foamGroup = new THREE.Group();
    foamGroup.position.y = 0.83;
    foamGroup.visible = false;
    clickTarget.add(foamGroup);

    var foamMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0.02, transparent: true, opacity: 0.92 });
    var foamDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 0.18, 28), foamMat);
    foamDisc.position.y = 0.09;
    foamGroup.add(foamDisc);

    var randG = seeded(705201);
    for (var fi = 0; fi < 22; fi++) {
      var fa = randG() * Math.PI * 2;
      var fr = Math.sqrt(randG()) * 0.54;
      var fs = 0.08 + randG() * 0.09;
      var fBall = new THREE.Mesh(new THREE.SphereGeometry(fs, 10, 8), foamMat);
      fBall.position.set(Math.cos(fa) * fr, 0.12 + randG() * 0.14, Math.sin(fa) * fr);
      foamGroup.add(fBall);
    }

    // 3. Effervescent CO₂ Bubbles rising through vinegar & foam (42 bubbles)
    var bubbles = [];
    var bGeo = new THREE.SphereGeometry(0.032, 10, 8);
    var bMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, transparent: true, opacity: 0.78 });
    for (var bi = 0; bi < 42; bi++) {
      var bm = new THREE.Mesh(bGeo, bMat);
      bm.visible = false;
      var ba = randG() * Math.PI * 2;
      var br = Math.sqrt(randG()) * 0.62;
      bm.userData = {
        angle: ba,
        rad: br,
        t: randG(),
        speed: 0.9 + randG() * 1.1,
        sc: 0.5 + randG() * 1.0
      };
      clickTarget.add(bm);
      bubbles.push(bm);
    }

    // 4. Falling White Baking Soda Powder Grains dropping from balloon into flask (24 grains)
    var powderGrains = [];
    var pGeo = new THREE.SphereGeometry(0.032, 8, 6);
    var pMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
    for (var pi = 0; pi < 24; pi++) {
      var pm = new THREE.Mesh(pGeo, pMat);
      pm.visible = false;
      pm.userData = {
        delay: (pi / 24) * 0.55,
        dx: (randG() - 0.5) * 0.14,
        dz: (randG() - 0.5) * 0.14
      };
      clickTarget.add(pm);
      powderGrains.push(pm);
    }

    // 5. Rubber Balloon fitted over flask neck mouth (y = 2.38)
    var balloonCollarMat = new THREE.MeshStandardMaterial({ color: 0xdc2648, roughness: 0.36, metalness: 0.05 });
    var collar = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.31, 0.22, 28), balloonCollarMat);
    collar.position.y = 2.33;
    clickTarget.add(collar);

    var collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.315, 0.034, 12, 28), balloonCollarMat);
    collarRing.rotation.x = Math.PI / 2;
    collarRing.position.y = 2.24;
    clickTarget.add(collarRing);

    // Balloon pivot at top of collar (y = 2.43) so it droops naturally when deflated and inflates cleanly upward
    var balloonPivot = new THREE.Group();
    balloonPivot.position.set(0, 2.43, 0);
    clickTarget.add(balloonPivot);

    // Teardrop balloon profile via LatheGeometry (base at y = 0, top at y = 1.95, max radius ~0.88)
    var bPts = [
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.22, 0.12),
      new THREE.Vector2(0.42, 0.36),
      new THREE.Vector2(0.72, 0.74),
      new THREE.Vector2(0.88, 1.12),
      new THREE.Vector2(0.85, 1.48),
      new THREE.Vector2(0.62, 1.78),
      new THREE.Vector2(0.28, 1.94),
      new THREE.Vector2(0.0,  1.98)
    ];
    var balloonMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      emissive: 0x4c0519,
      emissiveIntensity: 0.06,
      roughness: 0.28,
      metalness: 0.04,
      transparent: true,
      opacity: 0.94
    });
    var balloonMesh = new THREE.Mesh(new THREE.LatheGeometry(bPts, 36), balloonMat);
    balloonMesh.castShadow = true;
    balloonPivot.add(balloonMesh);

    // Hover ring around flask mouth when hovering interactive balloon/flask
    var hoverRingMat = new THREE.MeshBasicMaterial({ color: 0xffc20e, transparent: true, opacity: 0 });
    var hoverRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.025, 10, 32), hoverRingMat);
    hoverRing.rotation.x = Math.PI / 2;
    hoverRing.position.y = 2.42;
    g.add(hoverRing);

    // 6. Clean Context Props on Bench: Left Porcelain Dish of Baking Soda + Right Vinegar Reagent Bottle
    var ceramicMat = new THREE.MeshStandardMaterial({
      map: texCeramic.albedo,
      bumpMap: texCeramic.bump,
      bumpScale: 0.004,
      color: 0xffffff,
      roughness: 0.24,
      metalness: 0.04
    });
    var dishPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.50, 0.0),
      new THREE.Vector2(0.68, 0.14),
      new THREE.Vector2(0.62, 0.16),
      new THREE.Vector2(0.44, 0.05),
      new THREE.Vector2(0.0, 0.05)
    ];
    var sodaDish = new THREE.Group();
    sodaDish.position.set(-2.25, 0.012, 0.35);
    g.add(sodaDish);
    var dishMesh = new THREE.Mesh(new THREE.LatheGeometry(dishPts, 32), ceramicMat);
    dishMesh.castShadow = true;
    dishMesh.receiveShadow = true;
    sodaDish.add(dishMesh);
    var sodaPile = new THREE.Mesh(new THREE.ConeGeometry(0.40, 0.24, 22), pMat);
    sodaPile.position.y = 0.16;
    sodaDish.add(sodaPile);

    // Right Vinegar Reagent Bottle (x = 2.30, z = -0.35)
    var vBot = new THREE.Group();
    vBot.position.set(2.30, 0.016, -0.35);
    g.add(vBot);
    var vGlass = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, roughness: 0.09, metalness: 0.12, transparent: true, opacity: 0.42, depthWrite: false });
    var vPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.48, 0.0),
      new THREE.Vector2(0.50, 0.06),
      new THREE.Vector2(0.50, 1.18),
      new THREE.Vector2(0.20, 1.46),
      new THREE.Vector2(0.20, 1.72),
      new THREE.Vector2(0.23, 1.76),
      new THREE.Vector2(0.16, 1.76)
    ];
    var vBody = new THREE.Mesh(new THREE.LatheGeometry(vPts, 28), vGlass);
    vBody.castShadow = true;
    vBody.renderOrder = 4;
    vBot.add(vBody);
    var vFill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.92, 24),
      new THREE.MeshStandardMaterial({ color: 0xebe5cc, roughness: 0.15, transparent: true, opacity: 0.56 })
    );
    vFill.position.y = 0.50;
    vBot.add(vFill);
    var vCap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.20, 20), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 }));
    vCap.position.y = 1.82;
    vBot.add(vCap);
    var vLbl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.506, 0.506, 0.88, 28, 1, true),
      new THREE.MeshBasicMaterial({ map: makeLabelCanvasTexture('VINEGAR', 'ACETIC ACID', '#dc2626'), transparent: true, depthWrite: false })
    );
    vLbl.position.y = 0.64;
    vLbl.renderOrder = 5;
    vBot.add(vLbl);

    gasObjs = {
      clickTarget: clickTarget,
      vinBundle: vinBundle,
      foamGroup: foamGroup,
      bubbles: bubbles,
      powderGrains: powderGrains,
      balloonPivot: balloonPivot,
      balloonMesh: balloonMesh,
      balloonMat: balloonMat,
      hoverRingMat: hoverRingMat
    };

    return g;
  }

  /* ───────────────────────── TAB 2: LIME WATER CO₂ TEST ───────────────────────── */
  function buildLimeScene() {
    var g = new THREE.Group();

    var leftX = -1.65;
    var rightX = 1.48;

    // 1. Left Conical Reaction Flask at (leftX, 0, 0)
    var flask = buildErlenmeyerFlask(0.92, 0.26, 1.56, 2.12);
    flask.position.x = leftX;
    g.add(flask);

    // Conical wrap-around lab label directly on the reaction flask facing the viewer (+Z)
    var flaskLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.375, 0.595, 0.48, 36, 1, true),
      new THREE.MeshBasicMaterial({
        map: makeCenteredWrapLabelTexture('CO₂ FLASK', 'Vinegar + Soda', '#f59e0b'),
        transparent: true,
        depthWrite: false
      })
    );
    flaskLabel.position.set(leftX, 1.12, 0);
    flaskLabel.rotation.y = Math.PI;
    flaskLabel.renderOrder = 6;
    g.add(flaskLabel);

    // Acid + baking soda mixture inside left flask (sits cleanly above inner glass floor y = 0.075)
    var leftLiqBundle = makeLiquidGradientTextures('#e8e4d0', '#f4f6f8');
    var leftTopR = 0.92 + (0.26 - 0.92) * ((0.70 - 0.12) / (1.56 - 0.12)) - 0.055;
    var leftLiq = new THREE.Mesh(
      new THREE.CylinderGeometry(leftTopR, 0.82, 0.60, 32),
      new THREE.MeshStandardMaterial({ map: leftLiqBundle.sideTex, roughness: 0.16, transparent: true, opacity: 0.58, depthWrite: false })
    );
    leftLiq.position.set(leftX, 0.40, 0);
    leftLiq.renderOrder = 2;
    g.add(leftLiq);

    // Left flask fizz foam & bubbles
    var leftFoam = new THREE.Mesh(
      new THREE.CylinderGeometry(leftTopR - 0.04, leftTopR + 0.02, 0.12, 26),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65, transparent: true, opacity: 0.0, depthWrite: false })
    );
    leftFoam.position.set(leftX, 0.74, 0);
    leftFoam.renderOrder = 3;
    g.add(leftFoam);

    var leftBubbles = [];
    var lbGeo = new THREE.SphereGeometry(0.028, 10, 8);
    var lbMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.78 });
    var randL = seeded(705202);
    for (var lbi = 0; lbi < 22; lbi++) {
      var lbm = new THREE.Mesh(lbGeo, lbMat);
      lbm.visible = false;
      var a = randL() * Math.PI * 2;
      var r = Math.sqrt(randL()) * 0.48;
      lbm.userData = { x: leftX + Math.cos(a) * r, z: Math.sin(a) * r, t: randL(), speed: 1.0 + randL() * 0.9 };
      g.add(lbm);
      leftBubbles.push(lbm);
    }

    // Black Rubber Stopper sealing left flask mouth (y = 1.98..2.26)
    var stopper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.22, 0.28, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.75, metalness: 0.04 })
    );
    stopper.position.set(leftX, 2.12, 0);
    stopper.castShadow = true;
    g.add(stopper);

    // 2. Clean Arched Glass Delivery Tube (CatmullRomCurve3 from left flask into right lime water)
    var tubePts = [
      new THREE.Vector3(leftX, 1.86, 0),
      new THREE.Vector3(leftX, 2.68, 0),
      new THREE.Vector3(leftX + 0.18, 3.16, 0),
      new THREE.Vector3(-0.08, 3.26, 0),
      new THREE.Vector3(rightX - 0.18, 3.16, 0),
      new THREE.Vector3(rightX, 2.68, 0),
      new THREE.Vector3(rightX, 0.56, 0)
    ];
    var tubeCurve = new THREE.CatmullRomCurve3(tubePts);
    var tubeMat = new THREE.MeshStandardMaterial({
      color: 0xe8f5ff,
      roughness: 0.08,
      metalness: 0.16,
      transparent: true,
      opacity: 0.52,
      depthWrite: false
    });
    var deliveryTube = new THREE.Mesh(new THREE.TubeGeometry(tubeCurve, 64, 0.052, 14, false), tubeMat);
    deliveryTube.castShadow = true;
    deliveryTube.renderOrder = 5;
    g.add(deliveryTube);

    // CO₂ gas stream bubbles traveling smoothly along the arched delivery tube
    var tubeGasDots = [];
    var tDotGeo = new THREE.SphereGeometry(0.036, 10, 8);
    var tDotMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xbae6fd, emissiveIntensity: 0.35, transparent: true, opacity: 0.88 });
    for (var ti = 0; ti < 18; ti++) {
      var td = new THREE.Mesh(tDotGeo, tDotMat);
      td.visible = false;
      td.userData = { u: ti / 18 };
      g.add(td);
      tubeGasDots.push(td);
    }

    // 3. Right Wooden Test-Tube Stand at (rightX, 0, 0)
    var standWoodMat = new THREE.MeshStandardMaterial({
      map: texWood.albedo,
      color: 0xd9b998,
      roughness: 0.66,
      metalness: 0.03
    });
    var stBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.12, 1.05), standWoodMat);
    stBase.position.set(rightX, 0.06, 0);
    stBase.castShadow = true;
    stBase.receiveShadow = true;
    g.add(stBase);

    // Two side wooden pillars
    [-0.72, 0.72].forEach(function (dx) {
      var pil = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.56, 0.24), standWoodMat);
      pil.position.set(rightX + dx, 0.12 + 0.78, 0);
      pil.castShadow = true;
      pil.receiveShadow = true;
      g.add(pil);
    });

    // Upper support rail with circular ring collar around test tube (y = 1.62)
    var railL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.26), standWoodMat);
    railL.position.set(rightX - 0.52, 1.62, 0);
    g.add(railL);
    var railR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.26), standWoodMat);
    railR.position.set(rightX + 0.52, 1.62, 0);
    g.add(railR);
    var collarHold = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.048, 12, 32), standWoodMat);
    collarHold.rotation.x = Math.PI / 2;
    collarHold.position.set(rightX, 1.62, 0);
    collarHold.castShadow = true;
    g.add(collarHold);

    // Small wooden cradle disc directly under test tube rounded bottom
    var cradle = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.08, 24), standWoodMat);
    cradle.position.set(rightX, 0.16, 0);
    g.add(cradle);

    // 4. Right Clear Glass Test Tube of Lime Water (x = rightX, rounded bottom y = 0.22, rim y = 2.48)
    var ttPts = [];
    for (var k = 0; k <= 10; k++) {
      var ang = -Math.PI / 2 + (k / 10) * (Math.PI / 2);
      ttPts.push(new THREE.Vector2(Math.cos(ang) * 0.32, 0.54 + Math.sin(ang) * 0.32));
    }
    ttPts.push(new THREE.Vector2(0.32, 2.44));
    ttPts.push(new THREE.Vector2(0.36, 2.48));
    ttPts.push(new THREE.Vector2(0.30, 2.48));
    ttPts.push(new THREE.Vector2(0.285, 2.44));
    ttPts.push(new THREE.Vector2(0.285, 0.54));
    for (var k2 = 10; k2 >= 0; k2--) {
      var ang2 = -Math.PI / 2 + (k2 / 10) * (Math.PI / 2);
      ttPts.push(new THREE.Vector2(Math.cos(ang2) * 0.285, 0.54 + Math.sin(ang2) * 0.285));
    }
    var ttGlassMat = new THREE.MeshStandardMaterial({
      color: 0xf4faff,
      roughness: 0.07,
      metalness: 0.14,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var testTube = new THREE.Mesh(new THREE.LatheGeometry(ttPts, 36), ttGlassMat);
    testTube.position.x = rightX;
    testTube.castShadow = true;
    testTube.renderOrder = 4;
    g.add(testTube);

    // Crisp wrap-around lab label on the upper glass of the test tube (clear of milky lime water below!)
    var tubeLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.326, 0.326, 0.44, 36, 1, true),
      new THREE.MeshBasicMaterial({
        map: makeCenteredWrapLabelTexture('LIME WATER', 'Ca(OH)₂', '#0284c7'),
        transparent: true,
        depthWrite: false
      })
    );
    tubeLabel.position.set(rightX, 2.08, 0);
    tubeLabel.rotation.y = Math.PI;
    tubeLabel.renderOrder = 6;
    g.add(tubeLabel);

    // Crisp angled tabletop nameplate plaques right in front of both the flask and test-tube stand (zero overlap!)
    g.add(buildStationPlaque(leftX,  1.34, 2.22, 'CONICAL FLASK', 'VINEGAR + BAKING SODA', '#f59e0b'));
    g.add(buildStationPlaque(rightX, 1.34, 2.08, 'TEST TUBE',     'LIME WATER · Ca(OH)₂',  '#38bdf8'));

    // Lime Water Liquid inside Test Tube: Crystal Clear -> Dense Opaque Milky White CaCO₃
    var limeBundle = makeLiquidGradientTextures('#b9e1fa', '#ffffff', '#e8f1f8');
    var limeCylMat = new THREE.MeshStandardMaterial({
      map: limeBundle.sideTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.0,
      roughness: 0.24,
      metalness: 0.02,
      transparent: true,
      opacity: 0.26,
      depthWrite: false
    });
    var limeMenMat = new THREE.MeshStandardMaterial({
      map: limeBundle.menTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.0,
      roughness: 0.18,
      metalness: 0.03,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    // Rounded bottom hemisphere + upper cylinder for seamless test-tube fill (y = 0.26..1.72)
    var limeBot = new THREE.Mesh(
      new THREE.SphereGeometry(0.275, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      limeCylMat
    );
    limeBot.position.set(rightX, 0.54, 0);
    limeBot.renderOrder = 2;
    g.add(limeBot);

    var limeCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 1.18, 32, 1, true), limeCylMat);
    limeCyl.position.set(rightX, 0.54 + 0.59, 0);
    limeCyl.renderOrder = 2;
    g.add(limeCyl);

    // Inner milky chalk cloud core that thickens dramatically so milky CaCO₃ is unmistakably opaque
    var milkyCoreMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xf4f7fb,
      emissiveIntensity: 0.28,
      roughness: 0.72,
      metalness: 0.0,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    var milkyCore = new THREE.Mesh(new THREE.CylinderGeometry(0.258, 0.258, 1.16, 28), milkyCoreMat);
    milkyCore.position.set(rightX, 0.54 + 0.58, 0);
    milkyCore.renderOrder = 2;
    g.add(milkyCore);

    var milkyBotCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.258, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      milkyCoreMat
    );
    milkyBotCore.position.set(rightX, 0.54, 0);
    milkyBotCore.renderOrder = 2;
    g.add(milkyBotCore);

    var limeMen = new THREE.Mesh(new THREE.CircleGeometry(0.275, 32), limeMenMat);
    limeMen.rotation.x = -Math.PI / 2;
    limeMen.position.set(rightX, 1.72, 0);
    limeMen.renderOrder = 3;
    g.add(limeMen);

    // Rising CO₂ bubbles inside lime water emerging from delivery tube tip (rightX, 0.56, 0)
    var rightBubbles = [];
    for (var rbi = 0; rbi < 20; rbi++) {
      var rbm = new THREE.Mesh(lbGeo, lbMat);
      rbm.visible = false;
      var ra = randL() * Math.PI * 2;
      var rr = 0.04 + randL() * 0.16;
      rbm.userData = { dx: Math.cos(ra) * rr, dz: Math.sin(ra) * rr, t: randL(), speed: 0.95 + randL() * 0.75 };
      g.add(rbm);
      rightBubbles.push(rbm);
    }

    // Swirling dense white CaCO₃ precipitate clouds inside lime water
    var pptSpecks = [];
    var pptMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.25,
      roughness: 0.75,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    var pptGeo = new THREE.SphereGeometry(0.056, 10, 8);
    for (var ppi = 0; ppi < 28; ppi++) {
      var ppm = new THREE.Mesh(pptGeo, pptMat);
      var pa = randL() * Math.PI * 2;
      var pr = Math.sqrt(randL()) * 0.19;
      ppm.position.set(rightX + Math.cos(pa) * pr, 0.45 + randL() * 1.18, Math.sin(pa) * pr);
      ppm.userData = { baseY: ppm.position.y, ang: pa, rad: pr, spd: 0.8 + randL() * 1.1 };
      ppm.renderOrder = 3;
      g.add(ppm);
      pptSpecks.push(ppm);
    }

    limeObjs = {
      rightX: rightX,
      leftFoam: leftFoam,
      leftBubbles: leftBubbles,
      tubeCurve: tubeCurve,
      tubeGasDots: tubeGasDots,
      limeBundle: limeBundle,
      limeCylMat: limeCylMat,
      limeMenMat: limeMenMat,
      milkyCoreMat: milkyCoreMat,
      rightBubbles: rightBubbles,
      pptMat: pptMat,
      pptSpecks: pptSpecks
    };

    return g;
  }

  /* ───────────────────────── TAB 3: COPPER SULFATE + IRON ───────────────────────── */
  function buildIronNail(isTestNail) {
    // Detailed 3D metallic iron nail (tip at y = 0, flat circular head at y = 1.28)
    var pts = [
      new THREE.Vector2(0.0,   0.0),    // sharp tip
      new THREE.Vector2(0.048, 0.18),   // tapered point
      new THREE.Vector2(0.052, 1.20),   // straight shaft
      new THREE.Vector2(0.135, 1.22),   // head underside
      new THREE.Vector2(0.135, 1.28),   // head rim
      new THREE.Vector2(0.0,   1.28)    // head center
    ];
    var geo = new THREE.LatheGeometry(pts, 28);

    // Dynamic CanvasTexture so the submerged lower ~80% smoothly acquires reddish-brown metallic copper deposit!
    var c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);

    var mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.28,
      metalness: 0.78
    });
    var mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    paintNailTexture(c, tex, 0);
    return { mesh: mesh, canvas: c, tex: tex, mat: mat };
  }

  function paintNailTexture(canvas, tex, copperAmt) {
    var ctx = canvas.getContext('2d');
    var w = canvas.width, h = canvas.height;
    var u = LAB.clamp(copperAmt, 0, 1);

    // Base shiny brushed silver-grey iron across entire nail
    var ironGrad = ctx.createLinearGradient(0, 0, w, 0);
    ironGrad.addColorStop(0.0, '#aeb8c4');
    ironGrad.addColorStop(0.35, '#d6dee8');
    ironGrad.addColorStop(0.7, '#99a6b5');
    ironGrad.addColorStop(1.0, '#b5c0cc');
    ctx.fillStyle = ironGrad;
    ctx.fillRect(0, 0, w, h);

    // LatheGeometry UV.y runs 0 (tip, bottom of canvas in Three.js -> y = h in 2D canvas) to 1 (head -> y = 0 in 2D canvas)
    // Submerged portion corresponds to UV.y from 0.0 to 0.78 => 2D canvas y from 0.22*h down to h
    if (u > 0.01) {
      var subTopY = Math.round(h * 0.24);
      var cuGrad = ctx.createLinearGradient(0, subTopY - 12, 0, h);
      cuGrad.addColorStop(0.0, 'rgba(176, 78, 36, 0)');
      cuGrad.addColorStop(0.09, 'rgba(184, 82, 38, ' + (0.94 * u).toFixed(3) + ')');
      cuGrad.addColorStop(0.55, 'rgba(164, 66, 28, ' + (0.98 * u).toFixed(3) + ')');
      cuGrad.addColorStop(1.0, 'rgba(138, 52, 20, ' + (0.98 * u).toFixed(3) + ')');
      ctx.fillStyle = cuGrad;
      ctx.fillRect(0, subTopY - 12, w, h - subTopY + 12);

      // Subtle metallic granular copper deposit speckles for realism
      var rand = seeded(705203);
      for (var i = 0; i < 180; i++) {
        var sx = rand() * w;
        var sy = subTopY + rand() * (h - subTopY);
        ctx.fillStyle = rand() > 0.45
          ? 'rgba(218, 118, 62, ' + (0.34 * u).toFixed(3) + ')'
          : 'rgba(104, 34, 12, ' + (0.32 * u).toFixed(3) + ')';
        ctx.fillRect(sx, sy, 3 + rand() * 4, 2 + rand() * 3);
      }
    }
    tex.needsUpdate = true;
  }

  function buildCopperScene() {
    var g = new THREE.Group();

    var beakerX = -0.52;
    var dishX = 2.02;

    // 1. Glass Beaker of Blue Copper Sulfate (CuSO₄) Solution at (beakerX, 0, 0)
    // Lift outer bottom to y = 0.020 above table (y = 0) and use single-sided closed-shell LatheGeometry
    // with generous floor thickness (0.020 -> 0.095) so coplanar table/beaker Z-fighting is completely eliminated!
    var bPts = [
      new THREE.Vector2(0.0, 0.020),
      new THREE.Vector2(0.86, 0.020),
      new THREE.Vector2(0.92, 0.075),
      new THREE.Vector2(0.92, 2.20),
      new THREE.Vector2(0.98, 2.26),
      new THREE.Vector2(0.89, 2.26),
      new THREE.Vector2(0.87, 2.20),
      new THREE.Vector2(0.87, 0.095),
      new THREE.Vector2(0.0, 0.095)
    ];
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4faff,
      roughness: 0.07,
      metalness: 0.12,
      transparent: true,
      opacity: 0.30,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    var beakerBody = new THREE.Mesh(new THREE.LatheGeometry(bPts, 40), glassMat);
    beakerBody.position.x = beakerX;
    beakerBody.castShadow = true;
    beakerBody.renderOrder = 4;
    g.add(beakerBody);

    var rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.94, 0.022, 12, 40),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.14, metalness: 0.2, transparent: true, opacity: 0.56 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(beakerX, 2.255, 0);
    rim.renderOrder = 5;
    g.add(rim);

    var decal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.926, 0.926, 1.88, 36, 1, true),
      new THREE.MeshBasicMaterial({ map: makeBeakerScaleTexture('CuSO₄', 'SOLUTION'), transparent: true, depthWrite: false, side: THREE.DoubleSide })
    );
    decal.position.set(beakerX, 1.08, 0);
    decal.renderOrder = 6;
    g.add(decal);

    // Smooth Linear + Radial Meniscus Gradient Liquid: Bright Blue (#1374e2) -> Turquoise (#2ea6a8) -> Pale Green (#94cf8a)
    var cuBundle = makeLiquidGradientTextures('#1374e2', '#94cf8a', '#2ea8a0');
    var liqCylMat = new THREE.MeshStandardMaterial({
      map: cuBundle.sideTex,
      roughness: 0.14,
      metalness: 0.05,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    var liqMenMat = new THREE.MeshStandardMaterial({
      map: cuBundle.menTex,
      roughness: 0.10,
      metalness: 0.08,
      transparent: true,
      opacity: 0.80,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var liqCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.855, 0.855, 1.44, 36, 1, true), liqCylMat);
    liqCyl.position.set(beakerX, 0.112 + 0.72, 0);
    liqCyl.renderOrder = 2;
    g.add(liqCyl);

    var liqMen = new THREE.Mesh(new THREE.CircleGeometry(0.855, 36), liqMenMat);
    liqMen.rotation.x = -Math.PI / 2;
    liqMen.position.set(beakerX, 1.552, 0);
    liqMen.renderOrder = 3;
    g.add(liqMen);

    // 2. Glass Suspension Rod resting cleanly across top rim of beaker (y = 2.305)
    var rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 2.38, 16),
      new THREE.MeshStandardMaterial({ color: 0xe8f5ff, roughness: 0.06, metalness: 0.16, transparent: true, opacity: 0.74 })
    );
    rod.rotation.z = Math.PI / 2;
    rod.position.set(beakerX, 2.305, 0);
    rod.castShadow = true;
    g.add(rod);

    // Wrapped cotton knot around center of glass rod
    var threadMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.88 });
    var knot = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 10, 20), threadMat);
    knot.rotation.y = Math.PI / 2;
    knot.position.set(beakerX, 2.305, 0);
    g.add(knot);

    // Dynamic vertical cotton thread connecting glass rod (y = 2.305) to suspended nail head
    var threadMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1.0, 10), threadMat);
    threadMesh.position.set(beakerX, 1.95, 0);
    g.add(threadMesh);

    // 3. Test Iron Nail suspended on thread (tip at nailY, head at nailY + 1.28)
    var testNail = buildIronNail(true);
    testNail.mesh.position.set(beakerX, 1.72, 0);
    testNail.mesh.renderOrder = 1;
    g.add(testNail.mesh);

    // 4. Right Glazed Porcelain Dish with Clean Reference Iron Nail for side-by-side comparison!
    var ceramicMat = new THREE.MeshStandardMaterial({
      map: texCeramic.albedo,
      bumpMap: texCeramic.bump,
      bumpScale: 0.005,
      color: 0xffffff,
      roughness: 0.22,
      metalness: 0.04
    });
    var dishPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.68, 0.0),
      new THREE.Vector2(0.92, 0.14),
      new THREE.Vector2(0.86, 0.16),
      new THREE.Vector2(0.62, 0.05),
      new THREE.Vector2(0.0, 0.05)
    ];
    var refDish = new THREE.Mesh(new THREE.LatheGeometry(dishPts, 36), ceramicMat);
    refDish.position.set(dishX, 0.012, 0.20);
    refDish.castShadow = true;
    refDish.receiveShadow = true;
    g.add(refDish);

    // Clean Reference Iron Nail lying horizontally on the porcelain dish
    var refNail = buildIronNail(false);
    refNail.mesh.rotation.z = Math.PI / 2;
    refNail.mesh.rotation.y = 0.22;
    refNail.mesh.position.set(dishX + 0.62, 0.115, 0.20);
    g.add(refNail.mesh);

    // Subtle tiny copper-ion shimmer sparkles around submerged nail while reacting
    var ionSparkles = [];
    var spGeo = new THREE.SphereGeometry(0.022, 8, 6);
    var spMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.65 });
    var randCu = seeded(705204);
    for (var si = 0; si < 16; si++) {
      var sm = new THREE.Mesh(spGeo, spMat);
      sm.visible = false;
      sm.userData = { angle: randCu() * Math.PI * 2, y: 0.42 + randCu() * 0.96, t: randCu(), speed: 0.8 + randCu() * 0.7 };
      g.add(sm);
      ionSparkles.push(sm);
    }

    cuObjs = {
      beakerX: beakerX,
      cuBundle: cuBundle,
      liqCylMat: liqCylMat,
      liqMenMat: liqMenMat,
      threadMesh: threadMesh,
      testNail: testNail,
      ionSparkles: ionSparkles
    };

    return g;
  }

  /* ───────────────────────── Init Shared 3D Renderer & Controls ───────────────────────── */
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

    camera = new THREE.PerspectiveCamera(36, 1.4, 0.5, 60);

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

    texWood = loadTexturePair('textures/wood-albedo.jpg', makeFallbackWood, 2, 1);
    texCeramic = loadTexturePair('textures/ceramic-albedo.jpg', makeFallbackCeramic, 1, 1);
    texWall = loadTexturePair('textures/wall-albedo.jpg', makeFallbackWall, 3, 2);

    scene.add(buildStudioBackdrop(texWall));
    scene.add(buildWoodenTable(texWood));

    gasGroup = buildGasScene();
    limeGroup = buildLimeScene();
    copperGroup = buildCopperScene();
    limeGroup.visible = false;
    copperGroup.visible = false;

    scene.add(gasGroup);
    scene.add(limeGroup);
    scene.add(copperGroup);

    wirePointerControls();
    LAB.$('btn-reset-view').addEventListener('click', function () {
      var d = TAB_CAMS[activeTab] || TAB_CAMS.gas;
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

  function hitGasFlask(clientX, clientY) {
    if (activeTab !== 'gas' || !gasObjs.clickTarget) return false;
    var r = canvas3d.getBoundingClientRect();
    pointerNdc.x = ((clientX - r.left) / r.width) * 2 - 1;
    pointerNdc.y = -((clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    var hits = raycaster.intersectObject(gasObjs.clickTarget, true);
    return hits.length > 0;
  }

  function wirePointerControls() {
    canvas3d.addEventListener('pointerdown', function (ev) {
      activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      try { canvas3d.setPointerCapture(ev.pointerId); } catch (e) {}
      var ids = Object.keys(activePointers);
      if (ids.length === 2) {
        pointerMode = 'pinch';
        var a = activePointers[ids[0]], b = activePointers[ids[1]];
        pinchDist0 = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      } else {
        downPos = { x: ev.clientX, y: ev.clientY };
        lastPtr = { x: ev.clientX, y: ev.clientY };
        pointerMode = (activeTab === 'gas' && hitGasFlask(ev.clientX, ev.clientY)) ? 'clickCandidate' : 'orbit';
      }
      ev.preventDefault();
    });

    canvas3d.addEventListener('pointermove', function (ev) {
      if (!activePointers[ev.pointerId]) {
        if (activeTab === 'gas' && gasState.phase === 'ready') {
          hoveredFlask = hitGasFlask(ev.clientX, ev.clientY);
          canvas3d.style.cursor = hoveredFlask ? 'pointer' : 'grab';
        } else {
          hoveredFlask = false;
          canvas3d.style.cursor = 'grab';
        }
        return;
      }
      activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(activePointers);
      if (pointerMode === 'pinch' && ids.length >= 2) {
        var a = activePointers[ids[0]], b = activePointers[ids[1]];
        var dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / dist), 5.0, 14.5);
        pinchDist0 = dist;
      } else {
        if (pointerMode === 'clickCandidate') {
          if (Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) > 7) {
            pointerMode = 'orbit';
          }
        }
        if (pointerMode === 'orbit') {
          var dx = ev.clientX - lastPtr.x;
          var dy = ev.clientY - lastPtr.y;
          lastPtr = { x: ev.clientX, y: ev.clientY };
          cam.tTheta -= dx * 0.0072;
          cam.tPhi = LAB.clamp(cam.tPhi - dy * 0.0062, 0.42, 1.44);
        }
      }
    });

    function onUp(ev) {
      var wasClick = (pointerMode === 'clickCandidate');
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      var ids = Object.keys(activePointers);
      if (wasClick && activeTab === 'gas') {
        startGasReaction();
      }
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
  function startGasReaction() {
    if (gasState.phase !== 'ready') return;
    gasState.phase = 'pouring';
    gasState.t = 0;
    updateGasUI();
  }

  function stepGas(dt) {
    var st = gasState;

    if (st.phase === 'pouring') {
      st.t += dt;
      var pu = LAB.clamp(st.t / 1.35, 0, 1);
      // Lift deflated balloon upright to dump white baking soda down the flask neck
      gasObjs.balloonPivot.rotation.z = -0.85 * (1 - easeInOut(Math.min(1, pu * 1.45)));
      gasObjs.balloonMesh.scale.set(0.32, 0.36, 0.24);

      gasObjs.powderGrains.forEach(function (gMesh) {
        var gu = (pu - 0.18 - gMesh.userData.delay * 0.5) / 0.45;
        if (gu <= 0 || gu >= 1) {
          gMesh.visible = false;
        } else {
          gMesh.visible = true;
          gMesh.position.set(
            gMesh.userData.dx * (0.5 + gu),
            2.38 - gu * gu * 1.56,
            gMesh.userData.dz * (0.5 + gu)
          );
        }
      });

      if (pu >= 1) {
        st.phase = 'reacting';
        st.t = 0;
        gasObjs.powderGrains.forEach(function (gMesh) { gMesh.visible = false; });
      }
    } else if (st.phase === 'reacting') {
      st.t += dt;
      var ru = LAB.clamp(st.t / 4.2, 0, 1);
      st.inflation = easeInOut(ru);
      // Foam surges quickly to peak at ru = 0.45 then settles slightly
      st.foamLevel = ru < 0.45 ? easeInOut(ru / 0.45) : (1.0 - 0.42 * easeInOut((ru - 0.45) / 0.55));
      st.fizzStrength = ru < 0.72 ? 1.0 : Math.max(0.18, 1.0 - (ru - 0.72) / 0.28);
      if (ru >= 1) {
        st.phase = 'done';
        st.sawReaction = true;
        st.inflation = 1.0;
        st.fizzStrength = 0.16;
      }
    } else if (st.phase === 'ready') {
      gasObjs.balloonPivot.rotation.z = -0.85 + Math.sin(elapsed * 1.5) * 0.02;
      gasObjs.balloonMesh.scale.set(0.32, 0.36, 0.24);
      gasObjs.powderGrains.forEach(function (gMesh) { gMesh.visible = false; });
    }

    // Smooth balloon inflation scaling & gentle buoyant sway
    if (st.phase === 'reacting' || st.phase === 'done') {
      var inf = st.inflation;
      var sx = 0.32 + 0.74 * inf;
      var sy = 0.36 + 0.74 * inf;
      var sz = 0.24 + 0.82 * inf;
      gasObjs.balloonMesh.scale.set(sx, sy, sz);
      gasObjs.balloonPivot.rotation.z = Math.sin(elapsed * 2.2) * 0.035 * inf;
      gasObjs.balloonPivot.rotation.x = Math.cos(elapsed * 1.7) * 0.025 * inf;
      gasObjs.balloonMat.opacity = 0.94 - 0.14 * inf;
    }

    // Rising effervescent foam layer inside flask cone
    if (st.foamLevel > 0.02) {
      gasObjs.foamGroup.visible = true;
      var foamY = 0.82 + st.foamLevel * 0.50;
      var coneR = (1.05 + (0.28 - 1.05) * ((foamY - 0.12) / (1.78 - 0.12))) - 0.08;
      var fScale = LAB.clamp(coneR / 0.68, 0.45, 1.0);
      gasObjs.foamGroup.position.y = foamY - 0.10;
      gasObjs.foamGroup.scale.set(fScale, 0.35 + 0.85 * st.foamLevel, fScale);
    } else {
      gasObjs.foamGroup.visible = false;
    }

    // Smooth vinegar liquid tint shift as reaction effervesces
    paintLiquidGradient(gasObjs.vinBundle, '#ebe6d2', '#f5f8fc', st.inflation);

    // Rising CO₂ gas bubbles inside liquid
    var foamTopY = 0.82 + st.foamLevel * 0.52;
    gasObjs.bubbles.forEach(function (bm) {
      if (st.fizzStrength <= 0.02) { bm.visible = false; return; }
      bm.visible = true;
      bm.userData.t += dt * bm.userData.speed * (0.4 + st.fizzStrength);
      if (bm.userData.t > 1) bm.userData.t -= 1;
      var u = bm.userData.t;
      var by = 0.12 + u * (foamTopY - 0.12);
      var maxR = Math.max(0.18, (1.05 + (0.28 - 1.05) * ((by - 0.12) / (1.78 - 0.12))) - 0.14);
      var r = Math.min(bm.userData.rad, maxR);
      bm.position.set(
        Math.cos(bm.userData.angle + elapsed) * r,
        by,
        Math.sin(bm.userData.angle + elapsed) * r
      );
      var sc = bm.userData.sc * (0.5 + 0.7 * u) * Math.min(1, st.fizzStrength * 1.4);
      bm.scale.setScalar(sc);
    });

    // Subtle hover cue on ready balloon/flask
    var targetGlow = (hoveredFlask && st.phase === 'ready') ? 0.72 : 0.0;
    gasObjs.hoverRingMat.opacity += (targetGlow - gasObjs.hoverRingMat.opacity) * Math.min(1, dt * 12);

    updateGasUI();
  }

  function stepLime(dt) {
    var st = limeState;
    if (st.running) {
      st.tubePhase += dt * 0.55;
      st.progress = Math.min(1.0, st.progress + dt * 0.18);
      if (st.progress >= 0.85) st.sawMilky = true;
    }

    // Smooth linear + radial meniscus gradient transition: Crystal Clear -> High-Opacity Milky White CaCO₃
    var milkU = easeInOut(st.progress);
    paintLiquidGradient(limeObjs.limeBundle, '#b9e1fa', '#ffffff', st.progress);
    limeObjs.limeCylMat.opacity = 0.26 + 0.73 * milkU;
    limeObjs.limeCylMat.emissiveIntensity = 0.28 * milkU;
    limeObjs.limeCylMat.roughness = 0.18 + 0.56 * milkU;
    limeObjs.limeCylMat.depthWrite = milkU > 0.35;

    limeObjs.limeMenMat.opacity = 0.36 + 0.63 * milkU;
    limeObjs.limeMenMat.emissiveIntensity = 0.26 * milkU;
    limeObjs.limeMenMat.depthWrite = milkU > 0.35;

    if (limeObjs.milkyCoreMat) {
      limeObjs.milkyCoreMat.opacity = Math.min(0.98, Math.pow(milkU, 0.78) * 1.05);
      limeObjs.milkyCoreMat.depthWrite = milkU > 0.40;
    }

    // Swirling dense white CaCO₃ precipitate clouds
    limeObjs.pptMat.opacity = Math.min(0.95, st.progress * 1.05);
    limeObjs.pptSpecks.forEach(function (sp) {
      if (st.running) sp.userData.ang += dt * sp.userData.spd;
      sp.position.set(
        limeObjs.rightX + Math.cos(sp.userData.ang) * sp.userData.rad,
        sp.userData.baseY + Math.sin(elapsed * 2 + sp.userData.ang) * 0.03 * (st.running ? 1 : 0.2),
        Math.sin(sp.userData.ang) * sp.userData.rad
      );
    });

    // Left flask fizzing foam & bubbles
    limeObjs.leftFoam.material.opacity = st.running ? 0.82 : Math.max(0, limeObjs.leftFoam.material.opacity - dt * 1.6);
    limeObjs.leftBubbles.forEach(function (bm) {
      if (!st.running) { bm.visible = false; return; }
      bm.visible = true;
      bm.userData.t += dt * bm.userData.speed;
      if (bm.userData.t > 1) bm.userData.t -= 1;
      bm.position.set(bm.userData.x, 0.10 + bm.userData.t * 0.62, bm.userData.z);
    });

    // Translucent CO₂ gas pulses traveling along the arched glass delivery tube
    limeObjs.tubeGasDots.forEach(function (td) {
      if (!st.running) { td.visible = false; return; }
      td.visible = true;
      td.userData.u = (td.userData.u + dt * 0.42) % 1;
      var pt = limeObjs.tubeCurve.getPoint(td.userData.u);
      td.position.copy(pt);
    });

    // CO₂ bubbles rising inside lime water test tube
    limeObjs.rightBubbles.forEach(function (rb) {
      if (!st.running) { rb.visible = false; return; }
      rb.visible = true;
      rb.userData.t += dt * rb.userData.speed;
      if (rb.userData.t > 1) rb.userData.t -= 1;
      var u = rb.userData.t;
      rb.position.set(
        limeObjs.rightX + rb.userData.dx * (0.35 + u * 0.85),
        0.56 + u * 1.14,
        rb.userData.dz * (0.35 + u * 0.85)
      );
      rb.scale.setScalar(0.65 + 0.65 * u);
    });

    updateLimeUI();
  }

  function stepCopper(dt) {
    var st = cuState;

    if (st.autoReact && st.dipped && !st.inspectLift) {
      st.timeMin = Math.min(30, st.timeMin + dt * 5.2);
      if (setCuTimeUI) setCuTimeUI(Math.round(st.timeMin));
      if (st.timeMin >= 30) {
        st.autoReact = false;
        st.sawReaction = true;
      }
    }
    if (st.timeMin >= 22) st.sawReaction = true;

    // Smooth vertical nail lowering/lifting (submerged tip y = 0.34, raised tip y = 1.72)
    var targetY = (st.dipped && !st.inspectLift) ? 0.34 : 1.72;
    st.nailY += (targetY - st.nailY) * Math.min(1, dt * 6.5);
    cuObjs.testNail.mesh.position.y = st.nailY;

    // Cotton thread dynamically spans from glass rod (y = 2.305) down to nail head (y = nailY + 1.26)
    var headY = st.nailY + 1.26;
    var rodY = 2.305;
    var threadLen = Math.max(0.06, rodY - headY);
    cuObjs.threadMesh.scale.set(1, threadLen, 1);
    cuObjs.threadMesh.position.y = headY + threadLen * 0.5;

    // Smooth liquid colour shift via linear + radial meniscus CanvasTexture (Blue CuSO₄ -> Pale Green FeSO₄)
    var p = LAB.clamp(st.timeMin / 30, 0, 1);
    paintLiquidGradient(cuObjs.cuBundle, '#1374e2', '#94cf8a', p);
    cuObjs.liqCylMat.opacity = 0.72 - 0.10 * p;
    cuObjs.liqMenMat.opacity = 0.80 - 0.08 * p;

    // Smooth reddish-brown copper coating painted onto ONLY the submerged portion of the iron nail
    paintNailTexture(cuObjs.testNail.canvas, cuObjs.testNail.tex, p);

    // Subtle ion displacement shimmer sparkles while actively reacting
    var activeSparkle = st.dipped && !st.inspectLift && p > 0.02 && p < 0.98 && st.autoReact;
    cuObjs.ionSparkles.forEach(function (sm) {
      if (!activeSparkle) { sm.visible = false; return; }
      sm.visible = true;
      sm.userData.t += dt * sm.userData.speed;
      if (sm.userData.t > 1) sm.userData.t -= 1;
      var u = sm.userData.t;
      var r = 0.36 * (1 - u) + 0.07;
      var ang = sm.userData.angle + elapsed * 1.4;
      sm.position.set(cuObjs.beakerX + Math.cos(ang) * r, sm.userData.y, Math.sin(ang) * r);
      sm.scale.setScalar(Math.sin(u * Math.PI) * 1.1);
    });

    updateCopperUI();
  }

  /* ───────────────────────── Panel Readouts & Guided Steps ───────────────────────── */
  function updateGasUI() {
    var st = gasState;
    var volPct = Math.round(st.inflation * 100);
    LAB.$('gas-rd-vol').textContent = volPct === 0 ? '0% (Deflated)' : volPct + '% (Inflated with CO₂)';

    var gasTxt = 'None yet';
    var signTxt = 'Ready to mix';
    var chipTxt = 'Click flask/balloon or Mix to start reaction';
    var explain = 'The conical flask holds <b>vinegar (acetic acid)</b> and the deflated balloon holds white <b>baking soda (NaHCO₃)</b>. Click <b>Mix baking soda &amp; vinegar</b> (or tap the 3D balloon) to combine them!';

    if (st.phase === 'pouring') {
      gasTxt = 'Mixing reactants…';
      signTxt = 'Baking soda entering vinegar';
      chipTxt = 'Baking soda dropping into vinegar…';
      explain = 'Lifting the balloon drops solid <b>baking soda powder</b> straight down into the acidic vinegar.';
    } else if (st.phase === 'reacting') {
      gasTxt = 'Carbon dioxide (CO₂) ↑';
      signTxt = 'Brisk effervescence & gas evolution!';
      chipTxt = 'CO₂ gas rapidly inflating balloon (' + volPct + '%)';
      explain = 'Vigorous fizzing! Vinegar reacts chemically with baking soda to produce a <b>brand-new gas — carbon dioxide (CO₂)</b> — which foams up and inflates the rubber balloon!';
    } else if (st.phase === 'done') {
      gasTxt = 'Carbon dioxide (CO₂) trapped';
      signTxt = 'New gas formed (Chemical change)';
      chipTxt = 'Balloon inflated with CO₂ gas — chemical change!';
      explain = 'The balloon is now filled with <b>carbon dioxide (CO₂)</b>, a completely new substance that did not exist as a gas before mixing. Gas evolution is a classic sign of a <b>chemical change</b>!';
    }

    LAB.$('gas-rd-gas').textContent = gasTxt;
    LAB.$('gas-rd-sign').textContent = signTxt;
    LAB.$('gas-explain').innerHTML = explain;
    if (activeTab === 'gas' && chipEl) chipEl.textContent = chipTxt;

    LAB.$('gas-mix').disabled = (st.phase !== 'ready');

    var stepIdx = 0;
    if (st.phase === 'pouring') stepIdx = 1;
    if (st.phase === 'reacting') stepIdx = 2;
    if (st.sawReaction) stepIdx = 3;
    LAB.steps('gas-steps', stepIdx);
  }

  function updateLimeUI() {
    var st = limeState;
    var pct = Math.round(st.progress * 100);

    var gasTxt = st.running ? 'CO₂ bubbling through tube' : (pct > 0 ? 'Paused' : 'Waiting');
    var lookTxt = pct < 15 ? 'Crystal clear' : (pct < 70 ? 'Turning cloudy (' + pct + '%)' : 'Milky white!');
    var pptTxt = pct < 15 ? 'None yet' : 'Calcium carbonate (CaCO₃)';
    var resTxt = pct < 15 ? 'Ready to test CO₂' : (pct < 70 ? 'CaCO₃ precipitate forming…' : 'CO₂ confirmed — Chemical change!');
    var chipTxt = st.running
      ? 'CO₂ bubbling into lime water (' + pct + '% milky)'
      : (pct >= 80 ? 'Lime water turned milky white (CaCO₃)!' : 'Click Bubble CO₂ to test lime water');

    var explain = '<b>Lime water</b> is a clear solution of calcium hydroxide, Ca(OH)₂. Click <b>Bubble CO₂ into lime water</b> to send carbon dioxide from the reaction flask through the glass delivery tube.';
    if (pct >= 15 && pct < 75) {
      explain = 'As <b>CO₂ bubbles</b> enter the lime water, they react chemically to form tiny suspended white particles of insoluble <b>calcium carbonate (CaCO₃)</b>, making the clear liquid cloud up!';
    } else if (pct >= 75) {
      explain = 'The lime water has turned completely <b>milky white</b>! Forming insoluble white <b>calcium carbonate (CaCO₃)</b> is the standard chemical test for CO₂ — proving a <b>new substance</b> was formed.';
    }

    LAB.$('lime-rd-gas').textContent = gasTxt;
    LAB.$('lime-rd-look').textContent = lookTxt;
    LAB.$('lime-rd-ppt').textContent = pptTxt;
    LAB.$('lime-rd-res').textContent = resTxt;
    LAB.$('lime-explain').innerHTML = explain;
    if (activeTab === 'lime' && chipEl) chipEl.textContent = chipTxt;

    LAB.$('lime-start').disabled = st.running || st.progress >= 0.99;
    LAB.$('lime-pause').disabled = !st.running;

    var stepIdx = 0;
    if (st.running || pct > 5) stepIdx = 1;
    if (pct >= 45) stepIdx = 2;
    if (st.sawMilky) stepIdx = 3;
    LAB.steps('lime-steps', stepIdx);
  }

  function updateCopperUI() {
    var st = cuState;
    var p = st.timeMin / 30;
    var solEl = LAB.$('cu-rd-sol');
    var nailEl = LAB.$('cu-rd-nail');
    var newEl = LAB.$('cu-rd-new');

    var chipTxt = 'Iron nail poised above blue CuSO₄ solution';
    var explain = 'Compare the two identical shiny silver <b>iron nails</b>. Click <b>Dip iron nail &amp; react</b> (or scrub reaction time) to lower the suspended nail into blue <b>copper sulfate (CuSO₄)</b> solution.';

    if (p < 0.12) {
      solEl.textContent = 'Bright Blue (CuSO₄)';
      solEl.className = 'neg';
      nailEl.textContent = 'Shiny silver-grey iron';
      newEl.textContent = st.dipped ? 'Reaction beginning…' : 'Ready to react';
      if (st.dipped && !st.inspectLift) chipTxt = 'Iron nail submerged in blue CuSO₄ (0 min)';
    } else if (p < 0.78) {
      solEl.textContent = 'Blue-Green transition';
      solEl.className = '';
      nailEl.textContent = 'Copper coating forming…';
      newEl.textContent = 'FeSO₄ + Cu forming';
      chipTxt = (st.inspectLift ? 'Lifted to inspect — ' : 'Reacting (' + Math.round(st.timeMin) + ' min) — ') + 'blue turning green';
      explain = 'Iron is more reactive than copper! It displaces copper from the solution, gradually turning blue <b>CuSO₄</b> into <b>pale green iron sulfate (FeSO₄)</b> while depositing reddish-brown copper onto the nail.';
    } else {
      solEl.textContent = 'Pale Green (FeSO₄)';
      solEl.className = '';
      nailEl.textContent = 'Reddish-brown Copper (Cu)';
      nailEl.className = 'pos';
      newEl.textContent = 'Iron sulfate + Copper (Chemical change)';
      chipTxt = st.inspectLift
        ? 'Inspecting reddish-brown Cu coat vs clean nail!'
        : 'Pale green FeSO₄ + reddish-brown copper coat!';
      explain = 'Look at the contrast with the untouched reference nail on the dish! Two brand-new substances formed: <b>pale green iron sulfate (FeSO₄)</b> in the beaker and a <b>reddish-brown copper (Cu)</b> layer coating the submerged iron nail!';
    }
    if (p < 0.78) nailEl.className = '';

    LAB.$('cu-explain').innerHTML = explain;
    if (activeTab === 'copper' && chipEl) chipEl.textContent = chipTxt;

    LAB.$('cu-dip').disabled = (st.autoReact && st.dipped && !st.inspectLift) || (st.timeMin >= 30 && st.dipped && !st.inspectLift);
    LAB.$('cu-lift').disabled = !st.dipped;
    LAB.$('cu-lift').textContent = st.inspectLift ? 'Lower nail back in' : 'Lift nail to inspect';

    var stepIdx = 0;
    if (st.dipped || st.timeMin > 1) stepIdx = 1;
    if (st.timeMin >= 10) stepIdx = 2;
    if (st.sawReaction) stepIdx = 3;
    LAB.steps('cu-steps', stepIdx);
  }

  /* ───────────────────────── Reset Helpers ───────────────────────── */
  function resetGas() {
    gasState.phase = 'ready';
    gasState.t = 0;
    gasState.inflation = 0;
    gasState.foamLevel = 0;
    gasState.fizzStrength = 0;
    gasObjs.foamGroup.visible = false;
    gasObjs.bubbles.forEach(function (b) { b.visible = false; });
    gasObjs.powderGrains.forEach(function (p) { p.visible = false; });
    gasObjs.balloonMat.opacity = 0.94;
    updateGasUI();
  }

  function resetLime() {
    limeState.running = false;
    limeState.progress = 0;
    limeState.tubePhase = 0;
    limeObjs.leftFoam.material.opacity = 0;
    updateLimeUI();
  }

  function resetCopper() {
    cuState.dipped = false;
    cuState.inspectLift = false;
    cuState.autoReact = false;
    cuState.timeMin = 0;
    if (setCuTimeUI) setCuTimeUI(0);
    updateCopperUI();
  }

  /* ───────────────────────── Main Frame & Tab Mounting ───────────────────────── */
  function step3D(dt) {
    elapsed += dt;
    if (activeTab === 'gas') stepGas(dt);
    else if (activeTab === 'lime') stepLime(dt);
    else if (activeTab === 'copper') stepCopper(dt);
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

    gasGroup.visible = (tabKey === 'gas');
    limeGroup.visible = (tabKey === 'lime');
    copperGroup.visible = (tabKey === 'copper');

    var d = TAB_CAMS[tabKey] || TAB_CAMS.gas;
    cam.tTheta = d.theta;
    cam.tPhi = d.phi;
    cam.tRadius = d.radius;
    cam.tTy = d.ty;

    if (tabKey === 'gas') updateGasUI();
    else if (tabKey === 'lime') updateLimeUI();
    else updateCopperUI();

    resize3D();
  }

  /* ───────────────────────── Wire Controls & Register 3 Activities ───────────────────────── */
  LAB.register('gas', {
    init: function () {
      init3DOnce();
      LAB.$('gas-mix').addEventListener('click', startGasReaction);
      LAB.$('gas-replay').addEventListener('click', function () {
        resetGas();
        startGasReaction();
      });
      LAB.$('gas-reset').addEventListener('click', resetGas);
      updateGasUI();
    },
    show: function () { activateTab('gas'); },
    frame: function (dt) { step3D(dt); }
  });

  LAB.register('lime', {
    init: function () {
      init3DOnce();
      LAB.$('lime-start').addEventListener('click', function () {
        if (limeState.progress >= 0.99) resetLime();
        limeState.running = true;
        updateLimeUI();
      });
      LAB.$('lime-pause').addEventListener('click', function () {
        limeState.running = false;
        updateLimeUI();
      });
      LAB.$('lime-reset').addEventListener('click', resetLime);
      updateLimeUI();
    },
    show: function () { activateTab('lime'); },
    frame: function (dt) { step3D(dt); }
  });

  LAB.register('copper', {
    init: function () {
      init3DOnce();
      setCuTimeUI = LAB.range('cu-time', function (v) { return v + ' min'; }, function (v) {
        cuState.timeMin = v;
        if (v > 0 && !cuState.dipped) cuState.dipped = true;
        if (v === 0 && !cuState.autoReact) {
          cuState.dipped = false;
          cuState.inspectLift = false;
        }
        updateCopperUI();
      });
      ['pointerdown', 'keydown'].forEach(function (evName) {
        LAB.$('cu-time').addEventListener(evName, function () { cuState.autoReact = false; });
      });
      LAB.$('cu-dip').addEventListener('click', function () {
        if (cuState.timeMin >= 30) {
          cuState.timeMin = 0;
          if (setCuTimeUI) setCuTimeUI(0);
        }
        cuState.dipped = true;
        cuState.inspectLift = false;
        cuState.autoReact = true;
        updateCopperUI();
      });
      LAB.$('cu-lift').addEventListener('click', function () {
        if (!cuState.dipped) return;
        cuState.inspectLift = !cuState.inspectLift;
        if (cuState.inspectLift) cuState.autoReact = false;
        updateCopperUI();
      });
      LAB.$('cu-reset').addEventListener('click', resetCopper);
      updateCopperUI();
    },
    show: function () { activateTab('copper'); },
    frame: function (dt) { step3D(dt); }
  });
})();
