// Zoned Out: one game in progress. Turns and the end of the game. No drawing in here.
// Every action returns true if something changed, so the screen knows to redraw.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./logic.js'));

// S is the saved game: board, deck and so on. In a challenge, S.vs is { score }: the friend's score, or null until they play.
// ghost is the tile being tried out, look is the placed tile being inspected.
// view is the score bar being explained on the board: homes, shops, factories or special.
// gain is what the last turn earned: { at, total, tiles: { square: points }, bonus }, so the screen can show it.
// bonus is set when a group of homes just grew big enough to multiply: { x: 1.5 or 2, tiles: [squares] }.
let S, ghost = null, look = null, view = null, gain = null;

function newGame(seed, vs = null) {
  S = { v: SETTINGS.version, seed, vs, ...deal(seed), i: 0, par: null, done: false };
  // The rival gets its own copies, so nothing the player does can affect it.
  S.base = S.b.slice(); S.deck0 = S.deck.map(c => ({ ...c }));
  ghost = look = view = gain = null;
}
function resumeGame(old) {
  if (!(old && old.v === SETTINGS.version && old.b && old.b.length === N * N && old.deck)) return false;
  S = old; ghost = look = view = gain = null;
  return true;
}

const cur = () => S.deck[S.i];
const ghostTile = () => ({ ...cur(), e: ghost.r[ghost.n].e });
const isStuck = () => !S.done && !lots(S.b, cur().e).length;

function endTurn() {
  S.i++; ghost = look = view = null;
  if (S.i >= S.deck.length) S.done = true;
  return true;
}
// Places the tile being tried out. A tile that fits nowhere is discarded for free.
function placeTile() {
  if (S.done) return false;
  if (isStuck()) { gain = null; return endTurn(); }
  if (!ghost) return false;
  const before = inspect(S.b);
  S.b[ghost.y * N + ghost.x] = ghostTile();
  const now = inspect(S.b), tiles = {};
  for (const i in now.points) { const d = now.points[i] - (before.points[i] || 0); if (d) tiles[i] = d; }
  const at = ghost.y * N + ghost.x;
  gain = { at, total: now.total - before.total, tiles, bonus: newBonus(at, before.group, now.group) };
  return endTurn();
}
function newBonus(at, before, now) {
  if (!isHome(S.b[at])) return null;
  const all = cells(S.b).filter(isHome), team = [all.find(c => c.i === at)];
  for (const p of team) for (const q of all) if (!team.includes(q) && dist(p, q) === 1) team.push(q);
  const x = blockBonus(now[at]), was = Math.max(1, ...team.filter(c => c.i !== at).map(c => blockBonus(before[c.i])));
  return x > was ? { x, tiles: team.map(c => c.i) } : null;
}
function rotateTile() {
  if (S.done) return false;
  view = null;
  if (ghost) ghost.n = (ghost.n + 1) % ghost.r.length;
  else cur().e = rot(cur().e, 1);
  return true;
}
function tapCell(i) {
  const x = i % N, y = Math.floor(i / N), c = S.b[i];
  view = null;
  if (ghost && ghost.x === x && ghost.y === y) return rotateTile();
  if (c) {
    look = look === i ? null : i; ghost = null; return true;
  }
  if (S.done) return false;
  const r = touches(S.b, x, y) ? rotations(S.b, x, y, cur().e) : [];
  if (!r.length) return false;
  ghost = { x, y, r, n: 0 }; look = null; return true;
}

// ---------- Explaining the score ----------
// Tapping a bar shows its view. Tapping it again closes it.
function toggleView(k) { view = view === k ? null : k; look = null; return true; }
function closeView() { if (!view) return false; view = null; return true; }

