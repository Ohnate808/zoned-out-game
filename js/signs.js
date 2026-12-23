// Big pictures that say what a tile does, so nobody has to read. All drawing, no rules.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./logic.js'), require('./logo.js'), require('./news.js'));

// ---------- Signs that cover a tile while another one is being tried out ----------
const spotAt = i => `translate(${i % N * 100} ${Math.floor(i / N) * 100})`;
const ARROW = 'M50 12L85 49H65V86H35V49H15z';
const upArrow = P(ARROW, '#17324d50', 'transform="translate(0 5)"') + P(ARROW, '#27b84a', 'stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke"') + P('M50 19L70 41H58V80H50z', '#6be07f');
const angry = C(50, 55, 37, '#17324d50') + C(50, 50, 37, '#fff') + C(50, 50, 32, '#ff4b42') + E(50, 32, 17, 7, '#ffffff55')
  + LINE('M32 37l12 8M68 37l-12 8', '#6d0f18', 6) + C(39, 50, 4.5, '#6d0f18') + C(61, 50, 4.5, '#6d0f18') + LINE('M36 69q14-13 28 0', '#6d0f18', 6);
const cross = C(50, 54, 40, '#17324d50') + C(50, 50, 40, '#fff') + C(50, 50, 35, '#e5342b') + LINE('M36 36L64 64M64 36L36 64', '#fff', 11);
// Good or bad news for the tile on square i. Big changes get bigger signs.
const sign = (i, d) => `<g transform="${spotAt(i)}">${R(0, 0, 100, 100, d > 0 ? '#5fe07a66' : '#ff403a66')}<g transform="translate(50 50) scale(${Math.abs(d) >= 10 ? 1 : 0.76}) translate(-50 -50)"><g class="${d > 0 ? 'hop' : 'fume'}">${d > 0 ? upArrow : angry}</g></g></g>`;
// A stinking outline on the tile that is causing the trouble.
const culprit = i => `<g transform="${spotAt(i)}"><rect class="throb" x="5" y="5" width="90" height="90" rx="8" fill="#ff403a30" stroke="#ff2f28" stroke-width="12"/></g>`;
const noFit = i => `<g transform="${spotAt(i)}"><g class="stamp">${cross}</g></g>`;
// A pointing hand for the very first tile.
const hand = i => `<g transform="${spotAt(i)}"><g class="point">${P('M44 40V84L34 76Q26 72 24 80L42 104Q46 110 54 110H70Q80 110 81 100L84 78Q85 70 77 69L56 66V40Q56 34 50 34T44 40z', '#fff', `stroke="${NAVY}" stroke-width="5" stroke-linejoin="round"`)}</g></g>`;

// ---------- Effects when a tile lands ----------
const ring = (n, make) => Array.from({ length: n }, (_, k) => make(Math.cos(k / n * 6.283), Math.sin(k / n * 6.283), k)).join('');
const fly_ = (x, y, wait = 0) => `style="--x:${Math.round(x)}px;--y:${Math.round(y)}px;animation-delay:${wait}ms"`;
const STAR = 'M0-15L4-5 15-4 7 4 9 15 0 9-9 15-7 4-15-4-4-5z';
const BOOM = P('M0-100L22-66 58-82 60-42 100-36 76-2 100 34 60 42 56 82 22 66 0 100-22 66-58 82-60 42-100 34-76-2-100-36-60-42-56-82-22-66z', '#ffc91f', `stroke="${NAVY}" stroke-width="8" stroke-linejoin="round"`);
// gain says what the turn earned. wait(i) is how long each tile holds back, so good news ripples outward.
function burst(gain, stinks, wait) {
  const mid = i => `translate(${i % N * 100 + 50} ${Math.floor(i / N) * 100 + 50})`, out = [];
  out.push(`<g transform="${mid(gain.at)}">${ring(stinks ? 16 : 10, (x, y, k) => `<circle class="dust" r="${stinks ? 20 : 11}" fill="${stinks ? (k % 2 ? '#b4d62a' : '#8a9a2c') : '#fff'}" ${fly_(x * (stinks ? 150 : 84), y * (stinks ? 150 : 84))}/>`)}</g>`);
  for (const [i, d] of Object.entries(gain.tiles)) out.push(d > 0
    ? `<g transform="${mid(i)}">${ring(d >= 100 ? 9 : 5, (x, y, k) => `<path class="dust" d="${STAR}" fill="${k % 2 ? '#ffd53d' : '#fff'}" ${fly_(x * 74, y * 74, wait(i))}/>`)}</g>`
    : `<rect class="flash" x="${i % N * 100}" y="${Math.floor(i / N) * 100}" width="100" height="100" fill="#ff403a" style="animation-delay:${wait(i)}ms"/><g transform="${spotAt(i)}"><g class="huff" style="animation-delay:${wait(i)}ms">${angry}</g></g>`);
  if (gain.bonus) { // ×2, with a house and how many are touching, to say why
    const t = gain.bonus.tiles, x = t.reduce((a, i) => a + i % N, 0) / t.length * 100 + 50, y = t.reduce((a, i) => a + Math.floor(i / N), 0) / t.length * 100 + 50;
    out.push(t.map(i => `<rect class="glow" x="${i % N * 100 + 5}" y="${Math.floor(i / N) * 100 + 5}" width="90" height="90" rx="8"/>`).join(''));
    out.push(`<g transform="translate(${Math.max(130, Math.min(670, x))} ${Math.max(110, Math.min(690, y))})"><g class="boom">${BOOM}<text class="num" y="${gain.bonus.x === 2 ? 14 : 8}" style="font-size:${gain.bonus.x === 2 ? 84 : 62}px" fill="${NAVY}">×${gain.bonus.x}</text><g transform="translate(-36 14) scale(1.15)">${house(0, 0, ROOF[0], false)}</g><text class="num" x="24" y="50" style="font-size:38px" fill="${NAVY}">${t.length}</text></g></g>`);
  }
  return out.join('');
}

