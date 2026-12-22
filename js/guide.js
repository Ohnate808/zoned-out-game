// Zoned Out: the tile guide. How each tile scores, a good spot for it, and what to do with a bad one.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./logic.js'), require('./art.js'));

const GUIDE = (() => {
  const own = 'Its own mood.', like = t => `+${LIKES[t]} mood for homes within ${SETTINGS.likeReach} tiles.`;
  const harm = t => { const [reach, h] = NUISANCE[t]; return `−${h} mood for buildings it touches${reach > 1 ? `, −${Math.round(h * SETTINGS.farHarm)} for others within ${reach} tiles` : '. Shops don’t mind'}.`; };
  // points: what it earns. helps and hurts: what it does to others. best: a good spot.
  // Example boards: one row per line, type:edges (north, east, south, west; 1 road, 2 water). * marks the tile being explained.
  return {
    home: { points: `Mood × connections × group bonus.`, best: `Together, on your main road, near a park. Touching the river adds ${SETTINGS.riverBonus} mood.`,
      map: 'home:0101 home*:0111 home:0101 / park:0000 shop:1100 bakery:0101' },
    shop: { points: `Mood × home tiles within ${SCORE.customerDrive} tiles by road.`, helps: `Homes connected to it get a shop and a job. ${like('shop')}`, best: 'In the middle of your homes.',
      map: 'home:0101 home:0111 home:0101 / park:0000 shop*:1100 bakery:0101' },
    ind: { points: `${SCORE.factory} × factories in its group. In a group of 3, each earns ${SCORE.factory * 3}.`, helps: 'Homes connected to it get a job.', hurts: harm('ind'), best: 'Beside other factories, away from homes.',
      map: 'ind:0101 ind*:0111 power:0101 / chem:0101 ind:1001 park:0000' },
    park: { points: 'None.', helps: `+${LIKES.park} mood for every building within ${SETTINGS.likeReach} tiles. A building touching a park loses only half as much mood to bad neighbors.`, best: 'Touching homes, on the smelly side.',
      map: 'home:0110 home:0101 ind:0011 / home:1010 park*:0000 sewage:1010' },
    clinic: { points: own, helps: `Homes connected to it get a clinic. ${like('clinic')}`, best: 'On your main road, close to homes.',
      map: 'home:0101 clinic*:0111 home:0101 / park:0101 home:1101 home:0001' },
    water: { points: own, helps: 'Homes connected to it get water.', best: 'On your main road, away from smells.',
      map: 'home:0101 water*:0111 home:0101 / river:0202 river:1212 river:0202' },
    power: { points: 'None.', helps: 'Homes connected to it get power and a job.', hurts: harm('power'), best: 'On your main road, touching only factories, shops or parks.',
      map: 'ind:0101 power*:0101 shop:0101 home:0101 / river:0202 river:0202 river:0202 river:0202' },
    sewage: { points: 'None.', helps: 'Homes connected to it get sewage.', hurts: harm('sewage'), best: `On your main road, but ${NUISANCE.sewage[0] + 1} tiles from homes. Fill the gap with factories and parks.`,
      map: 'sewage*:0101 ind:0101 ind:0101 park:0101 home:0101 / river:0202 river:0202 river:0202 river:0202 river:0202' },
    school: { points: own, helps: like('school'), best: 'In the middle of your homes.',
      map: 'home:0101 school*:0111 home:0101 / home:0101 home:1101 home:0101' },
    library: { points: own, helps: like('library'), best: 'In the middle of your homes.',
      map: 'home:0101 library*:0111 home:0101 / park:0101 home:1101 home:0101' },
    bakery: { points: own, helps: like('bakery'), best: 'In the middle of your homes.',
      map: 'home:0110 bakery*:0101 home:0011 / home:1010 park:0000 home:1010' },
    fire: { points: 'None.', helps: like('fire'), best: 'Between homes and something nasty.',
      map: 'home:0101 fire*:0101 ind:0101 / home:0101 home:0101 park:0101' },
    retire: { points: 'The same as a home tile, and it joins your home group.', best: 'In a group with your homes, on your main road.',
      map: 'home:0101 retire*:0111 home:0101 / park:0000 shop:1100 clinic:0001' },
    stadium: { points: 'None.', helps: `+${SETTINGS.stadiumShopBonus} mood for shops within ${SETTINGS.likeReach} tiles. Homes connected to it get a job.`, hurts: harm('stadium'), best: 'Among shops and parks.',
      map: 'shop:0101 stadium*:0111 shop:0101 / park:0000 shop:1010 park:0000' },
    chem: { points: 'None.', helps: 'Homes connected to it get a job.', hurts: harm('chem'), best: 'Hidden in a far corner, behind factories. Get jobs elsewhere.',
      map: 'chem*:0101 ind:0101 ind:0101 park:0101 home:0101 / ind:0101 ind:0101 ind:0001 park:0000 home:0000' },
    landfill: { points: 'None.', hurts: harm('landfill'), best: 'Hidden in a far corner, beside other stinky tiles. Homes never need it.',
      map: 'landfill*:0101 ind:0101 ind:0101 park:0101 home:0101 / chem:0101 ind:0001 ind:0000 park:0000 home:0000' }
  };
})();
// The same ten tiles, arranged badly and well.
const BAD_TILE = {
  worse: 'home:0101 sewage*:0101 bakery:0101 home:0101 park:0101 / home:0101 library:0101 home:0101 ind:0101 park:0101',
  better: 'sewage*:0101 park:0101 home:0101 bakery:0101 home:0101 / ind:0101 park:0101 home:0101 library:0101 home:0101'
};