const several = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const NEED_NAMES = { job: 'a job', shop: 'a shop', power: 'power', water: 'water', sewage: 'sewage', clinic: 'a clinic' };
// Which tiles in one category do well (good), so-so (mid) or badly (bad), and a sentence saying why.
function scoreView(k, b) {
  const I = inspect(b), good = [], mid = [], bad = [], cs = cells(b).filter(c => c.i in I.points);
  const of = t => cs.filter(c => c.t === t), sort = (c, v) => (v > 1 ? good : v ? mid : bad).push(c.i);
  let text;
  if (k === 'homes') {
    const homes = cs.filter(isHome), n = homes.length;
    if (!n) return { good, mid, bad, text: 'No homes yet. Homes earn the most points, so build some soon.' };
    const met = c => NEEDS.filter(x => I.needs[c.i][x]).length;
    for (const c of homes) sort(c, met(c) === NEEDS.length ? 2 : met(c) >= 3 ? 1 : 0);
    const short = NEEDS.map(x => [NEED_NAMES[x], homes.filter(c => !I.needs[c.i][x]).length]).filter(x => x[1]).sort((a, z) => z[1] - a[1]);
    const block = Math.max(...homes.map(c => I.group[c.i]));
    text = 'Mood × connections × group bonus. ' + (short.length ? `No road to ${short.slice(0, 2).map(([x, m]) => `${x}: ${several(m, 'home', 'homes')}`).join('. No road to ')}.` : 'Every home reaches everything!') + ` Biggest group: ${block}${block < 5 ? `. Reach ${block < 3 ? 3 : 5} for ×${blockBonus(block < 3 ? 3 : 5)}` : ''}.`;
  } else if (k === 'shops') {
    for (const c of of('shop')) { const n = I.customers[c.i] || 0; sort(c, n >= 3 ? 2 : n ? 1 : 0); }
    const none = bad.length;
    text = I.shops ? `Mood × homes within ${SCORE.customerDrive} tiles by road. ${none ? `${several(none, 'shop has', 'shops have')} no customers.` : 'Every shop has customers.'}` : 'No shops yet. Put them among your homes.';
  } else if (k === 'factories') {
    for (const c of of('ind')) sort(c, I.group[c.i] >= 3 ? 2 : I.group[c.i] === 2 ? 1 : 0);
    text = of('ind').length ? `Each factory earns ${SCORE.factory} × the size of its group. Keep them side by side.` : 'No factories yet. Group them together, away from homes.';
  } else {
    const all = cs.filter(c => !isHome(c) && c.t !== 'shop' && c.t !== 'ind');
    for (const c of all) sort(c, I.moods[c.i].v >= 70 ? 2 : I.moods[c.i].v >= 45 ? 1 : 0);
    text = all.length ? 'Schools, clinics and other special buildings earn their own mood, so keep them happy.' : 'No special buildings yet, such as a school or a bakery.';
  }
  return { good, mid, bad, text };
}
// How one placed tile earns its points: a sum in words, and a checklist for homes. Null if it can't earn any.
function tileReport(b, i) {
  const I = inspect(b), t = b[i].t, v = I.moods[i] && I.moods[i].v;
  if (!(i in I.points)) return null;
  const out = { points: I.points[i], sum: '', math: [], needs: [] };
  if (isHome(b[i])) {
    out.needs = NEEDS.map(n => [n[0].toUpperCase() + n.slice(1), I.needs[i][n]]);
    const x = blockBonus(I.group[i]);
    out.math = [['mood', v], ['road', out.needs.filter(n => n[1]).length], ...(x > 1 ? [['group', x]] : [])];
    out.sum = `mood ${v} × ${out.needs.filter(n => n[1]).length} connections${x > 1 ? ` × ${x} (group of ${I.group[i]})` : ''}`;
  } else if (t === 'shop') { out.sum = `mood ${v} × ${several(I.customers[i] || 0, 'home', 'homes')} close by road`; out.math = [['mood', v], ['home', I.customers[i] || 0]]; }
  else if (t === 'ind') { out.sum = `${SCORE.factory} × a group of ${I.group[i]}`; out.math = [['each', SCORE.factory], ['ind', I.group[i]]]; }
  else { out.sum = 'its mood'; out.math = [['mood', v]]; }
  return out;
}

// ---------- The rival ----------
// The rival starts from the same river with the full deck. Step through the result until done.
const startRival = () => rival(S.base, S.deck0);
function finishRival() {
  const g = startRival(); let q; do q = g.next(); while (!q.done);
  S.par = inspect(q.value).total;
}

if (typeof module !== 'undefined') module.exports = {
  newGame, resumeGame, placeTile, rotateTile, tapCell, isStuck, finishRival,
  toggleView, closeView, scoreView, tileReport,
  state: () => ({ S, ghost, look, view, gain })
};
