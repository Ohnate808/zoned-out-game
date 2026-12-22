// Zoned Out: everything that moves, in layers above the ground, from back to front:
// life (river, cars, people), tops (the special buildings, so traffic passes behind them), fumes (smoke, smells, flies).
// The movements themselves are in css/style.css. They only decorate, and never touch the rules.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./logic.js'), require('./art.js'));

// Follows the river from its spring to the lake: the squares in order, and one smooth line through them.
function riverPath(b) {
  let i = b.findIndex(c => c && c.k === 'spring'), from = -1; const squares = []; let d = '';
  while (i >= 0 && b[i] && b[i].t === 'river' && !squares.includes(i)) {
    const x = i % N * 100 + 50, y = Math.floor(i / N) * 100 + 50, out = b[i].e.findIndex((e, k) => e === 2 && k !== from);
    squares.push(i);
    if (from < 0) d += `M${x} ${y}`;
    if (out < 0) { d += `L${x} ${y}`; break; }
    const edge = `${x + DX[out] * 50} ${y + DY[out] * 50}`;
    d += from < 0 ? `L${edge}` : `Q${x} ${y} ${edge}`;
    i += DX[out] + DY[out] * N; from = (out + 2) % 4;
  }
  return { squares, d };
}

// `wait` spreads things out so they don't all puff at once. --t keeps them in step when the layer is redrawn.
const later = wait => `style="animation-delay:calc(var(--t) * -1s - ${wait.toFixed(1)}s)"`;
const puffs = (x, y, r, color, seed, n = 2) => Array.from({ length: n }, (_, k) => `<circle class="puff" cx="${x}" cy="${y}" r="${r}" fill="${color}" ${later(seed % 7 * .5 + k * 3.6 / n)}/>`).join('');
const MOVES = {
  ind: (c, s) => chimneys(c).map(([x, y], k) => puffs(x, y, 9, '#ffffff', s + k * 3)).join(''),
  power: (c, s) => puffs(33, 15, 12, '#ffffff', s, 3),
  chem: (c, s) => puffs(61, 9, 9, '#c1e534', s) + puffs(76, 17, 8, '#c1e534', s + 3),
  sewage: (c, s) => [[24, 26, 0], [42, 26, 1], [70, 50, 2]].map(([x, y, k]) => `<path class="stink" d="M${x} ${y}q7-6 0-12t0-12" fill="none" stroke="#6f8a1c" stroke-width="4.5" stroke-linecap="round" ${later(s + k * 1.1)}/>`).join(''),
  landfill: (c, s) => [[36, 40], [58, 30], [70, 50]].map(([x, y], k) => `<circle class="fly" cx="${x}" cy="${y}" r="2.6" fill="#1b1b1b" ${later(s + k * .7)}/>`).join('')
};
const at_ = i => `transform="translate(${i % N * 100} ${Math.floor(i / N) * 100})"`;

