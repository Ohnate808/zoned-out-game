// Zoned Out: tile pictures. Each tile is drawn in a 100 x 100 box.
// Buildings are toy blocks: a lit front, a shaded right side and a bright top, all leaning the same way.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./logic.js'));

const R = (x, y, w, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r}"/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const P = (d, f, s = '') => `<path d="${d}" fill="${f}" ${s}/>`;
const E = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
const LINE = (d, col, w) => P(d, 'none', `stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
const SHADE = '#17324d30';
// The ground says what kind of tile it is, even before the building does.
const GROUND = { home: '#a6de68', shop: '#d8bdff', ind: '#ffc163', park: '#4fbb62', river: '#93d86b', school: '#ffe9ae', library: '#ffe9ae', bakery: '#ffe9ae', fire: '#ffe9ae', retire: '#d3efb0', clinic: '#c9efff', water: '#c9efff', power: '#cdd5e0', sewage: '#b9b46a', chem: '#bfa9dc', landfill: '#c99f6c', stadium: '#ffd9a0' };
const ROAD = { edge: '#fff3d6', top: '#59626f', line: '#ffe27a' };

// A block with its front at x, y. a: front, b: right side, t: top, d: how deep it is.
const block = (x, y, w, h, [a, b, t], d = 10) => P(`M${x + 3} ${y + h}H${x + w}l${d + 5}-${d * .7}V${y + h * .45}l-${d + 5} 3z`, SHADE) + P(`M${x + w} ${y}l${d}-${d * .7}v${h}l-${d} ${d * .7}z`, b) + P(`M${x} ${y}l${d}-${d * .7}h${w}l-${d} ${d * .7}z`, t) + R(x, y, w, h, a);
const windows = (xs, y, w, h) => xs.map(x => R(x, y, w, h, '#5fc4f2', 1.5) + P(`M${x + 1} ${y + h - 1}L${x + w - 2} ${y + 1}h-${w * .4}L${x + 1} ${y + h * .55}z`, '#ffffff80')).join('');
const door = (x, y, w, h, c = '#8a5236') => P(`M${x} ${y + h}v-${h - w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z`, c);
// A striped awning with a scalloped edge.
const awning = (x, y, w, n, c, h = 8) => Array.from({ length: n }, (_, i) => { const s = w / n, a = x + i * s; return P(`M${a} ${y}h${s}v${h - s / 2}a${s / 2} ${s / 2} 0 0 1-${s} 0z`, i % 2 ? '#fff' : c); }).join('') + R(x, y, w, 1.8, '#00000022');
const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${E(3, 9, 10, 4.5, SHADE)}${R(-1.8, 4, 3.6, 7, '#8a5a3a', 1)}${C(0, -1, 9.5, '#23884c')}${C(-1, -2.5, 8, '#37a95a')}${C(-3.2, -5, 4.2, '#7ddb7c')}</g>`;
const pine = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${E(3, 13, 9, 4, SHADE)}${R(-2, 9, 4, 6, '#8a5a3a')}${P('M0-18L9-3H-9z', '#2f9c57')}${P('M0-9L11 11H-11z', '#23884c')}${P('M0-18L-9-3H-3zM0-9L-11 11H-4z', '#5cc777')}</g>`;
const flowers = (x, y) => [['#ff7fa8', 0, 0], ['#fff', 7, 3], ['#ffe14d', 2, 7]].map(([c, a, b]) => C(x + a, y + b, 1.9, c)).join('');
const house = (x, y, [c, dark, light], shadow = true) => `<g transform="translate(${x} ${y})">${shadow ? P('M5 34H25L37 26V17L25 28z', SHADE) : ''}${P('M23 34V17l8-6V28z', '#e6c39a')}${P('M3 34V17L13 7l10 10v17z', '#fff6e3')}${R(20, 2, 4.5, 9, '#c9896a')}${P('M13 4L21-2 34 10.5 26 18z', c)}${P('M13 4L21-2 23.5.4 15.5 6.4z', light)}${LINE('M1.8 17.5L13 6 24.6 17.5', dark, 3.6)}${door(10.2, 22.5, 6, 11.5)}${R(10, 13, 6.4, 5.5, '#5fc4f2', 1)}</g>`;
const shop = (x, y, [c, dark, light]) => `<g transform="translate(${x} ${y})">${block(2, 13, 23, 21, ['#fffaf2', '#cdb9dd', '#f1e4ff'], 8)}${R(5, 4, 17, 9, dark, 2.5)}${R(5, 3, 17, 8.4, c, 2.5)}${C(13.5, 7.2, 2.5, '#fff')}${R(5, 25, 10, 6.5, '#5fc4f2', 1)}${door(17, 24, 5.5, 10, dark)}${awning(.6, 15.5, 26, 5, c, 8.5)}</g>`;
const plant = (x, y) => `<g transform="translate(${x} ${y})">${R(23, 3, 6.5, 22, '#d9654a')}${R(27, 3, 2.5, 22, '#a8432f')}${R(22.4, 2, 7.7, 3.5, '#fff')}${block(1, 20, 25, 14, ['#ee7a55', '#a8432f', '#ffa07c'], 7)}${P('M1 20v-9l8 6v-6l8 6v-6l9 7v3z', '#ee7a55')}${P('M1 11l8 6v-6l8 6v-6l9 7', 'none', 'stroke="#ffb897" stroke-width="2" stroke-linejoin="round"')}${[4, 11.5, 19].map(i => R(i, 24, 4.6, 5, '#ffe88f', 1)).join('')}</g>`;
const crates = (x, y, flip) => `<g transform="translate(${x} ${y})">${block(3, 19, 21, 12, flip ? ['#4aa3e0', '#2f74aa', '#86caf5'] : ['#5cc48a', '#3a8f60', '#93e3b5'], 7)}${[8, 13, 18].map(i => R(i, 20.5, 1.7, 9, '#00000026')).join('')}${block(6, 9, 14, 9, flip ? ['#ffd34d', '#d79a1c', '#ffe995'] : ['#ff8f4d', '#cf6424', '#ffb98c'], 6)}</g>`;
const pond = (x, y) => E(x, y + 1.5, 16, 11.5, '#e9f3b4') + E(x, y, 14.5, 10, '#46b4ee') + E(x - 3, y - 2.5, 7, 3, '#a9e4ff');

const SPOTS = [[2, 2], [62, 2], [62, 61], [2, 61]];
const ROOF = [['#ff6253', '#cc3b34', '#ff9385'], ['#ff9a3d', '#d06d18', '#ffc07e'], ['#4b9df0', '#2d70bd', '#8bc4ff'], ['#ef5f97', '#bb3569', '#ff9cc1']];
const AWN = [['#ff5c8d', '#c93364', ''], ['#1fb8a6', '#12877a', ''], ['#ff9a3d', '#d06d18', '']];
// The special buildings, one per tile.
const MARK = {
  school: block(12, 42, 62, 34, ['#ff7a5c', '#bd4632', '#ffa38c'], 13) + P('M31 42L43 27 55 42V46H31z', '#ff8f73') + LINE('M29.5 43L43 26.5 56.5 43', '#fff6e3', 4) + C(43, 41, 5.6, '#fff') + LINE('M43 38v3.2h2.4', '#33475b', 1.6) + windows([16, 60], 49, 10, 9) + windows([16, 60], 63, 10, 8) + door(37, 57, 12, 19, '#8a3324') + LINE('M43 26V9', '#7a8794', 2.4) + P('M44 8h17l-4 5 4 5H44z', '#4b9df0') + `<g transform="translate(52 72)">${E(20, 17, 19, 4, SHADE)}${R(0, 0, 36, 16, '#ffc91f', 4)}${R(0, 9, 36, 2.4, '#33475b')}${[4, 12, 20].map(x => R(x, 3, 6, 5, '#d5f1ff', 1)).join('')}${R(28, 3, 6, 6, '#d5f1ff', 1)}${C(9, 16, 4, '#33475b')}${C(27, 16, 4, '#33475b')}</g>`,
  library: block(10, 74, 70, 7, ['#e6d6b0', '#b7a377', '#fff6dd'], 11) + block(15, 42, 60, 32, ['#9c86c9', '#6c5899', '#c9b8ea'], 11) + [17, 29, 41, 53, 65].map(x => R(x, 43, 7.5, 31, '#fff9ea', 1.5) + R(x + 5, 43, 2.5, 31, '#dccfa9')).join('') + P('M45 18L56 10 94 32 82 42z', '#6c5fd0') + P('M45 18L8 42H82z', '#8d7ff0') + LINE('M9 41L45 18 81 41z', '#fff9ea', 3) + `<g transform="translate(45 33) scale(1.05)">${P('M0-5q-7-5-14-1V7q7-4 14 1q7-5 14-1V-6q-7-4-14 1z', '#fff', 'stroke="#33475b" stroke-width="1.6" stroke-linejoin="round"')}${LINE('M0-5V8M-10-2q3-1 6 .6M-10 2q3-1 6 .6M10-2q-3-1-6 .6M10 2q-3-1-6 .6', '#33475b', 1.4)}</g>`,
  clinic: block(16, 30, 58, 48, ['#ffffff', '#b9cfe0', '#e8f7ff'], 14) + R(16, 70, 58, 8, '#8bd3f2') + R(38, 34, 14, 34, '#ff4b4b', 2) + R(28, 44, 34, 14, '#ff4b4b', 2) + windows([19, 65], 34, 6, 7) + windows([19, 65], 60, 6, 7) + `<g transform="translate(3 76)">${E(17, 16, 17, 3.6, SHADE)}${P('M0 14V4q0-3 3-3h18v13z', '#fff')}${P('M21 4h6l5 6v4H21z', '#dff3fb')}${R(0, 9, 32, 2, '#ff4b4b')}${P('M9 2.5v5M6.5 5h5', 'none', 'stroke="#ff4b4b" stroke-width="2"')}${C(8, 14, 3.4, '#33475b')}${C(25, 14, 3.4, '#33475b')}${R(12, -2, 6, 3, '#4b9df0', 1)}</g>`,
  bakery: block(14, 42, 62, 38, ['#fff3dc', '#dcb98c', '#ffe5b8'], 12) + P('M20 42V30Q17 9 46 10Q79 9 74 32V42z', '#b8692a') + P('M17 42V31Q14 12 43 13Q73 12 70 31V42z', '#e09a4b') + P('M22 27Q22 17 40 17', 'none', 'stroke="#ffd398" stroke-width="4" stroke-linecap="round"') + [35, 48, 61].map(x => LINE(`M${x - 5} 34l7-12`, '#fff0cf', 5)).join('') + windows([20], 60, 26, 14) + [25, 33, 41].map(x => C(x, 71, 3.2, '#d98a3a')).join('') + door(55, 58, 14, 22) + awning(11, 45, 68, 8, '#ff6f91', 13),
  fire: block(62, 20, 17, 58, ['#e8443c', '#a52a28', '#ff8577'], 10) + windows([66], 27, 9, 9) + R(62, 40, 17, 4, '#fff') + block(10, 40, 54, 38, ['#ff5a4e', '#b8322e', '#ff9587'], 10) + R(10, 40, 54, 6, '#fff') + [15, 39].map(x => R(x, 52, 20, 26, '#33475b', 2)).join('') + [54, 61, 68].map(y => R(41, y, 16, 5, '#eef2f5', 1)).join('') + `<g transform="translate(9 62)">${E(15, 23, 17, 4, SHADE)}${R(1, 3, 28, 18, '#ff3b30', 4)}${R(4, 6, 22, 7, '#d5f1ff', 2)}${R(1, 15, 28, 2.6, '#fff')}${C(6, 19, 2, '#ffe27a')}${C(24, 19, 2, '#ffe27a')}${R(9, -1, 12, 4, '#4b9df0', 1.6)}</g>` + P('M37 9q11 9 8 18-2 8-10 8t-10-8q-1-6 5-10 0 5 3 5 5-5 4-13z', '#ff9a1f') + P('M36 22q5 5 3 9-3 3-6 0-2-4 3-9z', '#ffe45c'),
  retire: block(16, 48, 62, 28, ['#fff4f8', '#cdb2cf', '#fff'], 12) + P('M27 29L39 21H90L80 45z', '#7a68c9') + P('M10 49L27 28H72L86 49z', '#a08cf0') + P('M27 28H72L74.5 32H23.700z', '#cdbfff') + windows([21, 63], 54, 11, 11) + door(40, 55, 13, 21, '#7a68c9') + LINE('M17 76V66H36M57 66H77V76', '#fff', 3) + pine(10, 72, 1.15) + pine(90, 72, 1.15) + flowers(28, 80) + flowers(60, 80),
  power: E(46, 82, 40, 6, SHADE) + P('M50 76Q60 50 54 28H82Q77 50 88 76z', '#c5cedb') + P('M72 28H82Q77 50 88 76H74Q68 50 72 28z', '#97a5b8') + E(68, 28, 14, 4, '#6d7b8f') + P('M10 82Q22 50 16 22H50Q44 50 57 82z', '#f4f7fb') + P('M39 22H50Q44 50 57 82H41Q33 50 39 22z', '#c0cbd9') + P('M15.5 40q17 6 32 0l-.6 7q-16 6-30.6 0z', '#ff5a4e') + E(33, 22, 17, 5, '#6d7b8f') + P('M76 40L54 68h13l-7 24 25-32H72l9-20z', '#ffd91f', 'stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke"') + P('M76 40L54 68h13l-7 24 25-32H72l9-20z', '#ffc800', 'stroke="#7a5200" stroke-width="2" stroke-linejoin="round"'),
  water: E(52, 88, 30, 5, SHADE) + LINE('M30 52L22 88M70 52L78 88M50 54V88', '#7d8da0', 5.5) + LINE('M27 70H73M30 54L74 72M70 54L26 72', '#a9b7c6', 3) + R(18, 24, 64, 34, '#3fa9f0', 9) + P('M62 24h11q9 0 9 9v16q0 9-9 9H62z', '#2179bd') + P('M18 30Q50 38 82 30V28L50 6 18 28z', '#2f8bd4') + P('M50 6L18 28v2q16 4 32 4z', '#7cc9ff') + C(50, 6, 3.5, '#ffd34d') + P('M46 34q14 14 0 21-14-7 0-21z', '#fff') + P('M42 48q1 4 5 4', 'none', 'stroke="#7cc9ff" stroke-width="2.4" stroke-linecap="round"'),
  sewage: [[33, 35, 28], [66, 62, 28]].map(([x, y, r], k) => E(x + 6, y + 13, r + 1, r * .62, SHADE) + P(`M${x - r} ${y}v11a${r} ${r * .6} 0 0 0 ${r * 2} 0v-11z`, '#8d99a6') + P(`M${x + r * .3} ${y + r * .5}v11.500Q${x + r} ${y + 22} ${x + r} ${y + 11}V${y}z`, '#6b7785') + E(x, y, r, r * .6, '#d3dbe2') + E(x, y + .5, r * .83, r * .47, k ? '#7a5a1e' : '#6f8a1c') + E(x - 4, y - 2, r * .5, r * .2, k ? '#a37f35' : '#9dbb35') + C(x + 9, y + 3, 3.6, k ? '#a37f35' : '#b5d24a') + C(x - 11, y + 4, 2.6, k ? '#a37f35' : '#b5d24a') + LINE(`M${x - r * .8} ${y - 1}L${x + r * .8} ${y + 1}`, '#eef2f5', 3.4)).join('') + LINE('M6 70H26V82', '#59687a', 11) + LINE('M6 70H26V80', '#8d9fb3', 6) + P('M20.5 84h11l1 9q-6.5 5-13 0z', '#83a01f') + E(26, 93, 12, 4.5, '#83a01f') + E(24, 92.5, 6, 1.8, '#b5d24a'),
  chem: block(12, 52, 64, 28, ['#9a86c4', '#64528d', '#c4b3e6'], 11) + [[56, 14], [71, 22]].map(([x, y]) => R(x, y, 10, 38 - (y - 14), '#fff') + R(x + 6, y, 4, 38 - (y - 14), '#cbd3dd') + R(x, y + 5, 10, 6, '#ff4b4b') + R(x, y + 17, 10, 6, '#ff4b4b')).join('') + C(31, 38, 19, '#8fb51d') + C(29.5, 36.5, 17, '#c1e534') + E(24, 29, 6, 4, '#f2ffb0') + LINE('M46 42H56', '#64528d', 5) + P('M47 48L68 84H26z', '#ffd91f', 'stroke="#33291a" stroke-width="4" stroke-linejoin="round"') + R(44.7, 59, 5, 12, '#33291a', 2) + C(47.2, 76.5, 3, '#33291a') + `<g transform="translate(70 66)">${R(0, 0, 14, 19, '#5fae1c', 2)}${R(9, 0, 5, 19, '#3f7f10', 2)}${R(0, 5, 14, 2.2, '#d7f59b')}${R(0, 12, 14, 2.2, '#d7f59b')}${E(7, 0, 7, 2.6, '#c1e534')}</g>`,
  landfill: E(53, 84, 44, 7, SHADE) + P('M5 84Q14 48 32 46Q44 14 60 34Q84 36 95 84z', '#8f6b43') + P('M60 34Q84 36 95 84H66Q74 56 60 34z', '#6b4c2c') + P('M32 46Q44 14 60 34Q50 32 44 48z', '#b48a58') + `<g transform="rotate(-14 32 62)">${block(24, 54, 15, 20, ['#f3f7fa', '#b5c2cc', '#fff'], 5)}${R(24, 61, 15, 1.6, '#93a3b0')}${R(35, 64, 1.8, 5, '#93a3b0')}</g>` + C(62, 74, 10, '#2b3440') + C(62, 74, 4.5, '#8f6b43') + P('M44 47q-6-12 4-13l2-4 3 4q9 2 4 13z', '#33475b') + P('M47 40q1-3 4-3', 'none', 'stroke="#7c93ab" stroke-width="2.2" stroke-linecap="round"') + `<g transform="rotate(18 77 60)">${R(70, 54, 12, 10, '#ff5a4e', 1.5)}</g>` + R(46, 58, 9, 7, '#4b9df0', 1.5) + C(82, 76, 4.5, '#ffd34d') + P('M12 80l5-9 6 9z', '#1fb8a6') + LINE('M46 82l11-3', '#fff', 3.5),
  stadium: E(54, 68, 46, 26, SHADE) + P('M5 46V60A45 29 0 0 0 95 60V46z', '#d5dbe6') + P('M66 74V87Q95 80 95 60V46z', '#a9b3c5') + [18, 32, 47, 62].map(x => R(x, 70 + Math.sin((x - 5) / 90 * 3.140) * 7 - 7, 7, 9, '#7a8798', 3)).join('') + E(50, 46, 45, 29, '#eef2f8') + E(50, 46, 40, 25, '#ff6253') + E(50, 47, 34, 20.5, '#ff9385') + E(50, 48, 28, 16, '#3fae4a') + P('M36 34.300v27.400M50 32v32M64 34.300v27.4', 'none', 'stroke="#69cf63" stroke-width="6"') + `<ellipse cx="50" cy="48" rx="28" ry="16" fill="none" stroke="#fff" stroke-width="2"/>` + P('M50 32v32', 'none', 'stroke="#fff" stroke-width="1.8"') + `<ellipse cx="50" cy="48" rx="7" ry="4.5" fill="none" stroke="#fff" stroke-width="1.8"/>` + [[14, 30], [86, 30]].map(([x, y]) => LINE(`M${x} ${y}V9`, '#7a8798', 3) + R(x - 8, 3, 16, 8, '#33475b', 2) + [-4.5, 0, 4.5].map(q => C(x + q, 7, 1.9, '#fff7b0')).join('')).join('')
};

// Where a factory's smoke comes out, and the deck of a bridge. js/life.js needs these too.
const chimneys = c => SPOTS.filter((_, i) => i % 2 === (c.v || 0) % 2).map(([x, y]) => [x + 26, y + 1]);
const roadLine = (d, w, col, more = '') => `<path d="M50 50L${50 + DX[d] * 50} ${50 + DY[d] * 50}" stroke="${col}" stroke-width="${w}" ${more}/>`;
const lanes = rd => rd.map(d => roadLine(d, 2.8, ROAD.line, 'stroke-dasharray="7 6"')).join('');
function bridge(c) {
  const rd = [0, 1, 2, 3].filter(d => c.e[d] === 1);
  return rd.map(d => roadLine(d, 34, '#9b5f38')).join('') + rd.map(d => roadLine(d, 29, '#e2a56b')).join('') + rd.map(d => roadLine(d, 21, ROAD.top)).join('') + lanes(rd);
}
// `top` false leaves out a special building, so traffic can be drawn between it and its road.
function art(c, top = true) {
  const v = c.v || 0, legs = k => c.e.map((q, d) => q === k ? d : -1).filter(d => d >= 0), rd = legs(1);
  let s = R(0, 0, 100, 100, GROUND[c.t]);
  if (c.t === 'river') {
    const w = legs(2), pts = w.map(d => [50 + DX[d] * 50, 50 + DY[d] * 50]);
    const path = pts.length === 2 ? `M${pts[0]}Q50 50 ${pts[1]}` : `M50 50L${pts[0]}`;
    s += `<g fill="none"><path d="${path}" stroke="#ffe9a8" stroke-width="50"/><path d="${path}" stroke="#2c9be6" stroke-width="38"/></g>`;
    if (pts.length === 1) s += c.k === 'lake' ? C(50, 50, 40, '#ffe9a8') + C(50, 50, 34, '#2c9be6') : C(50, 50, 27, '#ffe9a8') + C(50, 50, 20, '#2c9be6');
    s += `<path d="${path}" fill="none" stroke="#a5e4ff" stroke-width="3" stroke-dasharray="12 16"/>`;
    if (rd.length) return s + bridge(c);
    SPOTS.forEach(([x, y], i) => { const px = x + 17, py = y + 17; if (pts.length === 2 && !pts.some(p => Math.hypot(p[0] - px, p[1] - py) < 36) || (pts.length === 1 && c.k !== 'lake' && i % 2)) s += tree(px < 50 ? 13 : 87, py < 50 ? 13 : 85, .95); });
    return s;
  }
  const cap = (r, f) => rd.length ? C(50, 50, r, f) : '';
  s += rd.map(d => roadLine(d, 27, ROAD.edge)).join('') + cap(13.5, ROAD.edge) + rd.map(d => roadLine(d, 20, ROAD.top)).join('') + cap(10, ROAD.top) + lanes(rd);
  if (TYPES[c.t].civic) return s + (top ? MARK[c.t] : '');
  SPOTS.forEach(([x, y], i) => {
    const k = (v >> i) + i;
    if (c.t === 'home') s += i === 1 ? tree(x + 11, y + 13, 1.05) + tree(x + 24, y + 22, .85) + flowers(x + 6, y + 26) : house(x, y, ROOF[k % 4]);
    if (c.t === 'shop') s += shop(x, y, AWN[k % 3]);
    if (c.t === 'ind') s += i % 2 === v % 2 ? plant(x, y) : crates(x + 1, y, k % 2);
    if (c.t === 'park') s += i === v % 4 ? pond(x + 17, y + 17) : tree(x + 10, y + 12, 1.1) + tree(x + 25, y + 20, 1) + flowers(x + 6, y + 27);
  });
  if (!rd.length) s += c.t === 'park' ? tree(50, 48, 1.7) : C(50, 50, 9, '#ffffff66');
  return s;
}
const face = v => {
  const [col, dark, m] = v >= 70 ? ['#5fdc6a', '#17803a', 'M-6 2q6 8 12 0'] : v >= 45 ? ['#ffd53d', '#a86f00', 'M-5 4.500h10'] : ['#ff5f57', '#a11f2b', 'M-6 7q6-8 12 0'];
  return `<g transform="translate(83 17)"><circle cy="1.5" r="16.5" fill="#17324d40"/><circle r="15.5" fill="#fff"/><circle r="13" fill="${col}"/>${E(-3, -7.5, 6, 2.8, '#ffffff70')}<circle cx="-4.5" cy="-2" r="2.3" fill="${dark}"/><circle cx="4.5" cy="-2" r="2.3" fill="${dark}"/><path d="${m}" fill="none" stroke="${dark}" stroke-width="2.8" stroke-linecap="round"/></g>`;
};
// Round badges: a tick, a dash or a cross.
const MARKS = { good: ['#5fdc6a', 'M-7 0l5 6 9-11'], mid: ['#ffd53d', 'M-7 0h14'], bad: ['#ff6f63', 'M-6-6l12 12M6-6l-12 12'] };
const badge = (kind, x, y, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})"><circle r="18" fill="#fff"/><circle r="15" fill="${MARKS[kind][0]}"/><path d="${MARKS[kind][1]}" fill="none" stroke="#17324d" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const pic = c => `<svg viewBox="0 0 100 100" aria-hidden="true">${art(c)}</svg>`;

if (typeof module !== 'undefined') module.exports = { GROUND, ROAD, ROOF, SHADE, R, C, P, E, LINE, block, tree, pine, house, shop, plant, AWN, windows, door, chimneys, bridge, MARK, art, face, pic, MARKS, badge };
