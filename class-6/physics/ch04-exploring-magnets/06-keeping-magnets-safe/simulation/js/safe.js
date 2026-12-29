/* Activity 4.6: Keeping Magnets Safe
 * Tab 1 (Weaken magnet): 3D wooden lab table with a hovering 3D bar magnet, 3D Bunsen burner with static 3D flame,
 * 3D Nano-Banana-textured hammer rotating around a fixed pivot axis, and perfectly horizontal table drop test.
 * Tab 2 (Store safely): Clean 2D reference diagram showing proper storage for both a pair of bar magnets and a U-shaped magnet.
 */
(function () {
  var mode = 'damage'; // 'damage' | 'store'

  // Demagnetisation state
  var HEAT_DROP_PER_SEC = 5; // gradual demagnetisation rate while heated (5% every second)
  var strength = 100; // 0..100 (smooth float)
  var lastDisplayedPct = -1;
  var lastAction = 'none'; // 'none' | 'heat' | 'hammer' | 'drop' | 'reset'
  var testedDamage = false;
  var viewedStore = false;

  // World dimensions (tabletop sits cleanly at y = 0)
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;

  // 3D Bar magnet dimensions & hover position above table
  var BAR_L = 2.60;
  var BAR_H = 0.42;
  var BAR_D = 0.76;
  var MAG_HOVER_Y = 2.08;          // bottom at 1.87, top at 2.29
  var MAG_TABLE_Y = BAR_H * 0.5;   // 0.21 — flush on tabletop y = 0

  // 3D Bunsen burner slide positions
  var BURNER_OFF_X = -3.95;
  var BURNER_CENTER_X = 0.0;

  // 3D Hammer fixed pivot axis (grip end of handle)
  // At rotation.z = 0, steel head bottom face (local y = -0.45) lands flush on magnet top (y = 2.29)
  var HAMMER_HANDLE_LEN = 2.35;
  var HAMMER_PIVOT_X = HAMMER_HANDLE_LEN;
  var HAMMER_PIVOT_Y = MAG_HOVER_Y + BAR_H * 0.5 + 0.45; // 2.74
  var HAMMER_POISED_ANG = -0.52;

  // Active 3D tool & animation state
  var activeTool = 'none'; // 'none' | 'heat' | 'hammer' | 'drop'
  var burnerX = BURNER_OFF_X;
  var burnerTargetX = BURNER_OFF_X;
  var burnerVisible = false;
  var heatGlow = 0;

  var hammerVisible = false;
  var hammerAngle = HAMMER_POISED_ANG;
  var hammerStartAng = HAMMER_POISED_ANG;
  var hammerAnimT = -1; // -1 = idle/poised, >=0 = running 2-strike cycle
  var hammerHit1 = false;
  var hammerHit2 = false;
  var magCurrentY = MAG_HOVER_Y;
  var magJoltY = 0;
  var magJoltV = 0;

  var dropAnimT = -1;      // -1 = idle, >=0 = running horizontal drop cycle
  var dropDelay = 0;       // brief wait if burner is clearing out from below magnet
  var dropHitDone = false;

  // Impact shockwave ring (tabletop drop impact or magnet-top hammer impact)
  var shockRingT = -1;

  // Three.js scene references
  var canvas3d, renderer, scene, camera;
  var magnetGroup, magnetBodyMats = [];
  var burnerGroup, flameLight;
  var hammerPivot;
  var shockRingMesh, shockRingMat;
  var texCanvases = {}, texMap = {};
  var hammerWoodTex, hammerWoodBump, hammerSteelTex, hammerSteelBump;

  // Floating strength bar HUD above the 3D magnet
  var hudEl, hudPctEl, hudFillEl;
  var hudProjVec = new THREE.Vector3();
  var hudLiftPx = 22;

  // 2D Safe storage canvas state
  var canvas2d, st2d = null;

  // 3D Orbit camera state
  var DEFAULT_CAM = { theta: 0.22, phi: 1.14, radius: 9.7, ty: 1.38 };
  var targetVec = new THREE.Vector3(0, DEFAULT_CAM.ty, 0);
  var cam = {
    theta: DEFAULT_CAM.theta, phi: DEFAULT_CAM.phi, radius: DEFAULT_CAM.radius, ty: DEFAULT_CAM.ty,
    tTheta: DEFAULT_CAM.theta, tPhi: DEFAULT_CAM.phi, tRadius: DEFAULT_CAM.radius, tTy: DEFAULT_CAM.ty
  };

  // Pointer orbit / pinch state
  var pointerMode = null; // 'orbit' | 'pinch' | null
  var lastPtr = { x: 0, y: 0 };
  var activePointers = {};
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

  function easeOutCubic(u) {
    u = LAB.clamp(u, 0, 1);
    return 1 - Math.pow(1 - u, 3);
  }

  function easeInOutCubic(u) {
    u = LAB.clamp(u, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }

  /* ───────────────────────── Nano Banana Texture Loaders (Magnet, Hammer Wood, Hammer Steel) ───────────────────────── */
  function makeCanvasTex(key, w, h, isData) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var tex = new THREE.CanvasTexture(c);
    if (!isData) setSRGB(tex);
    tex.anisotropy = 4;
    texCanvases[key] = c;
    texMap[key] = tex;
    return tex;
  }

  function drawSplitMetal(ctx, img, w, h, flipped) {
    if (img) {
      if (!flipped) {
        ctx.drawImage(img, 0, 0, img.width, img.height, 0, 0, w, h);
      } else {
        var rw = Math.floor(img.width * 0.48);
        var bx = Math.ceil(img.width * 0.52);
        ctx.drawImage(img, bx, 0, img.width - bx, img.height, 0, 0, w / 2, h);
        ctx.drawImage(img, 0, 0, rw, img.height, w / 2, 0, w / 2, h);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(w / 2 - 2, 0, 4, h);
      }
    } else {
      ctx.fillStyle = flipped ? '#1a66c4' : '#c81e3a';
      ctx.fillRect(0, 0, w / 2, h);
      ctx.fillStyle = flipped ? '#c81e3a' : '#1a66c4';
      ctx.fillRect(w / 2, 0, w / 2, h);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(w / 2 - 2, 0, 4, h);
    }
  }

  function paintMagnetTextures(img) {
    // 1. Top face (+Y): crisp N (left) and S (right)
    (function () {
      var c = texCanvases.barTop, ctx = c.getContext('2d'), w = c.width, h = c.height;
      drawSplitMetal(ctx, img, w, h);
      var grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(255,255,255,0.22)');
      grad.addColorStop(0.14, 'rgba(255,255,255,0.03)');
      grad.addColorStop(0.86, 'rgba(0,0,0,0.04)');
      grad.addColorStop(1, 'rgba(0,0,0,0.20)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, w - 4, h - 4);

      ctx.font = '800 72px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillText('N', w * 0.22 + 2, h * 0.52 + 2);
      ctx.fillText('S', w * 0.78 + 2, h * 0.52 + 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText('N', w * 0.22, h * 0.52);
      ctx.fillText('S', w * 0.78, h * 0.52);
      texMap.barTop.needsUpdate = true;
    })();

    // 2. Front (+Z: u=0 is -X Red, u=1 is +X Blue) & Back (-Z: u=0 is +X Blue, u=1 is -X Red) — clean split metal only (N & S stay on top main face)
    [
      { key: 'barFront', flipped: false },
      { key: 'barBack',  flipped: true  }
    ].forEach(function (cfg) {
      var c = texCanvases[cfg.key], ctx = c.getContext('2d'), w = c.width, h = c.height;
      drawSplitMetal(ctx, img, w, h, cfg.flipped);
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(255,255,255,0.18)');
      g.addColorStop(0.5, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.22)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      texMap[cfg.key].needsUpdate = true;
    });

    // 3. Bottom face (-Y)
    (function () {
      var c = texCanvases.barBot, ctx = c.getContext('2d'), w = c.width, h = c.height;
      drawSplitMetal(ctx, img, w, h);
      texMap.barBot.needsUpdate = true;
    })();

    // 4. Pure Crimson Red (-X) and Cobalt Blue (+X) ends
    (function () {
      var c = texCanvases.redEnd, ctx = c.getContext('2d'), w = c.width, h = c.height;
      if (img) ctx.drawImage(img, 0, 0, Math.floor(img.width * 0.47), img.height, 0, 0, w, h);
      else { ctx.fillStyle = '#c81e3a'; ctx.fillRect(0, 0, w, h); }
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      texMap.redEnd.needsUpdate = true;
    })();

    (function () {
      var c = texCanvases.blueEnd, ctx = c.getContext('2d'), w = c.width, h = c.height;
      if (img) {
        var sx = Math.ceil(img.width * 0.53);
        ctx.drawImage(img, sx, 0, img.width - sx, img.height, 0, 0, w, h);
      } else { ctx.fillStyle = '#1a66c4'; ctx.fillRect(0, 0, w, h); }
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      texMap.blueEnd.needsUpdate = true;
    })();

    // 5. Brushed metal bump map
    (function () {
      var c = texCanvases.magBump, ctx = c.getContext('2d'), w = c.width, h = c.height;
      if (img) {
        ctx.filter = 'grayscale(100%) contrast(150%)';
        ctx.drawImage(img, 0, 0, img.width, img.height, 0, 0, w, h);
        ctx.filter = 'none';
      } else {
        ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, w, h);
      }
      texMap.magBump.needsUpdate = true;
    })();
  }

  function initImageTexturePair(src, fallbackFn, repeatX, repeatY) {
    var cAlbedo = document.createElement('canvas');
    cAlbedo.width = 512; cAlbedo.height = 512;
    fallbackFn(cAlbedo.getContext('2d'), 512, 512);

    var cBump = document.createElement('canvas');
    cBump.width = 256; cBump.height = 256;
    var bCtx = cBump.getContext('2d');
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, 256, 256);

    var tAlb = new THREE.CanvasTexture(cAlbedo);
    setSRGB(tAlb);
    tAlb.anisotropy = 4;
    if (repeatX || repeatY) {
      tAlb.wrapS = THREE.RepeatWrapping;
      tAlb.wrapT = THREE.RepeatWrapping;
      tAlb.repeat.set(repeatX || 1, repeatY || 1);
    }

    var tBump = new THREE.CanvasTexture(cBump);
    if (repeatX || repeatY) {
      tBump.wrapS = THREE.RepeatWrapping;
      tBump.wrapT = THREE.RepeatWrapping;
      tBump.repeat.set(repeatX || 1, repeatY || 1);
    }

    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function () {
      cAlbedo.getContext('2d').drawImage(img, 0, 0, 512, 512);
      tAlb.needsUpdate = true;
      bCtx.filter = 'grayscale(100%) contrast(155%)';
      bCtx.drawImage(img, 0, 0, 256, 256);
      bCtx.filter = 'none';
      tBump.needsUpdate = true;
    };
    img.src = src;
    return { albedo: tAlb, bump: tBump };
  }

  /* ───────────────────────── Procedural Table Wood & Lab Floor Textures ───────────────────────── */
  function makeWoodTexture(seedVal) {
    var c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#875732';
    ctx.fillRect(0, 0, 1024, 512);

    var rand = seeded(seedVal || 6042026);
    for (var p = 0; p < 4; p++) {
      var py = p * 128;
      ctx.fillStyle = p % 2 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,225,188,0.04)';
      ctx.fillRect(0, py, 1024, 128);
      ctx.fillStyle = 'rgba(42,20,8,0.22)';
      ctx.fillRect(0, py, 1024, 2);
    }
    for (var i = 0; i < 520; i++) {
      var y = rand() * 512;
      var h = 1 + rand() * 3.2;
      var dark = rand() > 0.4;
      ctx.fillStyle = dark
        ? 'rgba(46, 22, 8, ' + (0.05 + rand() * 0.13) + ')'
        : 'rgba(196, 142, 92, ' + (0.05 + rand() * 0.10) + ')';
      ctx.fillRect(0, y, 1024, h);
    }
    ctx.strokeStyle = 'rgba(42,20,8,0.25)';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 1014, 502);

    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.anisotropy = 4;
    return tex;
  }

  function makeFloorTexture() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#e7edf4';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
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

  /* ───────────────────────── 3D Models: Table, Bar Magnet, Bunsen Burner + Static Flame, Hammer ───────────────────────── */
  function buildWoodenTable() {
    var g = new THREE.Group();
    var woodTex = makeWoodTexture(6042026);
    var woodTopMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.64, metalness: 0.04 });
    var woodLegMat = new THREE.MeshStandardMaterial({ map: woodTex, color: 0xe2ccb8, roughness: 0.72, metalness: 0.03 });
    var apronMat = new THREE.MeshStandardMaterial({ color: 0x6b4224, roughness: 0.76, metalness: 0.03 });

    // Main tabletop (top surface sits exactly at y = 0)
    var topMesh = new THREE.Mesh(new THREE.BoxGeometry(TABLE_W, TABLE_THICK, TABLE_D), woodTopMat);
    topMesh.position.y = -TABLE_THICK * 0.5;
    topMesh.receiveShadow = true;
    topMesh.castShadow = true;
    g.add(topMesh);

    // Subtle dark-wood underside apron rails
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

    // 4 sturdy tapered wooden legs down to lab floor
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

  function buildBarMagnet() {
    var g = new THREE.Group();
    magnetBodyMats = [];
    var commonMat = {
      metalness: 0.34,
      roughness: 0.36,
      bumpMap: texMap.magBump,
      bumpScale: 0.008,
      emissive: new THREE.Color(0xff4500),
      emissiveIntensity: 0
    };

    // BoxGeometry(BAR_L, BAR_H, BAR_D): [+X (S), -X (N), +Y (top), -Y (bot), +Z (front), -Z (back)]
    var maps = [
      texMap.blueEnd,
      texMap.redEnd,
      texMap.barTop,
      texMap.barBot,
      texMap.barFront,
      texMap.barBack
    ];
    for (var i = 0; i < maps.length; i++) {
      magnetBodyMats.push(new THREE.MeshStandardMaterial(Object.assign({ map: maps[i] }, commonMat)));
    }

    var body = new THREE.Mesh(new THREE.BoxGeometry(BAR_L, BAR_H, BAR_D), magnetBodyMats);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Center machined steel divider seam
    var steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.82, roughness: 0.26 });
    var seam = new THREE.Mesh(new THREE.BoxGeometry(0.024, BAR_H + 0.008, BAR_D + 0.008), steelMat);
    g.add(seam);

    // Metallic pole tip bevel caps at -X (N) and +X (S)
    var tipMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.74, roughness: 0.32 });
    [-1, 1].forEach(function (dir) {
      var cap = new THREE.Mesh(new THREE.BoxGeometry(0.032, BAR_H - 0.04, BAR_D - 0.04), tipMat);
      cap.position.x = dir * (BAR_L * 0.5 + 0.004);
      cap.castShadow = true;
      g.add(cap);
    });

    return g;
  }

  function makeFlameLathe(height, maxR) {
    // Smooth volumetric 3D teardrop flame silhouette (completely static)
    var pts = [];
    var segs = 22;
    for (var i = 0; i <= segs; i++) {
      var u = i / segs;
      var y = u * height;
      var r;
      if (u === 0) {
        r = maxR * 0.44;
      } else if (u === 1) {
        r = 0.002;
      } else if (u < 0.28) {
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

    // 1. Heavy sculpted cast-iron circular foot (resting cleanly on y = 0)
    var basePts = [
      new THREE.Vector2(0.001, 0.00),
      new THREE.Vector2(0.62, 0.00),
      new THREE.Vector2(0.63, 0.045),
      new THREE.Vector2(0.56, 0.09),
      new THREE.Vector2(0.32, 0.13),
      new THREE.Vector2(0.22, 0.18),
      new THREE.Vector2(0.17, 0.22),
      new THREE.Vector2(0.001, 0.22)
    ];
    var baseMesh = new THREE.Mesh(new THREE.LatheGeometry(basePts, 32), baseMat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    g.add(baseMesh);

    // 2. Vertical burner barrel / chimney (y = 0.20 .. 1.16)
    var barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.126, 0.96, 28), barrelMat);
    barrel.position.y = 0.68;
    barrel.castShadow = true;
    barrel.receiveShadow = true;
    g.add(barrel);

    // Flared top nozzle ring + dark hollow bore
    var nozzleLip = new THREE.Mesh(new THREE.CylinderGeometry(0.140, 0.126, 0.048, 28), barrelMat);
    nozzleLip.position.y = 1.16;
    nozzleLip.castShadow = true;
    g.add(nozzleLip);

    var bore = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.014, 20), darkMat);
    bore.position.y = 1.182;
    g.add(bore);

    // 3. Brass air-regulator collar sleeve with front/back air intake ports
    var collar = new THREE.Mesh(new THREE.CylinderGeometry(0.158, 0.158, 0.22, 28), brassMat);
    collar.position.y = 0.36;
    collar.castShadow = true;
    g.add(collar);

    // Knurled brass flange rings above & below collar
    [0.255, 0.465].forEach(function (ry) {
      var ring = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.168, 0.022, 28), brassMat);
      ring.position.y = ry;
      g.add(ring);
    });

    // Dark recessed air intake holes on front (+Z) and back (-Z) of collar
    [-1, 1].forEach(function (dir) {
      var hole = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.025, 16), darkMat);
      hole.rotation.x = Math.PI / 2;
      hole.position.set(0, 0.36, dir * 0.152);
      g.add(hole);
    });

    // 4. Side horizontal gas inlet arm + ribbed hose barb extending along +X
    var inletArm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.42, 16), brassMat);
    inletArm.rotation.z = Math.PI / 2;
    inletArm.position.set(0.32, 0.23, 0);
    inletArm.castShadow = true;
    g.add(inletArm);

    for (var b = 0; b < 3; b++) {
      var barb = new THREE.Mesh(new THREE.ConeGeometry(0.064 - b * 0.004, 0.055, 16), brassMat);
      barb.rotation.z = -Math.PI / 2;
      barb.position.set(0.45 + b * 0.052, 0.23, 0);
      g.add(barb);
    }

    // 5. Static 3D volumetric teardrop flame (no movement or flicker!)
    // Starts cleanly at nozzle mouth y = 1.175 and rises to y = 1.815 (just under hovering magnet at y = 1.87)
    var flameGroup = new THREE.Group();
    flameGroup.position.y = 1.175;

    var innerCore = new THREE.Mesh(
      makeFlameLathe(0.30, 0.088),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 })
    );
    innerCore.renderOrder = 4;
    flameGroup.add(innerCore);

    var midBody = new THREE.Mesh(
      makeFlameLathe(0.48, 0.142),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.68, depthWrite: false })
    );
    midBody.renderOrder = 5;
    flameGroup.add(midBody);

    var outerShell = new THREE.Mesh(
      makeFlameLathe(0.64, 0.194),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.42, depthWrite: false })
    );
    outerShell.renderOrder = 6;
    flameGroup.add(outerShell);

    g.add(flameGroup);

    // Static warm flame illumination onto underside of magnet & table
    flameLight = new THREE.PointLight(0xff7b24, 0, 4.4, 1.5);
    flameLight.position.set(0, 1.58, 0);
    g.add(flameLight);

    return g;
  }

  function buildHammer() {
    // Pivot origin (0, 0, 0) is the FIXED AXIS at the grip end of the wooden handle!
    // Handle runs along local -X from x = 0 to x = -HAMMER_HANDLE_LEN (-2.35).
    // At rotation.z = 0, forged steel striking face bottom (local y = -0.45) makes flush contact with magnet top!
    var pivot = new THREE.Group();

    var woodMat = new THREE.MeshStandardMaterial({
      map: hammerWoodTex,
      bumpMap: hammerWoodBump,
      bumpScale: 0.010,
      color: 0xffffff,
      roughness: 0.58,
      metalness: 0.03
    });

    var forgedSteelMat = new THREE.MeshStandardMaterial({
      map: hammerSteelTex,
      bumpMap: hammerSteelBump,
      bumpScale: 0.012,
      color: 0xd8e1ec,
      metalness: 0.34,
      roughness: 0.42
    });

    var polishedFaceMat = new THREE.MeshStandardMaterial({
      map: hammerSteelTex,
      color: 0xe6edf5,
      metalness: 0.48,
      roughness: 0.24
    });

    // 1. Ergonomic sculpted hickory handle (LatheGeometry along local -X, oval cross-section)
    var handlePts = [];
    var hSegs = 24;
    for (var i = 0; i <= hSegs; i++) {
      var u = i / hSegs; // 0 = butt grip at x=0, 1 = head eye at x=-HAMMER_HANDLE_LEN
      var y = u * HAMMER_HANDLE_LEN;
      var r;
      if (u < 0.03) {
        r = 0.03 + (u / 0.03) * 0.115; // rounded grip butt cap
      } else if (u < 0.34) {
        // Comfortable slight flare at grip palm
        var g1 = (u - 0.03) / 0.31;
        r = 0.145 - Math.sin(g1 * Math.PI * 0.5) * 0.022;
      } else if (u < 0.78) {
        // Sleek tapered waist along shaft
        var g2 = (u - 0.34) / 0.44;
        r = 0.123 - Math.sin(g2 * Math.PI) * 0.024;
      } else {
        // Slight swell entering the hammer head eye
        var g3 = (u - 0.78) / 0.22;
        r = 0.123 + g3 * 0.014;
      }
      handlePts.push(new THREE.Vector2(r, y));
    }
    var handleGeo = new THREE.LatheGeometry(handlePts, 24);
    var handleMesh = new THREE.Mesh(handleGeo, woodMat);
    // Rotate +Y lathe axis to point along -X (so u=0 is at x=0, u=1 is at x=-2.35)
    handleMesh.rotation.z = Math.PI / 2;
    handleMesh.scale.set(1.0, 1.0, 0.70); // authentic oval hammer-handle grip cross-section
    handleMesh.castShadow = true;
    handleMesh.receiveShadow = true;
    pivot.add(handleMesh);

    // Steel ferrule collar just where wood enters the forged head
    var collar = new THREE.Mesh(new THREE.CylinderGeometry(0.140, 0.132, 0.10, 20), forgedSteelMat);
    collar.rotation.z = Math.PI / 2;
    collar.scale.set(1.0, 1.0, 0.72);
    collar.position.x = -HAMMER_HANDLE_LEN + 0.22;
    collar.castShadow = true;
    pivot.add(collar);

    // 2. Forged Carbon-Steel Claw Hammer Head centered at local x = -HAMMER_HANDLE_LEN
    var head = new THREE.Group();
    head.position.set(-HAMMER_HANDLE_LEN, 0, 0);

    // Central forged eye cheek block
    var cheek = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.34), forgedSteelMat);
    cheek.castShadow = true;
    cheek.receiveShadow = true;
    head.add(cheek);

    // Side beveled cheek plates for crisp forged silhouette
    [-1, 1].forEach(function (side) {
      var plate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.03), forgedSteelMat);
      plate.position.z = side * 0.175;
      head.add(plate);
    });

    // Tapered neck + cylindrical striking poll extending downward (-Y)
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.160, 0.18, 24), forgedSteelMat);
    neck.position.y = -0.25;
    neck.castShadow = true;
    head.add(neck);

    var poll = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.170, 0.10, 24), forgedSteelMat);
    poll.position.y = -0.38;
    poll.castShadow = true;
    head.add(poll);

    // Polished machined striking face (bottom sits at EXACT local y = -0.45)
    var face = new THREE.Mesh(new THREE.CylinderGeometry(0.166, 0.156, 0.04, 24), polishedFaceMat);
    face.position.y = -0.43;
    face.castShadow = true;
    head.add(face);

    // Curved forged carpenter claw extending upward (+Y) and curving smoothly back (+X)
    var clawShape = new THREE.Shape();
    clawShape.moveTo(-0.15, 0.12);
    clawShape.quadraticCurveTo(-0.14, 0.36, 0.04, 0.48);
    clawShape.quadraticCurveTo(0.24, 0.56, 0.46, 0.47);
    clawShape.lineTo(0.42, 0.40);
    clawShape.quadraticCurveTo(0.24, 0.45, 0.13, 0.33);
    clawShape.quadraticCurveTo(0.09, 0.24, 0.14, 0.12);
    clawShape.closePath();

    var clawGeo = new THREE.ExtrudeGeometry(clawShape, {
      depth: 0.092,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.014,
      bevelSegments: 2,
      curveSegments: 16
    });
    // Two parallel curved claw prongs separated by the classic nail-puller V-slot
    [-0.132, 0.040].forEach(function (zPos) {
      var prong = new THREE.Mesh(clawGeo, forgedSteelMat);
      prong.position.z = zPos;
      prong.castShadow = true;
      prong.receiveShadow = true;
      head.add(prong);
    });

    pivot.add(head);
    return pivot;
  }

  /* ───────────────────────── 3D Scene Initialization & Camera ───────────────────────── */
  function resize3D() {
    if (!renderer || !canvas3d || !camera) return;
    var r = canvas3d.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  }

  function applyCamera() {
    if (!camera) return;
    targetVec.set(0, cam.ty, 0);
    var sinP = Math.sin(cam.phi);
    camera.position.set(
      targetVec.x + cam.radius * sinP * Math.sin(cam.theta),
      targetVec.y + cam.radius * Math.cos(cam.phi),
      targetVec.z + cam.radius * sinP * Math.cos(cam.theta)
    );
    camera.lookAt(targetVec);
  }

  function resetCamera() {
    cam.tTheta = DEFAULT_CAM.theta;
    cam.tPhi = DEFAULT_CAM.phi;
    cam.tRadius = DEFAULT_CAM.radius;
    cam.tTy = DEFAULT_CAM.ty;
  }

  function init3D() {
    canvas3d = LAB.$('c-safe-3d');

    renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, alpha: false, powerPreference: 'high-performance' });
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    else if ('outputEncoding' in renderer && THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe8eef6);

    camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    applyCamera();

    // Clean bright lab studio lighting
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.02));

    var keyLight = new THREE.DirectionalLight(0xfffaf0, 1.15);
    keyLight.position.set(5.5, 9.8, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    var sc = 6.8;
    keyLight.shadow.camera.left = -sc;
    keyLight.shadow.camera.right = sc;
    keyLight.shadow.camera.top = sc;
    keyLight.shadow.camera.bottom = -sc;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    var fillLight = new THREE.DirectionalLight(0xdbeafe, 0.45);
    fillLight.position.set(-6.0, 5.2, -4.5);
    scene.add(fillLight);

    var frontRim = new THREE.DirectionalLight(0xffffff, 0.24);
    frontRim.position.set(0, 3.2, 7.5);
    scene.add(frontRim);

    // Prepare Nano Banana Magnet textures (with instant procedural fallback)
    makeCanvasTex('barTop', 512, 192);
    makeCanvasTex('barFront', 512, 128);
    makeCanvasTex('barBack', 512, 128);
    makeCanvasTex('barBot', 512, 192);
    makeCanvasTex('redEnd', 128, 128);
    makeCanvasTex('blueEnd', 128, 128);
    makeCanvasTex('magBump', 512, 192, true);
    paintMagnetTextures(null);

    var magImg = new Image();
    magImg.crossOrigin = 'anonymous';
    magImg.onload = function () { paintMagnetTextures(magImg); };
    magImg.src = 'textures/magnet-albedo.jpg';

    // Prepare Nano Banana Hammer textures (hickory wood handle & forged dark carbon steel head)
    var woodPair = initImageTexturePair('textures/hammer-wood-albedo.jpg', function (ctx, w, h) {
      ctx.fillStyle = '#b4834e';
      ctx.fillRect(0, 0, w, h);
      var r = seeded(771);
      for (var i = 0; i < 180; i++) {
        ctx.fillStyle = r() > 0.5 ? 'rgba(84,48,18,0.16)' : 'rgba(222,182,126,0.14)';
        ctx.fillRect(r() * w, 0, 2 + r() * 5, h);
      }
    }, 1, 2);
    hammerWoodTex = woodPair.albedo;
    hammerWoodBump = woodPair.bump;

    var steelPair = initImageTexturePair('textures/hammer-steel-albedo.jpg', function (ctx, w, h) {
      ctx.fillStyle = '#565d66';
      ctx.fillRect(0, 0, w, h);
      var r = seeded(883);
      for (var i = 0; i < 420; i++) {
        var v = Math.floor(70 + r() * 44);
        ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + 4) + ')';
        ctx.fillRect(r() * w, r() * h, 4 + r() * 14, 4 + r() * 14);
      }
    }, 1, 1);
    hammerSteelTex = steelPair.albedo;
    hammerSteelBump = steelPair.bump;

    // Classroom tiled floor
    var floor = new THREE.Mesh(
      new THREE.PlaneGeometry(44, 44),
      new THREE.MeshStandardMaterial({ map: makeFloorTexture(), roughness: 0.88, metalness: 0.02 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FLOOR_Y;
    floor.receiveShadow = true;
    scene.add(floor);

    // 3D Wooden lab table
    scene.add(buildWoodenTable());

    // Floating 3D bar magnet
    magnetGroup = buildBarMagnet();
    magnetGroup.position.set(0, MAG_HOVER_Y, 0);
    scene.add(magnetGroup);

    // 3D Bunsen burner with static 3D flame (starts off to left edge & hidden)
    burnerGroup = buildBunsenBurner();
    burnerGroup.position.set(BURNER_OFF_X, 0, 0);
    burnerGroup.visible = false;
    scene.add(burnerGroup);

    // 3D Hammer pivoted around its fixed axis point
    hammerPivot = buildHammer();
    hammerPivot.position.set(HAMMER_PIVOT_X, HAMMER_PIVOT_Y, 0);
    hammerPivot.rotation.z = HAMMER_POISED_ANG;
    hammerPivot.visible = false;
    scene.add(hammerPivot);

    // Crisp subtle impact shockwave ring (reused for drop & hammer impacts)
    shockRingMat = new THREE.MeshBasicMaterial({
      color: 0xdc143c,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    shockRingMesh = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.30, 32), shockRingMat);
    shockRingMesh.rotation.x = -Math.PI / 2;
    shockRingMesh.visible = false;
    scene.add(shockRingMesh);

    setupOrbitControls();

    if (window.ResizeObserver) new ResizeObserver(resize3D).observe(canvas3d);
    else window.addEventListener('resize', resize3D);
    resize3D();
  }

  function setupOrbitControls() {
    canvas3d.style.cursor = 'grab';

    canvas3d.addEventListener('pointerdown', function (ev) {
      activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      try { canvas3d.setPointerCapture(ev.pointerId); } catch (e) {}

      var keys = Object.keys(activePointers);
      if (keys.length === 2) {
        var p1 = activePointers[keys[0]], p2 = activePointers[keys[1]];
        pinchDist0 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        pointerMode = 'pinch';
        return;
      }

      pointerMode = 'orbit';
      lastPtr.x = ev.clientX;
      lastPtr.y = ev.clientY;
      canvas3d.style.cursor = 'grabbing';
    });

    canvas3d.addEventListener('pointermove', function (ev) {
      if (activePointers[ev.pointerId]) {
        activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      }

      if (pointerMode === 'pinch') {
        var keys = Object.keys(activePointers);
        if (keys.length === 2) {
          var p1 = activePointers[keys[0]], p2 = activePointers[keys[1]];
          var d = Math.hypot(p2.x - p1.x, p2.y - p1.y);
          if (pinchDist0 > 10 && d > 10) {
            cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / d), 5.6, 16.5);
            pinchDist0 = d;
          }
        }
        return;
      }

      if (pointerMode === 'orbit') {
        var dx = ev.clientX - lastPtr.x;
        var dy = ev.clientY - lastPtr.y;
        lastPtr.x = ev.clientX;
        lastPtr.y = ev.clientY;
        cam.tTheta -= dx * 0.008;
        cam.tPhi = LAB.clamp(cam.tPhi - dy * 0.007, 0.28, 1.48);
      }
    });

    function onUp(ev) {
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      var keys = Object.keys(activePointers);
      if (keys.length === 0) {
        pointerMode = null;
        canvas3d.style.cursor = 'grab';
      } else if (keys.length === 1) {
        var rem = activePointers[keys[0]];
        lastPtr.x = rem.x;
        lastPtr.y = rem.y;
        pointerMode = 'orbit';
      }
    }

    canvas3d.addEventListener('pointerup', onUp);
    canvas3d.addEventListener('pointercancel', onUp);

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      var factor = ev.deltaY > 0 ? 1.08 : 0.92;
      cam.tRadius = LAB.clamp(cam.tRadius * factor, 5.6, 16.5);
    }, { passive: false });
  }

  /* ───────────────────────── Actions: Heat, Hammer, Drop, Reset ───────────────────────── */
  function syncHeatButton() {
    var btn = LAB.$('k-heat');
    if (!btn) return;
    var heating = activeTool === 'heat';
    btn.textContent = heating ? 'Stop heat' : 'Heat';
    btn.classList.toggle('heating', heating);
  }

  function triggerShockRing(yPos, colorHex) {
    shockRingMesh.position.set(0, yPos, 0);
    shockRingMat.color.setHex(colorHex || 0xdc143c);
    shockRingMesh.scale.set(0.5, 0.5, 1);
    shockRingMat.opacity = 0.72;
    shockRingMesh.visible = true;
    shockRingT = 0;
  }

  function toggleHeat() {
    if (activeTool === 'heat') {
      // Stop heating and slide the Bunsen burner smoothly away
      activeTool = 'none';
      burnerTargetX = BURNER_OFF_X;
      syncHeatButton();
      updateUI();
      return;
    }

    testedDamage = true;
    lastAction = 'heat';
    activeTool = 'heat';
    dropAnimT = -1;
    dropDelay = 0;
    hammerAnimT = -1;
    hammerVisible = false;
    if (hammerPivot) hammerPivot.visible = false;

    if (!burnerVisible) {
      burnerX = BURNER_OFF_X;
      burnerVisible = true;
      if (burnerGroup) {
        burnerGroup.position.x = burnerX;
        burnerGroup.visible = true;
      }
    }
    burnerTargetX = BURNER_CENTER_X;
    syncHeatButton();
    updateUI();
  }

  function applyDamage(kind, amount) {
    testedDamage = true;
    lastAction = kind;
    strength = Math.max(0, strength - amount);

    if (kind === 'hammer') {
      activeTool = 'hammer';
      dropAnimT = -1;
      dropDelay = 0;
      // Slide burner clear if it was under the magnet
      burnerTargetX = BURNER_OFF_X;

      hammerVisible = true;
      if (hammerPivot) hammerPivot.visible = true;
      hammerStartAng = hammerAngle;
      hammerAnimT = 0;
      hammerHit1 = false;
      hammerHit2 = false;
    } else if (kind === 'drop') {
      activeTool = 'drop';
      hammerAnimT = -1;
      hammerVisible = false;
      if (hammerPivot) hammerPivot.visible = false;

      // Clear burner completely before dropping so magnet falls unobstructed onto bare table
      if (burnerVisible && burnerX > -2.4) {
        burnerTargetX = BURNER_OFF_X;
        dropDelay = 0.28;
      } else {
        burnerTargetX = BURNER_OFF_X;
        dropDelay = 0;
      }
      dropAnimT = 0;
      dropHitDone = false;
    }

    syncHeatButton();
    updateUI();
  }

  function resetMagnet() {
    strength = 100;
    lastDisplayedPct = -1;
    lastAction = 'reset';
    activeTool = 'none';
    burnerTargetX = BURNER_OFF_X;
    burnerX = BURNER_OFF_X;
    burnerVisible = false;
    if (burnerGroup) {
      burnerGroup.position.x = BURNER_OFF_X;
      burnerGroup.visible = false;
    }
    heatGlow = 0;
    if (flameLight) flameLight.intensity = 0;

    hammerAnimT = -1;
    hammerVisible = false;
    hammerAngle = HAMMER_POISED_ANG;
    if (hammerPivot) {
      hammerPivot.visible = false;
      hammerPivot.rotation.z = HAMMER_POISED_ANG;
    }

    dropAnimT = -1;
    dropDelay = 0;
    magCurrentY = MAG_HOVER_Y;
    magJoltY = 0;
    magJoltV = 0;
    shockRingT = -1;
    if (shockRingMesh) shockRingMesh.visible = false;

    if (magnetGroup) {
      magnetGroup.position.set(0, MAG_HOVER_Y, 0);
      magnetGroup.rotation.set(0, 0, 0);
    }

    syncHeatButton();
    updateUI();
  }

  /* ───────────────────────── 3D Physics & Animation Step ───────────────────────── */
  function step3D(dt) {
    // Smooth camera damping
    var kCam = 1 - Math.exp(-10 * dt);
    cam.theta += (cam.tTheta - cam.theta) * kCam;
    cam.phi += (cam.tPhi - cam.phi) * kCam;
    cam.radius += (cam.tRadius - cam.radius) * kCam;
    cam.ty += (cam.tTy - cam.ty) * kCam;
    applyCamera();

    // 1. Bunsen burner smooth horizontal slide to/from center beneath magnet
    if (burnerVisible && burnerGroup) {
      var slideSpeed = activeTool === 'heat' ? 7.8 : 13.5;
      var diff = burnerTargetX - burnerX;
      if (Math.abs(diff) <= slideSpeed * dt) {
        burnerX = burnerTargetX;
      } else {
        burnerX += Math.sign(diff) * slideSpeed * dt;
      }
      burnerGroup.position.x = burnerX;

      if (activeTool !== 'heat' && burnerX <= BURNER_OFF_X + 0.08) {
        burnerVisible = false;
        burnerGroup.visible = false;
      }
    }

    // Warm thermal glow on magnet underside & gradual 5%/sec demagnetisation once flame is underneath
    var underFactor = (burnerVisible && activeTool === 'heat')
      ? LAB.clamp(1 - Math.abs(burnerX) / 1.8, 0, 1)
      : 0;
    heatGlow += (underFactor - heatGlow) * (1 - Math.exp(-6.5 * dt));
    if (flameLight) {
      flameLight.intensity = burnerVisible ? (0.85 + 1.15 * underFactor) : 0;
    }
    for (var m = 0; m < magnetBodyMats.length; m++) {
      magnetBodyMats[m].emissiveIntensity = heatGlow * 0.22;
    }

    var activelyHeating = (activeTool === 'heat' && burnerVisible && Math.abs(burnerX - BURNER_CENTER_X) < 0.35 && strength > 0);
    if (activelyHeating) {
      strength = Math.max(0, strength - HEAT_DROP_PER_SEC * dt);
      syncStrengthBarVisual();
      var pctNow = Math.round(strength);
      if (pctNow !== lastDisplayedPct) {
        updateUI();
      }
    }

    // 2. Magnet vertical motion (hovering by default, perfectly horizontal drop on Drop, vertical recoil on Hammer)
    var magY = MAG_HOVER_Y;

    if (dropAnimT >= 0) {
      if (dropDelay > 0) {
        dropDelay = Math.max(0, dropDelay - dt);
        magY = MAG_HOVER_Y;
      } else {
        dropAnimT += dt;
        var t = dropAnimT;
        var dropDist = MAG_HOVER_Y - MAG_TABLE_Y;

        if (t < 0.36) {
          // Free-fall straight down (perfectly horizontal!)
          var u = t / 0.36;
          magY = MAG_HOVER_Y - dropDist * (u * u);
        } else if (t < 0.64) {
          // First crisp horizontal bounce on wooden tabletop
          if (!dropHitDone) {
            dropHitDone = true;
            triggerShockRing(0.018, 0xdc143c);
          }
          var b1 = (t - 0.36) / 0.28;
          magY = MAG_TABLE_Y + Math.sin(b1 * Math.PI) * 0.24;
        } else if (t < 0.80) {
          // Second tiny horizontal bounce
          var b2 = (t - 0.64) / 0.16;
          magY = MAG_TABLE_Y + Math.sin(b2 * Math.PI) * 0.065;
        } else if (t < 1.38) {
          // Rest flat horizontally on the table
          magY = MAG_TABLE_Y;
        } else if (t < 1.92) {
          // Smoothly lift perfectly horizontally back up to mid-air hover
          var r = easeInOutCubic((t - 1.38) / 0.54);
          magY = MAG_TABLE_Y + dropDist * r;
        } else {
          dropAnimT = -1;
          magY = MAG_HOVER_Y;
        }
      }
      magCurrentY = magY;
      magJoltY = 0;
      magJoltV = 0;
    } else {
      // Smoothly return to hover height if a previous drop was interrupted
      magCurrentY += (MAG_HOVER_Y - magCurrentY) * (1 - Math.exp(-12 * dt));
      if (Math.abs(MAG_HOVER_Y - magCurrentY) < 0.001) magCurrentY = MAG_HOVER_Y;

      // Spring-damper vertical recoil from hammer strikes (stays strictly horizontal)
      var springF = -145 * magJoltY - 16 * magJoltV;
      magJoltV += springF * dt;
      magJoltY += magJoltV * dt;
      if (Math.abs(magJoltY) < 0.0005 && Math.abs(magJoltV) < 0.002) {
        magJoltY = 0;
        magJoltV = 0;
      }
      magY = magCurrentY + magJoltY;
    }

    if (magnetGroup) {
      magnetGroup.position.set(0, magY, 0);
      // Magnet stays strictly horizontal in every state
      magnetGroup.rotation.set(0, 0, 0);
    }

    // 3. Hammer fixed-axis rotation animation (2 crisp strikes around fixed pivot axis)
    if (hammerVisible && hammerPivot) {
      if (hammerAnimT >= 0) {
        hammerAnimT += dt;
        var ht = hammerAnimT;

        if (ht < 0.28) {
          // Wind back from current angle to high strike wind-up
          var w1 = easeInOutCubic(ht / 0.28);
          hammerAngle = hammerStartAng + (-0.86 - hammerStartAng) * w1;
        } else if (ht < 0.43) {
          // Fast accelerating downward arc to 0.00 rad (exact top-of-magnet impact!)
          var s1 = (ht - 0.28) / 0.15;
          hammerAngle = -0.86 * (1 - s1 * s1);
        } else if (ht < 0.78) {
          if (!hammerHit1) {
            hammerHit1 = true;
            magJoltV = -2.25;
            triggerShockRing(MAG_HOVER_Y + BAR_H * 0.5 + 0.02, 0xf59e0b);
          }
          // Rebound & wind back for second strike
          var w2 = easeOutCubic((ht - 0.43) / 0.35);
          hammerAngle = -0.78 * w2;
        } else if (ht < 0.93) {
          // Second accelerating downward strike
          var s2 = (ht - 0.78) / 0.15;
          hammerAngle = -0.78 * (1 - s2 * s2);
        } else if (ht < 1.44) {
          if (!hammerHit2) {
            hammerHit2 = true;
            magJoltV = -2.45;
            triggerShockRing(MAG_HOVER_Y + BAR_H * 0.5 + 0.02, 0xdc143c);
          }
          // Smooth recoil back to poised angle above magnet
          var rec = easeOutCubic((ht - 0.93) / 0.51);
          hammerAngle = HAMMER_POISED_ANG * rec;
        } else {
          hammerAngle = HAMMER_POISED_ANG;
          hammerAnimT = -1;
        }
      }
      hammerPivot.rotation.z = hammerAngle;
    }

    // 4. Expanding impact shockwave ring
    if (shockRingT >= 0 && shockRingMesh) {
      shockRingT += dt;
      var sr = shockRingT / 0.42;
      if (sr >= 1) {
        shockRingT = -1;
        shockRingMesh.visible = false;
      } else {
        var scR = 0.55 + easeOutCubic(sr) * 4.4;
        shockRingMesh.scale.set(scR, scR, 1);
        shockRingMat.opacity = (1 - sr) * 0.65;
      }
    }

    // 5. Anchor the slim magnetic strength capsule cleanly above the 3D bar magnet
    var targetLift = hammerVisible ? 46 : 22;
    hudLiftPx += (targetLift - hudLiftPx) * (1 - Math.exp(-10 * dt));
    updateHudPosition(magY);
  }

  function updateHudPosition(magY) {
    if (!hudEl || !camera || !canvas3d || mode !== 'damage') return;
    var stage = canvas3d.parentElement;
    if (!stage) return;
    var w = stage.clientWidth;
    var h = stage.clientHeight;
    if (!w || !h) return;

    // Project exact top-center of the 3D bar magnet into stage pixel coordinates
    hudProjVec.set(0, magY + BAR_H * 0.5, 0);
    camera.updateMatrixWorld();
    hudProjVec.project(camera);

    if (hudProjVec.z > 1) {
      hudEl.style.opacity = '0';
      return;
    }
    hudEl.style.opacity = '1';

    var cRect = canvas3d.getBoundingClientRect();
    var sRect = stage.getBoundingClientRect();
    var offsetLeft = cRect.left - sRect.left;
    var offsetTop = cRect.top - sRect.top;

    var sx = offsetLeft + (hudProjVec.x * 0.5 + 0.5) * cRect.width;
    var sy = offsetTop + (-hudProjVec.y * 0.5 + 0.5) * cRect.height;

    var hudW = hudEl.offsetWidth || 168;
    var hudH = hudEl.offsetHeight || 28;
    var minTop = offsetTop > 20 ? (offsetTop + hudH + 10) : (hudH + 52);
    var clampedX = LAB.clamp(sx, hudW * 0.5 + 10, w - hudW * 0.5 - 10);
    var clampedY = LAB.clamp(sy - hudLiftPx, minTop, h - 16);

    hudEl.style.left = clampedX.toFixed(1) + 'px';
    hudEl.style.top = clampedY.toFixed(1) + 'px';
  }

  /* ───────────────────────── Tab 2: Clean 2D Safe Storage Reference Diagram (Both Bar Pair & U-Shaped Together) ───────────────────────── */
  function draw2DBar(ctx, cx, cy, w, h, leftPole, s) {
    var x0 = cx - w / 2, y0 = cy - h / 2;
    var lCol = leftPole === 'N' ? LAB.COLORS.pos : LAB.COLORS.neg;
    var rCol = leftPole === 'N' ? LAB.COLORS.neg : LAB.COLORS.pos;
    var rPole = leftPole === 'N' ? 'S' : 'N';
    ctx.save();
    ctx.shadowColor = 'rgba(0,33,71,0.14)';
    ctx.shadowBlur = 8 * s;
    ctx.shadowOffsetY = 3 * s;
    ctx.fillStyle = lCol;
    LAB.roundRect(ctx, x0, y0, w / 2 + 2, h, 5 * s);
    ctx.fill();
    ctx.fillStyle = rCol;
    LAB.roundRect(ctx, cx - 2, y0, w / 2 + 2, h, 5 * s);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = lCol; ctx.fillRect(cx - 8 * s, y0, 8 * s, h);
    ctx.fillStyle = rCol; ctx.fillRect(cx, y0, 8 * s, h);
    ctx.strokeStyle = LAB.COLORS.oxford;
    ctx.lineWidth = Math.max(1.5, 2 * s);
    LAB.roundRect(ctx, x0, y0, w, h, 5 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, y0);
    ctx.lineTo(cx, y0 + h);
    ctx.stroke();

    LAB.label(ctx, leftPole, cx - w * 0.27, cy + 0.5, { size: 15 * s, color: '#ffffff', weight: 800 });
    LAB.label(ctx, rPole, cx + w * 0.27, cy + 0.5, { size: 15 * s, color: '#ffffff', weight: 800 });
    ctx.restore();
  }

  function drawBarStoragePanel(ctx, x, y, w, h, s) {
    // Card frame
    ctx.save();
    ctx.fillStyle = '#fbf7f0';
    ctx.strokeStyle = '#13875b';
    ctx.lineWidth = 2.2;
    LAB.roundRect(ctx, x, y, w, h, 16);
    ctx.fill();
    ctx.stroke();

    var cx = x + w * 0.5;
    var titleY = y + 24 * s;
    LAB.label(ctx, '1. PAIR OF BAR MAGNETS', cx, titleY, { size: 12.5 * s, color: LAB.COLORS.oxford, weight: 800 });

    var cy = y + h * 0.50;
    var barW = Math.min(w * 0.54, 196 * s);
    var barH = Math.min(h * 0.145, 36 * s);
    var gap = Math.max(20 * s, barH * 0.72);
    var topY = cy - barH * 0.5 - gap * 0.5;
    var botY = cy + barH * 0.5 + gap * 0.5;

    // Wooden separator strip between the two bar magnets
    ctx.fillStyle = '#d49a6a';
    ctx.strokeStyle = '#7c4a1f';
    ctx.lineWidth = 1.6;
    LAB.roundRect(ctx, cx - barW / 2, cy - gap / 2 + 2.5 * s, barW, gap - 5 * s, 4 * s);
    ctx.fill();
    ctx.stroke();
    LAB.label(ctx, 'WOODEN STRIP', cx, cy + 0.5, { size: 9.8 * s, color: '#ffffff', weight: 800 });

    // Top magnet (N-S) and bottom magnet (S-N) — unlike poles on same side
    draw2DBar(ctx, cx, topY, barW, barH, 'N', s);
    draw2DBar(ctx, cx, botY, barW, barH, 'S', s);

    // Soft iron keepers bridging left and right ends
    var kW = Math.max(18 * s, barW * 0.12);
    var kH = barH * 2 + gap + 4 * s;
    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.8;
    LAB.roundRect(ctx, cx - barW / 2 - kW - 2, cy - kH / 2, kW, kH, 4 * s);
    ctx.fill();
    ctx.stroke();
    LAB.roundRect(ctx, cx + barW / 2 + 2, cy - kH / 2, kW, kH, 4 * s);
    ctx.fill();
    ctx.stroke();

    // Vertical labels on the soft iron keepers (clean & readable)
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 ' + (9.5 * s).toFixed(1) + 'px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.translate(cx - barW / 2 - kW / 2 - 2, cy);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('IRON KEEPER', 0, 0);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 ' + (9.5 * s).toFixed(1) + 'px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.translate(cx + barW / 2 + kW / 2 + 2, cy);
    ctx.rotate(Math.PI / 2);
    ctx.fillText('IRON KEEPER', 0, 0);
    ctx.restore();

    // Subtle callout notes below the magnets
    var noteY1 = Math.min(y + h - 34 * s, cy + kH / 2 + 20 * s);
    var noteY2 = noteY1 + 17 * s;
    LAB.label(ctx, 'Unlike poles (N & S) on the same side', cx, noteY1, { size: 11.2 * s, color: '#13875b', weight: 700 });
    LAB.label(ctx, 'Wooden strip in middle · Soft iron keepers on ends', cx, noteY2, { size: 10.5 * s, color: LAB.COLORS.muted, weight: 600 });
    ctx.restore();
  }

  function drawUStoragePanel(ctx, x, y, w, h, s) {
    ctx.save();
    ctx.fillStyle = '#fbf7f0';
    ctx.strokeStyle = '#13875b';
    ctx.lineWidth = 2.2;
    LAB.roundRect(ctx, x, y, w, h, 16);
    ctx.fill();
    ctx.stroke();

    var cx = x + w * 0.5;
    var titleY = y + 24 * s;
    LAB.label(ctx, '2. U-SHAPED (HORSESHOE) MAGNET', cx, titleY, { size: 12.5 * s, color: LAB.COLORS.oxford, weight: 800 });

    var cy = y + h * 0.52;
    var rx = Math.min(w * 0.20, h * 0.19, 52 * s);
    var legW = Math.max(18 * s, rx * 0.52);
    var topY = cy - rx * 0.78;
    var arcY = cy + rx * 0.28;

    // U-shaped magnet: Crimson N left arm, Cobalt S right arm
    ctx.lineWidth = legW;
    ctx.lineCap = 'butt';
    ctx.strokeStyle = LAB.COLORS.pos;
    ctx.beginPath();
    ctx.moveTo(cx - rx, topY);
    ctx.lineTo(cx - rx, arcY);
    ctx.arc(cx, arcY, rx, Math.PI, Math.PI / 2, true);
    ctx.stroke();

    ctx.strokeStyle = LAB.COLORS.neg;
    ctx.beginPath();
    ctx.moveTo(cx + rx, topY);
    ctx.lineTo(cx + rx, arcY);
    ctx.arc(cx, arcY, rx, 0, Math.PI / 2, false);
    ctx.stroke();

    // Crisp divider seam at bottom center of U-bend
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, arcY + rx - legW / 2);
    ctx.lineTo(cx, arcY + rx + legW / 2);
    ctx.stroke();

    LAB.label(ctx, 'N', cx - rx, topY + legW * 0.85, { size: 15 * s, color: '#ffffff', weight: 800 });
    LAB.label(ctx, 'S', cx + rx, topY + legW * 0.85, { size: 15 * s, color: '#ffffff', weight: 800 });

    // Single soft iron keeper across both poles
    var ukW = rx * 2 + legW + 14 * s;
    var ukH = Math.max(20 * s, legW * 0.82);
    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.8;
    LAB.roundRect(ctx, cx - ukW / 2, topY - ukH - 2, ukW, ukH, 5 * s);
    ctx.fill();
    ctx.stroke();
    LAB.label(ctx, 'SOFT IRON KEEPER', cx, topY - ukH / 2 - 2, { size: 10.5 * s, color: '#0f172a', weight: 800 });

    var noteY1 = Math.min(y + h - 34 * s, arcY + rx + legW * 0.5 + 20 * s);
    var noteY2 = noteY1 + 17 * s;
    LAB.label(ctx, 'Single soft iron keeper across N & S poles', cx, noteY1, { size: 11.2 * s, color: '#13875b', weight: 700 });
    LAB.label(ctx, 'Closes the magnetic path to preserve strength', cx, noteY2, { size: 10.5 * s, color: LAB.COLORS.muted, weight: 600 });
    ctx.restore();
  }

  function drawStore2D() {
    if (!st2d || !st2d.w || !st2d.h) return;
    var ctx = st2d.ctx;
    var w = st2d.w, h = st2d.h;
    var s = LAB.clamp(Math.min(w / 720, h / 500), 0.72, 1.15);

    ctx.clearRect(0, 0, w, h);

    // Top banner header
    var topPad = 48 * s;
    var botPad = 18 * s;
    var sidePad = 18 * s;
    var gap = 16 * s;

    LAB.pill(ctx, 'SAFE MAGNET STORAGE — 2D REFERENCE GUIDE', w * 0.5, 24 * s, {
      bg: LAB.COLORS.oxford,
      color: LAB.COLORS.yellow,
      size: 11.5 * s
    });

    var availW = w - sidePad * 2;
    var availH = h - topPad - botPad;

    if (w >= 540) {
      // Wide stage: side-by-side cards
      var cardW = (availW - gap) * 0.5;
      var cardH = Math.min(availH, 400 * s);
      var cardY = topPad + (availH - cardH) * 0.5;
      drawBarStoragePanel(ctx, sidePad, cardY, cardW, cardH, s);
      drawUStoragePanel(ctx, sidePad + cardW + gap, cardY, cardW, cardH, s);
    } else {
      // Narrow stage: stacked vertically
      var cardH2 = (availH - gap) * 0.5;
      var sStack = LAB.clamp(Math.min(w / 420, cardH2 / 215), 0.68, 1.0);
      drawBarStoragePanel(ctx, sidePad, topPad, availW, cardH2, sStack);
      drawUStoragePanel(ctx, sidePad, topPad + cardH2 + gap, availW, cardH2, sStack);
    }
  }

  /* ───────────────────────── UI Readouts & Guided Explanations ───────────────────────── */
  function syncStrengthBarVisual() {
    if (!hudFillEl || !hudPctEl) return;
    var pct = Math.round(strength);
    hudFillEl.style.width = LAB.clamp(strength, 0, 100).toFixed(2) + '%';
    hudFillEl.style.background = strength >= 60 ? '#f43f5e' : (strength >= 25 ? '#FFC20E' : '#94a3b8');
    hudPctEl.textContent = pct + '%';
  }

  function conditionLabel() {
    var pct = Math.round(strength);
    if (pct >= 80) return { text: 'Strong', cls: 'pos' };
    if (pct >= 45) return { text: 'Weakened', cls: '' };
    if (pct > 0) return { text: 'Very weak', cls: 'neg' };
    return { text: 'Demagnetised', cls: 'neg' };
  }

  function updateUI() {
    var pct = Math.round(strength);
    lastDisplayedPct = pct;

    var strEl = LAB.$('k-str');
    strEl.textContent = pct + '%';
    strEl.className = pct >= 60 ? 'pos' : (pct > 0 ? '' : 'neg');

    var cond = conditionLabel();
    var condEl = LAB.$('k-cond');
    condEl.textContent = cond.text;
    condEl.className = cond.cls;

    syncStrengthBarVisual();

    var step = !testedDamage ? 0 : (mode !== 'store' ? (viewedStore ? 3 : 1) : 3);
    LAB.steps('k-steps', step);

    var exp = LAB.$('safe-explain');
    if (mode === 'damage') {
      if (lastAction === 'heat') {
        if (pct === 0) {
          exp.innerHTML = 'Continuous <b>heating</b> over the Bunsen burner has completely demagnetised the magnet (<b>0%</b>)! Press <b>Reset</b> for a fresh magnet.';
        } else if (activeTool === 'heat') {
          exp.innerHTML = '<b>Heating</b> over the Bunsen burner steadily scrambles the magnet’s alignment — its strength is dropping by <b>5% every second</b> (now <b>' + pct + '%</b>). Click <b>Stop heat</b> anytime to remove the burner.';
        } else {
          exp.innerHTML = 'The Bunsen burner was removed. Heating lowered the magnet’s strength to <b>' + pct + '%</b>!';
        }
      } else if (lastAction === 'hammer') {
        exp.innerHTML = '<b>Hammering</b> jars the magnet violently and weakens its magnetism — strength is now <b>' + pct + '%</b>.';
      } else if (lastAction === 'drop') {
        exp.innerHTML = '<b>Dropping</b> a magnet onto a hard surface shakes its magnetic alignment out of order — strength fell to <b>' + pct + '%</b>. Never drop magnets!';
      } else if (lastAction === 'reset') {
        exp.innerHTML = 'Reset to a <b>fresh 100% magnet</b> suspended above the table. Try <b>Heat</b>, <b>Hammer</b>, or <b>Drop</b> — or switch to <b>2. Store safely</b>.';
      } else {
        exp.innerHTML = 'A magnet loses its magnetism if it is <b>heated, hammered, or dropped from a height</b>. Try the buttons above to see how each one weakens the bar magnet.';
      }
    } else {
      exp.innerHTML =
        '<b>Bar magnets</b> are stored in pairs with <b>unlike poles (N &amp; S) on the same side</b>, a <b>wooden strip</b> between them, and <b>soft iron keepers</b> across both ends. ' +
        'A <b>U-shaped magnet</b> needs a single <b>soft iron keeper</b> across its poles. Always keep magnets away from mobile phones, speakers, TVs, and ATM cards.';
    }
  }

  /* ───────────────────────── Activity Registration ───────────────────────── */
  LAB.register('safe', {
    init: function () {
      hudEl = LAB.$('k-mag-hud');
      hudPctEl = LAB.$('k-hud-pct');
      hudFillEl = LAB.$('k-hud-fill');

      init3D();

      canvas2d = LAB.$('c-safe-2d');
      st2d = LAB.canvas(canvas2d, function (x) {
        st2d = x;
        if (mode === 'store') drawStore2D();
      });

      LAB.seg('k-mode', function (v) {
        mode = v;
        if (v === 'store') viewedStore = true;
        var is3d = (v === 'damage');
        canvas3d.hidden = !is3d;
        canvas2d.hidden = is3d;
        if (hudEl) hudEl.hidden = !is3d;
        LAB.$('k-stage-tools').hidden = !is3d;
        LAB.$('k-damage-box').hidden = !is3d;
        LAB.$('k-hint').textContent = is3d
          ? 'Try Heat, Hammer, or Drop · Drag empty space to rotate 3D view'
          : '2D guide showing how to store bar magnets and a U-shaped magnet safely';

        if (is3d) {
          resize3D();
        } else {
          st2d.resize();
          drawStore2D();
        }
        updateUI();
      });

      LAB.$('k-heat').addEventListener('click', toggleHeat);
      LAB.$('k-hammer').addEventListener('click', function () { applyDamage('hammer', 25); });
      LAB.$('k-drop').addEventListener('click', function () { applyDamage('drop', 20); });
      LAB.$('k-fresh').addEventListener('click', resetMagnet);
      LAB.$('k-reset-view').addEventListener('click', resetCamera);

      syncHeatButton();
      updateUI();
      updateHudPosition(MAG_HOVER_Y);
    },
    frame: function (dt) {
      if (mode === 'damage') {
        if (renderer && scene && camera) {
          step3D(dt);
          renderer.render(scene, camera);
        }
      }
    },
    show: function () {
      if (mode === 'damage') resize3D();
      else if (st2d) { st2d.resize(); drawStore2D(); }
    }
  });
})();
