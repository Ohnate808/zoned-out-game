// Zoned Out: the landing page's picture, and My cities (every finished city, its score and its layout).
if (typeof module !== 'undefined') Object.assign(globalThis, require('./logic.js'), require('./art.js'), require('./life.js'), require('./news.js'), require('./guide.js'));

const TOWN = 'home:0110 school:0111 home:0101 shop:0111 home:0101 home:0011 / home:1110 sewage:1101 bakery:0101 clinic:1101 home:0001 park:1010 / river:1212 river:0202 river:0202 river:0202 river:0202 river:1212 / ind:1100 ind:0101 chem:0111 shop:0101 home:0101 home:1001 / park:0000 landfill:0100 stadium:1101 shop:0101 library:0101 home:0001';
// Cars that drive around the block forever, on the right-hand side of the road.
const car = (c, wait) => `<g class="car" style="animation-delay:-${wait}s">${R(-9, 0.5, 18, 10, '#17324d40', 3)}${R(-9, 0, 18, 9, c, 3)}${R(-5, 1.5, 9, 6, '#33475b', 1.5)}${R(-3, 1.5, 5, 6, c, 1)}</g>`;
// A small living town, with the sewage plant beside the bakery.
const townPicture = () => `<svg viewBox="0 0 600 500" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${drawMap(TOWN)}${life(exampleBoard(TOWN).b)}${['#ff5a4e', '#ffd53d', '#ffffff'].map((c, i) => car(c, i * 5.5)).join('')}</svg>`;

// ---------- History ----------
const KEEP = 50;
// Adds a finished game. Past the limit the oldest goes, but never the best one.
function addCity(list, S, at) {
  const I = inspect(S.b), out = [...list, { at, seed: S.seed, daily: S.daily, vs: S.vs, town: S.town, total: I.total, parts: I.parts, par: S.par, h: stories(I)[0].h, b: S.b }];
  while (out.length > KEEP) { const top = Math.max(...out.map(g => g.total)); out.splice(out.findIndex(g => g.total < top) < 0 ? 0 : out.findIndex(g => g.total < top), 1); }
  return out;
}
const day = at => new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const which = g => g.vs ? 'Challenge' : g.daily ? 'Daily city' : 'City no. ' + g.seed;
// A tiny map: one colored square per tile and its roads. Quick to draw, even fifty at a time.
function tinyMap(b) {
  const at = i => [i % N * 100, Math.floor(i / N) * 100];
  const fill = c => c.t === 'river' ? '#2c9be6' : GROUND[c.t];
  const roads = b.map((c, i) => c ? c.e.map((e, d) => { const [x, y] = at(i); return e === 1 ? `M${x + 50} ${y + 50}l${DX[d] * 50} ${DY[d] * 50}` : ''; }).join('') : '').join('');
  return `<svg viewBox="0 0 800 800" aria-hidden="true">${R(0, 0, 800, 800, '#2f7bd3')}${b.map((c, i) => c ? R(...at(i), 100, 100, fill(c)) : '').join('')}<path d="${roads}" stroke="${ROAD.top}" stroke-width="24" fill="none"/></svg>`;
}
function citiesHTML(list, sort, best) {
  if (!list.length) return `<h2>My cities</h2><p>${best ? `Your best score is <b>${pts(best)}</b>. ` : ''}Every city you finish from now on is saved here, with its score and its map.</p>`;
  const n = list.length, top = Math.max(best, ...list.map(g => g.total)), avg = Math.round(list.reduce((a, g) => a + g.total, 0) / n), won = list.filter(g => g.total > g.par).length;
  const shown = list.slice().sort((a, b) => sort === 'best' ? b.total - a.total || b.at - a.at : b.at - a.at);
  return `<h2>My cities</h2><div class="stats"><span>Best<b>${pts(top)}</b></span><span>Average<b>${pts(avg)}</b></span><span>Cities<b>${n}</b></span><span>Beat rival<b>${won}</b></span></div>
  <div class="sort"><button data-sort="new" aria-pressed="${sort !== 'best'}">Newest</button><button data-sort="best" aria-pressed="${sort === 'best'}">Best score</button></div>
  ${shown.map(g => `<button class="city" data-at="${g.at}">${tinyMap(g.b)}<span><strong>${g.town}</strong>${which(g)}<br>${day(g.at)}</span><b>${pts(g.total)}${g.total === top ? '<em>Best</em>' : ''}</b></button>`).join('')}${n === KEEP ? `<p>Your last ${KEEP} cities are kept, and always your best.</p>` : ''}`;
}
function cityHTML(g) {
  const M = moods(g.b), d = g.total - g.par, map = g.b.map((c, i) => c ? `<g transform="translate(${i % N * 100} ${Math.floor(i / N) * 100})">${art(c)}${M[i] ? face(M[i].v) : ''}</g>` : '').join('');
  return `<h2>${g.town}</h2><p>${which(g)}, ${day(g.at)}</p><svg class="layout" viewBox="0 0 800 800" role="img" aria-label="Map of ${g.town}">${map}</svg>
  <div class="score"><div class="big"><b>${pts(g.total)}</b><span><strong>${grade(g.total)}</strong><br>${d > 0 ? `Beat the rival by ${pts(d)}` : d < 0 ? `Rival won by ${pts(-d)}` : 'Tied with the rival'}</span></div>
  <div class="parts">${[['Homes', 'homes'], ['Shops', 'shops'], ['Factories', 'factories'], ['Special', 'special']].map(([a, k]) => `<span>${a}<b>${pts(g.parts[k])}</b></span>`).join('')}</div></div>
  ${g.vs && g.vs.score != null ? `<p>${versus(g.total, g.vs.score)} (${pts(g.vs.score)} points).</p>` : ''}<p>Front page: “${g.h}”</p>
  <div class="btns"><button id="p-back">All cities</button><button id="p-again" data-seed="${g.seed}">Play these tiles</button></div>`;
}

if (typeof module !== 'undefined') module.exports = { TOWN, KEEP, townPicture, addCity, tinyMap, citiesHTML, cityHTML };
