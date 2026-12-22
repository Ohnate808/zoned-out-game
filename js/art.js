// Zoned Out: tile pictures. Each tile is drawn in a 100 x 100 box.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./logic.js'));

const GROUND = { home: '#a9d46f', shop: '#c9b3ee', ind: '#e2b65a', park: '#5fae58', river: '#8cc468' };
const R = (x, y, w, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r}"/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const P = (d, f, s = '') => `<path d="${d}" fill="${f}" ${s}/>`;
const tree = (x, y, s = 1) => C(x + 2 * s, y + 3 * s, 9 * s, '#00000026') + C(x, y, 9 * s, '#2f7d46') + C(x - 2.5 * s, y - 3 * s, 5 * s, '#53a65a');
const house = (x, y, c) => P(`M${x + 4} ${y + 30}h28v5h-28z`, '#00000026') + R(x + 3, y + 14, 26, 18, '#fff3dc') + P(`M${x} ${y + 16}L${x + 16} ${y + 2}L${x + 32} ${y + 16}z`, c) + P(`M${x + 16} ${y + 2}L${x + 32} ${y + 16}h-10z`, '#0000002e') + R(x + 13, y + 21, 7, 11, '#7a4a35');
const store_ = (x, y, c) => R(x + 4, y + 7, 28, 28, '#00000026') + R(x + 1, y + 3, 29, 29, '#fbf7ff') + R(x + 5, y + 19, 21, 10, '#6fb8d8') + [0, 1, 2, 3, 4].map(i => R(x + 1 + i * 5.8, y + 9, 5.8, 8, i % 2 ? '#fff' : c)).join('');
const plant = (x, y) => R(x + 4, y + 16, 30, 20, '#00000026') + R(x + 23, y, 7, 22, '#7b4b3d') + C(x + 23, y - 1, 5, '#ffffffb0') + P(`M${x} ${y + 33}V${y + 17}l9-7v7l9-7v7l9-7v23z`, '#b8604a') + [4, 13, 21].map(i => R(x + i, y + 23, 5, 5, '#ffe28a')).join('');
const SPOTS = [[4, 4], [62, 4], [62, 60], [4, 60]], ROOF = ['#d9503f', '#e07a35', '#3f7fb8', '#b8445e'], AWN = ['#d6407a', '#2f9c95', '#e08a2b'];
const MARK = {
  school: R(20, 38, 64, 36, '#00000026') + R(17, 34, 64, 36, '#c9503f') + P('M37 34l12-13 12 13z', '#8f3529') + R(44, 52, 10, 18, '#5b2a22') + [23, 33, 58, 69].map(x => R(x, 42, 7, 9, '#cfeaf5')).join('') + R(48, 8, 2.5, 16, '#444') + R(50, 8, 14, 8, '#ffd84a'),
  library: R(19, 72, 68, 7, '#00000026') + P('M14 38L49 16l35 22z', '#e9dfc4') + R(18, 38, 62, 5, '#cdbf99') + R(20, 43, 58, 26, '#8f7f5c') + [21, 34, 47, 60, 71].map(x => R(x, 43, 6.5, 26, '#f6efdc')).join('') + R(14, 69, 70, 6, '#cdbf99') + P('M41 34q4-3 8 0q4-3 8 0v-7q-4-3-8 0q-4-3-8 0z', '#3f7fb8'),
  clinic: R(24, 26, 58, 56, '#00000026') + R(20, 22, 58, 56, '#fff', 3) + R(20, 66, 58, 12, '#b7dbe6') + R(42, 28, 13, 34, '#e0392d') + R(31.5, 38.5, 34, 13, '#e0392d'),
  bakery: R(22, 36, 62, 46, '#00000026') + R(18, 32, 62, 46, '#fff0d6', 3) + [0, 1, 2, 3, 4, 5].map(i => R(18 + i * 10.4, 46, 10.4, 11, i % 2 ? '#fff' : '#e07a35')).join('') + R(25, 60, 30, 12, '#8ec9dd') + R(62, 59, 11, 19, '#7a4a35') + P('M24 34q-4-20 25-21q29 1 25 21z', '#c98238') + [36, 48, 60].map(x => P(`M${x - 3} 27l6-8`, 'none', 'stroke="#f3cf94" stroke-width="4" stroke-linecap="round"')).join(''),
  fire: R(21, 28, 62, 54, '#00000026') + R(17, 24, 62, 54, '#d6362c', 3) + R(17, 24, 62, 11, '#fff') + R(24, 46, 21, 32, '#ece7e0') + R(51, 46, 21, 32, '#ece7e0') + [52, 60, 68].map(y => R(24, y, 21, 2, '#a9a49c') + R(51, y, 21, 2, '#a9a49c')).join('') + C(48, 24, 8, '#ffd84a'),
  retire: R(16, 42, 72, 36, '#00000026') + R(14, 42, 70, 32, '#f7e9f0') + P('M8 44L26 24h46l18 20z', '#7f8fb8') + [20, 34, 57, 71].map(x => R(x, 51, 8, 10, '#8ec9dd')).join('') + R(45, 50, 9, 24, '#7a4a35') + tree(12, 78, .8) + tree(87, 78, .8),
  power: P('M22 82q12-26 5-56h30q-7 30 5 56z', '#00000026', 'transform="translate(4 3)"') + P('M18 80q12-28 5-56h30q-7 28 5 56z', '#e8e4dc') + P('M42 24h11q-7 28 5 56h-11q-9-28-5-56z', '#c4beb2') + C(34, 18, 9, '#ffffffc8') + C(46, 12, 11, '#ffffffc8') + P('M76 34L60 60h12l-6 22 20-28H74z', '#ffd84a', 'stroke="#8a6200" stroke-width="2.5" stroke-linejoin="round"'),
  water: P('M32 50l-6 34M66 50l6 34M49 50v34M29 68h40', 'none', 'stroke="#5c6b74" stroke-width="5"') + R(23, 22, 52, 32, '#4fa6d8', 14) + R(56, 22, 19, 32, '#2f82b4', 9) + P('M49 27q12 14 0 20q-12-6 0-20z', '#fff'),
  sewage: C(35, 42, 25, '#00000026') + C(32, 38, 25, '#a7a99c') + C(32, 38, 19, '#6d7a2a') + P('M16 38h32', 'none', 'stroke="#d9dbc9" stroke-width="4"') + C(70, 67, 23, '#00000026') + C(67, 64, 23, '#a7a99c') + C(67, 64, 17, '#7d6a24') + P('M55 52l24 24', 'none', 'stroke="#d9dbc9" stroke-width="4"') + P('M62 30q6-6 0-12t0-12M76 34q6-6 0-12t0-12', 'none', 'stroke="#5d6e1f" stroke-width="4" stroke-linecap="round"'),
  chem: R(18, 52, 66, 30, '#00000026') + R(14, 48, 66, 30, '#8a94a0') + C(30, 38, 16, '#c2d64a') + C(26, 33, 6, '#e6f08f') + R(52, 14, 8, 36, '#e8e4dc') + R(66, 22, 8, 28, '#e8e4dc') + R(52, 20, 8, 5, '#d6362c') + R(66, 28, 8, 5, '#d6362c') + C(58, 10, 7, '#b8e04acc') + C(72, 17, 6, '#b8e04acc') + P('M47 50L64 78H30z', '#ffd84a', 'stroke="#222" stroke-width="3" stroke-linejoin="round"') + R(45, 58, 4.5, 10, '#222') + C(47.2, 72.5, 2.6, '#222'),
  landfill: P('M8 80Q20 34 40 42Q54 16 68 44Q86 46 92 80z', '#7a6448') + P('M54 26Q62 30 68 44Q86 46 92 80H66z', '#5f4c35') + R(26, 56, 10, 8, '#d6362c') + R(48, 40, 9, 9, '#4fa6d8') + R(62, 62, 12, 7, '#f4f0e2') + C(42, 68, 6, '#2f9c95') + R(20, 70, 8, 6, '#ffd84a') + C(76, 70, 5, '#222'),
  stadium: `<ellipse cx="53" cy="54" rx="42" ry="33" fill="#00000026"/><ellipse cx="50" cy="50" rx="42" ry="33" fill="#e8e4dc"/><ellipse cx="50" cy="50" rx="35" ry="26" fill="#3f7fb8"/><ellipse cx="50" cy="50" rx="26" ry="18" fill="#58b04f"/>` + P('M50 32v36', 'none', 'stroke="#fff" stroke-width="2.5"') + C(50, 50, 5, '#ffffff90')
};
// Where a factory's smoke comes out, and the deck of a bridge. js/life.js needs these too.
const chimneys = c => SPOTS.filter((_, i) => i % 2 === (c.v || 0) % 2).map(([x, y]) => [x + 23, y]);
const roadLine = (d, w, col, more = '') => `<path d="M50 50L${50 + DX[d] * 50} ${50 + DY[d] * 50}" stroke="${col}" stroke-width="${w}" ${more}/>`;
function bridge(c) {
  const rd = [0, 1, 2, 3].filter(d => c.e[d] === 1);
  return rd.map(d => roadLine(d, 30, '#8a5a3a')).join('') + rd.map(d => roadLine(d, 21, '#4c5257')).join('') + rd.map(d => roadLine(d, 2.5, '#ffd84a', 'stroke-dasharray="7 6"')).join('');
}
function art(c) {
  const e = c.e, v = c.v || 0, T = TYPES[c.t], legs = k => e.map((q, d) => q === k ? d : -1).filter(d => d >= 0);
  const line = roadLine;
  let s = R(0, 0, 100, 100, GROUND[c.t] || '#d9cfae');
  if (c.t === 'river') {
    const w = legs(2), pts = w.map(d => [50 + DX[d] * 50, 50 + DY[d] * 50]);
    const path = pts.length === 2 ? `M${pts[0]}Q50 50 ${pts[1]}` : `M50 50L${pts[0]}`;
    s += `<g fill="none" stroke-linecap="butt"><path d="${path}" stroke="#e9d79a" stroke-width="46"/><path d="${path}" stroke="#3b9fd6" stroke-width="35"/></g>`;
    if (pts.length === 1) s += (c.k === 'lake' ? C(50, 50, 38, '#e9d79a') + C(50, 50, 32, '#3b9fd6') : C(50, 50, 25, '#e9d79a') + C(50, 50, 18, '#3b9fd6'));
    s += `<path d="${path}" fill="none" stroke="#8fd3f0" stroke-width="3" stroke-dasharray="12 16"/>`;
    const rd = legs(1);
    if (rd.length) s += bridge(c);
    else SPOTS.forEach(([x, y], i) => { const px = x + 17, py = y + 17; if (pts.length === 2 && !pts.some(p => Math.hypot(p[0] - px, p[1] - py) < 36) || (pts.length === 1 && c.k !== 'lake' && i % 2)) s += tree(px < 50 ? 13 : 87, py < 50 ? 13 : 87, .9); });
    return s;
  }
  const rd = legs(1);
  s += rd.map(d => line(d, 25, '#eee6cf')).join('') + (rd.length ? C(50, 50, 12.5, '#eee6cf') : '') + rd.map(d => line(d, 19, '#4c5257')).join('') + (rd.length ? C(50, 50, 9.5, '#4c5257') : '') + rd.map(d => line(d, 2.5, '#ffd84a', 'stroke-dasharray="7 6"')).join('');
  if (T.civic) return s + MARK[c.t];
  SPOTS.forEach(([x, y], i) => {
    const k = (v >> i) + i;
    if (c.t === 'home') s += (v % 4 === i && rd.length > 1) ? tree(x + 12, y + 14) + tree(x + 24, y + 24, .8) : house(x, y, ROOF[k % 4]);
    if (c.t === 'shop') s += store_(x + 1, y, AWN[k % 3]);
    if (c.t === 'ind') s += i % 2 === v % 2 ? plant(x, y + 1) : R(x + 6, y + 8, 24, 20, '#00000026') + R(x + 3, y + 5, 24, 20, k % 2 ? '#7f97a3' : '#c98238') + [9, 15, 21].map(q => R(x + q, y + 5, 2, 20, '#00000030')).join('');
    if (c.t === 'park') s += (i === v % 4) ? `<ellipse cx="${x + 17}" cy="${y + 17}" rx="16" ry="12" fill="#7cc7e8"/>` : tree(x + 11, y + 13, 1.05) + tree(x + 25, y + 24, .95);
  });
  if (!rd.length) s += c.t === 'park' ? tree(50, 50, 1.5) : C(50, 50, 9, '#ffffff55');
  return s;
}
const face = v => {
  const col = v >= 70 ? '#7ddc7a' : v >= 45 ? '#ffd84a' : '#ff6b52', m = v >= 70 ? 'M-6 2q6 8 12 0' : v >= 45 ? 'M-5 4h10' : 'M-6 7q6-8 12 0';
  return `<g transform="translate(84 16)"><circle r="14" fill="${col}" stroke="#1b2a1c" stroke-width="2.5"/><circle cx="-4.5" cy="-3" r="2.2"/><circle cx="4.5" cy="-3" r="2.2"/><path d="${m}" fill="none" stroke="#1b2a1c" stroke-width="2.8" stroke-linecap="round"/></g>`;
};
// Round badges: a tick, a dash or a cross.
const MARKS = { good: ['#7ddc7a', 'M-7 0l5 6 9-11'], mid: ['#ffd84a', 'M-7 0h14'], bad: ['#ff6b52', 'M-6-6l12 12M6-6l-12 12'] };
const badge = (kind, x, y, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})"><circle r="17" fill="${MARKS[kind][0]}" stroke="#1b2a1c" stroke-width="2.5"/><path d="${MARKS[kind][1]}" fill="none" stroke="#1b2a1c" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const pic = c => `<svg viewBox="0 0 100 100" aria-hidden="true">${art(c)}</svg>`;

if (typeof module !== 'undefined') module.exports = { R, C, P, chimneys, bridge, MARK, art, face, pic, MARKS, badge };
