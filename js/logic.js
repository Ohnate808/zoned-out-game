// Zoned Out: rules and scoring. No drawing in here.
// Directions: 0 north, 1 east, 2 south, 3 west. Edge kinds: 0 land, 1 road, 2 water.
if (typeof module !== 'undefined') globalThis.SETTINGS = require('./settings.js');
const { TILES, ROADS, NUISANCE, LIKES, SCORE } = SETTINGS;
const N = SETTINGS.board, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const DECK_SIZE = 40;

const TYPES = {
  home: { name: 'Homes', note: 'Want parks, shops and schools close. No smells.' },
  shop: { name: 'Shops', note: 'Earn more for every home a short drive away.' },
  ind: { name: 'Factory', note: 'Gives jobs. Earns more in a group. Smoggy.' },
  park: { name: 'Park', note: 'Cheers up neighbors. Halves harm to what it touches.' },
  school: { name: 'School', note: 'Homes within 2 tiles love it.', civic: 1 },
  library: { name: 'Library', note: 'Homes within 2 tiles love it. Hates noise.', civic: 1 },
  clinic: { name: 'Clinic', note: 'Every home needs a road to it.', civic: 1 },
  bakery: { name: 'Bakery', note: 'Homes love it. Please keep it away from smells.', civic: 1 },
  fire: { name: 'Fire station', note: 'Homes within 2 tiles feel safer.', civic: 1 },
  retire: { name: 'Quiet Pines', note: 'Retirement home. Counts as a home. Hates noise.', civic: 1 },
  power: { name: 'Power plant', note: 'Every home needs a road to it. Smoggy next door.', civic: 1 },
  water: { name: 'Water tower', note: 'Every home needs a road to it. Keep it clean.', civic: 1 },
  sewage: { name: 'Sewage plant', note: 'Every home needs a road to it. Smells for 3 tiles.', civic: 1 },
  chem: { name: 'Chemical plant', note: 'Lots of jobs. Fumes reach 3 tiles.', civic: 1 },
  landfill: { name: 'Landfill', note: 'Smells for 3 tiles. Raccoons included.', civic: 1 },
  stadium: { name: 'Stadium', note: 'Shops nearby love it. Loud to everyone it touches.', civic: 1 },
  river: { name: 'River', note: 'Homes and parks beside the water are happier.' }
};
// Which kinds of trouble bother which buildings.
const BOTHERED = {
  home: ['smell', 'fumes', 'smog', 'noise'], school: ['smell', 'fumes', 'smog', 'noise'],
  library: ['smell', 'fumes', 'smog', 'noise'], clinic: ['smell', 'fumes', 'smog', 'noise'],
  retire: ['smell', 'fumes', 'smog', 'noise'], bakery: ['smell', 'fumes', 'smog'],
  shop: ['smell', 'fumes'], water: ['smell', 'fumes']
};
const TOWNS = ['Mildew Falls', 'Port Compromise', 'Lower Zoning', 'Permit Springs', 'Cul-de-Sac City', 'New Regret', 'Bypass Hills', 'Little Variance'];
// Quiet Pines looks different, but follows every rule for homes.
const isHome = c => c.t === 'home' || c.t === 'retire';
const JOBS = ['shop', 'ind', 'chem', 'power', 'stadium'];
const UTILITIES = ['power', 'water', 'sewage', 'clinic'];
const NEEDS = ['job', 'shop', ...UTILITIES]; // what every home wants to drive to

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(a, r) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const rot = (e, k) => e.map((_, i) => e[(i - k + 4) % 4]);
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const at = (b, x, y) => inside(x, y) ? b[y * N + x] : null;
const many = (o) => Object.entries(o).flatMap(([k, n]) => Array(n).fill(k));

const SHAPES = { I: [1, 0, 1, 0], L: [1, 1, 0, 0], T: [1, 1, 1, 0], X: [1, 1, 1, 1], D: [1, 0, 0, 0], O: [0, 0, 0, 0] };

