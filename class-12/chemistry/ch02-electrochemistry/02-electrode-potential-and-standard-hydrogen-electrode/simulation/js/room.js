/*
 * room.js — the Chapter 2 room: a clean-energy workshop. A wide window looks out on a wind farm and solar panels at
 * sunrise, with string lights, a tool board and a white bench. The turbines turn whenever the lab is moving.
 */
(function () {
  'use strict';
  const L = window.LAB3D, R = 6.6, Y0 = -3.2, Y1 = 5, SPAN = 2 * Math.PI * R / 3; /* the painting goes round the room three times */
  const MILLS = [[-4.85, 2.3, .66], [-3.95, 1.95, .4], [-.42, 2.35, .62], [-1.2, 1.9, .36]]; /* turbine hubs: x along the wall, height, blade length */
  let wall = null, desk = null;
  function paintWall() {
    /* painted small and stretched: the smoothing gives the soft focus */
    return L.canvasTex(760, Math.round(760 * (Y1 - Y0) / SPAN), (c, W, H) => {
      const k = W / SPAN, X = x => W / 2 + x * k, Y = y => H - (y - Y0) * k, r = L.rng(23), box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(X(x), Y(y + h), w * k, h * k); }, disc = (x, y, q, col) => { c.fillStyle = col; c.beginPath(); c.arc(X(x), Y(y), q * k, 0, 7); c.fill(); }, poly = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(p => c.lineTo(X(p[0]), Y(p[1]))); c.fill(); }, line = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w * k; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(p => c.lineTo(X(p[0]), Y(p[1]))); c.stroke(); }, ring = (x, y, q, w, col) => { c.strokeStyle = col; c.lineWidth = w * k; c.beginPath(); c.arc(X(x), Y(y), q * k, 0, 7); c.stroke(); };
      /* lilac plaster above, mauve boards below */
      const up = c.createLinearGradient(0, Y(5), 0, Y(.75)); up.addColorStop(0, '#d9d0f0'); up.addColorStop(1, '#efe9fb'); c.fillStyle = up; c.fillRect(0, 0, W, Y(.75)); box(-9, -1.6, 18, 2.35, '#9d8cc6'); for (let x = -7.2; x < 7.2; x += .42) { box(x, -1.6, .4, 2.3, ['#a897d0', '#a392cc', '#ad9dd5'][Math.floor(r() * 3)]); } box(-9, .7, 18, .12, '#fbf8ff'); box(-9, -3.2, 18, 1.6, '#4b4270');
      /* the window: sunrise, hills, turbine towers, solar panels */
      const wx = -5.75, wy = 1.0, ww = 5.95, wh = 2.85; box(wx - .16, wy - .16, ww + .32, wh + .32, '#ffffff'); c.save(); c.beginPath(); c.rect(X(wx), Y(wy + wh), ww * k, wh * k); c.clip(); const sky = c.createLinearGradient(0, Y(wy + wh), 0, Y(wy + .5)); sky.addColorStop(0, '#4f9fe8'); sky.addColorStop(.5, '#93c6f3'); sky.addColorStop(1, '#ffdcb8'); c.fillStyle = sky; c.fillRect(X(wx), Y(wy + wh), ww * k, wh * k);
      const sun = c.createRadialGradient(X(-2.2), Y(1.75), 4, X(-2.2), Y(1.75), 1.7 * k); sun.addColorStop(0, 'rgba(255,240,190,1)'); sun.addColorStop(.2, 'rgba(255,226,160,.9)'); sun.addColorStop(1, 'rgba(255,220,170,0)'); c.fillStyle = sun; c.fillRect(X(wx), Y(wy + wh), ww * k, wh * k); [[-4.0, 3.3, .2], [-3.72, 3.4, .26], [-3.42, 3.3, .19], [-1.75, 3.15, .16], [-1.52, 3.22, .21], [-1.28, 3.15, .15]].forEach(q => disc(q[0], q[1], q[2], 'rgba(255,255,255,.9)'));
      disc(-5.0, -.7, 2.45, '#9fd0a6'); disc(-1.0, -1.6, 3.25, '#8cc796'); for (const [x, y, q] of MILLS) poly([[x - .055 * q * 1.7, 1], [x + .055 * q * 1.7, 1], [x + .03 * q * 1.7, y], [x - .03 * q * 1.7, y]], '#ffffff'); disc(-3.2, -1.9, 3.3, '#74b983');
      for (let i = 0; i < 4; i++) { const x = -2.75 + i * .68; poly([[x, 1.12], [x + .56, 1.12], [x + .66, 1.44], [x + .1, 1.44]], '#2c55a8'); for (let j = 1; j < 4; j++) line([[x + .14 * j, 1.12], [x + .14 * j + .1, 1.44]], .014, '#a9c4f2'); line([[x + .05, 1.28], [x + .61, 1.28]], .014, '#a9c4f2'); } c.restore();
      for (const x of [-3.78, -1.8]) box(x - .045, wy, .09, wh, '#ffffff'); box(wx - .28, wy - .3, ww + .56, .17, '#ffffff'); disc(-5.35, 1.18, .17, '#4fae7a'); disc(-5.17, 1.26, .15, '#67c08c'); box(-5.42, .88, .34, .24, '#ffc20e');
      /* tool board: coils of wire, screwdrivers, plugs; batteries and bulbs on the shelf */
      box(1.75, .98, 4.2, 2.95, '#c98f2f'); box(1.83, 1.06, 4.04, 2.79, '#f7cf6b'); for (let x = 2.0; x < 5.8; x += .2) for (let y = 2.25; y < 3.8; y += .2) disc(x, y, .018, '#d3a544'); [['#dc4a4a', 2.35, 3.1], ['#33415c', 3.05, 3.2], ['#2f7fd6', 3.75, 3.08], ['#2f9f68', 4.45, 3.2]].forEach(([col, x, y]) => { ring(x, y, .24, .09, col); ring(x, y, .15, .035, col); });
      for (const [x, col] of [[4.95, '#dc4a4a'], [5.2, '#2f7fd6'], [5.45, '#2f9f68']]) { box(x, 3.05, .12, .36, col); box(x + .04, 2.62, .04, .44, '#8c97a8'); } box(1.8, 1.98, 4.1, .1, '#a8701f'); box(1.8, 1.06, 4.1, .1, '#a8701f');
      ['#e4574c', '#3f8fdc', '#37a878', '#e4574c', '#7c5bc7', '#3f8fdc'].forEach((col, i) => { const x = 2.02 + i * .3; box(x, 2.08, .22, .46, col); box(x, 2.4, .22, .14, '#33415c'); box(x + .07, 2.54, .08, .05, '#cfd6df'); }); [4.15, 4.6, 5.05, 5.5].forEach(x => { disc(x, 2.44, .15, '#fffbe2'); box(x - .07, 2.1, .14, .2, '#9aa5b5'); });
      [[2.1, .75, '#6f7fd0'], [2.95, .55, '#e97a5c'], [3.6, .85, '#3aa6a0'], [4.55, .5, '#e97aa6'], [5.15, .62, '#6f7fd0']].forEach(([x, w, col]) => { box(x, 1.16, w, .5, col); box(x + w * .2, 1.32, w * .6, .18, 'rgba(255,255,255,.75)'); });
      /* a wiring notice, kept pale because it sits behind the apparatus */
      box(.5, 1.45, 1.02, .98, '#ffffff'); line([[.68, 1.68], [.68, 2.2], [1.34, 2.2], [1.34, 1.68], [1.1, 1.68]], .03, '#a9b4d8'); line([[.68, 1.68], [.92, 1.68]], .03, '#a9b4d8'); line([[.92, 1.58], [.92, 1.78]], .03, '#e59a9a'); line([[1.1, 1.62], [1.1, 1.74]], .05, '#e59a9a'); ring(1.01, 2.2, .1, .03, '#f0c063');
      /* string lights */
      for (let s = 0; s < 4; s++) { const a = -6.6 + s * 3.3, pts = []; for (let i = 0; i <= 12; i++) pts.push([a + 3.3 * i / 12, 3.3 - .42 * 4 * (i / 12) * (1 - i / 12)]); line(pts, .025, '#5b5185'); for (let i = 1; i < 12; i += 2) { const [x, y] = pts[i], g = c.createRadialGradient(X(x), Y(y - .13), 1, X(x), Y(y - .13), .3 * k); g.addColorStop(0, 'rgba(255,236,150,.95)'); g.addColorStop(1, 'rgba(255,226,120,0)'); c.fillStyle = g; c.fillRect(X(x - .3), Y(y + .17), .6 * k, .6 * k); disc(x, y - .13, .075, '#fff6c8'); box(x - .035, y - .07, .07, .08, '#5b5185'); } }
    });
  }
  function paintDesk() {
    return L.canvasTex(1024, 512, (c, W, H) => { const r = L.rng(5); c.fillStyle = '#d3cde6'; c.fillRect(0, 0, W, H); for (let i = 0; i < 1500; i++) { c.fillStyle = ['rgba(120,108,170,.35)', 'rgba(255,194,14,.35)', 'rgba(70,82,120,.28)', 'rgba(255,255,255,.9)'][i % 4]; c.beginPath(); c.ellipse(r() * W, r() * H, 1 + r() * 3.4, 1 + r() * 2.2, r() * 3, 0, 7); c.fill(); } });
  }
  window.Room = function (st) {
    wall = wall || paintWall(); desk = desk || paintDesk(); wall.wrapS = THREE.RepeatWrapping; wall.repeat.set(-3, 1); wall.offset.set(.5, 0); /* mirrored back, since the drum is seen from inside */ desk.wrapS = THREE.RepeatWrapping; desk.repeat.set(2, 1);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(R, R, Y1 - Y0, 96, 1, true, Math.PI, Math.PI * 2), new THREE.MeshBasicMaterial({ map: wall, side: THREE.BackSide, toneMapped: false })); drum.position.y = (Y0 + Y1) / 2; st.root.add(drum);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.MeshBasicMaterial({ color: 0x4b4270, toneMapped: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = Y0; st.root.add(floor);
    const top = new THREE.Mesh(new THREE.BoxGeometry(11, .16, 4.4), new THREE.MeshStandardMaterial({ map: desk, roughness: .45 })); top.position.set(0, -.081, -.1); top.receiveShadow = true; st.root.add(top);
    const white = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, side: THREE.DoubleSide }), rotors = MILLS.map(([x, y, q], i) => {
      const a = x / R, g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-.04 * q, 0); s.lineTo(-.12 * q, .24 * q); s.lineTo(-.01 * q, q); s.lineTo(.03 * q, q); s.lineTo(.05 * q, 0); const geo = new THREE.ShapeGeometry(s); for (let j = 0; j < 3; j++) { const b = new THREE.Mesh(geo, white); b.rotation.z = j * 2.0944; g.add(b); } g.add(new THREE.Mesh(new THREE.CircleGeometry(.1 * q, 20), white)); g.rotation.z = i * .7;
      const hold = new THREE.Group(); hold.position.set(Math.sin(a) * (R - .12), y, -Math.cos(a) * (R - .12)); hold.rotation.y = -a; hold.add(g); st.root.add(hold); return g;
    }); let last = 0; drum.onBeforeRender = () => { const n = performance.now(), dt = Math.min(.05, (n - last) / 1000); last = n; rotors.forEach((g, i) => { g.rotation.z -= dt * (1.1 + i * .35); }); };
    /* wall above the picture and cupboards under the bench, seen on tall phone screens */
    const up = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 12, 96, 1, true, Math.PI, Math.PI * 2), drum.material), uv = up.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, .997); up.position.y = Y1 + 5.98; st.root.add(up);
    const door = L.canvasTex(256, 384, (c, W, H) => { c.fillStyle = '#f1edfa'; c.fillRect(0, 0, W, H); c.strokeStyle = '#b7a9dc'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6); c.lineWidth = 3; c.strokeRect(34, 36, W - 68, H - 72); c.fillStyle = '#7f74a8'; c.fillRect(W - 24, H * .16, 9, 58); }); door.wrapS = THREE.RepeatWrapping; door.repeat.set(6, 1); const plain = new THREE.MeshBasicMaterial({ color: 0xdcd4f0, toneMapped: false }), front = new THREE.MeshBasicMaterial({ map: door, toneMapped: false }), cup = new THREE.Mesh(new THREE.BoxGeometry(10.6, 3, 4), [plain, plain, plain, plain, front, front]); cup.position.set(0, -1.67, -.1); st.root.add(cup);
    return {};
  };
})();
