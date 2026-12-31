/* Activity 2.4: Acid–Base Reactions (Neutralisation) — 3D Chemistry Workbench
 * Offline Three.js WebGL scene on a Class 6 wooden lab bench with minimal studio backdrop
 * and Nano Banana PBR textures:
 *   - Left (x = -2.65): Display 3D graduated glass beaker labelled BASE (NaOH)
 *   - Center (x = 0.35): 3D graduated glass reaction beaker containing dilute HCl + indicator
 *     (Phenolphthalein or Red rose extract) with a sleek 3D glass laboratory thermometer dipped
 *     at an angle whose red alcohol/mercury column physically rises from 25.0 °C to 31.0 °C.
 *   - Above center beaker: Steady clickable 3D glass eye dropper filled with NaOH base
 *     (ZERO text, ZERO idle bobbing; clicking pinches ONLY bulbGroup to release 3D droplets).
 */
(function () {
  var MAX_DROPS = 10;
  var NEUTRAL_DROPS = 5;

  // World constants matching Class 6 wooden lab bench
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;

  var BASE_BEAKER_X = -2.65;
  var BASE_BEAKER_Z = -0.15;
  var RX_BEAKER_X = 0.35;
  var RX_BEAKER_Z = 0.0;
  var BASE_LIQ_H = 0.78;
  var DROP_VOL_H = 0.032;
  var BEAKER_LIQ_BASE_Y = 0.15 + BASE_LIQ_H;
  var BOTTLE_REST_Y = 2.96;
  var DROPPER_TIP_OFFSET = 1.03;

  // Thermometer stem mapping (20 °C .. 35 °C along visible upper stem)
  var THERM_SCALE_MIN_S = 0.15;
  var THERM_SCALE_LEN = 2.40;
  var THERM_25_S = 1.42;
  var THERM_S_PER_DEG = 0.0933; // +0.56 world units from 25.0 °C to 31.0 °C

  // Simulation state
  var state = {
    indicator: 'phenol', // 'phenol' | 'rose'
    drops: 0,            // net base drops (baseDrops - acidDrops), drives pH & indicator colour
    baseDrops: 0,        // cumulative NaOH drops added
    acidDrops: 0,        // cumulative HCl drops added
    totalDrops: 0,       // baseDrops + acidDrops, drives beaker liquid volume
    locked: false,       // true once acid drops return beaker to starting pH 2.0 (only Reset enabled)
    prevHex: '#dcebf7',
    targetHex: '#dcebf7',
    curOpacity: 0.44,
    targetOpacity: 0.44,
    mix: 1,
    displayTemp: 25.0,
    targetTemp: 25.0,
    everNeutral: false,
    everExcess: false,
    everReversed: false
  };

  var pendingBase = 0;
  var pendingAcid = 0;

  // 3D engine references
  var initialized3D = false;
  var canvas3d, chipEl;
  var renderer, scene, camera;
  var bottleGroup, bulbGroup, bottleLiquidMat, bottleMeniscusMat, bottleHighlightMat;
  var rxLiquidMesh, rxLiquidMat, rxMeniscusMesh, rxMeniscusMat;
  var rxLiqCanvas, rxLiqTex, rxMenCanvas, rxMenTex;
  var rippleMesh, rippleMat;
  var thermColMesh;
  var hoveredBottle = false;

  // Droplets & squeeze animation
  var sharedDropGeo = null;
  var activeDrops = [];
  var anim = {
    squeeze: 0,
    squeezeTimer: 0,
    rippleT: -1
  };

  // Orbit camera state
  var DEFAULT_CAM = { theta: 0.16, phi: 1.09, radius: 9.6, tx: -0.45, ty: 1.50 };
  var targetVec = new THREE.Vector3(DEFAULT_CAM.tx, DEFAULT_CAM.ty, 0);
  var cam = {
    theta: DEFAULT_CAM.theta, phi: DEFAULT_CAM.phi, radius: DEFAULT_CAM.radius, tx: DEFAULT_CAM.tx, ty: DEFAULT_CAM.ty,
    tTheta: DEFAULT_CAM.theta, tPhi: DEFAULT_CAM.phi, tRadius: DEFAULT_CAM.radius, tTx: DEFAULT_CAM.tx, tTy: DEFAULT_CAM.ty
  };

  // Pointer & raycaster state
  var raycaster = new THREE.Raycaster();
  var pointerNdc = new THREE.Vector2();
  var activePointers = {};
  var pointerMode = null;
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

  function hexToRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbaStr(rgb, a) {
    return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + LAB.clamp(a, 0, 1).toFixed(3) + ')';
  }

  function lerpHex(hexA, hexB, t) {
    t = LAB.clamp(t, 0, 1);
    var a = hexToRgb(hexA), b = hexToRgb(hexB);
    var r = Math.round(a.r + (b.r - a.r) * t);
    var g = Math.round(a.g + (b.g - a.g) * t);
    var bl = Math.round(a.b + (b.b - a.b) * t);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }

  /* ───────────────────────── Chemistry Model (NCERT Class 7 Ch 2 Activity 2.4) ───────────────────────── */
  function computePh(drops) {
    if (drops <= NEUTRAL_DROPS) return 2.0 + drops * 1.0;
    return 7.0 + (drops - NEUTRAL_DROPS) * 1.1;
  }

  function computeTemp(drops) {
    return 25.0 + Math.min(drops, NEUTRAL_DROPS) * 1.2;
  }

  function visualForState(indicator, drops) {
    if (indicator === 'phenol') {
      if (drops < NEUTRAL_DROPS) {
        return { hex: '#dcebf7', opacity: 0.44, label: 'Colourless (Acidic)', cls: '' };
      }
      if (drops === NEUTRAL_DROPS) {
        return { hex: '#e2eef8', opacity: 0.45, label: 'Colourless (Neutral!)', cls: 'ok' };
      }
      var deepen = LAB.clamp((drops - 6) / 4, 0, 1);
      return {
        hex: lerpHex('#e11d74', '#c51060', deepen),
        opacity: 0.78 + 0.08 * deepen,
        label: 'Bright magenta-pink (Basic)',
        cls: 'pos'
      };
    }

    // Red rose extract
    if (drops < NEUTRAL_DROPS) {
      var soften = LAB.clamp(drops / 4, 0, 1);
      return {
        hex: lerpHex('#d91e48', '#e0395d', soften * 0.45),
        opacity: 0.76,
        label: 'Bright red (Acidic)',
        cls: 'pos'
      };
    }
    if (drops === NEUTRAL_DROPS) {
      return { hex: '#e595ad', opacity: 0.64, label: 'Pale pinkish-rose (Neutral!)', cls: 'ok' };
    }
    var gDeep = LAB.clamp((drops - 6) / 4, 0, 1);
    return {
      hex: lerpHex('#1e9c5a', '#147d46', gDeep),
      opacity: 0.78 + 0.08 * gDeep,
      label: 'Emerald green (Basic)',
      cls: 'neg'
    };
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
    var rand = seeded(7024026);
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

  function makeFallbackWall(ctx, w, h) {
    ctx.fillStyle = '#eaf0f6';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(148,163,184,0.28)';
    for (var x = 128; x < w; x += 128) {
      ctx.fillRect(x, 0, 2, h);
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

  /* ───────────────────────── Clean Linear + Meniscus Radial Liquid Gradient Painter ───────────────────────── */
  function paintReactionLiquid(startHex, targetHex, mixAmt) {
    if (!rxLiqCanvas || !rxMenCanvas) return;
    var u = LAB.clamp(mixAmt, 0, 1);

    // 1. Vertical top-to-bottom linear gradient sweeping smoothly downward
    var ctx = rxLiqCanvas.getContext('2d');
    var w = rxLiqCanvas.width, h = rxLiqCanvas.height;
    if (u <= 0.005) {
      ctx.fillStyle = startHex;
      ctx.fillRect(0, 0, w, h);
    } else if (u >= 0.995) {
      ctx.fillStyle = targetHex;
      ctx.fillRect(0, 0, w, h);
    } else {
      var tRgb = hexToRgb(targetHex);
      ctx.fillStyle = startHex;
      ctx.fillRect(0, 0, w, h);
      var front = u * 1.35;
      var stop0 = LAB.clamp(front - 0.55, 0, 1);
      var stop1 = LAB.clamp(front, 0.05, 1);
      var grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, rgbaStr(tRgb, Math.min(1, u * 1.8)));
      if (stop0 > 0 && stop0 < stop1) {
        grad.addColorStop(stop0, rgbaStr(tRgb, Math.min(1, u * 1.45)));
      }
      grad.addColorStop(stop1, rgbaStr(tRgb, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
    rxLiqTex.needsUpdate = true;

    // 2. Smooth radial gradient expanding across the top meniscus surface (exact RGB -> alpha 0)
    var mctx = rxMenCanvas.getContext('2d');
    var mw = rxMenCanvas.width, mh = rxMenCanvas.height;
    mctx.fillStyle = startHex;
    mctx.fillRect(0, 0, mw, mh);
    if (u > 0.005) {
      var mRgb = hexToRgb(targetHex);
      var r = mw * (0.14 + 0.56 * Math.min(1, u * 1.35));
      var mg = mctx.createRadialGradient(mw * 0.5, mh * 0.5, 0, mw * 0.5, mh * 0.5, r);
      var ma = Math.min(1, u * 1.6);
      mg.addColorStop(0.0, rgbaStr(mRgb, ma));
      mg.addColorStop(0.6, rgbaStr(mRgb, ma * 0.85));
      mg.addColorStop(1.0, rgbaStr(mRgb, 0));
      mctx.fillStyle = mg;
      mctx.fillRect(0, 0, mw, mh);
    }
    rxMenTex.needsUpdate = true;
  }

  function makeBeakerDecalTexture(mainTitle, subTitle, accentHex) {
    var c = document.createElement('canvas');
    c.width = 1024; c.height = 384;
    var ctx = c.getContext('2d');
    var w = c.width, h = c.height;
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
      ctx.moveTo(frontX + 76, m.y);
      ctx.lineTo(frontX + 106, m.y);
      ctx.stroke();
      ctx.fillText(m.txt, frontX + 112, m.y);
    });

    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    LAB.roundRect(ctx, frontX - 98, h * 0.44, 164, 58, 10);
    ctx.fill();
    ctx.strokeStyle = accentHex || 'rgba(0,33,71,0.35)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#002147';
    ctx.textAlign = 'center';
    ctx.font = '800 18px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(mainTitle, frontX - 16, h * 0.52);
    ctx.fillStyle = '#64748b';
    ctx.font = '700 12.5px system-ui, sans-serif';
    ctx.fillText(subTitle, frontX - 16, h * 0.64);

    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.anisotropy = 4;
    return tex;
  }

  function makeThermometerScaleTexture() {
    var c = document.createElement('canvas');
    c.width = 128; c.height = 512;
    var ctx = c.getContext('2d');
    var w = c.width, h = c.height;

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);

    // Subtle glass capillary groove down center
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(w * 0.44, 18, w * 0.12, h - 36);

    function tempToY(deg) {
      var s = THERM_25_S + (deg - 25.0) * THERM_S_PER_DEG;
      var frac = (s - THERM_SCALE_MIN_S) / THERM_SCALE_LEN;
      return h * (1 - frac);
    }

    ctx.textBaseline = 'middle';
    for (var deg = 15; deg <= 36; deg++) {
      var y = tempToY(deg);
      if (y < 24 || y > h - 18) continue;
      var major = deg % 5 === 0;
      ctx.strokeStyle = major ? '#0f172a' : '#64748b';
      ctx.lineWidth = major ? 3.5 : 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.58, y);
      ctx.lineTo(major ? w * 0.78 : w * 0.70, y);
      ctx.stroke();

      // Mirror small tick on left side for readability
      ctx.beginPath();
      ctx.moveTo(w * 0.42, y);
      ctx.lineTo(major ? w * 0.24 : w * 0.32, y);
      ctx.stroke();

      if (major && deg >= 20 && deg <= 35) {
        ctx.fillStyle = deg === 30 ? '#b91c1c' : '#0f172a';
        ctx.font = '800 18px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(deg + '°', w * 0.79, y);
      }
    }

    ctx.fillStyle = '#475569';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('°C', w * 0.5, 22);

    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.anisotropy = 4;
    return tex;
  }

  /* ───────────────────────── 3D Builders: Backdrop, Bench, Beakers, Thermometer, Eye Dropper ───────────────────────── */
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

  function makeBeakerShellGeometry(scaleR, scaleH) {
    var r = scaleR || 1, h = scaleH || 1;
    var pts = [
      new THREE.Vector2(0.001, 0.05),
      new THREE.Vector2(0.84 * r, 0.05),
      new THREE.Vector2(0.90 * r, 0.12),
      new THREE.Vector2(0.92 * r, 1.66 * h),
      new THREE.Vector2(0.99 * r, 1.76 * h),
      new THREE.Vector2(0.93 * r, 1.78 * h),
      new THREE.Vector2(0.86 * r, 1.66 * h),
      new THREE.Vector2(0.84 * r, 0.14),
      new THREE.Vector2(0.001, 0.14)
    ];
    return new THREE.LatheGeometry(pts, 40);
  }

  function buildBaseDisplayBeaker() {
    var g = new THREE.Group();

    var pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.02, 1.06, 0.05, 36),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72, metalness: 0.04 })
    );
    pad.position.y = 0.025;
    pad.receiveShadow = true;
    g.add(pad);

    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.08,
      metalness: 0.10,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var shell = new THREE.Mesh(makeBeakerShellGeometry(0.92, 0.96), glassMat);
    shell.castShadow = true;
    shell.renderOrder = 4;
    g.add(shell);

    var liqMat = new THREE.MeshStandardMaterial({
      color: 0xbadcf8,
      roughness: 0.12,
      metalness: 0.04,
      transparent: true,
      opacity: 0.48
    });
    var liq = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.75, 0.96, 36), liqMat);
    liq.position.y = 0.63;
    liq.renderOrder = 2;
    g.add(liq);

    var men = new THREE.Mesh(
      new THREE.CircleGeometry(0.76, 36),
      new THREE.MeshStandardMaterial({ color: 0xd0e9fc, roughness: 0.08, metalness: 0.06, transparent: true, opacity: 0.72 })
    );
    men.rotation.x = -Math.PI / 2;
    men.position.y = 1.112;
    men.renderOrder = 3;
    g.add(men);

    var decalTex = makeBeakerDecalTexture('BASE (NaOH)', 'REAGENT SOLUTION', 'rgba(31,116,214,0.55)');
    var decal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.852, 0.844, 1.32, 40, 1, true),
      new THREE.MeshBasicMaterial({ map: decalTex, transparent: true, depthWrite: false })
    );
    decal.position.y = 0.88;
    decal.rotation.y = -Math.PI * 0.5;
    decal.renderOrder = 5;
    g.add(decal);

    g.position.set(BASE_BEAKER_X, 0, BASE_BEAKER_Z);
    return g;
  }

  function buildThermometer() {
    var g = new THREE.Group();

    // Red liquid bulb at bottom (s = 0)
    var bulbMat = new THREE.MeshStandardMaterial({
      color: 0xdc143c,
      roughness: 0.16,
      metalness: 0.06
    });
    var bulbCore = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 24), bulbMat);
    bulbCore.renderOrder = 3;
    g.add(bulbCore);

    // Clear glass bulb casing
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.08,
      metalness: 0.14,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var glassBulb = new THREE.Mesh(new THREE.SphereGeometry(0.125, 24, 24), glassMat);
    glassBulb.renderOrder = 5;
    g.add(glassBulb);

    // White graduated scale backing strip inside stem
    var scaleTex = makeThermometerScaleTexture();
    var scalePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.105, THERM_SCALE_LEN),
      new THREE.MeshStandardMaterial({ map: scaleTex, roughness: 0.45, metalness: 0.02, side: THREE.DoubleSide })
    );
    scalePlane.position.set(0, THERM_SCALE_MIN_S + THERM_SCALE_LEN * 0.5, -0.012);
    scalePlane.renderOrder = 3;
    g.add(scalePlane);

    // Rising red alcohol/mercury column in front of the graduated backing strip
    thermColMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 1, 16),
      bulbMat
    );
    thermColMesh.position.set(0, 0.75, 0.014);
    thermColMesh.renderOrder = 4;
    g.add(thermColMesh);

    // Clear outer borosilicate glass stem tube
    var stemTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 2.58, 24, 1, true),
      glassMat
    );
    stemTube.position.y = 0.08 + 2.58 * 0.5;
    stemTube.castShadow = true;
    stemTube.renderOrder = 5;
    g.add(stemTube);

    // Rounded glass top cap + tiny loop ring
    var topCap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 20, 14), glassMat);
    topCap.position.y = 2.66;
    topCap.renderOrder = 5;
    g.add(topCap);

    var topLoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.011, 10, 20),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.2 })
    );
    topLoop.position.y = 2.76;
    g.add(topLoop);

    // Dipped cleanly at an angle inside the center reaction beaker, leaving x = 0 clear for droplets
    g.position.set(0.20, 0.36, -0.06);
    g.rotation.z = -0.32;
    return g;
  }

  function buildReactionBeaker() {
    var g = new THREE.Group();

    var pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.14, 1.18, 0.05, 36),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72, metalness: 0.04 })
    );
    pad.position.y = 0.025;
    pad.receiveShadow = true;
    g.add(pad);

    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.08,
      metalness: 0.10,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var beakerMesh = new THREE.Mesh(makeBeakerShellGeometry(1.0, 1.0), glassMat);
    beakerMesh.castShadow = true;
    beakerMesh.renderOrder = 6;
    g.add(beakerMesh);

    // Reaction liquid cylinder with smooth vertical gradient texture
    rxLiqCanvas = document.createElement('canvas');
    rxLiqCanvas.width = 64;
    rxLiqCanvas.height = 256;
    rxLiqTex = new THREE.CanvasTexture(rxLiqCanvas);
    setSRGB(rxLiqTex);

    rxLiquidMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: rxLiqTex,
      roughness: 0.14,
      metalness: 0.04,
      transparent: true,
      opacity: 0.44
    });
    rxLiquidMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.83, 0.82, BASE_LIQ_H, 36), rxLiquidMat);
    rxLiquidMesh.position.y = 0.15 + BASE_LIQ_H * 0.5;
    rxLiquidMesh.renderOrder = 2;
    g.add(rxLiquidMesh);

    // Glossy top meniscus disk with smooth radial diffusion gradient
    rxMenCanvas = document.createElement('canvas');
    rxMenCanvas.width = 128;
    rxMenCanvas.height = 128;
    rxMenTex = new THREE.CanvasTexture(rxMenCanvas);
    setSRGB(rxMenTex);

    rxMeniscusMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: rxMenTex,
      roughness: 0.08,
      metalness: 0.06,
      transparent: true,
      opacity: 0.84
    });
    rxMeniscusMesh = new THREE.Mesh(new THREE.CircleGeometry(0.83, 36), rxMeniscusMat);
    rxMeniscusMesh.rotation.x = -Math.PI / 2;
    rxMeniscusMesh.position.y = BEAKER_LIQ_BASE_Y + 0.003;
    rxMeniscusMesh.renderOrder = 3;
    g.add(rxMeniscusMesh);

    // Splash ripple ring on meniscus surface
    rippleMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    });
    rippleMesh = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.12, 32), rippleMat);
    rippleMesh.rotation.x = -Math.PI / 2;
    rippleMesh.position.y = BEAKER_LIQ_BASE_Y + 0.014;
    rippleMesh.renderOrder = 7;
    g.add(rippleMesh);

    // Graduated ticks + front label on reaction beaker
    var decalTex = makeBeakerDecalTexture('ACID (HCl)', '+ INDICATOR', 'rgba(220,20,60,0.48)');
    var decal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.926, 0.918, 1.38, 40, 1, true),
      new THREE.MeshBasicMaterial({ map: decalTex, transparent: true, depthWrite: false })
    );
    decal.position.y = 0.92;
    decal.rotation.y = -Math.PI * 0.5;
    decal.renderOrder = 7;
    g.add(decal);

    // Sleek 3D laboratory thermometer dipped inside reaction beaker
    g.add(buildThermometer());

    g.position.set(RX_BEAKER_X, 0, RX_BEAKER_Z);
    return g;
  }

  function buildEyeDropper() {
    var root = new THREE.Group();

    // 1. Clear glass barrel + curved shoulder + fine capillary tip (ZERO text)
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

    // 2. Visible NaOH base liquid column inside glass barrel & tip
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
    bottleLiquidMat = new THREE.MeshStandardMaterial({
      color: 0x93ccf6,
      roughness: 0.14,
      metalness: 0.04,
      transparent: true,
      opacity: 0.78
    });
    var innerLiq = new THREE.Mesh(new THREE.LatheGeometry(liqPts, 28), bottleLiquidMat);
    innerLiq.renderOrder = 2;
    root.add(innerLiq);

    bottleMeniscusMat = new THREE.MeshStandardMaterial({
      color: 0x93ccf6,
      roughness: 0.10,
      metalness: 0.06,
      transparent: true,
      opacity: 0.90
    });
    var liqTop = new THREE.Mesh(new THREE.CircleGeometry(0.110, 24), bottleMeniscusMat);
    liqTop.rotation.x = -Math.PI / 2;
    liqTop.position.y = 0.181;
    liqTop.renderOrder = 2;
    root.add(liqTop);

    // 3. Black rubber squeeze bulb with 6 vertical grip ridges (ONLY bulbGroup pinches on click)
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
    var rubberMat = new THREE.MeshStandardMaterial({
      color: 0x181b20,
      roughness: 0.44,
      metalness: 0.10
    });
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

    bottleHighlightMat = new THREE.MeshBasicMaterial({
      color: 0xffc20e,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide
    });
    var glowRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.30, 32), bottleHighlightMat);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.01;
    bulbGroup.add(glowRing);

    var hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.26, 2.38, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.y = 0.12;
    root.add(hitMesh);

    root.traverse(function (obj) { obj.userData.isBottle = true; });
    root.position.set(RX_BEAKER_X, BOTTLE_REST_Y, RX_BEAKER_Z);
    return root;
  }

  /* ───────────────────────── Droplet Physics & Reaction Transitions ───────────────────────── */
  function projectedNetDrops() {
    return state.drops + pendingBase - pendingAcid;
  }

  function willBeLocked() {
    return state.locked || (pendingAcid > 0 && projectedNetDrops() <= 0);
  }

  function currentMeniscusY() {
    var extraH = Math.min(state.totalDrops, MAX_DROPS * 2) * DROP_VOL_H;
    return 0.15 + BASE_LIQ_H + extraH;
  }

  function syncBeakerLiquidLevel() {
    if (!rxLiquidMesh || !rxMeniscusMesh) return;
    var extraH = Math.min(state.totalDrops, MAX_DROPS * 2) * DROP_VOL_H;
    var h = BASE_LIQ_H + extraH;
    rxLiquidMesh.scale.y = h / BASE_LIQ_H;
    rxLiquidMesh.position.y = 0.15 + h * 0.5;
    rxMeniscusMesh.position.y = 0.15 + h + 0.003;
    if (rippleMesh) rippleMesh.position.y = 0.15 + h + 0.014;
  }

  function syncThermometerColumn() {
    if (!thermColMesh) return;
    var topS = THERM_25_S + (state.displayTemp - 25.0) * THERM_S_PER_DEG;
    var baseS = 0.06;
    var len = Math.max(0.12, topS - baseS);
    thermColMesh.scale.y = len;
    thermColMesh.position.y = baseS + len * 0.5;
  }

  function spawnDroplet(x, startY, z, targetY, hexCol, onHit) {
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
    m.position.set(x, startY, z);
    m.castShadow = true;
    scene.add(m);
    activeDrops.push({ mesh: m, mat: mat, x: x, y: startY, z: z, vy: -1.1, targetY: targetY, onHit: onHit });
  }

  function clearActiveDrops() {
    activeDrops.forEach(function (d) {
      scene.remove(d.mesh);
      d.mat.dispose();
    });
    activeDrops = [];
    pendingBase = 0;
    pendingAcid = 0;
  }

  function applyDropDelta(delta) {
    if (state.locked) return;
    var nextDrops = LAB.clamp(state.drops + delta, 0, MAX_DROPS);
    if (nextDrops === state.drops) return;

    var curHex = lerpHex(state.prevHex, state.targetHex, state.mix);
    var wasExcess = state.drops > NEUTRAL_DROPS;

    if (delta > 0) state.baseDrops += 1;
    else state.acidDrops += 1;
    state.totalDrops = state.baseDrops + state.acidDrops;
    state.drops = nextDrops;

    if (state.drops === NEUTRAL_DROPS) state.everNeutral = true;
    if (state.drops > NEUTRAL_DROPS) state.everExcess = true;
    if (delta < 0 && wasExcess && state.drops <= NEUTRAL_DROPS) state.everReversed = true;

    // Once acid drops bring the solution back to starting acidic condition (pH 2.0), lock until Reset
    if (delta < 0 && state.drops === 0) {
      state.locked = true;
      state.everReversed = true;
    }

    var vis = visualForState(state.indicator, state.drops);
    state.prevHex = curHex;
    state.targetHex = vis.hex;
    state.targetOpacity = vis.opacity;
    state.mix = (state.prevHex.toLowerCase() === state.targetHex.toLowerCase()) ? 1 : 0.02;
    state.targetTemp = computeTemp(state.drops);

    anim.rippleT = 0;
    syncBeakerLiquidLevel();
    paintReactionLiquid(state.prevHex, state.targetHex, state.mix);
    updatePanelUI();
  }

  function triggerAddBaseDrop() {
    if (willBeLocked() || projectedNetDrops() >= MAX_DROPS) return;
    pendingBase += 1;
    anim.squeezeTimer = 0.36;
    updatePanelUI();
    spawnDroplet(RX_BEAKER_X, BOTTLE_REST_Y - DROPPER_TIP_OFFSET, RX_BEAKER_Z, currentMeniscusY(), '#93ccf6', function () {
      pendingBase = Math.max(0, pendingBase - 1);
      applyDropDelta(1);
    });
  }

  function triggerAddAcidDrop() {
    if (willBeLocked() || projectedNetDrops() <= 0) return;
    pendingAcid += 1;
    updatePanelUI();
    // Drop a clear acidic droplet into the reaction beaker — increases volume while lowering net base
    spawnDroplet(RX_BEAKER_X - 0.16, 2.05, RX_BEAKER_Z + 0.08, currentMeniscusY(), '#f4d36c', function () {
      pendingAcid = Math.max(0, pendingAcid - 1);
      applyDropDelta(-1);
    });
  }

  function resetReaction() {
    clearActiveDrops();
    state.drops = 0;
    state.baseDrops = 0;
    state.acidDrops = 0;
    state.totalDrops = 0;
    state.locked = false;
    state.everNeutral = false;
    state.everExcess = false;
    state.everReversed = false;
    var vis = visualForState(state.indicator, 0);
    state.prevHex = vis.hex;
    state.targetHex = vis.hex;
    state.curOpacity = vis.opacity;
    state.targetOpacity = vis.opacity;
    state.mix = 1;
    state.targetTemp = 25.0;
    anim.rippleT = -1;
    if (rippleMat) rippleMat.opacity = 0;
    syncBeakerLiquidLevel();
    paintReactionLiquid(vis.hex, vis.hex, 1);
    if (rxLiquidMat) rxLiquidMat.opacity = vis.opacity;
    updatePanelUI();
  }

  /* ───────────────────────── Right Panel UI Sync ───────────────────────── */
  function updatePanelUI() {
    var d = state.drops;
    var ph = computePh(d);
    var temp = computeTemp(d);
    var vis = visualForState(state.indicator, d);
    var proj = projectedNetDrops();
    var lockedOrLocking = willBeLocked();

    if (state.acidDrops > 0) {
      LAB.$('rx-drops').textContent = state.baseDrops + ' base + ' + state.acidDrops + ' acid';
    } else {
      LAB.$('rx-drops').textContent = state.baseDrops + (state.baseDrops === 1 ? ' base drop' : ' base drops');
    }

    var volEl = LAB.$('rx-vol');
    if (volEl) {
      var volMl = 100 + state.totalDrops * 4;
      volEl.textContent = volMl + ' mL' + (state.totalDrops > 0 ? ' (+' + (state.totalDrops * 4) + ' mL)' : '');
    }

    var phEl = LAB.$('rx-ph');
    if (d < NEUTRAL_DROPS) {
      phEl.textContent = ph.toFixed(1) + ' (Acidic)';
      phEl.className = 'pos';
    } else if (d === NEUTRAL_DROPS) {
      phEl.textContent = '7.0 (Neutral!)';
      phEl.className = 'ok';
    } else {
      phEl.textContent = ph.toFixed(1) + ' (Basic)';
      phEl.className = 'neg';
    }

    var tempEl = LAB.$('rx-temp');
    tempEl.textContent = temp.toFixed(1) + ' °C' + (d > 0 ? ' (+' + (temp - 25.0).toFixed(1) + ' °C)' : '');
    tempEl.className = d >= NEUTRAL_DROPS ? 'pos' : '';

    var colEl = LAB.$('rx-color');
    colEl.textContent = vis.label;
    colEl.className = vis.cls;

    var eqSub = LAB.$('rx-eq-sub');
    if (state.locked) {
      eqSub.textContent = 'Returned to original acidic condition (pH 2.0) with higher liquid volume — press Reset';
    } else if (d === 0) {
      eqSub.textContent = 'HCl + NaOH → NaCl + H₂O + Heat (add NaOH drops to begin)';
    } else if (d < NEUTRAL_DROPS) {
      eqSub.textContent = 'HCl + NaOH → NaCl + H₂O + Heat (acid still in excess — ' + (NEUTRAL_DROPS - d) + ' drops to neutral)';
    } else if (d === NEUTRAL_DROPS) {
      eqSub.textContent = 'Exact Neutralisation! All HCl reacted with NaOH → NaCl + H₂O + Peak Heat (31.0 °C)';
    } else {
      eqSub.textContent = 'Neutralisation complete + excess NaOH base → solution is now basic!';
    }

    LAB.$('rx-add-base').disabled = lockedOrLocking || proj >= MAX_DROPS;
    LAB.$('rx-add-acid').disabled = lockedOrLocking || proj <= 0;
    var resetBtn = LAB.$('rx-reset');
    resetBtn.disabled = false;
    resetBtn.classList.toggle('primary', state.locked);
    resetBtn.classList.toggle('secondary', !state.locked);

    if (chipEl) {
      if (state.locked) chipEl.textContent = 'Back to normal condition — press Reset to start over';
      else if (proj >= MAX_DROPS) chipEl.textContent = 'Max base added — press Add acid drop or Reset';
      else chipEl.textContent = 'Click NaOH dropper to add base drop (' + d + '/' + MAX_DROPS + ')';
    }

    var indName = state.indicator === 'phenol' ? 'phenolphthalein' : 'red rose extract';
    var exp = LAB.$('rx-explain');
    if (state.locked) {
      exp.innerHTML = '<b>Back to original acidic condition (pH 2.0)!</b> Adding <b>' + state.acidDrops + ' acid drops</b> reversed the base and increased the total beaker volume to <b>' + (100 + state.totalDrops * 4) + ' mL</b>. Press <b>Reset</b> to restore the beaker to its original starting state.';
    } else if (d === 0) {
      exp.innerHTML = 'The center beaker holds dilute <b>Hydrochloric acid (HCl)</b> with <b>' + indName + '</b> indicator at <b>25.0 °C</b>. Click the 3D <b>NaOH eye dropper</b> above the beaker to add base drop by drop.';
    } else if (d < NEUTRAL_DROPS) {
      exp.innerHTML = 'Each drop of <b>Sodium hydroxide (NaOH)</b> neutralises part of the acid, releasing heat so the thermometer rises by <b>+1.2 °C</b> per drop (now <b>' + temp.toFixed(1) + ' °C</b>). The solution is still acidic (pH <b>' + ph.toFixed(1) + '</b>).' + (state.acidDrops > 0 ? ' Adding acid drops keeps increasing the beaker volume!' : '');
    } else if (d === NEUTRAL_DROPS) {
      if (state.indicator === 'phenol') {
        exp.innerHTML = '<b>Exact Neutralisation!</b> At <b>5 net drops</b>, all acid and base have reacted to form <b>salt (NaCl), water, and heat</b> — pH hits <b>7.0</b> and temperature peaks at <b>31.0 °C</b>. Phenolphthalein stays colourless until one extra base drop tips the beaker basic!';
      } else {
        exp.innerHTML = '<b>Exact Neutralisation!</b> At <b>5 net drops</b>, acid and base completely cancel out to form <b>salt, water, and heat</b> — pH reaches <b>7.0</b>, temperature peaks at <b>31.0 °C</b>, and red rose extract turns <b>pale pinkish-rose</b>!';
      }
    } else {
      if (state.indicator === 'phenol') {
        exp.innerHTML = '<b>Excess Base!</b> With ' + d + ' net drops of NaOH, the solution is now <b>basic (pH ' + ph.toFixed(1) + ')</b>, so phenolphthalein turns vivid <b>magenta-pink</b>! Press <b>Add acid drop</b> to add acid (raising the volume further) until it returns to pH 2.0.';
      } else {
        exp.innerHTML = '<b>Excess Base!</b> With ' + d + ' net drops of NaOH, the solution is now <b>basic (pH ' + ph.toFixed(1) + ')</b>, turning red rose extract <b>emerald green</b>! Press <b>Add acid drop</b> to add acid (raising the volume further) until it returns to pH 2.0.';
      }
    }

    var stepNum = 1;
    if (state.everReversed) stepNum = 3;
    else if (state.everNeutral || state.everExcess) stepNum = 2;
    LAB.steps('rx-steps', stepNum);
  }

  /* ───────────────────────── Camera, Raycasting & Pointer Controls ───────────────────────── */
  function updateCamera(dt) {
    var k = Math.min(1, dt * 11);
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

  function resetCamera() {
    cam.tTheta = DEFAULT_CAM.theta;
    cam.tPhi = DEFAULT_CAM.phi;
    cam.tRadius = DEFAULT_CAM.radius;
    cam.tTx = DEFAULT_CAM.tx;
    cam.tTy = DEFAULT_CAM.ty;
  }

  function hitTestsBottle(clientX, clientY) {
    if (!canvas3d || !camera || !bottleGroup) return false;
    var rect = canvas3d.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    return raycaster.intersectObject(bottleGroup, true).length > 0;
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

    canvas3d = LAB.$('c-reactions');
    chipEl = LAB.$('rx-chip');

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

    scene.add(new THREE.HemisphereLight(0xf8fbff, 0xcbd5e1, 0.92));

    var keyLight = new THREE.DirectionalLight(0xfffaf2, 1.05);
    keyLight.position.set(4.5, 9.2, 6.2);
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
    fillLight.position.set(-5.5, 5.0, 4.0);
    scene.add(fillLight);

    var rimLight = new THREE.DirectionalLight(0xffffff, 0.30);
    rimLight.position.set(0, 6.0, -5.0);
    scene.add(rimLight);

    var woodPair = loadTexturePair('textures/wood-albedo.jpg', makeFallbackWood, 1, 1);
    var wallPair = loadTexturePair('textures/wall-albedo.jpg', makeFallbackWall, 4, 2);

    scene.add(buildStudioBackdrop(wallPair));
    scene.add(buildWoodenTable(woodPair));
    scene.add(buildBaseDisplayBeaker());
    scene.add(buildReactionBeaker());

    bottleGroup = buildEyeDropper();
    scene.add(bottleGroup);

    var initVis = visualForState(state.indicator, state.drops);
    state.prevHex = initVis.hex;
    state.targetHex = initVis.hex;
    state.curOpacity = initVis.opacity;
    state.targetOpacity = initVis.opacity;
    paintReactionLiquid(initVis.hex, initVis.hex, 1);
    rxLiquidMat.opacity = initVis.opacity;
    syncBeakerLiquidLevel();
    syncThermometerColumn();

    // Pointer listeners: click dropper -> add base drop; drag -> orbit; wheel/pinch -> zoom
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
      pointerMode = hitTestsBottle(ev.clientX, ev.clientY) ? 'bottleCandidate' : 'orbit';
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
          cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / d), 4.8, 13.8);
          pinchDist0 = d;
        }
        return;
      }
      if (pointerMode === 'bottleCandidate') {
        if (Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) >= 8) {
          pointerMode = 'orbit';
        }
      }
      if (pointerMode === 'orbit') {
        var dx = ev.clientX - lastPtr.x;
        var dy = ev.clientY - lastPtr.y;
        lastPtr.x = ev.clientX;
        lastPtr.y = ev.clientY;
        cam.tTheta = LAB.clamp(cam.tTheta - dx * 0.0075, -1.15, 1.15);
        cam.tPhi   = LAB.clamp(cam.tPhi   - dy * 0.0068,  0.38, 1.38);
      } else if (!pointerMode) {
        hoveredBottle = hitTestsBottle(ev.clientX, ev.clientY);
        var canDrop = !willBeLocked() && projectedNetDrops() < MAX_DROPS;
        canvas3d.style.cursor = (hoveredBottle && canDrop) ? 'pointer' : 'grab';
      }
    });

    function endPtr(ev) {
      var wasBottleClick = pointerMode === 'bottleCandidate' &&
        Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) < 8;
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (Object.keys(activePointers).length === 0) pointerMode = null;
      if (wasBottleClick) {
        triggerAddBaseDrop();
      }
    }
    canvas3d.addEventListener('pointerup', endPtr);
    canvas3d.addEventListener('pointercancel', endPtr);
    canvas3d.addEventListener('pointerleave', function () {
      if (!pointerMode) { hoveredBottle = false; canvas3d.style.cursor = 'grab'; }
    });

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.tRadius = LAB.clamp(cam.tRadius * (1 + Math.sign(ev.deltaY) * 0.08), 4.8, 13.8);
    }, { passive: false });

    LAB.$('btn-reset-view').addEventListener('click', resetCamera);

    if (window.ResizeObserver) new ResizeObserver(resize3D).observe(canvas3d);
    else window.addEventListener('resize', resize3D);
    resize3D();
    updateCamera(1);
  }

  /* ───────────────────────── Per-Frame Animation & Physics ───────────────────────── */
  function step3D(dt) {
    if (!initialized3D || !renderer) return;

    // Bulb squeeze impulse on click
    if (anim.squeezeTimer > 0) {
      anim.squeezeTimer = Math.max(0, anim.squeezeTimer - dt);
      anim.squeeze = Math.sin((anim.squeezeTimer / 0.36) * Math.PI);
    } else {
      anim.squeeze += (0 - anim.squeeze) * Math.min(1, dt * 14);
    }

    // Update falling droplets & dispose materials on hit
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

    // Smooth liquid colour sweep gradient
    if (state.mix < 1) {
      state.mix = Math.min(1, state.mix + dt * 1.45);
      paintReactionLiquid(state.prevHex, state.targetHex, state.mix);
    }
    if (Math.abs(state.targetOpacity - state.curOpacity) > 0.002) {
      state.curOpacity += (state.targetOpacity - state.curOpacity) * Math.min(1, dt * 6);
      if (rxLiquidMat) rxLiquidMat.opacity = state.curOpacity;
    }

    // Smooth physical rise/fall of 3D red thermometer column
    if (Math.abs(state.targetTemp - state.displayTemp) > 0.005) {
      state.displayTemp += (state.targetTemp - state.displayTemp) * Math.min(1, dt * 5.5);
      syncThermometerColumn();
    }

    // Meniscus splash ripple
    if (anim.rippleT >= 0) {
      anim.rippleT += dt * 2.2;
      if (anim.rippleT >= 1) {
        anim.rippleT = -1;
        rippleMat.opacity = 0;
      } else {
        var sc = 0.6 + anim.rippleT * 5.4;
        rippleMesh.scale.set(sc, sc, 1);
        rippleMat.opacity = (1 - anim.rippleT) * 0.65;
      }
    }

    // Steady eye dropper position (ZERO idle bobbing), ONLY bulbGroup pinches
    bottleGroup.position.set(RX_BEAKER_X, BOTTLE_REST_Y, RX_BEAKER_Z);
    var sq = anim.squeeze;
    if (bulbGroup) bulbGroup.scale.set(1 - sq * 0.24, 1 + sq * 0.04, 1 - sq * 0.24);
    var targetGlow = hoveredBottle && !willBeLocked() && projectedNetDrops() < MAX_DROPS ? 0.62 : 0.0;
    bottleHighlightMat.opacity += (targetGlow - bottleHighlightMat.opacity) * Math.min(1, dt * 12);

    updateCamera(dt);
    renderer.render(scene, camera);
  }

  /* ───────────────────────── Register Single Activity with kit main.js ───────────────────────── */
  LAB.register('reactions', {
    init: function () {
      init3D();

      LAB.seg('rx-indicator', function (v) {
        state.indicator = v;
        var vis = visualForState(state.indicator, state.drops);
        state.prevHex = lerpHex(state.prevHex, state.targetHex, state.mix);
        state.targetHex = vis.hex;
        state.targetOpacity = vis.opacity;
        state.mix = 0.02;
        paintReactionLiquid(state.prevHex, state.targetHex, state.mix);
        updatePanelUI();
      });

      LAB.$('rx-add-base').addEventListener('click', triggerAddBaseDrop);
      LAB.$('rx-add-acid').addEventListener('click', triggerAddAcidDrop);
      LAB.$('rx-reset').addEventListener('click', resetReaction);

      updatePanelUI();
    },
    show: function () {
      resize3D();
    },
    frame: function (dt) {
      step3D(dt);
    }
  });
})();