function makeDeck(r) {
  const zones = shuffle(many(TILES.zones), r);
  const zs = shuffle(many(ROADS.zones), r);
  const extra = shuffle(TILES.sometimes.slice(), r).slice(0, TILES.sometimesCount);
  const marks = [...TILES.always, ...extra];
  const ms = shuffle(many(ROADS.special), r);
  const mk = (t, s) => ({ t, e: rot(SHAPES[s], Math.floor(r() * 4)), v: Math.floor(r() * 1000) });
  return shuffle([...zones.map((t, i) => mk(t, zs[i])), ...marks.map((t, i) => mk(t, ms[i]))], r);
}

function fits(b, x, y, e) {
  if (!inside(x, y) || at(b, x, y)) return false;
  for (let d = 0; d < 4; d++) {
    const n = at(b, x + DX[d], y + DY[d]);
    if (n && n.e[(d + 2) % 4] !== e[d]) return false;
    if (e[d] === 2 && !inside(x + DX[d], y + DY[d])) return false;
  }
  return true;
}
const touches = (b, x, y) => DX.some((_, d) => at(b, x + DX[d], y + DY[d]));
function rotations(b, x, y, e) {
  const out = [];
  for (let k = 0; k < 4; k++) {
    const r = rot(e, k);
    if (!out.some(o => o.e.join() === r.join()) && fits(b, x, y, r)) out.push({ k, e: r });
  }
  return out;
}
function lots(b, e) {
  const out = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
    if (!at(b, x, y) && touches(b, x, y)) { const r = rotations(b, x, y, e); if (r.length) out.push({ x, y, r }); }
  return out;
}

// The river: a spring, bends and bridges, then a lake. Every tile stays riverMargin squares from the walls.
// Older seeds have no margin and start at a wall.
const marginOf = seed => seed >= SETTINGS.SEEDS[0] && seed <= SETTINGS.SEEDS[1] ? SETTINGS.riverMargin : 0;
const clear = (x, y, m) => Math.min(x, y, N - 1 - x, N - 1 - y) >= m;
const RIVER = { straight: [2, 0, 2, 0], bridge: [2, 1, 2, 1], bend: [2, 2, 0, 0] };
function riverStart(r) {
  const b = Array(N * N).fill(null), d = Math.floor(r() * 4), p = 2 + Math.floor(r() * (N - 4));
  const [x, y] = [[p, N - 1], [0, p], [p, 0], [N - 1, p]][d];
  const e = [0, 0, 0, 0]; e[d] = 2;
  b[y * N + x] = { t: 'river', k: 'spring', e, v: 1 };
  const pieces = ['bridge', ...shuffle(['bend', 'bend', 'bend', 'straight', 'bridge', 'bend'], r)];
  return { b, head: { x: x + DX[d], y: y + DY[d], d }, pieces };
}
// A spring anywhere inside the margin, with its first step inside too.
function innerStart(turn, m) {
  const pick = n => Math.floor(turn() * n), b = Array(N * N).fill(null), e = [0, 0, 0, 0];
  let x, y, d;
  do { d = pick(4); x = m + pick(N - 2 * m); y = m + pick(N - 2 * m); } while (!clear(x + DX[d], y + DY[d], m));
  e[d] = 2; b[y * N + x] = { t: 'river', k: 'spring', e, v: 1 };
  return { b, head: { x: x + DX[d], y: y + DY[d], d } };
}
function lakeEdges(d) { const e = [0, 0, 0, 0]; e[(d + 2) % 4] = 2; return e; }
function riverOptions(b, h, kind, m) {
  return rotations(b, h.x, h.y, RIVER[kind]).filter(o => o.e[(h.d + 2) % 4] === 2).map(o => {
    const out = o.e.findIndex((k, i) => k === 2 && i !== (h.d + 2) % 4);
    return { ...o, next: { x: h.x + DX[out], y: h.y + DY[out], d: out } };
  }).filter(o => {
    const c = b.slice(); c[h.y * N + h.x] = { t: 'river', e: o.e };
    return clear(o.next.x, o.next.y, m) && fits(c, o.next.x, o.next.y, lakeEdges(o.next.d));
  });
}
// Next piece that can be laid; a null kind means the river ends here in a lake.
function riverDraw(b, h, pieces, m) {
  for (let i = 0; i < pieces.length; i++) {
    const opts = riverOptions(b, h, pieces[i], m);
    if (opts.length) return { kind: pieces[i], opts, rest: pieces.filter((_, j) => j !== i) };
  }
  return { kind: null, opts: [{ e: lakeEdges(h.d) }], rest: [] };
}