// Turns an example into a real board, so the real rules can judge it.
function exampleBoard(map) {
  const b = Array(N * N).fill(null), rows = map.split(' / ').map(r => r.split(' ')); let star = 0;
  rows.forEach((r, y) => r.forEach((s, x) => {
    const [t, e] = s.split(':'), i = y * N + x;
    if (t.endsWith('*')) star = i;
    b[i] = { t: t.replace('*', ''), e: [...e].map(Number), v: i * 7 };
  }));
  return { b, star, w: rows[0].length, h: rows.length };
}
const exampleHarm = map => inspect(exampleBoard(map).b).incidents.reduce((a, x) => a + x.harm, 0);
// Draws an example's tiles, with the faces the real rules give them.
function drawMap(map, x = 0, y = 0, faces = true) {
  const { b } = exampleBoard(map), M = faces ? moods(b) : {};
  return `<g transform="translate(${x} ${y})">${b.map((c, i) => c ? `<g transform="translate(${i % N * 100} ${Math.floor(i / N) * 100})">${art(c)}${M[i] ? face(M[i].v) : ''}</g>` : '').join('')}</g>`;
}
function examplePicture(map, alt) {
  const { star, w, h } = exampleBoard(map), at = i => `translate(${i % N * 100} ${Math.floor(i / N) * 100})`;
  return `<svg viewBox="-5 -5 ${w * 100 + 10} ${h * 100 + 10}" role="img" aria-label="${alt}" style="max-width:${w * 64}px">${drawMap(map)}<rect transform="${at(star)}" width="100" height="100" rx="5" fill="none" stroke="#fff" stroke-width="16"/><rect transform="${at(star)}" width="100" height="100" rx="5" fill="none" stroke="#e0392d" stroke-width="8"/></svg>`;
}
// ---------- How to play, in pictures ----------
const scene = (w, h, inside) => `<svg viewBox="-6 -6 ${w + 12} ${h + 12}" aria-hidden="true">${inside}</svg>`;
const LOT = x => `<rect x="${x + 6}" y="6" width="88" height="88" rx="10" fill="#2f7bd3"/><rect x="${x + 6}" y="6" width="88" height="88" rx="10" fill="#ffd84a40" stroke="#e0a800" stroke-width="7" stroke-dasharray="14 9"/>`;
// A home's points as a sum: mood x connections x group.
const SUM = () => {
  const part = (n, word, picture = '') => `<span>${picture}<b>${n}</b>${word}</span>`;
  const icon = inside => `<svg viewBox="0 0 100 100" aria-hidden="true">${inside}</svg>`;
  return `<div id="sum">${part(80, 'mood', icon(`<g transform="translate(50 48) scale(2.8) translate(-83 -17)">${face(80)}</g>`))}×${part(6, 'connections', icon(['clinic', 'water', 'power', 'sewage'].map((t, i) => `<g transform="translate(${i % 2 * 51} ${i > 1 ? 51 : 0}) scale(.49)">${R(0, 0, 100, 100, GROUND[t], 16)}${MARK[t]}</g>`).join('')))}×${part(2, 'group', icon(`<g transform="translate(4 26) scale(.48)">${drawMap('home:0101 home:0101', 0, 0, false)}</g>`))}=${part(960, 'points')}</div>`;
};
const HOWTO = [
  ['Place your tile.', 'Tap a yellow square, turn it, press Place. Roads must line up.', () => scene(320, 100, drawMap('home:0101', 0, 0, false) + LOT(100) + `<g transform="translate(214 0) rotate(6 50 50)">${drawMap('shop:0101', 0, 0, false)}<rect width="100" height="100" fill="none" stroke="#e0a800" stroke-width="7"/></g>` + P('M150 50l30-24v14h34v20h-34v14z', '#fff', 'stroke="#17324d" stroke-width="5" stroke-linejoin="round"'))],
  ['Connect homes by road', 'to a shop, job, clinic, power, water and sewage. A shop is also a job.', () => scene(300, 200, drawMap('power:0110 home:0111 water:0011 / clinic:1100 shop:1101 sewage:1001', 0, 0, false))],
  ['Keep homes happy.', `Keep sewage, chemicals and landfill ${NUISANCE.sewage[0] + 1} tiles away. Parks help.`, () => scene(500, 212, drawMap('sewage:0101 home:0101') + badge('bad', 235, 50, 1.6) + drawMap('sewage:0101 ind:0101 ind:0101 park:0101 home:0101', 0, 112))],
  ['Group home tiles.', '3 or 4 touching: ×1.5. 5 or more: ×2.', () => scene(500, 100, drawMap('home:0101 home:0101 home:0101 home:0101 home:0101', 0, 0, false) + `<rect width="500" height="100" fill="none" stroke="#e0a800" stroke-width="10"/><circle cx="250" cy="50" r="46" fill="#ffd84a" stroke="#17324d" stroke-width="5"/><text x="250" y="68" text-anchor="middle" font-size="52" font-weight="900" fill="#17324d">×2</text>`)]
];
const helpHTML = () => `<p>Place all ${DECK_SIZE} tiles, even the awful ones, then see your score. Beat your best!</p><div id="steps">${HOWTO.map(([a, b, draw]) => `${draw()}<p><b>${a}</b> ${b}</p>`).join('')}</div><p><b>What one home tile earns:</b></p>${SUM()}<p><b>Other tiles score too.</b> Tap one to see how.</p>`;

