// Every sound in the game, made from scratch by the browser, so there are no sound files to load.
// Each sound is a few notes (tone) and bursts of noise (hiss). Times are in seconds from now.
// The owner voted for these; the ones that lost are in docs/sound-library.
const makeSound = (ctx, out) => {
  const fade = (vol, at, len, rise = 0.008) => {
    const g = ctx.createGain(), t = ctx.currentTime + at;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    g.connect(out); return g;
  };
  // A note that slides from one pitch to another. It can wobble: how many times a second, and how far.
  const tone = (from, to, at, len, vol, type = 'sine', rise, wobble) => {
    const o = ctx.createOscillator(), t = ctx.currentTime + at; o.type = type;
    o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    if (wobble) { const w = ctx.createOscillator(), g = ctx.createGain(); w.frequency.value = wobble[0]; g.gain.value = wobble[1]; w.connect(g); g.connect(o.frequency); w.start(t); w.stop(t + len); }
    let end = fade(vol, at, len, rise);
    if (type === 'square') { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 5000; f.Q.value = 0.5; f.connect(end); end = f; } // takes the sharp edge off
    o.connect(end); o.start(t); o.stop(t + len + 0.02);
  };
  let noise = null;
  const hiss = (from, to, at, len, vol, sharp = 0.8) => {
    if (!noise) { noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), t = ctx.currentTime + at;
    s.buffer = noise; f.type = 'bandpass'; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len); f.Q.value = sharp;
    s.connect(f); f.connect(fade(vol, at, len)); s.start(t); s.stop(t + len);
  };
  const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568]; // five-note scale: any run of it sounds happy
  const bell = (f, at, len, vol) => { tone(f, f, at, len, vol, 'triangle'); tone(f * 2, f * 2, at, len * 0.6, vol * 0.35); };
  const chip = (f, at, len, vol) => tone(f, f, at, len, vol, 'square', 0.003); // an old arcade machine
  return {
    pick: () => tone(440, 660, 0, 0.1, 0.4, 'triangle'),
    turn: () => { hiss(5200, 1800, 0, 0.05, 0.92, 0.7); hiss(900, 700, 0.055, 0.03, 1.23, 1); }, // a flicked card
    nope: () => tone(520, 170, 0, 0.24, 0.2, 'triangle', 0.003, [34, 45]), // a rubber bonk
    // Phone speakers can't play very low notes, so the thud has a higher knock on top.
    land: () => { tone(190, 55, 0, 0.17, 0.9); tone(420, 160, 0, 0.12, 0.5, 'triangle'); hiss(700, 700, 0, 0.07, 0.5); },
    // One rising note for each tile that earned points, in step with the numbers popping up.
    gain: n => { for (let i = 0; i < Math.min(n, SCALE.length); i++) bell(SCALE[i], 0.1 + i * 0.07, 0.26, 0.3); },
    loss: () => tone(1400, 260, 0.1, 0.7, 0.13, 'sine', 0.03, [9, 22]), // a slide whistle going down
    bonus: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => chip(f, 0.1 + i * 0.065, i === 5 ? 0.35 : 0.07, 0.33)),
    // An arcade victory tune. Each note is [when, pitch, how long].
    best: () => { for (const [t, f, len] of [[0, 523, 0.08], [0.1, 523, 0.08], [0.2, 523, 0.08], [0.3, 523, 0.17], [0.5, 415, 0.17], [0.7, 466, 0.17], [0.9, 523, 0.17], [1.05, 466, 0.08], [1.15, 523, 0.7]]) { chip(f, t, len, 0.22); chip(f * 1.5, t, len, 0.12); } }
  };
};
// Phones only allow sound after a tap, so nothing is set up until the first one. Everything goes to out.
const Sound = { muted: false, ctx: null, all: null, out: null };
function wake() {
  if (!Sound.ctx) {
    const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return false;
    if (navigator.audioSession) navigator.audioSession.type = 'ambient'; // plays along with the person's own music
    const ctx = Sound.ctx = new Ctx(), vol = ctx.createGain(); Sound.out = ctx.createDynamicsCompressor();
    vol.gain.value = 0.9; vol.connect(Sound.out); Sound.out.connect(ctx.destination); Sound.all = makeSound(ctx, vol);
  }
  if (Sound.ctx.state !== 'running') Sound.ctx.resume();
  return true;
}
// play_('land') makes a sound.
function play_(name, ...how) {
  if (Sound.muted || typeof window === 'undefined') return;
  try { if (wake()) Sound.all[name](...how); } catch {} // a phone that refuses to play sound must never stop the game
}
if (typeof module !== 'undefined') module.exports = { makeSound, Sound, play_ };