// Lays the whole river for a seed. Turns use their own random stream, so they never affect the tile order.
// A river can box itself in, so it retries until all 9 tiles fit.
function buildRiver(start, seed) {
  const turn = rng(seed ^ 0x51F7E4), m = marginOf(seed);
  let best = null;
  for (let tries = 0; tries < 200 && (!best || best.length < 9); tries++) {
    const from = m ? innerStart(turn, m) : start, b = from.b.slice();
    let head = from.head, pieces = start.pieces, length = 1, kind;
    do {
      const d = riverDraw(b, head, pieces, m), o = d.opts[Math.floor(turn() * d.opts.length)];
      kind = d.kind; pieces = d.rest; length++;
      b[head.y * N + head.x] = { t: 'river', k: kind || 'lake', e: o.e, v: 1 };
      head = o.next;
    } while (kind);
    if (!best || length > best.length) best = { b, length };
  }
  return best.b;
}
// Everything a seed decides: the board with its river, the tile order and the town's name.
function deal(seed) {
  const r = rng(seed), start = riverStart(r), deck = makeDeck(r);
  return { b: buildRiver(start, seed), deck, town: TOWNS[Math.floor(r() * TOWNS.length)] };
}

function cells(b) { const o = []; b.forEach((c, i) => c && o.push({ ...c, x: i % N, y: Math.floor(i / N), i })); return o; }
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

function moods(b) {
  const cs = cells(b), out = {};
  const trouble = cs.filter(c => NUISANCE[c.t]), treats = cs.filter(c => LIKES[c.t]), water = cs.filter(c => c.t === 'river');
  for (const c of cs) {
    const by = BOTHERED[c.t]; if (!by) continue;
    const why = []; let v = isHome(c) ? SETTINGS.moodStart.home : SETTINGS.moodStart.other;
    const buffered = cs.some(p => p.t === 'park' && dist(p, c) === 1);
    if (water.some(w => dist(w, c) === 1)) { why.push(['river', SETTINGS.riverBonus]); v += SETTINGS.riverBonus; }
    const count = {};
    for (const g of treats) {
      if (g.i === c.i || dist(g, c) > SETTINGS.likeReach || (!isHome(c) && g.t !== 'park')) continue;
      count[g.t] = (count[g.t] || 0) + 1;
      if (count[g.t] > SETTINGS.likeMax) continue;
      why.push([g.t, LIKES[g.t]]); v += LIKES[g.t];
    }
    if (c.t === 'shop' && cs.some(s => s.t === 'stadium' && dist(s, c) <= SETTINGS.likeReach)) { why.push(['stadium', SETTINGS.stadiumShopBonus]); v += SETTINGS.stadiumShopBonus; }
    for (const n of trouble) {
      const [reach, harm, kind] = NUISANCE[n.t], d = dist(n, c);
      if (n.i === c.i || d > reach || !by.includes(kind)) continue;
      let h = d === 1 ? harm : harm * SETTINGS.farHarm; if (buffered) h *= SETTINGS.parkShield; h = Math.round(h);
      why.push([n.t, -h, n.i]); v -= h;
    }
    out[c.i] = { v: Math.max(0, Math.min(100, v)), why, buffered };
  }
  return out;
}

function drive(b, start) {
  const D = { [start]: 0 }, q = [start];
  for (let k = 0; k < q.length; k++) {
    const i = q[k], x = i % N, y = Math.floor(i / N);
    for (let d = 0; d < 4; d++) {
      if (b[i].e[d] !== 1) continue;
      const n = at(b, x + DX[d], y + DY[d]), j = (y + DY[d]) * N + x + DX[d];
      if (n && n.e[(d + 2) % 4] === 1 && !(j in D)) { D[j] = D[i] + 1; q.push(j); }
    }
  }
  return D;
}

// Groups of homes, shops or factories touching side by side: for each tile, how many are in its group.
function groups(cs) {
  const size = {}, same = (p, q) => p.t === q.t || (isHome(p) && isHome(q));
  for (const c of cs) {
    if (c.i in size) continue;
    const g = [c]; size[c.i] = 1;
    for (const p of g) for (const q of cs) if (!(q.i in size) && same(p, q) && dist(p, q) === 1) { size[q.i] = 1; g.push(q); }
    for (const p of g) size[p.i] = g.length;
  }
  return size;
}
const blockBonus = n => (SCORE.blocks.find(([least]) => n >= least) || [0, 1])[1];

