// Sound, synthesised live with Web Audio (no files). Off until the visitor turns it on.
// Paper rustles, soft chimes, a low "sting", a whoosh, and a breathing drone.
let ctx = null, master = null, on = false, noiseBuf = null, drone = null;
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

function init() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = .55;
  const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
const now = () => ctx.currentTime;
function env(g, t, a, peak, dec) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
function tone(freq, { type = 'sine', a = .01, peak = .18, dec = .8, at = 0, detune = 0 } = {}) {
  if (!on) return; const t = now() + at;
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = freq; o.detune.value = detune;
  o.connect(g); g.connect(master); env(g, t, a, peak, dec); o.start(t); o.stop(t + a + dec + .05);
}
function noise({ f = 2000, q = .8, type = 'bandpass', a = .005, peak = .2, dec = .2, at = 0, sweep = 0 } = {}) {
  if (!on) return; const t = now() + at;
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.playbackRate.value = .8 + Math.random() * .4;
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (sweep) fl.frequency.exponentialRampToValueAtTime(sweep, t + a + dec);
  const g = ctx.createGain(); s.connect(fl); fl.connect(g); g.connect(master); env(g, t, a, peak, dec);
  s.start(t, Math.random()); s.stop(t + a + dec + .05);
}

export const sfx = {
  get on() { return on; },
  toggle(v = !on) {
    init(); on = v; if (on) ctx.resume();
    master.gain.setTargetAtTime(on ? .55 : 0, now(), .05);
    if (!on) this.breath('stop');
    localStorage.setItem('unsaid-sound', on ? '1' : '0');
    return on;
  },
  paper() { noise({ f: 3200, q: .6, peak: .12, dec: .12 }); noise({ f: 1800, q: .9, peak: .08, dec: .18, at: .05 }); },
  flip() { noise({ f: 1400, q: .5, peak: .14, dec: .22, sweep: 4200 }); tone(PENTA[Math.random() * 3 | 0] * .5, { peak: .05, dec: .4 }); },
  whoosh() { noise({ f: 400, q: .7, a: .35, peak: .14, dec: .9, sweep: 2400 }); },
  pop() { tone(880, { type: 'triangle', peak: .06, dec: .12 }); },
  tick() { noise({ f: 5000, q: 2, peak: .03, dec: .02 }); },
  good() { [0, 2, 4].forEach((k, i) => tone(PENTA[k], { peak: .1, dec: 1.2, at: i * .09 })); },
  win() { [0, 2, 4, 5].forEach((k, i) => tone(PENTA[k] * (i === 3 ? 1 : .5), { peak: .12, dec: 2, at: i * .12 })); [0, 4].forEach((k) => tone(PENTA[k] * 2, { peak: .04, dec: 2.6, at: .5 })); },
  sting() { tone(110, { type: 'sine', a: .02, peak: .22, dec: .6 }); tone(116, { type: 'sine', a: .02, peak: .12, dec: .6 }); },
  cool() { [5, 4, 2, 0].forEach((k, i) => tone(PENTA[k], { peak: .07, dec: .7, at: i * .07 })); noise({ f: 6000, q: .4, peak: .05, a: .1, dec: .8, sweep: 1500 }); },
  shred() { for (let i = 0; i < 10; i++) noise({ f: 900 + Math.random() * 1200, q: 3, peak: .1, dec: .06, at: i * .05 }); },
  tear() { noise({ f: 2400, q: 1.5, a: .02, peak: .2, dec: .35, sweep: 700 }); },
  send() { noise({ f: 600, q: .8, a: .1, peak: .12, dec: .6, sweep: 5000 }); tone(PENTA[4], { peak: .08, dec: 1, at: .25 }); },
  /** breathing drone: swells on "in", holds, sinks on "out" */
  breath(phase) {
    if (!ctx) return;
    if (phase === 'stop' || !on) { if (drone) { drone.g.gain.setTargetAtTime(0.0001, now(), .4); const d = drone; setTimeout(() => d.oscs.forEach((o) => o.stop()), 2000); drone = null; } return; }
    if (!drone) {
      const g = ctx.createGain(); g.gain.value = 0.0001; const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 500;
      const oscs = [130.81, 196, 261.63].map((f, i) => { const o = ctx.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = (i - 1) * 6; o.connect(fl); o.start(); return o; });
      fl.connect(g); g.connect(master); drone = { g, fl, oscs };
    }
    const t = now(), L = { idle: [.02, 400], in: [.14, 1400], hold: [.12, 1100], out: [.05, 350], rest: [.04, 300] }[phase] || [.03, 400];
    drone.g.gain.setTargetAtTime(L[0], t, phase === 'in' ? 1.2 : 1.6);
    drone.fl.frequency.setTargetAtTime(L[1], t, 1.4);
  },
};
