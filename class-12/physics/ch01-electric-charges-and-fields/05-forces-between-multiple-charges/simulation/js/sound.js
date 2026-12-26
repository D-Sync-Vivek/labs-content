/* sound.js — short, quiet sounds made in the browser. Nothing plays until the student has pressed something. */
(function () {
  'use strict';
  let ctx = null, on = true;
  function ready() { if (!on) return null; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; if (!ctx) ctx = new A(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  function tone(f0, f1, len, vol, type) { const a = ready(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(a.destination); o.start(t); o.stop(t + len + .02); }
  function hiss(len, vol, freq) { const a = ready(); if (!a) return; const n = Math.floor(a.sampleRate * len), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n); const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .8; g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start(); }
  window.Sound = { get on() { return on; }, set on(v) { on = v; }, click() { tone(620, 520, .06, .05); }, tick() { tone(1300, 1200, .05, .04); }, drop() { tone(900, 380, .12, .07); }, pour() { hiss(.7, .10, 900); }, fizz() { hiss(1.1, .06, 4200); }, burn() { hiss(.9, .08, 420); }, clunk() { tone(210, 120, .14, .10, 'triangle'); }, done() { tone(660, 660, .16, .06); setTimeout(() => tone(990, 990, .22, .06), 130); } };
})();
