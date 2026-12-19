
window.NylosCue = (() => {
  let context;
  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    context ||= new Audio();
    if (context.state !== "running") context.resume().catch(()=>{});
  }
  function play(kind) {
    if (!context || context.state !== "running") return;
    const body = kind === "body";
    if (!body) {
      const time = context.currentTime;
      const buffer = context.createBuffer(1,Math.ceil(context.sampleRate*.19),context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i=0;i<data.length;i++) data[i] = Math.random()*2-1;
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      source.buffer = buffer;
      filter.type = "bandpass";
      filter.Q.value = .65;
      filter.frequency.setValueAtTime(780,time);
      filter.frequency.exponentialRampToValueAtTime(310,time+.18);
      gain.gain.setValueAtTime(.0001,time);
      gain.gain.exponentialRampToValueAtTime(.05,time+.05);
      gain.gain.exponentialRampToValueAtTime(.0001,time+.18);
      source.connect(filter).connect(gain).connect(context.destination);
      source.start(time);
      return;
    }
    const notes = [[620,0,.055],[930,.035,.045]];
    notes.forEach(([frequency,delay,duration],index) => {
      const time = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const filter = context.createBiquadFilter();
      oscillator.type = index ? "triangle" : "sine";
      oscillator.frequency.setValueAtTime(frequency,time);
      oscillator.frequency.exponentialRampToValueAtTime(frequency*1.12,time+duration);
      filter.type = "bandpass";
      filter.frequency.value = frequency*1.25;
      filter.Q.value = 1.3;
      gain.gain.setValueAtTime(.0001,time);
      gain.gain.exponentialRampToValueAtTime(body ? .032 : .014,time+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
      oscillator.connect(filter).connect(gain).connect(context.destination);
      oscillator.start(time);
      oscillator.stop(time+duration+.02);
    });
  }
  return {unlock,play};
})();
