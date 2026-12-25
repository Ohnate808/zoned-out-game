// Quiet lo-fi background music, made up by the browser as it plays, so there is no file and no obvious loop.
// It is in C, like the notes in js/sound.js, so the points chimes always fit on top.
// It uses its own dice, never the game's: the music can't change a river or the tiles.
const BEAT = 60 / 72, BAR = BEAT * 4;
const pitch = n => 440 * 2 ** ((n - 69) / 12); // piano key number to pitch
// Each chord: [bass note, the four notes on top]. Eight bars, then round again.
const CHORDS = [[41, 57, 60, 64, 67], [40, 55, 59, 62, 67], [38, 53, 57, 60, 64], [36, 52, 55, 59, 62], [45, 55, 59, 60, 64], [38, 53, 57, 60, 64], [43, 53, 57, 60, 62], [36, 52, 55, 59, 64]];
const TUNE = [67, 69, 72, 74, 76, 79, 81, 84]; // five-note scale, so no wrong notes
function makeMusic(ctx, out, dice = Math.random) {
  const filter = (type, f, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.connect(to); return b; };
  const warm = filter('lowpass', 2600, out); // takes the shine off, like an old tape
  // A soft echo for the piano and the tune.
  const echo = ctx.createDelay(1), back = ctx.createGain(); echo.delayTime.value = BEAT * 0.75; back.gain.value = 0.32;
  echo.connect(back); back.connect(echo); back.connect(warm);
  const note = (type, f, t, len, vol, rise, to, glide = f) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type;
    o.frequency.setValueAtTime(f, t); if (glide !== f) o.frequency.exponentialRampToValueAtTime(glide, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); for (const x of to) g.connect(x); o.start(t); o.stop(t + len + 0.02);
  };
  const fuzz = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), dust = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  { const f = fuzz.getChannelData(0), d = dust.getChannelData(0); for (let i = 0; i < f.length; i++) { f[i] = dice() * 2 - 1; d[i] = f[i] * 0.012 + (dice() < 0.0002 ? dice() - 0.5 : 0); } }
  const brush = (f, t, len, vol) => {
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = fuzz;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(filter('bandpass', f, g)); g.connect(out); s.start(t, dice() * 3); s.stop(t + len);
  };
  // The crackle of an old record, running the whole time.
  const record = ctx.createBufferSource(), low = ctx.createGain(); record.buffer = dust; record.loop = true; low.gain.value = 0.16;
  record.connect(low); low.connect(filter('highpass', 900, out)); record.start();
  const swing = eighth => (Math.floor(eighth / 2) + (eighth % 2 ? 0.6 : 0)) * BEAT; // the lazy lo-fi lilt
  let tune = [];
  // Writes bar number n, starting at time t.
  return (n, t) => {
    const [bass, ...chord] = CHORDS[n % 8], part = Math.floor(n / 8) % 4, late = () => dice() * 0.018;
    const piano = (at, len, vol) => chord.forEach((k, i) => { const f = pitch(k), s = t + at + i * 0.014 + late(); note('triangle', f, s, len, vol, 0.02, [warm, echo]); note('sine', f * 2.003, s, len * 0.4, vol * 0.25, 0.01, [warm]); });
    piano(0, BAR * 0.95, 0.085); if (n % 2) piano(swing(5), BEAT * 1.4, 0.045);
    note('sine', pitch(bass + 12), t + late(), BEAT * 1.8, 0.16, 0.02, [warm]); note('triangle', pitch(bass + 12), t, BEAT * 0.9, 0.05, 0.02, [warm]);
    note('sine', pitch(bass + (n % 2 ? 19 : 12)), t + swing(5), BEAT * 1.3, 0.12, 0.02, [warm]);
    // The drums rest for the first of every four parts.
    if (part) {
      for (const e of [0, 5]) note('sine', 120, t + swing(e), 0.16, 0.26, 0.005, [out], 48);
      for (const e of [2, 6]) brush(1700, t + swing(e) + late(), 0.13, 0.1);
      for (let e = 0; e < 8; e++) brush(6500, t + swing(e) + late(), 0.05, e % 2 ? 0.035 : 0.02);
    }
    // A short tune, new every eight bars. It comes back two bars later with a different ending, then rests.
    if (n % 8 === 0) { let k = 2 + Math.floor(dice() * 4); tune = [0, 2, 3, 5, 7].filter((e, i) => !i || dice() < 0.7).map(e => { k = Math.max(0, Math.min(7, k + Math.floor(dice() * 5) - 2)); return [e, k]; }); }
    if (part !== 3 && n % 8 < 6 && n % 2 === 0) tune.forEach(([e, k], i) => {
      const last = n % 4 && i === tune.length - 1, f = pitch(TUNE[last ? (k + 2) % 8 : k]), s = t + swing(e) + late();
      note('sine', f, s, 1.1, 0.085, 0.004, [warm, echo]); note('sine', f * 3.01, s, 0.12, 0.022, 0.003, [warm]);
    });
  };
}
// Plays while the game is on screen, and stops when the person leaves it.
const Music = { off: false, vol: null, write: null, n: 0, next: 0 };
function music() {
  if (typeof window === 'undefined') return;
  const on = !Sound.muted && !Music.off;
  try {
    if (!Music.vol) {
      if (!on || !wake()) return;
      Music.vol = Sound.ctx.createGain(); Music.vol.gain.value = 0; Music.vol.connect(Sound.out);
      Music.write = makeMusic(Sound.ctx, Music.vol);
      setInterval(compose, 500);
    }
    if (on) wake();
    Music.vol.gain.setTargetAtTime(on ? SETTINGS.musicVolume : 0, Sound.ctx.currentTime, on ? 0.8 : 0.12);
    compose();
  } catch {} // music must never stop the game
}
// Keeps two or more seconds written ahead, so a busy moment in the game never makes the music stumble.
function compose() {
  const ctx = Sound.ctx; if (Sound.muted || Music.off || document.hidden || ctx.state !== 'running') return;
  if (Music.next < ctx.currentTime) Music.next = ctx.currentTime + 0.15;
  while (Music.next < ctx.currentTime + 2.5) { Music.write(Music.n++, Music.next); Music.next += BAR; }
}
if (typeof module !== 'undefined') module.exports = { makeMusic, BAR };
