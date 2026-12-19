// Small, filtered mechanical and radio sounds synthesized on demand.
const radioEffects = (() => {
  let context, output, noise;
  let level = .45;
  let lastScan = -Infinity;

  function setLevel(value) {
    level = value;
    if (output) output.gain.setTargetAtTime(level, context.currentTime, .01);
  }

  function play(kind, position = 0) {
    if (!level) return;
    if (kind === 'scan' && performance.now() - lastScan < 125) return;
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) return;
    if (!context) {
      context = new AudioEngine();
      output = context.createGain();
      output.gain.value = level;
      output.connect(context.destination);
      noise = context.createBuffer(1, Math.round(context.sampleRate * .34), context.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    if (kind === 'scan') lastScan = performance.now();
    if (context.state !== 'running') context.resume().catch(() => {});

    const scanning = kind === 'scan';
    const time = context.currentTime;
    const duration = scanning ? .155 : kind === 'lock' ? .075 : .045;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const envelope = context.createGain();
    source.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(scanning ? 700 + position * 3 : kind === 'lock' ? 640 : 370, time);
    filter.frequency.exponentialRampToValueAtTime(scanning ? 1450 + position * 4 : 220, time + duration);
    filter.Q.value = scanning ? 1.05 : .8;
    envelope.gain.setValueAtTime(.0001, time);
    envelope.gain.exponentialRampToValueAtTime(scanning ? .1 : .17, time + (scanning ? .016 : .003));
    envelope.gain.exponentialRampToValueAtTime(.0001, time + duration);
    source.connect(filter).connect(envelope).connect(output);
    source.onended = () => { source.disconnect(); filter.disconnect(); envelope.disconnect(); };
    source.start(time, Math.random() * .15, duration);
  }

  return {play, setLevel};
})();