// ---------- Small pictures that replace words on the card ----------
const mini = (inside, box = '0 0 100 100') => `<svg viewBox="${box}" aria-hidden="true">${inside}</svg>`;
const tilePic = t => pic({ t, e: [0, 0, 0, 0] });
const UP = mini(upArrow), MAD = mini(angry), NO = mini(cross), OK_ = mini(badge('good', 50, 50, 2.6)), ROAD_PIC = mini(R(26, 0, 48, 100, '#4a5564') + LINE('M50 10V90', '#ffd53d', 6).replace('/>', ' stroke-dasharray="14 18"/>'));
const mood = v => mini(face(v), '65 -1 36 36');
const WORDS = t => TYPES[t].name.toLowerCase();
// What to put next to each tile, and what to keep away from it. The tests check these against the real rules.
const NEAR = {
  home: [['park', 'shop'], ['sewage', 'chem']], shop: [['home', 'park'], ['sewage', 'chem']], ind: [['ind'], ['home']], park: [['home', 'shop'], []],
  school: [['home', 'park'], ['stadium', 'sewage']], library: [['home', 'park'], ['stadium', 'sewage']], clinic: [['home'], ['sewage']], bakery: [['home', 'park'], ['sewage', 'chem']],
  fire: [['home'], []], retire: [['home', 'park'], ['stadium', 'sewage']], power: [['ind'], ['home']], water: [['park'], ['sewage']], sewage: [['ind'], ['home']],
  chem: [['ind', 'park'], ['home', 'shop']], landfill: [['ind', 'park'], ['home', 'shop']], stadium: [['shop'], ['home', 'school']]
};
// The card's hint: road to homes, good beside these, bad beside those.
function hint(t) {
  const [good, bad] = NEAR[t], road = UTILITIES.includes(t), say = [road && 'needs a road to homes', good.length && 'good beside ' + good.map(WORDS).join(' and '), bad.length && 'keep away from ' + bad.map(WORDS).join(' and ')];
  return `<span class="sr">${say.filter(Boolean).join(', ')}</span><span class="pics">${road ? `<i>${ROAD_PIC}${tilePic('home')}</i>` : ''}${good.length ? `<i>${UP}${good.map(tilePic).join('')}</i>` : ''}${bad.length ? `<i>${MAD}${bad.map(tilePic).join('')}</i>` : ''}</span>`;
}
// Trying a spot: how this tile would feel, and who spoils it, then who hates it and who likes it. up and down count tiles by type.
function verdict(v, spoilers, up, down) {
  const some = o => Object.entries(o).slice(0, 3).map(([t, n]) => tilePic(t) + (n > 1 ? `<b>${n}</b>` : '')).join('');
  const any = Object.keys(up).length || Object.keys(down).length;
  return `<span class="pics try">${v === null ? '' : spoilers.length ? `<i class="no">${mood(v)}${spoilers.slice(0, 2).map(tilePic).join('')}</i>` : mood(v)}${Object.keys(down).length ? `<i class="no">${MAD}${some(down)}</i>` : ''}${Object.keys(up).length ? `<i class="yes">${UP}${some(up)}</i>` : ''}${v === null && !any ? OK_ : ''}</span>`;
}
// A placed tile that was tapped: what changes its mood, then the sum behind its points.
function tileCard(name, m, did, needs) {
  const why = {}; if (m) for (const [t, d] of m.why) why[t] = (why[t] || 0) + d;
  const row = Object.entries(why).sort((a, b) => a[1] - b[1]).map(([t, d]) => `<i class="${d < 0 ? 'no' : 'yes'}">${tilePic(t)}<b>${d < 0 ? '−' : '+'}${Math.abs(d)}</b></i>`).join('');
  const PART = { mood: v => mood(v), road: () => ROAD_PIC, group: () => tilePic('home'), home: () => tilePic('home'), ind: () => tilePic('ind'), each: () => '' };
  const sum = did ? did.math.map(([k, n]) => `<i>${PART[k](n)}<b>${n}</b></i>`).join('<em>×</em>') : '';
  return `<span class="pics"><b class="who">${name}</b>${sum}${did ? `<b class="earned">${pts(did.points)}</b>` : ''}</span>${row ? `<span class="pics">${row}</span>` : ''}`
    + (needs.length ? `<span class="pics">${needs.map(([k, ok]) => `<i class="need ${ok ? 'yes' : 'no'}">${tilePic(k === 'Job' ? 'ind' : k.toLowerCase())}${ok ? OK_ : NO}</i>`).join('')}</span>` : '');
}
if (typeof module !== 'undefined') module.exports = { upArrow, angry, BOOM, sign, culprit, noFit, hand, burst, hint, verdict, tileCard, NEAR };
