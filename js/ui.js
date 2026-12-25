// Zoned Out: the screens, the buttons and saving. The rules live in logic.js and game.js.
{
const $ = i => document.getElementById(i), KEY = 'zoned-out-3';
const store = { get(k) { try { return JSON.parse(localStorage.getItem(KEY + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch {} } };

// ---------- Playing a turn ----------
let job = 0; // job goes up to cancel a rival that is still thinking
function start(seed, vs) { shown = null; newGame(seed, vs); findPar(); render(); }
function place() {
  if (S.done) return report();
  // A quick second tap on Place must not throw away the next tile when it happens to fit nowhere.
  if (isStuck() && tooSoon()) return;
  const t = cur().t; if (placeTile()) { after(); react(t); }
}
let lastTurn = 0;
const tooSoon = () => Date.now() - lastTurn < 500;
function after() {
  lastTurn = Date.now();
  if (S.done) finish();
  render(); if (S.done) report();
}
function finish() {
  if (S.par === null) { job++; finishRival(); }
  const t = inspect(S.b).total, best = store.get('best') || 0;
  S.best = best; S.first = firstTry(S.seed)?.total ?? null; if (t > best) store.set('best', t);
  store.set('history', addCity(history(), S, Date.now()));
}
const history = () => store.get('history') || [];
const firstTry = seed => history().find(g => g.seed === seed);
// Runs the rival one tile at a time in the background so the page stays smooth.
function findPar() {
  const g = startRival(), me = ++job;
  const step = () => { if (me !== job) return; const q = g.next(); if (q.done) { S.par = inspect(q.value).total; save(); } else setTimeout(step, 30); };
  setTimeout(step, 200);
}
// The pay-off for a turn: the tile's own thud, then everyone's reaction. Good news ripples out from the new tile.
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = i => 60 + 70 * Math.min(8, dist({ x: i % N, y: Math.floor(i / N) }, { x: gain.at % N, y: Math.floor(gain.at / N) }));
const move = (id, frames, ms) => { if (!calm() && $(id).animate) $(id).animate(frames.map(transform => ({ transform })), { duration: ms, easing: 'ease-out' }); };
let wipe = 0;
function react(t) {
  if (!gain) return;
  const stinks = NUISANCE[t]?.[0] > 1, up = Object.values(gain.tiles).filter(d => d > 0).length, awful = stinks || gain.total < 0;
  $('fx').innerHTML = burst(gain, stinks, wait); clearTimeout(wipe); wipe = setTimeout(() => { $('fx').innerHTML = ''; }, 2600);
  play_('land');
  if (gain.bonus) play_('bonus'); else if (gain.total > 0) play_('gain', up); else if (gain.total < 0) play_('loss');
  if (awful) move('map', ['none', 'translate(-7px,3px)', 'translate(6px,-3px)', 'translate(-4px,2px)', 'translate(2px,0)', 'none'], 420);
  if (gain.total) move('score', ['none', gain.total > 0 ? 'scale(1.35)' : 'scale(.8)', 'none'], 500);
}
function rotate() { const one = ghost && ghost.r.length < 2; if (rotateTile()) { play_(one ? 'nope' : 'turn'); render(); } }
function tap(i) {
  const turning = ghost && ghost.y * N + ghost.x === i;
  if (tapCell(i)) { play_(turning ? ghost.r.length < 2 ? 'nope' : 'turn' : 'pick'); $('fx').innerHTML = ''; return render(); }
  if (S.done || S.b[i]) return;
  // The tile can't go here: a big red cross.
  play_('nope'); $('fx').innerHTML = noFit(i); clearTimeout(wipe); wipe = setTimeout(() => { $('fx').innerHTML = ''; }, 800);
}
function report() {
  const paper = newspaper(S);
  $('news').innerHTML = paper.html;
  if (!$('paper').open) { $('paper').showModal(); if (S.best && inspect(S.b).total > S.best) play_('best'); } $('paper').scrollTop = 0;
  if (S.best && inspect(S.b).total > S.best) $('news').insertAdjacentHTML('beforeend', confetti());
}

// Falls over the newspaper when you beat your best.
const confetti = () => `<div class="confetti" aria-hidden="true">${Array.from({ length: 36 }, (_, i) => `<i style="left:${i * 37 % 100}%;background:${['#ff5a4e', '#ffc91f', '#38c95a', '#4b9df0', '#ef5f97'][i % 5]};animation-delay:${(i * 13 % 20) / 14}s"></i>`).join('')}</div>`;

// ---------- Drawing ----------
// What the tile being tried out would do: in pictures, and in words for screen readers.
function effects() {
  const i = ghost.y * N + ghost.x, a = moods(S.b), nb = S.b.slice(); nb[i] = ghostTile();
  const b = moods(nb), up = {}, down = {};
  for (const k in b) if (+k !== i && a[k] && b[k].v !== a[k].v) { const o = b[k].v > a[k].v ? up : down; o[S.b[k].t] = (o[S.b[k].t] || 0) + 1; }
  const names = o => list(Object.entries(o).map(([t, n]) => t === 'home' ? n + (n > 1 ? ' home tiles' : ' home tile') : n > 1 ? n + ' ' + label(t) : 'the ' + label(t).replace(/^shops$/, 'shops')));
  const out = [];
  if (Object.keys(down).length) out.push(`<span class="b">Upsets ${names(down)}.</span>`);
  if (b[i]) { const bad = [...new Set(b[i].why.filter(w => w[1] < 0).map(w => 'the ' + label(w[0])))]; if (bad.length) out.push(`<span class="b">Bothered by ${list(bad)}.</span>`); }
  if (Object.keys(up).length) out.push(`<span class="g">Pleases ${names(up)}.</span>`);
  if (!out.length) out.push(b[i] ? `Mood here: ${b[i].v} out of 100.` : 'Nobody minds.');
  return `<span class="sr">${out.join(' ')}</span>${verdict(b[i] ? b[i].v : null, b[i] ? [...new Set(b[i].why.filter(w => w[1] < 0).map(w => w[0]))] : [], up, down)}`;
}
// Score view: outline a tile and show its points, or dim it if it plays no part.
function mark(i, kind, points) {
  const at = `transform="translate(${i % N * 100} ${Math.floor(i / N) * 100})" data-c="${i}"`;
  if (!kind) return `<rect ${at} width="100" height="100" fill="#17324d" opacity=".62"/>`;
  return `<g ${at}><rect x="4" y="4" width="92" height="92" rx="6" fill="none" stroke="${MARKS[kind][0]}" stroke-width="8"/><rect x="8" y="31" width="84" height="38" rx="12" fill="#17324d"/><text class="num" x="50" y="61" fill="${MARKS[kind][0]}">${pts(points)}</text></g>`;
}
// Points floating up from every tile that the last turn changed, once any angry face or bonus burst has cleared.
function pops() {
  return Object.entries(gain ? gain.tiles : {}).map(([i, d]) => {
    const text = (d > 0 ? '+' : '−') + pts(Math.abs(d)), size = Math.min(58, 38 + Math.abs(d) / 12, 205 / text.length), half = text.length * size * 0.31;
    return `<text class="num pop" style="font-size:${size.toFixed(0)}px;animation-delay:${wait(i) + (gain.bonus ? 1300 : d < 0 ? 650 : 0)}ms" x="${Math.max(half, Math.min(800 - half, i % N * 100 + 50)).toFixed(0)}" y="${Math.floor(i / N) * 100 + 66}" fill="${d > 0 ? '#fff' : '#ffb0a3'}">${text}</text>`;
  }).join('');
}
// Counts the big score up or down to its new value.
let shown = null, count = 0;
function showScore(t) {
  const el = $('score'), from = shown, me = ++count, t0 = performance.now(); shown = t;
  if (from === null || from === t || matchMedia('(prefers-reduced-motion:reduce)').matches) { el.textContent = pts(t); return; }
  const step = now => { if (me !== count) return; const k = Math.min(1, Math.max(0, (now - t0) / 600)); el.textContent = pts(Math.round(from + (t - from) * k)); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
// While a tile is being tried out, a haze shows how far it reaches: sickly green for trouble, mint for treats.
function reach(t) {
  const bad = NUISANCE[t], far = bad ? bad[0] : LIKES[t] ? SETTINGS.likeReach : 0, out = [];
  for (let i = 0; i < N * N; i++) {
    const d = dist({ x: i % N, y: Math.floor(i / N) }, ghost);
    if (d && d <= far) out.push(`<rect x="${i % N * 100}" y="${Math.floor(i / N) * 100}" width="100" height="100" fill="${bad ? '#c6ec3f' : '#a8ffd8'}" opacity="${d === 1 ? .46 : .28}"/>`);
  }
  return out.join('');
}
// A small face on every building. Anyone the tile being tried out would change gets a big sign instead.
function faces(now, next) {
  return Object.keys(next).map(i => {
    const x = i % N * 100, y = Math.floor(i / N) * 100, d = now[i] ? next[i].v - now[i].v : 0;
    return d ? sign(+i, d) : `<g transform="translate(${x} ${y})">${face(next[i].v)}</g>`;
  }).join('');
}
// The city and its moving layer are only redrawn when a tile is placed, so tapping around never restarts the smoke.
let built = '';
function drawCity() {
  const h = [];
  for (let i = 0; i < N * N; i++) {
    const x = i % N * 100, y = Math.floor(i / N) * 100, c = S.b[i];
    h.push(c ? `<g data-i="${i}" transform="translate(${x} ${y})"><g>${art(c, false)}<path d="M0 100V0H100" fill="none" stroke="#ffffff55" stroke-width="2"/><path d="M100 0V100H0" fill="none" stroke="#17324d26" stroke-width="2"/></g></g>` : `<rect x="${x + 6}" y="${y + 6}" width="88" height="88" rx="10" fill="#ffffff12" stroke="#ffffff30" stroke-width="2" stroke-dasharray="6 7"/>`);
  }
  const now = h.join(''); if (now === built) return;
  built = now; $('city').innerHTML = now;
  $('map').style.setProperty('--t', performance.now() / 1000); // keeps everyone where they were on their trip
  $('life').innerHTML = life(S.b); $('tops').innerHTML = tops(S.b); $('fumes').innerHTML = fumes(S.b);
  if (gain) for (const layer of ['city', 'tops']) { // the new tile drops in, and its building with it
    const fresh = $(layer).querySelector(`[data-i="${gain.at}"]`);
    if (fresh) { fresh.parentNode.append(fresh); fresh.firstElementChild.setAttribute('class', 'land'); }
  }
}
function render() {
  drawCity();
  const M = moods(S.b), h = [], { points, parts, total } = inspect(S.b);
  let next = M;
  if (ghost && !view) { const nb = S.b.slice(); nb[ghost.y * N + ghost.x] = ghostTile(); next = moods(nb); h.push(`<g pointer-events="none">${reach(cur().t)}</g>`); }
  const spot = ghost && next[ghost.y * N + ghost.x];
  h.push(`<g pointer-events="none">${faces(M, next)}${spot ? [...new Set(spot.why.filter(w => w[1] < 0).map(w => w[2]))].map(culprit).join('') : ''}</g>`);
  if (!S.done && !view) for (const l of lots(S.b, cur().e)) if (!ghost || l.x !== ghost.x || l.y !== ghost.y)
    h.push(`<rect class="${ghost ? '' : 'lot'}" data-c="${l.y * N + l.x}" x="${l.x * 100 + 9}" y="${l.y * 100 + 9}" width="82" height="82" rx="10" fill="#ffe14d${ghost ? '1c' : '4d'}" stroke="#ffe14d" stroke-width="4" stroke-dasharray="12 9" ${ghost ? 'stroke-opacity=".5"' : ''}/>`);
  if (look !== null) h.push(`<rect data-c="${look}" x="${look % N * 100 + 3}" y="${Math.floor(look / N) * 100 + 3}" width="94" height="94" rx="6" fill="none" stroke="#fff" stroke-width="7"/>`);
  if (ghost) h.push(`<g data-c="${ghost.y * N + ghost.x}" transform="translate(${ghost.x * 100} ${ghost.y * 100})"><rect x="-3" y="5" width="112" height="112" rx="6" fill="#0006"/>${art(ghostTile())}${spot ? `<g transform="translate(-67 -5) scale(1.7)">${face(spot.v)}</g>` : ''}<rect x="-3" y="-3" width="106" height="106" rx="5" fill="none" stroke="#ffe14d" stroke-width="9"/></g>`);
  const V = view && scoreView(view, S.b);
  if (V) {
    const kind = {}; for (const k of ['good', 'mid', 'bad']) for (const i of V[k]) kind[i] = k;
    const over = S.b.map((c, i) => c ? mark(i, kind[i], points[i]) : '').join('');
    h.splice(ghost ? h.length - 1 : h.length, 0, over); // keep the tile being tried out on top
  }
  if (!S.i && !ghost && !view && look === null) { const l = lots(S.b, cur().e)[0]; if (l) h.push(`<g pointer-events="none">${hand(l.y * N + l.x)}</g>`); }
  if (gain && !ghost && !view && look === null) h.push(`<g pointer-events="none">${pops()}</g>`);
  $('board').innerHTML = h.join('');

  const t = cur(), stuck = isStuck();
  $('left').innerHTML = S.done ? 'City finished' : `Tile <b>${S.i + 1}</b> of ${S.deck.length}`;
  $('bar').style.width = S.i / S.deck.length * 100 + '%';
  if (!S.done) {
    $('cur').innerHTML = pic(ghost ? ghostTile() : t);
    $('name').textContent = TYPES[t.t].name;
    $('note').innerHTML = hint(t.t);
    const nx = S.deck.slice(S.i + 1, S.i + 3);
    $('next').innerHTML = nx.length ? `<span>Next</span><div>${nx.map(pic).join('')}</div>` : '';
  }
  // tell covers the hand and the message below it, so long explanations never move the buttons.
  let say = '', tell = '';
  if (S.done) tell = `<b>${S.town} is finished.</b> Tap Homes, Shops, Factories or Special to see what each tile earned.`;
  else if (stuck) say = 'Fits nowhere! Skip it.';
  else if (ghost) say = effects();
  else if (!S.i) say = 'Tap a yellow square.';
  else if (gain && gain.total) say = `<b class="turn ${gain.total > 0 ? 'g' : 'b'}">${gain.total > 0 ? '+' : '−'}${pts(Math.abs(gain.total))}</b>`;
  if (look !== null) {
    const c = S.b[look], m = M[look];
    const did = tileReport(S.b, look);
    const words = [m && `mood ${m.v}`, did && `${did.points} points: ${did.sum}`, did && did.needs.length && did.needs.map(([k, ok]) => `${k} ${ok ? 'yes' : 'no'}`).join(', ')].filter(Boolean).join('. ');
    tell = `<span class="sr">${TYPES[c.t].name}. ${words || TYPES[c.t].note}</span>${tileCard(TYPES[c.t].name, m, did, did ? did.needs : [])}${did ? '' : c.t === 'river' ? TYPES.river.note : hint(c.t)}`;
  }
  if (V) tell = V.text;
  $('say').innerHTML = say; $('tell').innerHTML = tell; $('info').className = tell ? 'full' : '';
  $('place').textContent = S.done ? 'Read the paper' : stuck ? 'Skip this tile' : 'Place tile';
  $('place').disabled = !S.done && !stuck && !ghost;
  $('rotate').disabled = S.done || (ghost && ghost.r.length < 2);
  $('rotate').innerHTML = glyph('turn') + 'Rotate';
  for (const k in parts) { $('v-' + k).setAttribute('aria-pressed', view === k); $('v-' + k).lastElementChild.textContent = pts(parts[k]); }
  showScore(total); const best = store.get('best') || 0;
  $('best').textContent = best ? (total > best ? 'New best!' : 'Best ' + pts(best)) : '';
  save();
}
const save = () => store.set('game', S);

// ---------- Controls ----------
const anySeed = () => { const [low, high] = SETTINGS.SEEDS[0]; return low + Math.floor(Math.random() * (high - low + 1)); };
let armed = null;
const NAMES = { fresh: 'New game', 'f-new': 'New game' };
const label_ = (id, text) => { ($(id).querySelector('span') || $(id)).textContent = text; };
function disarm() { armed = null; for (const id in NAMES) label_(id, NAMES[id]); }
function sure(id, go) { // starting over mid-game takes a second tap
  if (S.done || S.i < 3 || armed === id) { disarm(); $('menu').close(); return go(); }
  disarm(); armed = id; label_(id, 'Tap again to quit your city');
}
$('board').addEventListener('click', e => {
  const r = $('board').getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N);
  if (!inside(x, y)) return;
  const i = y * N + x;
  // While a bar is being explained, tapping a placed tile inspects it and tapping anything else goes back.
  if (view && !S.b[i]) { closeView(); return render(); }
  tap(i);
});
for (const k of ['homes', 'shops', 'factories', 'special']) $('v-' + k).onclick = () => { toggleView(k); render(); };
$('board').addEventListener('keydown', e => {
  const d = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key); if (d < 0 || S.done) return; e.preventDefault();
  const L = lots(S.b, cur().e); if (!L.length) return;
  const k = ghost ? L.findIndex(l => l.x === ghost.x && l.y === ghost.y) : -1, n = L[(k + (d === 1 || d === 2 ? 1 : -1) + L.length) % L.length];
  tap(n.y * N + n.x);
});
addEventListener('keydown', e => { if (!$('front').hidden || document.querySelector('dialog[open]') || e.target.closest('button')) return; if (e.key === 'r') rotate(); if (e.key === 'Enter' && !$('place').disabled) place(); });
$('rotate').onclick = $('cur').onclick = rotate; $('place').onclick = place;
$('fresh').onclick = () => sure('fresh', () => { start(anySeed()); rules('Play'); });
$('open').onclick = () => { disarm(); $('menu').showModal(); }; $('back').onclick = () => $('menu').close();
function guide(t) {
  $('pages').innerHTML = guideHTML(t); $('menu').close(); $('guide').showModal(); $('guide').scrollTop = 0;
  if (t) $('g-' + t).scrollIntoView();
}
$('tiles').onclick = () => guide(); $('about').onclick = () => guide(cur().t); $('shut').onclick = () => $('guide').close();
$('leave').onclick = () => { $('menu').close(); openFront(); };
// The picture rules. They open with every new game, and from the menus.
function rules(button = 'Got it') { $('ok').textContent = button; if (!$('help').open) $('help').showModal(); }
$('how').onclick = () => { $('menu').close(); rules(); }; $('ok').onclick = () => { store.set('seen', 1); $('help').close(); };
function showSound() {
  const word = Sound.muted ? 'off' : 'on', icon = glyph(Sound.muted ? 'hush' : 'loud');
  $('m-sound').innerHTML = `${icon}Sound ${word}`; $('f-sound').innerHTML = icon; $('f-sound').setAttribute('aria-label', `Sound ${word}`);
  const quiet = Sound.muted || Music.off; $('m-music').innerHTML = `${glyph(quiet ? 'still' : 'note')}Music ${quiet ? 'off' : 'on'}`; $('m-music').disabled = Sound.muted;
}
$('m-sound').onclick = $('f-sound').onclick = () => { Sound.muted = !Sound.muted; store.set('mute', Sound.muted); showSound(); play_('gain', 3); music(); };
$('m-music').onclick = () => { Music.off = !Music.off; store.set('quiet', Music.off); showSound(); music(); };
// The music tries to start with the title screen. Most phones hold it back until the first touch, so any touch
// starts it, even on the background (iPhones report no click there). It pauses when the person leaves the game.
for (const tap of ['touchend', 'click']) document.addEventListener(tap, () => { if (!Sound.muted && !Music.off) music(); });
document.addEventListener('visibilitychange', () => { const c = Sound.ctx; if (c) (document.hidden ? c.suspend() : c.resume()).catch(() => {}); });

// ---------- Landing page ----------
function openFront() {
  disarm(); $('f-go').hidden = S.done || !S.i;
  $('f-new').className = $('f-go').hidden ? 'go' : '';
  $('f-go').innerHTML = `${glyph('play')}<span>Continue<small>Tile ${S.i + 1} of ${S.deck.length}, ${pts(inspect(S.b).total)} points</small></span>`;
  const best = store.get('best') || 0;
  $('f-past').innerHTML = `${glyph('past')}<span>My cities${best ? `<small>Best ${pts(best)}</small>` : ''}</span>`;
  $('town').innerHTML = townPicture();
  show(true);
}
function show(front) {
  $('front').hidden = !front; document.querySelector('main').hidden = front;
  if (!front) $('town').innerHTML = ''; // stops its smoke while a game is on
}
// Leaves the landing page for the board, and redraws it so its traffic starts now. New games open with the picture rules, and so does anyone's first.
function play(fresh) { show(false); built = ''; render(); if (fresh || !store.get('seen')) rules('Play'); }
$('f-go').onclick = () => play();
$('f-new').onclick = () => sure('f-new', () => { start(anySeed()); play(true); });
$('f-duel').onclick = () => duel();
$('f-how').onclick = () => rules(); $('f-tiles').onclick = () => guide();

// ---------- Challenge a friend ----------
// Sends the message with the phone's share sheet, or copies it where there is none, as inside Claude.
const inClaude = !!window.claude || !/^http/.test(location.protocol) || /claude/.test(location.hostname);
async function send(button, seed, mine, theirs, headline) {
  const text = challengeText(mine, theirs, headline), url = challengeLink(inClaude ? '' : location.href.split('#')[0], seed, mine);
  if (navigator.share && !inClaude) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text + '\n' + url); button.textContent = 'Copied! Paste it to a friend'; }
  catch { // copying was blocked, so show the message to copy by hand
    button.parentNode.querySelector('.copyme')?.remove();
    button.insertAdjacentHTML('afterend', '<textarea class="copyme" readonly aria-label="Your challenge"></textarea>');
    const box = button.nextElementSibling; box.value = text + '\n' + url; box.focus(); box.select();
  }
}
// The challenge window. With no `c` it makes a new challenge; otherwise c is one that came from a friend.
let dare = null;
function duel(c) {
  again = false; dare = c;
  if (!c) { const seed = store.get('dare') || anySeed(); store.set('dare', seed); dare = { seed, score: null, own: true }; }
  const { seed, score, own } = dare, done = !own && firstTry(seed), on = !own && !done && S.seed === seed && !S.done;
  if (on) { S.vs = { score: score ?? S.vs?.score ?? null }; save(); }
  if (done && score != null) { store.set('history', history().map(g => g.seed === seed ? { ...g, vs: { score } } : g)); if (S.seed === seed) { S.vs = { score }; save(); } }
  const mine = done && done.total;
  $('dare-box').innerHTML = own ? `<h2>Challenge a friend</h2><p>You both get the same river and the same tiles, in the same order. Best first try wins.</p>
    <button id="d-send" class="go">1. Send the link</button><button id="d-play">2. Play your city</button><button id="d-shut">Not now</button>
    <form class="code"><input id="d-code" aria-label="Challenge link or code" placeholder="Got a link? Paste it" autocomplete="off"><button>Open</button></form>`
  : done ? `<h2>${score == null ? 'You played this one' : mine > score ? 'You win!' : mine < score ? 'Your friend wins!' : 'It’s a tie!'}</h2>
    <div class="versus"><span class="${score != null && mine >= score ? 'won' : ''}">You<b>${pts(mine)}</b></span><span class="${score != null && score >= mine ? 'won' : ''}">Your friend<b>${score == null ? '?' : pts(score)}</b></span></div>
    <button id="d-send" class="go">Send my score</button><button id="d-shut">Done</button>`
  : `<h2>You’re challenged!</h2><p>${score == null ? '' : `<b>Beat ${pts(score)} points.</b> `}You get the same river and the same tiles as your friend. Best first try wins.</p>
    <button id="d-play" class="go">${on ? 'Back to my city' : 'Play the challenge'}</button><button id="d-shut">Not now</button>`;
  if (!$('duel').open) $('duel').showModal();
}
$('dare-box').addEventListener('click', e => {
  const b = e.target.closest('button'), c = dare; if (!b) return;
  if (b.id === 'd-shut') $('duel').close();
  if (b.id === 'd-send') { const g = firstTry(c.seed); send(b, c.seed, c.own ? null : g.total, c.score, c.own ? '' : g.h); }
  if (b.id === 'd-play') {
    const on = !c.own && S.seed === c.seed && !S.done;
    if (!on && !S.done && S.i >= 3 && !again) { again = true; b.textContent = 'Tap again to quit your city'; return; }
    $('duel').close(); if (c.own) store.set('dare', null);
    if (!on) start(c.seed, { score: c.score }); play();
  }
});
$('dare-box').addEventListener('submit', e => {
  e.preventDefault(); const c = readChallenge($('d-code').value);
  if (c) duel(c); else { $('d-code').value = ''; $('d-code').placeholder = 'That link didn’t work'; }
});
// Opens the challenge in the page's address, then clears it so a reload doesn't ask again.
function openLink() {
  const c = readChallenge(location.hash); if (!c || !location.hash) return;
  try { window.history.replaceState(null, '', location.pathname + location.search); } catch {}
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  duel(c);
}
addEventListener('hashchange', openLink);

let sort = 'new', again = false; // again: a button that quits an unfinished city was tapped once
function past(at) { // the list of cities, or one city if `at` says which
  again = false; const c = at && history().find(g => g.at === at);
  $('cities').innerHTML = c ? cityHTML(c) : citiesHTML(history(), sort, store.get('best') || 0);
  if (!$('past').open) $('past').showModal(); $('past').scrollTop = 0;
}
$('f-past').onclick = () => past(); $('past-shut').onclick = () => $('past').close();
$('cities').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.sort) { sort = b.dataset.sort; past(); }
  if (b.dataset.at) past(+b.dataset.at);
  if (b.id === 'p-back') past();
  if (b.id === 'p-again') {
    if (!S.done && S.i >= 3 && !again) { again = true; b.textContent = 'Tap again to quit your city'; return; }
    $('past').close(); start(+b.dataset.seed, firstTry(+b.dataset.seed)?.vs); play();
  }
});
$('news').addEventListener('click', e => {
  const id = e.target.id;
  if (id === 'see') $('paper').close();
  if (id === 'again') { $('paper').close(); start(S.seed, S.vs); }
  if (id === 'new2') { $('paper').close(); start(anySeed()); rules('Play'); }
  if (id === 'dare') { const { mine, headline } = newspaper(S); send(e.target, S.seed, mine, S.vs?.score, headline); }
});
const hot = window.claude?.hot;
hot?.snapshot(() => ({ S }));
function boot(d) {
  Sound.muted = !!store.get('mute'); Music.off = !!store.get('quiet'); showSound(); music(); $('release').textContent = `Version ${SETTINGS.release}`;
  $('howto').innerHTML = helpHTML(); $('brand').innerHTML = logo();
  for (const el of document.querySelectorAll('[data-icon]')) el.outerHTML = glyph(el.dataset.icon);
  const old = d?.S || store.get('game');
  if (resumeGame(old)) {
    if (S.par === null) findPar();
    // A city finished before the game kept a history still gets its place in it.
    if (S.done && !store.get('history')) store.set('history', addCity([], S, Date.now()));
    render();
  } else start(anySeed());
  // Someone in the middle of a game when a new version arrives goes straight back to it.
  if (!(d?.S && S.i && !S.done)) { openFront(); openLink(); }
}
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
