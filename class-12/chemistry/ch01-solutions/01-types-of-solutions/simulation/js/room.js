/*
 * room.js — the school laboratory behind the experiment: a wooden bench, a wall painted slightly out of focus so the
 * apparatus stays sharp, and a wall clock. Room(stage) adds it and returns { setMinutes(m) }.
 */
(function () {
  'use strict';
  const L = window.LAB3D, R = 6.6, Y0 = -3.2, Y1 = 5, SPAN = 2 * Math.PI * R / 3; /* the painting goes round the room three times */
  let wall = null, wood = null;
  function paintWall() {
    /* painted small and stretched: the smoothing gives the soft focus */
    return L.canvasTex(760, Math.round(760 * (Y1 - Y0) / SPAN), (c, W, H) => {
      const k = W / SPAN, X = x => W / 2 + x * k, Y = y => H - (y - Y0) * k, r = L.rng(23), box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(X(x), Y(y + h), w * k, h * k); }, disc = (x, y, q, col) => { c.fillStyle = col; c.beginPath(); c.arc(X(x), Y(y), q * k, 0, 7); c.fill(); }, grad = (y0, y1, a, b) => { const g = c.createLinearGradient(0, Y(y1), 0, Y(y0)); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
      box(-9, .75, 18, 5, grad(.75, 5, '#f7e3c0', '#efcf9f')); const sun = c.createRadialGradient(X(-3.6), Y(1.9), 10, X(-3.6), Y(1.9), 5 * k); sun.addColorStop(0, 'rgba(255,246,214,.95)'); sun.addColorStop(1, 'rgba(255,246,214,0)'); c.fillStyle = sun; c.fillRect(0, 0, W, Y(.75));
      /* tiles up to shoulder height */
      box(-9, -1.6, 18, 2.35, '#5d9b9c'); for (let y = -1.6, j = 0; y < .7; y += .29, j++) for (let x = -7.2; x < 7.2; x += .58) { c.fillStyle = ['#68a7a7', '#62a0a1', '#6eadac', '#66a4a6'][Math.floor(r() * 4)]; c.fillRect(X(x + (j % 2) * .29) + 1, Y(y + .29) + 1, .58 * k - 2, .29 * k - 2); } box(-9, .72, 18, .1, '#f6efe0'); box(-9, -3.2, 18, 1.6, '#3c5a66');
      /* window with a garden outside */
      const wx = -5.3, wy = .95, ww = 3.5, wh = 2.7; box(wx - .16, wy - .16, ww + .32, wh + .32, '#fffaf0'); box(wx, wy, ww, wh, grad(wy, wy + wh, '#7cc4f2', '#dff3ff')); c.save(); c.beginPath(); c.rect(X(wx), Y(wy + wh), ww * k, wh * k); c.clip(); [[-4.6, 3.1, .22], [-4.3, 3.2, .3], [-3.95, 3.1, .22], [-2.7, 2.7, .18], [-2.45, 2.78, .24]].forEach(q => disc(q[0], q[1], q[2], '#ffffff')); disc(-4.7, .6, 1.3, '#8fcf7c'); disc(-2.8, .4, 1.5, '#79c06c'); for (const [x, y, q] of [[-4.75, 1.95, .42], [-4.4, 2.1, .36], [-4.95, 1.65, .36], [-2.35, 1.9, .5], [-2.1, 1.6, .42], [-2.7, 1.65, .36]]) { disc(x, y, q, '#3f9a4d'); disc(x - .1, y + .12, q * .6, '#6cc062'); } c.restore(); box(wx + ww / 2 - .05, wy, .1, wh, '#fffaf0'); box(wx, wy + wh * .55, ww, .09, '#fffaf0'); box(wx - .3, wy - .3, ww + .6, .16, '#fff6e6');
      disc(-5.0, 1.05, .16, '#4fae5c'); disc(-4.8, 1.15, .18, '#62c06c'); disc(-4.62, 1.03, .15, '#4fae5c'); box(-4.98, .8, .36, .24, '#d9683c');
      /* shelves of bottles, flasks and books */
      const cols = ['#e4574c', '#f2a63b', '#3f8fdc', '#7c5bc7', '#37a878', '#e97aa6', '#f4cf4a', '#2fb3c4']; box(2.0, .95, 3.9, 2.95, '#dcb27c'); for (const y of [.95, 1.95, 2.95]) { let x = 2.18; while (x < 5.5) { const w = .2 + r() * .2, h = .38 + r() * .34, col = cols[Math.floor(r() * 8)], kind = r(); if (kind < .5) { box(x, y + .1, w, h, col); box(x + w * .3, y + .1 + h, w * .4, .12, '#fdf6e8'); box(x + .02, y + .1 + h * .3, w - .04, h * .3, 'rgba(255,255,255,.75)'); } else if (kind < .78) { disc(x + w / 2, y + .1 + w * .55, w * .62, col); box(x + w * .38, y + .1 + w, w * .24, .3, 'rgba(255,255,255,.7)'); } else box(x, y + .1, .13, h + .08, col); x += (kind >= .78 ? .15 : w + .12); } box(1.95, y, 4, .1, '#a8713d'); } box(1.9, .95, .1, 3, '#a8713d'); box(5.85, .95, .1, 3, '#a8713d');
      /* a notice, kept pale because it sits behind the apparatus */
      box(-.35, 1.25, 1.55, 1.05, '#fffdf6'); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) if (j > 1 || i < 2 || i > 5) box(-.25 + i * .152, 1.38 + (3 - j) * .19, .12, .15, ['#f3b9a8', '#f7d9a0', '#b9dcb8', '#b4d3ee'][(i + j) % 4]);
    });
  }
  function paintWood() {
    return L.canvasTex(1024, 512, (c, W, H) => { const r = L.rng(5); for (let i = 0; i < 6; i++) { const y = i * H / 6; c.fillStyle = ['#d8a870', '#d19f66', '#ddb07a', '#cd9a61', '#d6a56c', '#d3a26a'][i]; c.fillRect(0, y, W, H / 6); for (let j = 0; j < 46; j++) { const yy = y + r() * H / 6, a = r() * 5; c.strokeStyle = 'rgba(122,74,30,' + (.05 + r() * .13) + ')'; c.lineWidth = .6 + r() * 1.6; c.beginPath(); c.moveTo(0, yy); for (let x = 0; x <= W; x += 64) c.lineTo(x, yy + Math.sin(x / 150 + a) * 2.5); c.stroke(); } c.fillStyle = 'rgba(92,54,20,.5)'; c.fillRect(0, y, W, 1.6); } });
  }
  window.Room = function (st) {
    wall = wall || paintWall(); wood = wood || paintWood(); wall.wrapS = THREE.RepeatWrapping; wall.repeat.set(-3, 1); wall.offset.set(.5, 0); /* mirrored back, since the drum is seen from inside */ wood.wrapS = THREE.RepeatWrapping; wood.repeat.set(2, 1);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(R, R, Y1 - Y0, 96, 1, true, Math.PI, Math.PI * 2), new THREE.MeshBasicMaterial({ map: wall, side: THREE.BackSide, toneMapped: false })); drum.position.y = (Y0 + Y1) / 2; st.root.add(drum);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 12, 96, 1, true), new THREE.MeshBasicMaterial({ color: 0xf7e3c0, side: THREE.BackSide, toneMapped: false })); upper.position.y = Y1 + 5.98; st.root.add(upper); /* plain wall above the painting, for tall phone screens */
    const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.MeshBasicMaterial({ color: 0x3c5a66, toneMapped: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = Y0; st.root.add(floor);
    const top = new THREE.Mesh(new THREE.BoxGeometry(11, .16, 4.4), new THREE.MeshStandardMaterial({ map: wood, roughness: .5 })); top.position.set(0, -.081, -.1); top.receiveShadow = true; st.root.add(top);
    /* cupboards under the bench, seen on tall phone screens */
    const doors = L.canvasTex(256, 384, (c, W, H) => { c.fillStyle = '#e8d9bd'; c.fillRect(0, 0, W, H); c.strokeStyle = '#b99c6d'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6); c.lineWidth = 3; c.strokeRect(34, 36, W - 68, H - 72); c.fillStyle = '#7d8a98'; c.fillRect(W - 24, H * .16, 9, 58); }); doors.wrapS = THREE.RepeatWrapping; doors.repeat.set(6, 1); const plain = new THREE.MeshBasicMaterial({ color: 0xd9c8a8, toneMapped: false }), front = new THREE.MeshBasicMaterial({ map: doors, toneMapped: false }), base = new THREE.Mesh(new THREE.BoxGeometry(10.6, 3, 4), [plain, plain, plain, plain, front, front]); base.position.set(0, -1.67, -.1); st.root.add(base);
    const g = new THREE.Group(), flat = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), face = (q, c, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(q, 48), flat(c)); m.position.z = z; g.add(m); }; face(.46, 0x9a6434, 0); face(.4, 0xfffdf6, .01); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.025, i % 3 ? .05 : .09), flat(0x24384e)), a = i * Math.PI / 6; m.position.set(Math.sin(a) * .33, Math.cos(a) * .33, .02); m.rotation.z = -a; g.add(m); }
    const hand = (w, l, c, z) => { const p = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), flat(c)); m.position.y = l / 2 - .03; p.add(m); p.position.z = z; g.add(p); return p; }, hr = hand(.04, .22, 0x24384e, .03), mn = hand(.026, .32, 0xdc143c, .04); g.position.set(-1.35, 1.95, -6); st.root.add(g);
    const room = { setMinutes(m) { mn.rotation.z = -m / 60 * 2 * Math.PI; hr.rotation.z = -(10 + m / 60) / 12 * 2 * Math.PI; } }; room.setMinutes(0); return room;
  };
})();
