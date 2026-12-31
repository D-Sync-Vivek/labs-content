/* Short synthesized bench sounds. Audio starts only after a control gesture. */
(function () {
  'use strict';
  const control = document.getElementById('sound');
  const Audio = window.AudioContext || window.webkitAudioContext;
  let context;
  let enabled = Boolean(Audio);
  let output;
  let clickBuffer;
  function updateButton() {
    control.textContent = Audio ? (enabled ? 'Sound on' : 'Sound off') : 'Sound unavailable';
    control.setAttribute('aria-pressed', String(enabled));
    control.disabled = !Audio;
  }
  function unlock() {
    if (!enabled || !Audio) return false;
    try {
      if (!context) {
        context = new Audio();
        output = context.createGain();
        output.gain.value = 0.35;
        output.connect(context.destination);
        clickBuffer = context.createBuffer(1, Math.round(context.sampleRate * 0.052), context.sampleRate);
        const samples = clickBuffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) {
          const t = i / context.sampleRate;
          samples[i] = (Math.random() * 2 - 1) * Math.exp(-95 * t);
        }
      }
      return true;
    } catch (error) {
      enabled = false;
      updateButton();
      return false;
    }
  }
  function mechanical(shape) {
    const noise = context.createBufferSource();
    noise.buffer = clickBuffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = shape === 'contact' ? 1650 : 1030;
    const volume = context.createGain();
    volume.gain.value = shape === 'contact' ? 0.15 : 0.11;
    noise.connect(filter).connect(volume).connect(output);
    noise.start();
  }
  function meter() {
    const now = context.currentTime;
    const tone = context.createOscillator();
    const envelope = context.createGain();
    tone.type = 'sine';
    tone.frequency.setValueAtTime(720, now);
    envelope.gain.setValueAtTime(0.001, now);
    envelope.gain.linearRampToValueAtTime(0.095, now + 0.015);
    envelope.gain.exponentialRampToValueAtTime(0.001, now + 0.105);
    tone.connect(envelope).connect(output);
    tone.start(now);
    tone.stop(now + 0.11);
  }
  function play(shape, gesture = false) {
    if (!enabled || document.hidden || (!context && (!gesture || !unlock()))) return;
    const render = () => { if (enabled && context.state === 'running') shape === 'meter' ? meter() : mechanical(shape); };
    if (context.state === 'running') render();
    else if (gesture) context.resume().then(render).catch(() => {});
  }
  control.addEventListener('click', () => {
    enabled = !enabled;
    if (output) output.gain.value = enabled ? 0.35 : 0;
    updateButton();
    if (enabled) play('contact', true);
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('.transport [data-a], [data-sel], [role=switch]');
    if (button && !button.disabled) play(button.matches('[data-sel], [role=switch]') ? 'contact' : 'switch', true);
  }, true);
  updateButton();
  window.BenchAudio = { meter: () => play('meter') };
})();
