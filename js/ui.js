// Zoned Out: the screen, the buttons and saving. The rules live in logic.js and game.js.
{
const $ = i => document.getElementById(i), KEY = 'zoned-out-3';
const store = { get(k) { try { return JSON.parse(localStorage.getItem(KEY + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch {} } };

// ---------- Playing a turn ----------
let job = 0, share = ''; // job goes up to cancel a rival that is still thinking
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
function start(seed, daily) { shown = null; newGame(seed, daily); findPar(); render(); }
function place() {
  if (S.done) return report();
  // A quick second tap on Place must not throw away the next tile when it happens to fit nowhere.
  if (isStuck() && tooSoon()) return;
  if (placeTile()) after();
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
  S.best = best; if (t > best) store.set('best', t);
}
// Runs the rival one tile at a time in the background so the page stays smooth.
function findPar() {
  const g = startRival(), me = ++job;
  const step = () => { if (me !== job) return; const q = g.next(); if (q.done) { S.par = inspect(q.value).total; save(); } else setTimeout(step, 30); };
  setTimeout(step, 200);
}
function rotate() { if (rotateTile()) render(); }
function tap(i) { if (tapCell(i)) render(); }
function report() {
  const paper = newspaper(S);
  $('news').innerHTML = paper.html; share = paper.share;
  if (!$('paper').open) $('paper').showModal(); $('paper').scrollTop = 0;
}

// ---------- Drawing ----------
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
  return out.join(' ');
}
// Score view: outline a tile and show its points, or dim it if it plays no part.
function mark(i, kind, points) {
  const at = `transform="translate(${i % N * 100} ${Math.floor(i / N) * 100})" data-c="${i}"`;
  if (!kind) return `<rect ${at} width="100" height="100" fill="#0a3638" opacity=".68"/>`;
  return `<g ${at}><rect x="4" y="4" width="92" height="92" rx="6" fill="none" stroke="${MARKS[kind][0]}" stroke-width="8"/><rect x="8" y="31" width="84" height="38" rx="9" fill="#0a3638"/><text class="num" x="50" y="61" fill="${MARKS[kind][0]}">${pts(points)}</text></g>`;
}
// Points floating up from every tile that the last turn changed.
function pops() {
  return Object.entries(gain ? gain.tiles : {}).map(([i, d]) => `<text class="num pop" x="${i % N * 100 + 50}" y="${Math.floor(i / N) * 100 + 62}" fill="${d > 0 ? '#fff' : '#ff8a75'}">${d > 0 ? '+' : '−'}${pts(Math.abs(d))}</text>`).join('');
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
    if (d && d <= far) out.push(`<rect x="${i % N * 100}" y="${Math.floor(i / N) * 100}" width="100" height="100" fill="${bad ? '#c3e01e' : '#a8ffd8'}" opacity="${d === 1 ? .46 : .28}"/>`);
  }
  return out.join('');
}
// Faces, and an arrow on each one that the tile being tried out would change.
function faces(now, next) {
  return Object.keys(next).map(i => {
    const x = i % N * 100, y = Math.floor(i / N) * 100, d = now[i] ? next[i].v - now[i].v : 0;
    const arrow = d ? `<path d="${d > 0 ? 'M84 34l13 17H71z' : 'M84 53L71 36h26z'}" fill="${d > 0 ? '#7ddc7a' : '#ff6b52'}" stroke="#1b2a1c" stroke-width="3" stroke-linejoin="round"/>` : '';
    return `<g transform="translate(${x} ${y})">${face(next[i].v)}${arrow}</g>`;
  }).join('');
}
// The city and its moving layer are only redrawn when a tile is placed, so tapping around never restarts the smoke.
let built = '';
function drawCity() {
  const h = [];
  for (let i = 0; i < N * N; i++) {
    const x = i % N * 100, y = Math.floor(i / N) * 100, c = S.b[i];
    h.push(c ? `<g data-i="${i}" transform="translate(${x} ${y})"><g>${art(c)}<path d="M0 100V0H100" fill="none" stroke="#ffffff40" stroke-width="2"/><path d="M100 0V100H0" fill="none" stroke="#00000040" stroke-width="2"/></g></g>` : `<rect x="${x + 6}" y="${y + 6}" width="88" height="88" rx="8" fill="#ffffff0a"/>`);
  }
  const now = h.join(''); if (now === built) return;
  built = now; $('city').innerHTML = now;
  $('life').style.setProperty('--t', performance.now() / 1000); $('life').innerHTML = life(S.b);
  const fresh = gain && $('city').querySelector(`[data-i="${gain.at}"]`);
  if (fresh) { fresh.parentNode.append(fresh); fresh.firstElementChild.setAttribute('class', 'land'); }
}
function render() {
  drawCity();
  const M = moods(S.b), h = [], { points, parts, total } = inspect(S.b);
  let next = M;
  if (ghost && !view) { const nb = S.b.slice(); nb[ghost.y * N + ghost.x] = ghostTile(); next = moods(nb); h.push(`<g pointer-events="none">${reach(cur().t)}</g>`); }
  const spot = ghost && next[ghost.y * N + ghost.x];
  h.push(`<g pointer-events="none">${faces(M, next)}</g>`);
  if (!S.done && !view) for (const l of lots(S.b, cur().e)) if (!ghost || l.x !== ghost.x || l.y !== ghost.y)
    h.push(`<rect class="${ghost ? '' : 'lot'}" data-c="${l.y * N + l.x}" x="${l.x * 100 + 9}" y="${l.y * 100 + 9}" width="82" height="82" rx="10" fill="#ffd84a${ghost ? '14' : '2e'}" stroke="#ffd84a" stroke-width="4" stroke-dasharray="12 9" ${ghost ? 'stroke-opacity=".5"' : ''}/>`);
  if (look !== null) h.push(`<rect data-c="${look}" x="${look % N * 100 + 3}" y="${Math.floor(look / N) * 100 + 3}" width="94" height="94" rx="6" fill="none" stroke="#fff" stroke-width="7"/>`);
  if (ghost) h.push(`<g data-c="${ghost.y * N + ghost.x}" transform="translate(${ghost.x * 100} ${ghost.y * 100})"><rect x="-3" y="5" width="112" height="112" rx="6" fill="#0006"/>${art(ghostTile())}${spot ? face(spot.v) : ''}<rect x="-3" y="-3" width="106" height="106" rx="5" fill="none" stroke="#ffd84a" stroke-width="9"/></g>`);
  const V = view && scoreView(view, S.b);
  if (V) {
    const kind = {}; for (const k of ['good', 'mid', 'bad']) for (const i of V[k]) kind[i] = k;
    const over = S.b.map((c, i) => c ? mark(i, kind[i], points[i]) : '').join('');
    h.splice(ghost ? h.length - 1 : h.length, 0, over); // keep the tile being tried out on top
  }
  if (gain && !ghost && !view && look === null) h.push(`<g pointer-events="none">${pops()}</g>`);
  $('board').innerHTML = h.join('');

  const t = cur(), stuck = isStuck();
  $('left').innerHTML = S.done ? 'City finished' : `Tile <b>${S.i + 1}</b> of ${S.deck.length}`;
  if (!S.done) {
    $('cur').innerHTML = pic(ghost ? ghostTile() : t);
    $('name').textContent = TYPES[t.t].name;
    $('note').textContent = TYPES[t.t].note;
    const nx = S.deck.slice(S.i + 1, S.i + 3);
    $('next').innerHTML = nx.length ? `<span>Next</span><div>${nx.map(pic).join('')}</div>` : '';
  }
  // tell covers the hand and the message below it, so long explanations never move the buttons.
  let say = '', tell = '';
  if (S.done) tell = `<b>${S.town} is finished.</b> Tap Homes, Shops, Factories or Special to see what each tile earned.`;
  else if (stuck) say = 'This tile fits nowhere, so you can skip it.';
  else if (ghost) say = effects();
  else if (NUISANCE[t.t]?.[0] > 1) say = 'This one stinks! Tap its name for ideas.';
  else say = 'Tap a yellow lot to try the tile there.';
  if (gain && gain.total && !stuck && !ghost && !S.done) say = `<b class="${gain.total > 0 ? 'g' : 'b'}">${gain.total > 0 ? '+' : '−'}${pts(Math.abs(gain.total))} points.</b> ` + say;
  if (look !== null) {
    const c = S.b[look], m = M[look];
    const did = tileReport(S.b, look);
    tell = `<b>${TYPES[c.t].name}${m ? ', mood ' + m.v : ''}.</b> ` + (m && m.why.length ? m.why.slice().sort((a, b) => a[1] - b[1]).map(w => `<span class="${w[1] < 0 ? 'b' : 'g'}">${TYPES[w[0]].name} ${w[1] > 0 ? '+' : '−'}${Math.abs(w[1])}</span>`).join(', ') + (m.buffered && m.why.some(w => w[1] < 0) ? ' (halved by a park)' : '') : TYPES[c.t].note);
    if (did) tell += `<br><b>${pts(did.points)} points:</b> ${did.sum}`;
    if (did && did.needs.length) tell += '<br>' + did.needs.map(([k, ok]) => `<span class="${ok ? 'g' : 'b'} keep">${k} ${ok ? '✓' : '✗'}</span>`).join('&ensp; ');
  }
  if (V) tell = V.text;
  $('say').innerHTML = say; $('tell').innerHTML = tell; $('info').className = tell ? 'full' : '';
  $('place').textContent = S.done ? 'Read the paper' : stuck ? 'Skip this tile' : 'Place tile';
  $('place').disabled = !S.done && !stuck && !ghost;
  $('rotate').disabled = S.done || (ghost && ghost.r.length < 2);
  $('rotate').textContent = ghost && ghost.r.length < 2 ? 'Fits one way' : 'Rotate';
  for (const k in parts) { $('v-' + k).setAttribute('aria-pressed', view === k); $('v-' + k).lastElementChild.textContent = pts(parts[k]); }
  showScore(total); const best = store.get('best') || 0;
  $('best').textContent = best ? (total > best ? 'New best!' : 'Best ' + pts(best)) : '';
  save();
}
const save = () => store.set('game', S);

// ---------- Controls ----------
const anySeed = () => 1000 + Math.floor(Math.random() * 99000);
let armed = null;
const NAMES = { fresh: 'New city', daily: 'Daily city' };
function disarm() { armed = null; for (const id in NAMES) $(id).textContent = NAMES[id]; }
function sure(id, go) { // starting over mid-game takes a second tap
  if (S.done || S.i < 3 || armed === id) { disarm(); $('menu').close(); return go(); }
  disarm(); armed = id; $(id).textContent = 'Tap again to quit this city';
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
addEventListener('keydown', e => { if (document.querySelector('dialog[open]') || e.target.closest('button')) return; if (e.key === 'r') rotate(); if (e.key === 'Enter' && !$('place').disabled) place(); });
$('rotate').onclick = $('cur').onclick = rotate; $('place').onclick = place;
$('fresh').onclick = () => sure('fresh', () => start(anySeed(), false));
$('daily').onclick = () => sure('daily', () => start(today(), true));
$('open').onclick = () => { disarm(); $('menu').showModal(); }; $('back').onclick = () => $('menu').close();
function guide(t) {
  $('pages').innerHTML = guideHTML(t); $('menu').close(); $('guide').showModal(); $('guide').scrollTop = 0;
  if (t) $('g-' + t).scrollIntoView();
}
$('tiles').onclick = () => guide(); $('about').onclick = () => guide(cur().t); $('shut').onclick = () => $('guide').close();
$('how').onclick = () => { $('menu').close(); $('help').showModal(); }; $('ok').onclick = () => { store.set('seen', 1); $('help').close(); };
$('news').addEventListener('click', async e => {
  const id = e.target.id;
  if (id === 'see') $('paper').close();
  if (id === 'again') { $('paper').close(); start(S.seed, S.daily); }
  if (id === 'new2') { $('paper').close(); start(anySeed(), false); }
  if (id === 'copy') { try { await navigator.clipboard.writeText(share); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Copy was blocked'; } }
});
const hot = window.claude?.hot;
hot?.snapshot(() => ({ S }));
function boot(d) {
  $('howto').innerHTML = helpHTML();
  const old = d?.S || store.get('game');
  if (resumeGame(old)) {
    if (S.par === null) findPar();
    render();
  } else start(anySeed(), false);
  if (!store.get('seen') && !S.i) $('help').showModal();
}
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
