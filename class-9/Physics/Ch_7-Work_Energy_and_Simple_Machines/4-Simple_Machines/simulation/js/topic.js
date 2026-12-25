/* Unit 4: Simple machines */
(function () {
  const C = C7, X = C.machines, o = { env: 'workshop' }, lever = X.lever(o);
  C.activity(lever); C.activity(X.pulley(o)); C.activity(X.ramp(o));
  C.missions(lever, [
    ['Class 1: lift a 200 N load with 100 N.', P => P.c === 1 && P.w === 200 && P.b === 2 * P.a, { c: 1, w: 200, a: 1, b: 2 }],
    ['Class 2: lift 300 N with only 100 N.', P => P.c === 2 && P.w === 300 && P.b === 3 * P.a, { c: 2, w: 300, a: 1, b: 3 }],
    ['Build a class 3 lever where the effort is twice the load.', P => P.c === 3 && P.a === 2 * P.b, { c: 3, w: 200, a: 2, b: 1 }],
    ['Class 1: make the effort equal to the load.', P => P.c === 1 && P.a === P.b, { c: 1, w: 200, a: 2, b: 2 }],
    ['Hold 250 N with 50 N using any class.', P => P.w === 250 && P.b === 5 * P.a && P.c !== 3, { c: 2, w: 250, a: .5, b: 2.5 }]
  ], { defs: { a: 1.5, b: 1.5, w: 100 } });
})();
