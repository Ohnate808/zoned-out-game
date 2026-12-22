// Zoned Out: everything that moves. Flowing river, smoke, smells and flies, drawn in a layer above the city.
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
function life(b) {
  const { squares, d } = riverPath(b), out = [], at = i => `transform="translate(${i % N * 100} ${Math.floor(i / N) * 100})"`;
  if (squares.length > 1) {
    const [first, last] = [squares[0], squares.at(-1)], water = '#2c9be6';
    const line = (color, w, more) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${more}/>`;
    out.push(line(water, 38, ''), `<circle ${at(first)} cx="50" cy="50" r="20" fill="${water}"/>`);
    if (b[last].k === 'lake') out.push(`<circle ${at(last)} cx="50" cy="50" r="34" fill="${water}"/>`);
    out.push(line('#66c0f7', 17, `stroke-dasharray="34 46" stroke-linecap="round" opacity=".45" class="flow slow" ${later(0)}`), line('#d3f3ff', 3.5, `stroke-dasharray="14 26" stroke-linecap="round" class="flow" ${later(0)}`));
    const rings = (i, r) => [0, 1.5].map(w => `<g ${at(i)}><circle class="ring" cx="50" cy="50" r="${r}" fill="none" stroke="#d3f3ff" stroke-width="3" ${later(w)}/></g>`).join('');
    out.push(rings(first, 15)); if (b[last].k === 'lake') out.push(rings(last, 29));
    for (const i of squares) out.push(`<g ${at(i)}>${bridge(b[i])}</g>`); // bridges go back on top of the water
  }
  b.forEach((c, i) => { if (c && MOVES[c.t]) out.push(`<g ${at(i)}>${MOVES[c.t](c, i * 5 % 11)}</g>`); });
  return out.join('');
}
if (typeof module !== 'undefined') module.exports = { riverPath, life };