// The whole guide as a page. `open` is the tile to start on, if any.
function guideHTML(open) {
  const big = list => list.map(t => { const g = GUIDE[t]; return `<details id="g-${t}" ${t === open ? 'open' : ''}><summary>${pic({ t, e: [0, 1, 0, 1], v: 1 })}<b>${TYPES[t].name}</b></summary>
    <p><b>Points:</b> ${g.points}${g.helps ? `<br><b>Helps:</b> ${g.helps}` : ''}${g.hurts ? `<br><b>Hurts:</b> ${g.hurts}` : ''}<br><b>Good spot:</b> ${g.best}</p>${examplePicture(g.map, `Example of a good spot for ${TYPES[t].name}`)}</details>`; }).join('');
  return `<h2>Tile guide</h2>
  <div class="tip"><p><b>Mood</b> is how happy a building is, from 0 to 100. Homes start at ${SETTINGS.moodStart.home}, the rest at ${SETTINGS.moodStart.other}. Good neighbors raise it, up to ${SETTINGS.likeMax} of each kind. Bad ones lower it.</p>
  <p><b>Connections</b> are what a home can reach by road, at any distance: shop, job, clinic, power, water, sewage. Each counts once.</p>
  <p><b>Distance</b> is counted sideways and up or down, never diagonally. <b>Touching</b> is 1 tile away. A chain of touching tiles is one group.</p></div>
  <p>Tap a tile. The red box shows a good spot.</p>
  <h3>The basics</h3>${big(['home', 'shop', 'ind', 'park'])}
  <h3>Connect your homes to these</h3>${big(['clinic', 'water', 'power', 'sewage'])}
  <h3>Neighborhood extras</h3>${big(['school', 'library', 'bakery', 'fire', 'retire', 'stadium'])}
  <h3>Pure trouble</h3>${big(['chem', 'landfill'])}
  <h3 id="g-bad">Stuck with a stinky tile?</h3>
  <p>Put it beside tiles that don’t care: factories, parks, the river or the edge of the board. Then put a park next to anyone it upsets. A tile that fits nowhere is skipped.</p>
  <p><b>Ouch:</b> ${exampleHarm(BAD_TILE.worse)} mood lost.</p>${examplePicture(BAD_TILE.worse, 'Sewage plant in the middle of homes, touching the bakery and library')}
  <p><b>Better:</b> ${exampleHarm(BAD_TILE.better)} mood lost.</p>${examplePicture(BAD_TILE.better, 'Sewage plant at the end of the road, behind parks and a factory')}`;
}

if (typeof module !== 'undefined') module.exports = { GUIDE, BAD_TILE, exampleBoard, exampleHarm, drawMap, guideHTML, helpHTML };
