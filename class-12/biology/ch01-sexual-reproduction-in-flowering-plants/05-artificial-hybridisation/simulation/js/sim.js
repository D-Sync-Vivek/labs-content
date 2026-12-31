/*
 * Artificial hybridisation. The student carries out the cross by hand; the result follows from what they did.
 * Model days: 1 closed bud · 2 flower opens, any anthers left shed pollen · 2–3 stigma receptive · 4 stigma dry.
 */
(function () {
  'use strict';
  const L = LAB3D, M = L.M, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const mat = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .72, side: THREE.DoubleSide }, extra));
  const green = mat(0x568f51), leafGreen = mat(0x477f45), cream = mat(0xf0e2b0), gold = mat(0xe5a642), goldDry = mat(0xb9853a), steel = mat(0xa7b9bf, { metalness: .5, roughness: .35 });
  const COLORS = { self: 0xf2b134, foreign: 0x5b8def, donor: 0xd1346b }, NAMES = { self: 'its own pollen', foreign: 'unknown pollen', donor: 'chosen pollen' };
  const ball = new THREE.SphereGeometry(1, 22, 16), ANTHERS = 5, LAST_DAY = 5;
  function mesh(parent, geometry, material, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geometry, material); o.position.set(x, y, z); parent.add(o); return o; }
  function oval(parent, material, x, y, z, a, b, c) { const o = mesh(parent, ball, material, x, y, z); o.scale.set(a, b, c); return o; }
  function tube(parent, material, points, r) { return mesh(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 24, r, 9, false), material); }

  function garden(stage) {
    const g = new THREE.Group();
    mesh(g, new THREE.SphereGeometry(60, 24, 12), new THREE.MeshBasicMaterial({ color: 0xcfe6ee, side: THREE.BackSide }));
    mesh(g, new THREE.PlaneGeometry(90, 90), mat(0x8fb27c), 0, -.9, 0).rotation.x = -Math.PI / 2;
    const hedge = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), mat(0x6f9d69), 26), o = new THREE.Object3D();
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; o.position.set(Math.cos(a) * 16, 0, Math.sin(a) * 16); o.scale.set(3.4, 1.7 + Math.sin(i * 2.3) * .5, 2.6); o.updateMatrix(); hedge.setMatrixAt(i, o.matrix); }
    hedge.computeBoundingSphere(); g.add(hedge); stage.add(g, false);
    const bench = new THREE.Group(), wood = mat(0xa9805a), dark = mat(0x7a5a3e);
    for (let i = 0; i < 5; i++) mesh(bench, new THREE.BoxGeometry(4.4, .09, .42), i % 2 ? wood : mat(0xb18a63), 0, .5, -.9 + i * .44);
    for (const x of [-1.95, 1.95]) mesh(bench, new THREE.BoxGeometry(.14, 1.35, 1.9), dark, x, -.22, 0);
    stage.add(bench);
  }
  function petalGeometry() {
    const pos = [], col = [], idx = [], rows = 12, cols = 6, inner = new THREE.Color(0xf7dfa8), outer = new THREE.Color(0xdd7ba4), c = new THREE.Color();
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
      const t = i / rows, u = 2 * j / cols - 1, w = .19 * (.12 + .88 * Math.sin(Math.PI * Math.pow(t, .75)) ** .8);
      pos.push(w * u, .10 * Math.sin(Math.PI * t * .8) + .05 * u * u * t, .60 * t);
      c.copy(inner).lerp(outer, Math.min(1, t * 2.4)); col.push(c.r, c.g, c.b);
    }
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = i * (cols + 1) + j, b = a + cols + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function bee(parent) {
    const b = new THREE.Group(), dark = mat(0x3a2f28); parent.add(b);
    oval(b, mat(0xe0a02c), 0, 0, 0, .085, .058, .056); for (const x of [-.03, .025]) oval(b, dark, x, 0, 0, .014, .060, .058);
    oval(b, dark, -.092, .008, 0, .038, .036, .036);
    for (const z of [-.05, .05]) oval(b, mat(0xe8f1f4, { transparent: true, opacity: .7 }), 0, .062, z, .055, .008, .036).rotation.x = z * 7;
    return b;
  }

  function scene(stage) {
    garden(stage);
    const root = new THREE.Group(); stage.root.add(root);
    mesh(root, new THREE.CylinderGeometry(.34, .25, .40, 28), mat(0xa9603f), 0, .75, 0); mesh(root, new THREE.CylinderGeometry(.36, .36, .07, 28), mat(0xb56b48), 0, .93, 0);
    mesh(root, new THREE.CylinderGeometry(.31, .31, .02, 24), mat(0x4a3a2c), 0, .965, 0);
    tube(root, green, [V(0, .95, 0), V(.02, 1.12, .01), V(0, 1.32, 0)], .035);
    for (const [x, r] of [[-.2, .5], [.21, -.5]]) oval(root, leafGreen, x, 1.08, .04, .21, .03, .09).rotation.z = -r;
    const f = new THREE.Group(); f.position.y = 1.32; root.add(f);
    const petals = [], sepals = [], geo = petalGeometry(), petalMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: THREE.DoubleSide });
    for (let i = 0; i < 5; i++) {
      const a = new THREE.Group(), p = mesh(a, geo, petalMat, 0, 0, .05); a.rotation.y = i * Math.PI * 2 / 5; f.add(a); petals.push(p);
      const s = oval(f, leafGreen, Math.sin((i + .5) * 1.2566) * .13, -.03, Math.cos((i + .5) * 1.2566) * .13, .06, .018, .14); s.rotation.y = (i + .5) * 1.2566; sepals.push(s);
    }
    const ovary = oval(f, mat(0x8fb45a), 0, .08, 0, .10, .12, .10);
    const style = tube(f, mat(0xb7ca7c), [V(0, .16, 0), V(.005, .34, 0), V(0, .50, 0)], .024), stigmaMat = mat(0xa9b86a), stigma = oval(f, stigmaMat, 0, .52, 0, .075, .04, .075);
    const anthers = [], filaments = [], hitMat = new THREE.MeshBasicMaterial({ visible: false });
    for (let i = 0; i < ANTHERS; i++) {
      const a = (i + .5) * 1.2566, x = Math.sin(a), z = Math.cos(a);
      filaments.push(tube(f, cream, [V(x * .08, .02, z * .08), V(x * .17, .22, z * .17), V(x * .21, .40, z * .21)], .012));
      const g = new THREE.Group(); g.position.set(x * .21, .43, z * .21); g.userData.home = g.position.clone(); f.add(g); anthers.push(g);
      for (const d of [-.026, .026]) { const lobe = oval(g, gold, d * Math.cos(a), 0, -d * Math.sin(a), .03, .058, .03); lobe.userData.lobe = true; }
      mesh(g, new THREE.SphereGeometry(.10, 8, 6), hitMat);
    }
    const grains = {}; let k = 0;
    for (const id of Object.keys(COLORS)) { const g = new THREE.Group(), m = mat(COLORS[id]); f.add(g); grains[id] = g; for (let i = 0; i < 6; i++, k++) { const a = k * 2.4, r = .02 + .05 * ((k * .618) % 1); oval(g, m, Math.sin(a) * r, .562, Math.cos(a) * r, .0135, .0135, .0135); } }
    // tools on the bench
    mesh(root, new THREE.CylinderGeometry(.25, .25, .045, 30, 1, true), mat(0xdcebf2, { transparent: true, opacity: .55 }), -1.0, .57, .42); mesh(root, new THREE.CylinderGeometry(.25, .25, .012, 30), mat(0xe9f1f4), -1.0, .553, .42);
    const forceps = new THREE.Group(); root.add(forceps); for (const s of [-1, 1]) tube(forceps, steel, [V(0, 0, 0), V(.14, .10, s * .035), V(.42, .32, s * .06), V(.66, .52, s * .012)], .012);
    const rest = V(-1.35, .56, .25); forceps.position.copy(rest);
    const bag = new THREE.Group(); root.add(bag);
    const profile = [[.20, 0], [.235, .06], [.40, .22], [.44, .55], [.40, .84], [.05, .90], [.001, .90]].map(p => new THREE.Vector2(p[0], p[1]));
    mesh(bag, new THREE.LatheGeometry(profile, 30), mat(0xf1e3bf, { transparent: true, opacity: .42, depthWrite: false })).renderOrder = 4;
    const tie = mesh(bag, new THREE.TorusGeometry(.225, .014, 8, 30), mat(0xb0563c), 0, .05, 0); tie.rotation.x = Math.PI / 2;
    const donor = new THREE.Group(); donor.position.set(.72, .55, .62); root.add(donor);
    mesh(donor, new THREE.CylinderGeometry(.17, .13, .08, 26), mat(0xf4f4f0), 0, .04, 0); oval(donor, mat(COLORS.donor), 0, .082, 0, .12, .018, .12);
    const brush = new THREE.Group(); root.add(brush); mesh(brush, new THREE.CylinderGeometry(.014, .018, .46, 12), mat(0x7b4a2d), 0, .31, 0); mesh(brush, new THREE.ConeGeometry(.032, .11, 14), mat(0x5f4a3a), 0, .045, 0).rotation.x = Math.PI;
    const brushRest = V(.90, .60, .66); brush.position.copy(brushRest); brush.rotation.z = -.55;
    const seeds = new THREE.Group(); f.add(seeds); for (let i = 0; i < 6; i++) oval(seeds, mat(0xffffff), 0, 0, 0, .042, .055, .03);
    const visitor = bee(root);
    const sign = M.textPlate('DAY 1', { w: .74, size: 60, bg: '#3f5e45', color: '#fbf4dc' }); sign.position.set(-1.15, 1.08, -.72); root.add(sign); mesh(root, new THREE.BoxGeometry(.05, .5, .04), mat(0x7a5a3e), -1.15, .74, -.75);
    stage.shadows(root);
    return { f, petals, sepals, ovary, style, stigma, stigmaMat, anthers, filaments, grains, forceps, rest, bag, donor, brush, brushRest, seeds, visitor, sign };
  }

  function build(stage, def, S) {
    const q = scene(stage), key = stage.key, BAG_ON = V(0, 1.20, 0), BAG_OFF = V(1.32, .55, -.18);
    let m, anim = null, said = '';
    const label = {
      anther: stage.label('Anther', () => { const a = q.anthers.find((_, i) => m && m.anthers[i]); return a ? a.getWorldPosition(V(0, 0, 0)) : null; }, { side: 'R', prio: 4 }),
      stigma: stage.label('Stigma', V(0, 1.86, 0), { side: 'L', prio: 5 }), bag: stage.label('Butter-paper bag', () => q.bag.position.clone().add(V(.12, .7, 0)), { side: 'R', prio: 2 }),
      ovary: stage.label('Ovary', V(0, 1.42, .05), { side: 'L', prio: 1 }), donor: stage.label('Pollen from chosen male parent', V(.72, .64, .66), { side: 'R', prio: 2 })
    };
    const left = () => m.anthers.filter(Boolean).length, receptive = () => m.day === 2 || m.day === 3, sources = () => Object.keys(COLORS).filter(id => m.pollen[id]);
    const pollenText = () => sources().map(id => NAMES[id]).join(' + ') || 'none';
    function start() {
      const kind = def.kind, single = kind === 'cross' && S.sel === 'single', open = kind === 'remove' && S.sel === 'open';
      m = { day: open ? 2 : 1, bagged: false, exposed: false, harvested: false, single, anthers: Array(ANTHERS).fill(kind !== 'bag' && !single), pollen: { self: open, foreign: false, donor: false } };
      anim = null; said = def.start(S); place();
    }
    function run(dur, step, end) { anim = { t: 0, dur, step, end }; }
    function finish(text) { return () => { said = text(); }; }
    function openness() { return m.day === 1 ? 0 : 1; }
    let shown = 0;
    function place() {
      shown = openness(); q.bag.position.copy(m.bagged ? BAG_ON : BAG_OFF); q.forceps.position.copy(q.rest); q.brush.position.copy(q.brushRest); q.brush.rotation.z = -.55; q.visitor.visible = false;
      q.anthers.forEach((a, i) => { if (m.anthers[i] || !a.userData.gone) a.position.copy(a.userData.home); a.visible = m.anthers[i]; a.scale.setScalar(1); });
    }
    const act = {
      remove(index) {
        const i = Number.isInteger(index) ? index : m.anthers.indexOf(true); if (i < 0 || !m.anthers[i]) return;
        const a = q.anthers[i], from = a.userData.home.clone(), dish = V(-1.0 + (i % 3 - 1) * .1, .59 - 1.32, .42 + (i % 2 ? .07 : -.05));
        run(.85, p => {
          const go = L.smooth(L.clamp(p / .35, 0, 1)), carry = L.smooth(L.clamp((p - .4) / .6, 0, 1));
          a.position.lerpVectors(from, dish, carry); a.position.y += Math.sin(carry * Math.PI) * .35;
          q.forceps.position.lerpVectors(q.rest, a.getWorldPosition(V(0, 0, 0)), go);
        }, () => {
          m.anthers[i] = false; a.visible = false; q.forceps.position.copy(q.rest);
          said = left() ? left() + (left() === 1 ? ' anther is' : ' anthers are') + ' left. Every one must go, or it will shed pollen.'
            : m.pollen.self ? 'All anthers are removed, but this flower had already opened: its own pollen is on the stigma.' : 'All anthers are removed and the stigma is clean. The flower is emasculated.';
        });
      },
      bag() {
        const on = !m.bagged, from = q.bag.position.clone(), to = on ? BAG_ON : BAG_OFF;
        run(.8, p => { const t = L.smooth(p); q.bag.position.lerpVectors(from, to, t); q.bag.position.y += Math.sin(t * Math.PI) * (on ? .75 : .9); },
          () => { m.bagged = on; q.bag.position.copy(to); said = on ? 'The bag keeps insects and stray pollen away from the stigma.' : 'The bag is off. The stigma can now be reached, by you or by an insect.'; });
      },
      wait() {
        const was = openness(), next = m.day + 1, visits = !m.bagged && (next === 2 || next === 3);
        q.visitor.visible = next < 4;
        run(1.9, p => {
          key.intensity = 1.55 * (1 - .75 * Math.sin(Math.PI * Math.min(1, p * 2))); shown = was + ((next === 1 ? 0 : 1) - was) * L.smooth(L.clamp((p - .25) / .4, 0, 1));
          const t = L.clamp((p - .4) / .6, 0, 1), reach = Math.sin(t * Math.PI), stop = visits ? 0 : .72;
          q.visitor.position.set(1.9 - (1.9 - stop) * reach, 2.2 - (visits ? .25 : .1) * reach + .03 * Math.sin(p * 60), .5 - .5 * reach); q.visitor.rotation.y = t > .5 ? Math.PI : 0;
        }, () => {
          m.day = next; key.intensity = 1.55; q.visitor.visible = false;
          if (!m.bagged) m.exposed = true;
          const shed = next === 2 && left() > 0; if (shed) m.pollen.self = true;
          if (visits) m.pollen.foreign = true;
          said = (next === 2 ? 'The flower has opened and its stigma is receptive.' : next === 3 ? 'The stigma is still receptive.' : next === 4 ? 'The stigma has dried and no longer accepts pollen.' : 'The flower is withering.') +
            (shed ? ' The anthers you left behind have shed pollen on it.' : '') + (visits ? ' An insect brought unknown pollen to the uncovered stigma.' : m.bagged && next < 4 ? ' The insect could not get through the bag.' : '');
        });
      },
      dust() {
        const dish = V(.72, .66, .62), tip = V(.02, 1.90, .02);
        run(1.3, p => {
          const a = L.smooth(L.clamp(p / .35, 0, 1)), b = L.smooth(L.clamp((p - .4) / .4, 0, 1)); q.brush.position.lerpVectors(q.brushRest, dish, a);
          if (b > 0) { q.brush.position.lerpVectors(dish, tip, b); q.brush.position.y += Math.sin(b * Math.PI) * .3; } if (p > .8) q.brush.position.x += .025 * Math.sin(p * 70);
        }, () => {
          q.brush.position.copy(q.brushRest); if (receptive()) m.pollen.donor = true;
          said = receptive() ? 'The chosen pollen is on the receptive stigma. Protect it straight away.' : m.day < 2 ? 'The stigma is not receptive yet, so the pollen did not stick. Wait for the flower to open.' : 'The stigma has dried. The pollen cannot germinate.';
        });
      },
      harvest() { run(1.5, p => { q.fruit = L.smooth(p); }, () => { m.harvested = true; const s = sources(); said = !s.length ? 'No pollen reached the receptive stigma, so there are no seeds.' : 'Harvested. The seeds come from ' + pollenText() + '.'; }); }
    };
    function seedsText() { const s = sources(); return !s.length ? 'No seeds' : s.length === 1 && s[0] === 'donor' ? 'All hybrid' : m.pollen.donor ? 'Mixed: cannot be trusted' : 'Not the planned cross'; }
    const idle = () => !anim && !m.harvested;
    S.model = () => ({ ...m, left: left(), receptive: receptive(), pollenText: pollenText(), seedsText: seedsText(), sources: sources() });
    return {
      busy: () => !!anim, tick(dt) { if (!anim) return; const a = anim; a.t += dt; const p = Math.min(1, a.t / a.dur); a.step(p); if (p >= 1) { anim = null; a.end(); } },
      select: start, reset: start,
      act(id) { if (!idle()) return; q.fruit = 0; const n = /^anther(\d)$/.exec(id); if (n) act.remove(+n[1]); else act[id](); },
      action(id) {
        const covered = m.bagged, n = left();
        if (id === 'remove') return { label: n ? 'Remove an anther (' + n + ' left)' : 'Anthers removed', disabled: !idle() || !n || covered, next: idle() && n > 0 && !covered };
        if (id === 'bag') return { label: covered ? 'Take off the bag' : 'Put on the bag', disabled: !idle() };
        if (id === 'wait') return { disabled: !idle() || m.day >= LAST_DAY };
        if (id === 'dust') return { disabled: !idle() || covered };
        return { disabled: !idle() || m.day < 3 };
      },
      hot() {
        if (!idle()) return [];
        const list = [];
        if (def.can.remove && !m.bagged) q.anthers.forEach((a, i) => { if (m.anthers[i]) list.push({ obj: a, act: 'anther' + i, tip: 'Remove this anther' }); });
        if (def.can.bag) list.push({ obj: q.bag, act: 'bag', tip: m.bagged ? 'Take off the bag' : 'Put on the bag' });
        if (def.can.dust && !m.bagged) list.push({ obj: q.donor, act: 'dust', tip: 'Dust this pollen' }, { obj: q.brush, act: 'dust', tip: 'Dust this pollen' });
        return list;
      },
      apply() {
        const fruit = m.harvested ? 1 : q.fruit || 0, s = sources(), sets = fruit > 0 && s.length > 0, up = L.lerp(.88, .24, shown);
        q.petals.forEach(p => { p.rotation.x = -up; p.scale.setScalar(L.lerp(.80, 1, shown) * (1 - .98 * fruit)); p.visible = fruit < .97; });
        q.filaments.forEach(o => { o.visible = !m.single && fruit < .5; });
        q.anthers.forEach((a, i) => { if (!anim) a.visible = m.anthers[i] && fruit < .5; a.children.forEach(c => { if (c.userData.lobe) c.material = m.day >= 2 ? goldDry : gold; }); });
        q.stigmaMat.color.setHex(receptive() ? 0xd8e27c : m.day >= 4 ? 0x8a6a45 : 0xa9b86a); q.stigmaMat.roughness = receptive() ? .15 : .8;
        q.style.visible = q.stigma.visible = fruit < .6; for (const id of Object.keys(COLORS)) q.grains[id].visible = m.pollen[id] && fruit < .6;
        const size = sets ? 1 + 1.7 * fruit : 1; q.ovary.scale.set(.10 * size, .12 * size, .10 * size); q.ovary.position.y = .08 + (size - 1) * .09;
        q.seeds.visible = sets && fruit > .8; if (q.seeds.visible) q.seeds.children.forEach((o, i) => { o.position.set((i % 2 ? .075 : -.075), .13 + Math.floor(i / 2) * .12, .27 - Math.abs(Math.floor(i / 2) - 1) * .02); o.material.color.setHex(COLORS[s[i % s.length]]); });
        q.forceps.visible = !!def.can.remove; q.donor.visible = q.brush.visible = !!def.can.dust; q.bag.visible = !!def.can.bag; q.sign.setText('DAY ' + m.day);
        label.anther.show = left() > 0 && fruit < .5; label.stigma.show = fruit < .5; label.bag.show = !!def.can.bag; label.donor.show = !!def.can.dust; label.ovary.set(sets ? 'Fruit with seeds' : 'Ovary'); label.ovary.show = def.kind !== 'remove';
      },
      info() {
        const rows = [['Day', String(m.day) + (m.day === 1 ? ' · closed bud' : m.day < 4 ? ' · open flower' : ' · fading')], ['Anthers left', String(left())], ['Stigma', receptive() ? 'Receptive' : m.day < 2 ? 'Not receptive yet' : 'Dry'], ['Pollen on stigma', pollenText()]];
        if (def.can.bag) rows.push(['Bag', m.bagged ? 'On' : 'Off']); if (m.harvested) rows.push(['Seeds', seedsText()]);
        return { status: 'Day ' + m.day + (m.harvested ? ' · harvested' : ''), short: 'Pollen on stigma: ' + pollenText(), obs: said, readings: rows, eq: def.eq, why: def.why, notice: def.notice,
          legend: Object.keys(COLORS).filter(id => def.grains.includes(id)).map(id => ['#' + COLORS[id].toString(16), NAMES[id]]) };
      }
    };
  }

  const defs = [
    { kind: 'remove', title: 'Remove the anthers', can: { remove: true }, grains: ['self'],
      objective: 'Make a flower female-only by removing its anthers, and find out when this must be done.',
      select: { label: 'When will you do it?', options: [{ id: 'bud', label: 'Closed bud' }, { id: 'open', label: 'After it opens' }] },
      actions: [{ id: 'remove', label: 'Remove an anther' }],
      start: S => S.sel === 'open' ? 'This flower has opened. Look at the stigma before you begin.' : 'The bud is held gently open. Click each anther to pull it off with the forceps.',
      eq: 'Bisexual flower − anthers = female parent', why: 'Removing the anthers is called emasculation. It leaves the stigma and style unharmed, so the flower can still receive pollen that you choose.',
      notice: 'A flower that has only a pistil has no anthers to remove, so it does not need emasculation.', note: 'Click an anther, or use the button',
      inv: S => ({ question: 'You remove the anthers <b>after</b> the flower has opened. What happens?', options: [['works', 'It still works: the stigma stays clean'], ['late', 'It is too late: its own pollen is on the stigma'], ['seed', 'The flower can no longer form seeds']], answer: 'late',
        task: 'Remove every anther from the closed bud and record. Then choose “After it opens” and do it again.', columns: ['Done at', 'Anthers left', 'Pollen on stigma'], button: 'Record this flower',
        row() { const m = S.model(); return m.left ? { error: 'Remove every anther first: ' + m.left + ' left.' } : [S.sel === 'open' ? 'After opening' : 'Closed bud', '0', m.pollenText]; },
        ready: r => r.some(x => x[0] === 'Closed bud') && r.some(x => x[0] !== 'Closed bud'), missing: r => r.length ? 'Now test the other stage and compare the two stigmas.' : 'Record one flower at each stage to compare.',
        conclude: () => 'The closed bud kept a clean stigma. The open flower had already pollinated itself. Emasculation must be done in the bud, before the anthers shed pollen.' }) },
    { kind: 'bag', title: 'Protect the stigma', can: { bag: true }, grains: ['foreign'],
      objective: 'Test what a bag does for an emasculated flower while its stigma becomes receptive.',
      actions: [{ id: 'bag', label: 'Put on the bag' }, { id: 'wait', label: 'Wait one day' }],
      start: () => 'The anthers are already removed. The stigma will be ready in one day. Decide whether to use the bag.',
      eq: 'Bag on → stray pollen kept out', why: 'Butter paper lets in light and air but blocks insects and drifting pollen. The bag stays on until the stigma is receptive.',
      notice: 'Emasculation stops the flower’s own pollen. Bagging stops everyone else’s. A controlled cross needs both.', note: 'Click the bag to move it',
      inv: S => ({ question: 'An emasculated flower opens <b>without</b> a bag. What will be on its stigma?', options: [['clean', 'Nothing: it has no anthers'], ['unknown', 'Pollen from unknown flowers'], ['self', 'Its own pollen']], answer: 'unknown',
        task: 'Wait one day with the bag on and record. Start again and wait one day with no bag.', columns: ['Day', 'Bag', 'Pollen on stigma'], button: 'Record the stigma',
        row() { const m = S.model(); return m.day < 2 ? { error: 'Wait one day first, so the flower can open.' } : [String(m.day), m.exposed ? 'Left off' : 'Kept on', m.pollenText]; },
        ready: r => r.some(x => x[1] === 'Kept on') && r.some(x => x[1] === 'Left off'), missing: r => r.length ? 'Now start again and test the other choice.' : 'Record one flower with the bag and one without.',
        conclude: () => 'The bagged stigma stayed clean. The uncovered one collected unknown pollen, so nobody could say who the male parent was.' }) },
    { kind: 'cross', title: 'Carry out a controlled cross', can: { remove: true, bag: true, dust: true }, grains: ['self', 'foreign', 'donor'],
      objective: 'Plan the whole cross yourself so that every seed comes from the male parent you chose.',
      select: { label: 'Female parent', options: [{ id: 'both', label: 'Bisexual flower' }, { id: 'single', label: 'Female-only flower' }] },
      actions: [{ id: 'remove', label: 'Remove an anther' }, { id: 'bag', label: 'Put on the bag' }, { id: 'wait', label: 'Wait one day' }, { id: 'dust', label: 'Dust chosen pollen' }, { id: 'harvest', label: 'Harvest' }],
      start: S => S.sel === 'single' ? 'This flower has a pistil but no anthers. Which step can you leave out?' : 'You decide the order. The order and the timing both matter.',
      eq: 'Emasculate → bag → pollinate when receptive → bag again', why: 'Each step closes one route for unwanted pollen. Plant breeders use this method to combine useful characters from two chosen parents.',
      notice: 'After dusting the pollen, the flower must be bagged again while its stigma is still receptive.', note: 'Click the anthers, bag or pollen, or use the buttons',
      inv: S => ({ question: 'For a bisexual flower, which order gives <b>only</b> hybrid seeds?', options: [['a', 'Dust pollen → bag → remove anthers'], ['b', 'Remove anthers → bag → dust when receptive → bag again'], ['c', 'Bag → wait for opening → remove anthers → dust pollen']], answer: 'b',
        task: 'Try your order, wait until day 3 or later, then harvest and record. If the seeds are not all hybrid, find the route the unwanted pollen took.', columns: ['Female parent', 'Pollen that arrived', 'Seeds'], button: 'Record the harvest',
        row() { const m = S.model(); return !m.harvested ? { error: 'Harvest the seeds first.' } : [m.single ? 'Female-only' : 'Bisexual', m.pollenText, m.seedsText]; },
        ready: r => r.some(x => x[0] === 'Bisexual' && x[2] === 'All hybrid'), missing: r => r.length ? 'Not yet an all-hybrid harvest from the bisexual flower. Change one step and try again.' : 'Record a harvest that is all hybrid from the bisexual flower.',
        conclude: () => 'Your successful cross removed the anthers in the bud, kept the bag on while waiting, and covered the flower again after dusting.' }) }
  ];
  defs.forEach((def, i) => LAB.experiment({
    id: 'e' + (i + 1), title: def.title, objective: def.objective, select: def.select, actions: def.actions, investigation: def.inv, note: def.note + ' · model days',
    stages: [{ name: def.title, dur: 1 }], view: { target: [0, 1.28, 0], dist: 4.1, theta: .22, phi: 1.02, minDist: 1.7, maxDist: 8 },
    build(stage, S) { return build(stage, def, S); }
  }));
})();
