// Every sound in the game, made from scratch by the browser, so there are no sound files to load.
// Each sound is a few notes (tone) and bursts of noise (hiss). Times are in seconds from now.
const makeSound = (ctx, out) => {
  const fade = (vol, at, len) => {
    const g = ctx.createGain(), t = ctx.currentTime + at;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    g.connect(out); return g;
  };
  // A note that slides from one pitch to another.
  const tone = (from, to, at, len, vol, type = 'sine') => {
    const o = ctx.createOscillator(), t = ctx.currentTime + at; o.type = type;
    o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    o.connect(fade(vol, at, len)); o.start(t); o.stop(t + len + 0.02);
  };
  let noise = null;
  const hiss = (pitch, at, len, vol) => {
    if (!noise) { noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), t = ctx.currentTime + at;
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = pitch; f.Q.value = 0.8;
    s.connect(f); f.connect(fade(vol, at, len)); s.start(t); s.stop(t + len);
  };
  const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568]; // five-note scale: any run of it sounds happy
  const bell = (f, at, len, vol) => { tone(f, f, at, len, vol, 'triangle'); tone(f * 2, f * 2, at, len * 0.6, vol * 0.35); };
  return {
    pick: () => tone(440, 660, 0, 0.1, 0.4, 'triangle'),
    turn: () => { hiss(2400, 0, 0.03, 0.35); tone(330, 440, 0, 0.08, 0.35, 'triangle'); },
    nope: () => { for (const at of [0, 0.12]) tone(155, 130, at, 0.09, 0.2, 'square'); },
    // Phone speakers can't play very low notes, so each thud has a higher knock on top.
    land: () => { tone(190, 55, 0, 0.17, 0.9); tone(420, 160, 0, 0.12, 0.5, 'triangle'); hiss(700, 0, 0.07, 0.5); },
    // One rising note for each tile that earned points, in step with the numbers popping up.
    gain: n => { for (let i = 0; i < Math.min(n, SCALE.length); i++) bell(SCALE[i], 0.1 + i * 0.07, 0.26, 0.3); },
    loss: () => { tone(311, 294, 0.12, 0.2, 0.26, 'triangle'); tone(277, 262, 0.34, 0.2, 0.26, 'triangle'); tone(247, 165, 0.56, 0.5, 0.3, 'triangle'); },
    // Something horrible has moved in: a heavy thud, then a wet raspberry.
    stink: () => { tone(120, 34, 0, 0.35, 1); tone(300, 90, 0, 0.18, 0.5, 'triangle'); for (let i = 0; i < 9; i++) tone(120 - i * 5, 70 - i * 3, 0.16 + i * 0.045, 0.05, 0.3, 'sawtooth'); },
    bonus: () => { [523, 659, 784, 1047].forEach((f, i) => bell(f, 0.2 + i * 0.09, i === 3 ? 0.7 : 0.25, 0.36)); hiss(6000, 0.47, 0.5, 0.12); },
    paper: () => { for (let i = 0; i < 6; i++) hiss(1500 + i * 250, i * 0.07, 0.06, 0.35); bell(880, 0.5, 0.6, 0.3); },
    best: () => { [523, 523, 523, 698, 880, 1047].forEach((f, i) => bell(f, 0.1 + [0, 0.12, 0.24, 0.36, 0.54, 0.72][i], i === 5 ? 1 : 0.24, 0.36)); hiss(7000, 0.82, 0.8, 0.12); }
  };
};
// play('land') makes a sound. Phones only allow sound after a tap, so it all starts on the first one.
const Sound = { muted: false, ctx: null, all: null };
function play_(name, ...how) {
  if (Sound.muted || typeof window === 'undefined') return;
  try {
    if (!Sound.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
      if (navigator.audioSession) navigator.audioSession.type = 'ambient'; // plays along with the person's own music
      const ctx = Sound.ctx = new Ctx(), vol = ctx.createGain(), limit = ctx.createDynamicsCompressor();
      vol.gain.value = 0.9; vol.connect(limit); limit.connect(ctx.destination); Sound.all = makeSound(ctx, vol);
    }
    if (Sound.ctx.state !== 'running') Sound.ctx.resume();
    Sound.all[name](...how);
  } catch {} // a phone that refuses to play sound must never stop the game
}
if (typeof module !== 'undefined') module.exports = { makeSound, Sound, play_ };