// ---------- Traffic ----------
// The squares from one tile to another by road. D holds the distances from the start, as drive() gives them.
function route(b, D, to) {
  const path = [to];
  while (D[path[0]]) {
    const i = path[0], x = i % N, y = Math.floor(i / N);
    const d = [0, 1, 2, 3].find(d => { const n = b[i].e[d] === 1 && at(b, x + DX[d], y + DY[d]); return n && n.e[(d + 2) % 4] === 1 && D[i + DX[d] + DY[d] * N] === D[i] - 1; });
    path.unshift(i + DX[d] + DY[d] * N);
  }
  return path;
}
// A line there and back that keeps `side` to the right of the middle of the road, with rounded corners.
function lane(path, side) {
  const mid = i => [i % N * 100 + 50, Math.floor(i / N) * 100 + 50], out = [], r = 7;
  for (const way of [path, path.slice().reverse()]) {
    const step = way.slice(1).map((i, k) => [Math.sign(i % N - way[k] % N), Math.sign(Math.floor(i / N) - Math.floor(way[k] / N))]);
    way.forEach((i, k) => {
      const [x, y] = mid(i), a = step[k - 1], z = step[k];
      if (!a || !z) { const [dx, dy] = a || z; out.push(`${x - dy * side} ${y + dx * side}`); return; }
      if (a[0] === z[0]) return; // straight on
      const cx = x - (a[1] + z[1]) * side, cy = y + (a[0] + z[0]) * side;
      out.push(`${cx - a[0] * r} ${cy - a[1] * r}Q${cx} ${cy} ${cx + z[0] * r} ${cy + z[1] * r}`);
    });
  }
  return 'M' + out.join('L') + 'Z';
}
// Who is going where. Homes send someone to the nearest job, and a shopper to a shop close enough to earn from them.
// Factories send a truck to the nearest shop. Nobody can go where no road leads.
const CROWD = { car: 14, walker: 10, truck: 4 };
function trips(b) {
  const cs = cells(b), out = [], left = { ...CROWD };
  const add = (kind, D, to, seed) => { if (to && left[kind]-- > 0) out.push({ kind, path: route(b, D, to.i), seed }); };
  for (const c of cs.filter(c => c.t === 'home' || c.t === 'ind').sort((a, z) => a.i * 37 % 64 - z.i * 37 % 64)) { // mixed order, so a full city is busy all over
    const D = drive(b, c.i), near = types => cs.filter(o => o.i !== c.i && types.includes(o.t) && o.i in D).sort((a, z) => D[a.i] - D[z.i])[0];
    const shop = near(['shop']);
    if (c.t === 'ind') { add('truck', D, shop, c.i); continue; }
    add('car', D, near(['ind', 'power', 'chem', 'stadium']) || shop, c.i);
    if (shop && D[shop.i] <= SCORE.customerDrive) add(D[shop.i] <= 2 ? 'walker' : 'car', D, shop, c.i + 29);
  }
  return out;
}
const PAINT = ['#ff5a4e', '#ffd53d', '#ffffff', '#4b9df0', '#ff9a3d', '#b48bf2'];
const LOOKS = {
  car: k => R(-9, -3.5, 18, 9, '#17324d40', 3) + R(-9, -4.5, 18, 9, PAINT[k % 6], 3) + R(-5, -3, 9, 6, '#33475b', 1.5) + R(-3, -3, 5, 6, PAINT[k % 6], 1),
  truck: () => R(-13, -3.5, 26, 10, '#17324d40', 2) + R(-13, -5, 18, 10, '#fff', 1.5) + R(-13, -1.2, 18, 2.4, '#ee7a55') + R(6, -4.5, 7, 9, '#ee7a55', 2.5) + R(9, -3.5, 2.5, 7, '#33475b', 1),
  walker: k => E(0, 0, 4.5, 1.8, '#17324d40') + `<g class="bob" ${later(k * .13)}>${LINE('M-1.7-4V-.5M1.7-4V-.5', '#33475b', 2)}${R(-3.6, -11, 7.2, 8, PAINT[(k + 3) % 6], 3)}${C(0, -13.5, 3.7, ['#f3c7a0', '#8d5a3c', '#d99b6c'][k % 3])}${P('M-3.7-13.500a3.7 3.7 0 0 1 7.4 0z', ['#5b3a26', '#26201f', '#e0a93b'][(k >> 1) % 3])}</g>`
};
const SPEED = { car: 60, truck: 45, walker: 20 }, SIDE = { car: 5, truck: 5, walker: 12.5 }; // walkers keep to the pavement
const traffic = b => trips(b).map(({ kind, path, seed }) => {
  const time = (path.length - 1) * 200 / SPEED[kind] / .8;
  return `<g class="trip ${kind}" style="offset-path:path('${lane(path, SIDE[kind])}');animation-duration:${time.toFixed(1)}s;animation-delay:calc(var(--t) * -1s - ${(seed * 17 % 23 / 23 * time).toFixed(1)}s)">${LOOKS[kind](seed)}</g>`;
}).join('');

// ---------- The layers ----------
function life(b) {
  const { squares, d } = riverPath(b), out = [];
  if (squares.length > 1) {
    const [first, last] = [squares[0], squares.at(-1)], water = '#2c9be6';
    const line = (color, w, more) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${more}/>`;
    out.push(line(water, 38, ''), `<circle ${at_(first)} cx="50" cy="50" r="20" fill="${water}"/>`);
    if (b[last].k === 'lake') out.push(`<circle ${at_(last)} cx="50" cy="50" r="34" fill="${water}"/>`);
    out.push(line('#66c0f7', 17, `stroke-dasharray="34 46" stroke-linecap="round" opacity=".45" class="flow slow" ${later(0)}`), line('#d3f3ff', 3.5, `stroke-dasharray="14 26" stroke-linecap="round" class="flow" ${later(0)}`));
    const rings = (i, r) => [0, 1.5].map(w => `<g ${at_(i)}><circle class="ring" cx="50" cy="50" r="${r}" fill="none" stroke="#d3f3ff" stroke-width="3" ${later(w)}/></g>`).join('');
    out.push(rings(first, 15)); if (b[last].k === 'lake') out.push(rings(last, 29));
    for (const i of squares) out.push(`<g ${at_(i)}>${bridge(b[i])}</g>`); // bridges go back on top of the water
  }
  return out.join('') + traffic(b);
}
const each = (b, draw) => b.map((c, i) => c ? draw(c, i) : '').join('');
const tops = b => each(b, (c, i) => TYPES[c.t].civic ? `<g data-i="${i}" ${at_(i)}><g>${MARK[c.t]}</g></g>` : '');
const fumes = b => each(b, (c, i) => MOVES[c.t] ? `<g ${at_(i)}>${MOVES[c.t](c, i * 5 % 11)}</g>` : '');
if (typeof module !== 'undefined') module.exports = { riverPath, CROWD, route, lane, trips, life, tops, fumes, each, at_ };