// Judges a whole city. points holds what each tile earned; parts adds them up by kind.
function inspect(b) {
  const cs = cells(b), homes = cs.filter(isHome), shops = cs.filter(c => c.t === 'shop');
  const M = moods(b), group = groups(cs.filter(c => isHome(c) || c.t === 'shop' || c.t === 'ind'));
  const needs = {}, customers = {}, points = {}, cover = Object.fromEntries(UTILITIES.map(u => [u, 0]));
  let stranded = 0;
  for (const h of homes) {
    const D = drive(b, h.i), near = new Set(cs.filter(c => c.i in D && c.i !== h.i).map(c => c.t));
    needs[h.i] = { job: JOBS.some(j => near.has(j)), ...Object.fromEntries(['shop', ...UTILITIES].map(t => [t, near.has(t)])) };
    if (!needs[h.i].job && !needs[h.i].shop) stranded++;
    for (const u of UTILITIES) if (near.has(u)) cover[u]++;
    for (const s of shops) if (D[s.i] <= SCORE.customerDrive) customers[s.i] = (customers[s.i] || 0) + 1;
  }
  const parts = { homes: 0, shops: 0, factories: 0, special: 0 };
  for (const c of cs) {
    const v = M[c.i] ? M[c.i].v : 0; let k, p;
    if (isHome(c)) { k = 'homes'; p = v * NEEDS.filter(n => needs[c.i][n]).length * blockBonus(group[c.i]); }
    else if (c.t === 'shop') { k = 'shops'; p = v * (customers[c.i] || 0); }
    else if (c.t === 'ind') { k = 'factories'; p = SCORE.factory * group[c.i]; }
    else if (M[c.i]) { k = 'special'; p = v; }
    else continue;
    points[c.i] = Math.round(p); parts[k] += points[c.i];
  }
  let open = 0;
  for (const c of cs) for (let d = 0; d < 4; d++) if (c.e[d] === 1 && inside(c.x + DX[d], c.y + DY[d]) && !at(b, c.x + DX[d], c.y + DY[d])) open++;
  const incidents = [];
  for (const i in M) for (const [t, v, src] of M[i].why) if (v < 0) incidents.push({ src, dst: +i, from: t, to: b[i].t, harm: -v });
  const mv = Object.values(M).map(m => m.v), mood = mv.length ? mv.reduce((a, c) => a + c, 0) / mv.length : 0;
  const biggest = cs.reduce((a, c) => group[c.i] > a.n ? { t: isHome(c) ? 'home' : c.t, n: group[c.i] } : a, { t: 'home', n: 0 });
  return {
    points, parts, total: Object.values(parts).reduce((a, x) => a + x, 0), moods: M, incidents, needs, customers, group,
    homes: homes.length, stranded, open, cover, biggest, shops: shops.length, mood: Math.round(mood),
    missing: UTILITIES.filter(u => !cs.some(c => c.t === u))
  };
}

// The rival planner: tries every spot for each tile and keeps the best one. Yields so the page stays smooth.
function* rival(board, deck) {
  const b = board.slice();
  for (const c of deck) {
    let best = null;
    for (const l of lots(b, c.e)) for (const r of l.r) {
      b[l.y * N + l.x] = { t: c.t, e: r.e };
      const R = inspect(b), s = R.total + R.mood * SETTINGS.RIVAL.mood - R.open * SETTINGS.RIVAL.looseRoad;
      if (!best || s > best.s) best = { s, i: l.y * N + l.x, e: r.e };
      b[l.y * N + l.x] = null;
    }
    if (best) b[best.i] = { t: c.t, e: best.e, v: c.v };
    yield b;
  }
  return b;
}
if (typeof module !== 'undefined') module.exports = { N, DX, DY, SCORE, DECK_SIZE, NEEDS, TYPES, NUISANCE, LIKES, BOTHERED, UTILITIES, isHome, rng, rot, at, inside, dist, touches, fits, rotations, makeDeck, lots, deal, moods, drive, blockBonus, inspect, rival, cells };
