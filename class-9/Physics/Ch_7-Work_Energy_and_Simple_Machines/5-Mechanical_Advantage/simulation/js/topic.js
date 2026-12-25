/* Unit 5: Mechanical advantage */
(function () {
  const C = C7, X = C.machines, o = { env: 'farm', friction: true };
  const lever = X.lever(o), ramp = X.ramp(o), pulley = X.pulley(o);
  lever.title = 'Mechanical advantage of a lever'; lever.explain = 'Mechanical advantage (MA) = load ÷ effort. For a lever it also equals effort arm ÷ load arm.';
  ramp.title = 'Ramp: mechanical advantage and efficiency'; pulley.title = 'Pulley: mechanical advantage and efficiency';
  C.activity(lever); C.activity(ramp); C.activity(pulley);
  C.missions(ramp, [
    ['Get MA = 4 with no friction.', P => P.mu === 0 && P.l === 4 * P.h, { l: 4, h: 1, mu: 0 }],
    ['Raise 400 N with a push of only 100 N, no friction.', P => P.w === 400 && P.mu === 0 && P.l === 4 * P.h, { w: 400, l: 6, h: 1.5, mu: 0 }],
    ['With 40 N friction, set up 200 N load, 1 m height, 5 m ramp.', P => P.mu === 40 && P.w === 200 && P.h === 1 && P.l === 5, { w: 200, l: 5, h: 1, mu: 40 }],
    ['Make the efficiency exactly 50%.', P => Math.abs(P.w * P.h / P.l - P.mu) < .01, { w: 200, l: 5, h: 1, mu: 40 }],
    ['Get the largest MA this ramp can give.', P => P.l === 6 && P.h === .5 && P.mu === 0, { l: 6, h: .5, mu: 0 }]
  ], { defs: { l: 2, h: 1, w: 200, mu: 0 } });
})();
