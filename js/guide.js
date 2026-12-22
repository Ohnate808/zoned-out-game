// Zoned Out: the tile guide. How each tile scores, a good spot for it, and what to do with a bad one.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./logic.js'), require('./art.js'));

const GUIDE = (() => {
  const like = t => `Adds ${LIKES[t]} mood to every home within ${SETTINGS.likeReach} tiles, and earns its own mood in points.`;
  const need = 'Every home that can drive to it, from any distance, earns its mood in points again (more in a block).', own = ' It also earns its own mood in points.';
  const harm = t => { const [reach, h] = NUISANCE[t]; return reach > 1 ? `Takes ${h} mood from buildings it touches and ${Math.round(h * SETTINGS.farHarm)} from any others within ${reach} tiles.` : `Takes ${h} mood from buildings it touches, and none from farther away.`; };
  // Example boards: one row per line, type:edges (north, east, south, west; 1 road, 2 water). * marks the tile being explained.
  return {
    home: { does: `Mood × how many of these it can drive to: a job, a shop, power, water, sewage and a clinic. Three homes touching earn ×${blockBonus(3)}, five or more ×${blockBonus(5)}.`,
      best: 'On your main road, in one big block of homes, near a shop and a park.',
      map: 'home:0101 home*:0111 home:0101 / park:0000 shop:1100 bakery:0101' },
    shop: { does: `Mood × homes within ${SCORE.customerDrive} tiles by road. Also gives homes both a job and a shop.`,
      best: 'In the middle of as many homes as you can. Smog and noise don’t bother it.',
      map: 'home:0101 home:0111 home:0101 / park:0000 shop*:1100 bakery:0101' },
    ind: { does: `${SCORE.factory} × the size of its factory group, so four together earn ${4 * 4 * SCORE.factory}. Also gives homes a job. ${harm('ind')}`,
      best: 'Next to other factories, away from homes. Factories don’t mind any smell, so they make a great wall around the bad stuff.',
      map: 'ind:0101 ind*:0111 power:0101 / chem:0101 ind:1001 park:0000' },
    park: { does: `Earns nothing itself. Adds ${LIKES.park} mood to every building within ${SETTINGS.likeReach} tiles, and halves the harm to any building it touches.`,
      best: 'Touching as many homes as you can, on the side the smell comes from.',
      map: 'home:0110 home:0101 ind:0011 / home:1010 park*:0000 sewage:1010' },
    school: { does: like('school'), best: 'In the middle of your homes.',
      map: 'home:0101 school*:0111 home:0101 / home:0101 home:1101 home:0101' },
    library: { does: like('library'), best: 'In the middle of your homes, away from smells and the stadium.',
      map: 'home:0101 library*:0111 home:0101 / park:0101 home:1101 home:0101' },
    bakery: { does: like('bakery'), best: 'In the middle of your homes. Keep the sewage plant far away, or make the front page.',
      map: 'home:0110 bakery*:0101 home:0011 / home:1010 park:0000 home:1010' },
    fire: { does: `Adds ${LIKES.fire} mood to every home within ${SETTINGS.likeReach} tiles. Earns no points itself, and nothing bothers it.`, best: 'Between your homes and something nasty. It cheers up one side and doesn’t mind the other.',
      map: 'home:0101 fire*:0101 ind:0101 / home:0101 home:0101 park:0101' },
    retire: { does: 'Earns its own mood in points. It gives nothing to its neighbors.', best: 'Somewhere quiet beside a park. It’s easy to please, so don’t spend a great spot on it.',
      map: 'park:0000 retire*:0110 home:0011 / park:0000 shop:1100 home:1001' },
    clinic: { does: `${need} Also adds ${LIKES.clinic} mood to homes within ${SETTINGS.likeReach} tiles.${own}`, best: 'On your biggest road network, close to homes. One of the most valuable tiles.',
      map: 'home:0101 clinic*:0111 home:0101 / park:0101 home:1101 home:0001' },
    water: { does: need + own, best: 'Anywhere on your biggest road network, away from smells. It doesn’t need to be near homes.',
      map: 'home:0101 water*:0111 home:0101 / river:0202 river:1212 river:0202' },
    power: { does: `${need} But: ${harm('power').toLowerCase()}`, best: 'On your main road, with only factories, shops, parks or the river touching it.',
      map: 'ind:0101 power*:0101 shop:0101 home:0101 / river:0202 river:0202 river:0202 river:0202' },
    sewage: { does: `${need} But: ${harm('sewage').toLowerCase()}`, best: `Joined to your main road, but ${NUISANCE.sewage[0] + 1} or more tiles from homes. Fill the gap with factories and parks. Connecting it matters more than hiding it.`,
      map: 'sewage*:0101 ind:0101 ind:0101 park:0101 home:0101 / river:0202 river:0202 river:0202 river:0202 river:0202' },
    chem: { does: `Counts as a job for homes that can drive to it. ${harm('chem')}`, best: 'In a far corner, behind your factories. It rarely earns its keep, so just limit the damage.',
      map: 'chem*:0101 ind:0101 ind:0101 park:0101 home:0101 / ind:0101 ind:0101 ind:0001 park:0000 home:0000' },
    landfill: { does: `Earns nothing. ${harm('landfill')}`, best: 'In the same corner as your other bad tile. No home needs a road to it, so hide it completely.',
      map: 'landfill*:0101 ind:0101 ind:0101 park:0101 home:0101 / chem:0101 ind:0001 ind:0000 park:0000 home:0000' },
    stadium: { does: `Adds ${SETTINGS.stadiumShopBonus} mood to shops within ${SETTINGS.likeReach} tiles, and counts as a job. ${harm('stadium')}`, best: 'Surrounded by shops and parks, which don’t mind the noise.',
      map: 'shop:0101 stadium*:0111 shop:0101 / park:0000 shop:1010 park:0000' }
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
const LOT = x => `<rect x="${x + 6}" y="6" width="88" height="88" rx="10" fill="#0f4a4d"/><rect x="${x + 6}" y="6" width="88" height="88" rx="10" fill="#ffd84a40" stroke="#e0a800" stroke-width="7" stroke-dasharray="14 9"/>`;
const HOWTO = [
  ['Place tiles.', 'Tap a yellow square, turn the tile, press Place.', () => scene(320, 100, drawMap('home:0101', 0, 0, false) + LOT(100) + `<g transform="translate(214 0) rotate(6 50 50)">${drawMap('shop:0101', 0, 0, false)}<rect width="100" height="100" fill="none" stroke="#e0a800" stroke-width="7"/></g>` + P('M150 50l30-24v14h34v20h-34v14z', '#fff', 'stroke="#1b2a1c" stroke-width="5" stroke-linejoin="round"'))],
  ['Join your roads.', 'One gap cuts homes off.', () => scene(430, 100, drawMap('home:0101 bakery:0101', 0, 0, false) + badge('good', 100, 50, 1.5) + drawMap('home:0101 bakery:1010', 230, 0, false) + badge('bad', 330, 50, 1.5))],
  ['Connect every home', 'to a job, a shop, power, water, sewage and a clinic.', () => scene(300, 200, drawMap('power:0110 home:0111 water:0011 / clinic:1100 shop:1101 sewage:1001', 0, 0, false))],
  ['Keep the stink away.', 'Parks help.', () => scene(500, 212, drawMap('sewage:0101 home:0101') + badge('bad', 235, 50, 1.6) + drawMap('sewage:0101 ind:0101 ind:0101 park:0101 home:0101', 0, 112))],
  ['Build blocks.', '3 homes touching: ×1.5. 5 or more: ×2.', () => scene(500, 100, drawMap('home:0101 home:0101 home:0101 home:0101 home:0101', 0, 0, false) + `<rect width="500" height="100" fill="none" stroke="#e0a800" stroke-width="10"/><circle cx="250" cy="50" r="46" fill="#ffd84a" stroke="#1b2a1c" stroke-width="5"/><text x="250" y="68" text-anchor="middle" font-size="52" font-weight="900" fill="#1b2a1c">×2</text>`)]
];
const helpHTML = () => `<div id="steps">${HOWTO.map(([a, b, draw]) => `${draw()}<p><b>${a}</b> ${b}</p>`).join('')}</div><p><b>Curious? Tap it.</b> Tile names, points and buildings explain themselves.</p>`;

// The whole guide as a page. `open` is the tile to start on, if any.
function guideHTML(open) {
  const big = list => list.map(t => `<details id="g-${t}" ${t === open ? 'open' : ''}><summary>${pic({ t, e: [0, 1, 0, 1], v: 1 })}<b>${TYPES[t].name}</b></summary>
    <p><b>How it scores.</b> ${GUIDE[t].does}</p><p><b>Good spot.</b> ${GUIDE[t].best}</p>${examplePicture(GUIDE[t].map, `Example of a good spot for ${TYPES[t].name}`)}</details>`).join('');
  return `<h2>Tile guide</h2><p>Tap a tile. The red box in each picture marks where it went.</p>
  <h3>Your zones</h3>${big(['home', 'shop', 'ind', 'park'])}
  <h3>Every home needs a road to these</h3>${big(['clinic', 'water', 'power', 'sewage'])}
  <h3>Mood makers</h3>${big(['school', 'library', 'bakery', 'fire', 'retire', 'stadium'])}
  <h3>Pure trouble</h3>${big(['chem', 'landfill'])}
  <h3 id="g-bad">Drew a bad tile? Do this</h3><ol>
  <li><b>Does it earn anything?</b> Power and sewage do, once homes can drive to them. Keep those on your main road.</li>
  <li><b>Find neighbors who don’t care:</b> factories, parks, fire station, power plant, stadium, the river, or the edge of the board.</li>
  <li><b>If someone must suffer, pick the fewest.</b> Try each spot before placing: the message under the board says who gets upset.</li>
  <li><b>Put a park beside the victim</b> later. It halves the harm.</li>
  <li><b>Plan ahead.</b> Leave a corner of the board empty, and keep the worst tiles together there.</li></ol>
  <p>The same ten tiles, two ways:</p>
  <p><b>Ouch:</b> ${exampleHarm(BAD_TILE.worse)} mood lost.</p>${examplePicture(BAD_TILE.worse, 'Sewage plant in the middle of homes, touching the bakery and library')}
  <p><b>Better:</b> only ${exampleHarm(BAD_TILE.better)} mood lost, and every home on the top road still reaches it.</p>${examplePicture(BAD_TILE.better, 'Sewage plant at the end of the road, behind parks and a factory')}`;
}

if (typeof module !== 'undefined') module.exports = { GUIDE, BAD_TILE, exampleBoard, exampleHarm, guideHTML, helpHTML };
